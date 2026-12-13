# ATA-06 — Credential stuffing con contraseña filtrada (T1-C01 + T1-C05 + T1-C02)

- **Responsable de verificación:** Jordy Caranqui (C4)
- **Corte DESPUÉS:** `v0.3-endurecimiento` (`bda48e2`)
- **Herramienta:** script oficial de C2 `GRUPO_2_DIAGNOSTICO/scripts/ATA-06_credential_stuffing.ps1`, sin modificarlo. Solo cuenta como acceso una respuesta con `accessToken`; un `200` con `mfa_required` no es acceso.

## Antes (C2, `v0.1-repo`) — no se repitió

- 3 de 12 cuentas accedidas con la clave filtrada (`docente3`, `estudiante2`, `estudiante3`): `200: 3`, `401: 9`.
- Evidencia: `GRUPO_2_DIAGNOSTICO/04_ataques/ATA-06_credenciales/`

## Comando C4 (DESPUÉS)

```powershell
.\GRUPO_4_VERIFICACION\06_reportes\scripts\ejecutar_verificacion.ps1 -Solo ATA-06 -Sobrescribir
```

## Después (observado, 2026-12-12 19:24)

- Cuentas con `accessToken`: **0 de 12**.
- Respuestas: `HTTP 200: 1` (`docente3` con clave filtrada, detenido en `mfa_required` sin sesión), `HTTP 401: 5`, `HTTP 423: 6`.
- A partir del intento 7 la IP de laboratorio quedó bloqueada por el contador cuenta+IP de T1-C05 (efecto observado y declarado: todo el laboratorio comparte `127.0.0.1`).
- **Veredicto: mitigado.**

## Evidencia DESPUÉS

- `despues/raw/EV-C4-VERIF-ATA-06-DESPUES-02_powershell.log`
- `despues/raw/EV-C4-VERIF-ATA-06-DESPUES-03_peticiones.csv`
- `despues/raw/EV-C4-VERIF-ATA-06-DESPUES-05_metricas.csv`
- `despues/capturas/EV-C4-VERIF-ATA-06-DESPUES-01_consola.png`
