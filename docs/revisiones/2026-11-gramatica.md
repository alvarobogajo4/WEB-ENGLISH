# Revisión de gramática · noviembre de 2026

**Alcance:** 129 ítems.

| Grupo | Ítems | Archivos |
|---|---|---|
| Gramática | 56 (`G-001…056`) | `js/data_c1.js`, `js/content/lote-02.js` |
| Encuentra el error | 43 (`ES-001…043`) | `js/content/lote-06.js` |
| Ordena la frase | 30 (`WO-001…030`) | `js/content/lote-06.js` |

**Ningún id ha cambiado.** También se revisaron las 32 transformaciones (Use of English, parte 4); ver el informe de los commits de Use of English.

## Fuentes y método

- **[English Grammar Today](https://dictionary.cambridge.org/grammar/british-grammar/) (Cambridge):** una página por tema. Se localizaron más de 1.000 páginas recorriendo su índice y se comprobó que cada una de las 78 citadas existe y trata ese tema.
- **[Cambridge Dictionary](https://dictionary.cambridge.org/):** para los ítems sobre una palabra concreta (*depend on*, *married to*, *carpet* / *folder*…).

Para cada ítem se comprobó lo siguiente:
1. **Solo una opción es correcta.** Las incorrectas no pueden ser gramaticales y aceptables en esa frase.
2. **«Encuentra el error» tiene un error de verdad.**
3. **«Ordena la frase» acepta todos los órdenes naturales.**
4. **La regla en español es fiel** a la fuente.

Cada ítem lleva ahora `ref`, que la app muestra tras responder.

## Gramática: más de una respuesta correcta (10)

| Id | Problema | Cambio |
|---|---|---|
| G-003 | Con *all week*, «I *worked* on the dashboard all week» también es correcta | *all week* → *since Monday* |
| G-004 | «I'll present … on Monday» y «I present … on Monday» también son posibles | Opciones → *am presenting / would present / presented / am present* |
| G-005 | «No problem, *I'm sharing* it on Teams» puede describir lo que haces ahora | *am sharing* → *would share* |
| G-007 | «If we *have* more data, we *could* predict…» también es aceptable | *we could predict* → *we would be able to predict* |
| G-014 | *roll out* también es intransitivo: «The new policy *will roll out*…» es correcta | *will roll out* → *will rolled out* |
| G-033 | «We *had* dinner when the lights went out» es gramatical | *had* → *was having* |
| G-044 | «Mark *said to* us that…» es correcta (Cambridge, *Say or tell?*) | *said to* → *told to* |
| G-048 | «I'll meet Jake's team at ten» también se usa | *will meet* → *meeting* |
| G-055 | «This time next week we'*ll have presented*» es correcta (otro significado) | → *'ll presenting* |
| G-056 | «I *am always checking*…» es gramatical (hábito con matiz) | → *always checking* |

## Reglas precisadas con la fuente (2)

- **G-022:** «*What* nunca es pronombre relativo» era demasiado absoluto. Cambridge da como relativos *who, whom, whose, which, that*. Ahora dice que *what* no puede ir detrás de un nombre para introducir una relativa.
- **G-023:** se añade lo que dice *Less or fewer?*: con plurales, *less* «se oye hablando, pero tradicionalmente no se considera correcto».

## Encuentra el error (2)

- **ES-022:** *She actually works in Madrid…* **no tenía error**: *actually* («de hecho») es correcto ahí. El falso amigo pasa a ser *carpet* (alfombra) / *folder* (carpeta): «I left the contract in the blue *carpet* on my desk».
- **ES-009:** la explicación se contradecía. Ahora dice que *say* no lleva a la persona directamente y que, si la nombras, va con *to*: *he said to me*.

## Ordena la frase: otros órdenes correctos (4)

Se añaden como `alt`, para que no cuenten como fallo:
- WO-005: *My English isn't yet good enough.*
- WO-019: *At this time there isn't much traffic.*
- WO-026: *By tomorrow the report will be finished.*
- WO-030: *Tonight I'd rather stay at home.*

## Sin cambios de contenido

Los otros 111 ítems coinciden con la fuente; solo se les añade `ref`.

## Salvaguardas

`tests/fuentes.test.js` comprueba lo siguiente:
- los 129 ítems citan Cambridge;
- las opciones dobles ya no están;
- ES-022 tiene un error real;
- los órdenes alternativos se aceptan.
