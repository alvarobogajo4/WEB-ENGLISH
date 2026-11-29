/* =============================================================================
 * English 20 Minutes — Sesión de 30 minutos (prototipo, fase 1)
 * -----------------------------------------------------------------------------
 * Lógica pura (sin DOM ni localStorage) de la sesión centrada en ejercicios:
 *   1 Aprende (10 min)       3 chunks nuevos: tarjeta → reconócelo → escríbelo tú
 *   2 Practica (12 min)      6 formatos: hueco escrito, une las frases, ¿qué
 *                            función?, reformula, encuentra el error, ordena
 *   3 Repasa (6 min)         repaso espaciado (SM-2) sin opciones: las opciones
 *                            son una pista que baja la nota
 *   4 Para esta semana (2)   los 3 chunks que te llevas a la reunión o a la clase
 * Reutiliza el contenido actual (ids estables) y el núcleo (js/core.js).
 * El prototipo guarda su progreso aparte (clave e20_proto_v1): no toca el tuyo.
 * Se expone en window.E20_S30 (navegador) y module.exports (tests con Node).
 * ========================================================================== */
(function (root) {
  "use strict";

  const BLOCKS = [
    { key: "learn",    n: 1, title: "Aprende",          minutes: 10, subtitle: "3 chunks nuevos: entiéndelos, reconócelos y escríbelos tú" },
    { key: "practice", n: 2, title: "Practica",         minutes: 12, subtitle: "Ejercicios variados con lo de esta semana" },
    { key: "review",   n: 3, title: "Repasa",           minutes: 6,  subtitle: "Lo que toca según el repaso espaciado, sin opciones delante" },
    { key: "close",    n: 4, title: "Para esta semana", minutes: 2,  subtitle: "Lo que te llevas a la próxima reunión o clase" }
  ];

  /* Los chunks nuevos salen de estos pools, uno de cada al día (5 de cada a la semana). */
  const CHUNK_POOLS = ["connectors", "phrasalVerbs", "idioms"];
  const KIND = { connectors: "Conector", phrasalVerbs: "Phrasal verb", idioms: "Expresión" };
  const N_PRACTICE = 10;
  const N_REVIEW = 6;
  const RECENT_DAYS = 14; // «esta semana y la anterior»

  const blank = () => ({ version: 1, items: {}, learned: {}, sessions: [], speakAloud: false, notes: [], custom: [] });
  const N_NOTES_REVIEW = 3;  // apuntes tuyos por sesión en Repasa
  const N_CUSTOM_REVIEW = 2; // palabras de tu banco por sesión en Repasa

  /* Estado del prototipo, normalizado: un valor raro nunca rompe la sesión. */
  function normalize(raw) {
    const s = blank();
    if (!raw || typeof raw !== "object") return s;
    const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
    if (isObj(raw.items)) s.items = raw.items;
    if (isObj(raw.learned)) s.learned = raw.learned;
    if (Array.isArray(raw.sessions)) s.sessions = raw.sessions.slice(-200);
    s.speakAloud = raw.speakAloud === true;
    if (Array.isArray(raw.notes)) s.notes = raw.notes.filter((n) => n && typeof n.id === "string");
    if (Array.isArray(raw.custom)) s.custom = raw.custom.filter((w) => w && typeof w.id === "string" && typeof w.en === "string");
    return s;
  }

  const fill = (sentence, answer) => String(sentence).replace("___", answer);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* Etiqueta de uso del chunk: la función del conector, el verbo del phrasal o el registro del idiom. */
  function tag(pool, it, data) {
    if (pool === "connectors") return (data.CONNECTOR_FUNCTIONS || {})[it.fn] || "";
    if (pool === "idioms") return (data.IDIOM_REGISTERS || {})[it.register] || "";
    return "";
  }

  function chunkOf(pool, it, data) {
    return {
      id: it.id, pool, kind: KIND[pool] || pool, en: it.answer, es: it.meaningEs || "",
      tag: tag(pool, it, data), example: it.example || "", inContext: fill(it.sentence, it.answer), level: it.level || "b2"
    };
  }

  const shuffle = (a, rnd) => {
    const r = [...a];
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
    return r;
  };

  /* ---- Formatos de ejercicio. Cada uno devuelve un objeto que la pantalla sabe pintar.
   * srs = id del ítem cuyo repaso espaciado se actualiza al responder. */
  const Ex = {
    card: (pool, it, data) => ({ type: "card", srs: null, chunk: chunkOf(pool, it, data) }),

    // Reconoce: hueco con 4 opciones (las del contenido, barajadas).
    choose: (pool, it, rnd) => ({
      type: "choose", srs: it.id, pool, prompt: "Elige lo que encaja en el hueco.",
      sentence: it.sentence, options: shuffle(it.options, rnd), answer: it.answer, why: it.meaningEs || it.rule || ""
    }),

    // Escríbelo tú: el mismo hueco, pero sin opciones. Las opciones son una pista (nota 3 como máximo).
    gapType: (pool, it, rnd) => ({
      type: "gapType", srs: it.id, pool, prompt: "Escribe lo que falta.",
      sentence: it.sentence, accepted: [it.answer], hintOptions: it.options ? shuffle(it.options, rnd) : null,
      answer: it.answer, why: it.meaningEs || it.rule || ""
    }),

    // Produce con el chunk: la tarea del contenido (une las frases / dilo con…). Se comprueba
    // que aparezca el chunk (Answer.uses) y después te comparas con el modelo.
    produce: (pool, it) => ({
      type: "produce", srs: it.id, pool,
      prompt: pool === "connectors" ? it.task.ask : (it.task.ask || "Escríbelo con la expresión."),
      source: it.task.prompt, uses: it.task.uses, target: it.answer, model: it.task.model, why: it.meaningEs || ""
    }),

    // ¿Qué función cumple? Solo conectores: une el conector con lo que expresa.
    fn: (it, data, rnd) => {
      const F = data.CONNECTOR_FUNCTIONS || {};
      const right = F[it.fn];
      const others = shuffle(Object.keys(F).filter((k) => k !== it.fn), rnd).slice(0, 3).map((k) => F[k]);
      return {
        type: "fn", srs: it.id, pool: "connectors", prompt: `¿Qué función cumple «${it.answer}» en esta frase?`,
        // Otra frase distinta de la de la tarjeta, para no responder de memoria visual.
        sentence: it.example && it.example.toLowerCase().includes(it.answer.toLowerCase()) ? it.example : fill(it.sentence, it.answer), highlight: it.answer, options: shuffle([right, ...others], rnd), answer: right, why: it.meaningEs || ""
      };
    },

    // Reformula con la palabra clave (pool transformations).
    // Recuerda: de lo que quisiste decir (o del significado) a cómo se dice. Respuesta libre:
    // si coincide, bien a la primera; si no, te comparas con la tuya y te puntúas.
    recall: (pool, it) => ({
      type: "recall", srs: it.id, pool,
      prompt: pool === "notes" ? "Lo quisiste decir en una clase o reunión. ¿Cómo se dice?" : "De tu banco de palabras: ¿cómo se dice en inglés?",
      source: it.es || it.en, accepted: [it.en], answer: it.en,
      why: pool === "notes" ? `Tu apunte del ${it.date}.` : (it.example || "")
    }),

    reformulate: (it) => ({
      type: "gapType", srs: it.id, pool: "transformations", prompt: `Reformula con la palabra ${it.task.key} (de 2 a 5 palabras).`,
      source: it.task.prompt, sentence: it.task.frame, accepted: it.task.accepted, hintOptions: null,
      answer: it.task.accepted[0], model: it.task.model, why: it.meaningEs || ""
    }),

    // Encuentra el error (pool errorSpot): tocas la palabra que falla.
    spot: (it) => ({ type: "spot", srs: it.id, pool: "errorSpot", prompt: "Toca la palabra que falla.", sentence: it.sentence, wrong: it.wrong, fix: it.fix, why: it.why }),

    // Ordena la frase (pool wordOrder).
    order: (it) => ({ type: "order", srs: it.id, pool: "wordOrder", prompt: `Ordena: «${it.es}»`, sentence: it.sentence, alt: it.alt || [], why: it.why })
  };

  /* Índice id → { pool, item } de los pools que usa la sesión. */
  function index(data) {
    const idx = {};
    for (const pool of [...CHUNK_POOLS, "transformations", "errorSpot", "wordOrder", "grammar"]) {
      for (const it of (data.BLOCKS[pool] || [])) idx[it.id] = { pool, it };
    }
    return idx;
  }

  /* Chunks nuevos de hoy: uno de cada pool, B2 primero, nunca uno ya aprendido.
   * Si hoy ya se hizo una sesión, se repiten los mismos (no se gastan chunks). */
  function todaysChunks(data, state, today) {
    const already = Object.entries(state.learned).filter(([, d]) => d === today).map(([id]) => id);
    const idx = index(data);
    if (already.length >= CHUNK_POOLS.length) return already.map((id) => idx[id]).filter(Boolean);
    const out = already.map((id) => idx[id]).filter(Boolean);
    for (const pool of CHUNK_POOLS) {
      if (out.some((x) => x.pool === pool)) continue;
      const fresh = (data.BLOCKS[pool] || []).filter((it) => !state.learned[it.id] && !state.items[it.id]);
      const pick = fresh.find((it) => (it.level || "b2") === "b2") || fresh[0];
      if (pick) out.push({ pool, it: pick });
    }
    return out;
  }

  /* Chunks aprendidos en los últimos RECENT_DAYS días (incluidos los de hoy). */
  function recentChunks(data, state, today, U) {
    const idx = index(data);
    return Object.entries(state.learned)
      .filter(([, d]) => U.daysBetween(d, today) <= RECENT_DAYS)
      .map(([id]) => idx[id]).filter(Boolean);
  }

  function build(data, rawState, today, C, rnd = Math.random) {
    const state = normalize(rawState);
    const U = C.Util, SRS = C.SRS;
    const steps = [];
    const add = (block, ex) => steps.push({ block, ...ex });

    // 1 · Aprende
    const fresh = todaysChunks(data, state, today);
    for (const { pool, it } of fresh) {
      add("learn", Ex.card(pool, it, data));
      add("learn", Ex.choose(pool, it, rnd));
      if (it.task) add("learn", Ex.produce(pool, it));
    }

    // 2 · Practica: primero lo de estas dos semanas, con formatos que obligan a producir;
    // se completa con reformular, encontrar el error y ordenar.
    const older = recentChunks(data, state, today, U).filter((x) => !fresh.some((f) => f.it.id === x.it.id));
    const recent = [...fresh, ...shuffle(older, rnd)];
    const practice = [];
    for (const { pool, it } of recent) {
      if (practice.length >= 6) break;
      const isToday = fresh.some((f) => f.it.id === it.id);
      if (pool === "connectors") practice.push(isToday ? Ex.fn(it, data, rnd) : Ex.produce(pool, it));
      else practice.push(Ex.gapType(pool, it, rnd));
    }
    const pickFresh = (pool, n) => SRS.pickFrom((data.BLOCKS[pool] || []).filter((x) => (x.level || "b2") === "b2"), n, state.items, today, false, rnd);
    const left = N_PRACTICE - practice.length;
    const nRef = Math.ceil(left / 3), nSpot = Math.ceil((left - nRef) / 2), nOrd = left - nRef - nSpot;
    practice.push(...pickFresh("transformations", nRef).map(Ex.reformulate));
    practice.push(...pickFresh("errorSpot", nSpot).map(Ex.spot));
    practice.push(...pickFresh("wordOrder", nOrd).map(Ex.order));
    for (const ex of shuffle(practice, rnd)) add("practice", ex);

    // 3 · Repasa, por este orden: tus apuntes (lo que no te salió en clase o en una
    // reunión), tu banco de palabras, los chunks ya aprendidos cuyo repaso toca (no los
    // de hoy) y, si aún no hay bastantes (primeras semanas), gramática B2 escrita.
    const isDue = (id) => SRS.isDue(state.items[id], today);
    const byDue = (a, b) => String((state.items[a.id] || {}).due || "").localeCompare(String((state.items[b.id] || {}).due || ""));
    const mine = [
      ...state.notes.filter((n) => n.en && isDue(n.id)).sort(byDue).slice(0, N_NOTES_REVIEW).map((n) => Ex.recall("notes", n)),
      ...state.custom.filter((w) => isDue(w.id)).sort(byDue).slice(0, N_CUSTOM_REVIEW).map((w) => Ex.recall("custom", w))
    ];
    const idx = index(data);
    const usedIds = new Set(steps.map((s) => s.srs).filter(Boolean));
    const due = Object.keys(state.learned)
      .filter((id) => state.learned[id] !== today && idx[id] && !usedIds.has(id) && SRS.isDue(state.items[id], today))
      .sort((a, b) => String((state.items[a] || {}).due).localeCompare(String((state.items[b] || {}).due)))
      .slice(0, Math.max(0, N_REVIEW - mine.length))
      .map((id) => Ex.gapType(idx[id].pool, idx[id].it, rnd));
    const gram = SRS.pickFrom((data.BLOCKS.grammar || []).filter((x) => (x.level || "b2") === "b2"), Math.max(0, N_REVIEW - mine.length - due.length), state.items, today, false, rnd)
      .map((it) => Ex.gapType("grammar", it, rnd));
    for (const ex of [...mine, ...due, ...gram]) add("review", ex);

    // 4 · Para esta semana
    add("close", { type: "close", srs: null, carry: fresh.map(({ pool, it }) => chunkOf(pool, it, data)) });

    return { date: today, blocks: BLOCKS, steps, learnIds: fresh.map((f) => f.it.id) };
  }

  /* Nota SM-2 de una respuesta: a la primera 5, con pista 3, autoevaluación ok/almost/wrong. */
  function quality({ correct, hinted = false, verdict = null }) {
    if (verdict) return { ok: 5, almost: 3, wrong: 1 }[verdict] || 1;
    if (!correct) return 1;
    return hinted ? 3 : 5;
  }

  /* Aplica una respuesta al estado (devuelve un estado nuevo). */
  function record(rawState, srsId, q, today, C) {
    const state = normalize(rawState);
    if (!srsId) return state;
    state.items = { ...state.items, [srsId]: C.SRS.nextRecord(state.items[srsId], q, today) };
    return state;
  }

  /* Al terminar: marca los chunks de hoy como aprendidos y guarda el resumen. */
  function finish(rawState, session, results, today) {
    const state = normalize(rawState);
    for (const id of session.learnIds) if (!state.learned[id]) state.learned = { ...state.learned, [id]: today };
    const graded = results.filter((r) => r.q != null);
    state.sessions = [...state.sessions, {
      date: today, total: graded.length, ok: graded.filter((r) => r.q >= 3).length,
      first: graded.filter((r) => r.q >= 5).length, secs: results.reduce((a, r) => a + (r.secs || 0), 0)
    }];
    return state;
  }

  /* ---------------------------------------------------------------- Apunte rápido */
  const WHERE = { clase: "Clase", reunion: "Reunión", otra: "Otra conversación" };
  const MAX_NOTES_PER_LOG = 5, MAX_WORDS_PER_LOG = 5;
  const clip = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");

  /* Aplica un apunte al estado «hoy» (sin mutarlo). log = { where, used: [ids],
   * notes: [{ es, en }], words: [{ en, es }] }. Devuelve { hoy, words }: las palabras
   * limpias, para que la app las añada a tu banco. newId() da ids únicos (N-…). */
  function applyLog(hoy, log, today, newId) {
    const where = WHERE[log && log.where] ? log.where : "otra";
    const used = { ...(hoy.used || {}) };
    const usedIds = [...new Set(((log && log.used) || []).filter((id) => typeof id === "string" && hoy.learned && hoy.learned[id]))];
    for (const id of usedIds) used[id] = [...new Set([...(used[id] || []), today])].sort().slice(-20);
    const notes = ((log && log.notes) || []).map((n) => ({ es: clip(n && n.es, 200), en: clip(n && n.en, 200) }))
      .filter((n) => n.es || n.en).slice(0, MAX_NOTES_PER_LOG)
      .map((n) => ({ id: newId(), date: today, where, es: n.es, en: n.en }));
    const words = ((log && log.words) || []).map((w) => ({ en: clip(w && w.en, 80), es: clip(w && w.es, 80) }))
      .filter((w) => w.en && w.es).slice(0, MAX_WORDS_PER_LOG);
    const entry = { date: today, where, used: usedIds.length, notes: notes.length, words: words.length };
    // Un apunte sin nada nuevo (p. ej. solo completar pendientes) no cuenta como apunte.
    const logs = entry.used || entry.notes || entry.words ? [...(hoy.logs || []), entry] : (hoy.logs || []);
    return { hoy: { ...hoy, used, notes: [...(hoy.notes || []), ...notes], logs }, words, entry };
  }

  /* Completa apuntes pendientes (sin la versión en inglés): { id: "cómo se dice" }. */
  function completeNotes(hoy, answers) {
    const notes = (hoy.notes || []).map((n) => {
      const en = clip(answers && answers[n.id], 200);
      return !n.en && en ? { ...n, en } : n;
    });
    return { ...hoy, notes };
  }

  const pendingNotes = (hoy) => (hoy.notes || []).filter((n) => !n.en);
  const usedCount = (hoy) => Object.keys(hoy.used || {}).length;

  /* Tiempo de referencia del bloque, en segundos. */
  const blockSeconds = (key) => (BLOCKS.find((b) => b.key === key) || { minutes: 0 }).minutes * 60;

  const S30 = {
    BLOCKS, CHUNK_POOLS, N_PRACTICE, N_REVIEW, N_NOTES_REVIEW, N_CUSTOM_REVIEW, WHERE, MAX_NOTES_PER_LOG, MAX_WORDS_PER_LOG,
    blank, normalize, build, quality, record, finish, blockSeconds, chunkOf, cap, applyLog, completeNotes, pendingNotes, usedCount
  };
  if (typeof module !== "undefined" && module.exports) module.exports = S30;
  else root.E20_S30 = S30;
})(typeof window !== "undefined" ? window : globalThis);
