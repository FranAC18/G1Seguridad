# CTL-T1-C04 — Sesión única por usuario

- **Célula:** C3 — endurecimiento IAM (Tema 1)
- **Dueño:** Omar (backend)
- **Revisora:** Landa (UI y revisión cruzada)
- **Rama:** `c3/omar/feat-ctl-t1-c04-sesion-unica`
- **Commit de código:** `3b7e3a0` (serialización de concurrencia, sobre `1c644e4`)
- **Base:** `main 6644403` (rebase final; C03, UI #44 y C06 integrados)
- **Issue:** #23
- **Norma:** ISO/IEC 27002:2022 5.15 · NIST SP 800-53 Rev. 5 AC-10 ·
  NCI-CGE 410-13 num. 2
- **Ataque:** ATA-05 (sesiones concurrentes)

## 1. Línea base

- `software/src/auth/sesiones.js:15-22` (v0.1): cada login insertaba una
  sesión sin revocar las anteriores.
- `software/src/middleware/autenticacion.js:12-32` (v0.1): solo validaba la
  firma del JWT; no consultaba el estado de la sesión.
- `software/src/routes/totp.routes.js` (pre-C04): tras el TOTP se ejecutaban
  por separado revocar sesiones, crear sesión y guardar refresh. Un fallo
  intermedio podía dejar al usuario sin sesión o con una sesión huérfana.
- C03 dejó el contador y el middleware listos, pero faltaba la prueba formal
  de segundo login y la atomicidad.

## 2. Cambio implementado

### Helper transaccional

`software/src/auth/sesiones.js:80-147`:

```text
crearSesionUnica({ usuarioId, jti, familiaId, ip, ua, expiraEn, refreshToken })
```

Dentro de `BEGIN`/`COMMIT`:

1. desactiva las sesiones activas del usuario;
2. marca como usados sus refresh tokens;
3. inserta la nueva sesión;
4. inserta el SHA-256 del refresh;
5. `COMMIT`.

Cualquier error ejecuta `ROLLBACK`: las sesiones previas siguen activas y sus
refresh tokens no se consumen. No se crea una sesión huérfana.

La transacción, por sí sola, no serializa dos logins simultáneos: ambas
transacciones pueden leer el estado anterior a su `COMMIT` y dejar dos sesiones
activas. El helper toma `SELECT ... FOR UPDATE` sobre la fila del usuario antes
de revocar; el segundo login espera al `COMMIT` del primero y revoca la sesión
recién creada. La prueba concurrente con 5 llamadas deja exactamente una sesión
activa y un refresh sin usar.

### Integración TOTP

`software/src/routes/totp.routes.js:104-121`: después de
`factor.estado === 'ok'`, genera `jti`/familia/refresh y llama una sola vez a
`crearSesionUnica`. Se eliminó la secuencia separada
`revocarSesionesPrevias` → `crearSesion` → `guardarRefreshToken`.

Un TOTP inválido, vencido o reutilizado retorna antes y no toca las sesiones.

### Middleware y contador

`software/src/middleware/autenticacion.js:33-40` ya consulta
`verificarSesionActiva`; un access de una sesión revocada recibe:

```json
{ "error": "Sesion invalida o expirada", "codigo": "sesion_invalida" }
```

`contarSesionesActivas` devuelve 1 tras el segundo login y 0 tras logout.

## 3. Contrato

- Un solo inicio de sesión activo por usuario.
- El segundo login válido revoca la sesión anterior y sus refresh tokens.
- El access anterior → 401 `sesion_invalida`.
- El access nuevo → 200.
- `sesionesActivas` = 1 tras el segundo login; 0 tras logout.
- TOTP inválido o reutilizado no revoca la sesión vigente.
- El refresh de la sesión desplazada → 401.
- Logout revoca sesión y familia.
- La revocación ocurre después de contraseña + TOTP, nunca antes.

## 4. Pruebas

Commit probado: `3b7e3a0`, árbol limpio, Node v24.22.1, PostgreSQL 16.

| Prueba | Comando | Resultado |
|---|---|---|
| Suite C04 | `npm run c04` | **7/7 pass** |
| Concurrencia (5 logins simultáneos) | incluida en `npm run c04` | **1 sesión activa, 1 refresh sin usar** |
| Revalidación del head `3a6571c` (2026-12-11) | `npm run reset && npm run c04` | **6/6 pass, 0 fail** |
| Regresión C01 | `npm run c01` | **8/8 pass** |
| Regresión C03 | `npm run c03` | **7/7 pass** |
| Regresión C02 | `npm run iam` | **9/9 pass** |
| Regresión C05 | `npm run c05` | **16/16 pass** |
| Smoke | `npm run smoke` | **7/7 pass** |
| Sintaxis | `npm run check` | exit 0 |

Matriz cubierta:

```text
C04-1  primer login TOTP, una sesión
C04-2  segundo login, access anterior 401
C04-3  access nuevo 200
C04-4  sesiones activas = 1
C04-5  logout, contador = 0
C04-6  TOTP inválido no revoca
C04-7  fallo de inserción -> rollback
C04-8  reutilizar código TOTP -> 401 sin revocar
C04-9  refresh de sesión desplazada -> 401
C04-10 dos navegadores/UI: sesión única OK; hallazgo SPA sin redirección,
       corregido por PR UI #44 (no incluido en 7be9a27)
C04-11 cinco crearSesionUnica concurrentes -> 1 activa y 1 refresh sin usar
```

## 5. Evidencias

- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C04-01_sesion_unica.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C04-02_bd_sesiones.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C04-03_atomicidad.log`
- `04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C04-04_ui_dos_navegadores.png`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C04-04_ui_dos_navegadores.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C04-05_rerun.log` (revalidación sobre
  `3a6571c`: c04 6/6 y regresión completa)
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C04-06_concurrencia.log` (head
  `3b7e3a0`: c04 7/7, incluida la prueba concurrente)

SHA256 en `04_pruebas/resultados.md`.

Nota de rebase: las evidencias 01–04 se generaron antes del rebase sobre
`c969f97`/`7be9a27`. El rebase no cambió el árbol de C04 (diff idéntico) y el
baseline posterior sobre `55b9fb9` volvió a pasar.

## 6. Riesgos y límites

- **R-C04-01 — Revocar antes del TOTP.** Un atacante con la contraseña podría
  cerrar la sesión de la víctima. Mitigación: el helper solo se llama tras
  `factor.estado === 'ok'`; prueba C04-6.
- **R-C04-02 — Fallo entre revocar y crear.** Mitigación: transacción única y
  rollback; prueba C04-7.
- **R-C04-03 — Anti-replay TOTP.** El mismo código no sirve para el segundo
  login. Se usa `TOTP_PERIOD=1` en pruebas; no se desactiva el anti-replay.
- **R-C04-04 — Concurrencia.** Mitigado: `SELECT ... FOR UPDATE` sobre la
  fila del usuario serializa los logins; prueba C04-11 con 5 llamadas
  simultáneas deja una sola sesión activa y un solo refresh sin usar. Sin el
  bloqueo, la prueba reproducía 5 sesiones activas.
- **R-C04-05 — UI.** El primer navegador recibe 401 y la recarga vuelve al
  login. Hallazgo: el clic SPA no redirigía tras el 401 en `7be9a27`. El PR UI
  #44 (single-flight + `sga:sesion-expirada`) lo corrige; debe integrarse antes
  de que C04 llegue a main. La sesión única del servidor sí funciona.
- **R-C04-06 — Logout con access vencido.** Límite aceptado: `/logout` exige
  access; la UI #44 refresca y luego cierra. No se amplía C04.

## 7. Trazabilidad

- Issue: #23
- Plan: `Documentacion/DesarrolloTareasOmar/PlanC04/PlanC04.txt`
- Subplan: `PlanEndurecimento_Grupo_3_Omar.txt` §7 (O-40 a O-47)
- Decisiones: D-C3-06, D-C3-10, D-C3-14
- Orden de integración: C01 → C05 → C03 → C04 → C02 → C06
- Base final: `main 6644403` (rebase del 2026-12-12)
