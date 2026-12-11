# Políticas IAM de la célula C3

Documento operativo de los controles implementados por C3 sobre `software/`.
No contiene secretos ni credenciales.

## CTL-T1-C01 — Contraseñas

- Hash: bcryptjs, coste 12 (mínimo forzado en `software/src/config/env.js`).
- Longitud: 12 a 72 bytes UTF-8; no se impone composición forzada.
- Lista de claves comunes rechazadas en el alta/cambio.
- Compatibilidad: hashes SHA-1 legados se verifican con comparación de tiempo
  constante y se rehashean a bcrypt en el primer login válido.
- Usuario inexistente: se verifica contra `HASH_SENUELO` para no revelar
  existencia por tiempo de respuesta.

## CTL-T1-C05 — Bloqueo por intentos fallidos

Parámetros nominales:

| Variable | Default | Mínimo | Descripción |
|---|---:|---:|---|
| `BLOQUEO_UMBRAL` | 5 | 5 | Fallos de contraseña para activar el bloqueo |
| `BLOQUEO_VENTANA_MIN` | 15 | 1 | Ventana de conteo en minutos |
| `BLOQUEO_DURACION_MIN` | 15 | 1 | Duración del bloqueo en minutos |

Una variable vacía, `0`, negativa o no numérica no puede desactivar el
control: se aplica el mínimo indicado.

Contrato HTTP del login:

- Credenciales inválidas (correo inexistente, cuenta inactiva o contraseña
  incorrecta): `401 { "error": "Credenciales invalidas" }`, idéntico en los
  tres casos.
- Bloqueo activo: `423`, cabecera `Retry-After: <segundos>` y cuerpo
  `{ "error": "Cuenta temporalmente bloqueada", "reintentarEnSegundos": <segundos> }`.
- El bloqueo se evalúa antes de buscar al usuario y antes de verificar la
  contraseña. Un intento bloqueado no se registra como fallo nuevo.
- Una contraseña correcta durante el bloqueo también recibe `423` y no emite
  tokens.
- No se usa `429`: se reserva para un rate limit general del Tema 4.

Motivos que cuentan para el bloqueo de contraseña (lista blanca):

- `usuario_no_existe`
- `cuenta_inactiva`
- `contrasena_invalida`

`totp_invalido` y cualquier motivo no listado no cuentan. Los fallos TOTP se
auditan en `auditoria_iam`, no en `intentos_login`.

Auditoría:

- Evento `BLOQUEO_LOGIN`, recurso `/api/auth/login`, resultado `denegado`.
- El detalle no incluye correo, contraseña, hash ni código TOTP.

Límite conocido:

- El contador por IP usa `req.ip` sin proxy. En el laboratorio todas las
  peticiones llegan desde `127.0.0.1`, por lo que 5 fallos bloquean también a
  las demás cuentas durante la ventana. Es el comportamiento acordado; las
  pruebas deben reiniciar la base (`npm run reset`) entre secuencias.
- No se confía en `X-Forwarded-For` ni se habilita `trust proxy` en el
  laboratorio.
