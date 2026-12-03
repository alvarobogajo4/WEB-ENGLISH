/* Lote 08 · diciembre 2026 — Use of English de Cambridge B2 First: 6 textos completos más
 * (3 de la parte 2 y 3 de la parte 3), con el mismo formato que los de lote-07: 8 huecos por texto.
 *   Parte 2 (open cloze): una palabra por hueco, sin contracciones; accepted = todas las válidas.
 *   Parte 3 (word formation): stem en MAYÚSCULAS y la palabra siempre cambia.
 * Textos originales (no copiados del examen). Cada palabra clave está contrastada con el
 * Cambridge Dictionary, con el nivel MCER (English Vocabulary Profile) de la acepción que se usa
 * en el texto, o con la gramática English Grammar Today del mismo diccionario. */
(function () {
  const CD = (w, level) => ({ src: "Cambridge Dictionary", url: `https://dictionary.cambridge.org/dictionary/english/${w}`, ...(level ? { level } : {}) });
  const CG = (page, name) => ({ src: `Cambridge Grammar · ${name}`, url: `https://dictionary.cambridge.org/grammar/british-grammar/${page}` });

  window.E20_DATA.addBatch("lote-08", {
    uoeTexts: [
      { id: "UT-003", domain: "people", part: 2, level: "b2", title: "Learning from feedback",
        text: "Nobody enjoys being criticised, but learning to accept feedback is one {1} the most useful skills you can develop at work. The first time my manager pointed out a mistake in one of my reports, I was so upset that I hardly slept {2} night. Looking back, I realise she was trying to help me, not to attack me. The key is to listen carefully and avoid {3} defensive. Rather than explaining why you did something, ask questions {4} that you fully understand the problem. It also helps to take notes, {5} you will probably forget some of the details later. Then give yourself time to think. {6} you still disagree after a day or two, it is perfectly acceptable to say so politely. Most managers appreciate people {7} can discuss problems calmly. In my experience, {8} more feedback you ask for, the faster you improve.",
        gaps: [
          { answer: "of", accepted: ["of"], why: "One of + the + superlativo + plural: one of the most useful skills." },
          { answer: "that", accepted: ["that", "all"], why: "That night = aquella noche. También vale «all night» (en toda la noche)." },
          { answer: "being", accepted: ["being", "getting", "becoming"], why: "Avoid + -ing: avoid being / getting defensive (ponerse a la defensiva)." },
          { answer: "so", accepted: ["so"], why: "So that = para que (finalidad)." },
          { answer: "as", accepted: ["as", "because", "since", "or"], why: "Causa: as / because / since. «Or» (si no) también encaja." },
          { answer: "If", accepted: ["If", "Should"], why: "Condicional: If you still disagree… «Should you still disagree» también es correcto, más formal." },
          { answer: "who", accepted: ["who", "that"], why: "Relativo de persona que especifica (sin comas): who o that." },
          { answer: "the", accepted: ["the"], why: "The more…, the faster…: cuanto más…, más rápido…" }
        ],
        ref: [CG("comparison-adjectives-bigger-biggest-more-interesting", "Comparison: adjectives"), CG("so-that", "So that or in order that?"), CG("as-because-or-since", "As, because or since?"), CD("avoid", "B2"), CD("appreciate", "B2")] },

      { id: "UT-004", domain: "meetings", part: 2, level: "b2", title: "Small talk before a meeting",
        text: "In many English-speaking workplaces, meetings rarely start with business. Instead, people spend a minute or two chatting {1} the weather, the weekend or their holiday plans. For non-native speakers, this kind of small talk can be harder {2} the meeting itself, because nobody knows where the conversation will go. The good news is that you do not need to say anything clever. Simple questions {3} as \"How was your weekend?\" work perfectly well. What really matters is showing interest {4} the other person. If someone mentions that they have been ill, for example, it is polite to say you are sorry to hear {5}. Try to avoid one-word answers: they can make you sound unfriendly. {6} of answering with just \"yes\" or \"no\", add a detail or ask a question back. And do not worry about short silences: they happen to everyone, native speakers included. With a {7} practice, you will find that these conversations are one of the easiest ways to build good relationships {8} your colleagues.",
        gaps: [
          { answer: "about", accepted: ["about"], why: "Chat about something: charlar de algo." },
          { answer: "than", accepted: ["than"], why: "Comparativo + than: harder than the meeting." },
          { answer: "such", accepted: ["such"], why: "Such as = como, por ejemplo." },
          { answer: "in", accepted: ["in"], why: "Interest in someone / something. No «interest for»." },
          { answer: "that", accepted: ["that", "it", "this"], why: "I'm sorry to hear that: la forma más habitual (también «it» o «this»)." },
          { answer: "Instead", accepted: ["Instead"], why: "Instead of + -ing: en lugar de contestar…" },
          { answer: "little", accepted: ["little"], why: "With a little practice = con un poco de práctica. «A bit» necesitaría «of»." },
          { answer: "with", accepted: ["with"], why: "A relationship with someone: una relación con alguien." }
        ],
        ref: [CD("chat", "A2"), CD("such-as", "A2"), CD("interest", "B1"), CD("instead-of"), CD("relationship", "B1")] },

      { id: "UT-005", domain: "operations", part: 2, level: "b2", title: "Planning a project",
        text: "Every project, however small, needs a clear plan. Before you start, make sure everyone agrees {1} the main goal and the deadline. It sounds obvious, but many projects fail simply because people had different ideas about what they {2} supposed to deliver. Next, break the work down into smaller tasks and decide who is responsible {3} each one. A common mistake is to be too optimistic about how long things will take. {4} you have estimated the time for each task, add a little extra in case something goes wrong, because it usually does. While the project is running, keep everyone informed, {5} when there is no news to share. A short weekly update is usually enough. When problems appear, deal with them as soon as possible rather {6} hoping they will disappear. Finally, when the project is over, take some time to discuss what went well and what {7} have been done better. That is the best way to make sure the next project runs {8} smoothly.",
        gaps: [
          { answer: "on", accepted: ["on", "about"], why: "Agree on something: ponerse de acuerdo en algo (decidirlo juntos). «About» también vale." },
          { answer: "were", accepted: ["were"], why: "Be supposed to = tener que, en pasado: they were supposed to deliver." },
          { answer: "for", accepted: ["for"], why: "Be responsible for something: encargarse de algo." },
          { answer: "Once", accepted: ["Once", "When", "After"], why: "Once = una vez que (también when / after)." },
          { answer: "even", accepted: ["even"], why: "Even when = incluso cuando." },
          { answer: "than", accepted: ["than"], why: "Rather than + -ing = en lugar de." },
          { answer: "could", accepted: ["could", "should", "might"], why: "Could / should / might + have + participio: lo que se podría haber hecho mejor." },
          { answer: "more", accepted: ["more"], why: "Comparativo del adverbio: more smoothly (con más fluidez)." }
        ],
        ref: [CD("agree", "B1"), CD("be-supposed-to", "B2"), CD("responsible", "B1"), CD("even", "B2"), CD("deal-with", "B1")] },

      { id: "UT-006", domain: "everyday", part: 3, level: "b2", title: "Learning a language as an adult",
        text: "Many adults think it is too late to learn a new language, but this is a common {1}. It is true that children usually develop a more natural {2}, but adults have important {3} too. They are generally better at {4} their time, and they can use what they know about grammar to learn more {5}. The most important factor, however, is {6}. Learners with a clear reason to study usually show steady {7}, and they keep going even when their results are {8}.",
        gaps: [
          { stem: "UNDERSTAND", answer: "misunderstanding", accepted: ["misunderstanding"], why: "Prefijo negativo + nombre tras «a common»: a misunderstanding (un malentendido)." },
          { stem: "PRONOUNCE", answer: "pronunciation", accepted: ["pronunciation"], why: "Verbo → nombre con cambio interno: pronounce → pronunciation (sin la o de «pronoun»)." },
          { stem: "ADVANTAGE", answer: "advantages", accepted: ["advantages"], why: "Plural: «important advantages» (no hay artículo, así que va en plural)." },
          { stem: "ORGANISE", answer: "organising", accepted: ["organising", "organizing"], why: "Tras preposición (better at) va -ing: organising." },
          { stem: "EFFICIENT", answer: "efficiently", accepted: ["efficiently"], why: "Adverbio que modifica a «learn»: more efficiently." },
          { stem: "MOTIVATE", answer: "motivation", accepted: ["motivation"], why: "Nombre tras «is»: motivation (la motivación)." },
          { stem: "IMPROVE", answer: "improvement", accepted: ["improvement", "improvements"], why: "Nombre tras el adjetivo «steady»: steady improvement." },
          { stem: "DISAPPOINT", answer: "disappointing", accepted: ["disappointing"], why: "Adjetivo en -ing para lo que causa el sentimiento: results are disappointing." }
        ],
        ref: [CD("misunderstanding", "B2"), CD("pronunciation", "B1"), CD("advantage", "B1"), CD("organize", "B2"), CD("efficiently", "B2"), CD("motivation", "B2"), CD("improvement", "B1"), CD("disappointing", "B1")] },

      { id: "UT-007", domain: "data", part: 3, level: "b2", title: "Using data to make decisions",
        text: "Nowadays, organisations collect {1} large amounts of data, but having information is not the same as using it well. The first step is to ask the right questions: without a clear {2} of the problem, even the most {3} analysis will be of little use. It is also {4} to check that the data is {5}, because a small error in the figures can lead to completely wrong {6}. Finally, the results need to be presented {7}, so that managers without a technical background can understand them. A simple chart is often more {8} than a long table of numbers.",
        gaps: [
          { stem: "INCREDIBLE", answer: "incredibly", accepted: ["incredibly"], why: "Adverbio delante de un adjetivo: incredibly large (enormemente grande)." },
          { stem: "DEFINE", answer: "definition", accepted: ["definition"], why: "Nombre tras «a clear»: a clear definition of the problem." },
          { stem: "DETAIL", answer: "detailed", accepted: ["detailed"], why: "Adjetivo en -ed delante del nombre: the most detailed analysis." },
          { stem: "ESSENCE", answer: "essential", accepted: ["essential"], why: "Adjetivo tras «is»: it is essential to check… (es imprescindible)." },
          { stem: "RELY", answer: "reliable", accepted: ["reliable"], why: "Adjetivo: rely → reliable (la y cambia a i)." },
          { stem: "CONCLUDE", answer: "conclusions", accepted: ["conclusions"], why: "Nombre en plural tras «wrong»: wrong conclusions." },
          { stem: "CLEAR", answer: "clearly", accepted: ["clearly"], why: "Adverbio que modifica a «presented»: presented clearly." },
          { stem: "USE", answer: "useful", accepted: ["useful"], why: "Adjetivo tras «more»: more useful (más útil)." }
        ],
        ref: [CD("incredibly", "B2"), CD("definition", "B2"), CD("detailed", "B2"), CD("essential", "B1"), CD("reliable", "B1"), CD("conclusion", "B1"), CD("clearly", "A2"), CD("useful", "A2")] },

      { id: "UT-008", domain: "people", part: 3, level: "b2", title: "Your first weeks in a new job",
        text: "The first weeks in a new job can be both exciting and {1}. There are new {2} to learn, new systems to get used to and, of course, lots of new names to remember. Most people feel a little {3} at the beginning, which is completely normal. One way to settle in faster is to ask questions. Some new employees worry that this shows a lack of {4}, but most managers see it as a sign of {5}. It is also a good idea to get to know your colleagues: a {6} chat over coffee can teach you more about how things work than any official {7}. Above all, be {8} with yourself: nobody is an expert on their first day.",
        gaps: [
          { stem: "STRESS", answer: "stressful", accepted: ["stressful"], why: "Adjetivo junto a «exciting»: exciting and stressful." },
          { stem: "RESPONSIBLE", answer: "responsibilities", accepted: ["responsibilities"], why: "Nombre en plural tras «There are new»: responsibilities." },
          { stem: "COMFORT", answer: "uncomfortable", accepted: ["uncomfortable"], why: "Prefijo negativo + adjetivo: feel uncomfortable (incómodo)." },
          { stem: "KNOW", answer: "knowledge", accepted: ["knowledge"], why: "Nombre tras «a lack of»: knowledge (incontable, sin -s)." },
          { stem: "CURIOUS", answer: "curiosity", accepted: ["curiosity"], why: "Nombre tras «a sign of»: curiosity." },
          { stem: "FRIEND", answer: "friendly", accepted: ["friendly"], why: "Adjetivo delante de «chat»: a friendly chat." },
          { stem: "PRESENT", answer: "presentation", accepted: ["presentation"], why: "Nombre tras «any official»: presentation." },
          { stem: "PATIENCE", answer: "patient", accepted: ["patient"], why: "Adjetivo: be patient with yourself (ten paciencia contigo)." }
        ],
        ref: [CD("stressful", "B1"), CD("responsibility", "B2"), CD("uncomfortable", "B1"), CD("knowledge", "B1"), CD("curiosity", "B2"), CD("friendly", "A2"), CD("presentation", "B1"), CD("patient", "B1")] }
    ]
  });
})();
