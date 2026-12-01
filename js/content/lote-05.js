/* Lote 05 · noviembre 2026 — Skills Lab: Reformular (key word) + Expresiones e idioms.
 * Reformular: la frase original y una palabra clave que NO se cambia; escribes lo
 * que va en el hueco de `frame` (2–5 palabras, incluida la clave). Es el ejercicio
 * que más rango gramatical da: decir lo mismo con otra estructura.
 * Idioms: actuales y frecuentes, con su registro. Ninguno «de libro antiguo»
 * (raining cats and dogs…): si un nativo no lo diría hoy, no está. */
window.E20_DATA.addBatch("lote-05", {
  transformations: [
    { id: "KT-001", domain: "operations", structure: "Pasiva", level: "b2",
      meaningEs: "Pasiva de futuro: will be + participio. Sirve para hablar de procesos sin decir quién los hace.",
      task: { prompt: "They will announce the results on Monday.", key: "BE", frame: "The results ___ on Monday.", accepted: ["will be announced"], model: "The results will be announced on Monday." } },

    { id: "KT-002", domain: "people", structure: "Present perfect", level: "b2",
      meaningEs: "Una acción que empezó en el pasado y sigue hoy: present perfect (simple o continuo) + for + periodo.",
      task: { prompt: "I started working here three years ago.", key: "FOR", frame: "I ___ three years.", accepted: ["have worked here for", "have been working here for"], model: "I have been working here for three years." } },

    { id: "KT-003", domain: "everyday", structure: "2nd conditional", level: "b2",
      meaningEs: "Situación irreal en el presente: if + pasado, would + infinitivo.",
      task: { prompt: "I don't have time, so I can't help you.", key: "IF", frame: "I would help you ___ time.", accepted: ["if I had", "if I had more", "if I had the"], model: "I would help you if I had time." } },

    { id: "KT-004", domain: "everyday", structure: "Wish", level: "b2",
      meaningEs: "Lamentar algo del pasado: wish + past perfect (I wish I had…).",
      task: { prompt: "I regret not studying more at university.", key: "WISH", frame: "I ___ more at university.", accepted: ["wish I had studied", "wish I'd studied"], model: "I wish I had studied more at university." } },

    { id: "KT-005", domain: "social", structure: "Used to", level: "b2",
      meaningEs: "Hábitos del pasado que ya no ocurren: used to + infinitivo.",
      task: { prompt: "When I was a child, I often went to the beach with my grandparents.", key: "USED", frame: "I ___ to the beach with my grandparents when I was a child.", accepted: ["used to go"], model: "I used to go to the beach with my grandparents when I was a child." } },

    { id: "KT-006", domain: "everyday", structure: "Too / enough", level: "b2",
      meaningEs: "Too + adjetivo = not + adjetivo contrario + enough. Enough va DETRÁS del adjetivo.",
      task: { prompt: "The room was too small for all of us.", key: "ENOUGH", frame: "The room wasn't ___ for all of us.", accepted: ["big enough", "large enough"], model: "The room wasn't big enough for all of us." } },

    { id: "KT-007", domain: "meetings", structure: "Estilo indirecto", level: "b2",
      meaningEs: "Estilo indirecto: will → would, tomorrow → the next day.",
      task: { prompt: "\"I'll send the report tomorrow,\" said Jake.", key: "WOULD", frame: "Jake said ___ the report the next day.", accepted: ["he would send", "that he would send"], model: "Jake said he would send the report the next day." } },

    { id: "KT-008", domain: "everyday", structure: "Deducción", level: "b2",
      meaningEs: "Deducción negativa con seguridad: can't be (no «mustn't be»).",
      task: { prompt: "I'm sure she isn't at home — the lights are off.", key: "BE", frame: "She ___ at home — the lights are off.", accepted: ["can't be", "cannot be", "can not be"], model: "She can't be at home — the lights are off." } },

    { id: "KT-009", domain: "everyday", structure: "Pasiva", level: "b2",
      meaningEs: "Pasiva de present perfect: has / have been + participio.",
      task: { prompt: "Someone has stolen my bike.", key: "BEEN", frame: "My bike ___.", accepted: ["has been stolen"], model: "My bike has been stolen." } },

    { id: "KT-010", domain: "everyday", structure: "Comparativos", level: "b2",
      meaningEs: "Comparar en negativo: not as + adjetivo + as.",
      task: { prompt: "Madrid is bigger than Valencia.", key: "AS", frame: "Valencia is ___ Madrid.", accepted: ["not as big as", "not as large as", "not so big as"], model: "Valencia is not as big as Madrid." } },

    { id: "KT-011", domain: "meetings", structure: "Suggest", level: "b2",
      meaningEs: "Suggest + -ing o suggest (that) + sujeto + verbo. Nunca «suggest to take».",
      task: { prompt: "\"Shall we take a taxi?\" said Sarah.", key: "SUGGESTED", frame: "Sarah ___ a taxi.", accepted: ["suggested taking", "suggested that we take", "suggested that we should take", "suggested we take", "suggested we should take", "suggested getting"], model: "Sarah suggested taking a taxi." } },

    { id: "KT-012", domain: "meetings", structure: "Past perfect", level: "b2",
      meaningEs: "Lo que ya había pasado antes de otro momento del pasado: had + participio.",
      task: { prompt: "The meeting started, and then I arrived.", key: "ALREADY", frame: "When I arrived, the meeting ___.", accepted: ["had already started", "had already begun"], model: "When I arrived, the meeting had already started." } },

    { id: "KT-013", domain: "everyday", structure: "Unless", level: "b2",
      meaningEs: "Unless = if … not. Después de unless el verbo va en afirmativo.",
      task: { prompt: "If you don't hurry, you'll miss the train.", key: "UNLESS", frame: "You'll miss the train ___.", accepted: ["unless you hurry", "unless you hurry up"], model: "You'll miss the train unless you hurry." } },

    { id: "KT-014", domain: "everyday", structure: "Have something done", level: "b2",
      meaningEs: "Have / get + objeto + participio: cuando otra persona lo hace por ti.",
      task: { prompt: "A mechanic is repairing my car.", key: "HAVING", frame: "I'm ___ repaired.", accepted: ["having my car"], model: "I'm having my car repaired." } },

    { id: "KT-015", domain: "data", structure: "Should have", level: "b2",
      meaningEs: "Crítica o arrepentimiento sobre el pasado: should have + participio.",
      task: { prompt: "It was a mistake not to back up the files.", key: "SHOULD", frame: "We ___ the files.", accepted: ["should have backed up", "should've backed up"], model: "We should have backed up the files." } },

    { id: "KT-016", domain: "everyday", structure: "Preguntas indirectas", level: "b2",
      meaningEs: "En una pregunta indirecta el orden es el de una afirmación: where the room IS (no «where is the room»).",
      task: { prompt: "Where is the meeting room?", key: "TELL", frame: "Could you ___ the meeting room is?", accepted: ["tell me where"], model: "Could you tell me where the meeting room is?" } },

    { id: "KT-017", domain: "social", structure: "Present perfect", level: "b2",
      meaningEs: "Last … ago → haven't + participio + for (desde hace cuánto no pasa).",
      task: { prompt: "We last saw each other two years ago.", key: "SEEN", frame: "We ___ for two years.", accepted: ["haven't seen each other", "have not seen each other", "haven't seen one another", "have not seen one another"], model: "We haven't seen each other for two years." } },

    { id: "KT-018", domain: "people", structure: "Get used to", level: "b2",
      meaningEs: "Be / get used to + -ing: estar acostumbrado / acostumbrarse.",
      task: { prompt: "Working night shifts still feels strange to me.", key: "USED", frame: "I'm still not ___ night shifts.", accepted: ["used to working"], model: "I'm still not used to working night shifts." } },

    { id: "KT-019", domain: "data", structure: "3rd conditional", level: "c1",
      meaningEs: "Pasado irreal: if + past perfect, would have + participio.",
      task: { prompt: "We didn't check the data, so we made a mistake.", key: "IF", frame: "We wouldn't have made a mistake ___ the data.", accepted: ["if we had checked", "if we'd checked"], model: "We wouldn't have made a mistake if we had checked the data." } },

    { id: "KT-020", domain: "strategy", structure: "Inversión", level: "c1",
      meaningEs: "Inversión tras never / rarely al inicio (registro enfático o formal): Never have we…",
      task: { prompt: "We have never seen such strong results.", key: "NEVER", frame: "___ such strong results.", accepted: ["never have we seen", "never before have we seen"], model: "Never have we seen such strong results." } },

    { id: "KT-021", domain: "leadership", structure: "Énfasis (cleft)", level: "c1",
      meaningEs: "What + verbo … is …: pone el foco en lo importante. Muy útil para dar feedback o presentar.",
      task: { prompt: "The lack of communication worries me most.", key: "WHAT", frame: "___ is the lack of communication.", accepted: ["what worries me most", "what worries me the most"], model: "What worries me most is the lack of communication." } },

    { id: "KT-022", domain: "leadership", structure: "Pasiva impersonal", level: "c1",
      meaningEs: "Is said / thought / believed to + infinitivo: informar de rumores sin atribuirlos a nadie.",
      task: { prompt: "People say that the CEO is leaving.", key: "SAID", frame: "The CEO ___ leaving.", accepted: ["is said to be"], model: "The CEO is said to be leaving." } },

    { id: "KT-023", domain: "everyday", structure: "Condicional mixto", level: "c1",
      meaningEs: "Condición pasada con resultado presente: if + past perfect, would + infinitivo.",
      task: { prompt: "I didn't take that job, so I'm not living in London now.", key: "WOULD", frame: "If I had taken that job, I ___ in London now.", accepted: ["would be living", "would live"], model: "If I had taken that job, I would be living in London now." } },

    { id: "KT-024", domain: "people", structure: "Concesión", level: "c1",
      meaningEs: "Despite + -ing / nombre / the fact that: «a pesar de».",
      task: { prompt: "Although she was tired, she finished the report.", key: "DESPITE", frame: "___, she finished the report.", accepted: ["despite being tired", "despite her tiredness", "despite feeling tired"], model: "Despite being tired, she finished the report." } },

    { id: "KT-025", domain: "operations", structure: "Inversión", level: "c1",
      meaningEs: "No sooner had + sujeto + participio … than: «nada más… cuando».",
      task: { prompt: "As soon as I sent the email, I noticed the mistake.", key: "SOONER", frame: "No ___ the email than I noticed the mistake.", accepted: ["sooner had I sent"], model: "No sooner had I sent the email than I noticed the mistake." } },

    { id: "KT-026", domain: "meetings", structure: "Deducción en pasado", level: "c1",
      meaningEs: "Posibilidad en el pasado: might / may / could have + participio.",
      task: { prompt: "It's possible that Jake forgot about the meeting.", key: "MIGHT", frame: "Jake ___ about the meeting.", accepted: ["might have forgotten", "might've forgotten"], model: "Jake might have forgotten about the meeting." } },

    { id: "KT-027", domain: "everyday", structure: "Supposed to", level: "c1",
      meaningEs: "Be supposed to: lo que se esperaba o lo que estaba previsto.",
      task: { prompt: "Everyone expected the train to arrive at six.", key: "SUPPOSED", frame: "The train ___ arrive at six.", accepted: ["was supposed to"], model: "The train was supposed to arrive at six." } },

    { id: "KT-028", domain: "stakeholders", structure: "Would rather", level: "c1",
      meaningEs: "Would rather + sujeto + pasado: lo que prefieres que haga OTRA persona.",
      task: { prompt: "I'd prefer you not to share this yet.", key: "RATHER", frame: "I'd ___ share this yet.", accepted: ["rather you didn't", "rather you did not"], model: "I'd rather you didn't share this yet." } },

    { id: "KT-029", domain: "social", structure: "Cuantificadores", level: "c1",
      meaningEs: "Hardly any / hardly anyone = casi ningún / casi nadie.",
      task: { prompt: "There were very few people at the event.", key: "HARDLY", frame: "There were ___ at the event.", accepted: ["hardly any people", "hardly anyone", "hardly anybody"], model: "There were hardly any people at the event." } },

    { id: "KT-030", domain: "everyday", structure: "No matter", level: "c1",
      meaningEs: "No matter how / what / who + frase: «por mucho que / da igual cómo».",
      task: { prompt: "It doesn't matter how hard I try — I can't fix it.", key: "MATTER", frame: "No ___, I can't fix it.", accepted: ["matter how hard I try"], model: "No matter how hard I try, I can't fix it." } },

    { id: "KT-031", domain: "finance", structure: "Nominalización", level: "c1",
      meaningEs: "Verbo + adverbio → adjetivo + nombre (increased significantly → a significant increase). Es el estilo de los informes.",
      task: { prompt: "Sales increased significantly in Q4.", key: "INCREASE", frame: "There ___ in sales in Q4.", accepted: ["was a significant increase"], model: "There was a significant increase in sales in Q4." } },

    { id: "KT-032", domain: "operations", structure: "Pasiva + phrasal", level: "b2",
      meaningEs: "Cancelar = call off. En pasiva: was called off.",
      task: { prompt: "We cancelled the event because of the weather.", key: "CALLED", frame: "The event ___ because of the weather.", accepted: ["was called off"], model: "The event was called off because of the weather." } }
  ],

  idioms: [
    { id: "ID-001", domain: "meetings", register: "work", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/page"}],
      sentence: "Before we start, let's make sure we're all ___.",
      answer: "on the same page", options: ["on the same page", "in the same page", "on the same sheet", "at the same page"],
      meaningEs: "Estar de acuerdo / tener la misma información. Muy frecuente en reuniones.",
      example: "I just want to check we're on the same page about the deadline.",
      task: { ask: "Quieres confirmar que todos entienden lo mismo antes de seguir.", prompt: "Comprueba que todo el equipo tiene la misma idea del plan.", uses: ["on the same page"], model: "Can I just check we're all on the same page about the plan?" } },

    { id: "ID-002", domain: "stakeholders", register: "work", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/touch-base"}],
      sentence: "Let's ___ on Friday to see how it's going.",
      answer: "touch base", options: ["touch base", "touch ground", "take base", "hit base"],
      meaningEs: "Hablar brevemente para ponerse al día. Informal pero aceptado en el trabajo.",
      example: "I'll touch base with you after the call.",
      task: { ask: "Propón hablar la semana que viene para ver cómo va.", prompt: "Sugiere a un compañero hablar brevemente el lunes.", uses: ["touch base"], model: "Shall we touch base on Monday to see how it's going?" } },

    { id: "ID-003", domain: "finance", register: "work", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/ballpark"}],
      sentence: "It doesn't need to be exact — just give me ___.",
      answer: "a ballpark figure", options: ["a ballpark figure", "a park figure", "a football number", "a field number"],
      meaningEs: "Una cifra aproximada.",
      example: "A ballpark figure would be around 50,000.",
      task: { ask: "Pide una cifra aproximada, sin presión.", prompt: "Pide a finanzas una idea aproximada del coste.", uses: ["ballpark", "rough idea", "rough estimate"], model: "Could you give me a ballpark figure for the cost?" } },

    { id: "ID-004", domain: "operations", register: "work", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/cut-corners"}],
      sentence: "If we rush this, we'll end up ___ and the quality will suffer.",
      answer: "cutting corners", options: ["cutting corners", "cutting edges", "breaking corners", "cutting angles"],
      meaningEs: "Hacer algo mal o deprisa para ahorrar tiempo o dinero.",
      example: "We can't afford to cut corners on safety.",
      task: { ask: "Avisa de que las prisas bajarán la calidad.", prompt: "Di que no quieres hacerlo mal por ir rápido.", uses: ["cut corners", "cutting corners"], model: "I'd rather take an extra week than cut corners." } },

    { id: "ID-005", domain: "strategy", register: "any", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/back-to-square-one"}],
      sentence: "The client rejected the whole proposal, so we're ___.",
      answer: "back to square one", options: ["back to square one", "back to the first square", "back to point zero", "back to the start box"],
      meaningEs: "Volver al punto de partida.",
      example: "The test failed, so it's back to square one.",
      task: { ask: "Cuenta que hay que empezar de cero.", prompt: "El proveedor ha cancelado y tenéis que empezar otra vez.", uses: ["back to square one"], model: "The supplier pulled out, so we're back to square one." } },

    { id: "ID-006", domain: "everyday", register: "any", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/no-brainer"}],
      sentence: "Free coffee and a shorter commute? Taking the job is ___.",
      answer: "a no-brainer", options: ["a no-brainer", "a no-thinker", "a brain-free", "a no-mind"],
      meaningEs: "Una decisión obvia.",
      example: "Switching to the cheaper plan was a no-brainer.",
      task: { ask: "Di que una decisión es obvia.", prompt: "Recomienda a un amigo que acepte un descuento del 50 %.", uses: ["no-brainer", "no brainer"], model: "Honestly, it's a no-brainer — take the discount." } },

    { id: "ID-007", domain: "operations", register: "any", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/up-in-the-air"}],
      sentence: "The date of the launch is still ___ — nothing's confirmed.",
      answer: "up in the air", options: ["up in the air", "on the air", "in the clouds", "up the air"],
      meaningEs: "Sin decidir todavía.",
      example: "Our summer plans are still up in the air.",
      task: { ask: "Explica que algo no está decidido.", prompt: "No sabes todavía si vas a viajar en agosto.", uses: ["up in the air"], model: "My plans for August are still up in the air." } },

    { id: "ID-008", domain: "strategy", register: "work", level: "c1", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/back-burner"}],
      sentence: "With the budget cuts, the new portal has been put ___.",
      answer: "on the back burner", options: ["on the back burner", "on the back fire", "in the back oven", "on the cold burner"],
      meaningEs: "Aparcado, con baja prioridad.",
      example: "Let's put that idea on the back burner for now.",
      task: { ask: "Di que un proyecto ha quedado aparcado.", prompt: "Explica que el proyecto de formación está parado por falta de presupuesto.", uses: ["back burner", "on hold", "on ice"], model: "The training project has been put on the back burner until we get more budget." } },

    { id: "ID-009", domain: "people", register: "work", level: "c1", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/hit-the-ground-running"}],
      sentence: "We need someone who can ___ — there's no time for a long onboarding.",
      answer: "hit the ground running", options: ["hit the ground running", "hit the floor running", "run the ground", "start the ground"],
      meaningEs: "Empezar a rendir desde el primer día.",
      example: "She hit the ground running in her new role.",
      task: { ask: "Describe a una nueva compañera que rindió desde el primer día.", prompt: "La nueva analista fue productiva desde la primera semana.", uses: ["hit the ground running"], model: "Our new analyst really hit the ground running." } },

    { id: "ID-010", domain: "meetings", register: "work", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/get-the-ball-rolling"}],
      sentence: "Shall I ___ with a quick update from my side?",
      answer: "get the ball rolling", options: ["get the ball rolling", "get the ball running", "start the ball", "roll the ball on"],
      meaningEs: "Empezar algo, dar el primer paso.",
      example: "Let's get the ball rolling on the new project.",
      task: { ask: "Ofrécete a empezar la reunión.", prompt: "Nadie habla y quieres arrancar tú.", uses: ["get the ball rolling", "kick things off", "kick off"], model: "Shall I get the ball rolling?" } },

    { id: "ID-011", domain: "people", register: "work", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/learning-curve"}],
      sentence: "The first month in the new job was ___ — so much to learn!",
      answer: "a steep learning curve", options: ["a steep learning curve", "a high learning line", "a strong learning curve", "a steep study curve"],
      meaningEs: "Mucho que aprender en poco tiempo.",
      example: "The new software has a steep learning curve.",
      task: { ask: "Cuenta que al principio había mucho que aprender.", prompt: "Describe tus primeras semanas en un puesto nuevo.", uses: ["learning curve"], model: "The first few weeks were a steep learning curve." } },

    { id: "ID-012", domain: "leadership", register: "work", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/go-the-extra-mile"}],
      sentence: "She always ___ for her clients — that's why they love her.",
      answer: "goes the extra mile", options: ["goes the extra mile", "goes the extra kilometre", "runs the extra mile", "walks the last mile"],
      meaningEs: "Esforzarse más de lo que se espera.",
      example: "Thanks for going the extra mile on this.",
      task: { ask: "Agradece a alguien que se ha esforzado más de lo necesario.", prompt: "Un compañero se quedó hasta tarde para ayudarte.", uses: ["go the extra mile", "going the extra mile", "went the extra mile"], model: "Thanks so much for going the extra mile last night." } },

    { id: "ID-013", domain: "everyday", register: "any", level: "c1", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/bite-off-more-than-you-can-chew"}],
      sentence: "I agreed to three projects at once — I think I've ___.",
      answer: "bitten off more than I can chew", options: ["bitten off more than I can chew", "eaten more than I can bite", "chewed more than I can bite", "taken more than I can eat"],
      meaningEs: "Comprometerse a más de lo que puedes hacer.",
      example: "Don't bite off more than you can chew this quarter.",
      task: { ask: "Reconoce que te has comprometido a demasiado.", prompt: "Has aceptado demasiadas tareas este mes.", uses: ["bitten off more than", "bite off more than", "bit off more than"], model: "I think I've bitten off more than I can chew this month." } },

    { id: "ID-014", domain: "social", register: "friends", level: "c1", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/under-the-weather", "level": "C2"}],
      sentence: "I'm going to stay in tonight — I'm feeling a bit ___.",
      answer: "under the weather", options: ["under the weather", "under the rain", "below the weather", "out of weather"],
      meaningEs: "Un poco enfermo o pachucho.",
      example: "Jake's under the weather, so he's working from home.",
      task: { ask: "Explica que no vas porque estás pachucho.", prompt: "Cancela una cena porque no te encuentras bien.", uses: ["under the weather"], model: "Sorry, I'm feeling a bit under the weather, so I'll skip dinner tonight." } },

    { id: "ID-015", domain: "social", register: "friends", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/not-be-cup-of-tea"}],
      sentence: "Jazz isn't really ___, but I'll come with you.",
      answer: "my cup of tea", options: ["my cup of tea", "my glass of tea", "my type of tea", "my tea cup"],
      meaningEs: "No es lo mío (suele ir en negativo).",
      example: "Horror films aren't really my cup of tea.",
      task: { ask: "Di con amabilidad que algo no es lo tuyo.", prompt: "Un amigo te invita a ver golf.", uses: ["my cup of tea"], model: "Thanks, but golf isn't really my cup of tea." } },

    { id: "ID-016", domain: "social", register: "any", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/break-the-ice", "level": "B2"}],
      sentence: "A quick game at the start of the workshop really helped to ___.",
      answer: "break the ice", options: ["break the ice", "break the cold", "melt the ice", "crack the ice"],
      meaningEs: "Romper el hielo.",
      example: "He told a joke to break the ice.",
      task: { ask: "Cuenta qué hiciste para romper el hielo.", prompt: "En una cena con gente nueva, preguntaste por sus viajes.", uses: ["break the ice", "broke the ice"], model: "I asked everyone about their last trip to break the ice." } },

    { id: "ID-017", domain: "everyday", register: "any", level: "c1", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/call-it-a-day", "level": "C2"}],
      sentence: "It's nearly seven. Let's ___ and finish tomorrow.",
      answer: "call it a day", options: ["call it a day", "call it a time", "close the day", "finish the day off"],
      meaningEs: "Dejarlo por hoy.",
      example: "I'm exhausted — I'm going to call it a day.",
      task: { ask: "Propón dejarlo por hoy.", prompt: "Lleváis horas trabajando y estáis cansados.", uses: ["call it a day"], model: "We've done enough — let's call it a day." } },

    { id: "ID-018", domain: "stakeholders", register: "any", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/sleep-on-it"}],
      sentence: "It's a big decision. Why don't you ___ and tell me tomorrow?",
      answer: "sleep on it", options: ["sleep on it", "sleep with it", "dream on it", "sleep over it"],
      meaningEs: "Consultarlo con la almohada.",
      example: "I'd like to sleep on it before I sign.",
      task: { ask: "Pide tiempo para pensarlo hasta mañana.", prompt: "Te ofrecen un cambio de puesto y quieres pensarlo.", uses: ["sleep on it"], model: "It sounds great, but I'd like to sleep on it." } },

    { id: "ID-019", domain: "leadership", register: "work", level: "c1", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/the-elephant-in-the-room"}],
      sentence: "Nobody wants to mention the budget, but it's ___.",
      answer: "the elephant in the room", options: ["the elephant in the room", "the lion in the room", "the elephant on the table", "the big animal in the room"],
      meaningEs: "El problema evidente del que nadie quiere hablar.",
      example: "Let's address the elephant in the room: the delays.",
      task: { ask: "Saca el tema incómodo del que nadie habla.", prompt: "Todos evitan hablar de la rotación del equipo.", uses: ["elephant in the room"], model: "Let's address the elephant in the room: our turnover." } },

    { id: "ID-020", domain: "data", register: "presentation", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/in-a-nutshell"}],
      sentence: "___, the data shows that managers make the biggest difference.",
      answer: "In a nutshell", options: ["In a nutshell", "In a nut", "In a shell", "In one nutshell"],
      meaningEs: "En pocas palabras. Ideal para cerrar o resumir una presentación.",
      example: "So, in a nutshell, we need more people.",
      task: { ask: "Resume tu mensaje en una frase.", prompt: "Cierra una presentación: la formación reduce la rotación.", uses: ["in a nutshell", "in short", "to sum up", "in a word"], model: "In a nutshell, training reduces turnover." } },

    { id: "ID-021", domain: "ideas", register: "presentation", level: "c1", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/food-for-thought"}],
      sentence: "Thanks for the talk — it's given me a lot of ___.",
      answer: "food for thought", options: ["food for thought", "food for thinking", "meal for thought", "food of thoughts"],
      meaningEs: "Algo que da que pensar.",
      example: "The survey results are real food for thought.",
      task: { ask: "Di que algo te ha hecho pensar.", prompt: "Comenta una charla que te ha hecho reflexionar.", uses: ["food for thought"], model: "That talk gave me a lot of food for thought." } },

    { id: "ID-022", domain: "data", register: "presentation", level: "c1", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/the-tip-of-the-iceberg", "level": "C2"}],
      sentence: "These three complaints are just ___ — the real problem is much bigger.",
      answer: "the tip of the iceberg", options: ["the tip of the iceberg", "the top of the iceberg", "the point of the iceberg", "the end of the iceberg"],
      meaningEs: "La punta del iceberg.",
      example: "The missing invoices were only the tip of the iceberg.",
      task: { ask: "Explica que lo que se ve es solo una pequeña parte.", prompt: "Las bajas registradas son solo una parte del problema real.", uses: ["tip of the iceberg"], model: "The recorded sick leave is just the tip of the iceberg." } },

    { id: "ID-023", domain: "strategy", register: "presentation", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/game-changer"}],
      sentence: "Automating the reports has been ___ for our team.",
      answer: "a game changer", options: ["a game changer", "a play changer", "a game turner", "a match changer"],
      meaningEs: "Algo que lo cambia todo. Úsalo con moderación: puede sonar a marketing.",
      example: "Remote work was a game changer for parents.",
      task: { ask: "Di que algo ha cambiado por completo tu forma de trabajar.", prompt: "Una herramienta nueva te ahorra horas cada semana.", uses: ["game changer", "game-changer"], model: "Honestly, the new tool has been a game changer for me." } },

    { id: "ID-024", domain: "social", register: "friends", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/once-in-a-blue-moon"}],
      sentence: "We only see each other ___ now that he lives in Sydney.",
      answer: "once in a blue moon", options: ["once in a blue moon", "once in a red moon", "one time in a moon", "once a blue moon"],
      meaningEs: "Muy de vez en cuando.",
      example: "I go to the cinema once in a blue moon.",
      task: { ask: "Di que haces algo muy pocas veces.", prompt: "Casi nunca cocinas entre semana.", uses: ["once in a blue moon", "hardly ever"], model: "I only cook during the week once in a blue moon." } },

    { id: "ID-025", domain: "meetings", register: "work", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/hit-the-nail-on-the-head"}],
      sentence: "You've ___ — that's exactly what's going wrong.",
      answer: "hit the nail on the head", options: ["hit the nail on the head", "hit the nail in the head", "hit the head of the nail", "touched the nail"],
      meaningEs: "Dar en el clavo.",
      example: "I think Sarah hit the nail on the head.",
      task: { ask: "Dile a alguien que ha dado en el clavo.", prompt: "Un compañero ha identificado la causa exacta del problema.", uses: ["hit the nail on the head", "spot on"], model: "You've hit the nail on the head there." } },

    { id: "ID-026", domain: "data", register: "any", level: "c1", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/rule-of-thumb", "level": "C1"}],
      sentence: "As a ___, a sample under 30 people isn't reliable.",
      answer: "rule of thumb", options: ["rule of thumb", "rule of finger", "thumb rule of", "rule of hand"],
      meaningEs: "Regla general basada en la experiencia.",
      example: "As a rule of thumb, I reply to emails within a day.",
      task: { ask: "Da una regla general práctica.", prompt: "Explica tu regla para no tener reuniones de más de 30 minutos.", uses: ["rule of thumb"], model: "As a rule of thumb, I keep meetings under 30 minutes." } },

    { id: "ID-027", domain: "people", register: "work", level: "c1", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/pull-your-weight", "level": "C2"}],
      sentence: "Everyone in a small team needs to ___.",
      answer: "pull their weight", options: ["pull their weight", "lift their weight", "pull their load", "push their weight"],
      meaningEs: "Hacer la parte de trabajo que te corresponde.",
      example: "He's new, but he's really pulling his weight.",
      task: { ask: "Habla de alguien que no hace su parte (con tacto).", prompt: "Un miembro del equipo no está haciendo su parte.", uses: ["pull his weight", "pull her weight", "pull their weight", "pulling his weight", "pulling her weight", "pulling their weight"], model: "I'm a bit worried that one person isn't pulling their weight." } },

    { id: "ID-028", domain: "stakeholders", register: "work", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/loop"}],
      sentence: "I won't be at the meeting, but please ___.",
      answer: "keep me in the loop", options: ["keep me in the loop", "keep me in the circle", "keep me on the line", "keep me in the ring"],
      meaningEs: "Mantenerme informado.",
      example: "Thanks for keeping me in the loop.",
      task: { ask: "Pide que te mantengan informado.", prompt: "Te vas de vacaciones y quieres saber cómo va el proyecto.", uses: ["in the loop"], model: "Could you keep me in the loop while I'm away?" } },

    { id: "ID-029", domain: "social", register: "friends", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/cost-an-arm-and-a-leg"}],
      sentence: "That restaurant is lovely, but it ___.",
      answer: "costs an arm and a leg", options: ["costs an arm and a leg", "costs an eye of the face", "costs a hand and a foot", "costs a leg and an arm"],
      meaningEs: "Cuesta un ojo de la cara. «An eye of the face» es un calco del español.",
      example: "Flights in August cost an arm and a leg.",
      task: { ask: "Di que algo es carísimo.", prompt: "Comenta el precio de los alquileres en el centro.", uses: ["an arm and a leg", "a fortune"], model: "Renting in the centre costs an arm and a leg." } },

    { id: "ID-030", domain: "everyday", register: "friends", level: "b2", ref: [{"src": "Cambridge Dictionary", "url": "https://dictionary.cambridge.org/dictionary/english/piece-of-cake", "level": "B2"}],
      sentence: "Don't worry about the exam — it's going to be ___.",
      answer: "a piece of cake", options: ["a piece of cake", "a slice of cake", "a piece of pie", "a cake piece"],
      meaningEs: "Pan comido.",
      example: "The interview was a piece of cake.",
      task: { ask: "Tranquiliza a alguien: será muy fácil.", prompt: "Un amigo está nervioso por su primer día de trabajo.", uses: ["piece of cake", "a breeze"], model: "Don't worry, it'll be a piece of cake." } }
  ]
});
