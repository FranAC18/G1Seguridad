# Comprobación funcional — Inicio de sesión

- Línea base de referencia: v0.1-repo.
- SHA: 2c33c82aa5ecff78788de273fa0df950e3c43f52.
- Cuenta ficticia: admin1@example.test.
- Rol: administrador.
- Herramienta: navegador y panel de red de herramientas de desarrollo.
- Peticiones de login observadas: 1.
- Método y ruta: POST /api/auth/login.
- Código observado: HTTP 200.
- Resultado indicado por el operador: la aplicación permitió entrar.
- Evidencia: EV-C2-FUNCIONAL-01.png.

Esta es una comprobación funcional. No sustituye ATA-04 ni demuestra
por sí sola el resultado de las pruebas de seguridad pendientes.

## Comprobación con contraseña incorrecta

- Cuenta ficticia: admin1@example.test.
- Método y ruta: POST /api/auth/login.
- Solicitudes observadas: 1.
- Código HTTP: 401 Unauthorized.
- Mensaje visible: "Contrasena incorrecta".
- Evidencia: EV-C2-FUNCIONAL-02.png.

Esta comprobación no mide el bloqueo después de intentos consecutivos.