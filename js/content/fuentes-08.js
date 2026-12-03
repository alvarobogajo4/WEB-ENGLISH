/* Fuentes 08 · diciembre de 2026 — retos de expresión (B4-002…037). Cada reto enlaza la entrada
 * del Cambridge Dictionary de las expresiones que pide usar (con el nivel MCER de la acepción
 * cuando Cambridge lo da). Detalle: docs/revisiones/2026-12-retos.md. */
(function () {
  const CD = (w, level) => ({ src: "Cambridge Dictionary", url: `https://dictionary.cambridge.org/dictionary/english/${w}`, ...(level ? { level } : {}) });

  window.E20_DATA.addRefs("fuentes-08", {
    "B4-002": [CD("step-back"), CD("common-ground"), CD("trade-off")],
    "B4-003": [CD("bottom-line", "C2"), CD("behind", "C1"), CD("on-radar")],
    "B4-004": [CD("disservice"), CD("scope")],
    "B4-005": [CD("track-record"), CD("step-up")],
    "B4-009": [CD("notice", "B1")],
    "B4-010": [CD("ask"), CD("pay-for-itself"), CD("derisk")],
    "B4-011": [CD("fall-short", "C1"), CD("going-forward"), CD("double-check")],
    "B4-012": [CD("bandwidth")],
    "B4-013": [CD("go-up")],
    "B4-014": [CD("jump-in"), CD("worth")],
    "B4-015": [CD("what-if", "B1")],
    "B4-016": [CD("walk-through")],
    "B4-017": [CD("put-forward", "C1")],
    "B4-018": [CD("go-over", "B2")],
    "B4-019": [CD("double-check")],
    "B4-020": [CD("on-track", "C1"), CD("blocker")],
    "B4-021": [CD("discrepancy"), CD("come-down-to", "C2"), CD("going-forward")],
    "B4-022": [CD("end-up", "B1")],
    "B4-023": [CD("long-story-short", "C1")],
    "B4-024": [CD("tend", "B2")],
    "B4-025": [CD("on-the-one-hand-on-the-other-hand", "B2"), CD("having-said-that")],
    "B4-027": [CD("offset", "C2")],
    "B4-028": [CD("turn-out", "B2"), CD("to-make-matters-worse", "B2")],
    "B4-029": [CD("switch-off"), CD("make-a-point-of", "C1")],
    "B4-030": [CD("on-the-one-hand-on-the-other-hand", "B2"), CD("at-the-end-of-the-day")],
    "B4-031": [CD("whereas", "B2")],
    "B4-032": [CD("look-back", "B2")],
    "B4-033": [CD("on-track", "C1"), CD("blocker")],
    "B4-034": [CD("put-in-to-perspective", "C2")],
    "B4-035": [CD("come-in", "C2")],
    "B4-037": [CD("in-a-nutshell")],
  });
})();
