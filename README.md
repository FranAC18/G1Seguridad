# Grupo 1 — Auditoría y Endurecimiento IAM (SGA)

Repositorio oficial del **Grupo 1 del curso** (10 integrantes, 6 células internas `C1`–`C6`) para el proyecto de **Auditoría y Endurecimiento de la Gestión de Identidad y Accesos (Tema 1 — IAM)** sobre el **Sistema de Gestión Académica (SGA)**.

- **Repositorio GitHub:** https://github.com/FranAC18/G1Seguridad
- **Tema fijado:** Tema 1 — Gestión de Identidad y Accesos (IAM)
- **Software único:** Sistema de Gestión Académica (SGA — Usuarios, Materias, Matrículas, Notas y Auditoría)
- **Stack:** Node.js + Express 4 + PostgreSQL 16 + SPA HTML/CSS/JS vanilla + Docker Compose
- **Normas de referencia:** ISO/IEC 27002:2022 · NIST SP 800-53 Rev. 5 · NCI-CGE grupo 410
- **Coordinador / Enlace docente:** Jefferson (`C1`)
- **Delegado de Integraciones (DIR):** Franklin (`C1`, `@FranAC18`) · **Suplente:** Omar (`C3`)
- **Tags congelados publicados:** `v0.1-repo` (`2c33c82`, línea base) · `v0.2-diagnostico` (`5d7c3ab`, Gate 2 cerrado) · `v0.3-endurecimiento` (`bda48e2`, Gate 3 cerrado)
- **Carpeta de recursos (Drive):** `Grupo1_IAM_Recursos` *(enlace definitivo al cerrar Gate 5)*

> **¿Acabas de clonar el repo? Empieza aquí:**
> 1. Revisa [**`ESTADO_PROYECTO.md`**](ESTADO_PROYECTO.md) para ver **qué ya está hecho**, **qué falta en tu célula (`C1`–`C6`)** y los **prompts listos para trabajar con tu IA**.
> 2. Si abres el repo con una IA (Antigravity, Claude Code, Codex, Cursor o Copilot), seguirá automáticamente las reglas de [**`AGENTS.md`**](AGENTS.md) y [**`CLAUDE.md`**](CLAUDE.md).

---

## 1. Despliegue rápido al clonar (1 comando)

Guía detallada y alternativas en [`GRUPO_1_DEFINICION_SOFTWARE/05_entorno_local.md`](GRUPO_1_DEFINICION_SOFTWARE/05_entorno_local.md).

### Opción A — Docker todo-en-uno *(recomendada para C2, C4, C5 y C6; no requiere instalar Node.js ni PostgreSQL)*

**Windows (PowerShell):**
```powershell
git clone https://github.com/FranAC18/G1Seguridad.git
cd G1Seguridad
.\iniciar.ps1
```

**Linux / Kali / macOS:**
```bash
git clone https://github.com/FranAC18/G1Seguridad.git
cd G1Seguridad
bash iniciar.sh
```

*(Alternativa directa: `cd software && docker compose up --build`.)*

### Opción B — Desarrollo con recarga automática *(recomendada para C3: Omar y Landa)*
```powershell
.\iniciar.ps1 -Dev        # Windows
bash iniciar.sh --dev     # Linux / Kali / macOS
```
Levanta solo PostgreSQL en Docker (`127.0.0.1:5433`), instala dependencias (`npm ci`), reinicia el seed y ejecuta `npm run dev` (`node --watch`).

### Opción C — Sin Docker *(usando PostgreSQL instalado localmente)*
Copia `.env.example` a `.env`, ajusta `DB_PORT=5432` y tu `DB_PASSWORD` local, y ejecuta:
```powershell
.\iniciar.ps1 -LocalDb     # Windows
bash iniciar.sh --local-db # Linux / Kali / macOS
```

### Comandos operativos de laboratorio
```powershell
# Restaurar la base exacta del seed entre ataques o pruebas (C2 / C4)
.\iniciar.ps1 -Reset        # Windows
bash iniciar.sh --reset     # Linux / Kali / macOS

# Detener los contenedores Docker
.\iniciar.ps1 -Detener      # Windows
bash iniciar.sh --detener   # Linux / Kali / macOS

# Ver logs HTTP y de errores del servidor en vivo
docker logs -f sga_iam_app

# Ejecutar prueba automatizada de humo (login + CRUD + API)
cd software && npm run smoke
```

---

## 2. Accesos, puertos y credenciales del laboratorio

> **Aviso de laboratorio (§8.6):** Todas las credenciales listadas abajo son **100 % ficticias** (`@example.test`, RFC 2606) y válidas **exclusivamente en `127.0.0.1`**. Nunca usar en sistemas reales.

### Servicios y base de datos (Docker por defecto)

| Servicio | Dirección / Host | Puerto | Base / Usuario | Clave de laboratorio (`v0.1`) |
|---|---|---|---|---|
| **Aplicación web (SPA) + API REST** | `http://127.0.0.1:3000` | `3000` | — | — |
| **Healthcheck API + BD** | `http://127.0.0.1:3000/api/health` | `3000` | — | — |
| **PostgreSQL (Docker)** | `127.0.0.1` | `5433` | BD: `sga_iam_lab` · User: `postgres` | `postgres_lab` |
| **PostgreSQL (interno entre contenedores)** | `postgres` | `5432` | BD: `sga_iam_lab` · User: `postgres` | `postgres_lab` |

**Conexión rápida a PostgreSQL (para `INS-01`, DBeaver, pgAdmin o `psql`):**
```bash
# Sin instalar psql en tu equipo (directo dentro del contenedor):
docker exec -it sga_iam_postgres psql -U postgres -d sga_iam_lab

# Consulta INS-01 (inspección del formato de hash en BD):
docker exec -it sga_iam_postgres psql -U postgres -d sga_iam_lab \
  -c "SELECT id, correo, rol, LEFT(password_hash, 12) AS prefijo, LENGTH(password_hash) AS largo FROM usuarios ORDER BY id;"
```

### Cuentas ficticias sembradas (`datos_ficticios/seed.sql`)

| ID | Nombre ficticio | Correo | Rol | Contraseña (`v0.1`) | Uso en laboratorio (`C2` / `C4`) |
|---|---|---|---|---|---|
| 1 | Elena Navarro (Admin) | `admin1@example.test` | `administrador` | `AdminLab2026!` | Administración, CRUD completo, auditoría |
| 2 | Mateo Salazar (Admin) | `admin2@example.test` | `administrador` | `SoporteLab2026!` | Segundo administrador |
| 3 | Camila Paredes | `docente1@example.test` | `docente` | `DocenteLab1!` | Dueña de materias 1, 2, 9 (notas 1, 2, 3, 12) |
| 4 | Diego Morales | `docente2@example.test` | `docente` | `DocenteLab2!` | Dueño de materias 3, 4, 10 (notas 4, 5, 7, 8) |
| 5 | Valeria Cardenas | `docente3@example.test` | `docente` | `Verano2026!` | Contraseña repetida para `ATA-06` (credential stuffing) |
| 6 | Andres Villalva | `docente4@example.test` | `docente` | `DocenteLab4!` | Dueño de materias 7, 8 (notas 10, 11) |
| 7 | Lucia Mendoza | `estudiante1@example.test` | `estudiante` | `Estudiante123` | **Objetivo `ATA-01`** y **Actor A en `ATA-02`** (notas 1 y 7) |
| 8 | Carlos Benitez | `estudiante2@example.test` | `estudiante` | `Verano2026!` | **Víctima B en `ATA-02`** (notas 2 y 8) + `ATA-06` |
| 9 | Sofia Proano | `estudiante3@example.test` | `estudiante` | `Verano2026!` | Cuenta vulnerable en `ATA-06` (credential stuffing) |
| 10 | Daniela Vera | `estudiante4@example.test` | `estudiante` | `Campus2026!` | Pruebas `ATA-03` (logout/replay) y `ATA-05` (sesión concurrente) |
| 11 | Gabriel Ortiz | `estudiante5@example.test` | `estudiante` | `EstudioLab5!` | Pruebas `ATA-04` (TOTP) y regresión |
| 12 | Paula Herrera | `estudiante6@example.test` | `estudiante` | `EstudioLab6!` | Pruebas de regresión |

**Volumen de datos sembrados:** 12 usuarios · 10 materias · 12 matrículas · 12 notas · 10 eventos base de auditoría.

---

## 3. Endpoints REST del SGA (`http://127.0.0.1:3000`)

Colección lista para VS Code REST Client / Burp en [`GRUPO_1_DEFINICION_SOFTWARE/coleccion_iam.http`](GRUPO_1_DEFINICION_SOFTWARE/coleccion_iam.http).

| Método | Endpoint | Auth | Descripción | Relevancia IAM |
|---|---|---|---|---|
| `GET` | `/api/health` | Pública | Estado del servidor y PostgreSQL | Smoke test |
| `POST` | `/api/auth/login` | Pública | Autenticación (`{ correo, contrasena }`) | `ATA-01`, `ATA-04`, `ATA-05`, `ATA-06` |
| `POST` | `/api/auth/refresh` | Pública | Renovación (`{ refreshToken }`) | `ATA-03` (`T1-C03`) |
| `POST` | `/api/auth/logout` | Bearer | Cierre de sesión | `ATA-03` (`T1-C03`) |
| `GET` | `/api/auth/perfil` | Bearer | Perfil actual y `sesionesActivas` | `ATA-03`, `ATA-05` |
| `GET` / `POST` | `/api/notas` | Bearer | Listar / crear calificaciones | CRUD + `T1-C06` |
| `GET` / `PUT` / `DELETE` | `/api/notas/:id` | Bearer | Leer / editar / borrar nota por ID | **Principal `ATA-02` (IDOR/BOLA)** |
| `GET` / `POST` | `/api/matriculas` | Bearer | Listar / crear matrículas | CRUD + `T1-C06` |
| `GET` / `DELETE` | `/api/matriculas/:id` | Bearer | Consultar / eliminar matrícula | `ATA-02` (IDOR) |
| `GET` | `/api/usuarios` y `/api/usuarios/:id` | Bearer | Listar / consultar perfil por ID | `ATA-02` (`T1-C06`) |
| `GET` | `/api/auditoria` | Bearer | Eventos IAM (solo `administrador` en `v0.3`) | `T1-C06` |

### Prueba rápida con `curl`
```bash
# 1. Salud del servicio
curl -s http://127.0.0.1:3000/api/health

# 2. Iniciar sesión como estudiante1
curl -s -X POST http://127.0.0.1:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"correo":"estudiante1@example.test","contrasena":"Estudiante123"}'
```

---

## 4. Controles mínimos del Tema 1 (IAM) y trazabilidad normativa

Detalle exacto con `archivo:línea` en [`GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md`](GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md).

| ID | Control mínimo | Ataque / Inspección | Módulo en `software/` | Estado `v0.1` (línea base) | ISO/IEC 27002:2022 | NIST SP 800-53 Rev. 5 | NCI (CGE) |
|---|---|---|---|---|---|---|---|
| `T1-C01` | Contraseñas con hash lento (Argon2id / bcrypt) | `INS-01`, `ATA-06` | `src/auth/password.js` | SHA-1 sin sal (40 hex) | 5.17 | IA-5(1) | 410-13 num. 3 |
| `T1-C02` | Doble factor TOTP (RFC 6238) | `ATA-04` | `src/auth/totp.js` | Desactivado; solo contraseña | 8.5 | IA-2(1), IA-2(2) | 410-13 num. 3 |
| `T1-C03` | Access corto + refresh rotativo + revocación | `ATA-03` | `src/auth/tokens.js` | JWT `24h` sin revocación en logout | 8.5 | AC-12, SC-23 | 410-13 num. 12 |
| `T1-C04` | Control de sesión única por usuario | `ATA-05` | `src/auth/sesiones.js` | Múltiples sesiones activas simultáneas | 5.15 | AC-10 | 410-13 num. 2 |
| `T1-C05` | Bloqueo temporal tras intentos fallidos | `ATA-01`, `ATA-06` | `src/auth/bloqueo.js` | Sin bloqueo; mensajes diferencian usuario | 8.5 | AC-7 | 410-13 num. 3 |
| `T1-C06` | Roles y autorización por objeto (anti-IDOR) | `ATA-02` | `src/middleware/autorizacion.js` | Sin verificación de rol ni propiedad | 5.15, 5.18, 8.3 | AC-3, AC-6 | 410-13 num. 3–4; 410-08 num. 5 |

---

## 5. Estructura del repositorio y guía rápida por célula

| Ruta | Célula / Dueño | Integrantes | Qué hacen al clonar |
|---|---|---|---|
| [`00_GOBIERNO/`](00_GOBIERNO/REGLAS_INTEGRACION.md) | DIR + Coordinador | Franklin, Jefferson | Reglas, `CODEOWNERS`, identidades Git, decisiones, bitácora semanal y registro IA |
| [`GRUPO_1_DEFINICION_SOFTWARE/`](GRUPO_1_DEFINICION_SOFTWARE/README.md) | `C1` | Jefferson, Franklin | Ficha del SGA, arquitectura, entorno, mapa IAM, matriz de roles, seed y validación local |
| [`GRUPO_2_DIAGNOSTICO/`](GRUPO_2_DIAGNOSTICO/README.md) | `C2` | Patricio, Miguel | Levantarlo con `bash iniciar.sh`, ejecutar STRIDE, `ATA-01..06` e `INS-01` sobre `v0.1-repo` |
| [`GRUPO_3_ENDURECIMIENTO/`](GRUPO_3_ENDURECIMIENTO/README.md) | `C3` | Omar, Landa | Trabajar con `.\iniciar.ps1 -Dev`, implementar `T1-C01..C06` (1 commit/PR por control) |
| [`GRUPO_4_VERIFICACION/`](GRUPO_4_VERIFICACION/README.md) | `C4` | Jordy, Jordan | Repetir `ATA-01..06` e `INS-01` sobre `v0.3-endurecimiento`, métricas y trazabilidad final |
| [`GRUPO_5_DOCUMENTO/`](GRUPO_5_DOCUMENTO/README.md) | `C5` | Bryan, Alex | Integrar el informe único en LaTeX (`acmart`), APA 7, PDF final y verificación de formato |
| [`GRUPO_6_DIFUSION/`](GRUPO_6_DIFUSION/README.md) | `C6` *(desde D7)* | Bryan, Jordan | Compilatio (≤ 10 %), diapositivas, guion de demo IAM, ensayos y banco de preguntas |
| [`software/`](software/README.md) | `C3` *(base `C1`)* | Omar, Landa, Franklin | Código ejecutable del SGA (Node.js/Express + PostgreSQL + SPA + Docker) |
| [`plantilla/`](plantilla/README.md) | `C5` | Alex, Bryan | Copia intacta de la plantilla oficial LaTeX (`acmart.cls` sin modificar) |
| [`evidencias/`](evidencias/README.md) | `C4` | Jordan, Jordy | Índice maestro de evidencias, miniaturas (< 5 MB) y enlaces a Drive (`Grupo1_IAM_Recursos`) |

---

## 6. Flujo Git obligatorio (todos los integrantes)

Contrato completo en [`00_GOBIERNO/REGLAS_INTEGRACION.md`](00_GOBIERNO/REGLAS_INTEGRACION.md).

1. **Configurar identidad Git real** (verificar que coincida con `00_GOBIERNO/IDENTIDADES_GIT.md`):
   ```bash
   git config --global user.name "Nombre Apellido"
   git config --global user.email "tu.correo@dominio.com"
   ```
2. **Crear un Issue** con la plantilla de célula antes de abrir rama (`R-01`).
3. **Crear rama corta** (vida máxima 48 h) desde `main` actualizado:
   ```bash
   git switch main
   git pull --rebase
   git switch -c c<N>/<nombre>/<tipo>-<slug>
   # Ejemplo: c3/omar/feat-ctl-t1-c05-bloqueo
   ```
4. **Hacer commits atómicos** con pie de trazabilidad cuando aplique (`R-06`, `R-07`):
   ```bash
   git commit -m "feat(c3-omar): bloquear cuenta tras 5 intentos fallidos" \
              -m "Control: CTL-T1-C05" \
              -m "Norma: ISO 8.5 / NIST AC-7 / NCI 410-13 num. 3" \
              -m "Ataque: ATA-01"
   ```
5. **Rebase y Pull Request** con plantilla completa y título `[C<N>] <verbo> <objeto>` (`R-03`, `R-13`, `R-14`).
6. **Solo Squash merge por el DIR** en ventanas `12:00` y `20:00` tras aprobación del code owner y CI en verde (`R-04`, `R-05`).
7. **Prohibido:** push directo a `main` (`R-02`), subir `.env` o datos reales (`R-09`), subir videos o archivos > 5 MB (`R-08`), modificar directorios ajenos sin PR aprobado (`R-10`).

---

## 7. Estado de compuertas (Gates)

| Gate | Hito / Tag | Responsables | Estado |
|---|---|---|---|
| Gate 0 | Repositorio operable y `main` protegida | DIR + Coordinador | Cerrado (protección, CI, etiquetas e hitos activos; actualizar usuarios al aceptar invitaciones) |
| Gate 1 | `v0.1-repo` — SGA ejecutable + superficie IAM | `C1` + DIR | **Cerrado (`v0.1-repo`)** — Docker, 7/7 smoke, diagramas PNG/.drawio y evidencias SHA256 |
| Gate 2 | `v0.2-diagnostico` — STRIDE + `ATA-01..06` + `INS-01` | `C2` + Coordinador | **Cerrado (`v0.2-diagnostico` · `5d7c3ab`, PR #33)** |
| Gate 3 | `v0.3-endurecimiento` — Controles `T1-C01..C06` | `C3` + Subdelegado | Cerrado (`v0.3-endurecimiento` · `bda48e2`) |
| Gate 4 | `v0.4-verificacion` — Verificación antes/después | `C4` + Coordinador | Habilitado ([#66](https://github.com/FranAC18/G1Seguridad/issues/66)) |
| Gate 5 | `v0.9-documento` — PDF candidato + Compilatio ≤ 10 % | `C5` + Coordinador | Pendiente |
| Gate 6 | `v1.0-entrega` — PDF final, slides y defensa | Coordinador + DIR | Pendiente |

---

## 8. Ética, alcance y política de IA

- **Ambiente aislado:** todas las pruebas y ataques se ejecutan únicamente contra este software en `127.0.0.1` con datos ficticios (`@example.test`). Prohibido atacar sistemas externos (COIP art. 234).
- **Originalidad e IA:** el informe PDF debe mantenerse en **≤ 10 %** en Compilatio. Todo apoyo con IA se registra en [`00_GOBIERNO/REGISTRO_IA.md`](00_GOBIERNO/REGISTRO_IA.md); prohibido fabricar evidencias, logs o resultados.
