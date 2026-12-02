/* =============================================================================
 * English 20 Minutes — Lógica de la aplicación
 * -----------------------------------------------------------------------------
 * Módulos (IIFE, sin dependencias):
 *   Util      → helpers de fechas, DOM, aleatoriedad
 *   Store     → persistencia en localStorage (versionada, tolerante a fallos)
 *   Content   → acceso a pools de contenido (incluido el banco personal)
 *   SRS       → repetición espaciada SM-2 por id de ítem + registro de patrones de error
 *   Stats     → agregados para el panel (precisión, estrellas, errores recurrentes, nivel)
 *   Speech    → síntesis de voz (pronunciación y audios de listening, voz por hablante)
 *   Voice     → dictado (reconocimiento de voz) para el bloque de producción
 *   Session   → motor de la sesión de 20 min (repaso 4 · oído 4 · soltura 4/3/2 12)
 *   Views     → render de pantallas (home, sesión, resumen)
 *   App       → arranque, delegación de eventos, atajos de teclado
 * ========================================================================== */
(function () {
  "use strict";

  const D = window.E20_DATA;
  const C = window.E20_CORE;
  if (!D || !C) { document.getElementById("app").textContent = `Error: no se pudo cargar ${!D ? "data_c1.js" : "core.js"}`; return; }

  const BLOCK_ORDER = ["review", "listening", "fluency"];
  const blockSeconds = (k) => (D.BLOCK_META[k] && D.BLOCK_META[k].seconds) || 300;
  /* Soltura 4/3/2 (Nation): el mismo mensaje tres veces con menos tiempo cada vez.
   * La presión de tiempo con contenido ya conocido es lo que automatiza los chunks. */
  const ROUNDS = [120, 90, 60];
  const ROUND_MIN_WORDS = [15, 10, 10];
  const CUSTOM_PER_SESSION = 2;
  const FIXES_PER_SESSION = 3; // tus errores corregidos por la IA que vuelven en el repaso
  /* Zona del Skills Lab → tipo de error con el que se guarda una corrección de la IA. */
  const FIX_TYPE_OF = { connectors: "connector", phrasalVerbs: "collocation", idioms: "vocabulary", transformations: "grammar" };
  const ERRORS_PER_BLOCK = 10; // ítems en el repaso de errores
  const ERROR_BLOCKS = ["review"]; // bloque rápido donde se repasan los patrones
  const OPTION_KINDS = ["register", "gap", "move", "trap", "natural", "fixpick"];
  /* «Entrenar» en silencio: todo se hace tocando (gimnasio, transporte…).
   * Pesos del reparto entre pools; los de 1 entran de vez en cuando. */
  const TRAIN_MINUTES = [3, 5, 10];
  const TRAIN_WEIGHTS = {
    errorSpot: 3, grammar: 3, wordOrder: 2, natural: 2, everydayVocab: 2, traps: 2, connectors: 2, phrasalVerbs: 2,
    conversation: 1, meetingMoves: 1, collocations: 1, idioms: 1, registerUpgrade: 1, hrVocab: 1, match: 1
  };
  const TRAIN_MAX = { match: 2 };
  const PRODUCE_KINDS = ["move", "register"]; // ítems con «dilo antes de verlo»
  const POOL_KIND = {
    registerUpgrade: "register", collocations: "gap", hrVocab: "gap", everydayVocab: "gap", grammar: "gap",
    meetingMoves: "move", conversation: "move", traps: "trap", listening: "listen", challenges: "challenge", custom: "card", fixes: "fix",
    errorSpot: "spot", wordOrder: "order", natural: "natural", match: "match",
    connectors: "gap", phrasalVerbs: "gap", idioms: "gap", transformations: "transform"
  };
  /* Skills Lab: zonas fuera de la sesión diaria (ver GYM_ZONES en data_c1.js). */
  const GYM = D.GYM_ZONES || [];
  /* «Para ti»: ejercicios nuevos sobre tus fallos que prepara /plan-del-dia en el PC.
   * Solo aparece cuando hay alguno. Cada ítem lleva src = el pool de origen. */
  const PERSONAL_ZONE = { id: "personal", pool: "personal", title: "Para ti", subtitle: "Ejercicios nuevos sobre tus fallos, preparados por tu tutor", accent: "rose", recognize: 3, produce: 4 };
  const PERSONAL_PER_SESSION = 2; // ejercicios «Para ti» en el repaso de la sesión diaria
  const allZones = () => [...GYM, ...(Store.state.personal.length ? [PERSONAL_ZONE] : [])];
  const zoneOf = (id) => allZones().find((z) => z.id === id) || null;
  const zoneOfPool = (pool) => allZones().find((z) => z.pool === pool) || null;
  const srcPool = (pool, it) => (pool === "personal" ? it.src : pool);
  // Un ítem del Skills Lab se reconoce (hueco con opciones) si tiene sentence; si no, se produce.
  const gymKind = (it) => (it.sentence ? "gap" : "transform");
  const TASK_KINDS = ["transform", "free"]; // producción corregida offline / con IA / autoevaluada
  const VOCAB_TYPE = { phrasal: "Phrasal verb", idiom: "Expresión", collocation: "Colocación", word: "Palabra" };
  const ERROR_STATUS = {
    critical: { label: "Crítico", cls: "bg-rose-500/15 text-rose-300" },
    emerging: { label: "Emergente", cls: "bg-amber-400/15 text-amber-300" },
    resolved: { label: "Superado", cls: "bg-emerald-500/15 text-emerald-300" }
  };
  /* Registro de la versión "buena" en registerUpgrade. */
  const TONE = {
    natural:  { label: "Natural", cls: "bg-emerald-500/10 text-emerald-300", note: "" },
    formal:   { label: "Formal", cls: "bg-sky-500/10 text-sky-300", note: "Registro formal: perfecto para un informe o un comité; en una charla con tu equipo puedes decirlo más sencillo." },
    buzzword: { label: "Jerga corporativa", cls: "bg-amber-400/10 text-amber-300", note: "Jerga corporativa: entiéndela y úsala con moderación. Con un jefe australiano, el inglés claro y directo suele causar mejor impresión." }
  };
  const PRIVACY_NOTE = "El dictado lo procesa tu navegador en servidores externos (Google, Microsoft o Apple): no dictes datos reales ni confidenciales de la empresa.";

  /* Clases Tailwind completas (el CDN las detecta en el DOM en tiempo de ejecución). */
  const ACCENT = {
    amber:   { text: "text-amber-400",   bg: "bg-amber-400",   soft: "bg-amber-400/10",   border: "border-amber-400/40" },
    sky:     { text: "text-sky-400",     bg: "bg-sky-400",     soft: "bg-sky-400/10",     border: "border-sky-400/40" },
    violet:  { text: "text-violet-400",  bg: "bg-violet-400",  soft: "bg-violet-400/10",  border: "border-violet-400/40" },
    emerald: { text: "text-emerald-400", bg: "bg-emerald-400", soft: "bg-emerald-400/10", border: "border-emerald-400/40" },
    rose:    { text: "text-rose-400",    bg: "bg-rose-400",    soft: "bg-rose-400/10",    border: "border-rose-400/40" }
  };
  const accentOf = (block) => {
    const z = block === "gym" && typeof Session !== "undefined" && Session.s ? zoneOf(Session.s.zone) : null;
    return ACCENT[z ? z.accent : D.BLOCK_META[block].accent] || ACCENT.sky;
  };

  /* ------------------------------------------------------------------ Util */
  const Util = C.Util;

  /* ----------------------------------------------------------------- Store */
  const Store = (() => {
    const KEY = "e20_c1_v1"; // se mantiene la clave para conservar el progreso existente
    let state = C.State.fresh();
    let persistent = true;
    let recoveredKey = null; // clave de la copia del progreso ilegible, si la hubo

    function load() {
      let raw = null;
      try { raw = localStorage.getItem(KEY); }
      catch (e) { persistent = false; return; } // almacenamiento bloqueado (modo privado…)
      if (!raw) return;
      try { state = C.State.normalize(JSON.parse(raw)); }
      catch (e) {
        // No sobrescribimos a ciegas: se guarda una copia del contenido ilegible.
        state = C.State.fresh();
        try {
          // Reutiliza la copia si ya existe (evita duplicarla en cada recarga).
          const prefix = `${KEY}_corrupt_`;
          recoveredKey = Object.keys(localStorage).find((k) => k.startsWith(prefix) && localStorage.getItem(k) === raw) || null;
          if (!recoveredKey) { recoveredKey = prefix + Date.now(); localStorage.setItem(recoveredKey, raw); }
        } catch (_) { recoveredKey = "(no se pudo guardar copia)"; }
      }
    }
    function save() {
      try { localStorage.setItem(KEY, JSON.stringify(state)); persistent = true; }
      catch (e) { persistent = false; }
      Sync.schedule();
      Nube.markDirty();
      Cuenta.markDirty();
    }
    function reset() { state = C.State.fresh(); save(); }
    function replace(next) { state = next; recoveredKey = null; save(); }
    function dismissRecovered() { recoveredKey = null; }

    /* Pide al navegador que no borre los datos por falta de espacio o inactividad. */
    function requestPersist() {
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (_) {}
    }

    return {
      load, save, reset, replace, dismissRecovered, requestPersist,
      get state() { return state; }, get persistent() { return persistent; }, get recoveredKey() { return recoveredKey; }
    };
  })();

  /* ------------------------------------------------------------------ Sync */
  /* Con `npm start` (scripts/serve.js) la app se sincroniza sola con progreso/:
   *   - guarda su estado en progreso/app-estado.json (lo lee /fluidez-activa),
   *   - añade los archivos que dejan las skills (banco-para-app-*, nivel-para-app-*).
   * Con doble clic o con otro servidor no hace nada: sigue la copia manual. */
  const Sync = {
    on: false, timer: null, note: "",
    async init() {
      if (!location.protocol.startsWith("http")) return;
      try {
        const r = await fetch("./api/ping", { cache: "no-store" });
        if (!r.ok) return;
        this.on = (await r.json()).app === "english-20-minutes";
      } catch (_) { return; }
      if (!this.on) return;
      await this.pull();
      this.push();
      if (App.view === "home") Views.render();
    },
    async pull() {
      let files = [];
      try { files = (await (await fetch("./api/inbox", { cache: "no-store" })).json()).files || []; } catch (_) { return; }
      const st = Store.state, notes = [];
      for (const f of files) {
        if (st.settings.synced.includes(f.name)) continue;
        try {
          const parsed = C.State.parseFile(JSON.stringify(f.data));
          if (parsed.kind === "bank" || parsed.kind === "nivel" || parsed.kind === "plan") notes.push(App.applyFile(parsed));
        } catch (_) { /* archivo no válido: se ignora y no se vuelve a intentar */ }
        st.settings.synced = [...st.settings.synced, f.name].slice(-100);
      }
      if (notes.length) { this.note = notes.join(" "); Store.save(); }
    },
    schedule() {
      if (!this.on) return;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.push(), 2000);
    },
    push(keepalive = false) {
      if (!this.on) return;
      clearTimeout(this.timer);
      const body = JSON.stringify(C.State.toExport(Store.state));
      fetch("./api/app-estado", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: keepalive && body.length < 60000 }).catch(() => {});
    }
  };

  /* ------------------------------------------------------------------ Nube */
  /* Guardado automático en un gist secreto de la cuenta de GitHub del alumno.
   * - La llave (token con permiso solo para gists) vive en localStorage aparte
   *   (clave e20_cloud): nunca entra en las copias exportadas.
   * - Cada cambio se sube a los pocos segundos (estado.json).
   * - Al abrir la app: se añaden los archivos que dejan las skills del ordenador
   *   (banco-/nivel-para-app-…) y, si otro dispositivo guardó algo más nuevo, se usa
   *   (C.Cloud.decide). Si los dos cambiaron, se pregunta. */
  const Nube = {
    KEY: "e20_cloud", API: "https://api.github.com",
    TOKEN_URL: "https://github.com/settings/tokens/new?scopes=gist&description=English%2020%20(app)",
    cfg: {}, timer: null, status: "", error: "", conflict: null, busy: false,
    load() {
      try { this.cfg = JSON.parse(localStorage.getItem(this.KEY) || "{}") || {}; } catch (_) { this.cfg = {}; }
      if (!this.cfg.device) { this.cfg.device = `d-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`; this.saveCfg(); }
    },
    saveCfg() { try { localStorage.setItem(this.KEY, JSON.stringify(this.cfg)); } catch (_) { /* sin almacenamiento */ } },
    get on() { return !!(this.cfg.token && this.cfg.gistId); },
    async api(path, opts = {}) {
      const r = await fetch(this.API + path, {
        ...opts,
        headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${this.cfg.token}`, ...(opts.body ? { "Content-Type": "application/json" } : {}) }
      });
      if (!r.ok) throw Object.assign(new Error(r.status === 401 ? "La llave no es válida o ha caducado." : `GitHub respondió ${r.status}.`), { status: r.status });
      return r.status === 204 ? null : r.json();
    },
    localEmpty() { const st = Store.state; return !st.sessions.length && !Object.keys(st.items).length && !st.custom.length; },

    /* Conectar: valida la llave, busca el gist (o lo crea) y sincroniza por primera vez. */
    async connect(token) {
      token = String(token || "").trim();
      if (!/^(ghp_|github_pat_|gho_)[A-Za-z0-9_]{20,}$/.test(token)) throw new Error("Eso no parece una llave de GitHub: empieza por «ghp_». Cópiala entera.");
      this.cfg.token = token;
      try {
        const gists = await this.api("/gists?per_page=100");
        let g = gists.find((x) => x.description === C.Cloud.DESCRIPTION);
        if (!g) g = await this.api("/gists", { method: "POST", body: JSON.stringify({ description: C.Cloud.DESCRIPTION, public: false, files: { "LEEME.md": { content: "Progreso de la app English 20 Minutes. Lo actualiza la app sola: no lo edites ni lo borres." } } }) });
        this.cfg.gistId = g.id;
        this.cfg.lastSyncAt = 0;
        this.saveCfg();
      } catch (e) { delete this.cfg.token; delete this.cfg.gistId; this.saveCfg(); throw e; }
      await this.sync();
    },
    disconnect() { delete this.cfg.token; delete this.cfg.gistId; this.cfg.lastSyncAt = 0; this.saveCfg(); this.status = ""; this.conflict = null; },

    markDirty() {
      if (!this.on || this.applying) return;
      this.cfg.localChangedAt = Date.now(); this.saveCfg();
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.push(), 4000);
    },
    payload() { return JSON.stringify({ ...C.State.toExport(Store.state), device: this.cfg.device }); },
    async push(keepalive = false) {
      if (!this.on || this.conflict) return;
      clearTimeout(this.timer);
      const content = this.payload();
      try {
        await this.api(`/gists/${this.cfg.gistId}`, { method: "PATCH", body: JSON.stringify({ files: { [C.Cloud.STATE_FILE]: { content } } }), keepalive: keepalive && content.length < 60000 });
        this.cfg.lastSyncAt = Date.now(); this.saveCfg();
        this.error = ""; this.status = "saved";
      } catch (e) { this.error = e.message || "Sin conexión"; }
      this.refresh();
    },
    async fileText(f) { return f.truncated ? (await fetch(f.raw_url)).text() : f.content; },

    /* Al abrir la app o volver a ella. */
    async sync() {
      if (!this.on || this.busy) return;
      this.busy = true;
      try {
        const g = await this.api(`/gists/${this.cfg.gistId}`);
        const files = g.files || {};
        const notes = [];
        this.error = "";
        // 1) Primero se decide con el estado ANTES de tocar nada (si no, añadir el
        //    banco marcaría este dispositivo como cambiado y saldría un falso conflicto).
        const sf = files[C.Cloud.STATE_FILE];
        let remote = null;
        if (sf) { try { remote = JSON.parse(await this.fileText(sf)); } catch (_) { remote = null; } }
        const action = C.Cloud.decide({ remote, device: this.cfg.device, lastSyncAt: this.cfg.lastSyncAt || 0, localChangedAt: this.cfg.localChangedAt || 0, localEmpty: this.localEmpty() });
        if (action === "adopt") { this.adopt(remote); notes.push("Progreso actualizado con lo que hiciste en otro dispositivo."); }
        if (action === "conflict") this.conflict = remote;
        else {
          // 2) Lo que dejan las skills del ordenador: solo AÑADE.
          for (const [name, f] of Object.entries(files)) {
            if (!C.Cloud.INBOX_RE.test(name) || Store.state.settings.synced.includes(name)) continue;
            try {
              const parsed = C.State.parseFile(await this.fileText(f));
              if (parsed.kind === "bank" || parsed.kind === "nivel" || parsed.kind === "plan") notes.push(App.applyFile(parsed));
            } catch (_) { /* archivo no válido: se ignora */ }
            Store.state.settings.synced = [...Store.state.settings.synced, name].slice(-100);
            Store.save();
          }
          // 3) Se sube el resultado.
          await this.push();
        }
        if (notes.length) Sync.note = notes.join(" ");
      } catch (e) { this.error = e.message || "Sin conexión: se guardará cuando vuelva la red."; }
      finally { this.busy = false; }
      this.refresh();
    },
    adopt(remote) {
      const next = C.State.normalize(remote.state);
      this.applying = true;
      Store.replace(next);
      this.applying = false;
      this.cfg.lastSyncAt = Date.now(); this.cfg.localChangedAt = this.cfg.lastSyncAt; this.saveCfg();
      this.status = "saved";
    },
    resolve(useCloud) {
      const remote = this.conflict;
      this.conflict = null;
      if (useCloud && remote) this.adopt(remote); else this.push();
      this.refresh();
    },
    refresh() { if (["home", "github"].includes(App.view)) Views.render(); }
  };

  /* ---------------------------------------------------------------- Cuenta */
  /* Tu cuenta (Firebase, js/cuenta.js): el mismo progreso en el móvil, la tablet y el PC.
   * Sincronizar = leer la nube, fusionar con este dispositivo (C.Merge: nada se pierde)
   * y subir el resultado. Se hace al abrir la app, al volver a ella y unos segundos
   * después de cada respuesta. Sin configuración (js/firebase-config.js) no hace nada. */
  const Cuenta = {
    user: null, phase: "off", error: "", note: "", lastSync: 0, busy: false, again: false, timer: null, applying: false,
    draftEmail: "", // el email escrito se conserva si un intento falla (la contraseña no se guarda)
    SKIP_KEY: "e20_sin_cuenta", // «Continuar sin cuenta»: no volver a mostrar la pantalla de entrada
    get skipped() { try { return localStorage.getItem(this.SKIP_KEY) === "1"; } catch (_) { return false; } },
    set skipped(v) { try { if (v) localStorage.setItem(this.SKIP_KEY, "1"); else localStorage.removeItem(this.SKIP_KEY); } catch (_) {} },
    get configured() { return !!(window.E20_FIREBASE_CONFIG && window.E20_CUENTA); },
    get api() { return window.E20_CUENTA; },
    /* En la app instalada de iOS la ventana de Google puede fallar: allí se entra con email. */
    get googleOk() { return !(window.navigator.standalone === true); },
    async init() {
      if (!this.configured) return;
      this.phase = "loading";
      try {
        await this.api.load(window.E20_FIREBASE_CONFIG);
        this.api.onUser((u) => {
          this.user = u;
          this.phase = u ? "in" : "out";
          if (u) {
            if (App.view === "entrada") App.go("home");
            this.sync();
          } else if (!this.skipped && ["home", "perfil"].includes(App.view)) App.go("entrada");
          else this.refresh();
        });
      } catch (_) { this.phase = "error"; this.error = "No se pudo conectar con tu cuenta (¿sin conexión?). Tu progreso sigue guardado en este dispositivo."; this.refresh(); }
    },
    markDirty() {
      if (!this.user || this.applying) return;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.sync(), 4000);
    },
    async sync() {
      if (!this.user) return;
      if (this.busy) { this.again = true; return; }
      this.busy = true;
      let changed = false;
      try {
        const uid = this.user.uid;
        const remote = await this.api.read(uid);
        const local = Store.state;
        const merged = remote && remote.state ? C.Merge.states(local, remote.state) : C.State.normalize(local);
        if (!C.Merge.same(merged, local)) {
          this.applying = true; Store.replace(merged); this.applying = false; changed = true;
          this.note = "Progreso actualizado con lo que hiciste en otro dispositivo.";
        }
        if (!remote || !remote.state || !C.Merge.same(merged, remote.state)) await this.api.write(uid, merged, Nube.cfg.device || "");
        // Buzón del tutor del ordenador (/fluidez-activa, /plan-del-dia, /chequeo-nivel): se añade
        // una sola vez (por nombre de archivo, como con GitHub) y se vacía.
        const inbox = (remote && remote.inbox) || [];
        if (inbox.length) {
          const notes = [], done = [];
          for (const f of inbox) {
            done.push(f.key);
            if (!C.Cloud.INBOX_RE.test(f.name) || Store.state.settings.synced.includes(f.name)) continue;
            try {
              const parsed = C.State.parseFile(f.content);
              if (["bank", "nivel", "plan"].includes(parsed.kind)) notes.push(App.applyFile(parsed));
            } catch (_) { /* archivo no válido: se ignora */ }
            Store.state.settings.synced = [...Store.state.settings.synced, f.name].slice(-100);
          }
          Store.save();
          await this.api.clearInbox(uid, done);
          if (notes.length) { this.note = notes.join(" "); changed = true; }
        }
        this.lastSync = Date.now(); this.error = "";
      } catch (e) { this.applying = false; this.error = e.message || "Sin conexión: se guardará cuando vuelva la red."; }
      finally {
        this.busy = false;
        if (this.again) { this.again = false; setTimeout(() => this.sync(), 500); }
      }
      this.refresh(changed);
    },
    async run(fn, okNote = "") {
      this.error = ""; this.note = "";
      try { await fn(); if (okNote) this.note = okNote; } catch (e) { this.error = e.message; }
      this.refresh(true);
    },
    /* Reiniciar con la cuenta activa: el progreso vacío sustituye al de la nube (sin fusionar,
     * o la siguiente sincronización lo traería de vuelta). */
    async resetRemote() {
      if (!this.user) return;
      try { await this.api.write(this.user.uid, Store.state, Nube.cfg.device || ""); this.lastSync = Date.now(); }
      catch (e) { this.error = e.message; }
    },
    signOut() { this.skipped = false; this.run(() => this.api.signOut(), "Has cerrado sesión. Tu progreso sigue en este dispositivo y en tu cuenta."); },
    /* Vuelve a pintar el inicio o «Mi progreso», salvo si estás escribiendo en un campo. */
    refresh(force = false) {
      if (!["home", "progreso", "perfil", "entrada"].includes(App.view)) return;
      const a = document.activeElement;
      if (!force && a && ["INPUT", "TEXTAREA"].includes(a.tagName)) return;
      Views.render();
    }
  };

  /* -------------------------------------------------------------------- AI */
  /* Corrección con IA (Claude) a través de un servidor intermedio propio (worker/):
   * la llave de Anthropic vive allí; aquí solo se guarda la dirección del servidor
   * y una llave de acceso personal. Ninguna de las dos viaja en las copias
   * exportadas (están en su propia clave de localStorage, como la de la nube).
   * Sin conexión, sin llave o si el servidor falla, la app corrige sin IA. */
  const AI = {
    KEY: "e20_ai",
    TIMEOUT: 15000,
    cfg: {},
    load() { try { const c = JSON.parse(localStorage.getItem(this.KEY) || "{}"); this.cfg = c && typeof c === "object" ? c : {}; } catch (_) { this.cfg = {}; } },
    save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.cfg)); } catch (_) { /* sin almacenamiento */ } },
    get on() { return !!(this.cfg.url && this.cfg.key); },
    ready() { return this.on && navigator.onLine !== false; },
    validUrl(url) {
      try {
        const u = new URL(url);
        return u.protocol === "https:" || (u.protocol === "http:" && ["127.0.0.1", "localhost"].includes(u.hostname));
      } catch (_) { return false; }
    },
    SPEECH_TIMEOUT: 50000, // un reto hablado entero tarda más que una frase
    async request(body, cfg = this.cfg, timeout = this.TIMEOUT) {
      const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), timeout);
      let r;
      try {
        r = await fetch(cfg.url, {
          method: "POST", signal: ctrl.signal,
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.key}` },
          body: JSON.stringify(body)
        });
      } catch (e) {
        throw new Error(e.name === "AbortError" ? "El corrector ha tardado demasiado." : "No se pudo contactar con el corrector (¿sin conexión?).");
      } finally { clearTimeout(timer); }
      if (r.status === 401 || r.status === 403) throw new Error("La llave de acceso no es válida.");
      if (r.status === 429) throw new Error("Has llegado al límite diario de correcciones con IA.");
      if (!r.ok) throw new Error(`El corrector no ha podido responder (${r.status}).`);
      try { return await r.json(); } catch (_) { throw new Error("Respuesta del corrector ilegible."); }
    },
    async connect(url, key) {
      url = String(url || "").trim(); key = String(key || "").trim();
      if (!this.validUrl(url)) throw new Error("La dirección debe empezar por https://");
      if (key.length < 16) throw new Error("La llave de acceso es demasiado corta.");
      const cfg = { url, key };
      const res = await this.request({ ping: true }, cfg);
      if (!res || res.ok !== true) throw new Error("Ese servidor no parece el corrector de English 20.");
      this.cfg = cfg;
      this.save();
    },
    disconnect() { this.cfg = {}; this.save(); },
    async check(payload) {
      const fb = C.Answer.feedback(await this.request(payload));
      if (!fb) throw new Error("El corrector ha devuelto una respuesta incompleta.");
      return fb;
    },
    /* Corrige un reto hablado entero: errores que más se notan, versión B2+ y expresiones. */
    async review(payload) {
      const rv = C.Fix.review(await this.request({ mode: "speech", ...payload }, this.cfg, this.SPEECH_TIMEOUT));
      if (!rv) throw new Error("El corrector ha devuelto una respuesta incompleta.");
      return rv;
    }
  };

  /* --------------------------------------------------------------- Content */
  const Content = {
    pool(name) {
      if (name === "custom") return Store.state.custom.map((w) => ({ ...w, domain: "mine", level: "b2" }));
      if (name === "notes") return Store.state.hoy.notes.map((n) => ({ ...n, domain: "mine", level: "b2" })); // apunte rápido
      if (name === "personal") return Store.state.personal;
      if (name === "fixes") return Store.state.fixes.map((f) => ({ ...f, domain: "mine", level: "b2" }));
      return D.BLOCKS[name] || [];
    },
    levelOf(it, pool) { return it.level || D.POOL_DEFAULT_LEVEL[pool]; },
    /* Patrón de error al que pertenece un ítem: { key, label }. La clave es estable
     * (se guarda en el progreso); la etiqueta es la que se muestra. */
    patternOf(pool, it) {
      switch (pool) {
        case "grammar": return { key: `g:${it.topic}`, label: `Gramática · ${it.topic}` };
        case "traps": return { key: `t:${it.category}`, label: `Trampa · ${D.TRAP_CATEGORIES[it.category] || it.category}` };
        case "meetingMoves":
        case "conversation": return { key: `f:${it.fn}`, label: `${pool === "meetingMoves" ? "Reunión" : "Conversación"} · ${D.MOVE_FUNCTIONS[it.fn] || it.fn}` };
        case "everydayVocab":
        case "collocations":
        case "hrVocab": {
          const t = it.type || pool;
          return { key: `v:${t}`, label: `Vocabulario · ${t === "HR term" ? "Términos de HR" : VOCAB_TYPE[t] || D.POOL_LABEL[pool]}` };
        }
        case "registerUpgrade": return { key: `r:${it.tone || "c1"}`, label: `Registro C1 · ${TONE[it.tone] ? TONE[it.tone].label : "General"}` };
        case "listening": {
          const counts = {};
          for (const l of it.lines) counts[l.who] = (counts[l.who] || 0) + 1;
          const who = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
          const sp = D.SPEAKERS[who];
          return { key: `l:${who}`, label: `Listening · ${sp ? `${sp.name} (${sp.lang.slice(3)})` : who}` };
        }
        case "challenges": return it.context === "social"
          ? { key: "c:social", label: "Producción · Conversación social" }
          : { key: "c:work", label: "Producción · Trabajo" };
        case "custom": return { key: "u:bank", label: "Mi banco de vocabulario" };
        case "notes": return { key: "a:notes", label: "Tus apuntes · Lo que no te salió" };
        case "personal": return this.patternOf(it.src, it); // mismo patrón que su zona de origen
        case "fixes": return C.Fix.patternOf(it);
        case "errorSpot": return { key: `s:${it.topic}`, label: `Errores típicos · ${it.topic}` };
        case "wordOrder": return { key: `o:${it.topic}`, label: `Orden de palabras · ${it.topic}` };
        case "natural": return { key: `n:${it.topic}`, label: `Suena natural · ${it.topic}` };
        case "match": return { key: `m:${it.topic}`, label: `Parejas · ${it.topic}` };
        case "connectors": return { key: `d:${it.fn}`, label: `Conectores · ${D.CONNECTOR_FUNCTIONS[it.fn] || it.fn}` };
        case "phrasalVerbs": return { key: `pv:${it.base}`, label: `Phrasal verbs · ${it.base}` };
        case "transformations": return { key: `x:${it.structure}`, label: `Reformular · ${it.structure}` };
        case "openCloze": return { key: `u2:${it.focus}`, label: `Use of English 2 · ${(D.UOE_PART2_FOCUS || {})[it.focus] || it.focus}` };
        case "uoeTexts": return { key: `ut:${it.part}`, label: `Use of English · Texto de la parte ${it.part}` };
        case "wordFormation": return { key: `u3:${it.process}`, label: `Use of English 3 · ${(D.UOE_PART3_PROCESS || {})[it.process] || it.process}` };
        case "idioms": return { key: `i:${it.register}`, label: `Expresiones · ${D.IDIOM_REGISTERS[it.register] || it.register}` };
        default: return { key: `p:${pool}`, label: D.POOL_LABEL[pool] || pool };
      }
    },
    /* id → { pool, block, domain } de todo el contenido, incluido el banco personal. */
    index() {
      const map = {};
      for (const pool of Object.keys(D.POOL_BLOCK)) {
        for (const it of this.pool(pool)) map[it.id] = { pool, block: D.POOL_BLOCK[pool], domain: it.domain };
      }
      return map;
    },
    addWord(en, es, example) {
      en = en.trim(); es = es.trim(); example = (example || "").trim();
      if (!en || !es) return false;
      const dup = Store.state.custom.find((w) => w.en.toLowerCase() === en.toLowerCase());
      if (dup) return false;
      // Id único aunque se añadan varias en el mismo milisegundo (apunte rápido).
      let id = `U-${Date.now().toString(36)}`, k = 0;
      while (Store.state.custom.some((w) => w.id === id)) id = `U-${Date.now().toString(36)}${(++k).toString(36)}`;
      Store.state.custom.push({ id, en, es, example, created: Util.today() });
      Store.save();
      return true;
    },
    /* Errores corregidos por la IA → tarjetas del repaso. Devuelve cuántas se añadieron. */
    addFixes(errors, src) {
      const r = C.Fix.fromErrors(Store.state.fixes, errors, Util.today(), src);
      if (r.added) { Store.state.fixes = r.fixes; Store.save(); }
      return r.added;
    },
    removeWord(id) {
      Store.state.custom = Store.state.custom.filter((w) => w.id !== id);
      delete Store.state.items[id];
      Store.save();
    }
  };

  /* ------------------------------------------------------------------- SRS */
  const SRS = {
    isDue(rec, today) { return C.SRS.isDue(rec, today); },

    /* Elige n ítems de una lista: repasos pendientes + nuevos (+ relleno si no onlyDue).
     * prefer(it) → true adelanta los ítems de patrones de error activos. */
    pickFrom(list, n, onlyDue = false, prefer = null) {
      return C.SRS.pickFrom(list, n, Store.state.items, Util.today(), onlyDue, Math.random, prefer);
    },

    /* En nivel B2 se priorizan los ítems B2; los C1 solo entran si faltan. */
    pick(pool, n, level, onlyDue = false, weak = null) {
      const all = Content.pool(pool);
      const prefer = weak && weak.size ? (it) => weak.has(Content.patternOf(pool, it).key) : null;
      if (level === "c1") return this.pickFrom(all, n, onlyDue, prefer);
      const pref = all.filter((it) => Content.levelOf(it, pool) === "b2");
      const others = all.filter((it) => Content.levelOf(it, pool) !== "b2");
      const out = this.pickFrom(pref, n, onlyDue, prefer);
      if (out.length < n) out.push(...this.pickFrom(others, n - out.length, onlyDue, prefer));
      return out;
    },

    /* Patrones activos (críticos y emergentes) como conjunto de claves. */
    weakKeys() { return new Set(C.Errors.ranked(Store.state.errors, Util.today()).map((x) => x.key)); },

    /* Registra una respuesta con su calidad SM-2 (0–5) y actualiza su patrón de error.
     * example = { given, expected } para guardar "tu respuesta → la correcta" si falla. */
    record(entry, q, example = null) {
      const s = Store.state, today = Util.today(), { pool, it } = entry;
      s.items[it.id] = C.SRS.nextRecord(s.items[it.id], q, today);
      const pat = Content.patternOf(pool, it);
      s.errors = C.Errors.record(s.errors, pat.key, pat.label, C.SRS.isCorrect(q), today, example ? { id: it.id, ...example } : null);
      s.daily = C.Progress.add(s.daily || {}, pool, C.SRS.isCorrect(q), today); // «Mi progreso»: aciertos por día y tipo
      Store.save();
    },

    dueCustomCount() {
      const today = Util.today();
      return Store.state.custom.filter((w) => { const r = Store.state.items[w.id]; return !r || this.isDue(r, today); }).length;
    }
  };

  /* ------------------------------------------------------------------- Hoy */
  /* Sesión de 30 minutos (js/sesion30.js + js/hoy.js) con el progreso de siempre:
   * el repaso espaciado y los errores van a Store.state.items/errors (SRS.record) y
   * los chunks aprendidos y el resumen de cada sesión, a Store.state.hoy.
   * La posición en curso se guarda en localStorage: si iOS cierra la app a mitad
   * de sesión, al volver ese mismo día se sigue en el mismo paso. */
  const S30 = window.E20_S30;
  const Hoy = {
    RUN_KEY: "e20_hoy_run",    // sesión diaria en curso
    TOPIC_KEY: "e20_tema_run", // tanda de «Practica por tema» en curso
    topicReq: null,            // { id, sub } de la tanda que se va a empezar
    available() { return !!(S30 && window.E20_HOY); },
    view() {
      const h = Store.state.hoy;
      return { items: Store.state.items, learned: h.learned, sessions: h.sessions, speakAloud: h.speakAloud, notes: h.notes, custom: Store.state.custom, focus: h.focus };
    },
    loadRun(key = this.RUN_KEY) {
      try {
        const r = JSON.parse(localStorage.getItem(key) || "null");
        return r && r.today === Util.today() ? r : null;
      } catch (_) { return null; }
    },
    adapter(kind = "daily") {
      const key = kind === "topic" ? Hoy.TOPIC_KEY : Hoy.RUN_KEY;
      return {
        view: () => Hoy.view(),
        answer: (step, q, example) => {
          const it = Content.pool(step.pool).find((x) => x.id === step.srs);
          if (it) SRS.record({ pool: step.pool, it }, q, example);
        },
        finish: (session, results) => {
          if (session.kind === "topic") {
            // Las tandas por tema no cuentan para la racha: solo se apunta la fecha.
            const k = session.sub ? `${session.topic}:${String(session.sub).toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30)}` : session.topic;
            Store.state.hoy = { ...Store.state.hoy, topicLast: { ...Store.state.hoy.topicLast, [session.topic]: Util.today(), [k]: Util.today() } };
            Store.save();
            return;
          }
          const v = S30.finish(Hoy.view(), session, results, Util.today());
          Store.state.hoy = { ...Store.state.hoy, learned: v.learned, sessions: v.sessions };
          Stats.registerSessionDay();
          Store.save();
        },
        exit: () => App.go(kind === "topic" ? "temas" : "home"),
        again: kind === "topic" ? (s0) => Hoy.startTopic(s0.topic, s0.sub) : null,
        saveRun: (snap) => { try { localStorage.setItem(key, JSON.stringify(snap)); } catch (_) { /* sin almacenamiento: no se podrá continuar tras cerrar */ } },
        clearRun: () => { try { localStorage.removeItem(key); } catch (_) {} }
      };
    },
    /* «Practica por tema»: lista de temas con su progreso y arranque de una tanda. */
    topicsAdapter() {
      return {
        topics: () => {
          const today = Util.today(), items = Store.state.items, last = Store.state.hoy.topicLast;
          return S30.TOPICS.map((t) => {
            const list = S30.topicItems(D, t.id);
            let mastered = 0, due = 0;
            for (const { it } of list) {
              const r = items[it.id];
              if (C.SRS.isMastered(r)) mastered++;
              if (r && r.seen && C.SRS.isDue(r, today)) due++;
            }
            return { id: t.id, title: t.title, subtitle: t.subtitle, total: list.length, mastered, due, last: last[t.id] || null, parts: !!t.parts, subs: S30.topicSubs(D, t.id) };
          });
        },
        startTopic: (id, sub) => Hoy.startTopic(id, sub),
        exit: () => App.go("practicar")
      };
    },
    startTopic(id, sub) { this.topicReq = { id, sub: sub || null }; App.go("tema"); },
    mountTopic(root) {
      const a = this.adapter("topic"), req = this.topicReq;
      this.topicReq = null;
      if (!req) {
        const snap = this.loadRun(this.TOPIC_KEY);
        if (snap && window.E20_HOY.resume(root, a, snap)) return;
        return App.go("temas");
      }
      const session = S30.buildTopic(D, this.view(), Util.today(), C, req.id, req.sub);
      if (!session || session.steps.length < 2) return App.go("temas");
      window.E20_HOY.start(root, a, session);
    },
    /* Apunte rápido: guarda usos reales, lo que no salió (al repaso) y palabras (al banco). */
    apunteAdapter() {
      return {
        chunks: () => Hoy.recentChunks(14),
        pending: () => S30.pendingNotes(Store.state.hoy),
        save: (log, completions) => {
          const today = Util.today();
          const before = S30.pendingNotes(Store.state.hoy).length;
          let n = 0;
          const newId = () => `N-${Date.now().toString(36)}${(n++).toString(36)}`;
          let hoy = S30.completeNotes(Store.state.hoy, completions);
          const filled = before - S30.pendingNotes(hoy).length;
          const r = S30.applyLog(hoy, log, today, newId);
          Store.state.hoy = r.hoy;
          let words = 0;
          for (const w of r.words) if (Content.addWord(w.en, w.es, "")) words++; // addWord guarda
          Store.save();
          const e = r.entry;
          const added = e.notes ? r.hoy.notes.slice(-e.notes) : [];
          return { used: e.used, notes: e.notes, notesReady: added.filter((x) => x.en).length, words, filled };
        },
        exit: () => App.go("home")
      };
    },
    mount(root) {
      const a = this.adapter(), snap = this.loadRun();
      if (!(snap && window.E20_HOY.resume(root, a, snap))) window.E20_HOY.start(root, a);
    },
    /* Chunks aprendidos en los últimos `days` días, del más reciente al más antiguo. */
    recentChunks(days = 7) {
      const today = Util.today(), out = [];
      for (const [id, d] of Object.entries(Store.state.hoy.learned)) {
        if (Util.daysBetween(d, today) > days - 1) continue;
        for (const pool of S30.CHUNK_POOLS) {
          const it = (D.BLOCKS[pool] || []).find((x) => x.id === id);
          if (it) { out.push({ ...S30.chunkOf(pool, it, D), date: d, used: !!Store.state.hoy.used[id] }); break; }
        }
      }
      return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    }
  };

  /* ----------------------------------------------------------------- Stats */
  const Stats = {
    streak() { return C.Streak.view(Store.state.streak, Util.today()); },

    registerSessionDay() { Store.state.streak = C.Streak.register(Store.state.streak, Util.today()); },

    aggregate() {
      const index = Content.index();
      const byBlock = {}, byDomain = {};
      Object.keys(D.BLOCK_META).forEach((k) => (byBlock[k] = { ok: 0, total: 0, mastered: 0, size: 0 }));
      Object.keys(D.DOMAINS).forEach((k) => (byDomain[k] = { ok: 0, total: 0, mastered: 0, size: 0 }));
      for (const meta of Object.values(index)) {
        byBlock[meta.block].size++;
        if (byDomain[meta.domain]) byDomain[meta.domain].size++;
      }
      let mastered = 0;
      for (const [id, rec] of Object.entries(Store.state.items)) {
        const meta = index[id];
        if (!meta) continue; // ítem eliminado
        const dom = byDomain[meta.domain];
        byBlock[meta.block].ok += rec.correct; byBlock[meta.block].total += rec.seen;
        if (dom) { dom.ok += rec.correct; dom.total += rec.seen; }
        if (C.SRS.isMastered(rec)) { mastered++; byBlock[meta.block].mastered++; if (dom) dom.mastered++; }
      }
      for (const v of [...Object.values(byBlock), ...Object.values(byDomain)]) v.stars = C.Mastery.stars(v);
      return { byBlock, byDomain, mastered, totalItems: Object.keys(index).length };
    },

    /* Skills Lab: dominio, patrones de error activos y último día de cada zona. */
    zones() {
      const today = Util.today(), items = Store.state.items;
      const active = new Set(C.Errors.ranked(Store.state.errors, today).map((x) => x.key));
      return allZones().map((z) => {
        const list = Content.pool(z.pool), v = { ok: 0, total: 0, mastered: 0, size: list.length }, keys = new Set();
        for (const it of list) {
          keys.add(Content.patternOf(z.pool, it).key);
          const r = items[it.id];
          if (r) { v.ok += r.correct; v.total += r.seen; if (C.SRS.isMastered(r)) v.mastered++; }
        }
        return { ...z, ...v, stars: C.Mastery.stars(v), errors: [...keys].filter((k) => active.has(k)).length, last: Store.state.gym.last[z.id] || null };
      });
    },
    suggestedZone() { return C.Gym.suggest(this.zones(), Util.today()); },

    /* Patrones de error activos, los peores primero. */
    recurringErrors() { return C.Errors.ranked(Store.state.errors, Util.today()); },

    /* «Mi progreso» · acierto por tipo (todo el historial) con su tendencia de 14 días. */
    byCategory() {
      const P = C.Progress, today = Util.today(), index = Content.index(), acc = {};
      for (const [id, rec] of Object.entries(Store.state.items)) {
        const pool = (index[id] && index[id].pool) || (id.startsWith("N-") ? "notes" : id.startsWith("U-") ? "custom" : null);
        const cat = P.catOf(pool);
        if (!cat || !rec.seen) continue;
        acc[cat] = acc[cat] || { ok: 0, seen: 0 };
        acc[cat].ok += rec.correct; acc[cat].seen += rec.seen;
      }
      return Object.keys(P.CATS).filter((c) => acc[c] && acc[c].seen >= 3)
        .map((c) => ({ cat: c, label: P.CATS[c], seen: acc[c].seen, pct: Math.round((acc[c].ok / acc[c].seen) * 100), trend: P.trend(Store.state.daily, c, today) }));
    },

    /* «Mi progreso» · vocabulario activo. */
    vocab() {
      const h = Store.state.hoy, items = Store.state.items, ids = Object.keys(h.learned);
      return { learned: ids.length, mastered: ids.filter((id) => C.SRS.isMastered(items[id])).length, used: S30 ? S30.usedCount(h) : 0, notes: h.notes.length };
    },

    /* «Mi progreso» · zonas de mejora (máx. 5), cada una con su acción directa:
     *   tema → una tanda de «Practica por tema» de ese punto · hoy → la sesión de 30 min
     *   (sus repasos dan prioridad a tus errores) · apunte → completar apuntes · drill → «Repasar mis errores». */
    zones2() {
      const today = Util.today(), out = [], seen = new Set();
      const grammarSubs = S30 ? new Set(S30.topicSubs(D, "grammar").map((x) => x.key)) : new Set();
      const target = (key) => {
        const [k, ...rest] = key.split(":"), v = rest.join(":");
        if (["g", "s", "o"].includes(k)) return { go: "tema", topic: "grammar", sub: grammarSubs.has(v) ? v : "" };
        if (k === "d") return { go: "tema", topic: "connectors", sub: v };
        if (k === "pv") return { go: "tema", topic: "phrasal", sub: "" };
        if (k === "x") return { go: "tema", topic: "uoe", sub: "p4" };
        if (k === "u2") return { go: "tema", topic: "uoe", sub: "p2" };
        if (k === "u3") return { go: "tema", topic: "uoe", sub: "p3" };
        if (k === "ut") return { go: "tema", topic: "uoe", sub: "txt" };
        if (["a", "u", "i"].includes(k)) return { go: "hoy" };
        return { go: "drill" };
      };
      const cta = { tema: "Practicar", hoy: "Sesión", apunte: "Completar", drill: "Repasar" };
      for (const { key, p, status, active } of C.Errors.ranked(Store.state.errors, today)) {
        const t = target(key), id = `${t.go}|${t.topic || ""}|${t.sub || ""}`;
        if (seen.has(id)) continue;
        seen.add(id);
        const ex = p.examples && p.examples[0];
        out.push({ ...t, cta: cta[t.go], title: p.label,
          why: `${status === "critical" ? "Error crítico" : "Error que se repite"}: ${active} fallos en ${C.Errors.WINDOW} días${ex && ex.expected ? ` (pusiste «${ex.given}» → «${ex.expected}»)` : ""}.` });
        if (out.length >= 3) break;
      }
      const CAT_GO = { grammar: { topic: "grammar" }, connectors: { topic: "connectors" }, phrasal: { topic: "phrasal" },
        uoe1: { topic: "uoe", sub: "p1" }, uoe2: { topic: "uoe", sub: "p2" }, uoe3: { topic: "uoe", sub: "p3" }, uoe4: { topic: "uoe", sub: "p4" }, uoeText: { topic: "uoe", sub: "txt" } };
      for (const c of this.byCategory().filter((x) => x.seen >= 8 && x.pct < 75).sort((a, b) => a.pct - b.pct)) {
        const g = CAT_GO[c.cat], t = g ? { go: "tema", topic: g.topic, sub: g.sub || "" } : { go: "hoy" };
        const id = `${t.go}|${t.topic || ""}|${t.sub || ""}`;
        if (seen.has(id)) continue;
        seen.add(id);
        out.push({ ...t, cta: cta[t.go], title: c.label, why: `${c.pct}% de acierto en ${c.seen} respuestas${c.trend.delta !== null ? ` (${c.trend.delta >= 0 ? "+" : ""}${c.trend.delta} puntos en 14 días)` : ""}.` });
        if (out.length >= 5) break;
      }
      const pending = S30 ? S30.pendingNotes(Store.state.hoy).length : 0;
      if (pending && out.length < 5) out.push({ go: "apunte", cta: cta.apunte, title: "Apuntes pendientes", why: `${pending} ${pending === 1 ? "cosa que no te salió aún no tiene" : "cosas que no te salieron aún no tienen"} la versión en inglés: complétalas para que entren en tu repaso.` });
      const due = Object.entries(Store.state.items).filter(([, r]) => r.seen && r.due && r.due < today).length;
      if (due >= 15 && out.length < 5) out.push({ go: "hoy", cta: cta.hoy, title: "Repasos atrasados", why: `${due} ejercicios esperan su repaso. La sesión de 30 minutos los va recuperando poco a poco.` });
      return out.slice(0, 5);
    },

    /* Indicadores continuos para «Tu nivel de expresión»: lo de después del último
     * chequeo frente a lo de antes. { now, before } por indicador (null = sin datos). */
    levelIndicators() {
      const st = Store.state, last = st.nivel[st.nivel.length - 1], since = last ? last.fecha : null;
      const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
      const split = (list, dateOf) => since
        ? { after: list.filter((x) => dateOf(x) > since), before: list.filter((x) => dateOf(x) <= since) }
        : { after: list, before: [] };
      const del = split(st.delivery, (d) => d.date);
      const perMin = (d) => (d.secs ? (d.fillers / d.secs) * 60 : 0);
      const lis = split(st.sessions.filter((s) => s.score && s.score.listening && s.score.listening.total), (s) => s.date);
      const lisPct = (arr) => { const ok = arr.reduce((a, s) => a + s.score.listening.ok, 0), t = arr.reduce((a, s) => a + s.score.listening.total, 0); return t ? (ok / t) * 100 : null; };
      const ranked = this.recurringErrors();
      return {
        wpm: { now: avg(del.after.slice(-5).map((d) => d.wpm)), before: avg(del.before.slice(-5).map((d) => d.wpm)) },
        fillers: { now: avg(del.after.slice(-5).map(perMin)), before: avg(del.before.slice(-5).map(perMin)) },
        listening: { now: lisPct(lis.after.slice(-5)), before: lisPct(lis.before.slice(-5)) },
        errors: { active: ranked.length, critical: ranked.filter((r) => r.status === "critical").length },
        fluidez: st.fluidez
      };
    },

    weakestDomain(byDomain) {
      let worst = null;
      for (const [k, v] of Object.entries(byDomain)) {
        if (v.total < 3) continue;
        const p = v.ok / v.total;
        if (!worst || p < worst.p) worst = { key: k, p };
      }
      return worst;
    },

    sessionPct(ses) { return C.Level.sessionPct(ses); },

    /* "up": 5 sesiones B2 ≥ 85 % · "down": 3 sesiones C1 < 60 % · null. */
    levelAdvice() { return C.Level.advice(Store.state.sessions, Store.state.settings.level); }
  };

  /* ---------------------------------------------------------------- Speech */
  const Speech = {
    supported: "speechSynthesis" in window,
    voices: [],
    playing: false,
    token: 0,
    keep: [], // referencia a las utterances (evita que el GC corte el audio en Chrome)

    init() {
      if (!this.supported) return;
      const load = () => { this.voices = speechSynthesis.getVoices(); };
      load();
      speechSynthesis.onvoiceschanged = () => { load(); if (App.view === "session") Views.updateListenUI(); };
    },
    norm(l) { return (l || "").replace("_", "-").toLowerCase(); },
    voiceFor(lang) {
      const L = this.norm(lang);
      const matches = this.voices.filter((v) => this.norm(v.lang) === L);
      return matches.find((v) => /natural|online|neural/i.test(v.name)) || matches[0] || null;
    },
    hasVoice(lang) { return !!this.voiceFor(lang); },

    utter(text, lang, rate) {
      const u = new SpeechSynthesisUtterance(text);
      const v = this.voiceFor(lang) || this.voiceFor(Store.state.settings.voice) || this.voiceFor("en-GB") || this.voiceFor("en-US");
      u.lang = v ? v.lang : lang;
      if (v) u.voice = v;
      u.rate = rate;
      return u;
    },

    /* Lectura puntual. `auto` = disparada por la app (respeta el ajuste de pronunciación automática). */
    say(text, { lang, rate = 0.95, auto = false } = {}) {
      // En «Entrenar» (en silencio) nada suena solo: solo si pulsas «Escuchar».
      if (!this.supported || (auto && (!Store.state.settings.tts || (Session.s && Session.s.mode === "train")))) return;
      this.stop();
      const u = this.utter(text, lang || Store.state.settings.voice, rate);
      this.keep = [u];
      speechSynthesis.speak(u);
    },

    /* Reproduce un diálogo: cada línea con la voz de su hablante. */
    playLines(lines, rate, onDone) {
      if (!this.supported) return;
      this.stop();
      const token = ++this.token;
      this.playing = true;
      const us = lines.map((l) => this.utter(l.text, (D.SPEAKERS[l.who] || {}).lang || "en-GB", rate));
      const done = () => { if (token !== this.token) return; this.playing = false; if (onDone) onDone(); };
      const last = us[us.length - 1];
      last.onend = done; last.onerror = done;
      this.keep = us;
      us.forEach((u) => speechSynthesis.speak(u));
    },

    stop() {
      if (!this.supported) return;
      this.token++;
      this.playing = false;
      speechSynthesis.cancel();
    }
  };

  /* ----------------------------------------------------------------- Voice */
  /* Dictado para el bloque de producción con la Web Speech API (Chrome, Edge, Safari).
   * - El texto reconocido se añade a lo ya escrito y luego se puede editar.
   * - Chrome corta tras unos segundos de silencio: si el usuario no ha pulsado
   *   "Detener", se reinicia solo para permitir respuestas de 60–90 s.
   * - Mide tiempo hablado y palabras dictadas para calcular el ritmo (wpm). */
  const Voice = {
    Rec: window.SpeechRecognition || window.webkitSpeechRecognition || null,
    get supported() { return !!this.Rec; },
    rec: null, active: false, wanted: false, target: null,
    base: "", sessionFinal: "", sessionWords: 0, startedAt: 0, error: null, onFinish: null,

    ERRORS: {
      "not-allowed": "Permiso de micrófono denegado. Actívalo en el icono del candado de la barra de direcciones.",
      "service-not-allowed": "El navegador no permite el dictado en esta página.",
      "audio-capture": "No se detecta ningún micrófono.",
      network: "El dictado necesita conexión a internet en este navegador.",
      "language-not-supported": "Tu navegador no admite dictado en este acento. Prueba a cambiarlo en el panel."
    },

    join(...parts) { return parts.map((p) => (p || "").trim()).filter(Boolean).join(" "); },

    liveMs() {
      const c = Session.s && Session.s.current;
      const base = c && c.voice ? c.voice.ms : 0;
      return base + (this.active ? Date.now() - this.startedAt : 0);
    },

    toggle() { this.active ? this.stop() : this.start(); },

    start() {
      if (!this.supported || this.active || !Session.s) return;
      const c = Session.s.current;
      if (!c || !c.voice || c.evaluated || c.locked) return;
      Speech.stop(); // que la voz de la app no se transcriba
      this.error = null;
      this.target = c;
      this.base = c.text;
      this.sessionFinal = "";
      this.sessionWords = 0;

      const rec = new this.Rec();
      rec.lang = Store.state.settings.voice;
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onresult = (e) => {
        if (!this.isCurrent()) return;
        let fin = "", inter = "";
        for (let i = 0; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) fin += " " + r[0].transcript; else inter += " " + r[0].transcript;
        }
        this.sessionFinal = fin;
        this.setText(this.join(this.base, fin, inter));
      };
      rec.onerror = (e) => {
        if (e.error === "no-speech" || e.error === "aborted") return;
        this.error = this.ERRORS[e.error] || `Error de reconocimiento (${e.error}).`;
        this.wanted = false;
      };
      rec.onend = () => {
        this.sessionWords += Util.words(this.sessionFinal);
        this.base = this.join(this.base, this.sessionFinal);
        this.sessionFinal = "";
        if (this.isCurrent()) this.setText(this.base);
        if (this.wanted) { try { rec.start(); return; } catch (_) { /* cae a finish */ } }
        this.finish();
      };

      this.rec = rec;
      this.wanted = true;
      this.active = true;
      this.startedAt = Date.now();
      try { rec.start(); }
      catch (_) { this.error = "No se pudo iniciar el micrófono."; this.finish(); return; }
      Views.updateVoiceUI();
    },

    /* Detiene y espera al último resultado final (onend) antes de llamar a `cb`. */
    stop(cb) {
      if (!this.active) { if (cb) cb(); return; }
      this.wanted = false;
      this.onFinish = cb || null;
      try { this.rec.stop(); } catch (_) { this.finish(); return; }
      setTimeout(() => this.finish(), 1500); // red de seguridad si onend no llega
    },

    finish() {
      if (!this.active) return;
      this.active = false;
      if (this.target && this.target.voice) {
        this.target.voice.ms += Date.now() - this.startedAt;
        this.target.voice.words += this.sessionWords;
      }
      this.sessionWords = 0;
      const cb = this.onFinish;
      this.onFinish = null;
      Views.updateVoiceUI();
      if (cb) cb();
    },

    cancel() {
      this.wanted = false;
      this.onFinish = null;
      if (this.rec) { this.rec.onresult = this.rec.onend = this.rec.onerror = null; try { this.rec.abort(); } catch (_) {} }
      this.active = false;
      this.target = null;
    },

    isCurrent() { return !!(Session.s && Session.s.current === this.target); },

    /* Campo que recibe el dictado: la respuesta del reto o el intento de producción. */
    fieldId() { return Session.s && Session.kind === "challenge" ? "challenge-text" : "attempt-text"; },

    setText(text) {
      const c = this.target;
      c.text = text;
      const ta = document.getElementById(this.fieldId());
      if (ta) { ta.value = text; ta.scrollTop = ta.scrollHeight; }
      if (Session.kind === "challenge" && !c.evaluated) Views.updateChallengeLive();
    }
  };

  /* --------------------------------------------------------------- Session */
  const Session = {
    s: null,
    timerId: null,

    /* mode: "full" (sesión diaria) · "drill" (un bloque) · "errors" (repaso de patrones activos). */
    start(mode, onlyBlock) {
      Speech.stop();
      const level = Store.state.settings.level;
      const mix = D.SESSION_MIX[level];
      const weak = SRS.weakKeys();
      let queue = {};
      if (mode === "errors") queue = this.errorQueue(weak);
      else if (mode === "gym") { const z = zoneOf(onlyBlock); if (z) queue = { gym: this.gymQueue(z, level, weak) }; }
      else if (mode === "train") queue = { train: this.trainQueue(Number(onlyBlock) || 5, level, weak) };
      else {
        const blocks = mode === "full" ? BLOCK_ORDER.slice() : [onlyBlock];
        for (const k of blocks) {
          let entries = [];
          for (const [pool, n] of Object.entries(mix[k])) {
            const count = mode === "full" ? n : Math.ceil(n * 1.5);
            entries.push(...SRS.pick(pool, count, level, false, weak).map((it) => ({ pool, kind: POOL_KIND[pool], it })));
          }
          if (k === "review") {
            // Pool rotatorio del día (HR, colocaciones…): 1 ítem más, distinto cada día.
            const rot = (D.SESSION_ROTATION || {})[level] || [];
            if (rot.length) {
              const pool = rot[((Util.daysBetween("2026-01-01", Util.today()) % rot.length) + rot.length) % rot.length];
              const have = new Set(entries.map((e) => e.it.id));
              entries.push(...SRS.pick(pool, 1, level, false, weak).filter((it) => !have.has(it.id)).map((it) => ({ pool, kind: POOL_KIND[pool], it })));
            }
            // Zona del Skills Lab sugerida hoy: 1 ítem más en la sesión diaria.
            const gz = mode === "full" ? zoneOf(Stats.suggestedZone()) : null;
            if (gz) {
              const have = new Set(entries.map((e) => e.it.id));
              entries.push(...SRS.pick(gz.pool, 1, level, false, weak).filter((it) => !have.has(it.id)).map((it) => ({ pool: gz.pool, kind: gymKind(it), it })));
            }
            // Ejercicios «Para ti» (plan del día): así se asientan con el repaso espaciado.
            if (mode === "full" && Store.state.personal.length) {
              const have = new Set(entries.map((e) => e.it.id));
              entries.push(...SRS.pick("personal", PERSONAL_PER_SESSION, level, false, weak).filter((it) => !have.has(it.id)).map((it) => ({ pool: "personal", kind: gymKind(it), it })));
            }
            entries.push(...SRS.pick("custom", CUSTOM_PER_SESSION, level, true).map((it) => ({ pool: "custom", kind: "card", it })));
            entries.push(...SRS.pick("fixes", FIXES_PER_SESSION, level, true).map((it) => ({ pool: "fixes", kind: "fix", it })));
          }
          queue[k] = k === "listening" || k === "fluency" ? entries : Util.shuffle(entries);
        }
      }
      const usable = Object.keys(queue).filter((k) => queue[k].length);
      if (!usable.length) { App.go("home"); return; }
      this.s = {
        mode, level, blocks: usable, queue, zone: mode === "gym" ? onlyBlock : null,
        trainSeconds: mode === "train" ? (Number(onlyBlock) || 5) * 60 : null,
        statusBefore: C.Errors.statuses(Store.state.errors, Util.today()),
        blockIdx: 0, itemIdx: 0,
        results: Object.fromEntries(usable.map((k) => [k, { ok: 0, total: 0 }])),
        misses: [],
        phase: "intro",        // intro | item | blockDone
        answered: false,
        current: null,
        blockStartedAt: null,
        pausedAt: null,
        startedAt: Date.now()
      };
      this.prepareItem();
      App.view = "session";
      if (mode === "train") this.beginBlock(); // sin pantalla de introducción: directo al primer ejercicio
      else Views.render();
    },

    /* «Entrenar» N minutos: primero tus correcciones y palabras pendientes; el resto,
     * repartido entre gramática, vocabulario, conectores y los formatos de tocar,
     * con prioridad a lo que toca repasar y a tus patrones de error. */
    trainQueue(minutes, level, weak) {
      const n = Math.max(6, Math.round(minutes * C.Train.ITEMS_PER_MIN));
      const entries = [], have = new Set();
      const push = (pool, kind, it) => { if (!have.has(it.id)) { have.add(it.id); entries.push({ pool, kind, it }); } };
      SRS.pick("fixes", Math.min(3, Math.ceil(n / 4)), level, true).forEach((it) => push("fixes", "fixpick", it));
      SRS.pick("custom", minutes >= 5 ? 2 : 1, level, true).forEach((it) => push("custom", "card", it));
      const alloc = C.Train.mix(n - entries.length, TRAIN_WEIGHTS, Math.random, TRAIN_MAX);
      for (const [pool, k] of Object.entries(alloc)) {
        const gym = D.POOL_BLOCK[pool] === "gym";
        let list = SRS.pick(pool, gym ? k * 3 : k, level, false, weak);
        if (gym) list = list.filter((it) => it.sentence).slice(0, k); // solo los de reconocer (con opciones)
        list.forEach((it) => push(pool, gym ? "gap" : POOL_KIND[pool], it));
      }
      const out = Util.shuffle(entries);
      if (out.length > 1 && out[0].kind === "match") out.push(out.shift()); // empieza con algo rápido
      return out;
    },

    /* Repaso de errores: ítems de los patrones activos en los bloques rápidos
     * (vocabulario y gramática), ordenados por el calendario SM-2. */
    errorQueue(weak = SRS.weakKeys()) {
      const queue = {};
      if (!weak.size) return queue;
      for (const k of ERROR_BLOCKS) {
        const entries = [];
        for (const pool of Object.keys(D.POOL_BLOCK)) {
          // Los patrones del Skills Lab también se repasan aquí (en su formato de reconocer o producir).
          const gym = D.POOL_BLOCK[pool] === "gym", extra = gym || D.POOL_BLOCK[pool] === "train";
          if (D.POOL_BLOCK[pool] !== k && !(extra && k === "review")) continue;
          for (const it of Content.pool(pool)) if (weak.has(Content.patternOf(pool, it).key)) entries.push({ pool, kind: gym ? gymKind(it) : POOL_KIND[pool], it });
        }
        const byId = new Map(entries.map((e) => [e.it.id, e]));
        const picked = SRS.pickFrom(entries.map((e) => e.it), ERRORS_PER_BLOCK);
        queue[k] = Util.shuffle(picked.map((it) => byId.get(it.id)));
      }
      return queue;
    },
    /* Drill de una zona: Reconoce (huecos) → Produce (lo dices tú) → Úsalo (una frase tuya). */
    gymQueue(z, level, weak) {
      const recog = z.recognize ? SRS.pick(z.pool, z.recognize, level, false, weak).filter((it) => it.sentence) : [];
      const have = new Set(recog.map((it) => it.id));
      const prod = SRS.pick(z.pool, z.produce + recog.length, level, false, weak).filter((it) => !have.has(it.id)).slice(0, z.produce);
      const entries = [
        ...recog.map((it) => ({ pool: z.pool, kind: "gap", it })),
        ...prod.map((it) => ({ pool: z.pool, kind: "transform", it }))
      ];
      const seed = prod.length ? prod : recog;
      if (seed.length) entries.push({ pool: z.pool, kind: "free", it: seed[Math.floor(Math.random() * seed.length)] });
      return entries;
    },

    /* Tarea de producción del ítem actual: la del contenido o, en «Úsalo», una frase libre. */
    taskOf(entry = this.entry) {
      const { pool, it, kind } = entry;
      if (kind !== "free") return it.task;
      if (srcPool(pool, it) === "transformations") return {
        free: true, ask: `Escribe una frase tuya (de tu trabajo o tu vida) con esta estructura: ${it.structure}.`,
        prompt: `Como en: ${it.task.model}`, target: it.structure, model: it.task.model
      };
      return {
        free: true, ask: `Escribe una frase tuya (de tu trabajo o tu vida) con «${it.answer}»${srcPool(pool, it) === "connectors" ? " o con otro conector de la misma función" : ""}.`,
        prompt: it.example || it.task.model, target: it.answer, uses: it.task.uses, model: it.example || it.task.model
      };
    },

    /* Comprueba la producción: exacta → bien · IA conectada → la corrige · si no, autoevaluación. */
    checkTask() {
      const c = this.s && this.s.current;
      if (!c || c.checked || !TASK_KINDS.includes(this.kind)) return;
      const ta = document.getElementById("attempt-text");
      if (ta && !Voice.active) c.text = ta.value;
      Voice.stop(() => {
        if (!Session.s || Session.s.current !== c || c.checked) return;
        c.checked = true; c.locked = true;
        const task = this.taskOf();
        const ev = C.Answer.evaluate(c.text, this.kind === "free" ? { uses: task.uses } : task);
        c.eval = ev;
        if (ev.empty) return this.finishTask("wrong", "skip");
        if (ev.exact) return this.finishTask("ok", "offline");
        if (!AI.ready()) { Views.render(); return; }
        c.pending = true;
        Views.render();
        AI.check(this.aiPayload(task, c.text)).then((fb) => {
          if (!Session.s || Session.s.current !== c) return;
          c.pending = false; c.ai = fb;
          const better = fb.more_natural || fb.corrected;
          if (fb.verdict !== "ok" && better && C.Answer.norm(better) !== C.Answer.norm(c.text)) {
            const z = zoneOfPool(this.entry.pool);
            Content.addFixes([{ said: c.text, better, why_es: fb.why_es, type: FIX_TYPE_OF[srcPool(this.entry.pool, this.item)] || "grammar" }], `Skills Lab · ${z ? z.title : ""}`);
          }
          this.finishTask(fb.verdict, "ai");
        }).catch((e) => {
          if (!Session.s || Session.s.current !== c) return;
          c.pending = false; c.aiError = e.message;
          Views.render();
        });
      });
    },
    aiPayload(task, text) {
      const { pool, it } = this.entry, z = zoneOfPool(pool);
      return {
        zone: z ? z.title : D.POOL_LABEL[pool], step: this.kind === "free" ? "use" : "produce", level: this.s.level,
        task: { ask: task.ask || "", prompt: task.prompt || "", key: task.key || "", frame: task.frame || "", target: task.target || it.answer || it.structure || "", model: task.model || "" },
        text: String(text).slice(0, 400)
      };
    },
    /* Autoevaluación (sin IA): 1 «No era así» · 2 «Casi» · 3 «Igual de bien». */
    gradeTask(verdict) {
      const c = this.s && this.s.current;
      if (!c || !c.checked || c.pending || this.s.answered || !TASK_KINDS.includes(this.kind)) return;
      this.finishTask(verdict, "self");
    },
    finishTask(verdict, source) {
      const s = this.s, c = s.current;
      if (s.answered) return;
      c.verdict = verdict; c.source = source;
      s.answered = true;
      const q = C.Answer.quality(verdict), task = this.taskOf();
      this.score(q >= 3, q, q < 3 ? { given: c.text.trim() || "(en blanco)", expected: task.model } : null);
      if (this.kind === "free" && c.text.trim()) this.logGymProduction(c, task, q);
      Views.render();
    },
    /* La frase libre de «Úsalo» llega al tutor (/fluidez-activa) como las de los retos. */
    logGymProduction(c, task, q) {
      const z = zoneOfPool(this.entry.pool), spoken = !!(c.voice && c.voice.ms >= 3000);
      const p = C.State.normalizeProduction({
        date: Util.today(), id: this.item.id, scenario: `Skills Lab · ${z ? z.title : ""}`, brief: task.ask, text: c.text,
        spoken, secs: spoken ? Math.round(c.voice.ms / 1000) : 0, wpm: 0, score: q * 20, social: false
      });
      if (!p) return;
      Store.state.productions = [...Store.state.productions, p].slice(-C.State.MAX_PRODUCTIONS);
      Store.save();
    },

    errorQueueSize() { return Object.values(this.errorQueue()).reduce((n, es) => n + es.length, 0); },

    /* ---- Persistencia de la sesión en curso (sobrevive a una recarga) ----
     * Se guarda en sessionStorage referenciando los ítems por pool + id. */
    SNAP_KEY: "e20_session",
    persist() {
      const s = this.s;
      if (!s) return;
      const ref = (e) => ({ pool: e.pool, kind: e.kind, id: e.it.id });
      const snap = {
        ...s,
        queue: Object.fromEntries(Object.entries(s.queue).map(([k, es]) => [k, es.map(ref)])),
        misses: s.misses.map(ref),
        savedAt: Date.now(),
        day: Util.today()
      };
      try { sessionStorage.setItem(this.SNAP_KEY, JSON.stringify(snap)); } catch (_) { /* opcional */ }
    },
    clearSnapshot() { try { sessionStorage.removeItem(this.SNAP_KEY); } catch (_) { /* opcional */ } },
    restore() {
      let snap = null;
      try { snap = JSON.parse(sessionStorage.getItem(this.SNAP_KEY) || "null"); } catch (_) { snap = null; }
      if (!snap || snap.day !== Util.today() || !snap.queue || !Array.isArray(snap.blocks) || snap.blocks.some((b) => !D.BLOCK_META[b])) { this.clearSnapshot(); return false; }
      const find = (r) => {
        const it = Content.pool(r.pool).find((x) => x.id === r.id);
        return it ? { pool: r.pool, kind: r.kind, it } : null;
      };
      const queue = {};
      for (const [k, refs] of Object.entries(snap.queue)) {
        const es = refs.map(find);
        if (es.some((e) => !e)) { this.clearSnapshot(); return false; } // el contenido cambió
        queue[k] = es;
      }
      const away = Math.max(0, Date.now() - snap.savedAt); // el tiempo fuera no cuenta
      const { savedAt, day, ...rest } = snap;
      this.s = { ...rest, queue, misses: (snap.misses || []).map(find).filter(Boolean), pausedAt: null };
      if (this.s.blockStartedAt) this.s.blockStartedAt += away;
      this.s.startedAt += away;
      const cur = this.s.current;
      if (cur && cur.pending) Object.assign(cur, { pending: false, checked: false, locked: false }); // la corrección se cortó al recargar
      if (cur && cur.review && cur.review.status === "pending") cur.review = { status: "error", msg: "La corrección se cortó al recargar." };
      if (this.s.phase === "item") this.startTimer();
      return true;
    },

    /* ---- Pausa del reloj cuando la pestaña no está visible ---- */
    pause() {
      const s = this.s;
      if (!s) return;
      if (Voice.active) Voice.stop();
      if (s.phase === "item" && !s.pausedAt) s.pausedAt = Date.now();
      this.persist();
    },
    resume() {
      const s = this.s;
      if (!s || !s.pausedAt) return;
      const d = Date.now() - s.pausedAt;
      if (s.blockStartedAt) s.blockStartedAt += d;
      s.startedAt += d;
      s.pausedAt = null;
      Views.updateTimer();
    },

    /* Salir pide confirmación si ya hay algo hecho. */
    hasProgress() { const s = this.s; return !!s && (s.blockIdx > 0 || s.phase !== "intro"); },
    requestExit() { if (this.hasProgress()) Views.showExitAsk(); else this.abort(); },

    get blockKey() { return this.s.blocks[this.s.blockIdx]; },
    get entry() { return this.s.queue[this.blockKey][this.s.itemIdx]; },
    get item() { return this.entry.it; },
    get kind() { return this.entry.kind; },
    get blockLength() { return this.s.queue[this.blockKey].length; },

    prepareItem() {
      const { kind, it } = this.entry;
      const c = { selected: null };
      if (kind === "register")  c.options = Util.shuffle([it.c1, ...it.distractors]);
      if (kind === "gap")       c.options = Util.shuffle(it.options);
      if (kind === "move")      c.options = Util.shuffle([it.answer, ...it.distractors]);
      if (kind === "trap")      c.options = Util.shuffle([it.right, it.wrong, it.alt]);
      // «Dilo antes de verlo»: primero produces y después eliges.
      if (kind === "natural")   c.options = Util.shuffle([it.natural, it.unnatural]);
      if (kind === "fixpick")   c.options = Util.shuffle([it.better, it.said]);
      if (kind === "spot")      c.spot = { picked: null };
      if (kind === "order") {
        const { toks } = C.Train.orderTokens(it.sentence);
        c.order = { toks, pool: C.Train.shuffleOrder(toks.length), picked: [] };
      }
      if (kind === "match")     c.match = { right: C.Train.shuffleOrder(it.pairs.length), sel: null, done: [], mistakes: 0, flash: null };
      if (PRODUCE_KINDS.includes(kind) && Store.state.settings.produceFirst && !["errors", "train"].includes(this.s.mode)) Object.assign(c, { phase: "produce", text: "", voice: { ms: 0, words: 0 } });
      if (kind === "challenge") Object.assign(c, { text: "", evaluated: false, checks: it.selfCheck.map(() => false), voice: { ms: 0, words: 0 }, round: 1, rounds: [] });
      if (kind === "listen") {
        Object.assign(c, { answers: it.questions.map(() => null), plays: 0, rate: 1 });
        // Audio ya trabajado → dictado con huecos (las preguntas ya se recordarían de memoria).
        const rec = Store.state.items[it.id];
        if (rec && rec.seen > 0) Object.assign(c, { mode: "dictation", dict: C.Dictation.pick(it.lines), gapAnswers: null });
      }
      if (kind === "card" || kind === "fix") Object.assign(c, { revealed: false, text: "", voice: { ms: 0, words: 0 } });
      if (TASK_KINDS.includes(kind)) Object.assign(c, { text: "", voice: { ms: 0, words: 0 }, checked: false });
      this.s.current = c;
      this.s.answered = false;
    },

    correctOption() {
      const { kind, it } = this.entry;
      return { register: it.c1, gap: it.answer, move: it.answer, trap: it.right, natural: it.natural, fixpick: it.better }[kind];
    },

    beginBlock() {
      this.s.phase = "item";
      this.s.blockStartedAt = Date.now();
      this.startTimer();
      Views.render();
    },

    startTimer() { this.stopTimer(); this.timerId = setInterval(() => Views.updateTimer(), 1000); },
    stopTimer() { if (this.timerId) clearInterval(this.timerId); this.timerId = null; },
    remaining() {
      const total = this.s && this.s.trainSeconds ? this.s.trainSeconds : blockSeconds(this.s ? this.blockKey : null);
      if (!this.s || !this.s.blockStartedAt) return total;
      const now = this.s.pausedAt || Date.now();
      return total - Math.floor((now - this.s.blockStartedAt) / 1000);
    },

    /* Respuesta en ítems de opción múltiple. */
    choose(optIdx) {
      const s = this.s;
      if (s.phase !== "item" || s.answered || !OPTION_KINDS.includes(this.kind) || s.current.phase === "produce") return;
      const choice = s.current.options[optIdx];
      if (choice === undefined) return;
      const correct = this.correctOption();
      const ok = choice === correct;
      s.current.selected = optIdx;
      s.answered = true;
      const q = s.current.phase === "choose" ? C.Produce.quality(ok, s.current.text, correct) : ok ? 4 : 1;
      this.score(ok, q, { given: choice, expected: correct });
      if (ok) {
        const it = this.item;
        Speech.say(this.kind === "gap" ? it.sentence.replace("___", it.answer) : choice, { auto: true });
      }
      Views.render();
    },

    /* Encuentra el error: tocas una palabra. */
    spotPick(i) {
      const s = this.s, it = this.item;
      if (this.kind !== "spot" || s.answered) return;
      const right = C.Train.spotIndex(it.sentence, it.wrong), ok = i === right;
      s.current.spot.picked = i;
      s.answered = true;
      this.score(ok, ok ? 4 : 1, ok ? null : { given: `Tocaste «${C.Train.core(C.Train.tokens(it.sentence)[i] || "")}»`, expected: C.Train.fixed(it.sentence, it.wrong, it.fix) });
      Views.render();
    },
    /* Ordena la frase: mueves palabras entre la bandeja y tu frase. */
    orderTap(i, from) {
      const o = this.s.current.order;
      if (this.kind !== "order" || this.s.answered) return;
      const [src, dst] = from === "picked" ? [o.picked, o.pool] : [o.pool, o.picked];
      const at = src.indexOf(i);
      if (at < 0) return;
      src.splice(at, 1); dst.push(i);
      Views.render();
    },
    orderReset() {
      const o = this.s.current.order;
      if (this.kind !== "order" || this.s.answered) return;
      o.pool.push(...o.picked); o.picked = [];
      Views.render();
    },
    orderCheck() {
      const s = this.s, o = s.current.order, it = this.item;
      if (this.kind !== "order" || s.answered || o.pool.length) return;
      const mine = o.picked.map((i) => o.toks[i]);
      const ok = C.Train.orderOk(mine, it.sentence, it.alt);
      o.ok = ok;
      s.answered = true;
      this.score(ok, ok ? 5 : 1, ok ? null : { given: mine.join(" "), expected: it.sentence });
      Views.render();
    },
    /* Une las parejas: izquierda y luego derecha. Cada fallo baja la nota. */
    matchTap(side, idx) {
      const s = this.s, m = s.current.match, it = this.item;
      if (this.kind !== "match" || s.answered || m.done.includes(idx)) return;
      if (side === "l") { m.sel = m.sel === idx ? null : idx; m.flash = null; return Views.render(); }
      if (m.sel === null) return;
      if (idx === m.sel) { m.done.push(idx); m.flash = null; }
      else { m.mistakes += 1; m.flash = [m.sel, idx]; }
      m.sel = null;
      if (m.done.length === it.pairs.length) {
        s.answered = true;
        const q = C.Train.matchQuality(m.mistakes);
        this.score(q >= 4, q, m.mistakes ? { given: `${m.mistakes} ${m.mistakes === 1 ? "fallo" : "fallos"} al unir`, expected: it.pairs.map((p) => `${p[0]} = ${p[1]}`).join(" · ") } : null);
      }
      Views.render();
    },

    /* Fin de la fase «dilo antes de verlo»: se detiene el dictado y aparecen las opciones. */
    showOptions() {
      const c = this.s.current;
      if (!c || c.phase !== "produce") return;
      const ta = document.getElementById("attempt-text");
      if (ta && !Voice.active) c.text = ta.value;
      Voice.stop(() => {
        if (Session.s && Session.s.current === c && c.phase === "produce") { c.phase = "choose"; c.locked = true; Views.render(); }
      });
    },

    /* ok: cuenta para la puntuación de la sesión · q: calidad SM-2 (0–5). */
    score(ok, q = ok ? 4 : 1, example = null) {
      const s = this.s, k = this.blockKey;
      s.results[k].total += 1;
      if (ok) s.results[k].ok += 1;
      else s.misses.push(this.entry);
      SRS.record(this.entry, q, example);
    },

    /* Listening: cada pregunta puntúa; el audio cuenta como acertado con ≥ 2/3. */
    answerListening(q, idx) {
      const s = this.s, c = s.current, it = this.item;
      if (s.answered || this.kind !== "listen" || c.answers[q] !== null) return;
      c.answers[q] = idx;
      s.results[this.blockKey].total += 1;
      if (idx === it.questions[q].answer) s.results[this.blockKey].ok += 1;
      if (c.answers.every((a) => a !== null)) {
        const okCount = c.answers.filter((a, i) => a === it.questions[i].answer).length;
        s.answered = true;
        Speech.stop();
        if (okCount < it.questions.length) s.misses.push(this.entry);
        // Todo bien → 4 · al menos 2/3 → 3 (con dudas) · menos → fallo.
        const q = okCount === it.questions.length ? 4 : okCount >= Math.ceil((it.questions.length * 2) / 3) ? 3 : 1;
        SRS.record(this.entry, q, q < 3 ? { given: `${okCount} de ${it.questions.length} preguntas`, expected: `Audio «${it.title}»` } : null);
      }
      Views.render();
    },

    /* Dictado: comprueba los huecos escritos. Cada hueco puntúa; el audio cuenta
     * como acertado si están todos (4) o todos menos uno (3). */
    checkDictation() {
      const s = this.s, c = s.current, it = this.item;
      if (s.answered || this.kind !== "listen" || c.mode !== "dictation") return;
      const vals = c.dict.gaps.map((_, k) => { const el = document.querySelector(`[data-gap="${k}"]`); return el ? el.value.trim() : ""; });
      c.gapAnswers = vals;
      const okCount = c.dict.gaps.filter((g, k) => C.Dictation.check(vals[k], g.word)).length;
      const n = c.dict.gaps.length;
      s.results[this.blockKey].total += n;
      s.results[this.blockKey].ok += okCount;
      s.answered = true;
      Speech.stop();
      if (okCount < n) s.misses.push(this.entry);
      const q = okCount === n ? 4 : okCount >= n - 1 && n > 1 ? 3 : 1;
      const line = it.lines[c.dict.line].text;
      SRS.record(this.entry, q, q < 3 ? { given: c.dict.gaps.map((g, k) => vals[k] || "—").join(" · "), expected: line } : null);
      Views.render();
    },

    playLine() {
      const c = this.s.current;
      if (Speech.playing) { Speech.stop(); Views.updateListenUI(); return; }
      c.plays += 1;
      Speech.playLines([this.item.lines[c.dict.line]], c.rate, () => Views.updateListenUI());
      Views.updateListenUI();
    },

    playListening() {
      const c = this.s.current;
      if (Speech.playing) { Speech.stop(); Views.updateListenUI(); return; }
      c.plays += 1;
      Speech.playLines(this.item.lines, c.rate, () => Views.updateListenUI());
      Views.updateListenUI();
    },

    setRate(rate) {
      this.s.current.rate = rate;
      if (Speech.playing) Speech.stop();
      Views.updateListenUI();
    },

    /* Tarjetas del banco personal (autoevaluadas). */
    revealCard() {
      const c = this.s.current;
      if (this.kind !== "card" || c.revealed) return;
      const ta = document.getElementById("attempt-text");
      if (ta && !Voice.active) c.text = ta.value;
      Voice.stop(() => {
        if (!Session.s || Session.s.current !== c || c.revealed) return;
        c.revealed = true; c.locked = true;
        Speech.say(this.item.en, { auto: true });
        Views.render();
      });
    },
    /* Autoevaluación: 1 "No lo sabía" · 3 "Con dudas" · 5 "Lo sabía". */
    gradeCard(q) {
      if (!["card", "fix"].includes(this.kind) || !this.s.current.revealed || this.s.answered) return;
      this.s.answered = true;
      this.s.current.grade = q;
      this.score(q >= 3, q, { given: this.s.current.text.trim() || "(en blanco)", expected: this.kind === "fix" ? this.item.better : this.item.en });
      Views.render();
    },

    /* «Tu corrección»: ves lo que dijiste mal y lo dices bien. Si el intento corrige
     * el error cuenta solo; si no, ves la versión buena y te autoevalúas. */
    checkFix() {
      const c = this.s.current;
      if (this.kind !== "fix" || c.revealed) return;
      const ta = document.getElementById("attempt-text");
      if (ta && !Voice.active) c.text = ta.value;
      Voice.stop(() => {
        if (!Session.s || Session.s.current !== c || c.revealed) return;
        const it = this.item;
        c.revealed = true; c.locked = true;
        c.res = C.Fix.retry(c.text, it.said, it.better);
        if (c.res.ok) { this.s.answered = true; c.grade = 5; this.score(true, 5); }
        Speech.say(it.better, { auto: true });
        Views.render();
      });
    },

    /* Corrección con IA del reto hablado: se pide sola al terminar las 3 rondas.
     * Se envía la ronda más larga (la que tiene más contenido que corregir). */
    reviewChallenge() {
      const c = this.s && this.s.current, it = this.item;
      if (this.kind !== "challenge" || !c || !c.evaluated || !AI.ready()) return;
      if (c.review && ["pending", "done"].includes(c.review.status)) return;
      const text = (c.rounds || []).map((r) => r.text || "").concat(c.text || "").sort((a, b) => Util.words(b) - Util.words(a))[0] || "";
      if (Util.words(text) < 10) return;
      c.review = { status: "pending" };
      Views.render();
      AI.review({
        level: this.s.level,
        task: { scenario: D.SCENARIOS[it.scenario] || it.scenario || "", brief: it.brief || "", chunks: it.mustUse.map((u) => u.t) },
        text: text.slice(0, 2000)
      }).then((rv) => {
        if (!Session.s || Session.s.current !== c) return;
        c.review = { status: "done", data: rv, sent: text, retries: rv.errors.map(() => ({ text: "", res: null })) };
        c.review.saved = Content.addFixes(rv.errors, D.SCENARIOS[it.scenario] || "Reto");
        this.persist();
        Views.render();
      }).catch((e) => {
        if (!Session.s || Session.s.current !== c) return;
        c.review = { status: "error", msg: e.message };
        Views.render();
      });
    },
    /* Autocorrección sin IA: las parejas «lo que dije → cómo lo diría» pasan al repaso. */
    saveSelfFix() {
      const c = this.s && this.s.current;
      if (this.kind !== "challenge" || !c) return;
      c.selfFix = c.selfFix || { rows: [{ said: "", better: "" }, { said: "", better: "" }], saved: 0 };
      const rows = c.selfFix.rows.filter((r) => r.said.trim() || r.better.trim());
      const errors = rows.map((r) => C.Fix.cleanError({ said: r.said, better: r.better, why_es: "Autocorrección: comparada con la respuesta modelo.", type: "grammar", severity: "medium" }));
      if (!rows.length || errors.some((e) => !e)) {
        c.selfFix.msg = !rows.length ? "Escribe al menos una pareja." : "Cada pareja necesita las dos frases, y la segunda tiene que cambiar algo.";
        return Views.render();
      }
      c.selfFix.msg = "";
      c.selfFix.saved = Content.addFixes(errors, `${D.SCENARIOS[this.item.scenario] || "Reto"} · autocorrección`) || errors.length;
      this.persist();
      Views.render();
    },
    /* Segundo intento de un error del reto: ¿lo dices bien ahora? */
    retryError(i) {
      const c = this.s && this.s.current, rv = c && c.review;
      if (!rv || rv.status !== "done" || !rv.retries[i]) return;
      const inp = document.getElementById(`retry-${i}`), e = rv.data.errors[i];
      rv.retries[i].text = inp ? inp.value : rv.retries[i].text;
      rv.retries[i].res = C.Fix.retry(rv.retries[i].text, e.said, e.better);
      if (rv.retries[i].res.ok) Speech.say(e.better, { auto: true });
      this.persist();
      Views.render();
    },

    challengeHits(text) {
      return this.item.mustUse.map((u) => new RegExp(u.m, "i").test(text));
    },

    /* Cierra la ronda actual del 4/3/2. Tras la 3.ª llega la revisión (evaluated). */
    evaluateChallenge() {
      const c = this.s.current;
      if (c.evaluated) return;
      Voice.stop(() => {
        if (!Session.s || Session.s.current !== c || c.evaluated) return;
        const ta = document.getElementById("challenge-text");
        if (ta) c.text = ta.value;
        const spoken = c.voice.ms >= 5000;
        c.rounds = [...(c.rounds || []), {
          text: c.text, secs: Math.round(c.voice.ms / 1000), words: Util.words(c.text),
          wpm: spoken ? Math.round(c.voice.words / (c.voice.ms / 60000)) : null
        }];
        if ((c.round || 1) < ROUNDS.length) {
          c.round = (c.round || 1) + 1;
          c.text = "";
          c.voice = { ms: 0, words: 0 };
        } else c.evaluated = true;
        Views.render();
        if (c.evaluated) Session.reviewChallenge();
      });
    },

    finishChallenge() {
      const c = this.s.current, it = this.item;
      if (this.s.answered) return;
      const hits = this.challengeHits(c.text).filter(Boolean).length / it.mustUse.length;
      const checks = c.checks.filter(Boolean).length / it.selfCheck.length;
      const score = hits * 0.5 + checks * 0.5;
      c.finalScore = Math.round(score * 100);
      this.s.answered = true;
      const q = score >= 0.85 ? 5 : score >= 0.7 ? 4 : score >= 0.6 ? 3 : score >= 0.3 ? 2 : 1;
      this.score(score >= 0.6, q, q < 3 ? { given: `${c.finalScore} % del reto`, expected: D.SCENARIOS[it.scenario] || it.brief } : null);
      this.logDelivery(c, it);
      this.logProduction(c, it);
      Views.render();
    },

    /* Guarda ritmo y muletillas del reto (indicador continuo de fluidez para «Tu nivel»).
     * Solo si respondió hablando al menos 5 s: un texto tecleado no dice nada del ritmo. */
    logDelivery(c, it) {
      if (!c.voice || c.voice.ms < 5000) return;
      const social = it.context === "social";
      const all = C.countHedges(c.text);
      const authority = new Set(C.HEDGES.filter((h) => h.authority).map((h) => h.t));
      const st = Store.state;
      st.delivery = [...st.delivery, {
        date: Util.today(),
        secs: Math.round(c.voice.ms / 1000),
        words: Util.words(c.text),
        wpm: Math.round(c.voice.words / (c.voice.ms / 60000)),
        fillers: all.filter((h) => !authority.has(h.t)).reduce((a, h) => a + h.n, 0),
        authority: all.filter((h) => authority.has(h.t)).reduce((a, h) => a + h.n, 0),
        social
      }].slice(-C.State.MAX_DELIVERY);
      Store.save();
    },

    /* Guarda el texto del reto para que /fluidez-activa dé feedback sobre lo que de verdad dijiste. */
    logProduction(c, it) {
      const spoken = !!(c.voice && c.voice.ms >= 5000);
      const p = C.State.normalizeProduction({
        date: Util.today(), id: it.id, scenario: D.SCENARIOS[it.scenario] || it.scenario, brief: it.brief, text: c.text,
        spoken, secs: spoken ? Math.round(c.voice.ms / 1000) : 0, wpm: spoken ? Math.round(c.voice.words / (c.voice.ms / 60000)) : 0,
        score: c.finalScore, social: it.context === "social", rounds: (c.rounds || []).map((r) => r.wpm || 0)
      });
      if (!p) return;
      Store.state.productions = [...Store.state.productions, p].slice(-C.State.MAX_PRODUCTIONS);
      Store.save();
    },

    next() {
      const s = this.s;
      if (s.phase === "intro") return this.beginBlock();
      if (s.phase === "blockDone") return this.nextBlock();
      if (!s.answered) return;
      Speech.stop();
      if (s.itemIdx + 1 < this.blockLength) {
        s.itemIdx += 1;
        this.prepareItem();
        Views.render();
      } else if (s.mode === "train") this.finish();
      else {
        this.stopTimer();
        s.phase = "blockDone";
        Views.render();
      }
    },

    nextBlock() {
      const s = this.s;
      if (s.blockIdx + 1 < s.blocks.length) {
        s.blockIdx += 1; s.itemIdx = 0; s.phase = "intro";
        this.prepareItem();
        Views.render();
      } else this.finish();
    },

    finish() {
      const s = this.s;
      this.stopTimer();
      Speech.stop();
      if (s.mode === "gym" && s.zone) { Store.state.gym.last[s.zone] = Util.today(); Store.save(); }
      if (s.mode === "full") {
        Stats.registerSessionDay();
        Store.state.sessions.push({ date: Util.today(), ts: Date.now(), level: s.level, score: s.results });
        if (Store.state.sessions.length > 120) Store.state.sessions = Store.state.sessions.slice(-120);
        Store.save();
      }
      this.clearSnapshot();
      App.go("summary");
    },

    abort() {
      Voice.cancel();
      Speech.stop();
      this.stopTimer();
      this.s = null;
      this.clearSnapshot();
      App.go("home");
    }
  };

  /* ----------------------------------------------------------------- Views */
  const Views = {
    root: document.getElementById("app"),
    lastKey: null,

    /* Vistas con barra de pestañas y vistas antiguas (Tailwind, en oscuro hasta rediseñarlas). */
    TABS: { home: "home", practicar: "practicar", progreso: "progreso", perfil: "perfil",
      nivel: "progreso", errores: "progreso", banco: "progreso", estadisticas: "progreso", parati: "practicar", github: "perfil" },
    LEGACY: ["session", "summary", "antiguo"],
    chrome(v) {
      const tab = this.TABS[v];
      const bar = document.getElementById("tabbar");
      if (bar) {
        bar.hidden = !tab;
        bar.querySelectorAll("[data-tab]").forEach((b) => (b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
      }
      document.body.classList.toggle("ui-has-tabs", !!tab);
      const legacy = this.LEGACY.includes(v);
      document.body.classList.toggle("ui-wide", legacy);
    },

    render() {
      const v = App.view;
      this.exitAsk = false;
      this.chrome(v);
      if (v === "entrada" || v === "practicar" || v === "perfil" || v === "home" || v === "progreso" || this.SUBPAGES[v]) {
        this.root.innerHTML = v === "entrada" ? this.entrada() : v === "practicar" ? this.practicar() : v === "perfil" ? this.perfil()
          : v === "progreso" ? this.progress() : this.SUBPAGES[v] ? this.subpage(v) : this.hoyHome();
        if (v !== this.lastKey) window.scrollTo({ top: 0 });
        this.lastKey = v;
        return;
      }
      if (v === "hoy") { this.lastKey = "hoy"; Hoy.mount(this.root); return; }
      if (v === "apunte") { this.lastKey = "apunte"; window.E20_HOY.apunte(this.root, Hoy.apunteAdapter()); return; }
      if (v === "temas") { this.lastKey = "temas"; window.E20_HOY.topics(this.root, Hoy.topicsAdapter()); return; }
      if (v === "tema") { this.lastKey = "tema"; Hoy.mountTopic(this.root); return; }
      this.root.innerHTML = v === "antiguo" ? this.home() : v === "session" ? this.session() : this.summary();
      if (v === "session") { this.afterSessionRender(); Session.persist(); }
      // Solo vuelve arriba al cambiar de pantalla / ítem, no al responder dentro del mismo ítem.
      const s = Session.s;
      const key = v === "session" && s ? `${v}|${s.blockIdx}|${s.itemIdx}|${s.phase}` : v;
      if (key !== this.lastKey) window.scrollTo({ top: 0 });
      this.lastKey = key;
    },

    /* ---- piezas reutilizables ---- */
    speakBtn(text, label = "Escuchar", lang = "") {
      if (!Speech.supported) return "";
      return `<button type="button" data-action="speak" data-text="${Util.esc(text)}" data-lang="${lang}" class="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100 transition" aria-label="${label}">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>${label}</button>`;
    },
    badge(text, cls = "bg-zinc-800 text-zinc-300") {
      return `<span class="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider ${cls}">${Util.esc(text)}</span>`;
    },
    bar(p, colorCls) {
      const w = p === null ? 0 : p;
      return `<div class="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden"><div class="h-full rounded-full ${colorCls}" style="width:${w}%"></div></div>`;
    },
    highlight(text, chunks, cls = "text-amber-300 decoration-amber-400/50") {
      let html = Util.esc(text);
      for (const ch of chunks) {
        const re = new RegExp(`(${Util.escRe(Util.esc(ch))})`, "i");
        html = html.replace(re, `<mark class="bg-transparent font-semibold underline underline-offset-4 ${cls}">$1</mark>`);
      }
      return html;
    },
    /* Dominio en estrellas (0–5); null = aún sin datos suficientes. */
    stars(n) {
      if (n === null || n === undefined) return `<span class="text-[11px] text-zinc-600" title="Se calcula a partir de ${C.Mastery.MIN_ANSWERS} respuestas">sin datos</span>`;
      return `<span class="tracking-tight text-amber-400" role="img" aria-label="${n} de 5 estrellas" title="${n}/5 · precisión y contenido dominado">${"★".repeat(n)}<span class="text-zinc-700">${"★".repeat(5 - n)}</span></span>`;
    },
    statusBadge(status) { const st = ERROR_STATUS[status]; return st ? this.badge(st.label, st.cls) : ""; },
    levelBadge(it, pool) {
      const lv = Content.levelOf(it, pool);
      return this.badge(lv.toUpperCase(), lv === "c1" ? "bg-zinc-100 text-zinc-900" : "bg-zinc-800 text-zinc-400");
    },

    /* ---- TU NIVEL DE EXPRESIÓN ---- */
    levelTone(level) {
      const p = C.Nivel.toScore(level) || 0;
      return p >= 175 ? "text-emerald-300" : p >= 165 ? "text-sky-300" : p >= 155 ? "text-amber-300" : "text-rose-300";
    },
    /* Flecha de tendencia; higherBetter = false para lo que conviene bajar (muletillas). */
    trendArrow(now, before, higherBetter = true, unit = "") {
      if (now === null || before === null || before === undefined) return "";
      const d = now - before, rel = before ? Math.abs(d) / Math.abs(before) : Math.abs(d);
      if (rel < 0.05) return `<span class="text-zinc-500">= vs antes</span>`;
      const good = (d > 0) === higherBetter;
      return `<span class="${good ? "text-emerald-400" : "text-rose-400"}">${d > 0 ? "↑" : "↓"} ${Math.abs(Math.round(d))}${unit} vs antes</span>`;
    },

    levelCard() {
      const N = C.Nivel, st = Store.state, h = st.nivel, today = Util.today();
      const last = h[h.length - 1];
      const ind = Stats.levelIndicators();
      const f = ind.fluidez;
      const row = (label, value, extra = "") => `<li class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-1.5 border-b border-zinc-800/60 last:border-0">
          <span class="text-zinc-400">${label}</span><span class="text-right"><span class="text-zinc-100 tabular-nums">${value}</span> <span class="text-xs">${extra}</span></span></li>`;
      const fmt = (v, d = 0) => (v === null || v === undefined ? "—" : (Math.round(v * 10 ** d) / 10 ** d).toString());
      const indicators = `<div>
          <h3 class="text-[11px] uppercase tracking-wider text-zinc-500">Indicadores continuos${last ? " desde el chequeo" : ""}</h3>
          <ul class="mt-1.5 text-sm">
            ${row("Rango · chunks activos", f ? `${f.activos} <span class="text-zinc-500">+ ${f.enUso} en uso</span>` : "—", f ? "" : `<span class="text-zinc-600">con /fluidez-activa</span>`)}
            ${row("Rango · usos espontáneos", f ? `${f.espontaneoPct} %` : "—")}
            ${row("Fluidez · ritmo al hablar", ind.wpm.now === null ? "—" : `${fmt(ind.wpm.now)} wpm`, ind.wpm.now === null ? `<span class="text-zinc-600">responde hablando en los retos</span>` : this.trendArrow(ind.wpm.now, ind.wpm.before, true))}
            ${row("Fluidez · muletillas por minuto", fmt(ind.fillers.now, 1), this.trendArrow(ind.fillers.now, ind.fillers.before, false))}
            ${row("Corrección · patrones de error activos", `${ind.errors.active}`, ind.errors.critical ? `<span class="text-rose-300">${Util.plural(ind.errors.critical, "crítico", "críticos")}</span>` : "")}
            ${row("Interacción (valoración del tutor)", f && f.criterios.interaccion ? `${fmt(f.criterios.interaccion, 1)}/5` : "—")}
            ${row("Adaptación (valoración del tutor)", f && f.criterios.adaptacion ? `${fmt(f.criterios.adaptacion, 1)}/5` : "—")}
            ${row("Comprensión · listening", ind.listening.now === null ? "—" : `${fmt(ind.listening.now)} %`, this.trendArrow(ind.listening.now, ind.listening.before, true, " pts"))}
          </ul>
          <p class="mt-2 text-xs text-zinc-500">Son tendencias, no un nivel: el nivel solo lo da el chequeo mensual.</p>
        </div>`;

      const head = (right) => `<div class="flex flex-wrap items-baseline justify-between gap-2">
          <h2 class="text-sm font-semibold text-zinc-200">Tu nivel de expresión</h2>${right}</div>`;

      if (!last) {
        return `<div class="rounded-2xl border border-sky-400/25 bg-zinc-900/40 p-6 space-y-5">
          ${head(`<span class="text-xs text-zinc-500">Escala MCER · Cambridge</span>`)}
          <p class="text-sm text-zinc-300 leading-relaxed">Aún no tienes tu <strong>punto de partida</strong>. Abre Claude Code en la carpeta del proyecto y escribe <code class="font-mono text-sky-300">/chequeo-nivel</code> (unos 25 minutos, mejor respondiendo en voz alta con Win + H). Al terminar, importa aquí el archivo <code class="font-mono text-xs text-zinc-400">nivel-para-app-….json</code> desde «Copia de seguridad».</p>
          ${indicators}
        </div>`;
      }

      const age = Util.daysBetween(last.fecha, today);
      const tr = N.trend(h);
      const lo = 140, hi = 200, pos = (p) => `${Math.min(100, Math.max(0, ((p - lo) / (hi - lo)) * 100))}%`;
      const goal = N.toScore(N.GOAL);
      const ticks = ["B1", "B1+", "B2", "B2+", "C1", "C1+"].map((l) => `<span class="absolute -translate-x-1/2 text-[10px] text-zinc-500" style="left:${pos(N.toScore(l))}">${l}</span>`).join("");
      const dots = h.slice(0, -1).map((e) => `<span class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-zinc-500" style="left:${pos(e.global.puntos)}" title="${e.fecha}: ${e.global.nivel}"></span>`).join("");
      const scale = `<div class="pt-1 pb-5">
          <div class="relative h-2 rounded-full bg-gradient-to-r from-rose-500/40 via-amber-400/40 via-50% to-emerald-400/50">
            <span class="absolute -top-1.5 h-5 border-l-2 border-dashed border-emerald-300" style="left:${pos(goal)}" title="Objetivo ${N.GOAL}"></span>
            ${dots}
            <span class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-zinc-50 ring-4 ring-sky-400/40" style="left:${pos(last.global.puntos)}" title="Ahora: ${last.global.nivel}"></span>
          </div>
          <div class="relative mt-2 h-3">${ticks}</div>
        </div>`;

      const crit = Object.entries(N.CRITERIA).map(([k, label]) => {
        const lv = last.criterios[k].nivel, d = tr ? tr.criterios[k] : null;
        const isFocus = last.foco.criterio === k;
        return `<div class="rounded-lg border ${isFocus ? "border-amber-400/40 bg-amber-400/5" : "border-zinc-800 bg-zinc-950/40"} px-3 py-2" title="${Util.esc(last.criterios[k].evidencia)}">
            <div class="text-[11px] uppercase tracking-wider text-zinc-500">${label}${isFocus ? " · foco" : ""}</div>
            <div class="mt-0.5 flex items-baseline gap-2"><span class="text-lg font-semibold ${this.levelTone(lv)}">${lv}</span>
            ${d ? `<span class="text-xs ${d > 0 ? "text-emerald-400" : "text-rose-400"}">${d > 0 ? "↑" : "↓"}</span>` : ""}</div></div>`;
      }).join("");

      const map = N.situationMap(h);
      const sits = Object.entries(N.SITUATIONS).map(([k, label]) => {
        const s = map[k];
        return `<span class="inline-flex items-center gap-1.5 rounded-md border ${s ? "border-zinc-700 bg-zinc-900" : "border-dashed border-zinc-800 text-zinc-600"} px-2 py-1 text-xs" ${s ? `title="Evaluado el ${s.fecha}"` : ""}>
            <span class="${s ? "text-zinc-300" : ""}">${label}</span><span class="font-semibold ${s ? this.levelTone(s.nivel) : ""}">${s ? s.nivel : "—"}</span></span>`;
      }).join("");

      const point = (p, good) => `<li class="text-sm leading-relaxed"><span class="${good ? "text-emerald-300" : "text-amber-200"}">${Util.esc(p.texto)}</span>
          ${p.evidencia ? `<div class="text-xs italic text-zinc-500">“${Util.esc(p.evidencia)}”</div>` : ""}
          ${p.accion ? `<div class="text-xs text-zinc-300">→ ${Util.esc(p.accion)}</div>` : ""}</li>`;

      return `<div class="rounded-2xl border ${age >= 30 ? "border-amber-400/30" : "border-sky-400/25"} bg-zinc-900/40 p-6 space-y-5">
          ${head(`<span class="text-xs ${age >= 30 ? "text-amber-300" : "text-zinc-500"}">${age >= 30 ? "Toca chequeo: /chequeo-nivel · " : ""}Chequeo del ${last.fecha} (${age === 0 ? "hoy" : `hace ${Util.plural(age, "día", "días")}`})</span>`)}
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div class="flex items-baseline gap-3"><span class="text-5xl font-semibold tracking-tight ${this.levelTone(last.global.nivel)}">${last.global.nivel}</span>
              <span class="text-sm text-zinc-400 tabular-nums">${last.global.puntos} · escala Cambridge</span></div>
              <p class="mt-1 text-xs text-zinc-500">${tr ? `<span class="${tr.global > 0 ? "text-emerald-400" : tr.global < 0 ? "text-rose-400" : "text-zinc-400"}">${tr.global > 0 ? "↑ +" : tr.global < 0 ? "↓ " : "= "}${tr.global ? tr.global : ""}</span> desde el chequeo anterior · ` : "Punto de partida · "}margen ± medio nivel · objetivo <span class="text-emerald-300">${N.GOAL}</span></p>
            </div>
            <p class="text-xs text-zinc-400 max-w-xs">Foco hasta el próximo chequeo: <strong class="text-amber-200">${N.CRITERIA[last.foco.criterio]}</strong>${last.foco.situacion ? ` en <strong class="text-amber-200">${N.SITUATIONS[last.foco.situacion]}</strong>` : ""}. /fluidez-activa lo trabaja automáticamente.</p>
          </div>
          ${scale}
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${crit}</div>
          <div><h3 class="text-[11px] uppercase tracking-wider text-zinc-500 mb-2">Mapa de situaciones</h3><div class="flex flex-wrap gap-1.5">${sits}</div></div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div><h3 class="text-[11px] uppercase tracking-wider text-emerald-400/80">Puntos fuertes</h3><ul class="mt-1.5 space-y-2">${last.fuertes.map((p) => point(p, true)).join("")}</ul></div>
            <div><h3 class="text-[11px] uppercase tracking-wider text-amber-300/80">A mejorar</h3><ul class="mt-1.5 space-y-2">${last.debiles.map((p) => point(p, false)).join("")}</ul></div>
          </div>
          ${indicators}
        </div>`;
    },

    /* ---- HOME ---- */
    /* Inicio antiguo: ya no se muestra, pero sus piezas (nivel, errores, banco,
     * estadísticas, refuerzo, copia en GitHub…) se reutilizan en las páginas nuevas. */
    home() { return this.legacyParts().html; },

    legacyParts() {
      const st = Stats.streak();
      const ag = Stats.aggregate();
      const weak = Stats.weakestDomain(ag.byDomain);
      const recent = Store.state.sessions.slice(-14);
      const sessionsTotal = Store.state.sessions.length;
      const level = Store.state.settings.level;

      const levelSwitch = `<div class="inline-flex rounded-lg border border-zinc-700 p-0.5 text-xs" role="group" aria-label="Nivel">
        ${["b2", "c1"].map((lv) => `<button data-action="level" data-level="${lv}" class="rounded-md px-3 py-1.5 font-semibold transition ${level === lv ? "bg-zinc-100 text-zinc-900" : "text-zinc-400 hover:text-zinc-100"}">${lv.toUpperCase()}</button>`).join("")}
      </div>`;

      const blockRows = BLOCK_ORDER.map((k) => {
        const m = D.BLOCK_META[k], a = accentOf(k), b = ag.byBlock[k];
        const p = Util.pct(b.ok, b.total);
        return `<div class="space-y-2">
          <div class="flex items-baseline justify-between gap-3">
            <div class="min-w-0"><span class="font-mono text-xs ${a.text}">B${m.n}</span> <span class="text-sm text-zinc-200">${m.title}</span></div>
            <div class="text-right shrink-0 flex items-baseline gap-2">${this.stars(b.stars)}<span class="text-sm font-semibold tabular-nums text-zinc-100">${p === null ? "—" : p + "%"}</span>
            <span class="text-xs text-zinc-500 tabular-nums">${b.mastered}/${b.size}</span></div>
          </div>${this.bar(p, a.bg)}</div>`;
      }).join("");

      const domainCells = Object.entries(D.DOMAINS).map(([k, d]) => {
        const v = ag.byDomain[k], p = Util.pct(v.ok, v.total);
        const tone = p === null ? "text-zinc-500" : p >= 80 ? "text-emerald-400" : p >= 60 ? "text-amber-400" : "text-rose-400";
        return `<div class="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5">
          <div class="text-[11px] uppercase tracking-wider text-zinc-500 truncate">${d.es}</div>
          <div class="mt-0.5 flex items-baseline justify-between gap-2"><span class="text-lg font-semibold tabular-nums ${tone}">${p === null ? "—" : p + "%"}</span>
          <span class="text-xs">${v.stars === null ? "" : this.stars(v.stars)}</span></div></div>`;
      }).join("");

      const levelCard = this.levelCard();
      const recurring = Stats.recurringErrors();
      const errorDrillSize = recurring.length ? Session.errorQueueSize() : 0;
      const errorRows = recurring.slice(0, 5).map(({ p, status, active }) => {
        const ex = p.examples[0];
        return `<li class="py-3 border-b border-zinc-800/80 last:border-0">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-sm font-medium text-zinc-100">${Util.esc(p.label)}</span>
            <span class="flex items-center gap-2">${this.statusBadge(status)}<span class="text-xs text-zinc-500 tabular-nums">${Util.plural(active, "fallo", "fallos")} en ${C.Errors.WINDOW} días</span></span>
          </div>
          ${ex && ex.expected ? `<p class="mt-1 text-xs leading-relaxed"><span class="text-rose-300/80 line-through decoration-rose-400/40">${Util.esc(ex.given)}</span> <span class="text-zinc-600">→</span> <span class="text-zinc-300">${Util.esc(ex.expected)}</span></p>` : ""}
        </li>`;
      }).join("");
      const errorsCard = `<div class="rounded-2xl border ${recurring.some((x) => x.status === "critical") ? "border-rose-400/25" : "border-zinc-800"} bg-zinc-900/40 p-6">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 class="text-sm font-semibold text-zinc-200">Tus errores recurrentes</h2>
            <span class="text-xs text-zinc-500">2–3 fallos = emergente · 4 o más = crítico</span>
          </div>
          ${recurring.length
            ? `<ul class="mt-2">${errorRows}</ul>
               ${errorDrillSize ? `<button data-action="drill-errors" class="mt-4 rounded-lg bg-rose-300 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-rose-200 transition">Repasar mis errores · ${Util.plural(errorDrillSize, "ítem", "ítems")}</button>
               <p class="mt-2 text-xs text-zinc-500">Tus sesiones diarias ya dan prioridad a estos patrones. Un patrón queda superado con 3 aciertos seguidos, el último en un día posterior al último fallo.</p>` : ""}`
            : `<p class="mt-3 text-sm text-zinc-500">Aún no hay patrones. Cuando falles dos veces el mismo tipo de error (un falso amigo, una regla, una función de conversación), aparecerá aquí con tu respuesta y la correcta.</p>`}
        </div>`;

      const spark = recent.map((ses) => {
        const p = Stats.sessionPct(ses) || 0;
        return `<div class="flex-1 max-w-[28px] flex flex-col justify-end h-16" title="${ses.date}: ${p}%"><div class="rounded-sm bg-zinc-600 hover:bg-zinc-400 transition" style="height:${Math.max(6, p)}%"></div></div>`;
      }).join("");

      const drillBtns = BLOCK_ORDER.map((k) => {
        const m = D.BLOCK_META[k], a = accentOf(k);
        return `<button data-action="drill" data-block="${k}" class="group text-left rounded-xl border border-zinc-800 bg-zinc-900/60 hover:border-zinc-600 hover:bg-zinc-900 p-4 transition">
          <div class="flex items-center justify-between"><span class="font-mono text-xs ${a.text}">BLOQUE ${m.n}</span><span class="text-zinc-600 group-hover:text-zinc-300 transition">→</span></div>
          <div class="mt-1.5 text-sm font-medium text-zinc-100">${m.title}</div>
          <div class="mt-0.5 text-xs text-zinc-500 leading-snug">${m.subtitle}</div></button>`;
      }).join("");

      const words = Store.state.custom.slice().reverse();
      const dueWords = SRS.dueCustomCount();
      const wordList = words.length ? `<ul class="mt-4 max-h-64 overflow-y-auto divide-y divide-zinc-800/80 pr-1">${words.map((w) => {
        const rec = Store.state.items[w.id];
        return `<li class="flex items-start justify-between gap-3 py-2.5 text-sm">
          <div class="min-w-0"><span class="font-medium text-zinc-100">${Util.esc(w.en)}</span> <span class="text-zinc-500">— ${Util.esc(w.es)}</span>
          ${w.example ? `<div class="text-xs text-zinc-500 italic truncate">${Util.esc(w.example)}</div>` : ""}</div>
          <div class="flex items-center gap-3 shrink-0">${C.SRS.isMastered(rec) ? `<span class="text-[11px] text-emerald-400">dominada</span>` : ""}
          <button data-action="del-word" data-id="${w.id}" class="text-zinc-600 hover:text-rose-400 transition" aria-label="Eliminar ${Util.esc(w.en)}">✕</button></div></li>`;
      }).join("")}</ul>` : `<p class="mt-4 text-sm text-zinc-500">Aún no has añadido palabras. Cuando oigas en una reunión algo que no conoces, apúntalo aquí (también desde el móvil) y entrará en tus repasos.</p>`;

      const advice = Stats.levelAdvice();
      const c1Hint = advice === "up"
        ? `<div class="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100 flex flex-wrap items-center justify-between gap-3">
            <span>Llevas 5 sesiones seguidas por encima del 85 % en B2. Estás listo para subir el nivel.</span>
            <button data-action="level" data-level="c1" class="rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-semibold text-zinc-950">Pasar a C1</button></div>`
        : advice === "down"
        ? `<div class="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100 flex flex-wrap items-center justify-between gap-3">
            <span>Tus 3 últimas sesiones en C1 están por debajo del 60 %. Consolida unos días en B2: no es un paso atrás, es la zona en la que más se aprende (alrededor del 70–85 % de aciertos).</span>
            <button data-action="level" data-level="b2" class="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-zinc-950">Volver a B2</button></div>`
        : "";

      const recoveredBanner = Store.recoveredKey
        ? `<div role="alert" class="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100 space-y-2">
            <p><strong>No se pudo leer tu progreso guardado</strong> porque estaba dañado. No lo hemos borrado: hay una copia en el navegador (<code class="font-mono text-xs">${Util.esc(Store.recoveredKey)}</code>) y la app ha empezado de cero. Si tienes un archivo de copia, impórtalo ahora.</p>
            <div class="flex gap-3"><button data-action="import" class="rounded-lg bg-rose-300 px-3 py-1.5 text-xs font-semibold text-zinc-950">Importar copia</button>
            <button data-action="dismiss-recovered" class="text-xs text-rose-200 hover:underline">Entendido</button></div></div>`
        : "";

      const lastExp = Store.state.settings.lastExport;
      const expAge = lastExp ? Util.daysBetween(lastExp, Util.today()) : null;
      const expLabel = lastExp ? (expAge === 0 ? "hoy" : `hace ${Util.plural(expAge, "día", "días")}`) : "nunca";
      const expNudge = sessionsTotal >= 3 && (expAge === null || expAge > 14);
      const ago = (t) => { if (!t) return "nunca"; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "ahora mismo" : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`; };
      const cloudCard = Nube.on
        ? `<div class="rounded-2xl border ${Nube.error ? "border-amber-400/30" : "border-emerald-400/25"} bg-zinc-900/40 p-6 space-y-3">
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <h2 class="text-sm font-semibold text-zinc-200">☁ Guardado automático</h2>
              <span class="text-xs ${Nube.error ? "text-amber-300" : "text-emerald-300"}">${Nube.error ? Util.esc(Nube.error) : `Guardado ${ago(Nube.cfg.lastSyncAt)}`}</span>
            </div>
            ${Nube.conflict ? `<div role="alert" class="rounded-xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm text-amber-100 space-y-2">
                <p>Has practicado en <strong>dos dispositivos</strong> sin que se sincronizaran. ¿Con qué progreso te quedas?</p>
                <p class="text-xs text-amber-200/80">Nube: ${Util.plural((Nube.conflict.state.sessions || []).length, "sesión", "sesiones")} · Este dispositivo: ${Util.plural(Store.state.sessions.length, "sesión", "sesiones")}</p>
                <div class="flex flex-wrap gap-3"><button data-action="cloud-use-remote" class="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-zinc-950">Usar el de la nube</button>
                <button data-action="cloud-use-local" class="rounded-lg border border-amber-400/50 px-3 py-1.5 text-xs font-semibold text-amber-100">Usar el de este dispositivo</button></div></div>` : ""}
            <p class="text-xs text-zinc-400 leading-relaxed">Tu progreso se guarda solo en tu cuenta de GitHub. El tutor del ordenador lo lee solo y lo que prepara para ti aparece aquí al abrir la app. No tienes que exportar nada.</p>
            <div class="flex flex-wrap gap-4 text-xs"><button data-action="cloud-sync" class="text-zinc-300 hover:text-white">⟳ Sincronizar ahora</button>
            <button data-action="cloud-off" class="text-zinc-500 hover:text-rose-300">Desconectar este dispositivo</button></div>
          </div>`
        : `<div class="rounded-2xl border border-sky-400/30 bg-zinc-900/40 p-6 space-y-3">
            <h2 class="text-sm font-semibold text-zinc-200">${Cuenta.configured ? "Copia en GitHub para el tutor del ordenador <span class=\"font-normal text-zinc-500\">· opcional</span>" : "☁ Activa el guardado automático <span class=\"font-normal text-zinc-500\">· una sola vez</span>"}</h2>
            <p class="text-xs text-zinc-400 leading-relaxed">Así tu progreso se guarda solo en tu cuenta de GitHub y el tutor del ordenador lo ve sin que exportes nada.</p>
            <ol class="text-sm text-zinc-300 space-y-1.5 list-decimal list-inside">
              <li><a href="${Nube.TOKEN_URL}" target="_blank" rel="noopener" class="text-sky-300 underline underline-offset-2">Abre esta página de GitHub</a> (inicia sesión si te lo pide).</li>
              <li>En «Expiration» elige <strong>No expiration</strong>. Baja hasta abajo y pulsa <strong>Generate token</strong>.</li>
              <li>Copia la llave que aparece (empieza por <code class="font-mono text-xs">ghp_</code>), vuelve aquí, pégala y pulsa Conectar.</li>
            </ol>
            <div class="flex flex-wrap gap-2"><input id="cloud-token" type="password" autocomplete="off" spellcheck="false" placeholder="Pega aquí tu llave (ghp_…)" class="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-sky-400/40">
            <button data-action="cloud-connect" class="rounded-lg bg-sky-300 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-sky-200">Conectar</button></div>
            <p id="cloud-msg" class="text-xs text-zinc-500">La llave solo permite guardar notas privadas en tu GitHub, y se queda en este dispositivo.</p>
          </div>`;
      const backupCard = `<div class="rounded-2xl border ${expNudge ? "border-amber-400/30" : "border-zinc-800"} bg-zinc-900/40 p-6">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 class="text-sm font-semibold text-zinc-200">Copia de seguridad</h2>
            <span class="text-xs ${expNudge ? "text-amber-300" : "text-zinc-400"}">Última copia: ${expLabel}</span>
          </div>
          ${Sync.on ? `<p class="mt-1.5 text-xs text-emerald-300/90 leading-relaxed">⟳ Sincronización automática con la carpeta <code class="font-mono">progreso/</code> activa: /fluidez-activa ve tus errores y retos, y lo que generan las skills entra solo en la app.</p>` : ""}
          ${Sync.note ? `<p class="mt-1.5 text-xs text-emerald-200">${Util.esc(Sync.note)}</p>` : ""}
          ${Nube.on ? "" : `<p class="mt-1.5 text-xs text-zinc-300 leading-relaxed"><strong>Sin guardado automático, para usar el tutor del ordenador:</strong> pulsa «Exportar copia» → <em>Guardar en Archivos</em> → OneDrive → carpeta <strong>English20</strong>. Lo que el tutor prepare para ti aparecerá en esa misma carpeta: impórtalo con «Importar copia».</p>`}
          <p class="mt-1.5 text-xs text-zinc-400 leading-relaxed">Tu progreso y tu banco de palabras solo se guardan en este navegador. Exporta un archivo de vez en cuando (Safari puede borrar los datos de webs que no abres en 7 días) o para pasarlos a otro dispositivo.${Sync.on ? "" : " Con <code class=\"font-mono\">npm start</code> la app se sincroniza sola con Claude Code."}</p>
          <div class="mt-4 flex flex-wrap gap-3">
            <button data-action="export" class="rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-300 transition">Exportar copia (.json)</button>
            <button data-action="import" class="rounded-lg border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500 transition">Importar copia</button>
            <input type="file" id="import-file" data-action="import-file" accept="application/json,.json" class="hidden">
          </div>
          <div id="backup-zone" class="mt-3 text-sm empty:hidden" aria-live="polite"></div>
        </div>`;

      const statsCard = `
        <div class="grid gap-6 lg:grid-cols-5">
          <div class="lg:col-span-3 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-5">
            <div class="flex items-baseline justify-between">
              <h2 class="text-sm font-semibold text-zinc-200">Precisión por bloque</h2>
              <span class="text-xs text-zinc-500">dominados / total</span>
            </div>
            ${blockRows}
          </div>
          <div class="lg:col-span-2 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-4">
            <div class="flex items-baseline justify-between">
              <h2 class="text-sm font-semibold text-zinc-200">Contenido dominado</h2>
              <span class="text-xs text-zinc-500 tabular-nums">${Util.plural(sessionsTotal, "sesión", "sesiones")}</span>
            </div>
            <div class="flex items-baseline gap-2"><span class="text-4xl font-semibold tabular-nums text-zinc-50">${ag.mastered}</span><span class="text-sm text-zinc-500">/ ${ag.totalItems} ítems</span></div>
            ${this.bar(Util.pct(ag.mastered, ag.totalItems), "bg-zinc-300")}
            <p class="text-xs text-zinc-500 leading-relaxed">Un ítem está dominado cuando lo aciertas en 3 repasos espaciados seguidos. Cada acierto aleja el siguiente repaso (1, 6, 15, 38 días…). Un fallo lo devuelve al principio.</p>
            ${recent.length ? `<div><div class="text-[11px] uppercase tracking-wider text-zinc-500 mb-2">Últimas sesiones</div><div class="flex items-end gap-1">${spark}</div></div>` : ""}
          </div>
        </div>
`;
      const bankCard = `
        <div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 class="text-sm font-semibold text-zinc-200">Mi banco de vocabulario <span class="font-normal text-zinc-500">· ${Util.plural(words.length, "palabra", "palabras")}</span></h2>
            <span class="text-xs text-zinc-500">Entra en el bloque 1 cuando toca repasarla</span>
          </div>
          <form id="word-form" class="mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_1.4fr_auto]" autocomplete="off">
            <input id="w-en" required maxlength="80" lang="en" placeholder="Inglés · e.g. pick your brain" class="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-400/40">
            <input id="w-es" required maxlength="80" placeholder="Significado · consultar ideas" class="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-400/40">
            <input id="w-ex" maxlength="160" lang="en" placeholder="Ejemplo (opcional) · Can I pick your brain about…?" class="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-400/40">
            <button type="submit" class="rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-300 transition">Añadir</button>
          </form>
          <p id="word-msg" class="mt-2 text-xs text-zinc-500 empty:hidden"></p>
          ${wordList}
        </div>
`;
      const domainCard = `
        <div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
          <div class="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2 class="text-sm font-semibold text-zinc-200">Precisión por ámbito</h2>
            ${weak ? `<span class="text-xs text-rose-300/90">Punto débil: <strong>${D.DOMAINS[weak.key].es}</strong></span>` : `<span class="text-xs text-zinc-500">Se activa con algo de práctica</span>`}
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">${domainCells}</div>
        </div>
`;
      const drillCard = `
        <div>
          <h2 class="text-sm font-semibold text-zinc-200 mb-3">Refuerzo por bloque <span class="font-normal text-zinc-500">· no cuenta para la racha</span></h2>
          <div class="grid gap-3 sm:grid-cols-3">${drillBtns}</div>
        </div>
`;
      const html = `
      <section class="space-y-6 fade-in">
        ${recoveredBanner}
        ${this.accountCard()}
        ${this.hoyCard(st)}
        ${Nube.on || Cuenta.configured ? "" : cloudCard}
        ${recurring.length ? errorsCard : ""}
        <details id="mas" class="group rounded-2xl border border-zinc-800 bg-zinc-900/20" ${this.masOpen ? "open" : ""}>
          <summary class="cursor-pointer select-none list-none px-6 py-4 flex items-center justify-between gap-3">
            <span><span class="text-sm font-semibold text-zinc-200">Más</span>
            <span class="block text-xs text-zinc-500">Sesión clásica de 20 min, entrenar en silencio, Skills Lab, nivel, estadísticas, banco de palabras y copia de seguridad</span></span>
            <span class="text-zinc-500 group-open:rotate-90 transition" aria-hidden="true">›</span>
          </summary>
        <div class="space-y-6 px-3 pb-4 sm:px-4">
        <div class="rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 sm:p-8">
          <div class="flex flex-wrap items-start justify-between gap-6">
            <div class="max-w-md">
              <p class="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Sesión clásica · repaso 4 · oído 4 · soltura 12 min</p>
              <h2 class="mt-2 text-xl sm:text-2xl font-semibold tracking-tight text-zinc-50">Sesión clásica de 20 minutos</h2>
              <p class="mt-2 text-sm text-zinc-400 leading-relaxed">${st.doneToday
                ? "Puedes repetir otra sesión o reforzar un bloque concreto. El repaso espaciado prioriza lo que fallas."
                : "Un repaso exprés de lo que toca, entrenar el oído con Mark, Sarah y Jake, y la mayor parte del tiempo hablando: el mismo mensaje tres veces, cada vez con más soltura."}</p>
            </div>
            <div class="flex gap-6">
              <div><div class="text-[11px] uppercase tracking-wider text-zinc-500">Racha</div>
                <div class="mt-1 flex items-baseline gap-1"><span class="text-4xl font-semibold tabular-nums ${st.current ? "text-amber-400" : "text-zinc-600"}">${st.current}</span><span class="text-sm text-zinc-500">${st.current === 1 ? "día" : "días"}</span></div></div>
              <div><div class="text-[11px] uppercase tracking-wider text-zinc-500">Mejor</div>
                <div class="mt-1 text-4xl font-semibold tabular-nums text-zinc-300">${st.best}</div></div>
            </div>
          </div>
          <div class="mt-6 flex flex-wrap items-center gap-4">
            <button data-action="start" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-semibold text-zinc-950 hover:bg-amber-300 active:scale-[.99] transition shadow-lg shadow-black/30">
              Empezar sesión de 20 min
            </button>
            <div class="flex items-center gap-2 text-xs text-zinc-500">Nivel ${levelSwitch}</div>
          </div>
          ${dueWords ? `<p class="mt-3 text-xs text-amber-300/90">${Util.plural(dueWords, "palabra", "palabras")} de tu banco ${dueWords === 1 ? "pendiente" : "pendientes"} de repaso.</p>` : ""}
        </div>

        ${this.trainCard()}

        ${c1Hint}

        ${this.tutorCard()}

        ${this.gymCard()}

        ${levelCard}

        ${recurring.length ? "" : errorsCard}

${statsCard}

        ${bankCard}

        ${domainCard}

        ${drillCard}

        ${Nube.on || Cuenta.configured ? cloudCard : ""}

        ${backupCard}

        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-900 pt-5 text-xs text-zinc-500">
          <label class="inline-flex items-center gap-2 cursor-pointer select-none ${Speech.supported ? "" : "opacity-40 pointer-events-none"}">
            <input type="checkbox" data-action="toggle-tts" class="accent-zinc-300" ${Store.state.settings.tts ? "checked" : ""}> Leer en voz alta al acertar
          </label>
          <label class="inline-flex items-center gap-2 cursor-pointer select-none" title="En frases de conversación y reunión: primero la dices tú y después ves las opciones">
            <input type="checkbox" data-action="toggle-produce" class="accent-zinc-300" ${Store.state.settings.produceFirst ? "checked" : ""}> Decirlo antes de ver las opciones
          </label>
          ${Speech.supported || Voice.supported ? `<label class="inline-flex items-center gap-2">Acento (voz y dictado)
            <select data-action="voice" class="bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1 text-zinc-300">
              ${[["en-GB", "British"], ["en-US", "American"], ["en-AU", "Australian"]].map(([v, l]) => `<option value="${v}" ${Store.state.settings.voice === v ? "selected" : ""}>${l}</option>`).join("")}
            </select></label>` : ""}
          ${Store.persistent ? "" : `<span class="text-amber-400">⚠ El navegador no permite guardar el progreso (modo privado).</span>`}
          <span id="reset-zone"><button data-action="reset-ask" class="hover:text-rose-400 transition">Reiniciar progreso</button></span>
        </div>
        </div>
        </details>
      </section>`;
      return { html, statsCard, bankCard, domainCard, drillCard, levelCard, errorsCard, recurring, c1Hint, cloudCard, backupCard, dueWords, words };
    },

    /* ================= English Daily · pantallas con el sistema de diseño (css/ui.css) ================= */

    /* Avisos breves arriba de Hoy: progreso dañado, sincronización, lo que llegó del tutor. */
    notices() {
      const out = [];
      if (Store.recoveredKey) out.push(`<div class="ui-note ui-note-ko" role="alert"><b>No se pudo leer tu progreso guardado.</b> No lo hemos borrado: hay una copia en el navegador. Si tienes un archivo de copia, impórtalo en Perfil → Copia de seguridad. <button data-action="dismiss-recovered" class="ui-btn ui-btn-ghost">Entendido</button></div>`);
      if (Cuenta.error) out.push(`<div class="ui-note ui-note-ko" role="alert">${Util.esc(Cuenta.error)}</div>`);
      const note = Cuenta.note || Sync.note;
      if (note) out.push(`<div class="ui-note ui-note-ok">${Util.esc(note)}</div>`);
      return out.length ? `<div class="ui-stack" style="margin-bottom:12px">${out.join("")}</div>` : "";
    },

    /* Pestaña «Hoy»: lo mínimo para empezar. */
    hoyHome() {
      const st = Stats.streak(), today = Util.today(), h = Store.state.hoy;
      const days = new Set([...Store.state.sessions.map((x) => x.date), ...h.sessions.map((x) => x.date)]);
      const [y, m, d] = today.split("-").map(Number);
      const monday = Util.addDays(today, -((new Date(y, m - 1, d).getDay() + 6) % 7));
      const week = ["L", "M", "X", "J", "V", "S", "D"].map((l, i) => { const day = Util.addDays(monday, i); return { l, done: days.has(day), today: day === today }; });
      const weekDone = week.filter((x) => x.done).length;
      const hour = new Date().getHours();
      const greeting = hour < 6 || hour >= 21 ? "Buenas noches" : hour < 13 ? "Buenos días" : "Buenas tardes";
      const date = new Date(y, m - 1, d).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
      const doneToday = h.sessions.some((x) => x.date === today), inRun = !!Hoy.loadRun();
      const label = inRun ? "Continuar la sesión" : doneToday ? "Otra sesión · 30 min" : "Empezar · 30 min";
      const pending = S30.pendingNotes(h).length;
      const steps = S30.BLOCKS.map((b) => `<div class="ui-step"><b>${b.minutes}′</b><span>${b.key === "close" ? "Llévatelo" : Util.esc(b.title)}</span></div>`).join("");
      const focus = Object.entries(S30.FOCUS).map(([k, f]) => `<option value="${k}" ${h.focus === k ? "selected" : ""}>Foco: ${Util.esc(f.label)}</option>`).join("");
      return `<section class="ui-screen fade-in">
        ${this.notices()}
        <div class="ui-row ui-between" style="align-items:flex-start">
          <div><p class="ui-eyebrow">${Util.esc(date)}</p><h1 class="ui-h1">${greeting}</h1></div>
          <span class="ui-chip ${st.current ? "ui-chip-accent" : ""}" title="Racha de días seguidos">🔥 ${st.current} ${st.current === 1 ? "día" : "días"}</span>
        </div>
        <div class="ui-card ui-gap">
          <div class="ui-row ui-between"><b>Esta semana</b><span class="ui-xs">${weekDone} de 5 días</span></div>
          <div class="ui-week">${week.map((w) => `<div><div class="ui-day">${w.l}</div><div class="ui-dot ${w.done ? "is-done" : ""} ${w.today && !w.done ? "is-today" : ""}">${w.done ? "✓" : ""}</div></div>`).join("")}</div>
        </div>
        <div class="ui-card ui-stack ui-gap">
          <div><p class="ui-title">${doneToday ? "Sesión de hoy hecha ✓" : "Tu sesión de hoy"}</p><p class="ui-small ui-muted">3 chunks nuevos, práctica y repaso · 30 min</p></div>
          <div class="ui-steps">${steps}</div>
          <select class="ui-select" data-action="hoy-focus-select" aria-label="Foco de la sesión">${focus}</select>
          <button class="ui-btn ui-btn-primary" data-action="hoy-start">${label}</button>
        </div>
        <div class="ui-list ui-gap">
          <button class="ui-item" data-action="apunte"><span class="ui-ico">📝</span><span class="ui-body"><span class="ui-item-title">Apunte rápido</span><span class="ui-xs">Después de una clase o reunión · 2 min</span></span>${pending ? `<span class="ui-chip ui-chip-accent ui-badge">${Util.plural(pending, "pendiente", "pendientes")}</span>` : ""}<span class="ui-chev">›</span></button>
        </div>
      </section>`;
    },

    /* Pestaña «Practicar»: por tema y otras formas (incluida la sesión clásica y la de sin hablar). */
    practicar() {
      const ICON = { grammar: "📐", connectors: "🔗", phrasal: "🧩", uoe: "🎓" };
      const topics = Hoy.topicsAdapter().topics().map((t) => {
        const pct = t.total ? Math.round((t.mastered / t.total) * 100) : 0;
        return `<button class="ui-item" data-action="temas"><span class="ui-ico">${ICON[t.id] || "📘"}</span><span class="ui-body"><span class="ui-item-title">${Util.esc(t.title)}</span>
          ${t.parts ? `<span class="ui-xs">Partes 1–4 y texto completo semanal</span>` : `<span class="ui-xs">${t.mastered} de ${t.total} dominados${t.due ? ` · ${t.due} para repasar` : ""}</span>`}
          <span style="display:block;height:6px;border-radius:6px;background:var(--ui-surface-2);margin-top:6px;overflow:hidden"><span style="display:block;height:100%;width:${Math.max(pct, t.mastered ? 3 : 0)}%;background:var(--ui-accent)"></span></span></span><span class="ui-chev">›</span></button>`;
      }).join("");
      const errN = Stats.recurringErrors().length ? Session.errorQueueSize() : 0;
      return `<section class="ui-screen fade-in">
        <h1 class="ui-h1">Practicar</h1>
        <p class="ui-muted ui-small">Elige qué entrenar. Lo que falles vuelve en tu repaso.</p>
        <h2 class="ui-h2">Por tema · 5–10 min</h2>
        <div class="ui-list">${topics}</div>
        ${Store.state.plan || Store.state.personal.length ? `<div class="ui-list ui-gap"><button class="ui-item" data-action="tab-go" data-view="parati"><span class="ui-ico">🧑‍🏫</span><span class="ui-body"><span class="ui-item-title">Para ti · de tu tutor</span><span class="ui-xs">Consejos y ejercicios de /plan-del-dia sobre tus fallos${Store.state.personal.length ? ` · ${Util.plural(Store.state.personal.length, "ejercicio", "ejercicios")}` : ""}</span></span><span class="ui-chev">›</span></button></div>` : ""}
        <h2 class="ui-h2">Otras formas</h2>
        <div class="ui-list">
          <button class="ui-item" data-action="start"><span class="ui-ico">🎙️</span><span class="ui-body"><span class="ui-item-title">Sesión hablada · 20 min</span><span class="ui-xs">Repaso, oído con shadowing y hablar 4/3/2 (la sesión clásica)</span></span><span class="ui-chev">›</span></button>
          <div class="ui-item"><span class="ui-ico">🤫</span><span class="ui-body"><span class="ui-item-title">Sin hablar</span><span class="ui-xs">Solo tocando: para el gimnasio o el transporte</span>
            <span class="ui-row" style="gap:8px;margin-top:8px">${TRAIN_MINUTES.map((m) => `<button class="ui-btn ui-btn-secondary ui-btn-small" data-action="train" data-min="${m}">${m} min</button>`).join("")}</span></span></div>
          <div class="ui-item"><span class="ui-ico">🧱</span><span class="ui-body"><span class="ui-item-title">Refuerzo por bloque</span><span class="ui-xs">Un bloque de la sesión hablada · no cuenta para la racha</span>
            <span class="ui-row" style="gap:8px;margin-top:8px;flex-wrap:wrap">${BLOCK_ORDER.map((k) => `<button class="ui-btn ui-btn-secondary ui-btn-small" data-action="drill" data-block="${k}">${Util.esc(D.BLOCK_META[k].title)}</button>`).join("")}</span></span></div>
          ${errN ? `<button class="ui-item" data-action="drill-errors"><span class="ui-ico">🎯</span><span class="ui-body"><span class="ui-item-title">Repasar mis errores</span><span class="ui-xs">Solo lo que se te repite · ${Util.plural(errN, "ejercicio", "ejercicios")}</span></span><span class="ui-chev">›</span></button>`
            : `<div class="ui-item"><span class="ui-ico">🎯</span><span class="ui-body"><span class="ui-item-title">Repasar mis errores</span><span class="ui-xs">Ahora no tienes errores que se repitan.</span></span></div>`}
        </div>
      </section>`;
    },

    /* Pestaña «Perfil»: cuenta, preferencias, tus datos y herramientas antiguas. */
    perfil() {
      const set = Store.state.settings, h = Store.state.hoy;
      const sw = (action, on, disabled = false) => `<span class="ui-switch"><input type="checkbox" data-action="${action}" ${on ? "checked" : ""} ${disabled ? "disabled" : ""}><span></span></span>`;
      let account = "";
      if (Cuenta.configured) {
        if (Cuenta.user) {
          const m = Cuenta.lastSync ? Math.round((Date.now() - Cuenta.lastSync) / 60000) : null;
          const when = Cuenta.busy ? "Sincronizando…" : m === null ? "Conectando…" : m < 1 ? "Sincronizado ahora mismo" : `Sincronizado hace ${m} min`;
          account = `<div class="ui-card ui-row ui-gap"><span class="ui-logo" style="width:48px;height:48px">${Util.esc((Cuenta.user.email || "?").charAt(0).toUpperCase())}</span>
            <span class="ui-body"><b style="display:block;overflow:hidden;text-overflow:ellipsis">${Util.esc(Cuenta.user.email || Cuenta.user.name || "Tu cuenta")}</b><span class="ui-xs"><span class="${Cuenta.error ? "ui-ko" : "ui-ok"}">●</span> ${Cuenta.error ? Util.esc(Cuenta.error) : when}</span></span></div>`;
        } else {
          account = `<div class="ui-card ui-stack ui-gap"><p><b>Sin cuenta</b></p><p class="ui-small ui-muted">Tu progreso solo está en este dispositivo. Con una cuenta lo tienes igual en el móvil, la tablet y el ordenador.</p>
            <button class="ui-btn ui-btn-primary" data-action="ir-entrada">Entrar o crear cuenta</button></div>`;
        }
      }
      const voices = [["en-GB", "Británico"], ["en-US", "Americano"], ["en-AU", "Australiano"]];
      return `<section class="ui-screen fade-in">
        <h1 class="ui-h1">Perfil</h1>
        ${account}
        <h2 class="ui-h2">Preferencias</h2>
        <div class="ui-list">
          <div class="ui-item"><span class="ui-body"><span class="ui-item-title">Nivel</span><span class="ui-xs">B2 da prioridad al contenido central</span></span>
            <span class="ui-seg" role="group" aria-label="Nivel">${["b2", "c1"].map((lv) => `<button data-action="level" data-level="${lv}" aria-pressed="${set.level === lv}">${lv.toUpperCase()}</button>`).join("")}</span></div>
          <label class="ui-item"><span class="ui-body"><span class="ui-item-title">Acento de la voz</span><span class="ui-xs">Para escuchar y dictar</span></span>
            <select class="ui-select" style="width:auto;min-height:40px" data-action="voice">${voices.map(([v, l]) => `<option value="${v}" ${set.voice === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
          <label class="ui-item"><span class="ui-body"><span class="ui-item-title">Dilo también en voz alta</span><span class="ui-xs">En la sesión de 30 min, tras escribir, lo dices</span></span>${sw("hoy-aloud", h.speakAloud)}</label>
          <label class="ui-item"><span class="ui-body"><span class="ui-item-title">Leer en voz alta al acertar</span><span class="ui-xs">${Speech.supported ? "La app pronuncia la respuesta" : "Este navegador no tiene voz"}</span></span>${sw("toggle-tts", set.tts, !Speech.supported)}</label>
          <label class="ui-item"><span class="ui-body"><span class="ui-item-title">Decirlo antes de ver las opciones</span><span class="ui-xs">En la sesión hablada</span></span>${sw("toggle-produce", set.produceFirst)}</label>
        </div>
        <h2 class="ui-h2">Tus datos</h2>
        <div class="ui-list">
          <div class="ui-item"><span class="ui-ico">💾</span><span class="ui-body"><span class="ui-item-title">Copia de seguridad</span><span class="ui-xs">Un archivo con todo tu progreso</span>
            <span class="ui-row" style="gap:8px;margin-top:8px"><button class="ui-btn ui-btn-secondary ui-btn-small" data-action="export">Exportar</button><button class="ui-btn ui-btn-secondary ui-btn-small" data-action="import">Importar</button></span>
            <input type="file" id="import-file" data-action="import-file" accept="application/json,.json" hidden><span id="backup-zone" class="ui-small" style="display:block;margin-top:6px" aria-live="polite"></span></span></div>
          <div class="ui-item"><span class="ui-ico">💻</span><span class="ui-body"><span class="ui-item-title">Tutor del ordenador</span><span class="ui-xs">${Cuenta.user ? "Lee tu progreso de esta cuenta. En el ordenador, una vez: node scripts/cuenta.js entrar" : "Con una cuenta, /fluidez-activa y /plan-del-dia leen tu progreso solos"}</span></span></div>
          <button class="ui-item" data-action="tab-go" data-view="github"><span class="ui-ico">🐙</span><span class="ui-body"><span class="ui-item-title">Copia en GitHub</span><span class="ui-xs">Opcional: la usaba el tutor del ordenador antes de la cuenta</span></span><span class="ui-chev">›</span></button>
        </div>
        <div class="ui-list ui-gap" style="margin-top:24px">
          ${Cuenta.user ? `<button class="ui-item" data-action="cuenta-out"><span class="ui-body ui-ko"><span class="ui-item-title">Cerrar sesión</span></span></button>` : ""}
          <div class="ui-item"><span class="ui-body"><span class="ui-item-title">Reiniciar progreso</span><span class="ui-xs">Borra todo tu progreso${Cuenta.user ? ", también el de tu cuenta" : ""}. No se puede deshacer.</span>
            <span id="reset-zone" class="ui-small" style="display:block;margin-top:8px"><button class="ui-btn ui-btn-secondary ui-btn-small ui-ko" data-action="reset-ask">Reiniciar…</button></span></span></div>
        </div>
        <p class="ui-xs" style="text-align:center;margin-top:20px">English Daily · tu progreso nunca se borra al cerrar sesión</p>
      </section>`;
    },

    /* Pantalla de entrada (solo si hay cuenta configurada y no has entrado ni elegido seguir sin cuenta). */
    entrada() {
      const msg = Cuenta.error ? `<div class="ui-note ui-note-ko" role="alert">${Util.esc(Cuenta.error)}</div>` : Cuenta.note ? `<div class="ui-note ui-note-ok">${Util.esc(Cuenta.note)}</div>` : "";
      return `<section class="ui-screen ui-welcome fade-in">
        <div class="ui-brand"><span class="ui-logo">ED</span><span><b>English Daily</b><span class="ui-xs" style="display:block">30 minutos al día</span></span></div>
        <h1 class="ui-h1" style="margin-top:28px">Habla inglés con soltura, a tu ritmo.</h1>
        <p class="ui-muted" style="margin-top:8px">Entra para guardar tu progreso y tenerlo igual en el móvil, la tablet y el ordenador.</p>
        <form id="cuenta-form" class="ui-stack" style="margin-top:24px" autocomplete="on">
          <input id="c-email" class="ui-field" type="email" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" required placeholder="Email" value="${Util.esc(Cuenta.draftEmail)}" aria-label="Email">
          <input id="c-pass" class="ui-field" type="password" autocomplete="current-password" required placeholder="Contraseña (mínimo 6 caracteres)" aria-label="Contraseña">
          ${msg}
          <button type="submit" class="ui-btn ui-btn-primary">${Cuenta.phase === "loading" ? "Conectando…" : "Entrar"}</button>
          <button type="button" class="ui-btn ui-btn-secondary" data-action="cuenta-up">Crear cuenta nueva</button>
        </form>
        ${Cuenta.googleOk ? `<div class="ui-divider">o</div><button class="ui-btn ui-btn-secondary" data-action="cuenta-google"><b>G</b> Entrar con Google</button>` : `<p class="ui-xs" style="margin-top:12px">En la app instalada del iPhone se entra con email y contraseña.</p>`}
        <div class="ui-row ui-between" style="margin-top:12px">
          <button class="ui-btn ui-btn-ghost" data-action="cuenta-reset">He olvidado mi contraseña</button>
          <button class="ui-btn ui-btn-ghost" style="color:var(--ui-text-2)" data-action="cuenta-skip">Continuar sin cuenta</button>
        </div>
      </section>`;
    },

    /* Tu cuenta: entrar (email y contraseña o Google) o, ya dentro, el estado del guardado. */
    accountCard() {
      if (!Cuenta.configured) return "";
      const msg = Cuenta.error ? `<p role="alert" class="mt-2 text-xs text-rose-300">${Util.esc(Cuenta.error)}</p>`
        : Cuenta.note ? `<p class="mt-2 text-xs text-emerald-300">${Util.esc(Cuenta.note)}</p>` : "";
      if (Cuenta.phase === "loading") return `<div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 px-5 py-3 text-sm text-zinc-400">☁ Conectando con tu cuenta…</div>`;
      if (Cuenta.phase === "in" && Cuenta.user) {
        const m = Cuenta.lastSync ? Math.round((Date.now() - Cuenta.lastSync) / 60000) : null;
        const when = Cuenta.busy ? "Sincronizando…" : m === null ? "Conectando…" : m < 1 ? "Progreso guardado ahora mismo" : `Progreso guardado hace ${m} min`;
        return `<div class="rounded-2xl border ${Cuenta.error ? "border-amber-400/30" : "border-emerald-400/25"} bg-zinc-900/40 px-5 py-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="min-w-0"><p class="text-sm text-zinc-200 truncate">☁ <strong>${Util.esc(Cuenta.user.email || Cuenta.user.name || "Tu cuenta")}</strong></p>
            <p class="text-xs ${Cuenta.error ? "text-amber-300" : "text-emerald-300/90"}">${when} · el mismo progreso en todos tus dispositivos</p></div>
            <button data-action="cuenta-out" class="text-xs text-zinc-500 hover:text-rose-300">Cerrar sesión</button>
          </div>${msg}</div>`;
      }
      const input = "w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-base text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-sky-400/40";
      return `<div class="rounded-2xl border border-sky-400/30 bg-zinc-900/40 p-5 space-y-3">
          <div><h2 class="text-base font-semibold text-zinc-100">☁ Entra en tu cuenta</h2>
          <p class="mt-1 text-xs text-zinc-400 leading-relaxed">Tu progreso se guarda solo y lo tienes igual en el móvil, la tablet y el ordenador. Lo que ya has hecho en este dispositivo se suma a tu cuenta: no se pierde nada.</p></div>
          <form id="cuenta-form" class="space-y-2" autocomplete="on">
            <input id="c-email" type="email" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" required placeholder="Tu email" value="${Util.esc(Cuenta.draftEmail)}" class="${input}">
            <input id="c-pass" type="password" autocomplete="current-password" required placeholder="Contraseña (mínimo 6 caracteres)" class="${input}">
            <div class="flex gap-2">
              <button type="submit" class="flex-1 rounded-xl bg-sky-300 px-4 py-3 text-sm font-semibold text-zinc-950 hover:bg-sky-200">Entrar</button>
              <button type="button" data-action="cuenta-up" class="flex-1 rounded-xl border border-sky-300/50 px-4 py-3 text-sm font-semibold text-sky-100 hover:bg-sky-300/10">Crear cuenta</button>
            </div>
          </form>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <button data-action="cuenta-reset" class="text-xs text-zinc-400 underline underline-offset-2 hover:text-zinc-200">He olvidado mi contraseña</button>
            ${Cuenta.googleOk ? `<button data-action="cuenta-google" class="rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500">Entrar con Google</button>` : ""}
          </div>
          ${Cuenta.googleOk ? "" : `<p class="text-xs text-zinc-500">En la app instalada del iPhone se entra con email y contraseña. Para usar Google, abre la web en Safari.</p>`}
          ${msg}
        </div>`;
    },

    /* «Mi progreso»: zonas de mejora, constancia, vocabulario activo y acierto por tipo. */
    progress() {
      const st = Store.state, today = Util.today(), P = C.Progress;
      const streak = Stats.streak(), weeks = P.weeks(st, today, 8), thisWeek = weeks[weeks.length - 1].days;
      const zones = Stats.zones2(), voc = Stats.vocab(), cats = Stats.byCategory(), parts = this.legacyParts();
      const advice = Stats.levelAdvice();
      const tile = (v, l, cls = "") => `<div style="text-align:center"><b class="${cls}" style="display:block;font-size:26px;letter-spacing:-.02em">${v}</b><span class="ui-xs">${l}</span></div>`;
      const zoneRows = zones.length ? zones.map((z, i) => `<div class="ui-item" style="border-left:3px solid var(--ui-accent)"><span class="ui-body"><span class="ui-item-title">${Util.esc(z.title)}</span><span class="ui-xs">${Util.esc(z.why)}</span></span>
          <button class="ui-btn ${i === 0 ? "ui-btn-primary" : "ui-btn-secondary"} ui-btn-small" data-action="zona" data-go="${z.go}" data-topic="${z.topic || ""}" data-sub="${Util.esc(z.sub || "")}">${z.cta}</button></div>`).join("")
        : `<div class="ui-item"><span class="ui-body ui-small ui-muted">Aún no hay datos suficientes. Haz unas cuantas sesiones y aquí verás en qué fijarte.</span></div>`;
      const bars = weeks.map((w, i) => `<div style="flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px" title="Semana del ${w.start}: ${w.days} días">
          <span class="ui-xs">${w.days}</span><i style="display:block;width:100%;max-width:22px;border-radius:6px;height:${Math.max(6, Math.round((w.days / 7) * 100))}%;background:${w.days >= 5 ? "var(--ui-ok)" : w.days ? "var(--ui-accent)" : "var(--ui-surface-2)"}"></i>
          <span class="ui-xs">${i === weeks.length - 1 ? "Esta" : `${w.start.slice(8)}/${w.start.slice(5, 7)}`}</span></div>`).join("");
      const arrow = (t) => (t.delta === null ? "" : t.delta >= 3 ? `<span class="ui-ok">▲ ${t.delta}</span>` : t.delta <= -3 ? `<span class="ui-ko">▼ ${-t.delta}</span>` : `<span class="ui-muted">=</span>`);
      const catRows = cats.length ? cats.map((c) => `<div class="ui-item" style="display:block"><span class="ui-row ui-between"><span class="ui-item-title">${Util.esc(c.label)}</span><span class="ui-small"><b>${c.pct} %</b> ${arrow(c.trend)}</span></span>
          <span class="ui-xs">${c.seen} respuestas</span>
          <span style="display:block;height:6px;border-radius:6px;background:var(--ui-surface-2);margin-top:6px;overflow:hidden"><span style="display:block;height:100%;width:${c.pct}%;background:${c.pct >= 80 ? "var(--ui-ok)" : c.pct >= 65 ? "var(--ui-accent)" : "var(--ui-ko)"}"></span></span></div>`).join("")
        : `<div class="ui-item"><span class="ui-body ui-small ui-muted">Cuando respondas ejercicios aparecerá tu acierto por tipo.</span></div>`;
      const last = st.nivel[st.nivel.length - 1];
      const recurringN = parts.recurring.length;
      const sub = (view, ico, title, desc) => `<button class="ui-item" data-action="tab-go" data-view="${view}"><span class="ui-ico">${ico}</span><span class="ui-body"><span class="ui-item-title">${title}</span><span class="ui-xs">${desc}</span></span><span class="ui-chev">›</span></button>`;
      return `<section class="ui-screen fade-in">
        <h1 class="ui-h1">Progreso</h1>
        ${advice === "up" ? `<div class="ui-note ui-note-ok ui-gap">Llevas 5 sesiones seguidas por encima del 85 % en B2: puedes subir a C1 en Perfil → Nivel.</div>`
          : advice === "down" ? `<div class="ui-note ui-gap">Tus 3 últimas sesiones en C1 están por debajo del 60 %. Consolida unos días en B2 (Perfil → Nivel): no es un paso atrás.</div>` : ""}
        <h2 class="ui-h2">Zonas de mejora</h2>
        <div class="ui-list">${zoneRows}</div>
        <h2 class="ui-h2">Constancia</h2>
        <div class="ui-card">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${tile(streak.current, streak.current === 1 ? "día de racha" : "días de racha", streak.current ? "ui-accent" : "")}${tile(`${thisWeek}<span class="ui-xs">/5</span>`, "días esta semana", thisWeek >= 5 ? "ui-ok" : "")}${tile(streak.best, "mejor racha")}</div>
          <p class="ui-xs" style="margin-top:14px">Días practicados por semana · objetivo 5</p>
          <div style="display:flex;align-items:flex-end;gap:6px;height:110px;margin-top:6px">${bars}</div>
        </div>
        <h2 class="ui-h2">Vocabulario activo</h2>
        <div class="ui-card"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${tile(voc.learned, "aprendidos")}${tile(voc.mastered, "dominados")}${tile(voc.used, "usados de verdad", voc.used ? "ui-ok" : "")}</div>
          <p class="ui-xs" style="margin-top:12px">«Usados de verdad»: los que marcaste en el apunte rápido tras una clase o reunión.</p></div>
        <h2 class="ui-h2">Acierto por tipo <span style="text-transform:none;letter-spacing:0;font-weight:400">· tendencia de 14 días</span></h2>
        <div class="ui-list">${catRows}</div>
        <h2 class="ui-h2">Más detalle</h2>
        <div class="ui-list">
          ${sub("nivel", "🏅", "Tu nivel de expresión", last ? `Último chequeo: ${Util.esc(last.global ? last.global.nivel : "")} · ${Util.esc(last.fecha || "")}` : "Con /chequeo-nivel en el ordenador")}
          ${sub("errores", "🎯", "Errores recurrentes", recurringN ? `${Util.plural(recurringN, "patrón activo", "patrones activos")}` : "Ninguno ahora mismo")}
          ${sub("banco", "📒", "Banco de palabras", `${Util.plural(parts.words.length, "palabra", "palabras")}${parts.dueWords ? ` · ${parts.dueWords} para repasar` : ""}`)}
          ${sub("estadisticas", "📊", "Estadísticas de la sesión hablada", "Precisión por bloque y por ámbito")}
        </div>
      </section>`;
    },

    /* Subpáginas con piezas antiguas (en oscuro hasta la parte 3). */
    SUBPAGES: {
      nivel: ["progreso", "Progreso"], errores: ["progreso", "Progreso"], banco: ["progreso", "Progreso"], estadisticas: ["progreso", "Progreso"],
      parati: ["practicar", "Practicar"], github: ["perfil", "Perfil"]
    },
    subpage(v) {
      const [backView, backLabel] = this.SUBPAGES[v];
      const r = { nivel: () => this.uiNivel(), errores: () => this.uiErrores(), banco: () => this.uiBanco(),
        estadisticas: () => this.uiEstadisticas(), parati: () => this.uiParati(), github: () => this.uiGithub() }[v]();
      return `<section class="ui-screen fade-in">
        <button class="ui-btn ui-btn-ghost ui-back" data-action="tab-go" data-view="${backView}">‹ ${backLabel}</button>
        <h1 class="ui-h1">${r.title}</h1>${r.sub ? `<p class="ui-muted ui-small">${r.sub}</p>` : ""}
        ${r.body}
      </section>`;
    },

    /* ---- Subpáginas en el estilo nuevo (los datos salen de las mismas funciones que antes) ---- */
    uiTone(level) {
      const p = C.Nivel.toScore(level) || 0;
      return p >= 175 ? "ui-ok" : p >= 165 ? "" : p >= 155 ? "ui-accent" : "ui-ko";
    },
    uiTrend(now, before, higherBetter = true, unit = "") {
      if (now === null || before === null || before === undefined) return "";
      const d = now - before, rel = before ? Math.abs(d) / Math.abs(before) : Math.abs(d);
      if (rel < 0.05) return `<span class="ui-xs">= vs antes</span>`;
      return `<span class="ui-xs ${(d > 0) === higherBetter ? "ui-ok" : "ui-ko"}">${d > 0 ? "↑" : "↓"} ${Math.abs(Math.round(d))}${unit} vs antes</span>`;
    },
    uiBar(p, tone = "") {
      return `<span class="ui-bar"><span class="${tone}" style="width:${p === null ? 0 : p}%"></span></span>`;
    },
    uiPctTone(p) { return p === null ? "" : p >= 80 ? "ui-ok" : p >= 60 ? "ui-accent" : "ui-ko"; },
    uiStars(n) {
      if (n === null || n === undefined) return `<span class="ui-xs">sin datos</span>`;
      return `<span class="ui-stars" role="img" aria-label="${n} de 5 estrellas">${"★".repeat(n)}<i>${"★".repeat(5 - n)}</i></span>`;
    },

    uiNivel() {
      const N = C.Nivel, h = Store.state.nivel, today = Util.today(), last = h[h.length - 1];
      const ind = Stats.levelIndicators(), f = ind.fluidez;
      const fmt = (v, d = 0) => (v === null || v === undefined ? "—" : (Math.round(v * 10 ** d) / 10 ** d).toString());
      const row = (label, value, extra = "") => `<div class="ui-item ui-kv"><span class="ui-body">${label}${extra ? `<span class="ui-xs">${extra}</span>` : ""}</span><b>${value}</b></div>`;
      const indicators = `<h2 class="ui-h2">Indicadores continuos${last ? " desde el chequeo" : ""}</h2>
        <div class="ui-list">
          ${row("Rango · chunks activos", f ? `${f.activos} <span class="ui-xs">+ ${f.enUso} en uso</span>` : "—", f ? "" : "con /fluidez-activa")}
          ${row("Rango · usos espontáneos", f ? `${f.espontaneoPct} %` : "—")}
          ${row("Fluidez · ritmo al hablar", ind.wpm.now === null ? "—" : `${fmt(ind.wpm.now)} wpm`, ind.wpm.now === null ? "responde hablando en los retos" : this.uiTrend(ind.wpm.now, ind.wpm.before, true))}
          ${row("Fluidez · muletillas por minuto", fmt(ind.fillers.now, 1), this.uiTrend(ind.fillers.now, ind.fillers.before, false))}
          ${row("Corrección · patrones de error activos", `${ind.errors.active}`, ind.errors.critical ? `<span class="ui-ko">${Util.plural(ind.errors.critical, "crítico", "críticos")}</span>` : "")}
          ${row("Interacción (valoración del tutor)", f && f.criterios.interaccion ? `${fmt(f.criterios.interaccion, 1)}/5` : "—")}
          ${row("Adaptación (valoración del tutor)", f && f.criterios.adaptacion ? `${fmt(f.criterios.adaptacion, 1)}/5` : "—")}
          ${row("Comprensión · listening", ind.listening.now === null ? "—" : `${fmt(ind.listening.now)} %`, this.uiTrend(ind.listening.now, ind.listening.before, true, " pts"))}
        </div>
        <p class="ui-xs ui-gap" style="padding:0 4px">Son tendencias, no un nivel: el nivel solo lo da el chequeo mensual.</p>`;
      if (!last) return { title: "Tu nivel de expresión", sub: "Escala MCER · Cambridge", body: `
        <div class="ui-card ui-gap ui-stack"><p class="ui-item-title">Aún no tienes tu punto de partida</p>
          <p class="ui-small ui-muted">En el ordenador, abre Claude Code en la carpeta del proyecto y escribe <code>/chequeo-nivel</code> (unos 25 minutos, mejor respondiendo en voz alta con Win + H). Si tienes la cuenta, el resultado llega solo; si no, importa el archivo <code>nivel-para-app-….json</code> desde Perfil → Copia de seguridad.</p></div>
        ${indicators}` };

      const age = Util.daysBetween(last.fecha, today), tr = N.trend(h);
      const lo = 140, hi = 200, pos = (p) => `${Math.min(100, Math.max(0, ((p - lo) / (hi - lo)) * 100))}%`;
      const ticks = ["B1", "B1+", "B2", "B2+", "C1", "C1+"].map((l) => `<span style="left:${pos(N.toScore(l))}">${l}</span>`).join("");
      const dots = h.slice(0, -1).map((e) => `<i class="ui-scale-old" style="left:${pos(e.global.puntos)}" title="${e.fecha}: ${e.global.nivel}"></i>`).join("");
      const crit = Object.entries(N.CRITERIA).map(([k, label]) => {
        const lv = last.criterios[k].nivel, d = tr ? tr.criterios[k] : null, focus = last.foco.criterio === k;
        return `<div class="ui-tile${focus ? " is-focus" : ""}" title="${Util.esc(last.criterios[k].evidencia)}"><span class="ui-xs">${label}${focus ? " · foco" : ""}</span>
          <b class="${this.uiTone(lv)}">${lv}${d ? ` <span class="ui-small ${d > 0 ? "ui-ok" : "ui-ko"}">${d > 0 ? "↑" : "↓"}</span>` : ""}</b></div>`;
      }).join("");
      const map = N.situationMap(h);
      const sits = Object.entries(N.SITUATIONS).map(([k, label]) => {
        const x = map[k];
        return `<span class="ui-chip${x ? "" : " ui-chip-empty"}" ${x ? `title="Evaluado el ${x.fecha}"` : ""}>${label} <b class="${x ? this.uiTone(x.nivel) : ""}">${x ? x.nivel : "—"}</b></span>`;
      }).join("");
      const point = (p) => `<div class="ui-item" style="display:block"><span class="ui-item-title" style="font-weight:500">${Util.esc(p.texto)}</span>
          ${p.evidencia ? `<span class="ui-xs" style="font-style:italic">“${Util.esc(p.evidencia)}”</span>` : ""}
          ${p.accion ? `<span class="ui-small ui-muted" style="display:block;margin-top:4px">→ ${Util.esc(p.accion)}</span>` : ""}</div>`;
      return { title: "Tu nivel de expresión", sub: `Chequeo del ${last.fecha} · ${age === 0 ? "hoy" : `hace ${Util.plural(age, "día", "días")}`}`, body: `
        ${age >= 30 ? `<div class="ui-note ui-gap">Ha pasado un mes: toca chequeo con <code>/chequeo-nivel</code> en el ordenador.</div>` : ""}
        <div class="ui-card ui-gap">
          <div class="ui-row" style="align-items:baseline"><span class="ui-big ${this.uiTone(last.global.nivel)}">${last.global.nivel}</span><span class="ui-small ui-muted">${last.global.puntos} · escala Cambridge</span></div>
          <p class="ui-xs">${tr ? `<span class="${tr.global > 0 ? "ui-ok" : tr.global < 0 ? "ui-ko" : ""}">${tr.global > 0 ? "↑ +" : tr.global < 0 ? "↓ " : "= "}${tr.global || ""}</span> desde el chequeo anterior · ` : "Punto de partida · "}margen ± medio nivel · objetivo <b class="ui-ok">${N.GOAL}</b></p>
          <div class="ui-scale"><div class="ui-scale-track"><i class="ui-scale-goal" style="left:${pos(N.toScore(N.GOAL))}" title="Objetivo ${N.GOAL}"></i>${dots}<i class="ui-scale-now" style="left:${pos(last.global.puntos)}" title="Ahora: ${last.global.nivel}"></i></div><div class="ui-scale-ticks">${ticks}</div></div>
          <div class="ui-note">Foco hasta el próximo chequeo: <b>${N.CRITERIA[last.foco.criterio]}</b>${last.foco.situacion ? ` en <b>${N.SITUATIONS[last.foco.situacion]}</b>` : ""}. /fluidez-activa lo trabaja automáticamente.</div>
        </div>
        <h2 class="ui-h2">Por criterio</h2><div class="ui-tiles">${crit}</div>
        <h2 class="ui-h2">Mapa de situaciones</h2><div class="ui-chips">${sits}</div>
        ${last.fuertes.length ? `<h2 class="ui-h2 ui-ok">Puntos fuertes</h2><div class="ui-list">${last.fuertes.map(point).join("")}</div>` : ""}
        ${last.debiles.length ? `<h2 class="ui-h2 ui-accent">A mejorar</h2><div class="ui-list">${last.debiles.map(point).join("")}</div>` : ""}
        ${indicators}` };
    },

    uiErrores() {
      const recurring = Stats.recurringErrors(), n = recurring.length ? Session.errorQueueSize() : 0;
      const chip = { critical: "ui-chip-ko", emerging: "ui-chip-accent", resolved: "ui-chip-ok" };
      const rows = recurring.map(({ p, status, active }) => {
        const ex = p.examples[0], st = ERROR_STATUS[status];
        return `<div class="ui-item" style="display:block"><span class="ui-row ui-between" style="align-items:flex-start"><span class="ui-item-title">${Util.esc(p.label)}</span>${st ? `<span class="ui-chip ui-badge ${chip[status]}">${st.label}</span>` : ""}</span>
          <span class="ui-xs">${Util.plural(active, "fallo", "fallos")} en ${C.Errors.WINDOW} días</span>
          ${ex && ex.expected ? `<span class="ui-small" style="display:block;margin-top:6px"><s class="ui-ko">${Util.esc(ex.given)}</s> → <b>${Util.esc(ex.expected)}</b></span>` : ""}</div>`;
      }).join("");
      return { title: "Errores recurrentes", sub: "2–3 fallos = emergente · 4 o más = crítico", body: recurring.length ? `
        ${n ? `<button class="ui-btn ui-btn-primary ui-gap" data-action="drill-errors">Repasar mis errores · ${Util.plural(n, "ejercicio", "ejercicios")}</button>` : ""}
        <div class="ui-list ui-gap">${rows}</div>
        <p class="ui-xs ui-gap" style="padding:0 4px">La sesión de cada día ya da prioridad a estos patrones. Uno queda superado con 3 aciertos seguidos, el último en un día posterior al último fallo.</p>`
        : `<div class="ui-card ui-gap"><p class="ui-small ui-muted">Ahora no hay ninguno. Cuando falles dos veces el mismo tipo de error (un falso amigo, una regla, una función de conversación), aparecerá aquí con tu respuesta y la correcta.</p></div>` };
    },

    uiBanco() {
      const words = Store.state.custom.slice().reverse(), due = SRS.dueCustomCount();
      const list = words.map((w) => `<div class="ui-item"><span class="ui-body"><span class="ui-item-title" lang="en">${Util.esc(w.en)}</span><span class="ui-xs">${Util.esc(w.es)}${C.SRS.isMastered(Store.state.items[w.id]) ? ` · <span class="ui-ok">dominada</span>` : ""}</span>
          ${w.example ? `<span class="ui-xs" style="font-style:italic" lang="en">${Util.esc(w.example)}</span>` : ""}</span>
          <button class="ui-btn ui-btn-ghost" style="color:var(--ui-text-3)" data-action="del-word" data-id="${w.id}" aria-label="Eliminar ${Util.esc(w.en)}">✕</button></div>`).join("");
      return { title: "Banco de palabras", sub: `${Util.plural(words.length, "palabra", "palabras")}${due ? ` · ${due} para repasar hoy` : ""}. Entran en tus repasos cuando toca.`, body: `
        <form id="word-form" class="ui-card ui-gap ui-stack" autocomplete="off">
          <div><label class="ui-label" for="w-en">En inglés</label><input id="w-en" class="ui-field" required maxlength="80" lang="en" placeholder="pick your brain"></div>
          <div><label class="ui-label" for="w-es">Significado</label><input id="w-es" class="ui-field" required maxlength="80" placeholder="consultar ideas"></div>
          <div><label class="ui-label" for="w-ex">Ejemplo (opcional)</label><input id="w-ex" class="ui-field" maxlength="160" lang="en" placeholder="Can I pick your brain about…?"></div>
          <button type="submit" class="ui-btn ui-btn-primary">Añadir</button>
          <p id="word-msg" class="ui-small ui-ok" aria-live="polite"></p>
        </form>
        ${words.length ? `<div class="ui-list ui-gap">${list}</div>` : `<p class="ui-small ui-muted ui-gap" style="padding:0 4px">Cuando oigas en una clase o reunión algo que no conoces, apúntalo aquí y entrará en tus repasos.</p>`}` };
    },

    uiEstadisticas() {
      const ag = Stats.aggregate(), weak = Stats.weakestDomain(ag.byDomain), recent = Store.state.sessions.slice(-14);
      const blocks = BLOCK_ORDER.map((k) => {
        const m = D.BLOCK_META[k], b = ag.byBlock[k], p = Util.pct(b.ok, b.total);
        return `<div class="ui-item" style="display:block"><span class="ui-row ui-between"><span class="ui-item-title">${m.title}</span><b class="ui-small">${p === null ? "—" : p + " %"}</b></span>
          <span class="ui-row ui-between ui-xs" style="margin:2px 0 6px">${this.uiStars(b.stars)}<span>${b.mastered}/${b.size} dominados</span></span>${this.uiBar(p, this.uiPctTone(p))}</div>`;
      }).join("");
      const cells = Object.entries(D.DOMAINS).map(([k, d]) => {
        const v = ag.byDomain[k], p = Util.pct(v.ok, v.total);
        return `<div class="ui-tile"><span class="ui-xs">${d.es}</span><b class="${this.uiPctTone(p)}">${p === null ? "—" : p + " %"}</b></div>`;
      }).join("");
      const spark = recent.map((x) => { const p = Stats.sessionPct(x) || 0; return `<i title="${x.date}: ${p} %" style="height:${Math.max(6, p)}%"></i>`; }).join("");
      return { title: "Sesión hablada", sub: `Estadísticas de la sesión de 20 min · ${Util.plural(Store.state.sessions.length, "sesión", "sesiones")}`, body: `
        <h2 class="ui-h2">Precisión por bloque</h2><div class="ui-list">${blocks}</div>
        <h2 class="ui-h2">Contenido dominado</h2>
        <div class="ui-card"><div class="ui-row" style="align-items:baseline;gap:8px"><span class="ui-big">${ag.mastered}</span><span class="ui-small ui-muted">de ${ag.totalItems} ejercicios</span></div>
          <div style="margin:8px 0 10px">${this.uiBar(Util.pct(ag.mastered, ag.totalItems), "ui-ok")}</div>
          <p class="ui-xs">Un ejercicio está dominado cuando lo aciertas en 3 repasos espaciados seguidos. Cada acierto aleja el siguiente repaso (1, 6, 15, 38 días…); un fallo lo devuelve al principio.</p>
          ${recent.length ? `<p class="ui-xs" style="margin-top:12px">Últimas sesiones · % de acierto</p><div class="ui-spark">${spark}</div>` : ""}</div>
        <h2 class="ui-h2">Precisión por ámbito</h2>
        ${weak ? `<div class="ui-note ui-note-ko" style="margin-bottom:8px">Punto débil: <b>${D.DOMAINS[weak.key].es}</b></div>` : ""}
        <div class="ui-tiles">${cells}</div>` };
    },

    uiParati() {
      const p = Store.state.plan, n = Store.state.personal.length;
      const old = p ? Util.daysBetween(p.fecha, Util.today()) : 0;
      const tips = p ? p.tips.map((t) => `<div class="ui-item" style="display:block"><span class="ui-item-title">${Util.esc(t.titulo)}</span>
          <span class="ui-small ui-muted" style="display:block;margin-top:2px">${Util.esc(t.texto)}</span>
          ${t.ejemplo ? `<span class="ui-small ui-accent" style="display:block;margin-top:4px;font-style:italic" lang="en">“${Util.esc(t.ejemplo)}”</span>` : ""}</div>`).join("") : "";
      const topics = p ? p.topics.slice(0, 3).map((t) => `<div class="ui-item" style="display:block"><span class="ui-item-title">${Util.esc(t.pregunta)}</span><span class="ui-xs">${Util.esc(t.tema)}</span>
          ${t.chunks.length ? `<span class="ui-chips" style="margin-top:8px">${t.chunks.map((c) => `<span class="ui-chip ui-chip-ok ui-badge" lang="en">${Util.esc(c)}</span>`).join("")}</span>` : ""}</div>`).join("") : "";
      return { title: "Para ti", sub: p ? `${old === 0 ? "Plan de hoy" : `Plan de hace ${Util.plural(old, "día", "días")}`} · de /plan-del-dia` : "De tu tutor del ordenador", body: `
        ${p && old > 3 ? `<div class="ui-note ui-gap">Este plan tiene unos días: prepara uno nuevo con /plan-del-dia.</div>` : ""}
        ${n ? `<button class="ui-btn ui-btn-primary ui-gap" data-action="gym" data-zone="personal">Practicar · ${Util.plural(n, "ejercicio", "ejercicios")}</button>` : ""}
        ${tips ? `<h2 class="ui-h2">Consejos</h2><div class="ui-list">${tips}</div>` : ""}
        ${topics ? `<h2 class="ui-h2">Para hablar por tu cuenta</h2><div class="ui-list">${topics}</div>` : ""}
        ${!tips && !topics && !n ? `<div class="ui-card ui-gap"><p class="ui-small ui-muted">Aún no hay plan. En el ordenador, escribe /plan-del-dia en Claude Code: preparará consejos y ejercicios sobre tus fallos y aparecerán aquí.</p></div>` : ""}` };
    },

    uiGithub() {
      const ago = (t) => { if (!t) return "nunca"; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "ahora mismo" : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`; };
      if (Nube.on) return { title: "Copia en GitHub", sub: "Opcional · la usaba el tutor del ordenador antes de la cuenta", body: `
        <div class="ui-card ui-gap ui-stack">
          <p class="ui-small ${Nube.error ? "ui-ko" : "ui-ok"}">● ${Nube.error ? Util.esc(Nube.error) : `Guardado ${ago(Nube.cfg.lastSyncAt)}`}</p>
          ${Nube.conflict ? `<div class="ui-note ui-stack" role="alert"><p>Has practicado en <b>dos dispositivos</b> sin que se sincronizaran. ¿Con qué progreso te quedas?</p>
            <p class="ui-xs">Nube: ${Util.plural((Nube.conflict.state.sessions || []).length, "sesión", "sesiones")} · Este dispositivo: ${Util.plural(Store.state.sessions.length, "sesión", "sesiones")}</p>
            <div class="ui-row" style="flex-wrap:wrap;gap:8px"><button class="ui-btn ui-btn-primary ui-btn-small" data-action="cloud-use-remote">Usar el de la nube</button><button class="ui-btn ui-btn-secondary ui-btn-small" data-action="cloud-use-local">Usar el de este dispositivo</button></div></div>` : ""}
          <p class="ui-small ui-muted">Tu progreso se guarda también en un gist privado de tu GitHub. Con la cuenta de la app ya no hace falta, pero puedes mantenerlo.</p>
          <div class="ui-row" style="flex-wrap:wrap;gap:8px"><button class="ui-btn ui-btn-secondary ui-btn-small" data-action="cloud-sync">⟳ Sincronizar ahora</button><button class="ui-btn ui-btn-ghost ui-btn-small ui-ko" style="color:var(--ui-ko)" data-action="cloud-off">Desconectar este dispositivo</button></div>
        </div>` };
      return { title: "Copia en GitHub", sub: "Opcional · tu cuenta de la app ya guarda tu progreso y el tutor lo lee", body: `
        <div class="ui-card ui-gap ui-stack">
          <p class="ui-small ui-muted">Guarda además una copia en un gist privado de tu GitHub. Solo hace falta una vez:</p>
          <ol class="ui-steps-list">
            <li><a class="ui-accent" href="${Nube.TOKEN_URL}" target="_blank" rel="noopener">Abre esta página de GitHub</a> (inicia sesión si te lo pide).</li>
            <li>En «Expiration» elige <b>No expiration</b>, baja hasta abajo y pulsa <b>Generate token</b>.</li>
            <li>Copia la llave (empieza por <code>ghp_</code>), pégala aquí y pulsa Conectar.</li>
          </ol>
          <input id="cloud-token" class="ui-field" type="password" autocomplete="off" spellcheck="false" placeholder="ghp_…">
          <button class="ui-btn ui-btn-primary" data-action="cloud-connect">Conectar</button>
          <p id="cloud-msg" class="ui-xs">La llave solo permite guardar notas privadas en tu GitHub y se queda en este dispositivo.</p>
        </div>` };
    },

    /* Tarjeta principal: la sesión de 30 minutos, la racha y lo de esta semana. */
    masOpen: false,
    hoyCard(st) {
      if (!Hoy.available()) return "";
      const h = Store.state.hoy, today = Util.today();
      const doneToday = h.sessions.some((x) => x.date === today);
      const inRun = !!Hoy.loadRun();
      const weekDays = new Set(h.sessions.filter((x) => Util.daysBetween(x.date, today) <= 6).map((x) => x.date)).size;
      const learned = Object.keys(h.learned).length;
      const usedReal = S30.usedCount(h);
      const pending = S30.pendingNotes(h).length;
      const lastLog = h.logs.length ? h.logs[h.logs.length - 1].date : null;
      const week = Hoy.recentChunks(7);
      const label = inRun ? "Continuar la sesión" : doneToday ? "Otra sesión de 30 min" : "Empezar · 30 min";
      const focusRow = `<div class="mt-4" role="group" aria-label="Foco de la sesión">
          <div class="text-[11px] uppercase tracking-wider text-zinc-500">Foco de la sesión</div>
          <div class="mt-1.5 flex flex-wrap gap-1.5">${Object.entries(S30.FOCUS).map(([k, f]) => `<button data-action="hoy-focus" data-focus="${k}" aria-pressed="${h.focus === k}" class="rounded-full border px-3 py-1.5 text-xs font-semibold transition ${h.focus === k ? "border-amber-400 bg-amber-400/15 text-amber-300" : "border-zinc-700 text-zinc-400 hover:text-zinc-100"}">${f.label}</button>`).join("")}</div>
          <p class="mt-1.5 text-xs text-zinc-500">${{
            mix: "Cada día un conector, un phrasal verb y una expresión.",
            grammar: "Practica se centra en gramática: huecos, encontrar el error y ordenar.",
            connectors: "Los 3 chunks nuevos del día son conectores.",
            phrasal: "Los 3 chunks nuevos del día son phrasal verbs.",
            uoe: "Practica con formato B2 First: opción múltiple, huecos abiertos, formación de palabras y transformaciones (partes 1–4)."
          }[h.focus] || ""}${inRun ? " El cambio se aplica en la próxima sesión." : ""}</p>
        </div>`;
      const blocks = S30.BLOCKS.map((b) => `<li class="flex items-baseline justify-between gap-3 py-1.5">
          <span class="text-sm text-zinc-200"><span class="font-mono text-xs text-amber-400">${b.n}</span> ${b.title} <span class="text-zinc-500">· ${Util.esc(b.subtitle)}</span></span>
          <span class="text-xs text-zinc-500 tabular-nums shrink-0">${b.minutes} min</span></li>`).join("");
      const weekList = week.length
        ? `<ul class="mt-2 divide-y divide-zinc-800/80">${week.map((c) => `<li class="py-2">
            <div class="flex items-baseline justify-between gap-2"><span class="text-sm font-semibold text-amber-300">${Util.esc(c.en)}${c.used ? ` <span class="text-emerald-400 font-normal text-xs">✓ usado</span>` : ""}</span><span class="text-[11px] text-zinc-500 shrink-0">${Util.esc(c.tag || c.kind)}</span></div>
            <p class="text-xs text-zinc-400 leading-relaxed">${Util.esc(c.example || c.inContext)}</p></li>`).join("")}</ul>`
        : `<p class="mt-2 text-xs text-zinc-500">Aquí aparecerán los chunks que aprendas: llévalos a tus reuniones y clases.</p>`;
      return `<div class="rounded-2xl border border-amber-400/25 bg-gradient-to-br from-zinc-900 to-zinc-950 p-5 sm:p-8">
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0">
              <p class="font-mono text-[11px] uppercase tracking-[0.2em] text-amber-400/90">Hoy · 30 minutos</p>
              <h1 class="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">${doneToday ? "Sesión de hoy hecha ✓" : "Tus 30 minutos de hoy"}</h1>
            </div>
            <div class="text-right shrink-0"><div class="text-[11px] uppercase tracking-wider text-zinc-500">Racha</div>
              <div class="flex items-baseline justify-end gap-1"><span class="text-3xl font-semibold tabular-nums ${st.current ? "text-amber-400" : "text-zinc-600"}">${st.current}</span><span class="text-xs text-zinc-500">${st.current === 1 ? "día" : "días"}</span></div>
              <div class="text-[11px] text-zinc-500">mejor: ${st.best}</div></div>
          </div>
          <ul class="mt-3 border-y border-zinc-800/80 py-1.5">${blocks}</ul>
          ${focusRow}
          <button data-action="hoy-start" class="mt-4 w-full inline-flex items-center justify-center rounded-xl bg-amber-400 px-6 py-3.5 text-base font-semibold text-zinc-950 hover:bg-amber-300 active:scale-[.99] transition">${label}</button>
          <button data-action="progreso" class="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-left hover:border-zinc-500 transition">
            <span class="block text-sm font-semibold text-zinc-100">📈 Mi progreso</span>
            <span class="block text-xs text-zinc-500">Zonas de mejora, constancia, vocabulario activo y acierto por tipo</span>
          </button>
          <button data-action="temas" class="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-left hover:border-zinc-500 transition">
            <span class="block text-sm font-semibold text-zinc-100">🎯 Practica por tema <span class="font-normal text-zinc-500">· 5–10 min</span></span>
            <span class="block text-xs text-zinc-500">Gramática, conectores, phrasal verbs y Use of English (formato B2 First)</span>
          </button>
          <button data-action="apunte" class="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-left hover:border-zinc-500 transition">
            <span class="block text-sm font-semibold text-zinc-100">📝 Apunte rápido <span class="font-normal text-zinc-500">· 2 min</span>${pending ? ` <span class="ml-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300">${Util.plural(pending, "pendiente", "pendientes")}</span>` : ""}</span>
            <span class="block text-xs text-zinc-500">Después de una clase o reunión: qué usaste y qué no te salió${lastLog ? ` · último: ${lastLog === today ? "hoy" : Util.esc(lastLog)}` : ""}</span>
          </button>
          <label class="mt-3 flex items-start gap-3 cursor-pointer select-none">
            <input type="checkbox" data-action="hoy-aloud" class="mt-1 h-4 w-4 accent-amber-400" ${h.speakAloud ? "checked" : ""}>
            <span class="text-sm text-zinc-300">Dilo también en voz alta <span class="block text-xs text-zinc-500">Después de escribir, lo dices. Unos segundos más por ejercicio.</span></span>
          </label>
          <div class="mt-4 grid grid-cols-3 gap-2 text-center">
            <div class="rounded-xl border border-zinc-800 bg-zinc-950/60 py-2"><div class="text-lg font-semibold tabular-nums text-zinc-100">${weekDays}<span class="text-xs text-zinc-500">/5</span></div><div class="text-[11px] text-zinc-500">días esta semana</div></div>
            <div class="rounded-xl border border-zinc-800 bg-zinc-950/60 py-2"><div class="text-lg font-semibold tabular-nums text-zinc-100">${learned}</div><div class="text-[11px] text-zinc-500">chunks aprendidos</div></div>
            <div class="rounded-xl border border-zinc-800 bg-zinc-950/60 py-2"><div class="text-lg font-semibold tabular-nums ${usedReal ? "text-emerald-300" : "text-zinc-100"}">${usedReal}</div><div class="text-[11px] text-zinc-500">usados de verdad</div></div>
          </div>
          <div class="mt-5">
            <h2 class="text-sm font-semibold text-zinc-200">Lo de esta semana <span class="font-normal text-zinc-500">· para tus reuniones y clases</span></h2>
            ${weekList}
          </div>
        </div>`;
    },

    /* ---- SESSION ---- */
    session() {
      const S = Session, s = S.s, k = S.blockKey, m = D.BLOCK_META[k], a = accentOf(k);

      const segments = s.blocks.map((bk, i) => {
        const ac = accentOf(bk);
        let fill = 0;
        if (i < s.blockIdx) fill = 100;
        else if (i === s.blockIdx && s.phase !== "intro") fill = Math.round(((s.itemIdx + (s.answered || s.phase === "blockDone" ? 1 : 0)) / S.blockLength) * 100);
        return `<div class="flex-1 h-1 rounded-full bg-zinc-800 overflow-hidden"><div class="h-full ${ac.bg} transition-all duration-500" style="width:${fill}%"></div></div>`;
      }).join("");

      const header = `
        <div class="sticky top-0 z-10 -mx-4 sm:mx-0 px-4 sm:px-0 pt-4 pb-3 bg-zinc-950/90 backdrop-blur">
          <div class="flex items-center justify-between gap-3">
            <button data-action="abort" class="text-xs text-zinc-400 hover:text-zinc-100 transition">✕ Salir <kbd class="hidden sm:inline font-mono text-[10px] text-zinc-500">Esc</kbd></button>
            <span class="font-mono text-[11px] ${a.text}">${k === "gym" ? `SKILLS LAB · ${Util.esc(((zoneOf(s.zone) || {}).title || "").toUpperCase())}` : k === "train" ? `ENTRENAR · ${Math.round((s.trainSeconds || 300) / 60)} MIN` : `BLOQUE ${m.n} · MIN ${m.minutes}`}</span>
            <div id="timer" class="font-mono text-sm tabular-nums text-zinc-300 w-14 text-right">${Util.mmss(S.remaining())}</div>
          </div>
          <div id="exit-ask" role="alertdialog" aria-label="Confirmar salida" class="hidden mt-3 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            <p>¿Salir de la sesión? Lo que ya has respondido cuenta para tus repasos, pero la sesión no se guarda ni suma racha.</p>
            <div class="mt-2.5 flex gap-3">
              <button data-action="abort-no" id="exit-no" class="rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-900">Seguir con la sesión</button>
              <button data-action="abort-yes" class="rounded-lg border border-rose-400/50 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/20">Sí, salir</button>
            </div>
          </div>
          <div class="mt-3 flex gap-1.5">${segments}</div>
        </div>`;

      let body;
      if (s.phase === "intro") body = this.blockIntro(k);
      else if (s.phase === "blockDone") body = this.blockDone(k);
      else body = this[`item_${S.kind}`]();

      return `<section class="max-w-2xl mx-auto">${header}<div class="pt-4 pb-28 fade-in">${body}</div></section>`;
    },

    blockIntro(k) {
      if (k === "gym" && Session.s.mode === "gym") return this.gymIntro();
      const m = D.BLOCK_META[k], a = accentOf(k), n = Session.blockLength;
      const unit = { review: "ítems", listening: n === 1 ? "audio" : "audios", fluency: n === 1 ? "reto" : "retos" }[k];
      const errMode = Session.s.mode === "errors";
      const errLabels = errMode
        ? [...new Set(Session.s.queue[k].map((e) => Content.patternOf(e.pool, e.it).label))].join(", ")
        : "";
      const how = {
        review: `Repaso rápido de lo que toca según tu calendario: frases de conversación y de reunión, vocabulario, gramática en contexto, una trampa del español y tu banco. Todas las opciones pueden ser gramaticales: elige la que diría un nativo.${Store.state.settings.produceFirst ? " En las frases de conversación y reunión, primero dila tú y después verás las opciones." : ""} Ve rápido: el tiempo fuerte de hoy es hablar.`,
        listening: Speech.supported
          ? "Escucha y responde sin mirar la transcripción (puedes repetir y ponerlo más lento). Los audios que ya conoces vuelven como dictado. Al final, shadowing: reproduce cada frase y repítela en voz alta justo detrás, imitando el ritmo. Así tu oído y tu boca aprenden el inglés encadenado."
          : "Tu navegador no puede reproducir voz, así que verás la transcripción para leer. Para escuchar, usa Chrome, Edge o Safari.",
        fluency: `Técnica 4/3/2: vas a contar lo mismo <strong>tres veces</strong>, en 2:00, 1:30 y 1:00, con los mismos chunks. La primera vez buscas las palabras; la segunda ya las tienes; la tercera salen solas y más rápido. Eso es exactamente la soltura. No leas lo que dijiste antes: vuelve a decirlo. Al final comparas tu última versión con la modelo.${Voice.supported ? "" : " Tu navegador no dicta: escribe cada ronda (o usa el micrófono del teclado)."}</p><p class="mt-2 text-xs text-zinc-400">${PRIVACY_NOTE}`
      }[k];
      return `
        <div class="rounded-2xl border ${a.border} ${a.soft} p-6 sm:p-8">
          <div class="font-mono text-xs ${a.text}">${errMode ? "REPASO DE ERRORES" : `BLOQUE ${m.n} DE ${BLOCK_ORDER.length}`} · ${n} ${unit} · NIVEL ${Session.s.level.toUpperCase()}</div>
          <h2 class="mt-2 text-2xl font-semibold tracking-tight text-zinc-50">${m.title}</h2>
          <p class="mt-1 text-sm text-zinc-400">${m.subtitle}</p>
          <p class="mt-5 text-sm leading-relaxed text-zinc-300">${errMode
            ? `Solo ítems de tus patrones de error activos: ${Util.esc(errLabels)}. Fíjate en por qué fallaste antes. El patrón queda superado con 3 aciertos seguidos, el último en un día posterior al último fallo (hoy entrenas, otro día lo confirmas).`
            : how}</p>
          <p class="mt-3 text-xs text-zinc-500">Tienes ${Math.round(blockSeconds(k) / 60)} minutos de referencia. Si se acaba el tiempo no se corta el bloque, pero lo verás en el reloj.</p>
        </div>
        ${this.footer(`Empezar bloque ${m.n}`, true)}`;
    },

    blockDone(k) {
      const m = D.BLOCK_META[k], a = accentOf(k), r = Session.s.results[k];
      const p = Util.pct(r.ok, r.total) ?? 0;
      const last = Session.s.blockIdx + 1 >= Session.s.blocks.length;
      const used = blockSeconds(k) - Session.remaining();
      return `
        <div class="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center">
          <div class="font-mono text-xs ${a.text}">${k === "gym" ? "SKILLS LAB COMPLETADO" : `BLOQUE ${m.n} COMPLETADO`}</div>
          <div class="mt-4 text-5xl font-semibold tabular-nums text-zinc-50">${p}%</div>
          <div class="mt-1 text-sm text-zinc-400">${r.ok} de ${r.total} correctos · ${Util.mmss(used)} min</div>
        </div>
        ${this.footer(last ? "Ver resumen" : "Siguiente bloque", true)}`;
    },
    /* ---- Entrenar: ejercicios de tocar ---- */
    item_natural() {
      const S = Session, it = S.item, c = S.s.current;
      return `${this.itemHead([this.badge(it.topic, "bg-rose-500/10 text-rose-300")])}
        <p class="text-[15px] text-zinc-200 mb-4">Las dos se entienden, pero solo una la diría un nativo. ¿Cuál?</p>
        ${this.optionList(c.options, it.natural, c.selected, S.s.answered)}
        ${S.s.answered ? this.feedbackBox(this.isOk(), `
          <p class="text-[17px] leading-relaxed text-zinc-50" lang="en">${Util.esc(it.natural)}</p>
          <p class="text-sm text-zinc-500 line-through" lang="en">${Util.esc(it.unnatural)}</p>
          <p class="text-sm leading-relaxed text-zinc-300">${Util.esc(it.why)}</p>
          ${this.speakBtn(it.natural)}`) : ""}
        ${this.footer("Siguiente", S.s.answered)}`;
    },

    item_fixpick() {
      const S = Session, it = S.item, c = S.s.current;
      return `${this.itemHead([this.badge("Tu error", "bg-sky-500/10 text-sky-300")])}
        <p class="text-[15px] text-zinc-200 mb-1">Esto lo dijiste tú${it.src ? ` <span class="text-zinc-500">(${Util.esc(it.src)})</span>` : ""}. ¿Cuál es la versión correcta?</p>
        <p class="text-xs text-zinc-500 mb-4">${it.type ? `Pista: ${Util.esc(C.Fix.TYPES[it.type] || "")}` : ""}</p>
        ${this.optionList(c.options, it.better, c.selected, S.s.answered)}
        ${S.s.answered ? this.feedbackBox(this.isOk(), `
          <p class="text-[17px] leading-relaxed text-zinc-50" lang="en">${Util.esc(it.better)}</p>
          ${it.why_es ? `<p class="text-sm leading-relaxed text-zinc-300">${Util.esc(it.why_es)}</p>` : ""}
          ${this.speakBtn(it.better)}`) : ""}
        ${this.footer("Siguiente", S.s.answered)}`;
    },

    item_spot() {
      const S = Session, it = S.item, c = S.s.current, done = S.s.answered;
      const toks = C.Train.tokens(it.sentence), right = C.Train.spotIndex(it.sentence, it.wrong), ok = done && c.spot.picked === right;
      const words = toks.map((t, i) => {
        let cls = "border-zinc-700 bg-zinc-900 text-zinc-100 hover:border-rose-400/60 hover:bg-rose-400/10";
        if (done) cls = i === right ? "border-rose-500/70 bg-rose-500/15 text-rose-100 line-through" : i === c.spot.picked ? "border-amber-400/60 bg-amber-400/10 text-amber-100" : "border-transparent bg-transparent text-zinc-400";
        return `<button data-action="spot" data-idx="${i}" ${done ? "disabled" : ""} class="rounded-lg border px-2.5 py-2 text-[17px] leading-none transition ${cls}" lang="en">${Util.esc(t)}</button>`;
      }).join("");
      const fixed = C.Train.fixed(it.sentence, it.wrong, it.fix);
      // El tema («Concordancia»…) delataría el error: solo se ve después de responder.
      return `${this.itemHead(done ? [this.badge(it.topic, "bg-rose-500/10 text-rose-300")] : [])}
        <p class="text-[15px] text-zinc-200 mb-4">Hay <strong>una</strong> palabra mal. Tócala.</p>
        <div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 flex flex-wrap gap-2">${words}</div>
        ${done ? this.feedbackBox(ok, `
          <p class="text-sm"><span class="text-zinc-500">La que fallaba:</span> <span class="text-rose-200 font-semibold" lang="en">${Util.esc(it.wrong)}</span> → <span class="text-emerald-300 font-semibold" lang="en">${it.fix ? Util.esc(it.fix) : "(sobra)"}</span></p>
          <p class="text-[17px] leading-relaxed text-zinc-50" lang="en">${Util.esc(fixed)}</p>
          <p class="text-sm leading-relaxed text-zinc-300">${Util.esc(it.why)}</p>
          ${this.speakBtn(fixed)}`) : ""}
        ${this.footer("Siguiente", done, "next", done ? "" : "Toca la palabra")}`;
    },

    item_order() {
      const S = Session, it = S.item, o = S.s.current.order, done = S.s.answered;
      const chip = (i, from, cls) => `<button data-action="order-tap" data-from="${from}" data-idx="${i}" ${done ? "disabled" : ""} class="rounded-lg border px-3 py-2 text-[16px] leading-none transition ${cls}" lang="en">${Util.esc(o.toks[i])}</button>`;
      const end = C.Train.orderTokens(it.sentence).end;
      const mine = o.picked.length
        ? o.picked.map((i) => chip(i, "picked", done ? (o.ok ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-100" : "border-rose-500/40 bg-rose-500/10 text-rose-100") : "border-rose-400/50 bg-rose-400/10 text-zinc-50")).join("") + (done && end ? `<span class="self-end text-lg text-zinc-400">${Util.esc(end)}</span>` : "")
        : `<span class="text-sm text-zinc-500">Toca las palabras en orden…</span>`;
      const pool = o.pool.map((i) => chip(i, "pool", "border-zinc-700 bg-zinc-900 text-zinc-100 hover:border-zinc-500")).join("");
      return `${this.itemHead([this.badge(it.topic, "bg-rose-500/10 text-rose-300")])}
        <div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 mb-4">
          <div class="text-[11px] uppercase tracking-wider text-zinc-500">Ordena para decir</div>
          <p class="mt-1.5 text-lg text-zinc-100">${Util.esc(it.es)}</p>
        </div>
        <div class="min-h-[3.5rem] rounded-xl border border-dashed border-zinc-700 p-3 flex flex-wrap gap-2">${mine}</div>
        ${done ? "" : `<div class="mt-4 flex flex-wrap gap-2">${pool}</div>
          ${o.picked.length ? `<button data-action="order-reset" class="mt-3 text-xs text-zinc-400 hover:text-zinc-100">↺ Empezar de nuevo</button>` : ""}`}
        ${done ? this.feedbackBox(o.ok, `
          <p class="text-[17px] leading-relaxed text-zinc-50" lang="en">${Util.esc(it.sentence)}</p>
          ${it.alt && it.alt.length ? `<p class="text-xs text-zinc-400">También vale: <span lang="en">${it.alt.map(Util.esc).join(" · ")}</span></p>` : ""}
          <p class="text-sm leading-relaxed text-zinc-300">${Util.esc(it.why)}</p>
          ${this.speakBtn(it.sentence)}`) : ""}
        ${done ? this.footer("Siguiente", true) : this.footer("Comprobar", !o.pool.length, "order-check", o.pool.length ? `Faltan ${o.pool.length}` : "")}`;
    },

    item_match() {
      const S = Session, it = S.item, m = S.s.current.match, done = S.s.answered;
      const btn = (side, idx, text) => {
        const matched = m.done.includes(idx), sel = side === "l" && m.sel === idx;
        const flash = m.flash && ((side === "l" && m.flash[0] === idx) || (side === "r" && m.flash[1] === idx));
        const cls = matched ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
          : sel ? "border-rose-400 bg-rose-400/15 text-zinc-50"
          : flash ? "border-rose-500/60 bg-rose-500/10 text-rose-200"
          : "border-zinc-700 bg-zinc-900 text-zinc-100 hover:border-zinc-500";
        return `<button data-action="match" data-side="${side}" data-idx="${idx}" ${matched || done ? "disabled" : ""} class="w-full min-h-[3rem] rounded-xl border px-3 py-2 text-left text-[15px] leading-snug transition ${cls}">${Util.esc(text)}</button>`;
      };
      const left = it.pairs.map((p, i) => btn("l", i, p[0])).join("");
      const right = m.right.map((j) => btn("r", j, it.pairs[j][1])).join("");
      return `${this.itemHead([this.badge(it.topic, "bg-rose-500/10 text-rose-300")])}
        <p class="text-[15px] text-zinc-200 mb-4">Une cada una con su pareja: toca una de la izquierda y luego la de la derecha.</p>
        <div class="grid grid-cols-2 gap-2.5"><div class="space-y-2.5">${left}</div><div class="space-y-2.5">${right}</div></div>
        ${m.flash && !done ? `<p class="mt-3 text-xs text-rose-300">Esa no va con esa. Prueba otra.</p>` : ""}
        ${done ? this.feedbackBox(m.mistakes <= 1, `
          <p class="text-sm text-zinc-300">${m.mistakes ? `${Util.plural(m.mistakes, "fallo", "fallos")} por el camino.` : "Todas a la primera."}</p>
          <ul class="text-sm space-y-1">${it.pairs.map((p) => `<li><span class="text-zinc-50 font-semibold" lang="en">${Util.esc(p[0])}</span> <span class="text-zinc-500">+</span> <span class="text-zinc-200">${Util.esc(p[1])}</span></li>`).join("")}</ul>
          <p class="text-sm leading-relaxed text-zinc-300">${Util.esc(it.why)}</p>`) : ""}
        ${this.footer("Siguiente", done, "next", done ? "" : `${m.done.length}/${it.pairs.length}`)}`;
    },

    /* Tarjeta de inicio: entrenar en silencio, 3 / 5 / 10 minutos. */
    trainCard() {
      const today = Util.today(), items = Store.state.items;
      const dueFixes = Store.state.fixes.filter((f) => { const r = items[f.id]; return !r || C.SRS.isDue(r, today); }).length;
      return `<div class="rounded-2xl border border-rose-400/25 bg-zinc-900/40 p-6">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 class="text-lg font-semibold text-zinc-50">Entrenar en silencio</h2>
            <span class="text-[11px] uppercase tracking-wider text-rose-300">Solo tocando</span>
          </div>
          <p class="mt-1 text-sm text-zinc-400 leading-relaxed">Para el gimnasio o el transporte: sin hablar ni escribir. Errores típicos, ordenar frases, ¿suena natural?, parejas, gramática, vocabulario y conectores, con la explicación de cada respuesta.</p>
          ${dueFixes ? `<p class="mt-2 text-xs text-sky-300">${Util.plural(dueFixes, "corrección tuya entra", "correcciones tuyas entran")} hoy.</p>` : ""}
          <div class="mt-4 grid grid-cols-3 gap-2.5">${TRAIN_MINUTES.map((m) => `<button data-action="train" data-min="${m}" class="rounded-xl border border-rose-400/40 bg-rose-400/10 px-3 py-3.5 text-sm font-semibold text-rose-100 hover:bg-rose-400/20 active:scale-[.98] transition">${m} min<span class="block text-[11px] font-normal text-rose-200/70">≈ ${Math.max(6, Math.round(m * C.Train.ITEMS_PER_MIN))} ejercicios</span></button>`).join("")}</div>
        </div>`;
    },


    optionList(options, correct, selectedIdx, answered) {
      return `<div class="space-y-2.5">${options.map((o, i) => {
        let cls = "border-zinc-800 bg-zinc-900/60 hover:border-zinc-600 hover:bg-zinc-900";
        let mark = `<span class="font-mono text-[11px] text-zinc-500 border border-zinc-700 rounded w-5 h-5 inline-flex items-center justify-center shrink-0">${i + 1}</span>`;
        if (answered) {
          if (o === correct) { cls = "border-emerald-500/60 bg-emerald-500/10"; mark = `<span class="text-emerald-400 w-5 shrink-0 text-center">✓</span>`; }
          else if (i === selectedIdx) { cls = "border-rose-500/60 bg-rose-500/10"; mark = `<span class="text-rose-400 w-5 shrink-0 text-center">✕</span>`; }
          else cls = "border-zinc-900 bg-zinc-900/30 opacity-50";
        }
        return `<button data-action="choose" data-idx="${i}" ${answered ? "disabled" : ""} class="w-full flex items-start gap-3 text-left rounded-xl border ${cls} px-4 py-3.5 text-[15px] leading-snug text-zinc-100 transition">${mark}<span>${Util.esc(o)}</span></button>`;
      }).join("")}</div>`;
    },

    feedbackBox(ok, inner) {
      return `<div class="mt-5 rounded-xl border ${ok ? "border-emerald-500/30 bg-emerald-500/5" : "border-rose-500/30 bg-rose-500/5"} p-5 space-y-3 fade-in">
        <div class="text-xs font-semibold uppercase tracking-wider ${ok ? "text-emerald-400" : "text-rose-400"}">${ok ? "Correcto" : "No exactamente"}</div>${inner}</div>`;
    },

    itemHead(extra = []) {
      const S = Session, { pool, it } = S.entry;
      const domain = it.domain === "mine" ? "" : this.badge(D.DOMAINS[it.domain].es);
      const tags = [this.badge(D.POOL_LABEL[pool], "bg-zinc-800/60 text-zinc-400"), domain, ...extra, this.levelBadge(it, pool)].join("");
      return `<div class="flex items-start justify-between gap-3 mb-4">
        <div class="flex flex-wrap gap-2">${tags}</div>
        <span class="font-mono text-xs text-zinc-500 tabular-nums shrink-0">${S.s.itemIdx + 1}/${S.blockLength}</span></div>`;
    },

    isOk() { const c = Session.s.current; return c.options[c.selected] === Session.correctOption(); },

    /* Fase «dilo antes de verlo»: intento libre (hablado o escrito) antes de las opciones. */
    producePanel(prompt) {
      return `<div class="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5 space-y-3">
          <div class="text-[11px] uppercase tracking-wider text-amber-300">Dilo antes de verlo</div>
          <p class="text-sm text-zinc-300">${prompt} Dilo en voz alta${Voice.supported ? " (o pulsa el micro)" : ""} o escríbelo. No hace falta que sea perfecto: el esfuerzo de recuperarlo es lo que lo fija.</p>
          ${this.voiceControls("attempt")}
          <textarea id="attempt-text" rows="2" lang="en" spellcheck="false" autocomplete="off" placeholder="Tu versión en inglés… (Enter para ver las opciones)"
            class="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-[15px] text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-400/40">${Util.esc(Session.s.current.text || "")}</textarea>
        </div>
        ${this.footer("Ver opciones", true, "show-options", "Si no te sale, pasa: también cuenta")}`;
    },
    /* Lo que dijo el alumno frente a la frase buena, tras responder. */
    attemptEcho(target) {
      const c = Session.s.current;
      if (c.phase !== "choose") return "";
      if (!String(c.text || "").trim()) return `<p class="text-xs text-zinc-500">No intentaste decirla antes: la próxima vez, prueba primero, aunque salga a medias.</p>`;
      const sim = C.Produce.similarity(c.text, target);
      const tone = sim >= 0.75 ? "text-emerald-300" : sim >= 0.45 ? "text-amber-300" : "text-rose-300";
      const verdict = sim >= 0.75 ? "¡Te ha salido!" : sim >= 0.45 ? "Cerca: fíjate en lo que cambia." : "Aún no te sale: repítela en voz alta 2 veces.";
      return `<p class="text-sm"><span class="text-zinc-500">Tu versión:</span> <span class="text-zinc-200">${Util.esc(c.text)}</span> <span class="${tone} text-xs font-medium">· ${Math.round(sim * 100)} % · ${verdict}</span></p>`;
    },

    item_register() {
      const S = Session, it = S.item, c = S.s.current;
      if (c.phase === "produce") return `${this.itemHead()}
        <div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 mb-5">
          <div class="text-[11px] uppercase tracking-wider text-zinc-500">Frase plana</div>
          <p class="mt-1.5 text-lg text-zinc-300">${Util.esc(it.plain)}</p>
        </div>${this.producePanel("¿Cómo lo dirías de forma profesional?")}`;
      return `${this.itemHead()}
        <div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 mb-5">
          <div class="text-[11px] uppercase tracking-wider text-zinc-500">Frase plana</div>
          <p class="mt-1.5 text-lg text-zinc-400 line-through decoration-zinc-700">${Util.esc(it.plain)}</p>
        </div>
        <p class="text-sm text-zinc-300 mb-3">¿Cuál es la versión profesional?</p>
        ${this.optionList(c.options, it.c1, c.selected, S.s.answered)}
        ${S.s.answered ? this.feedbackBox(this.isOk(), `
          ${it.tone && TONE[it.tone] ? `<div>${this.badge(TONE[it.tone].label, TONE[it.tone].cls)}</div>` : ""}
          <p class="text-[17px] leading-relaxed text-zinc-50">${this.highlight(it.c1, it.chunks)}</p>
          ${this.attemptEcho(it.c1)}
          <div class="flex flex-wrap gap-1.5">${it.chunks.map((ch) => `<span class="rounded-md bg-amber-400/10 border border-amber-400/30 px-2 py-0.5 text-xs text-amber-200">${Util.esc(ch)}</span>`).join("")}</div>
          <p class="text-sm text-zinc-400 leading-relaxed">${Util.esc(it.whyItWorks)}</p>
          ${it.tone && TONE[it.tone] && TONE[it.tone].note ? `<p class="text-xs leading-relaxed ${it.tone === "buzzword" ? "text-amber-200/90" : "text-zinc-400"}">${TONE[it.tone].note}</p>` : ""}
          ${this.speakBtn(it.c1)}`) : ""}
        ${this.footer("Siguiente", S.s.answered)}`;
    },

    item_gap() {
      const S = Session, { pool, it } = S.entry, c = S.s.current, ok = S.s.answered && this.isOk();
      const [pre, post] = it.sentence.split("___");
      const filled = S.s.answered
        ? `<span class="${ok ? "text-emerald-300" : "text-sky-300"} font-semibold underline decoration-2 underline-offset-4">${Util.esc(it.answer)}</span>`
        : `<span class="inline-block min-w-[5rem] border-b-2 border-dashed border-sky-400/60 mx-1">&nbsp;</span>`;
      const extra = pool === "grammar" ? [this.badge(it.topic, "bg-sky-500/10 text-sky-300")]
        : zoneOfPool(pool) ? [this.stepBadge(), this.gymBadge(pool, it)]
        : it.type && VOCAB_TYPE[it.type] ? [this.badge(VOCAB_TYPE[it.type] || it.type)] : [];
      const info = pool === "grammar"
        ? `<p class="text-sm leading-relaxed text-zinc-200"><span class="font-semibold text-sky-300">Regla:</span> ${Util.esc(it.rule)}</p>`
        : `<div class="flex items-baseline gap-2 flex-wrap"><span class="text-lg font-semibold text-sky-300">${Util.esc(it.answer)}</span><span class="text-sm text-zinc-400">— ${Util.esc(it.meaningEs)}</span></div>
           ${it.example ? `<p class="text-sm text-zinc-300 italic">“${Util.esc(it.example)}”</p>` : ""}`;
      return `${this.itemHead(extra)}
        <div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 mb-5">
          <p class="text-xl leading-relaxed text-zinc-100">${Util.esc(pre)}${filled}${Util.esc(post)}</p>
        </div>
        ${this.optionList(c.options, it.answer, c.selected, S.s.answered)}
        ${S.s.answered ? this.feedbackBox(ok, `${info}
          <div class="flex gap-4">${this.speakBtn(it.sentence.replace("___", it.answer), "Frase")}${it.example ? this.speakBtn(it.example, "Ejemplo") : ""}</div>`) : ""}
        ${this.footer("Siguiente", S.s.answered)}`;
    },

    item_move() {
      const S = Session, it = S.item, c = S.s.current;
      const social = S.entry.pool === "conversation";
      const head = `${this.itemHead([this.badge(D.MOVE_FUNCTIONS[it.fn], "bg-amber-400/10 text-amber-300")])}
        <div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 mb-5">
          <div class="text-[11px] uppercase tracking-wider text-zinc-500">${social ? "Situación" : "Situación en la reunión"}</div>
          <p class="mt-1.5 text-lg text-zinc-200">${Util.esc(it.situation)}</p>
        </div>`;
      if (c.phase === "produce") return `${head}${this.producePanel("¿Qué dirías?")}`;
      return `${head}
        <p class="text-sm text-zinc-300 mb-3">¿Qué dirías?</p>
        ${this.optionList(c.options, it.answer, c.selected, S.s.answered)}
        ${S.s.answered ? this.feedbackBox(this.isOk(), `
          <p class="text-[17px] leading-relaxed text-zinc-50">${Util.esc(it.answer)}</p>
          ${this.attemptEcho(it.answer)}
          <p class="text-sm text-zinc-400 leading-relaxed">${Util.esc(it.note)}</p>
          <div class="flex gap-4">${this.speakBtn(it.answer)}${this.speakBtn(it.answer, "Acento australiano", "en-AU")}</div>
          <p class="text-xs text-zinc-500">Repítela en voz alta 2 veces: ${social ? "la próxima vez te saldrá sola." : "en la próxima reunión te saldrá sola."}</p>`) : ""}
        ${this.footer("Siguiente", S.s.answered)}`;
    },

    item_trap() {
      const S = Session, it = S.item, c = S.s.current;
      return `${this.itemHead([this.badge(D.TRAP_CATEGORIES[it.category], "bg-rose-500/10 text-rose-300")])}
        <div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 mb-5">
          <div class="text-[11px] uppercase tracking-wider text-zinc-500">Lo que quieres decir</div>
          <p class="mt-1.5 text-lg text-zinc-200"><span class="font-mono text-[11px] align-middle text-zinc-500 border border-zinc-700 rounded px-1 mr-1.5">ES</span>${Util.esc(it.spanishSource)}</p>
        </div>
        <p class="text-sm text-zinc-300 mb-3">Solo una versión es correcta y natural. ¿Cuál?</p>
        ${this.optionList(c.options, it.right, c.selected, S.s.answered)}
        ${S.s.answered ? this.feedbackBox(this.isOk(), `
          <p class="text-sm leading-relaxed text-zinc-200"><span class="font-semibold text-rose-300">La trampa:</span> ${Util.esc(it.trap)}</p>
          <div class="text-sm space-y-1">
            <div class="text-zinc-500 line-through">${Util.esc(it.wrong)}</div>
            <div class="text-emerald-300">${Util.esc(it.right)}</div>
          </div>${this.speakBtn(it.right)}`) : ""}
        ${this.footer("Siguiente", S.s.answered)}`;
    },

    /* ---- Skills Lab ---- */
    stepBadge() {
      if (!Session.s || Session.s.mode !== "gym") return "";
      const k = Session.kind;
      const [n, t] = k === "free" ? ["3", "Úsalo"] : k === "transform" ? ["2", "Produce"] : ["1", "Reconoce"];
      return this.badge(`${n} · ${t}`, "bg-zinc-100/10 text-zinc-200");
    },
    gymBadge(pool, it) {
      pool = srcPool(pool, it);
      if (pool === "connectors") return this.badge(D.CONNECTOR_FUNCTIONS[it.fn] || it.fn, "bg-sky-500/10 text-sky-300");
      if (pool === "idioms") return this.badge(D.IDIOM_REGISTERS[it.register] || it.register, "bg-emerald-500/10 text-emerald-300");
      if (pool === "transformations") return this.badge(it.structure, "bg-violet-500/10 text-violet-300");
      return "";
    },

    gymCard() {
      if (!GYM.length) return "";
      const zones = Stats.zones(), today = Util.today(), sug = C.Gym.suggest(zones, today);
      const cells = zones.map((z) => {
        const a = ACCENT[z.accent] || ACCENT.sky, done = z.last === today, isSug = z.id === sug;
        const tag = done ? `<span class="text-emerald-400">✓ hoy</span>`
          : isSug ? `<span class="rounded-full ${a.soft} ${a.text} px-2 py-0.5 text-[11px] font-semibold">Hoy te toca</span>`
          : `<span class="text-zinc-600 group-hover:text-zinc-300 transition">→</span>`;
        return `<button data-action="gym" data-zone="${z.id}" class="group text-left rounded-xl border ${isSug && !done ? a.border : "border-zinc-800"} bg-zinc-900/60 hover:border-zinc-600 hover:bg-zinc-900 p-4 transition">
          <div class="flex items-center justify-between gap-2"><span class="text-sm font-medium ${a.text}">${Util.esc(z.title)}</span><span class="text-xs shrink-0">${tag}</span></div>
          <div class="mt-1 text-xs text-zinc-500 leading-snug">${Util.esc(z.subtitle)}</div>
          <div class="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
            <span>${z.stars === null ? "Sin datos aún" : this.stars(z.stars)}</span>
            <span class="tabular-nums">${z.mastered}/${z.size} dominados${z.errors ? ` · <span class="text-rose-300">${Util.plural(z.errors, "patrón", "patrones")} a vigilar</span>` : ""}</span>
          </div></button>`;
      }).join("");
      const field = "rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-sky-400/40";
      const ai = AI.on
        ? `<div class="mt-4 flex flex-wrap items-center gap-3 text-xs"><span class="text-emerald-300">✓ Corrección con IA conectada</span>
            <button data-action="ai-off" class="text-zinc-500 hover:text-rose-300 transition">Desconectar este dispositivo</button></div>`
        : `<details class="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/40 p-4 text-xs text-zinc-400">
            <summary class="cursor-pointer text-zinc-300">Activar la corrección con IA (opcional)</summary>
            <p class="mt-2 leading-relaxed">Con la IA, tus frases de «Produce» y «Úsalo» reciben una corrección de verdad: qué falla, por qué y cómo lo diría un nativo. Sin ella, ves la respuesta modelo y te autoevalúas. Se configura una vez (README · Corrección con IA) y la llave se queda solo en este dispositivo.</p>
            <div class="mt-3 grid gap-2 sm:grid-cols-[1.4fr_1fr_auto]">
              <input id="ai-url" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://…workers.dev" class="${field}">
              <input id="ai-key" type="password" autocomplete="off" spellcheck="false" placeholder="Llave de acceso" class="${field}">
              <button data-action="ai-connect" class="rounded-lg bg-sky-300 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-sky-200 transition">Conectar</button>
            </div>
            <p id="ai-msg" class="mt-2 empty:hidden"></p>
          </details>`;
      return `<div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 class="text-sm font-semibold text-zinc-200">Skills Lab <span class="font-normal text-zinc-500">· 5 min por zona</span></h2>
            <span class="text-xs text-zinc-500">Fuera de la sesión diaria · la zona de hoy mete 1 ítem en tu repaso</span>
          </div>
          <div class="mt-4 grid gap-3 sm:grid-cols-2">${cells}</div>
          ${ai}
        </div>`;
    },

    gymIntro() {
      const s = Session.s, z = zoneOf(s.zone), a = accentOf("gym"), q = s.queue.gym;
      const nR = q.filter((e) => e.kind === "gap").length, nP = q.filter((e) => e.kind === "transform").length;
      const produce = z.pool === "transformations"
        ? "reescribe la frase con la palabra clave, sin cambiarla (2–5 palabras)."
        : "dilo tú, hablando o escribiendo, con el elemento de la zona.";
      return `
        <div class="rounded-2xl border ${a.border} ${a.soft} p-6 sm:p-8">
          <div class="font-mono text-xs ${a.text}">SKILLS LAB · ${q.length} ítems · unos 5 min · NIVEL ${s.level.toUpperCase()}</div>
          <h2 class="mt-2 text-2xl font-semibold tracking-tight text-zinc-50">${Util.esc(z.title)}</h2>
          <p class="mt-1 text-sm text-zinc-400">${Util.esc(z.subtitle)}</p>
          <ol class="mt-5 space-y-2 text-sm leading-relaxed text-zinc-300">
            ${nR ? `<li><strong class="text-zinc-100">1 · Reconoce</strong> (${nR}): elige la opción que diría un nativo.</li>` : ""}
            ${nP ? `<li><strong class="text-zinc-100">2 · Produce</strong> (${nP}): ${produce}</li>` : ""}
            <li><strong class="text-zinc-100">3 · Úsalo</strong> (1): una frase tuya, de tu trabajo o de tu vida. Es el paso que convierte lo que reconoces en lo que dices.</li>
          </ol>
          <p class="mt-4 text-xs text-zinc-500">${AI.on
            ? "Tus frases las corrige la IA (Claude) si no coinciden con la respuesta esperada. No escribas datos reales de la empresa."
            : "Sin corrección con IA: si tu frase no coincide con la esperada, verás la modelo y te autoevalúas. Puedes activar la IA en el panel."}</p>
        </div>
        ${this.footer("Empezar", true)}`;
    },

    item_transform() { return this.taskItem(); },
    item_free() { return this.taskItem(); },

    /* Producción del Skills Lab (Produce / Úsalo): escribir o dictar → comprobar → feedback. */
    taskItem() {
      const S = Session, { pool, it, kind } = S.entry, c = S.s.current, t = S.taskOf(), free = kind === "free";
      const sp = srcPool(pool, it), kt = sp === "transformations" && !free;
      const head = this.itemHead([this.stepBadge(), free ? "" : this.gymBadge(pool, it)]);
      const ask = t.ask || (kt ? "Completa la segunda frase para que signifique lo mismo que la primera. Usa la palabra clave sin cambiarla." : "");
      const label = free ? "Ejemplo" : kt ? "Frase original" : sp === "idioms" ? "Situación" : "Dilo de otra forma";
      const fill = (txt, cls) => Util.esc(t.frame.split("___")[0]) + `<span class="${cls}">${txt}</span>` + Util.esc(t.frame.split("___")[1]);
      const frame = kt ? `<div class="flex items-center gap-2"><span class="text-[11px] uppercase tracking-wider text-zinc-500">Palabra clave</span>
            <span class="rounded-md border border-violet-400/40 bg-violet-400/10 px-2 py-0.5 font-mono text-sm font-semibold text-violet-200">${Util.esc(t.key)}</span></div>
          <p class="text-lg leading-relaxed text-zinc-200" lang="en">${S.s.answered
            ? fill(Util.esc(t.accepted[0]), "font-semibold text-emerald-300 underline decoration-2 underline-offset-4")
            : fill("&nbsp;", "inline-block min-w-[6rem] border-b-2 border-dashed border-violet-400/60 mx-1")}</p>` : "";
      const card = `<div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 mb-5 space-y-3">
          ${ask ? `<p class="text-sm text-zinc-300">${Util.esc(ask)}</p>` : ""}
          <div><div class="text-[11px] uppercase tracking-wider text-zinc-500">${label}</div>
          <p class="mt-1.5 text-lg text-zinc-100" ${sp === "idioms" && !free ? "" : `lang="en"`}>${Util.esc(t.prompt)}</p></div>
          ${frame}
        </div>`;

      if (!c.checked) {
        const ph = kt ? "Lo que va en el hueco (2–5 palabras, con la palabra clave)…" : "Tu frase en inglés… (Enter para comprobar)";
        return `${head}${card}
          ${this.voiceControls("attempt")}
          <textarea id="attempt-text" rows="2" lang="en" spellcheck="false" autocomplete="off" placeholder="${ph}"
            class="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-[15px] text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-sky-400/40">${Util.esc(c.text || "")}</textarea>
          ${free && AI.on ? `<p class="mt-2 text-[11px] text-zinc-500">🔒 La frase se envía a la IA para corregirla: no escribas datos reales de la empresa.</p>` : ""}
          ${this.footer("Comprobar", true, "check-task", "En blanco = no lo sé")}`;
      }

      if (c.pending) return `${head}${card}
        <div class="rounded-xl border border-sky-400/30 bg-sky-400/5 p-5 text-sm text-sky-100"><span class="animate-pulse">Corrigiendo con IA…</span></div>
        ${this.footer("Siguiente", false, "next", "Un momento")}`;

      const yours = c.text.trim() ? `<p class="text-sm"><span class="text-zinc-500">Tu versión:</span> <span class="text-zinc-100">${Util.esc(c.text)}</span></p>` : "";
      const expected = kt ? t.accepted.join(" / ") : t.model;

      if (!S.s.answered) {
        const used = c.eval && c.eval.used === false
          ? `<p class="text-xs text-amber-300">No veo ninguna de las expresiones que se pedían (${Util.esc((t.uses || []).slice(0, 4).join(", "))}…).</p>`
          : c.eval && c.eval.used ? `<p class="text-xs text-emerald-300">✓ Has usado una expresión de las que se pedían.</p>` : "";
        return `${head}${card}
          <div class="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3 fade-in">
            ${c.aiError ? `<p class="text-xs text-amber-300">${Util.esc(c.aiError)} Compárala tú con la modelo.</p>` : ""}
            ${yours}${used}
            <p class="text-sm"><span class="text-zinc-500">${kt ? "Respuesta esperada" : "Una versión modelo"}:</span> <span class="text-emerald-200" lang="en">${Util.esc(expected)}</span></p>
            <p class="text-xs text-zinc-500">¿La tuya dice lo mismo y es correcta?</p>
            <div class="grid grid-cols-3 gap-2 sm:gap-3">
              <button data-action="grade-task" data-v="wrong" class="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-3 text-sm font-medium text-rose-200 hover:bg-rose-500/20 transition"><kbd class="hidden sm:inline font-mono text-[10px] text-rose-300/60 mr-1">1</kbd>No era así</button>
              <button data-action="grade-task" data-v="almost" class="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-3 text-sm font-medium text-amber-200 hover:bg-amber-400/20 transition"><kbd class="hidden sm:inline font-mono text-[10px] text-amber-300/60 mr-1">2</kbd>Casi</button>
              <button data-action="grade-task" data-v="ok" class="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-3 text-sm font-medium text-emerald-200 hover:bg-emerald-500/20 transition"><kbd class="hidden sm:inline font-mono text-[10px] text-emerald-300/60 mr-1">3</kbd>Igual de bien</button>
            </div>
          </div>
          ${this.footer("Siguiente", false, "next", "¿Cómo te ha salido?")}`;
      }

      const v = c.verdict, tone = v === "ok" ? "emerald" : v === "almost" ? "amber" : "rose";
      const title = c.source === "skip" ? "Sin respuesta" : v === "ok" ? "Correcto" : v === "almost" ? "Casi" : "No exactamente";
      const source = { ai: "Corregido con IA", offline: "Coincide con la respuesta esperada", self: "Autoevaluado" }[c.source] || "";
      const f = c.ai;
      const aiHtml = f ? `
          ${f.corrected && C.Answer.norm(f.corrected) !== C.Answer.norm(c.text) ? `<p class="text-sm"><span class="text-zinc-500">Corrección:</span> <span class="text-zinc-50" lang="en">${Util.esc(f.corrected)}</span></p>` : ""}
          ${f.why_es ? `<p class="text-sm leading-relaxed text-zinc-300">${Util.esc(f.why_es)}</p>` : ""}
          ${f.more_natural ? `<p class="text-sm"><span class="text-zinc-500">Más natural:</span> <span class="text-sky-200" lang="en">${Util.esc(f.more_natural)}</span></p>` : ""}
          ${f.register_note ? `<p class="text-xs text-zinc-400">${Util.esc(f.register_note)}</p>` : ""}` : "";
      const colors = { emerald: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400", amber: "border-amber-400/30 bg-amber-400/5 text-amber-300", rose: "border-rose-500/30 bg-rose-500/5 text-rose-400" }[tone].split(" ");
      return `${head}${card}
        <div class="rounded-xl border ${colors[0]} ${colors[1]} p-5 space-y-3 fade-in">
          <div class="flex flex-wrap items-center justify-between gap-2"><span class="text-xs font-semibold uppercase tracking-wider ${colors[2]}">${title}</span>${source ? `<span class="text-[11px] text-zinc-500">${source}</span>` : ""}</div>
          ${yours}${aiHtml}
          <p class="text-sm"><span class="text-zinc-500">${kt ? "Frase completa" : "Modelo"}:</span> <span class="text-zinc-100" lang="en">${Util.esc(t.model)}</span></p>
          ${!free && it.meaningEs ? `<p class="text-sm leading-relaxed text-zinc-400">${Util.esc(it.meaningEs)}</p>` : ""}
          ${it.why ? `<p class="text-xs text-rose-200/80">Por qué te toca: ${Util.esc(it.why)}</p>` : ""}
          <div class="flex gap-4">${this.speakBtn(f && f.corrected && v !== "ok" ? f.corrected : t.model)}</div>
          ${v !== "ok" ? `<p class="text-xs text-zinc-500">Repite la versión buena en voz alta 2 veces: volverá en tus próximos repasos.</p>` : ""}
        </div>
        ${this.footer("Siguiente", true)}`;
    },

    /* Shadowing: cada frase con su voz; se repite en voz alta justo detrás. */
    shadowPanel(it) {
      if (!Speech.supported) return "";
      return `<div class="rounded-xl border border-violet-400/20 bg-violet-400/5 p-5 space-y-3 fade-in">
          <div class="text-[11px] uppercase tracking-wider text-violet-300">Shadowing · 1 minuto</div>
          <p class="text-xs text-zinc-400">Pulsa ▶, escucha la frase y repítela en voz alta justo detrás, imitando ritmo, pausas y entonación (no la pronunciación de cada palabra). Dos veces cada una. Luego prueba en «Lento» si alguna se te atraganta.</p>
          <ol class="space-y-2">${it.lines.map((l) => { const sp = D.SPEAKERS[l.who] || {}; return `<li class="flex items-start gap-3 text-sm">
            <button type="button" data-action="speak" data-shadow="1" data-text="${Util.esc(l.text)}" data-lang="${sp.lang || ""}" class="shrink-0 rounded-md border border-violet-400/40 px-2 py-1 text-xs text-violet-200 hover:bg-violet-400/10" aria-label="Escuchar la frase">▶</button>
            <span class="text-zinc-200"><span class="font-semibold ${sp.color || ""}">${sp.name || ""}:</span> ${Util.esc(l.text)}</span></li>`; }).join("")}</ol>
        </div>`;
    },

    /* Repaso de un audio: dictado con huecos sobre una frase. */
    item_dictation() {
      const S = Session, it = S.item, c = S.s.current, done = S.s.answered;
      const line = it.lines[c.dict.line], sp = D.SPEAKERS[line.who];
      const gapAt = new Map(c.dict.gaps.map((g, k) => [g.pos, k]));
      const words = line.text.split(/\s+/).map((w, i) => {
        if (!gapAt.has(i)) return Util.esc(w);
        const k = gapAt.get(i), g = c.dict.gaps[k];
        const lead = w.slice(0, w.indexOf(g.word)), trail = w.slice(w.indexOf(g.word) + g.word.length);
        if (done) {
          const ok = C.Dictation.check(c.gapAnswers[k], g.word);
          return `${Util.esc(lead)}<span class="font-semibold ${ok ? "text-emerald-300" : "text-rose-300"}">${Util.esc(g.word)}</span>${!ok && c.gapAnswers[k] ? ` <span class="text-xs text-zinc-500 line-through">${Util.esc(c.gapAnswers[k])}</span>` : ""}${Util.esc(trail)}`;
        }
        return `${Util.esc(lead)}<input data-gap="${k}" lang="en" autocomplete="off" spellcheck="false" aria-label="Hueco ${k + 1}" style="width:${Math.max(4, g.word.length + 1)}ch" class="mx-0.5 rounded border-b-2 border-violet-400/60 bg-zinc-950 px-1 py-0.5 text-center text-violet-100 focus:outline-none focus:ring-2 focus:ring-violet-400/40">${Util.esc(trail)}`;
      }).join(" ");
      const okCount = done ? c.dict.gaps.filter((g, k) => C.Dictation.check(c.gapAnswers[k], g.word)).length : 0;
      const transcript = done ? `<div class="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3 fade-in">
          <div class="text-[11px] uppercase tracking-wider text-zinc-500">Transcripción completa</div>
          ${it.lines.map((l, i) => { const s2 = D.SPEAKERS[l.who]; return `<p class="text-[15px] leading-relaxed ${i === c.dict.line ? "text-zinc-50" : "text-zinc-400"}"><span class="font-semibold ${s2.color}">${s2.name}:</span> ${Util.esc(l.text)}</p>`; }).join("")}
        </div>` : "";
      return `${this.itemHead([this.badge("Dictado", "bg-violet-500/10 text-violet-300")])}
        <div class="rounded-2xl border border-violet-400/20 bg-zinc-900/40 p-6 mb-5 space-y-4">
          <div><h3 class="text-lg font-semibold text-zinc-50">${Util.esc(it.title)}</h3>
          <p class="mt-1 text-sm text-zinc-400">Ya conoces este audio. Ahora entrena el oído fino: escucha la frase de <span class="font-semibold ${sp.color}">${sp.name}</span> y escribe las palabras que faltan.</p></div>
          ${Speech.supported ? `<div class="flex flex-wrap items-center gap-3">
            <button id="play-btn" data-action="play-line" class="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition"></button>
            <div class="inline-flex rounded-lg border border-zinc-700 p-0.5 text-xs" role="group" aria-label="Velocidad">
              <button data-action="rate" data-rate="1" id="rate-1" class="rounded-md px-2.5 py-1.5 transition">Normal</button>
              <button data-action="rate" data-rate="0.8" id="rate-0.8" class="rounded-md px-2.5 py-1.5 transition">Lento</button>
            </div>
            <span id="play-count" class="text-xs text-zinc-500 tabular-nums"></span>
          </div>` : `<p class="text-xs text-amber-300/80">Tu navegador no reproduce voz: rellena los huecos por contexto.</p>`}
          <p class="text-lg leading-loose text-zinc-100"><span class="font-semibold ${sp.color}">${sp.name}:</span> ${words}</p>
        </div>
        ${done ? `<div class="mb-5 text-sm ${okCount === c.dict.gaps.length ? "text-emerald-300" : "text-zinc-300"}">${okCount}/${c.dict.gaps.length} huecos. ${okCount === c.dict.gaps.length ? "Oído fino." : "Vuelve a escuchar la frase leyéndola: fíjate en cómo se unen las palabras."}</div>` : ""}
        ${transcript}
        ${done ? `<div class="mt-5">${this.shadowPanel(it)}</div>` : ""}
        ${done ? this.footer("Siguiente", true) : this.footer("Comprobar", true, "check-dictation")}`;
    },

    item_listen() {
      const S = Session, it = S.item, c = S.s.current, done = S.s.answered;
      if (c.mode === "dictation") return this.item_dictation();
      const speakers = [...new Set(it.lines.map((l) => l.who))].map((w) => D.SPEAKERS[w]);
      const auMissing = Speech.supported && speakers.some((sp) => sp.lang === "en-AU") && Speech.voices.length && !Speech.hasVoice("en-AU");

      const questions = it.questions.map((q, qi) => {
        const ans = c.answers[qi];
        const opts = q.options.map((o, oi) => {
          let cls = "border-zinc-800 bg-zinc-900/60 hover:border-zinc-600";
          if (ans !== null) {
            if (oi === q.answer) cls = "border-emerald-500/60 bg-emerald-500/10 text-emerald-100";
            else if (oi === ans) cls = "border-rose-500/60 bg-rose-500/10";
            else cls = "border-zinc-900 bg-zinc-900/30 opacity-50";
          }
          return `<button data-action="lchoose" data-q="${qi}" data-idx="${oi}" ${ans !== null ? "disabled" : ""} class="w-full text-left rounded-lg border ${cls} px-3.5 py-2.5 text-sm text-zinc-100 transition">${Util.esc(o)}</button>`;
        }).join("");
        return `<div class="space-y-2"><p class="text-sm font-medium text-zinc-200"><span class="font-mono text-xs text-violet-400 mr-1.5">${qi + 1}</span>${Util.esc(q.q)}</p><div class="grid gap-2">${opts}</div></div>`;
      }).join("");

      const showTranscript = done || !Speech.supported;
      const transcript = showTranscript ? `
        <div class="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3 fade-in">
          <div class="text-[11px] uppercase tracking-wider text-zinc-500">Transcripción</div>
          ${it.lines.map((l) => { const sp = D.SPEAKERS[l.who]; return `<p class="text-[15px] leading-relaxed text-zinc-100"><span class="font-semibold ${sp.color}">${sp.name}:</span> ${Util.esc(l.text)}</p>`; }).join("")}
        </div>` : "";

      const glossary = done ? `
        <div class="rounded-xl border border-violet-400/20 bg-violet-400/5 p-5 fade-in">
          <div class="text-[11px] uppercase tracking-wider text-violet-300 mb-3">Expresiones clave</div>
          <ul class="space-y-2">${it.glossary.map((g) => {
            const saved = Store.state.custom.some((w) => w.en.toLowerCase() === g.t.toLowerCase());
            return `<li class="flex items-start justify-between gap-3 text-sm"><span><span class="font-semibold text-zinc-100">${Util.esc(g.t)}</span> <span class="text-zinc-400">— ${Util.esc(g.es)}</span></span>
              <button data-action="add-gloss" data-en="${Util.esc(g.t)}" data-es="${Util.esc(g.es)}" ${saved ? "disabled" : ""} class="shrink-0 text-xs ${saved ? "text-emerald-400" : "text-violet-300 hover:text-violet-100"}">${saved ? "✓ En tu banco" : "+ Mi banco"}</button></li>`;
          }).join("")}</ul>
        </div>` : "";

      const okCount = done ? c.answers.filter((a, i) => a === it.questions[i].answer).length : 0;

      return `${this.itemHead()}
        <div class="rounded-2xl border border-violet-400/20 bg-zinc-900/40 p-6 mb-5 space-y-4">
          <div>
            <h3 class="text-lg font-semibold text-zinc-50">${Util.esc(it.title)}</h3>
            <p class="mt-1 text-sm text-zinc-400">${Util.esc(it.context)}</p>
          </div>
          <div class="flex flex-wrap gap-2">${speakers.map((sp) => `<span class="text-xs text-zinc-400"><span class="font-semibold ${sp.color}">${sp.name}</span> · ${sp.role}</span>`).join('<span class="text-zinc-700">|</span>')}</div>
          ${Speech.supported ? `<div class="flex flex-wrap items-center gap-3">
            <button id="play-btn" data-action="play" class="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition"></button>
            <div class="inline-flex rounded-lg border border-zinc-700 p-0.5 text-xs" role="group" aria-label="Velocidad">
              <button data-action="rate" data-rate="1" id="rate-1" class="rounded-md px-2.5 py-1.5 transition">Normal</button>
              <button data-action="rate" data-rate="0.8" id="rate-0.8" class="rounded-md px-2.5 py-1.5 transition">Lento</button>
            </div>
            <span id="play-count" class="text-xs text-zinc-500 tabular-nums"></span>
          </div>` : ""}
          ${auMissing ? `<p class="text-xs text-amber-300/80">Tu navegador no tiene voz australiana instalada, así que Mark sonará con otra voz inglesa. En Microsoft Edge suele estar disponible.</p>` : ""}
        </div>
        <div class="space-y-5">${questions}</div>
        ${done ? `<div class="mt-5 text-sm ${okCount === it.questions.length ? "text-emerald-300" : "text-zinc-300"}">${okCount}/${it.questions.length} correctas. ${okCount === it.questions.length ? "Perfecto." : "Escúchalo otra vez leyendo la transcripción: así es como se entrena el oído."}</div>` : ""}
        <div class="mt-5 space-y-5">${transcript}${done ? this.shadowPanel(it) : ""}${glossary}</div>
        ${this.footer("Siguiente", done, "next", done ? "" : "Responde las 3 preguntas")}`;
    },

    item_card() {
      const S = Session, it = S.item, c = S.s.current;
      let footer;
      if (!c.revealed) footer = this.footer("Ver respuesta", true, "reveal");
      else if (!S.s.answered) footer = this.footer("Siguiente", false, "next", "¿Lo sabías?");
      else footer = this.footer("Siguiente", true);

      const sim = c.revealed && c.text.trim() ? C.Produce.similarity(c.text, it.en) : 0;
      const attemptOk = sim >= 0.75;
      return `${this.itemHead()}
        <div class="rounded-2xl border border-amber-400/20 bg-zinc-900/40 p-6 mb-5">
          <div class="text-[11px] uppercase tracking-wider text-zinc-500">¿Cómo se dice en inglés?</div>
          <p class="mt-2 text-xl text-zinc-100">${Util.esc(it.es)}</p>
        </div>
        ${!c.revealed ? `${this.voiceControls("attempt")}<textarea id="attempt-text" rows="2" lang="en" spellcheck="false" autocomplete="off" placeholder="Dilo en voz alta (micro) o escríbelo y pulsa «Ver respuesta»" class="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-[15px] text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-400/40">${Util.esc(c.text)}</textarea>` : `
        <div class="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3 fade-in">
          ${c.text.trim() ? `<p class="text-sm ${attemptOk ? "text-emerald-300" : "text-zinc-400"}">Tu respuesta: ${Util.esc(c.text)} <span class="text-xs">· ${Math.round(sim * 100)} %</span></p>` : ""}
          <p class="text-2xl font-semibold text-amber-200">${Util.esc(it.en)}</p>
          ${it.example ? `<p class="text-sm text-zinc-300 italic">“${Util.esc(it.example)}”</p>` : ""}
          <div class="flex gap-4">${this.speakBtn(it.en)}${it.example ? this.speakBtn(it.example, "Ejemplo") : ""}</div>
          ${S.s.answered ? "" : `<div class="grid grid-cols-3 gap-2 sm:gap-3 pt-2">
            <button data-action="grade" data-q="1" class="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-3 text-sm font-medium text-rose-200 hover:bg-rose-500/20 transition"><kbd class="hidden sm:inline font-mono text-[10px] text-rose-300/60 mr-1">1</kbd>No lo sabía</button>
            <button data-action="grade" data-q="3" class="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-3 text-sm font-medium text-amber-200 hover:bg-amber-400/20 transition"><kbd class="hidden sm:inline font-mono text-[10px] text-amber-300/60 mr-1">2</kbd>Con dudas</button>
            <button data-action="grade" data-q="5" class="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-3 text-sm font-medium text-emerald-200 hover:bg-emerald-500/20 transition"><kbd class="hidden sm:inline font-mono text-[10px] text-emerald-300/60 mr-1">3</kbd>Lo sabía</button>
          </div>
          <p class="text-xs text-zinc-500">«Con dudas» cuenta como acierto, pero el repaso vuelve antes.</p>`}
        </div>`}
        ${footer}`;
    },

    item_challenge() {
      const S = Session, it = S.item, c = S.s.current;
      const hits = S.challengeHits(c.text);
      const words = Util.words(c.text);

      const chips = it.mustUse.map((u, i) => `<span data-chip="${i}" class="rounded-md border px-2 py-1 text-xs transition ${hits[i] ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200" : "border-zinc-700 bg-zinc-900 text-zinc-400"}">${hits[i] ? "✓ " : ""}${Util.esc(u.t)}</span>`).join("");

      const evalPanel = c.evaluated ? `
        <div class="mt-6 space-y-5 fade-in">
          <div class="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
            <div class="text-[11px] uppercase tracking-wider text-zinc-500 mb-3">Autoevaluación honesta</div>
            <div class="space-y-2.5">${it.selfCheck.map((q, i) => `
              <label class="flex items-start gap-3 cursor-pointer text-sm text-zinc-200 ${S.s.answered ? "pointer-events-none opacity-70" : ""}">
                <input type="checkbox" data-action="check" data-idx="${i}" ${c.checks[i] ? "checked" : ""} class="mt-0.5 accent-emerald-400 w-4 h-4"> ${Util.esc(q)}</label>`).join("")}
            </div>
          </div>
          <div class="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5 space-y-3">
            <div class="flex items-center justify-between gap-3"><div class="text-[11px] uppercase tracking-wider text-emerald-400">Respuesta modelo</div>${this.speakBtn(it.modelAnswer)}</div>
            <p class="text-[15px] leading-relaxed text-zinc-100">${this.highlight(it.modelAnswer, it.mustUse.map((u) => u.t))}</p>
          </div>
          ${this.speechReview(c)}
          ${this.roundsVerdict(c)}
          ${this.deliveryPanel(c)}
          ${S.s.answered ? `<div class="text-center text-sm text-zinc-300">Puntuación del reto: <span class="font-semibold tabular-nums ${c.finalScore >= 60 ? "text-emerald-400" : "text-amber-400"}">${c.finalScore}%</span> <span class="text-zinc-500">(50% chunks · 50% rúbrica)</span></div>` : ""}
        </div>` : "";

      const round = c.round || 1, minW = ROUND_MIN_WORDS[round - 1] || 10;
      const ROUND_TIP = ["Cuéntalo con calma: busca las palabras y usa los chunks.", "Lo mismo, más directo: mismas ideas y mismos chunks, menos pausas.", "Versión final: solo lo esencial, al ritmo de una reunión."];
      const roundBar = `<div class="mb-4 rounded-xl border border-emerald-400/25 bg-emerald-400/5 px-4 py-3">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <span class="text-sm font-semibold text-emerald-200">${c.evaluated ? "Revisión" : `Ronda ${round} de ${ROUNDS.length} · objetivo ${Util.mmss(ROUNDS[round - 1])}`}</span>
            <span class="flex gap-1.5">${ROUNDS.map((sec, i) => `<span class="rounded px-1.5 py-0.5 font-mono text-[10px] ${i + 1 < round || c.evaluated ? "bg-emerald-400/20 text-emerald-200" : i + 1 === round ? "bg-zinc-100 text-zinc-900" : "bg-zinc-800 text-zinc-500"}">${Util.mmss(sec)}</span>`).join("")}</span>
          </div>
          ${c.evaluated ? "" : `<p class="mt-1 text-xs text-zinc-400">${ROUND_TIP[round - 1]}</p>`}
          ${(c.rounds || []).length ? `<div class="mt-2 flex flex-wrap gap-2 text-[11px] text-zinc-400">${c.rounds.map((r, i) => `<span class="rounded-md bg-zinc-950/60 px-2 py-1 tabular-nums">R${i + 1} · ${r.secs ? Util.mmss(r.secs) : "escrita"} · ${r.words} palabras${r.wpm ? ` · <span class="text-zinc-200">${r.wpm} wpm</span>` : ""}</span>`).join("")}</div>` : ""}
        </div>`;
      let footerBtn;
      if (!c.evaluated) footerBtn = this.footer(round < ROUNDS.length ? `Terminar ronda ${round}` : "Terminar y revisar", words >= minW, "evaluate", words >= minW ? "" : `${words}/${minW} palabras mínimo`);
      else if (!S.s.answered) footerBtn = this.footer("Registrar y continuar", true, "finish-challenge");
      else footerBtn = this.footer("Siguiente", true);

      return `${this.itemHead([this.badge(D.SCENARIOS[it.scenario], "bg-emerald-500/10 text-emerald-300")])}
        <div class="rounded-2xl border border-emerald-500/20 bg-zinc-900/40 p-6 mb-5 space-y-4">
          <p class="text-[17px] leading-relaxed text-zinc-100">${Util.esc(it.brief)}</p>
          <div>
            <div class="text-[11px] uppercase tracking-wider text-zinc-500 mb-2">Estructura</div>
            <ol class="grid sm:grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-zinc-300">${it.framework.map((f, i) => `<li class="flex gap-2"><span class="font-mono text-emerald-400 text-xs mt-0.5">${i + 1}</span>${Util.esc(f)}</li>`).join("")}</ol>
          </div>
          <div>
            <div class="text-[11px] uppercase tracking-wider text-zinc-500 mb-2">Chunks obligatorios</div>
            <div id="chips" class="flex flex-wrap gap-1.5">${chips}</div>
          </div>
        </div>
        ${roundBar}
        ${c.evaluated ? "" : this.voiceControls()}
        <textarea id="challenge-text" ${c.evaluated ? "readonly" : ""} rows="7" spellcheck="true" lang="en" placeholder="${Voice.supported ? "Pulsa «Responder hablando» o escribe tu respuesta en inglés…" : "Write your answer in English…"}"
          class="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-[15px] leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 ${c.evaluated ? "opacity-80" : ""}">${Util.esc(c.text)}</textarea>
        <div class="mt-1.5 flex justify-between text-xs text-zinc-500"><span id="word-count" class="tabular-nums">${words} palabras</span><span>${c.evaluated ? "Tu versión final (ronda 3)" : `Objetivo: ${Util.mmss(ROUNDS[round - 1])} hablando`}</span></div>
        ${evalPanel}
        ${footerBtn}`;
    },

    /* Corrección con IA del reto: lo que más se nota, segundo intento y versión B2+. */
    speechReview(c) {
      const box = (inner, cls = "border-sky-400/30 bg-sky-400/5") => `<div class="rounded-xl border ${cls} p-5 space-y-4 fade-in">${inner}</div>`;
      const title = `<div class="text-[11px] uppercase tracking-wider text-sky-300">Corrección del profesor · IA</div>`;
      const rv = c.review;
      if (!AI.on) return this.selfFix(c);
      if (!rv) return AI.ready() ? "" : box(`${title}<p class="text-sm text-zinc-400">Sin conexión: la corrección se puede pedir cuando vuelvas a tener internet.</p><button data-action="review-speech" class="rounded-lg border border-sky-400/40 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-400/10">Corregir ahora</button>`);
      if (rv.status === "pending") return box(`${title}<p class="text-sm text-sky-100 animate-pulse">Leyendo lo que has dicho… (unos segundos)</p>`);
      if (rv.status === "error") return box(`${title}<p class="text-sm text-amber-300">${Util.esc(rv.msg || "No se pudo corregir.")}</p><button data-action="review-speech" class="rounded-lg border border-sky-400/40 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-400/10">Reintentar</button>`);
      const d = rv.data;
      const SEV = { high: ["🔴", "Se nota mucho"], medium: ["🟡", "Se nota"], low: ["🟢", "Pulir"] };
      const errs = d.errors.map((e, i) => {
        const r = rv.retries[i] || {}, res = r.res, [dot, sev] = SEV[e.severity] || SEV.medium;
        const head = `<div class="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400"><span>${dot} ${sev}</span><span class="text-zinc-600">·</span><span>${Util.esc(C.Fix.TYPES[e.type] || "")}</span></div>
          <p class="text-sm"><span class="text-zinc-500">Dijiste:</span> <span class="text-rose-200 line-through decoration-rose-400/50" lang="en">${Util.esc(e.said)}</span></p>
          <p class="text-sm leading-relaxed text-zinc-300">${Util.esc(e.why_es)}</p>`;
        const solved = res && res.ok;
        const tried = !!res;
        const form = solved ? "" : `<div class="flex flex-col sm:flex-row gap-2">
            <input id="retry-${i}" data-retry="${i}" lang="en" autocomplete="off" spellcheck="false" value="${Util.esc(r.text || "")}" placeholder="Dilo bien tú (escríbelo o díctalo)…"
              class="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-sky-400/40">
            <button data-action="retry-error" data-idx="${i}" class="shrink-0 rounded-lg bg-sky-400/15 px-3 py-2 text-xs font-semibold text-sky-100 hover:bg-sky-400/25">${tried ? "Otra vez" : "Comprobar"}</button>
          </div>`;
        const verdict = !tried ? "" : solved
          ? `<p class="text-sm text-emerald-300">✓ Bien dicho: <span class="text-zinc-50" lang="en">${Util.esc(e.better)}</span></p>`
          : `<p class="text-sm text-amber-300">Todavía no. La buena: <span class="text-zinc-50" lang="en">${Util.esc(e.better)}</span> · Repítela en voz alta y escríbela sin mirar.</p>`;
        return `<li class="rounded-lg border border-zinc-800 bg-zinc-950/40 p-4 space-y-2.5">${head}${form}${verdict}${tried ? `<div>${this.speakBtn(e.better)}</div>` : ""}</li>`;
      }).join("");
      const chunks = d.chunks.map((g) => {
        const saved = Store.state.custom.some((w) => w.en.toLowerCase() === g.en.toLowerCase());
        return `<li class="flex items-start justify-between gap-3 text-sm"><span><span class="font-semibold text-zinc-100" lang="en">${Util.esc(g.en)}</span> <span class="text-zinc-400">— ${Util.esc(g.es)}</span></span>
          <button data-action="add-gloss" data-en="${Util.esc(g.en)}" data-es="${Util.esc(g.es)}" ${saved ? "disabled" : ""} class="shrink-0 text-xs ${saved ? "text-emerald-400" : "text-sky-300 hover:text-sky-100"}">${saved ? "✓ En tu banco" : "+ Mi banco"}</button></li>`;
      }).join("");
      return box(`${title}
        ${d.summary_es ? `<p class="text-[15px] leading-relaxed text-zinc-100">${Util.esc(d.summary_es)}</p>` : ""}
        ${d.strength_es ? `<p class="text-sm text-emerald-300">👍 ${Util.esc(d.strength_es)}</p>` : ""}
        ${d.errors.length ? `<div><div class="text-xs font-semibold text-zinc-300 mb-2">Lo que más se nota · dilo bien antes de ver la solución</div><ol class="space-y-3">${errs}</ol>
          ${rv.saved ? `<p class="mt-2 text-[11px] text-zinc-500">${rv.saved === 1 ? "Este error vuelve" : "Estos errores vuelven"} en tus próximos repasos («Tu corrección»).</p>` : ""}</div>` : `<p class="text-sm text-emerald-300">Sin errores que se noten. ¡Muy bien!</p>`}
        ${d.upgrade ? `<div class="space-y-2"><div class="flex items-center justify-between gap-3"><div class="text-xs font-semibold text-zinc-300">Tu respuesta en versión B2+</div>${this.speakBtn(d.upgrade)}</div>
          <p class="text-[15px] leading-relaxed text-sky-100" lang="en">${Util.esc(d.upgrade)}</p>
          <p class="text-[11px] text-zinc-500">Léela en voz alta una vez: son tus ideas, dichas como lo harías dentro de unos meses.</p></div>` : ""}
        ${chunks ? `<div><div class="text-xs font-semibold text-zinc-300 mb-2">Expresiones para robar</div><ul class="space-y-2">${chunks}</ul></div>` : ""}`);
    },

    /* Autocorrección (gratis, sin IA): comparas tu respuesta con la modelo y reescribes
     * 1–2 frases tuyas mejor dichas. Se guardan como tarjetas «Tu corrección». */
    selfFix(c) {
      const sf = c.selfFix || { rows: [{ said: "", better: "" }, { said: "", better: "" }], saved: 0 };
      const field = "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-sky-400/40";
      if (sf.saved) return `<div class="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5 text-sm text-emerald-200 fade-in">✓ ${sf.saved === 1 ? "Tu corrección vuelve en los próximos repasos: tendrás que decirla" : `Tus ${sf.saved} correcciones vuelven en los próximos repasos: tendrás que decirlas`} bien sin mirar.</div>`;
      const rows = sf.rows.map((r, i) => `<div class="space-y-1.5">
          <input data-selffix="${i}" data-f="said" lang="en" autocomplete="off" spellcheck="false" value="${Util.esc(r.said)}" placeholder="${i + 1}. Lo que dije (cópialo de tu respuesta)" class="${field}">
          <input data-selffix="${i}" data-f="better" lang="en" autocomplete="off" spellcheck="false" value="${Util.esc(r.better)}" placeholder="Cómo lo diría ahora" class="${field}">
        </div>`).join("");
      return `<div class="rounded-xl border border-sky-400/30 bg-sky-400/5 p-5 space-y-3 fade-in">
          <div class="text-[11px] uppercase tracking-wider text-sky-300">Autocorrección · 1 minuto</div>
          <p class="text-sm text-zinc-300">Compara con la respuesta modelo (arriba) y busca 1–2 frases tuyas que ahora dirías mejor (una palabra, una preposición, un conector…). Escribe lo que dijiste y cómo lo dirías: volverán en tus repasos hasta que te salgan solas.</p>
          ${rows}
          <p id="selffix-msg" class="text-xs text-amber-300 empty:hidden">${Util.esc(sf.msg || "")}</p>
          <button data-action="save-selffix" class="rounded-lg bg-sky-400/15 px-3 py-2 text-xs font-semibold text-sky-100 hover:bg-sky-400/25">Guardar para repasar</button>
        </div>`;
    },

    /* «Tu corrección»: un error tuyo (de un reto o del Skills Lab) que vuelve para decirlo bien. */
    item_fix() {
      const S = Session, it = S.item, c = S.s.current;
      const card = `<div class="rounded-2xl border border-sky-400/20 bg-zinc-900/40 p-6 mb-5 space-y-2">
          <div class="text-[11px] uppercase tracking-wider text-zinc-500">Un día dijiste${it.src ? ` · ${Util.esc(it.src)}` : ""}</div>
          <p class="text-xl text-rose-200" lang="en">${Util.esc(it.said)}</p>
          <p class="text-sm text-zinc-400">Dilo bien. ${it.type ? `Pista: ${Util.esc(C.Fix.TYPES[it.type] || "")}.` : ""}</p>
        </div>`;
      if (!c.revealed) return `${this.itemHead()}${card}
        ${this.voiceControls("attempt")}
        <textarea id="attempt-text" rows="2" lang="en" spellcheck="false" autocomplete="off" placeholder="La frase bien dicha (Enter para comprobar)"
          class="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-[15px] text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-sky-400/40">${Util.esc(c.text)}</textarea>
        ${this.footer("Comprobar", true, "check-fix", "En blanco = no me acuerdo")}`;
      const ok = c.res && c.res.ok;
      return `${this.itemHead()}${card}
        <div class="rounded-xl border ${ok ? "border-emerald-500/30 bg-emerald-500/5" : "border-zinc-800 bg-zinc-900/60"} p-5 space-y-3 fade-in">
          ${c.text.trim() ? `<p class="text-sm ${ok ? "text-emerald-300" : "text-zinc-400"}">${ok ? "✓ " : ""}Tu versión: <span lang="en">${Util.esc(c.text)}</span></p>` : ""}
          <p class="text-xl font-semibold text-sky-100" lang="en">${Util.esc(it.better)}</p>
          ${it.why_es ? `<p class="text-sm leading-relaxed text-zinc-300">${Util.esc(it.why_es)}</p>` : ""}
          <div>${this.speakBtn(it.better)}</div>
          ${S.s.answered ? "" : `<p class="text-xs text-zinc-500">No coincide del todo. ¿La tuya era correcta?</p>
          <div class="grid grid-cols-3 gap-2 sm:gap-3">
            <button data-action="grade" data-q="1" class="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-3 text-sm font-medium text-rose-200 hover:bg-rose-500/20 transition"><kbd class="hidden sm:inline font-mono text-[10px] text-rose-300/60 mr-1">1</kbd>No</button>
            <button data-action="grade" data-q="3" class="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-3 text-sm font-medium text-amber-200 hover:bg-amber-400/20 transition"><kbd class="hidden sm:inline font-mono text-[10px] text-amber-300/60 mr-1">2</kbd>Casi</button>
            <button data-action="grade" data-q="5" class="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-3 text-sm font-medium text-emerald-200 hover:bg-emerald-500/20 transition"><kbd class="hidden sm:inline font-mono text-[10px] text-emerald-300/60 mr-1">3</kbd>Sí, también vale</button>
          </div>`}
        </div>
        ${S.s.answered ? this.footer("Siguiente", true) : this.footer("Siguiente", false, "next", "¿Era correcta?")}`;
    },

    /* Qué ha cambiado entre la ronda 1 y la 3: la prueba de que gana soltura. */
    roundsVerdict(c) {
      const r = c.rounds || [];
      if (r.length < 2) return "";
      const first = r[0], last = r[r.length - 1];
      let msg;
      if (first.wpm && last.wpm) {
        const d = last.wpm - first.wpm;
        msg = d >= 10 ? `Tu ritmo subió de ${first.wpm} a ${last.wpm} wpm con el mismo mensaje: eso es soltura ganada.`
          : d >= 0 ? `Ritmo estable (${first.wpm} → ${last.wpm} wpm). Mañana intenta que la ronda 3 suene más seguida: menos pausas, mismos chunks.`
          : `La ronda 3 fue más lenta (${first.wpm} → ${last.wpm} wpm). Normal si buscabas palabras: repite el reto otro día y apunta a encadenar.`;
      } else msg = `Has pasado de ${first.words} a ${last.words} palabras. Respondiendo en voz alta verás también tu ritmo.`;
      return `<div class="rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-4 text-sm text-emerald-100">${msg}</div>`;
    },

    footer(label, enabled, action = "next", hint = "") {
      return `<div class="fixed bottom-0 inset-x-0 z-20 bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent pt-8 pb-5 px-4">
        <div class="max-w-2xl mx-auto flex items-center justify-end gap-4">
          <span id="footer-hint" class="text-xs text-zinc-500 shrink-0 empty:hidden">${hint}</span>
          <button id="primary-btn" data-action="${action}" ${enabled ? "" : "disabled"} class="w-full sm:w-auto rounded-xl px-6 py-3.5 text-sm font-semibold transition
            ${enabled ? "bg-amber-400 text-zinc-950 hover:bg-amber-300 active:scale-[.99]" : "bg-zinc-800 text-zinc-500 cursor-not-allowed"}">${label} ${enabled ? `<span class="hidden sm:inline font-mono text-[10px] text-zinc-500 ml-1">↵</span>` : ""}</button>
        </div></div>`;
    },

    exitAsk: false,
    showExitAsk() {
      const box = document.getElementById("exit-ask");
      if (!box) return;
      this.exitAsk = true;
      box.classList.remove("hidden");
      document.getElementById("exit-no").focus();
    },
    hideExitAsk() {
      const box = document.getElementById("exit-ask");
      this.exitAsk = false;
      if (box) box.classList.add("hidden");
    },

    afterSessionRender() {
      this.updateTimer();
      this.updateVoiceUI();
      this.updateListenUI();
      if (!Session.s || Session.s.phase !== "item") return;
      const ta = document.getElementById("challenge-text");
      if (ta && !Session.s.current.evaluated && !Voice.supported) {
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
      }
      const att = document.getElementById("attempt-text");
      if (att && !Voice.active) { att.focus(); att.setSelectionRange(att.value.length, att.value.length); }
    },

    updateTimer() {
      const el = document.getElementById("timer");
      if (!el || !Session.s || Session.s.phase !== "item") return;
      const r = Session.remaining();
      el.textContent = Util.mmss(r);
      el.className = `font-mono text-sm tabular-nums w-14 text-right ${r < 0 ? "text-amber-400" : r <= 30 ? "text-amber-300 animate-pulse" : "text-zinc-300"}`;
      if (Voice.active) this.updateVoiceUI();
    },

    /* Estado del reproductor del listening, sin re-render. */
    updateListenUI() {
      const btn = document.getElementById("play-btn");
      if (!btn || !Session.s || Session.kind !== "listen") return;
      const c = Session.s.current;
      if (Speech.playing) {
        btn.className = "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition bg-violet-500/20 border border-violet-400/50 text-violet-100";
        btn.innerHTML = `<span class="w-2.5 h-2.5 rounded-sm bg-violet-300"></span>Detener`;
      } else {
        btn.className = "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition bg-violet-400 text-zinc-950 hover:bg-violet-300";
        btn.innerHTML = `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>${c.mode === "dictation" ? (c.plays ? "Otra vez la frase" : "Escuchar la frase") : c.plays ? "Escuchar otra vez" : "Escuchar"}`;
      }
      for (const r of ["1", "0.8"]) {
        const el = document.getElementById(`rate-${r}`);
        if (el) el.className = `rounded-md px-2.5 py-1.5 transition ${String(c.rate) === r ? "bg-zinc-100 text-zinc-900 font-semibold" : "text-zinc-400 hover:text-zinc-100"}`;
      }
      const pc = document.getElementById("play-count");
      if (pc) pc.textContent = c.plays ? `${Util.plural(c.plays, "escucha", "escuchas")}` : "";
    },

    updateChallengeLive() {
      const c = Session.s.current, it = Session.item;
      const hits = Session.challengeHits(c.text);
      const words = Util.words(c.text);
      document.getElementById("word-count").textContent = `${words} palabras`;
      it.mustUse.forEach((u, i) => {
        const chip = document.querySelector(`[data-chip="${i}"]`);
        if (!chip) return;
        chip.className = `rounded-md border px-2 py-1 text-xs transition ${hits[i] ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200" : "border-zinc-700 bg-zinc-900 text-zinc-400"}`;
        chip.textContent = `${hits[i] ? "✓ " : ""}${u.t}`;
      });
      const btn = document.getElementById("primary-btn"), hint = document.getElementById("footer-hint");
      const minW = ROUND_MIN_WORDS[(c.round || 1) - 1] || 10;
      const ok = words >= minW;
      btn.disabled = !ok;
      btn.className = `w-full sm:w-auto rounded-xl px-6 py-3.5 text-sm font-semibold transition ${ok ? "bg-amber-400 text-zinc-950 hover:bg-amber-300 active:scale-[.99]" : "bg-zinc-800 text-zinc-500 cursor-not-allowed"}`;
      hint.textContent = ok ? "" : `${words}/${minW} palabras mínimo`;
    },

    voiceControls(type = "challenge") {
      if (!Voice.supported) {
        return type === "attempt" ? "" : `<p class="mb-3 text-xs text-zinc-500">Este navegador no permite dictado por voz. Para responder hablando, usa Chrome, Edge o Safari.</p>`;
      }
      return `<div class="mb-3 flex flex-wrap items-center gap-3">
        <button type="button" id="mic-btn" data-action="mic" aria-pressed="false"></button>
        <span id="voice-status" class="text-xs text-zinc-500 tabular-nums" aria-live="polite"></span>
        ${type === "challenge" ? `<p class="basis-full text-[11px] leading-snug text-zinc-500">🔒 ${PRIVACY_NOTE}</p>` : ""}
      </div>`;
    },

    updateVoiceUI() {
      const btn = document.getElementById("mic-btn");
      const status = document.getElementById("voice-status");
      const ta = document.getElementById(Voice.fieldId());
      if (!btn || !Session.s) return;
      const isChallenge = Session.kind === "challenge";
      const c = Session.s.current, ms = Voice.liveMs(), secs = Math.floor(ms / 1000);
      const mic = `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v5"/></svg>`;
      const accent = { "en-GB": "British", "en-US": "American", "en-AU": "Australian" }[Store.state.settings.voice] || "";

      btn.setAttribute("aria-pressed", String(Voice.active));
      if (Voice.active) {
        btn.className = "inline-flex items-center gap-2 rounded-xl border border-rose-400/60 bg-rose-500/15 px-4 py-2.5 text-sm font-medium text-rose-100 hover:bg-rose-500/25 transition";
        btn.innerHTML = `<span class="relative flex w-2.5 h-2.5"><span class="absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75 animate-ping"></span><span class="relative inline-flex w-2.5 h-2.5 rounded-full bg-rose-500"></span></span>Detener`;
        status.className = "text-xs tabular-nums text-rose-200";
        status.textContent = isChallenge
          ? `Grabando ${Util.mmss(secs)} / ${Util.mmss(ROUNDS[(c.round || 1) - 1])} · ${accent}`
          : `Grabando ${Util.mmss(secs)} · habla en inglés (${accent})`;
        status.className = `text-xs tabular-nums ${isChallenge && secs > ROUNDS[(c.round || 1) - 1] ? "text-amber-300" : "text-rose-200"}`;
      } else {
        btn.className = "inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-2.5 text-sm font-medium text-emerald-100 hover:bg-emerald-400/20 transition";
        btn.innerHTML = `${mic}${c.voice && c.voice.ms > 0 ? "Seguir hablando" : isChallenge ? "Responder hablando" : "Decirlo"}`;
        if (Voice.error) { status.className = "text-xs text-rose-300"; status.textContent = Voice.error; }
        else if (ms > 0) { status.className = "text-xs tabular-nums text-zinc-400"; status.textContent = isChallenge ? `Has hablado ${Util.mmss(secs)}. Revisa la transcripción y corrige lo que haga falta.` : "Listo. Pulsa Enter para seguir."; }
        else { status.className = "text-xs text-zinc-500"; status.textContent = isChallenge ? `Ronda ${c.round || 1}: habla ${Util.mmss(ROUNDS[(c.round || 1) - 1])}` : "Una frase basta"; }
      }
      if (ta && !c.evaluated && !c.locked) {
        ta.readOnly = Voice.active;
        ta.classList.toggle("ring-2", Voice.active);
        ta.classList.toggle("ring-rose-400/40", Voice.active);
      }
    },

    deliveryPanel(c) {
      const spoke = c.voice && c.voice.ms >= 5000;
      const social = Session.item.context === "social";
      const hedges = C.countHedges(c.text, { social });

      let pace = "";
      if (spoke) {
        const secs = Math.round(c.voice.ms / 1000);
        const wpm = Math.round(c.voice.words / (c.voice.ms / 60000));
        const [tone, verdict] = wpm < 100 ? ["text-amber-300", "Lento: gana fluidez encadenando chunks completos."]
          : wpm > 170 ? ["text-amber-300", "Rápido: en una reunión, las pausas transmiten control."]
          : ["text-emerald-300", "Buen ritmo profesional (110–160 wpm)."];
        const len = secs < 40 ? "Algo corto para la ronda final: apunta a cerca de 1 minuto."
          : secs > 75 ? (social ? "Te has pasado del minuto: en una charla, deja hueco al otro." : "Te has pasado del minuto: en dirección se premia la síntesis.")
          : "Duración adecuada para la ronda final.";
        pace = `<div class="grid grid-cols-2 gap-3">
            <div class="rounded-lg bg-zinc-950/60 px-3 py-2.5"><div class="text-[11px] uppercase tracking-wider text-zinc-500">Tiempo hablado</div><div class="mt-0.5 text-lg font-semibold tabular-nums text-zinc-100">${Util.mmss(secs)}</div></div>
            <div class="rounded-lg bg-zinc-950/60 px-3 py-2.5"><div class="text-[11px] uppercase tracking-wider text-zinc-500">Ritmo</div><div class="mt-0.5 text-lg font-semibold tabular-nums ${tone}">${wpm} <span class="text-xs font-normal text-zinc-500">wpm</span></div></div>
          </div>
          <p class="text-sm text-zinc-300">${verdict} ${len}</p>`;
      }
      if (!spoke && !hedges.length) return "";
      const hedgeHtml = (hedges.length
        ? `<p class="text-sm text-zinc-300"><span class="text-amber-300 font-medium">${social ? "Muletillas de relleno:" : "Restan autoridad:"}</span> ${hedges.map((h) => `<span class="ml-1 rounded bg-amber-400/10 border border-amber-400/30 px-1.5 py-0.5 text-xs text-amber-200">${Util.esc(h.t)}${h.n > 1 ? ` ×${h.n}` : ""}</span>`).join("")}</p>`
        : `<p class="text-sm text-emerald-300">${social ? "Sin muletillas de relleno: suena fluido." : "Sin muletillas ni atenuadores: suena seguro."}</p>`)
        + (social ? `<p class="text-xs text-zinc-500">En una conversación informal, «I think» o «maybe» son naturales: aquí solo marcamos el relleno.</p>` : "");

      return `<div class="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3">
          <div class="text-[11px] uppercase tracking-wider text-zinc-500">Delivery</div>${pace}${hedgeHtml}</div>`;
    },

    /* Tras un drill del Skills Lab: la siguiente zona sugerida, si queda alguna por hacer hoy. */
    gymNext() {
      const zones = Stats.zones(), today = Util.today(), next = zoneOf(C.Gym.suggest(zones, today));
      if (!next || next.id === Session.s.zone || (zones.find((z) => z.id === next.id) || {}).last === today) return "";
      return `<div class="mt-5"><button data-action="gym" data-zone="${next.id}" class="rounded-full border border-zinc-700 px-4 py-1.5 text-sm text-zinc-200 hover:border-zinc-500 transition">Otra zona: ${Util.esc(next.title)} →</button></div>`;
    },

    /* ---- Plan del día y práctica por tu cuenta ---- */
    topicList(topics) {
      return `<ol class="space-y-3">${topics.map((t, i) => `<li class="flex gap-3">
          <span class="mt-0.5 font-mono text-xs text-zinc-500">${i + 1}</span>
          <div class="min-w-0">
            <div class="text-sm text-zinc-100">${Util.esc(t.pregunta)}</div>
            <div class="text-xs text-zinc-500">${Util.esc(t.tema)}</div>
            ${t.chunks.length ? `<div class="mt-1.5 flex flex-wrap gap-1.5">${t.chunks.map((c) => `<span class="rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-xs text-emerald-200" lang="en">${Util.esc(c)}</span>`).join("")}</div>` : ""}
          </div></li>`).join("")}</ol>`;
    },

    tutorCard() {
      const p = Store.state.plan;
      if (!p || (!p.tips.length && !p.topics.length)) return "";
      const old = Util.daysBetween(p.fecha, Util.today());
      const tips = p.tips.map((t) => `<li class="py-3 border-b border-zinc-800/80 last:border-0">
          <div class="text-sm font-medium text-zinc-100">${Util.esc(t.titulo)}</div>
          <p class="mt-1 text-sm leading-relaxed text-zinc-400">${Util.esc(t.texto)}</p>
          ${t.ejemplo ? `<p class="mt-1 text-sm italic text-rose-200" lang="en">“${Util.esc(t.ejemplo)}”</p>` : ""}</li>`).join("");
      return `<div class="rounded-2xl border border-rose-400/25 bg-zinc-900/40 p-6">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 class="text-sm font-semibold text-zinc-200">Consejos de tu tutor</h2>
            <span class="text-xs ${old > 3 ? "text-amber-300" : "text-zinc-500"}">${old === 0 ? "Plan de hoy" : `Plan de hace ${Util.plural(old, "día", "días")}`}${old > 3 ? " · prepara uno nuevo con /plan-del-dia" : ""}</span>
          </div>
          ${tips ? `<ul class="mt-2">${tips}</ul>` : ""}
          ${p.topics.length ? `<div class="mt-4"><h3 class="mb-2 text-[11px] uppercase tracking-wider text-zinc-500">Para hablar por tu cuenta</h3>${this.topicList(p.topics.slice(0, 3))}</div>` : ""}
        </div>`;
    },

    /* Tres temas para hablar en voz alta después de la sesión, con lo que acabas de
     * trabajar (sin IA ni conexión): el reto de hoy, lo que fallaste y el plan del día. */
    practiceTopics(s) {
      const out = [];
      const ch = (s.queue.fluency || [])[0];
      if (ch) out.push({ tema: "Cuenta otra vez el reto de hoy, 1 minuto y sin mirar", pregunta: ch.it.brief, chunks: ch.it.mustUse.map((u) => u.t) });
      const exprOf = ({ kind, it }) => ({
        register: it.chunks && it.chunks[0], move: it.answer, gap: it.answer, trap: it.right, card: it.en, fix: it.better,
        fixpick: it.better, natural: it.natural,
        transform: it.answer || (it.task && it.task.accepted && it.task.accepted[0]), free: it.answer || it.structure
      })[kind];
      const missed = [...new Set(s.misses.map(exprOf).filter(Boolean))].filter((x) => x.length <= 60).slice(0, 3);
      if (missed.length) out.push({ tema: "Lo que hoy no te salió", pregunta: "Haz una frase tuya con cada una, sobre tu día o tu trabajo.", chunks: missed });
      if (s.mode === "gym") {
        const z = zoneOf(s.zone), used = [...new Set(s.queue.gym.map((e) => e.it.answer).filter(Boolean))].filter((x) => !missed.includes(x)).slice(0, 4);
        if (used.length) out.push({ tema: `${z ? z.title : "Skills Lab"}: úsalas hablando`, pregunta: "Talk for one minute about your week and use all of these.", chunks: used });
      }
      const plan = Store.state.plan;
      if (plan) for (const t of plan.topics) { if (out.length >= 3) break; out.push(t); }
      return out.slice(0, 3);
    },
    practiceCard(s) {
      const topics = this.practiceTopics(s);
      if (!topics.length) return "";
      return `<div class="rounded-2xl border border-emerald-400/25 bg-zinc-900/40 p-6">
          <h2 class="text-sm font-semibold text-zinc-200">Para practicar por tu cuenta</h2>
          <p class="mt-1 mb-4 text-xs text-zinc-500">De camino, en la moto o andando: habla en voz alta un minuto de cada tema. Decirlo otra vez sin mirar es lo que lo fija.</p>
          ${this.topicList(topics)}
        </div>`;
    },

    /* ---- SUMMARY ---- */
    summary() {
      const s = Session.s;
      if (!s) return this.home();
      let ok = 0, tot = 0;
      Object.values(s.results).forEach((r) => { ok += r.ok; tot += r.total; });
      const p = Util.pct(ok, tot) ?? 0;
      const st = Stats.streak();
      const minutes = Math.max(1, Math.round((Date.now() - s.startedAt) / 60000));
      const verdict = p >= 85 ? "Muy sólido. Mañana, a por más." : p >= 65 ? "Buen trabajo. Los fallos volverán en tu próximo repaso." : "Sesión útil: ahora sabes exactamente qué reforzar.";

      const rows = s.blocks.map((k) => {
        const m = D.BLOCK_META[k], a = accentOf(k), r = s.results[k], bp = Util.pct(r.ok, r.total);
        const title = k === "gym" ? `Skills Lab · ${Util.esc((zoneOf(s.zone) || {}).title || "")}` : m.title;
        return `<div class="space-y-2"><div class="flex justify-between text-sm"><span><span class="font-mono text-xs ${a.text}">${k === "gym" ? "G" : k === "train" ? "E" : `B${m.n}`}</span> <span class="text-zinc-200">${title}</span></span>
          <span class="tabular-nums text-zinc-300">${r.ok}/${r.total}</span></div>${this.bar(bp, a.bg)}</div>`;
      }).join("");

      const missLine = ({ kind, it }) => {
        switch (kind) {
          case "register": return `<span class="text-zinc-500">${Util.esc(it.plain)}</span> → <span class="text-zinc-100">${Util.esc(it.c1)}</span>`;
          case "gap": return `<span class="text-zinc-100">${Util.esc(it.sentence.replace("___", it.answer))}</span> <span class="text-zinc-500">· ${Util.esc(it.meaningEs || it.rule)}</span>`;
          case "move": return `<span class="text-zinc-500">${Util.esc(it.situation)}</span> → <span class="text-zinc-100">${Util.esc(it.answer)}</span>`;
          case "trap": return `<span class="text-zinc-500 line-through">${Util.esc(it.wrong)}</span> → <span class="text-zinc-100">${Util.esc(it.right)}</span>`;
          case "listen": return `<span class="text-zinc-100">Audio: ${Util.esc(it.title)}</span> <span class="text-zinc-500">· volverá para que lo escuches de nuevo</span>`;
          case "challenge": return `<span class="text-zinc-100">Reto: ${Util.esc(D.SCENARIOS[it.scenario])}</span> <span class="text-zinc-500">· repásalo con la respuesta modelo</span>`;
          case "card": return `<span class="text-zinc-500">${Util.esc(it.es)}</span> → <span class="text-zinc-100">${Util.esc(it.en)}</span>`;
          case "spot": return `<span class="text-zinc-500">${Util.esc(it.wrong)}</span> → <span class="text-zinc-100">${Util.esc(C.Train.fixed(it.sentence, it.wrong, it.fix))}</span>`;
          case "order": return `<span class="text-zinc-100">${Util.esc(it.sentence)}</span> <span class="text-zinc-500">· ${Util.esc(it.topic)}</span>`;
          case "natural": return `<span class="text-zinc-500 line-through">${Util.esc(it.unnatural)}</span> → <span class="text-zinc-100">${Util.esc(it.natural)}</span>`;
          case "match": return `<span class="text-zinc-100">${it.pairs.map((p) => `${Util.esc(p[0])} + ${Util.esc(p[1])}`).join(" · ")}</span>`;
          case "fixpick": return `<span class="text-zinc-500 line-through">${Util.esc(it.said)}</span> → <span class="text-zinc-100">${Util.esc(it.better)}</span>`;
          case "fix": return `<span class="text-zinc-500 line-through">${Util.esc(it.said)}</span> → <span class="text-zinc-100">${Util.esc(it.better)}</span>`;
          case "transform": return `<span class="text-zinc-500">${Util.esc(it.task.prompt)}</span> → <span class="text-zinc-100">${Util.esc(it.task.model)}</span>`;
          case "free": return `<span class="text-zinc-100">Tu frase con «${Util.esc(it.answer || it.structure)}»</span> <span class="text-zinc-500">· vuelve a intentarlo en el próximo drill</span>`;
          default: return "";
        }
      };

      const misses = s.misses.length ? s.misses.map((e) => {
        const a = accentOf(D.POOL_BLOCK[e.pool]);
        return `<li class="flex gap-3 py-3 border-b border-zinc-900 last:border-0 text-sm leading-relaxed"><span class="mt-1.5 w-1.5 h-1.5 rounded-full ${a.bg} shrink-0"></span><div>${missLine(e)}</div></li>`;
      }).join("") : `<li class="py-3 text-sm text-zinc-400">Sin fallos. Impecable.</li>`;

      // Avances y foco (patrones de error antes y después de la sesión).
      const today = Util.today(), errs = Store.state.errors;
      const change = C.Errors.diff(s.statusBefore || {}, C.Errors.statuses(errs, today));
      const focus = C.Errors.ranked(errs, today).slice(0, 3);
      const labelOf = (k) => Util.esc((errs[k] && errs[k].label) || k);
      const patternCard = change.resolved.length || change.worse.length || focus.length
        ? `<div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-4">
            ${change.resolved.length ? `<div><h2 class="text-sm font-semibold text-emerald-300">Avances</h2>
              <ul class="mt-2 space-y-1.5 text-sm text-zinc-200">${change.resolved.map((k) => `<li>✓ Has superado <strong>${labelOf(k)}</strong>: lo has acertado en días distintos sin volver a fallar.</li>`).join("")}</ul></div>` : ""}
            ${change.worse.length ? `<div><h2 class="text-sm font-semibold text-amber-300">Patrones a vigilar</h2>
              <ul class="mt-2 space-y-1.5 text-sm text-zinc-300">${change.worse.map((k) => `<li class="flex flex-wrap items-center gap-2">${labelOf(k)} ${this.statusBadge(C.Errors.status(errs[k], today))}</li>`).join("")}</ul></div>` : ""}
            ${focus.length ? `<div><h2 class="text-sm font-semibold text-zinc-200">Foco para tu próxima sesión</h2>
              <p class="mt-1 text-xs text-zinc-500">La app los prioriza automáticamente en tu próxima sesión.</p>
              <ol class="mt-2 space-y-1.5 text-sm text-zinc-300 list-decimal list-inside">${focus.map((f) => `<li>${Util.esc(f.p.label)} <span class="text-xs text-zinc-500">· ${Util.plural(f.active, "fallo", "fallos")}</span></li>`).join("")}</ol></div>` : ""}
          </div>`
        : "";
      const modeLabel = { full: "Sesión completada", drill: "Refuerzo completado", errors: "Repaso de errores completado", gym: "Skills Lab completado" }[s.mode] || "Completado";

      return `
      <section class="max-w-2xl mx-auto space-y-6 fade-in pt-4">
        <div class="rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950 p-8 text-center">
          <p class="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">${modeLabel} · ${minutes} min · ${s.level.toUpperCase()}</p>
          <div class="mt-4 text-6xl font-semibold tabular-nums text-zinc-50">${p}%</div>
          <p class="mt-2 text-sm text-zinc-400">${verdict}</p>
          ${s.mode === "gym" ? this.gymNext() : ""}
          ${s.mode === "full" ? `<div class="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-sm text-amber-200">Racha: <strong class="tabular-nums">${st.current}</strong> ${st.current === 1 ? "día" : "días"}</div>` : ""}
        </div>
        <div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-4">${rows}</div>
        ${patternCard}
        ${this.practiceCard(s)}
        <div class="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
          <h2 class="text-sm font-semibold text-zinc-200 mb-1">Para repasar</h2>
          <p class="text-xs text-zinc-500 mb-2">Volverán a aparecer en tus próximas sesiones.</p>
          <ul>${misses}</ul>
        </div>
        <button data-action="home" class="w-full rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-semibold text-zinc-950 hover:bg-amber-300 transition">Volver al panel</button>
      </section>`;
    }
  };

  /* ------------------------------------------------------------------- App */
  const App = {
    view: "home",

    /* Vista a la que volver tras una acción de ajustes o datos (Perfil o Herramientas antiguas). */
    back() { return ["antiguo", "perfil", "banco", "github", "nivel", "errores", "estadisticas", "parati"].includes(this.view) ? this.view : "home"; },

    go(view) {
      // Versión nueva lista: se aplica al volver al inicio, nunca a mitad de un ejercicio.
      if (this.updateReady && view === "home") { this.updateReady = false; location.reload(); return; }
      this.view = view; Views.render();
    },

    init() {
      Store.load();
      Nube.load();
      AI.load();
      Store.requestPersist();
      Speech.init();
      this.bind();
      if (Session.restore()) this.view = "session";
      else if (Hoy.available() && Hoy.loadRun()) this.view = "hoy"; // iOS cerró la app a mitad de sesión
      else if (Hoy.available() && Hoy.loadRun(Hoy.TOPIC_KEY)) this.view = "tema"; // … o a mitad de una tanda por tema
      Views.render();
      this.registerSW();
      Sync.init();
      Nube.sync();
      Cuenta.init();
    },

    /* ---- Copia de seguridad ---- */
    pendingImport: null,
    backupMsg(text, tone = "text-zinc-300") {
      const z = document.getElementById("backup-zone");
      if (z) z.innerHTML = `<p class="${tone}">${Util.esc(text)}</p>`;
    },
    /* En el iPhone abre el menú Compartir: «Guardar en Archivos» → OneDrive → English20,
     * y el tutor del ordenador la encuentra solo. Si no se puede compartir, descarga. */
    async exportProgress() {
      Store.state.settings.lastExport = Util.today();
      Store.save();
      const data = JSON.stringify(C.State.toExport(Store.state), null, 2);
      const name = `english20-progreso-${Util.today()}.json`;
      let file = null;
      try { file = new File([data], name, { type: "application/json" }); } catch (_) { file = null; }
      if (file && navigator.canShare && navigator.share) {
        let can = false;
        try { can = navigator.canShare({ files: [file] }); } catch (_) { can = false; }
        if (can) {
          try {
            await navigator.share({ files: [file], title: "Copia de English 20" });
            this.go(this.back());
            return this.backupMsg("Copia enviada. Si la guardaste en OneDrive → English20, el tutor del ordenador la encontrará solo.", "text-emerald-300");
          } catch (e) {
            if (e && e.name === "AbortError") { this.go(this.back()); return this.backupMsg("Envío cancelado: no se ha guardado ninguna copia.", "text-zinc-400"); }
            /* otro error: se descarga como siempre */
          }
        }
      }
      const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      this.go(this.back());
      this.backupMsg("Copia descargada. Guárdala en OneDrive o en el móvil.", "text-emerald-300");
    },
    async readImport(file) {
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) return this.backupMsg("El archivo es demasiado grande para ser una copia de la app.", "text-rose-300");
      try {
        const parsed = C.State.parseFile(await file.text());
        const z = document.getElementById("backup-zone");
        if (!z) return;
        // Archivos que solo AÑADEN (no hace falta confirmar): no tocan el resto del progreso.
        if (parsed.kind === "bank" || parsed.kind === "nivel" || parsed.kind === "plan") {
          const msg = this.applyFile(parsed);
          this.pendingImport = null;
          this.go(this.back());
          return this.backupMsg(msg, "text-emerald-300");
        }
        const next = parsed.state;
        this.pendingImport = next;
        const cur = C.State.summary(Store.state), inc = C.State.summary(next);
        z.innerHTML = `<div class="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-amber-100 space-y-2">
          <p>Esto <strong>reemplaza</strong> tu progreso actual por el del archivo.</p>
          <ul class="text-xs text-amber-200/90 tabular-nums">
            <li>Ahora: ${Util.plural(cur.sessions, "sesión", "sesiones")} · ${Util.plural(cur.items, "ítem", "ítems")} · ${Util.plural(cur.words, "palabra", "palabras")}</li>
            <li>Archivo: ${Util.plural(inc.sessions, "sesión", "sesiones")} · ${Util.plural(inc.items, "ítem", "ítems")} · ${Util.plural(inc.words, "palabra", "palabras")}</li>
          </ul>
          <div class="flex gap-3 pt-1"><button data-action="import-yes" class="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-zinc-950">Reemplazar</button>
          <button data-action="import-no" class="text-xs hover:underline">Cancelar</button></div></div>`;
      } catch (err) {
        this.pendingImport = null;
        this.backupMsg(err.message || "No se pudo leer el archivo.", "text-rose-300");
      }
    },

    /* Aplica un archivo que solo AÑADE (de /fluidez-activa o /chequeo-nivel) y devuelve el mensaje. */
    applyFile(parsed) {
      const st = Store.state;
      if (parsed.kind === "plan") {
        // /plan-del-dia: ejercicios nuevos para «Para ti» + consejos y temas del día.
        const { plan } = parsed, r = C.Plan.mergeItems(st.personal, plan.items);
        st.personal = r.personal;
        const fx = C.Fix.fromErrors(st.fixes, plan.fixes || [], Util.today(), "Tu tutor");
        st.fixes = fx.fixes;
        if (!st.plan || plan.fecha >= st.plan.fecha) st.plan = C.Plan.normalizeStored(plan);
        Store.save();
        return `Plan del día listo: ${Util.plural(r.added, "ejercicio nuevo", "ejercicios nuevos")} en «Para ti»${fx.added ? `, ${Util.plural(fx.added, "corrección tuya", "correcciones tuyas")} para repasar` : ""}${plan.tips.length ? ` y ${Util.plural(plan.tips.length, "consejo", "consejos")}` : ""}. Tu progreso no cambia.`;
      }
      if (parsed.kind === "bank") {
        // /fluidez-activa: chunks nuevos para el banco + resumen para «Tu nivel».
        const r = C.Bank.merge(st.custom, parsed.words, Util.today());
        st.custom = r.custom;
        if (parsed.fluidez && (!st.fluidez || parsed.fluidez.fecha >= st.fluidez.fecha)) st.fluidez = parsed.fluidez;
        Store.save();
        const parts = [r.added ? `${Util.plural(r.added, "expresión añadida", "expresiones añadidas")} a tu banco` : parsed.words.length ? "Las expresiones ya estaban en tu banco" : "", parsed.fluidez ? "indicadores de fluidez actualizados" : ""].filter(Boolean);
        const msg = parts.join(" · ");
        return `${msg.charAt(0).toUpperCase()}${msg.slice(1)}. Tu progreso no cambia.`;
      }
      // /chequeo-nivel: historial de nivel de expresión.
      const before = st.nivel.length;
      st.nivel = C.Nivel.merge(st.nivel, parsed.entries);
      Store.save();
      const last = st.nivel[st.nivel.length - 1];
      return `Nivel actualizado: ${last.global.nivel} (${last.global.puntos}) · ${Util.plural(st.nivel.length, "chequeo", "chequeos")}${st.nivel.length > before ? "" : " (ya estaban)"}. Tu progreso no cambia.`;
    },

    bind() {
      const root = Views.root;
      // La barra de pestañas está fuera de #app: escucha sus propios toques.
      const bar = document.getElementById("tabbar");
      if (bar) bar.addEventListener("click", (e) => { const t = e.target.closest("[data-tab]"); if (t) this.go(t.dataset.tab); });

      root.addEventListener("click", (e) => {
        const el = e.target.closest("[data-action]");
        if (!el || el.disabled) return;
        const a = el.dataset.action;
        switch (a) {
          case "start": Session.start("full"); break;
          case "hoy-start": if (Hoy.available()) this.go("hoy"); break;
          case "apunte": if (Hoy.available()) this.go("apunte"); break;
          case "temas": if (Hoy.available()) this.go("temas"); break;
          case "hoy-focus": if (S30 && S30.FOCUS[el.dataset.focus]) { Store.state.hoy.focus = el.dataset.focus; Store.save(); this.go("home"); } break;
          case "drill": Session.start("drill", el.dataset.block); break;
          case "choose": Session.choose(Number(el.dataset.idx)); break;
          case "lchoose": Session.answerListening(Number(el.dataset.q), Number(el.dataset.idx)); break;
          case "play": Session.playListening(); break;
          case "play-line": Session.playLine(); break;
          case "check-dictation": Session.checkDictation(); break;
          case "show-options": Session.showOptions(); break;
          case "rate": Session.setRate(Number(el.dataset.rate)); break;
          case "reveal": Session.revealCard(); break;
          case "grade": Session.gradeCard(Number(el.dataset.q)); break;
          case "check-fix": Session.checkFix(); break;
          case "train": Session.s = null; Session.clearSnapshot(); Session.start("train", el.dataset.min); break;
          case "spot": Session.spotPick(Number(el.dataset.idx)); break;
          case "order-tap": Session.orderTap(Number(el.dataset.idx), el.dataset.from); break;
          case "order-reset": Session.orderReset(); break;
          case "order-check": Session.orderCheck(); break;
          case "match": Session.matchTap(el.dataset.side, Number(el.dataset.idx)); break;
          case "review-speech": Session.reviewChallenge(); break;
          case "retry-error": Session.retryError(Number(el.dataset.idx)); break;
          case "save-selffix": Session.saveSelfFix(); break;
          case "drill-errors": Session.start("errors"); break;
          case "progreso": this.go("progreso"); break;
          case "tab": this.go(el.dataset.tab); break;
          case "tab-go": this.go(el.dataset.view); break;
          case "antiguo": this.go("antiguo"); break;
          case "ir-entrada": Cuenta.skipped = false; Cuenta.error = ""; Cuenta.note = ""; this.go("entrada"); break;
          case "cuenta-skip": Cuenta.skipped = true; Cuenta.error = ""; Cuenta.note = ""; this.go("home"); break;
          case "zona": {
            const g = el.dataset.go;
            if (g === "tema") Hoy.startTopic(el.dataset.topic, el.dataset.sub || null);
            else if (g === "hoy") this.go("hoy");
            else if (g === "apunte") this.go("apunte");
            else Session.start("errors");
            break;
          }
          case "cuenta-up": {
            const em = (document.getElementById("c-email") || {}).value || "", pw = (document.getElementById("c-pass") || {}).value || "";
            Cuenta.draftEmail = em;
            Cuenta.run(() => window.E20_CUENTA.signUp(em, pw));
            break;
          }
          case "cuenta-reset": {
            const em = (document.getElementById("c-email") || {}).value || "";
            Cuenta.draftEmail = em;
            if (!em.trim()) { Cuenta.error = "Escribe tu email arriba y vuelve a pulsar «He olvidado mi contraseña»."; Cuenta.refresh(true); break; }
            Cuenta.run(() => window.E20_CUENTA.reset(em), "Te hemos enviado un email para crear una contraseña nueva (mira también en spam).");
            break;
          }
          case "cuenta-google": Cuenta.run(() => window.E20_CUENTA.google()); break;
          case "cuenta-out": Cuenta.signOut(); break;
          case "gym": Session.s = null; Session.clearSnapshot(); Session.start("gym", el.dataset.zone); break;
          case "check-task": Session.checkTask(); break;
          case "grade-task": Session.gradeTask(el.dataset.v); break;
          case "ai-connect": {
            const msg = document.getElementById("ai-msg");
            if (msg) { msg.className = "mt-2 text-zinc-400"; msg.textContent = "Conectando…"; }
            AI.connect((document.getElementById("ai-url") || {}).value, (document.getElementById("ai-key") || {}).value)
              .then(() => this.go(this.back()))
              .catch((err) => { const m = document.getElementById("ai-msg"); if (m) { m.className = "mt-2 text-rose-300"; m.textContent = err.message; } });
            break;
          }
          case "ai-off": AI.disconnect(); this.go(this.back()); break;
          case "next": Session.next(); break;
          case "evaluate": Session.evaluateChallenge(); break;
          case "finish-challenge": Session.finishChallenge(); break;
          case "abort": Session.requestExit(); break;
          case "abort-yes": Session.abort(); break;
          case "abort-no": Views.hideExitAsk(); break;
          case "home": Session.s = null; Session.clearSnapshot(); this.go("home"); break;
          case "export": this.exportProgress(); break;
          case "cloud-connect": {
            const inp = document.getElementById("cloud-token"), msg = document.getElementById("cloud-msg");
            if (msg) { msg.className = "ui-xs"; msg.textContent = "Conectando…"; }
            Nube.connect(inp ? inp.value : "").then(() => this.go(this.back())).catch((err) => {
              const m = document.getElementById("cloud-msg");
              if (m) { m.className = "ui-small ui-ko"; m.textContent = err.message || "No se pudo conectar."; }
            });
            break;
          }
          case "cloud-sync": Nube.sync(); break;
          case "cloud-off": Nube.disconnect(); this.go(this.back()); break;
          case "cloud-use-remote": Nube.resolve(true); break;
          case "cloud-use-local": Nube.resolve(false); break;
          case "import": { const f = document.getElementById("import-file"); if (f) { f.value = ""; f.click(); } break; }
          case "import-yes":
            if (this.pendingImport) {
              Store.replace(this.pendingImport); this.pendingImport = null; Session.clearSnapshot();
              this.go(this.back()); this.backupMsg("Progreso importado.", "text-emerald-300");
            }
            break;
          case "import-no": this.pendingImport = null; this.backupMsg(""); break;
          case "dismiss-recovered": Store.dismissRecovered(); this.go(this.back()); break;
          case "speak": {
            // En el shadowing se respeta la velocidad elegida (Normal / Lento).
            const rate = el.dataset.shadow && Session.s && Session.s.current && Session.s.current.rate ? Session.s.current.rate * 0.95 : undefined;
            Speech.say(el.dataset.text, { lang: el.dataset.lang || undefined, ...(rate ? { rate } : {}) });
            break;
          }
          case "mic": Voice.toggle(); break;
          case "level": Store.state.settings.level = el.dataset.level; Store.save(); this.go(this.back()); break;
          case "add-gloss":
            Content.addWord(el.dataset.en, el.dataset.es, "");
            el.disabled = true; el.textContent = "✓ En tu banco"; el.className = "shrink-0 text-xs text-emerald-400";
            break;
          case "del-word": Content.removeWord(el.dataset.id); this.go(this.back()); break;
          case "reset-ask":
            document.getElementById("reset-zone").innerHTML =
              `<span class="text-rose-300">¿Seguro? Se borra todo, también tu banco de palabras${Cuenta.user ? " y el progreso de tu cuenta" : ""}.</span> <button data-action="reset-yes" class="ml-2 text-rose-400 font-semibold hover:underline">Sí, borrar</button> <button data-action="reset-no" class="ml-2 hover:text-zinc-200">Cancelar</button>`;
            break;
          case "reset-yes": Store.reset(); Cuenta.resetRemote(); this.go(this.back()); break;
          case "reset-no": this.go(this.back()); break;
        }
      });

      root.addEventListener("submit", (e) => {
        if (e.target.id === "cuenta-form") {
          e.preventDefault();
          const em = document.getElementById("c-email").value, pw = document.getElementById("c-pass").value;
          Cuenta.draftEmail = em;
          Cuenta.run(() => window.E20_CUENTA.signIn(em, pw));
          return;
        }
        if (e.target.id !== "word-form") return;
        e.preventDefault();
        const en = document.getElementById("w-en").value, es = document.getElementById("w-es").value, ex = document.getElementById("w-ex").value;
        const added = Content.addWord(en, es, ex);
        if (added) { this.go(this.back()); const msg = document.getElementById("word-msg"); if (msg) msg.textContent = `«${en.trim()}» añadida a tu banco.`; document.getElementById("w-en").focus(); }
        else { const msg = document.getElementById("word-msg"); if (msg) msg.textContent = "Esa palabra ya está en tu banco (o falta el significado)."; }
      });

      // «Más» se queda abierto al volver a pintar el inicio (p. ej. tras importar una copia).
      root.addEventListener("toggle", (e) => { if (e.target.id === "mas") Views.masOpen = e.target.open; }, true);

      root.addEventListener("change", (e) => {
        const el = e.target;
        if (el.dataset.action === "toggle-tts") { Store.state.settings.tts = el.checked; Store.save(); }
        if (el.dataset.action === "hoy-aloud") { Store.state.hoy.speakAloud = el.checked; Store.save(); }
        if (el.dataset.action === "hoy-focus-select" && S30 && S30.FOCUS[el.value]) { Store.state.hoy.focus = el.value; Store.save(); }
        if (el.dataset.action === "toggle-produce") { Store.state.settings.produceFirst = el.checked; Store.save(); }
        if (el.dataset.action === "voice") { Store.state.settings.voice = el.value; Store.save(); Speech.say("Hi! This is how I sound.", { lang: el.value }); }
        if (el.dataset.action === "check" && Session.s) { Session.s.current.checks[Number(el.dataset.idx)] = el.checked; Session.persist(); }
        if (el.dataset.action === "import-file") this.readImport(el.files && el.files[0]);
      });

      root.addEventListener("input", (e) => {
        if (e.target.id === "challenge-text" && Session.s) {
          Session.s.current.text = e.target.value;
          Views.updateChallengeLive();
          Session.persist();
        }
        if (e.target.id === "attempt-text" && Session.s && !Voice.active) Session.s.current.text = e.target.value;
        if (e.target.dataset && e.target.dataset.selffix !== undefined && Session.s && Session.s.current) {
          const c = Session.s.current;
          c.selfFix = c.selfFix || { rows: [{ said: "", better: "" }, { said: "", better: "" }], saved: 0 };
          const r = c.selfFix.rows[Number(e.target.dataset.selffix)];
          if (r) r[e.target.dataset.f] = e.target.value;
        }
        if (e.target.dataset && e.target.dataset.retry !== undefined && Session.s && Session.s.current.review && Session.s.current.review.retries) {
          const r = Session.s.current.review.retries[Number(e.target.dataset.retry)];
          if (r) r.text = e.target.value;
        }
      });

      // Reloj en pausa con la pestaña oculta; la sesión se guarda al salir o recargar.
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) Nube.push(true); else if (this.view === "home") Nube.sync();
        if (!document.hidden) { Cuenta.sync(); if (this.swReg) this.swReg.update().catch(() => {}); }
        if (this.view !== "session" || !Session.s) return;
        if (document.hidden) Session.pause(); else Session.resume();
      });
      window.addEventListener("pagehide", () => { if (this.view === "session" && Session.s) Session.pause(); Sync.push(true); });

      document.addEventListener("keydown", (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const tag = e.target.tagName;
        const typing = tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT";
        if (this.view === "home" && e.key === "Enter" && !typing && tag !== "BUTTON" && tag !== "SUMMARY") { e.preventDefault(); if (Hoy.available()) this.go("hoy"); else Session.start("full"); return; }
        if (this.view !== "session" || !Session.s) return;
        // Con la confirmación de salida abierta: Esc la cierra y Enter activa el botón enfocado.
        if (Views.exitAsk) { if (e.key === "Escape") { e.preventDefault(); Views.hideExitAsk(); } return; }
        if (e.key === "Escape") { e.preventDefault(); Session.requestExit(); return; }
        if (e.target.id === "attempt-text" && e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          if (Session.kind === "card") Session.revealCard();
          else if (Session.kind === "fix") Session.checkFix();
          else if (TASK_KINDS.includes(Session.kind)) Session.checkTask();
          else Session.showOptions();
          return;
        }
        if (e.target.dataset && e.target.dataset.retry !== undefined && e.key === "Enter") {
          e.preventDefault();
          Session.retryError(Number(e.target.dataset.retry));
          return;
        }
        if (e.target.dataset && e.target.dataset.gap !== undefined && e.key === "Enter") {
          e.preventDefault();
          const nextGap = document.querySelector(`[data-gap="${Number(e.target.dataset.gap) + 1}"]`);
          if (nextGap) nextGap.focus(); else Session.checkDictation();
          return;
        }
        if (typing) return;
        if (/^[1-4]$/.test(e.key) && OPTION_KINDS.includes(Session.kind)) { Session.choose(Number(e.key) - 1); return; }
        if (/^[1-3]$/.test(e.key) && ["card", "fix"].includes(Session.kind) && Session.s.current.revealed && !Session.s.answered) { Session.gradeCard([1, 3, 5][Number(e.key) - 1]); return; }
        if (/^[1-3]$/.test(e.key) && TASK_KINDS.includes(Session.kind) && Session.s.current.checked && !Session.s.answered) { Session.gradeTask(["wrong", "almost", "ok"][Number(e.key) - 1]); return; }
        if (e.key === "Enter") {
          const btn = document.getElementById("primary-btn");
          if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
        }
      });
    },

    /* Service worker + actualización automática: cuando se publica una versión nueva,
     * el service worker nuevo toma el control y la app se recarga sola si estás en el
     * inicio, en «Mi progreso» o en los temas; si estás en mitad de algo, espera a que
     * vuelvas al inicio. Al volver a la app se comprueba si hay versión nueva. */
    registerSW() {
      if (!("serviceWorker" in navigator) || !location.protocol.startsWith("http")) return;
      let hadController = !!navigator.serviceWorker.controller; // la primera instalación no recarga
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!hadController) { hadController = true; return; }
        if (this.reloading) return;
        if (["home", "progreso", "temas"].includes(this.view)) { this.reloading = true; location.reload(); }
        else this.updateReady = true;
      });
      navigator.serviceWorker.register("./sw.js").then((reg) => { this.swReg = reg; }).catch(() => { /* offline opcional */ });
    }
  };

  App.init();
})();
