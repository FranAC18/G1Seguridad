# INS-01 — Inspección de hashes y estado TOTP en BD (T1-C01)

- **Responsable de verificación:** Jordy Caranqui (C4)
- **Corte DESPUÉS:** `v0.3-endurecimiento` (`bda48e2`)
- **Método:** mismas consultas `psql` de C2 (`GRUPO_2_DIAGNOSTICO/07_inspeccion_bd.md`) tras `-Reset`, sin mostrar hashes completos ni secretos.

## Antes (C2, `v0.1-repo`) — no se repitió

- 12 hashes de 40 caracteres hexadecimales (SHA-1), longitud 40.
- 12 cuentas con `totp_habilitado = false`.
- Evidencia: `GRUPO_2_DIAGNOSTICO/07_inspeccion_bd.md` y `GRUPO_2_DIAGNOSTICO/evidencias/`

## Comando C4 (DESPUÉS)

```powershell
.\GRUPO_4_VERIFICACION\06_reportes\scripts\ejecutar_verificacion.ps1 -Solo INS-01 -Sobrescribir
```

## Después (observado, 2026-12-12 19:25)

- Longitud de hashes: **60** en las 12 cuentas.
- Formato: **`bcrypt` con prefijo `$2b$12$` en 12 de 12** (0 hashes SHA-1 restantes).
- Estado TOTP: 11 cuentas `totp_habilitado = true` con secreto cifrado (prefijo `v1:`); 1 cuenta (`estudiante6`) pendiente de enrolamiento por diseño del seed.
- **Veredicto: mitigado.**

## Evidencia DESPUÉS

- `despues/raw/EV-C4-VERIF-INS-01-DESPUES-02_powershell.log`
- `despues/raw/EV-C4-VERIF-INS-01-DESPUES-03_peticiones.csv`
- `despues/raw/EV-C4-VERIF-INS-01-DESPUES-05_metricas.csv`
- `despues/capturas/EV-C4-VERIF-INS-01-DESPUES-01_psql.png`
