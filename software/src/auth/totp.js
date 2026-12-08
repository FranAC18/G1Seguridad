'use strict';

/**
 * Modulo de doble factor de autenticacion (TOTP - RFC 6238).
 *
 * LINEA BASE v0.1 (Hallazgo ATA-04 / Control futuro CTL-T1-C02):
 * TOTP no es exigido durante el inicio de sesion; el login emite sesion
 * unicamente con contrasena y no valida codigos OTP ni anti-replay.
 * En v0.3 (C3) debe implementarse enrolamiento QR, secreto de 160 bits cifrado,
 * ventana +/- 1 paso de 30s y rechazo de codigos reutilizados.
 */

function requiereTotp(_usuario) {
  return false;
}

async function verificarCodigoTotp(_usuario, _codigo) {
  return true;
}

module.exports = {
  requiereTotp,
  verificarCodigoTotp,
};
