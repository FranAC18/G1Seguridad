# ATA-04 — Bypass de TOTP y anti-replay (T1-C02)

- **Responsable de verificación:** Jordy Caranqui (C4)
- **Corte DESPUÉS:** `v0.3-endurecimiento` (`bda48e2`)
- **Adaptación técnica declarada:** C2 midió en `v0.1` una cuenta sin TOTP con un código arbitrario (replay no medible). En `v0.3` la cuenta `estudiante5` ya está enrolada por el seed (`totp_lab`), así que el anti-replay se midió con un código real vigente enviado 2 veces dentro de la misma ventana de 30 s a `POST /api/auth/totp/verificar`, usando dos `desafioToken` distintos. Los códigos nunca se registran en los logs.

## Antes (C2, `v0.1-repo`) — no se repitió

- Login solo con contraseña → `HTTP 200` con sesión (sin segundo factor). Replay de TOTP válido: no medible.
- Evidencia: `GRUPO_2_DIAGNOSTICO/04_ataques/ATA-04_totp/`

## Comando C4 (DESPUÉS)

```powershell
.\GRUPO_4_VERIFICACION\06_reportes\scripts\ejecutar_verificacion.ps1 -Solo ATA-04 -Sobrescribir
```

## Después (observado, 2026-12-12 19:19)

- Paso 1, solo contraseña (`estudiante5`): `200 {"mfa_required":true}` sin `accessToken`.
- Paso 2, código real en `/api/auth/totp/verificar`: 1.er uso → `200`; mismo código con nuevo desafío → **`401` Codigo invalido o expirado** (anti-replay efectivo).
- Paso 3, `estudiante6` sin enrolar: `200 {"mfa_enrolamiento_requerido":true}` sin sesión.
- **Veredicto: mitigado.** Es una mejora de medibilidad respecto al «antes» parcial de C2: ahora sí se probó el replay real.

## Evidencia DESPUÉS

- `despues/raw/EV-C4-VERIF-ATA-04-DESPUES-02_powershell.log`
- `despues/raw/EV-C4-VERIF-ATA-04-DESPUES-03_peticiones.csv`
- `despues/raw/EV-C4-VERIF-ATA-04-DESPUES-05_metricas.csv`
- `despues/capturas/EV-C4-VERIF-ATA-04-DESPUES-01_consola.png`
- `despues/capturas/EV-C4-VERIF-ATA-04-DESPUES-02_navegador_totp.png` (segundo paso TOTP, campo vacío)
