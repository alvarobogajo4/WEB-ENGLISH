# Revisión de «¿Cuál suena natural?» y «Une las parejas» · diciembre de 2026

**Alcance:** 42 ítems de `js/content/lote-06.js` (ejercicios de tocar).

| Grupo | Ítems |
|---|---|
| ¿Cuál suena natural? | 30 (`NT-001…030`) |
| Une las parejas | 12 (`MT-001…012`) |

**Ningún id ha cambiado.**

## Fuentes y método

- **[Cambridge Dictionary](https://dictionary.cambridge.org/)**: la entrada de cada expresión natural (*make sense*, *touch base*, *I've got a lot on*…) y de cada palabra de las parejas, con el nivel MCER de la acepción cuando Cambridge lo da. También sus ejemplos, para comprobar colocaciones (*catch a bus*, *make notes*, *bitterly cold*…).
- **[English Grammar Today](https://dictionary.cambridge.org/grammar/british-grammar/)** para las reglas (*Age*, *Present perfect simple*, *In case*).
- **[Oxford Learner's Dictionaries](https://www.oxfordlearnersdictionaries.com/)**, cuando Cambridge no trae la colocación en sus ejemplos: *highly recommend*, *deeply concerned*, *reach a conclusion*.
- Las fuentes están en `js/content/fuentes-03.js` (`E20_DATA.addRefs`). **Novedad:** la sesión hablada también muestra ahora la fuente al corregir («✓ Comprobado: …»), como ya hacía la de 30 minutos. Se aplica a todo el contenido revisado, no solo a este.

Para cada ítem se comprobó que:
1. La versión natural existe con ese significado.
2. Su explicación es correcta.
3. En las parejas, **ninguna palabra forma una colocación válida con otra pareja del mismo ejercicio**. Si la formara, la app marcaría como fallo una respuesta correcta.

## A · Parejas con más de una combinación válida (3)

| Id | Problema | Cambio |
|---|---|---|
| MT-002 | *catch the bus* es tan correcto como *miss the bus* (Cambridge, *catch*: «catch a bus») | *miss the bus* → *miss the point* (no entender lo importante) |
| MT-003 | *reach a conclusion* es correcto (Oxford: «draw/make/reach a conclusion») | *reach an agreement* → *strike a deal* (cerrar un trato) |
| MT-012 | *make notes* es correcto (Cambridge, *note*: «take notes / make notes») | *take notes* → *take a look* (echar un vistazo) |

Se sospechó también de *take a decision* (MT-001) y de *heavy sleep* (MT-004), pero no aparecen en las entradas de Cambridge ni de Oxford consultadas. Como no hay fuente, no se han cambiado.

## B · Explicación corregida (1)

**NT-026:** la explicación decía que «be in touch va sin contact», como si *be in contact* fuera incorrecto. Cambridge lo recoge («Have you been in contact with Andrew recently?»).
- **Cambio:** la versión poco natural pasa a ser *We speak next week*, el calco de «hablamos la semana que viene» con el presente simple. La explicación cuenta eso.

## C · Nivel (1)

**NT-021** *make yourself at home* es C1 en Cambridge. Pasa de `b2` a `c1`.

## D · Sin cambios de contenido (37)

Al resto de ítems solo se les añade la fuente.
