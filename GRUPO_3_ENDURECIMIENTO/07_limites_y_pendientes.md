# 07 — Límites, salvedades y pendientes de C3

- **Fecha:** 2026-12-12
- **Base:** `main ac803ef` (incluye #51) + PR #52 (`fba6928`)
- **Autor:** Omar — C3 / subdelegado de integraciones (`@OmarFProg`)
- **Alcance:** análisis crítico de los seis controles, salvedades de evidencia y
  proceso, y pendientes que no puede cerrar C3 por sí solo.

## 1. Límites por control

| Control | Protege | No protege / límite | Riesgo residual | Mitigación actual |
|---|---|---|---|---|
| **CTL-T1-C01** | Hash lento bcrypt 12; rehash; política 12–72 bytes; error genérico | Phishing, reutilización de contraseña, filtración por malware; la política no se aplica retroactivamente al seed histórico; bcrypt trunca a 72 bytes | Credencial válida robada sigue funcionando hasta el TOTP | TOTP obligatorio; `HASH_SENUELO`; rehash al login |
| **CTL-T1-C02** | TOTP RFC 6238, secreto cifrado, QR, ventana ±1 por configuración, anti-replay | Phishing en tiempo real/relay del código; authenticator comprometido; reloj desincronizado; enrolamiento en el primer login (trust-on-first-use); **sin códigos de recuperación** | Bloqueo permanente si se pierde el dispositivo; ventana ampliable por `TOTP_VENTANA` | Anti-replay atómico; ventana fijada en 1 en `.env`/suites; pendiente cap en código y recovery (ver §3 y §7) |
| **CTL-T1-C03** | Access ≤15 min; refresh opaco ≥256 bits, hash en BD, un solo uso; revocación de familia; logout real | Robo de access antes de expirar; XSS que lea `localStorage`; falta de CSP; refresh robado antes de rotar; sin binding a dispositivo | Token en `localStorage` (Tema 2) y ausencia de CSP | TTL corto, rotación, revocación de familia, logout; riesgos declarados para C4/C5 |
| **CTL-T1-C04** | Una sola sesión activa; token desplazado 401; concurrencia serializada | Un tercero con credenciales válidas puede expulsar al usuario legítimo (DoS de sesión); no hay política multi-dispositivo | Expulsión repetida por un atacante autenticado | `FOR UPDATE`; auditoría; el bloqueo de C05 frena la fuerza bruta |
| **CTL-T1-C05** | Bloqueo 5/15, contador cuenta+IP, 423 + `Retry-After`, mensaje genérico, auditoría | DoS por bloqueo de cuenta/IP; en el laboratorio todo llega desde `127.0.0.1`; los fallos TOTP no cuentan; no hay rate limit general (Tema 4) | Bloqueo de cuentas ajenas desde una IP | Umbral/ventana mínimos; bloqueo solo de contraseña; TOTP auditado aparte |
| **CTL-T1-C06** | RBAC y propiedad por recurso; denegar por defecto; rol desde BD; 403 sin datos | No es ABAC ni filtrado por campo; el admin conserva acceso amplio; la UI no es barrera de seguridad | Configuración de roles incorrecta en BD | Middleware servidor; matriz endpoint×rol; pruebas cruzadas |

## 2. Salvedades de evidencia

- Los archivos usan `EV-C3-ENDURE-CTL-T1-Cxx-nn` sin el momento `ANTES`/
  `DESPUES` que exige el punto 7.2 del plan. La carta C3 (4.3) usa ese mismo
  formato y C3 solo produce evidencia posterior al control; el “antes” está en
  `GRUPO_2_DIAGNOSTICO/`. Se deja como salvedad formal, no como falta de
  reproducibilidad.
- La evidencia vive en `GRUPO_3_ENDURECIMIENTO/04_pruebas/`, no en
  `GRUPO_3_ENDURECIMIENTO/evidencias/` como sugiere el punto 7.4. Prevalece la
  carta C3 (4.3), que fija `04_pruebas/`; `resultados.md` actúa como índice y
  contiene los SHA256.
- `03_commits.md` usa la columna `Evidencia` en lugar de `Prueba` (7.6). La
  sección “Pruebas por control” de este paquete cubre el mapeo comando →
  resultado → evidencia.

## 3. Códigos de recuperación TOTP (C3-C5)

No están implementados. El plan se contradice: el punto 6.2 los incluye en la
implementación esperada de T1-C02; el punto 6.4 los clasifica como
complementarios “solo después de Gate 3”.

Decisión de C3: **no introducirlos antes del tag**. Razones:

1. Requieren tabla/esquema nuevo, generación única, hash, consumo atómico,
   auditoría, UI y pruebas; no es un cambio documental.
2. Cambiar el esquema después de la evidencia de clon limpio invalidaría el
   paquete de Gate 3 y obligaría a repetir todas las suites.
3. El punto 6.4 los ubica expresamente después de Gate 3.

Diseño mínimo para la siguiente iteración:

| Elemento | Decisión propuesta |
|---|---|
| Almacenamiento | Tabla `codigos_recuperacion(usuario_id, hash, usado, creado_en)` |
| Hash | bcrypt coste 12 (mismo coste que contraseñas) |
| Generación | 10 códigos de un solo uso al completar el enrolamiento; mostrar una sola vez |
| Consumo | `UPDATE ... WHERE usado = FALSE` atómico; auditar `RECOVERY_USADO` |
| UI | Pantalla de códigos al enrolar; opción “usar código de recuperación” en el segundo paso |
| Pruebas | generación, uso único, reutilización 401, código inválido, auditoría |

Si el DIR considera que 6.2 es vinculante para Gate 3, debe emitir un waiver
explícito o autorizar una iteración `v0.3.1` con este control.

## 4. SBOM y políticas consolidadas

- `config/sbom.md` y `config/sbom.csv`: 140 paquetes de producción, 8 directas,
  0 de desarrollo; `npm audit --omit=dev` con 0 vulnerabilidades. Fuente:
  `software/package-lock.json` en `f1e8cde`.
- `config/politicas_sesion_totp.md`: parámetros efectivos de C02/C03/C04 y
  variables de entorno, con `archivo:línea`.
- `03_commits.md`: se agrega la sección “Pruebas por control”.
- Estos documentos cierran C3-C3 (SBOM), consolidan el entregable `config/` y
  completan el análisis C3-C7 de este documento.

## 5. Salvedades de proceso y revisión

| Salvedad | Evidencia | Acción |
|---|---|---|
| Pie CTL/Norma ausente en 4/6 commits de `main` | `9856ba6`, `412cb0c`, `d4eaef8`, `6644403` solo tienen título; el pie está en los commits de rama | Constancia o waiver del DIR |
| Revisión externa a C3 ausente en #32 y #48 | Solo aprobó Landa (misma célula); el DIR fusionó sin review formal | Waiver o revisión extemporánea del DIR/C4 |
| #36 sin aprobación del par C3 | Solo aprobó el DIR | Aceptado por revisor alterno v2 §8.2; registrar en #36 |
| Títulos de PR fuera de R-03 | 5/6 usan `[C3] C0x — …` en lugar de `[C3] <verbo> …` | Salvedad formal, no reescribir historia |
| Issues sin hito | #19–#25 no tenían `v0.3-endurecimiento` | Corregido por C3 el 2026-12-12 vía API |
| `REGISTRO_IA.md` sin filas de C3 | No hay entradas de Omar/Landa | Requiere PR a `00_GOBIERNO/` (propietario DIR); ver §7 |
| Check-in diario incompleto | 3 comentarios en #19; no existe el issue fijo “Seguimiento diario C3” | Se registra el estado en #52; pendiente crear el issue o documentar la excepción |

## 6. Pendientes ejecutados en este paquete

- SBOM (`C3-C3`).
- Políticas consolidadas de sesión/TOTP (`config/`).
- Análisis crítico de límites (`C3-C7`).
- Sección “Pruebas por control” en `03_commits.md`.
- Hitos de #19–#25 asignados a `v0.3-endurecimiento`.
- Salvedades y pendientes documentados en este archivo y en #52.

## 7. Pendientes de C3 posteriores a Gate 3

| Pendiente | Motivo de la espera | Prioridad |
|---|---|---|
| Códigos de recuperación TOTP | Cambio de esquema/UI; 6.4 lo ubica después de Gate 3 | P1 |
| Cap de `TOTP_VENTANA` en código | Evita ampliar la ventana por configuración; el default ya es 1 | P1 |
| `REGISTRO_IA.md` de Omar y Landa | Archivo de `00_GOBIERNO/`, requiere PR con aprobación del DIR | P1 |
| F0-08: app TOTP física | Requiere un teléfono; el reloj ya está validado | P2 |
| Renombrar evidencias con `ANTES`/`DESPUES` | Rompería SHA256 y enlaces; se prefiere salvedad | P3 |
| Issue fijo de seguimiento diario | No existía; se usó #19/#52 | P3 |

### Propuesta de fila para `REGISTRO_IA.md` (Omar)

| Fecha | Integrante | Célula | Herramienta | Uso específico | Archivo o sección afectada | Revisado y probado por | % estimado en informe |
|---|---|---|---|---|---|---|---|
| 2026-12-12 | Omar | C3 | Asistente de IA de terminal | Auditoría de cumplimiento, corrección de trazabilidad, SBOM, políticas y análisis de límites | `GRUPO_3_ENDURECIMIENTO/03_commits.md`, `06_gate3_checklist.md`, `07_limites_y_pendientes.md`, `config/` | Omar | 0 % (no es texto del informe) |

Landa debe registrar su propia fila; C3 no la redacta por ella.

## 8. Pendientes exclusivos del DIR

1. Revisar y fusionar #52.
2. Crear el tag anotado `v0.3-endurecimiento` sobre el `main` resultante y
   publicar release notes.
3. Asignar y cerrar #23/#25 en el hito `v0.3-endurecimiento` (el hito ya está
   asignado por C3; el cierre es del DIR).
4. Actualizar `ESTADO_PROYECTO.md` y `README.md` raíz: Gate 3 **HECHO**, C3
   **6/6 fusionados**.
5. Declarar Gate 4 desbloqueado para C4.
6. Emitir constancia/waiver por el pie ausente en cuatro merges y por la
   revisión externa de #32/#48.
7. Borrar las ramas remotas fusionadas que siguen abiertas.

## 9. Criterio de cierre de este documento

C3 considera completado su paquete cuando #52 está fusionado, el tag existe y
los puntos 1–7 de §8 están registrados. Mientras el tag no exista, Gate 3 no se
declara cerrado por C3.
