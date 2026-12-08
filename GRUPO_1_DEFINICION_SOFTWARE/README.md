# GRUPO_1_DEFINICION_SOFTWARE — Célula C1

- **Integrantes:** Jefferson (coordinador/auditor, enlace docente), Franklin (backend/DevOps, DIR)
- **Misión:** Fijar el software único (SGA), dejar el repositorio operable, documentar la superficie IAM y demostrar ejecución local reproducible con datos ficticios en ≤ 15 min.
- **Tema fijado:** Tema 1 — Gestión de Identidad y Accesos (IAM)
- **Estado:** En validación para Gate 0 / Gate 1 (`v0.1-repo`)

## Índice de entregables

| Archivo | Contenido | Responsable | Estado |
|---|---|---|---|
| [`01_ficha_software.md`](01_ficha_software.md) | Nombre, propósito, alcance, usuarios y roles | Jefferson (borrador listo para revisión) | En revisión |
| [`02_descripcion_tecnica.md`](02_descripcion_tecnica.md) | Stack, versiones exactas, dependencias y puertos | Franklin | Completo |
| [`03_arquitectura.md`](03_arquitectura.md) | Componentes, límites de confianza y despliegue | Franklin | Completo |
| [`diagramas/`](diagramas/README.md) | Fuentes Mermaid de contexto, arquitectura y modelo de datos (exportar `.png`/`.drawio`) | Franklin / Jefferson | Fuentes listas |
| [`04_inventario_modulos.md`](04_inventario_modulos.md) | Endpoints REST, tablas, pantallas y CRUD | Franklin | Completo |
| [`05_entorno_local.md`](05_entorno_local.md) | Guía paso a paso desde clon limpio (≤ 15 min) | Franklin | Completo |
| [`06_validacion_local.md`](06_validacion_local.md) | Checklist firmado + resultado smoke test + capturas | Jefferson + validador externo a C1 | Pendiente de capturas y firma |
| [`07_mapa_iam.md`](07_mapa_iam.md) | Superficie IAM v0.1 con `archivo:línea` para C2 y C3 | Franklin | Completo |
| [`08_usuarios_prueba.md`](08_usuarios_prueba.md) | Cuentas ficticias (`@example.test`), roles y credenciales de lab | Franklin | Completo |
| [`matriz_roles.csv`](matriz_roles.csv) | Matriz `rol × recurso × operación` y regla de objeto | Franklin | Completo |
| [`datos_ficticios/seed.sql`](datos_ficticios/seed.sql) | Seed idempotente (≥ 10 registros por entidad, ≥ 2 usuarios por rol) | Franklin | Completo |
| [`coleccion_iam.http`](coleccion_iam.http) | Peticiones HTTP listas para REST Client / Burp / `curl` | Franklin | Completo |
