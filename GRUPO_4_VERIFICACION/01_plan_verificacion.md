# 01 — Plan de Verificación (C4 · Gate 4 → `v0.4-verificacion`)

> **Estado: BORRADOR.** Las columnas "Resultado `v0.1`" quedan vacías hasta que C2 entregue su diagnóstico real. Ningún resultado de este documento está medido todavía.

- **Célula:** C4 (Jordy, Jordan)
- **Objetivo:** repetir `ATA-01..06` e `INS-01` con la **misma herramienta, comando, payload y datos** que usó C2 sobre `v0.1-repo` (`2c33c82`), ahora sobre `v0.3-endurecimiento`, y demostrar el antes/después.
- **Alcance ético:** solo `127.0.0.1:3000`, cuentas `@example.test` (D-13).
- **Referencias:** `GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md`, `08_usuarios_prueba.md`, `matriz_roles.csv`, `coleccion_iam.http`.

## Estado y cierre de Gate 4

Gate 3 está cerrado. La comparación se refiere a `v0.1-repo` (`2c33c82`) y `v0.3-endurecimiento` (`bda48e2`). Las secciones de planificación de abajo son antecedentes. El estado operativo se actualiza en [#66](https://github.com/FranAC18/G1Seguridad/issues/66).

Los resultados reportados por Jordy están en [métricas](03_metricas_comparativas.csv), [tabla comparativa](04_tabla_comparativa.md) y [riesgos residuales](05_riesgo_residual.md), integrados en #70. Jordan consolida la [matriz final](matriz_trazabilidad.csv) y Jordy revisa la correspondencia de cada resultado y sus salvedades.

- [x] Completar las seis filas con norma, SHA del control, evidencia antes/después y veredicto. Cotejar los commits con [el registro de C3](../GRUPO_3_ENDURECIMIENTO/03_commits.md).
- [x] Validar el índice de evidencia y SHA-256 (39 de 39 coinciden con los archivos de `02_antes_despues/`; el resumen original de 38 se reconcilia en #72). Registrar excepciones de comparabilidad, evidencias pendientes y riesgos residuales.
- [ ] Entregar a C5 la matriz revisada y a C6 las cifras y los materiales aprobados para la presentación. Registrar ambos enlaces en #66.
- [ ] Presentar el PR final de C4 al DIR y registrar el corte de Gate 4 después de la revisión.

## 1. Dependencias y bloqueos

| Depende de | Qué necesitamos | Estado |
|---|---|---|
| C2 (Gate 2) | Comandos exactos, payloads, herramienta/versión y resultados de `ATA-01..06` + `INS-01` | Pendiente |
| C3 (Gate 3) | Tag `v0.3-endurecimiento` con `T1-C01..C06` fusionados | Pendiente |
| DIR (Franklin) | Tag creado (R-11) y acceso de escritura para el PR de C4 | Pendiente |

Mientras tanto C4 puede preparar el harness (sección 5) y revisar con C2 que sus comandos sean **repetibles tal cual**.

## 2. Matriz ATA → Control → Resultado esperado

El "esperado en `v0.3`" sale de los criterios de aceptación de `07_mapa_iam.md`. "Resultado `v0.1`" lo rellena C2; "Resultado `v0.3`" lo rellena C4 solo tras ejecutar.

| Ataque | Control | Cuentas / objetivo | Esperado en `v0.3` | Resultado `v0.1` (C2) | Resultado `v0.3` (C4) |
|---|---|---|---|---|---|
| `ATA-01` Fuerza bruta (Hydra o Burp, 50 intentos) | `T1-C05` | `estudiante1` en `POST /api/auth/login` | Bloqueo tras 5 fallos en 15 min (`423`/`429`), mensaje genérico sin distinguir usuario/contraseña | | |
| `ATA-02` IDOR/BOLA | `T1-C06` | `estudiante1` → `GET/PUT /api/notas/2`, `GET /api/matriculas/2`, `GET /api/usuarios/1`, `GET /api/auditoria` | `403` sin filtrar datos; estudiante solo ve lo propio | | |
| `ATA-03` Reutilizar token tras logout/refresh | `T1-C03` | `estudiante4` | Token y refresh previos → `401` tras logout; refresh de un solo uso; reutilización revoca la familia | | |
| `ATA-04` Bypass de TOTP | `T1-C02` | Cuenta de pruebas `estudiante5` (el seed no habilita TOTP en ningún usuario: acordar con C2/C3 cómo se enrola) | Login solo con contraseña devuelve `mfa_required`; OTP reutilizado → `401` | | |
| `ATA-05` Sesiones concurrentes | `T1-C04` | `estudiante4`, dos logins seguidos | El primer token deja de funcionar (`401`) | | |
| `ATA-06` Credential stuffing con `Verano2026!` | `T1-C01` + `T1-C05` | `docente3`, `estudiante2`, `estudiante3` | Bloqueo por cuenta/IP y política de contraseñas; sin acceso masivo | | |
| `INS-01` Inspección de hashes | `T1-C01` | Consulta `SELECT` de `07_mapa_iam.md` §4 | Prefijo `$argon2id$` o `$2b$`, no 40 hex | | |

## 3. Pruebas adicionales propuestas (a acordar con C2 y C3)

Del análisis del código `v0.1` se ven puntos que la matriz anterior no nombra. Si C2 no los diagnostica, C4 no tendrá "antes" con qué comparar, así que hay que pedirlo **antes** de que C2 cierre Gate 2:

| Id propuesto | Observación en `v0.1` | Prueba |
|---|---|---|
| `EXT-01` | `PATCH /api/usuarios/:id` y `/:id/estado` ([usuarios.routes.js](../software/src/routes/usuarios.routes.js)): ambos dependen de middlewares que en `v0.1` dejan pasar a cualquiera (`verificarPropiedadRecurso` y `requerirRoles`) | Un estudiante cambia el nombre o desactiva a otro usuario |
| `EXT-02` | `GET /api/materias` y `/:id` solo exigen autenticación y devuelven notas y correos de todo el curso | Estudiante lee notas ajenas por esta ruta |
| `EXT-03` | `GET /api/notas` y `GET /api/matriculas` (listados) sin filtro por propietario | Estudiante obtiene todas las filas |
| `EXT-04` | `POST /api/auth/refresh` no comprueba `activo` ni la sesión | Refresh de una cuenta desactivada |
| `EXT-05` | Login inactivo responde `403 Cuenta inactiva` antes de validar contraseña | Enumeración de cuentas desactivadas |

Si no entran como ataques formales, se documentan en `05_riesgo_residual.md` como pruebas complementarias.

## 4. Regla de comparabilidad (obligatoria)

Para cada `ATA-nn` se conserva, **idéntico** al de C2:

1. Herramienta y versión (`hydra -V`, versión de Burp/ZAP).
2. Comando completo, wordlist y payload (copiados de `GRUPO_2_DIAGNOSTICO/04_ataques/ATA-nn_*/README.md`).
3. Cuenta objetivo y estado de la BD (siempre tras `bash iniciar.sh --reset`).
4. Número de intentos / peticiones.

Lo único que cambia es el SHA de la aplicación (`v0.1-repo` → `v0.3-endurecimiento`). Cualquier desviación se anota y justifica en el README del ataque.

## 5. Procedimiento por ataque

1. Hacer checkout del tag correspondiente en un directorio limpio y levantar con `sudo bash iniciar.sh` (o sin `sudo` si el usuario está en el grupo `docker`).
2. `bash iniciar.sh --reset` para restaurar el seed.
3. Ejecutar el comando de C2 sin cambios; guardar salida cruda en `raw/` y capturas en `capturas/`.
4. Registrar fecha/hora, `git rev-parse HEAD`, versión de la herramienta y código HTTP observado.
5. Calcular el SHA256 de cada archivo y añadirlo al índice `evidencias/README.md` con ID `EV-C4-VER-ATA-nn-NN`.
6. Escribir el veredicto: **mitigado / parcial / no mitigado**, con la evidencia que lo sostiene.

Estructura de entrega:

```text
GRUPO_4_VERIFICACION/
  01_plan_verificacion.md
  02_antes_despues/ATA-0N/{README.md, antes/, despues/}
  03_metricas_comparativas.csv
  04_tabla_comparativa.md
  05_riesgo_residual.md
  06_reportes/
  matriz_trazabilidad.csv
```

## 6. Métricas comparativas

`03_metricas_comparativas.csv` con columnas: `ataque, metrica, valor_v0_1, valor_v0_3, unidad, fuente_evidencia`.

| Ataque | Métricas candidatas |
|---|---|
| `ATA-01` | Intentos hasta primer bloqueo; contraseñas probadas por minuto; ¿mensajes distinguen usuario? |
| `ATA-02` | Nº de recursos ajenos legibles/editables (de los probados); códigos HTTP |
| `ATA-03` | Código HTTP del token tras logout; ¿refresh reutilizable? |
| `ATA-04` | ¿Login sin OTP permitido?; ¿OTP reutilizable? |
| `ATA-05` | Sesiones activas simultáneas tras 2 logins |
| `ATA-06` | Cuentas comprometidas de 3 probadas |
| `INS-01` | Algoritmo/prefijo y longitud del hash; nº de hashes SHA-1 restantes |

Solo se registran valores medidos en ejecuciones reales; las celdas sin ejecutar quedan vacías, no estimadas.

## 7. Trazabilidad final

`matriz_trazabilidad.csv` debe enlazar `Control → Norma → Ataque → Evidencia antes → Commit real → Evidencia después → Veredicto`. Validación: cada SHA citado se comprueba con `git cat-file -t <sha>` y cada archivo de evidencia con `sha256sum`, y se cruza con `GRUPO_3_ENDURECIMIENTO/03_commits.md`.

## 8. Reparto propuesto dentro de C4 *(a confirmar entre Jordy y Jordan)*

| Tarea | Propuesta |
|---|---|
| Ejecución de ataques y reportes crudos | Jordy |
| Índice de evidencias, SHA256, Drive `Grupo1_IAM_Recursos` | Jordan |
| Métricas, tabla comparativa y riesgo residual | Compartido |
| Validación final de `matriz_trazabilidad.csv` | Jordan revisa lo de Jordy y viceversa |

## 9. Checklist de cierre de Gate 4

- [ ] Los 7 ensayos (`ATA-01..06`, `INS-01`) repetidos con comando idéntico al de C2.
- [ ] Toda evidencia ≤ 5 MB, sin videos, con SHA256 en `evidencias/README.md`.
- [ ] Carpeta de Drive con lectura probada en incógnito y enlace en el README.
- [ ] Veredicto y riesgo residual por cada control.
- [ ] `matriz_trazabilidad.csv` validada contra commits reales.
- [ ] Uso de IA anotado en `00_GOBIERNO/REGISTRO_IA.md`.
- [ ] PR `[C4] ...` con plantilla completa, revisado por el code owner.
