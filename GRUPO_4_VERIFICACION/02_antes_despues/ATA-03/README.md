# ATA-03 — Reutilizar tokens tras el logout (T1-C03)

- **Responsable de verificación:** Jordy Caranqui (C4)
- **Corte DESPUÉS:** `v0.3-endurecimiento` (`bda48e2`)
- **Adaptación técnica declarada:** login de `estudiante4` completado en 2 pasos TOTP por el adaptador de C4; el replay posterior usa exactamente los mismos endpoints y secuencia que C2.

## Antes (C2, `v0.1-repo`) — no se repitió

- Access de 86 400 s y refresh respondieron `HTTP 200` tras logout; refresh reutilizable.
- Evidencia: `GRUPO_2_DIAGNOSTICO/04_ataques/ATA-03_tokens/`

## Comando C4 (DESPUÉS)

```powershell
.\GRUPO_4_VERIFICACION\06_reportes\scripts\ejecutar_verificacion.ps1 -Solo ATA-03 -Sobrescribir
```

## Después (observado, 2026-12-12 19:17)

- Vida del access token (`exp - iat`): **900 s** (15 min), ya no 86 400 s.
- Tras `POST /api/auth/logout`: replay del access → `401 sesion_invalida`; replay del refresh (1.er y 2.º uso) → `401 refresh_invalido`.
- Refresh no reutilizable ni aceptado tras logout.
- **Veredicto: mitigado.**

## Evidencia DESPUÉS

- `despues/raw/EV-C4-VERIF-ATA-03-DESPUES-02_powershell.log`
- `despues/raw/EV-C4-VERIF-ATA-03-DESPUES-03_peticiones.csv`
- `despues/raw/EV-C4-VERIF-ATA-03-DESPUES-05_metricas.csv`
- `despues/capturas/EV-C4-VERIF-ATA-03-DESPUES-01_consola.png`
