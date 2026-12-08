# AGENTS.md — Guía para IAs y Colaboradores (Grupo 1 · SGA IAM)

Este archivo indica a cualquier asistente de IA (Antigravity, Claude Code, Codex, Copilot, Cursor, etc.) y a cada integrante del **Grupo 1** cómo trabajar en este repositorio sin romper reglas de integración, trazabilidad ni originalidad.

## 1. Contexto rápido (lee esto primero)

- **Proyecto:** Auditoría y endurecimiento de la Gestión de Identidad y Accesos (**Tema 1 — IAM**) sobre el **Sistema de Gestión Académica (SGA)**.
- **Estado actual:** revisa [`ESTADO_PROYECTO.md`](ESTADO_PROYECTO.md) antes de hacer cualquier cambio.
- **Línea base congelada:** tag **`v0.1-repo`** (SGA ejecutable con Docker en 1 comando, 12 usuarios ficticios `@example.test`, 7/7 smoke tests, superficie IAM documentada).
- **Fuentes de verdad clave:**
  - [`ESTADO_PROYECTO.md`](ESTADO_PROYECTO.md) — qué está hecho, qué falta por célula y orden de ejecución.
  - [`00_GOBIERNO/REGLAS_INTEGRACION.md`](00_GOBIERNO/REGLAS_INTEGRACION.md) — contrato Git (`R-01` a `R-16`).
  - [`GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md`](GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md) — ubicación exacta (`archivo:línea`) de las 6 debilidades IAM de `v0.1` y criterios de aceptación de `T1-C01..C06`.
  - [`GRUPO_1_DEFINICION_SOFTWARE/08_usuarios_prueba.md`](GRUPO_1_DEFINICION_SOFTWARE/08_usuarios_prueba.md) — las 12 cuentas ficticias y su rol por ataque.
  - [`GRUPO_1_DEFINICION_SOFTWARE/matriz_roles.csv`](GRUPO_1_DEFINICION_SOFTWARE/matriz_roles.csv) — permisos exactos por rol y propiedad de objeto.

---

## 2. Propiedad estricta por célula (NO invadir carpetas ajenas)

Antes de editar un archivo, pregunta o confirma **a qué célula (`C1`–`C6`) pertenece el integrante**:

| Célula | Integrantes | Único directorio de entrega | ¿Puede editar `software/`? |
|---|---|---|---|
| `C1` | Jefferson, Franklin | `GRUPO_1_DEFINICION_SOFTWARE/` (+ `00_GOBIERNO/` DIR) | Solo línea base `v0.1` (ya congelada) |
| `C2` | Patricio, Miguel | `GRUPO_2_DIAGNOSTICO/` | **NO** (solo lee y ataca `v0.1-repo`) |
| `C3` | Omar, Landa | `GRUPO_3_ENDURECIMIENTO/` | **SÍ** (implementa `T1-C01..C06`) |
| `C4` | Jordy, Jordan | `GRUPO_4_VERIFICACION/` (+ `evidencias/`) | **NO** (solo verifica `v0.3-endurecimiento`) |
| `C5` | Bryan, Alex | `GRUPO_5_DOCUMENTO/` (+ `plantilla/` sin tocar `acmart.cls`) | **NO** |
| `C6` | Bryan, Jordan | `GRUPO_6_DIFUSION/` | **NO** |

**Regla `R-10`:** nunca edites archivos de otra célula sin PR aprobado por su dueño y el DIR (`@FranAC18`).

---

## 3. Reglas inquebrantables para toda IA

1. **Nunca fabricar evidencias:** prohibido inventar salidas de Hydra, Burp, ZAP, `psql`, capturas, logs o resultados de ataques. Todo resultado debe provenir de una ejecución real sobre el entorno local (`127.0.0.1:3000`).
2. **Política de IA en el informe (≤ 10 % en Compilatio):** la IA puede apoyar código, estructura, scripts y revisión técnica, pero **el informe LaTeX de C5 debe redactarse con palabras propias** para mantenerse ≤ 10 % en Compilatio. Todo uso de IA se registra en [`00_GOBIERNO/REGISTRO_IA.md`](00_GOBIERNO/REGISTRO_IA.md).
3. **Solo ambiente local aislado y datos ficticios:** nunca atacar sistemas externos ni usar datos personales reales (COIP art. 234). Solo `127.0.0.1` y correos `@example.test`.
4. **Prohibido push directo a `main` (`R-02`):** siempre trabajar en rama corta `c<N>/<nombre>/<tipo>-<slug>` + Issue + PR con plantilla.
5. **Sin secretos ni archivos > 5 MB (`R-08`, `R-09`):** nunca commitear `.env`, contraseñas reales, videos (`.mp4`) ni `.zip`. Los archivos > 5 MB van a Drive (`Grupo1_IAM_Recursos`) y se enlazan con SHA256.
6. **Cero deuda técnica en `software/`:**
   - Respetar la arquitectura modular existente: cada control IAM va en su módulo dedicado (`src/auth/password.js`, `totp.js`, `tokens.js`, `sesiones.js`, `bloqueo.js`, `src/middleware/autenticacion.js`, `src/middleware/autorizacion.js`).
   - En frontend (`software/public/`): sin CDNs externos (100 % offline), sin emojis, sin `!important`, sin `transition: all`, sin estilos inline, DOM seguro con `textContent`.
   - Mantener **un commit mínimo por control** con pie obligatorio:
     ```text
     Control: CTL-T1-C<nn>
     Norma: ISO <x> / NIST <x> / NCI <x>
     Evidencia: EV-C<N>-<FASE>-<ID>-<NN>
     Ataque: ATA-<nn>
     ```
7. **Verificación obligatoria antes de abrir PR:**
   - Si tocaste `software/`: correr `node --check` en los `.js` tocados y `npm run smoke` (0 fallos).
   - Comprobar `git diff --check` y que `.github/CODEOWNERS` y `00_GOBIERNO/CODEOWNERS` sigan idénticos si se modificaron.

---

## 4. Comandos esenciales del entorno

```powershell
# Levantar entorno completo con Docker (Windows / Linux-Kali)
.\iniciar.ps1                 # o: bash iniciar.sh

# Modo desarrollo con recarga automática (para C3)
.\iniciar.ps1 -Dev            # o: bash iniciar.sh --dev

# Restaurar la base de datos exacta del seed entre ataques/pruebas (C2 / C4)
.\iniciar.ps1 -Reset          # o: bash iniciar.sh --reset

# Ejecutar pruebas automatizadas de humo (7/7)
cd software && npm run smoke
```
