# Grupo 1 — Auditoría y Endurecimiento IAM (SGA)

Repositorio oficial del **Grupo 1 del curso** (10 integrantes, 6 células internas `C1`–`C6`) para el proyecto de **Auditoría y Endurecimiento de la Gestión de Identidad y Accesos (Tema 1 — IAM)** sobre el **Sistema de Gestión Académica (SGA)**.

- **Tema fijado:** Tema 1 — Gestión de Identidad y Accesos (IAM)
- **Normas de referencia:** ISO/IEC 27002:2022 · NIST SP 800-53 Rev. 5 · NCI-CGE grupo 410
- **Coordinador / Enlace docente:** Jefferson (`C1`)
- **Delegado de Integraciones (DIR):** Franklin (`C1`) · **Suplente:** Omar (`C3`)
- **Tag / SHA congelado vigente:** `v0.1-repo` *(se publica al cerrar Gate 1)*
- **Carpeta de recursos (Drive):** `Grupo1_IAM_Recursos` *(enlace final al cerrar Gate 5)*

---

## 1. Despliegue rápido al clonar (1 comando)

Guía detallada y solución de problemas en [`GRUPO_1_DEFINICION_SOFTWARE/05_entorno_local.md`](GRUPO_1_DEFINICION_SOFTWARE/05_entorno_local.md).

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

*(Alternativa manual directa: `cd software && docker compose up --build`.)*

Al finalizar, quedan levantados automáticamente:
- **Aplicación web + API REST:** `http://127.0.0.1:3000`
- **Healthcheck:** `http://127.0.0.1:3000/api/health`
- **PostgreSQL aislado:** `127.0.0.1:5433` (base `sga_iam_lab`, no choca con PostgreSQL local en `5432`)
- **Datos ficticios sembrados:** 12 usuarios, 10 materias, 12 matrículas, 12 notas y 10 eventos base.

### Opción B — Desarrollo con recarga automática *(recomendada para C3: Omar y Landa)*
```powershell
.\iniciar.ps1 -Dev        # Windows
bash iniciar.sh --dev     # Linux / Kali / macOS
```
Levanta solo PostgreSQL en Docker (`5433`), instala dependencias (`npm ci`), reinicia la BD y corre `npm run dev` con `node --watch`.

### Opción C — Sin Docker *(usando PostgreSQL ya instalado localmente)*
Copia `.env.example` a `.env`, ajusta `DB_PORT=5432` y tu `DB_PASSWORD` local, y ejecuta:
```powershell
.\iniciar.ps1 -LocalDb     # Windows
bash iniciar.sh --local-db # Linux / Kali / macOS
```

### Comandos útiles del laboratorio
```powershell
# Restaurar la base exacta del seed entre ataques o pruebas (C2 / C4)
.\iniciar.ps1 -Reset        # Windows
bash iniciar.sh --reset     # Linux / Kali / macOS

# Detener los contenedores Docker
.\iniciar.ps1 -Detener      # Windows
bash iniciar.sh --detener   # Linux / Kali / macOS

# Ejecutar prueba automatizada de humo (login + CRUD + API)
cd software && npm run smoke

# Inspeccionar hashes en BD (INS-01 con Docker)
docker exec -it sga_iam_postgres psql -U postgres -d sga_iam_lab -c "SELECT id, correo, rol, password_hash FROM usuarios ORDER BY id;"
```

---

## 2. Cuentas ficticias de prueba (`@example.test`)

Listado completo de las 12 cuentas y su uso por escenario en [`GRUPO_1_DEFINICION_SOFTWARE/08_usuarios_prueba.md`](GRUPO_1_DEFINICION_SOFTWARE/08_usuarios_prueba.md).

| Rol | Correo | Contraseña (`v0.1`) | Uso rápido |
|---|---|---|---|
| `administrador` | `admin1@example.test` | `AdminLab2026!` | Administración, CRUD y auditoría |
| `docente` | `docente1@example.test` | `DocenteLab1!` | Dueña de materias 1, 2 y 9 (notas 1, 2, 3, 12) |
| `estudiante` | `estudiante1@example.test` | `Estudiante123` | Objetivo `ATA-01` y Actor A en `ATA-02` (notas 1 y 7) |
| `estudiante` | `estudiante2@example.test` | `Verano2026!` | Víctima B en `ATA-02` (notas 2 y 8) + `ATA-06` |

---

## 3. Controles mínimos del Tema 1 (IAM) y trazabilidad normativa

Mapa técnico completo con `archivo:línea` en [`GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md`](GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md).

| ID | Control mínimo | Ataque / Inspección | Módulo principal en `software/` | ISO/IEC 27002:2022 | NIST SP 800-53 Rev. 5 | NCI (CGE) |
|---|---|---|---|---|---|---|
| `T1-C01` | Contraseñas robustas con hash lento (Argon2id / bcrypt) | `INS-01`, `ATA-06` | `src/auth/password.js` | 5.17 | IA-5(1) | 410-13 num. 3 |
| `T1-C02` | Doble factor de autenticación (TOTP — RFC 6238) | `ATA-04` | `src/auth/totp.js` | 8.5 | IA-2(1), IA-2(2) | 410-13 num. 3 |
| `T1-C03` | Tokens de vida corta + refresh rotativo y revocación | `ATA-03` | `src/auth/tokens.js` | 8.5 | AC-12, SC-23 | 410-13 num. 12 |
| `T1-C04` | Control de sesión única por usuario | `ATA-05` | `src/auth/sesiones.js` | 5.15 | AC-10 | 410-13 num. 2 |
| `T1-C05` | Bloqueo temporal tras intentos fallidos | `ATA-01`, `ATA-06` | `src/auth/bloqueo.js` | 8.5 | AC-7 | 410-13 num. 3 |
| `T1-C06` | Roles y autorización por objeto (anti-IDOR/BOLA) | `ATA-02` | `src/middleware/autorizacion.js` | 5.15, 5.18, 8.3 | AC-3, AC-6 | 410-13 num. 3 y 4; 410-08 num. 5 |

---

## 4. Estructura del repositorio y células

| Ruta | Célula / Dueño | Integrantes | Contenido |
|---|---|---|---|
| [`00_GOBIERNO/`](00_GOBIERNO/REGLAS_INTEGRACION.md) | DIR + Coordinador | Franklin, Jefferson | Reglas de integración, `CODEOWNERS`, identidades Git, decisiones, bitácora y registro de IA |
| [`GRUPO_1_DEFINICION_SOFTWARE/`](GRUPO_1_DEFINICION_SOFTWARE/README.md) | `C1` | Jefferson, Franklin | Ficha del SGA, arquitectura, inventario, entorno local, mapa IAM, roles, seed y colección HTTP |
| [`GRUPO_2_DIAGNOSTICO/`](GRUPO_2_DIAGNOSTICO/README.md) | `C2` | Patricio, Miguel | STRIDE, matriz de riesgos, `ATA-01..06`, `INS-01` y línea base sobre `v0.1-repo` |
| [`GRUPO_3_ENDURECIMIENTO/`](GRUPO_3_ENDURECIMIENTO/README.md) | `C3` | Omar, Landa | Implementación de `T1-C01..C06`, mapa commit–control y regresión sobre `v0.3-endurecimiento` |
| [`GRUPO_4_VERIFICACION/`](GRUPO_4_VERIFICACION/README.md) | `C4` | Jordy, Jordan | Repetición de ataques antes/después, métricas y matriz de trazabilidad consolidada |
| [`GRUPO_5_DOCUMENTO/`](GRUPO_5_DOCUMENTO/README.md) | `C5` | Bryan, Alex | Informe único en LaTeX (`acmart`), PDF final, APA 7 y verificación de formato |
| [`GRUPO_6_DIFUSION/`](GRUPO_6_DIFUSION/README.md) | `C6` *(doble rol desde D7)* | Bryan, Jordan | Compilatio (≤ 10 %), diapositivas, guion de demo IAM, ensayos y defensa |
| [`software/`](software/README.md) | `C3` *(base `C1`)* | Omar, Landa, Franklin | Código ejecutable del SGA (Node.js/Express + PostgreSQL + SPA + Docker) |
| [`plantilla/`](plantilla/README.md) | `C5` | Alex, Bryan | Copia intacta de la plantilla oficial LaTeX (`acmart.cls` sin modificar) |
| [`evidencias/`](evidencias/README.md) | `C4` | Jordan, Jordy | Índice maestro de evidencias, miniaturas y enlaces a `Grupo1_IAM_Recursos` en Drive |

---

## 5. Flujo Git obligatorio (todos los integrantes)

Contrato completo en [`00_GOBIERNO/REGLAS_INTEGRACION.md`](00_GOBIERNO/REGLAS_INTEGRACION.md).

1. **Crear un Issue** con la plantilla de célula antes de abrir rama (Regla `R-01`).
2. **Crear rama corta** (vida máxima 48 h) desde `main` actualizado:
   ```bash
   git switch main
   git pull --rebase
   git switch -c c<N>/<nombre>/<tipo>-<slug>
   # Ejemplo: c3/omar/feat-ctl-t1-c05-bloqueo
   ```
3. **Hacer commits atómicos con identidad Git real** y pie de trazabilidad cuando aplique (`R-06`, `R-07`):
   ```bash
   git commit -m "feat(c3-omar): bloquear cuenta tras 5 intentos fallidos" \
              -m "Control: CTL-T1-C05" \
              -m "Norma: ISO 8.5 / NIST AC-7 / NCI 410-13 num. 3" \
              -m "Ataque: ATA-01"
   ```
4. **Rebase y Pull Request** con la plantilla completa y título `[C<N>] <verbo> <objeto>` (`R-03`, `R-13`, `R-14`).
5. **Solo Squash merge por el DIR** en ventanas `12:00` y `20:00` tras aprobación del code owner (`R-04`, `R-05`).
6. **Prohibido:** push directo a `main` (`R-02`), subir `.env` o datos reales (`R-09`), subir videos o archivos > 5 MB (`R-08`), editar directorios ajenos sin PR aprobado (`R-10`).

---

## 6. Estado de compuertas (Gates)

| Gate | Hito / Tag | Responsables | Estado |
|---|---|---|---|
| Gate 0 | Repositorio operable y `main` protegida | DIR + Coordinador | En progreso |
| Gate 1 | `v0.1-repo` — SGA ejecutable + superficie IAM | `C1` + DIR | En progreso |
| Gate 2 | `v0.2-diagnostico` — STRIDE + `ATA-01..06` + `INS-01` | `C2` + Coordinador | Pendiente |
| Gate 3 | `v0.3-endurecimiento` — Controles `T1-C01..C06` | `C3` + Subdelegado | Pendiente |
| Gate 4 | `v0.4-verificacion` — Verificación antes/después | `C4` + Coordinador | Pendiente |
| Gate 5 | `v0.9-documento` — PDF candidato + Compilatio ≤ 10 % | `C5` + Coordinador | Pendiente |
| Gate 6 | `v1.0-entrega` — PDF final, slides y defensa | Coordinador + DIR | Pendiente |

---

## 7. Ética, alcance y política de IA

- **Ambiente aislado:** todas las pruebas y ataques se ejecutan exclusivamente contra este software en `127.0.0.1` con datos 100 % ficticios (`@example.test`). Prohibido atacar sistemas externos (COIP art. 234).
- **Originalidad e IA:** el informe PDF debe mantenerse en **≤ 10 %** en Compilatio. Todo apoyo con IA se registra en [`00_GOBIERNO/REGISTRO_IA.md`](00_GOBIERNO/REGISTRO_IA.md); prohibido fabricar evidencias, logs o resultados.
