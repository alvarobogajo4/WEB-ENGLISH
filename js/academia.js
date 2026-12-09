/* =============================================================================
 * English Daily — Academia (lógica pura, sin DOM ni localStorage)
 * -----------------------------------------------------------------------------
 * Programa guiado de 16 unidades en 2 etapas (diseño en docs/academia/diseno.md):
 *   Unidad = Clase A (gramática) · Clase B (vocabulario y Use of English) ·
 *            Clase C (escribir, decirlo en corto y listening real) + test.
 *   Cada clase son 3 bloques de 15 minutos que se pueden hacer en días distintos.
 * Cada bloque es una «sesión» con el mismo formato que js/sesion30.js
 * ({ blocks, steps }), y la pinta el mismo reproductor (js/hoy.js).
 * El material sale del contenido ya revisado (ids estables: el progreso se
 * guarda por id). El listening real es el oficial de Cambridge English
 * (exámenes de muestra con audio y clave): la app enlaza, no copia.
 * Se expone en window.E20_ACADEMIA (navegador) y module.exports (tests).
 * ========================================================================== */
(function (root) {
  "use strict";

  /* ------------------------------------------------------------ Estructura */
  const STAGES = [
    { n: 1, title: "B2 sólido", units: ["u01", "u02", "u03", "u04", "u05", "u06", "u07", "u08"] },
    { n: 2, title: "Hacia C1", units: ["u09", "u10", "u11", "u12", "u13", "u14", "u15", "u16"] }
  ];

  const CLASSES = [
    { key: "A", title: "Gramática", blocks: [
      { title: "Repaso y explicación", subtitle: "5 minutos de repaso espaciado y la regla de la unidad, con ejemplos y fuente" },
      { title: "Práctica guiada", subtitle: "Elige la forma correcta: cada fallo trae su explicación" },
      { title: "Práctica difícil", subtitle: "Sin opciones: encuentra el error, ordena la frase y escribe tus frases" }
    ] },
    { key: "B", title: "Vocabulario y Use of English", blocks: [
      { title: "Repaso y expresiones", subtitle: "5 minutos de repaso y las expresiones nuevas de la unidad" },
      { title: "Funciones y expresiones", subtitle: "Qué decir en cada situación, con las expresiones de la unidad" },
      { title: "Use of English", subtitle: "Formatos del examen de Cambridge: transformaciones, huecos y formación de palabras" }
    ] },
    { key: "C", title: "Aplica", blocks: [
      { title: "Repaso y escribir", subtitle: "5 minutos de repaso y un texto corto con lo de la unidad" },
      { title: "Decirlo en corto", subtitle: "1 minuto en voz alta y autoevaluación con los 4 criterios de Cambridge" },
      { title: "Listening real", subtitle: "Un examen de muestra oficial de Cambridge: voces humanas y clave oficial" }
    ] }
  ];
  const BLOCK_MINUTES = 15;
  const PASS = 70;            // % para aprobar el test de unidad (criterio propio, ver diseño)
  const REENGAGE_DAYS = 7;    // días sin clase → repaso de reenganche (criterio propio)
  const MONTH_DAYS = 28;      // revisión mensual cada 4 semanas
  const N_REVIEW = 5;         // ejercicios de repaso al empezar cada clase (≈5 min)
  const N_TEST = 12, N_MONTHLY = 16, N_REENGAGE = 10;

  /* ------------------------------------------------------------ Listening real
   * Exámenes de muestra oficiales de Cambridge English. Cada ZIP trae el examen en PDF,
   * los audios y la clave. Comprobado: las preguntas del examen (versión 2022) encajan
   * con la clave (versión 2015 v2) del mismo ZIP. La clave de la parte 2 admite las
   * palabras entre paréntesis como opcionales («In Part 2, bracketed words … do not
   * have to appear in the answer»). No consta el acento de cada audio ni hay transcripción. */
  const CE = "https://www.cambridgeenglish.org/Images/";
  const PAPERS = {
    b2p1: { exam: "B2 First", n: 1, zip: `${CE}174037-b2-first-sample-paper-1.zip`, mb: 32, pdf: "B2 First sample paper 1 Listening 2022.pdf", keyPdf: "cambridge-english-first-2015-sample-paper-1-answer-keys v2.pdf" },
    b2p2: { exam: "B2 First", n: 2, zip: `${CE}178516-b2-first-sample-paper-2.zip`, mb: 48, pdf: "B2 First sample paper 2 Listening 2022.pdf", keyPdf: "cambridge-english-first-2015-sample-paper-2-answer-keys v2.pdf" },
    c1p1: { exam: "C1 Advanced", n: 1, zip: `${CE}174025-advanced-2015-sample-papers-1.zip`, mb: 37, pdf: "C1 Advanced sample paper 1 Listening 2022.pdf", keyPdf: "cambridge-english-advanced-sample-paper-1-answer-keys v2.pdf" },
    c1p2: { exam: "C1 Advanced", n: 2, zip: `${CE}178484-advanced-2015-sample-papers-2.zip`, mb: 37, pdf: "C1 Advanced sample paper 2 Listening 2022.pdf", keyPdf: "cambridge-english-advanced-2015-sample-paper-2-answer-keys v2.pdf" }
  };
  const LISTEN_GUIDE = { src: "Cambridge English · C1 Advanced teacher guide for Listening (PDF)", url: `${CE}620562-c1-advanced-teacher-guide-for-listening.pdf` };
  const SELF_ACCESS_C1 = { src: "Cambridge English · C1 Advanced self-access: Listening Part 1 (PDF)", url: `${CE}583523-c1-advanced-self-access-learning-listening-part-1-multiple-choice.pdf` };

  const ABC = ["A", "B", "C"], ABCD = ["A", "B", "C", "D"], AH = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const B2_PARTS = {
    1: { task: "8 situaciones cortas. Para cada una, una pregunta: elige A, B o C.", first: 1, choices: ABC },
    2: { task: "Una persona habla. Completa 10 frases con una palabra o una frase corta.", first: 9, choices: null },
    3: { task: "5 personas hablan del mismo tema. Elige de la lista (A–H) lo que dice cada una. Sobran 3 letras.", first: 19, choices: AH },
    4: { task: "Una entrevista. 7 preguntas: elige A, B o C.", first: 24, choices: ABC }
  };
  const C1_PARTS = {
    1: { task: "3 conversaciones cortas, 2 preguntas cada una: elige A, B o C.", first: 1, choices: ABC },
    2: { task: "Una persona habla. Completa 8 frases con una palabra o una frase corta.", first: 7, choices: null },
    3: { task: "Una entrevista. 6 preguntas: elige A, B, C o D.", first: 15, choices: ABCD },
    4: { task: "5 personas, dos tareas: para cada persona elige de la lista A–H en la tarea 1 (21–25) y en la tarea 2 (26–30).", first: 21, choices: AH }
  };
  const KEYS = {
    b2p1: { 1: "B B A C C A A A", 2: ["(great) name", "chest", "northern", "forests", "(the) winter", "(the/some) human(s)", "berries", "(a) platform", "(small/little) mice", "(funny) diary"], 3: "G B A H F", 4: "C B C A A A B" },
    b2p2: { 1: "C A C B C B A C", 2: ["internet", "history", "caravan", "party", "sun(-)rise", "shoulders", "tracks", "plants", "airport", "January"], 3: "D H A G C", 4: "B B A B C A C" },
    c1p1: { 1: "A B C A C A", 2: ["report", "fire", "(red) tea", "safari truck", "needle(s)", "(deep) orange", "paradise", "roof"], 3: "C B C B A D", 4: "C D A G E D C E B G" },
    c1p2: { 1: "C B C A C A", 2: ["climate change", "oil", "raw materials", "(small) stones", "brown", "single(-)use", "surf(-)board", "seaweed"], 3: "B C D A C A", 4: "F H D B G E F A C D" }
  };
  /* Audios de cada parte (nombre del archivo dentro del ZIP) y duración medida.
   * B2 First n.º 1 trae el listening en un solo archivo: el minuto de inicio de las partes
   * 2–4 es aproximado, medido por las pausas largas de la grabación (que anuncia cada parte). */
  const AUDIO = {
    b2p1: { 1: { files: ["cambridge-english-first-2015-sample-paper-1-listening-audio-file v2.mp3"], from: "0:00", to: "12:25" },
            2: { files: ["cambridge-english-first-2015-sample-paper-1-listening-audio-file v2.mp3"], from: "12:25", to: "22:23", approx: true },
            3: { files: ["cambridge-english-first-2015-sample-paper-1-listening-audio-file v2.mp3"], from: "22:23", to: "30:07", approx: true },
            4: { files: ["cambridge-english-first-2015-sample-paper-1-listening-audio-file v2.mp3"], from: "30:07", to: "39:37", approx: true } },
    b2p2: { 1: { files: ["cambridge-english-first-2015-sample-paper-2-listening-audio-file-part-1 v2.mp3"], minutes: 13 },
            2: { files: ["cambridge-english-first-2015-sample-paper-2-listening-audio-file-part-2 v2.mp3"], minutes: 9 },
            3: { files: ["cambridge-english-first-2015-sample-paper-2-listening-audio-file-part-3 v2.mp3"], minutes: 8 },
            4: { files: ["cambridge-english-first-2015-sample-paper-2-listening-audio-file-part-4 v2.mp3"], minutes: 15 } },
    c1p1: { 1: { files: ["cambridge-english-advanced-sample-paper-1-listening-part-1-extract-1 v2.mp3", "cambridge-english-advanced-sample-paper-1-listening-part-1-extract-2 v2.mp3", "cambridge-english-advanced-sample-paper-1-listening-part-1-extract-3 v2.mp3"], minutes: 9 },
            2: { files: ["cambridge-english-advanced-sample-paper-1-listening-part-2 v2.mp3"], minutes: 7 },
            3: { files: ["cambridge-english-advanced-sample-paper-1-listening-part-3 v2.mp3"], minutes: 11 },
            4: { files: ["cambridge-english-advanced-sample-paper-1-listening-part-4 v2.mp3"], minutes: 14 } },
    c1p2: { 1: { files: ["cambridge-english-advanced-sample-paper-2-listening-audio-file-part-1-1.mp3", "cambridge-english-advanced-sample-paper-2-listening-audio-file-part-1-2.mp3", "cambridge-english-advanced-sample-paper-2-listening-file-part-1-3.mp3"], minutes: 10 },
            2: { files: ["cambridge-english-advanced-sample-paper-2-listening-audio-file-part-2.mp3"], minutes: 8 },
            3: { files: ["cambridge-english-advanced-sample-paper-2-listening-audio-file-part-3.mp3"], minutes: 12 },
            4: { files: ["cambridge-english-advanced-sample-paper-2-listening-audio-file-part-4.mp3"], minutes: 15 } }
  };

  /* «(the/some) human(s)» → todas las formas que admite la clave, en minúsculas. */
  function expandKey(pattern) {
    const m = /\(([^)]*)\)/.exec(pattern);
    if (!m) return [pattern.replace(/\s+/g, " ").trim().toLowerCase()];
    const alts = ["", ...m[1].split("/")];
    const out = new Set();
    for (const a of alts) for (const x of expandKey(pattern.slice(0, m.index) + a + pattern.slice(m.index + m[0].length))) out.add(x);
    return [...out];
  }
  const normAns = (s) => String(s || "").toLowerCase().replace(/[.,;:!?"“”]+/g, " ").replace(/\s+/g, " ").trim();

  /* Escucha del tema de la unidad: voces reales en páginas de aprendizaje con transcripción
   * y, según la web, ficha, quiz o actividades. Cada enlace se abrió y comprobó el 9 de
   * diciembre de 2026: título, qué trae y quién habla. Solo se indica el país o el acento
   * cuando la propia página lo dice. */
  const BBC6 = (path, title, hosts, extra = "") => ({ site: "BBC Learning English · 6 Minute English", title, url: `https://www.bbc.co.uk/learningenglish/english/features/${path}`,
    voices: `${hosts}, presentadores de la BBC`,
    has: `Programa de unos 6 minutos en vídeo, con lista de vocabulario y transcripción en la misma página (la BBC avisa de que no es palabra por palabra).${extra}` });
  const WS = " También ficha descargable en PDF.", WSQ = " También ficha descargable en PDF y quiz interactivo.";
  const ABCBE = (path, title) => ({ site: "ABC Education (Australia) · Business English", title, url: `https://www.abc.net.au/education/learn-english/${path}`,
    voices: "Lección en vídeo de la ABC, la televisión pública australiana", has: "Vídeo con transcripción y explicación del lenguaje." });
  const TED = (path, title, who) => ({ site: "TED", title, url: `https://www.ted.com/talks/${path}`,
    voices: `${who}, charla real ante público`, has: "Vídeo con subtítulos y transcripción (pestaña «Transcript»)." });
  const REAL = {
    u01: [{ ...ABCBE("business-english-ep1-introductions/101876812", "Business English Ep1: Introductions"), focus: "Apunta 3 frases para presentarte o presentar a alguien en una reunión." },
          { ...BBC6("6-minute-english/ep-191212", "Chatting to new people", "Neil y Georgina"), focus: "¿Qué dice la investigación sobre hablar con desconocidos? Apunta 2 expresiones para empezar una conversación." }],
    u02: [{ ...BBC6("6-minute-english/ep-210121", "What makes a good story?", "Neil y Georgina"), focus: "¿Por qué contamos historias, según el programa? Fíjate en los tiempos del pasado cuando cuentan algo." }],
    u03: [{ ...BBC6("6-minute-english/ep-190912", "Is tourism harmful?", "Rob y Sam"), focus: "¿Qué restricciones han puesto algunas ciudades y por qué? Apunta 3 palabras de viajes." }],
    u04: [{ ...BBC6("6-minute-english_2025/ep-250116", "Which country has the best schools?", "Beth y Phil", WS), focus: "¿Cómo se comparan los sistemas educativos? Apunta los comparativos que oigas." },
          { site: "ELLLO · Views #1470", title: "Media - Then and Now", url: "https://elllo.org/english/1451/1470-MegTodd-CompareMedia.htm",
            voices: "Meg y Todd, conversación real sin guion", has: "Grabación con transcripción («Script»), vocabulario y quiz.", focus: "¿Las películas de hoy son mejores que antes? Apunta cómo dan su opinión y comparan." }],
    u05: [{ ...ABCBE("business-english-ep2-office-conversations/101876882", "Business English Ep2: Office Conversations"), has: "Vídeo con transcripción, explicación y actividades.", focus: "Fíjate en las preguntas que mantienen viva una conversación de oficina. Apunta 3." }],
    u06: [{ ...BBC6("6-minute-english_2022/ep-220908", "Are you following your dreams?", "Neil y Beth"), focus: "¿Qué hicieron las dos personas que siguieron sus sueños? Busca frases sobre lo que habría pasado o lo que desean." }],
    u07: [{ ...ABCBE("business-english-ep5-data-and-trends/101876888", "Business English Ep5: Data and Trends"), focus: "Apunta los verbos para describir subidas y bajadas, y los tiempos que usan con los datos." },
          { site: "ELLLO · Views #1155 (C1)", title: "Economics in Australia", url: "https://elllo.org/english/1151/T1155-Alex-Economy.html",
            voices: "Alex, de Australia (lo dice la página), con Maria", has: "Audio con transcripción («Script»), vocabulario y quiz.", focus: "¿Por qué le fue bien a la economía australiana, según Alex? Apunta las causas y sus consecuencias." }],
    u08: [{ ...BBC6("6-minute-english_2025/ep-251023", "Did a civilisation exist on Earth before humans?", "Beth y Phil", WSQ), focus: "Fíjate en cómo especulan: might, could, must… Apunta 3 frases." }],
    u09: [{ ...BBC6("6-minute-english_2022/ep-221215", "Are opinion polls accurate?", "Neil y Sam"), focus: "Resume en 3 frases, en estilo indirecto, lo que cuentan sobre las encuestas." }],
    u10: [{ ...ABCBE("business-english-ep3-negotiations/101876884", "Business English Ep3: Negotiations"), has: "Vídeo con transcripción, explicación y actividades.", focus: "Fíjate en las question tags (…, isn't it?) que usan para negociar sin sonar duros." }],
    u11: [{ ...BBC6("6-minute-english_2026/ep-260702", "Rude emails", "Phil y Becca", WSQ), focus: "¿Qué hace que un email suene grosero? Apunta 2 formas de decir algo difícil con tacto." }],
    u12: [{ ...TED("julian_treasure_how_to_speak_so_that_people_want_to_listen", "How to speak so that people want to listen", "Julian Treasure"), focus: "Apunta cómo estructura la charla y 3 consejos sobre la voz." }],
    u13: [{ ...BBC6("6-minute-english/ep-200206", "Is it good to disagree?", "Sam y Rob"), focus: "Fíjate en cómo matizan y conceden antes de discrepar. Apunta 2 expresiones." }],
    u14: [{ ...BBC6("6-minute-english_2025/ep-251127", "How are influencers affecting politics?", "Beth y Pippa", WSQ), focus: "¿Qué opinas tú? Apunta 3 palabras para debatir sobre redes sociales y política." }],
    u15: [{ ...BBC6("6-minute-english_2026/ep-260115", "What English phrases really mean", "Pippa y Beth", WSQ), focus: "Apunta 3 frases británicas que no significan lo que parece, y lo que significan de verdad." }],
    u16: [{ ...BBC6("6-minute-english/ep-211118", "Why we forget the things we learn", "Georgina y Rob"), focus: "¿Qué ayuda a recordar lo aprendido? Piensa cómo aplicarlo para seguir después del curso." },
          { ...TED("celeste_headlee_10_ways_to_have_a_better_conversation", "10 ways to have a better conversation", "Celeste Headlee, presentadora de radio"), focus: "Apunta sus 10 consejos y elige 2 para tu próxima conversación en inglés." }]
  };

  function listening(paperId, part) {
    const P = PAPERS[paperId], parts = paperId.startsWith("b2") ? B2_PARTS : C1_PARTS, meta = parts[part];
    const raw = KEYS[paperId][part];
    const list = Array.isArray(raw) ? raw : raw.split(" ");
    return {
      id: `${paperId}-${part}`, paper: paperId, exam: P.exam, paperN: P.n, part, zip: P.zip, mb: P.mb, pdf: P.pdf, keyPdf: P.keyPdf,
      task: meta.task, choices: meta.choices, audio: AUDIO[paperId][part],
      questions: list.map((k, i) => ({ n: meta.first + i, key: k, accepted: meta.choices ? [k.toLowerCase()] : expandKey(k) })),
      ref: [{ src: `Cambridge English · ${P.exam} sample paper ${P.n} (examen, audio y clave)`, url: P.zip }, LISTEN_GUIDE, ...(paperId === "c1p1" && part === 1 ? [SELF_ACCESS_C1] : [])]
    };
  }
  function checkListening(task, answers) {
    const res = task.questions.map((q) => {
      const given = normAns(answers && answers[q.n]);
      return { n: q.n, given, ok: !!given && q.accepted.includes(given), key: q.key };
    });
    return { ok: res.filter((r) => r.ok).length, total: res.length, res };
  }

  /* ------------------------------------------------------------ Las 16 unidades
   * grammar: temas (campo topic/structure) de gramática, error, orden y transformaciones.
   * vocab: [pool, campo, valores] del contenido ya revisado.
   * uoe: huecos (focus), formación de palabras (process) o un texto completo.
   * challenge: reto ya revisado que da el modelo y las frases clave de «Decirlo en corto».
   * gloss: audios antiguos (voces sintéticas) cuyo glosario pasa a la clase B. */
  const UNITS = [
    { id: "u01", n: 1, stage: 1, title: "Tu trabajo y tu día a día",
      goal: "Hablar de lo que haces, lo que estás haciendo estos meses y desde cuándo.",
      grammarLabel: "Present simple y continuous · present perfect (+ for/since) · present perfect continuous",
      fnLabel: "Presentarte, small talk y mantener la conversación",
      grammar: ["Present simple / continuous", "Present perfect", "Present perfect + for/since", "Present perfect: experiencias", "Present perfect continuous"],
      vocab: [["conversation", "fn", ["smalltalk", "follow"]], ["idioms", "register", ["friends"]], ["connectors", "fn", ["addition"]]],
      uoe: { cloze: ["auxiliary", "verbForm"], wf: ["noun"], text: "UT-008" },
      challenge: "B4-026", listen: ["b2p2", 1], gloss: ["L-007", "L-013"],
      write: { task: "Preséntate por escrito (80–100 palabras): a qué te dedicas, qué estás haciendo estos meses y desde cuándo.", checks: ["Present simple para lo habitual", "Present continuous para lo temporal de estos meses", "Present perfect con for o since", "Una pregunta para seguir la conversación"] } },
    { id: "u02", n: 2, stage: 1, title: "Contar historias",
      goal: "Contar una anécdota con orden y ritmo, y reaccionar a la de otro.",
      grammarLabel: "Past simple, continuous y perfect · used to / would · be used to",
      fnLabel: "Contar, reaccionar y mostrar interés",
      grammar: ["Past simple", "Past continuous", "Tiempos narrativos", "Past perfect", "Used to", "Be used to", "Get used to"],
      vocab: [["conversation", "fn", ["story", "react", "empathy"]], ["connectors", "fn", ["sequence"]], ["idioms", "register", ["any"]]],
      uoe: { cloze: ["verbForm", "linker"], wf: ["adjective"], text: "UT-001" },
      challenge: "B4-023", listen: ["b2p2", 2], gloss: ["L-016", "L-023"],
      write: { task: "Cuenta una anécdota de trabajo o de viaje (100–120 palabras) y añade una costumbre que tenías antes.", checks: ["Past continuous para el fondo de la historia", "Past simple para lo que pasó", "Past perfect para algo anterior", "Used to o would para la costumbre"] } },
    { id: "u03", n: 3, stage: 1, title: "Planes, viajes y gestiones",
      goal: "Hablar de planes y resolver gestiones de viaje con cortesía.",
      grammarLabel: "Futuros · futuro tras when · preguntas",
      fnLabel: "Pedir con cortesía y resolver problemas",
      grammar: ["Future: planes", "Future: decisiones", "Presente continuo: planes", "Futuro continuo", "Futuro tras when", "Preguntas"],
      vocab: [["conversation", "fn", ["recommend", "leave", "topic"]], ["everydayVocab", "type", ["phrasal", "collocation"]], ["connectors", "fn", ["purpose"]]],
      uoe: { cloze: ["preposition", "fixedPhrase"], wf: ["verb", "adverb"], text: "UT-005" },
      challenge: "B4-018", listen: ["b2p2", 3], gloss: ["L-017", "L-001"],
      write: { task: "Escribe un correo (80–100 palabras) para cambiar una reserva o resolver una incidencia de viaje.", checks: ["Un futuro para tus planes", "Una petición cortés (Could you…? / Would it be possible…?)", "Una pregunta indirecta", "Un cierre con el siguiente paso"] } },
    { id: "u04", n: 4, stage: 1, title: "Comparar y opinar",
      goal: "Comparar opciones y defender tu opinión con argumentos.",
      grammarLabel: "Comparativos y superlativos · so / such · too / enough · as / like",
      fnLabel: "Opinar y justificar · contraste y adición",
      grammar: ["Comparativos", "Superlativos", "So / such", "Too / enough", "As vs like"],
      vocab: [["conversation", "fn", ["opinion", "agree"]], ["connectors", "fn", ["contrast", "example"]], ["natural", "topic", ["Gustos", "Decidir", "Proponer planes"]]],
      uoe: { cloze: ["comparison", "quantifier"], wf: ["adjective", "negative"], text: null },
      challenge: "B4-024", listen: ["b2p2", 4], gloss: ["L-014"],
      write: { task: "Compara dos opciones (ciudades, herramientas o trabajos) en unas 100 palabras y di cuál prefieres y por qué.", checks: ["Un comparativo y un superlativo", "So o such", "Too o enough", "Un conector de contraste"] } },
    { id: "u05", n: 5, stage: 1, title: "Reuniones: intervenir y aclarar",
      goal: "Intervenir, pedir aclaraciones y comprobar que has entendido.",
      grammarLabel: "Modales de petición y permiso · preguntas indirectas · verbo + preposición",
      fnLabel: "Interrumpir, aclarar, comprobar y ganar tiempo",
      grammar: ["Modales", "Diplomacia", "Pedir permiso", "Preguntas indirectas", "Verbo + preposición", "Adjetivo + preposición"],
      vocab: [["meetingMoves", "fn", ["interrupt", "clarify", "check", "add", "time"]]],
      uoe: { cloze: ["preposition", "pronoun"], wf: ["noun"], text: "UT-004" },
      challenge: "B4-014", listen: ["b2p1", 1], gloss: ["L-002", "L-019"],
      write: { task: "Escribe 5 frases que dirías en una reunión: para interrumpir, aclarar, comprobar que entiendes, añadir algo y ganar tiempo.", checks: ["Una petición con could o would", "Una pregunta indirecta", "Una frase para ganar tiempo", "Un verbo con su preposición correcta"] } },
    { id: "u06", n: 6, stage: 1, title: "Condiciones e hipótesis",
      goal: "Proponer, valorar opciones y hablar de lo que pudo ser.",
      grammarLabel: "Condicionales 1, 2 y 3 · unless · wish · should have",
      fnLabel: "Proponer, valorar y lamentar",
      grammar: ["1st conditional", "2nd conditional", "3rd conditional", "Unless", "Wish", "Should have"],
      vocab: [["connectors", "fn", ["condition"]], ["meetingMoves", "fn", ["opinion"]], ["idioms", "register", ["work"]]],
      uoe: { cloze: ["auxiliary", "linker"], wf: ["negative"], text: null },
      challenge: "B4-015", listen: ["b2p1", 2], gloss: ["L-011"],
      write: { task: "Propón un cambio en tu trabajo o en tu vida (unas 100 palabras): qué pasaría si…, qué habría pasado si… y qué te gustaría.", checks: ["Un 1.º o 2.º condicional", "Un 3.er condicional", "Wish o should have", "Unless"] } },
    { id: "u07", n: 7, stage: 1, title: "Datos, cambios y causas",
      goal: "Explicar cifras, cambios y sus causas con precisión.",
      grammarLabel: "Pasiva · have something done · cuantificadores · preposiciones con datos",
      fnLabel: "Explicar cifras, causas y consecuencias",
      grammar: ["Pasiva", "Pasiva + phrasal", "Have something done", "Preposiciones con datos", "Cuantificadores", "Incontables"],
      vocab: [["hrVocab", "type", ["HR term"]], ["connectors", "fn", ["cause", "result"]], ["meetingMoves", "fn", ["correct"]]],
      uoe: { cloze: ["quantifier", "preposition"], wf: ["noun", "internal"], text: "UT-007" },
      challenge: "B4-034", listen: ["b2p1", 3], gloss: ["L-006", "L-010"],
      write: { task: "Explica un dato o un cambio (80–100 palabras): qué ha cambiado, por qué y qué consecuencias tiene.", checks: ["Una pasiva", "Una preposición con datos (by, from… to, of)", "Un conector de causa o consecuencia", "Un cuantificador"] } },
    { id: "u08", n: 8, stage: 1, title: "Especular y deducir",
      goal: "Especular con prudencia y llegar a una decisión.",
      grammarLabel: "Deducción en presente y pasado · supposed to",
      fnLabel: "Especular, evaluar y decidir · cierre de etapa",
      grammar: ["Deducción", "Deducción en pasado", "Supposed to"],
      vocab: [["meetingMoves", "fn", ["agree", "disagree"]], ["collocations", "type", ["idiom"]], ["conversation", "fn", ["disagree"]]],
      uoe: { cloze: ["verbForm", "auxiliary"], wf: ["adverb"], text: null },
      challenge: "B4-021", listen: ["b2p1", 4], gloss: ["L-003", "L-020"],
      write: { task: "Elige entre tres opciones y justifica tu decisión (unas 100 palabras), especulando sobre qué puede pasar con cada una.", checks: ["Must, might o can't para deducir", "Una deducción en pasado (must have / can't have / could have)", "Supposed to", "Una conclusión clara"] } },
    { id: "u09", n: 9, stage: 2, title: "Informar y resumir",
      goal: "Contar lo que se dijo y resumirlo en pocas frases.",
      grammarLabel: "Estilo indirecto · verbos para citar · pasiva impersonal",
      fnLabel: "Updates y resúmenes",
      grammar: ["Estilo indirecto", "Say vs tell", "Suggest", "Pasiva impersonal"],
      vocab: [["meetingMoves", "fn", ["close", "present"]], ["connectors", "fn", ["conclusion", "reformulate"]], ["registerUpgrade", "domain", ["stakeholders", "operations"]]],
      uoe: { cloze: ["linker", "relative"], wf: ["noun"], text: null },
      challenge: "B4-020", listen: ["c1p1", 1], gloss: ["L-004", "L-009"],
      write: { task: "Resume una reunión o una noticia (unas 100 palabras) en estilo indirecto.", checks: ["Estilo indirecto con el tiempo bien cambiado", "Un verbo para citar (suggest, explain, warn…)", "Say o tell bien usados", "Una pasiva impersonal (It is said / expected that…)"] } },
    { id: "u10", n: 10, stage: 2, title: "Negociar y decir que no con tacto",
      goal: "Negociar y decir que no sin cerrar puertas.",
      grammarLabel: "Would rather · had better · gerundio e infinitivo",
      fnLabel: "Subir de registro y suavizar",
      grammar: ["Would rather", "Had better", "Gerundio", "Infinitivo", "Make vs do"],
      vocab: [["registerUpgrade", "domain", ["leadership", "strategy", "finance"]], ["meetingMoves", "fn", ["redirect"]]],
      uoe: { cloze: ["fixedPhrase", "phrasal"], wf: ["negative"], text: null },
      challenge: "B4-004", listen: ["c1p1", 2], gloss: ["L-012"],
      write: { task: "Escribe un correo diciendo que no a una petición (80–100 palabras), con tacto y una alternativa.", checks: ["Un rechazo suavizado", "Would rather o had better", "Una alternativa concreta", "Registro profesional de principio a fin"] } },
    { id: "u11", n: 11, stage: 2, title: "Dar y recibir feedback",
      goal: "Dar feedback concreto y reconocer errores con naturalidad.",
      grammarLabel: "Frases escindidas · énfasis · verbo + -ing / to",
      fnLabel: "Feedback concreto",
      grammar: ["Énfasis (cleft)", "Stop + -ing / to", "Gerundio tras preposición", "Look forward to + -ing", "Verbo + objeto"],
      vocab: [["registerUpgrade", "domain", ["data"]], ["conversation", "fn", ["empathy"]], ["idioms", "register", ["work"]]],
      uoe: { cloze: ["relative", "article"], wf: ["adjective"], text: "UT-003" },
      challenge: "B4-036", listen: ["c1p1", 3], gloss: ["L-005", "L-024"],
      write: { task: "Escribe un feedback breve (80–100 palabras): algo concreto que salió bien, algo que mejorar y una propuesta.", checks: ["Una frase escindida (What I liked was…)", "Un ejemplo concreto", "Verbo + -ing o + to bien elegido", "Una propuesta para la próxima vez"] } },
    { id: "u12", n: 12, stage: 2, title: "Presentar y persuadir",
      goal: "Estructurar una presentación y convencer.",
      grammarLabel: "Inversión · nominalización · posición del adverbio",
      fnLabel: "Estructurar, ordenar y concluir",
      grammar: ["Inversión", "Nominalización", "Posición del adverbio"],
      vocab: [["idioms", "register", ["presentation"]], ["connectors", "fn", ["sequence", "conclusion"]], ["meetingMoves", "fn", ["present"]]],
      uoe: { cloze: ["linker", "auxiliary"], wf: ["noun", "internal"], text: null },
      challenge: "B4-016", listen: ["c1p1", 4], gloss: ["L-008", "L-022"],
      write: { task: "Escribe la apertura de una presentación (80–100 palabras): un gancho, el objetivo y la estructura.", checks: ["Un gancho al principio", "Una inversión (Not only… / Never…)", "Conectores de secuencia", "Una nominalización"] } },
    { id: "u13", n: 13, stage: 2, title: "Matizar y conceder",
      goal: "Conceder un punto y rebatirlo sin sonar brusco.",
      grammarLabel: "Concesión · no matter · condicional mixto",
      fnLabel: "Matizar, conceder y rebatir",
      grammar: ["Concesión", "No matter", "Condicional mixto"],
      vocab: [["connectors", "fn", ["concession", "contrast"]], ["conversation", "fn", ["disagree"]], ["meetingMoves", "fn", ["disagree"]]],
      uoe: { cloze: ["linker", "comparison"], wf: ["negative", "adverb"], text: null },
      challenge: "B4-002", listen: ["c1p2", 1], gloss: ["L-015"],
      write: { task: "Escribe un párrafo argumentativo (unas 120 palabras): concede un punto de la otra postura y rebátelo.", checks: ["Una concesión (Although / Despite / Admittedly)", "No matter + palabra interrogativa", "Un condicional mixto", "Tu postura al final"] } },
    { id: "u14", n: 14, stage: 2, title: "Actualidad y debate",
      goal: "Opinar sobre temas de actualidad con argumentos y ejemplos.",
      grammarLabel: "Relativos · what / which · artículos · cuantificadores",
      fnLabel: "Debatir temas de actualidad",
      grammar: ["Relativos", "What vs which", "Artículos", "Cuantificadores"],
      vocab: [["natural", "topic", ["Calcos del español", "Discrepar con tacto", "Datos"]], ["collocations", "type", ["collocation"]], ["idioms", "register", ["any"]]],
      uoe: { cloze: ["relative", "article"], wf: ["noun", "plural"], text: "UT-006" },
      challenge: "B4-030", listen: ["c1p2", 2], gloss: ["L-018"],
      write: { task: "Da tu opinión sobre un tema de actualidad (120–150 palabras): argumentos, un ejemplo y una conclusión.", checks: ["Una relativa con which que se refiera a toda la frase", "Artículos bien usados (sin «the» genérico de más)", "Un ejemplo concreto", "Una conclusión"] } },
    { id: "u15", n: 15, stage: 2, title: "Sonar natural",
      goal: "Evitar calcos del español y usar phrasal verbs y expresiones.",
      grammarLabel: "Falsos amigos · calcos · verbos que se confunden",
      fnLabel: "Registro y trampas del español",
      grammar: ["Falsos amigos", "Calcos del español", "Verbos que se confunden", "-ed / -ing", "Preposiciones de tiempo", "Preposiciones de lugar"],
      vocab: [["phrasalVerbs", "level", ["b2", "c1"]], ["traps", "category", ["false_friend", "calque", "nuance", "register"]], ["collocations", "type", ["phrasal"]]],
      uoe: { cloze: ["phrasal", "fixedPhrase"], wf: ["internal"], text: "UT-002" },
      challenge: "B4-029", listen: ["c1p2", 3], gloss: ["L-021"],
      write: { task: "Escribe un mensaje informal a un compañero (80–100 palabras) con 3 phrasal verbs y 2 expresiones de la unidad.", checks: ["3 phrasal verbs", "2 expresiones de la unidad", "Ningún falso amigo", "Tono informal pero correcto"] } },
    { id: "u16", n: 16, stage: 2, title: "Repaso final",
      goal: "Comprobar lo aprendido en todo el programa.",
      grammarLabel: "Todo lo anterior",
      fnLabel: "Repaso de todas las funciones",
      grammar: [],
      vocab: [],
      uoe: { cloze: [], wf: [], text: null },
      challenge: "B4-032", listen: ["c1p2", 4], gloss: [],
      write: { task: "Texto final (unas 150 palabras): cómo ha cambiado tu inglés en estos meses y qué vas a hacer para seguir mejorando.", checks: ["Present perfect para el cambio", "Un futuro para tus planes", "Una concesión", "Conectores variados"] } }
  ];
  const unitById = (id) => UNITS.find((u) => u.id === id) || null;

  /* ------------------------------------------------------------ Material de cada unidad */
  const GRAMMAR_POOLS = ["grammar", "errorSpot", "wordOrder", "transformations"];
  const CHUNK_POOLS = ["connectors", "phrasalVerbs", "idioms", "collocations", "everydayVocab", "hrVocab"];
  const SITUATION_POOLS = ["conversation", "meetingMoves", "registerUpgrade", "natural", "traps"];
  const ALL_POOLS = [...GRAMMAR_POOLS, ...CHUNK_POOLS, ...SITUATION_POOLS, "openCloze", "wordFormation", "uoeTexts"];
  const lvl = (it) => it.level || "b2";

  function material(D, unit) {
    const B = D.BLOCKS;
    // Unidad 16: todo lo de las anteriores.
    if (!unit.grammar.length && !unit.vocab.length) {
      const acc = { grammar: [], vocab: [], uoe: [] };
      for (const u of UNITS) if (u.id !== unit.id) { const m = material(D, u); acc.grammar.push(...m.grammar); acc.vocab.push(...m.vocab); acc.uoe.push(...m.uoe); }
      const uniq = (l) => [...new Map(l.map((x) => [x.it.id, x])).values()];
      return { grammar: uniq(acc.grammar), vocab: uniq(acc.vocab), uoe: uniq(acc.uoe) };
    }
    const topics = new Set(unit.grammar);
    const grammar = [];
    for (const pool of ["grammar", "errorSpot", "wordOrder"]) for (const it of B[pool] || []) if (topics.has(it.topic)) grammar.push({ pool, it });
    const vocab = [];
    for (const [pool, field, values] of unit.vocab) for (const it of B[pool] || []) if (values.includes(it[field])) vocab.push({ pool, it });
    const uoe = [];
    for (const it of B.transformations || []) if (topics.has(it.structure)) uoe.push({ pool: "transformations", it });
    for (const it of B.openCloze || []) if (unit.uoe.cloze.includes(it.focus)) uoe.push({ pool: "openCloze", it });
    for (const it of B.wordFormation || []) if (unit.uoe.wf.includes(it.process)) uoe.push({ pool: "wordFormation", it });
    return { grammar, vocab, uoe };
  }

  /* Índice id → { pool, it } de todo lo que puede salir en la academia. */
  function indexAll(D) {
    const idx = {};
    for (const pool of ALL_POOLS) for (const it of D.BLOCKS[pool] || []) idx[it.id] = { pool, it };
    return idx;
  }

  /* ------------------------------------------------------------ Ejercicios */
  function makeEx(ctx) {
    const { D, S30, rnd, view } = ctx;
    const Ex = S30.Ex, shuffle = (a) => S30.shuffle(a, rnd);
    const seen = (id) => ((view.items || {})[id] || {}).seen || 0;
    const fnLabel = (pool, it) => (D.MOVE_FUNCTIONS || {})[it.fn] || "";
    return function ex(pool, it, mode = "practice") {
      switch (pool) {
        case "grammar":
          if (mode === "guided") return { ...Ex.choose(pool, it, rnd), prompt: "Elige la forma correcta.", why: it.rule || "" };
          { const g = Ex.gapType(pool, it, rnd); return { ...g, why: it.rule || "", hintOptions: mode === "test" ? null : g.hintOptions }; }
        case "errorSpot": return Ex.spot(it);
        case "wordOrder": return Ex.order(it);
        case "transformations": return Ex.reformulate(it);
        case "openCloze": return Ex.part2(it, D);
        case "wordFormation": return Ex.part3(it, D);
        case "uoeTexts": return Ex.cloze(it);
        case "conversation":
        case "meetingMoves":
          return { type: "choose", srs: it.id, pool, prompt: `${fnLabel(pool, it) ? `${fnLabel(pool, it)} · ` : ""}${it.situation}`, sentence: null, options: shuffle([it.answer, ...(it.distractors || [])]), answer: it.answer, why: it.note || "", ref: it.ref || null };
        case "registerUpgrade":
          return { type: "choose", srs: it.id, pool, prompt: "Elige la versión más profesional (de B2 a C1).", source: it.plain, sentence: null, options: shuffle([it.c1, ...(it.distractors || [])]), answer: it.c1, why: it.whyItWorks || "", ref: it.ref || null };
        case "natural":
          return { type: "choose", srs: it.id, pool, prompt: "¿Cuál suena natural?", sentence: null, options: shuffle([it.natural, it.unnatural]), answer: it.natural, why: it.why || "", ref: it.ref || null };
        case "traps":
          return { type: "choose", srs: it.id, pool, prompt: "¿Cómo se dice bien en inglés?", source: it.spanishSource, sentence: null, options: shuffle([it.right, it.wrong, it.alt].filter(Boolean)), answer: it.right, why: it.trap || "", ref: it.ref || null };
        case "everydayVocab":
        case "hrVocab":
          return !seen(it.id) || mode === "guided" ? Ex.choose(pool, it, rnd) : Ex.gapType(pool, it, rnd);
        default:
          return mode === "guided" ? Ex.choose(pool, it, rnd) : S30.exFor(pool, it, view, D, rnd);
      }
    };
  }

  /* Elige n de una lista de { pool, it }: primero lo que toca repasar y lo nuevo
   * (SM-2, como el resto de la app), B2 antes que C1. */
  function pick(ctx, list, n, exclude = new Set()) {
    const { C, view, today, rnd } = ctx;
    const pool = list.filter((x) => !exclude.has(x.it.id));
    const byId = new Map(pool.map((x) => [x.it.id, x]));
    const b2 = pool.filter((x) => lvl(x.it) === "b2").map((x) => x.it), rest = pool.filter((x) => lvl(x.it) !== "b2").map((x) => x.it);
    const out = C.SRS.pickFrom(b2, n, view.items || {}, today, false, rnd);
    if (out.length < n) out.push(...C.SRS.pickFrom(rest, n - out.length, view.items || {}, today, false, rnd));
    for (const it of out) exclude.add(it.id);
    return out.map((it) => byId.get(it.id));
  }

  /* Repaso espaciado: lo que toca hoy de todo lo que ya has visto (también de antes de la academia). */
  function dueReview(ctx, n, skip = new Set()) {
    const { C, view, today } = ctx, idx = ctx.idx;
    return Object.entries(view.items || {})
      .filter(([id, r]) => idx[id] && idx[id].pool !== "uoeTexts" && !skip.has(id) && r && r.seen && C.SRS.isDue(r, today))
      .sort((a, b) => String(a[1].due || "").localeCompare(String(b[1].due || "")))
      .slice(0, n).map(([id]) => idx[id]);
  }

  /* ------------------------------------------------------------ Bloques de clase */
  const blockKey = (unitId, cls, n) => `${unitId}.${cls}.${n}`;

  function meta(kind, unit, cls, n, extra = {}) {
    const C0 = CLASSES.find((c) => c.key === cls);
    const b = C0 ? C0.blocks[n - 1] : null;
    return {
      key: "main", n, minutes: BLOCK_MINUTES,
      title: extra.title || (b ? b.title : ""),
      subtitle: extra.subtitle || (b ? b.subtitle : ""),
      label: extra.label || (C0 ? `Unidad ${unit.n} · Clase ${cls} · bloque ${n} de 3 · ${BLOCK_MINUTES} min` : "")
    };
  }
  const closeMeta = { key: "close", n: 2, title: "Resumen", minutes: 1, subtitle: "", label: "Resumen" };

  function theorySteps(D, unit) {
    const T = (D.THEORY || {})[unit.id];
    if (!T) {
      return [{ block: "main", type: "info", srs: null, eyebrow: "Explicación", title: unit.grammarLabel,
        body: ["Esta unidad todavía no tiene su explicación completa.",
          "Mientras tanto, cada ejercicio trae su regla en una línea y el enlace a la gramática de Cambridge con la que se comprobó."] }];
    }
    return [
      { block: "main", type: "info", srs: null, eyebrow: `Unidad ${unit.n} · objetivo`, title: unit.title, body: [T.intro || unit.goal] },
      ...T.sections.map((s, i) => ({ block: "main", type: "theory", srs: null, n: i + 1, of: T.sections.length, title: s.title, points: s.points, examples: s.examples || [], warn: s.warn || null, ref: s.ref || null }))
    ];
  }

  function buildBlock(ctx, unitId, cls, n) {
    const unit = unitById(unitId);
    if (!unit) return null;
    const { D } = ctx;
    ctx.idx = ctx.idx || indexAll(D);
    const ex = makeEx(ctx), used = new Set(), steps = [];
    const add = (s) => { steps.push({ block: "main", ...s }); if (s.srs) used.add(s.srs); };
    const mat = material(D, unit);
    const review = () => dueReview(ctx, N_REVIEW, used).forEach((x) => add({ ...ex(x.pool, x.it, "practice"), review: true }));
    let learnIds = [];

    if (cls === "A") {
      const grammarOnly = mat.grammar.filter((x) => x.pool === "grammar");
      if (n === 1) { review(); theorySteps(D, unit).forEach((s) => steps.push(s)); }
      if (n === 2) {
        pick(ctx, grammarOnly, 8, used).forEach((x) => add(ex(x.pool, x.it, "guided")));
        if (steps.length < 6) pick(ctx, mat.grammar.filter((x) => x.pool === "errorSpot"), 6 - steps.length, used).forEach((x) => add(ex(x.pool, x.it)));
        // Si una unidad tiene poca gramática propia: las transformaciones de su estructura.
        if (steps.length < 5) pick(ctx, mat.uoe.filter((x) => x.pool === "transformations"), 5 - steps.length, used).forEach((x) => add(ex(x.pool, x.it)));
      }
      if (n === 3) {
        pick(ctx, mat.grammar.filter((x) => x.pool === "errorSpot"), 3, used).forEach((x) => add(ex(x.pool, x.it)));
        pick(ctx, mat.grammar.filter((x) => x.pool === "wordOrder"), 3, used).forEach((x) => add(ex(x.pool, x.it)));
        pick(ctx, grammarOnly, Math.max(2, 7 - steps.length), new Set()).forEach((x) => { if (!used.has(x.it.id)) add(ex(x.pool, x.it, "practice")); });
        if (steps.length < 4) pick(ctx, mat.uoe.filter((x) => x.pool === "transformations"), 4 - steps.length, used).forEach((x) => add(ex(x.pool, x.it)));
        const T = (D.THEORY || {})[unit.id];
        add({ type: "write", srs: null, unit: unit.id, short: true,
          task: (T && T.produce && T.produce.task) || `Escribe 3 frases tuyas, reales, con lo de esta unidad: ${unit.grammarLabel}.`,
          checks: (T && T.produce && T.produce.checks) || [], model: (T && T.produce && T.produce.model) || null });
      }
    }

    if (cls === "B") {
      const chunks = mat.vocab.filter((x) => CHUNK_POOLS.includes(x.pool)), situations = mat.vocab.filter((x) => SITUATION_POOLS.includes(x.pool));
      if (n === 1) {
        review();
        const fresh = pick(ctx, chunks, 4, used);
        for (const x of fresh) { steps.push({ block: "main", ...ctx.S30.Ex.card(x.pool, x.it, D) }); add(ex(x.pool, x.it, "guided")); }
        learnIds = fresh.map((x) => x.it.id);
        if (fresh.length < 3) pick(ctx, situations, 4 - fresh.length, used).forEach((x) => add(ex(x.pool, x.it, "guided")));
      }
      if (n === 2) {
        pick(ctx, situations, 6, used).forEach((x) => add(ex(x.pool, x.it, "guided")));
        pick(ctx, chunks, Math.max(2, 9 - steps.length), used).forEach((x) => add(ex(x.pool, x.it, "practice")));
        const gl = glossary(D, unit);
        if (gl.length) steps.push({ block: "main", type: "glossary", srs: null, items: gl });
      }
      if (n === 3) {
        const text = unit.uoe.text && (D.BLOCKS.uoeTexts || []).find((t) => t.id === unit.uoe.text);
        pick(ctx, mat.uoe.filter((x) => x.pool === "transformations"), 3, used).forEach((x) => add(ex(x.pool, x.it)));
        if (text) add(ex("uoeTexts", text));
        else {
          pick(ctx, mat.uoe.filter((x) => x.pool === "openCloze"), 3, used).forEach((x) => add(ex(x.pool, x.it)));
          pick(ctx, mat.uoe.filter((x) => x.pool === "wordFormation"), 2, used).forEach((x) => add(ex(x.pool, x.it)));
        }
        if (steps.length < 4) pick(ctx, mat.uoe, 5 - steps.length, used).forEach((x) => add(ex(x.pool, x.it)));
      }
    }

    if (cls === "C") {
      const ch = (D.BLOCKS.challenges || []).find((c) => c.id === unit.challenge);
      if (n === 1) {
        review();
        const T = (D.THEORY || {})[unit.id];
        add({ type: "write", srs: null, unit: unit.id, task: unit.write.task, checks: unit.write.checks, model: (T && T.writeModel) || null });
      }
      if (n === 2 && ch) {
        add({ type: "speak", srs: null, unit: unit.id, secs: 60, brief: ch.brief, phrases: (ch.mustUse || []).map((m) => m.t), framework: ch.framework || [], model: ch.modelAnswer, ref: ch.ref || null });
      }
      if (n === 3) {
        const [paper, part] = unit.listen;
        add({ type: "listen", srs: null, unit: unit.id, task: listening(paper, part), real: REAL[unit.id] || [] });
      }
    }

    steps.push({ block: "close", type: "close", srs: null });
    return { kind: "clase", unit: unitId, cls, n, key: blockKey(unitId, cls, n), date: ctx.today,
      blocks: [meta("clase", unit, cls, n), closeMeta], steps, learnIds };
  }

  /* Expresiones de los audios antiguos (voces sintéticas) de la unidad: se guardan en tu banco si quieres. */
  function glossary(D, unit) {
    const out = [];
    for (const id of unit.gloss || []) {
      const l = (D.BLOCKS.listening || []).find((x) => x.id === id);
      if (l) for (const g of l.glossary || []) out.push({ en: g.t, es: g.es });
    }
    return out.slice(0, 10);
  }

  /* ------------------------------------------------------------ Test, refuerzo, revisiones */
  function buildTest(ctx, unitId) {
    const unit = unitById(unitId);
    ctx.idx = ctx.idx || indexAll(ctx.D);
    const ex = makeEx(ctx), mat = material(ctx.D, unit), used = new Set(), steps = [];
    const add = (x, mode) => steps.push({ block: "main", ...ex(x.pool, x.it, mode) });
    pick(ctx, mat.grammar, 5, used).forEach((x) => add(x, "test"));
    pick(ctx, mat.vocab, 4, used).forEach((x) => add(x, "guided"));
    pick(ctx, mat.uoe.filter((x) => x.pool !== "uoeTexts"), N_TEST - steps.length, used).forEach((x) => add(x, "test"));
    if (steps.length < N_TEST) pick(ctx, [...mat.grammar, ...mat.vocab], N_TEST - steps.length, used).forEach((x) => add(x, "test"));
    steps.push({ block: "close", type: "close", srs: null });
    return { kind: "test", unit: unitId, key: `${unitId}.test`, date: ctx.today, learnIds: [],
      blocks: [{ key: "main", n: 1, minutes: 15, title: `Test de la unidad ${unit.n}`, subtitle: `${unit.title}. Sin pistas. Se aprueba con el ${PASS} %.`, label: `Unidad ${unit.n} · test · 15 min` }, closeMeta], steps };
  }

  function buildRefuerzo(ctx, unitId, failedIds) {
    const unit = unitById(unitId);
    ctx.idx = ctx.idx || indexAll(ctx.D);
    const ex = makeEx(ctx), steps = [], used = new Set();
    for (const id of failedIds) { const x = ctx.idx[id]; if (x && !used.has(id)) { used.add(id); steps.push({ block: "main", ...ex(x.pool, x.it, "guided") }); } }
    const mat = material(ctx.D, unit);
    pick(ctx, [...mat.grammar, ...mat.vocab], Math.max(3, 10 - steps.length), used).forEach((x) => steps.push({ block: "main", ...ex(x.pool, x.it, "practice") }));
    steps.push({ block: "close", type: "close", srs: null });
    return { kind: "refuerzo", unit: unitId, key: `${unitId}.refuerzo`, date: ctx.today, learnIds: [],
      blocks: [{ key: "main", n: 1, minutes: 15, title: `Refuerzo de la unidad ${unit.n}`, subtitle: "Lo que fallaste en el test, con la explicación, y ejercicios parecidos. Después, repite el test.", label: `Unidad ${unit.n} · refuerzo · 15 min` }, closeMeta], steps };
  }

  /* Repaso de tus errores recurrentes: los ejercicios de la academia que tocan esos patrones. */
  function buildErrores(ctx, ids) {
    ctx.idx = ctx.idx || indexAll(ctx.D);
    const ex = makeEx(ctx), steps = [], used = new Set();
    for (const id of ids || []) { const x = ctx.idx[id]; if (x && x.pool !== "uoeTexts" && !used.has(id)) { used.add(id); steps.push({ block: "main", ...ex(x.pool, x.it, "guided") }); } }
    steps.push({ block: "close", type: "close", srs: null });
    return { kind: "errores", unit: null, key: "errores", date: ctx.today, learnIds: [],
      blocks: [{ key: "main", n: 1, minutes: 10, title: "Repaso de tus errores", subtitle: "Ejercicios sobre los patrones que más fallas, con la explicación.", label: "Tus errores · 10 min" }, closeMeta], steps };
  }

  function buildMonthly(ctx, unitIds) {
    ctx.idx = ctx.idx || indexAll(ctx.D);
    const ex = makeEx(ctx), used = new Set(), steps = [];
    const all = { grammar: [], vocab: [], uoe: [] };
    for (const id of unitIds) { const m = material(ctx.D, unitById(id)); all.grammar.push(...m.grammar); all.vocab.push(...m.vocab); all.uoe.push(...m.uoe); }
    pick(ctx, all.grammar, 7, used).forEach((x) => steps.push({ block: "main", ...ex(x.pool, x.it, "test") }));
    pick(ctx, all.vocab, 5, used).forEach((x) => steps.push({ block: "main", ...ex(x.pool, x.it, "guided") }));
    pick(ctx, all.uoe, N_MONTHLY - steps.length, used).forEach((x) => steps.push({ block: "main", ...ex(x.pool, x.it, "test") }));
    const shuffled = ctx.S30.shuffle(steps, ctx.rnd);
    shuffled.push({ block: "close", type: "close", srs: null });
    return { kind: "mensual", key: `mensual.${ctx.today}`, date: ctx.today, learnIds: [],
      blocks: [{ key: "main", n: 1, minutes: 25, title: "Revisión mensual", subtitle: "Un test mixto de todas las unidades que has terminado. Mide si lo aprendido se mantiene.", label: "Revisión mensual · 25 min" }, closeMeta], steps: shuffled };
  }

  function buildReengage(ctx, unitId) {
    ctx.idx = ctx.idx || indexAll(ctx.D);
    const ex = makeEx(ctx), used = new Set(), steps = [];
    dueReview(ctx, N_REENGAGE, used).forEach((x) => { used.add(x.it.id); steps.push({ block: "main", ...ex(x.pool, x.it, "practice") }); });
    if (steps.length < N_REENGAGE && unitId) {
      const m = material(ctx.D, unitById(unitId));
      pick(ctx, [...m.grammar, ...m.vocab], N_REENGAGE - steps.length, used).forEach((x) => steps.push({ block: "main", ...ex(x.pool, x.it, "practice") }));
    }
    steps.push({ block: "close", type: "close", srs: null });
    return { kind: "reenganche", key: `reenganche.${ctx.today}`, date: ctx.today, learnIds: [],
      blocks: [{ key: "main", n: 1, minutes: 15, title: "Repaso de reenganche", subtitle: "Llevas más de una semana sin clase. Primero, 15 minutos de repaso de lo que ya habías visto.", label: "Reenganche · 15 min" }, closeMeta], steps };
  }

  /* ------------------------------------------------------------ Estado y guía */
  const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
  const lastTest = (ac, unitId) => { const l = (ac.tests || {})[unitId] || []; return l.length ? l[l.length - 1] : null; };
  const bestTest = (ac, unitId) => ((ac.tests || {})[unitId] || []).reduce((m, t) => Math.max(m, t.pct), -1);
  const passed = (ac, unitId) => bestTest(ac, unitId) >= PASS;

  function unitProgress(ac, unitId) {
    const done = [];
    for (const c of CLASSES) for (let n = 1; n <= 3; n++) if ((ac.done || {})[blockKey(unitId, c.key, n)]) done.push(`${c.key}${n}`);
    const best = bestTest(ac, unitId), lt = lastTest(ac, unitId);
    return { blocks: done.length, of: 9, done, best: best < 0 ? null : best, last: lt, passed: best >= PASS,
      needsRefuerzo: !!lt && lt.pct < PASS && !lt.ref };
  }

  /* Última actividad de la academia (bloques, tests, revisiones). */
  function lastActivity(ac) {
    const dates = [...Object.values(ac.done || {}), ...Object.values(ac.tests || {}).flat().map((t) => t.date), ...(ac.monthly || []).map((m) => m.date), ac.reengage, ...Object.values(ac.refuerzo || {})].filter(Boolean);
    return dates.sort().pop() || null;
  }

  /* Qué toca ahora (la recomendación de «Hoy»):
   *   1. reenganche si llevas más de 7 días sin clase;
   *   2. revisión mensual cada 4 semanas, si ya has cerrado alguna unidad;
   *   3. refuerzo si suspendiste el último test;
   *   4. el siguiente bloque de la unidad en curso, o su test. */
  function next(ac, today) {
    const last = lastActivity(ac);
    const current = UNITS.find((u) => !passed(ac, u.id)) || null;
    if (last && daysBetween(last, today) > REENGAGE_DAYS) {
      return { kind: "reenganche", unit: current ? current.id : null, title: "Repaso de reenganche", why: `Llevas ${daysBetween(last, today)} días sin clase: primero un repaso corto.` };
    }
    const closed = UNITS.filter((u) => passed(ac, u.id)).map((u) => u.id);
    const lastMonthly = (ac.monthly || []).map((m) => m.date).sort().pop() || ac.start;
    if (closed.length && lastMonthly && daysBetween(lastMonthly, today) >= MONTH_DAYS) {
      return { kind: "mensual", units: closed, title: "Revisión mensual", why: "Han pasado 4 semanas: toca comprobar que lo aprendido se mantiene." };
    }
    if (!current) return { kind: "fin", title: "Programa completado", why: "Has aprobado las 16 unidades." };
    const p = unitProgress(ac, current.id);
    if (p.needsRefuerzo) return { kind: "refuerzo", unit: current.id, failed: p.last.failed, title: `Refuerzo · Unidad ${current.n}`, why: `En el test sacaste un ${p.last.pct} %: repasa lo fallado y vuelve a hacerlo.` };
    for (const c of CLASSES) for (let n = 1; n <= 3; n++) {
      if (!(ac.done || {})[blockKey(current.id, c.key, n)]) {
        return { kind: "clase", unit: current.id, cls: c.key, n, title: `Clase ${c.key} · ${c.title}`, block: c.blocks[n - 1].title, why: `Unidad ${current.n} · bloque ${n} de 3` };
      }
    }
    return { kind: "test", unit: current.id, title: `Test de la unidad ${current.n}`, why: p.last ? `Último intento: ${p.last.pct} %. Se aprueba con el ${PASS} %.` : `Has hecho las 3 clases. Se aprueba con el ${PASS} %.` };
  }

  function build(ctx, req) {
    switch (req.kind) {
      case "clase": return buildBlock(ctx, req.unit, req.cls, req.n);
      case "test": return buildTest(ctx, req.unit);
      case "refuerzo": return buildRefuerzo(ctx, req.unit, req.failed || []);
      case "mensual": return buildMonthly(ctx, req.units || []);
      case "reenganche": return buildReengage(ctx, req.unit);
      case "errores": return buildErrores(ctx, req.ids);
      default: return null;
    }
  }

  /* Nota de un test o revisión a partir de los resultados del reproductor ({ id, q }). */
  function score(results) {
    const graded = results.filter((r) => r.id && r.q != null);
    const ok = graded.filter((r) => r.q >= 3);
    return { ok: ok.length, total: graded.length, pct: graded.length ? Math.round((ok.length / graded.length) * 100) : 0, failed: graded.filter((r) => r.q < 3).map((r) => r.id) };
  }

  /* Aplica al estado de la academia una sesión terminada (devuelve un estado nuevo). */
  function finish(ac, session, results, today) {
    const out = { ...ac, done: { ...(ac.done || {}) }, tests: { ...(ac.tests || {}) }, refuerzo: { ...(ac.refuerzo || {}) }, monthly: [...(ac.monthly || [])] };
    if (!out.start) out.start = today;
    const sc = score(results);
    if (session.kind === "clase") { if (!out.done[session.key]) out.done[session.key] = today; }
    if (session.kind === "test") out.tests[session.unit] = [...(out.tests[session.unit] || []), { date: today, pct: sc.pct, failed: sc.failed.slice(0, 20) }].slice(-10);
    if (session.kind === "refuerzo") {
      out.refuerzo[session.unit] = today;
      // El refuerzo cuenta para el último intento del test: el siguiente paso es repetirlo.
      const l = out.tests[session.unit] || [];
      if (l.length) out.tests[session.unit] = [...l.slice(0, -1), { ...l[l.length - 1], ref: true }];
    }
    if (session.kind === "mensual") out.monthly = [...out.monthly, { date: today, pct: sc.pct }].slice(-24);
    if (session.kind === "reenganche") out.reengage = today;
    return { ac: out, score: sc };
  }

  const ACADEMIA = {
    STAGES, CLASSES, UNITS, PAPERS, REAL, BLOCK_MINUTES, PASS, REENGAGE_DAYS, MONTH_DAYS, N_REVIEW, N_TEST,
    unitById, material, indexAll, buildBlock, buildTest, buildRefuerzo, buildErrores, buildMonthly, buildReengage, build,
    next, unitProgress, passed, bestTest, lastActivity, finish, score, blockKey, listening, checkListening, expandKey, glossary, daysBetween,
    makeEx, pick, dueReview
  };
  if (typeof module !== "undefined" && module.exports) module.exports = ACADEMIA;
  else root.E20_ACADEMIA = ACADEMIA;
})(typeof window !== "undefined" ? window : globalThis);
