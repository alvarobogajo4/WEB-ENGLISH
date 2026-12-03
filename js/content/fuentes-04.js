/* Fuentes 04 · diciembre de 2026 — frases de conversación (CV-001…044) y de reuniones
 * (MM-001…030). Cada ítem enlaza la entrada del Cambridge Dictionary de la expresión clave de la
 * respuesta (con el nivel MCER de esa acepción cuando Cambridge lo da), la página de English
 * Grammar Today de la regla que explica la nota o, para las marcas de registro y región que
 * Cambridge no da, la entrada del Oxford Learner's. Detalle: docs/revisiones/2026-12-conversacion-reuniones.md. */
(function () {
  const CD = (w, level) => ({ src: "Cambridge Dictionary", url: `https://dictionary.cambridge.org/dictionary/english/${w}`, ...(level ? { level } : {}) });
  const CG = (page, name) => ({ src: `Cambridge Grammar · ${name}`, url: `https://dictionary.cambridge.org/grammar/british-grammar/${page}` });
  const OX = (w) => ({ src: "Oxford Learner's Dictionaries", url: `https://www.oxfordlearnersdictionaries.com/definition/english/${w}` });

  window.E20_DATA.addRefs("fuentes-04", {
    "CV-001": [CD("get-up-to", "C2")], "CV-002": [CD("get-into", "C1")], "CV-003": [CD("thrilled", "B2"), CD("emotional", "B2")],
    "CV-004": [CD("pity", "A2")], "CV-005": [CD("happen")], "CV-006": [CD("long-story-short", "C1"), CD("end-up", "B1")],
    "CV-007": [CD("by-the-way", "A2"), CD("series")], "CV-008": [CD("catch-up", "B2")], "CV-009": [CD("first")],
    "CV-010": [CD("fan"), CD("as-long-as"), CD("sincerely")], "CV-011": [CD("reckon", "B2"), OX("reckon")], "CV-012": [CD("no-way")],
    "CV-013": [CD("check-out", "C1"), CD("into", "B1")], "CV-014": [CD("barbie"), OX("barbie")], "CV-015": [CD("so-far", "B1")],
    "CV-016": [CD("frustrating", "C1")], "CV-017": [CD("used-to", "B1")], "CV-018": [CD("stuffed"), CD("mean")],
    "CV-019": [CD("fair-enough", "B2")], "CV-020": [CD("meet"), CD("chat", "A2")], "CV-021": [CD("shame", "A2"), CD("look-forward-to", "B1")],
    "CV-022": [CG("adverbs-and-adverb-phrases-position", "Adverbs: position")], "CV-023": [CD("work-out"), CD("in-the-end", "B1"), CD("end", "A1"), CG("at-the-end-or-in-the-end", "Finally, at last, lastly or in the end?")], "CV-024": [CG("present-perfect-simple-i-have-worked", "Present perfect simple")],
    "CV-025": [OX("down_1"), CD("tend")], "CV-026": [CD("recommend"), CD("highly", "B2")], "CV-027": [CD("tell-me-about-it"), CD("right", "A1")],
    "CV-028": [CD("flat-out"), CD("occupied")], "CV-029": [CD("nothing-like")], "CV-030": [CD("dine-out-on"), CD("story")],
    "CV-031": [CD("take-the-plunge", "C2")], "CV-032": [CD("get-into", "C1"), CD("give-a-go")], "CV-033": [CD("happen"), CG("travel-trip-or-journey", "Travel, trip or journey?")],
    "CV-034": [CD("sorry", "A2")], "CV-035": [CD("by-the-way", "A2")], "CV-036": [CD("chat", "A2")],
    "CV-037": [CD("not-be-cup-of-tea"), CD("large")], "CV-038": [CD("be-over-the-moon", "B2"), CD("content", "B2")], "CV-039": [CD("walk")],
    "CV-040": [CD("highlight", "B2")], "CV-041": [CD("tell-me-about-it"), CD("agree", "A2")], "CV-042": [CD("hang-in-there")],
    "CV-043": [CD("early-bird"), CD("so-far", "B1")], "CV-044": [CD("depend", "B1"), CD("reckon", "B2")],

    "MM-001": [CD("jump-in")], "MM-002": [CD("come-in", "C2")], "MM-003": [CD("run-by-past")],
    "MM-004": [CD("mean")], "MM-005": [CD("right", "A1")], "MM-006": [CD("build-on")],
    "MM-007": [CD("couldn-t-agree-disagree-more")], "MM-008": [CD("point", "B1")], "MM-009": [CG("let", "Let")],
    "MM-010": [CD("hand"), CD("get-back-to", "C1")], "MM-011": [CD("actually", "A2"), CD("turnover", "C2")], "MM-012": [CD("perspective"), CD("point-of-view")],
    "MM-013": [CD("park")], "MM-014": [CD("make-sense")], "MM-015": [CD("wrap-up")],
    "MM-016": [CD("line"), CD("catch")], "MM-017": [CD("worth", "B1"), CG("worth", "Worth")], "MM-018": [CD("up-to-a-point", "B2")],
    "MM-019": [CD("point", "B1")], "MM-020": [CD("what-if"), CD("automate")], "MM-021": [CD("take-on", "C1")],
    "MM-022": [CD("fair"), CD("sample")], "MM-023": [CD("walk-through")], "MM-024": [CD("tenure"), CD("seniority")],
    "MM-025": [CD("bring")], "MM-026": [CD("catch"), CD("run-by-past")], "MM-027": [CD("double-check"), CD("get-back-to", "C1")],
    "MM-028": [CD("where-is-coming-from")], "MM-029": [CD("clear")], "MM-030": [CD("wrap-up"), CD("recap"), CD("regroup")]
  });
})();
