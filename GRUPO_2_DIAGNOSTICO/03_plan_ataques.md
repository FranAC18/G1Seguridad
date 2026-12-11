# 03 — Plan de diagnóstico IAM

## Datos generales

- Integrantes: Eduardo Gines y Miguel Segovia.
- Software: Sistema de Gestión Académica (SGA).
- Línea base: v0.1-repo.
- SHA: 2c33c82aa5ecff78788de273fa0df950e3c43f52.
- Ambiente: laboratorio local con datos ficticios.
- Estado: procedimiento definido con scripts reproducibles; pruebas pendientes de ejecución.

## Objetivo

Evaluar el estado inicial de la autenticación, las sesiones y la
autorización del SGA. Registrar resultados reales para que C4 pueda
compararlos posteriormente con la versión endurecida.

## Pruebas principales

| ID | Qué se busca comprobar | Control |
|---|---|---|
| ATA-01 | Respuesta ante intentos fallidos de inicio de sesión. | T1-C05 |
| ATA-02 | Acceso a recursos que pertenecen a otro usuario. | T1-C06 |
| ATA-03 | Estado del acceso y de la renovación después de cerrar sesión. | T1-C03 |
| ATA-04 | Exigencia de TOTP y tratamiento de códigos reutilizados. | T1-C02 |
| ATA-05 | Estado de las sesiones después de dos inicios. | T1-C04 |
| ATA-06 | Respuesta ante credenciales ficticias compartidas en el seed. | T1-C01 y T1-C05 |
| INS-01 | Formato real de los hashes de contraseña en la base de datos. | T1-C01 |

## Herramienta y comparaci?n pendiente

Las pruebas se ejecutan con los scripts de [`scripts/`](scripts/README.md)
(PowerShell + `System.Net.Http.HttpClient`). Se eligieron en lugar de
Hydra o Burp Intruder porque el laboratorio corre en Windows y el plan
admite alternativas propias cuando la herramienta no está disponible
(riesgo R-03). La ventaja para la comparación es que C4 ejecuta
exactamente el mismo archivo sobre `v0.3-endurecimiento`, cambiando solo
los parámetros de salida.

| ID | Script | Cuenta | Peticiones |
|---|---|---|---|
| ATA-01 | `ATA-01_fuerza_bruta.ps1` | estudiante1 | 50 logins + 1 correo inexistente |
| ATA-02 | `ATA-02_idor_bola.ps1` | estudiante1 contra estudiante2 y admin | 1 login + 2 de control + 7 objetivos |
| ATA-03 | `ATA-03_token_tras_logout.ps1` | estudiante4 | login, perfil, logout, 1 replay de access, 2 refresh, 1 perfil |
| ATA-04 | `ATA-04_bypass_totp.ps1` | estudiante5 | 1 login sin código + 2 logins con el mismo código |
| ATA-05 | `ATA-05_sesiones_concurrentes.ps1` | estudiante4 | 2 logins + 2 perfiles |
| ATA-06 | `ATA-06_credential_stuffing.ps1` | 12 cuentas del seed | 12 logins |

Cada script restablece el seed con `-Reset`, registra fecha, versión de
PowerShell, `git HEAD`, comparación del árbol `software/` con el tag y
healthcheck, y guarda log, CSV de peticiones y CSV de métricas en `raw/`.

## Condiciones de registro

Cada prueba debe registrar la herramienta y su versión, el procedimiento
acordado, los datos ficticios utilizados, el número de intentos, el SHA
de la aplicación y la respuesta real. Las capturas y salidas deben
guardarse junto con su SHA-256.

No se anotarán resultados estimados como si fueran mediciones.

## Dependencia de TOTP

C2 debe acordar con C3 y C4 cómo preparar una cuenta ficticia con TOTP
y repetir la prueba bajo las mismas condiciones. Esta prueba permanece
pendiente hasta contar con el procedimiento y la evidencia.
