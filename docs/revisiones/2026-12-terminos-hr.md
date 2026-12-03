# Términos de RR. HH. y BLUF con fuente profesional · diciembre de 2026

**Alcance:** 6 términos de RR. HH. y un método que Cambridge y Oxford no recogen, y que en revisiones anteriores quedaron **pendientes**:
- *time-to-hire* (HR-003, L-004)
- *full-time equivalent* (HR-006)
- *data cleansing* (HR-007)
- *workforce planning* (HR-010, L-009)
- *employer brand* (HR-020)
- *stay interviews* (L-006)
- *BLUF* (B4-003)

**Ningún id ha cambiado.**

## Fuentes

Con tu permiso se abrió la red del entorno a estas webs, y se leyeron estas páginas:

- **[SHRM · HR Glossary](https://www.shrm.org/topics-tools/tools/hr-glossary)**, el glosario de la Society for Human Resource Management.
- **[Eurostat · Glossary: Full-time equivalent (FTE)](https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Glossary:Full-time_equivalent_(FTE))**.
- **[AR 25-50 «Preparing and Managing Correspondence»](https://armypubs.army.mil/ProductMaps/PubForm/Details.aspx?PUB_ID=1020633)**, el reglamento de correspondencia del ejército de EE. UU. Se consultó la versión vigente del 10-10-2020, con cambios hasta el 04-10-2024.
- **CIPD** no se pudo consultar: bloquea las lecturas automáticas (error 403 incluso en la portada).

Las fuentes están en `js/content/fuentes-10.js`. Se suman a las de diccionario que ya tenían los ítems. El validador (`scripts/validate.js`) admite ahora estas tres webs como fuente reconocida.

## A · Errores corregidos (2)

**HR-003 *time-to-hire*.** La frase decía «52 days, **from job posting** to offer acceptance». Según SHRM, son dos métricas distintas:
- *time-to-hire* «measures the time the eventual hire entered the talent pipeline to the time they accepted an employment offer»;
- contar desde la apertura de la vacante es *time-to-fill*: «from job requisition to job acceptance».

**Cambio:** la frase dice ahora «from the day the successful candidate applied to offer acceptance». La explicación distingue las dos métricas.

**HR-007 *data cleansing*.** Ninguna fuente consultada recoge *data cleansing*:
- SHRM usa *data cleaning* («Data cleaning is a key element in HR analytics»).
- Cambridge y Oxford solo dan *cleanse* para la piel, las heridas o en sentido literario.

**Cambio:** la respuesta pasa a ser *cleaning* (opciones: *cleaning*, *washing*, *clearing*, *ordering*).

## B · Confirmados (sin cambios)

| Término | Fuente | Cita |
|---|---|---|
| *full-time equivalent* (HR-006: «two half-time employees count as one») | Eurostat | «a part-time worker employed for 20 hours a week where full-time work consists of 40 hours, is counted as 0.5 FTE» |
| *workforce planning* | SHRM | «the process an organization uses to analyze its workforce and determine the steps it must take to prepare for future staffing needs» |
| *employer brand* | SHRM | «what an organization communicates as its identity to both potential and current employees» |
| *stay interview* | SHRM | «an interview conducted with an employee to learn why the employee continues to work for the employer and what could trigger the employee to consider leaving» |
| *BLUF* (B4-003) | AR 25-50, párr. 1-38b | «putting the main point at the beginning of the correspondence (bottom line up front)» |
