# Software — Sistema de Gestión Académica (SGA)

- **Versión base:** `0.1.0` (línea base de laboratorio creada por `C1`; propiedad evolutiva de `C3`)
- **Stack:** Node.js + Express 4 + PostgreSQL + SPA HTML/CSS/JS vanilla
- **Alcance:** solo ambiente local aislado (`127.0.0.1`) con datos ficticios (`@example.test`).

## Advertencia de laboratorio (`v0.1`)

Esta versión inicial (`v0.1`) implementa login propio, API REST, CRUD de notas/matrículas/usuarios y base PostgreSQL, **sin los seis controles IAM del Tema 1** (`T1-C01..C06`), de forma deliberada y documentada en `GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md`, para que `C2` ejecute el diagnóstico (`ATA-01..06`, `INS-01`) y `C3` los endurezca en `v0.3`.

## Arranque rápido

- **Todo en Docker (1 comando, sin instalar Node ni PostgreSQL):**
  ```bash
  docker compose up --build
  ```
  Disponible en `http://127.0.0.1:3000` (PostgreSQL expuesto en `127.0.0.1:5433`).
- **Desde la raíz del monorepo:** `.\iniciar.ps1` (Windows) o `bash iniciar.sh` (Linux/Kali/macOS).

## Comandos locales (desarrollo con Node.js)

```bash
npm ci           # Instalar dependencias exactas del lockfile
npm run reset    # Crear BD (si no existe), aplicar esquema y sembrar datos ficticios
npm run dev      # Iniciar servidor en http://127.0.0.1:3000 con recarga automatica
npm run smoke    # Ejecutar prueba automatizada de humo (login + CRUD + API)
```
