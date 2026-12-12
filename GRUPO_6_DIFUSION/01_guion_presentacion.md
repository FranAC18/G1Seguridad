# 01 — Guion de la Presentación y Textos Base de Diapositivas (C6)

> **Estado:** Guion estructurado (11:30 min, 10/10 oradores) y **textos base listos de las diapositivas 1–5** (adelanto para Jordan antes de D10) + insumos reales de láminas 6–7. Los bloques marcados **`[PENDIENTE C4]`** (láminas 8–10) no se rellenan con cifras hasta el cierre de Gate 4 (`v0.4-verificacion`).
> **Regla de exposición:** Este guion contiene **puntos clave por orador (NO texto para leer)**. Todos los integrantes deben dominar cualquier control para la defensa cruzada (Guía §9).

- **Duración objetivo:** **11 min 30 s** (rango exigido: 10–12 min; se cronometra en `04_ensayo.md`).
- **Diapositivas:** **12 láminas exactas** (máximo 12; una sola idea principal por lámina).
- **Demo en vivo (≤ 3 min, dentro de la lámina 9):** SGA en `http://127.0.0.1:3000` con datos ficticios (`@example.test`), ejecutando **únicamente `ATA-02` (IDOR) y `ATA-03` (token tras logout)** mediante los **scripts PowerShell reales de C2** (`GRUPO_2_DIAGNOSTICO/scripts/ATA-02_idor_bola.ps1` y `ATA-03_token_tras_logout.ps1`). No se usa Hydra/Burp/ZAP en la demo porque no corresponden al diagnóstico real.
- **Plan B (Jordan):** videos grabados en Drive (`Grupo1_IAM_Recursos/02_videos/`) para `ATA-01`, `ATA-05`, TOTP y respaldo de la demo (ningún `.mp4` se sube a Git, Regla `R-08`).

---

## 1. Mapa general de 12 diapositivas, tiempos y reparto de los 10 integrantes

| # | Diapositiva (1 idea central) | Orador asignado (Célula) | Tiempo | Fuente real en el repositorio | Estado |
|---:|---|---|---:|---|---|
| 1 | Portada — Grupo 1 · Tema 1 (IAM) | Jefferson Jordan (C1) | 0:20 | `README.md`, `GRUPO_5_DOCUMENTO/informe/main.tex` | Listo para maquetar |
| 2 | Problema IAM y alcance ético | Jefferson Jordan (C1) | 0:50 | `00_GOBIERNO/DECISIONES.md` (D-05, D-13), COIP art. 234 | Listo para maquetar |
| 3 | El software auditado (SGA) | Franklin Acero (C1) | 1:00 | `GRUPO_1_DEFINICION_SOFTWARE/02..03`, `diagramas/arquitectura.png` | Listo para maquetar |
| 4 | Metodología y gobierno Git | Franklin Acero (C1) | 0:50 | `00_GOBIERNO/DECISIONES.md` (D-01, D-08, D-10) | Listo para maquetar |
| 5 | Los 6 controles IAM y normas | Alex Lema (C5) | 0:55 | Guía §4, `GRUPO_5_DOCUMENTO/informe/tablas/tab06_alineacion_normativa.tex` | Listo para maquetar |
| 6 | Diagnóstico sobre `v0.1-repo` | Eduardo Gines (0:40) + Miguel Segovia (0:40) (C2) | 1:20 | `GRUPO_2_DIAGNOSTICO/01_stride.drawio.png`, `02_matriz_riesgos.csv`, `06_linea_base_metricas.csv` | Insumos listos en `main` |
| 7 | Endurecimiento `T1-C01..C06` | Omar Figueroa (0:55) + Angel Landazuri (0:35) (C3) | 1:30 | `GRUPO_3_ENDURECIMIENTO/03_commits.md`, `04_pruebas/capturas/` | Insumos listos en `main` |
| 8 | Verificación antes / después | Jordy Caranqui (C4) | 1:00 | `GRUPO_4_VERIFICACION/04_tabla_comparativa.md`, `03_metricas_comparativas.csv` | **`[PENDIENTE C4]`** |
| 9 | Demo en vivo (`ATA-02` + `ATA-03`) | Jordan Álava (C4/C6) | 2:00 | `03_demo_checklist.md`, `GRUPO_2_DIAGNOSTICO/scripts/ATA-02..03` | **`[PENDIENTE C4/C6]`** |
| 10 | Riesgo residual y límites | Jordy Caranqui (C4) | 0:45 | `GRUPO_3_ENDURECIMIENTO/05_handoff_c4.md` §6, `GRUPO_4_VERIFICACION/05_riesgo_residual.md` | Base C3 lista; falta cierre C4 |
| 11 | Trazabilidad y trabajo en equipo | Bryan Andrade (C5/C6) | 0:40 | `GRUPO_5_DOCUMENTO/02_trazabilidad.md`, `GRUPO_4_VERIFICACION/matriz_trazabilidad.csv`, `git log` | Base C1–C3 lista; falta C4 |
| 12 | Conclusiones y cierre | Bryan Andrade (C5/C6) | 0:30 | `GRUPO_5_DOCUMENTO/informe/secciones/07_conclusiones_limitaciones.tex` | Cierre tras Gate 5 |
| | **TOTAL** | **10 de 10 integrantes** | **11:40** | *(Margen de 20 s dentro del tope de 12:00)* | |

---

## 2. ADELANTO URGENTE PARA JORDAN — Textos base para diapositivas 1 a 5

> **Uso para Jordan (maquetación en Canva/PowerPoint antes de D10):** Cada bloque contiene el **título**, la **única idea central**, **viñetas cortas** para poner en pantalla (sin párrafos largos) y el **recurso visual exacto del repo** sugerido.

### Diapositiva 1 — Portada *(0:20 · Jefferson)*
- **Título:** Auditoría y endurecimiento IAM en el Sistema de Gestión Académica (SGA)
- **Subtítulo:** Seguridad Informática — Grupo 1 · Tema 1: Gestión de Identidad y Accesos (IAM)
- **Pie institucional:** ESPOCH · Facultad de Informática y Electrónica · Ciclo 2026-2S
- **Integrantes (10):** Bryan Andrade, Jordan Álava, Omar Figueroa, Miguel Segovia, Jordy Caranqui, Franklin Acero, Alex Lema, Jefferson Jordan, Eduardo Gines, Angel Landazuri.
- **Visual sugerido:** Portada limpia institucional sin texto extra.

### Diapositiva 2 — Problema IAM y alcance ético *(0:50 · Jefferson)*
- **Idea central:** Demostrar con evidencia reproducible que el SGA era vulnerable en identidad/accesos y que 6 controles normativos corrigen las fallas.
- **Viñetas para pantalla:**
  - **Objetivo:** No es "añadir seguridad genérica", sino probar *antes → control → después* con trazabilidad normativa.
  - **Riesgo crítico:** Fallos de control de acceso y autenticación encabezan OWASP Top 10:2025.
  - **Laboratorio aislado:** Solo software propio en `127.0.0.1:3000`, 100 % offline.
  - **Ética y legalidad:** Datos 100 % ficticios (`@example.test`), cartas éticas firmadas, respeto al **COIP art. 234**.
- **Visual sugerido:** 4 íconos/tarjetas limpias (Objetivo · OWASP · `127.0.0.1` · COIP art. 234).

### Diapositiva 3 — El software auditado: SGA *(1:00 · Franklin)*
- **Idea central:** Un único sistema propio con autenticación local, CRUD completo y API REST sobre PostgreSQL.
- **Viñetas para pantalla:**
  - **Stack:** SPA vanilla offline + API REST Node.js/Express + PostgreSQL 16 (Docker 1-clic en `127.0.0.1`).
  - **Módulos CRUD:** Usuarios, materias, matrículas, calificaciones y bitácora `auditoria_iam` (7 tablas).
  - **Datos de laboratorio:** 12 cuentas ficticias (`admin`, `docente`, `estudiante`), 10 materias, 12 matrículas y 12 notas.
  - **Superficie IAM:** Reglas de propiedad por objeto definidas en `matriz_roles.csv`.
- **Visual sugerido:** Insertar [`GRUPO_1_DEFINICION_SOFTWARE/diagramas/arquitectura.png`](../GRUPO_1_DEFINICION_SOFTWARE/diagramas/arquitectura.png).

### Diapositiva 4 — Metodología de tres fases y trazabilidad Git *(0:50 · Franklin)*
- **Idea central:** Comparación científica antes/después ejecutada sobre SHAs congelados y monorepo auditable.
- **Viñetas para pantalla:**
  - **Fase 1 — Diagnóstico (`v0.1-repo` → `v0.2-diagnostico`):** STRIDE, 12 riesgos y ataques iniciales con scripts reproducibles.
  - **Fase 2 — Endurecimiento (`v0.3-endurecimiento`):** 6 controles `T1-C01..C06`, un commit y PR dedicado por control.
  - **Fase 3 — Verificación (`v0.4-verificacion`):** Repetición exacta de los mismos ataques y tabla comparativa.
  - **Gobierno Git:** Monorepo, 6 células (`C1`–`C6`), `main` protegida, CI guardián y 10 autores reales.
- **Visual sugerido:** Diagrama de flujo horizontal de 4 hitos: `v0.1-repo` → `v0.2-diagnostico` → `v0.3-endurecimiento` → `v0.4-verificacion` → `v1.0-entrega`.

### Diapositiva 5 — Los 6 controles mínimos y alineación normativa *(0:55 · Alex)*
- **Idea central:** Cada control técnico responde a requisitos concretos de ISO/IEC 27002:2022, NIST SP 800-53 Rev. 5 y NCI-CGE 410.
- **Tabla compacta para pantalla:**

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
- Explicar el valor del monorepo y los tags congelados (`D-10`): permiten comparar exactamente el mismo software antes y después con historial limpio por integrante.

### Bloque 3 — Marco normativo (Lámina 5 · **Alex**, 0:55)
- Mostrar que los 6 controles no son arbitrarios: cubren las familias de autenticación (`5.17`, `8.5` / `IA-2`, `IA-5`), control de sesión (`AC-10`, `AC-12`, `SC-23`), fuerza bruta (`AC-7`) y autorización granular (`5.15`, `5.18`, `8.3` / `AC-3`, `AC-6`).
- Mencionar la correspondencia con la normativa ecuatoriana del sector público (**NCI-CGE 410-13** y **410-08 num. 5**).

### Bloque 4 — Diagnóstico en `v0.1-repo` (Lámina 6 · **Eduardo** 0:40 + **Miguel** 0:40)
- **Eduardo (STRIDE + ataques):**
  - Mostrar `01_stride.drawio.png`: las 6 categorías aplicadas a 3 fronteras de confianza.
  - Aclarar con transparencia que se ejecutaron **scripts PowerShell reproducibles** (`GRUPO_2_DIAGNOSTICO/scripts/`) sobre `v0.1-repo`.
  - Cifras clave reales: `ATA-01` (50 intentos sin bloqueo, 2062,4 int/min, acceso en intento 50 y enumeración de usuario) y `ATA-02` (7/7 casos IDOR devolvieron HTTP 200).
- **Miguel (riesgos + hallazgos restantes):**
  - 12 riesgos priorizados (`R03` severidad 20 por SHA-1 sin sal en `INS-01`: 12 hashes de 40 hex).
  - `ATA-03` (access de 86 400 s y refresh aceptados con 200 tras logout), `ATA-04` (login 200 sin TOTP), `ATA-05` (2 sesiones activas simultáneas) y `ATA-06` (3/12 cuentas comprometidas).

### Bloque 5 — Endurecimiento `T1-C01..C06` (Lámina 7 · **Omar** 0:55 + **Angel Landazuri** 0:35)
- **Omar (`C01`, `C03`, `C04`, `C05`, `C06`):**
  - `T1-C01` (`9856ba6`): `bcryptjs` coste 12 (`$2b$12$`), rehash al login y política ≥ 12 bytes (`D-16`).
  - `T1-C03` (`412cb0c`): access ≤ 15 min, refresh opaco 48 B hasheado SHA-256, rotación de un solo uso con revocación de familia y logout real.
  - `T1-C04` (`d4eaef8`): `SELECT ... FOR UPDATE` serializa logins concurrentes (5 paralelos → 1 sesión).
  - `T1-C05` (`61c1b3b`): 5 fallos / 15 min por cuenta e IP → HTTP `423` + `Retry-After` y mensaje genérico.
  - `T1-C06` (`6644403`): RBAC desde BD, propiedad por objeto (HTTP `403` + auditoría `ACCESO_DENEGADO`) y UI por rol.
- **Angel Landazuri (`C02`):**
  - `T1-C02` (`7b86b4b`): TOTP obligatorio RFC 6238 (`otplib`), secreto cifrado AES-256-GCM en BD (prefijo `v1:`), enrolamiento QR sin fuga de secreto, desafío JWT con `proposito: 'mfa'` (rechazado con 401 como Bearer) y anti-replay por `timeStep`.
  - Mencionar cobertura de pruebas C3: 69 casos verdes (`c01` 8/8, `iam` 9/9, `c03` 7/7, `c04` 7/7, `c05` 16/16, `c06` 15/15, `smoke` 7/7).

### Bloque 6 — Verificación antes/después y riesgo residual (Láminas 8 y 10 · **Jordy**, 1:45)
- **Lámina 8 (`[PENDIENTE CIFRAS C4]`):**
  - Confirmar repetibilidad: mismos scripts PowerShell de C2 y mismo seed (`npm run reset`) sobre `v0.3-endurecimiento`.
  - Mostrar tabla comparativa ANTES vs. DESPUÉS con métricas reales de `GRUPO_4_VERIFICACION/04_tabla_comparativa.md` y capturas `EV-C4-VERIF-*`.
- **Lámina 10 (Riesgo residual y límites — base real de C3 + cierre C4):**
  - Declarar con rigor qué queda fuera del Tema 1: tokens en `localStorage` y falta de CSP (Tema 2), ausencia de rate limiting global (Tema 4), límite de 72 bytes en `bcrypt`, dependencia de sincronización de reloj TOTP (±1 paso de 30 s) y `[PENDIENTE C4: hallazgos residuales de Gate 4]`.

### Bloque 7 — Demo en vivo ≤ 3 min (Lámina 9 · **Jordan**, 2:00 en guion / tope 3:00)
- Entorno ya levantado antes de empezar (`http://127.0.0.1:3000`, BD recién reseteada).
- Ejecutar en consola únicamente dos pruebas rápidas y contundentes con los **scripts PowerShell reales de C2**:
  1. **`ATA-02` (IDOR/BOLA):** `.\GRUPO_2_DIAGNOSTICO\scripts\ATA-02_idor_bola.ps1` → mostrar que `estudiante1` recibe **HTTP 403** sin datos al pedir recursos de `estudiante2` y solo **HTTP 200** en sus propios registros.
  2. **`ATA-03` (token tras logout):** `.\GRUPO_2_DIAGNOSTICO\scripts\ATA-03_token_tras_logout.ps1` → mostrar que tras `/api/auth/logout`, tanto el access token como el refresh token devuelven **HTTP 401**.
- Mencionar que **`ATA-01` (fuerza bruta), `ATA-05` (sesiones concurrentes) y TOTP** cuentan con videos grabados de respaldo (**Plan B**) en Drive para respetar el límite de 3 minutos.

### Bloque 8 — Trazabilidad y conclusiones (Láminas 11–12 · **Bryan**, 1:10)
- **Lámina 11:** Mostrar cómo cada fila de la matriz (`T1-C01..C06`) amarra **control → `archivo:línea` → commit SHA en `main` → ISO/NIST/NCI → prueba → evidencia ANTES/DESPUÉS**, respaldado por los 10 autores reales en `git log`.
- **Lámina 12:** 3 conclusiones concretas (eficacia probada de los 6 controles, valor de la trazabilidad auditable y necesidad de complementar IAM con controles de cliente/red en futuras iteraciones) + invitación a preguntas y defensa en vivo.

---

## 4. Notas de coordinación C6

- **Para Jordan (antes de D10):** usar la Sección 2 de este archivo para maquetar ya las láminas 1–5 (y el borrador de láminas 6–7 con las capturas existentes en `GRUPO_2_DIAGNOSTICO/` y `GRUPO_3_ENDURECIMIENTO/`).
- **Para todos:** revisar [`05_preguntas_defensa.md`](05_preguntas_defensa.md) antes del Ensayo 2 (cada integrante deberá responder 5 preguntas cruzadas al azar en `04_ensayo.md`).
