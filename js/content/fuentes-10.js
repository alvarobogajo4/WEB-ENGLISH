/* Fuentes 10 · diciembre de 2026 — términos de RR. HH. y métodos que los diccionarios generales
 * no recogen, contrastados con fuentes profesionales: el glosario de HR de SHRM, el glosario de
 * Eurostat (FTE) y el reglamento AR 25-50 del ejército de EE. UU. (BLUF). Se suman a las fuentes
 * de diccionario que ya tenían. Detalle: docs/revisiones/2026-12-terminos-hr.md. */
(function () {
  const SHRM = { src: "SHRM · HR Glossary", url: "https://www.shrm.org/topics-tools/tools/hr-glossary" };
  const SHRM_CLEAN = { src: "SHRM · Clean data is critical to AI-powered HR", url: "https://www.shrm.org/topics-tools/news/technology/clean-data-is-critical-to-ai-powered-hr" };
  const EUROSTAT_FTE = { src: "Eurostat · Glossary: Full-time equivalent (FTE)", url: "https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Glossary:Full-time_equivalent_(FTE)" };
  const AR_25_50 = { src: "US Army · AR 25-50, párr. 1-38b", url: "https://armypubs.army.mil/ProductMaps/PubForm/Details.aspx?PUB_ID=1020633" };

  window.E20_DATA.addRefs("fuentes-10", {
    "HR-003": [SHRM], "HR-006": [EUROSTAT_FTE, SHRM], "HR-007": [SHRM_CLEAN],
    "HR-010": [SHRM], "HR-020": [SHRM],
    "L-004": [SHRM], "L-006": [SHRM], "L-009": [SHRM],
    "B4-003": [AR_25_50],
  });
})();
