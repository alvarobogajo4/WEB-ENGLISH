/* Tests del plan del día (/plan-del-dia): validación, estado v7, importación
 * en la app (solo añade) y script de publicación en modo prueba. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { Plan, State } = require("../js/core.js");

const gap = (over = {}) => ({
  id: "P-20261115-01", src: "connectors", fn: "contrast", level: "b2", domain: "everyday", why: "Usa siempre but.",
  sentence: "The hotel was lovely. ___, the service was slow.", answer: "That said", options: ["That said", "Despite", "Although", "Whereas"],
  meaningEs: "Dicho esto.", example: "It's great. That said, it's expensive.",
  task: { ask: "Une las ideas.", prompt: "The course was useful. It was long.", uses: ["that said", "however"], model: "The course was useful. That said, it was long." }, ...over
});
const kt = (over = {}) => ({
  id: "P-20261115-02", src: "transformations", structure: "Pasiva", level: "b2", domain: "operations", meaningEs: "Pasiva de futuro.",
  task: { prompt: "They will announce it.", key: "BE", frame: "It ___ tomorrow.", accepted: ["will be announced"], model: "It will be announced tomorrow." }, ...over
});
const file = (items, extra = {}) => ({ app: "english-20-minutes", format: 1, kind: "plan", fecha: "2026-11-15", tips: [{ titulo: "T", texto: "Texto", ejemplo: "Ex." }], topics: [{ tema: "Viajes", pregunta: "Tell me about a trip.", chunks: ["it turned out"] }], items, ...extra });

test("Plan.parse: acepta ejercicios válidos y descarta los rotos sin romper el plan", () => {
  const p = Plan.parse(file([gap(), kt(), gap({ id: "P-20261115-03", answer: "Nope" }), kt({ id: "P-20261115-04", task: { ...kt().task, model: "Otra cosa." } }), gap({ id: "mal" })]));
  assert.equal(p.items.length, 2);
  assert.equal(p.dropped, 3);
  assert.equal(p.tips.length, 1);
  assert.equal(p.topics[0].chunks[0], "it turned out");
  assert.throws(() => Plan.parse({ fecha: "2026-11-15" }), /vacío/);
  assert.throws(() => Plan.parse({ items: [gap()] }), /fecha/);
});

test("Plan: el modelo debe usar la expresión pedida", () => {
  assert.equal(Plan.cleanItem(gap({ task: { ...gap().task, model: "The course was useful but long." } })), null);
  assert.ok(Plan.cleanItem(gap()));
  assert.equal(Plan.cleanItem(gap({ domain: "marte" }), { everyday: {} }).domain, "everyday");
});

test("State v7: plan y ejercicios personales se conservan y se limpian", () => {
  const s = State.normalize({ items: {}, plan: { fecha: "2026-11-15", tips: [{ titulo: "a", texto: "b" }], topics: [] }, personal: [gap(), { basura: 1 }] });
  assert.equal(s.version, 8);
  assert.equal(s.plan.tips.length, 1);
  assert.equal(s.personal.length, 1);
  assert.deepEqual(State.normalize({ items: {} }).personal, []);
  assert.equal(State.normalize({ items: {} }).plan, null);
});

test("State.parseFile reconoce el plan y mergeItems solo añade", () => {
  const parsed = State.parseFile(JSON.stringify(file([gap()])));
  assert.equal(parsed.kind, "plan");
  const r1 = Plan.mergeItems([], parsed.plan.items);
  const r2 = Plan.mergeItems(r1.personal, parsed.plan.items);
  assert.equal(r1.added, 1);
  assert.equal(r2.added, 0);
});

test("plan.js publicar: numera los ids, valida y deja el archivo para la app", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "e20-plan-"));
  const env = { ...process.env, FLUIDEZ_DIR: dir, E20_BRIDGE_DIR: "" };
  const draft = path.join(dir, "plan-borrador.json");
  const run = () => execFileSync(process.execPath, [path.join(__dirname, "..", "scripts", "plan.js"), "publicar", draft], { env, encoding: "utf8", stdio: "pipe" });
  // Uno roto → no publica y explica por qué.
  fs.writeFileSync(draft, JSON.stringify({ tips: [], topics: [], items: [{ ...gap(), id: "" }, { ...kt(), id: "", task: { ...kt().task, accepted: [] } }] }));
  assert.throws(run, (e) => /accepted vacío/.test(String(e.stderr)));
  assert.equal(fs.readdirSync(dir).some((n) => n.startsWith("plan-para-app-")), false);
  // Corregido → publica con ids P-AAAAMMDD-NN.
  fs.writeFileSync(draft, JSON.stringify({ tips: [{ titulo: "T", texto: "x" }], topics: [], items: [{ ...gap(), id: "" }, { ...kt(), id: "" }] }));
  assert.match(run(), /2 ejercicios/);
  const out = fs.readdirSync(dir).find((n) => n.startsWith("plan-para-app-"));
  const data = JSON.parse(fs.readFileSync(path.join(dir, out), "utf8"));
  assert.equal(data.kind, "plan");
  assert.match(data.items[0].id, /^P-\d{8}-01$/);
  assert.match(data.items[1].id, /^P-\d{8}-02$/);
  assert.throws(run, (e) => /Ya hay un plan de hoy/.test(String(e.stderr)), "un plan por día");
});
