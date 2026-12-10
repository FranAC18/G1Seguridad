# 01 — Modelo STRIDE del SGA

## Datos del diagnóstico

- Integrantes: Eduardo Gines y Miguel Segovia.
- Versión analizada: v0.1-repo.
- SHA: 2c33c82aa5ecff78788de273fa0df950e3c43f52.
- Alcance: aplicación SGA en laboratorio local con datos ficticios.
- Estado: análisis en elaboración.

## Componentes

- Navegador del usuario.
- API del SGA.
- Base de datos PostgreSQL.
## Fronteras de confianza

1. Entre el navegador y la API: se intercambian credenciales y tokens.
2. Entre la API y PostgreSQL: se consultan usuarios, notas y sesiones.
3. Entre usuarios: cada persona debe acceder solo a los recursos que
   permite su rol y, cuando corresponda, que le pertenecen.

## Amenazas STRIDE

| Categoría | Activo | Amenaza | Control relacionado |
|---|---|---|---|
| Suplantación | Cuentas | Una persona podría acceder usando credenciales ajenas. | C02 y C05 |
| Manipulación | Notas y perfiles | Un usuario podría modificar información de otro sin autorización. | C06 |
| Repudio | Registro de actividad | Una acción podría ser difícil de atribuir si las sesiones no se gestionan correctamente. | C03 y auditoría |
| Divulgación de información | Datos académicos | Un usuario podría consultar notas o datos de otras personas. | C06 |
| Denegación de servicio | Disponibilidad de las cuentas | Una cuenta podría quedar inaccesible si otro usuario puede desactivarla. | C06 |
| Elevación de privilegios | Funciones administrativas | Un usuario podría acceder a funciones que no corresponden a su rol. | C06 |

Estas amenazas son hipótesis del análisis. Los resultados de las pruebas se registrarán por separado con evidencias reales.