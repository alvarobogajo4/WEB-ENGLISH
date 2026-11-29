/* Tests del Skills Lab: corrección offline (Answer), zona sugerida (Gym),
 * estado v6 y coherencia del contenido de las zonas. */
const test = require("node:test");
const assert = require("node:assert/strict");
const { Answer, Gym, State } = require("../js/core.js");
const { loadData } = require("../scripts/load-data.js");

test("Answer.accepts: ignora mayúsculas, puntuación y contracciones", () => {
  assert.equal(Answer.accepts("Will be announced.", ["will be announced"]), true);
  assert.equal(Answer.accepts("wasn't finished", ["was not finished"]), true);
  assert.equal(Answer.accepts("will be annouced", ["will be announced"]), true, "una errata en respuestas largas");
  assert.equal(Answer.accepts("are announced", ["will be announced"]), false);
  assert.equal(Answer.accepts("", ["will be announced"]), false);
  assert.equal(Answer.accepts("had", ["has"]), false, "en respuestas cortas no se perdonan erratas");
});

test("Answer.uses: verbo con terminaciones y partícula separable", () => {
  assert.equal(Answer.uses("We're cutting down on travel this year.", ["cut down on"]), true);
  assert.equal(Answer.uses("Let's put the meeting off until Friday.", ["put off"]), true);
  assert.equal(Answer.uses("She takes over next month.", ["take over"]), true);
  assert.equal(Answer.uses("Put it on the table, please.", ["put off"]), false);
  assert.equal(Answer.uses("However, the numbers improved.", ["however", "that said"]), true);
  assert.equal(Answer.uses("That said, I'd wait.", ["however", "that said"]), true);
  assert.equal(Answer.uses("", ["however"]), false);
});

test("Answer.evaluate y quality", () => {
  assert.deepEqual(Answer.evaluate("", { accepted: ["x y z"] }), { empty: true, exact: false, used: null });
  assert.deepEqual(Answer.evaluate("will be announced", { accepted: ["will be announced"] }), { empty: false, exact: true, used: null });
  assert.equal(Answer.evaluate("but it rained", { uses: ["although"] }).used, false);
  assert.equal(Answer.quality("ok"), 5);
  assert.equal(Answer.quality("almost"), 3);
  assert.equal(Answer.quality("wrong"), 1);
  assert.equal(Answer.quality("???"), 1);
});

test("Answer.feedback valida la respuesta del corrector", () => {
  assert.equal(Answer.feedback(null), null);
  assert.equal(Answer.feedback({ verdict: "great" }), null);
  const f = Answer.feedback({ verdict: "almost", corrected: " Fixed. ", why_es: "Porque sí", extra: 1 });
  assert.equal(f.verdict, "almost");
  assert.equal(f.corrected, "Fixed.");
  assert.equal(f.more_natural, "");
  assert.equal(f.used_target, true);
  assert.equal("extra" in f, false);
});

test("Gym.suggest: la zona más débil, sin repetir la de hoy", () => {
  const today = "2026-11-15";
  const zones = [
    { id: "a", ok: 9, total: 10, errors: 0, last: "2026-11-14" },
    { id: "b", ok: 4, total: 10, errors: 2, last: "2026-11-14" },
    { id: "c", ok: 0, total: 0, errors: 0, last: null }
  ];
  assert.equal(Gym.suggest(zones, today), "b");
  zones[1].last = today; // ya hecha hoy → pasa al final
  assert.equal(Gym.suggest(zones, today), "c");
  assert.equal(Gym.suggest([], today), null);
  // Empate: la primera de la lista.
  assert.equal(Gym.suggest([{ id: "x", ok: 0, total: 0 }, { id: "y", ok: 0, total: 0 }], today), "x");
});

test("State v6: gym.last se conserva y se limpia", () => {
  assert.deepEqual(State.fresh().gym, { last: {} });
  const s = State.normalize({ version: 5, items: {}, gym: { last: { connectors: "2026-11-14", bad: "ayer", "../x": "2026-11-14" } } });
  assert.equal(s.version, 8);
  assert.deepEqual(s.gym.last, { connectors: "2026-11-14" });
  assert.deepEqual(State.normalize({ items: {} }).gym, { last: {} });
});

test("Contenido del Skills Lab: cada zona tiene ítems y las respuestas modelo pasan la corrección offline", () => {
  const D = loadData();
  assert.ok(Array.isArray(D.GYM_ZONES) && D.GYM_ZONES.length === 4);
  for (const z of D.GYM_ZONES) {
    const list = D.BLOCKS[z.pool];
    assert.ok(list && list.length >= z.recognize + z.produce, `${z.id}: faltan ítems`);
    for (const it of list) {
      const t = it.task;
      if (t.accepted) for (const a of t.accepted) assert.ok(Answer.accepts(a, t.accepted), `${it.id}: ${a}`);
      if (t.uses) assert.ok(Answer.uses(t.model, t.uses), `${it.id}: la modelo no usa ${t.uses.join(" / ")}`);
    }
  }
});
