# 07 — Mapa de Superficie IAM (Línea Base `v0.1`)

Documento de mano para **C2 (Diagnóstico)** y **C3 (Endurecimiento)**. Permite atacar y luego endurecer cada control del Tema 1 sin ambigüedad.

## 1. Flujo de autenticación y sesión en `v0.1`

1. **Formulario de login:** `software/public/index.html` → envía `POST /api/auth/login` (`{ correo, contrasena }`).
2. **Almacenamiento en cliente:** `localStorage` (`sga_access_token` y `sga_refresh_token` en `software/public/app.js`).
3. **Envío en peticiones API:** cabecera `Authorization: Bearer <accessToken>`.
4. **Tipo y vida del token en `v0.1`:** JWT firmado con HMAC-SHA256 (`JWT_SECRET`), expiración de **24 h** (`JWT_EXPIRES_IN`), validado sin consultar estado en servidor.
5. **Tabla de usuarios y roles:** `usuarios(id, nombre_completo, correo, rol, password_hash, totp_habilitado, totp_secreto_cifrado, totp_ultimo_paso, activo)`.
6. **Tabla de sesiones:** `sesiones(id, usuario_id, jti, familia_id, refresh_hash, activa, ip_origen, user_agent, creada_en, expira_en, revocada_en)`.
7. **Middleware de autenticación y autorización:** `software/src/middleware/autenticacion.js` y `software/src/middleware/autorizacion.js`.

---

## 2. Mapa exacto de debilidades IAM (`v0.1`) → Controles (`v0.3`)

| Control | Ataque / Inspección | Archivo y líneas en `v0.1` | Comportamiento vulnerable en `v0.1` | Comportamiento exigido en `v0.3` (C3) |
|---|---|---|---|---|
| **T1-C01** Hash lento | `INS-01` | `software/src/auth/password.js:14-21` y `seed.sql` | Almacena contraseñas con **SHA-1 sin sal** (40 hex chars). | Argon2id (`m=64 MB, t=3, p=1`) o bcrypt (coste ≥ 12), rehash al iniciar sesión, longitud ≥ 12. |
| **T1-C02** TOTP | `ATA-04` | `software/src/auth/totp.js:13-19`, `src/routes/auth.routes.js:61-70` | `requiereTotp()` devuelve siempre `false`; login otorga sesión solo con contraseña y sin anti-replay. | RFC 6238 (6 dígitos, 30 s, secreto 160 bits cifrado), QR, ventana ±1, `mfa_required` y rechazo de OTP reutilizado (`401`). |
| **T1-C03** Tokens cortos + refresh rotativo | `ATA-03` | `software/src/auth/tokens.js:18-49`, `src/auth/sesiones.js:34-37`, `src/middleware/autenticacion.js:12-32`, `src/routes/auth.routes.js:103-147` | Access JWT dura `24h`, `POST /api/auth/logout` no revoca `jti` en BD, `POST /api/auth/refresh` reutiliza el mismo refresh sin rotar. | Access ≤ 15 min, refresh opaco ≥ 256 bits hasheado en BD, un solo uso con revocación de familia ante reutilización y revocación real en logout (`401`). |
| **T1-C04** Sesión única | `ATA-05` | `software/src/auth/sesiones.js:15-22`, `src/middleware/autenticacion.js:12-32` | Cada login inserta una nueva fila activa en `sesiones` sin revocar sesiones anteriores; ambos tokens funcionan en paralelo. | Nuevo login revoca la sesión previa en BD; el middleware verifica sesión activa y devuelve `401` al token desplazado. |
| **T1-C05** Bloqueo temporal | `ATA-01`, `ATA-06` | `software/src/auth/bloqueo.js:15-17`, `src/routes/auth.routes.js:19-60` | `verificarBloqueo()` siempre devuelve `{ bloqueado: false }`; acepta 50+ intentos seguidos y distingue *"Usuario no encontrado"* vs *"Contraseña incorrecta"*. | 5 fallos en 15 min → bloqueo 15 min (`423`/`429`) por cuenta + IP, desbloqueo automático, mensaje genérico sin enumeración. |
| **T1-C06** Roles y autorización por objeto | `ATA-02` | `software/src/middleware/autorizacion.js:13-25`, `src/routes/notas.routes.js:12-160`, `usuarios.routes.js`, `matriculas.routes.js`, `auditoria.routes.js` | `requerirRoles()` y `verificarPropiedadRecurso()` dejan pasar cualquier usuario autenticado. `estudiante1` puede leer/editar `nota #2` de `estudiante2`, ver `/api/usuarios/1` y `/api/auditoria`. | Denegar por defecto, RBAC desde sesión de servidor y validación de propiedad (`estudiante_id` / `docente_id`) devolviendo `403` sin filtrar datos. |

---

## 3. Endpoints con identificadores objetivo de IDOR/BOLA (`ATA-02`)

- `GET /api/notas/2` (autenticado como `estudiante1@example.test`, id `7`, accede a la nota de `estudiante2`, id `8`).
- `PUT /api/notas/2` (autenticado como `estudiante1@example.test`, modifica la nota de `estudiante2`).
- `GET /api/matriculas/2` (matrícula de `estudiante2`).
- `GET /api/usuarios/1` (perfil de `admin1`).
- `GET /api/auditoria` (bitácora administrativa accesible como `estudiante1`).

---

## 4. Consulta directa de inspección BD (`INS-01`)

```sql
SELECT id, correo, rol, LEFT(password_hash, 12) AS prefijo_hash, LENGTH(password_hash) AS largo
FROM usuarios
ORDER BY id;
```

En `v0.1` devuelve 40 caracteres hexadecimales (SHA-1 sin sal). En `v0.3` debe devolver prefijo `$argon2id$` o `$2b$`.
