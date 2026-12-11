'use strict';

/**
 * Helper de laboratorio: imprime el codigo TOTP actual de un correo ficticio.
 * Uso: node scripts/totp_lab.js admin1@example.test
 * No se importa desde el servidor.
 */
const { codigoActual, CORREO_SIN_TOTP } = require('../db/totp_lab');

async function main() {
  const correo = process.argv[2];
  if (!correo) {
    console.error('Uso: node scripts/totp_lab.js <correo@example.test>');
    process.exitCode = 1;
    return;
  }

  if (String(correo).trim().toLowerCase() === CORREO_SIN_TOTP) {
    console.error(`${CORREO_SIN_TOTP} no tiene TOTP: debe enrolarse en el primer login`);
    process.exitCode = 1;
    return;
  }

  console.log(await codigoActual(correo));
}

main().catch((err) => {
  console.error('[TOTP] Error:', err.message);
  process.exitCode = 1;
});
