/* Teoría de la academia · unidades 9 a 16 (fase 3).
 * Explicaciones en español y ejemplos en inglés. Cada sección resume lo que dice la
 * gramática English Grammar Today del Cambridge Dictionary en la página enlazada
 * (leída en diciembre de 2026); el significado de una palabra, con su entrada del
 * Cambridge Dictionary. Los ejemplos son frases nuevas, no copiadas, salvo donde se
 * indica «(ejemplo de Cambridge)». La unidad 16 repasa lo de todo el curso. */
(function () {
  const CG = (page, name) => ({ src: `Cambridge Grammar · ${name}`, url: `https://dictionary.cambridge.org/grammar/british-grammar/${page}` });
  const CD = (word) => ({ src: `Cambridge Dictionary · ${word}`, url: `https://dictionary.cambridge.org/dictionary/english/${word}` });
  const D = window.E20_DATA;
  D.THEORY = D.THEORY || {};

  D.THEORY.u09 = {
    intro: "Al terminar la unidad sabrás contar lo que se dijo en una reunión o una noticia: estilo indirecto, el verbo adecuado para citar y la pasiva impersonal de los informes.",
    sections: [
      { title: "Estilo indirecto: el tiempo «da un paso atrás»",
        points: [
          "Al contar después lo que alguien dijo, el verbo suele retroceder: present → past, will → would, past → past perfect (Cambridge lo llama backshift).",
          "El past perfect no cambia. Algunos modales tampoco (could, would, should, might, must cuando es deducción).",
          "No hace falta cambiar el tiempo si lo dicho sigue siendo verdad o aún no ha pasado.",
          "Con el verbo de citar en presente (She says…) tampoco cambia: lo dicho sigue vigente."
        ],
        examples: [
          { en: "'I'm not happy with the results.' → She said she wasn't happy with the results.", es: "Present → past." },
          { en: "'We'll send it tomorrow.' → They said they would send it the next day.", es: "Will → would; tomorrow → the next day." },
          { en: "He told me his brother works for an Italian company.", es: "(ejemplo de Cambridge) Sigue siendo verdad: no cambia." }
        ],
        ref: CG("reported-speech-indirect-speech", "Reported speech: indirect speech") },
      { title: "Say o tell",
        points: [
          "Say se centra en las palabras; tell, en el mensaje. Con comillas se usa say.",
          "Tell lleva a la persona detrás: tell me, tell the team. Say no: say to me.",
          "Para contar una orden: tell + persona + to + infinitivo (They told us to wait).",
          "Sin persona: tell the truth, tell a lie, tell a joke, tell a story."
        ],
        examples: [
          { en: "She told the team the project was on hold.", es: "Tell + persona." },
          { en: "He said (to me) that he was leaving.", es: "No: he said me." },
          { en: "They told us to send the forms by Friday.", es: "Orden: tell + persona + to." }
        ],
        warn: "Error frecuente: «she said me» → she told me / she said to me.",
        ref: CG("say-or-tell", "Say or tell?") },
      { title: "Suggest y otros verbos para citar",
        points: [
          "Suggest + -ing (sin decir quién): She suggested postponing the meeting.",
          "Suggest (that) + sujeto + verbo: I suggest (that) you leave early. En pasado se puede usar should.",
          "Suggest + algo, sin la persona detrás: suggest a restaurant (no suggest me a restaurant).",
          "Nunca suggest to + infinitivo ni suggest me to…",
          "Otros verbos para citar con más matiz que say: admit, explain, point out, warn, promise, complain, insist."
        ],
        examples: [
          { en: "Dora suggested waiting until the news was official.", es: "(ejemplo de Cambridge, adaptado) Suggest + -ing." },
          { en: "My manager suggested that I should apply for the course.", es: "No: suggested me to apply." },
          { en: "Simon admitted that he had forgotten to email Andrea.", es: "(ejemplo de Cambridge) Admit: reconocer algo." }
        ],
        warn: "Error frecuente: «He suggested me to…» → He suggested that I…",
        ref: [CG("suggest", "Suggest"), CG("reporting-verbs", "Reported speech")] },
      { title: "La pasiva impersonal de los informes",
        points: [
          "Cuando quién lo hizo no importa, se usa una expresión impersonal con it + pasiva.",
          "It was decided to…, It was agreed that…, It has been estimated that…",
          "Es típica de actas, informes y noticias."
        ],
        examples: [
          { en: "It was decided to charge £10 per ticket.", es: "(ejemplo de Cambridge)" },
          { en: "It was agreed that the team would review the process every quarter.", es: "Típico de un acta." },
          { en: "It has been estimated that one in five employees will retire within ten years.", es: "Típico de un informe." }
        ],
        ref: CG("passives-without-an-agent", "Passives with and without an agent") }
    ],
    produce: {
      task: "Cuenta en 3 frases lo que se dijo en tu última reunión: una en estilo indirecto, una con tell o suggest y una pasiva impersonal.",
      checks: ["El tiempo retrocede bien (o no, si sigue siendo verdad)", "Tell + persona o suggest + -ing / that", "It was decided / agreed that…"],
      model: "Our director said the budget would be approved in March. She suggested sharing the draft with the regional teams. It was agreed that we would meet again in two weeks."
    },
    writeModel: "At Monday's meeting, the finance director explained that costs had risen by 8% in the last quarter. She said the main reason was the new software licences, which had been more expensive than expected. Several people asked whether the budget would be cut. She told us not to worry, but warned that new hiring would be frozen until June. Mark suggested reviewing the licences we don't use, and everyone agreed. It was decided that each team would send a list of tools it really needs by the end of the month."
  };

  D.THEORY.u10 = {
    intro: "Al terminar la unidad sabrás decir que no con tacto, expresar preferencias y avisar de lo que conviene hacer, con los verbos bien construidos.",
    sections: [
      { title: "Would rather: preferir",
        points: [
          "Mismo sujeto: would rather + infinitivo sin to. I'd rather stay (no to stay, no staying). Negativa: I'd rather not…",
          "Otra persona: would rather + sujeto + pasado, aunque hable del presente o del futuro: I'd rather you didn't…",
          "En negativa con otra persona, el not va en la segunda parte: She'd rather you didn't call (no She wouldn't rather…).",
          "Para el pasado: would rather have + participio."
        ],
        examples: [
          { en: "I'd rather discuss this face to face than by email.", es: "Mismo sujeto + infinitivo." },
          { en: "I'd rather you didn't share the draft yet.", es: "Otra persona + pasado: más suave que «don't share it»." },
          { en: "I'd rather not commit to a date today.", es: "Decir que no con tacto." }
        ],
        ref: CG("would-rather-would-sooner", "Would rather, would sooner") },
      { title: "Had better: lo que conviene hacer",
        points: [
          "Had better + infinitivo sin to: lo que conviene hacer ahora o pronto. Se abrevia 'd better.",
          "Es una expresión fuerte (Cambridge): implica que, si no se hace, habrá consecuencias.",
          "Negativa: had better not. La forma es siempre had, nunca have."
        ],
        examples: [
          { en: "It's five o'clock. I'd better go before the traffic gets bad.", es: "(ejemplo de Cambridge)" },
          { en: "We'd better check the numbers again before we send them.", es: "Si no, puede haber un problema." },
          { en: "You'd better not promise a date you can't meet.", es: "Negativa." }
        ],
        warn: "Error frecuente: «we'd better to go» → we'd better go.",
        ref: CG("had-better", "Had better") },
      { title: "-ing o infinitivo después de un verbo",
        points: [
          "Con to + infinitivo: afford, agree, decide, fail, hope, manage, offer, plan, promise, refuse, want…",
          "Con -ing: admit, avoid, consider, deny, enjoy, finish, imagine, involve, keep, mind, miss, practise, risk, can't stand…",
          "Like, love, hate, prefer admiten los dos; con would, solo to (I'd like to…).",
          "Let y make: infinitivo sin to (They made us wait)."
        ],
        examples: [
          { en: "We can't afford to hire anyone else this year.", es: "Afford + to." },
          { en: "Have you considered working part-time?", es: "Consider + -ing." },
          { en: "I'd love to help, but I can't take on anything else this month.", es: "Would love + to: rechazo amable." }
        ],
        ref: [CG("verb-patterns-verb-ing-or-verb-to-infinitive", "Verb patterns: verb + infinitive or verb + -ing?"), CG("infinitives-with-and-without-to", "Infinitives with and without to")] },
      { title: "Make o do",
        points: [
          "Do se centra en la acción o la tarea; make, en el resultado o el producto.",
          "Do: a job, a task, business, your best, homework, the shopping, a course, exercise, a favour, research.",
          "Make: a decision, a mistake, a plan, an offer, an effort, progress, a profit, a complaint, a phone call, a suggestion."
        ],
        examples: [
          { en: "When I was doing the calculations, I made two mistakes.", es: "(ejemplo de Cambridge) Do = la tarea; make = el resultado." },
          { en: "Could you do me a favour?", es: "No: make me a favour." },
          { en: "We need to make a decision by Friday.", es: "No: take/do a decision." }
        ],
        ref: CG("make-or-do", "Do or make?") }
    ],
    produce: {
      task: "Escribe 3 frases para decir que no a una petición: una con would rather, una con had better y una con un verbo + -ing o + to.",
      checks: ["Would rather + infinitivo o + sujeto + pasado", "Had better + infinitivo sin to", "Un verbo con su patrón correcto (afford to, consider -ing…)"],
      model: "I'd rather not take on the new report this month. We'd better finish the audit first. Would you consider asking Sarah's team instead?"
    },
    writeModel: "Hi Jake,\n\nThanks for thinking of me for the training project — I'd love to be involved. Unfortunately, I can't commit to it this quarter: we're in the middle of the annual review and I'd rather not start something I can't give enough time to. We'd better not risk delaying either project.\n\nWould you consider moving the start to April? If not, Ana has done similar work before and might be a good fit. I'm happy to share my notes with her.\n\nBest,\n"
  };

  D.THEORY.u11 = {
    intro: "Al terminar la unidad sabrás dar y pedir feedback concreto, poniendo el énfasis donde quieres y sin errores en los verbos.",
    sections: [
      { title: "Frases escindidas: poner el foco",
        points: [
          "It-cleft: It was… that/who…: el foco es lo que va tras It was (lo nuevo).",
          "Wh-cleft: What I liked was… / What we need is…: lo ya sabido al principio, lo nuevo al final.",
          "Se usan mucho al hablar y son perfectas para un feedback: dicen exactamente qué destacas."
        ],
        examples: [
          { en: "What I really liked was the way you handled the questions.", es: "Wh-cleft: el foco al final." },
          { en: "It was the second chart that confused people, not the first.", es: "It-cleft: corrige un dato." },
          { en: "What we need now is a clear deadline.", es: "Muy útil para cerrar." }
        ],
        ref: CG("cleft-sentences", "Cleft sentences") },
      { title: "Stop, try, go on: -ing o to cambian el sentido",
        points: [
          "Stop + -ing: dejar de hacer algo. Stop + to: pararse para hacer otra cosa.",
          "Try + -ing: probar algo a ver qué pasa. Try + to: intentar (y quizá no lograrlo).",
          "Go on + -ing: seguir con lo mismo. Go on + to: pasar a otra cosa."
        ],
        examples: [
          { en: "Since the new tool arrived, people have stopped sending so many emails.", es: "Dejar de." },
          { en: "We stopped to have a coffee on the way.", es: "Pararse para." },
          { en: "Try asking more open questions in the next session.", es: "Prueba a… (útil en feedback)." }
        ],
        ref: [CG("stop-ing-form-or-to-infinitive", "Stop + -ing form or to-infinitive"), CG("verb-patterns-verb-ing-or-verb-to-infinitive", "Verb patterns: verb + infinitive or verb + -ing?")] },
      { title: "-ing después de una preposición",
        points: [
          "Detrás de una preposición nunca va el infinitivo: va -ing (thanks for taking, without saying, good at explaining).",
          "En look forward to y be used to, el to es preposición: look forward to hearing.",
          "Si hay otra persona: look forward to him arriving (pronombre objeto)."
        ],
        examples: [
          { en: "Thanks for taking the time to review it.", es: "For + -ing." },
          { en: "You're very good at explaining complex data.", es: "Good at + -ing." },
          { en: "I look forward to hearing your thoughts.", es: "Look forward to + -ing." }
        ],
        warn: "Error frecuente: «I look forward to hear from you» → to hearing.",
        ref: [CG("infinitives-with-and-without-to", "Infinitives with and without to"), CG("look-forward-to", "Look forward to")] },
      { title: "Verbos con dos objetos: explain, suggest, say",
        points: [
          "Muchos verbos aceptan persona + cosa o cosa + to/for + persona: give me the report / give the report to me.",
          "Explain no: siempre explain algo to alguien (no explain me).",
          "Say tampoco lleva a la persona detrás (say to me); suggest tampoco (suggest something to me)."
        ],
        examples: [
          { en: "Could you explain the new process to me?", es: "No: explain me the new process." },
          { en: "I'll give the report to Mark tomorrow.", es: "O: give Mark the report. Con explain no hay esta opción." },
          { en: "What did she say to you about it?", es: "No: what did she say you." }
        ],
        ref: [CG("explain", "Explain"), CG("objects", "Objects")] }
    ],
    produce: {
      task: "Escribe 3 frases de feedback a un compañero: una frase escindida, una con preposición + -ing y una con stop o try.",
      checks: ["What I liked was… o It was… that…", "Preposición + -ing (thanks for…, good at…)", "Stop / try + el patrón correcto"],
      model: "What worked really well was the opening story. You're very good at keeping people's attention. Next time, try cutting the last two slides."
    },
    writeModel: "Hi Sarah,\n\nThanks for sharing the onboarding presentation. What I liked most was the clear structure: everyone knew exactly where we were at each point. The real examples from last year were also very effective.\n\nOne thing to improve: the data section was quite dense. It was the third chart that lost people — there were too many numbers on one slide. Try splitting it into two and highlighting just one figure on each.\n\nI'd suggest running it with a small group before the main session. I look forward to seeing the final version!"
  };

  D.THEORY.u12 = {
    intro: "Al terminar la unidad sabrás abrir y estructurar una presentación con un registro más formal: inversión para dar fuerza y nominalización para sonar a informe.",
    sections: [
      { title: "Inversión tras un adverbio negativo",
        points: [
          "En estilo formal, si pones al principio un adverbio negativo (never, seldom, rarely, hardly), se invierte auxiliar y sujeto, como en una pregunta.",
          "También tras not + otra expresión al principio (Not for a moment did I think…).",
          "No sooner + had + sujeto + participio … than…: nada más… cuando…",
          "Da fuerza a una idea en una presentación o un texto formal; en una conversación normal suena demasiado formal."
        ],
        examples: [
          { en: "Rarely have we seen such a clear improvement.", es: "No: Rarely we have seen." },
          { en: "Never have I worked with such a committed team.", es: "Énfasis formal." },
          { en: "No sooner had we launched the app than downloads doubled.", es: "Nada más…" }
        ],
        ref: [CG("inversion", "Inversion"), CG("no-sooner", "No sooner")] },
      { title: "Nominalización: del verbo al nombre",
        points: [
          "Convertir un verbo o adjetivo en nombre (grow → growth, close → closure, analyse → analysis) da un estilo más formal.",
          "Es típica de la escritura formal: informes, presentaciones, resúmenes.",
          "Permite hacer sujeto a la acción: The closure of the factory caused…"
        ],
        examples: [
          { en: "After 1900 there was a growth in trade with Europe.", es: "(ejemplo de Cambridge) Menos formal: trade grew." },
          { en: "The introduction of flexible hours led to a fall in absence.", es: "Dos nominalizaciones: introduce → introduction, fall." },
          { en: "We recommend a review of the current process.", es: "Más formal que «we recommend reviewing…»." }
        ],
        warn: "Consejo (no es una regla de Cambridge): en una presentación oral, no abuses; demasiadas nominalizaciones hacen el texto pesado.",
        ref: CG("nouns-forming-nouns-from-other-words", "Nouns: forming nouns from other words") }
    ],
    produce: {
      task: "Escribe 3 frases para abrir una presentación: un gancho, una inversión y una frase con nominalización.",
      checks: ["Un gancho (pregunta o dato)", "Never / Rarely / Not only … con inversión", "Un nombre derivado (growth, decision, introduction…)"],
      model: "How many of you have left a job because of your manager? Rarely have we had such clear data on this. Today I'll present the results of our analysis."
    },
    writeModel: "Good morning, everyone. Let me start with a number: forty per cent. That's how many of our new hires left within a year. Never have we lost so many people so quickly. Today I'd like to explain the reasons behind this increase and propose three changes. First, I'll go through the results of our exit interviews. Then I'll look at the impact on costs. Finally, I'll present our recommendations, and there'll be time for questions at the end."
  };

  D.THEORY.u13 = {
    intro: "Al terminar la unidad sabrás conceder un punto y rebatirlo, matizar tu postura y hablar de cómo el pasado cambia el presente.",
    sections: [
      { title: "Although, though, even though",
        points: [
          "Although y though + una frase completa (sujeto + verbo): aunque.",
          "Though es más frecuente al hablar; although, al escribir.",
          "Even though hace el contraste más fuerte. No existe even although.",
          "Si la frase con although va primero, coma al final de ella."
        ],
        examples: [
          { en: "Although the survey was anonymous, few people answered.", es: "Although + frase." },
          { en: "Even though I cycle to work, I don't feel very fit.", es: "(ejemplo de Cambridge) Contraste más fuerte." },
          { en: "It's a good plan. It's expensive, though.", es: "Though al final, en conversación." }
        ],
        ref: [CG("although-and-though", "Although or though?"), CG("even-though", "Conjunctions: contrasting")] },
      { title: "Despite / in spite of",
        points: [
          "Despite e in spite of + nombre o -ing, no una frase.",
          "Para poner una frase: despite the fact that / in spite of the fact that.",
          "Nunca despite of. In spite of se escribe en tres palabras.",
          "Admittedly (es cierto que…) sirve para conceder antes de rebatir."
        ],
        examples: [
          { en: "The project succeeded despite the tight budget.", es: "Despite + nombre." },
          { en: "They arrived late despite leaving in plenty of time.", es: "(ejemplo de Cambridge) Despite + -ing." },
          { en: "Admittedly, the new system is expensive. However, it will save time.", es: "Conceder y rebatir." }
        ],
        warn: "Error frecuente: «despite of» → despite / in spite of.",
        ref: [CG("in-spite-of-and-despite", "In spite of and despite"), CD("admittedly")] },
      { title: "No matter + what / how / who…",
        points: [
          "No matter + what/how/where/who… une dos frases: da igual…, por mucho que…",
          "Si solo hay una frase, se dice it doesn't matter + what/which… (no no matter).",
          "Con if no se usa no matter: it doesn't matter if…"
        ],
        examples: [
          { en: "No matter how hard we try, someone always complains.", es: "Por mucho que…" },
          { en: "He never answers emails, no matter how many you send him.", es: "(ejemplo de Cambridge)" },
          { en: "It doesn't matter which option you choose.", es: "Una sola frase: it doesn't matter." }
        ],
        ref: CG("no-matter", "Matter") },
      { title: "Condicional mixto: un pasado distinto, un presente distinto",
        points: [
          "If + past perfect en la condición (lo que pasó o no pasó) y would + infinitivo en el resultado (cómo sería ahora).",
          "Sirve para subrayar que algo del pasado sigue teniendo efecto hoy."
        ],
        examples: [
          { en: "If I hadn't met Charles, I wouldn't be here now.", es: "(ejemplo de Cambridge)" },
          { en: "If we had hired more people last year, we wouldn't be so busy now.", es: "Pasado → presente." },
          { en: "She wouldn't still be working for us if we hadn't given her a pay rise.", es: "(ejemplo de Cambridge, adaptado)" }
        ],
        ref: CG("conditionals-if", "Conditionals: if") }
    ],
    produce: {
      task: "Escribe 3 frases sobre un tema en el que tengas una opinión: una concesión, una con no matter y un condicional mixto.",
      checks: ["Although / despite / admittedly bien construido", "No matter + what / how…", "If + had + participio, would + infinitivo"],
      model: "Admittedly, remote work can feel isolating. However, no matter where people work, what matters is clear goals. If we hadn't allowed it, we wouldn't have such a diverse team now."
    },
    writeModel: "Many people argue that offices are essential for building a team culture, and admittedly, it is easier to get to know colleagues in person. However, I believe hybrid work is the better option. Despite the lack of daily contact, our team has become more productive, and people are happier. If we hadn't introduced flexible days two years ago, we would probably have lost several of our best analysts — and we certainly wouldn't be hiring from other regions now. No matter how good an office is, people value control over their time. So, although offices still matter, I think they should be a place to meet, not a place to sit."
  };

  D.THEORY.u14 = {
    intro: "Al terminar la unidad sabrás debatir sobre temas de actualidad: definir y añadir información con relativos, comentar una idea entera con which y usar bien los artículos.",
    sections: [
      { title: "Relativos especificativos y explicativos",
        points: [
          "Especificativo (sin comas): dice de quién o de qué hablas. Who, which o that; se puede quitar si es objeto (the people I met).",
          "Explicativo (entre comas): añade información extra. Solo who, which, whose o whom, nunca that, y no se puede quitar.",
          "Detrás de un nombre nunca va what: the option that/which we chose (no what)."
        ],
        examples: [
          { en: "The employees who left in their first year cited poor onboarding.", es: "Especificativo: cuáles." },
          { en: "Our new director, who joined in May, used to work in retail.", es: "Explicativo: no that." },
          { en: "Another activity that I've chosen is photography.", es: "(ejemplo de Cambridge, adaptado) No: activity what." }
        ],
        ref: [CG("relative-clauses-defining-and-non-defining", "Relative clauses: defining and non-defining"), CG("relative-pronouns", "Relative pronouns")] },
      { title: ", which… para comentar toda la frase",
        points: [
          "Para referirte a toda la idea anterior (no a un nombre) se usa siempre , which…",
          "Es la forma natural de opinar sobre lo que acabas de decir: …, which surprised me / which makes sense.",
          "No se usa what ni that en este caso."
        ],
        examples: [
          { en: "Attrition went up in Q3, which nobody expected.", es: "Which = el hecho de que subiera." },
          { en: "The government cut the energy tax, which most people welcomed.", es: "Opinión sobre la noticia." }
        ],
        ref: CG("relative-clauses-referring-to-a-whole-sentence", "Relative clauses referring to a whole sentence") },
      { title: "Artículos: cuándo no poner the",
        points: [
          "A/an: algo no conocido o no concreto. The: algo que los dos sabéis cuál es.",
          "Nombres en plural o incontables en sentido general van sin the: Education is important, Books changed my life.",
          "Se pone the si concretas: the history of boxing, the life of a soldier.",
          "El español pone artículo en lo general (la vida, la educación); el inglés no. Es el error más típico."
        ],
        examples: [
          { en: "Life in a big city can be exhausting.", es: "No: The life in a big city." },
          { en: "Housing is the main problem for young people.", es: "Housing en general." },
          { en: "The housing in this area was built in the sixties.", es: "Concreto: la de esta zona." }
        ],
        warn: "Calco del español: «The life is…», «The people are…» cuando hablas en general.",
        ref: CG("a-an-and-the", "A/an and the") }
    ],
    produce: {
      task: "Escribe 3 frases sobre una noticia reciente: un relativo explicativo, una frase con , which y una idea general sin the.",
      checks: ["Who / which entre comas (no that)", ", which… comentando toda la frase", "Un nombre en sentido general sin the"],
      model: "The city council, which has been criticised for years, approved a new housing plan. Rents will be capped, which is good news for students. Housing is still the biggest issue for young people."
    },
    writeModel: "Should companies be allowed to monitor employees working from home? I don't think so. Trust is the basis of any working relationship, and constant monitoring sends the opposite message. A friend of mine, who works for a bank, has to keep his camera on all day, which makes him feel like a suspect rather than a professional. Companies that measure results instead of hours usually get better performance. Of course, some roles need clear rules, especially where data protection is involved. However, in general, monitoring creates stress and damages loyalty. In my view, managers should set clear goals and judge people on what they deliver."
  };

  D.THEORY.u15 = {
    intro: "Al terminar la unidad sabrás evitar los errores que delatan al hispanohablante: falsos amigos, calcos, -ed / -ing y preposiciones de tiempo y lugar.",
    sections: [
      { title: "Calcos del español",
        points: [
          "La edad va con be: I'm 35 (no I have 35 years).",
          "Agree es un verbo: I agree (no I am agree).",
          "Asistir a una reunión es attend, sin preposición; assist significa ayudar.",
          "Depend on, explain something to someone: las preposiciones no se traducen tal cual."
        ],
        examples: [
          { en: "My son is fifteen.", es: "No: has fifteen years." },
          { en: "I completely agree with you.", es: "No: I am agree." },
          { en: "Forty people attended the workshop.", es: "No: assisted to the workshop." }
        ],
        ref: [CG("age", "Age"), CD("agree"), CD("attend")] },
      { title: "-ed o -ing",
        points: [
          "-ed describe cómo se siente alguien: I'm bored, I'm interested, I'm surprised.",
          "-ing describe lo que provoca ese sentimiento: the meeting was boring, an interesting idea.",
          "«I'm boring» significa «soy aburrido», no «estoy aburrido»."
        ],
        examples: [
          { en: "I was bored because the presentation was boring.", es: "Cómo me siento / qué lo provoca." },
          { en: "I'm really excited about the new project.", es: "No: I'm exciting." },
          { en: "The results were surprising.", es: "Lo que causa sorpresa." }
        ],
        ref: CG("bored-or-boring", "Word choice: bored or boring?") },
      { title: "At, on, in para el tiempo",
        points: [
          "At: horas (at five), momentos del día (at midday, at night), the weekend (inglés británico) y festividades (at Christmas).",
          "On: días y fechas (on Friday, on 25 October, on my birthday). Con plural, algo que se repite: on Fridays.",
          "In: partes del día (in the morning), meses, años, estaciones y periodos largos (in July, in 2019, in the spring).",
          "Una mañana concreta va con on: on the morning of the ninth."
        ],
        examples: [
          { en: "The call is on Monday at ten.", es: "No: in Monday." },
          { en: "We moved here in 2019.", es: "No: on 2019." },
          { en: "I'll see my family at the weekend.", es: "Británico; en EE. UU. on the weekend." }
        ],
        ref: CG("at-on-and-in-time", "At, on and in (time)") },
      { title: "At, on, in para el lugar",
        points: [
          "At: un punto (at my desk), una empresa como lugar de actividad (work at a company), eventos (at a party), una dirección.",
          "On: superficies, una planta de un edificio (on the 15th floor), transporte público (on the train), una costa o un río.",
          "In: dentro de un espacio o zona (in the room, in Madrid), una oficina como lugar físico (in an open-plan office).",
          "Arrive at un sitio concreto, arrive in una ciudad o país; nunca arrive to."
        ],
        examples: [
          { en: "I was on the train when you called.", es: "No: in the train." },
          { en: "She has worked at the same company for ten years.", es: "La empresa como lugar de actividad." },
          { en: "We arrived at the airport two hours early.", es: "No: arrived to the airport." }
        ],
        ref: [CG("at-in-on-place", "At, on and in (place)"), CG("word-patterns-arrive-somewhere", "Word patterns: arrive")] }
    ],
    produce: {
      task: "Escribe 3 frases sobre tu semana sin un solo calco: una con la edad o agree, una con -ed / -ing y una con at/on/in.",
      checks: ["Be + edad o I agree", "-ed para cómo te sientes, -ing para lo que lo causa", "At / on / in bien elegidos"],
      model: "I completely agree with my colleague about the new schedule. On Tuesday I was really bored in a meeting that was far too long. I'm working from home on Fridays this month."
    },
    writeModel: "Hey Tom,\n\nHope you're doing well! Just a quick one: I'm putting together the agenda for Thursday's catch-up and wanted to check in with you first. Could you look over the figures before then? No rush — any time before Wednesday works.\n\nAlso, I've been thinking about your idea for the team day and I'm really excited about it. Let's go over the details when we meet.\n\nCheers,\n"
  };

  D.THEORY.u16 = {
    intro: "Unidad de repaso: los errores que más se repiten en todo el curso, uno al lado del otro. Si alguno te suena, vuelve a su unidad desde el Temario.",
    sections: [
      { title: "Tiempos verbales (unidades 1–3)",
        points: [
          "Algo que empezó y sigue: present perfect con for / since (I've worked here since 2020).",
          "Algo terminado con fecha: past simple (I joined in 2020).",
          "Futuro tras when, as soon as, before: present simple (when I get there).",
          "Plan ya decidido: going to o present continuous; decisión al hablar: 'll."
        ],
        examples: [
          { en: "I've lived here for six years.", es: "No: I live here for six years." },
          { en: "I'll call you as soon as I arrive.", es: "No: as soon as I will arrive." }
        ],
        ref: [CG("present-perfect-simple-i-have-worked", "Present perfect simple"), CG("when", "When")] },
      { title: "Hipótesis y deducción (unidades 6, 8 y 13)",
        points: [
          "Nunca will ni would en la parte del if: If I had time…, If we had known…",
          "Deducción: must (seguro que sí), can't (seguro que no), could have / must have / can't have + participio para el pasado.",
          "Condicional mixto: If I hadn't…, I wouldn't be… now."
        ],
        examples: [
          { en: "If we had checked it, we wouldn't have sent the wrong file.", es: "No: if we would have checked." },
          { en: "That can't be right.", es: "No: that mustn't be right." }
        ],
        ref: [CG("conditionals-if", "Conditionals: if"), CG("must", "Must")] },
      { title: "Patrones de verbos (unidades 9–11)",
        points: [
          "Suggest + -ing o that…; explain algo to alguien; tell + persona; say to + persona.",
          "Preposición + -ing; look forward to + -ing.",
          "Would rather / had better + infinitivo sin to."
        ],
        examples: [
          { en: "She suggested that I should apply.", es: "No: suggested me to apply." },
          { en: "I look forward to hearing from you.", es: "No: to hear." }
        ],
        ref: [CG("suggest", "Suggest"), CG("look-forward-to", "Look forward to")] },
      { title: "Calcos del español (unidades 5, 7, 14 y 15)",
        points: [
          "Incontables sin -s: information, advice, feedback, research.",
          "Sin the en lo general: Life is…, People think…",
          "Depend on, responsible for, attend (sin to), be + edad, I agree.",
          "On + días, in + meses y años, at + horas."
        ],
        examples: [
          { en: "Thanks for the information.", es: "No: informations." },
          { en: "Life in London is expensive.", es: "No: The life in London." }
        ],
        ref: [CG("nouns-countable-and-uncountable", "Nouns: countable and uncountable"), CG("a-an-and-the", "A/an and the")] }
    ],
    produce: {
      task: "Escribe 3 frases sobre tu inglés: una con present perfect, una con un condicional y una con un patrón de verbo de la unidad 9–11.",
      checks: ["Present perfect con for / since", "Un condicional sin will / would tras if", "Suggest / look forward to / would rather bien construidos"],
      model: "I've studied English with this programme since the summer. If I had started earlier, I would be more fluent now. I'm looking forward to using it more at work."
    },
    writeModel: "When I started this course, I could understand most meetings, but I often froze when I had to speak. Over the last few months, my English has changed a lot. I've learnt to use the present perfect without thinking, and I make far fewer mistakes with prepositions. Although I still hesitate sometimes, I can now give feedback, disagree politely and explain data clearly. If I hadn't practised three or four days a week, I wouldn't feel this confident now. From now on, I'm going to keep reviewing my mistakes, watch one talk a week in English and, most importantly, speak up in every meeting."
  };
})();
