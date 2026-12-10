/* =============================================================================
 * English Daily — B2 sólido (lógica pura, sin DOM ni localStorage)
 * -----------------------------------------------------------------------------
 * Temario en docs/academia/temario-b2.md: 14 unidades, cada una ligada a una
 * situación de reunión. Cada unidad es un camino de lecciones de 10–15 minutos
 * (gramática, entender, frases, Use of English, listening real, úsalo) y un test.
 *
 * Lección de gramática:
 *   1. Calentamiento: 3 preguntas antes de ver la regla.
 *   2. La ficha (forma, usos con ejemplos de trabajo, error típico, fuentes) y práctica
 *      con corrección al momento.
 *   3. Vuelve a probar: las 3 del principio, ahora escribiendo la respuesta.
 *
 * Reutiliza las piezas de js/academia.js (ejercicios, repaso espaciado, test, listening)
 * y el reproductor de js/hoy.js. El progreso va por id de ejercicio, como siempre;
 * las lecciones hechas se guardan en academia.lessons ("b01.pp" → fecha).
 * Las unidades del programa anterior (u01–u16) siguen disponibles tal cual.
 * Se expone en window.E20_B2 (navegador) y module.exports (tests).
 * ========================================================================== */
(function (root) {
  "use strict";
  const ACAD = typeof module !== "undefined" && module.exports ? require("./academia.js") : root.E20_ACADEMIA;

  /* ------------------------------------------------------------ Tipos de lección */
  const TYPES = {
    gram: { label: "Gramática", ico: "G" },
    voc: { label: "Entender", ico: "V" },
    frases: { label: "Frases", ico: "F" },
    uoe: { label: "Use of English", ico: "U" },
    listen: { label: "Listening", ico: "L" },
    usalo: { label: "Úsalo", ico: "Ú" },
    test: { label: "Test", ico: "T" }
  };

  /* ------------------------------------------------------------ Unidades */
  const EV = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => `EV-${String(a + i).padStart(3, "0")}`);
  const UNITS = [
    { id: "b01", n: 1, ready: true, title: "Tu puesto y tu equipo",
      goal: "Presentarte en una reunión, explicar tu puesto y contar en qué estás trabajando y qué has terminado.",
      grammarLabel: "Present perfect · simple y continuous · just, yet, still, already · verbos de estado",
      lessons: [
        { key: "pp", type: "gram", title: "Present perfect", subtitle: "Experiencia, algo reciente y lo que sigue (for / since)", ficha: "b01.pp",
          topics: ["Present perfect", "Present perfect + for/since", "Present perfect: experiencias"] },
        { key: "voc1", type: "voc", title: "Tu puesto", subtitle: "deadline, workload, role, responsible for, report to, line manager", ids: EV(41, 46) },
        { key: "ppsc", type: "gram", title: "Simple o continuous", subtitle: "I've written / I've been writing", ficha: "b01.ppsc",
          topics: ["Present perfect continuous", "PP simple o continuous"] },
        { key: "frases", type: "frases", title: "Presentarte en la reunión", subtitle: "Quién eres, desde cuándo y en qué estás", ids: ["CV-045", "CV-046", "CV-047", "CV-048", "CV-049"], extra: ["smalltalk", "follow"] },
        { key: "adv", type: "gram", title: "Just, yet, still, already", subtitle: "El estado de una tarea en una palabra", ficha: "b01.adv",
          topics: ["Just, yet, still, already"] },
        { key: "voc2", type: "voc", title: "Tu equipo", subtitle: "deal with, stakeholders, headcount, overtime, task, handle", ids: EV(47, 52) },
        { key: "stat", type: "gram", title: "Verbos de estado", subtitle: "I know / We're having a meeting", ficha: "b01.stat",
          topics: ["Verbos de estado"] },
        { key: "uoe", type: "uoe", title: "Use of English", subtitle: "Transformaciones, huecos y formación de palabras (formato B2 First)",
          structures: ["Present perfect"], cloze: ["auxiliary", "verbForm"], wf: ["noun"], text: "UT-008" },
        { key: "listen", type: "listen", title: "Listening real", subtitle: "B2 First (examen de muestra) y vídeos de presentaciones en el trabajo", paper: ["b2p1", 1], real: "u01" },
        { key: "usalo", type: "usalo", title: "Úsalo", subtitle: "Escribe y di tu presentación para una reunión", challenge: "B4-026",
          write: { task: "Preséntate como en tu primera reunión con un equipo nuevo (80–100 palabras): tu puesto, a quién reportas, desde cuándo estás, en qué estás trabajando estos días y qué ya has terminado.",
            checks: ["Present perfect con for o since", "Present perfect continuous para lo que estás haciendo", "just, already, yet o still", "Dos palabras de la unidad (role, workload, deadline, report to…)"],
            model: "Hi everyone. I'm part of the People Analytics team, and I report to the HR director. I've worked here for three years, and I've been in this role since last spring. At the moment I'm responsible for the monthly headcount report. Lately I've been working on a new dashboard for line managers. I've already finished the data part, but I haven't tested it with users yet. My workload is quite heavy this month because we have a deadline on Friday, but I'm happy to help if you have any questions about people data." } }
      ] },
    { id: "b02", n: 2, ready: true, title: "Contar una incidencia",
      goal: "Contar en una reunión qué pasó, en qué orden, por qué y qué conseguisteis hacer: una caída de un sistema, un retraso, un error en una factura o una queja de un cliente.",
      grammarLabel: "Past perfect · past ability",
      lessons: [
        { key: "pp", type: "gram", title: "Past perfect", subtitle: "Lo que ya había pasado: el orden de los hechos", ficha: "b02.pp",
          topics: ["Past perfect", "Tiempos narrativos"] },
        { key: "voc1", type: "voc", title: "Cuando algo falla", subtitle: "outage, downtime, glitch, workaround, crash, bug", ids: EV(53, 58) },
        { key: "abil", type: "gram", title: "Could o managed to", subtitle: "Lo que pudiste hacer: capacidad general o logro concreto", ficha: "b02.abil",
          topics: ["Past ability"] },
        { key: "frases", type: "frases", title: "Contar qué pasó", subtitle: "Contexto, causa, solución y qué cambia", ids: ["CV-050", "CV-051", "CV-052", "CV-053", "CV-054"], extra: ["story", "clarify"] },
        { key: "voc2", type: "voc", title: "Retrasos, costes y quejas", subtitle: "behind schedule, escalate, invoice, overspend, shortfall, complaint", ids: EV(59, 64) },
        { key: "uoe", type: "uoe", title: "Use of English", subtitle: "Transformaciones, huecos y formación de palabras (formato B2 First)",
          structures: ["Past perfect", "Past ability"], cloze: ["verbForm", "pronoun"], wf: ["adjective"] },
        { key: "listen", type: "listen", title: "Listening real", subtitle: "B2 First (examen de muestra 2) y un programa de la BBC sobre contar historias", paper: ["b2p2", 1], real: "u02" },
        { key: "usalo", type: "usalo", title: "Úsalo", subtitle: "Escribe y cuenta una incidencia en la reunión semanal", challenge: "B4-038",
          write: { task: "Escribe un correo breve (80–100 palabras) a tu equipo sobre una incidencia de la semana: qué pasó y cuándo, qué había pasado antes (la causa), qué conseguisteis hacer y qué cambia a partir de ahora.",
            checks: ["Past perfect para la causa (had + participio)", "managed to o were able to para lo que conseguisteis", "couldn't o wasn't able to para lo que no se pudo", "Dos palabras de la unidad (outage, workaround, behind schedule, escalate…)"],
            model: "Hi all, a quick update on Tuesday's outage. The expenses app was down from 9 to 12. It turned out that the supplier had changed a setting during the night without telling us. We weren't able to fix it ourselves, so we escalated it, and in the meantime we shared a workaround: a simple online form. In the end, we managed to process every claim before the monthly deadline. Going forward, the supplier will warn us before any change, and we'll test the app after each update. Thanks for your patience." } }
      ] },
    { id: "b03", n: 3, title: "Planes y plazos", grammarLabel: "Futuros · future continuous y perfect · grados de certeza" },
    { id: "b04", n: 4, title: "Datos y tendencias", grammarLabel: "Modificar comparativos · adjetivos graduables · so / such · enough" },
    { id: "b05", n: 5, title: "Intervenir y aclarar", grammarLabel: "Question tags · modales de permiso y obligación · verbos + preposición" },
    { id: "b06", n: 6, title: "Problemas y causas", grammarLabel: "Modales de deducción (presente y pasado)" },
    { id: "b07", n: 7, title: "Proponer y negociar", grammarLabel: "Condicionales 0, 1 y 2" },
    { id: "b08", n: 8, title: "Lecciones aprendidas", grammarLabel: "Tercer condicional y mixto · wish / if only" },
    { id: "b09", n: 9, title: "Procesos y políticas", grammarLabel: "Pasiva · pronombres reflexivos" },
    { id: "b10", n: 10, title: "Resumir y hacer seguimiento", grammarLabel: "Estilo indirecto: frases, preguntas y verbos" },
    { id: "b11", n: 11, title: "Describir con precisión", grammarLabel: "Relativos especificativos y explicativos · as / like" },
    { id: "b12", n: 12, title: "Argumentar y matizar", grammarLabel: "Although, despite… · verbos + -ing o infinitivo" },
    { id: "b13", n: 13, title: "Cómo ha cambiado la empresa", grammarLabel: "Used to, would y past simple · usos de used to" },
    { id: "b14", n: 14, title: "Hablar como en una reunión real", grammarLabel: "Phrasal verbs · inglés británico y americano · mayúsculas y apóstrofos" }
  ];
  for (const u of UNITS) { u.ready = !!u.ready; u.lessons = u.lessons || []; }
  const unitById = (id) => UNITS.find((u) => u.id === id) || null;
  const isB2 = (id) => /^b(0[1-9]|1[0-4])$/.test(String(id || ""));
  const lessonOf = (unitId, key) => { const u = unitById(unitId); return u ? u.lessons.find((l) => l.key === key) || null : null; };
  const lessonKey = (unitId, key) => `${unitId}.${key}`;

  /* ------------------------------------------------------------ Material */
  const GRAMMAR_POOLS = ["grammar", "errorSpot", "wordOrder"];
  function lessonMaterial(D, unit, l) {
    const B = D.BLOCKS, out = [];
    if (l.type === "gram") {
      const t = new Set(l.topics);
      for (const pool of GRAMMAR_POOLS) for (const it of B[pool] || []) if (t.has(it.topic)) out.push({ pool, it });
    }
    if (l.type === "voc" || l.type === "frases") {
      const ids = new Set(l.ids || []);
      for (const pool of ["everydayVocab", "conversation", "hrVocab"]) for (const it of B[pool] || []) if (ids.has(it.id)) out.push({ pool, it });
    }
    if (l.type === "uoe") {
      for (const it of B.transformations || []) if ((l.structures || []).includes(it.structure)) out.push({ pool: "transformations", it });
      for (const it of B.openCloze || []) if ((l.cloze || []).includes(it.focus)) out.push({ pool: "openCloze", it });
      for (const it of B.wordFormation || []) if ((l.wf || []).includes(it.process)) out.push({ pool: "wordFormation", it });
    }
    return out;
  }
  /* Todo lo practicable de una unidad, para el test, el refuerzo y las revisiones. */
  function material(D, unit) {
    const grammar = [], vocab = [], uoe = [];
    for (const l of unit.lessons) {
      const m = lessonMaterial(D, unit, l);
      if (l.type === "gram") grammar.push(...m);
      if (l.type === "voc" || l.type === "frases") vocab.push(...m);
      if (l.type === "uoe") uoe.push(...m);
    }
    const uniq = (list) => [...new Map(list.map((x) => [x.it.id, x])).values()];
    return { grammar: uniq(grammar), vocab: uniq(vocab), uoe: uniq(uoe) };
  }

  /* ------------------------------------------------------------ Sesiones */
  const close = (n) => ({ key: "close", n, title: "Resumen", minutes: 1, subtitle: "", label: "Resumen" });
  const prep = (ctx) => { ctx.idx = ctx.idx || ACAD.indexAll(ctx.D); return { ex: ACAD.makeEx(ctx), used: new Set(), steps: [] }; };
  const session = (kind, unit, key, ctx, blocks, steps, extra = {}) =>
    ({ kind, unit: unit.id, key, date: ctx.today, blocks, steps: [...steps, { block: "close", type: "close", srs: null }], learnIds: [], ...extra });

  /* ¿Está bien dicha? Una frase de gramática completa, con la respuesta correcta o con una
   * de sus opciones incorrectas (las mismas del ejercicio de elegir, así que el error es
   * el que ya está comprobado). Mitad y mitad, al azar. */
  function judgeStep(it, rnd) {
    const wrongs = (it.options || []).filter((o) => o !== it.answer);
    const right = !wrongs.length || rnd() < 0.5;
    const used = right ? it.answer : wrongs[Math.floor(rnd() * wrongs.length)];
    const fill = (w) => it.sentence.replace("___", w);
    return { type: "judge", srs: it.id, pool: "grammar", shown: fill(used), correct: fill(it.answer), isRight: right,
      used, answer: it.answer, parts: it.sentence.split("___"), why: it.rule || "", ref: it.ref || null };
  }
  /* Empareja: las palabras de la lección con su equivalente corto en español (campo gloss). */
  function matchStep(mat, rnd, S30) {
    const pairs = mat.filter((x) => x.it.term && x.it.gloss).map((x) => ({ id: x.it.id, pool: x.pool, en: x.it.term, es: x.it.gloss }));
    if (pairs.length < 3) return null;
    const en = S30.shuffle(pairs.map((_, i) => i), rnd), es = S30.shuffle(pairs.map((_, i) => i), rnd);
    return { type: "match", srs: null, pairs, en, es };
  }

  function buildGram(ctx, unit, l) {
    const { ex, used, steps } = prep(ctx);
    const mat = lessonMaterial(ctx.D, unit, l);
    const gr = mat.filter((x) => x.pool === "grammar");
    const add = (block, x, mode) => { used.add(x.it.id); steps.push({ block, ...ex(x.pool, x.it, mode) }); };
    const warm = ACAD.pick(ctx, gr, 3, used);
    warm.forEach((x) => add("warm", x, "guided"));
    const F = (ctx.D.FICHAS || {})[l.ficha];
    if (F) steps.push({ block: "learn", type: "ficha", srs: null, ...F, lesson: l.title, unitN: unit.n });
    ACAD.pick(ctx, gr, 4, used).forEach((x) => add("learn", x, "guided"));
    ACAD.pick(ctx, gr, 2, used).forEach((x) => { used.add(x.it.id); steps.push({ block: "learn", ...judgeStep(x.it, ctx.rnd) }); });
    ACAD.pick(ctx, mat.filter((x) => x.pool === "errorSpot"), 2, used).forEach((x) => add("learn", x));
    ACAD.pick(ctx, mat.filter((x) => x.pool === "wordOrder"), 2, used).forEach((x) => add("learn", x));
    ACAD.pick(ctx, gr, 2, used).forEach((x) => add("learn", x, "practice"));
    warm.forEach((x) => steps.push({ block: "final", ...ex(x.pool, x.it, "test"), retry: true }));
    const label = `Unidad ${unit.n} · ${l.title}`;
    return session("leccion", unit, lessonKey(unit.id, l.key), ctx, [
      { key: "warm", n: 1, minutes: 2, title: "Calentamiento", subtitle: "3 preguntas antes de ver la regla. Si fallas, no pasa nada: es para que veas qué ya sabes.", label: `${label} · 1 de 3` },
      { key: "learn", n: 2, minutes: 9, title: "Aprende y practica", subtitle: "La ficha con la regla y ejemplos de trabajo; después, práctica con la corrección al momento.", label: `${label} · 2 de 3` },
      { key: "final", n: 3, minutes: 3, title: "Vuelve a probar", subtitle: "Las 3 preguntas del principio, ahora escribiendo tú la respuesta.", label: `${label} · 3 de 3` },
      close(4)], steps, { lesson: l.key });
  }

  function buildVoc(ctx, unit, l) {
    const { ex, steps } = prep(ctx);
    const mat = lessonMaterial(ctx.D, unit, l);
    for (const x of mat) { steps.push({ block: "learn", ...ctx.S30.Ex.card(x.pool, x.it, ctx.D) }); steps.push({ block: "learn", ...ex(x.pool, x.it, "guided") }); }
    const m = matchStep(mat, ctx.rnd, ctx.S30);
    if (m) steps.push({ block: "final", ...m });
    for (const x of ctx.S30.shuffle(mat, ctx.rnd)) steps.push({ block: "final", ...ctx.S30.Ex.gapType(x.pool, x.it, ctx.rnd) });
    const label = `Unidad ${unit.n} · ${l.title}`;
    return session("leccion", unit, lessonKey(unit.id, l.key), ctx, [
      { key: "learn", n: 1, minutes: 7, title: "Palabras para entender", subtitle: `${mat.length} palabras de reunión: qué significan, un ejemplo y una pregunta para fijarlas.`, label: `${label} · 1 de 2` },
      { key: "final", n: 2, minutes: 5, title: "Empareja y escríbelas tú", subtitle: "Primero une cada palabra con su significado; después, las mismas palabras sin opciones (con pista si la necesitas).", label: `${label} · 2 de 2` },
      close(3)], steps, { lesson: l.key, learnIds: mat.map((x) => x.it.id) });
  }

  function buildFrases(ctx, unit, l) {
    const { ex, used, steps } = prep(ctx);
    const mat = lessonMaterial(ctx.D, unit, l);
    mat.forEach((x) => { used.add(x.it.id); steps.push({ block: "main", ...ex(x.pool, x.it, "guided") }); });
    const more = (ctx.D.BLOCKS.conversation || []).filter((it) => (l.extra || []).includes(it.fn)).map((it) => ({ pool: "conversation", it }));
    ACAD.pick(ctx, more, 3, used).forEach((x) => steps.push({ block: "main", ...ex(x.pool, x.it, "guided") }));
    return session("leccion", unit, lessonKey(unit.id, l.key), ctx, [
      { key: "main", n: 1, minutes: 8, title: l.title, subtitle: "Qué dirías en cada situación. Cada opción trae por qué funciona (o por qué no).", label: `Unidad ${unit.n} · Frases para reuniones` },
      close(2)], steps, { lesson: l.key });
  }

  function buildUoe(ctx, unit, l) {
    const { ex, used, steps } = prep(ctx);
    const mat = lessonMaterial(ctx.D, unit, l);
    const add = (x) => { used.add(x.it.id); steps.push({ block: "main", ...ex(x.pool, x.it, "test") }); };
    ACAD.pick(ctx, mat.filter((x) => x.pool === "transformations"), 3, used).forEach(add);
    ACAD.pick(ctx, mat.filter((x) => x.pool === "openCloze"), 3, used).forEach(add);
    ACAD.pick(ctx, mat.filter((x) => x.pool === "wordFormation"), 2, used).forEach(add);
    const text = l.text && (ctx.D.BLOCKS.uoeTexts || []).find((t) => t.id === l.text);
    if (text) steps.push({ block: "main", ...ex("uoeTexts", text) });
    return session("leccion", unit, lessonKey(unit.id, l.key), ctx, [
      { key: "main", n: 1, minutes: 15, title: "Use of English", subtitle: "Formato del B2 First: transformaciones (parte 4), huecos (parte 2) y formación de palabras (parte 3). La ortografía cuenta.", label: `Unidad ${unit.n} · Use of English` },
      close(2)], steps, { lesson: l.key });
  }

  function buildListen(ctx, unit, l) {
    const [paper, part] = l.paper;
    return session("leccion", unit, lessonKey(unit.id, l.key), ctx, [
      { key: "main", n: 1, minutes: 15, title: "Listening real", subtitle: "Voces reales: un examen de muestra oficial de Cambridge y vídeos con transcripción.", label: `Unidad ${unit.n} · Listening` },
      close(2)], [{ block: "main", type: "listen", srs: null, unit: unit.id, task: ACAD.listening(paper, part), real: ACAD.REAL[l.real] || [] }], { lesson: l.key });
  }

  function buildUsalo(ctx, unit, l) {
    const steps = [{ block: "write", type: "write", srs: null, unit: unit.id, task: l.write.task, checks: l.write.checks, model: l.write.model }];
    const ch = (ctx.D.BLOCKS.challenges || []).find((c) => c.id === l.challenge);
    if (ch) steps.push({ block: "speak", type: "speak", srs: null, unit: unit.id, secs: 60, brief: ch.brief, phrases: (ch.mustUse || []).map((m) => m.t), framework: ch.framework || [], model: ch.modelAnswer, ref: ch.ref || null });
    return session("leccion", unit, lessonKey(unit.id, l.key), ctx, [
      { key: "write", n: 1, minutes: 8, title: "Escríbelo", subtitle: "Tu presentación por escrito, con lo de la unidad. Después, un modelo para comparar.", label: `Unidad ${unit.n} · Úsalo · 1 de 2` },
      { key: "speak", n: 2, minutes: 4, title: "Dilo en voz alta", subtitle: "1 minuto, como si estuvieras en la reunión. Después, el modelo y tu autoevaluación.", label: `Unidad ${unit.n} · Úsalo · 2 de 2` },
      close(3)], steps, { lesson: l.key });
  }

  function buildLesson(ctx, unitId, key) {
    const unit = unitById(unitId), l = lessonOf(unitId, key);
    if (!unit || !l) return null;
    switch (l.type) {
      case "gram": return buildGram(ctx, unit, l);
      case "voc": return buildVoc(ctx, unit, l);
      case "frases": return buildFrases(ctx, unit, l);
      case "uoe": return buildUoe(ctx, unit, l);
      case "listen": return buildListen(ctx, unit, l);
      case "usalo": return buildUsalo(ctx, unit, l);
      default: return null;
    }
  }

  const N_TEST = 12;
  function buildTest(ctx, unitId) {
    const unit = unitById(unitId);
    if (!unit || !unit.ready) return null;
    const { ex, used, steps } = prep(ctx), m = material(ctx.D, unit);
    const add = (x, mode) => steps.push({ block: "main", ...ex(x.pool, x.it, mode) });
    ACAD.pick(ctx, m.grammar, 6, used).forEach((x) => add(x, "test"));
    ACAD.pick(ctx, m.vocab, 4, used).forEach((x) => add(x, x.pool === "conversation" ? "guided" : "test"));
    ACAD.pick(ctx, m.uoe.filter((x) => x.pool !== "uoeTexts"), N_TEST - steps.length, used).forEach((x) => add(x, "test"));
    if (steps.length < N_TEST) ACAD.pick(ctx, [...m.grammar, ...m.vocab], N_TEST - steps.length, used).forEach((x) => add(x, "test"));
    return session("test", unit, `${unit.id}.test`, ctx, [
      { key: "main", n: 1, minutes: 15, title: `Test de la unidad ${unit.n}`, subtitle: `${unit.title}. Sin pistas. Se aprueba con el ${ACAD.PASS} %.`, label: `Unidad ${unit.n} · test · 15 min` }, close(2)], steps);
  }

  function buildRefuerzo(ctx, unitId, failedIds) {
    const unit = unitById(unitId);
    if (!unit) return null;
    const { ex, used, steps } = prep(ctx);
    for (const id of failedIds || []) { const x = ctx.idx[id]; if (x && !used.has(id)) { used.add(id); steps.push({ block: "main", ...ex(x.pool, x.it, "guided") }); } }
    const m = material(ctx.D, unit);
    ACAD.pick(ctx, [...m.grammar, ...m.vocab], Math.max(3, 10 - steps.length), used).forEach((x) => steps.push({ block: "main", ...ex(x.pool, x.it, "practice") }));
    return session("refuerzo", unit, `${unit.id}.refuerzo`, ctx, [
      { key: "main", n: 1, minutes: 15, title: `Refuerzo de la unidad ${unit.n}`, subtitle: "Lo que fallaste en el test, con la explicación, y ejercicios parecidos. Después, repite el test.", label: `Unidad ${unit.n} · refuerzo · 15 min` }, close(2)], steps);
  }

  function buildMonthly(ctx, unitIds) {
    const { ex, used, steps } = prep(ctx), all = { grammar: [], vocab: [], uoe: [] };
    for (const id of unitIds) { const u = unitById(id); if (!u) continue; const m = material(ctx.D, u); all.grammar.push(...m.grammar); all.vocab.push(...m.vocab); all.uoe.push(...m.uoe); }
    ACAD.pick(ctx, all.grammar, 7, used).forEach((x) => steps.push({ block: "main", ...ex(x.pool, x.it, "test") }));
    ACAD.pick(ctx, all.vocab, 5, used).forEach((x) => steps.push({ block: "main", ...ex(x.pool, x.it, "guided") }));
    ACAD.pick(ctx, all.uoe, 16 - steps.length, used).forEach((x) => steps.push({ block: "main", ...ex(x.pool, x.it, "test") }));
    const mixed = ctx.S30.shuffle(steps, ctx.rnd);
    return { kind: "mensual", key: `mensual.${ctx.today}`, date: ctx.today, learnIds: [], steps: [...mixed, { block: "close", type: "close", srs: null }],
      blocks: [{ key: "main", n: 1, minutes: 25, title: "Revisión mensual", subtitle: "Un test mixto de las unidades que has aprobado. Mide si lo aprendido se mantiene.", label: "Revisión mensual · 25 min" }, close(2)] };
  }

  function buildReengage(ctx, unitId) {
    const { ex, used, steps } = prep(ctx);
    ACAD.dueReview(ctx, 10, used).forEach((x) => { used.add(x.it.id); steps.push({ block: "main", ...ex(x.pool, x.it, "practice") }); });
    const u = unitById(unitId);
    if (steps.length < 10 && u && u.ready) { const m = material(ctx.D, u); ACAD.pick(ctx, [...m.grammar, ...m.vocab], 10 - steps.length, used).forEach((x) => steps.push({ block: "main", ...ex(x.pool, x.it, "practice") })); }
    return { kind: "reenganche", key: `reenganche.${ctx.today}`, date: ctx.today, learnIds: [], steps: [...steps, { block: "close", type: "close", srs: null }],
      blocks: [{ key: "main", n: 1, minutes: 15, title: "Repaso de reenganche", subtitle: "Llevas más de una semana sin practicar. Primero, un repaso corto de lo que ya habías visto.", label: "Reenganche · 15 min" }, close(2)] };
  }

  /* Construye cualquier sesión: lo del programa B2 aquí y lo del programa anterior en academia.js. */
  function build(ctx, req) {
    switch (req.kind) {
      case "leccion": return buildLesson(ctx, req.unit, req.lesson);
      case "test": return isB2(req.unit) ? buildTest(ctx, req.unit) : ACAD.build(ctx, req);
      case "refuerzo": return isB2(req.unit) ? buildRefuerzo(ctx, req.unit, req.failed) : ACAD.build(ctx, req);
      case "mensual": return req.b2 ? buildMonthly(ctx, req.units || []) : ACAD.build(ctx, req);
      case "reenganche": return req.b2 ? buildReengage(ctx, req.unit) : ACAD.build(ctx, req);
      default: return ACAD.build(ctx, req);
    }
  }

  /* ------------------------------------------------------------ Estado y guía */
  function unitProgress(ac, unitId) {
    const u = unitById(unitId), lessons = (ac && ac.lessons) || {};
    const done = u ? u.lessons.filter((l) => lessons[lessonKey(unitId, l.key)]).map((l) => l.key) : [];
    const p = ACAD.unitProgress(ac, unitId);
    return { done, lessons: done.length, of: u ? u.lessons.length : 0, best: p.best, last: p.last, passed: p.passed, needsRefuerzo: p.needsRefuerzo };
  }

  function lastActivity(ac) {
    return [ACAD.lastActivity(ac), ...Object.values((ac && ac.lessons) || {})].filter(Boolean).sort().pop() || null;
  }

  /* Qué toca ahora en el programa B2:
   *   1. reenganche si llevas más de 7 días sin practicar;
   *   2. revisión mensual cada 4 semanas, si ya has aprobado alguna unidad B2;
   *   3. refuerzo si suspendiste el último test;
   *   4. la siguiente lección de la unidad en curso, o su test. */
  function next(ac, today) {
    const last = lastActivity(ac);
    const current = UNITS.find((u) => !ACAD.passed(ac, u.id)) || null;
    if (last && ACAD.daysBetween(last, today) > ACAD.REENGAGE_DAYS) {
      return { kind: "reenganche", b2: true, unit: current ? current.id : null, title: "Repaso de reenganche", why: `Llevas ${ACAD.daysBetween(last, today)} días sin practicar: primero un repaso corto.` };
    }
    const closed = UNITS.filter((u) => ACAD.passed(ac, u.id)).map((u) => u.id);
    const lastMonthly = (ac.monthly || []).map((m) => m.date).sort().pop() || ac.start;
    if (closed.length && lastMonthly && ACAD.daysBetween(lastMonthly, today) >= ACAD.MONTH_DAYS) {
      return { kind: "mensual", b2: true, units: closed, title: "Revisión mensual", why: "Han pasado 4 semanas: toca comprobar que lo aprendido se mantiene." };
    }
    if (!current) return { kind: "fin", title: "B2 completado", why: "Has aprobado las 14 unidades." };
    if (!current.ready) return { kind: "pronto", unit: current.id, title: `Unidad ${current.n} · ${current.title}`, why: "Esta unidad está en preparación. Mientras tanto, repasa desde el Temario." };
    const p = unitProgress(ac, current.id);
    if (p.needsRefuerzo) return { kind: "refuerzo", unit: current.id, failed: p.last.failed, title: `Refuerzo · Unidad ${current.n}`, why: `En el test sacaste un ${p.last.pct} %: repasa lo fallado y vuelve a hacerlo.` };
    const l = current.lessons.find((x) => !p.done.includes(x.key));
    if (l) {
      const i = current.lessons.indexOf(l) + 1;
      return { kind: "leccion", unit: current.id, lesson: l.key, type: l.type, title: l.title, subtitle: l.subtitle, why: `Lección ${i} de ${current.lessons.length} · ${TYPES[l.type].label}` };
    }
    return { kind: "test", unit: current.id, title: `Test de la unidad ${current.n}`, why: p.last ? `Último intento: ${p.last.pct} %. Se aprueba con el ${ACAD.PASS} %.` : `Has hecho todas las lecciones. Se aprueba con el ${ACAD.PASS} %.` };
  }

  /* Aplica una sesión terminada al estado de la academia (devuelve un estado nuevo). */
  function finish(ac, session, results, today) {
    if (session.kind !== "leccion") return ACAD.finish(ac, session, results, today);
    const out = { ...ac, lessons: { ...(ac.lessons || {}) } };
    if (!out.start) out.start = today;
    if (!out.lessons[session.key]) out.lessons[session.key] = today;
    return { ac: out, score: ACAD.score(results) };
  }

  const B2 = { TYPES, UNITS, unitById, isB2, lessonOf, lessonKey, lessonMaterial, material, judgeStep, matchStep, buildLesson, buildTest, buildRefuerzo, buildMonthly, buildReengage, build, unitProgress, lastActivity, next, finish };
  if (typeof module !== "undefined" && module.exports) module.exports = B2;
  else root.E20_B2 = B2;
})(typeof window !== "undefined" ? window : globalThis);
