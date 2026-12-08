# Estado del Proyecto y Guía Rápida por Célula (Grupo 1 · SGA IAM)

Abre este archivo apenas clones el repositorio para saber **qué ya está hecho**, **qué te toca hacer ahora** y **cómo pedirle ayuda a tu IA sin romper las reglas del proyecto**.

- **Línea base congelada actual:** tag **`v0.1-repo`** (`2c33c82`)
- **Aplicación local:** `http://127.0.0.1:3000` (arranque en 1 comando: `.\iniciar.ps1` en Windows o `bash iniciar.sh` en Linux/Kali/macOS)
- **Guía para IAs:** [`AGENTS.md`](AGENTS.md) (Antigravity, Claude Code, Codex, Cursor, Copilot)

---

## 1. Semáforo general de Gates

| Gate | Tag | Célula | Estado | Resumen |
|---|---|---|---|---|
| **Gate 0** | — | C1 / DIR | **HECHO** | Repo protegido, CI guardián en verde, 20 etiquetas, 6 hitos, plantillas PR/Issue, reglas y `evidencia_proteccion_main.json` |
| **Gate 1** | `v0.1-repo` | C1 | **HECHO** | SGA v0.1 completo con Docker 1-clic, 12 usuarios ficticios, 7/7 smoke tests, UI minimalista, diagramas PNG/`.drawio`, `07_mapa_iam.md` y evidencias SHA256 |
| **Gate 2** | `v0.2-diagnostico` | **C2** | **EN TURNO (SIGUIENTE)** | STRIDE, matriz de riesgos, `ATA-01..06`, `INS-01` y línea base sobre `v0.1-repo` |
| **Gate 3** | `v0.3-endurecimiento` | **C3** | **PUEDE PREPARAR RAMAS** | Implementar `T1-C01..C06` en `software/` (fusionar a `main` tras Gate 2) |
| **Gate 4** | `v0.4-verificacion` | **C4** | **PENDIENTE DE `v0.3`** | Repetir `ATA-01..06` + `INS-01` antes/después y matriz de trazabilidad final |
| **Gate 5** | `v0.9-documento` | **C5** | **PUEDE INICIAR ESQUELETO** | Plantilla `acmart` en `plantilla/`, informe LaTeX (cap. 1–3 desde ya), APA 7 y PDF |
| **Gate 6** | `v1.0-entrega` | **C6** | **ACTIVA DESDE D7** | Compilatio ≤ 10 %, diapositivas ≤ 12, guion de demo IAM y 2 ensayos |

---

## 2. Qué está HECHO (no volver a construir)

- Monorepo con estructura oficial (`GRUPO_1_*` a `GRUPO_6_*`, `00_GOBIERNO/`, `software/`, `plantilla/`, `evidencias/`).
- **SGA v0.1 ejecutable en 1 comando:** Node.js/Express + PostgreSQL 16 + SPA minimalista offline (`Reportes`, `Por curso`, `Calificaciones`, `Personas` con interruptor activo/inactivo y ficha individual, `Matrículas`, `Mi perfil`, `Auditoría`, todo paginado).
- **Base de datos lista:** 7 tablas (`usuarios`, `materias`, `matriculas`, `notas`, `sesiones`, `intentos_login`, `auditoria_iam`) y seed idempotente (`12` usuarios `@example.test`, `10` materias, `12` matrículas, `12` notas, `10` auditorías).
- **Superficie IAM mapeada:** cada debilidad inicial (`T1-C01..C06`) vive en su propio módulo documentado con `archivo:línea` exactos en [`GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md`](GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md).
- **Diagramas y evidencias de C1:** `contexto.png`, `arquitectura.png` (+ `.drawio`), `modelo_datos.png`, `EV-C1-DEF-SMOKE-01.png`, `EV-C1-DEF-SMOKE-02_smoke.log` y manifiesto SHA256.

---

## 3. Qué FALTA por hacer — Lista exacta por célula

### C1 — Jefferson y Franklin *(solo cierre administrativo)*
- [ ] Que los compañeros faltantes acepten la invitación en GitHub y completen sus datos en `00_GOBIERNO/IDENTIDADES_GIT.md` + `CODEOWNERS`.
- [ ] VoBo de Jefferson a `GRUPO_1_DEFINICION_SOFTWARE/01_ficha_software.md`.
- [ ] Firma de validación cruzada en `GRUPO_1_DEFINICION_SOFTWARE/06_validacion_local.md` por un integrante externo a C1 al clonar `v0.1-repo`.

---

### C2 — Patricio y Miguel *(SIGUIENTE EN TURNO — Gate 2 → `v0.2-diagnostico`)*
**Trabajar sobre el tag congelado `v0.1-repo` (`2c33c82`). NO modificar `software/`.**

Entregables faltantes en `GRUPO_2_DIAGNOSTICO/`:
- [ ] `01_stride.md` + `01_stride.png` / `.drawio` (las 6 categorías STRIDE aplicadas a IAM).
- [ ] `02_matriz_riesgos.csv` (≥ 10 riesgos IAM: probabilidad, impacto, severidad, control, responsable).
- [ ] `03_plan_ataques.md` cubriendo `ATA-01..06` e `INS-01`.
- [ ] `04_ataques/ATA-01_<slug>/` a `ATA-06_<slug>/` con `README.md` (hipótesis, comando exacto, payload, SHA `2c33c82`), `raw/` y `capturas/`.
  - `ATA-01`: fuerza bruta contra `POST /api/auth/login` (Hydra o Burp Intruder, 50 intentos).
  - `ATA-02`: IDOR/BOLA (`estudiante1` lee/edita `/api/notas/2` de `estudiante2` y `/api/usuarios/1`).
  - `ATA-03`: reutilizar token robado después de `POST /api/auth/logout` y `POST /api/auth/refresh`.
  - `ATA-04`: bypass de TOTP (acceso solo con contraseña).
  - `ATA-05`: sesiones concurrentes (dos logins simultáneos con `estudiante4`, ambos tokens responden `200`).
  - `ATA-06`: credential stuffing con la clave filtrada del seed (`Verano2026!` compromete `docente3`, `estudiante2`, `estudiante3`).
- [ ] `07_inspeccion_bd.md` (`INS-01`: consulta `SELECT` mostrando hashes SHA-1 en BD sin publicar contraseñas reales).
- [ ] `05_vulnerabilidades.md` (causa raíz con `archivo:línea` tomando base de `07_mapa_iam.md`).
- [ ] `06_linea_base_metricas.csv` y `matriz_trazabilidad.csv` (filas iniciales).

> **Prompt listo para tu IA (C2):**
> *"Lee `AGENTS.md`, `ESTADO_PROYECTO.md`, `GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md` y `08_usuarios_prueba.md`. Soy de la célula C2 (`GRUPO_2_DIAGNOSTICO/`). Ayúdame a preparar el plan de diagnóstico sobre `v0.1-repo` (`STRIDE`, `02_matriz_riesgos.csv`, comandos exactos reproducibles para `ATA-01..06` e `INS-01` contra `http://127.0.0.1:3000`). No edites `software/` ni inventes salidas: dame los comandos para ejecutarlos yo en mi laboratorio y luego estructuramos los resultados reales en mi carpeta."*

---

### C3 — Omar y Landa *(Gate 3 → `v0.3-endurecimiento`)*
**Pueden desarrollar ya en ramas `c3/<nombre>/feat-ctl-t1-c<nn>-<slug>`, pero fusionar a `main` recién cuando C2 cierre Gate 2 (`v0.2-diagnostico`).**

Controles faltantes en `software/` (**1 commit/PR mínimo por control** con pie `Control: CTL-T1-C<nn>` y `Norma:`):
- [ ] `T1-C01` (`software/src/auth/password.js`): migrar de SHA-1 a **Argon2id** (`m=64 MB, t=3, p=1`) o **bcrypt** (coste ≥ 12) + rehash al login + longitud ≥ 12.
- [ ] `T1-C02` (`software/src/auth/totp.js` + UI en `software/public/`): **TOTP** RFC 6238 (6 dígitos, 30 s, secreto 160 bits cifrado, QR de enrolamiento, ventana ±1, `mfa_required`, anti-replay).
- [ ] `T1-C03` (`software/src/auth/tokens.js` + `middleware/autenticacion.js` + `routes/auth.routes.js`): **access token ≤ 15 min** + **refresh opaco ≥ 256 bits hasheado en BD**, rotación de un solo uso, revocación de familia ante reutilización y revocación real en `/logout`.
- [ ] `T1-C04` (`software/src/auth/sesiones.js` + `middleware/autenticacion.js`): **sesión única por usuario** (nuevo login revoca la sesión previa; token desplazado devuelve `401`).
- [ ] `T1-C05` (`software/src/auth/bloqueo.js` + `routes/auth.routes.js`): **bloqueo temporal** tras 5 fallos en 15 min → bloqueo 15 min (`423`/`429`) por cuenta + IP y mensaje genérico sin enumeración.
- [ ] `T1-C06` (`software/src/middleware/autorizacion.js` + rutas): **RBAC + autorización por objeto** según `GRUPO_1_DEFINICION_SOFTWARE/matriz_roles.csv` (denegar por defecto, `403` sin filtrar datos).

Entregables faltantes en `GRUPO_3_ENDURECIMIENTO/`:
- [ ] `01_plan_controles.md`, `02_controles/CTL-T1-C01.md`..`C06.md`, `03_commits.md`, `04_pruebas/`, `config/`, `matriz_trazabilidad.csv`.

> **Prompt listo para tu IA (C3):**
> *"Lee `AGENTS.md`, `ESTADO_PROYECTO.md`, `GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md` y `matriz_roles.csv`. Soy de la célula C3 (`GRUPO_3_ENDURECIMIENTO/` + `software/`). Vamos a implementar el control `T1-C0X` en su propia rama `c3/<mi-nombre>/feat-ctl-t1-c0x-...`, respetando la arquitectura modular de `software/src/auth/` y `middleware/`, con pruebas automatizadas, `npm run smoke` pasando y su documentación `GRUPO_3_ENDURECIMIENTO/02_controles/CTL-T1-C0X.md`. No mezcles dos controles en un mismo PR."*

---

### C4 — Jordy y Jordan *(Gate 4 → `v0.4-verificacion`)*
**Esperar a que C3 congele `v0.3-endurecimiento`. Desde ya pueden preparar el plan y scripts de repetición.**

Entregables faltantes en `GRUPO_4_VERIFICACION/`:
- [ ] `01_plan_verificacion.md` (`ATA → CTL → resultado esperado`).
- [ ] `02_antes_despues/ATA-01/`..`ATA-06/` repitiendo **exactamente el mismo comando, herramienta y payload** que C2.
- [ ] `03_metricas_comparativas.csv`, `04_tabla_comparativa.md`, `05_riesgo_residual.md`, `06_reportes/`.
- [ ] `matriz_trazabilidad.csv` final consolidada y validada contra commits reales.
- [ ] Carpeta Drive `Grupo1_IAM_Recursos` con permisos de lectura probados en incógnito y manifiesto SHA256 en `evidencias/README.md`.

> **Prompt listo para tu IA (C4):**
> *"Lee `AGENTS.md`, `ESTADO_PROYECTO.md` y los reportes reales de `GRUPO_2_DIAGNOSTICO/`. Soy de la célula C4 (`GRUPO_4_VERIFICACION/`). Ayúdame a preparar el harness reproducible para repetir exactamente `ATA-01..06` e `INS-01` sobre `v0.3-endurecimiento`, calcular la tabla comparativa antes/después y validar `matriz_trazabilidad.csv` contra commits existentes. No inventes resultados ni edites `software/`."*

---

### C5 — Bryan y Alex *(Gate 5 → `v0.9-documento`)*
**Pueden arrancar HOY con la plantilla y las secciones 1–2 del informe (ya están listas en C1).**

Entregables faltantes en `plantilla/` y `GRUPO_5_DOCUMENTO/`:
- [ ] Copiar la plantilla oficial `acmart` en `plantilla/` (sin tocar `acmart.cls`).
- [ ] `01_estructura.md`, `informe/main.tex`, `secciones/`, `figuras/` (reutilizando `GRUPO_1_DEFINICION_SOFTWARE/diagramas/*.png`), `tablas/`, `referencias.bib` (APA 7).
- [ ] `informe_final.pdf`, `02_trazabilidad.md`, `03_checklist_formato.md`, `04_compilatio/` (≤ 10 %), `05_enlace_recursos.md`.

> **Prompt listo para tu IA (C5):**
> *"Lee `AGENTS.md`, `ESTADO_PROYECTO.md` y `GRUPO_1_DEFINICION_SOFTWARE/`. Soy de la célula C5 (`GRUPO_5_DOCUMENTO/`). Ayúdame a armar la estructura LaTeX en `acmart` (sin tocar `acmart.cls`), las tablas y el BibTeX APA 7 tomando únicamente datos reales del repositorio. Recuerda que la redacción final del informe la escribo yo con mis palabras para mantener Compilatio ≤ 10 %."*

---

### C6 — Bryan y Jordan *(activación desde D7 — Gate 6 → `v1.0-entrega`)*
Entregables faltantes en `GRUPO_6_DIFUSION/`:
- [ ] `01_guion_presentacion.md` (10–12 min), `02_diapositivas.pdf/.pptx` (≤ 12 diapositivas).
- [ ] `03_demo_checklist.md` (con plan B probado), `04_ensayo.md` (2 ensayos cronometrados), `05_preguntas_defensa.md` (≥ 20 preguntas), `06_compilatio/` final.

---

## 4. Primeros 3 pasos apenas clones el repo

1. **Configura tu Git real:** `git config --global user.name "Tu Nombre"` y `git config --global user.email "tu@correo"`.
2. **Levanta el SGA en 1 comando:** `.\iniciar.ps1` (Windows) o `bash iniciar.sh` (Linux/Kali/macOS) → abre `http://127.0.0.1:3000`.
3. **Crea tu Issue + rama antes de editar:** `git switch -c c<N>/<tu-nombre>/<tipo>-<slug>` y abre Pull Request con la plantilla.
