# EXT-01 a EXT-05 — Pruebas complementarias (no diagnosticadas por C2)

- **Responsable de verificación:** Jordy Caranqui (C4)
- **Corte DESPUÉS:** `v0.3-endurecimiento` (`bda48e2`)
- **Nota de comparabilidad:** C2 cerró Gate 2 sin incluir estas 5 observaciones, así que no existe «antes» oficial en `GRUPO_2_DIAGNOSTICO/`. C4 las midió en calibración sobre `v0.1-repo` (2026-12-12, carpeta temporal fuera del repo, sin valor de evidencia oficial) y en la corrida oficial DESPUÉS. Se etiquetan como complementarias.

## Comando C4 (DESPUÉS)

```powershell
.\GRUPO_4_VERIFICACION\06_reportes\scripts\ejecutar_verificacion.ps1 -Solo EXT-01,EXT-02,EXT-03,EXT-04,EXT-05 -Sobrescribir
```

## Resultados observados

| Prueba | Antes en calibración `v0.1` | Después en `v0.3` (oficial) |
|---|---|---|
| EXT-01 `PATCH /api/usuarios/8` y `/12/estado` como estudiante | `200` y `200` (renombra y desactiva a terceros) | **`403` y `403`** |
| EXT-02 `GET /api/materias/1` como estudiante1 | 2 notas visibles (ajena incluida) | **1 fila** (solo notas propias) |
| EXT-03 listados `/api/notas` y `/api/matriculas` | `notas=12; matriculas=12` (sin filtrar) | **`notas=2; matriculas=2`** (solo propias) |
| EXT-04 `refresh` de cuenta desactivada | `200` | **`401 refresh_invalido`** |
| EXT-05 login de cuenta inactiva con clave errónea | `403 Cuenta inactiva` (enumera) | **`401 Credenciales invalidas`** (genérico) |

- **Veredicto: mitigado en las 5 pruebas complementarias.**

## Evidencia DESPUÉS

- `despues/raw/EV-C4-VERIF-EXT-01-05-DESPUES-02_powershell.log`
- `despues/raw/EV-C4-VERIF-EXT-01-05-DESPUES-03_peticiones.csv`
- `despues/raw/EV-C4-VERIF-EXT-01-05-DESPUES-05_metricas.csv`
- `despues/capturas/EV-C4-VERIF-EXT-01-05-DESPUES-01_consola_inicio.png`
- `despues/capturas/EV-C4-VERIF-EXT-01-05-DESPUES-01_consola_resumen.png`
