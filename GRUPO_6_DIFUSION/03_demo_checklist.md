# 03 — Checklist de la demo en vivo (C6 · lámina 9)

> **Estado: BORRADOR (2026-12-12).** Preparado a partir de los scripts reales de C2 y del handoff de C3 (`GRUPO_3_ENDURECIMIENTO/05_handoff_c4.md`). **Nada de esto se ha ensayado todavía:** los tiempos y la salida esperada son lo que dicen los scripts y los controles, no una medición. Se marcan al ensayar (`04_ensayo.md`).

- **Responsable:** Jordan (`@Alava2003`). **Tope:** 3:00 (2:00 en guion).
- **Alcance:** solo `ATA-02` (IDOR/BOLA, `T1-C06`) y `ATA-03` (token tras logout, `T1-C03`) con los scripts PowerShell de C2, sin modificarlos. `ATA-01`, `ATA-05` y TOTP van como video Plan B.
- **Ética:** solo `http://127.0.0.1:3000`, cuentas `@example.test`. Los scripts rechazan otra URL.

## 1. Antes de salir al frente (T-15 min)

- [ ] Equipo de la demo con **Windows PowerShell 5.1** (el de C2) y Docker Desktop; repo clonado en el tag `v0.3-endurecimiento` (confirmar que el DIR ya lo creó; si no, `main` en el commit de cierre de C3, anotándolo).
- [ ] SGA arriba: `.\iniciar.ps1` y `http://127.0.0.1:3000` responde.
- [ ] Reloj del equipo sincronizado (TOTP ±1 paso de 30 s).
- [ ] App autenticadora con los secretos de `GRUPO_3_ENDURECIMIENTO/config/totp_lab.csv` para `estudiante1` y `estudiante4` (o el comando `docker exec` de la sección 4 de `01_plan_verificacion.md`, **por probar**). Tener ambos códigos a la mano: los scripts los piden por teclado y no los registran.
- [ ] Terminal con fuente grande, ventana en `GRUPO_2_DIAGNOSTICO\scripts` lista, notificaciones apagadas.
- [ ] Carpeta de salida **vacía y fuera del repo** (ver nota): `$d = "$env:TEMP\demo_g1"`.
- [ ] Videos Plan B descargados en local desde Drive (`Grupo1_IAM_Recursos/02_videos/`), abiertos y probados. **No van a Git** (R-08).

> **Nota importante:** sin `-DirSalida`, los scripts escriben en `GRUPO_2_DIAGNOSTICO/04_ataques/.../raw/` y **se detienen si el archivo ya existe** (no sobrescriben evidencia). Para la demo usar siempre `-DirSalida` a una carpeta temporal y `-Celula C6 -Fase DEMO -Momento DESPUES -TagReferencia v0.3-endurecimiento`, para no contaminar la evidencia de C2/C4.

## 2. Guion de la demo (lámina 9)

| T | Acción | Comando | Qué debe verse (según `05_handoff_c4.md` §5; **confirmar al ensayar**) |
|---|---|---|---|
| 0:00 | Decir qué se ataca y que es el mismo script que mostró C2 | — | — |
| 0:15 | Reset limpio + `ATA-02` | `.\ATA-02_idor_bola.ps1 -Reset -Celula C6 -Fase DEMO -Momento DESPUES -TagReferencia v0.3-endurecimiento -DirSalida $d\ata02` (escribir el código TOTP de `estudiante1` cuando lo pida) | Propios (`/api/auth/perfil`, `/api/notas/1`): `200`. Ajenos (`/api/notas/2`, `/api/matriculas/2`, `/api/usuarios/1`…): `403` sin datos. En `v0.1` eran 7 de 7 con `200` |
| 1:15 | Reset + `ATA-03` | `.\ATA-03_token_tras_logout.ps1 -Reset -Celula C6 -Fase DEMO -Momento DESPUES -TagReferencia v0.3-endurecimiento -DirSalida $d\ata03` (código TOTP de `estudiante4`) | Tras el logout, access y refresh reutilizados: `401`. En `v0.1`: `200`, refresh reutilizable y access de 86 400 s |
| 2:15 | Cierre: una frase con la comparación antes/después y mención al Plan B | — | Citar solo cifras de `GRUPO_4_VERIFICACION/04_tabla_comparativa.md` cuando exista |
| 2:30 | Colchón | — | — |

El código TOTP debe pedirse **antes** de empezar el cronómetro de cada ataque (el reloj corre mientras se escribe); si un código se rechaza por anti-replay, esperar al siguiente paso de 30 s o usar otra cuenta.

## 3. Plan B (si falla algo)

| Fallo | Respuesta |
|---|---|
| Docker/SGA no arranca | Pasar a video Plan B completo; decirlo sin disculpas excesivas |
| Código TOTP rechazado | Esperar el siguiente paso de 30 s; si falla otra vez, video |
| Un script se detiene por "archivo ya existe" | Usar otra subcarpeta de `-DirSalida` |
| Pasan 2:45 sin terminar | Cortar y mostrar el resultado de `ATA-03` del video |
| Sin proyector/pantalla | Capturas `EV-C2-DIAG-ATA-02/03-CAP-*` (antes) y `EV-C4-VER-*` (después, cuando existan) en la lámina 8 |

Videos de respaldo en Drive (pendiente de grabar y probar en incógnito): `ATA-02`, `ATA-03`, `ATA-01`, `ATA-05`, TOTP.

## 4. Pendientes antes de dar esto por cerrado

- [ ] Gate 4: tag `v0.3-endurecimiento` y verificación de C4; sin eso la salida "después" es solo la esperada.
- [ ] Probar la demo completa en el equipo final y cronometrar (2 ensayos en `04_ensayo.md`).
- [ ] Grabar y subir los videos Plan B; enlace y SHA-256 en `evidencias/README.md`.
- [ ] Confirmar que `estudiante1` y `estudiante4` quedan con sesión y TOTP utilizables tras `-Reset`.
