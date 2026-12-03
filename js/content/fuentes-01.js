/* Fuentes 01 · diciembre de 2026 — vocabulario de la vida diaria (EV-001…040) y de People
 * Analytics (HR-001…024). Cada ítem enlaza la entrada del Cambridge Dictionary cuya acepción
 * coincide con el ejercicio, con el nivel MCER (English Vocabulary Profile) cuando Cambridge
 * lo da para esa acepción. Detalle y cambios: docs/revisiones/2026-12-vocabulario.md.
 * Los términos de RR. HH. que no recogen los diccionarios generales (time-to-hire, FTE,
 * data cleansing, workforce planning, employer brand) enlazan la palabra clave del término;
 * su fuente profesional (SHRM, Eurostat) está en fuentes-10.js. */
(function () {
  const CD = (w, level) => ({ src: "Cambridge Dictionary", url: `https://dictionary.cambridge.org/dictionary/english/${w}`, ...(level ? { level } : {}) });

  window.E20_DATA.addRefs("fuentes-01", {
    "EV-001": [CD("cut-down")], "EV-002": [CD("end-up", "B1")], "EV-003": [CD("run-into", "B2")],
    "EV-004": [CD("look-after", "A2")], "EV-005": [CD("run-out", "B1")], "EV-006": [CD("stick-to", "B2")],
    "EV-007": [CD("get-on", "B1")], "EV-008": [CD("get-over", "B2")], "EV-009": [CD("come-over", "C1")],
    "EV-010": [CD("come-across", "B2")], "EV-011": [CD("piece-of-cake", "B2")], "EV-012": [CD("under-the-weather", "C2")],
    "EV-013": [CD("be-in-the-same-boat", "C2")], "EV-014": [CD("get-cold-feet")], "EV-015": [CD("call-it-a-day", "C2")],
    "EV-016": [CD("burn-out")], "EV-017": [CD("take-word-for-it", "B2")], "EV-018": [CD("marathon"), CD("sprint")],
    "EV-019": [CD("habit", "B1")], "EV-020": [CD("favour", "B1")], "EV-021": [CD("mistake", "A2")],
    "EV-022": [CD("break", "A2")], "EV-023": [CD("heavy", "B1")], "EV-024": [CD("light-sleeper")],
    "EV-025": [CD("pay-attention-to", "B1")], "EV-026": [CD("time")], "EV-027": [CD("cold", "A2")],
    "EV-028": [CD("excited", "A1")], "EV-029": [CD("boring", "A1")], "EV-030": [CD("thoughtful")],
    "EV-031": [CD("lend", "A2")], "EV-032": [CD("realize", "B1")], "EV-033": [CD("keep-up")],
    "EV-034": [CD("call-off", "B2")], "EV-035": [CD("turn-in")], "EV-036": [CD("play-it-by-ear", "C2")],
    "EV-037": [CD("split")], "EV-038": [CD("pour")], "EV-039": [CD("take", "A2")],
    "EV-040": [CD("have-on-plate")],

    "HR-001": [CD("attrition")], "HR-002": [CD("headcount")], "HR-003": [CD("hire", "B2")],
    "HR-004": [CD("onboarding")], "HR-005": [CD("engagement")], "HR-006": [CD("equivalent", "C1")],
    "HR-007": [CD("cleanse")], "HR-008": [CD("outlier")], "HR-009": [CD("percentage-point")],
    "HR-010": [CD("workforce", "C2")], "HR-011": [CD("gender-pay-gap")], "HR-012": [CD("probation")],
    "HR-013": [CD("hand-in-notice", "C2")], "HR-014": [CD("backfill")], "HR-015": [CD("segment")],
    "HR-016": [CD("spike")], "HR-017": [CD("leading-indicator")], "HR-018": [CD("drill-down")],
    "HR-019": [CD("representative")], "HR-020": [CD("brand")], "HR-021": [CD("mobility")],
    "HR-022": [CD("anonymize")], "HR-023": [CD("exit-interview")], "HR-024": [CD("reconcile")]
  });
})();
