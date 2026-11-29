/* Contenido contrastado con fuentes oficiales (Cambridge Dictionary, Oxford Learner's,
 * manual de Cambridge B2 First). Revisión de conectores y phrasal verbs: noviembre de 2026
 * (detalle en docs/revisiones/2026-11-conectores-phrasal.md). */
const test = require("node:test");
const assert = require("node:assert/strict");
const { loadData } = require("../scripts/load-data.js");

const D = loadData();
const byId = (id) => [...D.BLOCKS.connectors, ...D.BLOCKS.phrasalVerbs].find((it) => it.id === id);
const fill = (it) => it.sentence.replace("___", it.answer);

test("Los 64 conectores y phrasal verbs llevan al menos una fuente oficial con enlace", () => {
  for (const it of [...D.BLOCKS.connectors, ...D.BLOCKS.phrasalVerbs]) {
    assert.ok(Array.isArray(it.ref) && it.ref.length, `${it.id} sin fuente`);
    for (const r of it.ref) {
      assert.match(r.url, /^https:\/\/(dictionary\.cambridge\.org|www\.oxfordlearnersdictionaries\.com)\//, it.id);
      if (r.level) assert.match(r.level, /^[ABC][12]$/, it.id);
    }
  }
});

test("Revisión: las opciones que también eran correctas ya no están", () => {
  const gone = { "CN-005": "Despite this", "CN-009": "for example,", "CN-013": "Actually", "CN-014": "however,",
    "CN-021": "In contrast", "CN-025": "actually", "PV-003": "take on", "PV-017": "step back" };
  for (const [id, opt] of Object.entries(gone)) assert.ok(!byId(id).options.includes(opt), `${id} aún tiene «${opt}»`);
  assert.ok(!byId("CN-029").options.includes("Moreover") && !byId("CN-029").options.includes("Furthermore,"));
});

test("Revisión: frases corregidas (gramatical con la respuesta y uso según el diccionario)", () => {
  assert.equal(fill(byId("CN-030")), "Some metrics are lagging indicators. Take turnover, for example: it only tells you what already happened.");
  assert.match(fill(byId("CN-022")), /didn't resist the change\. On the contrary, they embraced it/, "on the contrary tras una frase negativa");
  assert.match(fill(byId("CN-031")), /already saved a backup copy in case the server goes down/, "con «already», «if» ya no encaja");
  assert.match(fill(byId("PV-030")), /scale up the programme/, "scale up transitivo (Cambridge: scale something up)");
});

test("Revisión: niveles según el English Vocabulary Profile (Cambridge)", () => {
  for (const id of ["CN-012", "CN-013", "CN-016", "CN-017", "CN-020", "CN-022", "CN-025", "CN-028", "PV-024", "PV-027"]) assert.equal(byId(id).level, "b2", id);
  for (const id of ["PV-002", "PV-015", "PV-028"]) assert.equal(byId(id).level, "c1", id);
});
