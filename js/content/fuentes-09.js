/* Fuentes 09 · diciembre de 2026 — glosarios de los audios que no tenían fuente (15 audios).
 * Enlaza la entrada del Cambridge Dictionary (o del Oxford Learner's, si Cambridge no recoge
 * esa acepción) de las expresiones del glosario. Detalle: docs/revisiones/2026-12-audios.md. */
(function () {
  const CD = (w, level) => ({ src: "Cambridge Dictionary", url: `https://dictionary.cambridge.org/dictionary/english/${w}`, ...(level ? { level } : {}) });
  const OX = (w) => ({ src: "Oxford Learner's Dictionaries", url: `https://www.oxfordlearnersdictionaries.com/definition/english/${w}` });

  window.E20_DATA.addRefs("fuentes-09", {
    "L-004": [CD("jump-on"), CD("ask"), OX("scope_2")],
    "L-005": [CD("speak-up"), CD("keep-to-self")],
    "L-006": [OX("run_1"), CD("annualized")],
    "L-008": [CD("insightful")],
    "L-009": [CD("have-on-plate"), CD("ruthless"), CD("quick-and-dirty"), CD("fair-enough", "B2")],
    "L-010": [CD("reconcile"), CD("out", "C1"), CD("work-out"), CD("come-across", "B2")],
    "L-012": [CD("put-together"), CD("harmonize"), CD("meaningless")],
    "L-015": [CD("wipe-out"), CD("over-the-top"), CD("fair-enough", "B2")],
    "L-016": [CD("turn-up", "B2"), CD("double-book"), CD("overlook", "B2"), CD("work-out")],
    "L-018": [CD("ages", "B1"), CD("snowed-under"), CD("island-hopping"), CD("dash", "B2")],
    "L-019": [CD("get-cracking"), CD("nudge"), CD("stretch")],
    "L-020": [CD("jump-on"), OX("off_3"), CD("gut-feeling-reaction"), CD("misleading", "B2")],
    "L-022": [OX("deck_1"), CD("wordy"), CD("headline")],
    "L-023": [CD("break-the-ice")],
    "L-024": [CD("dive-in-dive-into", "C2"), CD("spot-on"), OX("push_1"), OX("lose"), CD("go-off-on-a-tangent")],
  });
})();
