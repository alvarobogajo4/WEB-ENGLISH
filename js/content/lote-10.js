/* Lote 10 · diciembre 2026 — Práctica de la academia, unidades 3 a 8 (fase 2).
 * Refuerza los temas que tenían uno o dos ejercicios: futuros, comparación, peticiones
 * y permiso, condicionales y wish, pasiva y cuantificadores, y deducción.
 * Frases originales. Cada regla está contrastada con la página de English Grammar Today
 * (Cambridge Dictionary) que enlaza, leída en diciembre de 2026; las preposiciones que
 * acompañan a un verbo o adjetivo, con su entrada del Cambridge Dictionary. */
(function () {
  const CG = (page, name) => ({ src: `Cambridge Grammar · ${name}`, url: `https://dictionary.cambridge.org/grammar/british-grammar/${page}` });
  const CD = (word) => ({ src: `Cambridge Dictionary · ${word.replace(/-/g, " ")}`, url: `https://dictionary.cambridge.org/dictionary/english/${word}` });
  const GOING = CG("will-or-going-to", "Future: be going to");
  const WILL = CG("will", "Will");
  const PCONT = CG("present-continuous-i-am-working", "Present continuous");
  const FCONT = CG("future-continuous-i-will-be-working", "Future continuous");
  const WHEN = CG("when", "When");
  const PSIMPLE = CG("present-simple-i-work", "Present simple");
  const REPORTQ = CG("indirect-speech", "Reported speech: indirect speech");
  const COMP = CG("comparison-adjectives-bigger-biggest-more-interesting", "Comparison: adjectives");
  const SUCH = CG("such", "Such");
  const SO = CG("so", "So");
  const TOO = CG("too", "Too");
  const ENOUGH = CG("enough", "Enough");
  const ASLIKE = CG("like-or-as", "As or like?");
  const PERM = CG("permission", "Can, could or may?");
  const REQ = CG("requests", "Requests");
  const POLITE = CG("politeness", "Politeness");
  const COND = CG("conditionals-if", "Conditionals: if");
  const UNLESS = CG("unless", "Unless");
  const WISH = CG("wish", "Wish");
  const SHOULD = CG("should", "Should");
  const PASSF = CG("passive-forms", "Passive: forms");
  const AGENT = CG("passives-without-an-agent", "Passives with and without an agent");
  const HAVEDONE = CG("have-something-done", "Have something done");
  const MANY = CG("much-many-a-lot-of", "Many, much, or a lot of?");
  const FEW = CG("few-a-few-little-a-little", "Little, a little, few, a few");
  const UNCOUNT = CG("nouns-countable-and-uncountable", "Nouns: countable and uncountable");
  const MUST = CG("must", "Must");
  const COULD = CG("could", "Could");
  const SUPPOSED = CG("be-supposed-to", "Be supposed to");

  window.E20_DATA.addBatch("lote-10", {
    grammar: [
      /* Unidad 3 · futuros y preguntas */
      { id: "G-069", domain: "everyday", topic: "Future: planes", level: "b2", ref: [GOING],
        sentence: "We've already booked the hotel — we ___ spend a week in Scotland in May.", answer: "are going to", options: ["are going to", "will", "would", "are"],
        rule: "Plan ya decidido antes de hablar → be going to." },
      { id: "G-070", domain: "everyday", topic: "Future: decisiones", level: "b2", ref: [WILL],
        sentence: "The printer's broken? Don't worry, I ___ send it to you by email.", answer: "'ll", options: ["'ll", "'m going to", "'m sending", "send"],
        rule: "Decisión que tomas en el momento de hablar → 'll (will)." },
      { id: "G-071", domain: "meetings", topic: "Presente continuo: planes", level: "b2", ref: [PCONT],
        sentence: "I'm afraid I can't join the call. I ___ the auditors at three.", answer: "'m meeting", options: ["'m meeting", "meet", "'ll meet", "met"],
        rule: "Cita ya organizada (con hora y persona) → present continuous." },
      { id: "G-072", domain: "operations", topic: "Futuro continuo", level: "b2", ref: [FCONT],
        sentence: "Don't call at eleven — I ___ the quarterly results to the board.", answer: "'ll be presenting", options: ["'ll be presenting", "'ll present", "present", "'d present"],
        rule: "Acción en curso en un momento concreto del futuro → will be + -ing." },
      { id: "G-073", domain: "everyday", topic: "Futuro tras when", level: "b2", ref: [WHEN, PSIMPLE],
        sentence: "I'll send you the photos as soon as I ___ home.", answer: "get", options: ["get", "will get", "would get", "am getting"],
        rule: "Tras when, as soon as, before o after, para el futuro se usa present simple, no will." },
      { id: "G-074", domain: "operations", topic: "Futuro tras when", level: "b2", ref: [WHEN],
        sentence: "When we ___ the data, we'll share the dashboard with the team.", answer: "have checked", options: ["have checked", "will check", "will have checked", "checked"],
        rule: "Tras when también vale present perfect para algo terminado antes de lo otro. Nunca will." },
      { id: "G-075", domain: "everyday", topic: "Preguntas", level: "b2", ref: [REPORTQ],
        sentence: "Could you tell me what time ___?", answer: "the train leaves", options: ["the train leaves", "does the train leave", "leaves the train", "the train does leave"],
        rule: "Pregunta indirecta: orden de afirmación (sujeto + verbo), sin do." },
      /* Unidad 4 · comparar */
      { id: "G-076", domain: "data", topic: "Comparativos", level: "b2", ref: [COMP],
        sentence: "The new dashboard is ___ easier to use than the old one.", answer: "much", options: ["much", "very", "more", "most"],
        rule: "Para reforzar un comparativo: much, a lot o far + comparativo (no very)." },
      { id: "G-077", domain: "everyday", topic: "Comparativos", level: "b2", ref: [COMP],
        sentence: "The ___ you practise, the more confident you get.", answer: "more", options: ["more", "most", "much", "many"],
        rule: "The + comparativo …, the + comparativo: cuanto más…, más…" },
      { id: "G-078", domain: "everyday", topic: "Comparativos", level: "b2", ref: [COMP],
        sentence: "The train is not ___ fast as the plane, but it's more comfortable.", answer: "as", options: ["as", "so much", "more", "than"],
        rule: "Con adjetivos cortos, en vez de «less fast» se usa not as … as." },
      { id: "G-079", domain: "social", topic: "Superlativos", level: "b2", ref: [COMP],
        sentence: "That was by far ___ meal we had on the whole trip.", answer: "the best", options: ["the best", "the better", "best", "the most good"],
        rule: "Superlativo con the; good → the best. By far lo refuerza." },
      { id: "G-080", domain: "everyday", topic: "So / such", level: "b2", ref: [SUCH, SO],
        sentence: "It was ___ a long flight that I slept for twelve hours afterwards.", answer: "such", options: ["such", "so", "too", "very"],
        rule: "Such (a/an) + adjetivo + nombre … that. So va con el adjetivo solo." },
      { id: "G-081", domain: "everyday", topic: "Too / enough", level: "b2", ref: [ENOUGH],
        sentence: "Is the meeting room ___ for twenty people?", answer: "big enough", options: ["big enough", "enough big", "too big", "so big"],
        rule: "Enough va detrás del adjetivo: big enough." },
      { id: "G-082", domain: "data", topic: "Too / enough", level: "b2", ref: [TOO],
        sentence: "There were ___ responses to draw any clear conclusion.", answer: "too few", options: ["too few", "too little", "too much", "not enough of"],
        rule: "Too few + contable en plural (responses); too little + incontable." },
      { id: "G-083", domain: "people", topic: "As vs like", level: "b2", ref: [ASLIKE],
        sentence: "Before moving into HR, she worked ___ a data analyst.", answer: "as", options: ["as", "like", "such as", "same as"],
        rule: "Trabajos o papeles (en calidad de) → as. Like = parecido a." },
      { id: "G-084", domain: "everyday", topic: "As vs like", level: "b2", ref: [ASLIKE],
        sentence: "The new office looks ___ a hotel lobby.", answer: "like", options: ["like", "as", "as if", "such as"],
        rule: "Look/sound like + nombre: parecerse a algo." },
      /* Unidad 5 · peticiones, permiso, preposiciones */
      { id: "G-085", domain: "meetings", topic: "Pedir permiso", level: "b2", ref: [PERM],
        sentence: "___ I ask a quick question before we move on?", answer: "Could", options: ["Could", "Would", "Should", "Must"],
        rule: "Pedir permiso: Can I…? (informal), Could I…? (más cortés), May I…? (formal)." },
      { id: "G-086", domain: "meetings", topic: "Diplomacia", level: "b2", ref: [REQ],
        sentence: "Would you mind ___ the figures again?", answer: "going through", options: ["going through", "to go through", "go through", "went through"],
        rule: "Would you mind + -ing: petición cortés." },
      { id: "G-087", domain: "stakeholders", topic: "Diplomacia", level: "b2", ref: [REQ],
        sentence: "I would be grateful if you ___ send me the final version by Friday.", answer: "could", options: ["could", "can", "will", "should"],
        rule: "En correos formales: I would be grateful if you could…" },
      { id: "G-088", domain: "meetings", topic: "Modales", level: "b2", ref: [POLITE],
        sentence: "I was ___ if you could help me with the budget.", answer: "wondering", options: ["wondering", "wonder", "wondered", "to wonder"],
        rule: "Pasado continuo para sonar menos directo: I was wondering if you could…" },
      { id: "G-089", domain: "data", topic: "Verbo + preposición", level: "b2", ref: [CD("depend")],
        sentence: "The final number depends ___ how many people reply.", answer: "on", options: ["on", "of", "from", "in"],
        rule: "Depend on (no «depend of», calco del español «depender de»)." },
      { id: "G-090", domain: "people", topic: "Adjetivo + preposición", level: "b2", ref: [CD("responsible")],
        sentence: "Who is responsible ___ updating the headcount report?", answer: "for", options: ["for", "of", "about", "to"],
        rule: "Responsible for + nombre o -ing (no «responsible of»)." },
      { id: "G-091", domain: "stakeholders", topic: "Adjetivo + preposición", level: "b2", ref: [CD("aware")],
        sentence: "Are you aware ___ the new deadline?", answer: "of", options: ["of", "about", "on", "for"],
        rule: "Aware of + nombre: estar al tanto de algo." },
      /* Unidad 6 · condiciones e hipótesis */
      { id: "G-092", domain: "people", topic: "1st conditional", level: "b2", ref: [COND],
        sentence: "If the survey results ___ in on time, we'll present them on Monday.", answer: "come", options: ["come", "will come", "came", "would come"],
        rule: "1.er condicional: if + present simple, will en la otra parte. Nunca will tras if." },
      { id: "G-093", domain: "everyday", topic: "2nd conditional", level: "b2", ref: [COND],
        sentence: "If I ___ more time, I'd take a proper Spanish cooking course.", answer: "had", options: ["had", "have", "would have", "will have"],
        rule: "2.º condicional (poco probable o irreal): if + past simple, would + infinitivo." },
      { id: "G-094", domain: "operations", topic: "3rd conditional", level: "b2", ref: [COND],
        sentence: "We ___ the deadline if the data had arrived on time.", answer: "would have met", options: ["would have met", "would meet", "had met", "will have met"],
        rule: "3.er condicional: if + had + participio, would have + participio." },
      { id: "G-095", domain: "operations", topic: "3rd conditional", level: "b2", ref: [COND],
        sentence: "If we ___ the figures twice, we wouldn't have sent the wrong report.", answer: "had checked", options: ["had checked", "would have checked", "checked", "have checked"],
        rule: "En la parte del if va had + participio, no would have." },
      { id: "G-096", domain: "everyday", topic: "Unless", level: "b2", ref: [UNLESS],
        sentence: "You won't get a table on Saturday ___ you book in advance.", answer: "unless", options: ["unless", "if", "except", "otherwise"],
        rule: "Unless = except if (a menos que), y sin will detrás." },
      { id: "G-097", domain: "everyday", topic: "Wish", level: "b2", ref: [WISH],
        sentence: "I wish I ___ more confident when I speak in meetings.", answer: "felt", options: ["felt", "feel", "would feel", "had felt"],
        rule: "Wish sobre el presente → pasado (como en el 2.º condicional)." },
      { id: "G-098", domain: "social", topic: "Wish", level: "b2", ref: [WISH],
        sentence: "I wish I ___ that. I can see it upset her.", answer: "hadn't said", options: ["hadn't said", "didn't say", "wouldn't say", "haven't said"],
        rule: "Wish sobre el pasado (algo que ya pasó) → past perfect." },
      { id: "G-099", domain: "meetings", topic: "Should have", level: "b2", ref: [SHOULD],
        sentence: "We ___ the client earlier — now they're upset.", answer: "should have told", options: ["should have told", "should tell", "must have told", "had told"],
        rule: "Should have + participio: lo ideal en el pasado, que no se hizo (lamento o crítica)." },
      /* Unidad 7 · datos y cambios */
      { id: "G-100", domain: "data", topic: "Pasiva", level: "b2", ref: [PASSF, AGENT],
        sentence: "The survey ___ by more than 2,000 employees last year.", answer: "was completed", options: ["was completed", "completed", "has completed", "is completing"],
        rule: "Pasiva = be (en su tiempo) + participio. By + quién lo hace, si importa." },
      { id: "G-101", domain: "data", topic: "Pasiva", level: "b2", ref: [PASSF],
        sentence: "The new figures ___ at the moment, so please don't share them yet.", answer: "are being checked", options: ["are being checked", "are checking", "are checked", "have checked"],
        rule: "Pasiva en present continuous: am/is/are + being + participio." },
      { id: "G-102", domain: "operations", topic: "Pasiva", level: "b2", ref: [PASSF],
        sentence: "All requests must ___ before the end of the month.", answer: "be approved", options: ["be approved", "approved", "been approved", "approve"],
        rule: "Pasiva con modal: modal + be + participio." },
      { id: "G-103", domain: "operations", topic: "Have something done", level: "b2", ref: [HAVEDONE],
        sentence: "We're having the office ___ next month, so we'll all work from home.", answer: "painted", options: ["painted", "paint", "to paint", "painting"],
        rule: "Have + objeto + participio: otra persona lo hace por ti." },
      { id: "G-104", domain: "data", topic: "Cuantificadores", level: "b2", ref: [MANY],
        sentence: "We didn't get ___ feedback from the sales team.", answer: "much", options: ["much", "many", "a few", "few"],
        rule: "Much con incontables en negativas y preguntas; many con contables." },
      { id: "G-105", domain: "people", topic: "Cuantificadores", level: "b2", ref: [FEW],
        sentence: "Only ___ people turned up, so we postponed the workshop.", answer: "a few", options: ["a few", "a little", "little", "much"],
        rule: "A few + plural contable (algunos). A little + incontable." },
      { id: "G-106", domain: "people", topic: "Cuantificadores", level: "b2", ref: [FEW],
        sentence: "There is ___ evidence that the bonus scheme improved retention.", answer: "little", options: ["little", "a few", "few", "many"],
        rule: "Little (sin a) = casi nada, con sentido negativo; con incontables." },
      { id: "G-107", domain: "people", topic: "Incontables", level: "b2", ref: [UNCOUNT],
        sentence: "Can I give you ___ advice about the presentation?", answer: "a piece of", options: ["a piece of", "an", "a", "several"],
        rule: "Advice es incontable: some advice o a piece of advice, nunca «an advice» ni «advices»." },
      /* Unidad 8 · deducir */
      { id: "G-108", domain: "everyday", topic: "Deducción", level: "b2", ref: [MUST],
        sentence: "She's been working since six this morning. She ___ be exhausted.", answer: "must", options: ["must", "can't", "should", "has to"],
        rule: "Must = estoy seguro, a partir de lo que sé (deducción)." },
      { id: "G-109", domain: "everyday", topic: "Deducción", level: "b2", ref: [MUST],
        sentence: "That ___ be the right figure — it's twice last year's.", answer: "can't", options: ["can't", "mustn't", "doesn't have to", "shouldn't"],
        rule: "Lo contrario de must en deducciones es can't, no mustn't." },
      { id: "G-110", domain: "operations", topic: "Deducción en pasado", level: "b2", ref: [MUST],
        sentence: "The lights are off in the office. Everyone ___ have gone home.", answer: "must", options: ["must", "can't", "should", "would"],
        rule: "Deducción segura sobre el pasado: must have + participio." },
      { id: "G-111", domain: "social", topic: "Deducción en pasado", level: "b2", ref: [MUST],
        sentence: "He didn't answer my call. He ___ in a meeting.", answer: "must have been", options: ["must have been", "must be", "had to be", "can't have been"],
        rule: "Must have been: deducción sobre algo que ya pasó." },
      { id: "G-112", domain: "data", topic: "Deducción en pasado", level: "b2", ref: [MUST],
        sentence: "Mark ___ the email — he only joined the project yesterday.", answer: "can't have sent", options: ["can't have sent", "mustn't have sent", "didn't have to send", "shouldn't send"],
        rule: "Can't have + participio: estoy seguro de que no pasó." },
      { id: "G-113", domain: "everyday", topic: "Deducción en pasado", level: "b2", ref: [COULD],
        sentence: "We ___ a taxi instead of walking in the rain.", answer: "could have taken", options: ["could have taken", "could take", "must have taken", "can have taken"],
        rule: "Could have + participio: una posibilidad en el pasado que no se hizo." },
      { id: "G-114", domain: "meetings", topic: "Supposed to", level: "b2", ref: [SUPPOSED],
        sentence: "Where were you? You were ___ to be at the client call.", answer: "supposed", options: ["supposed", "suppose", "supposing", "used"],
        rule: "Be supposed to: lo que se esperaba o estaba acordado (y a menudo no pasó)." },
      { id: "G-115", domain: "social", topic: "Supposed to", level: "b2", ref: [SUPPOSED],
        sentence: "Have you tried that new restaurant? It's ___ to be very good.", answer: "supposed", options: ["supposed", "suppose", "meant that", "said"],
        rule: "Be supposed to también es «dicen que, se supone que»: lo que la gente cree." },
      /* Segunda tanda: temas que se quedaban con dos ejercicios */
      { id: "G-116", domain: "social", topic: "Future: planes", level: "b2", ref: [GOING],
        sentence: "Look at those clouds — it ___ rain.", answer: "'s going to", options: ["'s going to", "will", "is raining", "rains"],
        rule: "Predicción con pruebas delante (ves las nubes) → be going to." },
      { id: "G-117", domain: "everyday", topic: "Future: decisiones", level: "b2", ref: [WILL],
        sentence: "Anyone want a drink? — Yes, I think I ___ have an orange juice.", answer: "'ll", options: ["'ll", "'m going to", "'m having", "would"],
        rule: "Decisión en el momento, típica tras I think → 'll." },
      { id: "G-118", domain: "everyday", topic: "Presente continuo: planes", level: "b2", ref: [PCONT],
        sentence: "We ___ to Edinburgh in July — the flat is already rented.", answer: "'re moving", options: ["'re moving", "move", "'ll move", "moved"],
        rule: "Algo ya organizado → present continuous." },
      { id: "G-119", domain: "operations", topic: "Futuro continuo", level: "b2", ref: [FCONT],
        sentence: "Next week the whole team ___ from the new office.", answer: "will be working", options: ["will be working", "will have worked", "works", "is worked"],
        rule: "En curso durante un periodo del futuro → will be + -ing." },
      { id: "G-120", domain: "data", topic: "Superlativos", level: "b2", ref: [COMP],
        sentence: "March was ___ month of the year for sales.", answer: "the worst", options: ["the worst", "the worse", "the baddest", "worst than"],
        rule: "Bad es irregular: worse, the worst." },
      { id: "G-121", domain: "meetings", topic: "Pedir permiso", level: "b2", ref: [PERM],
        sentence: "Could I use your laptop for the demo? — Yes, of course you ___.", answer: "can", options: ["can", "could", "would", "should"],
        rule: "Para dar permiso: can (o may). Could solo sirve para pedirlo." },
      { id: "G-122", domain: "meetings", topic: "Unless", level: "b2", ref: [UNLESS],
        sentence: "I'll prepare the slides ___ somebody else wants to.", answer: "unless", options: ["unless", "if", "in case", "except"],
        rule: "Unless = if not: lo hago yo si nadie más quiere." },
      { id: "G-123", domain: "meetings", topic: "Pasiva + phrasal", level: "b2", ref: [PASSF, CD("call-off")],
        sentence: "The team-building day has been ___ because of the storm.", answer: "called off", options: ["called off", "called", "off called", "calling off"],
        rule: "Pasiva de un phrasal verb: be + participio + partícula (called off = cancelado)." },
      { id: "G-124", domain: "operations", topic: "Pasiva + phrasal", level: "b2", ref: [PASSF, CD("put-off")],
        sentence: "The launch was ___ until next quarter.", answer: "put off", options: ["put off", "put", "putting off", "off put"],
        rule: "Put off = aplazar. En pasiva la partícula se queda detrás del participio." },
      { id: "G-125", domain: "data", topic: "Pasiva + phrasal", level: "b2", ref: [PASSF, CD("carry-out")],
        sentence: "The survey ___ by an external agency last spring.", answer: "was carried out", options: ["was carried out", "carried out", "was carried", "has carried out"],
        rule: "Carry out = realizar. Pasiva en past simple: was + carried out." },
      { id: "G-126", domain: "everyday", topic: "Have something done", level: "b2", ref: [HAVEDONE],
        sentence: "They ___ their car stolen while they were on holiday.", answer: "had", options: ["had", "got to", "made", "did"],
        rule: "Have + objeto + participio también para algo malo que te pasa sin que lo causes." },
      { id: "G-127", domain: "meetings", topic: "Supposed to", level: "b2", ref: [SUPPOSED],
        sentence: "We ___ to submit the timesheets by Friday, but nobody does.", answer: "'re supposed", options: ["'re supposed", "suppose", "'re supposing", "supposed"],
        rule: "Be supposed to: lo que está establecido (y a veces no se cumple)." }
    ],
    errorSpot: [
      { id: "ES-048", domain: "everyday", topic: "Futuro tras when", level: "b2", ref: [WHEN],
        sentence: "I'll call you when I will arrive at the hotel.", wrong: "will", fix: "",
        why: "Tras when, el futuro va en present simple: when I arrive." },
      { id: "ES-049", domain: "data", topic: "Comparativos", level: "b2", ref: [COMP],
        sentence: "The new method is more easier than the old one.", wrong: "more", fix: "",
        why: "Easy ya hace el comparativo con -er (easier): no se añade more." },
      { id: "ES-050", domain: "everyday", topic: "Too / enough", level: "b2", ref: [TOO],
        sentence: "This coffee is too much sweet for me.", wrong: "much", fix: "",
        why: "Too va directamente delante del adjetivo: too sweet." },
      { id: "ES-051", domain: "social", topic: "As vs like", level: "b2", ref: [ASLIKE],
        sentence: "She sings as a professional singer.", wrong: "as", fix: "like",
        why: "Para comparar cómo lo hace (sin serlo) → like. As = en calidad de." },
      { id: "ES-052", domain: "operations", topic: "Unless", level: "b2", ref: [UNLESS],
        sentence: "Unless they will approve it, we can't start.", wrong: "will", fix: "",
        why: "Unless funciona como if: sin will detrás. Unless they approve it." },
      { id: "ES-053", domain: "operations", topic: "3rd conditional", level: "b2", ref: [COND],
        sentence: "If I would have known, I'd have called you.", wrong: "would", fix: "had",
        why: "En la parte del if va had + participio: If I had known, I'd have called you." },
      { id: "ES-054", domain: "people", topic: "Incontables", level: "b2", ref: [UNCOUNT],
        sentence: "Thanks for all the informations you sent.", wrong: "informations", fix: "information",
        why: "Information es incontable: no lleva -s." },
      { id: "ES-055", domain: "everyday", topic: "Deducción", level: "b2", ref: [MUST],
        sentence: "That mustn't be true — I saw him yesterday.", wrong: "mustn't", fix: "can't",
        why: "Para deducir que algo no es posible se usa can't. Mustn't es prohibición." }
    ],
    wordOrder: [
      { id: "WO-033", domain: "meetings", topic: "Preguntas indirectas", level: "b2", ref: [REPORTQ],
        sentence: "Could you tell me when the meeting starts?", es: "¿Me podrías decir cuándo empieza la reunión?",
        why: "Pregunta indirecta: when + sujeto + verbo, sin does." },
      { id: "WO-034", domain: "everyday", topic: "Comparativos", level: "b2", ref: [COMP],
        sentence: "The sooner we start, the earlier we finish.", es: "Cuanto antes empecemos, antes terminamos.",
        why: "The + comparativo, the + comparativo." },
      { id: "WO-035", domain: "operations", topic: "Have something done", level: "b2", ref: [HAVEDONE],
        sentence: "We need to have the contracts translated.", es: "Tenemos que mandar traducir los contratos.",
        why: "Have + objeto + participio: lo hace otra persona." },
      { id: "WO-036", domain: "everyday", topic: "Deducción en pasado", level: "b2", ref: [MUST],
        sentence: "You must have been really tired after the trip.", es: "Debías de estar muy cansado después del viaje.",
        why: "Must have been: deducción sobre el pasado." }
    ]
  });
})();
