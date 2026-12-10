'use strict';

/**
 * Contrasenas ficticias del seed de C1, indexadas por id de usuario.
 *
 * Solo se usan para migrar los hashes SHA-1 de la linea base a bcrypt en
 * `npm run reset`. No se exponen por API ni se registran en logs.
 * Fuente: README.md, seccion "Cuentas ficticias sembradas".
 */
const CREDENCIALES_LAB = Object.freeze({
  1: 'AdminLab2026!',
  2: 'SoporteLab2026!',
  3: 'DocenteLab1!',
  4: 'DocenteLab2!',
  5: 'Verano2026!',
  6: 'DocenteLab4!',
  7: 'Estudiante123',
  8: 'Verano2026!',
  9: 'Verano2026!',
  10: 'Campus2026!',
  11: 'EstudioLab5!',
  12: 'EstudioLab6!',
});

module.exports = { CREDENCIALES_LAB };
