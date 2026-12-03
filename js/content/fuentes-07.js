/* Fuentes 07 · diciembre de 2026 — glosarios de los audios (L-001…024): marcas de región.
 * Enlaza la entrada que respalda cada «australiano» o «británico» del glosario.
 * Detalle: docs/revisiones/2026-12-audios.md. */
(function () {
  const CD = (w, level) => ({ src: "Cambridge Dictionary", url: `https://dictionary.cambridge.org/dictionary/english/${w}`, ...(level ? { level } : {}) });
  const OX = (w) => ({ src: "Oxford Learner's Dictionaries", url: `https://www.oxfordlearnersdictionaries.com/definition/english/${w}` });

  window.E20_DATA.addRefs("fuentes-07", {
    "L-001": [CD("arvo")], "L-002": [OX("reckon")], "L-003": [OX("mate_1"), CD("heaps", "C2")],
    "L-007": [OX("keen_1")], "L-011": [OX("right_1"), OX("good_1")],
    "L-013": [OX("mate_1"), OX("barbie"), CD("cuppa"), CD("bucket-down")], "L-014": [OX("proper"), OX("roast_2")],
    "L-017": [CD("g-day"), CD("ute")], "L-021": [CD("footy"), OX("barbie")],
  });
})();
