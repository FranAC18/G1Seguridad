# Matriz de permisos — API SGA (CTL-T1-C06)

- **Control:** CTL-T1-C06 — RBAC y autorización por objeto
- **Commit en `main`:** `6644403` (código API `ea982aa`, UI `36775ec`)
- **Fuente normativa:** `GRUPO_1_DEFINICION_SOFTWARE/matriz_roles.csv`
- **Regla:** el rol y el id salen de `req.usuario` (sesión validada en BD).
  Denegar por defecto; un recurso ajeno devuelve `403` sin datos.

## Leyenda

- `200/201`: operación permitida.
- `403`: autenticado sin permiso sobre el rol o el objeto.
- `404`: el recurso no existe.
- `propio`: solo si `recurso.propietario_id = req.usuario.id`.
- `dueño`: solo si `recurso.docente_id = req.usuario.id`.

## Usuarios

| Método | Ruta | Administrador | Docente | Estudiante | Verificación |
|---|---|---|---|---|---|
| GET | `/api/usuarios` | 200 | 403 | 403 | `requerirRoles(['administrador'])` |
| GET | `/api/usuarios/:id` | 200 | 200 propio / 403 ajeno | 200 propio / 403 ajeno | `autorizarUsuario('leer')` |
| PATCH | `/api/usuarios/:id` | 200 | 200 propio / 403 ajeno | 200 propio / 403 ajeno | `autorizarUsuario('editar')`; solo `nombre_completo` |
| PATCH | `/api/usuarios/:id/estado` | 200 | 403 | 403 | `requerirRoles(['administrador'])` |

## Notas

| Método | Ruta | Administrador | Docente | Estudiante | Verificación |
|---|---|---|---|---|---|
| GET | `/api/notas` | 200 todas | 200 solo `docente_id` propio | 200 solo `estudiante_id` propio | filtro SQL por rol |
| GET | `/api/notas/:id` | 200 | 200 dueño / 403 | 200 propia / 403 ajena | `autorizarNota('leer')` |
| POST | `/api/notas` | 201 | 201 dueño de la materia / 403 | 403 | rol + `autorizarNota('crear')` |
| PUT | `/api/notas/:id` | 200 | 200 dueño / 403 | 403 | rol + `autorizarNota('editar')` |
| DELETE | `/api/notas/:id` | 200 | 403 | 403 | `requerirRoles(['administrador'])` |

## Matrículas

| Método | Ruta | Administrador | Docente | Estudiante | Verificación |
|---|---|---|---|---|---|
| GET | `/api/matriculas` | 200 todas | 200 todas (lectura) | 200 propias | filtro SQL por rol |
| GET | `/api/matriculas/:id` | 200 | 200 | 200 propia / 403 ajena | `autorizarMatricula('leer')` |
| POST | `/api/matriculas` | 201 | 403 | 403 | `requerirRoles(['administrador'])` |
| DELETE | `/api/matriculas/:id` | 200 | 403 | 403 | `requerirRoles(['administrador'])` |

## Materias

| Método | Ruta | Administrador | Docente | Estudiante | Verificación |
|---|---|---|---|---|---|
| GET | `/api/materias` | 200 todas | 200 suyas | 200 inscritas | filtro SQL por rol |
| GET | `/api/materias/:id` | 200, todas las notas | 200 dueño, notas del curso / 403 | 200 inscrito, solo sus notas / 403 no inscrito | `autorizarMateria('detalle')` + filtro de notas |

## Auditoría

| Método | Ruta | Administrador | Docente | Estudiante | Verificación |
|---|---|---|---|---|---|
| GET | `/api/auditoria` | 200 | 403 | 403 | `requerirRoles(['administrador'])` |

## Excepciones y límites

- **Mi perfil:** el usuario puede cambiar solo su `nombre_completo`. El body
  no puede imponer `rol`, `correo`, `activo` ni el nombre de otro.
- **Docente:** puede leer todas las matrículas, pero no crearlas ni borrarlas.
- **Estudiante:** puede leer su perfil y sus matrículas; no edita notas.
- **Auditoría:** cada 403 inserta `ACCESO_DENEGADO` en `auditoria_iam` con
  usuario, ruta, IP y `rol=<rol>; accion=<accion>`; no guarda datos del
  recurso.
- **UI:** si la interfaz muestra una acción no permitida, el servidor sigue
  devolviendo 403; la UI debe manejar el error y ocultar navegación.
