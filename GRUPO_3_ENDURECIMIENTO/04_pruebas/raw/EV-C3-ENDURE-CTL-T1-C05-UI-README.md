# Evidencia UI — CTL-T1-C05 (423 y R-C05-05)

- **Estación:** Landa (Windows 10 x64 10.0.19045)
- **Método:** Chromium headless + `npm run reset` antes de cada secuencia,
  base aislada y PostgreSQL local.
- **Dos momentos:** antes de la corrección UI y C05 ya integrado con C02.

## 1. Antes de la corrección UI

- **SHA probado:** `b4ad8a96a014ef1813d85c8631d2fb57559178c5`
  (código C05 `7f1b1c9`).
- Fecha: 2026-12-10 19:40 –05.

| Secuencia | Intento | HTTP | `Retry-After` | Texto en la UI |
|---|---|---|---|---|
| `estudiante1@example.test`, 5 claves incorrectas | 1–5 | 401 | — | `HTTP 401 · Credenciales invalidas` |
| `estudiante1@example.test`, 6.º con `Estudiante123` | 6 | **423** | **900** | `HTTP 423 · Cuenta temporalmente bloqueada` |
| `noexiste@example.test`, 5 claves incorrectas | 1–5 | 401 | — | `HTTP 401 · Credenciales invalidas` |
| `noexiste@example.test`, 6.º | 6 | **423** | **900** | `HTTP 423 · Cuenta temporalmente bloqueada` |
| `estudiante6@example.test` inactiva | 1 | 401 | — | `HTTP 401 · Credenciales invalidas` |

Cuerpo del 423: `{"error":"Cuenta temporalmente bloqueada","reintentarEnSegundos":900}`.

**Hallazgo R-C05-05:** la UI mostraba el mensaje, pero no los segundos de
reintento. `public/js/app.js` solo imprimía `HTTP <código> · <error>`.

## 2. C05 integrado con C02 y la corrección UI

- **UI:** `7e16371` (squash del PR #34).
- **SHA probado:** `01df00f560437846704450c7050ff9fba2da8c2e`
  (C05 con C02 y la UI 423).
- Fecha: 2026-12-10 20:54 –05.

| Secuencia | Intento | HTTP | `Retry-After` | Texto en la UI |
|---|---|---|---|---|
| `estudiante1@example.test`, 5 claves incorrectas | 1–5 | 401 | — | `HTTP 401 · Credenciales invalidas` |
| `estudiante1@example.test`, 6.º con `Estudiante123` | 6 | **423** | **899** | `HTTP 423 · Cuenta temporalmente bloqueada. Reintenta en 899 s` |

Confirmado: el 423 ya muestra los segundos. Sin reintentos automáticos.

## 3. Nota sobre el contador por IP

Todo el laboratorio llega desde `127.0.0.1`. Tras 5 fallos, el contador por IP
bloquea cualquier cuenta; por eso se ejecutó `npm run reset` entre secuencias.
Sin reset, la siguiente secuencia empieza en 423 y no es comparable.

## 4. Archivos

| Archivo | Momento | Qué prueba |
|---|---|---|
| `GRUPO_3_ENDURECIMIENTO/04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C05-UI-06_estudiante1_423.png` | b4ad8a9 | 6.º intento de estudiante1: 423 sin segundos |
| `GRUPO_3_ENDURECIMIENTO/04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C05-UI-07_inexistente_423.png` | b4ad8a9 | 6.º intento de correo inexistente: 423 sin segundos |
| `GRUPO_3_ENDURECIMIENTO/04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C05-UI-08_inactiva_401.png` | b4ad8a9 | Cuenta inactiva: 401 genérico |
| `GRUPO_3_ENDURECIMIENTO/04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C05-UI-10_fix_423_con_segundos.png` | 01df00f | 423 con `Reintenta en 899 s` |
| `GRUPO_3_ENDURECIMIENTO/04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C05-UI-09_http_423_retry_after.log` | b4ad8a9 | 5×401 y 6.º 423 con `Retry-After: 900` |
| `GRUPO_3_ENDURECIMIENTO/04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C05-UI-11_final_423_retry_after.log` | 01df00f | 5×401 y 6.º 423 con `Retry-After: 900` |

## 5. SHA256

```text
f2413f05f3cafba12bff5a99c5ab16e102690c5ead3b5df62488c587d63ce257  GRUPO_3_ENDURECIMIENTO/04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C05-UI-06_estudiante1_423.png
77406a55df422e50d6a9287c0a093d6f6ae427924abe4c3e6117939540d0d6f9  GRUPO_3_ENDURECIMIENTO/04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C05-UI-07_inexistente_423.png
71af4837dd458ff77c391462b72a6e311bb22328d365b8f58237aad539d43aaa  GRUPO_3_ENDURECIMIENTO/04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C05-UI-08_inactiva_401.png
7e8590099f7c98d88aa4cbc51a14d841c751a4b24db0f995d020b9f31c5b3046  GRUPO_3_ENDURECIMIENTO/04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C05-UI-10_fix_423_con_segundos.png
f8c8c84fd81026022efb439b44fb6e4a71e94aa700e07b43633f3400b483fc83  GRUPO_3_ENDURECIMIENTO/04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C05-UI-09_http_423_retry_after.log
c547c4c8f323834da71b705b3c8515a7889f70148a6d48e919e8b3809e8c8c68  GRUPO_3_ENDURECIMIENTO/04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C05-UI-11_final_423_retry_after.log
```

## 6. Corrección de hashes

2026-12-11: los SHA256 de los logs 09 y 11 se recalcularon sobre los blobs
fusionados en #37 (`431141f`); los valores anteriores del README no
correspondían a esos archivos. Verificación final: `sha256sum -c` 6/6 OK.
