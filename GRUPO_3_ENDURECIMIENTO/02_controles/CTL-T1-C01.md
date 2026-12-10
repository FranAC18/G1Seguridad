# CTL-T1-C01 — Hash lento de contraseñas (bcrypt coste 12)

- **Célula:** C3 — `GRUPO_3_ENDURECIMIENTO`
- **Control:** `CTL-T1-C01`
- **Ataques cubiertos:** `INS-01` (hash SHA-1 en BD) y `ATA-06` (credential stuffing)
- **Dueño:** Omar (`@OmarFProg`)
- **Revisor:** Landa / revisor alterno del DIR
- **Issue:** [#20](https://github.com/FranAC18/G1Seguridad/issues/20)
- **Rama:** `c3/omar/feat-ctl-t1-c01-bcrypt`
- **Estado:** implementado y probado en rama; **no fusionado** (Gate 2 abierto)
- **Norma:** ISO/IEC 27002:2022 5.17 · NIST SP 800-53 Rev. 5 IA-5(1) · NCI-CGE 410-13 num. 3

## 1. Línea base (v0.1)

| Archivo:línea | Debilidad |
|---|---|
| `software/src/auth/password.js:14-21` | SHA-1 sin sal y comparación con `===`; algoritmo rápido y vulnerable a fuerza bruta/tablas arcoíris. |
| `GRUPO_1_DEFINICION_SOFTWARE/datos_ficticios/seed.sql:21-33` | 12 hashes SHA-1 en la semilla; `INS-01` los expone como línea base. |
| `software/src/routes/auth.routes.js:56-60` | El login valida el SHA-1 pero no migra el hash; un usuario legado nunca sale de SHA-1. |

Consecuencia: si la BD se filtra, los hashes SHA-1 se pueden atacar a alta velocidad; no
hay rehash automático ni política de longitud para altas/cambios nuevos.

## 2. Cambio implementado

| Archivo:línea | Cambio |
|---|---|
| `software/src/config/env.js:34` | `bcryptCost` con mínimo forzado de 12 (`BCRYPT_COST` no puede degradar el control). |
| `software/src/auth/password.js:40-54` | `generarHashContrasena()` con bcrypt y coste objetivo; rechaza vacío y > 72 bytes antes de hashear. |
| `software/src/auth/password.js:56-77` | `verificarContrasena()`: bcrypt para `$2a$/$2b$/$2y$`; SHA-1 legado de 40 hex con `timingSafeEqual`; hash inválido -> `false`. |
| `software/src/auth/password.js:79-83` | `necesitaRehash()`: verdadero para SHA-1, formato inválido o coste menor al objetivo. |
| `software/src/auth/password.js:85-111` | `validarPoliticaContrasena()`: 12..72 bytes, sin reglas de composición, rechaza solo espacios y una lista mínima de claves comunes. |
| `software/src/auth/password.js:24` | `HASH_SENUELO`: bcrypt fijo de una cadena aleatoria, coste 12, para igualar el tiempo cuando el correo no existe. |
| `software/src/routes/auth.routes.js:67-79` | Rehash automático **después** de verificar la contraseña; no rehashea si falla; actualiza `password_hash` y el objeto en memoria. |
| `software/db/credenciales_lab.js:1-22` | Mapa id -> contraseña ficticia del README; solo para migrar la semilla. |
| `software/db/seguridad_semilla.js:17-46` | `rehashSemilla()` idempotente: migra solo hashes no bcrypt; no toca `seed.sql` de C1. |
| `software/db/seed.js:6,16` | Ejecuta `rehashSemilla()` después de cargar el SQL de C1. |
| `software/package.json:17` | Script `npm run c01` para la suite del control. |
| `software/package.json:21` / `package-lock.json` | `bcryptjs@3.0.3` agregado y validado con `npm ci`. |

## 3. Política y límites

- Longitud: **12 a 72 bytes UTF-8**. Se valida el byte length, no la cantidad de caracteres.
- Sin reglas de composición: no se exige mayúscula/símbolo; se rechaza una lista mínima de
  contraseñas comunes y las cadenas de solo espacios.
- **bcrypt trunca a 72 bytes**: por eso `generarHashContrasena()` rechaza entradas mayores
  antes de hashear y no se permite un alta nueva con más de 72 bytes.
- La política se aplica a altas/cambios nuevos; las contraseñas históricas del seed se
  conservan para que C4 repita `ATA-06` con el mismo payload (excepción B-05).
- No hay endpoint de alta/cambio de contraseña en v0.1; `validarPoliticaContrasena()` queda
  exportada y probada para cuando C3/C6 incorporen ese flujo.

## 4. Rehash

1. `POST /api/auth/login` verifica primero la contraseña.
2. Si el hash es SHA-1 o bcrypt con coste menor, genera bcrypt coste 12 y actualiza la fila.
3. Si la contraseña es incorrecta no se rehashea ni se modifica la BD.
4. `npm run reset` migra los 12 hashes de la semilla de una vez; una segunda ejecución
   devuelve `0` cambios (idempotencia).

## 5. Pruebas ejecutadas

| Prueba | Comando | Resultado |
|---|---|---|
| Suite C01 (8 casos) | `cd software && npm run c01` | **8/8 pass, 0 fail** |
| Smoke base | `cd software && npm run smoke` | **7/7 pass, 0 fail** |
| INS-01 | `docker exec sga_iam_postgres psql ...` | **12 filas**, prefijo `$2b$12$`, largo 60 |
| Rehash de semilla | incluido en `npm run c01` | 12 migrados la primera vez; **0** en la segunda |
| Rehash al login | incluido en `npm run c01` | usuario SHA-1 temporal migra a `$2b$12$`; clave incorrecta no lo modifica |

Evidencias:

- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C01-01_tests.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C01-02_ins01.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C01-03_smoke.log`

## 6. Desviación de O-10 (lockfile)

O-10 pedía una sola actualización del lockfile para todo C3. `otplib@13.6.0` y
`qrcode@1.5.4` ya fueron agregados por C02 en su propia rama; C01 se basa en `main`
y agrega únicamente `bcryptjs@3.0.3`. Esto produce una segunda actualización del
lockfile, deliberada para no mezclar C01 con C02. El conflicto se resolverá al
rebasear C02 después de C01 y regenerar el lockfile una sola vez en la integración.

## 7. Límites y riesgos residuales

- `bcryptjs` es JavaScript puro: más lento que un binding nativo, pero portable en
  Windows y Alpine sin compilación. El coste 12 se mantiene.
- Los hashes SHA-1 existentes siguen siendo aceptados hasta el primer login exitoso;
  esto es necesario para no bloquear cuentas legadas. `INS-01` deja de ver SHA-1 tras
  `npm run reset`.
- Las contraseñas ficticias del seed siguen siendo débiles (B-05); el control cambia el
  almacenamiento, no la política de las cuentas históricas.
- El rehash es por usuario y por login; no hay tarea masiva fuera de `npm run reset`.

## 8. DoD C01

- [x] 12/12 hashes bcrypt `$2b$12$` de 60 caracteres.
- [x] Login válido; contraseña incorrecta -> 401; rehash solo tras verificación.
- [x] SHA-1 legado aceptado con comparación de tiempo constante y migrado.
- [x] Política 12..72 bytes, lista mínima de claves comunes y límite de bcrypt documentado.
- [x] Suite `npm run c01` y `npm run smoke` verdes.
- [x] Ficha, evidencias y commit con pie `Control/Norma/Evidencia/Ataque`.
