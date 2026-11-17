/* Corrección con IA de los retos hablados y errores convertidos en repaso (Fix),
 * más el modo «speech» del corrector (worker/). Nunca se llama a Claude de verdad. */
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const C = require("../js/core.js");

const load = (f) => import(pathToFileURL(path.join(__dirname, "..", "worker", "src", f)).href);
const ORIGIN = "https://alvarobogajo4.github.io";
const ENV = { ACCESS_KEY: "llave-de-prueba-123456" };
const okMessage = (j) => ({ stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(j) }] });
const REVIEW = {
  summary_es: "Se entiende bien; lo primero, las preposiciones.",
  strength_es: "Estructuras bien la respuesta.",
  errors: [
    { severity: "low", type: "vocabulary", said: "a big amount of people", better: "a lot of people", why_es: "«Amount» va con incontables." },
    { severity: "high", type: "spanish", said: "it depends of the budget", better: "it depends on the budget", why_es: "Depend va con «on», no con «of»." },
    { severity: "medium", type: "grammar", said: "can you explain me the plan", better: "can you explain the plan to me", why_es: "Explain necesita «to» antes de la persona." },
    { severity: "medium", type: "grammar", said: "x", better: "y", why_es: "sobra" }
  ],
  upgrade: "It really depends on the budget, so could you explain the plan to me?",
  chunks: [{ en: "it really depends on", es: "depende mucho de" }]
};
function req(body) {
  return new Request("https://corrector.example/", {
    method: "POST", headers: { "Content-Type": "application/json", Origin: ORIGIN, Authorization: `Bearer ${ENV.ACCESS_KEY}` }, body: JSON.stringify(body)
  });
}
const speech = { mode: "speech", level: "b2", task: { scenario: "1:1 con tu jefe", brief: "Explain a delay.", chunks: ["the thing is"] }, text: "the thing is it depends of the budget and can you explain me the plan" };

test("Fix.review: valida, ordena por gravedad y se queda con 3 errores", () => {
  const rv = C.Fix.review(REVIEW);
  assert.equal(rv.errors.length, 3);
  assert.deepEqual(rv.errors.map((e) => e.severity), ["high", "medium", "medium"]);
  assert.equal(rv.chunks.length, 1);
  assert.equal(C.Fix.review(null), null);
  assert.equal(C.Fix.review({}), null, "una respuesta vacía no vale");
  const odd = C.Fix.review({ summary_es: "ok", errors: [{ severity: "rarísimo", type: "otro", said: "I am agree", better: "I agree", why_es: "" }, { said: "same", better: "Same." }] });
  assert.equal(odd.errors.length, 1, "un «error» que no cambia nada se descarta");
  assert.equal(odd.errors[0].severity, "medium");
  assert.equal(odd.errors[0].type, "grammar");
});

test("Fix.retry: hay que corregir el error, no basta con parecerse", () => {
  const said = "it depends of the budget", better = "it depends on the budget";
  assert.equal(C.Fix.retry("It depends on the budget.", said, better).ok, true);
  assert.equal(C.Fix.retry("it depends of the budget", said, better).ok, false, "repetir el error no vale");
  assert.equal(C.Fix.retry("it depends on of the budget", said, better).ok, false, "la palabra que sobraba no puede seguir");
  assert.equal(C.Fix.retry("", said, better).empty, true);
  // Quitar una palabra que sobra
  assert.equal(C.Fix.retry("I agree with you", "I am agree with you", "I agree with you").ok, true);
  assert.equal(C.Fix.retry("I'm agree with you", "I am agree with you", "I agree with you").ok, false);
  // Una variante correcta (could en vez de can) también vale; sin el arreglo, no.
  assert.equal(C.Fix.retry("could you explain the plan to me", "can you explain me the plan", "can you explain the plan to me").ok, true);
  assert.equal(C.Fix.retry("could you explain me the plan", "can you explain me the plan", "can you explain the plan to me").ok, false);
  assert.equal(C.Fix.retry("Can you explain the plan to me?", "can you explain me the plan", "can you explain the plan to me").ok, true);
});

test("Fix.fromErrors: errores → tarjetas válidas, sin duplicar frases", () => {
  const rv = C.Fix.review(REVIEW);
  const a = C.Fix.fromErrors([], rv.errors, "2026-11-17", "Reto", "abc123");
  assert.equal(a.added, 3);
  assert.ok(a.fixes.every((f) => C.Fix.ID_RE.test(f.id) && f.date === "2026-11-17" && f.src === "Reto"));
  const b = C.Fix.fromErrors(a.fixes, [{ ...rv.errors[0], said: "It depends OF the budget." }], "2026-11-18", "", "abc124");
  assert.equal(b.added, 0, "la misma frase (otra puntuación) no se repite");
  assert.equal(C.Fix.patternOf(a.fixes[0]).key, "ai:spanish");
});

test("State: las correcciones se guardan, se limpian y sobreviven a una copia", () => {
  const s = C.State.fresh();
  assert.deepEqual(s.fixes, []);
  const { fixes } = C.Fix.fromErrors([], C.Fix.review(REVIEW).errors, "2026-11-17", "Reto", "abc123");
  const back = C.State.normalize(JSON.parse(JSON.stringify({ ...s, fixes: [...fixes, { id: "malo", said: "x", better: "y", date: "2026-11-17" }, { id: "F-abcd1", said: "", better: "y", date: "2026-11-17" }] })));
  assert.equal(back.fixes.length, 3);
  assert.deepEqual(C.State.normalize({ items: {} }).fixes, [], "una copia antigua sin fixes sigue valiendo");
});

test("worker speech: valida, usa su prompt y su modelo, y devuelve la corrección", async () => {
  const { createHandler } = await load("handler.js");
  let sent = null, calls = 0;
  const h = createHandler(async (params) => { sent = params; calls++; return okMessage(REVIEW); });
  assert.equal((await h(req({ ...speech, text: "" }), ENV)).status, 400);
  assert.equal((await h(req({ ...speech, text: "x".repeat(2001) }), ENV)).status, 400);
  assert.equal(calls, 0);
  const r = await h(req({ ...speech, text: "word ".repeat(80) }), ENV);
  assert.equal(r.status, 200, "un reto largo (más de 400 caracteres) se acepta");
  const j = await r.json();
  assert.equal(j.errors.length, 3, "como mucho 3 errores");
  assert.match(sent.system[0].text, /B2\+/);
  assert.equal(sent.output_config.format.schema.required.includes("upgrade"), true);
  assert.equal(sent.model, "claude-haiku-5-5");
  assert.equal(sent.thinking.type, "disabled");
  assert.match(sent.messages[0].content, /depends|word/);
  await h(req(speech), { ...ENV, SPEECH_MODEL: "claude-sonnet-5-5" });
  assert.equal(sent.model, "claude-sonnet-5-5", "SPEECH_MODEL solo cambia el modelo de los retos");
  assert.ok(sent.betas, "un modelo que piensa va con fallback");
  await h(req({ zone: "Phrasal verbs", step: "produce", level: "b2", task: { prompt: "p", target: "t", model: "m" }, text: "frase" }), { ...ENV, SPEECH_MODEL: "claude-sonnet-5-5" });
  assert.equal(sent.model, "claude-haiku-5-5", "las frases sueltas siguen con MODEL");
});

test("worker speech: respuesta rota → 502", async () => {
  const { createHandler } = await load("handler.js");
  const h = createHandler(async () => ({ stop_reason: "end_turn", content: [{ type: "text", text: "{\"summary_es\":\"x\"}" }] }));
  assert.equal((await h(req(speech), ENV)).status, 502);
  const h2 = createHandler(async () => ({ stop_reason: "refusal", content: [] }));
  assert.equal((await h2(req(speech), ENV)).status, 502);
});

test("Plan: trae correcciones de tus frases (gratis, con /plan-del-dia) y las valida", () => {
  const plan = C.Plan.parse({
    fecha: "2026-11-17",
    fixes: [
      { said: "it depends of the budget", better: "it depends on the budget", why_es: "Depend va con «on».", type: "spanish" },
      { said: "igual", better: "igual" },
      { said: "", better: "algo" }
    ]
  });
  assert.equal(plan.fixes.length, 1, "un plan solo con correcciones ya vale");
  assert.equal(plan.droppedFixes, 2);
  assert.equal(C.Plan.toFile(plan).fixes.length, 1);
  const back = C.State.parseFile(JSON.stringify(C.Plan.toFile(plan)));
  assert.equal(back.kind, "plan");
  assert.equal(back.plan.fixes[0].type, "spanish");
  assert.throws(() => C.Plan.parse({ fecha: "2026-11-17", fixes: [] }), /vacío/);
});
