# 03 — Checklist de la demo (C6 · lámina 9)

**Responsable:** Jordan. **Estado:** borrador pendiente de ensayo. **Duración objetivo:** hasta 3 minutos.

## Preparación

- [ ] Cotejar las cifras de las láminas con la [tabla comparativa de C4](../GRUPO_4_VERIFICACION/04_tabla_comparativa.md) y confirmar la versión final en [#66](https://github.com/FranAC18/G1Seguridad/issues/66).
- [ ] Preparar la vista de la aplicación con datos ficticios, y las capturas de respaldo de la sección "Plan B". Comprobar legibilidad y proyección.
- [ ] Abrir el material de respaldo con antelación. Verificar el acceso de lectura al enlace de Drive en incógnito y registrar el enlace y SHA-256 en el índice de evidencias.

## Guion y ensayo

- [ ] Presentar el corte v0.3 y explicar qué controles se mostrarán.
- [ ] Mostrar la ejecución en vivo o las capturas de C4 sobre autorización por objeto y cierre de sesión. Mencionar la comparación antes/después y las salvedades aplicables.
- [ ] Si falla la proyección de la aplicación, usar las capturas de la sección "Plan B".
- [ ] Hacer dos ensayos cronometrados, registrar los tiempos y ajustar el guion y los turnos en el seguimiento de [#64](https://github.com/FranAC18/G1Seguridad/issues/64).

## Plan B con capturas (sin videos)

No se grabarán videos; el respaldo son las capturas reales de la corrida de C4 sobre `v0.3-endurecimiento` (`bda48e2`). Están en Git y en Drive (`Grupo1_IAM_Recursos/01_evidencias_c4/02_antes_despues/`), cada una bajo `<ATA>/despues/capturas/`:

| Qué mostrar | Captura de respaldo |
|---|---|
| `ATA-02` IDOR/BOLA (demo) | `EV-C4-VERIF-ATA-02-DESPUES-01_consola.png` |
| `ATA-03` token tras logout (demo) | `EV-C4-VERIF-ATA-03-DESPUES-01_consola.png` |
| `ATA-01` fuerza bruta (solo mención) | `EV-C4-VERIF-ATA-01-DESPUES-01_consola_inicio.png` y `..._consola_resumen.png` |
| `ATA-05` sesiones concurrentes (solo mención) | `EV-C4-VERIF-ATA-05-DESPUES-01_consola.png` |
| TOTP (solo mención) | `EV-C4-VERIF-ATA-04-DESPUES-01_consola.png` y `..-02_navegador_totp.png` |

- Tener las capturas abiertas en local (no depender de la red) antes de empezar.
- El guion de Bryan (`01_guion_presentacion.md`, líneas 9 y 134) aún menciona videos para `ATA-01`, `ATA-05` y TOTP; debe ajustarse a este respaldo (archivo de C6, a coordinar con Bryan).

Adaptado del borrador de Jordan en #63.
