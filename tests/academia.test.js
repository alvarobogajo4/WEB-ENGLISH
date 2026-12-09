/* Academia (js/academia.js): temario, bloques de clase, guía de «Hoy», tests, refuerzo,
 * revisiones, listening real y guardado del progreso (js/core.js). */
const test = require("node:test");
const assert = require("node:assert/strict");
const { loadData } = require("../scripts/load-data.js");
const C = require("../js/core.js");
const S30 = require("../js/sesion30.js");
const A = require("../js/academia.js");

const D = loadData();
const TODAY = "2026-12-08";
const ctx = (items = {}) => ({ D, C, S30, view: { items, learned: {} }, today: TODAY, rnd: () => 0.42 });
const blank = () => C.State.blankAcademia();

test("Temario: 16 unidades en 2 etapas de 8, con ids u01…u16 y sus datos completos", () => {
  assert.equal(A.UNITS.length, 16);
  assert.deepEqual(A.STAGES.map((s) => s.units.length), [8, 8]);
  A.UNITS.forEach((u, i) => {
    assert.equal(u.id, `u${String(i + 1).padStart(2, "0")}`);
    assert.equal(u.n, i + 1);
    for (const k of ["title", "goal", "grammarLabel", "fnLabel"]) assert.ok(u[k], `${u.id} sin ${k}`);
    assert.ok(u.write.task && u.write.checks.length >= 3, `${u.id}: tarea de escritura`);
    assert.ok(D.BLOCKS.challenges.some((c) => c.id === u.challenge), `${u.id}: reto ${u.challenge} no existe`);
    if (u.uoe.text) assert.ok(D.BLOCKS.uoeTexts.some((t) => t.id === u.uoe.text), `${u.id}: texto ${u.uoe.text}`);
    for (const l of u.gloss) assert.ok(D.BLOCKS.listening.some((x) => x.id === l), `${u.id}: ${l}`);
  });
});

test("Temario: los temas de gramática y los filtros de vocabulario existen en el contenido", () => {
  const topics = new Set([...D.BLOCKS.grammar, ...D.BLOCKS.errorSpot, ...D.BLOCKS.wordOrder].map((it) => it.topic).concat(D.BLOCKS.transformations.map((it) => it.structure)));
  for (const u of A.UNITS) {
    for (const t of u.grammar) assert.ok(topics.has(t), `${u.id}: tema «${t}» sin ejercicios`);
    for (const [pool, field, values] of u.vocab) for (const v of values) assert.ok(D.BLOCKS[pool].some((it) => it[field] === v), `${u.id}: ${pool}.${field}=${v} vacío`);
    const m = A.material(D, u);
    assert.ok(m.grammar.length + m.uoe.length >= 4, `${u.id}: poca gramática`);
    assert.ok(m.vocab.length >= 5, `${u.id}: poco vocabulario`);
  }
});

test("Cada bloque de las 16 unidades se construye con ejercicios del contenido revisado", () => {
  const ids = new Set(Object.values(D.BLOCKS).flat().map((it) => it.id));
  for (const u of A.UNITS) for (const cls of ["A", "B", "C"]) for (const n of [1, 2, 3]) {
    const s = A.buildBlock(ctx(), u.id, cls, n);
    const body = s.steps.filter((x) => x.block === "main");
    assert.ok(body.length >= 1, `${u.id}.${cls}.${n} vacío`);
    assert.equal(s.steps[s.steps.length - 1].type, "close");
    assert.equal(s.key, `${u.id}.${cls}.${n}`);
    for (const st of body) if (st.srs) assert.ok(ids.has(st.srs), `${st.srs} no existe`);
    assert.equal(new Set(body.filter((x) => x.srs).map((x) => x.srs)).size, body.filter((x) => x.srs).length, `${u.id}.${cls}.${n}: ejercicio repetido`);
  }
});

test("Clase A, bloque 1: las 16 unidades traen su teoría, con fuentes de Cambridge, ejercicio corto y texto modelo", () => {
  for (const u of A.UNITS) {
    const th = A.buildBlock(ctx(), u.id, "A", 1).steps.filter((s) => s.type === "theory");
    assert.ok(th.length >= 2, u.id);
    for (const s of th) {
      const refs = Array.isArray(s.ref) ? s.ref : [s.ref];
      assert.ok(refs.length && refs.every((r) => /^https:\/\/dictionary\.cambridge\.org\/(grammar\/british-grammar|dictionary\/english)\//.test(r.url)), `${u.id}: ${s.title}`);
      assert.ok(s.points.length && s.examples.length, `${u.id}: ${s.title}`);
    }
    const T = D.THEORY[u.id];
    assert.ok(T.intro && T.produce && T.produce.task && T.produce.checks.length && T.produce.model && T.writeModel, `${u.id}: produce y texto modelo`);
  }
});

test("Unidades 3 a 15: cada tema de gramática tiene al menos 3 ejercicios propios", () => {
  for (const u of A.UNITS.filter((u) => u.n >= 3 && u.n <= 15)) {
    const m = A.material(D, u);
    for (const topic of u.grammar) assert.ok(m.grammar.filter((x) => x.it.topic === topic).length >= 3, `${u.id}: ${topic}`);
  }
});

test("Clase C: escribir, 1 minuto hablando con el reto de la unidad y listening real con la clave oficial", () => {
  const c1 = A.buildBlock(ctx(), "u01", "C", 1).steps.find((s) => s.type === "write");
  assert.ok(c1.model, "la unidad 1 tiene texto modelo");
  const c2 = A.buildBlock(ctx(), "u01", "C", 2).steps.find((s) => s.type === "speak");
  assert.equal(c2.secs, 60);
  assert.ok(c2.model && c2.phrases.length);
  const c3 = A.buildBlock(ctx(), "u01", "C", 3).steps.find((s) => s.type === "listen");
  assert.equal(c3.task.paper, "b2p2");
  assert.equal(c3.task.questions.length, 8);
  assert.match(c3.task.zip, /^https:\/\/www\.cambridgeenglish\.org\/Images\/178516-b2-first-sample-paper-2\.zip$/);
});

test("Listening real: las 16 partes tienen clave completa y numeración oficial", () => {
  const expect = { b2: { 1: [1, 8], 2: [9, 18], 3: [19, 23], 4: [24, 30] }, c1: { 1: [1, 6], 2: [7, 14], 3: [15, 20], 4: [21, 30] } };
  const used = new Set();
  for (const u of A.UNITS) {
    const t = A.listening(u.listen[0], u.listen[1]);
    used.add(t.id);
    const [a, z] = expect[t.paper.slice(0, 2)][t.part];
    assert.deepEqual(t.questions.map((q) => q.n), Array.from({ length: z - a + 1 }, (_, i) => a + i), t.id);
    if (t.choices) for (const q of t.questions) assert.ok(t.choices.includes(q.key), `${t.id} ${q.n}: ${q.key}`);
    assert.ok(t.audio.files.length >= 1);
  }
  assert.equal(used.size, 16, "cada unidad usa una parte distinta");
});

test("Listening real: la clave admite lo que va entre paréntesis como opcional", () => {
  assert.deepEqual(A.expandKey("(the/some) human(s)").sort(), ["human", "humans", "some human", "some humans", "the human", "the humans"]);
  assert.deepEqual(A.expandKey("sun(-)rise").sort(), ["sun-rise", "sunrise"]);
  const t = A.listening("b2p1", 2);
  const r = A.checkListening(t, { 9: "Name", 10: "chest.", 13: "the winter", 14: "humans", 11: "north" });
  assert.equal(r.ok, 4);
  assert.equal(r.total, 10);
  const abc = A.checkListening(A.listening("b2p2", 1), { 1: "C", 2: "a", 3: "B" });
  assert.equal(abc.ok, 2);
});

test("Guía de «Hoy»: empieza por la unidad 1, sigue bloque a bloque y después el test", () => {
  let ac = blank();
  assert.deepEqual([A.next(ac, TODAY).kind, A.next(ac, TODAY).unit, A.next(ac, TODAY).cls, A.next(ac, TODAY).n], ["clase", "u01", "A", 1]);
  for (const cls of ["A", "B", "C"]) for (const n of [1, 2, 3]) {
    const nx = A.next(ac, TODAY);
    assert.deepEqual([nx.cls, nx.n], [cls, n]);
    ac = A.finish(ac, { kind: "clase", key: A.blockKey("u01", cls, n), unit: "u01" }, [], TODAY).ac;
  }
  assert.equal(A.next(ac, TODAY).kind, "test");
  assert.equal(ac.start, TODAY);
});

test("Test: con menos del 70 % toca refuerzo y luego repetirlo; con el 70 % se pasa a la unidad 2", () => {
  let ac = blank();
  for (const cls of ["A", "B", "C"]) for (const n of [1, 2, 3]) ac.done[A.blockKey("u01", cls, n)] = TODAY;
  const res = (ok, ko) => [...Array(ok)].map((_, i) => ({ id: `G-0${10 + i}`, q: 5 })).concat([...Array(ko)].map((_, i) => ({ id: `ES-0${10 + i}`, q: 1 })));
  ac = A.finish(ac, { kind: "test", unit: "u01" }, res(6, 6), TODAY).ac;
  let nx = A.next(ac, TODAY);
  assert.equal(nx.kind, "refuerzo");
  assert.deepEqual(nx.failed, ["ES-010", "ES-011", "ES-012", "ES-013", "ES-014", "ES-015"]);
  ac = A.finish(ac, { kind: "refuerzo", unit: "u01" }, [], TODAY).ac;
  assert.equal(A.next(ac, TODAY).kind, "test");
  ac = A.finish(ac, { kind: "test", unit: "u01" }, res(5, 7), TODAY).ac;
  assert.equal(A.next(ac, TODAY).kind, "refuerzo", "otro suspenso el mismo día: otro refuerzo");
  ac = A.finish(ac, { kind: "refuerzo", unit: "u01" }, [], TODAY).ac;
  ac = A.finish(ac, { kind: "test", unit: "u01" }, res(9, 3), TODAY).ac;
  assert.equal(A.score(res(9, 3)).pct, 75);
  assert.ok(A.passed(ac, "u01"));
  nx = A.next(ac, TODAY);
  assert.deepEqual([nx.kind, nx.unit, nx.cls, nx.n], ["clase", "u02", "A", 1]);
});

test("Revisión mensual a las 4 semanas si hay alguna unidad aprobada; reenganche tras más de 7 días sin clase", () => {
  let ac = blank();
  ac.start = "2026-11-01";
  ac.done["u01.A.1"] = "2026-11-25";
  ac.tests.u01 = [{ date: "2026-11-27", pct: 80, failed: [] }];
  assert.equal(A.next(ac, "2026-11-28").kind, "clase", "27 días: aún no");
  assert.equal(A.next(ac, "2026-11-29").kind, "mensual", "28 días desde el inicio");
  ac = A.finish(ac, { kind: "mensual" }, [{ id: "G-001", q: 5 }], "2026-11-29").ac;
  assert.equal(A.next(ac, "2026-11-30").kind, "clase");
  assert.equal(A.next(ac, "2026-12-08").kind, "reenganche", "9 días sin clase");
  ac = A.finish(ac, { kind: "reenganche" }, [], "2026-12-08").ac;
  assert.equal(A.next(ac, "2026-12-08").kind, "clase");
});

test("Construcción de test, refuerzo, repaso de errores, revisión mensual y reenganche", () => {
  const t = A.buildTest(ctx(), "u01");
  assert.equal(t.steps.filter((s) => s.block === "main").length, A.N_TEST);
  assert.ok(t.steps.filter((s) => s.block === "main").every((s) => s.srs), "todo puntúa");
  assert.ok(t.steps.every((s) => !s.hintOptions), "sin pistas en el test");
  const r = A.buildRefuerzo(ctx(), "u01", ["G-057", "ES-044"]);
  assert.deepEqual(r.steps.slice(0, 2).map((s) => s.srs), ["G-057", "ES-044"]);
  const e = A.buildErrores(ctx(), ["G-057", "NOPE", "G-057", "ES-044"]);
  assert.deepEqual(e.steps.filter((s) => s.srs).map((s) => s.srs), ["G-057", "ES-044"], "repaso de errores: sin ids desconocidos ni repetidos");
  assert.equal(e.steps[e.steps.length - 1].type, "close");
  assert.equal(A.build(ctx(), { kind: "errores", ids: ["G-057"] }).kind, "errores");
  const before = { done: {}, tests: {} }, fin = A.finish(before, e, [{ id: "G-057", q: 1 }], "2026-12-09");
  assert.deepEqual(fin.ac.done, {}, "el repaso de errores no marca clases ni tests");
  const m = A.buildMonthly(ctx(), ["u01", "u02"]);
  assert.ok(m.steps.length > 10);
  const items = { "G-001": { ef: 2.5, reps: 1, interval: 1, due: "2026-12-01", seen: 1, correct: 1, lapses: 0, lastSeen: "2026-11-30" } };
  const re = A.buildReengage(ctx(items), "u01");
  assert.equal(re.steps[0].srs, "G-001", "primero lo que toca repasar");
});

test("Estado: la academia se normaliza, descarta lo que no tiene forma y no se pierde al fusionar dispositivos", () => {
  const st = C.State.normalize({ academia: { start: "2026-12-01", done: { "u01.A.1": "2026-12-01", "u99.A.1": "2026-12-01", "u01.D.1": "x" },
    tests: { u01: [{ date: "2026-12-02", pct: 140, failed: ["G-001", "<script>"] }] }, monthly: [{ date: "bad" }],
    speaking: { u01: { date: "2026-12-02", gv: 9, dm: 0, pr: 2, ic: "3" } }, writing: { u02: { date: "2026-12-02", text: "x".repeat(3000) } } } });
  const a = st.academia;
  assert.deepEqual(Object.keys(a.done), ["u01.A.1"]);
  assert.equal(a.tests.u01[0].pct, 100);
  assert.deepEqual(a.tests.u01[0].failed, ["G-001"]);
  assert.deepEqual(a.monthly, []);
  assert.deepEqual(a.speaking.u01, { date: "2026-12-02", gv: 3, dm: 1, pr: 2, ic: 3 });
  assert.equal(a.writing.u02.text.length, 1500);
  assert.deepEqual(C.State.normalize({}).academia, C.State.blankAcademia(), "un progreso antiguo recibe una academia vacía");

  const L = { academia: { start: "2026-12-03", done: { "u01.A.1": "2026-12-03" }, tests: { u01: [{ date: "2026-12-04", pct: 60, failed: [] }] } } };
  const R = { academia: { start: "2026-12-01", done: { "u01.A.1": "2026-12-01", "u01.A.2": "2026-12-02" }, tests: { u01: [{ date: "2026-12-04", pct: 60, failed: [], ref: true }, { date: "2026-12-05", pct: 80, failed: [] }] } } };
  const m = C.Merge.states(L, R).academia;
  assert.equal(m.start, "2026-12-01");
  assert.deepEqual(m.done, { "u01.A.1": "2026-12-01", "u01.A.2": "2026-12-02" });
  assert.equal(m.tests.u01.length, 2);
  assert.equal(m.tests.u01[0].ref, true);
});

test("Escucha del tema: las 16 unidades traen al menos un enlace real comprobado, y la clase C3 lo muestra", () => {
  const HOSTS = /^https:\/\/(www\.bbc\.co\.uk\/learningenglish|www\.abc\.net\.au\/education\/learn-english|elllo\.org|www\.ted\.com\/talks)\//;
  for (const u of A.UNITS) {
    const list = A.REAL[u.id];
    assert.ok(list && list.length, u.id);
    for (const r of list) {
      assert.match(r.url, HOSTS, `${u.id}: ${r.url}`);
      for (const k of ["site", "title", "voices", "has", "focus"]) assert.ok(r[k], `${u.id}: falta ${k}`);
    }
    const step = A.buildBlock(ctx(), u.id, "C", 3).steps.find((s) => s.type === "listen");
    assert.deepEqual(step.real, list, u.id);
  }
});
