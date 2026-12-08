/* Lote 11 · diciembre 2026 — Práctica de la academia, unidades 9 a 15 (fase 3).
 * Completa los temas que tenían menos de tres ejercicios: estilo indirecto y suggest,
 * pasiva impersonal, would rather y had better, -ing o infinitivo, énfasis, inversión y
 * nominalización, concesión y no matter, condicional mixto, relativos y artículos, y
 * preposiciones y calcos del español.
 * Frases originales. Cada regla está contrastada con la página de English Grammar Today
 * (Cambridge Dictionary) que enlaza, leída en diciembre de 2026; los significados y
 * preposiciones de una palabra, con su entrada del Cambridge Dictionary. */
(function () {
  const CG = (page, name) => ({ src: `Cambridge Grammar · ${name}`, url: `https://dictionary.cambridge.org/grammar/british-grammar/${page}` });
  const CD = (word) => ({ src: `Cambridge Dictionary · ${word}`, url: `https://dictionary.cambridge.org/dictionary/english/${word}` });
  const REPORTED = CG("reported-speech-indirect-speech", "Reported speech: indirect speech");
  const SAYTELL = CG("say-or-tell", "Say or tell?");
  const SUGGEST = CG("suggest", "Suggest");
  const AGENT = CG("passives-without-an-agent", "Passives with and without an agent");
  const RATHER = CG("would-rather-would-sooner", "Would rather, would sooner");
  const BETTER = CG("had-better", "Had better");
  const PATTERNS = CG("verb-patterns-verb-ing-or-verb-to-infinitive", "Verb patterns: verb + infinitive or verb + -ing?");
  const INF = CG("infinitives-with-and-without-to", "Infinitives with and without to");
  const MAKEDO = CG("make-or-do", "Do or make?");
  const CLEFT = CG("cleft-sentences", "Cleft sentences");
  const STOP = CG("stop-ing-form-or-to-infinitive", "Stop + -ing form or to-infinitive");
  const LOOKFWD = CG("look-forward-to", "Look forward to");
  const EXPLAIN = CG("explain", "Explain");
  const OBJECTS = CG("objects", "Objects");
  const INVERSION = CG("inversion", "Inversion");
  const NOSOONER = CG("no-sooner", "No sooner");
  const NOMINAL = CG("nouns-forming-nouns-from-other-words", "Nouns: forming nouns from other words");
  const DESPITE = CG("in-spite-of-and-despite", "In spite of and despite");
  const ALTHOUGH = CG("although-and-though", "Although or though?");
  const MATTER = CG("no-matter", "Matter");
  const COND = CG("conditionals-if", "Conditionals: if");
  const DEFINING = CG("relative-clauses-defining-and-non-defining", "Relative clauses: defining and non-defining");
  const WHOLE = CG("relative-clauses-referring-to-a-whole-sentence", "Relative clauses referring to a whole sentence");
  const RELPRON = CG("relative-pronouns", "Relative pronouns");
  const ARTICLES = CG("a-an-and-the", "A/an and the");
  const TIME = CG("at-on-and-in-time", "At, on and in (time)");
  const PLACE = CG("at-in-on-place", "At, on and in (place)");
  const BORED = CG("bored-or-boring", "Word choice: bored or boring?");
  const AGE = CG("age", "Age");

  window.E20_DATA.addBatch("lote-11", {
    grammar: [
      /* Unidad 9 · informar y resumir */
      { id: "G-128", domain: "meetings", topic: "Estilo indirecto", level: "b2", ref: [REPORTED],
        sentence: "'We will be there by six,' she promised. → She promised they ___ there by six.", answer: "would be", options: ["would be", "will be", "are", "had been"],
        rule: "En estilo indirecto, will pasa a would al contarlo después." },
      { id: "G-129", domain: "people", topic: "Say vs tell", level: "b2", ref: [SAYTELL],
        sentence: "The manager ___ us to send the forms before Friday.", answer: "told", options: ["told", "said", "said to", "explained"],
        rule: "Para contar una orden o instrucción: tell + persona + to + infinitivo (no say us to)." },
      { id: "G-130", domain: "meetings", topic: "Suggest", level: "b2", ref: [SUGGEST],
        sentence: "Sarah suggested ___ the meeting until the data was ready.", answer: "postponing", options: ["postponing", "to postpone", "us to postpone", "postpone"],
        rule: "Suggest + -ing cuando no dices quién lo hará. Nunca suggest to + infinitivo." },
      { id: "G-131", domain: "people", topic: "Suggest", level: "b2", ref: [SUGGEST],
        sentence: "My manager suggested that I ___ for the leadership course.", answer: "should apply", options: ["should apply", "to apply", "applying", "will apply"],
        rule: "Suggest (that) + sujeto + verbo; en pasado se puede usar should. No «suggested me to»." },
      { id: "G-132", domain: "everyday", topic: "Suggest", level: "b2", ref: [SUGGEST],
        sentence: "Could you ___ a good restaurant near the office?", answer: "suggest", options: ["suggest", "suggest me", "suggest to me to", "suggesting me"],
        rule: "Suggest + algo, sin la persona detrás (no «suggest me a restaurant»)." },
      { id: "G-133", domain: "strategy", topic: "Pasiva impersonal", level: "c1", ref: [AGENT],
        sentence: "At the last board meeting it ___ to delay the launch until spring.", answer: "was decided", options: ["was decided", "decided", "has decided", "is deciding"],
        rule: "It + pasiva (It was decided to…): impersonal, cuando no importa quién." },
      { id: "G-134", domain: "data", topic: "Pasiva impersonal", level: "c1", ref: [AGENT],
        sentence: "It has been ___ that one in five employees will retire within ten years.", answer: "estimated", options: ["estimated", "estimating", "estimate", "to estimate"],
        rule: "It has been estimated that…: pasiva impersonal típica de informes." },
      { id: "G-135", domain: "operations", topic: "Pasiva impersonal", level: "c1", ref: [AGENT],
        sentence: "___ was agreed that the team would review the process every quarter.", answer: "It", options: ["It", "There", "That", "This"],
        rule: "La pasiva impersonal empieza con it: It was agreed that…" },
      /* Unidad 10 · negociar y decir que no */
      { id: "G-136", domain: "meetings", topic: "Would rather", level: "c1", ref: [RATHER],
        sentence: "I'd rather ___ the details by email than on a call.", answer: "discuss", options: ["discuss", "to discuss", "discussing", "discussed"],
        rule: "Would rather + infinitivo sin to (mismo sujeto)." },
      { id: "G-137", domain: "stakeholders", topic: "Would rather", level: "c1", ref: [RATHER],
        sentence: "I'd rather you ___ the figures with anyone outside the team yet.", answer: "didn't share", options: ["didn't share", "don't share", "won't share", "not share"],
        rule: "Would rather + otra persona + pasado (aunque hable del presente o del futuro)." },
      { id: "G-138", domain: "operations", topic: "Had better", level: "b2", ref: [BETTER],
        sentence: "We'd better not ___ the client until we have the final numbers.", answer: "call", options: ["call", "to call", "calling", "called"],
        rule: "Had better (not) + infinitivo sin to. La forma es siempre had, no have." },
      { id: "G-139", domain: "people", topic: "Gerundio", level: "b2", ref: [PATTERNS],
        sentence: "Have you considered ___ part-time for a few months?", answer: "working", options: ["working", "to work", "work", "to working"],
        rule: "Consider va seguido de -ing (como avoid, enjoy, finish, mind, risk…)." },
      { id: "G-140", domain: "meetings", topic: "Gerundio", level: "b2", ref: [PATTERNS],
        sentence: "Would you mind ___ the deadline by a couple of days?", answer: "extending", options: ["extending", "to extend", "extend", "if extending"],
        rule: "Mind va seguido de -ing: Would you mind + -ing…?" },
      { id: "G-141", domain: "finance", topic: "Infinitivo", level: "b2", ref: [PATTERNS],
        sentence: "We can't afford ___ another consultant this year.", answer: "to hire", options: ["to hire", "hiring", "hire", "for hiring"],
        rule: "Afford va con to + infinitivo (igual que agree, decide, manage, refuse, offer…)." },
      { id: "G-142", domain: "operations", topic: "Make vs do", level: "b2", ref: [MAKEDO],
        sentence: "We've ___ a lot of progress since the last review.", answer: "made", options: ["made", "done", "got", "had"],
        rule: "Make progress, make a mistake, make a decision; do a job, do your best, do research." },
      /* Unidad 11 · feedback */
      { id: "G-143", domain: "people", topic: "Énfasis (cleft)", level: "c1", ref: [CLEFT],
        sentence: "___ I really liked was the way you handled the questions.", answer: "What", options: ["What", "That", "Which", "It"],
        rule: "Wh-cleft: What I liked was… pone el foco en lo nuevo, al final." },
      { id: "G-144", domain: "people", topic: "Stop + -ing / to", level: "b2", ref: [STOP],
        sentence: "Since the new process started, people have stopped ___ so many emails.", answer: "sending", options: ["sending", "to send", "send", "to sending"],
        rule: "Stop + -ing: dejar de hacer algo." },
      { id: "G-145", domain: "everyday", topic: "Stop + -ing / to", level: "b2", ref: [STOP],
        sentence: "Halfway through the drive, we stopped ___ a coffee.", answer: "to have", options: ["to have", "having", "have", "for having"],
        rule: "Stop + to + infinitivo: pararse para hacer otra cosa." },
      { id: "G-146", domain: "people", topic: "Gerundio tras preposición", level: "b2", ref: [INF],
        sentence: "Thanks for ___ the time to review my report.", answer: "taking", options: ["taking", "take", "to take", "took"],
        rule: "Después de una preposición (for, about, of, without…) el verbo va en -ing, nunca en infinitivo." },
      { id: "G-147", domain: "meetings", topic: "Gerundio tras preposición", level: "b2", ref: [INF],
        sentence: "She left the meeting without ___ a word.", answer: "saying", options: ["saying", "to say", "say", "said"],
        rule: "Without + -ing." },
      { id: "G-148", domain: "people", topic: "Verbo + objeto", level: "b2", ref: [EXPLAIN],
        sentence: "Could you explain ___?", answer: "the new process to me", options: ["the new process to me", "me the new process", "to me about the new process", "me about the new process"],
        rule: "Explain algo to alguien. Nunca «explain me»." },
      { id: "G-149", domain: "meetings", topic: "Verbo + objeto", level: "b2", ref: [SAYTELL],
        sentence: "What did she ___ about the budget?", answer: "say to you", options: ["say to you", "say you", "tell to you", "said you"],
        rule: "Say no lleva a la persona detrás: say to someone. Tell sí: tell someone." },
      /* Unidad 12 · presentar y persuadir */
      { id: "G-150", domain: "strategy", topic: "Inversión", level: "c1", ref: [INVERSION],
        sentence: "Rarely ___ such a clear improvement in just one quarter.", answer: "have we seen", options: ["have we seen", "we have seen", "we saw", "did we saw"],
        rule: "Adverbio negativo al principio (never, rarely, seldom): auxiliar + sujeto, como en una pregunta. Registro formal." },
      { id: "G-151", domain: "strategy", topic: "Nominalización", level: "c1", ref: [NOMINAL],
        sentence: "There has been a significant ___ in online sales since 2023.", answer: "growth", options: ["growth", "grow", "grown", "growing up"],
        rule: "Nominalización: el verbo pasa a nombre (grow → growth). Suena más formal y típico de informes." },
      { id: "G-152", domain: "operations", topic: "Nominalización", level: "c1", ref: [NOMINAL],
        sentence: "The ___ of the old warehouse will affect forty employees.", answer: "closure", options: ["closure", "closing down of", "close", "closed"],
        rule: "Close → closure: el nombre permite hacerlo sujeto de la frase." },
      { id: "G-153", domain: "data", topic: "Nominalización", level: "c1", ref: [NOMINAL],
        sentence: "We need a full ___ of the results before we decide.", answer: "analysis", options: ["analysis", "analyse", "analysing", "analytic"],
        rule: "Analyse → analysis. Con artículo y adjetivo (a full analysis) la frase queda más compacta." },
      /* Unidad 13 · matizar y conceder */
      { id: "G-154", domain: "strategy", topic: "Concesión", level: "c1", ref: [DESPITE],
        sentence: "The project was a success ___ the tight budget.", answer: "despite", options: ["despite", "although", "despite of", "even though"],
        rule: "Despite / in spite of + nombre o -ing. Although va con una frase entera." },
      { id: "G-155", domain: "people", topic: "Concesión", level: "c1", ref: [ALTHOUGH],
        sentence: "___ the survey was anonymous, few people answered the last question.", answer: "Although", options: ["Although", "Despite", "In spite of", "However"],
        rule: "Although + sujeto + verbo. Despite iría con nombre: despite the anonymity." },
      { id: "G-156", domain: "finance", topic: "Concesión", level: "c1", ref: [DESPITE],
        sentence: "Sales went up, despite the fact ___ prices were higher.", answer: "that", options: ["that", "of", "what", "which"],
        rule: "Para poner una frase detrás de despite: despite the fact that…" },
      { id: "G-157", domain: "meetings", topic: "No matter", level: "c1", ref: [MATTER],
        sentence: "___ how hard we try, someone always complains about the schedule.", answer: "No matter", options: ["No matter", "It doesn't matter", "Whatever", "Even"],
        rule: "No matter + how/what/where… une dos frases: por mucho que…" },
      { id: "G-158", domain: "everyday", topic: "No matter", level: "c1", ref: [MATTER],
        sentence: "There are two trains. — ___ which one you take; both stop at the airport.", answer: "It doesn't matter", options: ["It doesn't matter", "No matter", "Not matter", "Doesn't matter it"],
        rule: "Si solo hay una frase, it doesn't matter + which/what…, no no matter." },
      { id: "G-159", domain: "stakeholders", topic: "No matter", level: "c1", ref: [MATTER],
        sentence: "He never replies, no matter ___ emails you send him.", answer: "how many", options: ["how many", "how much", "what many", "which many"],
        rule: "No matter how many + plural contable." },
      { id: "G-160", domain: "people", topic: "Condicional mixto", level: "c1", ref: [COND],
        sentence: "If we hadn't given her a pay rise, she ___ for us now.", answer: "wouldn't still be working", options: ["wouldn't still be working", "wouldn't have still worked", "won't still work", "hadn't still worked"],
        rule: "Condicional mixto: if + pasado (had + participio) con resultado en el presente (would + infinitivo)." },
      { id: "G-161", domain: "everyday", topic: "Condicional mixto", level: "c1", ref: [COND],
        sentence: "If I had accepted that job abroad, I ___ English every day now.", answer: "would be speaking", options: ["would be speaking", "would have spoken", "will speak", "had spoken"],
        rule: "Pasado distinto → presente distinto: if + had + participio, would + infinitivo (o be + -ing)." },
      /* Unidad 14 · actualidad y debate */
      { id: "G-162", domain: "people", topic: "Relativos", level: "b2", ref: [DEFINING],
        sentence: "Our new director, ___ joined in May, used to work in retail.", answer: "who", options: ["who", "that", "which", "whose"],
        rule: "Relativo explicativo (entre comas): who o which, nunca that." },
      { id: "G-163", domain: "everyday", topic: "What vs which", level: "c1", ref: [RELPRON],
        sentence: "Another option ___ we discussed was a four-day week.", answer: "that", options: ["that", "what", "who", "whose"],
        rule: "Detrás de un nombre: which o that, nunca what." },
      { id: "G-164", domain: "ideas", topic: "What vs which", level: "c1", ref: [WHOLE],
        sentence: "The government cut the tax on energy, ___ most people welcomed.", answer: "which", options: ["which", "what", "that", "who"],
        rule: "Para referirse a toda la frase anterior: , which… (no what, no that)." },
      { id: "G-165", domain: "ideas", topic: "Artículos", level: "b2", ref: [ARTICLES],
        sentence: "___ can be expensive, but it's usually worth it.", answer: "Education", options: ["Education", "The education", "An education", "The educations"],
        rule: "Nombres en sentido general (education, life, history) van sin the." },
      /* Unidad 15 · sonar natural */
      { id: "G-166", domain: "people", topic: "Calcos del español", level: "b2", ref: [AGE],
        sentence: "My daughter ___ twelve next month.", answer: "will be", options: ["will be", "will have", "is having", "has"],
        rule: "La edad va con be, no con have: She's twelve (no «she has twelve years»)." },
      { id: "G-167", domain: "meetings", topic: "Calcos del español", level: "b2", ref: [CD("attend")],
        sentence: "Around forty people ___ the meeting.", answer: "attended", options: ["attended", "assisted", "assisted to", "attended to"],
        rule: "Asistir a una reunión = attend (sin to). Assist significa ayudar." },
      { id: "G-168", domain: "social", topic: "-ed / -ing", level: "b2", ref: [BORED],
        sentence: "I was really ___ by her answer — I didn't expect it at all.", answer: "surprised", options: ["surprised", "surprising", "surprise", "surprisingly"],
        rule: "-ed = cómo se siente alguien; -ing = lo que lo provoca." },
      { id: "G-169", domain: "meetings", topic: "Preposiciones de tiempo", level: "b2", ref: [TIME],
        sentence: "The office is closed ___ Fridays during August.", answer: "on", options: ["on", "in", "at", "by"],
        rule: "On con días: on Friday, on Fridays. In con meses: in August." },
      { id: "G-170", domain: "everyday", topic: "Preposiciones de tiempo", level: "b2", ref: [TIME],
        sentence: "I usually work best ___ the morning.", answer: "in", options: ["in", "on", "at", "during the"],
        rule: "In the morning / afternoon / evening; pero at night y on Monday morning." },
      { id: "G-171", domain: "everyday", topic: "Preposiciones de lugar", level: "b2", ref: [PLACE],
        sentence: "I was ___ the train when you called, so I couldn't talk.", answer: "on", options: ["on", "in", "at", "by"],
        rule: "On + transporte público (on the train, on the bus). By para el medio: by train." },
      { id: "G-172", domain: "people", topic: "Preposiciones de lugar", level: "b2", ref: [PLACE],
        sentence: "She has worked ___ the same company for ten years.", answer: "at", options: ["at", "in", "on", "for the"],
        rule: "At + empresa vista como lugar de actividad (work at a company)." }
    ],
    errorSpot: [
      { id: "ES-056", domain: "people", topic: "Suggest", level: "b2", ref: [SUGGEST],
        sentence: "He suggested me a really good course.", wrong: "me", fix: "",
        why: "Suggest no lleva a la persona detrás: He suggested a really good course (to me)." },
      { id: "ES-057", domain: "meetings", topic: "Say vs tell", level: "b2", ref: [SAYTELL],
        sentence: "She said me that the meeting was cancelled.", wrong: "said", fix: "told",
        why: "Say no lleva la persona detrás; tell sí: She told me that…" },
      { id: "ES-058", domain: "people", topic: "Verbo + objeto", level: "b2", ref: [EXPLAIN],
        sentence: "Can you explain me how this report works?", wrong: "me", fix: "",
        why: "Explain no lleva a la persona detrás: Can you explain how this report works? (o explain it to me)." },
      { id: "ES-059", domain: "operations", topic: "Had better", level: "b2", ref: [BETTER],
        sentence: "We'd better to leave now or we'll miss the train.", wrong: "to", fix: "",
        why: "Had better + infinitivo sin to: We'd better leave." },
      { id: "ES-060", domain: "strategy", topic: "Concesión", level: "c1", ref: [DESPITE],
        sentence: "We finished on time despite of the delays.", wrong: "of", fix: "",
        why: "Despite nunca lleva of (in spite of sí)." },
      { id: "ES-061", domain: "people", topic: "Relativos", level: "b2", ref: [DEFINING],
        sentence: "My manager, that joined last year, is very direct.", wrong: "that", fix: "who",
        why: "En un relativo explicativo (entre comas) no se usa that: who." },
      { id: "ES-062", domain: "people", topic: "Calcos del español", level: "b2", ref: [AGE],
        sentence: "My son has fifteen years.", wrong: "has", fix: "is",
        why: "La edad va con be: My son is fifteen (years old)." },
      { id: "ES-063", domain: "everyday", topic: "Preposiciones de tiempo", level: "b2", ref: [TIME],
        sentence: "We moved here on 2019.", wrong: "on", fix: "in",
        why: "In con años; on con fechas concretas (on 3 May 2019)." }
    ],
    wordOrder: [
      { id: "WO-037", domain: "people", topic: "Énfasis (cleft)", level: "c1", ref: [CLEFT],
        sentence: "What we need now is more time.", es: "Lo que necesitamos ahora es más tiempo.",
        why: "What + sujeto + verbo + is + lo nuevo." },
      { id: "WO-038", domain: "strategy", topic: "Inversión", level: "c1", ref: [NOSOONER],
        sentence: "No sooner had we launched it than sales rose.", es: "Nada más lanzarlo, subieron las ventas.",
        why: "No sooner al principio: had + sujeto + participio … than…" },
      { id: "WO-039", domain: "meetings", topic: "No matter", level: "c1", ref: [MATTER],
        sentence: "No matter what we decide, someone will complain.", es: "Decidamos lo que decidamos, alguien se quejará.",
        why: "No matter what + sujeto + verbo, y luego la frase principal." },
      { id: "WO-040", domain: "people", topic: "Gerundio tras preposición", level: "b2", ref: [LOOKFWD],
        sentence: "I'm looking forward to working with you.", es: "Tengo ganas de trabajar contigo.",
        why: "Look forward to + -ing: el to es preposición." }
    ]
  });
})();
