/* Lote 09 · diciembre 2026 — Práctica nueva de la academia, unidades 1 y 2.
 * Cubre lo que aún no tenía ejercicios: present simple frente a continuous, verbos que
 * casi no van en continuo, past continuous y used to / would. Frases originales;
 * cada regla está contrastada con la página de English Grammar Today (Cambridge
 * Dictionary) que la explica, la misma que enlaza la teoría de la unidad. */
(function () {
  const CG = (page, name) => ({ src: `Cambridge Grammar · ${name}`, url: `https://dictionary.cambridge.org/grammar/british-grammar/${page}` });
  const PS_PC = CG("present-simple-or-present-continuous", "Present simple or present continuous?");
  const PP = CG("present-perfect-simple-i-have-worked", "Present perfect simple");
  const FOR_SINCE = CG("for-or-since", "For or since?");
  const PC_PS = CG("past-continuous-or-past-simple", "Past continuous or past simple?");
  const PAST_PERF = CG("past-perfect-simple-i-had-worked", "Past perfect simple");
  const USED = CG("used-to", "Used to");
  const WOULD = CG("would", "Would");

  window.E20_DATA.addBatch("lote-09", {
    grammar: [
      { id: "G-057", domain: "people", topic: "Present simple / continuous", level: "b2", ref: [PS_PC],
        sentence: "At the moment I ___ on a new hiring dashboard.", answer: "am working", options: ["am working", "work", "have worked", "was working"],
        rule: "At the moment, this month, these days: algo temporal → present continuous." },
      { id: "G-058", domain: "meetings", topic: "Present simple / continuous", level: "b2", ref: [PS_PC],
        sentence: "Our team ___ every Monday at nine to review the week.", answer: "meets", options: ["meets", "is meeting", "has met", "meet"],
        rule: "Costumbre o rutina (every Monday) → present simple." },
      { id: "G-059", domain: "meetings", topic: "Present simple / continuous", level: "b2", ref: [PS_PC],
        sentence: "I ___ what you mean, but I see it differently.", answer: "understand", options: ["understand", "am understanding", "have understood", "understood"],
        rule: "Understand, know, think (opinión): verbos de proceso mental, casi nunca en continuo." },
      { id: "G-060", domain: "everyday", topic: "Present simple / continuous", level: "b2", ref: [PS_PC],
        sentence: "She ___ from home this month because her office is closed.", answer: "is working", options: ["is working", "works", "has worked", "worked"],
        rule: "Una situación temporal (this month) → present continuous." },
      { id: "G-061", domain: "social", topic: "Present perfect + for/since", level: "b2", ref: [PP, FOR_SINCE],
        sentence: "We ___ each other since university.", answer: "have known", options: ["have known", "know", "are knowing", "knew"],
        rule: "Since + algo que sigue hoy → present perfect. Know no va en continuo: have known." },
      { id: "G-062", domain: "operations", topic: "Present perfect", level: "b2", ref: [PP],
        sentence: "I ___ the contract yet — I'm waiting for the final version.", answer: "haven't signed", options: ["haven't signed", "didn't sign", "don't sign", "am not signing"],
        rule: "Yet en negativa (algo que aún no ha pasado y piensas hacer) → present perfect." },
      { id: "G-063", domain: "everyday", topic: "Past continuous", level: "b2", ref: [PC_PS],
        sentence: "I ___ dinner when my manager called.", answer: "was having", options: ["was having", "had", "have had", "am having"],
        rule: "Acción en curso (fondo) interrumpida por otra en past simple → was/were + -ing." },
      { id: "G-064", domain: "everyday", topic: "Past continuous", level: "b2", ref: [PC_PS],
        sentence: "What ___ at ten o'clock last night? — I was on a call with the US team.", answer: "were you doing", options: ["were you doing", "did you do", "have you done", "are you doing"],
        rule: "Algo en curso en un momento concreto del pasado → past continuous." },
      { id: "G-065", domain: "meetings", topic: "Past perfect", level: "b2", ref: [PAST_PERF],
        sentence: "When we arrived, the meeting ___.", answer: "had already started", options: ["had already started", "already started", "has already started", "was already starting"],
        rule: "Algo anterior a otro momento del pasado → had + participio." },
      { id: "G-066", domain: "everyday", topic: "Used to", level: "b2", ref: [USED],
        sentence: "I ___ coffee, but now I have three cups a day.", answer: "didn't use to drink", options: ["didn't use to drink", "wasn't used to drink", "used not drink", "don't use to drink"],
        rule: "Negativa de used to: didn't use to + infinitivo (algo que antes no hacías)." },
      { id: "G-067", domain: "everyday", topic: "Used to", level: "b2", ref: [USED, WOULD],
        sentence: "We ___ live in a flat above a bakery.", answer: "used to", options: ["used to", "would", "were used to", "use to"],
        rule: "Estado pasado que ya no es así → used to. Would solo vale para acciones repetidas." },
      { id: "G-068", domain: "everyday", topic: "Be used to", level: "b2", ref: [USED],
        sentence: "After five years in London, I'm used to ___ on the left.", answer: "driving", options: ["driving", "drive", "drove", "have driven"],
        rule: "Be used to (estar acostumbrado) + -ing." }
    ],
    errorSpot: [
      { id: "ES-044", domain: "people", topic: "Present perfect + for/since", level: "b2", ref: [PP, FOR_SINCE],
        sentence: "I am working in this team since March.", wrong: "am", fix: "have been",
        why: "Algo que empezó en marzo y sigue: present perfect continuous (have been working), no present continuous." },
      { id: "ES-045", domain: "everyday", topic: "Past continuous", level: "b2", ref: [PC_PS],
        sentence: "I was write an email when the power went off.", wrong: "write", fix: "writing",
        why: "Past continuous = was/were + -ing: I was writing." },
      { id: "ES-046", domain: "everyday", topic: "Used to", level: "b2", ref: [USED],
        sentence: "I use to play football when I was younger.", wrong: "use", fix: "used",
        why: "En afirmativa es used to (con -d): I used to play." },
      { id: "ES-047", domain: "operations", topic: "Be used to", level: "b2", ref: [USED],
        sentence: "I'm not used to work at weekends.", wrong: "work", fix: "working",
        why: "Be used to + -ing: I'm not used to working." }
    ],
    wordOrder: [
      { id: "WO-031", domain: "everyday", topic: "Past continuous", level: "b2", ref: [PC_PS],
        sentence: "We were having lunch when the fire alarm went off.", es: "Estábamos comiendo cuando saltó la alarma de incendios.",
        why: "Fondo en past continuous (were having) + acción que lo interrumpe en past simple (went off)." },
      { id: "WO-032", domain: "people", topic: "Present perfect continuous", level: "b2", ref: [CG("present-perfect-continuous-i-have-been-working", "Present perfect continuous")],
        sentence: "How long have you been working on this project?", es: "¿Cuánto tiempo llevas trabajando en este proyecto?",
        why: "How long + have + sujeto + been + -ing: pregunta por la duración hasta hoy." }
    ]
  });
})();
