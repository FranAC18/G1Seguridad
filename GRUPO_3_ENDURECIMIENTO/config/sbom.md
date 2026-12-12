# SBOM — SGA IAM (C3)

- **Fecha:** 2026-12-12
- **Base:** `main f1e8cde`
- **Fuente:** `software/package-lock.json` (lockfileVersion 3)
- **SHA256 del lockfile:** `3fed431dba2058579430f27b60a31b93a6446cecfa4b86ccd980911f9682f5bb`
- **Alcance:** 140 paquetes de producción, 0 de desarrollo.
- **Auditoría:** `npm audit --omit=dev` → `found 0 vulnerabilities`
  (`EV-C3-ENDURE-GATE3-02_higiene.log`).

## Dependencias directas

| Paquete | Rango declarado | Versión fijada | Licencia |
|---|---|---:|---|
| `bcryptjs` | `^3.0.3` | 3.0.3 | BSD-3-Clause |
| `dotenv` | `^16.4.7` | 16.6.1 | BSD-2-Clause |
| `express` | `^4.21.2` | 4.22.3 | MIT |
| `jsonwebtoken` | `^9.0.2` | 9.0.3 | MIT |
| `morgan` | `^1.10.0` | 1.12.1 | MIT |
| `otplib` | `^13.6.0` | 13.6.0 | MIT |
| `pg` | `^8.13.1` | 8.23.1 | MIT |
| `qrcode` | `^1.5.4` | 1.5.4 | MIT |

## Inventario completo

`config/sbom.csv` contiene las 140 entradas con columnas
`ruta,paquete,version,licencia,directa`. La columna `ruta` conserva la ruta del
árbol de dependencias para distinguir versiones anidadas.

## Regeneración

```bash
cd software
jq -r '.packages | to_entries[]
  | select(.key|startswith("node_modules/"))
  | [.key, (.key|split("node_modules/")|last), .value.version,
     (.value.license // "NOASSERTION")] | @csv' package-lock.json
```

La columna `directa` se deriva de `software/package.json`; las ocho
dependencias directas están listadas arriba. El lockfile es la fuente de
verdad: `npm ci` instala exactamente estas versiones.
