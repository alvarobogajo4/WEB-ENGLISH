/* Teoría de la academia · unidades 3 a 8 (fase 2).
 * Explicaciones en español y ejemplos en inglés. Cada sección resume lo que dice la
 * gramática English Grammar Today del Cambridge Dictionary en la página enlazada
 * (leída en diciembre de 2026). Las preposiciones de un verbo o adjetivo se comprueban en
 * su entrada del Cambridge Dictionary. Los ejemplos son frases nuevas, no copiadas, salvo
 * donde se indica «(ejemplo de Cambridge)». */
(function () {
  const CG = (page, name) => ({ src: `Cambridge Grammar · ${name}`, url: `https://dictionary.cambridge.org/grammar/british-grammar/${page}` });
  const CD = (word) => ({ src: `Cambridge Dictionary · ${word}`, url: `https://dictionary.cambridge.org/dictionary/english/${word}` });
  const D = window.E20_DATA;
  D.THEORY = D.THEORY || {};

  D.THEORY.u03 = {
    intro: "Al terminar la unidad sabrás hablar de planes y gestiones —un viaje, una reserva, una incidencia— eligiendo bien el futuro y preguntando con cortesía.",
    sections: [
      { title: "No hay un solo futuro: tres formas frecuentes",
        points: [
          "En inglés no hay un tiempo futuro único: se usan varias formas según lo que quieras decir (Cambridge lo explica así).",
          "Be going to: un plan o intención que ya tenías decidido, o una predicción con pruebas delante.",
          "Present continuous: algo ya organizado, con fecha, hora o persona (una cita, un billete).",
          "Will ('ll): una decisión que tomas al hablar, un ofrecimiento o una predicción sin más."
        ],
        examples: [
          { en: "I'm going to look for a cheaper flight next week.", es: "Intención ya decidida." },
          { en: "We're flying to Dublin on Friday at seven.", es: "Ya está organizado: billete, fecha y hora." },
          { en: "It's too expensive on Friday? We'll fly on Thursday, then.", es: "Decisión en el momento." }
        ],
        ref: [CG("future", "Future"), CG("will-or-going-to", "Future: be going to"), CG("present-continuous-i-am-working", "Present continuous")] },
      { title: "Will para decidir, ofrecer y prometer",
        points: [
          "Para lo que decides al hablar se usa 'll, no be going to.",
          "Detrás de I think se usa casi siempre 'll: I think I'll…",
          "El present simple sirve para horarios y calendarios: The train leaves at 9.30."
        ],
        examples: [
          { en: "I think I'll have the fish.", es: "Decides mientras miras la carta." },
          { en: "Leave the bags here — I'll carry them upstairs.", es: "Ofrecimiento." },
          { en: "The conference starts at nine tomorrow.", es: "Horario o programa: present simple." }
        ],
        ref: [CG("will", "Will"), CG("present-simple-i-work", "Present simple")] },
      { title: "Future continuous: lo que estará pasando",
        points: [
          "Will be + -ing: una acción que estará en curso en un momento del futuro.",
          "También para algo que va a pasar de todos modos (I'll be passing a post-box, dice Cambridge)."
        ],
        examples: [
          { en: "This time tomorrow I'll be sitting on a beach.", es: "En curso en ese momento." },
          { en: "I'll be driving past the station, so I can pick you up.", es: "Lo voy a hacer de todos modos." },
          { en: "Next week they'll be working from the new office.", es: "En curso durante ese periodo." }
        ],
        ref: CG("future-continuous-i-will-be-working", "Future continuous") },
      { title: "Futuro después de when, as soon as, before, after, if",
        points: [
          "Tras estas palabras, para hablar del futuro se usa present simple (o present perfect), nunca will.",
          "El will va en la otra parte de la frase."
        ],
        examples: [
          { en: "I'll call you when I get to the hotel.", es: "No: when I will get." },
          { en: "As soon as we've checked in, we'll go for dinner.", es: "Present perfect: primero termina lo uno." },
          { en: "Don't forget to ring before you go.", es: "(ejemplo de Cambridge)" }
        ],
        warn: "Error frecuente (calco del español «cuando llegue»): «when I will arrive» → when I arrive.",
        ref: [CG("when", "When"), CG("present-simple-i-work", "Present simple")] },
      { title: "Preguntar con cortesía: peticiones y preguntas indirectas",
        points: [
          "Could you…?, Would you mind + -ing…? y Do you think you could…? suenan más corteses que Can you…?",
          "En un correo formal: I would be grateful if you could…",
          "Pregunta indirecta (Could you tell me…? / Do you know…?): orden de afirmación (sujeto + verbo) y sin do/does/did.",
          "Si la pregunta es de sí o no, se introduce con if o whether."
        ],
        examples: [
          { en: "Could you tell me what time the restaurant opens?", es: "No: what time does the restaurant open." },
          { en: "Do you know if there's a pharmacy near here?", es: "Sí/no → if." },
          { en: "Would it be possible to change my booking to Tuesday?", es: "Petición formal y amable." }
        ],
        ref: [CG("requests", "Requests"), CG("indirect-speech", "Reported speech: indirect speech")] }
    ],
    produce: {
      task: "Escribe 3 frases sobre un viaje o gestión que tengas pendiente: un plan con going to o present continuous, una frase con when + present y una petición indirecta.",
      checks: ["Going to o present continuous para el plan", "When / as soon as + present simple", "Could you tell me… / Do you know… con orden de afirmación"],
      model: "I'm going to visit my sister in April. I'll book the train as soon as I know the dates. Could you tell me how much a return ticket costs?"
    },
    writeModel: "Dear Sir or Madam,\n\nI have a reservation for a double room from 12 to 15 March (booking reference 4821). Unfortunately, my flight has been cancelled and I'm now arriving on the 13th. Would it be possible to change the booking to 13–15 March? I would also be grateful if you could tell me whether the cancellation fee applies in this case.\n\nI'll be travelling with my partner, so we will still need a double room. I look forward to hearing from you.\n\nKind regards"
  };

  D.THEORY.u04 = {
    intro: "Al terminar la unidad sabrás comparar opciones y dar tu opinión con matices: mucho mejor, no tan rápido, demasiado caro, lo bastante grande.",
    sections: [
      { title: "Comparativos y superlativos",
        points: [
          "Una sílaba: -er / -est (cheaper, the cheapest). Dos sílabas acabadas en -y: busier, the busiest. Más largas: more / the most.",
          "Irregulares: good → better → the best; bad → worse → the worst; far → further → the furthest.",
          "El superlativo lleva the. Comparativo para dos cosas; superlativo para una frente al grupo entero.",
          "Tras el superlativo, para un lugar o grupo: in (the oldest building in the city), no of."
        ],
        examples: [
          { en: "The morning flight is better than the afternoon one.", es: "(ejemplo de Cambridge) Good → better." },
          { en: "It's the most useful course I've ever done.", es: "Superlativo + present perfect con ever." },
          { en: "She's the youngest manager in the company.", es: "In + el grupo." }
        ],
        warn: "Error frecuente: «more easier» → easier. No se juntan more y -er.",
        ref: CG("comparison-adjectives-bigger-biggest-more-interesting", "Comparison: adjectives") },
      { title: "Matizar una comparación",
        points: [
          "Para reforzar: much, a lot, far + comparativo (much better). No very better.",
          "Para suavizar: a bit o a little + comparativo (a bit cheaper).",
          "Con adjetivos cortos, en vez de less + adjetivo se prefiere not as … as (not as fast as).",
          "The + comparativo …, the + comparativo: cuanto más…, más…",
          "By far refuerza un superlativo: by far the best."
        ],
        examples: [
          { en: "The new tool is far quicker than the old spreadsheet.", es: "Far refuerza." },
          { en: "This laptop isn't as fast as my old one.", es: "Mejor que «less fast»." },
          { en: "The earlier you book, the cheaper it is.", es: "Cuanto antes, más barato." }
        ],
        ref: CG("comparison-adjectives-bigger-biggest-more-interesting", "Comparison: adjectives") },
      { title: "So y such",
        points: [
          "So + adjetivo o adverbio: so expensive, so quickly.",
          "Such + (a/an) + adjetivo + nombre: such a long day, such good news. Such va delante de a/an.",
          "Los dos pueden llevar detrás una consecuencia con that."
        ],
        examples: [
          { en: "The hotel was so noisy that we changed rooms.", es: "So + adjetivo." },
          { en: "It was such a long and difficult exam that I was exhausted.", es: "(ejemplo de Cambridge, adaptado) Such a + adjetivo + nombre." },
          { en: "We had such a good time in Lisbon.", es: "No: a such good time." }
        ],
        ref: [CG("so", "So"), CG("such", "Such")] },
      { title: "Too y enough",
        points: [
          "Too = más de lo necesario. Va justo delante del adjetivo: too expensive (no too much expensive).",
          "Too much + incontable, too many + plural; too little / too few, para lo que no llega (más formal).",
          "Enough = lo necesario. Detrás del adjetivo (big enough) y delante del nombre (enough time).",
          "Too no es very: very careful (muy cuidadoso), too careful (más de lo necesario)."
        ],
        examples: [
          { en: "The flat is nice, but it's too far from the centre.", es: "Demasiado: es un problema." },
          { en: "Is the room big enough for twenty people?", es: "Enough detrás del adjetivo." },
          { en: "We don't have enough data to decide yet.", es: "Enough delante del nombre." }
        ],
        warn: "Error frecuente: «enough big» → big enough.",
        ref: [CG("too", "Too"), CG("enough", "Enough")] },
      { title: "As o like",
        points: [
          "As + nombre: en calidad de, el papel que tienes (I work as an analyst).",
          "Like + nombre: parecido a, igual que (She works like a machine).",
          "Para comparar aspecto o comportamiento: look like, sound like."
        ],
        examples: [
          { en: "I worked as a waiter when I was a student.", es: "Era camarero: as." },
          { en: "Like most people, I prefer working in the morning.", es: "Igual que: like (no as most people)." },
          { en: "It sounds like a good plan.", es: "Sound like + nombre." }
        ],
        ref: CG("like-or-as", "As or like?") }
    ],
    produce: {
      task: "Compara dos sitios donde has vivido o trabajado en 3 frases: un comparativo matizado, so o such, y too o enough.",
      checks: ["Much / far / a bit + comparativo, o not as … as", "So + adjetivo o such a + adjetivo + nombre", "Too o enough bien colocado"],
      model: "My current office is far brighter than my old one. The old one was in such a busy area that it took me ages to park. The new one is a bit small, but it's quiet enough to concentrate."
    },
    writeModel: "I've lived in a big city and in a small coastal town, and I prefer the town. The city was much more exciting and the job market was far better, but it was too expensive and too noisy for me. Commuting took so long that I hardly had any free time. The town isn't as lively as the city, but life is a lot calmer, and the flats are bigger and cheaper. On balance, quality of life matters more to me than nightlife, so the town is the better option — at least for now."
  };

  D.THEORY.u05 = {
    intro: "Al terminar la unidad sabrás intervenir en una reunión con cortesía: pedir la palabra, aclarar, comprobar que entiendes y preguntar sin sonar brusco.",
    sections: [
      { title: "Pedir permiso: can, could, may",
        points: [
          "Para pedir permiso: Can I…? (informal), Could I…? (más cortés), May I…? (aún más formal).",
          "Para darlo: can o may, no could (Yes, you can).",
          "Para pedir algo a otra persona: Can you…? o Could you…? (no May you…?). Could es más cortés."
        ],
        examples: [
          { en: "Could I come in here for a second?", es: "Pedir la palabra con cortesía." },
          { en: "May I ask who's joining from the London office?", es: "Formal." },
          { en: "Could you share your screen again?", es: "Pedir algo a otra persona." }
        ],
        ref: CG("permission", "Can, could or may?") },
      { title: "Sonar diplomático",
        points: [
          "Would you mind + -ing…? y Do you think you could…? son peticiones indirectas y amables.",
          "You couldn't…, could you? cuando no sabes si la otra persona puede.",
          "Pasado para suavizar el presente: I was wondering if…, I wanted to ask… suenan menos directos que I wonder / I want.",
          "I want… suena muy directo; para pedir, mejor I'd like… o Could I…?"
        ],
        examples: [
          { en: "Would you mind going back to the previous slide?", es: "Would you mind + -ing." },
          { en: "I was wondering if we could move the deadline to Friday.", es: "Pasado continuo: más suave." },
          { en: "You couldn't send me the link, could you?", es: "No sabes si puede." }
        ],
        ref: [CG("requests", "Requests"), CG("politeness", "Politeness")] },
      { title: "Preguntas indirectas para aclarar y comprobar",
        points: [
          "Empieza con Could you tell me…?, Do you know…?, I'm not sure… o Can I check…?",
          "Después, orden de afirmación: sujeto + verbo, sin do/does/did ni signo de inversión.",
          "Para sí o no: if o whether. Whether, no if, delante de to + infinitivo (I'm not sure whether to…)."
        ],
        examples: [
          { en: "Could you explain what you mean by 'quick wins'?", es: "No: what do you mean." },
          { en: "Can I just check whether the budget includes travel?", es: "Sí/no → whether o if." },
          { en: "I'm not sure whether to include the Q3 figures.", es: "Whether + to + infinitivo." }
        ],
        ref: [CG("indirect-speech", "Reported speech: indirect speech"), CG("questions-indirect-questions", "Whether")] },
      { title: "Verbos y adjetivos con su preposición",
        points: [
          "Muchos verbos y adjetivos van con una preposición fija que no coincide con la del español. Hay que aprenderlas juntas.",
          "Depend on (no of), responsible for (no of), aware of, interested in, apply for (un puesto).",
          "Detrás de la preposición, si sigue un verbo, va en -ing: responsible for updating."
        ],
        examples: [
          { en: "It depends on the budget.", es: "No: depends of." },
          { en: "Who's responsible for updating the tracker?", es: "For + -ing." },
          { en: "Are you aware of the new policy?", es: "Aware of." }
        ],
        warn: "Calco del español: «depend of», «responsible of». La entrada del diccionario de cada palabra trae su preposición.",
        ref: [CD("depend"), CD("responsible"), CD("aware")] }
    ],
    produce: {
      task: "Escribe 3 frases para una reunión: pedir la palabra, una pregunta indirecta para aclarar y una petición diplomática.",
      checks: ["Could I… / May I… para pedir la palabra", "Could you tell me / explain… con orden de afirmación", "Would you mind + -ing o I was wondering if…"],
      model: "Could I come in here for a second? Could you explain how you calculated the turnover rate? I was wondering if we could look at the regional breakdown as well."
    },
    writeModel: "Sorry to interrupt — could I just come in here for a second?\nCould you explain what you mean by 'headcount' here? Does it include contractors?\nSo, if I understand correctly, the budget depends on the Q1 results.\nCan I add something? I think we should also look at the turnover figures.\nThat's a good question. Let me think about it for a moment."
  };

  D.THEORY.u06 = {
    intro: "Al terminar la unidad sabrás proponer cambios, imaginar qué pasaría y lamentar lo que no salió bien, sin el «if I would» del español.",
    sections: [
      { title: "Cómo funcionan los condicionales",
        points: [
          "El tiempo verbal muestra cómo de probable ves la situación (Cambridge):",
          "If + present simple, will …: lo ves posible o probable (1.er condicional).",
          "If + past simple, would …: lo ves poco probable o irreal (2.º condicional).",
          "If + had + participio, would have …: el pasado no fue así (3.er condicional).",
          "Si la parte del if va primero, se pone coma; si va después, no."
        ],
        examples: [
          { en: "If the results come in today, I'll send them to you.", es: "Posible." },
          { en: "If I had more time, I'd learn to play the piano.", es: "Poco probable ahora." },
          { en: "If we had left earlier, we would have caught the train.", es: "No salimos antes: no lo cogimos." }
        ],
        ref: [CG("conditionals", "Conditionals"), CG("conditionals-if", "Conditionals: if")] },
      { title: "Nada de will ni would en la parte del if",
        points: [
          "Detrás de if no va will ni would; van en la otra parte de la frase.",
          "Lo mismo en el 3.er condicional: would have va en la parte principal, no tras if.",
          "Cambridge señala que en habla informal se oye «if he would have…», pero muchos lo consideran incorrecto."
        ],
        examples: [
          { en: "If you decided to apply, you would need to register by March.", es: "No: if you would decide." },
          { en: "If he had stayed, it would have been a disaster.", es: "(ejemplo de Cambridge, adaptado) No: if he would have stayed." }
        ],
        warn: "Error frecuente: «If I would have time…» → If I had time…",
        ref: CG("conditionals-if", "Conditionals: if") },
      { title: "Unless: a menos que",
        points: [
          "Unless = except if (si no…, a menos que).",
          "Como if, no lleva will detrás.",
          "No se usa unless para algo que sabes que es verdad o que pasó; ahí va if … not."
        ],
        examples: [
          { en: "We'll eat outside unless it rains.", es: "= if it doesn't rain." },
          { en: "Unless I hear from you, I'll see you at two.", es: "(ejemplo de Cambridge) No: unless I'll hear." },
          { en: "I don't know what we'd have done if you hadn't helped us.", es: "Sí nos ayudaste: if … not, no unless." }
        ],
        ref: CG("unless", "Unless") },
      { title: "Wish y should have: lamentar",
        points: [
          "Wish + pasado: te gustaría que el presente fuera distinto (I wish I knew…).",
          "Wish + past perfect: te gustaría que el pasado hubiera sido distinto (I wish I hadn't said that).",
          "Wish + would: algo que te molesta y quieres que cambie (I wish you'd stop…).",
          "Should have + participio: lo que habría sido lo correcto y no se hizo (lamento o crítica)."
        ],
        examples: [
          { en: "I wish I spoke German. It would help a lot at work.", es: "Presente: no lo hablo." },
          { en: "I wish I had known you were coming.", es: "Pasado: no lo sabía." },
          { en: "We should have tested it before the launch.", es: "No lo probamos: error." }
        ],
        ref: [CG("wish", "Wish"), CG("should", "Should")] }
    ],
    produce: {
      task: "Escribe 3 frases sobre una decisión: una con 2.º condicional, una con 3.er condicional y una con wish o should have.",
      checks: ["If + past simple, would…", "If + had + participio, would have…", "Wish o should have bien construido"],
      model: "If I worked closer to home, I'd cycle every day. If I had known about the traffic, I would have taken the train. I should have checked the route before leaving."
    },
    writeModel: "I'd like to propose a four-day week for our team in summer. If we tried it for two months, I think we would be more focused and people would feel less tired. Last year we lost two good analysts. If we had offered more flexibility, they could have stayed — I really wish we had listened to them earlier. We should have asked the team what they needed. Of course, it won't work unless we plan cover carefully, but if the pilot goes well, we can extend it."
  };

  D.THEORY.u07 = {
    intro: "Al terminar la unidad sabrás explicar datos y cambios: qué se ha hecho, por quién, cuánto y por qué, con la pasiva y los cuantificadores bien usados.",
    sections: [
      { title: "La pasiva: be + participio",
        points: [
          "Se forma con be en el tiempo que toque + participio: is done, was done, has been done, is being done, will be done.",
          "Con modales: modal + be + participio (must be approved, can be accepted).",
          "Los tiempos significan lo mismo que en activa: present simple para hechos generales, past simple para algo terminado, etc."
        ],
        examples: [
          { en: "The survey was sent to 3,000 employees.", es: "Past simple pasivo." },
          { en: "The figures are being checked right now.", es: "Present continuous pasivo: is/are being + participio." },
          { en: "Applications must be received before 31 July.", es: "(ejemplo de Cambridge) Modal + be + participio." }
        ],
        ref: CG("passive-forms", "Passive: forms") },
      { title: "Cuándo usar la pasiva y cuándo poner «by»",
        points: [
          "Se usa la pasiva cuando quién lo hizo no importa, no se sabe o es obvio: lo importante es el resultado.",
          "Si quién lo hizo sí importa, se añade by + quién.",
          "Para un instrumento, with: The door was opened with a key.",
          "Fórmulas impersonales: It was decided to…, It has been estimated that…"
        ],
        examples: [
          { en: "The data was analysed and the results have just been published.", es: "(ejemplo de Cambridge) No importa quién." },
          { en: "The report was written by the analytics team.", es: "By: aquí sí importa quién." },
          { en: "It was decided to postpone the launch.", es: "Impersonal, típico en actas e informes." }
        ],
        ref: CG("passives-without-an-agent", "Passives with and without an agent") },
      { title: "Have something done",
        points: [
          "Have + objeto + participio: otra persona hace algo por ti, normalmente porque lo pides o lo pagas.",
          "También para algo malo que te pasa sin que lo causes: They had their car stolen.",
          "No es lo mismo que el present perfect: I had my hair cut (me lo cortaron) / I've cut my hair (me lo corté yo)."
        ],
        examples: [
          { en: "We're having the office repainted next month.", es: "Lo pintará otra persona." },
          { en: "I need to have my laptop repaired.", es: "Lo lleva a reparar." },
          { en: "She had her bag stolen at the airport.", es: "Le pasó algo malo." }
        ],
        ref: CG("have-something-done", "Have something done") },
      { title: "Cuantificadores e incontables",
        points: [
          "Many + plural contable; much + incontable, sobre todo en negativas y preguntas. En afirmativas, a lot of suena más natural.",
          "A few + plural / a little + incontable = algunos, un poco (positivo).",
          "Few / little sin a = casi ninguno, casi nada (negativo y más formal).",
          "Advice, information, research, feedback, progress, news, equipment, work… son incontables en inglés: sin a/an y sin -s. Para contar: a piece of advice."
        ],
        examples: [
          { en: "We didn't get much feedback from the survey.", es: "Incontable, negativa." },
          { en: "A few managers asked for more time.", es: "Algunos." },
          { en: "There is little evidence that the change worked.", es: "Casi ninguna (negativo)." },
          { en: "Thanks for the information. Can I give you a piece of advice?", es: "No: informations, an advice." }
        ],
        warn: "Calco del español: «informations», «advices», «an advice».",
        ref: [CG("much-many-a-lot-of", "Many, much, or a lot of?"), CG("few-a-few-little-a-little", "Little, a little, few, a few"), CG("nouns-countable-and-uncountable", "Nouns: countable and uncountable")] }
    ],
    produce: {
      task: "Escribe 3 frases sobre un cambio en tu trabajo o tu barrio: una pasiva, una con have something done y una con un cuantificador.",
      checks: ["Be + participio en el tiempo correcto", "Have + objeto + participio", "Much / many / a few / little bien elegido"],
      model: "A new reporting tool was introduced last spring. We had the old reports converted by an external team. Only a few people still use the old spreadsheets."
    },
    writeModel: "Employee turnover fell from 14% to 9% between 2024 and 2025. The drop was mainly caused by two changes: flexible hours were introduced in March, and all managers were trained in giving feedback. As a result, far fewer people left in their first year. However, not much progress has been made in the sales team, where turnover is still high. More research is needed to understand why, so a short survey will be sent to the team next month."
  };

  D.THEORY.u08 = {
    intro: "Al terminar la unidad sabrás especular y sacar conclusiones —debe de ser, no puede ser, habrá sido— y hablar de lo que se supone que pasa.",
    sections: [
      { title: "Deducir en presente: must y can't",
        points: [
          "Must = estás seguro de algo porque lo deduces de los hechos (debe de…).",
          "Lo contrario, para decir que algo es imposible, es can't o cannot, no mustn't.",
          "Mustn't es prohibición (no debes), no deducción."
        ],
        examples: [
          { en: "He's been travelling all day. He must be tired.", es: "Lo deduces: debe de estar cansado." },
          { en: "That can't be right — the total is higher than last year's.", es: "Imposible: can't." },
          { en: "She lives in Thailand now? That must be exciting.", es: "Reacción típica: that must be…" }
        ],
        warn: "Error frecuente: «It mustn't be true» → It can't be true.",
        ref: CG("must", "Must") },
      { title: "Posibilidad: may, might, could",
        points: [
          "May, might y could expresan que algo es posible, sin estar seguro.",
          "Cambridge advierte que los nativos no se ponen de acuerdo en cuál expresa más o menos certeza: úsalos como «puede que».",
          "En negativa: may not / might not (puede que no). Couldn't, en cambio, es casi «no puede ser»."
        ],
        examples: [
          { en: "The meeting might run late, so don't wait for me.", es: "Puede que…" },
          { en: "They may not have enough data yet.", es: "Puede que no." },
          { en: "It could be a problem with the server.", es: "Una posibilidad." }
        ],
        ref: [CG("may-and-might", "Could, may and might"), CG("might", "Might")] },
      { title: "Deducir sobre el pasado",
        points: [
          "Must have + participio: estás seguro de que pasó.",
          "Can't have / couldn't have + participio: estás seguro de que no pasó.",
          "Could have + participio: algo que era posible en el pasado (y a menudo no se hizo).",
          "Ojo: might have + participio también puede ser una crítica (You might have told me! = podrías habérmelo dicho)."
        ],
        examples: [
          { en: "I called you at three, but you must have been out.", es: "(ejemplo de Cambridge, adaptado) Seguro que habías salido." },
          { en: "He can't have read the report — he hasn't even opened it.", es: "Imposible que lo leyera." },
          { en: "We could have taken a taxi instead of walking.", es: "Era posible; no lo hicimos." }
        ],
        ref: [CG("must", "Must"), CG("could", "Could"), CG("might", "Might")] },
      { title: "Be supposed to",
        points: [
          "Lo que estaba acordado u obligado (y a menudo no pasó): You were supposed to call me.",
          "Lo que la gente dice o cree de algo: It's supposed to be very good (dicen que es muy bueno)."
        ],
        examples: [
          { en: "The report was supposed to be ready yesterday.", es: "Estaba previsto, pero no." },
          { en: "We're supposed to submit our timesheets by Friday.", es: "Es la norma." },
          { en: "That hotel is supposed to have a great view.", es: "Dicen que…" }
        ],
        ref: CG("be-supposed-to", "Be supposed to") }
    ],
    produce: {
      task: "Escribe 3 frases sobre algo raro que ha pasado: una deducción en presente, una sobre el pasado y una con be supposed to.",
      checks: ["Must / can't / might para deducir", "Must have / can't have / could have + participio", "Be supposed to"],
      model: "The office is empty. Everyone must have gone to the town hall meeting. It was supposed to start at four, so it can't have finished yet."
    },
    writeModel: "We have three options for the new system. Option A is the cheapest, but it can't be very reliable — two companies we know stopped using it last year, so there must have been problems. Option B is supposed to be the easiest to use, although it might take longer to set up. Option C could work, but it's far too expensive for a team our size. In the end, I would choose Option B: the training may cost us a few weeks, but people will actually use it, and that is what matters most."
  };
})();
