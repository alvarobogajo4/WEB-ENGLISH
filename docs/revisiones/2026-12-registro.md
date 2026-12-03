# Revisión de «Súbelo de registro» · diciembre de 2026

**Alcance:** 30 ítems (`B1-001…030`) de `js/data_c1.js`. Cada uno tiene una frase llana, la versión C1 y dos versiones malas:
- una brusca;
- una «casi buena», con un calco del español.

**Ningún id ha cambiado.**

## Fuentes y método

- **[Cambridge Dictionary](https://dictionary.cambridge.org/)**: la entrada de cada expresión clave de la versión C1 (*green-light*, *push back*, *on the back of*, *pull your weight*…), con el nivel MCER de la acepción cuando Cambridge lo da.
- **[Oxford Learner's Dictionaries](https://www.oxfordlearnersdictionaries.com/)** cuando Cambridge no la recoge: *hit a snag* (`snag_1`), *something's got to give* (`give_1`) y *pilot* como verbo de negocio (`pilot_2`).
- Las fuentes están en `js/content/fuentes-05.js`. La app las muestra al corregir.

Para cada ítem se comprobó que:
1. La versión C1 usa la expresión con el significado que dice la explicación.
2. La versión «casi buena» es de verdad incorrecta. Si fuera correcta, la app daría por mala una respuesta buena.

## A · Versiones «casi buenas» que eran correctas (2)

| Id | Decía | Según la fuente | Cambio |
|---|---|---|---|
| B1-011 | «Let's park this for now and **revise** it once we have more data.» | Cambridge: *revise* = «to change or consider again… in order to correct or improve it» (B2). La frase es correcta. | Pasa a «…and **retake** it…», el calco de «retomar». Cambridge: *retake* = volver a hacer un examen o recuperar un sitio. La explicación lo cuenta. |
| B1-024 | «Sales have softened, largely **due to** weaker demand…» | *due to* introduce la causa correctamente. | Pasa a «…largely **for** a weaker demand…», el calco de «por». La explicación lo cuenta. |

## B · Jerga corporativa sin entrada en los diccionarios

Estos ítems tienen tono `buzzword`: la app ya los presenta como jerga de oficina, no como inglés general. Las siguientes expresiones no aparecen en Cambridge ni en Oxford, así que esa parte del ítem no lleva fuente. No se han cambiado.

- *move the needle* (B1-014)
- *circle back* (B1-019)
- *directional* en el sentido de «orientativo» (B1-013). Oxford solo da «relacionado con la dirección».
- *does that land?* en el sentido de «¿se entiende?» (B1-023). Cambridge solo da *land* = conseguir algo.

B1-020 (*a path to the next level*) es una combinación libre de palabras, sin entrada propia.

## C · Sin cambios de contenido (28)

Al resto solo se le añade la fuente. Niveles que da Cambridge para la acepción usada:
- *tighten your belt*: C2;
- *gain ground*: C1;
- *reservation* («duda»): C2;
- *pull your weight*: C2.

Estos ejercicios no tienen campo de nivel, así que el nivel queda solo en la fuente.
