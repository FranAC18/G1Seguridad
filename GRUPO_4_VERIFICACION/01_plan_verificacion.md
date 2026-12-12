# 01 — Plan de Verificación (C4 · Gate 4 → `v0.4-verificacion`)

> **Estado: BORRADOR v4 (2026-12-12).** Ajustado al diagnóstico real de C2 (PR #33, `5d7c3ab`, tag `v0.2-diagnostico`) y a los **seis controles** fusionados por C3 en `main` (`T1-C01..C06`; handoff en `GRUPO_3_ENDURECIMIENTO/05_handoff_c4.md`). Solo falta el tag `v0.3-endurecimiento` (lo crea el DIR, R-11). La columna "Resultado `v0.1`" copia valores medidos por C2 con su evidencia; la columna "Resultado `v0.3`" sigue vacía porque **C4 todavía no ha ejecutado nada**.

- **Célula:** C4 (Jordy, Jordan)
- **Objetivo:** repetir `ATA-01..06` e `INS-01` con la **misma herramienta, script, payload y datos** que usó C2 sobre `v0.1-repo` (`2c33c82`), ahora sobre `v0.3-endurecimiento`, y demostrar el antes/después.
- **Alcance ético:** solo `127.0.0.1:3000`, cuentas `@example.test` (D-13). Los scripts de C2 rechazan cualquier otra URL (`comun.ps1:210`).
- **Referencias:** `GRUPO_2_DIAGNOSTICO/03_plan_ataques.md`, `GRUPO_2_DIAGNOSTICO/scripts/README.md`, `GRUPO_2_DIAGNOSTICO/06_linea_base_metricas.csv`, `GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md`, `08_usuarios_prueba.md`, `matriz_roles.csv`.

## 1. Dependencias, responsables y bloqueos

| Depende de | Qué necesitamos | Responsable (GitHub) | Estado al 2026-12-11 |
|---|---|---|---|
| C2 (Gate 2) | Scripts, payloads y resultados de `ATA-01..06` + `INS-01` | Miguel (`@miguel2004-ctrl`), Patricio (`@Patoexe`) | **Entregado** — PR #33 fusionado (`5d7c3ab`) |
| DIR (Gate 2) | Tag `v0.2-diagnostico` y actualizar `ESTADO_PROYECTO.md` | Franklin (`@FranAC18`) | **Hecho** — tag `v0.2-diagnostico` en `5d7c3ab` y `ESTADO_PROYECTO.md` actualizado (PR #39) |
| C3 `T1-C01` bcrypt | Fusionado en `main` | Omar (`@OmarFProg`) | **Hecho** — PR #32 |
| C3 `T1-C02` TOTP | Fusionado en `main` | Landa (`@Angellanda10`) | **Hecho** — PR #30 (`7b86b4b`) |
| C3 `T1-C05` bloqueo | Fusionado en `main` | Omar (`@OmarFProg`), Landa (UI) | **Hecho** — PR #36 (`61c1b3b`, incluye UI #34 y evidencias #37) |
| C3 `T1-C03` tokens/refresh | Fusionado en `main` | Omar (`@OmarFProg`) | **Hecho** — PR #43 (`412cb0c`); el issue #22 sigue abierto |
| C3 `T1-C04` sesión única | Fusionado en `main` | Omar (`@OmarFProg`) | **Hecho** — PR #46 (`d4eaef8`) |
| C3 `T1-C06` RBAC / objeto | Fusionado en `main` | C3 | **Hecho** — PR #48 (`6644403`) |
| DIR (Gate 3) | Tag `v0.3-endurecimiento` con los 6 controles | Franklin (`@FranAC18`) | **Pendiente** (único bloqueo para ejecutar Gate 4; los 6 controles ya están en `main`) |
| C4 | Acceso de Jordy al repositorio | Jordy (`@JordyAC`) acepta invitación; Franklin lo agrega a `CODEOWNERS` | **Pendiente** |

Mientras tanto C4 prepara el entorno (sección 4) y hace la corrida de calibración (sección 5.1).

## 2. Matriz ATA → Control → Resultado esperado

"Esperado en `v0.3`" sale de los criterios de `07_mapa_iam.md`. "Resultado `v0.1`" copia la línea base de C2 (`GRUPO_2_DIAGNOSTICO/06_linea_base_metricas.csv`). "Resultado `v0.3`" se rellena solo tras ejecutar.

| Ataque (script de C2) | Control | Cuenta / objetivo | Esperado en `v0.3` | Resultado `v0.1` (C2) | Resultado `v0.3` (C4) |
|---|---|---|---|---|---|
| `ATA-01` Fuerza bruta, 50 intentos (`ATA-01_fuerza_bruta.ps1` + `wordlists/ATA-01_contrasenas.txt`) | `T1-C05` | `estudiante1` en `POST /api/auth/login` | Bloqueo tras 5 fallos en 15 min (`423`/`429`); mensaje genérico; la clave válida en la posición 50 ya no da acceso | Sin bloqueo en 50; `200`: 1, `401`: 49; acceso en la posición 50; el mensaje distingue usuario inexistente | |
| `ATA-02` IDOR/BOLA (`ATA-02_idor_bola.ps1`) | `T1-C06` | `estudiante1` → recursos de `estudiante2`, `/api/usuarios/1`, auditoría | `403` sin filtrar datos | 7 de 7 casos con `200` (incluida escritura sobre recurso ajeno) | |
| `ATA-03` Token tras logout/refresh (`ATA-03_token_tras_logout.ps1`) | `T1-C03` | `estudiante4` | Access y refresh previos → `401` tras logout; refresh de un solo uso; access ≤ 15 min | Acceso y refresh tras logout `200`; refresh reutilizable; vida del JWT 86 400 s | |
| `ATA-04` Bypass/replay de TOTP (`ATA-04_bypass_totp.ps1 -CodigoTotp <vigente>`) | `T1-C02` | `estudiante5` (TOTP provisionado por C3) | Sin código → `mfa_required`; 1.er uso del código `200`; 2.º uso → `401` | Sin código → `200` (cuenta no enrolada). **Replay no medible en `v0.1`** (no existía TOTP) | |
| `ATA-05` Sesiones concurrentes (`ATA-05_sesiones_concurrentes.ps1`) | `T1-C04` | `estudiante4`, dos logins | El primer token deja de funcionar (`401`) | 2 sesiones activas; 2 de 2 tokens con `200` | |
| `ATA-06` Credential stuffing `Verano2026!` (`ATA-06_credential_stuffing.ps1` + `wordlists/ATA-06_usuarios.txt`) | `T1-C01` + `T1-C05` + `T1-C02` | 12 cuentas de la lista | Ninguna sesión emitida solo con la contraseña filtrada | 3 de 12 cuentas comprometidas (`200`: 3, `401`: 9) | |
| `INS-01` Inspección de hashes (`07_inspeccion_bd.md` de C2) | `T1-C01` | Consulta `SELECT` de C2 | Hashes bcrypt (`$2a$`/`$2b$`) con coste ≥ 12 tras el rehash, ningún hash de 40 hex | 12 hashes de 40 hex (SHA-1) | |

## 3. Efecto del TOTP ya integrado (C02) en la repetición

Desde `7b86b4b`, 11 de 12 cuentas tienen TOTP provisionado; `estudiante6` no (se enrola en el primer login). Fuente: `GRUPO_3_ENDURECIMIENTO/config/totp_lab.csv` y `software/db/totp_lab.js:35`.

- **ATA-02, 03 y 05:** el script pide el código por teclado cuando el servidor responde `mfa_required` (`comun.ps1:166`, no se registra). El código se obtiene con una app autenticadora cargada con el secreto de `totp_lab.csv`, o con `docker exec sga_iam_app node -e "require('./db/totp_lab').codigoActual('<correo>').then(console.log)"` (`software/scripts/totp_lab.js` no se copia a la imagen, ver `software/Dockerfile:10-12`; comando pendiente de probar en la calibración). No es una desviación del payload: es el paso legítimo de la víctima. Se anota en el README de cada ataque.
- **ATA-01 y ATA-06:** nunca envían código, porque miden la barrera. En `v0.3` puede responder primero el bloqueo (`423`) o el `mfa_required`; se registra cuál y en qué intento.
- **ATA-04:** se pasa `-CodigoTotp` con un código vigente de `estudiante5`, generado justo antes. Las dos peticiones deben caer en la misma ventana de 30 s para que el 2.º uso mida el replay y no la expiración.
- **Prueba complementaria:** `estudiante6` sin código debe responder `mfa_enrolamiento_requerido`, no una sesión.

## 4. Regla de comparabilidad (obligatoria)

Para cada `ATA-nn` se conserva, **idéntico** al de C2:

1. **Herramienta:** los scripts de `GRUPO_2_DIAGNOSTICO/scripts/`, sin modificarlos. Se registra el SHA-256 de cada script, de `comun.ps1` y de las wordlists en la corrida de C4 y se compara con el del commit `5d7c3ab`.
2. **Intérprete:** C2 usó **Windows PowerShell 5.1.26100** (cabecera de `EV-C2-DIAG-ATA-01-ANTES-02_powershell.log`). Preferencia: ejecutar en Windows con PowerShell 5.1. Si se usa PowerShell 7 (`pwsh`) en Linux, se declara como desviación y se valida con la calibración de 5.1.
3. **Cuenta objetivo y estado de la BD:** siempre con `-Reset` (`docker exec sga_iam_app node db/reset.js`, que vuelve a cargar el seed y los TOTP de laboratorio).
4. **Número de intentos y peticiones:** el que fija cada script.

Lo único que cambia es el SHA de la aplicación (`v0.1-repo` → `v0.3-endurecimiento`). Cualquier otra desviación se anota y justifica en el README del ataque.

## 5. Procedimiento

### 5.1 Calibración (antes de que exista `v0.3`)

1. Checkout de `v0.1-repo` en un directorio limpio y levantar el SGA (`bash iniciar.sh` o `.\iniciar.ps1`).
2. Correr los scripts de C2 con `-Celula C4 -Fase CALIB -Momento ANTES -TagReferencia v0.1-repo -DirSalida <temporal>`.
3. Comparar las métricas con `06_linea_base_metricas.csv`. Si coinciden, el arnés queda validado en la máquina de C4. Si no, se investiga antes de Gate 4.

La calibración no reemplaza la evidencia de C2; solo comprueba que el arnés es reproducible fuera de la máquina de C2.

### 5.2 Ejecución sobre `v0.3-endurecimiento`

```powershell
.\GRUPO_2_DIAGNOSTICO\scripts\ATA-01_fuerza_bruta.ps1 -Reset `
  -Celula C4 -Fase VERIF -Momento DESPUES -TagReferencia v0.3-endurecimiento `
  -DirSalida .\GRUPO_4_VERIFICACION\02_antes_despues\ATA-01\despues
```

1. Checkout del tag `v0.3-endurecimiento` en un directorio limpio y levantar el SGA.
2. Ejecutar cada script como arriba (los scripts no sobrescriben evidencia sin `-Sobrescribir`).
3. Guardar las capturas con `guardar_captura.ps1`.
4. Calcular el SHA-256 (`calcular_sha256.ps1` o `06_reportes/scripts/evidencias_sha.py`) y registrar en `evidencias/README.md` con ID `EV-C4-VER-ATA-nn-NN`.
5. Veredicto por ataque: **mitigado / parcial / no mitigado**, con la evidencia que lo sostiene.

Estructura de entrega:

```text
GRUPO_4_VERIFICACION/
  01_plan_verificacion.md
  02_antes_despues/ATA-0N/{README.md, antes/ -> enlace a C2, despues/}
  03_metricas_comparativas.csv
  04_tabla_comparativa.md
  05_riesgo_residual.md
  06_reportes/
  matriz_trazabilidad.csv
```

## 6. Pruebas complementarias (no diagnosticadas por C2)

C2 cerró Gate 2 sin incluir estas observaciones, así que no hay "antes" oficial. C4 puede medirlas en `v0.1` y en `v0.3` con el mismo procedimiento, etiquetándolas como **complementarias**. Si no se ejecutan, pasan a `05_riesgo_residual.md`.

| Id | Observación en `v0.1` | Prueba |
|---|---|---|
| `EXT-01` | `PATCH /api/usuarios/:id` y `/:id/estado` dependen de middlewares permisivos | Un estudiante cambia o desactiva a otro usuario |
| `EXT-02` | `GET /api/materias` y `/:id` devuelven notas y correos de todo el curso | Estudiante lee notas ajenas por esta ruta |
| `EXT-03` | `GET /api/notas` y `GET /api/matriculas` sin filtro por propietario | Estudiante obtiene todas las filas |
| `EXT-04` | `POST /api/auth/refresh` no comprueba `activo` ni la sesión | Refresh de una cuenta desactivada (según `CTL-T1-C03.md`, C3 ya valida sesión y usuario activo; C4 debe comprobarlo, no asumirlo) |
| `EXT-05` | Login inactivo responde `403 Cuenta inactiva` antes de validar contraseña | Enumeración de cuentas desactivadas |

## 7. Métricas comparativas

`03_metricas_comparativas.csv` reutiliza las columnas de `06_linea_base_metricas.csv` (`Prueba, Metrica, Valor, Unidad, Estado, Evidencia`) con dos columnas de valor: `valor_v0_1` (C2) y `valor_v0_3` (C4). Solo se registran valores medidos; las celdas sin ejecutar quedan vacías, no estimadas.

## 8. Trazabilidad final

`matriz_trazabilidad.csv` parte de las filas de C2 (`GRUPO_2_DIAGNOSTICO/matriz_trazabilidad.csv`) y completa `Resultado despues` y `Evidencia despues`, más el commit real de cada control. Validación: cada SHA con `git cat-file -t <sha>`, cada evidencia con `sha256sum` y cruce con `GRUPO_3_ENDURECIMIENTO/03_commits.md`.

## 9. Reparto dentro de C4 *(a confirmar entre Jordy y Jordan)*

| Tarea | Propuesta |
|---|---|
| Calibración y ejecución de ataques | Jordy (Windows + PowerShell 5.1, si dispone) |
| Índice de evidencias, SHA-256, Drive `Grupo1_IAM_Recursos` | Jordan |
| Métricas, tabla comparativa y riesgo residual | Compartido |
| Validación final de `matriz_trazabilidad.csv` | Jordan revisa lo de Jordy y viceversa |

## 10. Checklist de cierre de Gate 4

- [ ] Calibración sobre `v0.1-repo` coincide con la línea base de C2.
- [ ] Los 7 ensayos (`ATA-01..06`, `INS-01`) repetidos con los scripts de C2 sin modificar (SHA-256 verificado).
- [ ] Toda evidencia ≤ 5 MB, sin videos, con SHA-256 en `evidencias/README.md`.
- [ ] Carpeta de Drive con lectura probada en incógnito y enlace en el README.
- [ ] Veredicto y riesgo residual por cada control.
- [ ] `matriz_trazabilidad.csv` validada contra commits reales.
- [ ] Uso de IA anotado en `00_GOBIERNO/REGISTRO_IA.md`.
- [ ] PR `[C4] ...` con plantilla completa, revisado por el code owner.
