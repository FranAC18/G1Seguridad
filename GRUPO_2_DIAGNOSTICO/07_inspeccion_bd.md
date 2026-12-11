# 07 — Inspección de la base de datos

## Datos

- Prueba: INS-01.
- Integrantes: Eduardo Gines y Miguel Segovia.
- Línea base: v0.1-repo.
- SHA: 2c33c82aa5ecff78788de273fa0df950e3c43f52.
- Estado: inspección realizada para formato, longitud, roles y sesiones observados; falta acordar la comparación con C4.

## Objetivo

Identificar el formato de los hashes de contraseñas almacenados en las
cuentas ficticias y documentar su longitud. También se revisarán los
roles y el estado de las sesiones de laboratorio.

## Observación del código

El archivo software/src/auth/password.js, línea 14, utiliza SHA-1 para
generar el hash de una contraseña. Esta observación procede del código;
todavía no confirma qué valores están almacenados en la base de datos.

## Resultado de la inspección

La consulta de longitudes devolvió 12 usuarios con hashes de 40
caracteres. La consulta no mostró contraseñas ni hashes completos.

Esta longitud es compatible con la implementación SHA-1 observada en
software/src/auth/password.js:14, pero la longitud por sí sola no
identifica de forma concluyente el algoritmo.

Evidencia: evidencias/EV-C2-INS-01.png.

### Roles y sesiones observados

La consulta agrupada por rol devolvió 2 administradores, 4 docentes y
6 estudiantes. La consulta de la tabla sesiones no devolvió filas en
el momento de la inspección.

Herramienta: psql 16.16, ejecutado en el contenedor de PostgreSQL.
Evidencia: evidencias/EV-C2-INS-02.png.

Este resultado describe el estado observado; no se comprobó que la base
hubiera sido restablecida inmediatamente antes de la inspección.

## Protección de datos

No se publicarán contraseñas ni hashes completos. La inspección se
limitará a las cuentas ficticias del laboratorio.

### Comprobación del archivo de contraseñas

Se comparó el SHA-256 de software/src/auth/password.js en la carpeta
local y en el contenedor sga_iam_app. Los valores coincidieron.

Esta comparación verifica únicamente ese archivo; no demuestra por sí
sola que todos los archivos del contenedor coincidan con la línea base.

Evidencia: evidencias/EV-C2-ENTORNO-02.png.

### Repetición después del reset

Se restableció el seed con `.\iniciar.ps1 -Reset`. Después se ejecutó:

```powershell
docker exec sga_iam_postgres psql -U postgres -d sga_iam_lab -c "SELECT length(password_hash) AS longitud, count(*) AS usuarios FROM usuarios GROUP BY length(password_hash) ORDER BY longitud;"
```

Resultado: 12 usuarios con hashes de longitud 40. Evidencia: evidencias/EV-C2-INS-03.png.

### Formato observado

Después del reset, la consulta agrupada por formato mostró 12 valores
de 40 caracteres hexadecimales minúsculos. No se mostraron hashes
completos.

El formato es compatible con la implementación SHA-1 revisada en
software/src/auth/password.js:14. El formato por sí solo no identifica
de manera concluyente el algoritmo.

Evidencia: evidencias/EV-C2-INS-04.png.

## Procedimiento de inspección

- Herramienta: psql 16.16, dentro del contenedor `sga_iam_postgres`.
- Cuenta objetivo: no aplica; se inspeccionaron todas las cuentas ficticias.
- Número de consultas principales: dos, una de longitud y otra de formato.
- Estado inicial: seed restablecido en el laboratorio local.
- Sistema utilizado: Windows con PowerShell.

### Preparación

```powershell
.\iniciar.ps1 -Reset
```

El reset elimina los cambios existentes en la base de datos del laboratorio.

### Consulta de longitud

```powershell
docker exec sga_iam_postgres psql -U postgres -d sga_iam_lab -c "SELECT length(password_hash) AS longitud, count(*) AS usuarios FROM usuarios GROUP BY length(password_hash) ORDER BY longitud;"
```

Resultado observado: 12 usuarios con hashes de longitud 40.

### Consulta de formato

```powershell
docker exec sga_iam_postgres psql -U postgres -d sga_iam_lab -c "SELECT CASE WHEN password_hash ~ '^[0-9a-f]{40}$' THEN '40 caracteres hexadecimales minusculos' ELSE 'otro formato' END AS formato, count(*) AS usuarios FROM usuarios GROUP BY 1 ORDER BY 1;"
```

Resultado observado: 12 valores de 40 caracteres hexadecimales minúsculos.

### Diferencia pendiente de acordar con C4

Esta ejecución usó `.\iniciar.ps1 -Reset`. C4 solicitó
`bash iniciar.sh --reset`; debe acordarse cómo registrar esa diferencia al comparar los resultados.
