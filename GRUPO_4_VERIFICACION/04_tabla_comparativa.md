# 04 — Tabla comparativa antes / después (C4 · verificación)

- **Responsable:** Jordy Caranqui (C4 — verificación de controles y registro de observaciones).
- **ANTES:** `v0.1-repo` (`2c33c82`), evidencia de C2 en `GRUPO_2_DIAGNOSTICO/`. No se repitieron capturas del antes.
- **DESPUÉS:** `v0.3-endurecimiento` (`bda48e2`), corrida oficial de C4 el 2026-12-12.
- **Datos:** `03_metricas_comparativas.csv` de esta carpeta. Solo valores medidos en ejecución real.

| ID | Control | Antes (`v0.1-repo`, C2) | Después (`v0.3-endurecimiento`, C4) | Veredicto |
|---|---|---|---|---|
| ATA-01 | T1-C05 Bloqueo | Sin bloqueo en 50; acceso en la posición 50; enumera usuario | Bloqueo `423` desde el intento 6 (5 × `401`, 45 × `423`); clave válida rechazada | **Mitigado** (salvedad: comprobación de enumeración contaminada por bloqueo IP compartido) |
| ATA-02 | T1-C06 Autorización por objeto | 7 de 7 casos ajenos/admin con `200`, incluida escritura | **0 de 7** accesibles; todos `403` sin datos | **Mitigado** |
| ATA-03 | T1-C03 Tokens | Access 86 400 s y refresh con `200` tras logout; refresh reutilizable | Access 900 s; tras logout, access y refresh en `401` | **Mitigado** |
| ATA-04 | T1-C02 TOTP | Sesión solo con contraseña; replay no medible (no existía TOTP) | Sin código → `mfa_required` sin token; código real reutilizado → `401`; cuenta nueva → enrolamiento obligatorio | **Mitigado** (ahora sí medible el replay real) |
| ATA-05 | T1-C04 Sesión única | 2 sesiones activas; 2 de 2 tokens en `200` | 1 sesión activa; primer token `401`, segundo `200` | **Mitigado** |
| ATA-06 | T1-C01 + C05 (+C02) | 3 de 12 cuentas con la clave filtrada | **0 de 12** accesos; 1 detenido en `mfa_required`, 5 × `401`, 6 × `423` | **Mitigado** |
| INS-01 | T1-C01 Hash lento | 12 hashes de 40 hex (SHA-1); 0 cuentas con TOTP | 12 hashes `bcrypt $2b$12$` de 60 caracteres; 11 con TOTP cifrado `v1:`, 1 pendiente de enrolamiento | **Mitigado** |
| EXT-01..05 | Complementarias | Medidas solo en calibración C4 sobre `v0.1` (sin evidencia oficial C2) | `403` en PATCH ajenos; listados filtrados a lo propio; refresh/login de inactiva en `401`/`401` | **Mitigado** (etiquetado complementario) |
| EXT-06 | T1-C03 (complementaria) | Refresh sin rotación y reutilizable (`ATA-03` C2) | Rotación `R1 → R2` (`200`), `A1` invalidado (`401`), reutilización de `R1` → `401 refresh_reutilizado` y familia revocada (`R2=401`, `A2=401`) | **Mitigado** (etiquetado complementario) |

## Notas de comparabilidad

- ATA-02 a ATA-05 requirieron una adaptación del inicio de sesión para el TOTP del corte endurecido. Esta diferencia debe considerarse al comparar los resultados.
- La columna fuente_evidencia del CSV conserva los identificadores de la evidencia declarada por C4. La consolidación e integridad de las evidencias se siguen en [#66](https://github.com/FranAC18/G1Seguridad/issues/66).
- La velocidad de ATA-01 (667.6 int/min en DESPUÉS frente a 2062.4 en ANTES) refleja el coste `bcrypt` y no es criterio de veredicto.
