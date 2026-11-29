/* Prototipo de la sesión de 30 minutos (fase 1): construcción de la sesión,
 * notas SM-2 y estado separado del de la app. */
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../js/core.js");
const S = require("../js/sesion30.js");
const { loadData } = require("../scripts/load-data.js");

const D = loadData();
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const DAY = "2026-12-01";

test("Los 4 bloques suman 30 minutos y van en orden", () => {
  assert.deepEqual(S.BLOCKS.map((b) => b.key), ["learn", "practice", "review", "close"]);
  assert.equal(S.BLOCKS.reduce((a, b) => a + b.minutes, 0), 30);
});

test("Primera sesión: 3 chunks nuevos (conector, phrasal verb, expresión) con tarjeta, reconocer y producir", () => {
  const s = S.build(D, null, DAY, C, seeded());
  const learn = s.steps.filter((x) => x.block === "learn");
  assert.equal(s.learnIds.length, 3);
  assert.deepEqual(learn.filter((x) => x.type === "card").map((x) => x.chunk.pool), ["connectors", "phrasalVerbs", "idioms"]);
  assert.equal(learn.filter((x) => x.type === "choose").length, 3);
  assert.equal(learn.filter((x) => x.type === "produce").length, 3);
  for (const c of learn.filter((x) => x.type === "card")) assert.equal(c.chunk.level, "b2", "se empieza por B2");
});

test("Practica: 10 ejercicios de al menos 5 formatos; Repasa: 6 escritos; cierre con los 3 chunks", () => {
  const s = S.build(D, null, DAY, C, seeded());
  const practice = s.steps.filter((x) => x.block === "practice");
  assert.equal(practice.length, S.N_PRACTICE);
  const types = new Set(practice.map((x) => x.type));
  for (const t of ["fn", "gapType", "spot", "order"]) assert.ok(types.has(t), `falta el formato ${t}`);
  const review = s.steps.filter((x) => x.block === "review");
  assert.equal(review.length, S.N_REVIEW);
  assert.ok(review.every((x) => x.type === "gapType"), "el repaso es escrito, sin opciones delante");
  const close = s.steps[s.steps.length - 1];
  assert.equal(close.type, "close");
  assert.deepEqual(close.carry.map((c) => c.id), s.learnIds);
});

test("Ningún ítem se repite dentro de la misma sesión salvo la terna del chunk nuevo", () => {
  const s = S.build(D, null, DAY, C, seeded(3));
  const outsideLearn = s.steps.filter((x) => x.block !== "learn" && x.srs).map((x) => x.srs);
  const learnIds = new Set(s.learnIds);
  const repeated = outsideLearn.filter((id, i) => outsideLearn.indexOf(id) !== i);
  assert.deepEqual(repeated, []);
  assert.ok(outsideLearn.filter((id) => learnIds.has(id)).length <= 3, "en Practica, cada chunk de hoy sale como mucho una vez");
});

test("Todos los ejercicios son resolubles con su propio contenido", () => {
  for (let seed = 1; seed < 30; seed++) {
    for (const x of S.build(D, null, DAY, C, seeded(seed)).steps) {
      if (x.type === "choose" || x.type === "fn") assert.ok(x.options.includes(x.answer), `${x.srs}: la respuesta está en las opciones`);
      if (x.type === "gapType") assert.ok(C.Answer.accepts(x.answer, x.accepted), `${x.srs}: la respuesta se acepta`);
      if (x.type === "produce") assert.ok(C.Answer.uses(x.model, x.uses), `${x.srs}: el modelo usa el chunk`);
      if (x.type === "spot") assert.ok(C.Train.spotIndex(x.sentence, x.wrong) >= 0, `${x.srs}: la palabra errónea está una vez`);
      if (x.type === "fn") assert.equal(x.options.length, 4);
    }
  }
});

test("Notas SM-2: a la primera 5, con pista 3, fallo 1, autoevaluación ok/almost/wrong", () => {
  assert.equal(S.quality({ correct: true }), 5);
  assert.equal(S.quality({ correct: true, hinted: true }), 3);
  assert.equal(S.quality({ correct: false }), 1);
  assert.equal(S.quality({ verdict: "ok" }), 5);
  assert.equal(S.quality({ verdict: "almost" }), 3);
  assert.equal(S.quality({ verdict: "wrong" }), 1);
});

test("Al terminar, los chunks quedan aprendidos y al día siguiente salen 3 nuevos distintos", () => {
  const s1 = S.build(D, null, DAY, C, seeded());
  let st = S.blank();
  for (const x of s1.steps) if (x.srs) st = S.record(st, x.srs, 5, DAY, C);
  st = S.finish(st, s1, s1.steps.map((x) => ({ q: x.srs ? 5 : null, secs: 10 })), DAY);
  assert.deepEqual(Object.keys(st.learned).sort(), [...s1.learnIds].sort());
  assert.equal(st.sessions.length, 1);
  assert.equal(st.sessions[0].ok, st.sessions[0].total);

  const s2 = S.build(D, st, C.Util.addDays(DAY, 1), C, seeded(9));
  assert.equal(s2.learnIds.length, 3);
  assert.ok(s2.learnIds.every((id) => !s1.learnIds.includes(id)), "los chunks de ayer no vuelven como nuevos");
  // Los de ayer vencen hoy (intervalo 1 día) y salen en Practica o Repasa.
  const later = s2.steps.filter((x) => x.block !== "learn").map((x) => x.srs);
  assert.ok(s1.learnIds.some((id) => later.includes(id)), "lo de ayer vuelve en la práctica o el repaso");
});

test("Repetir la sesión el mismo día no gasta chunks nuevos", () => {
  const s1 = S.build(D, null, DAY, C, seeded());
  const st = S.finish(S.blank(), s1, [], DAY);
  const again = S.build(D, st, DAY, C, seeded(2));
  assert.deepEqual([...again.learnIds].sort(), [...s1.learnIds].sort());
});

test("El estado del prototipo se normaliza: un valor dañado no rompe la sesión", () => {
  for (const raw of [null, 42, "x", { items: 3, learned: [], sessions: "no" }]) {
    const st = S.normalize(raw);
    assert.deepEqual(st.items, {});
    assert.deepEqual(st.learned, {});
    assert.ok(Array.isArray(st.sessions));
    assert.doesNotThrow(() => S.build(D, raw, DAY, C, seeded()));
  }
});

test("Migración: un progreso v7 pasa a v8 con «hoy» vacío y sin perder nada; los datos raros se descartan", () => {
  const old = { version: 7, streak: { current: 3, best: 9, lastDate: "2026-11-20" },
    items: { "G-001": { ef: 2.4, reps: 2, interval: 6, due: "2026-12-01", seen: 3, correct: 3, lapses: 0, lastSeen: "2026-11-25" } },
    custom: [{ id: "U-1", en: "pick your brain", es: "consultar", example: "" }], sessions: [] };
  const st = C.State.normalize(old);
  assert.equal(st.version, 8);
  assert.deepEqual(st.hoy, { learned: {}, sessions: [], speakAloud: false, notes: [], used: {}, logs: [], focus: "mix", topicLast: {} });
  assert.equal(st.items["G-001"].reps, 2);
  assert.equal(st.streak.best, 9);
  assert.equal(st.custom.length, 1);

  const raw = { ...old, hoy: { learned: { "CN-001": "2026-11-29", "x y": "2026-11-29", "PV-001": "ayer" },
    sessions: [{ date: "2026-11-29", total: 22, ok: 18, first: 12, secs: 1700 }, { date: "mal" }, 7], speakAloud: "sí" } };
  const h = C.State.normalize(raw).hoy;
  assert.deepEqual(h.learned, { "CN-001": "2026-11-29" });
  assert.equal(h.sessions.length, 1);
  assert.equal(h.speakAloud, false);
  // Ida y vuelta: exportar e importar conserva «hoy».
  const back = C.State.fromImport(JSON.stringify(C.State.toExport(C.State.normalize(raw))));
  assert.deepEqual(back.hoy, h);
});

/* ---------------------------------------------------------------- Apunte rápido */
const ids = () => { let n = 0; return () => `N-t${++n}`; };
const HOY = () => C.State.normalize({ hoy: { learned: { "CN-001": "2026-11-28", "PV-001": "2026-11-28" } } }).hoy;

test("Apunte: marca los chunks usados (solo los aprendidos), guarda lo que no salió y devuelve las palabras", () => {
  const { hoy, words } = S.applyLog(HOY(), {
    where: "reunion", used: ["CN-001", "CN-001", "XX-999"],
    notes: [{ es: "quería decir que lo pospongamos", en: "let's put it off" }, { es: "  ", en: "" }, { es: "no me salió «a corto plazo»", en: "" }],
    words: [{ en: "touch base", es: "hablar brevemente" }, { en: "ballpark", es: "" }]
  }, DAY, ids());
  assert.deepEqual(hoy.used, { "CN-001": [DAY] });
  assert.equal(hoy.notes.length, 2, "las notas vacías se descartan");
  assert.deepEqual(hoy.notes.map((n) => n.where), ["reunion", "reunion"]);
  assert.deepEqual(words, [{ en: "touch base", es: "hablar brevemente" }], "una palabra sin significado no entra");
  assert.deepEqual(hoy.logs, [{ date: DAY, where: "reunion", used: 1, notes: 2, words: 1 }]);
  assert.equal(S.pendingNotes(hoy).length, 1);
  assert.equal(S.usedCount(hoy), 1);
  // Sobrevive a la normalización del estado (lo que se guarda y va a la nube).
  const again = C.State.normalize({ hoy }).hoy;
  assert.deepEqual(again.notes, hoy.notes);
  assert.deepEqual(again.used, hoy.used);
});

test("Apunte: usar el mismo chunk otro día suma la fecha; un sitio desconocido cuenta como «otra»", () => {
  let { hoy } = S.applyLog(HOY(), { where: "clase", used: ["PV-001"] }, DAY, ids());
  ({ hoy } = S.applyLog(hoy, { where: "bar", used: ["PV-001"] }, C.Util.addDays(DAY, 2), ids()));
  assert.deepEqual(hoy.used["PV-001"], [DAY, C.Util.addDays(DAY, 2)]);
  assert.equal(hoy.logs[1].where, "otra");
});

test("Apunte: completar un pendiente le pone la versión en inglés y no toca los demás", () => {
  const { hoy } = S.applyLog(HOY(), { where: "clase", notes: [{ es: "a corto plazo", en: "" }, { es: "x", en: "y" }] }, DAY, ids());
  assert.equal(hoy.logs.length, 1);
  assert.equal(S.applyLog(hoy, { where: "clase" }, DAY, ids()).hoy.logs.length, 1, "un apunte vacío no se registra");
  const pending = S.pendingNotes(hoy)[0];
  const done = S.completeNotes(hoy, { [pending.id]: "in the short term", "N-t2": "otra cosa" });
  assert.equal(done.notes[0].en, "in the short term");
  assert.equal(done.notes[1].en, "y", "un apunte ya completo no se cambia");
  assert.equal(S.pendingNotes(done).length, 0);
});

test("Repasa: entran primero tus apuntes (con versión en inglés) y tus palabras; los pendientes no", () => {
  const view = {
    items: {}, learned: {}, sessions: [], speakAloud: false,
    notes: [
      { id: "N-a", date: "2026-11-28", where: "clase", es: "a corto plazo", en: "in the short term" },
      { id: "N-b", date: "2026-11-28", where: "clase", es: "pendiente", en: "" }
    ],
    custom: [{ id: "U-1", en: "touch base", es: "hablar brevemente", example: "" }]
  };
  const review = S.build(D, view, DAY, C, seeded()).steps.filter((x) => x.block === "review");
  assert.equal(review.length, S.N_REVIEW);
  assert.deepEqual(review.slice(0, 2).map((x) => [x.type, x.srs]), [["recall", "N-a"], ["recall", "U-1"]]);
  assert.ok(!review.some((x) => x.srs === "N-b"));
  assert.ok(C.Answer.accepts("In the short-term", review[0].accepted) || C.Answer.accepts("in the short term", review[0].accepted));
  // Con el repaso aún lejos, ya no salen.
  view.items = { "N-a": { ...C.SRS.blank(), reps: 1, interval: 6, due: "2026-12-20" }, "U-1": { ...C.SRS.blank(), reps: 1, interval: 6, due: "2026-12-20" } };
  const later = S.build(D, view, DAY, C, seeded()).steps.filter((x) => x.block === "review");
  assert.ok(!later.some((x) => x.type === "recall"));
});

/* ---------------------------------------------------------------- Foco y «Practica por tema» */
test("Foco: conectores = 3 conectores nuevos; phrasal = 3 phrasal verbs; mezcla = uno de cada", () => {
  const pools = (focus) => S.build(D, { focus }, DAY, C, seeded()).steps.filter((x) => x.type === "card").map((x) => x.chunk.pool);
  assert.deepEqual(pools("connectors"), ["connectors", "connectors", "connectors"]);
  assert.deepEqual(pools("phrasal"), ["phrasalVerbs", "phrasalVerbs", "phrasalVerbs"]);
  assert.deepEqual(pools("mix"), ["connectors", "phrasalVerbs", "idioms"]);
  assert.deepEqual(pools("raro"), ["connectors", "phrasalVerbs", "idioms"], "un foco desconocido es «Mezcla»");
});

test("Foco: gramática y Use of English llenan Practica con lo suyo", () => {
  const prac = (focus) => S.build(D, { focus }, DAY, C, seeded()).steps.filter((x) => x.block === "practice");
  const g = prac("grammar"), u = prac("uoe");
  assert.equal(g.length, S.N_PRACTICE);
  assert.ok(g.filter((x) => ["grammar", "errorSpot", "wordOrder"].includes(x.pool)).length >= 7);
  assert.ok(u.filter((x) => ["collocations", "openCloze", "wordFormation", "transformations"].includes(x.pool)).length >= 7);
  for (const pool of ["openCloze", "wordFormation"]) assert.ok(u.some((x) => x.pool === pool), `el foco Use of English incluye ${pool}`);
  assert.ok(u.some((x) => x.pool === "collocations" && x.type === "choose"), "la parte 1 es de opción múltiple, como en el examen");
});

test("Practica por tema: cada tema da una tanda de 8 ejercicios resolubles y un cierre", () => {
  for (const t of S.TOPICS) {
    const s = S.buildTopic(D, null, DAY, C, t.id, null, seeded());
    assert.equal(s.kind, "topic");
    const ex = s.steps.filter((x) => x.block === "topic");
    assert.equal(ex.length, S.TOPIC_N, t.id);
    assert.equal(s.steps[s.steps.length - 1].type, "close");
    for (const x of ex) {
      if (x.options) assert.ok(x.options.includes(x.answer), `${x.srs}: respuesta en las opciones`);
      if (x.accepted) assert.ok(C.Answer.accepts(x.answer, x.accepted), `${x.srs}: respuesta aceptada`);
    }
  }
});

test("Practica por tema: subtemas (función del conector, tema de gramática, partes de Use of English)", () => {
  const fns = S.topicSubs(D, "connectors");
  assert.ok(fns.some((x) => x.label === "Contraste"));
  const contrast = S.buildTopic(D, null, DAY, C, "connectors", "contrast", seeded()).steps.filter((x) => x.srs);
  assert.ok(contrast.every((x) => D.BLOCKS.connectors.find((it) => it.id === x.srs).fn === "contrast"));
  const parts = S.topicSubs(D, "uoe");
  assert.deepEqual(parts.map((p) => p.key), ["p1", "p2", "p3", "txt", "p4"]);
  assert.ok(parts.find((p) => p.key === "p4").n >= 30, "parte 4 = transformaciones");
  const p4 = S.buildTopic(D, null, DAY, C, "uoe", "p4", seeded()).steps.filter((x) => x.srs);
  assert.ok(p4.every((x) => x.pool === "transformations"));
  assert.equal(S.buildTopic(D, null, DAY, C, "nada", null, seeded()), null);
});

test("Practica por tema: lo nuevo se reconoce con opciones y lo ya visto se produce", () => {
  const it = D.BLOCKS.connectors[0];
  assert.equal(S.exFor("connectors", it, { items: {} }, D, seeded()).type, "choose");
  const seenTypes = [1, 2, 3].map((n) => S.exFor("connectors", it, { items: { [it.id]: { seen: n } } }, D, seeded()).type);
  assert.deepEqual(seenTypes.sort(), ["fn", "gapType", "produce"]);
});
