# 06 — Validación de Entorno Local (Checklist Gate 1)

Objetivo: comprobar que el SGA v0.1 se levanta desde clon limpio siguiendo `05_entorno_local.md` y ejecuta **login + CRUD + API** en **≤ 15 minutos**.

## Checklist de validación (ejecutado el 2026-12-08)

- [x] Creación automática de `.env` desde `.env.example` sin secretos reales (`.\iniciar.ps1`)
- [x] PostgreSQL 16 levantado en Docker (`127.0.0.1:5433`, `sga_iam_postgres` healthy)
- [x] Esquema aplicado (`schema.sql`) y seed idempotente cargado (`12` usuarios, `10` materias, `12` matrículas, `12` notas, `10` eventos de auditoría)
- [x] Servidor SGA iniciado en `http://127.0.0.1:3000` (`36 s` en primer build; `< 15 s` en reinicios)
- [x] `GET /api/health` responde `200 OK` con `{"estado":"ok","servicio":"sga-iam-laboratorio","version":"0.1.0","bd":"conectada"}`
- [x] `npm run smoke` pasa **7/7 pruebas (`0 failed`)**: health, login admin/estudiante, perfil con/sin token, CRUD completo de matrículas y notas, listado ≥ 12 notas, materias y cambio de estado activo/inactivo con bloqueo `403` en login, logout
- [x] Verificación visual en navegador a escritorio (`1280×800`) y móvil (`375×812`) con `0` errores de consola (login, reportes generales, notas por curso, filtros por estudiante/docente, interruptor activo/inactivo, ficha individual, Mi Perfil, paginación y cierre de sesión)
- [x] `.\iniciar.ps1 -Reset` verificado para restauración instantánea entre ataques
- [x] Confirmación cruzada en máquina de un integrante externo a C1 (Jordan, C4; ver registro abajo; `npm run smoke` no se ejecutó en esa máquina)

## Registro de ejecución

| Campo | Valor |
|---|---|
| Ejecutor técnico (C1) | Franklin Acero (`@FranAC18`) |
| Fecha y hora | 2026-12-08 17:44 (-05:00) |
| Tiempo total desde cero con Docker | 36 s (objetivo ≤ 15 min) |
| Tag objetivo | `v0.1-repo` |
| Evidencias adjuntas | [`evidencias/EV-C1-DEF-SMOKE-01.png`](evidencias/EV-C1-DEF-SMOKE-01.png) · [`evidencias/EV-C1-DEF-SMOKE-02_smoke.log`](evidencias/EV-C1-DEF-SMOKE-02_smoke.log) |
| Validación cruzada externa a C1 | Jordan (`@Alava2003`, C4), 2026-12-08, Ubuntu 26.04 con Docker 29.1.3 y Compose 2.40.3. Clon de `main` en `6af31a8` (difiere de `v0.1-repo` / `2c33c82` solo en `README.md`, `AGENTS.md`, `CLAUDE.md` y `ESTADO_PROYECTO.md`). Con `bash iniciar.sh` levantó PostgreSQL y el SGA; `GET /api/health` devolvió `200` con `"bd":"conectada"`, la portada `200` y el login de `estudiante1@example.test` `200`. **No se ejecutó `npm run smoke`**: la imagen Docker no incluye `tests/` y esa máquina no tiene Node. |
