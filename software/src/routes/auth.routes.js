'use strict';

const express = require('express');
const { query } = require('../config/db');
const {
  verificarContrasena,
  necesitaRehash,
  generarHashContrasena,
  HASH_SENUELO,
} = require('../auth/password');
const { evaluarSegundoFactor } = require('../auth/totp');
const { hashRefreshToken } = require('../auth/tokens');
const {
  contarSesionesActivas,
  revocarPorLogout,
  rotarRefresh,
} = require('../auth/sesiones');
const { verificarBloqueo, registrarIntentoLogin, normalizarIp } = require('../auth/bloqueo');
const { requerirAutenticacion } = require('../middleware/autenticacion');

const router = express.Router();

async function auditarBloqueo({ ipOrigen, reintentarEnSegundos }) {
  try {
    await query(
      `INSERT INTO auditoria_iam (usuario_id, evento, recurso, resultado, ip_origen, detalle)
       VALUES (NULL, 'BLOQUEO_LOGIN', '/api/auth/login', 'denegado', $1, $2)`,
      [ipOrigen, `reintentarEnSegundos=${reintentarEnSegundos}`]
    );
  } catch (_err) {
    // La auditoria no debe convertir el 423 en un 500.
  }
}

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const correo = String(req.body?.correo || '').trim().toLowerCase();
    const contrasena = String(req.body?.contrasena || '');
    const ipOrigen = normalizarIp(req.ip);

    if (!correo || !contrasena) {
      return res.status(400).json({ error: 'Debe proporcionar correo y contrasena' });
    }

    // CTL-T1-C05: el bloqueo se evalua antes de buscar al usuario y antes de
    // verificar la contrasena. Un intento bloqueado no se registra.
    const estadoBloqueo = await verificarBloqueo(correo, ipOrigen);
    if (estadoBloqueo.bloqueado) {
      const segundos = estadoBloqueo.reintentarEnSegundos;
      await auditarBloqueo({ ipOrigen, reintentarEnSegundos: segundos });
      res.set('Retry-After', String(segundos));
      return res.status(423).json({
        error: 'Cuenta temporalmente bloqueada',
        reintentarEnSegundos: segundos,
      });
    }

    const resultado = await query(
      `SELECT id, nombre_completo, correo, rol, password_hash, totp_habilitado,
              totp_secreto_cifrado, activo
       FROM usuarios
       WHERE correo = $1`,
      [correo]
    );

    if (resultado.rowCount === 0) {
      // Consumir el mismo coste bcrypt que un usuario real para no filtrar
      // la existencia del correo por temporizacion.
      await verificarContrasena(contrasena, HASH_SENUELO);
      await registrarIntentoLogin({ correo, ipOrigen, exitoso: false, motivo: 'usuario_no_existe' });
      return res.status(401).json({ error: 'Credenciales invalidas' });
    }

    const usuario = resultado.rows[0];
    if (!usuario.activo) {
      await registrarIntentoLogin({ correo, ipOrigen, exitoso: false, motivo: 'cuenta_inactiva' });
      return res.status(401).json({ error: 'Credenciales invalidas' });
    }

    const valida = await verificarContrasena(contrasena, usuario.password_hash);
    if (!valida) {
      await registrarIntentoLogin({ correo, ipOrigen, exitoso: false, motivo: 'contrasena_invalida' });
      return res.status(401).json({ error: 'Credenciales invalidas' });
    }

    // CTL-T1-C01: migrar hashes SHA-1 legados en el primer login valido.
    // No se rehashea antes de verificar ni cuando la contrasena es incorrecta.
    if (
      necesitaRehash(usuario.password_hash) &&
      Buffer.byteLength(contrasena, 'utf8') <= 72
    ) {
      const nuevoHash = await generarHashContrasena(contrasena);
      await query('UPDATE usuarios SET password_hash = $1 WHERE id = $2', [
        nuevoHash,
        usuario.id,
      ]);
      usuario.password_hash = nuevoHash;
    }

    await registrarIntentoLogin({
      correo,
      ipOrigen,
      exitoso: true,
      motivo: 'password_ok_mfa_pendiente',
    });

    // CTL-T1-C02: la contrasena no crea sesion. Solo el segundo factor
    // (POST /api/auth/totp/verificar) emite access y refresh tokens.
    const factor = await evaluarSegundoFactor(usuario);
    if (factor.estado === 'enrolamiento_requerido') {
      return res.status(200).json({
        mfa_enrolamiento_requerido: true,
        desafioToken: factor.desafioToken,
        otpauthUri: factor.otpauthUri,
        qrDataUrl: factor.qrDataUrl,
      });
    }

    if (factor.estado === 'verificacion_requerida') {
      return res.status(200).json({
        mfa_required: true,
        desafioToken: factor.desafioToken,
      });
    }

    return res.status(500).json({ error: 'No fue posible iniciar el segundo factor' });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/refresh — rota el refresh de un solo uso.
// El refresh es opaco; solo se persiste su SHA-256. La reutilización revoca
// la familia completa.
router.post('/refresh', async (req, res, next) => {
  try {
    const refreshToken = String(req.body?.refreshToken || '').trim();
    if (!refreshToken) {
      return res.status(400).json({ error: 'refreshToken es obligatorio' });
    }

    const resultado = await rotarRefresh({
      tokenHash: hashRefreshToken(refreshToken),
      ip: normalizarIp(req.ip),
      ua: req.headers['user-agent'],
    });

    if (resultado.error === 'reutilizado') {
      return res.status(401).json({
        error: 'Refresh token reutilizado',
        codigo: 'refresh_reutilizado',
      });
    }

    if (resultado.error) {
      return res.status(401).json({
        error: 'Refresh token invalido o expirado',
        codigo: 'refresh_invalido',
      });
    }

    return res.status(200).json({
      accessToken: resultado.accessToken,
      refreshToken: resultado.refreshToken,
      expiraEn: resultado.expiraEn,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/logout — revoca la sesion y su familia en servidor.
router.post('/logout', requerirAutenticacion, async (req, res, next) => {
  try {
    await revocarPorLogout(req.usuario.jti);
    return res.status(200).json({
      ok: true,
      mensaje: 'Sesion cerrada',
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/perfil
router.get('/perfil', requerirAutenticacion, async (req, res, next) => {
  try {
    const resultado = await query(
      `SELECT id, nombre_completo, correo, rol, totp_habilitado, creado_en
       FROM usuarios
       WHERE id = $1`,
      [req.usuario.id]
    );
    if (resultado.rowCount === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    const sesionesActivas = await contarSesionesActivas(req.usuario.id);
    return res.status(200).json({
      usuario: resultado.rows[0],
      sesionesActivas,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
