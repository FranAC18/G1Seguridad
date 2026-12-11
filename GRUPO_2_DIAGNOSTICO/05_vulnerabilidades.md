# 05 — Vulnerabilidades identificadas

- Integrantes: Eduardo Gines y Miguel Segovia.
- Línea base: v0.1-repo.
- SHA: 2c33c82aa5ecff78788de273fa0df950e3c43f52.
- Estado: revisión estática preliminar.

## Hallazgos iniciales

| ID | Hallazgo | Archivo de referencia | Control |
|---|---|---|---|
| H01 | El código genera hashes de contraseñas con SHA-1. | software/src/auth/password.js:14 | T1-C01 |
| H02 | La función que determina si se requiere TOTP devuelve falso. | software/src/auth/totp.js:13 | T1-C02 |
| H03 | La función de cierre no revoca la sesión en el servidor. | software/src/auth/sesiones.js:34 | T1-C03 |
| H04 | Se registran sesiones sin invalidar las anteriores. | software/src/auth/sesiones.js:15 | T1-C04 |
| H05 | La función de bloqueo no aplica un bloqueo temporal. | software/src/auth/bloqueo.js:15 | T1-C05 |
| H06 | Las comprobaciones de rol y propiedad son permisivas. | software/src/middleware/autorizacion.js:13 | T1-C06 |

### Evidencia de H06

La revisión de software/src/middleware/autorizacion.js, líneas 13–25,
muestra que las funciones de comprobación de roles y propiedad llaman
a next() sin realizar esas comprobaciones.

Evidencia estática: evidencias/EV-C2-CODIGO-01.png.
La respuesta de las rutas debe evaluarse por separado.

## Observaciones adicionales

- Las rutas de cambio de nombre y de estado dependen de los middlewares
  permisivos: software/src/routes/usuarios.routes.js:48 y :75.
- Las rutas de notas y matrículas incluyen listados sin filtro por
  propietario: software/src/routes/notas.routes.js:12 y
  software/src/routes/matriculas.routes.js:12.
- El detalle de una materia consulta notas y correos de estudiantes:
  software/src/routes/materias.routes.js:33.
- El listado de materias en software/src/routes/materias.routes.js:11
  consulta agregados; la exposición de notas y correos individuales
  corresponde a la consulta del detalle, no al listado.
- La renovación consulta el usuario sin comprobar su estado activo:
  software/src/routes/auth.routes.js:103.
- El login comprueba si la cuenta está inactiva antes de validar la
  contraseña: software/src/routes/auth.routes.js:53.

Estos hallazgos provienen de la lectura del código. Sus efectos y códigos
HTTP deben comprobarse y registrarse con evidencia real.
