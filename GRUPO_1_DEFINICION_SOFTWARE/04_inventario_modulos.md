# 04 — Inventario de Módulos, Endpoints, Tablas y Pantallas

## Tablas en PostgreSQL (`software/db/schema.sql`)

| Tabla | Propósito | Registros sembrados (`v0.1`) | Relevancia IAM |
|---|---|---|---|
| `usuarios` | Cuentas, rol, `password_hash`, campos TOTP | 12 (2 admin, 4 doc, 6 est) | `INS-01` (`T1-C01`), `T1-C02`, `T1-C06` |
| `materias` | Asignaturas y `docente_id` dueño | 10 | Propiedad docente (`T1-C06`) |
| `matriculas` | Relación estudiante–materia | 12 | Propiedad estudiante (`T1-C06`) |
| `notas` | Calificaciones por matrícula (`parcial_1`, `parcial_2`, `nota_final`) | 12 | CRUD principal y objetivo IDOR (`ATA-02`) |
| `sesiones` | Sesiones emitidas (`jti`, `familia_id`, `refresh_hash`, `activa`) | 0 iniciales (se llena al entrar) | `T1-C03` y `T1-C04` (`ATA-03`, `ATA-05`) |
| `intentos_login` | Historial de intentos exitosos y fallidos por correo/IP | 0 iniciales | `T1-C05` (`ATA-01`, `ATA-06`) |
| `auditoria_iam` | Bitácora de eventos IAM y administrativos | 10 | Solo lectura para `administrador` (`T1-C06`) |

## Endpoints REST (`http://127.0.0.1:3000`)

| Método | Ruta | Autenticación | Propósito | Objetivo IAM / Ataque |
|---|---|---|---|---|
| `GET` | `/api/health` | Pública | Estado del servidor y BD | Smoke test |
| `POST` | `/api/auth/login` | Pública | Inicio de sesión con correo y contraseña | `ATA-01`, `ATA-04`, `ATA-05`, `ATA-06` |
| `POST` | `/api/auth/refresh` | Pública (refreshToken) | Renovación de token | `ATA-03` (`T1-C03`) |
| `POST` | `/api/auth/logout` | Bearer | Cierre de sesión | `ATA-03` (`T1-C03`) |
| `GET` | `/api/auth/perfil` | Bearer | Datos del usuario actual y conteo de sesiones | `ATA-03`, `ATA-05` |
| `GET` | `/api/notas` | Bearer | Listado de notas | `ATA-02` (`T1-C06`) |
| `GET` | `/api/notas/:id` | Bearer | Consulta puntual de nota por ID | **Principal `ATA-02` (IDOR lectura)** |
| `POST` | `/api/notas` | Bearer | Crear calificación para una matrícula | CRUD + `T1-C06` |
| `PUT` | `/api/notas/:id` | Bearer | Editar calificación por ID | **Principal `ATA-02` (IDOR escritura)** |
| `DELETE` | `/api/notas/:id` | Bearer | Eliminar calificación por ID | CRUD + `T1-C06` |
| `GET` | `/api/matriculas` | Bearer | Listar matrículas | `T1-C06` |
| `GET` | `/api/matriculas/:id` | Bearer | Consultar matrícula por ID | `ATA-02` (IDOR) |
| `POST` | `/api/matriculas` | Bearer | Crear matrícula | CRUD + `T1-C06` |
| `DELETE` | `/api/matriculas/:id` | Bearer | Eliminar matrícula | CRUD + `T1-C06` |
| `GET` | `/api/materias` | Bearer | Listar cursos/materias con promedio y docente | Reportes y vista por curso |
| `GET` | `/api/materias/:id` | Bearer | Detalle de materia con estudiantes y notas del curso | Edición de notas por curso |
| `GET` | `/api/usuarios` | Bearer | Listar usuarios (sin `password_hash`) | `T1-C06` (solo admin) |
| `GET` | `/api/usuarios/:id` | Bearer | Consultar usuario por ID | `ATA-02` (IDOR) |
| `PATCH` | `/api/usuarios/:id` | Bearer | Editar nombre del perfil individual | `ATA-02` (`T1-C06`) |
| `PATCH` | `/api/usuarios/:id/estado` | Bearer | Activar/desactivar cuenta (`activo` booleano) | `T1-C06` (solo admin) |
| `GET` | `/api/auditoria` | Bearer | Consultar eventos IAM | `T1-C06` (solo admin) |

## Pantallas SPA (`software/public/index.html`)
1. **Vista Login:** formulario de correo y contraseña con mensajes de respuesta del servidor.
2. **Barra de sesión:** muestra nombre completo, correo, rol activo y botón *Cerrar sesión*.
3. **Panel de sesión actual:** muestra datos del usuario, número de sesiones activas en BD y estado TOTP.
4. **Consulta y edición de nota por ID + Tabla de calificaciones:** permite validar visualmente el CRUD y las pruebas IDOR/sesión.
