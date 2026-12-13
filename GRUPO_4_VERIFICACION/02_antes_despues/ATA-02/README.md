# ATA-02 — IDOR/BOLA cambiando identificadores (T1-C06)

- **Responsable de verificación:** Jordy Caranqui (C4)
- **Corte DESPUÉS:** `v0.3-endurecimiento` (`bda48e2`)
- **Adaptación técnica declarada:** en `v0.3` el login exige TOTP en 2 pasos (`/api/auth/login` → `/api/auth/totp/verificar`). El adaptador de C4 completa ese segundo paso para la cuenta legítima `estudiante1`; los casos de ataque, cuentas y payloads son idénticos a los de C2.

## Antes (C2, `v0.1-repo`) — no se repitió

- 7 de 7 casos ajenos o reservados respondieron `HTTP 200`, incluida escritura `PUT /api/notas/2`.
- Evidencia: `GRUPO_2_DIAGNOSTICO/04_ataques/ATA-02_autorizacion/`

## Comando C4 (DESPUÉS)

```powershell
.\GRUPO_4_VERIFICACION\06_reportes\scripts\ejecutar_verificacion.ps1 -Solo ATA-02 -Sobrescribir
```

## Después (observado, 2026-12-12 19:17)

- Recursos propios de `estudiante1`: `HTTP 200`.
- `GET /api/notas/2`, `PUT /api/notas/2`, `GET /api/matriculas/2`, `GET /api/usuarios/8`, `GET /api/usuarios/1`, `GET /api/usuarios`, `GET /api/auditoria`: **`HTTP 403 {"error":"Acceso denegado"}`** sin datos del recurso.
- **0 de 7** recursos accesibles; escritura ajena rechazada.
- **Veredicto: mitigado.**

## Evidencia DESPUÉS

- `despues/raw/EV-C4-VERIF-ATA-02-DESPUES-02_powershell.log`
- `despues/raw/EV-C4-VERIF-ATA-02-DESPUES-03_peticiones.csv`
- `despues/raw/EV-C4-VERIF-ATA-02-DESPUES-05_metricas.csv`
- `despues/capturas/EV-C4-VERIF-ATA-02-DESPUES-01_consola.png`
