/* Tests del corrector con IA (worker/): seguridad, validación y lectura de la
 * respuesta. La llamada a Claude se sustituye por una falsa: nunca gasta nada. */
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const load = (f) => import(pathToFileURL(path.join(__dirname, "..", "worker", "src", f)).href);
const ORIGIN = "https://alvarobogajo4.github.io";
const ENV = { ACCESS_KEY: "llave-de-prueba-123456" };
const okMessage = (j) => ({ stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(j) }] });
const FB = { verdict: "almost", corrected: "We should cut down on costs.", why_es: "Falta «on».", more_natural: "", register_note: "", used_target: true };
const payload = { zone: "Phrasal verbs", step: "produce", level: "b2", task: { prompt: "Spend less.", target: "cut down on", model: "We should cut down on costs." }, text: "We should cut down costs." };

function req(body, { origin = ORIGIN, key = ENV.ACCESS_KEY, method = "POST" } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (origin) headers.Origin = origin;
  if (key) headers.Authorization = `Bearer ${key}`;
  return new Request("https://corrector.example/", { method, headers, body: method === "POST" ? JSON.stringify(body) : undefined });
}
function fakeKV() { const m = new Map(); return { get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, m }; }

test("worker: solo la web publicada y el servidor local pueden llamar", async () => {
  const { originAllowed } = await load("logic.js");
  assert.equal(originAllowed(ORIGIN), true);
  assert.equal(originAllowed("http://127.0.0.1:8091"), true);
  assert.equal(originAllowed("http://localhost"), true);
  assert.equal(originAllowed("https://evil.example"), false);
  assert.equal(originAllowed("http://127.0.0.1.evil.example"), false);
  assert.equal(originAllowed(""), false);
  assert.equal(originAllowed("https://mio.example", "https://mio.example"), true);
});

test("worker: rechaza origen ajeno (403), llave mala (401) y método no POST", async () => {
  const { createHandler } = await load("handler.js");
  let calls = 0;
  const h = createHandler(async () => { calls++; return okMessage(FB); });
  assert.equal((await h(req(payload, { origin: "https://evil.example" }), ENV)).status, 403);
  assert.equal((await h(req(payload, { key: "otra-llave-cualquiera" }), ENV)).status, 401);
  assert.equal((await h(req(payload, { key: "" }), ENV)).status, 401);
  assert.equal((await h(req(payload), {})).status, 401, "sin ACCESS_KEY configurada nadie entra");
  assert.equal((await h(req(null, { method: "GET" }), ENV)).status, 405);
  assert.equal((await h(req(null, { method: "OPTIONS" }), ENV)).status, 204);
  assert.equal(calls, 0, "nunca se llama a Claude si la petición no es válida");
});

test("worker: ping, validación y respuesta correcta", async () => {
  const { createHandler } = await load("handler.js");
  let sent = null;
  const h = createHandler(async (params) => { sent = params; return okMessage(FB); });
  const ping = await h(req({ ping: true }), ENV);
  assert.deepEqual(await ping.json(), { ok: true });
  assert.equal(sent, null, "el ping no gasta");
  assert.equal((await h(req({ ...payload, text: "" }), ENV)).status, 400);
  assert.equal((await h(req({ ...payload, text: "x".repeat(401) }), ENV)).status, 400);
  const r = await h(req(payload), ENV);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("Access-Control-Allow-Origin"), ORIGIN);
  assert.deepEqual(await r.json(), FB);
  assert.equal(sent.model, "claude-haiku-5-5", "por defecto, el modelo barato");
  assert.equal(sent.output_config.effort, "low");
  assert.equal(sent.output_config.format.type, "json_schema");
  assert.equal(sent.system[0].cache_control.type, "ephemeral");
  assert.deepEqual(sent.thinking, { type: "disabled" }, "Haiku sin pensamiento: menos tokens");
  assert.ok(sent.max_tokens <= 600);
  const opus = createHandler(async (params) => { sent = params; return okMessage(FB); });
  await opus(req(payload), { ...ENV, MODEL: "claude-opus-5-5" });
  assert.equal(sent.model, "claude-opus-5-5");
  assert.equal(sent.fallbacks, "default");
  assert.equal(sent.thinking, undefined);
  assert.match(sent.messages[0].content, /cut down costs/);
});

test("worker: respuesta rota o rechazo del modelo → 502; fallo de red → 502", async () => {
  const { createHandler } = await load("handler.js");
  for (const msg of [{ stop_reason: "refusal", content: [] }, okMessage({ verdict: "great" }), { content: [{ type: "text", text: "no json" }] }]) {
    assert.equal((await createHandler(async () => msg)(req(payload), ENV)).status, 502);
  }
  assert.equal((await createHandler(async () => { throw new Error("red"); })(req(payload), ENV)).status, 502);
});

test("worker: límite diario con KV", async () => {
  const { createHandler } = await load("handler.js");
  const kv = fakeKV(), env = { ...ENV, LIMITS: kv, DAILY_LIMIT: "2" };
  const h = createHandler(async () => okMessage(FB));
  assert.equal((await h(req(payload), env)).status, 200);
  assert.equal((await h(req(payload), env)).status, 200);
  assert.equal((await h(req(payload), env)).status, 429);
  assert.equal((await h(req({ ping: true }), env)).status, 200, "el ping no cuenta para el límite");
});

test("worker: Haiku va sin fallback (no lo admite)", async () => {
  const { buildRequest } = await load("logic.js");
  assert.equal(buildRequest({ text: "x" }, "claude-haiku-5-5").fallbacks, undefined);
  assert.deepEqual(buildRequest({ text: "x" }, "claude-opus-5-5").betas, ["server-side-fallback-2026-07-01"]);
});
