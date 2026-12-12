# CTL-T1-C06 — RBAC y autorización por objeto

- **Célula:** C3 — endurecimiento IAM (Tema 1)
- **Dueño:** Omar (backend)
- **Revisora:** Landa (UI y revisión cruzada)
- **Rama:** `c3/omar/feat-ctl-t1-c06-autorizacion-objeto`
- **Commit de código:** `ea982aa` (API) y `36775ec` (permisos de UI, base `main 96c2735`)
- **Issue:** #25
- **PR:** #48 (listo para revisión)
- **Norma:** ISO/IEC 27002:2022 5.15, 5.18 y 8.3 ·
  NIST SP 800-53 Rev. 5 AC-3 y AC-6 ·
  NCI-CGE 410-13 num. 3-4 y 410-08 num. 5
- **Ataque:** ATA-02 (IDOR/BOLA)

## 1. Línea base

- `software/src/middleware/autorizacion.js:13-25` (v0.1):
  `requerirRoles()` y `verificarPropiedadRecurso()` eran permisivos; dejaban
  pasar a cualquier usuario autenticado y no comprobaban propiedad.
- `software/src/routes/notas.routes.js` (v0.1): `GET /api/notas` devolvía las
  notas de todos los estudiantes y `GET/PUT /api/notas/:id` no validaban al
  dueño del objeto.
- `software/src/routes/usuarios.routes.js` (v0.1): cualquier autenticado podía
  leer o editar el perfil de otro usuario.
- `software/src/routes/matriculas.routes.js` (v0.1): listado y detalle sin
  filtro por estudiante.
- `software/src/routes/materias.routes.js` (v0.1): el detalle de una materia
  entregaba las notas de todos los compañeros a cualquier autenticado.
- `software/src/routes/auditoria.routes.js` ya declaraba el rol admin, pero el
  middleware no lo aplicaba.

## 2. Cambio implementado

### Middleware (`software/src/middleware/autorizacion.js`)

- `requerirRoles` (`:40-55`): compara `req.usuario.rol` (cargado desde la BD
  por `requerirAutenticacion`) contra la lista permitida. Rol ausente o no
  listado → `403 {"error":"Acceso denegado"}`.
- `autorizarUsuario` (`:57-89`): `leer`/`editar` permiten admin o el propio
  usuario; el resto exige admin. El recurso se adjunta en `req.recurso`.
- `autorizarNota` (`:91-159`): crear exige admin o docente dueño de la
  materia de la matrícula; leer permite admin, docente dueño de la nota o
  estudiante dueño; editar exige admin o docente dueño.
- `autorizarMatricula` (`:161-199`): leer permite admin, docente (lectura) o
  estudiante dueño; crear/borrar exigen admin.
- `autorizarMateria` (`:201-243`): detalle permite admin, docente dueño o
  estudiante inscrito; el estudiante no inscrito recibe 403.
- Recurso inexistente → 404; recurso ajeno → 403 sin cuerpo de datos.
- Cada denegación inserta `ACCESO_DENEGADO` en `auditoria_iam` con
  `usuario_id`, ruta, IP y `rol=<rol>; accion=<accion>`; nunca guarda el
  contenido del recurso ni tokens.

### Rutas

| Archivo | Cambio |
|---|---|
| `software/src/routes/usuarios.routes.js:26,48` | `GET/PATCH /:id` con `autorizarUsuario`; el body solo actualiza `nombre_completo`. |
| `software/src/routes/notas.routes.js:12,53,83,122,161` | Listado filtrado por rol; detalle con `autorizarNota('leer')`; alta con `autorizarNota('crear')`; edición con `autorizarNota('editar')`; borrado solo admin. |
| `software/src/routes/matriculas.routes.js:12,44,70,96` | Listado filtrado; detalle con `autorizarMatricula('leer')`; alta/borrado solo admin. |
| `software/src/routes/materias.routes.js:12,54` | Listado filtrado por rol; detalle con `autorizarMateria('detalle')` y notas propias para estudiantes. |
| `software/src/routes/auditoria.routes.js` | Sin cambios: ya usaba `requerirRoles(['administrador'])`, ahora efectivo. |

### Filtros de listado

- `notas`: admin todas; docente `n.docente_id = usuario.id`; estudiante
  `n.estudiante_id = usuario.id`.
- `matriculas`: admin y docente todas (lectura); estudiante solo las propias.
- `materias`: admin todas; docente las suyas; estudiante las inscritas.
- Todas las consultas son parametrizadas; el filtro no se concatena con datos
  del cliente.

### UI por rol (`software/public/js/app.js`, `views.js`)

- `cargarCatalogosBase` solo pide `/api/usuarios` si el rol es administrador;
  un no administrador ya no provoca un 403 evitable al cargar las vistas.
- Los filtros por estudiante/docente se ocultan fuera de administrador.
- El estudiante ve las notas en solo lectura (inputs deshabilitados) y sin
  acciones de guardar, editar o eliminar; no ve "Nueva nota", "Nueva
  matrícula" ni el borrado de matrículas.
- El docente conserva la edición de sus notas y no ve el borrado (solo admin),
  ni Personas/Auditoría.
- La UI sigue sin ser la barrera: toda acción se valida otra vez en el
  servidor y un 403 se mantiene como 403.

### Hallazgo adicional cerrado (O-53)

`GET /api/materias/:id` ya no entrega notas de compañeros a un estudiante:
admin y docente dueño ven el curso completo; el estudiante inscrito ve solo
`n.estudiante_id = usuario.id`. No se creó un control nuevo.

## 3. Contrato

- El rol y el id salen de `req.usuario` (sesión validada contra BD), nunca del
  body, query o token sin verificar.
- Denegar por defecto: cualquier rol no contemplado recibe 403.
- `403` no incluye datos del recurso; `404` solo para recursos inexistentes.
- Un estudiante no puede leer ni editar notas ajenas, ni perfiles ajenos, ni
  auditoría.
- Un docente solo opera sobre las notas y materias que le pertenecen; puede
  leer matrículas.
- El administrador conserva acceso completo.
- Excepción documentada: cualquier usuario puede cambiar su propio
  `nombre_completo`; nunca `rol`, `correo`, `activo` ni el perfil de otro.

## 4. Matriz endpoint × rol × objeto

| Endpoint | Administrador | Docente | Estudiante |
|---|---|---|---|
| `GET /api/usuarios` | 200 | 403 | 403 |
| `GET /api/usuarios/:id` | 200 | 403 (salvo propio) | 200 propio / 403 ajeno |
| `PATCH /api/usuarios/:id` | 200 | 200 propio / 403 ajeno | 200 propio / 403 ajeno |
| `PATCH /api/usuarios/:id/estado` | 200 | 403 | 403 |
| `GET /api/notas` | 200 todas | 200 solo sus materias | 200 solo propias |
| `GET /api/notas/:id` | 200 | 200 si es dueño / 403 | 200 propia / 403 ajena |
| `POST /api/notas` | 201 | 201 si es dueño de la materia / 403 | 403 |
| `PUT /api/notas/:id` | 200 | 200 si es dueño / 403 | 403 |
| `DELETE /api/notas/:id` | 200 | 403 | 403 |
| `GET /api/matriculas` | 200 todas | 200 todas | 200 propias |
| `GET /api/matriculas/:id` | 200 | 200 | 200 propia / 403 ajena |
| `POST/DELETE /api/matriculas` | 201/200 | 403 | 403 |
| `GET /api/materias` | 200 todas | 200 suyas | 200 inscritas |
| `GET /api/materias/:id` | 200 todas las notas | 200 notas del curso | 200 solo sus notas / 403 no inscrito |
| `GET /api/auditoria` | 200 | 403 | 403 |

La matriz operativa con resultados esperados está en
`GRUPO_3_ENDURECIMIENTO/config/matriz_permisos.md`.

## 5. Pruebas

Commit probado: `36775ec`, árbol limpio, Node v24.22.1, PostgreSQL 16.

| Prueba | Comando | Resultado |
|---|---|---|
| Suite C06 (15 casos) | `npm run c06` | **15/15 pass, 0 fail** |
| Regresión C01 | `npm run c01` | **8/8 pass** |
| Regresión C03 | `npm run c03` | **7/7 pass** |
| Regresión C02 | `npm run iam` | **9/9 pass** |
| Regresión C05 | `npm run c05` | **16/16 pass** |
| Smoke | `npm run smoke` | **7/7 pass** |
| UI por rol | Chromium headless: estudiante, docente y admin | navegación/acciones correctas; 0 errores de consola; 0 llamadas a `/api/usuarios` desde estudiante |
| Sintaxis | `npm run check` | exit 0 |

Casos cubiertos: 403 en notas/perfiles/matrículas/materias/auditoría;
200 en recursos propios y del docente dueño; listados filtrados; detalle de
materia sin notas de compañeros; alta de nota validada por materia; body con
`rol`/`correo`/`activo`/`docente_id` inyectado que no altera el resultado;
404 sin datos; auditoría de cada 403.

## 6. Evidencias

- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C06-01_tests.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C06-02_regresion.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C06-03_matriz_http.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C06-04_auditoria.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C06-05_ui_roles.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C06-08_ui_permisos.log`
- `04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C06-05_ui_estudiante.png`
- `04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C06-06_ui_admin.png`
- `04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C06-07_ui_docente.png`

SHA256 en `04_pruebas/resultados.md`.

## 7. Riesgos y límites

- **R-C06-01 — Fuga por mensaje de error.** El 403 es uniforme y no incluye
  el recurso; el 404 solo aparece cuando el id no existe.
- **R-C06-02 — Rol manipulado en el cliente.** El rol se lee de la BD en
  `verificarSesionActiva`; el body no puede imponerlo (prueba dedicada).
- **R-C06-03 — Listados y navegación.** La UI oculta Personas/Auditoría a
  no administradores, no pide `/api/usuarios` sin ser admin, oculta los
  filtros de personas, deja al estudiante en solo lectura y no ofrece borrado
  a quien no puede ejecutarlo. El servidor sigue denegando aunque la UI falle;
  verificado con estudiante, docente y admin sin errores de consola
  (evidencias 05 y 08).
- **R-C06-04 — Docente y matrículas.** La matriz permite lectura de todas las
  matrículas al docente; no edición. Se mantiene el contrato acordado.
- **R-C06-05 — Orden de integración.** C06 está rebasado sobre `main 96c2735`;
  C04 (#46) debe integrarse antes según el orden C01→C05→C03→C04→C02→C06.

## 8. Trazabilidad

- Issue: #25
- Plan: `PlanEndurecimento_Grupo_3_Omar.txt` §8 (O-50 a O-58)
- Matriz de roles: `GRUPO_1_DEFINICION_SOFTWARE/matriz_roles.csv`
- Orden de integración: C01 → C05 → C03 → C04 → C02 → C06
