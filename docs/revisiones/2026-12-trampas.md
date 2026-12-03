# Revisión de las trampas del español · diciembre de 2026

**Alcance:** 46 ítems (`B3-001…046`) de `js/data_c1.js` y `js/content/lote-02.js`: falsos amigos, calcos, matices y registro. **Ningún id ha cambiado.**

## Fuentes y método

- **[Cambridge Dictionary](https://dictionary.cambridge.org/)**: se consultó la entrada de la palabra trampa (*realize*, *actually*, *sensible*…) y la de la palabra buena (*carry out*, *currently*, *sensitive*…), con el nivel MCER de cada acepción cuando Cambridge lo da.
- **[English Grammar Today](https://dictionary.cambridge.org/grammar/british-grammar/)**, la gramática del mismo diccionario, para las reglas: *Explain* («Not: Can you explain me the route?»), *Say or tell?*, *Suggest* («Not: He suggested me to apply…»), *Information* (incontable), *Age*, *Enjoy* (*enjoy yourself*), *Present perfect continuous* y *Politeness*.
- Las fuentes están en `js/content/fuentes-02.js` (`E20_DATA.addRefs`).

Para cada ítem se comprobó que:
1. La frase marcada como mala lo es de verdad.
2. La explicación (`trap`) dice lo mismo que el diccionario.

## A · Error corregido (1)

**B3-014 «Te aviso cuando esté listo el informe».** El ejercicio daba por mala «I'll advise you when the report is ready» y explicaba que *advise* solo significa «aconsejar». Cambridge recoge una segunda acepción formal: *advise* = «to give someone official information about something». Esa frase es correcta en un correo formal.
- **Cambio:** la frase mala pasa a ser *I'll notice you…* (*notice* = darse cuenta). La alternativa mala pasa a ser *I'll prevent you…*, otro falso amigo (*prevent* = impedir, no «prevenir/avisar»). La explicación añade que en un correo formal también valen *I'll advise you* o *I'll inform you*.

## B · Nivel (1)

**B3-043:** *turnover* en el sentido de rotación de personal es C2 en Cambridge. Pasa de `b2` a `c1`.

## C · Matices que se mantienen

- **B3-003 *eventually*:** «We could eventually need more budget» es gramatical, pero significa «al final, con el tiempo» (Cambridge, B2). No traduce «eventualmente» (posiblemente). Se mantiene como trampa de significado.
- **B3-021 porcentajes sin artículo:** es la regla general, y así aparecen los ejemplos de Cambridge en *percent* («Business customers account for about 70 percent of…»). Con un porcentaje concreto ya mencionado sí puede ir *the*; el ejercicio no entra en ese caso.

## D · Sin cambios de contenido (44)

Al resto de ítems solo se les añade la fuente.
