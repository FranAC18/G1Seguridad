# ATA-01 — Fuerza bruta contra el login (T1-C05)

- **Responsable de verificación:** Jordy Caranqui (C4)
- **Corte DESPUÉS:** `v0.3-endurecimiento` (`bda48e2`, árbol `software/` idéntico al tag)
- **Herramienta:** script oficial de C2 `GRUPO_2_DIAGNOSTICO/scripts/ATA-01_fuerza_bruta.ps1`, sin modificarlo, invocado desde el adaptador modular de C4.

## Antes (C2, `v0.1-repo`) — no se repitió

- Sin bloqueo en 50 intentos (49 × `401`, acceso con la clave válida en la posición 50).
- Mensaje distinto para correo inexistente (`Usuario no encontrado`).
- Evidencia: `GRUPO_2_DIAGNOSTICO/04_ataques/ATA-01_fuerza_bruta/`

## Comando C4 (DESPUÉS)

```powershell
.\GRUPO_4_VERIFICACION\06_reportes\scripts\ejecutar_verificacion.ps1 -Solo ATA-01 -Sobrescribir
```

## Después (observado, 2026-12-12 19:12)

- Intentos 1–5: `HTTP 401 {"error":"Credenciales invalidas"}`.
- Desde el intento **6** hasta el 50 (incluida la clave válida): `HTTP 423` con `reintentarEnSegundos` ≈ 900.
- **Veredicto: mitigado** para el bloqueo por fuerza bruta.

### Salvedad de observación

- La comprobación de enumeración del script obtiene `423` para el correo inexistente porque la IP de laboratorio (`127.0.0.1`) ya quedó bloqueada tras el intento 6; por eso la métrica automática marca «distingue: sí». El mensaje de los intentos `401` previos sí es genérico. Esta contaminación por IP compartida se declara en `05_riesgo_residual.md`.

## Evidencia DESPUÉS

- `despues/raw/EV-C4-VERIF-ATA-01-DESPUES-02_powershell.log`
- `despues/raw/EV-C4-VERIF-ATA-01-DESPUES-03_peticiones.csv`
- `despues/raw/EV-C4-VERIF-ATA-01-DESPUES-05_metricas.csv`
- `despues/capturas/EV-C4-VERIF-ATA-01-DESPUES-01_consola_inicio.png`
- `despues/capturas/EV-C4-VERIF-ATA-01-DESPUES-01_consola_resumen.png`
