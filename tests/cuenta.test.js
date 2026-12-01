/* Cuenta y sincronización: fusión de dos progresos (móvil + tablet) y registro de «Mi progreso». */
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../js/core.js");
const { Merge, Progress, State, SRS } = C;

const rec = (lastSeen, seen = 1, reps = 1) => ({ ...SRS.blank(), lastSeen, seen, correct: seen, reps, interval: 1, due: lastSeen });

test("Fusión: se queda con el repaso más reciente de cada ítem y no pierde ninguno", () => {
  const phone = { items: { "CN-001": rec("2026-12-01", 3), "G-001": rec("2026-11-20") } };
  const tablet = { items: { "CN-001": rec("2026-11-28", 5), "PV-001": rec("2026-12-01") } };
  const m = Merge.states(phone, tablet);
  assert.equal(m.items["CN-001"].lastSeen, "2026-12-01", "el más reciente gana");
  assert.ok(m.items["G-001"] && m.items["PV-001"], "lo que solo está en uno se conserva");
  assert.equal(m.version, State.VERSION);
});

test("Fusión: une sesiones, banco, apuntes y chunks sin duplicar", () => {
  const a = { sessions: [{ date: "2026-11-29", ts: 1, score: {} }], custom: [{ id: "U-1", en: "touch base", es: "hablar", example: "" }],
    hoy: { learned: { "CN-001": "2026-11-29" }, sessions: [{ date: "2026-11-29", total: 20, ok: 15, first: 10, secs: 1700 }],
      notes: [{ id: "N-a", date: "2026-11-29", where: "clase", es: "a corto plazo", en: "" }], used: { "CN-001": ["2026-11-29"] } } };
  const b = { sessions: [{ date: "2026-11-29", ts: 1, score: {} }, { date: "2026-11-30", ts: 2, score: {} }],
    custom: [{ id: "U-9", en: "Touch base", es: "hablar", example: "" }, { id: "U-2", en: "ballpark", es: "aprox.", example: "" }],
    hoy: { learned: { "CN-001": "2026-11-30", "PV-001": "2026-11-30" }, sessions: [{ date: "2026-11-30", total: 20, ok: 18, first: 12, secs: 1600 }],
      notes: [{ id: "N-a", date: "2026-11-29", where: "clase", es: "a corto plazo", en: "in the short term" }], used: { "CN-001": ["2026-11-30"] } } };
  const m = Merge.states(a, b);
  assert.equal(m.sessions.length, 2);
  assert.deepEqual(m.custom.map((w) => w.en), ["touch base", "ballpark"], "la misma palabra no se duplica");
  assert.equal(m.hoy.learned["CN-001"], "2026-11-29", "se conserva la fecha en que se aprendió por primera vez");
  assert.ok(m.hoy.learned["PV-001"]);
  assert.equal(m.hoy.sessions.length, 2);
  assert.equal(m.hoy.notes.length, 1);
  assert.equal(m.hoy.notes[0].en, "in the short term", "un apunte completado gana al pendiente");
  assert.deepEqual(m.hoy.used["CN-001"], ["2026-11-29", "2026-11-30"]);
});

test("Fusión: la racha se recalcula con los días de sesión de los dos dispositivos", () => {
  const phone = { streak: { current: 1, best: 4, lastDate: "2026-11-29" }, hoy: { sessions: [{ date: "2026-11-29", total: 1, ok: 1, first: 1, secs: 1 }] } };
  const tablet = { streak: { current: 1, best: 2, lastDate: "2026-11-30" }, hoy: { sessions: [{ date: "2026-11-30", total: 1, ok: 1, first: 1, secs: 1 }] } };
  const m = Merge.states(phone, tablet);
  assert.deepEqual(m.streak, { current: 2, best: 4, lastDate: "2026-11-30" });
});

test("Fusión: los ajustes son los de este dispositivo; fusionar dos veces da lo mismo", () => {
  const a = { settings: { voice: "en-AU", level: "b2" }, hoy: { focus: "connectors" } };
  const b = { settings: { voice: "en-US", level: "c1" }, hoy: { focus: "grammar" } };
  const m = Merge.states(a, b);
  assert.equal(m.settings.voice, "en-AU");
  assert.equal(m.hoy.focus, "connectors");
  assert.ok(Merge.same(Merge.states(m, b), m), "volver a fusionar con lo mismo no cambia nada");
});

test("Mi progreso: registro diario por tipo, tendencia y semanas", () => {
  let d = {};
  for (let i = 0; i < 10; i++) d = Progress.add(d, "connectors", i < 5, "2026-11-10");
  for (let i = 0; i < 10; i++) d = Progress.add(d, "connectors", i < 9, "2026-11-30");
  d = Progress.add(d, "errorSpot", true, "2026-11-30");
  assert.deepEqual(d["2026-11-30"].connectors, [9, 10]);
  assert.deepEqual(d["2026-11-30"].grammar, [1, 1], "errorSpot cuenta como gramática");
  const t = Progress.trend(d, "connectors", "2026-11-30");
  assert.equal(t.now.pct, 90); assert.equal(t.before.pct, 50); assert.equal(t.delta, 40);
  assert.equal(Progress.trend(d, "grammar", "2026-11-30").delta, null, "con pocos datos no hay tendencia");
  assert.deepEqual(C.State.normalize({ daily: d }).daily, d, "sobrevive a la normalización");
  const w = Progress.weeks({ sessions: [], hoy: { sessions: [] }, daily: d }, "2026-11-30", 4);
  assert.equal(w.length, 4);
  assert.equal(w[3].days, 1, "esta semana: 1 día");
  assert.equal(Progress.catOf("openCloze"), "uoe2");
});

test("Tutor del ordenador: sin conectar (o en modo prueba) no usa la cuenta; claves del buzón válidas", () => {
  const path = require("node:path");
  const os = require("node:os");
  const dir = require("node:fs").mkdtempSync(path.join(os.tmpdir(), "e20-cuenta-"));
  process.env.FLUIDEZ_DIR = dir; delete process.env.E20_CUENTA; process.env.E20_CUENTA_DIR = dir;
  const cuenta = require("../scripts/cuenta.js");
  assert.equal(cuenta.configured(), false, "en modo prueba (FLUIDEZ_DIR) no se usa la cuenta");
  assert.equal(cuenta.pullState(dir), null);
  assert.equal(cuenta.upload(path.join(dir, "x.json")), false);
  assert.equal(cuenta.inboxKey("banco-para-app-2026-12-01.json"), "f_banco_para_app_2026_12_01_json");
  assert.match(cuenta.inboxKey("plan-para-app-2026-12-01.json"), /^[A-Za-z_][A-Za-z0-9_]*$/, "clave válida como campo de Firestore");
  delete process.env.FLUIDEZ_DIR; delete process.env.E20_CUENTA_DIR;
});
