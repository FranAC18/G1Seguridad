# Reglas de Integración — Monorepo Grupo 1 (SGA IAM)

Copia operativa de la sección 3 del Plan de Ejecución Grupal (v2.0). Cumplimiento obligatorio para los 10 integrantes.

- **Delegado de Integraciones (DIR):** Franklin (`C1`)
- **Subdelegado de Integraciones:** Omar (`C3`)
- **Coordinador / Auditor:** Jefferson (`C1`)
- **Ventanas de revisión y merge:** 12:00 y 20:00 (SLA ≤ 24 h)

## Contrato del repositorio (R-01 a R-16)

- **R-01:** Una tarea = un issue = una rama = un PR. No se mezclan células en un PR.
- **R-02:** Prohibido push directo a `main`. Si se salta, el DIR revierte y registra el incidente.
- **R-03:** Título de PR: `[C<N>] <verbo> <objeto>`. Ejemplo: `[C3] Implementar bloqueo por intentos fallidos`.
- **R-04:** Aprobación mínima: 1 code owner del directorio. Para `software/`: aprobación de Omar (subdelegado) y del otro integrante de `C3` (en `v0.1`, revisión cruzada entre `C1` y `C3`).
- **R-05:** Solo **Squash merge**; historial lineal; eliminar rama al fusionar.
- **R-06:** Commits con identidad real del integrante (`git log --format='%an <%ae>'`). Prohibido usar cuentas compartidas o "equipo".
- **R-07:** Cada control implementado tiene al menos un commit que referencia `CTL-T1-C<nn>` con autor real.
- **R-08:** Archivos > 5 MB y videos no entran al repositorio: van a Drive (`Grupo1_IAM_Recursos`) y se enlazan desde `README.md`.
- **R-09:** Prohibido commitear `.env`, tokens, contraseñas reales, datos personales reales o capturas con datos reales. Solo datos ficticios (`@example.test`).
- **R-10:** Cada directorio `GRUPO_N_*` pertenece a su célula. Cambios cruzados requieren PR con aprobación del dueño y del DIR.
- **R-11:** Solo el DIR crea tags y releases (`v0.1-repo` a `v1.0-entrega`).
- **R-12:** Antes de cada Gate, `main` se congela al alcance exclusivo del Gate.
- **R-13:** Conflictos se resuelven con `git rebase origin/main` en la rama propia. Prohibido `force push` sobre ramas ajenas o `main`.
- **R-14:** Todo PR lleva la plantilla completa (control/ataque, evidencia, norma y checklist). PR sin contexto se devuelve sin revisión de fondo.
- **R-15:** No se borra historia: las correcciones se hacen hacia adelante con un nuevo commit.
- **R-16:** `main` debe quedar ejecutable y compilable tras cada merge. Si rompe el arranque, el DIR revierte el merge.

## Modelo de ramas y commits

- **Rama:** `c<N>/<nombre>/<tipo>-<slug>` (`feat`, `fix`, `docs`, `test`, `chore`, `evidence`). Vida máxima: 48 h.
- **Commit:** `<tipo>(c<celula>-<nombre>): <descripción en imperativo, ≤ 72 caracteres>`
- **Pie obligatorio cuando aplica:**
  ```text
  Control: CTL-T1-C<nn>
  Norma: ISO <x> / NIST <x> / NCI <x>
  Evidencia: EV-C<N>-<FASE>-<ID>-<NN>
  Ataque: ATA-<nn>
  SHA de referencia: <sha>
  ```

## Auditoría semanal del DIR (cada viernes)

1. Verificar ausencia de push directo a `main`.
2. Revisar ramas con más de 48 h sin PR.
3. Confirmar los 10 autores reales en `git log`.
4. Verificar ausencia de binarios > 5 MB y videos en el historial.
5. Verificar ausencia de `.env`, secretos o datos reales.
6. Verificar sincronización de `.github/CODEOWNERS` y `00_GOBIERNO/CODEOWNERS`.
7. Registrar hallazgos y acciones en `00_GOBIERNO/BITACORA_INTEGRACION.md`.
