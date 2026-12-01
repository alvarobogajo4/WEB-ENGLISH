/* Tu cuenta (Firebase) — lado del ordenador, para el tutor (/fluidez-activa, /plan-del-dia,
 * /chequeo-nivel). Sin dependencias: usa las API REST públicas de Firebase con la
 * configuración web de la app (js/firebase-config.js, datos no secretos).
 *
 *   node scripts/cuenta.js entrar   → pide tu email y contraseña UNA vez y guarda en
 *                                     progreso/cuenta.json un permiso renovable (no la
 *                                     contraseña). progreso/ nunca se sube a GitHub.
 *   node scripts/cuenta.js estado   → con qué cuenta está conectado el ordenador
 *   node scripts/cuenta.js salir    → borra ese permiso de este ordenador
 *
 * Para los demás scripts (vía scripts/nube.js):
 *   pullState(dir) → baja tu progreso a <dir>/nube-estado.json (formato de copia de la app)
 *   upload(file)   → deja un archivo para la app en tu «buzón» (campo inbox de tu
 *                    documento); la app lo añade sola al abrirse y lo vacía.
 * Sin cuenta configurada, sin conexión o en modo prueba (FLUIDEZ_DIR sin E20_CUENTA=1):
 * no hace nada y nube.js sigue con el gist de GitHub. */
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { State } = require("../js/core.js");

const ROOT = path.join(__dirname, "..");
const CRED = () => path.join(process.env.E20_CUENTA_DIR || path.join(ROOT, "progreso"), "cuenta.json");
const enabled = () => !process.env.FLUIDEZ_DIR || process.env.E20_CUENTA === "1";

function config() {
  const sandbox = { window: {} };
  try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/firebase-config.js"), "utf8"), sandbox); } catch (_) { return null; }
  const c = sandbox.window.E20_FIREBASE_CONFIG;
  return c && c.apiKey && c.projectId ? c : null;
}
const readCred = () => { try { return JSON.parse(fs.readFileSync(CRED(), "utf8")); } catch (_) { return null; } };
function saveCred(c) {
  fs.mkdirSync(path.dirname(CRED()), { recursive: true });
  fs.writeFileSync(CRED(), JSON.stringify(c, null, 2), { encoding: "utf8", mode: 0o600 });
}

async function post(url, body, form = false) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": form ? "application/x-www-form-urlencoded" : "application/json" },
    body: form ? new URLSearchParams(body).toString() : JSON.stringify(body)
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((data.error && (data.error.message || data.error)) || `HTTP ${r.status}`);
  return data;
}

/* Inicia sesión con email y contraseña y guarda el permiso renovable. */
async function signIn(email, password) {
  const c = config();
  if (!c) throw new Error("La app no tiene configurada la cuenta (js/firebase-config.js).");
  const d = await post(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${c.apiKey}`, { email, password, returnSecureToken: true });
  saveCred({ email: d.email, uid: d.localId, refreshToken: d.refreshToken, projectId: c.projectId });
  return { email: d.email, uid: d.localId };
}

/* Token de acceso vigente (se renueva con el permiso guardado). */
async function token() {
  const c = config(), cred = readCred();
  if (!c || !cred || cred.projectId !== c.projectId) return null;
  const d = await post(`https://securetoken.googleapis.com/v1/token?key=${c.apiKey}`, { grant_type: "refresh_token", refresh_token: cred.refreshToken }, true);
  if (d.refresh_token && d.refresh_token !== cred.refreshToken) saveCred({ ...cred, refreshToken: d.refresh_token });
  return { idToken: d.id_token, uid: d.user_id || cred.uid, projectId: c.projectId };
}

const docUrl = (t) => `https://firestore.googleapis.com/v1/projects/${t.projectId}/databases/(default)/documents/users/${t.uid}`;

/* Tu progreso tal como lo guarda la app (objeto de estado) o null. */
async function readState() {
  const t = await token();
  if (!t) return null;
  const r = await fetch(docUrl(t), { headers: { Authorization: `Bearer ${t.idToken}` } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Firestore respondió ${r.status}`);
  const d = await r.json();
  const s = d.fields && d.fields.state && d.fields.state.stringValue;
  return s ? { state: JSON.parse(s), updatedAt: d.updateTime } : null;
}

/* Nombre de archivo → clave del buzón (solo letras, números y _ : válida como campo). */
const inboxKey = (name) => "f_" + String(name).replace(/[^A-Za-z0-9]/g, "_");

/* Deja un archivo en el buzón sin tocar el resto del documento. */
async function putInbox(file) {
  const t = await token();
  if (!t) return false;
  const name = path.basename(file), key = inboxKey(name);
  const value = JSON.stringify({ name, content: fs.readFileSync(file, "utf8") });
  const url = `${docUrl(t)}?updateMask.fieldPaths=inbox.${key}`;
  const r = await fetch(url, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${t.idToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ fields: { inbox: { mapValue: { fields: { [key]: { stringValue: value } } } } } })
  });
  return r.ok;
}

/* ---- Lo que usa scripts/nube.js (síncrono para no cambiar los scripts del tutor) ----
 * Se ejecuta este mismo archivo en un proceso aparte y se espera su resultado. */
const { execFileSync } = require("node:child_process");
function runSync(cmd, arg) {
  try {
    return execFileSync(process.execPath, [__filename, cmd, arg || ""], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 30000, env: process.env }).trim();
  } catch (_) { return ""; }
}
function configured() { return enabled() && !!config() && !!readCred(); }
function pullState(dir) {
  if (!configured()) return null;
  const out = runSync("_pull", dir);
  return out && fs.existsSync(out) ? out : null;
}
function upload(file) {
  if (!configured()) return false;
  return runSync("_put", file) === "ok";
}

module.exports = { configured, pullState, upload, signIn, readState, putInbox, inboxKey, config };

/* ---- Línea de órdenes ---- */
function ask(q, hidden = false) {
  return new Promise((resolve) => {
    const rl = require("node:readline").createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) rl._writeToOutput = (s) => { if (s.includes(q)) process.stdout.write(s); };
    rl.question(q, (a) => { rl.close(); if (hidden) process.stdout.write("\n"); resolve(a); });
  });
}

if (require.main === module) {
  const [cmd, arg] = process.argv.slice(2);
  (async () => {
    if (cmd === "_pull") {
      const r = await readState();
      if (!r) return;
      const dir = arg || path.join(ROOT, "progreso");
      fs.mkdirSync(dir, { recursive: true });
      const outFile = path.join(dir, "nube-estado.json");
      const t = new Date(r.updatedAt || Date.now());
      fs.writeFileSync(outFile, JSON.stringify({ ...State.toExport(State.normalize(r.state), t), source: "cuenta" }), "utf8");
      fs.utimesSync(outFile, t, t);
      process.stdout.write(outFile);
    } else if (cmd === "_put") {
      process.stdout.write((await putInbox(arg)) ? "ok" : "no");
    } else if (cmd === "entrar") {
      if (!config()) return console.log("La app aún no tiene cuenta configurada (js/firebase-config.js).");
      console.log("Conecta este ordenador con tu cuenta de English 20 (la misma de la app).");
      console.log("La contraseña no se guarda: solo un permiso renovable en progreso/cuenta.json (fuera de git).\n");
      const email = (arg || await ask("Email: ")).trim();
      const pass = await ask("Contraseña: ", true);
      try {
        const u = await signIn(email, pass);
        const r = await readState();
        console.log(`\n✓ Conectado como ${u.email}.${r ? " Tu progreso está en la nube y el tutor ya puede leerlo." : " Aún no hay progreso guardado: entra en la app con esta cuenta."}`);
      } catch (e) { console.log(`\n✗ No se pudo entrar: ${e.message === "INVALID_LOGIN_CREDENTIALS" ? "email o contraseña incorrectos" : e.message}`); process.exitCode = 1; }
    } else if (cmd === "estado") {
      const cred = readCred();
      if (!config()) return console.log("La app aún no tiene cuenta configurada.");
      if (!cred) return console.log("Este ordenador no está conectado a tu cuenta. Ejecuta: node scripts/cuenta.js entrar");
      try {
        const r = await readState();
        console.log(`Conectado como ${cred.email}. ${r ? `Último guardado de la app: ${r.updatedAt}.` : "Aún no hay progreso guardado en la cuenta."}`);
      } catch (e) { console.log(`Conectado como ${cred.email}, pero no se pudo leer la nube: ${e.message}`); }
    } else if (cmd === "salir") {
      try { fs.unlinkSync(CRED()); console.log("Este ordenador ya no está conectado a tu cuenta."); } catch (_) { console.log("No estaba conectado."); }
    } else {
      console.log("Uso: node scripts/cuenta.js entrar | estado | salir");
    }
  })().catch((e) => { if (!String(cmd).startsWith("_")) console.log(`Error: ${e.message}`); process.exitCode = 1; });
}
