# CTL-T1-C03 — Access corto, refresh opaco rotativo y logout real

- **Célula:** C3 — endurecimiento IAM (Tema 1)
- **Dueño:** Omar (backend)
- **Revisora:** Landa (UI y revisión cruzada)
- **Rama:** `c3/omar/feat-ctl-t1-c03-tokens-refresh`
- **Commit de código:** `6a94dfd066221bdce40698ea4bd1efff9810f51c` (fix TTL; base funcional `bdee487`)
- **Base:** `main cea2b18` (C01, C05 y C02 integrados)
- **Norma:** ISO/IEC 27002:2022 8.5 · NIST SP 800-53 Rev. 5 AC-12 y SC-23 ·
  NCI-CGE 410-13 num. 12
- **Ataque:** ATA-03 (reutilización de token robado después de logout/refresh)

## 1. Línea base v0.1

- `software/src/auth/tokens.js:18-49`: access JWT de vida larga
  (`JWT_EXPIRES_IN`, 24 h por defecto) y refresh JWT de 7 días, reutilizable.
- `software/src/auth/sesiones.js:15-22`: cada login inserta una sesión sin
  revocar las anteriores; no existe rotación ni familia.
- `software/src/auth/sesiones.js:34-37`: el logout no revoca nada en servidor.
- `software/src/routes/auth.routes.js:120-152`: `/refresh` verifica el refresh
  como JWT y devuelve el mismo refresh; no hay un solo uso ni detección de
  reutilización.
- `software/db/schema.sql`: no existía `refresh_tokens`.

## 2. Cambio implementado

### Esquema

`software/db/schema.sql:64-74` agrega `refresh_tokens` con `token_hash CHAR(64)
UNIQUE`, `familia_id`, `usado`, `reemplazado_por` y expiración. Índices en
`:97-98` por sesión y familia.

### Configuración

`software/src/config/env.js:61-64`:

- `accessTokenTtl`: `ACCESS_TOKEN_TTL` acotado a 900 s; un valor mayor,
  invalido o vacio vuelve a `15m`.
- `refreshTokenTtlDias = REFRESH_TOKEN_TTL_DIAS || 7`.

### Tokens

`software/src/auth/tokens.js`:

- `:15-32` `emitirAccessToken`: JWT HS256 con `sub`, `correo`, `rol`,
  `nombre`, `jti` y `tipo: 'access'`; TTL corto.
- `:34-36` `generarRefreshToken`: 48 bytes aleatorios en base64url
  (>= 256 bits).
- `:38-40` `hashRefreshToken`: SHA-256 hexadecimal.
- `:42-48` `verificarAccessToken`: valida firma HS256 y exige
  `tipo === 'access'`.

### Sesiones y rotación

`software/src/auth/sesiones.js`:

- `:25-42` `revocarSesionesPrevias`: CTE atómica que desactiva sesiones y
  marca sus refresh tokens como usados.
- `:44-54` `crearSesion`: inserta sesión con `familia_id`, expiración, IP y UA;
  devuelve `sesion_id`.
- `:56-68` `guardarRefreshToken`: guarda únicamente el SHA-256.
- `:149-163` `verificarSesionActiva`: sesión activa/vigente y usuario activo.
- `:165-179` `revocarFamiliaTx`: revoca sesiones y refresh tokens de la familia.
- `:181-276` `rotarRefresh`: transacción con `FOR UPDATE`, actualización
  atómica `usado = TRUE WHERE usado = FALSE`, inserción del reemplazo,
  `reemplazado_por`, nuevo `jti` y emisión del access.
- `:278-316` `revocarPorLogout`: revoca sesión y tokens de la familia.
- `:317-329` `revocarFamilia`: versión transaccional reutilizable.
- `:331-339` `contarSesionesActivas`.

### Middleware

`software/src/middleware/autenticacion.js:13-54`: verifica el access,
rechaza desafíos MFA, consulta `verificarSesionActiva` y carga rol/estado desde
la BD. Si la sesión no existe o fue revocada:
`401 { codigo: 'sesion_invalida' }`.

### Rutas

`software/src/routes/auth.routes.js`:

- `/login` conserva el desafío MFA; no crea sesión ni emite tokens.
- `:136-171` `/refresh`: hash del token, `rotarRefresh`, 200 con par nuevo;
  401 `refresh_reutilizado` o `refresh_invalido`.
- `:174-184` `/logout`: revoca en servidor con `revocarPorLogout`.
- `:187-206` `/perfil`: ya no devuelve `jti`.

`software/src/routes/totp.routes.js:104-153`: tras el segundo factor revoca
sesiones previas, crea sesión/familia, guarda el hash del refresh y emite el
access. La sesión no se crea con la sola contraseña.

## 3. Contrato

- Access JWT HS256, TTL máximo 15 min por defecto, con `jti` y
  `tipo: 'access'`.
- Refresh opaco de 48 bytes base64url; en BD solo SHA-256.
- Un refresh se usa una sola vez. Reutilizarlo revoca toda la familia.
- `/refresh` rota el refresh y el `jti`; el access anterior deja de servir.
- Logout revoca sesión y refresh tokens; el access queda inválido.
- La sesión se crea únicamente tras contraseña + TOTP.
- Errores: 401 `refresh_reutilizado`, 401 `refresh_invalido`,
  401 `sesion_invalida`.

## 4. Pruebas

Commit probado: `bdee487`, árbol limpio, Node v24.22.1, PostgreSQL 16.

| Prueba | Comando | Resultado |
|---|---|---|
| Suite C03 | `npm run c03` | **7/7 pass** |
| Regresión C01 | `npm run c01` | **8/8 pass** |
| Regresión C02 | `npm run iam` | **9/9 pass** |
| Regresión C05 | `npm run c05` | **16/16 pass** |
| Smoke | `npm run smoke` | **7/7 pass** |
| Script de verificación | `npm run verificar-tokens` | **resultado=OK** |
| Sintaxis | `npm run check` | exit 0 |

Casos C03: access vencido, rotación con invalidación del access anterior,
reutilización con revocación de familia, logout real, hash SHA-256 en BD y
refresh inexistente.

## 5. Evidencias

- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C03-01_refresh_rotado.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C03-02_reutilizacion.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C03-03_logout.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C03-04_bd_hash.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C03-05_verificar_tokens.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C03-07_ttl_cap.log`

Salida de `npm run verificar-tokens` (O-38):

```text
[CTL-T1-C03] Verificacion de tokens
usuario=estudiante1@example.test config_access=15m config_refresh_dias=7
access_ttl_segundos=900 access_tipo=access
refresh_largo=64 refresh_es_jwt=false hash_largo=64
rotacion=ok jti_rotado=true access_viejo=invalido access_nuevo=activo
reutilizacion=reutilizado familia_revocada=si refresh_nuevo=invalido
logout=ok access_tras_logout=invalido refresh_tras_logout=invalido
resultado=OK
```

El script no se expone por HTTP, no imprime tokens en claro y limpia sus
propias familias al terminar.

Salida de `EV-C3-ENDURE-CTL-T1-C03-07_ttl_cap.log`:

```text
ACCESS_TOKEN_TTL=sin variable -> 15m
ACCESS_TOKEN_TTL=1s -> 1s
ACCESS_TOKEN_TTL=900s -> 900s
ACCESS_TOKEN_TTL=15m -> 15m
ACCESS_TOKEN_TTL=14m -> 14m
ACCESS_TOKEN_TTL=901s -> 15m
ACCESS_TOKEN_TTL=30m -> 15m
ACCESS_TOKEN_TTL=1h -> 15m
ACCESS_TOKEN_TTL=texto -> 15m
```

La evidencia 04 se conserva como log crudo de la consulta (hash de 64 hex,
ausencia del token claro y `sesiones.refresh_hash` legado en NULL); no se
generó PNG porque no hay cliente gráfico de BD en la estación y el log es
reproducible.

## 6. Riesgos y límites

- **R-C03-01 — Refresh concurrente.** Dos pestañas pueden intentar rotar a la
  vez; la BD garantiza un solo éxito y revoca la familia ante reutilización.
  La UI debe usar single-flight y un reintento único (Landa, rama UI C03).
- **R-C03-02 — Dependencia de BD.** Todo request autenticado consulta la
  sesión; una caída de PostgreSQL devuelve 500, no un acceso degradado.
- **R-C03-03 — Revocación de familia.** Un refresh reutilizado invalida todas
  las sesiones de la familia; es el comportamiento buscado.
- **R-C03-04 — Cookies/CSRF.** Los tokens siguen en el cliente; HttpOnly,
  SameSite y CSRF pertenecen a los Temas 2/3.
- **R-C03-05 — C04.** `revocarSesionesPrevias` ya impide sesiones simultáneas,
  pero la prueba formal de sesión única corresponde a C04.

## 7. Trazabilidad

- Issue: #22
- Plan: `PlanEndurecimento_Grupo_3_Omar.txt` §6, O-30 a O-38
- Contrato: `PlanGeneralGrupo3.txt` §4.2 y §4.4
- Decisiones: D-C3-06, D-C3-07, D-C3-08, D-C3-09, D-C3-10
- Orden de integración: C01 → C05 → C03 → C04 → C02 → C06
