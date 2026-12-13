# EXT-06 — Rotación de refresh activo y revocación de familia (T1-C03)

- **Responsable de verificación:** Jordy Caranqui (C4)
- **Corte DESPUÉS:** `v0.3-endurecimiento` (`bda48e2`)
- **Propósito:** prueba complementaria para cubrir el criterio completo de `T1-C03` (Plan §6.2 y Anexo A.5): demostrar que en una sesión activa la rotación entrega un refresh nuevo, invalida el access anterior y que reutilizar el refresh rotado revoca toda la familia.

## Antes (referencia C2 en `v0.1-repo`)

- En `ATA-03` (`GRUPO_2_DIAGNOSTICO/04_ataques/ATA-03_tokens/`), `POST /api/auth/refresh` devolvía siempre el mismo refresh token sin rotarlo y permitía reutilizarlo múltiples veces (`HTTP 200` y `200`).

## Comando C4 (DESPUÉS)

```powershell
.\GRUPO_4_VERIFICACION\06_reportes\scripts\ejecutar_verificacion.ps1 -Solo EXT-06 -Sobrescribir
```

## Después (observado, 2026-12-12 19:41)

- **Rotación legítima (`R1 → R2`):** `POST /api/auth/refresh` devolvió `HTTP 200` con un nuevo par (`A2`, `R2 ≠ R1`).
- **Invalidación de `A1`:** `GET /api/auth/perfil` con `A1` → `HTTP 401 (sesion_invalida)`.
- **Reutilización de `R1`:** `POST /api/auth/refresh` con `R1` ya consumido → **`HTTP 401 (refresh_reutilizado)`**.
- **Revocación de familia:** tanto `R2` (`POST /api/auth/refresh`) como `A2` (`GET /api/auth/perfil`) devolvieron **`HTTP 401`**, confirmando la invalidación completa de la familia y la sesión.
- **Veredicto: mitigado (prueba complementaria).**

## Evidencia DESPUÉS

- `despues/raw/EV-C4-VERIF-EXT-06-DESPUES-02_powershell.log`
- `despues/raw/EV-C4-VERIF-EXT-06-DESPUES-03_peticiones.csv`
- `despues/raw/EV-C4-VERIF-EXT-06-DESPUES-05_metricas.csv`
- `despues/capturas/EV-C4-VERIF-EXT-06-DESPUES-01_consola.png`
