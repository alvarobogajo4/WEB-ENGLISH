/* =============================================================================
 * English Daily — Lógica de la aplicación
 * -----------------------------------------------------------------------------
 * Módulos (IIFE, sin dependencias):
 *   Store     → persistencia en localStorage (versionada, tolerante a fallos)
 *   Sync/Nube/Cuenta → copia en el PC, en GitHub y en tu cuenta
 *   Content   → acceso a pools de contenido (incluido el banco personal)
 *   SRS       → repetición espaciada SM-2 por id de ítem + registro de patrones de error
 *   Hoy       → piezas compartidas con el reproductor de clases (js/hoy.js) y el apunte
 *   Academia  → el programa de 16 unidades (js/academia.js): clases, tests, repasos
 *   Stats     → racha, acierto por tipo, vocabulario, errores recurrentes, nivel
 *   Views     → pantallas: Hoy, Temario, Unidad, Progreso, Perfil y subpáginas
 *   App       → arranque, delegación de eventos, copia de seguridad
 * ========================================================================== */
(function () {
  "use strict";

  const D = window.E20_DATA;
  const C = window.E20_CORE;
  if (!D || !C) { document.getElementById("app").textContent = `Error: no se pudo cargar ${!D ? "data_c1.js" : "core.js"}`; return; }

  const VOCAB_TYPE = { phrasal: "Phrasal verb", idiom: "Expresión", collocation: "Colocación", word: "Palabra" };
  const ERROR_STATUS = {
    critical: { label: "Crítico" },
    emerging: { label: "Emergente" },
    resolved: { label: "Superado" }
  };
  /* Registro de la versión "buena" en registerUpgrade (etiqueta del patrón de error). */
  const TONE = { natural: { label: "Natural" }, formal: { label: "Formal" }, buzzword: { label: "Jerga corporativa" } };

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
  /* Piezas compartidas con las clases (js/sesion30.js + js/hoy.js): la vista del
   * progreso que usa el reproductor, la posición guardada de un bloque en curso
   * (si iOS cierra la app, al volver ese mismo día se sigue en el mismo paso) y el
   * apunte rápido tras una clase o reunión. */
  const S30 = window.E20_S30;
  const Hoy = {
    available() { return !!(S30 && window.E20_HOY); },
    view() {
      const h = Store.state.hoy;
      return { items: Store.state.items, learned: h.learned, sessions: h.sessions, speakAloud: h.speakAloud, notes: h.notes, custom: Store.state.custom, focus: h.focus };
    },
    loadRun(key) {
      try {
        const r = JSON.parse(localStorage.getItem(key) || "null");
        return r && r.today === Util.today() ? r : null;
      } catch (_) { return null; }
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

  /* ------------------------------------------------------------- Academia
   * Programa guiado (js/academia.js). Cada bloque de 15 minutos, test o revisión se
   * construye con el contenido revisado y lo pinta el reproductor de js/hoy.js. Las
   * respuestas van al repaso espaciado de siempre (por id); lo propio de la academia
   * (bloques hechos, tests, listening, textos) va a Store.state.academia. */
  const ACAD = window.E20_ACADEMIA, B2 = window.E20_B2;
  const Academia = {
    RUN_KEY: "e20_clase_run",
    KINDS: ["clase", "leccion", "test", "refuerzo", "mensual", "reenganche", "errores"],
    ERRORS_MAX: 12, // ejercicios en «Repasar mis errores»
    req: null,
    available() { return !!(ACAD && B2 && S30 && window.E20_HOY); },
    ac() { return Store.state.academia; },
    ctx() { return { D, C, S30, view: Hoy.view(), today: Util.today(), rnd: Math.random }; },
    next() { return B2.next(this.ac(), Util.today()); },
    /* Ejercicios de la academia cuyos patrones están entre tus errores recurrentes. */
    errorIds() {
      const weak = SRS.weakKeys();
      if (!weak.size) return [];
      const idx = ACAD.indexAll(D), its = [];
      for (const { pool, it } of Object.values(idx)) if (pool !== "uoeTexts" && weak.has(Content.patternOf(pool, it).key)) its.push(it);
      return SRS.pickFrom(its, this.ERRORS_MAX).map((it) => it.id);
    },
    openErrores() { const ids = this.errorIds(); if (ids.length) this.open({ kind: "errores", ids }); },
    inRun() { return !!Hoy.loadRun(this.RUN_KEY); },
    open(req) {
      if (!this.KINDS.includes(req.kind)) return;
      try { localStorage.removeItem(this.RUN_KEY); } catch (_) {}
      this.req = req; App.go("clase");
    },
    mount(root) {
      const a = this.adapter(), req = this.req;
      this.req = null;
      if (!req) {
        const snap = Hoy.loadRun(this.RUN_KEY);
        if (snap && window.E20_HOY.resume(root, a, snap)) return;
        return App.go("home");
      }
      const s = B2.build(this.ctx(), req);
      if (!s || s.steps.length < 2) return App.go("home");
      window.E20_HOY.start(root, a, s);
    },
    save(fn) {
      const ac = { ...this.ac() };
      if (!ac.start) ac.start = Util.today();
      fn(ac);
      Store.state.academia = ac;
      Store.save();
    },
    adapter() {
      const key = this.RUN_KEY;
      return {
        view: () => Hoy.view(),
        answer: (step, q, example) => {
          const it = Content.pool(step.pool).find((x) => x.id === step.srs);
          if (it) SRS.record({ pool: step.pool, it }, q, example);
        },
        finish: (session, results) => {
          const today = Util.today();
          const r = B2.finish(this.ac(), session, results, today);
          Store.state.academia = r.ac;
          // Cuenta como día practicado (racha y constancia) y guarda los chunks aprendidos.
          const v = S30.finish(Hoy.view(), session, results, today);
          Store.state.hoy = { ...Store.state.hoy, learned: v.learned, sessions: v.sessions };
          Stats.registerSessionDay();
          Store.save();
          return r.score;
        },
        academy: (kind, unit, payload) => this.save((ac) => {
          const today = Util.today();
          if (kind === "writing") ac.writing = { ...ac.writing, [unit]: { date: today, text: String(payload.text || "").slice(0, 1500) } };
          if (kind === "speaking") ac.speaking = { ...ac.speaking, [unit]: { date: today, gv: payload.gv, dm: payload.dm, pr: payload.pr, ic: payload.ic } };
          if (kind === "listening") ac.listening = { ...ac.listening, [unit]: { date: today, ok: payload.ok, total: payload.total } };
        }),
        addWord: (en, es) => Content.addWord(en, es, ""),
        exit: () => App.go("home"),
        again: () => { const n = this.next(); if (this.KINDS.includes(n.kind)) this.open(n); else App.go("home"); },
        saveRun: (snap) => { try { localStorage.setItem(key, JSON.stringify(snap)); } catch (_) { /* sin almacenamiento */ } },
        clearRun: () => { try { localStorage.removeItem(key); } catch (_) {} }
      };
    }
  };

  /* ----------------------------------------------------------------- Stats */
  const Stats = {
    streak() { return C.Streak.view(Store.state.streak, Util.today()); },

    registerSessionDay() { Store.state.streak = C.Streak.register(Store.state.streak, Util.today()); },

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

    sessionPct(ses) { return C.Level.sessionPct(ses); },

  };

  /* ----------------------------------------------------------------- Views */
  const Views = {
    root: document.getElementById("app"),
    lastKey: null,

    /* Vistas con barra de pestañas y vistas antiguas (Tailwind, en oscuro hasta rediseñarlas). */
    TABS: { home: "home", temario: "temario", unidad: "temario", progreso: "progreso", perfil: "perfil",
      nivel: "progreso", errores: "progreso", banco: "progreso", github: "perfil" },
    chrome(v) {
      const tab = this.TABS[v];
      const bar = document.getElementById("tabbar");
      if (bar) {
        bar.hidden = !tab;
        bar.querySelectorAll("[data-tab]").forEach((b) => (b.dataset.tab === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
      }
      document.body.classList.toggle("ui-has-tabs", !!tab);
    },

    render() {
      const v = App.view;
      this.chrome(v);
      if (v === "entrada" || v === "temario" || v === "unidad" || v === "perfil" || v === "home" || v === "progreso" || this.SUBPAGES[v]) {
        this.root.innerHTML = v === "entrada" ? this.entrada() : v === "temario" ? this.temario() : v === "unidad" ? this.unidad() : v === "perfil" ? this.perfil()
          : v === "progreso" ? this.progress() : this.SUBPAGES[v] ? this.subpage(v) : this.hoyHome();
        if (v !== this.lastKey) window.scrollTo({ top: 0 });
        this.lastKey = v;
        return;
      }
      if (v === "clase") { this.lastKey = "clase"; Academia.mount(this.root); return; }
      if (v === "apunte") { this.lastKey = "apunte"; window.E20_HOY.apunte(this.root, Hoy.apunteAdapter()); return; }
      App.view = "home"; this.render(); // vista desconocida (p. ej. de una versión antigua): al inicio
    },

    /* Avisos breves arriba de Hoy: progreso dañado, sincronización, lo que llegó del tutor. */
    notices() {
      const out = [];
      if (Store.recoveredKey) out.push(`<div class="ui-note ui-note-ko" role="alert"><b>No se pudo leer tu progreso guardado.</b> No lo hemos borrado: hay una copia en el navegador. Si tienes un archivo de copia, impórtalo en Perfil → Copia de seguridad. <button data-action="dismiss-recovered" class="ui-btn ui-btn-ghost">Entendido</button></div>`);
      if (Cuenta.error) out.push(`<div class="ui-note ui-note-ko" role="alert">${Util.esc(Cuenta.error)}</div>`);
      const note = Cuenta.note || Sync.note;
      if (note) out.push(`<div class="ui-note ui-note-ok">${Util.esc(note)}</div>`);
      return out.length ? `<div class="ui-stack" style="margin-bottom:12px">${out.join("")}</div>` : "";
    },

    /* Pestaña «Hoy»: la unidad B2 en curso como un camino de lecciones, y lo que toca ahora. */
    hoyHome() {
      const st = Stats.streak(), today = Util.today(), h = Store.state.hoy, ac = Store.state.academia;
      const days = new Set([...Store.state.sessions.map((x) => x.date), ...h.sessions.map((x) => x.date)]);
      const [y, m, d] = today.split("-").map(Number);
      const monday = Util.addDays(today, -((new Date(y, m - 1, d).getDay() + 6) % 7));
      const week = ["L", "M", "X", "J", "V", "S", "D"].map((l, i) => { const day = Util.addDays(monday, i); return { l, done: days.has(day), today: day === today }; });
      const weekDone = week.filter((x) => x.done).length;
      const hour = new Date().getHours();
      const greeting = hour < 6 || hour >= 21 ? "Buenas noches" : hour < 13 ? "Buenos días" : "Buenas tardes";
      const date = new Date(y, m - 1, d).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
      const pending = S30.pendingNotes(h).length;
      const n = Academia.next(), inRun = Academia.inRun();
      const unit = (n.unit && B2.unitById(n.unit)) || B2.UNITS.find((u) => u.ready && !ACAD.passed(ac, u.id)) || null;
      const passedN = B2.UNITS.filter((u) => ACAD.passed(ac, u.id)).length;
      // Avisos que van antes del camino: sesión a medias, reenganche, revisión mensual, refuerzo, fin.
      const special = inRun || ["reenganche", "mensual", "refuerzo", "fin", "pronto"].includes(n.kind);
      const banner = !special ? "" : `<div class="ui-card ui-stack ui-gap">
          <div><p class="ui-eyebrow">${inRun ? "Tienes una lección a medias" : "Ahora toca"}</p>
            <p class="ui-title">${Util.esc(inRun ? "Sigue donde lo dejaste" : n.title)}</p>
            <p class="ui-small ui-muted">${Util.esc(inRun ? "Lo que ya respondiste está guardado." : n.why)}</p></div>
          ${inRun ? `<button class="ui-btn ui-btn-primary" data-action="ac-resume">Continuar</button>`
            : Academia.KINDS.includes(n.kind) ? `<button class="ui-btn ui-btn-primary" data-action="ac-next">Empezar · ${n.kind === "mensual" ? 25 : 15} min</button>` : ""}
        </div>`;
      const intro = !ac.start ? `<div class="ui-card ui-stack ui-gap"><p class="ui-title">Cómo funciona</p>
          <p class="ui-small">14 unidades de <b>B2 sólido</b>, cada una con una situación de trabajo: presentarte, contar una incidencia, hablar de plazos, presentar datos…</p>
          <p class="ui-small">Cada unidad es un <b>camino de lecciones de 10–15 minutos</b>: gramática con su ficha, palabras para entender, frases para reuniones, Use of English, listening real y «Úsalo». Al final, un test (se aprueba con el ${ACAD.PASS} %).</p>
          <p class="ui-small ui-muted">Cada ejercicio se corrige al momento y te dice por qué.</p></div>` : "";
      return `<section class="ui-screen fade-in">
        ${this.notices()}
        <div class="ui-row ui-between" style="align-items:flex-start">
          <div><p class="ui-eyebrow">${Util.esc(date)}</p><h1 class="ui-h1">${greeting}</h1></div>
          <span class="ui-chip ${st.current ? "ui-chip-accent" : ""}" title="Racha de días seguidos">🔥 ${st.current} ${st.current === 1 ? "día" : "días"}</span>
        </div>
        ${banner}
        ${unit ? this.unitHero(unit, ac) + (unit.ready ? this.path(unit, ac, special ? null : n) : "") : ""}
        ${intro}
        <div class="ui-card ui-gap">
          <div class="ui-row ui-between"><b>Esta semana</b><span class="ui-xs">${weekDone} de 3–4 días</span></div>
          <div class="ui-week">${week.map((w) => `<div><div class="ui-day">${w.l}</div><div class="ui-dot ${w.done ? "is-done" : ""} ${w.today && !w.done ? "is-today" : ""}">${w.done ? "✓" : ""}</div></div>`).join("")}</div>
          <p class="ui-xs" style="margin-top:10px">B2 sólido: ${passedN} de ${B2.UNITS.length} unidades aprobadas</p>
        </div>
        <div class="ui-list ui-gap">
          <button class="ui-item" data-action="tab" data-tab="temario"><span class="ui-ico">📚</span><span class="ui-body"><span class="ui-item-title">Temario</span><span class="ui-xs">Las 14 unidades de B2 y el programa anterior</span></span><span class="ui-chev">›</span></button>
          <button class="ui-item" data-action="apunte"><span class="ui-ico">📝</span><span class="ui-body"><span class="ui-item-title">Apunte rápido</span><span class="ui-xs">Después de una clase o reunión · 2 min</span></span>${pending ? `<span class="ui-chip ui-chip-accent ui-badge">${Util.plural(pending, "pendiente", "pendientes")}</span>` : ""}<span class="ui-chev">›</span></button>
        </div>
      </section>`;
    },

    /* Cabecera de color de una unidad B2: título y lecciones hechas. */
    unitHero(u, ac) {
      const p = B2.unitProgress(ac, u.id), total = p.of + 1, done = p.lessons + (p.passed ? 1 : 0);
      return `<div class="ui-hero" style="margin-top:12px">
          <small>B2 sólido · Unidad ${u.n} de ${B2.UNITS.length}</small>
          <h2>${Util.esc(u.title)}</h2>
          ${u.ready ? `<div class="ui-prog"><i style="width:${Math.round((done / total) * 100)}%"></i></div>
          <div class="ui-hero-row"><span>${p.lessons} de ${p.of} lecciones</span><span>${p.passed ? `Test aprobado · ${p.best} %` : p.best != null ? `Mejor test: ${p.best} %` : "Test al final"}</span></div>`
            : `<p class="ui-small" style="color:#fff;opacity:.9">En preparación · ${Util.esc(u.grammarLabel)}</p>`}
        </div>`;
    },

    /* Camino de lecciones de una unidad B2. cur = lo que toca (se resalta con «Empezar»). */
    path(u, ac, cur) {
      const p = B2.unitProgress(ac, u.id), T = B2.TYPES;
      const node = (l, i) => {
        const done = p.done.includes(l.key), isCur = cur && cur.kind === "leccion" && cur.unit === u.id && cur.lesson === l.key;
        const mins = l.type === "uoe" || l.type === "listen" ? 15 : l.type === "frases" || l.type === "voc" ? 10 : 12;
        return `<button class="ui-node t-${l.type} ${done ? "is-done" : isCur ? "is-cur" : "is-todo"}" data-action="ac-lesson" data-unit="${u.id}" data-lesson="${l.key}">
          <span class="ui-pdot" aria-hidden="true">${done ? "✓" : T[l.type].ico}</span>
          <span class="ui-lbl"><b>${Util.esc(l.title)}</b><span>${T[l.type].label} · ${done ? `hecho el ${Util.esc((ac.lessons || {})[B2.lessonKey(u.id, l.key)])}` : `${mins} min`}</span>${isCur ? `<br><span class="ui-go">Empezar</span>` : ""}</span>
        </button>`;
      };
      const isCurTest = cur && cur.kind === "test" && cur.unit === u.id;
      const test = `<button class="ui-node t-test ${p.passed ? "is-done" : isCurTest ? "is-cur" : "is-todo"}" data-action="ac-test" data-unit="${u.id}">
          <span class="ui-pdot" aria-hidden="true">${p.passed ? "✓" : "T"}</span>
          <span class="ui-lbl"><b>Test de la unidad</b><span>${p.best != null ? `Mejor: ${p.best} % · ` : ""}12 preguntas · se aprueba con el ${ACAD.PASS} %</span>${isCurTest ? `<br><span class="ui-go">Empezar</span>` : ""}</span>
        </button>`;
      const ref = p.needsRefuerzo ? `<button class="ui-item" data-action="ac-refuerzo" data-unit="${u.id}"><span class="ui-ico">🔁</span><span class="ui-body"><span class="ui-item-title">Refuerzo · 15 min</span><span class="ui-xs">Lo que fallaste en el último test</span></span><span class="ui-chev">›</span></button>` : "";
      return `<div class="ui-path" role="list" aria-label="Lecciones de la unidad ${u.n}">${u.lessons.map(node).join("")}${test}</div>${ref ? `<div class="ui-list">${ref}</div>` : ""}`;
    },

    /* Pestaña «Temario»: las 14 unidades de B2 y, aparte, el programa anterior. */
    temario() {
      const ac = Store.state.academia, cur = Academia.next().unit;
      const b2row = (u) => {
        const p = B2.unitProgress(ac, u.id);
        const state = p.passed ? `<span class="ui-chip ui-chip-ok ui-badge">✓ ${p.best} %</span>` : !u.ready ? `<span class="ui-chip ui-badge">Pronto</span>` : p.lessons ? `<span class="ui-chip ui-badge">${p.lessons}/${p.of}</span>` : "";
        return `<button class="ui-item" data-action="ac-unit" data-unit="${u.id}" ${u.id === cur ? 'style="border-left:3px solid var(--ui-accent)"' : ""}>
          <span class="ui-ico" style="font-weight:700">${u.n}</span>
          <span class="ui-body"><span class="ui-item-title">${Util.esc(u.title)}</span><span class="ui-xs">${Util.esc(u.grammarLabel)}</span></span>${state}<span class="ui-chev">›</span></button>`;
      };
      const oldRow = (u) => {
        const p = ACAD.unitProgress(ac, u.id);
        const state = p.passed ? `<span class="ui-chip ui-chip-ok ui-badge">✓ ${p.best} %</span>` : p.blocks ? `<span class="ui-chip ui-badge">${p.blocks}/9</span>` : "";
        return `<button class="ui-item" data-action="ac-unit" data-unit="${u.id}">
          <span class="ui-ico" style="font-weight:700">${u.n}</span>
          <span class="ui-body"><span class="ui-item-title">${Util.esc(u.title)}</span><span class="ui-xs">${Util.esc(u.grammarLabel)}</span></span>${state}<span class="ui-chev">›</span></button>`;
      };
      return `<section class="ui-screen fade-in">
        <h1 class="ui-h1">Temario</h1>
        <p class="ui-muted ui-small">B2 sólido: 14 unidades, cada una con una situación de reunión. Las 36 lecciones de gramática son las de la sección B1-B2 de British Council, con su ficha contrastada con Cambridge Grammar.</p>
        <h2 class="ui-h2">B2 sólido</h2>
        <div class="ui-list">${B2.UNITS.map(b2row).join("")}</div>
        <details class="ui-card" style="margin-top:16px">
          <summary class="ui-item-title" style="cursor:pointer">Programa anterior (16 unidades, de B2 a C1)</summary>
          <p class="ui-xs" style="margin:8px 0">Tu progreso en este programa se conserva. Lo de C1 será la etapa siguiente, «Hacia C1».</p>
          ${ACAD.STAGES.map((s) => `<h3 class="ui-h2" style="font-size:15px">Etapa ${s.n} · ${Util.esc(s.title)}</h3><div class="ui-list">${s.units.map((id) => oldRow(ACAD.unitById(id))).join("")}</div>`).join("")}
        </details>
      </section>`;
    },

    /* Detalle de una unidad: B2 (camino de lecciones) o del programa anterior (9 bloques). */
    unidad() {
      if (B2.isB2(this.unitId)) {
        const u = B2.unitById(this.unitId), ac = Store.state.academia;
        const wr = ac.writing[u.id], sp = ac.speaking[u.id], lis = ac.listening[u.id];
        const tests = (ac.tests[u.id] || []).map((t) => `${t.pct} % (${t.date})`).join(" · ");
        return `<section class="ui-screen fade-in">
          <button class="ui-btn ui-btn-ghost ui-back" data-action="tab" data-tab="temario">‹ Temario</button>
          ${this.unitHero(u, ac)}
          ${u.ready ? `<p class="ui-small" style="margin-top:12px">${Util.esc(u.goal)}</p>
            <p class="ui-xs">${Util.esc(u.grammarLabel)}</p>
            ${this.path(u, ac, Academia.next())}
            ${tests ? `<p class="ui-xs">Tests: ${Util.esc(tests)}</p>` : ""}`
            : `<div class="ui-card ui-stack ui-gap" style="margin-top:12px"><p class="ui-small">Esta unidad está en preparación. Gramática: ${Util.esc(u.grammarLabel)}.</p><p class="ui-xs">El temario completo está en docs/academia/temario-b2.md.</p></div>`}
          ${lis || wr || sp ? `<h2 class="ui-h2">Lo que has guardado</h2><div class="ui-card ui-stack ui-gap">
            ${lis ? `<p class="ui-small"><b>Listening:</b> ${lis.ok}/${lis.total} (${Util.esc(lis.date)})</p>` : ""}
            ${sp ? `<p class="ui-small"><b>Speaking (autoevaluación, 1–3):</b> gramática y vocabulario ${sp.gv} · discurso ${sp.dm} · pronunciación ${sp.pr} · interacción ${sp.ic}</p>` : ""}
            ${wr ? `<p class="ui-small"><b>Tu texto (${Util.esc(wr.date)}):</b></p><p class="ui-small" lang="en" style="white-space:pre-wrap">${Util.esc(wr.text)}</p>` : ""}
          </div>` : ""}
        </section>`;
      }
      const u = ACAD.unitById(this.unitId) || ACAD.UNITS[0], ac = Store.state.academia, p = ACAD.unitProgress(ac, u.id);
      const L = ACAD.listening(u.listen[0], u.listen[1]);
      const blockBtn = (c, k) => {
        const when = ac.done[ACAD.blockKey(u.id, c.key, k)];
        return `<button class="ui-item" data-action="ac-block" data-unit="${u.id}" data-cls="${c.key}" data-n="${k}">
          <span class="ui-ico">${when ? "✓" : k}</span><span class="ui-body"><span class="ui-item-title">${Util.esc(c.blocks[k - 1].title)}</span><span class="ui-xs">${when ? `Hecho el ${Util.esc(when)}` : Util.esc(c.blocks[k - 1].subtitle)}</span></span><span class="ui-chev">›</span></button>`;
      };
      const tests = (ac.tests[u.id] || []).map((t) => `${t.pct} % (${t.date})`).join(" · ");
      const lis = ac.listening[u.id], wr = ac.writing[u.id], sp = ac.speaking[u.id];
      return `<section class="ui-screen fade-in">
        <button class="ui-btn ui-btn-ghost ui-back" data-action="tab" data-tab="temario">‹ Temario</button>
        <p class="ui-eyebrow">Etapa ${u.stage} · Unidad ${u.n}</p>
        <h1 class="ui-h1">${Util.esc(u.title)}</h1>
        <p class="ui-small">${Util.esc(u.goal)}</p>
        <div class="ui-card ui-stack ui-gap">
          <p class="ui-small"><b>Gramática:</b> ${Util.esc(u.grammarLabel)}</p>
          <p class="ui-small"><b>Funciones:</b> ${Util.esc(u.fnLabel)}</p>
          <p class="ui-small"><b>Listening real:</b> ${Util.esc(L.exam)} · examen de muestra ${L.paperN} · parte ${L.part}</p>
          <p class="ui-xs">${p.blocks} de 9 bloques hechos${p.best != null ? ` · mejor test: ${p.best} %` : ""}</p>
        </div>
        ${ACAD.CLASSES.map((c) => `<h2 class="ui-h2">Clase ${c.key} · ${Util.esc(c.title)}</h2><div class="ui-list">${[1, 2, 3].map((k) => blockBtn(c, k)).join("")}</div>`).join("")}
        <h2 class="ui-h2">Test de la unidad</h2>
        <div class="ui-list">
          <button class="ui-item" data-action="ac-test" data-unit="${u.id}"><span class="ui-ico">📝</span><span class="ui-body"><span class="ui-item-title">${p.passed ? "Repetir el test" : "Hacer el test"} · 15 min</span><span class="ui-xs">${tests ? Util.esc(tests) : `12 preguntas sin pistas · se aprueba con el ${ACAD.PASS} %`}</span></span><span class="ui-chev">›</span></button>
          ${p.needsRefuerzo ? `<button class="ui-item" data-action="ac-refuerzo" data-unit="${u.id}"><span class="ui-ico">🔁</span><span class="ui-body"><span class="ui-item-title">Refuerzo · 15 min</span><span class="ui-xs">Lo que fallaste en el último test</span></span><span class="ui-chev">›</span></button>` : ""}
        </div>
        ${lis || wr || sp ? `<h2 class="ui-h2">Lo que has guardado</h2><div class="ui-card ui-stack ui-gap">
          ${lis ? `<p class="ui-small"><b>Listening:</b> ${lis.ok}/${lis.total} (${Util.esc(lis.date)})</p>` : ""}
          ${sp ? `<p class="ui-small"><b>Speaking (autoevaluación, 1–3):</b> gramática y vocabulario ${sp.gv} · discurso ${sp.dm} · pronunciación ${sp.pr} · interacción ${sp.ic}</p>` : ""}
          ${wr ? `<p class="ui-small"><b>Tu texto (${Util.esc(wr.date)}):</b></p><p class="ui-small" lang="en" style="white-space:pre-wrap">${Util.esc(wr.text)}</p>` : ""}
        </div>` : ""}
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
      return `<section class="ui-screen fade-in">
        <h1 class="ui-h1">Perfil</h1>
        ${account}
        <h2 class="ui-h2">Preferencias</h2>
        <div class="ui-list">
          <label class="ui-item"><span class="ui-body"><span class="ui-item-title">Dilo también en voz alta</span><span class="ui-xs">En las clases, después de escribir o acertar, lo dices una vez</span></span>${sw("hoy-aloud", h.speakAloud)}</label>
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

    /* Avance del programa: unidades, tests, revisiones mensuales, listening y speaking. */
    programa() {
      const ac = Store.state.academia, U = ACAD.UNITS;
      const ps = U.map((u) => ({ u, p: ACAD.unitProgress(ac, u.id) }));
      const passed = ps.filter((x) => x.p.passed).length, blocks = ps.reduce((a, x) => a + x.p.blocks, 0);
      const tile = (v, l) => `<div style="text-align:center"><b style="display:block;font-size:26px;letter-spacing:-.02em">${v}</b><span class="ui-xs">${l}</span></div>`;
      const lis = Object.values(ac.listening), lisOk = lis.reduce((a, r) => a + r.ok, 0), lisT = lis.reduce((a, r) => a + r.total, 0);
      const sp = Object.values(ac.speaking);
      const avg = (k) => (sp.length ? (sp.reduce((a, r) => a + r[k], 0) / sp.length).toFixed(1) : "—");
      const rows = ps.filter((x) => x.p.blocks || x.p.best != null).map(({ u, p }) => `<div class="ui-item" style="display:block"><span class="ui-row ui-between"><span class="ui-item-title">${u.n}. ${Util.esc(u.title)}</span><span class="ui-small">${p.best != null ? `<b class="${p.passed ? "ui-ok" : "ui-ko"}">${p.best} %</b>` : `${p.blocks}/9`}</span></span>
          <span style="display:block;height:6px;border-radius:6px;background:var(--ui-surface-2);margin-top:6px;overflow:hidden"><span style="display:block;height:100%;width:${Math.round((p.blocks / 9) * 100)}%;background:${p.passed ? "var(--ui-ok)" : "var(--ui-accent)"}"></span></span></div>`).join("");
      const monthly = ac.monthly.map((m) => `${m.pct} % (${m.date})`).join(" · ");
      return `<h2 class="ui-h2">Programa</h2>
        <div class="ui-card"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${tile(`${passed}<span class="ui-xs">/16</span>`, "unidades aprobadas")}${tile(`${blocks}<span class="ui-xs">/144</span>`, "bloques hechos")}${tile(lisT ? `${Math.round((lisOk / lisT) * 100)} %` : "—", "listening real")}</div>
          ${monthly ? `<p class="ui-xs" style="margin-top:12px">Revisiones mensuales: ${Util.esc(monthly)}</p>` : `<p class="ui-xs" style="margin-top:12px">La revisión mensual aparece 4 semanas después de empezar, cuando ya hayas aprobado alguna unidad.</p>`}</div>
        ${rows ? `<div class="ui-list ui-gap">${rows}</div>` : ""}
        ${sp.length ? `<div class="ui-card ui-gap"><p class="ui-small"><b>Speaking</b> · tu autoevaluación media (1–3) en ${Util.plural(sp.length, "unidad", "unidades")}</p>
          <p class="ui-xs">Gramática y vocabulario ${avg("gv")} · discurso ${avg("dm")} · pronunciación ${avg("pr")} · interacción ${avg("ic")}</p></div>` : ""}`;
    },

    /* «Progreso»: programa, constancia, vocabulario activo y acierto por tipo. */
    progress() {
      const st = Store.state, today = Util.today(), P = C.Progress;
      const streak = Stats.streak(), weeks = P.weeks(st, today, 8), thisWeek = weeks[weeks.length - 1].days;
      const voc = Stats.vocab(), cats = Stats.byCategory();
      const recurringN = Stats.recurringErrors().length, wordsN = st.custom.length, dueWords = SRS.dueCustomCount();
      const tile = (v, l, cls = "") => `<div style="text-align:center"><b class="${cls}" style="display:block;font-size:26px;letter-spacing:-.02em">${v}</b><span class="ui-xs">${l}</span></div>`;
      const bars = weeks.map((w, i) => `<div style="flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px" title="Semana del ${w.start}: ${w.days} días">
          <span class="ui-xs">${w.days}</span><i style="display:block;width:100%;max-width:22px;border-radius:6px;height:${Math.max(6, Math.round((w.days / 7) * 100))}%;background:${w.days >= 3 ? "var(--ui-ok)" : w.days ? "var(--ui-accent)" : "var(--ui-surface-2)"}"></i>
          <span class="ui-xs">${i === weeks.length - 1 ? "Esta" : `${w.start.slice(8)}/${w.start.slice(5, 7)}`}</span></div>`).join("");
      const arrow = (t) => (t.delta === null ? "" : t.delta >= 3 ? `<span class="ui-ok">▲ ${t.delta}</span>` : t.delta <= -3 ? `<span class="ui-ko">▼ ${-t.delta}</span>` : `<span class="ui-muted">=</span>`);
      const catRows = cats.length ? cats.map((c) => `<div class="ui-item" style="display:block"><span class="ui-row ui-between"><span class="ui-item-title">${Util.esc(c.label)}</span><span class="ui-small"><b>${c.pct} %</b> ${arrow(c.trend)}</span></span>
          <span class="ui-xs">${c.seen} respuestas</span>
          <span style="display:block;height:6px;border-radius:6px;background:var(--ui-surface-2);margin-top:6px;overflow:hidden"><span style="display:block;height:100%;width:${c.pct}%;background:${c.pct >= 80 ? "var(--ui-ok)" : c.pct >= 65 ? "var(--ui-accent)" : "var(--ui-ko)"}"></span></span></div>`).join("")
        : `<div class="ui-item"><span class="ui-body ui-small ui-muted">Cuando respondas ejercicios aparecerá tu acierto por tipo.</span></div>`;
      const last = st.nivel[st.nivel.length - 1];
      const sub = (view, ico, title, desc) => `<button class="ui-item" data-action="tab-go" data-view="${view}"><span class="ui-ico">${ico}</span><span class="ui-body"><span class="ui-item-title">${title}</span><span class="ui-xs">${desc}</span></span><span class="ui-chev">›</span></button>`;
      return `<section class="ui-screen fade-in">
        <h1 class="ui-h1">Progreso</h1>
        ${this.programa()}
        <h2 class="ui-h2">Constancia</h2>
        <div class="ui-card">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${tile(streak.current, streak.current === 1 ? "día de racha" : "días de racha", streak.current ? "ui-accent" : "")}${tile(`${thisWeek}<span class="ui-xs">/4</span>`, "días esta semana", thisWeek >= 3 ? "ui-ok" : "")}${tile(streak.best, "mejor racha")}</div>
          <p class="ui-xs" style="margin-top:14px">Días practicados por semana · tu objetivo: 3–4</p>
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
          ${sub("banco", "📒", "Banco de palabras", `${Util.plural(wordsN, "palabra", "palabras")}${dueWords ? ` · ${dueWords} para repasar` : ""}`)}
        </div>
      </section>`;
    },

    /* Subpáginas de Progreso y Perfil. */
    SUBPAGES: {
      nivel: ["progreso", "Progreso"], errores: ["progreso", "Progreso"], banco: ["progreso", "Progreso"], github: ["perfil", "Perfil"]
    },
    subpage(v) {
      const [backView, backLabel] = this.SUBPAGES[v];
      const r = { nivel: () => this.uiNivel(), errores: () => this.uiErrores(), banco: () => this.uiBanco(),
        github: () => this.uiGithub() }[v]();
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
      const recurring = Stats.recurringErrors(), n = recurring.length ? Academia.errorIds().length : 0;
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
        <p class="ui-xs ui-gap" style="padding:0 4px">El botón te pone ejercicios de la academia sobre estos patrones. Uno queda superado con 3 aciertos seguidos, el último en un día posterior al último fallo.</p>`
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

  };

  /* ------------------------------------------------------------------- App */
  const App = {
    view: "home",

    /* Vista a la que volver tras una acción de ajustes o datos. */
    back() { return ["perfil", "banco", "github", "nivel", "errores"].includes(this.view) ? this.view : "home"; },

    go(view) {
      // Versión nueva lista: se aplica al volver al inicio, nunca a mitad de un ejercicio.
      if (this.updateReady && view === "home") { this.updateReady = false; location.reload(); return; }
      this.view = view; Views.render();
    },

    init() {
      Store.load();
      Nube.load();
      Store.requestPersist();
      this.bind();
      if (Academia.available() && Academia.inRun()) this.view = "clase"; // iOS cerró la app a mitad de un bloque
      Views.render();
      this.registerSW();
      Sync.init();
      Nube.sync();
      Cuenta.init();
    },

    /* ---- Copia de seguridad ---- */
    pendingImport: null,
    backupMsg(text, tone = "ui-muted") {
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
            return this.backupMsg("Copia enviada. Si la guardaste en OneDrive → English20, el tutor del ordenador la encontrará solo.", "ui-ok");
          } catch (e) {
            if (e && e.name === "AbortError") { this.go(this.back()); return this.backupMsg("Envío cancelado: no se ha guardado ninguna copia.", "ui-muted"); }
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
      this.backupMsg("Copia descargada. Guárdala en OneDrive o en el móvil.", "ui-ok");
    },
    async readImport(file) {
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) return this.backupMsg("El archivo es demasiado grande para ser una copia de la app.", "ui-ko");
      try {
        const parsed = C.State.parseFile(await file.text());
        const z = document.getElementById("backup-zone");
        if (!z) return;
        // Archivos que solo AÑADEN (no hace falta confirmar): no tocan el resto del progreso.
        if (parsed.kind === "bank" || parsed.kind === "nivel" || parsed.kind === "plan") {
          const msg = this.applyFile(parsed);
          this.pendingImport = null;
          this.go(this.back());
          return this.backupMsg(msg, "ui-ok");
        }
        const next = parsed.state;
        this.pendingImport = next;
        const cur = C.State.summary(Store.state), inc = C.State.summary(next);
        z.innerHTML = `<div class="ui-note ui-stack" style="margin-top:8px">
          <p>Esto <strong>reemplaza</strong> tu progreso actual por el del archivo.</p>
          <ul class="ui-xs" style="padding-left:16px">
            <li>Ahora: ${Util.plural(cur.sessions, "sesión", "sesiones")} · ${Util.plural(cur.items, "ítem", "ítems")} · ${Util.plural(cur.words, "palabra", "palabras")}</li>
            <li>Archivo: ${Util.plural(inc.sessions, "sesión", "sesiones")} · ${Util.plural(inc.items, "ítem", "ítems")} · ${Util.plural(inc.words, "palabra", "palabras")}</li>
          </ul>
          <div class="ui-row" style="gap:8px"><button data-action="import-yes" class="ui-btn ui-btn-primary ui-btn-small">Reemplazar</button>
          <button data-action="import-no" class="ui-btn ui-btn-ghost">Cancelar</button></div></div>`;
      } catch (err) {
        this.pendingImport = null;
        this.backupMsg(err.message || "No se pudo leer el archivo.", "ui-ko");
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
          case "ac-next": if (Academia.available()) Academia.open(Academia.next()); break;
          case "ac-resume": if (Academia.available()) this.go("clase"); break;
          case "ac-unit": Views.unitId = el.dataset.unit; this.go("unidad"); break;
          case "ac-block": if (Academia.available()) Academia.open({ kind: "clase", unit: el.dataset.unit, cls: el.dataset.cls, n: Number(el.dataset.n) }); break;
          case "ac-lesson": if (Academia.available()) Academia.open({ kind: "leccion", unit: el.dataset.unit, lesson: el.dataset.lesson }); break;
          case "ac-test": if (Academia.available()) Academia.open({ kind: "test", unit: el.dataset.unit }); break;
          case "ac-refuerzo": {
            const p = (B2.isB2(el.dataset.unit) ? B2 : ACAD).unitProgress(Store.state.academia, el.dataset.unit);
            if (Academia.available() && p.last) Academia.open({ kind: "refuerzo", unit: el.dataset.unit, failed: p.last.failed });
            break;
          }
          case "apunte": if (Hoy.available()) this.go("apunte"); break;
          case "drill-errors": if (Academia.available()) Academia.openErrores(); break;
          case "tab": this.go(el.dataset.tab); break;
          case "tab-go": this.go(el.dataset.view); break;
          case "ir-entrada": Cuenta.skipped = false; Cuenta.error = ""; Cuenta.note = ""; this.go("entrada"); break;
          case "cuenta-skip": Cuenta.skipped = true; Cuenta.error = ""; Cuenta.note = ""; this.go("home"); break;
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
              Store.replace(this.pendingImport); this.pendingImport = null;
              this.go(this.back()); this.backupMsg("Progreso importado.", "ui-ok");
            }
            break;
          case "import-no": this.pendingImport = null; this.backupMsg(""); break;
          case "dismiss-recovered": Store.dismissRecovered(); this.go(this.back()); break;
          case "del-word": Content.removeWord(el.dataset.id); this.go(this.back()); break;
          case "reset-ask":
            document.getElementById("reset-zone").innerHTML =
              `<span class="ui-ko" style="display:block">¿Seguro? Se borra todo, también tu banco de palabras${Cuenta.user ? " y el progreso de tu cuenta" : ""}.</span><span class="ui-row" style="gap:8px;margin-top:6px"><button data-action="reset-yes" class="ui-btn ui-btn-secondary ui-btn-small ui-ko">Sí, borrar</button><button data-action="reset-no" class="ui-btn ui-btn-ghost">Cancelar</button></span>`;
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

      root.addEventListener("change", (e) => {
        const el = e.target;
        if (el.dataset.action === "hoy-aloud") { Store.state.hoy.speakAloud = el.checked; Store.save(); }
        if (el.dataset.action === "import-file") this.readImport(el.files && el.files[0]);
      });

      // Al salir se sube el progreso; al volver se sincroniza y se busca versión nueva.
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) Nube.push(true); else if (this.view === "home") Nube.sync();
        if (!document.hidden) { Cuenta.sync(); if (this.swReg) this.swReg.update().catch(() => {}); }
      });
      window.addEventListener("pagehide", () => { Sync.push(true); });

      document.addEventListener("keydown", (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const tag = e.target.tagName;
        const typing = tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT";
        if (this.view === "home" && e.key === "Enter" && !typing && tag !== "BUTTON" && tag !== "SUMMARY") { e.preventDefault(); if (Academia.available()) { if (Academia.inRun()) this.go("clase"); else Academia.open(Academia.next()); } return; }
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
        if (["home", "progreso", "temario", "unidad", "temas"].includes(this.view)) { this.reloading = true; location.reload(); }
        else this.updateReady = true;
      });
      navigator.serviceWorker.register("./sw.js").then((reg) => { this.swReg = reg; }).catch(() => { /* offline opcional */ });
    }
  };

  App.init();
})();
