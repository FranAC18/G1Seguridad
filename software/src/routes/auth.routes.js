'use strict';

const express = require('express');
const { query } = require('../config/db');
const {
  verificarContrasena,
  necesitaRehash,
  generarHashContrasena,
} = require('../auth/password');
const { evaluarSegundoFactor } = require('../auth/totp');
const { emitirParTokens, verificarToken } = require('../auth/tokens');
const {
  contarSesionesActivas,
  revocarSesionPorLogout,
} = require('../auth/sesiones');
const { verificarBloqueo, registrarIntentoLogin } = require('../auth/bloqueo');
const { requerirAutenticacion } = require('../middleware/autenticacion');

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const correo = String(req.body?.correo || '').trim().toLowerCase();
    const contrasena = String(req.body?.contrasena || '');
    const ipOrigen = req.ip || '127.0.0.1';

    if (!correo || !contrasena) {
      return res.status(400).json({ error: 'Debe proporcionar correo y contrasena' });
    }

    // Gancho de bloqueo (inactivo en v0.1 -> ATA-01 / CTL-T1-C05)
    const estadoBloqueo = await verificarBloqueo(correo, ipOrigen);
    if (estadoBloqueo.bloqueado) {
      return res.status(423).json({
        error: 'Cuenta temporalmente bloqueada por intentos fallidos',
        reintentarEnSegundos: estadoBloqueo.reintentarEnSegundos,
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
      await registrarIntentoLogin({ correo, ipOrigen, exitoso: false, motivo: 'usuario_no_existe' });
      // LINEA BASE v0.1: mensaje distinto permite enumeracion de usuarios
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    const usuario = resultado.rows[0];
    if (!usuario.activo) {
      return res.status(403).json({ error: 'Cuenta inactiva' });
    }

    const valida = await verificarContrasena(contrasena, usuario.password_hash);
    if (!valida) {
      await registrarIntentoLogin({ correo, ipOrigen, exitoso: false, motivo: 'contrasena_invalida' });
      return res.status(401).json({ error: 'Contrasena incorrecta' });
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
    const factor = await evaluarSegundoFactor(usuario, { ipOrigen });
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

// POST /api/auth/refresh (v0.1: sin rotacion ni revocacion -> ATA-03 / CTL-T1-C03)
router.post('/refresh', async (req, res, next) => {
  try {
    const refreshToken = String(req.body?.refreshToken || '').trim();
    if (!refreshToken) {
      return res.status(400).json({ error: 'refreshToken es obligatorio' });
    }

    let payload;
    try {
      payload = verificarToken(refreshToken);
    } catch (_err) {
      return res.status(401).json({ error: 'Refresh token invalido o expirado' });
    }

    const resultado = await query(
      `SELECT id, nombre_completo, correo, rol FROM usuarios WHERE id = $1`,
      [payload.sub]
    );
    if (resultado.rowCount === 0) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    const nuevosTokens = emitirParTokens(resultado.rows[0]);
    return res.status(200).json({
      accessToken: nuevosTokens.accessToken,
      refreshToken, // v0.1: no rota ni invalida el refresh token anterior
      expiraEn: nuevosTokens.expiraEn,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/logout (v0.1: no revoca el token en servidor -> ATA-03)
router.post('/logout', requerirAutenticacion, async (req, res, next) => {
  try {
    await revocarSesionPorLogout(req.usuario.jti);
    return res.status(200).json({
      ok: true,
      mensaje: 'Sesion cerrada en cliente',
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
      jtiActual: req.usuario.jti,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
