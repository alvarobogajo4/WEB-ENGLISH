/* B2 sólido (js/b2.js): unidades, lecciones, test, guía de «Hoy» y guardado de lecciones. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { loadData } = require("../scripts/load-data.js");
const C = require("../js/core.js");
const S30 = require("../js/sesion30.js");
const A = require("../js/academia.js");
const B2 = require("../js/b2.js");

const D = loadData();
const TODAY = "2026-12-09";
const ctx = (items = {}) => ({ D, C, S30, view: { items, learned: {} }, today: TODAY, rnd: () => 0.42 });
const blank = () => C.State.blankAcademia();

test("Temario B2: 14 unidades b01…b14; la 1 está lista con su camino de lecciones", () => {
  assert.equal(B2.UNITS.length, 14);
  B2.UNITS.forEach((u, i) => { assert.equal(u.id, `b${String(i + 1).padStart(2, "0")}`); assert.ok(u.title && u.grammarLabel, u.id); });
  const u = B2.unitById("b01");
  assert.ok(u.ready);
  assert.deepEqual(u.lessons.map((l) => l.type), ["gram", "voc", "gram", "frases", "gram", "voc", "gram", "uoe", "listen", "usalo"]);
  for (const l of u.lessons) if (l.ficha) assert.ok(D.FICHAS[l.ficha], `falta la ficha ${l.ficha}`);
});

test("Fichas: forma, usos con ejemplos, error típico y fuentes oficiales (Cambridge y British Council)", () => {
  for (const [k, F] of Object.entries(D.FICHAS)) {
    assert.ok(F.title && F.lead, k);
    assert.ok(F.form.length >= 2 && F.uses.length >= 2, k);
    for (const u of F.uses) assert.ok(u.t && u.ex.length >= 1 && u.ex.every((e) => e.en && e.es), `${k}: uso sin ejemplos`);
    assert.ok(F.warn.wrong && F.warn.right && F.warn.why, k);
    for (const r of F.ref) assert.match(r.url, /^https:\/\/dictionary\.cambridge\.org\/grammar\/british-grammar\//, k);
    assert.match(F.bc.url, /^https:\/\/learnenglish\.britishcouncil\.org\/free-resources\/grammar\/b1-b2\//, k);
  }
});

test("Cada lección de gramática: calentamiento, ficha, práctica y «vuelve a probar» con las mismas 3", () => {
  const u = B2.unitById("b01");
  for (const l of u.lessons.filter((x) => x.type === "gram")) {
    const s = B2.buildLesson(ctx(), "b01", l.key);
    assert.equal(s.kind, "leccion"); assert.equal(s.key, `b01.${l.key}`);
    const by = (b) => s.steps.filter((x) => x.block === b);
    assert.equal(by("warm").length, 3, l.key);
    assert.equal(by("learn")[0].type, "ficha", l.key);
    assert.ok(by("learn").length >= 6, `${l.key}: poca práctica`);
    assert.deepEqual(by("final").map((x) => x.srs), by("warm").map((x) => x.srs), l.key);
    assert.ok(by("final").every((x) => x.type === "gapType" && !x.hintOptions), `${l.key}: el final es sin pistas`);
    assert.equal(s.steps[s.steps.length - 1].type, "close");
    for (const b of new Set(s.steps.map((x) => x.block))) assert.ok(s.blocks.some((m) => m.key === b), `${l.key}: bloque ${b} sin meta`);
  }
});

test("El resto de lecciones y el test de la unidad 1 se construyen con contenido real", () => {
  for (const l of B2.unitById("b01").lessons) {
    const s = B2.buildLesson(ctx(), "b01", l.key);
    assert.ok(s && s.steps.length >= 2, l.key);
  }
  const voc = B2.buildLesson(ctx(), "b01", "voc1");
  assert.equal(voc.learnIds.length, 6);
  const t = B2.build(ctx(), { kind: "test", unit: "b01" });
  assert.equal(t.kind, "test"); assert.equal(t.steps.filter((x) => x.block === "main").length, 12);
  assert.equal(B2.build(ctx(), { kind: "test", unit: "b03" }), null, "una unidad en preparación no tiene test");
  // El programa anterior se sigue construyendo igual.
  assert.equal(B2.build(ctx(), { kind: "clase", unit: "u01", cls: "A", n: 2 }).kind, "clase");
});

test("Guía: primero las lecciones en orden, después el test; refuerzo si suspendes", () => {
  let ac = blank();
  let n = B2.next(ac, TODAY);
  assert.deepEqual([n.kind, n.unit, n.lesson], ["leccion", "b01", "pp"]);
  for (const l of B2.unitById("b01").lessons) {
    const s = B2.buildLesson(ctx(), "b01", l.key);
    ac = B2.finish(ac, s, [], TODAY).ac;
  }
  assert.equal(Object.keys(ac.lessons).length, 10);
  n = B2.next(ac, TODAY);
  assert.deepEqual([n.kind, n.unit], ["test", "b01"]);
  const t = B2.build(ctx(), n);
  ac = B2.finish(ac, t, t.steps.filter((x) => x.srs).map((x) => ({ id: x.srs, q: 1 })), TODAY).ac;
  assert.equal(B2.next(ac, TODAY).kind, "refuerzo");
  ac = B2.finish(ac, t, t.steps.filter((x) => x.srs).map((x) => ({ id: x.srs, q: 5 })), TODAY).ac;
  n = B2.next(ac, TODAY);
  assert.deepEqual([n.kind, n.unit, n.lesson], ["leccion", "b02", "pp"]);
  // Unidad 2 completa y aprobada: la 3 aún no está lista.
  for (const l of B2.unitById("b02").lessons) ac = B2.finish(ac, B2.buildLesson(ctx(), "b02", l.key), [], TODAY).ac;
  n = B2.next(ac, TODAY);
  assert.deepEqual([n.kind, n.unit], ["test", "b02"]);
  const t2 = B2.build(ctx(), n);
  ac = B2.finish(ac, t2, t2.steps.filter((x) => x.srs).map((x) => ({ id: x.srs, q: 5 })), TODAY).ac;
  n = B2.next(ac, TODAY);
  assert.deepEqual([n.kind, n.unit], ["pronto", "b03"]);
});

test("Reenganche y revisión mensual del programa B2", () => {
  const ac = { ...blank(), start: "2026-11-01", lessons: { "b01.pp": "2026-11-20" } };
  const n = B2.next(ac, TODAY);
  assert.equal(n.kind, "reenganche"); assert.ok(n.b2);
  assert.equal(B2.build(ctx(), n).kind, "reenganche");
  const passed = { ...blank(), start: "2026-10-01", lessons: { "b01.usalo": "2026-12-08" }, tests: { b01: [{ date: "2026-12-08", pct: 90, failed: [] }] } };
  const m = B2.next(passed, TODAY);
  assert.deepEqual([m.kind, m.units], ["mensual", ["b01"]]);
  assert.ok(B2.build(ctx(), m).steps.length > 5);
});

test("Estado: las lecciones y las unidades B2 se guardan, se validan y se fusionan sin perder nada", () => {
  const raw = { lessons: { "b01.pp": "2026-12-01", "b01.voc1": "2026-12-02", "x.pp": "2026-12-01", "b01.pp2": "nope" }, tests: { b01: [{ date: "2026-12-03", pct: 80 }], b99: [{ date: "2026-12-03", pct: 80 }] }, writing: { b01: { date: "2026-12-03", text: "Hi" } } };
  const a = C.State.normalizeAcademia(raw);
  assert.deepEqual(a.lessons, { "b01.pp": "2026-12-01", "b01.voc1": "2026-12-02" });
  assert.deepEqual(Object.keys(a.tests), ["b01"]);
  assert.equal(a.writing.b01.text, "Hi");
  const L = { ...blank(), lessons: { "b01.pp": "2026-12-05" } }, R = { ...blank(), lessons: { "b01.pp": "2026-12-01", "b01.adv": "2026-12-04" } };
  assert.deepEqual(C.Merge.academia(L, R).lessons, { "b01.pp": "2026-12-01", "b01.adv": "2026-12-04" });
  // Un estado antiguo (sin lessons) sigue siendo válido y conserva lo hecho.
  const old = C.State.normalizeAcademia({ done: { "u01.A.1": "2026-11-01" } });
  assert.deepEqual(old.lessons, {}); assert.equal(old.done["u01.A.1"], "2026-11-01");
});

test("¿Está bien dicha?: frase completa con la respuesta o con una opción incorrecta del mismo ejercicio", () => {
  const it = D.BLOCKS.grammar.find((x) => x.id === "G-173");
  const yes = B2.judgeStep(it, () => 0.1), no = B2.judgeStep(it, () => 0.9);
  assert.equal(yes.type, "judge"); assert.equal(yes.srs, "G-173"); assert.equal(yes.pool, "grammar");
  assert.ok(yes.isRight); assert.equal(yes.shown, yes.correct); assert.ok(!yes.shown.includes("___"));
  assert.ok(!no.isRight); assert.notEqual(no.shown, no.correct);
  assert.ok(it.options.includes(no.used) && no.used !== it.answer);
  assert.equal(no.parts.join(it.answer), no.correct);
  // Cada lección de gramática lleva al menos uno, en el bloque de práctica.
  for (const l of B2.unitById("b01").lessons.filter((x) => x.type === "gram")) {
    const s = B2.buildLesson(ctx(), "b01", l.key);
    const j = s.steps.filter((x) => x.type === "judge");
    assert.ok(j.length >= 1, l.key); assert.ok(j.every((x) => x.block === "learn"), l.key);
    const ids = s.steps.filter((x) => x.block === "learn" && x.srs).map((x) => x.srs);
    assert.equal(new Set(ids).size, ids.length, `${l.key}: ejercicio repetido en la práctica`);
  }
});

test("Empareja: las palabras de cada lección de vocabulario con su equivalente corto (term y gloss)", () => {
  for (const l of B2.unitById("b01").lessons.filter((x) => x.type === "voc")) {
    for (const id of l.ids) {
      const it = D.BLOCKS.everydayVocab.find((x) => x.id === id);
      assert.ok(it.term && it.gloss, `${id} sin term o gloss`);
      assert.ok(it.gloss.length <= 26, `${id}: gloss demasiado largo para una pareja`);
    }
    const s = B2.buildLesson(ctx(), "b01", l.key);
    const m = s.steps.find((x) => x.type === "match");
    assert.ok(m && m.block === "final", l.key);
    assert.equal(m.pairs.length, l.ids.length);
    assert.ok(m.pairs.every((p) => p.pool === "everydayVocab"));
    assert.deepEqual([...m.en].sort(), m.pairs.map((_, i) => i));
    assert.deepEqual([...m.es].sort(), m.pairs.map((_, i) => i));
    assert.equal(new Set(m.pairs.map((p) => p.es)).size, m.pairs.length, "dos significados iguales");
  }
});

test("Unidad 2 «Contar una incidencia»: lecciones, fichas y vocabulario de varias áreas con fuentes", () => {
  const u = B2.unitById("b02");
  assert.ok(u.ready);
  assert.deepEqual(u.lessons.map((l) => l.type), ["gram", "voc", "gram", "frases", "voc", "uoe", "listen", "usalo"]);
  for (const l of u.lessons) {
    const s = B2.buildLesson(ctx(), "b02", l.key);
    assert.ok(s && s.steps.length >= 2, l.key);
    if (l.type === "gram") {
      assert.ok(D.FICHAS[l.ficha], l.ficha);
      assert.ok(s.steps.filter((x) => x.srs).length >= 12, `${l.key}: poca práctica`);
    }
  }
  // Vocabulario de sistemas, proyectos, finanzas y clientes, cada palabra con su entrada de Cambridge.
  const ids = u.lessons.filter((l) => l.type === "voc").flatMap((l) => l.ids);
  const items = ids.map((id) => D.BLOCKS.everydayVocab.find((x) => x.id === id));
  assert.ok(items.every((it) => it && it.term && it.gloss && it.ref.some((r) => /dictionary\.cambridge\.org\/dictionary\/english\//.test(r.url))));
  assert.ok(new Set(items.map((it) => it.domain)).size >= 3, "debería mezclar áreas");
  assert.ok(D.BLOCKS.challenges.find((c) => c.id === "B4-038"));
  assert.equal(B2.buildTest(ctx(), "b02").steps.filter((x) => x.srs).length, 12);
});
