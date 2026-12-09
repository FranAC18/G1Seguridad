# Resultados de pruebas — C3 (F0)

- **Fecha:** 2026-12-09
- **Estación:** Omar (Windows 10 x64)
- **Rama:** `c3/omar/docs-plan-controles`
- **SHA de referencia:** `b5043f5` (software idéntico a `main 270b7b2`)
- **Entorno:** Node v24.22.1 · npm 11.19.1 · Docker 29.4.1 (Linux) · PostgreSQL 16-alpine

## F0-05 / O-02 — Entorno y línea base

| Comando | Resultado |
|---|---|
| `docker compose --env-file .env -f software/docker-compose.yml up -d postgres` | Contenedor `sga_iam_postgres` healthy |
| `npm ci` | 101 paquetes, exit 0 |
| `npm run reset` | Esquema + seed ficticio, exit 0 |
| `npm run smoke` | **7/7 pass, 0 fail** |
| `node src/server.js` + `GET /api/health` | `200 {"estado":"ok","bd":"conectada"}` |

Evidencia cruda: `raw/EV-C3-ENDURE-F0-02_smoke.log`.

## F0-06 / O-06 — Herramientas

`docker compose config` exit 0; Node, npm, Docker y Compose operativos.
Evidencia cruda: `raw/EV-C3-ENDURE-F0-03_entorno.log`.

## F0-01 / O-01 — Base y remoto

`main = 270b7b2`, tag `v0.1-repo`, árbol versionado limpio, remoto HTTPS.
Evidencia cruda: `raw/EV-C3-ENDURE-F0-01_git.log`.

## Estado del checklist F0 (issue #19)

| Ítem | Estado | Nota |
|---|---|---|
| F0-01 Omar: identidad | Hecho | `@OmarFProg`, correo real; PR #27 |
| F0-02 Landa: identidad | Pendiente | Sin usuario GitHub ni correo |
| F0-03 Contrato de módulos 4.2 | Pendiente | Requiere aprobación explícita de Landa |
| F0-04 Issues C01–C06 | Hecho | #20–#25 (+ #19 F0) |
| F0-05 Entorno 7/7 | Hecho | Este documento |
| F0-06 Revisión de diseño | Pendiente | Ligado a F0-03 |
| F0-07 Decisiones D-C3 | Hecho | D-16–D-20; PR #27 abierto |
| F0-08 App TOTP | Pendiente | Acción de Landa/Omar en dispositivo |
| F0-09 Plan, README y evidencias | Hecho en rama | PR #26; evidencias en `04_pruebas/raw/` |

## Bloqueos vigentes

1. **Gate 2 abierto:** no se fusiona nada a `main`.
2. **CODEOWNERS:** solo `@FranAC18` en C3 y `software/`; falta el usuario de Landa.
3. **C2:** sin `ATA-01..06` / `INS-01`; los campos "Antes" de las fichas quedan pendientes.

## SHA256 de evidencias

```text
acf0842c40102b2531b53c019e8a2c5f0dabc82fe76b780dec40c1756631c535  raw/EV-C3-ENDURE-F0-01_git.log
9152da84cea5242e8947c18c655951683354c3604e471a68d40eb8fb16608afb  raw/EV-C3-ENDURE-F0-02_smoke.log
f30238e5b3db2758dd3fc9195922bcd99acce1c757deaa4cd2a3ed6e28a5ffbf  raw/EV-C3-ENDURE-F0-03_entorno.log
```
