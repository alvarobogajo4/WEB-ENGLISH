/* «Entrenar» en silencio: lógica de los ejercicios de tocar y del contenido de lote-06. */
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../js/core.js");
const { loadData } = require("../scripts/load-data.js");
const T = C.Train;

test("Encuentra el error: localiza la palabra y corrige la frase conservando la puntuación", () => {
  assert.equal(T.spotIndex("It depends of the budget.", "of"), 2);
  assert.equal(T.spotIndex("I'll call you when I will arrive.", "will"), 5, "I'll no cuenta como will");
  assert.equal(T.spotIndex("the cat and the dog", "the"), -1, "si se repite, no vale");
  assert.equal(T.fixed("It depends of the budget.", "of", "on"), "It depends on the budget.");
  assert.equal(T.fixed("The life in London is expensive.", "The", ""), "Life in London is expensive.");
  assert.equal(T.fixed("Remember me to send it.", "Remember", "Remind"), "Remind me to send it.");
  assert.equal(T.fixed("I am agree with you.", "am", ""), "I agree with you.");
  assert.equal(T.fixed("We discussed about it.", "about", ""), "We discussed it.");
  assert.equal(T.fixed("How long time does it take?", "time", ""), "How long does it take?");
});

test("Ordena la frase: sin pistas de mayúscula ni punto, y acepta los órdenes alternativos", () => {
  const { toks, end } = T.orderTokens("Could you tell me where the room is?");
  assert.equal(toks[0], "could");
  assert.equal(end, "?");
  assert.equal(T.orderTokens("I wish I had more time.").toks[0], "I", "«I» se queda en mayúscula");
  assert.equal(T.orderOk(["could", "you", "tell", "me", "where", "the", "room", "is"], "Could you tell me where the room is?"), true);
  assert.equal(T.orderOk(["could", "you", "tell", "me", "where", "is", "the", "room"], "Could you tell me where the room is?"), false);
  assert.equal(T.orderOk("as soon as you hear anything, let me know".split(" "), "Let me know as soon as you hear anything.", ["As soon as you hear anything, let me know."]), true);
  for (let n = 2; n < 9; n++) for (let k = 0; k < 20; k++) {
    const s = T.shuffleOrder(n);
    assert.equal([...s].sort((a, b) => a - b).join(), [...Array(n).keys()].join());
    assert.ok(s.some((v, i) => v !== i), "nunca sale ya ordenada");
  }
});

test("Une las parejas y reparto del entrenamiento", () => {
  assert.deepEqual([0, 1, 2, 3, 7].map(T.matchQuality), [5, 4, 3, 1, 1]);
  const w = { a: 3, b: 2, c: 1, d: 1 };
  for (let k = 0; k < 50; k++) {
    const m = T.mix(14, w, Math.random, { d: 1 });
    assert.equal(Object.values(m).reduce((x, y) => x + y, 0), 14);
    assert.ok((m.d || 0) <= 1, "respeta el máximo");
  }
  assert.deepEqual(T.mix(0, w), {});
});

test("Contenido de Entrenar: cada ejercicio funciona con la lógica de la app", () => {
  const D = loadData();
  assert.ok(D.BLOCKS.errorSpot.length >= 40 && D.BLOCKS.wordOrder.length >= 30 && D.BLOCKS.natural.length >= 30 && D.BLOCKS.match.length >= 12);
  for (const it of D.BLOCKS.errorSpot) {
    const fixed = T.fixed(it.sentence, it.wrong, it.fix);
    assert.notEqual(fixed, it.sentence, it.id);
    assert.ok(!/\s{2,}|\s[.,?!]/.test(fixed), `${it.id}: «${fixed}»`);
  }
  for (const it of D.BLOCKS.wordOrder) {
    const { toks } = T.orderTokens(it.sentence);
    assert.equal(T.orderOk(toks, it.sentence, it.alt), true, it.id);
    for (const a of it.alt || []) assert.equal(T.orderOk(T.orderTokens(a).toks, it.sentence, it.alt), true, `${it.id} alt`);
  }
  for (const pool of ["errorSpot", "wordOrder", "natural", "match"]) assert.equal(D.POOL_BLOCK[pool], "train");
});
