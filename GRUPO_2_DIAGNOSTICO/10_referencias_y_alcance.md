# Referencias y alcance de C2

## Alcance del laboratorio

El diagnóstico corresponde al SGA propio del equipo en un ambiente local aislado, con servicio en `127.0.0.1` y cuentas ficticias `@example.test`. No se autorizan pruebas sobre terceros ni datos reales. El reset restaura el seed y elimina cambios en la base de laboratorio. La autorización y las firmas éticas personales corresponden a los integrantes; este documento no sustituye sus firmas.

## Referencias para la trazabilidad

La matriz de C2 incorpora como **mapeo preliminar** las referencias que propuso el equipo en [la matriz de C4](../GRUPO_4_VERIFICACION/matriz_trazabilidad.csv) y el [plan de C3](../GRUPO_3_ENDURECIMIENTO/01_plan_controles.md). Son relaciones para revisión, no una afirmación de conformidad normativa ni evidencia de controles implementados. Confirmar numerales, versión aplicable y alcance con la célula normativa y el docente.

- [NIST SP 800-53 Rev. 5, publicación oficial](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53r5.pdf): texto de referencia para IA-2, IA-5, AC-3, AC-6, AC-7, AC-10, AC-12 y SC-23.
- [ISO/IEC 27002:2022, tabla de correspondencia de controles](https://www.nqa.com/medialibraries/NQA/NQA-Media-Library/PDFs/NQA-ISO-27002-Mapping.pdf): ayuda a ubicar la numeración; verificar el texto y la edición oficiales que use el curso.
- [Normas de Control Interno, Acuerdo 004-CG-2023](https://portal.compraspublicas.gob.ec/sercop/wp-content/uploads/2026/01/ACUERDO-No.-004-CG-2023-Normas-de-control-interno-para-las-entidades-organimos-del-sector-publico.pdf): referencia primaria para el grupo 410; revisar el texto vigente y sus reformas antes de citar cumplimiento.

La referencia 410-13 numeral 3 trata la estandarización de identificación, autenticación y autorización; el numeral 4 se refiere a revisión de cuentas y privilegios. La relación específica de los controles del proyecto con cada numeral requiere revisión contextual; no implica que una prueba individual demuestre toda la norma.

## Advertencia de comparabilidad

Las capturas y logs corresponden a sus ejecuciones reales y a una referencia Git documentada. El hecho de que el árbol `software/` coincida con el tag no verifica íntegramente la imagen de Docker ejecutada. C4 debe acordar el mismo estado, herramientas y datos con C2 y C3, y registrar cualquier diferencia. En particular, ATA-04 no prueba la reutilización de un TOTP válido. Una corrida previa de ATA-01 y ATA-06 dio HTTP 500 por un defecto del arnés, ya corregido en `scripts/comun.ps1` y repetido con resultados concluyentes.
