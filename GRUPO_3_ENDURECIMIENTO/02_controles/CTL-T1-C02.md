# CTL-T1-C02 — TOTP obligatorio (RFC 6238)

- **Célula:** C3 — `GRUPO_3_ENDURECIMIENTO`
- **Control:** `CTL-T1-C02`
- **Ataque cubierto:** `ATA-04` (acceso con solo contraseña; OTP reutilizado)
- **Dueña:** Landa (`@Angellanda10`) — frontend y módulo TOTP
- **Revisor:** Omar (`@OmarFProg`)
- **Issue:** [#24](https://github.com/FranAC18/G1Seguridad/issues/24)
- **Rama:** `c3/landa/feat-ctl-t1-c02-totp`
- **Estado:** implementado y probado en rama; **no fusionado** (Gate 2 abierto)
- **Norma:** ISO/IEC 27002:2022 8.5 · NIST SP 800-53 Rev. 5 IA-2(1), IA-2(2) · NCI-CGE 410-13 num. 3

## 1. Línea base (v0.1)

| Archivo:línea | Debilidad |
|---|---|
| `software/src/auth/totp.js:13-19` | `requiereTotp()` devuelve siempre `false`; `verificarCodigoTotp()` devuelve siempre `true`. |
| `software/src/routes/auth.routes.js:63-72` | El gancho TOTP nunca se ejecuta: el login emite tokens solo con contraseña. |
| `software/db/seed.sql` | `totp_habilitado` y `totp_secreto_cifrado` sin uso real; no hay anti-replay. |

Consecuencia: `admin1` obtiene una sesión válida sin segundo factor; cualquier código
—incluso reutilizado— sería aceptado si el gancho estuviera activo.

## 2. Cambio implementado

| Archivo | Línea | Cambio |
|---|---|---|
| `software/src/auth/totp.js` | 24-45 | Clave AES-256-GCM desde `TOTP_ENC_KEY` (32 bytes base64) o `scryptSync(JWT_SECRET, 'sga-totp-v1', 32)`; `generarSecreto()` con `otplib` v13 (base32 de 160 bits). |
| `software/src/auth/totp.js` | 47-86 | `cifrarSecreto()` / `descifrarSecreto()` con formato `v1:iv:tag:ct`; IV de 12 bytes y tag GCM de 16. |
| `software/src/auth/totp.js` | 104-136 | URI `otpauth://` con emisor `SGA-IAM-Lab`; desafío JWT HS256 de 5 min con `proposito: 'mfa'` y `nonce`, firmado con clave derivada `scryptSync(JWT_SECRET, 'sga-mfa-desafio-v1', 32)` (distinta de la de sesión y del cifrado). |
| `software/src/auth/totp.js` | 138-186 | `verificarYConsumirCodigo()`: formato de 6 dígitos, `verify({ window: ±1, period: 30 })` y consumo atómico del paso. |
| `software/src/auth/totp.js` | 188-285 | `asegurarSecretoPendiente()` (carrera de enrolamiento) y `evaluarSegundoFactor()`, que recibe `ipOrigen` y lo devuelve en los fallos para el futuro bloqueo TOTP de C05. Estados: `verificacion_requerida`, `enrolamiento_requerido`, `codigo_invalido`, `desafio_invalido`, `ok`. |
| `software/src/routes/totp.routes.js` | 36-147 | `POST /api/auth/totp/verificar`: valida desafío, usuario activo y código; recién entonces registra la sesión y emite tokens. Audita el fallo sin código ni secreto. |
| `software/src/middleware/autenticacion.js` | 20-26 | Rechaza con `401` todo JWT que porte `proposito` (desafío MFA) o `tipo: 'mfa'`: un desafío nunca autentica en `/api/notas`, `/api/usuarios` ni `/api/auth/perfil`. |
| `software/src/routes/auth.routes.js` | 62-72 | El login valida la contraseña y **no** emite sesión: responde `mfa_required` o `mfa_enrolamiento_requerido` con `desafioToken`. |
| `software/src/app.js` | 44 | Montaje `app.use('/api/auth/totp', totpRoutes)`. |
| `software/src/config/env.js` | 34-39 | `totp.issuer`, `totp.ventana=1`, `totp.period=30`, `totp.encKey`. |
| `software/db/provisionar_totp.js` | 16-66 | Provisión idempotente: 11 usuarios con secreto cifrado y `totp_habilitado=true`; `estudiante6` (id 12) queda sin secreto para enrolamiento. Rechaza ejecutarse con `NODE_ENV=production`. |
| `software/db/totp_lab.js` | 4-8 | Guarda de carga: con `NODE_ENV=production` el módulo lanza error, de modo que los secretos ficticios no entran al runtime. |
| `software/db/seed.js` | 16-25 | `require('./provisionar_totp')` es perezoso y solo se ejecuta fuera de producción; en producción imprime que la provisión se omitió. |
| `software/public/index.html` | 119-128 | Sección `#login-totp` accesible (`aria-live`, label, `autocomplete="one-time-code"`), QR oculto por defecto. |
| `software/public/js/app.js` | 71-179 | Segundo paso en memoria (`desafioMfa`, sin `localStorage`), QR solo en enrolamiento, reintento tras 401, vuelta al login si el desafío venció y cancelación. |
| `software/public/css/layout.css` | 108-119 | `.qr` con máximo 220 px, centrado y sin estilos inline. |

## 3. Flujo

1. `POST /api/auth/login` con correo y contraseña.
2. Si la contraseña es válida y el usuario ya tiene TOTP:
   `200 { mfa_required: true, desafioToken }`.
3. Si no tiene secreto: se genera uno de 160 bits, se cifra, se guarda como pendiente
   (`totp_habilitado=false`) y se responde
   `200 { mfa_enrolamiento_requerido: true, desafioToken, otpauthUri, qrDataUrl }`.
4. La UI muestra el QR (solo enrolamiento) y pide el código de 6 dígitos.
5. `POST /api/auth/totp/verificar` valida el desafío y el código; si es correcto:
   marca `totp_habilitado=true` (enrolamiento), actualiza `totp_ultimo_paso`,
   registra la sesión y devuelve `accessToken` y `refreshToken`.
6. Código inválido, vencido o reutilizado: `401 { error: "Codigo invalido o expirado" }`
   sin distinguir el motivo y sin crear sesión.
7. Si el desafío de 5 minutos vence, la UI vuelve al formulario de correo y
   contraseña con el mensaje "La verificación expiró. Inicie sesión de nuevo."

## 4. Cifrado del secreto

- AES-256-GCM; IV aleatorio de 12 bytes por operación; tag de autenticación de 16 bytes.
- Formato persistido: `v1:<iv_b64>:<tag_b64>:<ct_b64>` (89 caracteres en el seed).
- Sin `TOTP_ENC_KEY`, la clave se deriva con `scryptSync(JWT_SECRET, 'sga-totp-v1', 32)`
  para el laboratorio; en producción se exige la variable dedicada.
- El secreto no se registra en logs ni se devuelve por API después del enrolamiento.
- `descifrarSecreto()` falla de forma controlada ante prefijo, longitudes o tag inválidos.

## 5. Anti-replay

```sql
UPDATE usuarios
SET totp_ultimo_paso = $1
WHERE id = $2
  AND (totp_ultimo_paso IS NULL OR totp_ultimo_paso < $1)
RETURNING id;
```

- Si `rowCount = 0`, el paso ya fue usado o es anterior: `{ ok:false, motivo:'replay' }`.
- La comparación y el consumo ocurren en una sola sentencia: dos peticiones concurrentes
  con el mismo código no pueden ganar ambas.
- Ventana ±1 paso (30 s por paso, RFC 6238) para tolerar desfase de reloj; no se acepta
  el mismo paso dos veces.

## 6. Pruebas ejecutadas

| Prueba | Comando | Resultado |
|---|---|---|
| Suite C02 (9 casos) | `cd software && npm run iam` | **9/9 pass, 0 fail** |
| Aislamiento de secretos | subproceso con `NODE_ENV=production` que requiere `db/totp_lab.js` | **falla como se espera** (los secretos de laboratorio no cargan en producción) |
| Regresión PR #30 | `node --test --test-name-pattern='desafioToken MFA\|proposito mfa' tests/iam.test.js` | **2/2 pass**: `Bearer desafioToken -> 401` en `/api/auth/perfil`, `/api/notas` y `/api/usuarios`; JWT con `proposito:'mfa'` firmado con el secreto de sesión -> `401` |
| Smoke base | `cd software && npm run smoke` | **7/7 pass, 0 fail** |
| Flujo real con servidor en `127.0.0.1:3000` | login → TOTP → perfil | `200` con tokens; replay `401`; código alterado `401` |
| Cifrado en BD | consulta a `usuarios.totp_secreto_cifrado` | prefijo `v1:` = `true`; contiene base32 = `false` |
| Interfaz | Chrome headless contra el servidor local | QR de enrolamiento y campo de código renderizados |
| UI E2E | Chrome CDP: código inválido, código válido y desafío vencido | error sin perder el desafío; panel tras código válido; vuelta al login al vencer |

Evidencias:

- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C02-02_replay_401.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C02-03_iam_tests.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C02-05_smoke.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C02-06_ui_e2e.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C02-07_regresion_bearer_401.log`
- `04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C02-01_qr_enrolamiento.png`
- `04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C02-04_login_dos_pasos.png`

## 7. Límites y dependencias

- **Aislamiento del desafío MFA:** el `desafioToken` se firma con
  `scryptSync(JWT_SECRET, 'sga-mfa-desafio-v1', 32)`, clave distinta de la de sesión.
  Además `requerirAutenticacion()` rechaza cualquier payload con `proposito` o
  `tipo:'mfa'`. Un desafío no puede usarse como Bearer en `/api/notas`,
  `/api/usuarios` ni `/api/auth/perfil` (regresión EV-...-07).
- **C03/C04 pendientes en `main`:** la sesión se registra con `registrarSesion()` de v0.1
  (access de 24 h, refresh estático). Al fusionarse C03/C04 debe cambiarse por
  `emitirAccessToken`/`crearSesion`/`revocarSesionesPrevias` y volver a probar.
- **Revocación de sesiones previas:** no implementada en esta rama; pertenece a C04.
- **C05:** el fallo TOTP no incrementa el bloqueo de contraseña; se audita como
  `totp_fallido`. El bloqueo por intentos sigue siendo responsabilidad de C05.
- **Dependencias:** `otplib@13.6.0` y `qrcode@1.5.4` fueron agregados a
  `software/package.json` y `package-lock.json`; el dueño del lockfile es Omar y debe
  revisarlo en el PR para evitar un segundo `npm install`.
- **Secretos de laboratorio:** `software/db/totp_lab.js` y
  `GRUPO_3_ENDURECIMIENTO/config/totp_lab.csv` contienen secretos ficticios y
  deterministas. `totp_lab.js` lanza error con `NODE_ENV=production`,
  `provisionarTotpSemilla()` rechaza ejecutarse en producción y `seed.js` ni
  siquiera requiere el módulo en ese entorno. No deben existir en producción.
- **Reloj:** el TOTP exige sincronización NTP del equipo y del teléfono. Verificado en
  la estación Landa con desfase de +0.55 s frente a `time.windows.com`.
- **Fuera de alcance:** CSP, cookies HttpOnly, SRI, clickjacking y cifrado de
  `localStorage` pertenecen al Tema 2.
