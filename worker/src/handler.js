/* Petición HTTP → respuesta. Recibe la función que llama a Claude (send), así
 * los tests la sustituyen por una falsa y no gastan nada.
 * Variables del Worker (wrangler.toml / secrets):
 *   ACCESS_KEY        secret · llave de acceso personal que se pega en la app
 *   ANTHROPIC_API_KEY secret · llave de la API de Anthropic (nunca sale de aquí)
 *   MODEL             opcional · por defecto claude-haiku-5-5 (claude-opus-5-5: mejor y ~40× más caro)
 *   DAILY_LIMIT       opcional · correcciones al día (por defecto 60)
 *   ALLOWED_ORIGINS   opcional · orígenes extra separados por comas
 *   LIMITS            opcional · espacio KV para contar las correcciones del día */
import { originAllowed, corsHeaders, sameKey, parsePayload, buildRequest, readFeedback, dayKey, DEFAULT_MODEL } from "./logic.js";

export function createHandler(send) {
  return async function handle(request, env = {}) {
    const origin = request.headers.get("Origin") || "";
    if (!originAllowed(origin, env.ALLOWED_ORIGINS)) return new Response("Forbidden", { status: 403 });
    const cors = corsHeaders(origin);
    const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return json({ error: "Método no permitido." }, 405);

    const auth = request.headers.get("Authorization") || "";
    if (!sameKey(auth.replace(/^Bearer\s+/i, ""), env.ACCESS_KEY)) return json({ error: "Llave no válida." }, 401);

    let body;
    try {
      const raw = await request.text();
      if (raw.length > 8000) return json({ error: "Petición demasiado grande." }, 413);
      body = JSON.parse(raw);
    } catch (_) { return json({ error: "JSON no válido." }, 400); }
    if (body && body.ping === true) return json({ ok: true });

    const { data, error } = parsePayload(body);
    if (error) return json({ error }, 400);

    // Límite diario: un abuso (o un bucle) no puede disparar el coste.
    const limit = Number(env.DAILY_LIMIT) || 60;
    const key = dayKey();
    let used = 0;
    if (env.LIMITS) {
      used = Number(await env.LIMITS.get(key)) || 0;
      if (used >= limit) return json({ error: "Límite diario alcanzado." }, 429);
    }

    let message;
    try { message = await send(buildRequest(data, env.MODEL || DEFAULT_MODEL), env); }
    catch (e) { return json({ error: "El modelo no ha respondido." }, 502); }
    const feedback = readFeedback(message);
    if (!feedback) return json({ error: "Respuesta del modelo no válida." }, 502);

    if (env.LIMITS) await env.LIMITS.put(key, String(used + 1), { expirationTtl: 60 * 60 * 48 });
    return json(feedback);
  };
}
