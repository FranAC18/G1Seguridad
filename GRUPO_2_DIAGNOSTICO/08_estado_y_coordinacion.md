# Estado y coordinación de C2

Línea base de referencia: `v0.1-repo` (`2c33c82aa5ecff78788de273fa0df950e3c43f52`). Los archivos rastreados en `software/` coinciden con el tag según la comparación registrada; ello no demuestra por sí solo la procedencia de toda la imagen de Docker ejecutada.

## Avances basados en evidencia

- INS-01: las consultas registradas observaron 12 valores de 40 caracteres hexadecimales minúsculos. El código revisado utiliza SHA-1; el formato por sí solo no identifica el algoritmo.
- Estado de TOTP: consulta agregada con 12 cuentas deshabilitadas en el momento registrado.
- Comprobaciones funcionales: una respuesta 200 de inicio de sesión y una respuesta 401 ante contraseña incorrecta.
- Revisión estática: middlewares de autorización permisivos y función de bloqueo que devuelve falso.
- ATA-02, ATA-03 y ATA-05 tienen respuestas registradas. ATA-04 documenta acceso a una cuenta sin TOTP habilitado, no la reutilización de un TOTP válido.
- ATA-01 y ATA-06 devolvieron HTTP 500 y sus resultados sobre el control son no concluyentes; conservar las salidas originales.
- Los archivos de ATA-01 a ATA-06 se conservan en [scripts/](scripts/README.md); cada README tiene detalles de la ejecución y criterios de lectura sujetos a revisión.
- Los archivos y hashes se detallan en [el índice](evidencias/README.md).

## Resuelto

- Reset: `.\iniciar.ps1 -Reset` (iniciar.ps1:70-73) y `bash iniciar.sh --reset` ejecutan el mismo comando, `docker exec sga_iam_app node db/reset.js`, que borra y vuelve a cargar el seed ficticio. Los scripts usan ese comando con `-Reset`.
- Los scripts contemplan una ejecución posterior, pero la comparabilidad y el procedimiento deben confirmarse con C4; especialmente TOTP requiere acordar el estado de enrolamiento y el dato de prueba.

## Pendientes de Gate 2

1. Investigar con el responsable del entorno los HTTP 500 de ATA-01 y ATA-06; conservar las salidas originales.
2. Las capturas aportadas están indexadas con SHA-256; completar las métricas pendientes y revisar la [trazabilidad normativa](10_referencias_y_alcance.md) sin tratar errores como resultados concluyentes.
3. Confirmar con C3 qué cuenta se enrola en TOTP para que C4 mida el replay de un código válido en v0.3 (propuesta: `estudiante5`).
4. Confirmar los integrantes de C2 en el registro oficial: el usuario indicó Eduardo Gines y Miguel Segovia, mientras la guía menciona Patricio y Miguel.
5. Pedir al responsable de gobierno el registro del uso de IA de C2 en `00_GOBIERNO/REGISTRO_IA.md`.
6. Abrir PR `[C2] ...`, solicitar revisión externa y firma de Gate 2; el DIR crea el tag `v0.2-diagnostico`.
