'use strict';

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const QRCode = require('qrcode');
const { generateSecret, verify, generateURI } = require('otplib');
const config = require('../config/env');
const { query } = require('../config/db');

/**
 * Modulo de doble factor de autenticacion (TOTP - RFC 6238).
 *
 * Control: CTL-T1-C02 (ATA-04).
 * - Secreto de 160 bits cifrado con AES-256-GCM antes de persistirse.
 * - Enrolamiento en el primer login mediante QR y URI otpauth://.
 * - Ventana configurable (por defecto +/- 1 paso de 30 s).
 * - Anti-replay atomico sobre usuarios.totp_ultimo_paso.
 */

const PREFIJO_CIFRADO = 'v1:';
const LONGITUD_CLAVE = 32;
const DERIVACION_DESAFIO = 'sga-mfa-desafio-v1';
let claveCache = null;
let claveDesafioCache = null;

function obtenerClaveCifrado() {
  if (claveCache) return claveCache;

  if (config.totp.encKey) {
    const clave = Buffer.from(config.totp.encKey, 'base64');
    if (clave.length !== LONGITUD_CLAVE) {
      throw new Error('TOTP_ENC_KEY debe contener exactamente 32 bytes en base64');
    }
    claveCache = clave;
    return claveCache;
  }

  // Derivacion determinista para el laboratorio; en produccion se exige
  // TOTP_ENC_KEY para no depender del secreto de firma JWT.
  claveCache = crypto.scryptSync(config.jwtSecret, 'sga-totp-v1', LONGITUD_CLAVE);
  return claveCache;
}

function generarSecreto() {
  // otplib v13 entrega 32 caracteres base32 (160 bits) sin argumentos.
  return generateSecret();
}

/**
 * Clave exclusiva del desafio MFA. Se deriva del secreto de sesion con una
 * sal distinta a la del cifrado TOTP, de modo que un desafioToken jamas
 * valida como access token aunque comparta algoritmo y emisor.
 */
function obtenerClaveDesafio() {
  if (claveDesafioCache) return claveDesafioCache;
  claveDesafioCache = crypto.scryptSync(
    config.jwtSecret,
    DERIVACION_DESAFIO,
    LONGITUD_CLAVE
  );
  return claveDesafioCache;
}

function cifrarSecreto(secreto) {
  const clave = obtenerClaveCifrado();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', clave, iv);
  const cifrado = Buffer.concat([
    cipher.update(String(secreto), 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return `${PREFIJO_CIFRADO}${iv.toString('base64')}:${tag.toString('base64')}:${cifrado.toString('base64')}`;
}

function descifrarSecreto(texto) {
  try {
    const valor = String(texto || '');
    if (!valor.startsWith(PREFIJO_CIFRADO)) {
      throw new Error('Formato de secreto TOTP desconocido');
    }

    const partes = valor.slice(PREFIJO_CIFRADO.length).split(':');
    if (partes.length !== 3) {
      throw new Error('Secreto TOTP incompleto');
    }

    const [ivB64, tagB64, cifradoB64] = partes;
    const iv = Buffer.from(ivB64, 'base64');
    const tag = Buffer.from(tagB64, 'base64');
    const cifrado = Buffer.from(cifradoB64, 'base64');
    if (iv.length !== 12 || tag.length !== 16 || cifrado.length === 0) {
      throw new Error('Componentes de cifrado invalidos');
    }

    const decipher = crypto.createDecipheriv('aes-256-gcm', obtenerClaveCifrado(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(cifrado), decipher.final()]).toString('utf8');
  } catch (_err) {
    throw new Error('No fue posible descifrar el secreto TOTP');
  }
}

function construirOtpauthUri(correo, secreto) {
  return generateURI({
    issuer: config.totp.issuer,
    label: correo,
    secret: secreto,
    period: config.totp.period,
  });
}

function generarDesafio(usuario) {
  return jwt.sign(
    {
      sub: usuario.id,
      proposito: 'mfa',
      nonce: crypto.randomUUID(),
    },
    obtenerClaveDesafio(),
    { algorithm: 'HS256', expiresIn: '5m' }
  );
}

function verificarDesafio(token) {
  const payload = jwt.verify(String(token || ''), obtenerClaveDesafio(), {
    algorithms: ['HS256'],
  });

  if (payload.proposito !== 'mfa' || !Number.isInteger(Number(payload.sub))) {
    throw new Error('Desafio MFA invalido');
  }

  return payload;
}

async function verificarYConsumirCodigo(usuario, codigo) {
  const token = String(codigo || '').trim();
  if (!/^\d{6}$/.test(token)) {
    return { ok: false, motivo: 'formato' };
  }

  if (!usuario.totp_secreto_cifrado) {
    return { ok: false, motivo: 'sin_secreto' };
  }

  let secreto;
  try {
    secreto = descifrarSecreto(usuario.totp_secreto_cifrado);
  } catch (_err) {
    return { ok: false, motivo: 'secreto_invalido' };
  }

  let resultado;
  try {
    resultado = await verify({
      secret: secreto,
      token,
      window: config.totp.ventana,
      period: config.totp.period,
    });
  } catch (_err) {
    return { ok: false, motivo: 'invalido' };
  }

  if (!resultado || resultado.valid !== true) {
    return { ok: false, motivo: 'invalido' };
  }

  const paso = Number(resultado.timeStep);
  const actualizado = await query(
    `UPDATE usuarios
     SET totp_ultimo_paso = $1
     WHERE id = $2
       AND (totp_ultimo_paso IS NULL OR totp_ultimo_paso < $1)
     RETURNING id`,
    [paso, usuario.id]
  );

  if (actualizado.rowCount === 0) {
    return { ok: false, motivo: 'replay' };
  }

  return { ok: true, paso };
}

async function asegurarSecretoPendiente(usuario) {
  if (usuario.totp_secreto_cifrado) {
    return descifrarSecreto(usuario.totp_secreto_cifrado);
  }

  const secreto = generarSecreto();
  const cifrado = cifrarSecreto(secreto);

  const actualizado = await query(
    `UPDATE usuarios
     SET totp_secreto_cifrado = $1, totp_habilitado = FALSE, totp_ultimo_paso = NULL
     WHERE id = $2 AND totp_secreto_cifrado IS NULL
     RETURNING totp_secreto_cifrado`,
    [cifrado, usuario.id]
  );

  if (actualizado.rowCount === 1) {
    return secreto;
  }

  // Otro login gano la carrera de enrolamiento: usar el secreto ya guardado.
  const vigente = await query(
    'SELECT totp_secreto_cifrado FROM usuarios WHERE id = $1',
    [usuario.id]
  );
  if (vigente.rowCount === 0 || !vigente.rows[0].totp_secreto_cifrado) {
    throw new Error('No fue posible provisionar el secreto TOTP');
  }
  return descifrarSecreto(vigente.rows[0].totp_secreto_cifrado);
}

/**
 * Contrato 4.2: decide el estado del segundo factor.
 * Estados: 'verificacion_requerida', 'enrolamiento_requerido',
 *          'codigo_invalido', 'desafio_invalido', 'ok'.
 */
async function evaluarSegundoFactor(
  usuario,
  { codigoTotp, desafioToken, ipOrigen } = {}
) {
  const codigo = codigoTotp === undefined || codigoTotp === null
    ? ''
    : String(codigoTotp).trim();

  if (codigo) {
    if (!desafioToken) {
      return { estado: 'desafio_invalido', ipOrigen };
    }

    let payload;
    try {
      payload = verificarDesafio(desafioToken);
    } catch (_err) {
      return { estado: 'desafio_invalido', ipOrigen };
    }

    if (String(payload.sub) !== String(usuario.id)) {
      return { estado: 'desafio_invalido', ipOrigen };
    }

    const resultado = await verificarYConsumirCodigo(usuario, codigo);
    if (!resultado.ok) {
      // ipOrigen queda disponible para el bloqueo por intentos de C05.
      return { estado: 'codigo_invalido', motivo: resultado.motivo, ipOrigen };
    }

    if (!usuario.totp_habilitado) {
      await query('UPDATE usuarios SET totp_habilitado = TRUE WHERE id = $1', [
        usuario.id,
      ]);
    }

    return { estado: 'ok', paso: resultado.paso };
  }

  if (usuario.totp_habilitado && usuario.totp_secreto_cifrado) {
    return {
      estado: 'verificacion_requerida',
      desafioToken: generarDesafio(usuario),
    };
  }

  const secreto = await asegurarSecretoPendiente(usuario);
  const otpauthUri = construirOtpauthUri(usuario.correo, secreto);
  const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 220,
  });

  return {
    estado: 'enrolamiento_requerido',
    desafioToken: generarDesafio(usuario),
    otpauthUri,
    qrDataUrl,
  };
}

module.exports = {
  generarSecreto,
  cifrarSecreto,
  descifrarSecreto,
  construirOtpauthUri,
  generarDesafio,
  verificarDesafio,
  verificarYConsumirCodigo,
  evaluarSegundoFactor,
};
