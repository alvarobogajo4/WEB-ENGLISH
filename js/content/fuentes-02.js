/* Fuentes 02 · diciembre de 2026 — trampas del español (B3-001…046): falsos amigos, calcos,
 * matices y registro. Cada ítem enlaza la entrada del Cambridge Dictionary de la palabra trampa
 * y de la buena (con el nivel MCER de la acepción cuando Cambridge lo da) o la página de
 * English Grammar Today que explica la regla. Detalle: docs/revisiones/2026-12-trampas.md. */
(function () {
  const CD = (w, level) => ({ src: "Cambridge Dictionary", url: `https://dictionary.cambridge.org/dictionary/english/${w}`, ...(level ? { level } : {}) });
  const CG = (page, name) => ({ src: `Cambridge Grammar · ${name}`, url: `https://dictionary.cambridge.org/grammar/british-grammar/${page}` });

  window.E20_DATA.addRefs("fuentes-02", {
    "B3-001": [CD("realize", "B1"), CD("carry-out", "B1")],
    "B3-002": [CD("actually", "A2"), CD("currently", "B2")],
    "B3-003": [CD("eventually", "B2")],
    "B3-004": [CD("assist", "B2"), CD("attend", "B1")],
    "B3-005": [CG("explain", "Explain"), CD("walk-through")],
    "B3-006": [CD("depend", "B1")],
    "B3-007": [CD("ask", "B1")],
    "B3-008": [CD("sensible", "B1"), CD("sensitive", "B2")],
    "B3-009": [CD("compromise", "B2"), CD("commitment", "B2")],
    "B3-010": [CD("discuss", "A2")],
    "B3-011": [CG("information", "Information")],
    "B3-012": [CD("people", "A1"), CD("highly", "B2")],
    "B3-013": [CD("actual", "B2"), CD("current", "B2")],
    "B3-014": [CD("notice", "B1"), CD("prevent", "B1"), CD("let-know", "A2"), CD("advise")],
    "B3-015": [CG("present-perfect-continuous-i-have-been-working", "Present perfect continuous")],
    "B3-016": [CD("control", "B1"), CD("monitor", "B2")],
    "B3-017": [CD("career", "B1"), CD("degree", "B1")],
    "B3-018": [CD("win", "A2"), CD("earn", "A2")],
    "B3-019": [CD("agenda", "C1"), CD("calendar", "A2"), CD("diary", "A2")],
    "B3-020": [CG("politeness", "Politeness")],
    "B3-021": [CD("percent", "B1")],
    "B3-022": [CD("attend", "B1"), CD("deal-with", "B1")],
    "B3-023": [CD("formation", "C2"), CD("training", "B1")],
    "B3-024": [CD("exit", "A2"), CD("success", "B1")],
    "B3-025": [CD("agree", "A2")],
    "B3-026": [CG("say-or-tell", "Say or tell?")],
    "B3-027": [CG("suggest", "Suggest")],
    "B3-028": [CD("inform", "B1")],
    "B3-029": [CD("billion", "B2")],
    "B3-030": [CD("fabric", "C1"), CD("plant")],
    "B3-031": [CD("constipated"), CD("cold", "A2")],
    "B3-032": [CG("age", "Age")],
    "B3-033": [CD("bored", "A1"), CD("boring", "A1")],
    "B3-034": [CD("argue", "B1"), CD("discuss", "A2")],
    "B3-035": [CD("us")],
    "B3-036": [CD("sympathetic", "B2"), CD("nice", "A1")],
    "B3-037": [CG("enjoy", "Enjoy"), CD("time")],
    "B3-038": [CD("library", "A2"), CD("bookshop", "A2")],
    "B3-039": [CD("last", "A1")],
    "B3-040": [CD("illusion", "C2"), CD("look-forward-to", "B1")],
    "B3-041": [CD("constipated"), CD("cold", "A2")],
    "B3-042": [CD("sensible", "B1"), CD("sensitive", "B2"), CD("layoff")],
    "B3-043": [CD("depend", "B1"), CD("turnover", "C2"), CD("rotation")],
    "B3-044": [CG("age", "Age"), CG("present-perfect-continuous-i-have-been-working", "Present perfect continuous")],
    "B3-045": [CG("explain", "Explain")],
    "B3-046": [CD("attach", "B1")]
  });
})();
