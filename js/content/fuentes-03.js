/* Fuentes 03 · diciembre de 2026 — «¿Cuál suena natural?» (NT-001…030) y «Une las parejas»
 * (MT-001…012). Cada ítem enlaza la entrada del Cambridge Dictionary de la expresión natural
 * (con el nivel MCER de esa acepción cuando Cambridge lo da), la página de English Grammar Today
 * de la regla o, cuando Cambridge no recoge la colocación, la entrada del Oxford Learner's que la
 * trae en un ejemplo. Detalle: docs/revisiones/2026-12-natural-parejas.md. */
(function () {
  const CD = (w, level) => ({ src: "Cambridge Dictionary", url: `https://dictionary.cambridge.org/dictionary/english/${w}`, ...(level ? { level } : {}) });
  const CG = (page, name) => ({ src: `Cambridge Grammar · ${name}`, url: `https://dictionary.cambridge.org/grammar/british-grammar/${page}` });
  const OX = (w) => ({ src: "Oxford Learner's Dictionaries", url: `https://www.oxfordlearnersdictionaries.com/definition/english/${w}` });

  window.E20_DATA.addRefs("fuentes-03", {
    "NT-001": [CD("ask", "B1")], "NT-002": [CG("age", "Age")], "NT-003": [CD("living", "B2")],
    "NT-004": [CD("up-to", "B1")], "NT-005": [CD("run")], "NT-006": [CD("grab", "B2")],
    "NT-007": [CD("on")], "NT-008": [CD("catch")], "NT-009": [CD("make-sense")],
    "NT-010": [CG("present-perfect-simple-i-have-worked", "Present perfect simple")], "NT-011": [CD("see-you-later", "A1")], "NT-012": [CD("give-a-hand")],
    "NT-013": [CD("matter", "B2")], "NT-014": [CD("time")], "NT-015": [CD("miss", "A2")],
    "NT-016": [CD("fancy", "B1")], "NT-017": [CD("holiday", "A1")], "NT-018": [CD("long-time-no-see")],
    "NT-019": [CD("think-of-about", "B1")], "NT-020": [CD("sort-out", "B2")], "NT-021": [CD("make-at-home", "C1")],
    "NT-022": [CD("let", "B1")], "NT-023": [CD("stand", "B1")], "NT-024": [CD("into", "B1")],
    "NT-025": [CD("off", "A2")], "NT-026": [CD("touch-base")], "NT-027": [CD("right", "A1")],
    "NT-028": [CD("point", "B1")], "NT-029": [CD("add-up")], "NT-030": [CD("freezing", "B1")],

    "MT-001": [CD("decision"), CD("research"), CD("break"), CD("pay-attention-to")],
    "MT-002": [CD("catch"), CD("miss-the-point"), CD("keep"), CD("run")],
    "MT-003": [CD("raise"), CD("deadline"), CD("strike-a-deal"), CD("conclusion")],
    "MT-004": [CD("heavy"), CD("strong"), CD("expectation"), CD("deep")],
    "MT-005": [CD("bitterly"), OX("highly"), CD("aware"), OX("deeply")],
    "MT-006": [CD("put-off"), CD("find-out"), CD("come-up-with"), CD("run-out")],
    "MT-007": [CD("carry-out"), CD("turn-down"), CD("figure-out"), CD("bring-up")],
    "MT-008": [CD("however"), CD("therefore"), CD("meanwhile"), CD("otherwise")],
    "MT-009": [CD("although"), CD("unless"), CD("whereas"), CG("in-case", "In case")],
    "MT-010": [CD("break-the-ice"), CD("page"), CD("ball-is-in-court"), CD("cut-corners")],
    "MT-011": [CD("actually"), CD("eventually"), CD("sensible"), CD("embarrassed")],
    "MT-012": [CD("take-a-look"), CD("hold"), CD("progress"), CD("run")]
  });
})();
