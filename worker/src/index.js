/* Corrector con IA de English 20 Minutes (Cloudflare Worker).
 * La app envía { zone, step, level, task, text } con la llave de acceso; este
 * Worker añade la llave de Anthropic (guardada como secret) y devuelve el
 * feedback en JSON. Instrucciones de puesta en marcha: README · Corrección con IA. */
import Anthropic from "@anthropic-ai/sdk";
import { createHandler } from "./handler.js";

async function send(params, env) {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 45000 }); // un reto hablado entero tarda más que una frase
  const { betas, fallbacks, ...rest } = params;
  // Con fallback (Opus/Sonnet) va por el endpoint beta; Haiku, por el normal.
  return betas ? client.beta.messages.create({ ...rest, betas, fallbacks }) : client.messages.create(rest);
}

const handle = createHandler(send);

export default {
  fetch(request, env) { return handle(request, env); }
};
