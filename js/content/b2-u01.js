/* B2 sólido · Unidad 1 «Tu puesto y tu equipo» (piloto del temario de docs/academia/temario-b2.md).
 * Fichas de las 4 lecciones de gramática y ejercicios nuevos, todos con frases de trabajo.
 * Cada regla resume la página de English Grammar Today (Cambridge Dictionary) que enlaza,
 * leída en diciembre de 2026; los significados y niveles MCER de las palabras, su entrada
 * del Cambridge Dictionary (el nivel solo se pone si la entrada lo muestra).
 * Cada ficha enlaza también la lección de British Council LearnEnglish del mismo tema.
 * Frases originales: ningún ejemplo está copiado. Sin nombres de personas ni de ciudades. */
(function () {
  const CG = (page, name) => ({ src: `Cambridge Grammar · ${name}`, url: `https://dictionary.cambridge.org/grammar/british-grammar/${page}` });
  const CD = (word, name, level) => ({ src: `Cambridge Dictionary · ${name || word}`, url: `https://dictionary.cambridge.org/dictionary/english/${word}`, ...(level ? { level } : {}) });
  const BC = (page, name) => ({ src: `British Council · ${name}`, url: `https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/${page}` });
  const PPS = CG("present-perfect-simple-i-have-worked", "Present perfect simple (I have worked)");
  const PPC = CG("present-perfect-continuous-i-have-been-working", "Present perfect continuous (I have been working)");
  const PPSC = CG("present-perfect-simple-or-present-perfect-continuous", "Present perfect simple or present perfect continuous?");
  const FORSINCE = CG("for-or-since", "For or since?");
  const PSPP = CG("past-simple-or-present-perfect", "Past simple or present perfect?");
  const ALREADY = CG("already", "Already"), YET = CG("yet", "Yet"), STILL = CG("still", "Still"), JUST = CG("just", "Just");
  const STATE = CG("state-verbs", "Verbs: types (state verbs)");
  const D = window.E20_DATA;
  D.FICHAS = D.FICHAS || {};

  /* ---------------------------------------------------------------- Fichas
   * form: cómo se forma · uses: cuándo se usa, con ejemplos de trabajo · signals: palabras
   * que suelen acompañarlo · warn: el error típico · us: diferencia con el inglés americano. */
  D.FICHAS["b01.pp"] = {
    title: "Present perfect: del pasado a ahora",
    lead: "Lo usas cuando algo del pasado importa ahora: tu experiencia, algo que acaba de pasar o una situación que empezó y sigue. No dices cuándo pasó.",
    form: [["Afirmativa", "have / has + participio: We've hired twelve people."], ["Negativa", "haven't / hasn't + participio: She hasn't replied."], ["Pregunta", "Have / Has + sujeto + participio: Have you ever led a team?"]],
    uses: [
      { t: "Tu experiencia hasta hoy, sin decir cuándo (ever, never, before, so far).", ex: [{ en: "We've hired twelve people so far this year.", es: "Llevamos doce contrataciones en lo que va de año." }, { en: "Have you ever presented to the board?", es: "¿Has presentado alguna vez ante la dirección?" }] },
      { t: "Con un superlativo o «the first time».", ex: [{ en: "It's the best decision we've ever made.", es: "Es la mejor decisión que hemos tomado." }, { en: "It's the first time we've run a fully remote onboarding.", es: "Es la primera vez que hacemos una incorporación totalmente en remoto." }] },
      { t: "Algo muy reciente, sin hora concreta (just, recently).", ex: [{ en: "The client has just confirmed the meeting.", es: "El cliente acaba de confirmar la reunión." }] },
      { t: "Una situación que empezó en el pasado y sigue: for + periodo, since + punto de inicio. Pregunta: How long…?", ex: [{ en: "I've worked in this team for five years.", es: "Llevo cinco años en este equipo." }, { en: "The position has been open since March.", es: "El puesto está abierto desde marzo." }] }
    ],
    contrast: { t: "Si dices cuándo pasó (yesterday, last year, in March, two weeks ago), usa el past simple.", ex: [{ en: "We hired twelve people last year.", es: "Contratamos a doce personas el año pasado." }] },
    signals: ["ever", "never", "before", "so far", "just", "recently", "for", "since", "How long…?"],
    warn: { wrong: "I work here since 2020.", right: "I've worked here since 2020.", why: "Con for o since y algo que sigue, el presente es un calco del español («trabajo aquí desde…»). Y nunca «since three years»: con un periodo va for." },
    us: "En inglés americano se usa a menudo el past simple con already y yet: «Did you finish yet?» en lugar de «Have you finished yet?». Las dos formas son correctas, cada una en su variedad; aquí practicas la británica, que es la que explican Cambridge Grammar y British Council.",
    ref: [PPS, FORSINCE, PSPP], bc: BC("present-perfect", "Present perfect")
  };

  D.FICHAS["b01.ppsc"] = {
    title: "Present perfect continuous… ¿o simple?",
    lead: "El continuous (have been + -ing) pone el foco en la actividad y su duración; el simple, en lo terminado o en cuántas veces.",
    form: [["Afirmativa", "have / has been + -ing: I've been working on it all week."], ["Negativa", "haven't / hasn't been + -ing: We haven't been sleeping much."], ["Pregunta", "Have / Has + sujeto + been + -ing: How long have you been waiting?"]],
    uses: [
      { t: "Una actividad que empezó y sigue (a menudo con for, since o How long).", ex: [{ en: "I've been looking for a new role since September.", es: "Llevo buscando un puesto nuevo desde septiembre." }] },
      { t: "Una actividad reciente que explica lo que se ve ahora.", ex: [{ en: "Sorry about the mess — we've been preparing the training materials.", es: "Perdona el desorden: hemos estado preparando los materiales de formación." }] },
      { t: "Algo que se repite desde hace un tiempo hasta hoy.", ex: [{ en: "We've been getting a lot of requests for flexible hours lately.", es: "Últimamente nos están llegando muchas peticiones de horario flexible." }] }
    ],
    contrast: { t: "Simple = terminado o contado (cuántos). Continuous = actividad en curso. A veces valen los dos con el mismo significado (I've lived / I've been living here for years).", ex: [{ en: "I've written three reports this week.", es: "He escrito tres informes esta semana (terminados)." }, { en: "I've been writing the report all morning.", es: "Llevo toda la mañana con el informe (aún no está)." }] },
    signals: ["for", "since", "How long…?", "all day / all morning", "lately", "recently"],
    warn: { wrong: "They have been knowing each other for years.", right: "They have known each other for years.", why: "Verbos mentales (know, understand, believe, like) y de los sentidos (hear, taste) no suelen ir en continuo. Tampoco los verbos de un instante: start, stop, finish." },
    ref: [PPC, PPSC], bc: BC("present-perfect-simple-continuous", "Present perfect simple and continuous")
  };

  D.FICHAS["b01.adv"] = {
    title: "Just, yet, still, already",
    lead: "Cuatro palabras pequeñas que usas cada día para dar el estado de una tarea: si ya está, si aún no, o si acaba de pasar.",
    form: [["just", "Entre have y el participio: The client has just called."], ["already", "Entre have y el participio (o al final, con sorpresa): I've already sent it."], ["yet", "Al final, en negativas y preguntas: Has it arrived yet?"], ["still", "Antes de haven't / hasn't: We still haven't heard back."]],
    uses: [
      { t: "just = hace un momento.", ex: [{ en: "Your candidate has just arrived at reception.", es: "Tu candidata acaba de llegar a recepción." }] },
      { t: "already = ya está hecho, a menudo antes de lo esperado. No suele ir en negativas.", ex: [{ en: "Don't worry, I've already sent the minutes.", es: "Tranquilo, ya he enviado el acta." }] },
      { t: "yet = todavía no / ¿ya…? Lo esperas, pero no ha pasado. Al final de la frase.", ex: [{ en: "We haven't seen the final figures yet.", es: "Aún no hemos visto las cifras finales." }, { en: "Has the agenda gone out yet?", es: "¿Ha salido ya el orden del día?" }] },
      { t: "still = algo sigue (o sigue sin pasar, y molesta). Con negativa, va antes del auxiliar.", ex: [{ en: "We're still waiting for approval from Finance.", es: "Seguimos esperando la aprobación de Finanzas." }, { en: "We still haven't received the signed contract.", es: "Seguimos sin recibir el contrato firmado." }] }
    ],
    contrast: { t: "En reuniones formales: «have yet to» = todavía no (y tiene que pasar).", ex: [{ en: "The budget has yet to be approved.", es: "El presupuesto aún está pendiente de aprobación." }] },
    signals: ["just", "already", "yet", "still", "have yet to"],
    warn: { wrong: "I've sent already the invitation.", right: "I've already sent the invitation.", why: "Already no va entre el verbo y su objeto. Y yet no sirve para algo que ya ha pasado: «She's booked the room already», no «yet»." },
    us: "En inglés americano es frecuente el past simple con already y yet: «Did you send it already?».",
    ref: [JUST, ALREADY, YET, STILL, PPS], bc: BC("present-perfect-just-yet-still-already", "Present perfect: just, yet, still and already")
  };

  D.FICHAS["b01.stat"] = {
    title: "Verbos de estado",
    lead: "Algunos verbos describen un estado, no una acción: casi nunca van en forma continua (-ing). Otros cambian de significado según los uses como estado o como acción.",
    form: [["Estado (simple)", "know, own, believe, understand, like, hear"], ["Doble uso", "have, see, be, look, come from"]],
    uses: [
      { t: "Estado → forma simple, aunque hables de ahora.", ex: [{ en: "Who owns this process?", es: "¿Quién es responsable de este proceso?" }, { en: "I don't understand why the numbers have dropped.", es: "No entiendo por qué han bajado las cifras." }] },
      { t: "have: tener (estado) / hacer, celebrar (acción).", ex: [{ en: "Our department has two open positions.", es: "Nuestro departamento tiene dos puestos abiertos." }, { en: "We're having a meeting right now — can I call you back?", es: "Estamos en una reunión; ¿te llamo luego?" }] },
      { t: "see: entender (estado) / reunirse con alguien (acción).", ex: [{ en: "I see what you mean.", es: "Entiendo lo que quieres decir." }, { en: "I'm seeing the HR director tomorrow.", es: "Mañana me reúno con la directora de RR. HH." }] },
      { t: "be: cómo es alguien (estado) / cómo se está comportando ahora (acción).", ex: [{ en: "He's very patient. — He's being very difficult today.", es: "Es muy paciente. / Hoy está muy difícil." }] }
    ],
    contrast: { t: "En el habla informal oirás a veces «I'm loving it» o «I'm not liking this»: es para algo pasajero y no lo verás en los libros de gramática tradicionales.", ex: [] },
    signals: ["know", "own", "believe", "understand", "have (= tener)", "see (= entender)"],
    warn: { wrong: "We are knowing the problem since Friday.", right: "We've known about the problem since Friday.", why: "Know es un verbo de estado (nunca -ing) y, con since, va en present perfect." },
    ref: [STATE, PPSC], bc: BC("stative-verbs", "Stative verbs")
  };

  /* ---------------------------------------------------------------- Ejercicios */
  D.addBatch("b2-u01", {
    grammar: [
      /* Lección 1 · Present perfect */
      { id: "G-173", domain: "people", topic: "Present perfect", level: "b2", ref: [PPS],
        sentence: "We ___ twelve people so far this year.", answer: "have hired", options: ["have hired", "hire", "had hired", "are hiring"],
        rule: "So far (= hasta ahora) mira del pasado al presente: present perfect." },
      { id: "G-174", domain: "people", topic: "Present perfect: experiencias", level: "b2", ref: [PPS],
        sentence: "Have you ever ___ a team before?", answer: "led", options: ["led", "lead", "leaded", "leading"],
        rule: "Experiencia con ever: have + participio. Lead es irregular: lead – led – led." },
      { id: "G-175", domain: "people", topic: "Present perfect: experiencias", level: "b2", ref: [PPS],
        sentence: "This is the most complex project I ___ on.", answer: "have ever worked", options: ["have ever worked", "am ever working", "has ever worked", "was ever working"],
        rule: "Superlativo (the most…, the best…) + present perfect con ever." },
      { id: "G-176", domain: "people", topic: "Present perfect + for/since", level: "b2", ref: [PPS, FORSINCE],
        sentence: "I ___ my manager since Monday — she's on leave.", answer: "haven't seen", options: ["haven't seen", "don't see", "didn't see", "wasn't seeing"],
        rule: "Since + punto de inicio y la situación sigue hasta ahora: present perfect." },
      { id: "G-177", domain: "people", topic: "Present perfect + for/since", level: "b2", ref: [PPS],
        sentence: "How long ___ in the finance team? Do you still like it?", answer: "have you been", options: ["have you been", "are you", "do you be", "did you be"],
        rule: "How long…? sobre algo que sigue: present perfect. «How long are you…?» es un calco de «¿cuánto llevas…?»." },
      { id: "G-178", domain: "people", topic: "Present perfect", level: "b2", ref: [PSPP],
        sentence: "We ___ the new HR system in March.", answer: "launched", options: ["launched", "have launched", "have been launching", "are launching"],
        rule: "Cuando dices cuándo (in March, last year, yesterday), va past simple, no present perfect." },
      { id: "G-179", domain: "people", topic: "Present perfect + for/since", level: "b2", ref: [PPS, FORSINCE],
        sentence: "She ___ in HR for six years, and she still loves it.", answer: "has worked", options: ["has worked", "works", "worked", "is working"],
        rule: "For + periodo hasta hoy (y sigue: still loves it): present perfect. «Worked» daría a entender que ya no trabaja allí." },
      { id: "G-180", domain: "people", topic: "Present perfect + for/since", level: "b2", ref: [FORSINCE],
        sentence: "We've had three new starters ___ the beginning of the month.", answer: "since", options: ["since", "for", "from", "during"],
        rule: "Since + el momento en que empezó (the beginning of the month); for + un periodo." },
      { id: "G-181", domain: "people", topic: "Present perfect + for/since", level: "b2", ref: [FORSINCE],
        sentence: "The position has been open ___ almost two months.", answer: "for", options: ["for", "since", "during", "from"],
        rule: "For + periodo (two months, ages, a long time). Nunca «since two months»." },
      { id: "G-182", domain: "people", topic: "Present perfect", level: "b2", ref: [PSPP],
        sentence: "I ___ the report yesterday, but nobody has read it yet.", answer: "finished", options: ["finished", "have finished", "have been finishing", "had been finishing"],
        rule: "Yesterday es un momento terminado: past simple. La segunda parte (nobody has read it yet) sí llega hasta ahora." },
      { id: "G-183", domain: "people", topic: "Present perfect: experiencias", level: "b2", ref: [PPS],
        sentence: "It's the first time we ___ a fully remote onboarding.", answer: "have run", options: ["have run", "run", "ran", "had run"],
        rule: "It's the first time… + present perfect." },

      /* Lección 3 · Present perfect continuous */
      { id: "G-184", domain: "people", topic: "Present perfect continuous", level: "b2", ref: [PPSC],
        sentence: "I ___ on the budget all morning, and I still haven't finished.", answer: "have been working", options: ["have been working", "have worked", "am working", "worked"],
        rule: "Actividad que sigue (still haven't finished) y su duración (all morning): present perfect continuous." },
      { id: "G-185", domain: "people", topic: "Present perfect continuous", level: "b2", ref: [PPC],
        sentence: "How long ___ for a new job? — Since September. I've had two interviews so far.", answer: "have you been looking", options: ["have you been looking", "are you looking", "do you look", "were you looking"],
        rule: "How long…? sobre una actividad que sigue: present perfect continuous." },
      { id: "G-186", domain: "people", topic: "PP simple o continuous", level: "b2", ref: [PPSC],
        sentence: "I ___ three reports this week, so I can take Friday afternoon off.", answer: "have written", options: ["have written", "have been writing", "write", "am writing"],
        rule: "Cuando cuentas cuántos (three reports) y están terminados: present perfect simple." },
      { id: "G-187", domain: "people", topic: "Present perfect continuous", level: "b2", ref: [PPC],
        sentence: "The meeting room is a mess because we ___ the training materials all afternoon.", answer: "have been preparing", options: ["have been preparing", "prepare", "are preparing", "had been prepared"],
        rule: "Actividad reciente que explica lo que se ve ahora (a mess), con su duración: continuous." },
      { id: "G-188", domain: "people", topic: "PP simple o continuous", level: "b2", ref: [PPSC],
        sentence: "They ___ each other since they joined the company on the same day.", answer: "have known", options: ["have known", "have been knowing", "know", "are knowing"],
        rule: "Know es un verbo mental: no va en continuo. Con since: have known." },
      { id: "G-189", domain: "people", topic: "PP simple o continuous", level: "b2", ref: [PPSC],
        sentence: "Has the webinar ___ yet? I can't hear anything.", answer: "started", options: ["started", "been starting", "starting", "start"],
        rule: "Start, stop y finish pasan en un instante: no van en present perfect continuous." },
      { id: "G-190", domain: "people", topic: "Present perfect continuous", level: "b2", ref: [PPSC],
        sentence: "I ___ about changing teams for a while, but I haven't decided yet.", answer: "have been thinking", options: ["have been thinking", "have thought", "think", "thought"],
        rule: "Continuous: lo sigues pensando. «I've thought about it» sugiere que ya no le das vueltas." },
      { id: "G-191", domain: "people", topic: "PP simple o continuous", level: "b2", ref: [PPSC, FORSINCE],
        sentence: "She ___ forty candidates since Monday.", answer: "has interviewed", options: ["has interviewed", "has been interviewing", "interviews", "interviewed"],
        rule: "Un número de cosas terminadas (forty candidates): simple. Con since, present perfect." },
      { id: "G-192", domain: "people", topic: "Present perfect continuous", level: "b2", ref: [PPC],
        sentence: "Lately we ___ a lot of requests for flexible hours.", answer: "have been getting", options: ["have been getting", "get", "had got", "were getting"],
        rule: "Algo que se repite desde hace un tiempo hasta ahora (lately): present perfect continuous." },
      { id: "G-193", domain: "people", topic: "Present perfect continuous", level: "b2", ref: [PPC],
        sentence: "Sorry I'm late. ___ long?", answer: "Have you been waiting", options: ["Have you been waiting", "Are you waiting", "Do you wait", "Had you waited"],
        rule: "Una espera que dura hasta ahora: Have you been waiting (long)?" },

      /* Lección 5 · just, yet, still, already */
      { id: "G-194", domain: "people", topic: "Just, yet, still, already", level: "b2", ref: [YET],
        sentence: "I haven't seen the final figures ___.", answer: "yet", options: ["yet", "already", "just", "ever"],
        rule: "Yet, al final de una negativa: aún no ha pasado, pero lo esperas." },
      { id: "G-195", domain: "people", topic: "Just, yet, still, already", level: "b2", ref: [STILL],
        sentence: "We ___ haven't received the signed contract, and it's been two weeks.", answer: "still", options: ["still", "yet", "already", "just"],
        rule: "Still antes de haven't: sigue sin pasar y te molesta o sorprende." },
      { id: "G-196", domain: "people", topic: "Just, yet, still, already", level: "b2", ref: [ALREADY],
        sentence: "Don't worry about the minutes — I've ___ sent them to everyone.", answer: "already", options: ["already", "yet", "still", "ever"],
        rule: "Already: ya está hecho (antes de lo que esperaban). Va entre have y el participio." },
      { id: "G-197", domain: "people", topic: "Just, yet, still, already", level: "b2", ref: [JUST],
        sentence: "The client has ___ called. She wants to move the meeting to three.", answer: "just", options: ["just", "yet", "still", "ever"],
        rule: "Just + present perfect: hace un momento." },
      { id: "G-198", domain: "people", topic: "Just, yet, still, already", level: "b2", ref: [ALREADY],
        sentence: "She ___ the slides, so we can start.", answer: "has already prepared", options: ["has already prepared", "has prepared already", "has yet prepared", "has still prepared"],
        rule: "Already va entre has y el participio. Nunca entre el verbo y su objeto («has prepared already the slides»)." },
      { id: "G-199", domain: "people", topic: "Just, yet, still, already", level: "b2", ref: [YET],
        sentence: "Is the new starter here ___? — Yes, she arrived ten minutes ago.", answer: "yet", options: ["yet", "still", "just", "ever"],
        rule: "Yet en una pregunta: esperas que pase y preguntas si ya ha pasado." },
      { id: "G-200", domain: "people", topic: "Just, yet, still, already", level: "b2", ref: [STILL],
        sentence: "We're ___ waiting for approval from Finance.", answer: "still", options: ["still", "yet", "already", "ever"],
        rule: "Still: algo sigue. Va después de be (we're still…)." },
      { id: "G-201", domain: "people", topic: "Just, yet, still, already", level: "b2", ref: [YET],
        sentence: "Haven't you finished the survey analysis ___? It was due on Monday.", answer: "yet", options: ["yet", "still", "ever", "just"],
        rule: "Pregunta negativa con yet: esperabas que ya estuviera hecho." },
      { id: "G-202", domain: "people", topic: "Just, yet, still, already", level: "b2", ref: [YET],
        sentence: "The cost of the new tool has ___ to be decided.", answer: "yet", options: ["yet", "still", "already", "just"],
        rule: "Have yet to (formal) = todavía no ha pasado, pero tiene que pasar." },

      /* Lección 6 · Verbos de estado */
      { id: "G-203", domain: "people", topic: "Verbos de estado", level: "b2", ref: [STATE],
        sentence: "We ___ a meeting with the regional team right now. Can I call you back?", answer: "are having", options: ["are having", "have", "have had", "had"],
        rule: "Have a meeting es una acción (celebrar), así que admite el continuo: we're having a meeting." },
      { id: "G-204", domain: "people", topic: "Verbos de estado", level: "b2", ref: [STATE],
        sentence: "Our department ___ two open positions at the moment.", answer: "has", options: ["has", "is having", "has been having", "having"],
        rule: "Have = tener (posesión) es un estado: forma simple, aunque digas at the moment." },
      { id: "G-205", domain: "people", topic: "Verbos de estado", level: "b2", ref: [STATE],
        sentence: "Who ___ this process? I need to ask them a question.", answer: "owns", options: ["owns", "is owning", "has been owning", "own"],
        rule: "Own es un verbo de estado: forma simple. En el trabajo, own a process = ser responsable de él." },
      { id: "G-206", domain: "people", topic: "Verbos de estado", level: "b2", ref: [STATE],
        sentence: "I ___ what you mean, but I think we need more data.", answer: "see", options: ["see", "am seeing", "have been seeing", "seeing"],
        rule: "See = entender es un estado: I see what you mean." },
      { id: "G-207", domain: "people", topic: "Verbos de estado", level: "b2", ref: [STATE],
        sentence: "I ___ the HR director tomorrow to discuss the results.", answer: "am seeing", options: ["am seeing", "see", "have seen", "seeing"],
        rule: "See = reunirse con alguien es una acción: admite el continuo (aquí, un plan ya acordado)." },
      { id: "G-208", domain: "people", topic: "Verbos de estado", level: "b2", ref: [STATE, PPSC],
        sentence: "I ___ why the numbers have dropped. Can you explain it again?", answer: "don't understand", options: ["don't understand", "am not understanding", "haven't been understanding", "not understand"],
        rule: "Understand es un verbo mental: normalmente en forma simple." },
      { id: "G-209", domain: "people", topic: "Verbos de estado", level: "b2", ref: [STATE, PPSC],
        sentence: "Most managers ___ the new policy is fair.", answer: "believe", options: ["believe", "are believing", "have been believing", "believes"],
        rule: "Believe es un verbo mental: forma simple. Sujeto plural (most managers): believe." },
      { id: "G-210", domain: "people", topic: "Verbos de estado", level: "b2", ref: [STATE, PPS],
        sentence: "The company ___ the building since 2015.", answer: "has owned", options: ["has owned", "has been owning", "owns", "is owning"],
        rule: "Own no va en continuo; con since, present perfect simple: has owned." }
    ],

    errorSpot: [
      { id: "ES-064", domain: "people", topic: "Present perfect + for/since", level: "b2", ref: [PPS, FORSINCE],
        sentence: "I work here since 2020.", wrong: "work", fix: "have worked",
        why: "Since + situación que sigue: present perfect (I have worked here since 2020)." },
      { id: "ES-065", domain: "people", topic: "Present perfect + for/since", level: "b2", ref: [FORSINCE],
        sentence: "We have been in this office since three years.", wrong: "since", fix: "for",
        why: "Three years es un periodo: for. Since va con un punto de inicio (since 2022)." },
      { id: "ES-066", domain: "people", topic: "Present perfect", level: "b2", ref: [PSPP],
        sentence: "We have hired twelve people last year.", wrong: "have", fix: "",
        why: "Last year es un tiempo terminado: past simple (We hired…), sin have." },
      { id: "ES-067", domain: "people", topic: "Present perfect continuous", level: "b2", ref: [PPC],
        sentence: "I am working on this project since January.", wrong: "am", fix: "have been",
        why: "Actividad que empezó en enero y sigue: I have been working… El presente con since es un calco del español." },
      { id: "ES-068", domain: "people", topic: "Just, yet, still, already", level: "b2", ref: [YET],
        sentence: "She's booked the meeting room yet.", wrong: "yet", fix: "already",
        why: "Yet no se usa para algo que ya ha pasado: She's booked it already (o She's already booked it)." }
    ],

    wordOrder: [
      { id: "WO-041", domain: "people", topic: "Present perfect + for/since", level: "b2", ref: [PPS],
        sentence: "How long have you worked in this team?", es: "¿Cuánto tiempo llevas en este equipo?",
        why: "How long + have + sujeto + participio." },
      { id: "WO-042", domain: "people", topic: "Present perfect: experiencias", level: "b2", ref: [PPS],
        sentence: "It's the best decision we have ever made.", es: "Es la mejor decisión que hemos tomado nunca.",
        why: "Superlativo + present perfect con ever (entre have y el participio)." },
      { id: "WO-043", domain: "people", topic: "Present perfect continuous", level: "b2", ref: [PPC],
        sentence: "How long have you been working on this project?", es: "¿Cuánto tiempo llevas con este proyecto?",
        why: "How long + have + sujeto + been + -ing." },
      { id: "WO-044", domain: "people", topic: "Present perfect continuous", level: "b2", ref: [PPSC],
        sentence: "I've been thinking about changing teams.", es: "Llevo un tiempo pensando en cambiar de equipo.",
        why: "Have been + -ing; tras about, el verbo va en -ing (changing)." },
      { id: "WO-045", domain: "people", topic: "Just, yet, still, already", level: "b2", ref: [ALREADY],
        sentence: "I've already sent the agenda to everyone.", es: "Ya he enviado el orden del día a todos.",
        why: "Already entre have y el participio, nunca entre el verbo y el objeto." },
      { id: "WO-046", domain: "people", topic: "Just, yet, still, already", level: "b2", ref: [STILL],
        sentence: "We still haven't received the signed contract.", es: "Seguimos sin recibir el contrato firmado.",
        why: "En negativa, still va antes del auxiliar (still haven't)." },
      { id: "WO-047", domain: "people", topic: "Just, yet, still, already", level: "b2", ref: [JUST],
        sentence: "The client has just confirmed the meeting.", es: "El cliente acaba de confirmar la reunión.",
        why: "Just entre has y el participio." },
      { id: "WO-048", domain: "people", topic: "Verbos de estado", level: "b2", ref: [STATE],
        sentence: "Who owns the data in this report?", es: "¿Quién es responsable de los datos de este informe?",
        why: "Own es un verbo de estado: forma simple (owns)." }
    ],

    everydayVocab: [
      { id: "EV-041", term: "deadline", gloss: "plazo límite", domain: "people", type: "word", level: "b2", ref: [CD("deadline", "deadline", "B2")],
        sentence: "The ___ for the budget proposal is Friday at noon.", answer: "deadline", options: ["deadline", "timeline", "due", "limit"],
        meaningEs: "Fecha o plazo límite para entregar algo.", example: "We're working to a very tight deadline." },
      { id: "EV-042", term: "workload", gloss: "carga de trabajo", domain: "people", type: "word", level: "b2", ref: [CD("workload")],
        sentence: "My ___ has doubled since two colleagues left.", answer: "workload", options: ["workload", "workforce", "job", "homework"],
        meaningEs: "Carga de trabajo: lo que te toca hacer en un periodo.", example: "Can we talk about my workload? I can't take on another project." },
      { id: "EV-043", term: "role", gloss: "puesto, función", domain: "people", type: "word", level: "b2", ref: [CD("role", "role", "B2")],
        sentence: "In my current ___, I support managers with people data.", answer: "role", options: ["role", "paper", "charge", "part"],
        meaningEs: "Puesto o función dentro de un equipo u organización. «Paper» es un falso amigo de «papel»." , example: "She's moving into a new role in the analytics team." },
      { id: "EV-044", term: "be responsible for", gloss: "ser responsable de", domain: "people", type: "collocation", level: "b2", ref: [CD("responsible")],
        sentence: "Who is ___ for approving overtime in your team?", answer: "responsible", options: ["responsible", "in charge", "charged", "competent"],
        meaningEs: "Be responsible for: ser responsable de algo (tener el control y la obligación de ocuparse). Ojo: in charge OF.", example: "I'm responsible for the monthly headcount report." },
      { id: "EV-045", term: "report to", gloss: "depender de (un jefe)", domain: "people", type: "collocation", level: "b2", ref: [CD("report-to", "report to")],
        sentence: "I ___ directly to the HR director.", answer: "report", options: ["report", "depend", "inform", "respond"],
        meaningEs: "Report to someone: ser su subordinado; esa persona te asigna tareas y las revisa («dependo de…»).", example: "Who do you report to?" },
      { id: "EV-046", term: "line manager", gloss: "jefe directo", domain: "people", type: "collocation", level: "b2", ref: [CD("line-manager", "line manager")],
        sentence: "If you need a day off, ask your ___ manager first.", answer: "line", options: ["line", "row", "front", "chain"],
        meaningEs: "Line manager: tu jefe directo, un nivel por encima de ti. Según Cambridge se usa sobre todo en Reino Unido.", example: "I have a one-to-one with my line manager every two weeks." },
      { id: "EV-047", term: "deal with", gloss: "ocuparse de (resolver)", domain: "people", type: "phrasal", level: "b2", ref: [CD("deal-with", "deal with")],
        sentence: "I spend most mornings ___ with emails from employees.", answer: "dealing", options: ["dealing", "treating", "making", "doing"],
        meaningEs: "Deal with: ocuparse de algo o de alguien para resolverlo. «Treat» no significa «tratar un tema»." , example: "Who's dealing with the payroll issue?" },
      { id: "EV-048", term: "stakeholders", gloss: "partes implicadas", domain: "people", type: "word", level: "b2", ref: [CD("stakeholder")],
        sentence: "Before we change the policy, we need to consult all the ___: managers, employees and the works council.", answer: "stakeholders", options: ["stakeholders", "shareholders", "partners", "interesteds"],
        meaningEs: "Stakeholders: las personas o grupos implicados en algo y con interés en el resultado (empleados, clientes…). Shareholders = accionistas.", example: "We'll share the draft with the key stakeholders next week." },
      { id: "EV-049", term: "headcount", gloss: "plantilla (en número)", domain: "people", type: "word", level: "b2", ref: [CD("headcount")],
        sentence: "Our ___ has grown from 80 to 120 employees in two years.", answer: "headcount", options: ["headcount", "head number", "personnel number", "heads"],
        meaningEs: "Headcount: número de empleados de una organización (la plantilla, en número).", example: "We can't add headcount until next year." },
      { id: "EV-050", term: "overtime", gloss: "horas extra", domain: "people", type: "word", level: "b2", ref: [CD("overtime", "overtime", "B2")],
        sentence: "Nobody wants to work ___ during the holidays.", answer: "overtime", options: ["overtime", "overhours", "extratime", "overwork"],
        meaningEs: "Overtime: horas extra (y lo que se cobra por ellas).", example: "Overtime has to be approved by your line manager." },
      { id: "EV-051", term: "task", gloss: "tarea", domain: "people", type: "word", level: "b2", ref: [CD("task", "task", "B2")],
        sentence: "My first ___ every morning is to check the recruitment dashboard.", answer: "task", options: ["task", "homework", "work", "labour"],
        meaningEs: "Task: una tarea concreta. Homework es solo de clase; work no se cuenta (a work ✗).", example: "I'll split the task between the three of us." },
      { id: "EV-052", term: "handle", gloss: "gestionar", domain: "people", type: "word", level: "b2", ref: [CD("handle", "handle", "B2")],
        sentence: "Can you ___ the new starters' paperwork while I'm on holiday?", answer: "handle", options: ["handle", "drive", "carry", "bring"],
        meaningEs: "Handle: encargarse de algo, gestionarlo (= deal with, be in charge of).", example: "Don't worry, I'll handle it." }
    ],

    conversation: [
      { id: "CV-045", domain: "people", fn: "present", level: "b2", ref: [PPS, CD("mainly", "mainly", "B1")],
        situation: "Primera reunión con un equipo nuevo. Te piden que te presentes en una frase.",
        answer: "Hi everyone, I'm part of the People Analytics team — I mainly work on workforce data and reporting.",
        distractors: ["Hello, I am working in the department of People Analytics since two years.", "Hi, I'm the person of the data in People."],
        note: "I'm part of… + I mainly work on…: presentación corta y clara. «I am working … since» es un calco: con since va present perfect." },
      { id: "CV-046", domain: "people", fn: "follow", level: "b2", ref: [CD("find"), PPS],
        situation: "Alguien de otro equipo te cuenta que se incorporó hace un mes. Quieres seguir la conversación.",
        answer: "Oh, welcome! How are you finding it so far?",
        distractors: ["Oh, welcome! How do you find it until now?", "Oh, welcome! Is it being good?"],
        note: "How are you finding…? = ¿qué tal te va con…? (find: pensar o sentir algo sobre alguien o algo, según Cambridge). So far = hasta ahora; «until now» no encaja en esta pregunta." },
      { id: "CV-047", domain: "people", fn: "smalltalk", level: "b2", ref: [FORSINCE],
        situation: "Antes de empezar la videollamada te preguntan cuánto llevas en la empresa (unos tres años).",
        answer: "About three years now — I joined just before the restructure.",
        distractors: ["I am in the company since three years.", "Three years ago."],
        note: "«Since three years» es un calco: con un periodo va for (o «about three years now»). «Three years ago» responde a cuándo, no a cuánto tiempo." },
      { id: "CV-048", domain: "people", fn: "present", level: "b2", ref: [PPSC, YET],
        situation: "En la reunión semanal te preguntan cómo va el informe. Has hecho la parte de datos, pero no el resumen.",
        answer: "I've been working on it all week. I've finished the data part, but I haven't written the summary yet.",
        distractors: ["I am working on it since Monday and I didn't finish still.", "I worked on it and it's not finished yet the summary."],
        note: "Continuous para la actividad (I've been working on it), simple para lo terminado (I've finished) y yet al final de la negativa." },
      { id: "CV-049", domain: "people", fn: "clarify", level: "b2", ref: [CD("clarify", "clarify", "C1")],
        situation: "En la reunión alguien dice que tu equipo «owns» un proceso y no sabes si significa que sois responsables de todo.",
        answer: "Sorry, could I clarify something? Does that mean our team is responsible for the whole process, or only the reporting?",
        distractors: ["What means own?", "Sorry, I don't understand nothing."],
        note: "Pedir aclaración + pregunta cerrada con dos opciones: aclaras sin frenar la reunión. «What means…?» tiene el orden mal: What does … mean?" }
    ]
  });
})();
