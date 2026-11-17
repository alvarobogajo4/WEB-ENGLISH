#!/usr/bin/env node
/* =============================================================================
 * Plan del día — lado del ordenador de la skill /plan-del-dia (Claude Code).
 * -----------------------------------------------------------------------------
 * Se genera con tu suscripción de Claude Code, sin gastar tokens de API.
 *
 *   node scripts/plan.js estado
 *       Resumen compacto para preparar el plan: tus errores activos con ejemplos,
 *       tus últimas frases (retos y «Úsalo»), lo que ya tienes en «Para ti» y el
 *       siguiente id libre. Lee el progreso de la nube (o de progreso/, OneDrive…).
 *
 *   node scripts/plan.js publicar progreso/plan-borrador.json
 *       Valida el borrador (ver formato en Plan, js/core.js), pone los ids que
 *       falten y lo deja en progreso/plan-para-app-AAAA-MM-DD.json, en la nube y
 *       en OneDrive/English20. La app lo AÑADE sola al abrirse.
 * ========================================================================== */
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { Util, Errors, Plan, Answer } = require("../js/core.js");
const { loadData } = require("./load-data.js");
const { readExport, DIR } = require("./fluidez.js");
const { toBridge, FOLDER } = require("./onedrive.js");
const nube = require("./nube.js");

const ROOT = path.join(__dirname, "..");
const rel = (p) => path.relative(ROOT, p) || p;
const short = (t, n = 160) => { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
const compact = (d) => d.replace(/-/g, "");

function nextId(personal, today) {
  const pre = `P-${compact(today)}-`;
  let n = 0;
  for (const it of personal) if (it.id.startsWith(pre)) n = Math.max(n, Number(it.id.slice(pre.length)) || 0);
  return (k) => `${pre}${String(n + k).padStart(2, "0")}`;
}

function cmdEstado() {
  const today = Util.today(), ex = readExport();
  console.log(`# Plan del día · ${today}`);
  if (!ex || ex.error) {
    console.log(ex ? `No se pudo leer ${rel(ex.path)}: ${ex.error}` : "No encuentro tu progreso (ni en la nube ni en progreso/ ni en OneDrive/English20).");
    console.log("Prepara un plan general de nivel B2 (conectores, phrasal verbs e idioms de uso diario).");
    console.log(`Siguiente id: P-${compact(today)}-01`);
    return;
  }
  const st = ex.state;
  console.log(`Fuente: ${rel(ex.path)} · nivel ${st.settings.level.toUpperCase()} · ${st.sessions.length} sesiones · racha ${st.streak.current}`);

  const ranked = Errors.ranked(st.errors, today).slice(0, 6);
  console.log("\n## Errores activos (los peores primero)");
  if (!ranked.length) console.log("Ninguno ahora mismo: refuerza lo último que ha practicado y súbele un poco el nivel.");
  for (const r of ranked) {
    console.log(`- ${r.p.label} · ${r.status} · ${r.active} fallos en ${Errors.WINDOW} días`);
    for (const e of r.p.examples.slice(0, 2)) console.log(`    dijo: ${short(e.given, 90)}  →  correcto: ${short(e.expected, 120)}`);
  }

  const prods = st.productions.slice(-6).reverse();
  console.log("\n## Sus últimas frases (lo que de verdad produce)");
  if (!prods.length) console.log("Aún no hay.");
  for (const p of prods) console.log(`- ${p.date} · ${p.scenario} · ${p.score} %: ${short(p.text, 220)}`);

  const flojos = st.personal.filter((it) => { const r = st.items[it.id]; return r && r.lapses > 0; });
  console.log(`\n## Zona «Para ti»: ${st.personal.length} ejercicios${st.plan ? ` · último plan ${st.plan.fecha}` : " · sin planes aún"}`);
  if (flojos.length) console.log(`Fallados: ${flojos.slice(-8).map((it) => it.answer || it.structure).join(" · ")}`);
  const recientes = st.personal.slice(-40).map((it) => it.answer || it.structure);
  if (recientes.length) console.log(`No repetir: ${recientes.join(" · ")}`);
  const yaCorregidas = (st.fixes || []).slice(-30).map((f) => short(f.said, 60));
  if (yaCorregidas.length) console.log(`\nYa corregidas (no repetir en fixes): ${yaCorregidas.join(" · ")}`);
  console.log(`\nSiguiente id: ${nextId(st.personal, today)(1)} (o deja "id" vacío y lo pongo yo)`);
}

/* Por qué se descarta un ejercicio: para corregirlo antes de publicar. */
function problems(it) {
  const out = [];
  if (!it || typeof it !== "object") return ["no es un objeto"];
  if (!["connectors", "phrasalVerbs", "transformations", "idioms"].includes(it.src)) out.push(`src no válido "${it.src}"`);
  const tag = { connectors: "fn", phrasalVerbs: "base", transformations: "structure", idioms: "register" }[it.src];
  if (tag && !it[tag]) out.push(`falta ${tag}`);
  if (it.src === "phrasalVerbs" && !it.particle) out.push("falta particle");
  if (!it.meaningEs) out.push("falta meaningEs");
  const t = it.task || {};
  if (!t.prompt || !t.model) out.push("task necesita prompt y model");
  if (it.src === "transformations") {
    if (!t.key) out.push("falta task.key");
    if (String(t.frame || "").split("___").length !== 2) out.push("task.frame necesita un solo ___");
    if (!Array.isArray(t.accepted) || !t.accepted.length) out.push("task.accepted vacío");
    else if (t.frame && t.model && !t.accepted.some((a) => Answer.norm(t.frame.replace("___", a)) === Answer.norm(t.model))) out.push("task.model ≠ frame relleno con una respuesta aceptada");
  } else if (tag) {
    if (String(it.sentence || "").split("___").length !== 2) out.push("sentence necesita un solo ___");
    if (!Array.isArray(it.options) || !it.options.includes(it.answer)) out.push("answer tiene que estar en options");
    if (!Array.isArray(t.uses) || !t.uses.length) out.push("task.uses vacío");
    else if (t.model && !Answer.uses(t.model, t.uses)) out.push("task.model no contiene ninguna de task.uses");
  }
  return out.length ? out : ["formato no válido (revisa ids, opciones repetidas o longitudes)"];
}

function cmdPublicar() {
  const file = process.argv[3];
  if (!file || !fs.existsSync(file)) { console.error("✖ Uso: node scripts/plan.js publicar progreso/plan-borrador.json"); process.exit(1); }
  let draft;
  try { draft = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { console.error(`✖ ${file} no es JSON válido: ${e.message}`); process.exit(1); }
  const today = Util.today(), ex = readExport();
  const personal = ex && ex.state ? ex.state.personal : [];
  const id = nextId(personal, today);
  draft.fecha = today;
  let k = 0;
  draft.items = (Array.isArray(draft.items) ? draft.items : []).map((it) => (it && typeof it === "object" && !Plan.ID_RE.test(it.id || "") ? { ...it, id: id(++k) } : it));

  const D = loadData();
  let plan;
  try { plan = Plan.parse(draft, D.DOMAINS); } catch (e) { console.error(`✖ ${e.message}`); process.exit(1); }
  if (plan.dropped) {
    console.error(`✖ ${plan.dropped} ejercicio(s) no válidos. Corrígelos y vuelve a publicar (no se ha publicado nada):`);
    const ok = new Set(plan.items.map((x) => x.id));
    draft.items.forEach((it, i) => { if (!it || !ok.has(it.id)) console.error(`  - items[${i}] ${(it && (it.answer || it.structure)) || ""}: ${problems(it).join("; ")}`); });
    fs.writeFileSync(file, JSON.stringify(draft, null, 2) + "\n", "utf8"); // con los ids ya puestos
    process.exit(1);
  }
  if (plan.droppedFixes) console.error(`⚠ ${plan.droppedFixes} corrección(es) descartadas: cada una necesita said y better distintos.`);
  fs.mkdirSync(DIR, { recursive: true });
  const out = path.join(DIR, `plan-para-app-${today}.json`);
  if (fs.existsSync(out)) { console.error(`✖ Ya hay un plan de hoy (${rel(out)}). La app solo coge un plan por día: bórralo si quieres sustituirlo antes de que la app lo lea.`); process.exit(1); }
  fs.writeFileSync(out, JSON.stringify(Plan.toFile(plan), null, 2) + "\n", "utf8");
  const cloud = nube.upload(out), phone = toBridge(out);
  console.log(`✓ ${rel(out)} · ${plan.items.length} ejercicios · ${plan.fixes.length} correcciones · ${plan.tips.length} consejos · ${plan.topics.length} temas`);
  console.log(cloud
    ? "→ Subido a la nube: la app lo añadirá sola la próxima vez que la abras."
    : phone
    ? `→ En el iPhone: Copia de seguridad → Importar copia → Archivos → OneDrive → ${FOLDER} → ${path.basename(out)}.`
    : "→ En la app: Copia de seguridad → Importar copia (con npm start en el ordenador se añade solo).");
}

const cmd = process.argv[2];
if (cmd === "estado") cmdEstado();
else if (cmd === "publicar") cmdPublicar();
else { console.log("Uso: node scripts/plan.js <estado | publicar progreso/plan-borrador.json>"); process.exit(cmd ? 1 : 0); }
