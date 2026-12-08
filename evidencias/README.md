# Índice Maestro de Evidencias

Dueño del índice: **C4 (Jordan)**. Cada célula gestiona su subcarpeta sin superar **5 MB** por archivo ni subir videos a Git (Regla R-08). Los binarios pesados y reportes crudos van a la carpeta de Drive **`Grupo1_IAM_Recursos`**.

## Convención de nombres (§7.2)

`EV-<celula>-<fase>-<id>-<momento>-<nn>.<ext>`

## Registro maestro

| ID Evidencia | Célula | Control / Fase | Descripción | Ubicación | SHA256 |
|---|---|---|---|---|---|
| `EV-C1-DEF-PROT-01` | C1 | Gate 0 (`T-INT-02`) | Configuración real de protección de rama `main` exportada de GitHub API | [`00_GOBIERNO/evidencia_proteccion_main.json`](../00_GOBIERNO/evidencia_proteccion_main.json) | `89e89d7a04913875f643aba5cf774e0773befa29ec33d2dbdc52d5508a45de01` |
| `EV-C1-DEF-SMOKE-01` | C1 | Gate 1 (`v0.1-repo`) | Captura de pantalla de login del SGA v0.1 en `http://127.0.0.1:3000` | [`GRUPO_1_DEFINICION_SOFTWARE/evidencias/EV-C1-DEF-SMOKE-01.png`](../GRUPO_1_DEFINICION_SOFTWARE/evidencias/EV-C1-DEF-SMOKE-01.png) | `f014e099e144c2504c5ed15eb99e9d3f9a5ed45e6910077b4190a3ed6354dfee` |
| `EV-C1-DEF-SMOKE-02` | C1 | Gate 1 (`v0.1-repo`) | Salida real de `docker ps`, `/api/health`, `npm run smoke` (7/7) y conteo BD | [`GRUPO_1_DEFINICION_SOFTWARE/evidencias/EV-C1-DEF-SMOKE-02_smoke.log`](../GRUPO_1_DEFINICION_SOFTWARE/evidencias/EV-C1-DEF-SMOKE-02_smoke.log) | `c3d6508fbb5580bac485f8fbcaa33f386287e894da8c666d8206094a1f96a4e2` |
