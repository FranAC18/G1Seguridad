# 05 — Riesgo residual y observaciones de verificación (C4)

- **Responsable:** Jordy Caranqui (C4 — verificación de controles y registro de observaciones, Issue #66).
- **Base:** corrida oficial sobre `v0.3-endurecimiento` (`bda48e2`, 2026-12-12) + límites declarados por C3 en `GRUPO_3_ENDURECIMIENTO/05_handoff_c4.md` §6 y `07_limites_y_pendientes.md` §1/§3.

## 1. Observaciones nuevas de esta verificación

| # | Observación | Evidencia | Tratamiento propuesto |
|---|---|---|---|
| O-C4-01 | **Bloqueo por IP compartida en laboratorio:** en ATA-06, tras 5 fallos, los intentos 7–12 recibieron `423` por la IP `127.0.0.1` aunque eran cuentas distintas. En producción esto puede bloquear usuarios legítimos tras NAT/proxy compartido. | ATA-06 DESPUÉS, intentos 7–12 en `423` | Declarar como límite conocido de T1-C05 (ya anotado por C3 como riesgo DoS por bloqueo). No es fallo de la corrida: es el comportamiento implementado (contador cuenta+IP). |
| O-C4-02 | **Comprobación de enumeración contaminada en ATA-01:** el script compara el primer `401` con el correo inexistente posterior, pero ese último intento ya está bloqueado (`423`). La métrica automática marca «distingue: sí» por artefacto, no por enumeración en `401`. | ATA-01 DESPUÉS, intento 51 en `423` | Leer la métrica solo como artefacto declarado. Los `401` previos sí son genéricos (`Credenciales invalidas`); EXT-05 confirma `401` genérico para cuenta inactiva. |
| O-C4-03 | **Enrolamiento TOTP en primer login:** `estudiante6` queda sin TOTP por diseño del seed y el primer login exige enrolamiento (trust-on-first-use en laboratorio). | ATA-04 paso 3; INS-01 (`1` cuenta en `f`) | Riesgo residual aceptado en laboratorio; en producción exigiría enrolamiento supervisado. |
| O-C4-04 | **Desbloqueo tras ventana no esperado en vivo:** no se esperaron 15 min reales para observar el desbloqueo automático de T1-C05; el criterio se apoya en la suite de C3 (`npm run c05`, 16/16) y en `Retry-After` decreciente observado. | ATA-01 (`reintentarEnSegundos` 900 → 896) | Declarado explícitamente; no se afirma un desbloqueo no observado. |

## 2. Riesgos residuales heredados de C3 (siguen abiertos tras Gate 3)

| Control | Riesgo residual | Por qué no se cerró en esta verificación |
|---|---|---|
| T1-C03 | Tokens en `localStorage` sin CSP: un XSS robaría el access (válido ≤ 15 min) antes de rotar | Corresponde a **Tema 2**; no es alcance de la verificación IAM. El daño queda acotado por TTL corto, sesión única y revocación de familia. |
| T1-C05 | Sin *rate limiting* general por infraestructura; el bloqueo cuenta+IP puede usarse como DoS de cuentas/IP | Corresponde a **Tema 4** (rate limiting) y a un CAPTCHA complementario no implementado. |
| T1-C02 | **Sin códigos de recuperación TOTP** (diferidos por C3 a post-Gate 3, decisión documentada en `07_limites_y_pendientes.md` §3); dependencia del reloj (±1 paso de 30 s) | Cambio de esquema/UI fuera del corte `v0.3`; se registra, no se da por cumplido. |
| T1-C01 | `bcrypt` trunca a 72 bytes; la política no se aplica retroactivamente al seed histórico salvo rehash al login | Límite inherente al algoritmo elegido (D-16); el rehash quedó verificado en INS-01. |
| T1-C04 | Un tercero con credenciales válidas puede expulsar al usuario legítimo (DoS de sesión) | Comportamiento inherente a la sesión única exigida por AC-10; mitigado parcialmente por T1-C05+T1-C02. |
| Transversal | **Sin escaneo OWASP ZAP:** C2 no dejó línea base ZAP (usó scripts PowerShell, riesgo R-03) y C4 tampoco ejecutó ZAP en esta corrida | Queda como prueba complementaria pendiente si el equipo decide ejecutarla antes/después; no bloquea el veredicto de los 7 ensayos oficiales. |

## 3. Veredicto global de la verificación

- Los 7 ensayos oficiales (`ATA-01..06` + `INS-01`) fueron repetidos sobre `v0.3-endurecimiento` según los resultados reportados por C4 en #68. La evidencia se identifica en el CSV y se sigue en #66.
- Resultado: **6 controles mitigados** en su prueba asociada, con las salvedades O-C4-01 a O-C4-04 y los riesgos residuales de la sección 2 declarados, no ocultos.
- Queda pendiente la consolidación de `matriz_trazabilidad.csv`, la verificación final de integridad SHA-256 y el traspaso a C5/C6, asignados a Jordan por el Issue #66.
