# ATA-05 — Sesiones concurrentes (T1-C04)

- **Responsable de verificación:** Jordy Caranqui (C4)
- **Corte DESPUÉS:** `v0.3-endurecimiento` (`bda48e2`)
- **Adaptación técnica declarada:** dos logins TOTP válidos de `estudiante4` en **ventanas de 30 s distintas** (el adaptador espera el cambio de ventana), para que el anti-replay de T1-C02 no confunda la medición de la sesión única. Secuencia y cuentas idénticas a C2.

## Antes (C2, `v0.1-repo`) — no se repitió

- 2 sesiones activas simultáneas; ambos tokens respondieron `HTTP 200`.
- Evidencia: `GRUPO_2_DIAGNOSTICO/04_ataques/ATA-05_sesiones/`

## Comando C4 (DESPUÉS)

```powershell
.\GRUPO_4_VERIFICACION\06_reportes\scripts\ejecutar_verificacion.ps1 -Solo ATA-05 -Sobrescribir
```

## Después (observado, 2026-12-12 19:22)

- Tras el 2.º login: `sesionesActivas = 1`.
- Token de la 1.ª sesión → `401 sesion_invalida`; token de la 2.ª sesión → `200`.
- Tokens válidos tras 2 logins: **1 de 2**.
- **Veredicto: mitigado.**

## Evidencia DESPUÉS

- `despues/raw/EV-C4-VERIF-ATA-05-DESPUES-02_powershell.log`
- `despues/raw/EV-C4-VERIF-ATA-05-DESPUES-03_peticiones.csv`
- `despues/raw/EV-C4-VERIF-ATA-05-DESPUES-05_metricas.csv`
- `despues/capturas/EV-C4-VERIF-ATA-05-DESPUES-01_consola.png`
