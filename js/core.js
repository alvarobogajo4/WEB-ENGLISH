/* =============================================================================
 * English 20 Minutes — Núcleo puro (sin DOM)
 * -----------------------------------------------------------------------------
 * Lógica testeable que no toca el DOM ni localStorage:
 *   Util       → fechas, escapado, formato
 *   SRS        → repetición espaciada SM-2 (calidad 0–5 por respuesta)
 *   Errors     → patrones de error recurrentes (aislado / emergente / crítico / superado)
 *   Mastery    → dominio en estrellas (0–5) por destreza o ámbito
 *   Level      → dificultad adaptativa (subir a C1 / consolidar en B2)
 *   Bank       → archivos de vocabulario para añadir al banco (puente con /fluidez-activa)
 *   Nivel      → nivel de expresión (MCER con niveles plus, escala Cambridge) y sus métricas
 *   Streak     → racha diaria
 *   State      → estado inicial, normalización y validación de importaciones
 *   Hedges     → detección de muletillas que restan autoridad
 *   Answer     → corrección offline de lo que escribe el alumno (Skills Lab)
 *   Fix        → corrección con IA de lo que hablas y tus errores como repaso
 *   Gym        → zona del Skills Lab sugerida para hoy
 *   Plan       → plan del día de /plan-del-dia (consejos, temas y ejercicios nuevos)
 * Se expone en window.E20_CORE (navegador) y en module.exports (tests con Node).
 * ========================================================================== */
(function (root) {
  "use strict";

  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const isDate = (v) => typeof v === "string" && DATE_RE.test(v);

  /* ------------------------------------------------------------------ Util */
  const Util = {
    today(d = new Date()) {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    },
    addDays(date, n) {
      const [y, m, d] = date.split("-").map(Number);
      const t = new Date(Date.UTC(y, m - 1, d + n));
      return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}-${String(t.getUTCDate()).padStart(2, "0")}`;
    },
    daysBetween(a, b) {
      const pa = a.split("-").map(Number), pb = b.split("-").map(Number);
      return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000);
    },
    shuffle(arr, rnd = Math.random) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    esc(s) {
      return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    },
    mmss(sec) {
      const s = Math.max(0, Math.abs(sec));
      return `${sec < 0 ? "+" : ""}${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    },
    pct(ok, total) { return total ? Math.round((ok / total) * 100) : null; },
    escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); },
    words(t) { return t.trim() ? t.trim().split(/\s+/).length : 0; },
    plural(n, one, many) { return `${n} ${n === 1 ? one : many}`; }
  };

  /* ------------------------------------------------------------------- SRS */
  /* SM-2 (SuperMemo 2), adaptado de github.com/m98/fluent (MIT).
   * Cada respuesta se puntúa con una calidad de 0 a 5:
   *   5 perfecto · 4 correcto · 3 correcto con dudas · 2 fallo pero lo reconoces · 1 fallo · 0 en blanco
   * Registro por ítem: { ef, reps, interval, due, seen, correct, lapses, lastSeen }.
   *   ef        factor de facilidad (≥ 1,3): cuánto crece el intervalo tras cada acierto
   *   reps      aciertos seguidos en su fecha de repaso
   *   interval  días hasta el siguiente repaso (0 = hoy mismo)
   *   due       fecha del siguiente repaso (YYYY-MM-DD)
   * Secuencia típica de aciertos: 1 → 6 → 15 → 38 días… (con tope de MAX_INTERVAL). */
  const SRS = {
    EF0: 2.5,
    EF_MIN: 1.3,
    MAX_INTERVAL: 180,
    MASTERED_REPS: 3, // dominado = 3 repasos espaciados acertados seguidos (intervalo ≥ 15 días)
    LEGACY_INTERVAL: { 1: 0, 2: 1, 3: 3, 4: 7, 5: 16 }, // cajas Leitner de la versión 2

    blank() { return { ef: SRS.EF0, reps: 0, interval: 0, due: null, seen: 0, correct: 0, lapses: 0, lastSeen: null }; },

    /* Convierte un registro Leitner { box, seen, correct, lastSeen } a SM-2 sin perder el calendario. */
    fromLegacy(r) {
      const box = Math.min(5, Math.max(1, Math.round(Number(r.box)) || 1));
      const interval = SRS.LEGACY_INTERVAL[box];
      const lastSeen = typeof r.lastSeen === "string" && DATE_RE.test(r.lastSeen) ? r.lastSeen : null;
      return {
        ...SRS.blank(),
        reps: box - 1,
        interval,
        due: lastSeen ? Util.addDays(lastSeen, interval) : null,
        seen: Math.max(0, Number(r.seen) || 0),
        correct: Math.max(0, Number(r.correct) || 0),
        lastSeen
      };
    },

    /* true/false se aceptan por comodidad: acierto = 4, fallo = 1. */
    quality(q) {
      if (q === true) return 4;
      if (q === false) return 1;
      const n = Math.round(Number(q));
      return Number.isFinite(n) ? Math.min(5, Math.max(0, n)) : 1;
    },
    isCorrect(q) { return SRS.quality(q) >= 3; },

    isDue(rec, today) { return !rec || !rec.due || rec.due <= today; },
    isMastered(rec) { return !!rec && rec.reps >= SRS.MASTERED_REPS; },

    nextEf(ef, q) { return Math.max(SRS.EF_MIN, Math.round((ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))) * 100) / 100); },

    /* Nuevo registro tras una respuesta. Solo avanza el calendario si el repaso tocaba:
     * acertar un ítem antes de tiempo (2.ª sesión del día, refuerzos) suma al historial
     * pero no adelanta el calendario ni infla "dominados". Un fallo siempre reinicia. */
    nextRecord(rec, q, today) {
      q = SRS.quality(q);
      const r = { ...SRS.blank(), ...(rec || {}) };
      const due = SRS.isDue(r, today);
      r.seen += 1;
      if (q >= 3) {
        r.correct += 1;
        if (due) {
          r.interval = r.reps === 0 ? 1 : r.reps === 1 ? 6 : Math.min(SRS.MAX_INTERVAL, Math.round(Math.max(1, r.interval) * r.ef));
          r.reps += 1;
          r.ef = SRS.nextEf(r.ef, q);
          r.lastSeen = today;
          r.due = Util.addDays(today, r.interval);
        }
      } else {
        r.reps = 0;
        r.interval = 0;
        r.lapses += 1;
        r.ef = SRS.nextEf(r.ef, q);
        r.lastSeen = today;
        r.due = today;
      }
      return r;
    },

    /* Elige n ítems, por este orden:
     *   1. repasos pendientes de días anteriores (máx. 60 %), los más atrasados y difíciles primero,
     *   2. nuevos,
     *   3. el resto de pendientes, incluidos los fallados HOY (intervalo 0):
     *      vuelven en la siguiente sesión del día solo si no hay nada nuevo, para que
     *      un ítem fallado no acapare un bloque de 1–2 huecos (retos, audios),
     *   4. si !onlyDue, relleno con los no pendientes cuyo repaso está más cerca.
     * prefer(it) → true marca ítems prioritarios (p. ej. de un patrón de error activo):
     * dentro de cada grupo van primero. */
    pickFrom(list, n, items, today, onlyDue = false, rnd = Math.random, prefer = null) {
      if (n <= 0 || !list.length) return [];
      const pf = (it) => (prefer && prefer(it) ? 0 : 1);
      const due = [], dueToday = [], fresh = [], rest = [];
      for (const it of list) {
        const rec = items[it.id];
        if (!rec) fresh.push(it);
        else if (!SRS.isDue(rec, today)) rest.push(it);
        else if (rec.lastSeen === today) dueToday.push(it);
        else due.push(it);
      }
      const dueOf = (it) => items[it.id].due || "";
      const byDue = (a, b) => (dueOf(a) < dueOf(b) ? -1 : dueOf(a) > dueOf(b) ? 1 : 0);
      due.sort((a, b) => pf(a) - pf(b) || byDue(a, b) || items[a.id].ef - items[b.id].ef);
      const freshSorted = Util.shuffle(fresh, rnd).sort((a, b) => pf(a) - pf(b));
      const maxDue = Math.max(1, Math.ceil(n * 0.6));
      const picked = due.slice(0, maxDue);
      for (const it of freshSorted) { if (picked.length >= n) break; picked.push(it); }
      for (const it of [...due.slice(maxDue), ...dueToday]) { if (picked.length >= n) break; picked.push(it); }
      if (!onlyDue) {
        rest.sort((a, b) => pf(a) - pf(b) || byDue(a, b));
        for (const it of rest) { if (picked.length >= n) break; picked.push(it); }
      }
      return picked.slice(0, n);
    }
  };

  /* ---------------------------------------------------------------- Errors */
  /* Patrones de error (idea de mistakes-db de m98/fluent). Cada ítem pertenece a un
   * patrón (regla gramatical, tipo de trampa, función conversacional…). Por patrón:
   *   { label, n: fallos totales, ok: aciertos, run: aciertos seguidos desde el último fallo,
   *     last: último fallo, dates: fechas de los últimos fallos, examples: [{ id, given, expected, date }] }
   * Estado (con los fallos de los últimos WINDOW días):
   *   1 fallo → aislado (puede ser un despiste) · 2–3 → emergente · 4+ → crítico
   *   ≥ 2 fallos en total y RESOLVED_RUN aciertos seguidos, el último en un día posterior
   *   al último fallo → superado. */
  const Errors = {
    WINDOW: 30,
    MAX_DATES: 10,
    MAX_EXAMPLES: 3,
    RESOLVED_RUN: 3,
    ACTIVE: ["critical", "emerging"],

    /* Devuelve un objeto de errores nuevo (no muta el recibido). */
    record(errors, key, label, ok, today, example = null) {
      const prev = errors[key];
      if (ok && !prev) return errors; // acertar en un patrón sin fallos no aporta nada: no se guarda
      const p = prev
        ? { ...prev, dates: prev.dates.slice(), examples: prev.examples.slice() }
        : { label, n: 0, ok: 0, run: 0, last: null, lastOk: null, dates: [], examples: [] };
      if (label) p.label = label;
      if (ok) { p.ok += 1; p.run += 1; p.lastOk = today; }
      else {
        p.n += 1; p.run = 0; p.last = today;
        p.dates = [...p.dates, today].slice(-Errors.MAX_DATES);
        if (example) {
          const ex = { id: String(example.id || ""), given: String(example.given || ""), expected: String(example.expected || ""), date: today };
          p.examples = [ex, ...p.examples.filter((e) => e.id !== ex.id)].slice(0, Errors.MAX_EXAMPLES);
        }
      }
      return { ...errors, [key]: p };
    },

    active(p, today) { return p.dates.filter((d) => Util.daysBetween(d, today) <= Errors.WINDOW).length; },

    status(p, today) {
      if (!p || !p.n) return null;
      // Superado: racha de aciertos que termina otro día distinto al del último fallo
      // (acertar justo después de fallar, en la misma sentada, no demuestra retención).
      if (p.n >= 2 && p.run >= Errors.RESOLVED_RUN && p.lastOk && (!p.last || p.lastOk > p.last)) return "resolved";
      const a = Errors.active(p, today);
      if (a >= 4) return "critical";
      if (a >= 2) return "emerging";
      if (a === 1) return "isolated";
      return null;
    },

    statuses(errors, today) {
      const out = {};
      for (const [k, p] of Object.entries(errors)) out[k] = Errors.status(p, today);
      return out;
    },

    /* Patrones activos (críticos y emergentes), los peores primero. */
    ranked(errors, today) {
      const rank = { critical: 0, emerging: 1 };
      return Object.entries(errors)
        .map(([key, p]) => ({ key, p, status: Errors.status(p, today), active: Errors.active(p, today) }))
        .filter((x) => Errors.ACTIVE.includes(x.status))
        .sort((a, b) => rank[a.status] - rank[b.status] || b.active - a.active || ((b.p.last || "") > (a.p.last || "") ? 1 : (b.p.last || "") < (a.p.last || "") ? -1 : 0));
    },

    /* Cambios entre dos fotos de estados: lo superado y lo que empeora. */
    diff(before, after) {
      const sev = { critical: 2, emerging: 1 };
      const resolved = [], worse = [];
      for (const [k, st] of Object.entries(after)) {
        const b = before[k] || null;
        if (st === "resolved" && Errors.ACTIVE.includes(b)) resolved.push(k);
        else if (sev[st] && sev[st] > (sev[b] || 0)) worse.push(k);
      }
      return { resolved, worse };
    }
  };

  /* --------------------------------------------------------------- Mastery */
  /* Dominio de 0 a 5 estrellas (escala de m98/fluent) a partir de la precisión,
   * con un tope por cobertura para que acertar pocas preguntas fáciles no dé 5★:
   *   precisión ≥ 90 % → 5 · ≥ 80 → 4 · ≥ 65 → 3 · ≥ 50 → 2 · ≥ 30 → 1 · resto 0
   *   5★ exige ≥ 50 % del contenido dominado y 4★ exige ≥ 25 %.
   * Con menos de MIN_ANSWERS respuestas devuelve null (aún sin datos). */
  const Mastery = {
    MIN_ANSWERS: 5,
    stars({ ok, total, mastered = 0, size = 0 }) {
      if (!total || total < Mastery.MIN_ANSWERS) return null;
      const acc = ok / total;
      let s = acc >= 0.9 ? 5 : acc >= 0.8 ? 4 : acc >= 0.65 ? 3 : acc >= 0.5 ? 2 : acc >= 0.3 ? 1 : 0;
      const cov = size ? mastered / size : 0;
      if (s === 5 && cov < 0.5) s = 4;
      if (s >= 4 && cov < 0.25) s = 3;
      return s;
    }
  };

  /* ----------------------------------------------------------------- Level */
  /* Dificultad adaptativa. Con preguntas de opción múltiple la zona útil es 70–85 %:
   * por encima, sube de nivel; muy por debajo, consolida antes de seguir. */
  const Level = {
    UP_PCT: 85, UP_SESSIONS: 5,
    DOWN_PCT: 60, DOWN_SESSIONS: 3,
    sessionPct(ses) {
      let ok = 0, tot = 0;
      Object.values(ses.score || {}).forEach((r) => { ok += r.ok; tot += r.total; });
      return Util.pct(ok, tot);
    },
    /* "up" (B2 → C1), "down" (C1 → B2) o null. */
    advice(sessions, level) {
      const mine = sessions.filter((s) => s.level === level);
      if (level === "b2") {
        const last = mine.slice(-Level.UP_SESSIONS);
        return last.length >= Level.UP_SESSIONS && last.every((s) => (Level.sessionPct(s) || 0) >= Level.UP_PCT) ? "up" : null;
      }
      if (level === "c1") {
        const last = mine.slice(-Level.DOWN_SESSIONS);
        return last.length >= Level.DOWN_SESSIONS && last.every((s) => (Level.sessionPct(s) ?? 100) < Level.DOWN_PCT) ? "down" : null;
      }
      return null;
    }
  };

  /* ---------------------------------------------------------------- Streak */
  const Streak = {
    view(st, today) {
      if (!st.lastDate) return { current: 0, best: st.best || 0, doneToday: false };
      const gap = Util.daysBetween(st.lastDate, today);
      return { current: gap <= 1 ? st.current : 0, best: st.best || 0, doneToday: gap === 0 };
    },
    /* Devuelve la racha tras completar una sesión hoy. */
    register(st, today) {
      if (st.lastDate === today) return { ...st };
      const gap = st.lastDate ? Util.daysBetween(st.lastDate, today) : null;
      const current = gap === 1 ? st.current + 1 : 1;
      return { current, best: Math.max(st.best || 0, current), lastDate: today };
    }
  };

  /* ----------------------------------------------------------------- State */
  const nonNeg = (v) => Math.max(0, Math.round(Number(v)) || 0);
  const str = (v, max = 300) => (typeof v === "string" ? v.slice(0, max) : "");

  const State = {
    VERSION: 8,
    VOICES: ["en-GB", "en-US", "en-AU"],
    fresh() {
      return {
        version: 8,
        streak: { current: 0, best: 0, lastDate: null },
        items: {},       // id → registro SM-2 (ver SRS)
        errors: {},      // patrón → registro de errores (ver Errors)
        sessions: [],    // { date, ts, level, score: { block: { ok, total } } }
        custom: [],      // banco personal: { id, en, es, example, created }
        nivel: [],       // chequeos de expresión (ver Nivel), del más antiguo al más reciente
        fluidez: null,   // último resumen de /fluidez-activa (ver Bank.summary)
        delivery: [],    // métricas de los retos hablados: { date, secs, words, wpm, fillers, authority, social }
        productions: [], // texto de los últimos retos (para el feedback del tutor): ver normalizeProduction
        gym: { last: {} }, // Skills Lab: última fecha en que se entrenó cada zona { zoneId: "YYYY-MM-DD" }
        plan: null,        // último plan del día de /plan-del-dia: { fecha, tips, topics }
        personal: [],      // ejercicios personalizados de los planes (zona «Para ti»), ver Plan
        fixes: [],         // tus errores corregidos por la IA, convertidos en repaso (ver Fix)
        hoy: { learned: {}, sessions: [], speakAloud: false, notes: [], used: {}, logs: [], focus: "mix", topicLast: {} },
        academia: State.blankAcademia(), // programa guiado (js/academia.js): ver normalizeAcademia
        daily: {},         // aciertos por día y tipo de ejercicio: { "AAAA-MM-DD": { grammar: [aciertos, total], … } } (ver Progress) // sesión de 30 min y apunte rápido (js/sesion30.js)
        settings: { tts: true, voice: "en-GB", level: "b2", lastExport: null, produceFirst: true, synced: [] }
      };
    },

    /* Registro SM-2 válido a partir de lo leído; migra los registros Leitner (v2). */
    normalizeItem(r) {
      if (!("reps" in r) && "box" in r) return SRS.fromLegacy(r);
      const ef = Number(r.ef);
      return {
        ef: Number.isFinite(ef) ? Math.min(5, Math.max(SRS.EF_MIN, ef)) : SRS.EF0,
        reps: nonNeg(r.reps),
        interval: Math.min(SRS.MAX_INTERVAL, nonNeg(r.interval)),
        due: isDate(r.due) ? r.due : null,
        seen: nonNeg(r.seen),
        correct: nonNeg(r.correct),
        lapses: nonNeg(r.lapses),
        lastSeen: isDate(r.lastSeen) ? r.lastSeen : null
      };
    },

    MAX_DELIVERY: 60,
    normalizeDelivery(d) {
      if (!isDate(d.date)) return null;
      return { date: d.date, secs: nonNeg(d.secs), words: nonNeg(d.words), wpm: nonNeg(d.wpm), fillers: nonNeg(d.fillers), authority: nonNeg(d.authority), social: !!d.social };
    },

    MAX_PRODUCTIONS: 30,
    /* Respuesta a un reto: { date, id, scenario, brief, text, spoken, secs, wpm, score, social, reviewed, rounds }
     * text/secs/wpm son de la versión final; rounds = wpm de cada ronda del 4/3/2 (0 = escrita). */
    normalizeProduction(p) {
      if (!isObj(p) || !isDate(p.date) || typeof p.text !== "string" || !p.text.trim()) return null;
      return {
        date: p.date, id: str(p.id, 40), scenario: str(p.scenario, 60), brief: str(p.brief, 400),
        text: str(p.text, 2000), spoken: !!p.spoken, secs: nonNeg(p.secs), wpm: nonNeg(p.wpm),
        score: Math.min(100, nonNeg(p.score)), social: !!p.social, reviewed: !!p.reviewed,
        rounds: Array.isArray(p.rounds) ? p.rounds.slice(0, 3).map(nonNeg) : []
      };
    },

    /* Ajustes válidos: un valor desconocido (p. ej. de una copia manipulada) vuelve al valor por defecto. */
    normalizeSettings(s) {
      const base = State.fresh().settings;
      if (!isObj(s)) return base;
      return {
        tts: typeof s.tts === "boolean" ? s.tts : base.tts,
        voice: State.VOICES.includes(s.voice) ? s.voice : base.voice,
        level: s.level === "b2" || s.level === "c1" ? s.level : base.level,
        lastExport: isDate(s.lastExport) ? s.lastExport : null,
        produceFirst: typeof s.produceFirst === "boolean" ? s.produceFirst : base.produceFirst,
        synced: Array.isArray(s.synced) ? s.synced.filter((x) => typeof x === "string").slice(-100) : []
      };
    },

    /* Sesión de 30 minutos: chunks aprendidos (id → fecha), resumen de cada sesión
     * { date, total, ok, first, secs } y el ajuste «Dilo también en voz alta». */
    MAX_HOY_SESSIONS: 400,
    MAX_NOTES: 300,
    MAX_LOGS: 400,
    WHERE: ["clase", "reunion", "otra"],
    FOCUS: ["mix", "grammar", "connectors", "phrasal", "uoe"],
    /* Apunte rápido (tras una clase o reunión):
     *   notes: lo que quisiste decir y no te salió { id: "N-…", date, where, es, en } (en vacío = pendiente)
     *   used:  chunk → fechas en que lo usaste de verdad
     *   logs:  un resumen por apunte { date, where, used, notes, words } */
    normalizeNote(n) {
      if (!isObj(n) || typeof n.id !== "string" || !/^N-[a-z0-9]{1,20}$/.test(n.id) || !isDate(n.date)) return null;
      const es = str(n.es, 200).trim(), en = str(n.en, 200).trim();
      if (!es && !en) return null;
      return { id: n.id, date: n.date, where: State.WHERE.includes(n.where) ? n.where : "otra", es, en };
    },
    normalizeHoy(h) {
      const out = { learned: {}, sessions: [], speakAloud: false, notes: [], used: {}, logs: [], focus: "mix", topicLast: {} };
      if (!isObj(h)) return out;
      // Foco de la sesión diaria y última tanda de cada tema de «Practica por tema».
      if (State.FOCUS.includes(h.focus)) out.focus = h.focus;
      if (isObj(h.topicLast)) {
        for (const [k, d] of Object.entries(h.topicLast)) if (/^[a-z][a-z0-9:_-]{0,40}$/.test(k) && isDate(d)) out.topicLast[k] = d;
      }
      if (Array.isArray(h.notes)) out.notes = h.notes.map(State.normalizeNote).filter(Boolean).slice(-State.MAX_NOTES);
      if (isObj(h.used)) {
        for (const [id, ds] of Object.entries(h.used)) {
          if (!/^[A-Za-z0-9_-]{1,40}$/.test(id) || !Array.isArray(ds)) continue;
          const dates = [...new Set(ds.filter(isDate))].sort().slice(-20);
          if (dates.length) out.used[id] = dates;
        }
      }
      if (Array.isArray(h.logs)) {
        out.logs = h.logs.filter((x) => isObj(x) && isDate(x.date))
          .map((x) => ({ date: x.date, where: State.WHERE.includes(x.where) ? x.where : "otra", used: nonNeg(x.used), notes: nonNeg(x.notes), words: nonNeg(x.words) }))
          .slice(-State.MAX_LOGS);
      }
      if (isObj(h.learned)) {
        for (const [id, d] of Object.entries(h.learned)) if (/^[A-Za-z0-9_-]{1,40}$/.test(id) && isDate(d)) out.learned[id] = d;
      }
      if (Array.isArray(h.sessions)) {
        out.sessions = h.sessions.filter((x) => isObj(x) && isDate(x.date))
          .map((x) => ({ date: x.date, total: nonNeg(x.total), ok: nonNeg(x.ok), first: nonNeg(x.first), secs: nonNeg(x.secs) }))
          .slice(-State.MAX_HOY_SESSIONS);
      }
      out.speakAloud = h.speakAloud === true;
      return out;
    },

    /* Academia: bloques hechos ("u01.A.2" → fecha), tests por unidad, refuerzos, revisiones
     * mensuales, reenganche, listening real por unidad, último texto escrito y autoevaluación
     * del speaking. Solo se guarda lo necesario para guiarte y medir el progreso. */
    blankAcademia() { return { start: null, done: {}, tests: {}, refuerzo: {}, monthly: [], reengage: null, listening: {}, writing: {}, speaking: {} }; },
    normalizeAcademia(a) {
      const out = State.blankAcademia();
      if (!isObj(a)) return out;
      const UNIT = /^u(0[1-9]|1[0-6])$/, KEY = /^u(0[1-9]|1[0-6])\.[ABC]\.[1-3]$/;
      const pct = (v) => Math.min(100, nonNeg(v));
      if (isDate(a.start)) out.start = a.start;
      if (isDate(a.reengage)) out.reengage = a.reengage;
      if (isObj(a.done)) for (const [k, d] of Object.entries(a.done)) if (KEY.test(k) && isDate(d)) out.done[k] = d;
      if (isObj(a.tests)) for (const [u, list] of Object.entries(a.tests)) {
        if (!UNIT.test(u) || !Array.isArray(list)) continue;
        const l = list.filter((t) => isObj(t) && isDate(t.date)).map((t) => ({ date: t.date, pct: pct(t.pct), ...(t.ref === true ? { ref: true } : {}), failed: Array.isArray(t.failed) ? t.failed.filter((x) => typeof x === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(x)).slice(0, 20) : [] })).slice(-10);
        if (l.length) out.tests[u] = l;
      }
      if (isObj(a.refuerzo)) for (const [u, d] of Object.entries(a.refuerzo)) if (UNIT.test(u) && isDate(d)) out.refuerzo[u] = d;
      if (Array.isArray(a.monthly)) out.monthly = a.monthly.filter((m) => isObj(m) && isDate(m.date)).map((m) => ({ date: m.date, pct: pct(m.pct) })).slice(-24);
      if (isObj(a.listening)) for (const [u, r] of Object.entries(a.listening)) {
        if (UNIT.test(u) && isObj(r) && isDate(r.date)) out.listening[u] = { date: r.date, ok: nonNeg(r.ok), total: nonNeg(r.total) };
      }
      if (isObj(a.writing)) for (const [u, w] of Object.entries(a.writing)) {
        if (UNIT.test(u) && isObj(w) && isDate(w.date) && typeof w.text === "string" && w.text.trim()) out.writing[u] = { date: w.date, text: str(w.text, 1500) };
      }
      if (isObj(a.speaking)) for (const [u, sp] of Object.entries(a.speaking)) {
        if (!UNIT.test(u) || !isObj(sp) || !isDate(sp.date)) continue;
        const c = (v) => Math.min(3, Math.max(1, Math.round(Number(v) || 1)));
        out.speaking[u] = { date: sp.date, gv: c(sp.gv), dm: c(sp.dm), pr: c(sp.pr), ic: c(sp.ic) };
      }
      return out;
    },

    normalizeGym(g) {
      const last = {};
      if (isObj(g) && isObj(g.last)) {
        for (const [k, d] of Object.entries(g.last)) if (/^[a-z][a-zA-Z0-9_-]{0,29}$/.test(k) && isDate(d)) last[k] = d;
      }
      return { last };
    },

    normalizeError(p) {
      return {
        label: str(p.label, 120),
        n: nonNeg(p.n),
        ok: nonNeg(p.ok),
        run: nonNeg(p.run),
        last: isDate(p.last) ? p.last : null,
        lastOk: isDate(p.lastOk) ? p.lastOk : null,
        dates: Array.isArray(p.dates) ? p.dates.filter(isDate).slice(-Errors.MAX_DATES) : [],
        examples: Array.isArray(p.examples)
          ? p.examples.filter(isObj).slice(0, Errors.MAX_EXAMPLES).map((e) => ({ id: str(e.id, 40), given: str(e.given), expected: str(e.expected), date: isDate(e.date) ? e.date : null }))
          : []
      };
    },

    /* Mezcla un estado leído (de localStorage o de un archivo) con el estado
     * inicial, descartando piezas con forma incorrecta en vez de fallar. */
    normalize(parsed) {
      if (!isObj(parsed)) throw new Error("El progreso no tiene el formato esperado.");
      const base = State.fresh();
      const items = {};
      if (isObj(parsed.items)) {
        for (const [id, r] of Object.entries(parsed.items)) if (isObj(r)) items[id] = State.normalizeItem(r);
      }
      const errors = {};
      if (isObj(parsed.errors)) {
        for (const [k, p] of Object.entries(parsed.errors)) if (isObj(p)) errors[k] = State.normalizeError(p);
      }
      const st = isObj(parsed.streak) ? parsed.streak : {};
      return {
        ...base,
        version: 8,
        gym: State.normalizeGym(parsed.gym),
        hoy: State.normalizeHoy(parsed.hoy),
        academia: State.normalizeAcademia(parsed.academia),
        daily: Progress.normalizeDaily(parsed.daily),
        plan: Plan.normalizeStored(parsed.plan),
        personal: Array.isArray(parsed.personal) ? parsed.personal.map((it) => Plan.cleanItem(it)).filter(Boolean).slice(-Plan.MAX_ITEMS) : [],
        fixes: Array.isArray(parsed.fixes) ? parsed.fixes.map(Fix.clean).filter(Boolean).slice(-Fix.MAX) : [],
        errors,
        nivel: Array.isArray(parsed.nivel) ? Nivel.merge([], parsed.nivel.map(Nivel.tryNormalize).filter(Boolean)) : [],
        fluidez: Bank.summary(parsed.fluidez),
        delivery: Array.isArray(parsed.delivery) ? parsed.delivery.filter(isObj).map(State.normalizeDelivery).filter(Boolean).slice(-State.MAX_DELIVERY) : [],
        productions: Array.isArray(parsed.productions) ? parsed.productions.map(State.normalizeProduction).filter(Boolean).slice(-State.MAX_PRODUCTIONS) : [],
        streak: {
          current: Math.max(0, Number(st.current) || 0),
          best: Math.max(0, Number(st.best) || 0),
          lastDate: typeof st.lastDate === "string" && DATE_RE.test(st.lastDate) ? st.lastDate : null
        },
        settings: State.normalizeSettings(parsed.settings),
        items,
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions.filter((s) => isObj(s) && isObj(s.score)) : [],
        custom: Array.isArray(parsed.custom)
          ? parsed.custom.filter((w) => isObj(w) && typeof w.id === "string" && typeof w.en === "string" && typeof w.es === "string")
          : []
      };
    },

    /* Archivo de copia de seguridad: { app, exportedAt, state }. */
    toExport(state, now = new Date()) {
      return { app: "english-20-minutes", format: 1, exportedAt: now.toISOString(), state };
    },

    /* Acepta el archivo exportado (o un estado "pelado") y devuelve un estado normalizado. */
    fromImport(text) {
      let data;
      try { data = JSON.parse(text); } catch (_) { throw new Error("El archivo no es un JSON válido."); }
      const raw = isObj(data) && data.app === "english-20-minutes" ? data.state : data;
      if (!isObj(raw) || !(isObj(raw.items) || Array.isArray(raw.sessions) || Array.isArray(raw.custom))) {
        throw new Error("El archivo no parece una copia de English 20 Minutes.");
      }
      return State.normalize(raw);
    },

    /* Lee cualquier archivo de la app y dice qué es:
     *   { kind: "bank", words }  → palabras para AÑADIR al banco (p. ej. desde /fluidez-activa)
     *   { kind: "nivel", entries } → chequeos de nivel para AÑADIR al historial (/chequeo-nivel)
     *   { kind: "state", state } → copia de seguridad completa (REEMPLAZA el progreso) */
    parseFile(text) {
      let data;
      try { data = JSON.parse(text); } catch (_) { throw new Error("El archivo no es un JSON válido."); }
      if (isObj(data) && data.app === "english-20-minutes" && data.kind === Bank.KIND) return { kind: "bank", words: Bank.parse(data), fluidez: Bank.summary(data.fluidez) };
      if (isObj(data) && data.app === "english-20-minutes" && data.kind === Nivel.KIND) return { kind: "nivel", entries: Nivel.parse(data) };
      if (isObj(data) && data.app === "english-20-minutes" && data.kind === Plan.KIND) return { kind: "plan", plan: Plan.parse(data) };
      return { kind: "state", state: State.fromImport(text) };
    },

    summary(state) {
      return {
        streak: state.streak.best || 0,
        sessions: state.sessions.length,
        words: state.custom.length,
        items: Object.keys(state.items).length
      };
    }
  };

  /* ------------------------------------------------------------------ Bank */
  /* Archivo de palabras para añadir al banco personal sin tocar el resto del progreso.
   * Lo genera scripts/fluidez.js (skill /fluidez-activa) y lo importa la app:
   *   { app: "english-20-minutes", format: 1, kind: "bank", exportedAt, words: [{ en, es, example }] } */
  const Bank = {
    KIND: "bank",
    MAX_WORDS: 500,
    clean(w) {
      if (!isObj(w)) return null;
      const en = str(w.en, 80).trim(), es = str(w.es, 80).trim();
      return en && es ? { en, es, example: str(w.example, 160).trim() } : null;
    },
    /* fluidez (opcional): resumen de /fluidez-activa para los indicadores de «Tu nivel». */
    toFile(words, now = new Date(), fluidez = null) {
      const out = { app: "english-20-minutes", format: 1, kind: Bank.KIND, exportedAt: now.toISOString(), words: words.map(Bank.clean).filter(Boolean) };
      if (fluidez) out.fluidez = fluidez;
      return out;
    },
    parse(data) {
      if (!isObj(data) || !Array.isArray(data.words)) throw new Error("El archivo de vocabulario no tiene palabras.");
      const words = data.words.slice(0, Bank.MAX_WORDS).map(Bank.clean).filter(Boolean);
      if (!words.length && !Bank.summary(data.fluidez)) throw new Error("El archivo de vocabulario no tiene palabras válidas.");
      return words;
    },
    /* Resumen de fluidez: { fecha, activos, enUso, sesiones, espontaneoPct, criterios: { interaccion, adaptacion, fluidez } (1–5) }. */
    summary(f) {
      if (!isObj(f) || !isDate(f.fecha)) return null;
      const crit = {};
      if (isObj(f.criterios)) for (const k of ["interaccion", "adaptacion", "fluidez"]) {
        const v = Number(f.criterios[k]);
        if (Number.isFinite(v) && v >= 1 && v <= 5) crit[k] = Math.round(v * 10) / 10;
      }
      return { fecha: f.fecha, activos: nonNeg(f.activos), enUso: nonNeg(f.enUso), sesiones: nonNeg(f.sesiones), espontaneoPct: Math.min(100, nonNeg(f.espontaneoPct)), criterios: crit };
    },
    /* Añade al banco las palabras que no estén ya (sin distinguir mayúsculas). */
    merge(custom, words, today, idBase = Date.now().toString(36)) {
      const have = new Set(custom.map((w) => w.en.toLowerCase()));
      const out = custom.slice();
      let added = 0;
      for (const w of words) {
        const k = w.en.toLowerCase();
        if (have.has(k)) continue;
        have.add(k);
        out.push({ id: `U-${idBase}${added.toString(36)}`, en: w.en, es: w.es, example: w.example || "", created: today });
        added++;
      }
      return { custom: out, added, skipped: words.length - added };
    }
  };

  /* ----------------------------------------------------------------- Nivel */
  /* Nivel de EXPRESIÓN (no de examen). Escala MCER con niveles plus (volumen
   * complementario 2020), situada en la Cambridge English Scale para tener una
   * referencia conocida. Se evalúan 6 criterios (aspectos cualitativos del MCER
   * + adaptación de registro) y un mapa de situaciones. Lo usan:
   *   - /chequeo-nivel (Claude Code) → scripts/nivel.js → archivo kind "nivel"
   *   - la app (tarjeta «Tu nivel de expresión»), que importa ese archivo.
   * Chequeo normalizado:
   *   { fecha, modo, global: { nivel, puntos }, criterios: { rango: { nivel, evidencia }, … },
   *     situaciones: { clave: nivel }, fuertes: [{ texto, evidencia }],
   *     debiles: [{ texto, evidencia, accion }], foco: { criterio, situacion },
   *     metricas: { … }, variantes: [ … ] } */
  const Nivel = {
    KIND: "nivel",
    MAX_HISTORY: 36,
    LEVELS: ["A2", "A2+", "B1", "B1+", "B2", "B2+", "C1", "C1+", "C2"],
    SCORE: { "A2": 125, "A2+": 135, "B1": 145, "B1+": 155, "B2": 165, "B2+": 175, "C1": 185, "C1+": 195, "C2": 205 },
    GOAL: "B2+",
    CRITERIA: {
      rango:       "Rango",
      correccion:  "Corrección",
      fluidez:     "Fluidez",
      interaccion: "Interacción",
      coherencia:  "Coherencia",
      adaptacion:  "Adaptación"
    },
    /* Si hay empate entre los más débiles, manda lo más ligado a expresarse. */
    FOCUS_ORDER: ["interaccion", "fluidez", "adaptacion", "rango", "coherencia", "correccion"],
    SITUATIONS: {
      "mark-1a1":   "1:1 con Mark",
      "reuniones":  "Reuniones: intervenir y discrepar",
      "presentar":  "Presentar",
      "datos":      "Explicar datos a no expertos",
      "small-talk": "Small talk con compañeros",
      "social":     "Conversación social",
      "historias":  "Contar historias",
      "opiniones":  "Opinar de actualidad",
      "problemas":  "Resolver problemas (quejas, servicios)",
      "escrito":    "Mensajes de Teams y correos"
    },
    CONNECTORS: ["however", "although", "even though", "on the other hand", "whereas", "because", "since", "that's why", "as a result",
      "which means", "in the end", "first of all", "to begin with", "after that", "meanwhile", "anyway", "besides", "what's more",
      "on top of that", "for example", "for instance", "in other words", "to be fair", "having said that", "that said", "by the way",
      "as far as i'm concerned", "unless", "otherwise", "instead", "overall", "to sum up", "so that", "in fact", "it turned out"],

    toScore(level) { return Nivel.SCORE[level] ?? null; },
    /* Nivel más cercano a una puntuación (los empates suben: 170 → B2+). */
    fromScore(n) {
      let best = Nivel.LEVELS[0];
      for (const l of Nivel.LEVELS) if (Math.abs(Nivel.SCORE[l] - n) <= Math.abs(Nivel.SCORE[best] - n)) best = l;
      return best;
    },
    median(nums) {
      const a = nums.slice().sort((x, y) => x - y), m = a.length >> 1;
      return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
    },
    global(criterios) {
      const pts = Object.keys(Nivel.CRITERIA).map((k) => Nivel.toScore(criterios[k].nivel));
      const puntos = Math.round(Nivel.median(pts));
      return { nivel: Nivel.fromScore(puntos), puntos };
    },
    /* Criterio y situación más débiles del chequeo: lo que se entrena hasta el siguiente. */
    focus(entry) {
      const crit = Nivel.FOCUS_ORDER.slice().sort((a, b) => Nivel.toScore(entry.criterios[a].nivel) - Nivel.toScore(entry.criterios[b].nivel) || Nivel.FOCUS_ORDER.indexOf(a) - Nivel.FOCUS_ORDER.indexOf(b))[0];
      const sits = Object.entries(entry.situaciones).sort((a, b) => Nivel.toScore(a[1]) - Nivel.toScore(b[1]));
      return { criterio: crit, situacion: sits.length ? sits[0][0] : null };
    },

    /* Normaliza un chequeo. Devuelve { entry, errors }; entry es null si hay errores. */
    normalize(raw) {
      const errors = [];
      if (!isObj(raw)) return { entry: null, errors: ["el chequeo no es un objeto"] };
      const lvl = (v) => (typeof v === "string" && Nivel.SCORE[v.trim().toUpperCase()] ? v.trim().toUpperCase() : null);
      if (!isDate(raw.fecha)) errors.push("fecha no válida (AAAA-MM-DD)");
      const criterios = {};
      for (const k of Object.keys(Nivel.CRITERIA)) {
        const c = isObj(raw.criterios) ? raw.criterios[k] : null;
        const nivel = c && lvl(c.nivel);
        const evidencia = c ? str(c.evidencia, 400).trim() : "";
        if (!nivel) errors.push(`criterio "${k}": falta un nivel válido (${Nivel.LEVELS.join(", ")})`);
        if (!evidencia) errors.push(`criterio "${k}": falta la evidencia (una cita de tus respuestas)`);
        criterios[k] = { nivel, evidencia };
      }
      const situaciones = {};
      if (isObj(raw.situaciones)) {
        for (const [k, v] of Object.entries(raw.situaciones)) {
          if (!Nivel.SITUATIONS[k]) errors.push(`situación desconocida "${k}"`);
          else if (!lvl(v)) errors.push(`situación "${k}": nivel no válido`);
          else situaciones[k] = lvl(v);
        }
      }
      if (!Object.keys(situaciones).length) errors.push("faltan situaciones evaluadas");
      const list = (v, withAction) => (Array.isArray(v) ? v : []).filter(isObj).slice(0, 3)
        .map((x) => ({ texto: str(x.texto, 300).trim(), evidencia: str(x.evidencia, 400).trim(), ...(withAction ? { accion: str(x.accion, 300).trim() } : {}) }))
        .filter((x) => x.texto);
      const fuertes = list(raw.fuertes, false), debiles = list(raw.debiles, true);
      if (!fuertes.length) errors.push("falta al menos un punto fuerte");
      if (!debiles.length) errors.push("falta al menos un punto débil");
      if (debiles.some((d) => !d.accion)) errors.push("cada punto débil necesita una acción concreta");
      if (errors.length) return { entry: null, errors };
      const metricas = {};
      if (isObj(raw.metricas)) for (const [k, v] of Object.entries(raw.metricas)) if (Number.isFinite(Number(v))) metricas[k] = Math.round(Number(v) * 100) / 100;
      const entry = {
        fecha: raw.fecha,
        modo: ["hablado", "escrito", "mixto"].includes(raw.modo) ? raw.modo : "mixto",
        global: Nivel.global(criterios),
        criterios, situaciones, fuertes, debiles,
        metricas,
        variantes: Array.isArray(raw.variantes) ? raw.variantes.map((v) => str(v, 60)).filter(Boolean).slice(0, 12) : []
      };
      entry.foco = Nivel.focus(entry);
      return { entry, errors: [] };
    },
    tryNormalize(raw) { return Nivel.normalize(raw).entry; },

    /* Añade chequeos al historial (el de la misma fecha se reemplaza), ordenado por fecha. */
    merge(history, entries) {
      const byDate = new Map(history.map((e) => [e.fecha, e]));
      for (const e of entries) byDate.set(e.fecha, e);
      return [...byDate.values()].sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(-Nivel.MAX_HISTORY);
    },

    toFile(entries, now = new Date()) { return { app: "english-20-minutes", format: 1, kind: Nivel.KIND, exportedAt: now.toISOString(), entries }; },
    parse(data) {
      if (!isObj(data) || !Array.isArray(data.entries)) throw new Error("El archivo de nivel no tiene chequeos.");
      const entries = data.entries.map(Nivel.tryNormalize).filter(Boolean);
      if (!entries.length) throw new Error("El archivo de nivel no tiene chequeos válidos.");
      return entries;
    },

    /* Cambio respecto al chequeo anterior, en puntos de la escala (por criterio y global). */
    trend(history) {
      if (history.length < 2) return null;
      const [prev, last] = history.slice(-2);
      const out = { global: last.global.puntos - prev.global.puntos, criterios: {} };
      for (const k of Object.keys(Nivel.CRITERIA)) out.criterios[k] = Nivel.toScore(last.criterios[k].nivel) - Nivel.toScore(prev.criterios[k].nivel);
      return out;
    },

    /* Último nivel conocido de cada situación (no todas se evalúan cada mes). */
    situationMap(history) {
      const out = {};
      for (const e of history) for (const [k, v] of Object.entries(e.situaciones)) out[k] = { nivel: v, fecha: e.fecha };
      return out;
    },

    /* Métricas objetivas de unas respuestas (texto de cada turno):
     *   palabrasPorTurno · variedadLexica (MATTR, ventana de 50 palabras: 0–1, más es más variado)
     *   conectores (distintos) · chunksActivos (de tu progreso de fluidez que aparecen)
     *   muletillas (relleno) · atenuadores (restan autoridad en el trabajo) — por cada 100 palabras */
    metrics(texts, chunks = []) {
      const all = texts.map(String).join(" \n ");
      const tokens = (all.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || []);
      const n = tokens.length;
      const W = 50;
      let ttr = 0;
      if (n && n < W) ttr = new Set(tokens).size / n;
      else if (n) {
        let sum = 0;
        for (let i = 0; i + W <= n; i++) sum += new Set(tokens.slice(i, i + W)).size / W;
        ttr = sum / (n - W + 1);
      }
      const low = ` ${all.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ")} `;
      const has = (p) => new RegExp(`(^|[^a-z'])${p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z']|$)`).test(low);
      const turns = texts.filter((t) => String(t).trim()).length;
      const hedges = countHedges(all);
      const per100 = (x) => (n ? Math.round((x / n) * 1000) / 10 : 0);
      const authority = HEDGES.filter((h) => h.authority).map((h) => h.t);
      const sum = (pred) => hedges.filter(pred).reduce((a, h) => a + h.n, 0);
      return {
        palabras: n,
        palabrasPorTurno: turns ? Math.round(n / turns) : 0,
        variedadLexica: Math.round(ttr * 100) / 100,
        conectores: Nivel.CONNECTORS.filter(has).length,
        chunksActivos: [...new Set(chunks.map((c) => String(c).toLowerCase().trim()).filter(Boolean))].filter(has).length,
        muletillas: per100(sum((h) => !authority.includes(h.t))),
        atenuadores: per100(sum((h) => authority.includes(h.t)))
      };
    }
  };

  /* --------------------------------------------------------------- Produce */
  /* «Dilo antes de verlo»: el alumno produce la frase (hablando o escribiendo)
   * ANTES de ver las opciones. Pasar de reconocer a producir es el salto que
   * convierte el vocabulario pasivo en activo (efecto de recuperación activa).
   * similarity: qué parte de las palabras de la frase modelo aparece en el intento
   * (0–1), sin mayúsculas, puntuación ni contracciones; las palabras vacías
   * cuentan la mitad, porque lo que importa es dar con el chunk. */
  const STOP = new Set("a an the to of in on at for and or but is are was were be it i you we they he she that this so do does did have has had my your our with as just".split(" "));
  const normTokens = (s) => String(s).toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/n't\b/g, " not").replace(/'re\b/g, " are").replace(/'m\b/g, " am").replace(/'ll\b/g, " will").replace(/'ve\b/g, " have").replace(/'d\b/g, " would").replace(/'s\b/g, "")
    .replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter(Boolean);
  const Produce = {
    tokens: normTokens,
    similarity(attempt, target) {
      const tgt = normTokens(target), have = new Set(normTokens(attempt));
      if (!tgt.length || !have.size) return 0;
      let got = 0, tot = 0;
      for (const w of tgt) { const wt = STOP.has(w) ? 0.5 : 1; tot += wt; if (have.has(w)) got += wt; }
      return Math.round((got / tot) * 100) / 100;
    },
    /* Calidad SM-2 combinando producción y reconocimiento:
     *   elige mal → 1 · no intenta producir → 4 (solo reconocimiento)
     *   produce ≥ 75 % → 5 · ≥ 45 % → 4 · menos → 3 (lo reconoce pero aún no le sale: vuelve antes) */
    quality(choiceOk, attempt, target) {
      if (!choiceOk) return 1;
      if (!String(attempt || "").trim()) return 4;
      const s = Produce.similarity(attempt, target);
      return s >= 0.75 ? 5 : s >= 0.45 ? 4 : 3;
    }
  };

  /* ------------------------------------------------------------- Dictation */
  /* Repaso de un audio ya escuchado: en lugar de repetir las mismas preguntas
   * (que acaban memorizándose), se escucha una frase y se escriben las palabras
   * que faltan. Entrena la decodificación de abajo arriba: separar palabras en
   * el habla encadenada, que es donde falla la comprensión de un B2. */
  const Dictation = {
    GAPS: 3,
    pick(lines, rnd = Math.random) {
      const cands = lines.map((l, i) => ({ i, words: l.text.split(/\s+/) })).filter((x) => x.words.length >= 8);
      const pool = cands.length ? cands : lines.map((l, i) => ({ i, words: l.text.split(/\s+/) }));
      const line = pool[Math.floor(rnd() * pool.length)];
      const clean = (w) => w.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, "");
      const content = line.words.map((w, i) => ({ i, w: clean(w) }))
        .filter((x) => x.w.length >= 4 && !STOP.has(x.w.toLowerCase()));
      const chosen = Util.shuffle(content, rnd).slice(0, Dictation.GAPS).sort((a, b) => a.i - b.i);
      return { line: line.i, gaps: chosen.map((x) => ({ pos: x.i, word: x.w })) };
    },
    /* Acepta mayúsculas/puntuación distintas y una errata en palabras de 6+ letras. */
    check(given, expected) {
      const n = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']/g, "");
      const a = n(given), b = n(expected);
      if (!a) return false;
      if (a === b) return true;
      return b.length >= 6 && Dictation.distance(a, b) <= 1;
    },
    distance(a, b) {
      const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
      for (let j = 1; j <= b.length; j++) dp[0][j] = j;
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      return dp[a.length][b.length];
    }
  };

  /* ---------------------------------------------------------------- Answer */
  /* Corrección offline de lo que escribe el alumno en el Skills Lab.
   *   accepts(input, accepted) → coincide con alguna respuesta aceptada (reformular):
   *     ignora mayúsculas, puntuación y contracciones (wasn't = was not) y admite
   *     una errata en respuestas de 8+ letras.
   *   uses(input, phrases) → la frase contiene alguna de las expresiones (conectores,
   *     phrasal verbs, idioms). El verbo admite terminaciones (cut → cutting, cuts) y
   *     hasta 3 palabras entre el verbo y la partícula (put the meeting off).
   *   evaluate(input, task) → { empty, exact, used } para decidir si hace falta la IA. */
  const Answer = {
    norm(s) { return normTokens(s).join(" "); },
    accepts(input, accepted) {
      const a = Answer.norm(input);
      if (!a || !Array.isArray(accepted)) return false;
      return accepted.some((x) => {
        const b = Answer.norm(x);
        if (!b) return false;
        if (a === b) return true;
        return b.replace(/ /g, "").length >= 8 && Dictation.distance(a, b) <= 1;
      });
    },
    phraseIn(tokens, phrase) {
      const ph = normTokens(phrase);
      if (!ph.length) return false;
      // Solo el verbo de una expresión de varias palabras admite terminaciones
      // (cut → cutting); una palabra suelta (so, as, however) tiene que coincidir.
      const head = ph[0], stem = head.length > 3 ? head.replace(/e$/, "") : head;
      const inflect = ph.length > 1 && head.length >= 3;
      const headOk = (t) => t === head || (inflect && t.startsWith(stem) && t.length <= head.length + 4);
      for (let i = 0; i < tokens.length; i++) {
        if (!headOk(tokens[i])) continue;
        let pos = i + 1, ok = true;
        for (let k = 1; k < ph.length; k++) {
          // Entre el verbo y la partícula caben hasta 3 palabras; después, seguidas.
          const maxGap = k === 1 ? 3 : 0;
          let found = -1;
          for (let j = pos; j <= Math.min(tokens.length - 1, pos + maxGap); j++) if (tokens[j] === ph[k]) { found = j; break; }
          if (found < 0) { ok = false; break; }
          pos = found + 1;
        }
        if (ok) return true;
      }
      return false;
    },
    uses(input, phrases) {
      const tokens = normTokens(input);
      if (!tokens.length || !Array.isArray(phrases)) return false;
      return phrases.some((p) => Answer.phraseIn(tokens, p));
    },
    evaluate(input, task = {}) {
      const empty = !String(input || "").trim();
      const exact = !empty && Array.isArray(task.accepted) && task.accepted.length > 0 && Answer.accepts(input, task.accepted);
      const used = Array.isArray(task.uses) && task.uses.length ? !empty && Answer.uses(input, task.uses) : null;
      return { empty, exact, used };
    },
    /* Veredicto (de la IA o de la autoevaluación) → calidad SM-2. */
    VERDICT_Q: { ok: 5, almost: 3, wrong: 1 },
    quality(verdict) { return Answer.VERDICT_Q[verdict] || 1; },
    /* Respuesta del corrector con IA, validada: un campo raro no rompe la sesión. */
    feedback(raw) {
      if (!isObj(raw) || !(raw.verdict in Answer.VERDICT_Q)) return null;
      const s = (v, n = 400) => (typeof v === "string" ? v.trim().slice(0, n) : "");
      return {
        verdict: raw.verdict, corrected: s(raw.corrected), why_es: s(raw.why_es, 600),
        more_natural: s(raw.more_natural), register_note: s(raw.register_note, 300), used_target: raw.used_target !== false
      };
    }
  };

  /* ------------------------------------------------------------------- Fix */
  /* Corrección de lo que hablas (reto 4/3/2) con IA y errores convertidos en repaso.
   *   Review: respuesta del corrector a un reto hablado, validada:
   *     { summary_es, strength_es, errors: [{ severity, type, said, better, why_es }],
   *       upgrade (tu respuesta en versión B2+), chunks: [{ en, es }] }
   *   Fix: un error tuyo guardado como tarjeta del repaso espaciado (pool "fixes"):
   *     { id, said, better, why_es, type, date, src }. En el repaso ves lo que dijiste
   *     y tienes que decirlo bien; entra en el SM-2 como cualquier otro ítem.
   *   retry(): ¿el nuevo intento corrige el error? No basta con parecerse a la versión
   *     buena: tiene que tener las palabras que faltaban y no las que sobraban. */
  const Fix = {
    MAX: 300,
    MAX_ERRORS: 3,
    MAX_CHUNKS: 3,
    ID_RE: /^F-[a-z0-9]{4,20}$/,
    SEVERITY: ["high", "medium", "low"],
    TYPES: {
      grammar: "Gramática", vocabulary: "Vocabulario", collocation: "Colocación", spanish: "Calco del español",
      connector: "Conectores", register: "Registro", word_order: "Orden de palabras"
    },
    s(v, n) { return typeof v === "string" ? v.trim().slice(0, n) : ""; },
    /* Un error { severity, type, said, better, why_es } válido, o null si no corrige nada. */
    cleanError(e) {
      if (!isObj(e)) return null;
      const out = {
        severity: Fix.SEVERITY.includes(e.severity) ? e.severity : "medium",
        type: e.type in Fix.TYPES ? e.type : "grammar",
        said: Fix.s(e.said, 300), better: Fix.s(e.better, 300), why_es: Fix.s(e.why_es, 400)
      };
      return out.said && out.better && Answer.norm(out.said) !== Answer.norm(out.better) ? out : null;
    },
    review(raw) {
      if (!isObj(raw)) return null;
      const errors = (Array.isArray(raw.errors) ? raw.errors : []).map(Fix.cleanError).filter(Boolean)
        .sort((a, b) => Fix.SEVERITY.indexOf(a.severity) - Fix.SEVERITY.indexOf(b.severity))
        .slice(0, Fix.MAX_ERRORS);
      const chunks = (Array.isArray(raw.chunks) ? raw.chunks : []).filter(isObj)
        .map((c) => ({ en: Fix.s(c.en, 80), es: Fix.s(c.es, 120) })).filter((c) => c.en && c.es).slice(0, Fix.MAX_CHUNKS);
      const out = { summary_es: Fix.s(raw.summary_es, 500), strength_es: Fix.s(raw.strength_es, 300), errors, upgrade: Fix.s(raw.upgrade, 1500), chunks };
      return out.summary_es || out.upgrade || errors.length ? out : null;
    },
    clean(f) {
      if (!isObj(f) || !Fix.ID_RE.test(f.id) || !isDate(f.date)) return null;
      const out = {
        id: f.id, said: Fix.s(f.said, 300), better: Fix.s(f.better, 300), why_es: Fix.s(f.why_es, 400),
        type: f.type in Fix.TYPES ? f.type : "grammar", date: f.date, src: Fix.s(f.src, 60)
      };
      return out.said && out.better ? out : null;
    },
    /* Errores de una corrección → tarjetas nuevas (sin repetir una frase que ya tienes). */
    fromErrors(fixes, errors, today, src = "", idBase = Date.now().toString(36)) {
      const have = new Set(fixes.map((f) => Answer.norm(f.said)));
      const add = [];
      (errors || []).forEach((e, i) => {
        const f = Fix.clean({ ...e, id: `F-${idBase}${i}`, date: today, src });
        if (!f || have.has(Answer.norm(f.said))) return;
        have.add(Answer.norm(f.said));
        add.push(f);
      });
      return { fixes: [...fixes, ...add].slice(-Fix.MAX), added: add.length };
    },
    retry(attempt, said, better) {
      const a = normTokens(attempt);
      if (!a.length) return { ok: false, empty: true, sim: 0 };
      const sim = Produce.similarity(attempt, better);
      if (Answer.norm(attempt) === Answer.norm(better)) return { ok: true, sim: 1 };
      if (Answer.norm(attempt) === Answer.norm(said)) return { ok: false, sim };
      const b = new Set(normTokens(better)), s0 = new Set(normTokens(said)), have = new Set(a);
      const added = [...b].filter((w) => !s0.has(w)), removed = [...s0].filter((w) => !b.has(w));
      const ok = sim >= 0.8 && added.every((w) => have.has(w)) && removed.every((w) => !have.has(w));
      return { ok, sim };
    },
    patternOf(f) { return { key: `ai:${f.type}`, label: `Tus errores · ${Fix.TYPES[f.type] || f.type}` }; }
  };

  /* ----------------------------------------------------------------- Train */
  /* «Entrenar» en silencio: ejercicios que se hacen solo tocando.
   *   spot   → Encuentra el error: qué palabra tocar y cómo queda la frase corregida.
   *   order  → Ordena la frase: palabras a ordenar y comprobación (sin puntuación ni mayúsculas).
   *   match  → Une las parejas: calidad SM-2 según los fallos.
   *   mix    → cuántos ejercicios de cada pool entran en un entrenamiento de N minutos. */
  const Train = {
    ITEMS_PER_MIN: 2.8,
    core(tok) { return String(tok).replace(/^[^\w']+|[^\w']+$/g, ""); },
    tokens(sentence) { return String(sentence).trim().split(/\s+/); },
    /* Índice de la palabra errónea (sin puntuación, sin mayúsculas), o -1 si no está o se repite. */
    spotIndex(sentence, wrong) {
      const w = String(wrong).toLowerCase(), hits = [];
      Train.tokens(sentence).forEach((t, i) => { if (Train.core(t).toLowerCase() === w) hits.push(i); });
      return hits.length === 1 ? hits[0] : -1;
    },
    /* Frase corregida: la palabra cambia por fix (o desaparece si fix = ""), conservando la puntuación. */
    fixed(sentence, wrong, fix) {
      const toks = Train.tokens(sentence), i = Train.spotIndex(sentence, wrong);
      if (i < 0) return sentence;
      const t = toks[i], c = Train.core(t), at = t.indexOf(c);
      const lead = t.slice(0, at), trail = t.slice(at + c.length);
      if (fix) {
        const f = i === 0 && /^[A-Z]/.test(c) ? fix.charAt(0).toUpperCase() + fix.slice(1) : fix;
        toks[i] = lead + f + trail;
      } else {
        toks.splice(i, 1);
        if (i === 0 && toks.length) toks[0] = toks[0].charAt(0).toUpperCase() + toks[0].slice(1);
        if (trail && i > 0) toks[i - 1] += trail;
      }
      return toks.join(" ");
    },
    /* Palabras para ordenar: sin la puntuación final y sin la mayúscula inicial (darían pistas). */
    orderTokens(sentence) {
      const s = String(sentence).trim(), end = (s.match(/[.?!]+$/) || [""])[0];
      const toks = Train.tokens(s.slice(0, s.length - end.length));
      if (toks.length && toks[0] !== "I" && !/^I'/.test(toks[0])) toks[0] = toks[0].charAt(0).toLowerCase() + toks[0].slice(1);
      return { toks, end };
    },
    normOrder(s) { return String(s).toLowerCase().replace(/[^\w'\s]/g, " ").split(/\s+/).filter(Boolean).join(" "); },
    orderOk(picked, sentence, alt = []) {
      const got = Train.normOrder(picked.join(" "));
      return [sentence, ...(alt || [])].some((x) => Train.normOrder(x) === got);
    },
    /* Barajado que nunca deja la frase ya ordenada. */
    shuffleOrder(n, rnd = Math.random) {
      const idx = [...Array(n).keys()];
      if (n < 2) return idx;
      for (let k = 0; k < 10; k++) {
        const s = Util.shuffle(idx, rnd);
        if (s.some((v, i) => v !== i)) return s;
      }
      return [...idx.slice(1), idx[0]];
    },
    matchQuality(mistakes) { return mistakes === 0 ? 5 : mistakes === 1 ? 4 : mistakes === 2 ? 3 : 1; },
    /* Reparto de n ejercicios entre pools con pesos: cada pool recibe según su peso
     * y el resto se reparte al azar (con pesos). Nunca más de max[pool]. */
    mix(n, weights, rnd = Math.random, max = {}) {
      const out = {}, entries = Object.entries(weights).filter(([, w]) => w > 0);
      const total = entries.reduce((a, [, w]) => a + w, 0);
      if (!total || n <= 0) return out;
      let left = n;
      for (const [p, w] of entries) {
        const k = Math.min(Math.floor((n * w) / total), max[p] ?? Infinity);
        if (k > 0) { out[p] = k; left -= k; }
      }
      for (let guard = 0; left > 0 && guard < 200; guard++) {
        const open = entries.filter(([p]) => (out[p] || 0) < (max[p] ?? Infinity));
        if (!open.length) break;
        const tot = open.reduce((a, [, w]) => a + w, 0);
        let r = rnd() * tot;
        const [p] = open.find(([, w]) => (r -= w) < 0) || open[open.length - 1];
        out[p] = (out[p] || 0) + 1; left--;
      }
      return out;
    }
  };

  /* ------------------------------------------------------------------- Gym */
  /* Zona del Skills Lab sugerida para hoy: la más débil, con un empujón a la que
   * llevas más días sin tocar. Las zonas ya hechas hoy pasan al final.
   *   zones: [{ id, ok, total, errors, last }]  (errors = patrones de error activos)
   * Una zona con menos de 5 respuestas cuenta con un 50 % de acierto: sin datos,
   * ni es fuerte ni es débil. */
  const Gym = {
    MIN_ANSWERS: 5,
    score(z, today) {
      const acc = z.total >= Gym.MIN_ANSWERS ? z.ok / z.total : 0.5;
      const days = isDate(z.last) ? Math.max(0, Util.daysBetween(z.last, today)) : 7; // nunca hecha = como hace una semana
      return (1 - acc) + 0.15 * Math.min(4, z.errors || 0) + 0.02 * Math.min(30, days);
    },
    suggest(zones, today) {
      if (!Array.isArray(zones) || !zones.length) return null;
      const ranked = zones
        .map((z, i) => ({ id: z.id, i, doneToday: z.last === today, s: Gym.score(z, today) }))
        .sort((a, b) => (a.doneToday - b.doneToday) || (b.s - a.s) || (a.i - b.i));
      return ranked[0].id;
    }
  };

  /* ------------------------------------------------------------------ Plan */
  /* Plan del día que prepara /plan-del-dia (Claude Code en el PC, sin coste de API)
   * a partir de tus fallos reales. La app lo AÑADE (nunca reemplaza tu progreso):
   *   { app: "english-20-minutes", format: 1, kind: "plan", fecha,
   *     tips:   [{ titulo, texto, ejemplo }]          consejos concretos (es + ejemplo en)
   *     topics: [{ tema, pregunta, chunks: [..] }]    para hablar por tu cuenta
   *     fixes:  [{ said, better, why_es, type }]      tus frases reales corregidas (opcional):
   *                                                   entran como tarjetas «Tu corrección»
   *     items:  [{ id, src, … }] }                    ejercicios nuevos con el formato del
   *                                                   Skills Lab; src = pool de origen
   * Los ejercicios forman el pool "personal" (zona «Para ti») y entran en el SM-2. */
  const PLAN_SRC = { connectors: "fn", phrasalVerbs: "base", transformations: "structure", idioms: "register" };
  const Plan = {
    KIND: "plan",
    MAX_ITEMS: 300,
    MAX_FIXES: 10,
    ID_RE: /^P-\d{8}-\d{2}$/,
    cleanTask(t, transform) {
      if (!isObj(t)) return null;
      const out = { ask: str(t.ask, 300), prompt: str(t.prompt, 300).trim(), model: str(t.model, 300).trim() };
      if (!out.prompt || !out.model) return null;
      if (transform) {
        out.key = str(t.key, 30).trim(); out.frame = str(t.frame, 300);
        out.accepted = Array.isArray(t.accepted) ? t.accepted.map((a) => str(a, 80).trim()).filter(Boolean).slice(0, 8) : [];
        if (!out.key || out.frame.split("___").length !== 2 || !out.accepted.length) return null;
        if (!out.accepted.some((a) => Answer.norm(out.frame.replace("___", a)) === Answer.norm(out.model))) return null;
      } else {
        out.uses = Array.isArray(t.uses) ? t.uses.map((u) => str(u, 60).trim()).filter(Boolean).slice(0, 15) : [];
        if (!out.uses.length || !Answer.uses(out.model, out.uses)) return null;
      }
      return out;
    },
    /* Un ejercicio válido o null: si algo falla, se descarta ese ejercicio y no el plan entero. */
    cleanItem(it, domains = null) {
      if (!isObj(it) || !Plan.ID_RE.test(it.id) || !(it.src in PLAN_SRC)) return null;
      const tag = PLAN_SRC[it.src], transform = it.src === "transformations";
      const out = {
        id: it.id, src: it.src, [tag]: str(it[tag], 40).trim(),
        level: it.level === "c1" ? "c1" : "b2",
        domain: typeof it.domain === "string" && (!domains || it.domain in domains) ? it.domain : "everyday",
        meaningEs: str(it.meaningEs, 300).trim(), why: str(it.why, 200).trim()
      };
      if (!out[tag] || !out.meaningEs) return null;
      if (it.src === "phrasalVerbs") { out.particle = str(it.particle, 30).trim(); if (!out.particle) return null; }
      out.task = Plan.cleanTask(it.task, transform);
      if (!out.task) return null;
      if (!transform) {
        const sentence = str(it.sentence, 300), answer = str(it.answer, 80);
        const options = Array.isArray(it.options) ? it.options.map((o) => str(o, 120)).filter(Boolean).slice(0, 4) : [];
        if (sentence.split("___").length !== 2 || !answer || options.length < 2 || !options.includes(answer) || new Set(options.map((o) => o.toLowerCase())).size !== options.length) return null;
        Object.assign(out, { sentence, answer, options, example: str(it.example, 200) });
      }
      return out;
    },
    cleanTips(list) {
      return (Array.isArray(list) ? list : []).filter(isObj).slice(0, 5)
        .map((t) => ({ titulo: str(t.titulo, 80).trim(), texto: str(t.texto, 400).trim(), ejemplo: str(t.ejemplo, 200).trim() }))
        .filter((t) => t.titulo && t.texto);
    },
    cleanTopics(list) {
      return (Array.isArray(list) ? list : []).filter(isObj).slice(0, 5)
        .map((t) => ({ tema: str(t.tema, 80).trim(), pregunta: str(t.pregunta, 200).trim(), chunks: Array.isArray(t.chunks) ? t.chunks.map((c) => str(c, 60).trim()).filter(Boolean).slice(0, 5) : [] }))
        .filter((t) => t.tema && t.pregunta);
    },
    /* Archivo → { fecha, tips, topics, items, dropped }. dropped = ejercicios descartados. */
    parse(data, domains = null) {
      if (!isObj(data) || !isDate(data.fecha)) throw new Error("El plan no tiene fecha.");
      const raw = Array.isArray(data.items) ? data.items.slice(0, 40) : [];
      const items = raw.map((it) => Plan.cleanItem(it, domains)).filter(Boolean);
      const rawFixes = Array.isArray(data.fixes) ? data.fixes.slice(0, Plan.MAX_FIXES) : [];
      const fixes = rawFixes.map(Fix.cleanError).filter(Boolean);
      const out = { fecha: data.fecha, tips: Plan.cleanTips(data.tips), topics: Plan.cleanTopics(data.topics), items, fixes, dropped: raw.length - items.length, droppedFixes: rawFixes.length - fixes.length };
      if (!out.items.length && !out.tips.length && !out.topics.length && !out.fixes.length) throw new Error("El plan está vacío.");
      return out;
    },
    toFile(plan, now = new Date()) {
      return { app: "english-20-minutes", format: 1, kind: Plan.KIND, exportedAt: now.toISOString(), fecha: plan.fecha, tips: plan.tips, topics: plan.topics, items: plan.items, fixes: plan.fixes || [] };
    },
    /* Lo que se guarda en el estado: el último plan (consejos y temas) y todos los ejercicios. */
    normalizeStored(p) {
      if (!isObj(p) || !isDate(p.fecha)) return null;
      return { fecha: p.fecha, tips: Plan.cleanTips(p.tips), topics: Plan.cleanTopics(p.topics) };
    },
    mergeItems(personal, items) {
      const have = new Set(personal.map((x) => x.id));
      const add = items.filter((x) => !have.has(x.id));
      return { personal: [...personal, ...add].slice(-Plan.MAX_ITEMS), added: add.length };
    }
  };

  /* -------------------------------------------------------------- Progress */
  /* «Mi progreso»: cada pool pertenece a un tipo de ejercicio. Cada respuesta suma al
   * registro del día ({ fecha: { tipo: [aciertos, total] } }, últimos MAX_DAYS días);
   * con él se calculan las tendencias (últimos 14 días frente a los 14 anteriores). */
  const Progress = {
    MAX_DAYS: 180,
    CATS: {
      grammar: "Gramática", connectors: "Conectores", phrasal: "Phrasal verbs", idioms: "Expresiones",
      uoe1: "Use of English · Parte 1", uoe2: "Use of English · Parte 2", uoe3: "Use of English · Parte 3",
      uoe4: "Use of English · Parte 4", uoeText: "Use of English · Textos", phrases: "Frases de conversación y reuniones",
      vocab: "Vocabulario", traps: "Trampas del español", mine: "Tus apuntes y tu banco", listening: "Listening", speaking: "Retos hablados"
    },
    POOL_CAT: {
      grammar: "grammar", errorSpot: "grammar", wordOrder: "grammar", connectors: "connectors", phrasalVerbs: "phrasal", idioms: "idioms",
      collocations: "uoe1", openCloze: "uoe2", wordFormation: "uoe3", transformations: "uoe4", uoeTexts: "uoeText",
      conversation: "phrases", meetingMoves: "phrases", everydayVocab: "vocab", hrVocab: "vocab", registerUpgrade: "vocab",
      traps: "traps", natural: "traps", match: "traps", notes: "mine", custom: "mine", fixes: "mine", listening: "listening", challenges: "speaking"
    },
    catOf(pool) { return Progress.POOL_CAT[pool] || null; },
    normalizeDaily(d) {
      const out = {};
      if (!isObj(d)) return out;
      const days = Object.keys(d).filter(isDate).sort().slice(-Progress.MAX_DAYS);
      for (const day of days) {
        if (!isObj(d[day])) continue;
        const row = {};
        for (const [cat, v] of Object.entries(d[day])) {
          if (!Progress.CATS[cat] || !Array.isArray(v)) continue;
          const ok = nonNeg(v[0]), total = nonNeg(v[1]);
          if (total) row[cat] = [Math.min(ok, total), total];
        }
        if (Object.keys(row).length) out[day] = row;
      }
      return out;
    },
    /* Suma una respuesta al registro del día (devuelve un registro nuevo). */
    add(daily, pool, correct, today) {
      const cat = Progress.catOf(pool);
      if (!cat) return daily;
      const day = { ...(daily[today] || {}) };
      const [ok, total] = day[cat] || [0, 0];
      day[cat] = [ok + (correct ? 1 : 0), total + 1];
      const out = { ...daily, [today]: day };
      const keys = Object.keys(out).sort();
      for (const k of keys.slice(0, Math.max(0, keys.length - Progress.MAX_DAYS))) delete out[k];
      return out;
    },
    /* Acierto de un tipo entre dos fechas (incluidas): { ok, total, pct } */
    window(daily, cat, from, to) {
      let ok = 0, total = 0;
      for (const [day, row] of Object.entries(daily || {})) if (day >= from && day <= to && row[cat]) { ok += row[cat][0]; total += row[cat][1]; }
      return { ok, total, pct: total ? Math.round((ok / total) * 100) : null };
    },
    /* Tendencia: últimos 14 días frente a los 14 anteriores (null si no hay datos suficientes). */
    trend(daily, cat, today) {
      const now = Progress.window(daily, cat, Util.addDays(today, -13), today);
      const before = Progress.window(daily, cat, Util.addDays(today, -27), Util.addDays(today, -14));
      if (now.total < 5 || before.total < 5) return { now, before, delta: null };
      return { now, before, delta: now.pct - before.pct };
    },
    /* Días con práctica (sesión clásica, sesión de 30 min o tandas). */
    practiceDays(state) {
      const days = new Set();
      for (const s of state.sessions || []) if (isDate(s.date)) days.add(s.date);
      for (const s of (state.hoy && state.hoy.sessions) || []) if (isDate(s.date)) days.add(s.date);
      for (const d of Object.keys(state.daily || {})) days.add(d);
      return [...days].sort();
    },
    /* Días practicados en cada una de las últimas n semanas (lunes a domingo), de la más antigua a la actual. */
    weeks(state, today, n = 8) {
      const days = new Set(Progress.practiceDays(state));
      const [y, m, d] = today.split("-").map(Number);
      const dow = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; // 0 = lunes
      const monday = Util.addDays(today, -dow);
      const out = [];
      for (let w = n - 1; w >= 0; w--) {
        const start = Util.addDays(monday, -7 * w);
        let count = 0;
        for (let i = 0; i < 7; i++) if (days.has(Util.addDays(start, i))) count++;
        out.push({ start, days: count });
      }
      return out;
    }
  };

  /* ----------------------------------------------------------------- Merge */
  /* Fusión de dos progresos (este dispositivo y la nube) sin perder nada: lo practicado
   * en el móvil y en la tablet se junta solo, sin preguntar con cuál te quedas.
   *   - Repaso espaciado (items): por ítem, el registro con el repaso más reciente.
   *   - Listas (sesiones, banco, apuntes, retos…): unión sin duplicados.
   *   - Ajustes del dispositivo (voz, nivel, foco…): los de este dispositivo.
   *   - Racha: se recalcula con los días practicados de los dos. */
  const Merge = {
    byKey(a, b, key, max = Infinity, sort = null) {
      const map = new Map();
      for (const x of [...(a || []), ...(b || [])]) { const k = key(x); if (!map.has(k)) map.set(k, x); }
      let out = [...map.values()];
      if (sort) out.sort(sort);
      return out.slice(-max);
    },
    laterRec(x, y, at) {
      if (!x) return y; if (!y) return x;
      const ax = at(x) || "", ay = at(y) || "";
      if (ax !== ay) return ax > ay ? x : y;
      return (y.seen || y.n || 0) > (x.seen || x.n || 0) ? y : x;
    },
    perKey(a, b, pick) {
      const out = { ...(a || {}) };
      for (const [k, v] of Object.entries(b || {})) out[k] = k in out ? pick(out[k], v) : v;
      return out;
    },
    /* Racha tras fusionar: la más larga que acabe en el último día de sesión (de cualquiera
     * de los dos dispositivos). Solo cuentan las sesiones (no las tandas por tema). */
    streak(L, R, sessionDays) {
      const lastDay = sessionDays.length ? sessionDays[sessionDays.length - 1] : null;
      const last = [lastDay, L.lastDate, R.lastDate].filter(Boolean).sort().pop() || null;
      if (!last) return { current: 0, best: Math.max(L.best || 0, R.best || 0), lastDate: null };
      const cand = [];
      if (lastDay === last) {
        let run = 1;
        for (let i = sessionDays.length - 2; i >= 0 && Util.daysBetween(sessionDays[i], sessionDays[i + 1]) === 1; i--) run++;
        cand.push(run);
      }
      if (L.lastDate === last) cand.push(L.current || 0);
      if (R.lastDate === last) cand.push(R.current || 0);
      const current = Math.max(1, ...cand);
      return { current, best: Math.max(L.best || 0, R.best || 0, current), lastDate: last };
    },
    /* Academia: nada hecho en un dispositivo se pierde al fusionar. */
    academia(L, R) {
      const later = (x, y) => (y.date > x.date ? y : x);
      const earlier = (x, y) => (x < y ? x : y), latest = (x, y) => (x > y ? x : y);
      return {
        start: [L.start, R.start].filter(Boolean).sort()[0] || null,
        reengage: [L.reengage, R.reengage].filter(Boolean).sort().pop() || null,
        done: Merge.perKey(L.done, R.done, earlier),
        tests: Merge.perKey(L.tests, R.tests, (x, y) => {
          // Mismo intento en los dos dispositivos: gana la versión con el refuerzo hecho.
          const ref = new Set([...x, ...y].filter((t) => t.ref).map((t) => `${t.date}|${t.pct}`));
          return Merge.byKey(x, y, (t) => `${t.date}|${t.pct}`, 10, (a, b) => a.date.localeCompare(b.date)).map((t) => (ref.has(`${t.date}|${t.pct}`) ? { ...t, ref: true } : t));
        }),
        refuerzo: Merge.perKey(L.refuerzo, R.refuerzo, latest),
        monthly: Merge.byKey(L.monthly, R.monthly, (m) => `${m.date}|${m.pct}`, 24, (a, b) => a.date.localeCompare(b.date)),
        listening: Merge.perKey(L.listening, R.listening, later),
        writing: Merge.perKey(L.writing, R.writing, later),
        speaking: Merge.perKey(L.speaking, R.speaking, later)
      };
    },
    states(localRaw, remoteRaw, today = Util.today()) {
      const L = State.normalize(localRaw), R = State.normalize(remoteRaw);
      const seenAt = (r) => r.lastSeen;
      const errAt = (p) => [p.last || "", p.lastOk || ""].sort()[1];
      const sessionDays = [...new Set([L, R].flatMap((x) => [...x.sessions.map((s) => s.date), ...x.hoy.sessions.map((s) => s.date)]).filter(isDate))].sort();
      const out = {
        ...L,
        items: Merge.perKey(L.items, R.items, (x, y) => Merge.laterRec(x, y, seenAt)),
        errors: Merge.perKey(L.errors, R.errors, (x, y) => Merge.laterRec(x, y, errAt)),
        sessions: Merge.byKey(L.sessions, R.sessions, (s) => `${s.date}|${s.ts || ""}`, Infinity, (a, b) => (a.ts || 0) - (b.ts || 0)),
        custom: Merge.byKey(L.custom, R.custom, (w) => w.en.trim().toLowerCase()),
        nivel: Nivel.merge(L.nivel, R.nivel),
        fluidez: [L.fluidez, R.fluidez].filter(Boolean).sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || ""))).pop() || null,
        delivery: Merge.byKey(L.delivery, R.delivery, (d) => `${d.date}|${d.secs}|${d.words}`, State.MAX_DELIVERY),
        productions: Merge.byKey(L.productions, R.productions, (p) => `${p.date}|${p.id}|${p.text.slice(0, 40)}`, State.MAX_PRODUCTIONS),
        gym: { last: Merge.perKey(L.gym.last, R.gym.last, (x, y) => (x > y ? x : y)) },
        plan: [L.plan, R.plan].filter(Boolean).sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || ""))).pop() || null,
        personal: Merge.byKey(L.personal, R.personal, (it) => it.id),
        fixes: Merge.byKey(L.fixes, R.fixes, (f) => f.id),
        hoy: {
          ...L.hoy,
          learned: Merge.perKey(L.hoy.learned, R.hoy.learned, (x, y) => (x < y ? x : y)),
          sessions: Merge.byKey(L.hoy.sessions, R.hoy.sessions, (s) => `${s.date}|${s.total}|${s.ok}|${s.secs}`, State.MAX_HOY_SESSIONS, (a, b) => a.date.localeCompare(b.date)),
          notes: (() => {
            const map = new Map();
            for (const n of [...L.hoy.notes, ...R.hoy.notes]) { const prev = map.get(n.id); if (!prev || (!prev.en && n.en)) map.set(n.id, n); }
            return [...map.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(-State.MAX_NOTES);
          })(),
          used: Merge.perKey(L.hoy.used, R.hoy.used, (x, y) => [...new Set([...x, ...y])].sort().slice(-20)),
          logs: Merge.byKey(L.hoy.logs, R.hoy.logs, (x) => JSON.stringify(x), State.MAX_LOGS, (a, b) => a.date.localeCompare(b.date)),
          topicLast: Merge.perKey(L.hoy.topicLast, R.hoy.topicLast, (x, y) => (x > y ? x : y))
        },
        academia: Merge.academia(L.academia, R.academia),
        daily: Merge.perKey(L.daily, R.daily, (x, y) => Merge.perKey(x, y, (p, q) => (q[1] > p[1] ? q : p))),
        settings: { ...L.settings, synced: [...new Set([...L.settings.synced, ...R.settings.synced])].slice(-100) }
      };
      out.streak = Merge.streak(L.streak, R.streak, sessionDays);
      return State.normalize(out);
    },
    /* ¿Hay algo en b que a no tenga? (para decidir si hay que subir o adoptar) */
    same(a, b) { return JSON.stringify(State.normalize(a)) === JSON.stringify(State.normalize(b)); }
  };

  /* ------------------------------------------------------------------- Uoe */
  /* Reglas oficiales de Use of English de Cambridge B2 First (manual para profesores,
   * Reading and Use of English, «Advice by task»):
   *   - Las contracciones cuentan como dos palabras (didn't = did not), salvo can't = cannot.
   *   - Parte 2: una sola palabra, sin contracciones (salvo can't).
   *   - Parte 3: la palabra base siempre tiene que cambiar.
   *   - Parte 4: de 2 a 5 palabras, con la palabra clave sin cambiarla. */
  const Uoe = {
    tokens(s) { return String(s || "").trim().replace(/[’‘]/g, "'").split(/\s+/).filter(Boolean); },
    words(s) {
      return Uoe.tokens(s).reduce((n, w) => {
        const c = w.toLowerCase().replace(/[^a-z']/g, "");
        if (c === "can't") return n + 1;
        return n + (/(n't|'ll|'re|'ve|'d|'m)$/.test(c) || /^(it|he|she|that|there|what|who|here|let)'s$/.test(c) ? 2 : 1);
      }, 0);
    },
    /* ¿La respuesta contiene la palabra clave tal cual? (admite una contracción pegada: should've). */
    hasKey(answer, key) {
      const k = String(key || "").toLowerCase().replace(/[’]/g, "'");
      return Uoe.tokens(answer).some((w) => {
        const c = w.toLowerCase().replace(/[^a-z']/g, "");
        return c === k || (c.startsWith(k + "'") && !k.includes("'"));
      });
    },
    part4Ok(answer, key) { const n = Uoe.words(answer); return n >= 2 && n <= 5 && Uoe.hasKey(answer, key); },
    part2Ok(answer) { return Uoe.tokens(answer).length === 1 && Uoe.words(answer) === 1; },
    part3Ok(answer, stem) { return Uoe.tokens(answer).length >= 1 && String(answer).trim().toLowerCase() !== String(stem || "").trim().toLowerCase(); }
  };

  /* ----------------------------------------------------------------- Cloud */
  /* Guardado automático en la nube (un gist secreto de GitHub del alumno).
   * decide(): qué hacer al abrir la app con la copia de la nube delante.
   *   "adopt"    → la nube es más nueva (otro dispositivo) y aquí no hay cambios sin subir: usarla
   *   "conflict" → los dos dispositivos han cambiado desde la última sincronización: preguntar
   *   "push"     → lo de este dispositivo es lo bueno: subirlo */
  const Cloud = {
    DESCRIPTION: "english20-datos · progreso de English 20 Minutes (no borrar)",
    STATE_FILE: "estado.json",
    INBOX_RE: /^(banco|nivel|plan)-para-app-\d{4}-\d{2}-\d{2}\.json$/,
    decide({ remote, device, lastSyncAt = 0, localChangedAt = 0, localEmpty = false }) {
      if (!remote || !remote.exportedAt) return "push";
      const remoteAt = Date.parse(remote.exportedAt) || 0;
      if (remote.device === device || remoteAt <= lastSyncAt) return "push";
      if (localEmpty || localChangedAt <= lastSyncAt) return "adopt";
      return "conflict";
    }
  };

  /* ---------------------------------------------------------------- Hedges */
  /* Muletillas y atenuadores que restan autoridad en un registro profesional.
   * "Sorry" funcional ("Sorry to jump in", "Sorry, could you…") NO cuenta:
   * es la forma correcta de interrumpir o pedir aclaración. Solo se marca la
   * disculpa innecesaria ("I'm sorry", "sorry for/about").
   * authority: atenuadores que restan autoridad en un contexto profesional pero
   * son naturales en una conversación informal ("I think", "maybe"…). En modo
   * social solo se cuentan las muletillas de relleno. */
  const HEDGES = [
    { t: "I think", re: /\bI think\b/gi, authority: true },
    { t: "maybe", re: /\bmaybe\b/gi, authority: true },
    { t: "I'm sorry / sorry for", re: /\b(?:I'm|I am|so|really) sorry\b|\bsorry (?:for|about)\b/gi, authority: true },
    { t: "I guess", re: /\bI guess\b/gi, authority: true },
    { t: "kind of / sort of", re: /\b(?:kind|sort) of\b/gi, authority: true },
    { t: "basically", re: /\bbasically\b/gi },
    { t: "like", re: /\blike,/gi },
    { t: "you know", re: /\byou know\b/gi },
    { t: "um / uh", re: /\b(?:um+|uh+|erm)\b/gi }
  ];
  function countHedges(text, { social = false } = {}) {
    return HEDGES.filter((h) => !(social && h.authority))
      .map((h) => ({ t: h.t, n: (String(text).match(h.re) || []).length }))
      .filter((h) => h.n);
  }

  const Core = { Util, SRS, Errors, Mastery, Level, Streak, State, Bank, Nivel, Produce, Dictation, Answer, Fix, Train, Gym, Plan, Cloud, Uoe, Progress, Merge, HEDGES, countHedges };
  root.E20_CORE = Core;
  if (typeof module !== "undefined" && module.exports) module.exports = Core;
})(typeof window !== "undefined" ? window : globalThis);
