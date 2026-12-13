# 01 — Guion de la Presentación y Textos Base de Diapositivas (C6)

> **Estado:** **COMPLETO Y ACTUALIZADO CON GATE 4 (`v0.4-verificacion`, `874d4e2`).** Guion estructurado de **11:40 min** con **10/10 oradores**, textos base de diapositivas y cifras reales verificadas de C1–C4.
> **Regla de exposición:** Este guion contiene **puntos clave por orador (NO texto para leer)**. Todos los integrantes deben dominar cualquier control para la defensa cruzada (Guía §9).

- **Duración objetivo:** **11 min 40 s** (rango exigido: 10–12 min; se cronometra en `04_ensayo.md`).
- **Diapositivas:** **12 láminas exactas** (máximo 12; una sola idea principal por lámina; maquetación visual de Jordan en `02_diapositivas.pptx`).
- **Demo en vivo (≤ 3 min, dentro de la lámina 9):** SGA en `http://127.0.0.1:3000` con datos ficticios (`@example.test`), ejecutando **únicamente `ATA-02` (IDOR) y `ATA-03` (token tras logout)** mediante los **scripts PowerShell reales de C2** (`GRUPO_2_DIAGNOSTICO/scripts/ATA-02_idor_bola.ps1` y `ATA-03_token_tras_logout.ps1`). No se usa Hydra/Burp/ZAP en la demo porque no corresponden al diagnóstico real.
- **Plan B (respaldo de demo y ataques complementarios):** respaldo doble con **capturas reales de la corrida de C4** (`GRUPO_4_VERIFICACION/02_antes_despues/<ATA>/despues/capturas/` y `Grupo1_IAM_Recursos/01_evidencias_c4/`, según `03_demo_checklist.md`) y **videos cortos alojados en Drive** (`Grupo1_IAM_Recursos/02_videos/`, fuera de Git conforme a `R-08`) para `ATA-01`, `ATA-05`, TOTP y respaldo de la demo.

---

## 1. Mapa general de 12 diapositivas, tiempos y reparto de los 10 integrantes

| # | Diapositiva (1 idea central) | Orador asignado (Célula) | Tiempo | Fuente real en el repositorio | Estado |
|---:|---|---|---:|---|---|
| 1 | Portada — Grupo 1 · Tema 1 (IAM) | Jefferson Jordan (C1) | 0:20 | `README.md`, `GRUPO_5_DOCUMENTO/informe/main.tex` | Listo (`02_diapositivas.pptx`) |
| 2 | Problema IAM y alcance ético | Jefferson Jordan (C1) | 0:50 | `00_GOBIERNO/DECISIONES.md` (D-05, D-13), COIP art. 234 | Listo (`02_diapositivas.pptx`) |
| 3 | El software auditado (SGA) | Franklin Acero (C1) | 1:00 | `GRUPO_1_DEFINICION_SOFTWARE/02..03`, `diagramas/arquitectura.png` | Listo (`02_diapositivas.pptx`) |
| 4 | Metodología y gobierno Git | Franklin Acero (C1) | 0:50 | `00_GOBIERNO/DECISIONES.md` (D-01, D-08, D-10) | Listo (`02_diapositivas.pptx`) |
| 5 | Los 6 controles IAM y normas | Alex Lema (C5) | 0:55 | Guía §4, `GRUPO_5_DOCUMENTO/informe/tablas/tab06_alineacion_normativa.tex` | Listo (`02_diapositivas.pptx`) |
| 6 | Diagnóstico sobre `v0.1-repo` | Eduardo Gines (0:40) + Miguel Segovia (0:40) (C2) | 1:20 | `GRUPO_6_DIFUSION/recursos/EV-C6-DIFUSION-STRIDE-01_alta_resolucion.png`, `02_matriz_riesgos.csv`, `06_linea_base_metricas.csv` | Listo (`02_diapositivas.pptx`) |
| 7 | Endurecimiento `T1-C01..C06` | Omar Figueroa (0:55) + Angel Landazuri (0:35) (C3) | 1:30 | `GRUPO_3_ENDURECIMIENTO/03_commits.md`, `04_pruebas/capturas/` | Listo (`02_diapositivas.pptx`) |
| 8 | Verificación antes / después | Jordy Caranqui (C4) | 1:00 | `GRUPO_4_VERIFICACION/04_tabla_comparativa.md`, `03_metricas_comparativas.csv` | Actualizado con `v0.4` |
| 9 | Demo en vivo (`ATA-02` + `ATA-03`) | Jordan Álava (C4/C6) | 2:00 | `03_demo_checklist.md`, `GRUPO_2_DIAGNOSTICO/scripts/ATA-02..03` | Actualizado con Plan B |
| 10 | Riesgo residual y límites | Jordy Caranqui (C4) | 0:45 | `GRUPO_4_VERIFICACION/05_riesgo_residual.md` (`O-C4-01..04`, `RR-01..06`) | Actualizado con `v0.4` |
| 11 | Trazabilidad y trabajo en equipo | Bryan Andrade (C5/C6) | 0:40 | `GRUPO_5_DOCUMENTO/02_trazabilidad.md`, `GRUPO_4_VERIFICACION/matriz_trazabilidad.csv`, `git log` | Actualizado con `v0.4` |
| 12 | Conclusiones y cierre | Bryan Andrade (C5/C6) | 0:30 | `GRUPO_5_DOCUMENTO/informe/secciones/07_conclusiones_limitaciones.tex` | Actualizado con `v0.4` |
| | **TOTAL** | **10 de 10 integrantes** | **11:40** | *(Margen de 20 s dentro del tope de 12:00)* | |

---

## 2. Textos base de referencia de las diapositivas 1 a 5

### Diapositiva 1 — Portada *(0:20 · Jefferson)*
- **Título:** Auditoría y endurecimiento IAM en el Sistema de Gestión Académica (SGA)
- **Subtítulo:** Seguridad Informática — Grupo 1 · Tema 1: Gestión de Identidad y Accesos (IAM)
- **Pie institucional:** ESPOCH · Facultad de Informática y Electrónica · Ciclo 2026-2S
- **Integrantes (10):** Bryan Andrade, Jordan Álava, Omar Figueroa, Miguel Segovia, Jordy Caranqui, Franklin Acero, Alex Lema, Jefferson Jordan, Eduardo Gines, Angel Landazuri.

### Diapositiva 2 — Problema IAM y alcance ético *(0:50 · Jefferson)*
- **Idea central:** Demostrar con evidencia reproducible que el SGA era vulnerable en identidad/accesos y que 6 controles normativos corrigen las fallas.
- **Viñetas para pantalla:**
  - **Objetivo:** Probar *antes → control → después* con evidencia reproducible y trazabilidad normativa.
  - **Riesgo crítico:** Fallos de control de acceso y autenticación encabezan OWASP Top 10:2025 y API Security Top 10.
  - **Laboratorio aislado:** Solo software propio en `127.0.0.1:3000`, 100 % offline.
  - **Ética y legalidad:** Datos 100 % ficticios (`@example.test`), cartas éticas firmadas, respeto al **COIP art. 234**.

### Diapositiva 3 — El software auditado: SGA *(1:00 · Franklin)*
- **Idea central:** Un único sistema propio con autenticación local, CRUD completo y API REST sobre PostgreSQL.
- **Viñetas para pantalla:**
  - **Stack:** SPA vanilla offline + API REST Node.js/Express + PostgreSQL 16 (Docker 1-clic en `127.0.0.1`).
  - **Módulos CRUD:** Usuarios, materias, matrículas, calificaciones y bitácora `auditoria_iam` (7 tablas + `refresh_tokens`).
  - **Datos de laboratorio:** 12 cuentas ficticias (`admin`, `docente`, `estudiante`), 10 materias, 12 matrículas y 12 notas.
  - **Superficie IAM:** Reglas de propiedad por objeto definidas en `matriz_roles.csv`.
- **Visual:** [`GRUPO_1_DEFINICION_SOFTWARE/diagramas/arquitectura.png`](../GRUPO_1_DEFINICION_SOFTWARE/diagramas/arquitectura.png).

### Diapositiva 4 — Metodología de tres fases y trazabilidad Git *(0:50 · Franklin)*
- **Idea central:** Comparación científica antes/después ejecutada sobre SHAs congelados y monorepo auditable.
- **Viñetas para pantalla:**
  - **Fase 1 — Diagnóstico (`v0.1-repo` → `v0.2-diagnostico`):** STRIDE, 12 riesgos y ataques iniciales con scripts PowerShell reproducibles.
  - **Fase 2 — Endurecimiento (`v0.3-endurecimiento`):** 6 controles `T1-C01..C06`, un commit y PR dedicado por control.
  - **Fase 3 — Verificación (`v0.4-verificacion`):** Repetición exacta de los ataques + pruebas `EXT-01..06` y matriz consolidada.
  - **Gobierno Git:** Monorepo, 6 células (`C1`–`C6`), `main` protegida, CI guardián y 10 autores reales.

### Diapositiva 5 — Los 6 controles mínimos y alineación normativa *(0:55 · Alex)*
- **Idea central:** Cada control técnico responde a requisitos concretos de ISO/IEC 27002:2022, NIST SP 800-53 Rev. 5 y NCI-CGE 410.

| Control | Mecanismo en SGA | ISO 27002:2022 | NIST SP 800-53 | NCI (CGE) |
|---|---|---|---|---|
| `T1-C01` | Hash lento `bcrypt` coste 12 | 5.17 | IA-5(1) | 410-13 num. 3 |
| `T1-C02` | Doble factor TOTP (RFC 6238) | 8.5 | IA-2(1), IA-2(2) | 410-13 num. 3 |
| `T1-C03` | Access ≤ 15 min + refresh rotativo | 8.5 | AC-12, SC-23 | 410-13 num. 12 |
| `T1-C04` | Sesión única por usuario | 5.15 | AC-10 | 410-13 num. 2 |
| `T1-C05` | Bloqueo 5 fallos / 15 min (HTTP 423) | 8.5 | AC-7 | 410-13 num. 3 |
| `T1-C06` | RBAC + propiedad por objeto (HTTP 403) | 5.15, 5.18, 8.3 | AC-3, AC-6 | 410-13.3-4; 410-08.5 |

---

## 3. Guion por puntos clave de los oradores (NO texto para leer)

### Bloque 1 — Apertura y alcance (Láminas 1–2 · **Jefferson**, 1:10)
- Presentar al Grupo 1 y el Tema 1 (IAM) sobre el SGA propio.
- Recalcar el objetivo de la guía: evidencia demostrable de vulnerabilidad inicial, corrección en código y respaldo normativo.
- Destacar que todo el laboratorio operó en `127.0.0.1` con datos `@example.test`, cartas éticas firmadas y cumplimiento del COIP art. 234.

### Bloque 2 — Software y metodología (Láminas 3–4 · **Franklin**, 1:50)
- Explicar en 3 frases el flujo SPA → API Express → PostgreSQL 16 y los 3 roles (`admin`, `docente`, `estudiante`).
- Señalar dónde vivían las debilidades iniciales (`src/auth/` y `src/middleware/autorizacion.js`) congeladas en `v0.1-repo` (`2c33c82`).
- Explicar el valor del monorepo y los tags congelados (`v0.1` a `v0.4`): permiten comparar exactamente el mismo software antes y después con historial limpio por integrante.

### Bloque 3 — Marco normativo (Lámina 5 · **Alex**, 0:55)
- Mostrar que los 6 controles cubren las familias de autenticación (`5.17`, `8.5` / `IA-2`, `IA-5`), control de sesión (`AC-10`, `AC-12`, `SC-23`), fuerza bruta (`AC-7`) y autorización granular (`5.15`, `5.18`, `8.3` / `AC-3`, `AC-6`).
- Mencionar la correspondencia con la normativa ecuatoriana del sector público (**NCI-CGE 410-13** y **410-08 num. 5**).

### Bloque 4 — Diagnóstico en `v0.1-repo` (Lámina 6 · **Eduardo** 0:40 + **Miguel** 0:40)
- **Eduardo (STRIDE + ataques):**
  - Mostrar `EV-C6-DIFUSION-STRIDE-01_alta_resolucion.png`: las 6 categorías aplicadas a 3 fronteras de confianza.
  - Aclarar con transparencia que se ejecutaron **scripts PowerShell reproducibles** (`GRUPO_2_DIAGNOSTICO/scripts/`) sobre `v0.1-repo`.
  - Cifras reales: `ATA-01` (50 intentos sin bloqueo, 2062,4 int/min, acceso en intento 50 y enumeración de usuario) y `ATA-02` (7/7 casos IDOR devolvieron HTTP 200).
- **Miguel (riesgos + hallazgos restantes):**
  - 12 riesgos priorizados (`R03` severidad 20 por SHA-1 sin sal en `INS-01`: 12 hashes de 40 hex).
  - `ATA-03` (access de 86 400 s y refresh aceptados con 200 tras logout), `ATA-04` (login 200 sin TOTP), `ATA-05` (2 sesiones activas simultáneas) y `ATA-06` (3/12 cuentas comprometidas).

### Bloque 5 — Endurecimiento `T1-C01..C06` (Lámina 7 · **Omar** 0:55 + **Angel Landazuri** 0:35)
- **Omar (`C01`, `C03`, `C04`, `C05`, `C06`):**
  - `T1-C01` (`9856ba6`): `bcryptjs` coste 12 (`$2b$12$`), `HASH_SENUELO`, rehash al login y política ≥ 12 bytes (`D-16`).
  - `T1-C03` (`412cb0c`): access ≤ 15 min, refresh opaco 48 B hasheado SHA-256, rotación de un solo uso con revocación de familia, UI *single-flight* (`#44`) y logout real.
  - `T1-C04` (`d4eaef8`): `SELECT ... FOR UPDATE` serializa logins concurrentes (5 paralelos → 1 sesión).
  - `T1-C05` (`61c1b3b`): 5 fallos / 15 min por cuenta e IP → HTTP `423` + `Retry-After` y mensaje genérico.
  - `T1-C06` (`6644403`): RBAC desde BD, propiedad por objeto (HTTP `403` + auditoría `ACCESO_DENEGADO`) y UI por rol.
- **Angel Landazuri (`C02`):**
  - `T1-C02` (`7b86b4b`): TOTP obligatorio RFC 6238 (`otplib`), secreto cifrado AES-256-GCM en BD (prefijo `v1:`), enrolamiento QR sin fuga de secreto, desafío JWT con `proposito: 'mfa'` (rechazado con 401 como Bearer) y anti-replay por `timeStep`.
  - Cobertura de pruebas C3: 69 casos verdes (`c01` 8/8, `iam` 9/9, `c03` 7/7, `c04` 7/7, `c05` 16/16, `c06` 15/15, `smoke` 7/7) y 0 vulnerabilidades en `npm audit`.

### Bloque 6 — Verificación antes/después y riesgo residual (Láminas 8 y 10 · **Jordy**, 1:45)
- **Lámina 8 (Resultados reales `v0.4-verificacion` sobre `bda48e2`):**
  - Repetibilidad exacta: mismos scripts PowerShell de C2 y mismo seed (`npm run reset`) sobre `v0.3-endurecimiento` (con adaptación de ingreso TOTP en `ATA-02..05`).
  - Cifras verificadas (`04_tabla_comparativa.md` y `03_metricas_comparativas.csv`):
    - `ATA-01`: bloqueo HTTP `423` desde el intento 6 (`5 × 401`, `45 × 423`, clave válida rechazada; velocidad 2062,4 → 667,6 int/min).
    - `ATA-02`: **0 de 7** casos IDOR accesibles (todos `403` sin datos; listados filtrados de 12 a 2 filas en `EXT-03`).
    - `ATA-03` + `EXT-06`: access 86 400 s → **900 s**; tras logout ambos `401`; reutilización de refresh revoca toda la familia (`refresh_reutilizado`).
    - `ATA-04`: sin OTP → `mfa_required`; OTP reutilizado → `401`; cuenta nueva exige enrolamiento.
    - `ATA-05`: **1 sesión activa** (primer token `401`, segundo `200`).
    - `ATA-06`: **0 de 12** cuentas comprometidas (antes 3 de 12).
    - `INS-01`: 12 hashes `bcrypt $2b$12$` (60 car.) y 11 cuentas con TOTP cifrado `v1:`.
- **Lámina 10 (Salvedades `O-C4-01..04` y riesgos residuales `05_riesgo_residual.md`):**
  - Salvedades declaradas: bloqueo IP compartido en `127.0.0.1` (`O-C4-01`), artefacto de enumeración tras `423` en intento 51 (`O-C4-02`, verificado genérico en `401` y `EXT-05`), enrolamiento en primer login (`O-C4-03`) y desbloqueo de 15 min respaldado por `Retry-After` + suite C3 (`O-C4-04`).
  - Riesgos residuales fuera de Tema 1: tokens en `localStorage` sin CSP (Tema 2), sin rate limiting global (Tema 4), sin códigos de recuperación TOTP, límite 72 B de `bcrypt` y sin escaneo OWASP ZAP.

### Bloque 7 — Demo en vivo ≤ 3 min (Lámina 9 · **Jordan**, 2:00 en guion / tope 3:00)
- Entorno ya levantado antes de empezar (`http://127.0.0.1:3000`, BD recién reseteada).
- Ejecutar en consola únicamente dos pruebas rápidas y contundentes con los **scripts PowerShell reales de C2**:
  1. **`ATA-02` (IDOR/BOLA):** `.\GRUPO_2_DIAGNOSTICO\scripts\ATA-02_idor_bola.ps1` → demostrar que `estudiante1` recibe **HTTP 403** en los 7 casos ajenos/admin y **HTTP 200** solo en sus propios registros.
  2. **`ATA-03` (token tras logout):** `.\GRUPO_2_DIAGNOSTICO\scripts\ATA-03_token_tras_logout.ps1` → demostrar TTL de 900 s y que tras `/api/auth/logout`, tanto el access token como el refresh token devuelven **HTTP 401**.
- **Plan B y mención de controles restantes:** si falla el entorno en vivo, proyectar las **capturas reales de C4** (`EV-C4-VERIF-ATA-02/03-DESPUES-01_consola.png` según `03_demo_checklist.md`) y los **videos cortos de respaldo en Drive (`Grupo1_IAM_Recursos/02_videos/`)** que cubren además `ATA-01`, `ATA-05` y TOTP.

### Bloque 8 — Trazabilidad y conclusiones (Láminas 11–12 · **Bryan**, 1:10)
- **Lámina 11:** Mostrar la matriz consolidada (`02_trazabilidad.md` y `matriz_trazabilidad.csv`): los 6 controles `T1-C01..C06` amarrados a sus SHAs verificados en `main` (`9856ba6`, `7b86b4b`, `412cb0c`, `d4eaef8`, `61c1b3b`, `6644403`), `archivo:línea`, normas ISO/NIST/NCI, evidencia ANTES/DESPUÉS con SHA-256 y los 10 autores reales en `git log`.
- **Lámina 12:** 3 conclusiones concretas (6/6 controles mitigados con evidencia cuantitativa, valor de la trazabilidad sobre tags congelados `v0.1`–`v0.4` y hoja de ruta futura en Temas 2 y 4) + apertura a preguntas y modificaciones en vivo del docente.

---

## 4. Notas de coordinación C6

- **Diapositivas:** maquetadas por Jordan en [`02_diapositivas.pptx`](02_diapositivas.pptx) con cifras de `v0.4-verificacion` (`#74`) y STRIDE en alta resolución (`#76`).
- **Defensa cruzada:** todos los integrantes deben repasar [`05_preguntas_defensa.md`](05_preguntas_defensa.md) (24 preguntas técnicas, normativas y de modificación en vivo).
