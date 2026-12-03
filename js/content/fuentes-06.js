/* Fuentes 06 · diciembre de 2026 — transformaciones de Use of English, parte 4 (KT-001…032).
 * Cada ítem enlaza la página de English Grammar Today (la gramática del Cambridge Dictionary)
 * con la regla que explica la nota o, si la regla es de una palabra concreta, la entrada del
 * Cambridge Dictionary o del Oxford Learner's. Detalle: docs/revisiones/2026-12-transformaciones.md. */
(function () {
  const CD = (w, level) => ({ src: "Cambridge Dictionary", url: `https://dictionary.cambridge.org/dictionary/english/${w}`, ...(level ? { level } : {}) });
  const CG = (page, name) => ({ src: `Cambridge Grammar · ${name}`, url: `https://dictionary.cambridge.org/grammar/british-grammar/${page}` });
  const OX = (w) => ({ src: "Oxford Learner's Dictionaries", url: `https://www.oxfordlearnersdictionaries.com/definition/english/${w}` });
  const PASSIVE = CG("passive-forms", "Passive: forms");
  const COND = CG("mixed-conditionals", "Conditionals: if");
  const INDIRECT = CG("reported-speech-indirect-speech", "Reported speech: indirect speech");

  window.E20_DATA.addRefs("fuentes-06", {
    "KT-001": [PASSIVE], "KT-002": [CG("present-perfect-continuous-i-have-been-working", "Present perfect continuous")],
    "KT-003": [COND], "KT-004": [CG("wish", "Wish")], "KT-005": [CG("used-to", "Used to")],
    "KT-006": [CG("enough", "Enough"), CG("too", "Too")], "KT-007": [INDIRECT], "KT-008": [CG("must", "Must")],
    "KT-009": [PASSIVE], "KT-010": [CG("comparison-as-as", "Comparison: as … as")], "KT-011": [CG("suggest", "Suggest")],
    "KT-012": [CG("past-perfect-simple-i-had-worked", "Past perfect simple")], "KT-013": [CG("unless", "Unless")],
    "KT-014": [CG("have-something-done", "Have something done")], "KT-015": [CG("should", "Should")],
    "KT-016": [INDIRECT], "KT-017": [CG("present-perfect-simple-i-have-worked", "Present perfect simple")],
    "KT-018": [CG("used-to-or-be-used-to-or-get-used-to", "Used to, be used to, get used to")], "KT-019": [COND],
    "KT-020": [CG("inversion", "Inversion")], "KT-021": [CG("cleft-sentences", "Cleft sentences")], "KT-022": [OX("say_1")],
    "KT-023": [COND], "KT-024": [CG("despite-and-in-spite-of", "In spite of and despite")],
    "KT-025": [CG("no-sooner", "No sooner")], "KT-026": [OX("might_1")], "KT-027": [CG("supposed-to", "Be expressions")],
    "KT-028": [CG("would-rather", "Would rather")], "KT-029": [CG("hardly", "Hardly")], "KT-030": [CG("no-matter", "Matter")],
    "KT-031": [CD("increase")], "KT-032": [CD("call-off", "B2")],
  });
})();
