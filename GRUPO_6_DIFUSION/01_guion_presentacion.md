# 01 — Guion de la Presentación (borrador de esquema)

> **Estado: ESQUEMA.** Solo está redactada la estructura. Los apartados marcados `PENDIENTE` dependen de resultados reales de C2, C3 y C4 y no se rellenan hasta que existan. El guion final lo redactan con sus palabras quienes presentan (política de IA y Compilatio ≤ 10 %).

- **Duración objetivo:** 10–12 min (ver `04_ensayo.md` para tiempos cronometrados).
- **Diapositivas:** máximo 12.
- **Demo:** SGA en `127.0.0.1:3000` con datos ficticios; plan B grabado o capturas (los videos no se suben a Git, R-08).

## Esquema por diapositiva

| # | Diapositiva | Contenido | Fuente | Tiempo aprox. | Depende de |
|---|---|---|---|---|---|
| 1 | Portada | Título, grupo, integrantes, tema IAM | `README.md` | 0:20 | — |
| 2 | Problema y alcance | Por qué IAM; ambiente aislado y datos ficticios (COIP art. 234) | `README.md` §8, D-13 | 0:50 | — |
| 3 | El software (SGA) | Qué hace, roles, stack, arquitectura | `GRUPO_1_DEFINICION_SOFTWARE/03_arquitectura.md`, `diagramas/arquitectura.png` | 1:00 | — |
| 4 | Metodología | Línea base `v0.1` → diagnóstico → endurecimiento `v0.3` → verificación; tags congelados | `00_GOBIERNO/DECISIONES.md` (D-10) | 1:00 | — |
| 5 | Los 6 controles y las normas | `T1-C01..C06` con ISO 27002 / NIST 800-53 / NCI | `README.md` §4 | 1:00 | — |
| 6 | Diagnóstico | Qué se encontró en `v0.1` (STRIDE, riesgos, ataques) | `GRUPO_2_DIAGNOSTICO/` | 1:30 | **PENDIENTE (C2)** |
| 7 | Endurecimiento | Qué se implementó y cómo (un control por commit) | `GRUPO_3_ENDURECIMIENTO/` | 1:30 | **PENDIENTE (C3)** |
| 8 | Verificación antes/después | Tabla comparativa y métricas | `GRUPO_4_VERIFICACION/04_tabla_comparativa.md` | 1:30 | **PENDIENTE (C4)** |
| 9 | Demo en vivo | Un ataque antes/después (propuesta: `ATA-02` o `ATA-03`; decidir con C4 según lo mejor documentado) | `03_demo_checklist.md` | 2:00 | **PENDIENTE** |
| 10 | Riesgo residual y límites | Qué no se cubrió y por qué | `GRUPO_4_VERIFICACION/05_riesgo_residual.md` | 0:50 | **PENDIENTE (C4)** |
| 11 | Trazabilidad y trabajo en equipo | Matriz control→commit→evidencia; 10 autores reales | `matriz_trazabilidad.csv`, `git log` | 0:40 | **PENDIENTE** |
| 12 | Conclusiones | Lecciones y preguntas | — | 0:30 | **PENDIENTE** |

## Reparto de la defensa

`PENDIENTE`: acordar con Bryan quién presenta cada bloque; todos deben poder responder sobre cualquier control (defensa cruzada).

## Notas de trabajo

- Las diapositivas 1–5 se pueden preparar ya con material existente del repositorio.
- Toda cifra o captura de las diapositivas 6–10 debe salir de las evidencias del índice `evidencias/README.md`, citando su ID `EV-...`.
- Registrar en `00_GOBIERNO/REGISTRO_IA.md` cualquier ayuda de IA usada para preparar el material.
