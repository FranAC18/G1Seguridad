# 05 — Guía de Entorno Local (Arranque en 1 comando)

Esta guía permite que cualquier integrante del Grupo 1 levante el SGA v0.1 desde un clon limpio en **≤ 5 minutos**, ya sea en **Windows**, **Kali Linux** o **macOS**.

---

## Camino A — Todo en Docker (el más rápido, cero configuración)

**Requisitos:** solo Git y Docker Desktop (o Docker Engine + Compose en Kali/Linux). No necesita instalar Node.js ni PostgreSQL.

1. Clonar y ejecutar el lanzador:
   - **Windows (PowerShell):**
     ```powershell
     git clone https://github.com/FranAC18/G1Seguridad.git
     cd G1Seguridad
     .\iniciar.ps1
     ```
   - **Linux / Kali / macOS:**
     ```bash
     git clone https://github.com/FranAC18/G1Seguridad.git
     cd G1Seguridad
     bash iniciar.sh
     ```
2. El lanzador automáticamente:
   - Crea `.env` desde `.env.example` si no existe.
   - Levanta PostgreSQL (`127.0.0.1:5433`, evitando conflictos con un PostgreSQL local en `5432`).
   - Construye y levanta el SGA (`http://127.0.0.1:3000`).
   - Aplica `schema.sql` y siembra `seed.sql` (12 usuarios, 10 materias, 12 matrículas, 12 notas).
   - Espera a que `/api/health` responda `200 OK` e imprime las cuentas ficticias de prueba.

### Comandos útiles en Camino A
- **Restaurar BD limpia antes de cada ataque (`C2`/`C4`):** `.\iniciar.ps1 -Reset` o `bash iniciar.sh --reset`
- **Ver logs en vivo:** `docker logs -f sga_iam_app`
- **Inspeccionar hashes en BD (`INS-01`):**
  ```bash
  docker exec -it sga_iam_postgres psql -U postgres -d sga_iam_lab -c "SELECT id, correo, rol, password_hash FROM usuarios ORDER BY id;"
  ```
- **Detener todo:** `.\iniciar.ps1 -Detener` o `bash iniciar.sh --detener`

---

## Camino B — Desarrollo con recarga automática (ideal para `C3`)

**Requisitos:** Git, Docker (solo para PostgreSQL) y Node.js `>= 20 LTS`.

```powershell
.\iniciar.ps1 -Dev        # Windows
bash iniciar.sh --dev     # Linux / Kali / macOS
```

Levanta PostgreSQL aislado en `127.0.0.1:5433`, instala dependencias (`npm ci`), reinicia el seed y ejecuta `npm run dev` (`node --watch`) para que cada edición en `software/src/` se recargue al instante.

---

## Camino C — Sin Docker (usando PostgreSQL ya instalado localmente)

**Requisitos:** Git, Node.js `>= 20 LTS` y PostgreSQL 16/18 local activo.

1. Copiar `.env.example` a `.env` y editar solo:
   ```env
   DB_PORT=5432
   DB_PASSWORD=<tu_clave_local_postgres>
   ```
2. Ejecutar:
   ```powershell
   .\iniciar.ps1 -LocalDb     # Windows
   bash iniciar.sh --local-db # Linux / Kali / macOS
   ```
   *(El script `db/ensure-db.js` crea la base `sga_iam_lab` automáticamente si todavía no existe; no requiere `psql` en el `PATH`.)*

---

## Verificación automatizada (Smoke Test)

Con PostgreSQL activo y dependencias instaladas en `software/`:

```bash
cd software
npm run smoke
```

Resultado esperado: todas las pruebas pasan (`0 failed`) cubriendo `/api/health`, login, `/api/auth/perfil`, CRUD completo de matrículas/notas y logout.
