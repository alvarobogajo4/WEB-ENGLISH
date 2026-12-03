#!/usr/bin/env node
/* Valida el contenido (js/data_c1.js + lotes de js/content/) contra las reglas.
 * Uso: npm run validate   → sale con código 1 si hay errores (los avisos no fallan).
 * Los lotes se cargan en el orden de index.html, igual que en el navegador, y se
 * comprueba que cada archivo de js/content/ esté enlazado en index.html y en sw.js.
 */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { countHedges } = require("../js/core.js");

const ROOT = path.join(__dirname, "..");
const errors = [], warnings = [];
const err = (id, msg) => errors.push(`${id}: ${msg}`);
const warn = (id, msg) => warnings.push(`${id}: ${msg}`);

const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
const scripts = [...html.matchAll(/<script src="\.\/(js\/(?:data_c1|content\/[^"]+)\.js)"><\/script>/g)].map((m) => m[1]);
const lotes = fs.existsSync(path.join(ROOT, "js", "content")) ? fs.readdirSync(path.join(ROOT, "js", "content")).filter((n) => n.endsWith(".js")).map((n) => `js/content/${n}`) : [];
for (const l of lotes) {
  if (!scripts.includes(l)) err(l, "lote sin <script> en index.html (la app no lo cargaría)");
  if (!sw.includes(`"./${l}"`)) err(l, "lote sin precachear en sw.js (no funcionaría offline): añádelo a ASSETS y sube CACHE_VERSION");
}
const sandbox = { window: {} };
for (const f of scripts) {
  try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, f), "utf8"), sandbox, { filename: f }); }
  catch (e) { err(f, `no se pudo cargar: ${e.message}`); }
}
const D = sandbox.window.E20_DATA;
const isStr = (v) => typeof v === "string" && v.trim().length > 0;
const LEVELS = ["b2", "c1"];
const ACCENT_KEYS = ["amber", "sky", "violet", "emerald"];

/* ---- Configuración ---- */
for (const pool of Object.keys(D.BLOCKS)) {
  if (!D.POOL_BLOCK[pool]) err(pool, "pool sin entrada en POOL_BLOCK");
  if (!LEVELS.includes(D.POOL_DEFAULT_LEVEL[pool])) err(pool, "pool sin nivel válido en POOL_DEFAULT_LEVEL");
  if (!D.POOL_LABEL[pool]) err(pool, "pool sin etiqueta en POOL_LABEL");
}
for (const [lv, mix] of Object.entries(D.SESSION_MIX)) {
  for (const [block, pools] of Object.entries(mix)) {
    if (!D.BLOCK_META[block]) err(`SESSION_MIX.${lv}`, `bloque desconocido "${block}"`);
    for (const [pool, n] of Object.entries(pools)) {
      if (!D.BLOCKS[pool]) err(`SESSION_MIX.${lv}.${block}`, `pool desconocido "${pool}"`);
      else if (D.POOL_BLOCK[pool] !== block) err(`SESSION_MIX.${lv}.${block}`, `"${pool}" pertenece al bloque ${D.POOL_BLOCK[pool]}`);
      if (!Number.isInteger(n) || n < 1) err(`SESSION_MIX.${lv}.${block}.${pool}`, "cantidad no válida");
    }
  }
}

for (const [k, m] of Object.entries(D.BLOCK_META)) if (!Number.isInteger(m.seconds) || m.seconds < 60) err(`BLOCK_META.${k}`, "falta seconds (duración de referencia del bloque)");
for (const [pool, b] of Object.entries(D.POOL_BLOCK)) if (!D.BLOCK_META[b]) err(`POOL_BLOCK.${pool}`, `bloque desconocido "${b}"`);
for (const [lv, pools] of Object.entries(D.SESSION_ROTATION || {})) {
  if (!D.SESSION_MIX[lv]) err(`SESSION_ROTATION.${lv}`, "nivel desconocido");
  for (const pool of pools) if (!D.BLOCKS[pool] || D.POOL_BLOCK[pool] !== "review") err(`SESSION_ROTATION.${lv}`, `"${pool}" no es un pool del repaso`);
}

/* ---- Comunes ---- */
const seen = new Map();
const ID_RE = /^[A-Z0-9]+-\d{3,}$/;
for (const [pool, list] of Object.entries(D.BLOCKS)) {
  for (const it of list) {
    const id = it.id || `(sin id en ${pool})`;
    if (!ID_RE.test(it.id || "")) err(id, "id con formato no válido (p. ej. MM-001)");
    if (seen.has(it.id)) err(id, `id duplicado (también en ${seen.get(it.id)})`);
    seen.set(it.id, pool);
    if (!D.DOMAINS[it.domain]) err(id, `domain desconocido "${it.domain}"`);
    if (it.level !== undefined && !LEVELS.includes(it.level)) err(id, `level no válido "${it.level}"`);
    if (it.ref !== undefined) checkRef(id, it.ref);
    // Hueco a principio de frase: la respuesta tiene que empezar en mayúscula (y sus opciones).
    if (isStr(it.sentence) && isStr(it.answer) && /^___|[.!?]\s+___/.test(it.sentence) && /^[a-z]/.test(it.answer)) err(id, `el hueco abre la frase: «${it.answer}» debe ir en mayúscula`);
  }
}

/* Fuentes con las que se contrastó el ítem: [{ src, url, level? }]. Solo fuentes
 * oficiales conocidas (las que muestra la app como «✓ Comprobado: …»). */
function checkRef(id, ref) {
  // Diccionarios y Cambridge English; para términos de RR. HH. y métodos que no recogen los
  // diccionarios: SHRM, Eurostat y la web oficial de publicaciones del ejército de EE. UU. (AR 25-50).
  const OFFICIAL = /^https:\/\/(dictionary\.cambridge\.org|www\.oxfordlearnersdictionaries\.com|www\.cambridgeenglish\.org|learnenglish\.britishcouncil\.org|englishprofile\.org|www\.shrm\.org|ec\.europa\.eu\/eurostat|armypubs\.army\.mil)\//;
  if (!Array.isArray(ref) || !ref.length) return err(id, "ref debe ser una lista de fuentes");
  for (const r of ref) {
    if (!r || !isStr(r.src)) err(id, "ref sin nombre de fuente (src)");
    else if (!OFFICIAL.test(r.url || "")) err(id, `ref «${r.src}»: url no es de una fuente oficial reconocida`);
    if (r && r.level !== undefined && !/^[ABC][12]$/.test(r.level)) err(id, `ref «${r && r.src}»: nivel MCER no válido "${r.level}"`);
  }
}

const options = (id, opts, answer) => {
  if (!Array.isArray(opts) || opts.length < 2) return err(id, "necesita al menos 2 opciones");
  if (opts.some((o) => !isStr(o))) err(id, "opción vacía");
  if (new Set(opts.map((o) => o.trim().toLowerCase())).size !== opts.length) err(id, "opciones repetidas");
  if (answer !== undefined && !opts.includes(answer)) err(id, `answer "${answer}" no está en options`);
  if (opts.length > 4) warn(id, "más de 4 opciones: los atajos 1–4 no llegan");
};

/* ---- Por pool ---- */
const TONES = ["natural", "formal", "buzzword"];
const VOCAB_TYPES = ["phrasal", "idiom", "collocation", "word"];

for (const it of D.BLOCKS.registerUpgrade || []) {
  for (const k of ["plain", "c1", "whyItWorks"]) if (!isStr(it[k])) err(it.id, `falta ${k}`);
  if (it.tone === undefined) warn(it.id, "sin tone (natural | formal | buzzword)");
  else if (!TONES.includes(it.tone)) err(it.id, `tone no válido "${it.tone}"`);
  options(it.id, [it.c1, ...(it.distractors || [])]);
}

for (const pool of ["collocations", "hrVocab", "everydayVocab", "grammar"]) {
  for (const it of D.BLOCKS[pool] || []) {
    const gaps = (it.sentence || "").split("___").length - 1;
    if (gaps !== 1) err(it.id, `sentence debe tener exactamente un "___" (tiene ${gaps})`);
    options(it.id, it.options, it.answer);
    if (pool === "grammar") { if (!isStr(it.rule)) err(it.id, "falta rule"); if (!isStr(it.topic)) err(it.id, "falta topic"); }
    else if (!isStr(it.meaningEs)) err(it.id, "falta meaningEs");
    if ((pool === "collocations" || pool === "everydayVocab") && it.type !== undefined && !VOCAB_TYPES.includes(it.type)) err(it.id, `type no válido "${it.type}"`);
  }
}

for (const [pool, it] of [...(D.BLOCKS.meetingMoves || []).map((x) => ["meetingMoves", x]), ...(D.BLOCKS.conversation || []).map((x) => ["conversation", x])]) {
  if (!D.MOVE_FUNCTIONS[it.fn]) err(it.id, `fn desconocida "${it.fn}"`);
  for (const k of ["situation", "answer", "note"]) if (!isStr(it[k])) err(it.id, `falta ${k}`);
  options(it.id, [it.answer, ...(it.distractors || [])]);
  const h = countHedges(it.answer || "", { social: pool === "conversation" });
  if (h.length) warn(it.id, `la respuesta modelo contiene muletillas que el panel de Delivery penaliza: ${h.map((x) => x.t).join(", ")}`);
}

for (const it of D.BLOCKS.traps || []) {
  if (!D.TRAP_CATEGORIES[it.category]) err(it.id, `category desconocida "${it.category}"`);
  for (const k of ["spanishSource", "right", "wrong", "alt", "trap"]) if (!isStr(it[k])) err(it.id, `falta ${k}`);
  options(it.id, [it.right, it.wrong, it.alt]);
}

for (const it of D.BLOCKS.listening || []) {
  if (!Array.isArray(it.lines) || !it.lines.length) err(it.id, "sin lines");
  for (const l of it.lines || []) {
    if (!D.SPEAKERS[l.who]) err(it.id, `hablante desconocido "${l.who}"`);
    if (!isStr(l.text)) err(it.id, "línea vacía");
  }
  if (!Array.isArray(it.questions) || !it.questions.length) err(it.id, "sin preguntas");
  (it.questions || []).forEach((q, i) => {
    options(`${it.id} P${i + 1}`, q.options);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options || []).length) err(it.id, `P${i + 1}: answer fuera de rango`);
  });
  for (const g of it.glossary || []) if (!isStr(g.t) || !isStr(g.es)) err(it.id, "entrada de glosario incompleta");
  // El repaso de un audio es un dictado: necesita al menos una frase de 8+ palabras.
  if ((it.lines || []).every((l) => String(l.text).split(/\s+/).length < 8)) warn(it.id, "ninguna línea tiene 8+ palabras: el dictado de repaso será pobre");
}

for (const it of D.BLOCKS.challenges || []) {
  if (!D.SCENARIOS[it.scenario]) err(it.id, `scenario desconocido "${it.scenario}"`);
  for (const k of ["brief", "modelAnswer"]) if (!isStr(it[k])) err(it.id, `falta ${k}`);
  if (!Array.isArray(it.selfCheck) || !it.selfCheck.length) err(it.id, "sin selfCheck");
  if (!Array.isArray(it.framework) || !it.framework.length) err(it.id, "sin framework");
  for (const u of it.mustUse || []) {
    let re;
    try { re = new RegExp(u.m, "i"); } catch (e) { err(it.id, `regex no válida en "${u.t}": ${e.message}`); continue; }
    if (!re.test(it.modelAnswer)) err(it.id, `la modelAnswer no cumple el chunk obligatorio "${u.t}"`);
  }
  if (it.context !== undefined && it.context !== "social") err(it.id, `context no válido "${it.context}" (solo "social")`);
  const h = countHedges(it.modelAnswer || "", { social: it.context === "social" });
  if (h.length) warn(it.id, `la modelAnswer contiene muletillas: ${h.map((x) => x.t).join(", ")}`);
}

/* ---- Entrenar (lote-06): ejercicios que se hacen solo tocando ---- */
const { Train } = require("../js/core.js");
for (const it of D.BLOCKS.errorSpot || []) {
  for (const k of ["sentence", "wrong", "why", "topic"]) if (!isStr(it[k])) err(it.id, `falta ${k}`);
  if (typeof it.fix !== "string") err(it.id, "falta fix (\"\" si la palabra sobra)");
  if (Train.spotIndex(it.sentence || "", it.wrong || "") < 0) err(it.id, `«${it.wrong}» tiene que aparecer exactamente una vez como palabra`);
  if ((it.fix || "").toLowerCase() === (it.wrong || "").toLowerCase()) err(it.id, "fix igual que wrong");
}
for (const it of D.BLOCKS.wordOrder || []) {
  for (const k of ["sentence", "es", "why", "topic"]) if (!isStr(it[k])) err(it.id, `falta ${k}`);
  const n = Train.orderTokens(it.sentence || "").toks.length;
  if (n < 4 || n > 11) err(it.id, `la frase debe tener 4–11 palabras (tiene ${n})`);
  if (it.alt !== undefined && (!Array.isArray(it.alt) || it.alt.some((a) => Train.normOrder(a).split(" ").sort().join(" ") !== Train.normOrder(it.sentence).split(" ").sort().join(" ")))) err(it.id, "alt debe usar exactamente las mismas palabras");
}
for (const it of D.BLOCKS.natural || []) {
  for (const k of ["natural", "unnatural", "why", "topic"]) if (!isStr(it[k])) err(it.id, `falta ${k}`);
  options(it.id, [it.natural, it.unnatural]);
}
for (const it of D.BLOCKS.match || []) {
  for (const k of ["why", "topic"]) if (!isStr(it[k])) err(it.id, `falta ${k}`);
  const ps = Array.isArray(it.pairs) ? it.pairs : [];
  if (ps.length !== 4 || ps.some((p) => !Array.isArray(p) || p.length !== 2 || !isStr(p[0]) || !isStr(p[1]))) err(it.id, "pairs: 4 parejas [izquierda, derecha]");
  else {
    if (new Set(ps.map((p) => p[0].toLowerCase())).size !== 4) err(it.id, "izquierdas repetidas");
    if (new Set(ps.map((p) => p[1].toLowerCase())).size !== 4) err(it.id, "derechas repetidas");
  }
}

/* ---- Skills Lab ---- */
const { Answer, Uoe } = require("../js/core.js");
const GYM_POOLS = { connectors: "fn", phrasalVerbs: "base", transformations: "structure", idioms: "register" };
for (const z of D.GYM_ZONES || []) {
  if (!D.BLOCKS[z.pool]) err(`GYM_ZONES.${z.id}`, `pool desconocido "${z.pool}"`);
  else if (D.POOL_BLOCK[z.pool] !== "gym") err(`GYM_ZONES.${z.id}`, `"${z.pool}" no pertenece al bloque gym`);
  if (!ACCENT_KEYS.includes(z.accent)) err(`GYM_ZONES.${z.id}`, `accent no válido "${z.accent}"`);
  if (!Number.isInteger(z.recognize) || !Number.isInteger(z.produce) || z.recognize + z.produce < 1) err(`GYM_ZONES.${z.id}`, "recognize / produce no válidos");
}
const seenExpr = new Map(); // misma expresión en dos pools → repaso duplicado
for (const pool of ["collocations", "everydayVocab", "hrVocab"]) for (const it of D.BLOCKS[pool] || []) if (it.answer) seenExpr.set(it.answer.toLowerCase(), it.id);
for (const [pool, tag] of Object.entries(GYM_POOLS)) {
  for (const it of D.BLOCKS[pool] || []) {
    if (!isStr(it[tag])) err(it.id, `falta ${tag}`);
    if (pool === "connectors" && !D.CONNECTOR_FUNCTIONS[it.fn]) err(it.id, `fn desconocida "${it.fn}"`);
    if (pool === "idioms" && !D.IDIOM_REGISTERS[it.register]) err(it.id, `register desconocido "${it.register}"`);
    if (pool === "phrasalVerbs" && !isStr(it.particle)) err(it.id, "falta particle");
    const t = it.task;
    if (!t || !isStr(t.prompt) || !isStr(t.model)) { err(it.id, "falta task con prompt y model"); continue; }
    if (pool === "transformations") {
      if (!isStr(t.key) || !isStr(t.frame) || (t.frame.split("___").length - 1) !== 1) err(it.id, "task.key y task.frame (con un solo ___) son obligatorios");
      if (!Array.isArray(t.accepted) || !t.accepted.length) err(it.id, "task.accepted vacío");
      else {
        if (!t.accepted.some((a) => Answer.norm(a).includes(Answer.norm(t.key)))) err(it.id, `ninguna respuesta aceptada contiene la palabra clave ${t.key}`);
        // Reglas oficiales de la parte 4 de B2 First: 2–5 palabras y la clave sin cambiar.
        for (const a of t.accepted) if (!Uoe.part4Ok(a, t.key)) err(it.id, `«${a}» no cumple la parte 4 de B2 First: ${Uoe.words(a)} palabras (2–5; las contracciones cuentan dos) y la clave ${t.key} sin cambiar`);
        if (isStr(t.frame) && !t.accepted.some((a) => Answer.norm(t.frame.replace("___", a)) === Answer.norm(t.model))) err(it.id, "la modelo no coincide con el frame relleno con una respuesta aceptada");
      }
      if (!isStr(it.meaningEs)) err(it.id, "falta meaningEs (la regla)");
    } else {
      const gaps = (it.sentence || "").split("___").length - 1;
      if (gaps !== 1) err(it.id, `sentence debe tener exactamente un "___" (tiene ${gaps})`);
      options(it.id, it.options, it.answer);
      if (!isStr(it.meaningEs)) err(it.id, "falta meaningEs");
      if (!Array.isArray(t.uses) || !t.uses.length) err(it.id, "task.uses vacío");
      else if (!Answer.uses(t.model, t.uses)) err(it.id, `la modelo no contiene ninguna de task.uses (${t.uses.slice(0, 3).join(", ")}…)`);
      const dup = it.answer && seenExpr.get(it.answer.toLowerCase());
      if (dup && pool !== "connectors") err(it.id, `«${it.answer}» ya está en ${dup}: se repasaría dos veces (elige otra expresión)`);
    }
  }
}

/* ---- Use of English B2 First: partes 2 y 3 (lote-07) ----
 * Reglas del manual oficial: parte 2 = una sola palabra sin contracciones; parte 3 = la
 * palabra base siempre cambia. Todas las respuestas válidas van en accepted. Fuente obligatoria. */
for (const [pool, cat, catName] of [["openCloze", "focus", "UOE_PART2_FOCUS"], ["wordFormation", "process", "UOE_PART3_PROCESS"]]) {
  for (const it of D.BLOCKS[pool] || []) {
    const gaps = (it.sentence || "").split("___").length - 1;
    if (gaps !== 1) err(it.id, `sentence debe tener exactamente un "___" (tiene ${gaps})`);
    if (!(D[catName] || {})[it[cat]]) err(it.id, `${cat} desconocido "${it[cat]}"`);
    if (!isStr(it.answer) || !Array.isArray(it.accepted) || !it.accepted.includes(it.answer)) err(it.id, "answer debe estar en accepted");
    if (!isStr(it.why)) err(it.id, "falta why (la regla en una línea)");
    if (it.ref === undefined) err(it.id, "falta ref: el contenido de Use of English debe estar contrastado con una fuente oficial");
    for (const a of it.accepted || []) {
      if (pool === "openCloze" && !Uoe.part2Ok(a)) err(it.id, `«${a}» no cumple la parte 2: una sola palabra, sin contracciones`);
      if (pool === "wordFormation" && !Uoe.part3Ok(a, it.stem)) err(it.id, `«${a}» no cumple la parte 3: la palabra base debe cambiar`);
    }
    if (pool === "wordFormation" && (!isStr(it.stem) || it.stem !== it.stem.toUpperCase())) err(it.id, "stem obligatorio y en MAYÚSCULAS");
  }
}

/* Texto completo tipo examen (partes 2 y 3): 8 huecos {1}…{8}, cada uno una vez y en orden. */
for (const it of D.BLOCKS.uoeTexts || []) {
  if (![2, 3].includes(it.part)) err(it.id, "part debe ser 2 o 3");
  if (!isStr(it.title) || !isStr(it.text)) err(it.id, "faltan title y text");
  const marks = [...String(it.text || "").matchAll(/\{(\d+)\}/g)].map((m) => Number(m[1]));
  if (!Array.isArray(it.gaps) || it.gaps.length !== 8) err(it.id, "debe tener 8 huecos (como en el examen)");
  if (marks.join() !== [1, 2, 3, 4, 5, 6, 7, 8].join()) err(it.id, `los huecos del texto deben ser {1}…{8} en orden (hay ${marks.join(",")})`);
  if (it.ref === undefined) err(it.id, "falta ref (fuente oficial)");
  (it.gaps || []).forEach((g, i) => {
    const gid = `${it.id} hueco ${i + 1}`;
    if (!isStr(g.answer) || !Array.isArray(g.accepted) || !g.accepted.includes(g.answer)) err(gid, "answer debe estar en accepted");
    if (!isStr(g.why)) err(gid, "falta why");
    for (const a of g.accepted || []) {
      if (it.part === 2 && !Uoe.part2Ok(a)) err(gid, `«${a}»: parte 2 = una sola palabra, sin contracciones`);
      if (it.part === 3 && (!isStr(g.stem) || g.stem !== g.stem.toUpperCase() || !Uoe.part3Ok(a, g.stem))) err(gid, `«${a}»: parte 3 = stem en MAYÚSCULAS y la palabra debe cambiar`);
    }
  });
}

/* ---- Informe ---- */
const total = Object.values(D.BLOCKS).reduce((n, l) => n + l.length, 0);
const byPool = Object.entries(D.BLOCKS).map(([p, l]) => `${p} ${l.length}`).join(" · ");
console.log(`Contenido: ${total} ítems (${byPool})${D.batches && D.batches.length ? ` · lotes: ${D.batches.join(", ")}` : ""}`);
for (const w of warnings) console.log(`  aviso  ${w}`);
for (const e of errors) console.log(`  ERROR  ${e}`);
console.log(errors.length ? `\n✗ ${errors.length} errores, ${warnings.length} avisos` : `\n✓ Sin errores (${warnings.length} avisos)`);
process.exit(errors.length ? 1 : 0);
