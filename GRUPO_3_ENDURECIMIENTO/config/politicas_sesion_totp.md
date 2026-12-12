# Políticas consolidadas de sesión y TOTP (C02/C03/C04)

- **Fecha:** 2026-12-12
- **Base:** `main f1e8cde`
- **Alcance:** parámetros efectivos de los controles `CTL-T1-C02`, `CTL-T1-C03`
  y `CTL-T1-C04`, con la referencia `archivo:línea` de la implementación.

## CTL-T1-C02 — TOTP obligatorio

| Parámetro | Valor efectivo | Código |
|---|---|---|
| Secreto | 160 bits; base32 de `otplib` | `software/src/auth/totp.js:44` |
| Cifrado | AES-256-GCM; formato `v1:iv:tag:ct` | `software/src/auth/totp.js:64-103` |
| Clave | `TOTP_ENC_KEY` (32 bytes base64) o derivada de `JWT_SECRET` | `software/src/auth/totp.js:26-42` |
| Algoritmo | RFC 6238, 6 dígitos, periodo 30 s | `software/src/config/env.js:72-77` |
| Ventana | ±1 paso | `software/src/config/env.js:74` |
| Anti-replay | Consumo atómico de `usuarios.totp_ultimo_paso` | `software/src/auth/totp.js:138-186` |
| Desafío | JWT HS256 de 5 min, `proposito: mfa`, clave derivada | `software/src/auth/totp.js:105-136` |
| Enrolamiento | Primer login sin secreto; QR y `otpauth://` | `software/src/auth/totp.js:188-222` |
| Recovery | **No implementado**; ver `07_limites_y_pendientes.md` §3 | — |

El login con contraseña válida no crea sesión: solo responde `mfa_required` o
`mfa_enrolamiento_requerido` (`software/src/routes/auth.routes.js:108-125`).
La sesión se crea únicamente en `POST /api/auth/totp/verificar`
(`software/src/routes/totp.routes.js:38-153`).

## CTL-T1-C03 — Access corto y refresh rotativo

| Parámetro | Valor efectivo | Código |
|---|---|---|
| Access token | JWT HS256, TTL máximo 900 s (15 min) | `software/src/config/env.js:28-46`, `:63` |
| Refresh token | 48 bytes aleatorios base64url (≥ 256 bits) | `software/src/auth/tokens.js:34-36` |
| Persistencia | Solo SHA-256 en `refresh_tokens.token_hash` | `software/src/auth/tokens.js:38-40` |
| Vigencia | 7 días por defecto (`REFRESH_TOKEN_TTL_DIAS`) | `software/src/config/env.js:64` |
| Uso | Un solo uso; rotación transaccional con `FOR UPDATE` | `software/src/auth/sesiones.js:181-276` |
| Reutilización | Revoca la familia completa y devuelve 401 `refresh_reutilizado` | `software/src/auth/sesiones.js:181-276`, `software/src/routes/auth.routes.js:136-171` |
| Logout | Revoca sesión y refresh de la familia | `software/src/auth/sesiones.js:278-316` |
| Validación | Consulta la sesión en BD en cada request | `software/src/middleware/autenticacion.js:13-56` |

## CTL-T1-C04 — Sesión única por usuario

| Regla | Implementación |
|---|---|
| Un solo login activo por usuario | `crearSesionUnica()` revoca las sesiones previas y crea la nueva en una transacción (`software/src/auth/sesiones.js:80-147`) |
| Logins concurrentes | `SELECT ... FOR UPDATE` sobre la fila del usuario serializa la transacción |
| Token desplazado | `verificarSesionActiva()` devuelve `null`; el middleware responde `401 { codigo: "sesion_invalida" }` (`software/src/middleware/autenticacion.js:33-40`) |
| Creación de sesión | Solo después del segundo factor (`software/src/routes/totp.routes.js:104-121`) |

## Variables de entorno

| Variable | Default | Mínimo / límite | Efecto |
|---|---:|---:|---|
| `ACCESS_TOKEN_TTL` | `15m` | ≤ 900 s | Un valor mayor vuelve a `15m` |
| `REFRESH_TOKEN_TTL_DIAS` | 7 | numérico | Vigencia del refresh |
| `TOTP_VENTANA` | 1 | 1 (configurado) | Ventana ±1 en laboratorio; el código no impone un tope si se cambia la variable |
| `TOTP_PERIOD` | 30 | 30 | Periodo RFC 6238 |
| `TOTP_ENC_KEY` | vacío | 32 bytes base64 | Clave AES-256-GCM; si falta, se deriva en laboratorio |
| `JWT_SECRET` | clave de laboratorio | — | Firma de access y derivación de claves |

Los valores no pueden desactivar el control: el TTL se acota a 900 s y las
variables de bloqueo tienen mínimos forzados. Excepción conocida:
`TOTP_VENTANA` se toma tal cual; el despliegue y las suites lo fijan en 1, pero
el código no impone un tope. Un valor mayor amplía la aceptación del código
TOTP y se registra en `07_limites_y_pendientes.md`.
