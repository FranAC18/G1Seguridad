# 05 — Handoff de C3 a C4 (verificación)

- **Fecha:** 2026-12-12
- **Emisor:** C3 — Omar (`@OmarFProg`) y Landa (`@Angellanda10`)
- **Receptor:** C4 — Jordy y Jordan
- **Base para verificar:** `main d4eaef8` (seis controles fusionados); tag de
  cierre `v0.3-endurecimiento` (lo crea el DIR).
- **Regla:** todas las cuentas, contraseñas y secretos TOTP son ficticios de
  laboratorio; no hay datos reales.

## 1. Controles y evidencia

| Control | Qué cambió | Evidencia |
|---|---|---|
| CTL-T1-C01 | bcrypt coste 12, rehash y política de contraseñas | `02_controles/CTL-T1-C01.md`, `EV-C3-ENDURE-CTL-T1-C01-01..03` |
| CTL-T1-C02 | TOTP obligatorio, enrolamiento y anti-replay | `02_controles/CTL-T1-C02.md`, `EV-C3-ENDURE-CTL-T1-C02-02..09` |
| CTL-T1-C03 | access ≤ 15 min, refresh opaco rotativo y logout real | `02_controles/CTL-T1-C03.md`, `EV-C3-ENDURE-CTL-T1-C03-01..07` |
| CTL-T1-C04 | sesión única por usuario, revocación atómica y concurrencia | `02_controles/CTL-T1-C04.md`, `EV-C3-ENDURE-CTL-T1-C04-01..06` |
| CTL-T1-C05 | bloqueo 5/15 min, `423` + `Retry-After` | `02_controles/CTL-T1-C05.md`, `EV-C3-ENDURE-CTL-T1-C05-01..04`, `EV-...-UI-*` |
| CTL-T1-C06 | RBAC, autorización por objeto y UI por rol | `02_controles/CTL-T1-C06.md`, `EV-C3-ENDURE-CTL-T1-C06-01..08` |

Matriz de permisos: `config/matriz_permisos.md`.
Matriz de trazabilidad: `matriz_trazabilidad.csv`.
Commits por control: `03_commits.md`.

## 2. Entorno reproducible

```bash
cd G1Seguridad
docker compose --env-file .env -f software/docker-compose.yml up -d postgres
cd software
npm ci
npm run reset
npm run c01 && npm run c03 && npm run c04 && npm run c05 && npm run c06
npm run iam && npm run smoke
npm run check
```

`npm run reset` recrea el esquema, los 12 usuarios ficticios, las 10 materias,
12 matrículas, 12 notas y provisiona los secretos TOTP de laboratorio.

## 3. Cuentas ficticias para repetir ATA-02 / ATA-05

| id | correo | rol | Uso |
|---:|---|---|---|
| 1 | `admin1@example.test` | administrador | Control total; auditoría y usuarios |
| 3 | `docente1@example.test` | docente | Dueño de materias 1, 2 y 9; notas 1, 2, 3 y 12 |
| 4 | `docente2@example.test` | docente | Dueño de materias 3, 4 y 10 |
| 7 | `estudiante1@example.test` | estudiante | Notas 1 y 7; matrículas 1 y 7 |
| 8 | `estudiante2@example.test` | estudiante | Objetivo IDOR: nota 2 y matrícula 2 |

Contraseñas ficticias: `software/db/credenciales_lab.js` y la sección de
cuentas del `README.md` raíz. No se copian aquí para no duplicar la fuente.

## 4. TOTP de laboratorio

- Secretos deterministas: `GRUPO_3_ENDURECIMIENTO/config/totp_lab.csv`
  (ficticios; no usar fuera del laboratorio).
- Generación de códigos en pruebas: `software/db/totp_lab.js` y
  `otplib.generate({ secret, period })`.
- En suites: `TOTP_PERIOD=1` y `TOTP_VENTANA=1`. No se desactiva el
  anti-replay; para un segundo login se espera el paso siguiente o se usa
  otro usuario.

## 5. Repetición de los ataques

- **ATA-02 (IDOR/BOLA):** autenticarse como `estudiante1` y solicitar
  `/api/notas/2`, `/api/usuarios/1`, `/api/matriculas/2` y
  `/api/materias/2`. Esperado: `403 {"error":"Acceso denegado"}` sin datos.
  Propios: `/api/notas/1`, `/api/usuarios/7`, `/api/matriculas/1`,
  `/api/materias/1` → `200`, con solo sus notas en la materia.
- **ATA-05 (sesiones concurrentes):** dos logins TOTP válidos del mismo
  usuario en pasos distintos. El access anterior → `401` con
  `codigo: "sesion_invalida"`; el nuevo → `200`; una sola sesión activa.

## 6. Límites conocidos

- **C04:** fusionado en `main` (#46, `d4eaef8`); 7/7 con concurrencia
  serializada. Pendiente del DIR: tag `v0.3-endurecimiento` y cierre de #23.
- **C06:** fusionado en `main` (#48, `6644403`); 15/15 y UI por rol verificada
  (evidencias 05–08).
- **F0-08:** falta la confirmación física de la app TOTP en el teléfono; el
  reloj fue validado contra `time.windows.com`.
- **C02:** mantiene las firmas de sesión de v0.1 en su rama histórica; el
  contrato 4.2 quedó cubierto por C03/C04 en `main`.
- **Logout con access vencido:** límite de cliente aceptado; la UI #44
  refresca y luego cierra.
- **Riesgos residuales aceptados:** tokens en `localStorage` (Tema 2), sin CSP,
  sin rate limiting general (Tema 4), enrolamiento TOTP en el primer login y
  dependencia del reloj (±1 paso de 30 s). Análisis por control en
  [`07_limites_y_pendientes.md`](07_limites_y_pendientes.md) §1.
