# Revisión de las transformaciones (Use of English, parte 4) · diciembre de 2026

**Alcance:** 32 ítems (`KT-001…032`) de `js/content/lote-05.js`. **Ningún id ha cambiado.**

## Fuentes y método

- **[English Grammar Today](https://dictionary.cambridge.org/grammar/british-grammar/)**, la gramática del Cambridge Dictionary: la página de cada regla (*Passive: forms*, *Conditionals: if*, *Wish*, *Inversion*, *No sooner*, *Would rather*, *Hardly*…).
- **[Cambridge Dictionary](https://dictionary.cambridge.org/)** cuando la regla es de una palabra: *call off* (B2) e *increase*.
- **[Oxford Learner's Dictionaries](https://www.oxfordlearnersdictionaries.com/)** para dos patrones que Grammar Today no trae en una página propia:
  - *be said to be* (`say_1`);
  - *might have* + participio para una posibilidad en el pasado (`might_1`: «used when showing that something is or was possible»).
- Las fuentes están en `js/content/fuentes-06.js`. La app las muestra al corregir, en el bloque de Use of English y en «Reformular».

Para cada ítem se comprobó que:
1. La nota (`meaningEs`) dice lo mismo que la fuente.
2. Todas las respuestas aceptadas usan la palabra clave y tienen entre 2 y 5 palabras, como en el examen. Las contracciones cuentan como dos palabras.

## Resultado: sin cambios de contenido (32)

Las 32 notas coinciden con la fuente. Algunos ejemplos que la gramática dice tal cual:
- KT-008: «We use can't/cannot as the negative of must to … make negative deductions» (*Must*).
- KT-006: *enough* va «directly after an adjective»: «Not: Is this box enough big» (*Enough*).
- KT-011: «We don't use suggest + to-infinitive» (*Suggest*).
- KT-010: *not so … as* también es correcto, aunque *not as … as* es más común (*Comparison: as … as*). Por eso se acepta.
- KT-020 y KT-025: la inversión es propia de «formal styles», como dice la nota (*Inversion*, *No sooner*).

## Mejora de la web

La corrección de «Reformular» en la sesión hablada no enseñaba la fuente. Ahora sí, como el resto de ejercicios.

Se añaden dos tests en `tests/fuentes.test.js`:
- todas las transformaciones tienen fuente;
- la palabra clave está en cada respuesta aceptada, y cada respuesta tiene una longitud razonable.
