/* Contenido contrastado con fuentes oficiales (Cambridge Dictionary, Oxford Learner's,
 * manual de Cambridge B2 First). Revisión de conectores y phrasal verbs: noviembre de 2026
 * (detalle en docs/revisiones/2026-11-conectores-phrasal.md). */
const test = require("node:test");
const assert = require("node:assert/strict");
const { loadData } = require("../scripts/load-data.js");

const D = loadData();
const byId = (id) => [...D.BLOCKS.connectors, ...D.BLOCKS.phrasalVerbs].find((it) => it.id === id);
const fill = (it) => it.sentence.replace("___", it.answer);

test("Los 64 conectores y phrasal verbs llevan al menos una fuente oficial con enlace", () => {
  for (const it of [...D.BLOCKS.connectors, ...D.BLOCKS.phrasalVerbs]) {
    assert.ok(Array.isArray(it.ref) && it.ref.length, `${it.id} sin fuente`);
    for (const r of it.ref) {
      assert.match(r.url, /^https:\/\/(dictionary\.cambridge\.org|www\.oxfordlearnersdictionaries\.com)\//, it.id);
      if (r.level) assert.match(r.level, /^[ABC][12]$/, it.id);
    }
  }
});

test("Revisión: las opciones que también eran correctas ya no están", () => {
  const gone = { "CN-005": "Despite this", "CN-009": "for example,", "CN-013": "Actually", "CN-014": "however,",
    "CN-021": "In contrast", "CN-025": "actually", "PV-003": "take on", "PV-017": "step back" };
  for (const [id, opt] of Object.entries(gone)) assert.ok(!byId(id).options.includes(opt), `${id} aún tiene «${opt}»`);
  assert.ok(!byId("CN-029").options.includes("Moreover") && !byId("CN-029").options.includes("Furthermore,"));
});

test("Revisión: frases corregidas (gramatical con la respuesta y uso según el diccionario)", () => {
  assert.equal(fill(byId("CN-030")), "Some metrics are lagging indicators. Take turnover, for example: it only tells you what already happened.");
  assert.match(fill(byId("CN-022")), /didn't resist the change\. On the contrary, they embraced it/, "on the contrary tras una frase negativa");
  assert.match(fill(byId("CN-031")), /already saved a backup copy in case the server goes down/, "con «already», «if» ya no encaja");
  assert.match(fill(byId("PV-030")), /scale up the programme/, "scale up transitivo (Cambridge: scale something up)");
});

test("Revisión: niveles según el English Vocabulary Profile (Cambridge)", () => {
  for (const id of ["CN-012", "CN-013", "CN-016", "CN-017", "CN-020", "CN-022", "CN-025", "CN-028", "PV-024", "PV-027"]) assert.equal(byId(id).level, "b2", id);
  for (const id of ["PV-002", "PV-015", "PV-028"]) assert.equal(byId(id).level, "c1", id);
});

/* ---------------------------------------------------------------- Use of English B2 First */
const C = require("../js/core.js");
const S = require("../js/sesion30.js");

test("Reglas oficiales de B2 First: contracciones = dos palabras (salvo can't), clave sin cambiar", () => {
  assert.equal(C.Uoe.words("haven't seen each other for"), 6, "haven't = have not");
  assert.equal(C.Uoe.words("can't be"), 2, "can't = cannot (una palabra)");
  assert.equal(C.Uoe.part4Ok("despite being tired", "DESPITE"), true);
  assert.equal(C.Uoe.part4Ok("despite the fact that she was tired", "DESPITE"), false, "7 palabras");
  assert.equal(C.Uoe.part4Ok("cannot be", "CAN'T"), false, "la clave no se puede cambiar");
  assert.equal(C.Uoe.part4Ok("should've backed up", "SHOULD"), true);
  assert.equal(C.Uoe.part2Ok("didn't"), false, "parte 2: sin contracciones");
  assert.equal(C.Uoe.part2Ok("although"), true);
  assert.equal(C.Uoe.part3Ok("compete", "COMPETE"), false, "parte 3: la palabra base siempre cambia");
});

test("Parte 4 (transformaciones): todas las respuestas aceptadas cumplen las reglas oficiales", () => {
  for (const it of D.BLOCKS.transformations) for (const a of it.task.accepted) assert.ok(C.Uoe.part4Ok(a, it.task.key), `${it.id}: «${a}»`);
});

test("Partes 2 y 3: 24 + 24 ejercicios con fuente, una palabra (parte 2) y palabra base que cambia (parte 3)", () => {
  assert.ok(D.BLOCKS.openCloze.length >= 24 && D.BLOCKS.wordFormation.length >= 24);
  for (const it of D.BLOCKS.openCloze) {
    assert.ok(it.ref && it.ref.length, it.id);
    for (const a of it.accepted) assert.ok(C.Uoe.part2Ok(a), `${it.id}: «${a}»`);
  }
  for (const it of D.BLOCKS.wordFormation) {
    assert.ok(it.ref && it.ref.length, it.id);
    for (const a of it.accepted) assert.ok(C.Uoe.part3Ok(a, it.stem), `${it.id}: «${a}»`);
  }
});

test("Practica por tema: las 4 partes de Use of English ya tienen ejercicios", () => {
  const parts = S.topicSubs(D, "uoe");
  assert.ok(parts.every((p) => p.n > 0), JSON.stringify(parts.map((p) => [p.key, p.n])));
  const p3 = S.buildTopic(D, null, "2026-12-01", C, "uoe", "p3").steps.filter((x) => x.srs);
  assert.ok(p3.every((x) => x.pool === "wordFormation" && x.stem && x.hintText));
  assert.ok(p3.every((x) => C.Answer.accepts(x.answer, x.accepted)));
});

test("Use of English: la ortografía cuenta (responsability no vale); mayúsculas y puntuación no", () => {
  const it = D.BLOCKS.wordFormation.find((x) => x.id === "WF-006");
  const ex = S.exFor("wordFormation", it, { items: {} }, D, Math.random);
  assert.equal(ex.exact, true);
  const ok = (s) => ex.accepted.some((a) => C.Answer.norm(a) === C.Answer.norm(s));
  assert.equal(ok("responsability"), false);
  assert.equal(ok("Responsibility."), true);
  assert.equal(C.Answer.accepts("responsability", ex.accepted), true, "fuera de Use of English sí se perdona una letra");
});

test("Texto completo (partes 2 y 3): 8 huecos en orden, con fuente; la tanda es un solo texto", () => {
  assert.ok(D.BLOCKS.uoeTexts.length >= 8);
  for (const t of D.BLOCKS.uoeTexts) {
    assert.equal(t.gaps.length, 8, t.id);
    assert.deepEqual([...t.text.matchAll(/\{(\d+)\}/g)].map((m) => Number(m[1])), [1, 2, 3, 4, 5, 6, 7, 8], t.id);
    assert.ok(t.ref && t.ref.length, t.id);
    for (const g of t.gaps) for (const a of g.accepted) assert.ok(t.part === 2 ? C.Uoe.part2Ok(a) : C.Uoe.part3Ok(a, g.stem), `${t.id}: «${a}»`);
  }
  const s = S.buildTopic(D, null, "2026-12-01", C, "uoe", "txt");
  const ex = s.steps.filter((x) => x.srs);
  assert.equal(ex.length, 1);
  assert.equal(ex[0].type, "cloze");
  assert.equal(ex[0].segments.length, 9, "8 huecos = 9 trozos de texto");
  const mixed = S.buildTopic(D, null, "2026-12-01", C, "uoe", null).steps.filter((x) => x.srs);
  assert.ok(!mixed.some((x) => x.type === "cloze"), "una tanda mezclada no mete textos completos");
});

/* ---------------------------------------------------------------- Gramática (revisión de noviembre de 2026) */
const all = (p) => D.BLOCKS[p];
const find = (id) => ["grammar", "errorSpot", "wordOrder"].flatMap(all).find((it) => it.id === id);

test("Gramática, «Encuentra el error» y «Ordena la frase»: los 358 ítems (129 + 18 de lote-09 + 71 de lote-10 + 57 de lote-11, academia + 51 de b2-u01 y 32 de b2-u02, unidades 1 y 2 de B2) citan Cambridge (Grammar Today o Dictionary)", () => {
  const items = ["grammar", "errorSpot", "wordOrder"].flatMap(all);
  assert.equal(items.length, 358);
  for (const it of items) {
    assert.ok(Array.isArray(it.ref) && it.ref.length, `${it.id} sin fuente`);
    for (const r of it.ref) assert.match(r.url, /^https:\/\/dictionary\.cambridge\.org\/(grammar\/british-grammar|dictionary\/english)\//, it.id);
  }
});

test("Revisión de gramática: ya no hay opciones que también eran correctas", () => {
  const gone = { "G-004": "will present", "G-005": "am sharing", "G-014": "will roll out", "G-033": "had", "G-044": "said to",
    "G-048": "will meet", "G-055": "'ll have presented", "G-056": "am always checking" };
  for (const [id, opt] of Object.entries(gone)) assert.ok(!find(id).options.includes(opt), `${id} aún tiene «${opt}»`);
  assert.match(find("G-003").sentence, /since Monday/, "con since Monday, «worked» ya no vale");
  assert.match(find("G-007").sentence, /would be able to/, "con would, «have» ya no vale");
});

test("Revisión: «Encuentra el error» siempre tiene un error real y «Ordena la frase» acepta los otros órdenes correctos", () => {
  const es = find("ES-022");
  assert.equal(es.wrong, "carpet");
  assert.ok(C.Train.spotIndex(es.sentence, es.wrong) >= 0);
  assert.ok(!/said to me\)\.?$/.test(find("ES-009").why), "la explicación de say/tell ya no se contradice");
  const ord = (id, s) => C.Train.orderOk(C.Train.orderTokens(s).toks, find(id).sentence, find(id).alt);
  assert.ok(ord("WO-026", "By tomorrow the report will be finished."));
  assert.ok(ord("WO-019", "At this time there isn't much traffic."));
  assert.ok(ord("WO-005", "My English isn't yet good enough."));
  assert.ok(ord("WO-030", "Tonight I'd rather stay at home."));
});

/* ---------------------------------------------------------------- Expresiones y colocaciones (diciembre de 2026) */
test("Expresiones y colocaciones: los 60 citan Cambridge y ya no tienen opciones dobles", () => {
  const items = [...D.BLOCKS.idioms, ...D.BLOCKS.collocations];
  assert.equal(items.length, 60);
  for (const it of items) assert.ok(it.ref && /^https:\/\/dictionary\.cambridge\.org\//.test(it.ref[0].url), it.id);
  const byId2 = (id) => items.find((x) => x.id === id);
  const gone = { "ID-017": "call it a night", "ID-027": "carry their weight", "B2-001": "cut out", "B2-024": "put", "B2-030": "stand up" };
  for (const [id, opt] of Object.entries(gone)) assert.ok(!byId2(id).options.includes(opt), `${id} aún tiene «${opt}»`);
  for (const [id, lv] of Object.entries({ "ID-014": "c1", "ID-017": "c1", "ID-026": "c1", "B2-011": "b2", "B2-015": "b2", "B2-027": "b2" })) assert.equal(byId2(id).level, lv, id);
});

/* ---------------------------------------------------------------- Vocabulario (revisión de diciembre de 2026) */
test("Los 64 ejercicios de vocabulario (vida diaria y People Analytics) llevan fuente de Cambridge", () => {
  for (const it of [...D.BLOCKS.everydayVocab, ...D.BLOCKS.hrVocab]) {
    assert.ok(Array.isArray(it.ref) && it.ref.length, `${it.id} sin fuente`);
    for (const r of it.ref) {
      if (/^https:\/\/(www\.shrm\.org|ec\.europa\.eu\/eurostat|armypubs\.army\.mil)\//.test(r.url)) continue; // fuente profesional de RR. HH. (fuentes-10)
      assert.match(r.url, /^https:\/\/dictionary\.cambridge\.org\/dictionary\/english\/[a-z-]+$/, it.id);
      if (r.level) assert.match(r.level, /^[ABC][12]$/, it.id);
    }
  }
});

test("Vocabulario: sin segundas respuestas válidas ni nivel por debajo del oficial", () => {
  const find = (id) => [...D.BLOCKS.everydayVocab, ...D.BLOCKS.hrVocab].find((it) => it.id === id);
  assert.ok(!find("EV-015").options.includes("night"), "«call it a night» también existe");
  assert.ok(!find("EV-029").options.includes("tiring"), "«so tiring that I fell asleep» también vale");
  assert.ok(!find("HR-021").options.includes("movement"), "«internal movement» también se usa");
  assert.match(find("HR-001").sentence, /more people are leaving/, "retention también encajaba sin el contexto");
  for (const it of [...D.BLOCKS.everydayVocab, ...D.BLOCKS.hrVocab]) {
    if ((it.ref || []).some((r) => /^C[12]$/.test(r.level || ""))) assert.equal(it.level, "c1", `${it.id}: Cambridge lo da como C1/C2`);
  }
});

/* ---------------------------------------------------------------- Trampas del español (revisión de diciembre de 2026) */
test("Las 46 trampas llevan fuente de Cambridge (diccionario o English Grammar Today)", () => {
  for (const it of D.BLOCKS.traps) {
    assert.ok(Array.isArray(it.ref) && it.ref.length, `${it.id} sin fuente`);
    for (const r of it.ref) assert.match(r.url, /^https:\/\/dictionary\.cambridge\.org\/(dictionary\/english|grammar\/british-grammar)\/[a-z-]+$/, it.id);
  }
});

test("Trampas: «advise» no se da por malo (en inglés formal es «informar», según Cambridge)", () => {
  const it = D.BLOCKS.traps.find((x) => x.id === "B3-014");
  assert.ok(![it.wrong, it.alt].some((s) => /\badvise\b/i.test(s)), "«I'll advise you when…» es correcto en registro formal");
});

/* ---------------------------------------------------------------- «Natural» y parejas (revisión de diciembre de 2026) */
test("«¿Cuál suena natural?» y «Une las parejas» llevan fuente (Cambridge u Oxford)", () => {
  for (const it of [...D.BLOCKS.natural, ...D.BLOCKS.match]) {
    assert.ok(Array.isArray(it.ref) && it.ref.length, `${it.id} sin fuente`);
    for (const r of it.ref) assert.match(r.url, /^https:\/\/(dictionary\.cambridge\.org|www\.oxfordlearnersdictionaries\.com)\//, it.id);
  }
});

test("Parejas: ninguna palabra encaja con otra pareja del mismo ejercicio (según Cambridge / Oxford)", () => {
  const pairs = (id) => D.BLOCKS.match.find((x) => x.id === id).pairs.map((p) => p.join(" "));
  assert.ok(!pairs("MT-002").includes("miss the bus"), "catch the bus también es correcto");
  assert.ok(!pairs("MT-003").includes("reach an agreement"), "reach a conclusion también es correcto");
  assert.ok(!pairs("MT-012").includes("take notes"), "make notes también es correcto");
});

/* ---------------------------------------------------------------- Conversación y reuniones (revisión de diciembre de 2026) */
test("Las 79 frases de conversación y reuniones llevan fuente (Cambridge u Oxford)", () => {
  for (const it of [...D.BLOCKS.conversation, ...D.BLOCKS.meetingMoves]) {
    assert.ok(Array.isArray(it.ref) && it.ref.length, `${it.id} sin fuente`);
    for (const r of it.ref) assert.match(r.url, /^https:\/\/(dictionary\.cambridge\.org|www\.oxfordlearnersdictionaries\.com)\//, it.id);
  }
});

test("Conversación: las notas no afirman lo que los diccionarios desmienten", () => {
  const notes = [...D.BLOCKS.conversation, ...D.BLOCKS.meetingMoves].map((it) => `${it.id}: ${it.note}`).join("\n");
  assert.doesNotMatch(notes, /Sincerely' solo cierra cartas/, "sincerely también es «de verdad» (I sincerely hope)");
  assert.doesNotMatch(notes, /no para personas/, "occupied = «busy or interested» (Cambridge)");
  assert.doesNotMatch(notes, /Australia también 'hecho polvo'/, "Cambridge solo recoge stuffed = lleno de comer");
  assert.doesNotMatch(notes, /muy australiano y británico|muy británico y australiano|muy común en Australia y Reino Unido/, "marca de región sin respaldo");
});

/* ---------------------------------------------------------------- «Súbelo de registro» (revisión de diciembre de 2026) */
test("«Súbelo de registro»: fuentes y ninguna «versión casi buena» que en realidad sea correcta", () => {
  const items = D.BLOCKS.registerUpgrade;
  const sinFuente = ["B1-014", "B1-020"]; // move the needle y «path to the next level»: sin entrada en Cambridge ni Oxford
  for (const it of items) {
    if (sinFuente.includes(it.id)) continue;
    assert.ok(Array.isArray(it.ref) && it.ref.length, `${it.id} sin fuente`);
    for (const r of it.ref) assert.match(r.url, /^https:\/\/(dictionary\.cambridge\.org|www\.oxfordlearnersdictionaries\.com)\//, it.id);
  }
  const d = (id) => items.find((x) => x.id === id).distractors.join(" | ");
  assert.doesNotMatch(d("B1-011"), /\brevise\b/i, "revise = «consider again… to improve» (Cambridge, B2): es correcto");
  assert.doesNotMatch(d("B1-024"), /\bdue to\b/i, "due to introduce la causa correctamente");
});

/* ---------------------------------------------------------------- Transformaciones (revisión de diciembre de 2026) */
test("Las 34 transformaciones llevan la regla de gramática de su fuente", () => {
  for (const it of D.BLOCKS.transformations) {
    assert.ok(Array.isArray(it.ref) && it.ref.length, `${it.id} sin fuente`);
    for (const r of it.ref) assert.match(r.url, /^https:\/\/(dictionary\.cambridge\.org|www\.oxfordlearnersdictionaries\.com)\//, it.id);
  }
});

test("Transformaciones: la clave aparece en todas las respuestas aceptadas y estas tienen de 2 a 5 palabras (como en el examen)", () => {
  for (const it of D.BLOCKS.transformations) {
    const key = it.task.key.toLowerCase();
    for (const a of it.task.accepted) {
      const words = a.toLowerCase().replace(/n't/g, " not").replace(/'(d|ve|s|re|ll|m)\b/g, " $1").split(/\s+/);
      assert.ok(words.includes(key), `${it.id}: «${a}» no usa ${it.task.key}`);
      assert.ok(words.length >= 2 && words.length <= 5, `${it.id}: «${a}» tiene ${words.length} palabras`);
    }
  }
});

/* ---------------------------------------------------------------- Audios (revisión de diciembre de 2026) */
test("Glosarios de los audios: ninguna marca de región sin respaldo", () => {
  const gl = D.BLOCKS.listening.flatMap((it) => it.glossary.map((g) => `${it.id} ${g.t}: ${g.es}`)).join("\n");
  assert.doesNotMatch(gl, /muy australiano|muy común en Australia|muletilla australiana|fútbol australiano/, "Cambridge y Oxford no lo marcan así");
  assert.doesNotMatch(gl, /heaps: mucho \(australiano\)/, "heaps: UK en Cambridge, informal en Oxford");
  // Las marcas que quedan llevan su fuente
  for (const it of D.BLOCKS.listening) if (it.glossary.some((g) => /\(AU|australian|\(UK|británico/i.test(g.es))) assert.ok(it.ref && it.ref.length, `${it.id}: marca de región sin fuente`);
});

/* ---------------------------------------------------------------- Retos de expresión (revisión de diciembre de 2026) */
test("Retos: las expresiones que piden usar llevan su entrada de Cambridge", () => {
  const sinFuente = ["B4-026", "B4-036"]; // solo piden frases libres (I'm part of, for example…)
  for (const it of D.BLOCKS.challenges) {
    if (sinFuente.includes(it.id)) continue;
    assert.ok(Array.isArray(it.ref) && it.ref.length, `${it.id} sin fuente`);
    for (const r of it.ref) if (!/^https:\/\/(www\.shrm\.org|ec\.europa\.eu\/eurostat|armypubs\.army\.mil)\//.test(r.url)) assert.match(r.url, /^https:\/\/dictionary\.cambridge\.org\/dictionary\/english\/[a-z-]+$/, it.id);
  }
  // Las cuentas de la respuesta modelo cuadran: 2 días al mes son ~24 al año
  assert.doesNotMatch(D.BLOCKS.challenges.find((x) => x.id === "B4-015").modelAnswer, /roughly twenty days a year/);
});

test("Los 24 audios llevan fuente para su glosario", () => {
  for (const it of D.BLOCKS.listening) {
    assert.ok(Array.isArray(it.ref) && it.ref.length, `${it.id} sin fuente`);
    for (const r of it.ref) if (!/^https:\/\/(www\.shrm\.org|ec\.europa\.eu\/eurostat|armypubs\.army\.mil)\//.test(r.url)) assert.match(r.url, /^https:\/\/(dictionary\.cambridge\.org|www\.oxfordlearnersdictionaries\.com)\//, it.id);
  }
});

/* ---------------------------------------------------------------- Términos de RR. HH. con fuente profesional */
test("Términos de RR. HH.: contrastados con SHRM / Eurostat y sin contradecirlos", () => {
  const hr = (id) => D.BLOCKS.hrVocab.find((x) => x.id === id);
  for (const id of ["HR-003", "HR-006", "HR-007", "HR-010", "HR-020"]) assert.ok(hr(id).ref.some((r) => /shrm\.org|eurostat/.test(r.url)), `${id} sin fuente profesional`);
  // SHRM: time-to-hire va desde que el candidato entra en el proceso; desde la publicación es time-to-fill
  assert.doesNotMatch(hr("HR-003").sentence, /job posting/);
  // SHRM usa «data cleaning»; ninguna fuente consultada recoge «data cleansing»
  assert.equal(hr("HR-007").answer, "cleaning");
  // BLUF: AR 25-50, párr. 1-38b
  assert.ok(D.BLOCKS.challenges.find((x) => x.id === "B4-003").ref.some((r) => /armypubs\.army\.mil/.test(r.url)));
});
