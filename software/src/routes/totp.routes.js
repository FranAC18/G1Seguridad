'use strict';

const express = require('express');
const { query } = require('../config/db');
const { evaluarSegundoFactor, verificarDesafio } = require('../auth/totp');
const { emitirParTokens } = require('../auth/tokens');
const {
  registrarSesion,
  contarSesionesActivas,
} = require('../auth/sesiones');
const { registrarIntentoLogin } = require('../auth/bloqueo');

const router = express.Router();

async function auditar({ usuarioId, evento, resultado, ipOrigen, detalle }) {
  try {
    await query(
      `INSERT INTO auditoria_iam (usuario_id, evento, recurso, resultado, ip_origen, detalle)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        usuarioId || null,
        evento,
        '/api/auth/totp/verificar',
        resultado,
        ipOrigen || '127.0.0.1',
        detalle || '',
      ]
    );
  } catch (_err) {
    // La auditoria no debe convertir un fallo de autenticacion en un 500.
  }
}

// POST /api/auth/totp/verificar
// Unico punto que crea la sesion tras validar el segundo factor (CTL-T1-C02).
router.post('/verificar', async (req, res, next) => {
  const ipOrigen = req.ip || '127.0.0.1';
  const desafioToken = String(req.body?.desafioToken || '').trim();
  const codigo = String(req.body?.codigo || '').trim();

  try {
    if (!desafioToken || !codigo) {
      return res.status(400).json({ error: 'Debe proporcionar desafio y codigo' });
    }

    let payload;
    try {
      payload = verificarDesafio(desafioToken);
    } catch (_err) {
      await auditar({
        evento: 'totp_desafio_invalido',
        resultado: 'denegado',
        ipOrigen,
      });
      return res.status(401).json({ error: 'Codigo invalido o expirado' });
    }

    const resultado = await query(
      `SELECT id, nombre_completo, correo, rol, activo,
              totp_habilitado, totp_secreto_cifrado, totp_ultimo_paso
       FROM usuarios
       WHERE id = $1`,
      [payload.sub]
    );

    if (resultado.rowCount === 0) {
      await auditar({
        evento: 'totp_usuario_inexistente',
        resultado: 'denegado',
        ipOrigen,
      });
      return res.status(401).json({ error: 'Codigo invalido o expirado' });
    }

    const usuario = resultado.rows[0];
    if (!usuario.activo) {
      await auditar({
        usuarioId: usuario.id,
        evento: 'totp_usuario_inactivo',
        resultado: 'denegado',
        ipOrigen,
      });
      return res.status(401).json({ error: 'Codigo invalido o expirado' });
    }

    const factor = await evaluarSegundoFactor(usuario, {
      codigoTotp: codigo,
      desafioToken,
      ipOrigen,
    });

    if (factor.estado !== 'ok') {
      await auditar({
        usuarioId: usuario.id,
        evento: 'totp_fallido',
        resultado: 'denegado',
        ipOrigen,
        detalle: factor.motivo || factor.estado,
      });
      return res.status(401).json({ error: 'Codigo invalido o expirado' });
    }

    const tokens = emitirParTokens(usuario);
    await registrarSesion({
      usuarioId: usuario.id,
      jti: tokens.jti,
      ipOrigen,
      userAgent: req.headers['user-agent'],
    });
    await registrarIntentoLogin({
      correo: usuario.correo,
      ipOrigen,
      exitoso: true,
      motivo: 'login_totp_ok',
    });
    await auditar({
      usuarioId: usuario.id,
      evento: 'totp_verificado',
      resultado: 'permitido',
      ipOrigen,
    });

    const sesionesActivas = await contarSesionesActivas(usuario.id);

    return res.status(200).json({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiraEn: tokens.expiraEn,
      sesionesActivas,
      usuario: {
        id: usuario.id,
        nombreCompleto: usuario.nombre_completo,
        correo: usuario.correo,
        rol: usuario.rol,
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
