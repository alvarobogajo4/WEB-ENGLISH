/* Fuentes 05 · diciembre de 2026 — «súbelo de registro» (B1-001…030). Cada ítem enlaza la entrada
 * del Cambridge Dictionary de las expresiones clave de la versión C1 (con el nivel MCER de esa
 * acepción cuando Cambridge lo da) o, si Cambridge no la recoge, la del Oxford Learner's.
 * Las expresiones de tono «buzzword» que ningún diccionario recoge (move the needle, circle back,
 * directional como «orientativo», land como «calar») no llevan fuente para esa parte.
 * Detalle: docs/revisiones/2026-12-registro.md. */
(function () {
  const CD = (w, level) => ({ src: "Cambridge Dictionary", url: `https://dictionary.cambridge.org/dictionary/english/${w}`, ...(level ? { level } : {}) });
  const OX = (w) => ({ src: "Oxford Learner's Dictionaries", url: `https://www.oxfordlearnersdictionaries.com/definition/english/${w}` });

  window.E20_DATA.addRefs("fuentes-05", {
    "B1-001": [CD("green-light")], "B1-002": [CD("overrun"), CD("tighten-belt", "C2")], "B1-003": [CD("push-back")],
    "B1-004": [OX("snag_1"), CD("rollout")], "B1-005": [CD("trend", "B1")], "B1-006": [CD("future-proof")],
    "B1-007": [CD("lean-on")], "B1-008": [CD("mission-critical")], "B1-009": [CD("behind")],
    "B1-010": [CD("outperform")], "B1-011": [CD("revisit"), CD("retake")], "B1-012": [CD("ownership")],
    "B1-013": [CD("patchy")], "B1-015": [CD("ruthlessly"), CD("lever")],
    "B1-016": [CD("kick-off")], "B1-017": [CD("close-of-business")], "B1-018": [CD("return-on-investment")],
    "B1-019": [CD("visibility")], "B1-021": [CD("gain-ground", "C1"), CD("value-proposition")],
    "B1-022": [CD("stretch"), CD("headcount"), OX("give_1")], "B1-023": [CD("unpack")], "B1-024": [CD("soften"), CD("on-the-back-of")],
    "B1-025": [CD("churn")], "B1-026": [CD("reservation", "C2")], "B1-027": [CD("pilot"), OX("pilot_2"), CD("mvp")],
    "B1-028": [CD("pull-weight", "C2")], "B1-029": [CD("post")], "B1-030": [CD("secure"), CD("see-through")],
  });
})();
