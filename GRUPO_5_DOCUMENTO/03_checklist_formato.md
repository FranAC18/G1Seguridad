# 03 — Checklist de Formato y Calidad del Informe (C5)

- **Responsable:** Bryan Andrade (C5 — `@papasfritasdev`), en coordinación con Alex Lema (`@Dalex08`) para Compilatio.
- **Corte base:** `v0.4-verificacion` (`874d4e2`).
- **Compilación verificada:** MiKTeX 25.12 (`pdflatex` + `bibtex`, compatible 100 % con Overleaf) sobre `GRUPO_5_DOCUMENTO/informe/`.

## 1. Plantilla, estructura y paginación

| Criterio (Plan §4.5 / Guía §6 y §10) | Estado | Verificación |
|---|---|---|
| Plantilla oficial `acmart (sigconf)` sin modificar `acmart.cls` | **Cumplido** | SHA256 idéntico (`2F949E6E3F2A79F2CDC218B9DCDBAA7DD451ADB4EE0BE1AF6DC7EBE00B318EA7`) en `plantilla/` e `informe/`. |
| 10/10 integrantes ESPOCH con correo `@espoch.edu.ec` | **Cumplido** | Verificados en `informe/main.tex` y `tab10_roles_equipo.tex`. |
| Los 8 contenidos obligatorios de la guía (§6) presentes | **Cumplido** | Secciones `00_resumen` a `08_enlace_recursos` integradas vía `\input`. |
| Límite de páginas (≤ 20 páginas, referencia medio ciclo) | **Cumplido (19 páginas)** | Verificado en compilación limpia (`19 páginas`, `3,30 MB`, ≤ 20 páginas). |
| Cero placeholders (`[PENDIENTE...]`, `TODO`) ni rutas locales | **Cumplido en fuentes `.tex`** | Validado por auditoría automática sobre `informe/`. |

## 2. Citas, referencias y equivalencia APA 7 (`C5-09`)

- **Estilo configurado:** `\bibliographystyle{ACM-Reference-Format}` en modo numérico estándar (`[1]`, `[2]`, `[3]`, ...), idéntico al informe de medio ciclo y al ejemplo oficial `sigconf.tex` de la plantilla, sin alterar `acmart.cls`.
- **Integridad de `referencias.bib`:** 21 entradas únicas, 0 duplicados, llaves balanceadas, fechas de consulta en español (`note = {Consultado el 12 de diciembre de 2026}`).
- **Cobertura normativa:** ISO/IEC 27002:2022, NIST SP 800-53 Rev. 5, NIST SP 800-63B-4, NCI-CGE 410 (Acuerdo 004-CG-2023), OWASP Top 10:2025, OWASP API1:2023, 4 Cheat Sheets OWASP, RFC 6238/8725/9106/9700, `bcrypt` (Provos & Mazières 1999), STRIDE (Lohmann et al. 2023) y COIP art. 234.

## 3. Figuras, tablas y listados

- [x] **23 figuras reales** (C1–C4, peso máx. 262,9 KB), todas numeradas, con caption, `\Description{...}`, fuente y citadas mediante `\ref{...}` en el texto.
- [x] **15 tablas** (`tab01`–`tab14` + `tab:estructura-drive`), todas con `booktabs`, caption, fuente y citadas en el texto.
- [x] **6 listados de código reales** (`ctl_c01`–`ctl_c06`) extraídos de `software/src/` con `firstnumber` exacto.
- [x] **Verificación post-compilación (`main.log`):** 0 errores LaTeX, 0 errores/warnings BibTeX, 0 referencias `??` y 0 citas `[?]`.

## 4. Originalidad (Compilatio ≤ 10 %) y cierre Gate 5

- [ ] Compilar borrador PDF en Overleaf y entregarlo a Alex para evaluación inicial en Compilatio.
- [ ] Reescribir junto con Alex cualquier párrafo marcado hasta confirmar **≤ 10 % en Compilatio** y archivar el reporte en `GRUPO_5_DOCUMENTO/04_compilatio/`.
- [ ] Actualizar `00_GOBIERNO/REGISTRO_IA.md` declarando el uso de IA y la revisión/reescritura humana (vía PR con el DIR).
- [ ] Probar el enlace de Drive en ventana de incógnito (`05_enlace_recursos.md`) y subir `GRUPO_5_DOCUMENTO/informe_final.pdf`.
- [ ] Solicitar al DIR (Franklin) la etiqueta `v0.9-documento`.
