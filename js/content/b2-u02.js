/* B2 sólido · Unidad 2 «Contar una incidencia» (temario de docs/academia/temario-b2.md).
 * Fichas de past perfect y past ability, y ejercicios nuevos con incidencias de varias áreas:
 * sistemas (una caída, un error de software), proyectos (un retraso), finanzas (una factura,
 * un sobrecoste) y clientes (una queja), además de personas y datos.
 * Reglas resumidas de English Grammar Today (Cambridge Dictionary) y de British Council
 * LearnEnglish, leídas en diciembre de 2026; significados, marcas (US, UK) y niveles MCER de
 * cada palabra, de su entrada del Cambridge Dictionary (el nivel solo se pone si la entrada lo
 * muestra). Frases originales: ningún ejemplo está copiado. Sin nombres de personas ni de ciudades. */
(function () {
  const CG = (page, name) => ({ src: `Cambridge Grammar · ${name}`, url: `https://dictionary.cambridge.org/grammar/british-grammar/${page}` });
  const CD = (word, name, level) => ({ src: `Cambridge Dictionary · ${name || word}`, url: `https://dictionary.cambridge.org/dictionary/english/${word}`, ...(level ? { level } : {}) });
  const BC = (page, name) => ({ src: `British Council · ${name}`, url: `https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/${page}` });
  const PPF = CG("past-perfect-simple-i-had-worked", "Past perfect simple (I had worked)");
  const PPFC = CG("past-perfect-continuous-i-had-been-working", "Past perfect continuous (I had been working)");
  const PFPS = CG("past-perfect-simple-or-past-simple", "Past perfect simple or past simple?");
  const COULD = CG("could", "Could");
  const ABLE = CG("be-able-to", "Be expressions (be able to, be due to)");
  const D = window.E20_DATA;
  D.FICHAS = D.FICHAS || {};

  /* ---------------------------------------------------------------- Fichas */
  D.FICHAS["b02.pp"] = {
    title: "Past perfect: lo que ya había pasado",
    lead: "Cuando cuentas una incidencia, el past perfect marca qué pasó antes. El past simple cuenta la historia; had + participio da un paso atrás.",
    form: [["Afirmativa", "had + participio: The system had crashed."], ["Negativa", "hadn't + participio: We hadn't tested the update."], ["Pregunta", "Had + sujeto + participio: Had anyone noticed the error?"], ["Continuous", "had been + -ing: They had been working on it all night."]],
    uses: [
      { t: "Lo que ocurrió antes de otro momento del pasado. La acción posterior va en past simple.", ex: [{ en: "When I logged in, the system had already crashed.", es: "Cuando entré, el sistema ya se había caído." }, { en: "The client had paid the invoice before we noticed the mistake.", es: "El cliente había pagado la factura antes de que viéramos el error." }] },
      { t: "Lo que no había pasado todavía en ese momento (hadn't … yet, before).", ex: [{ en: "We launched the update before we had tested it properly.", es: "Lanzamos la actualización antes de haberla probado bien." }] },
      { t: "Hasta un momento del pasado, con by the time, by + fecha, already, just, never.", ex: [{ en: "By Friday, we had fixed most of the bugs.", es: "Para el viernes ya habíamos arreglado la mayoría de los errores." }, { en: "I had never seen an outage like that before.", es: "Nunca había visto una caída así." }] },
      { t: "Had been + -ing: una actividad que duraba hasta ese momento del pasado, o cuyo efecto se notaba entonces.", ex: [{ en: "The team was exhausted because they had been working on the fix all night.", es: "El equipo estaba agotado porque llevaba toda la noche con el arreglo." }] }
    ],
    contrast: { t: "Si las dos cosas pasaron a la vez, o una justo después de la otra, basta el past simple. El past perfect solo hace falta para dejar claro qué fue antes.", ex: [{ en: "When the server went down, everyone stopped working.", es: "Cuando se cayó el servidor, todo el mundo dejó de trabajar (a la vez)." }, { en: "When the server went down, the backup had already finished.", es: "Cuando se cayó el servidor, la copia ya había terminado (antes)." }] },
    signals: ["already", "just", "never … before", "by the time", "by + fecha", "before", "when", "after"],
    warn: { wrong: "When I arrived, the meeting has already started.", right: "When I arrived, the meeting had already started.", why: "Dentro de una historia en pasado, lo anterior va con had, no con have. Have + participio mira desde ahora; had + participio, desde un momento del pasado." },
    ref: [PPF, PFPS, PPFC], bc: BC("past-perfect", "Past perfect")
  };

  D.FICHAS["b02.abil"] = {
    title: "Could, was able to, managed to",
    lead: "Para decir lo que pudiste hacer cuando surgió el problema, en inglés importa si hablas de una capacidad general o de algo que conseguiste una vez.",
    form: [["Capacidad general", "could / couldn't + infinitivo: I could read SQL before I joined."], ["Una vez, con éxito", "was / were able to · managed to + infinitivo: We managed to restore the data."], ["Una vez, sin éxito", "couldn't · wasn't able to · didn't manage to: We couldn't reach the supplier."]],
    uses: [
      { t: "Lo que sabías o podías hacer en general en el pasado: could.", ex: [{ en: "In my old job, I could approve expenses up to a certain amount.", es: "En mi antiguo trabajo podía aprobar gastos hasta cierta cantidad." }] },
      { t: "Algo concreto que conseguiste en una ocasión: was / were able to o managed to, no could. Managed to añade que costó.", ex: [{ en: "After two hours, we were able to restore the service.", es: "Tras dos horas, pudimos restablecer el servicio." }, { en: "We managed to send the payslips on time, despite the outage.", es: "Conseguimos enviar las nóminas a tiempo, a pesar de la caída." }] },
      { t: "En negativa, para una ocasión concreta valen las tres: couldn't, wasn't able to (más formal) o didn't manage to.", ex: [{ en: "We couldn't find the root of the problem that day.", es: "Ese día no pudimos encontrar el origen del problema." }, { en: "The supplier wasn't able to deliver before the deadline.", es: "El proveedor no pudo entregar antes de la fecha límite." }] }
    ],
    contrast: { t: "«Pude» en español sirve para todo; en inglés, para un logro concreto, could suena raro.", ex: [{ en: "We were able to fix the bug before the release.", es: "Pudimos arreglar el error antes del lanzamiento (lo conseguimos)." }, { en: "Back then, I could fix most bugs on my own.", es: "Entonces sabía arreglar casi todos los errores yo solo (en general)." }] },
    signals: ["in the end", "after + periodo", "finally", "despite", "on that day", "back then", "when I was…"],
    warn: { wrong: "Luckily, we could recover all the files yesterday.", right: "Luckily, we managed to recover all the files yesterday.", why: "Ayer, una vez, con éxito: was able to o managed to. Could en afirmativa es para capacidades generales." },
    ref: [COULD, ABLE], bc: BC("past-ability", "Past ability")
  };

  D.addBatch("b2-u02", {
    /* ---------------------------------------------------------------- Gramática */
    grammar: [
      // Past perfect
      { id: "G-211", domain: "operations", topic: "Past perfect", level: "b2", ref: [PPF],
        sentence: "When the IT team arrived, the system ___ for over an hour.", answer: "had been down", options: ["had been down", "has been down", "is down", "was being down"],
        rule: "Duraba hasta un momento del pasado (cuando llegaron): had been." },
      { id: "G-212", domain: "finance", topic: "Past perfect", level: "b2", ref: [PFPS],
        sentence: "We realised that the client ___ the invoice twice.", answer: "had paid", options: ["had paid", "pays", "had pay", "is paid"],
        rule: "Pagó antes de que nos diéramos cuenta: lo anterior va en past perfect." },
      { id: "G-213", domain: "operations", topic: "Past perfect", level: "b2", ref: [PPF],
        sentence: "By the time we noticed the error, it ___ more than two hundred records.", answer: "had affected", options: ["had affected", "has affected", "affects", "was affecting to"],
        rule: "By the time + past simple: lo que ya había pasado hasta ese momento va con had." },
      { id: "G-214", domain: "data", topic: "Past perfect", level: "b2", ref: [PPF],
        sentence: "The report was wrong because someone ___ the old data file.", answer: "had uploaded", options: ["had uploaded", "has uploaded", "uploads", "had upload"],
        rule: "La causa ocurrió antes del resultado en pasado: had + participio (uploaded, no upload)." },
      { id: "G-215", domain: "operations", topic: "Past perfect", level: "b2", ref: [PPF],
        sentence: "We launched the update before we ___ it properly.", answer: "had tested", options: ["had tested", "have tested", "test", "were testing"],
        rule: "Before + past perfect: algo que no se había hecho (o no del todo) cuando ocurrió lo otro." },
      { id: "G-216", domain: "stakeholders", topic: "Past perfect", level: "b2", ref: [PPF],
        sentence: "I ___ such an angry customer before that call.", answer: "had never spoken to", options: ["had never spoken to", "have never spoken to", "had never speak to", "am never speaking to"],
        rule: "Never … before + un momento del pasado (esa llamada): had never + participio." },
      { id: "G-217", domain: "people", topic: "Past perfect", level: "b2", ref: [PFPS],
        sentence: "When HR checked the payroll, the payments ___.", answer: "had already gone out", options: ["had already gone out", "have already gone out", "already go out", "had already go out"],
        rule: "Already + un momento del pasado: had already + participio." },
      { id: "G-218", domain: "operations", topic: "Past perfect", level: "b2", ref: [PPFC],
        sentence: "The engineers were exhausted because they ___ on the fix all night.", answer: "had been working", options: ["had been working", "have been working", "were worked", "had working"],
        rule: "Una actividad que duró hasta un momento del pasado y explica cómo estaban: had been + -ing." },
      { id: "G-219", domain: "meetings", topic: "Past perfect", level: "b2", ref: [PFPS],
        sentence: "I couldn't join the call because I ___ the link.", answer: "hadn't received", options: ["hadn't received", "haven't received", "don't receive", "wasn't received"],
        rule: "La causa, anterior al momento de la llamada: hadn't + participio." },
      { id: "G-220", domain: "finance", topic: "Past perfect", level: "b2", ref: [PPF],
        sentence: "By the end of March, the project ___ its budget by twenty per cent.", answer: "had exceeded", options: ["had exceeded", "has exceeded", "exceeds", "was exceed"],
        rule: "By + fecha del pasado: lo que ya había ocurrido hasta entonces." },
      { id: "G-221", domain: "people", topic: "Past perfect", level: "b2", ref: [PFPS],
        sentence: "After the manager ___ the complaint, she called the employee in.", answer: "had read", options: ["had read", "has read", "reads", "was read"],
        rule: "After + past perfect subraya que terminó de leerla antes de llamar." },
      { id: "G-222", domain: "operations", topic: "Past perfect", level: "b2", ref: [PFPS],
        sentence: "When the server went down, everyone ___ working.", answer: "stopped", options: ["stopped", "has stopped", "stops", "was stopped"],
        rule: "Las dos cosas pasaron a la vez (una provocó la otra): past simple en las dos. El past perfect solo hace falta para marcar que algo fue antes." },
      // Past ability
      { id: "G-223", domain: "operations", topic: "Past ability", level: "b2", ref: [COULD],
        sentence: "After two hours, we ___ restore the service.", answer: "were able to", options: ["were able to", "could", "can", "are able to"],
        rule: "Algo concreto que se consiguió una vez: was / were able to (o managed to), no could." },
      { id: "G-224", domain: "people", topic: "Past ability", level: "b2", ref: [COULD],
        sentence: "Despite the outage, we ___ send the payslips on time.", answer: "managed to", options: ["managed to", "could", "can", "managed"],
        rule: "Managed to + infinitivo: conseguir algo difícil en una ocasión." },
      { id: "G-225", domain: "people", topic: "Past ability", level: "b2", ref: [COULD],
        sentence: "In my previous job, I ___ approve expenses up to a certain amount.", answer: "could", options: ["could", "can", "was able", "could to"],
        rule: "Una capacidad general en el pasado (lo que tu puesto te permitía): could." },
      { id: "G-226", domain: "operations", topic: "Past ability", level: "b2", ref: [ABLE],
        sentence: "We ___ reach the supplier, so we escalated the issue.", answer: "couldn't", options: ["couldn't", "can't", "didn't can", "weren't able"],
        rule: "Negativa, una ocasión: couldn't (o wasn't able to / didn't manage to). «Weren't able» necesita to." },
      { id: "G-227", domain: "data", topic: "Past ability", level: "b2", ref: [COULD],
        sentence: "Luckily, the analyst ___ find the error before the board meeting.", answer: "managed to", options: ["managed to", "could", "can", "had could"],
        rule: "Un logro concreto (encontrarlo a tiempo): managed to. Could no se usa así en afirmativa." },
      { id: "G-228", domain: "finance", topic: "Past ability", level: "b2", ref: [ABLE],
        sentence: "Finance ___ explain the overspend in the first meeting.", answer: "wasn't able to", options: ["wasn't able to", "wasn't able", "didn't could", "can't"],
        rule: "Negativa más formal de una ocasión: wasn't able to + infinitivo." },
      { id: "G-229", domain: "stakeholders", topic: "Past ability", level: "b2", ref: [COULD],
        sentence: "The customer was upset, but in the end we ___ calm the situation down.", answer: "were able to", options: ["were able to", "could", "can", "are able to"],
        rule: "In the end + logro concreto: were able to o managed to." },
      { id: "G-230", domain: "operations", topic: "Past ability", level: "b2", ref: [COULD],
        sentence: "Before the new tool, nobody ___ see the stock levels in real time.", answer: "could", options: ["could", "can", "could to", "was able"],
        rule: "Lo que en general no se podía hacer en esa época: could / couldn't (aquí con nobody)." },
      { id: "G-231", domain: "meetings", topic: "Past ability", level: "b2", ref: [COULD],
        sentence: "I tried three times, but I didn't ___ connect to the call.", answer: "manage to", options: ["manage to", "managed to", "could", "be able"],
        rule: "Didn't + infinitivo sin -ed: didn't manage to." },
      { id: "G-232", domain: "data", topic: "Past ability", level: "b2", ref: [ABLE],
        sentence: "Thanks to the backup, we ___ recover almost all the data.", answer: "were able to", options: ["were able to", "could", "are able", "can"],
        rule: "Una ocasión con éxito: were able to. Could, en afirmativa, sonaría a capacidad general." }
    ],

    /* ---------------------------------------------------------------- Error */
    errorSpot: [
      { id: "ES-069", domain: "meetings", topic: "Past perfect", level: "b2", ref: [PFPS],
        sentence: "When I joined the call, they have already decided.", wrong: "have", fix: "had",
        why: "Dentro de una historia en pasado (when I joined), lo anterior va con had." },
      { id: "ES-070", domain: "operations", topic: "Past perfect", level: "b2", ref: [PPF],
        sentence: "We had fix the bug before the release.", wrong: "fix", fix: "fixed",
        why: "Had + participio: had fixed." },
      { id: "ES-071", domain: "operations", topic: "Past ability", level: "b2", ref: [COULD],
        sentence: "Luckily, we could recover all the files yesterday.", wrong: "could", fix: "managed to",
        why: "Un logro concreto, ayer: managed to o were able to. Could en afirmativa es para capacidades generales." },
      { id: "ES-072", domain: "finance", topic: "Past ability", level: "b2", ref: [ABLE],
        sentence: "The supplier wasn't able deliver on time.", wrong: "able", fix: "able to",
        why: "Be able to + infinitivo: wasn't able to deliver." },
      { id: "ES-073", domain: "stakeholders", topic: "Past ability", level: "b2", ref: [COULD],
        sentence: "In the end we managed solve the customer's problem.", wrong: "managed", fix: "managed to",
        why: "Manage + to + infinitivo: managed to solve." }
    ],

    /* ---------------------------------------------------------------- Ordenar */
    wordOrder: [
      { id: "WO-049", domain: "operations", topic: "Past perfect", level: "b2", ref: [PPF],
        sentence: "The system had already crashed when I logged in.", es: "El sistema ya se había caído cuando entré.",
        alt: ["When I logged in the system had already crashed."], why: "had + already + participio; lo posterior, en past simple." },
      { id: "WO-050", domain: "finance", topic: "Past perfect", level: "b2", ref: [PPF],
        sentence: "Had anyone checked the invoice before it was paid?", es: "¿Alguien había revisado la factura antes de que se pagara?",
        why: "Pregunta: Had + sujeto + participio." },
      { id: "WO-051", domain: "operations", topic: "Past perfect", level: "b2", ref: [PPFC],
        sentence: "They had been working on the fix all night.", es: "Llevaban toda la noche trabajando en el arreglo.",
        why: "had + been + -ing; all night al final." },
      { id: "WO-052", domain: "people", topic: "Past ability", level: "b2", ref: [COULD],
        sentence: "We managed to send the payslips on time.", es: "Conseguimos enviar las nóminas a tiempo.",
        why: "managed + to + infinitivo; on time al final." },
      { id: "WO-053", domain: "operations", topic: "Past ability", level: "b2", ref: [ABLE],
        sentence: "We weren't able to find the cause that day.", es: "Ese día no pudimos encontrar la causa.",
        alt: ["That day we weren't able to find the cause."], why: "weren't + able + to + infinitivo." }
    ],

    /* ---------------------------------------------------------------- Use of English (parte 4) */
    transformations: [
      { id: "KT-033", domain: "operations", structure: "Past perfect", level: "b2",
        meaningEs: "Algo que todavía no se había hecho en un momento del pasado: hadn't + participio.",
        task: { prompt: "We launched the update. We tested it afterwards.", key: "BEFORE", frame: "We launched the update ___ it.", accepted: ["before we had tested", "before we tested", "before having tested"], model: "We launched the update before we had tested it." },
        ref: [PPF] },
      { id: "KT-034", domain: "operations", structure: "Past ability", level: "b2",
        meaningEs: "Conseguir algo en una ocasión: managed to = were able to.",
        task: { prompt: "In the end, we were able to restore the service.", key: "MANAGED", frame: "In the end, we ___ the service.", accepted: ["managed to restore"], model: "In the end, we managed to restore the service." },
        ref: [COULD] }
    ],

    /* ---------------------------------------------------------------- Entender (vocabulario) */
    everydayVocab: [
      // Cuando algo falla (sistemas)
      { id: "EV-053", term: "outage", gloss: "caída (del servicio)", domain: "operations", type: "word", ref: [CD("outage")],
        sentence: "The payroll system had a four-hour ___ on Monday.", answer: "outage", options: ["outage", "outcome", "output", "outbreak"],
        meaningEs: "Outage: periodo en que un servicio no está disponible (luz, internet, un sistema). Cambridge la marca como US; en Reino Unido, para la luz, se dice «power cut».", example: "We're investigating the cause of yesterday's outage." },
      { id: "EV-054", term: "downtime", gloss: "tiempo sin funcionar", domain: "operations", type: "word", ref: [CD("downtime")],
        sentence: "The upgrade will cause about two hours of ___ on Saturday night.", answer: "downtime", options: ["downtime", "breakdown", "timeout", "time off"],
        meaningEs: "Downtime: tiempo en que una máquina o un sistema no funciona o no se puede usar. Informal, también tu rato de descanso.", example: "We schedule maintenance at night to keep downtime to a minimum." },
      { id: "EV-055", term: "glitch", gloss: "fallo menor", domain: "operations", type: "word", ref: [CD("glitch")],
        sentence: "A small ___ in the app meant some employees couldn't log in.", answer: "glitch", options: ["glitch", "gap", "slip", "leak"],
        meaningEs: "Glitch: un problema o fallo pequeño que impide que algo funcione como debería.", example: "There was a technical glitch, but it's fixed now." },
      { id: "EV-056", term: "workaround", gloss: "solución provisional", domain: "operations", type: "word", ref: [CD("workaround")],
        sentence: "IT hasn't fixed the problem yet, but they've found a ___.", answer: "workaround", options: ["workaround", "turnaround", "workout", "roundabout"],
        meaningEs: "Workaround: forma de seguir trabajando a pesar de un problema, sin resolverlo del todo.", example: "As a workaround, please send your requests by email for now." },
      { id: "EV-057", term: "crash", gloss: "colgarse, caerse", domain: "operations", type: "word", level: "b2", ref: [CD("crash", "crash", "B2")],
        sentence: "My laptop ___ in the middle of the presentation.", answer: "crashed", options: ["crashed", "broke up", "fell", "shocked"],
        meaningEs: "Crash: cuando un ordenador o un sistema deja de funcionar de golpe.", example: "The website crashed because of the traffic." },
      { id: "EV-058", term: "bug", gloss: "error de software", domain: "operations", type: "word", level: "b2", ref: [CD("bug", "bug", "B2")],
        sentence: "There's a ___ in the new version: it calculates holidays wrongly.", answer: "bug", options: ["bug", "virus", "insect", "breakage"],
        meaningEs: "Bug: un error o problema en un programa informático.", example: "The developers fixed the bug in the latest update." },
      // Retrasos, costes y quejas (proyectos, finanzas, clientes)
      { id: "EV-059", term: "behind schedule", gloss: "con retraso (sobre el plan)", domain: "operations", type: "collocation", ref: [CD("schedule")],
        sentence: "The project is three weeks ___ because of the supplier.", answer: "behind schedule", options: ["behind schedule", "after schedule", "late of schedule", "under schedule"],
        meaningEs: "Behind schedule: más tarde de lo planeado. Lo contrario: ahead of schedule (antes, B2) y on schedule (a tiempo, B2). Fall behind schedule: ir retrasándose.", example: "We've fallen behind schedule, so we need to rethink the plan." },
      { id: "EV-060", term: "escalate", gloss: "pasar a un nivel superior", domain: "stakeholders", type: "word", ref: [CD("escalate")],
        sentence: "If the supplier doesn't reply today, I'll ___ the issue to my manager.", answer: "escalate", options: ["escalate", "climb", "rise", "promote"],
        meaningEs: "Escalate (en empresa): pasar un problema a alguien de más rango o autoridad. En general, también «agravarse».", example: "The customer threatened to escalate the complaint." },
      { id: "EV-061", term: "invoice", gloss: "factura", domain: "finance", type: "word", ref: [CD("invoice")],
        sentence: "The supplier sent the ___ to the wrong department, so it was paid late.", answer: "invoice", options: ["invoice", "receipt", "bill of sale", "ticket"],
        meaningEs: "Invoice: lista de lo suministrado o del trabajo hecho con su coste, para pagar después. También verbo: invoice someone.", example: "Could you send us the invoice by the end of the month?" },
      { id: "EV-062", term: "overspend", gloss: "sobrecoste", domain: "finance", type: "word", ref: [CD("overspend")],
        sentence: "We had a budget ___ of fifteen per cent on the training programme.", answer: "overspend", options: ["overspend", "overpay", "overprice", "overflow"],
        meaningEs: "Overspend: dinero gastado por encima de lo previsto. Como sustantivo, Cambridge lo marca como UK; también es verbo (gastar de más).", example: "Finance asked us to explain the overspend." },
      { id: "EV-063", term: "shortfall", gloss: "déficit, lo que falta", domain: "finance", type: "word", ref: [CD("shortfall")],
        sentence: "There was a ___ of twenty applicants, so the course started with fewer people.", answer: "shortfall", options: ["shortfall", "shortcut", "downfall", "short list"],
        meaningEs: "Shortfall: cantidad que se queda por debajo de lo esperado o necesario.", example: "We need to cover a shortfall in the budget." },
      { id: "EV-064", term: "complaint", gloss: "queja, reclamación", domain: "stakeholders", type: "word", level: "b2", ref: [CD("complaint", "complaint", "B1")],
        sentence: "We received a formal ___ from a customer about the delay.", answer: "complaint", options: ["complaint", "claim back", "complain", "reclamation"],
        meaningEs: "Complaint: queja de que algo está mal o no es satisfactorio. El verbo es complain; «reclamation» no significa reclamación.", example: "We take every complaint seriously." }
    ],

    /* ---------------------------------------------------------------- Frases para reuniones */
    conversation: [
      { id: "CV-050", domain: "meetings", fn: "story", level: "b2", ref: [CD("background", "background", "B2")],
        situation: "En la reunión semanal te piden que cuentes qué pasó con la caída del sistema de nóminas. Empiezas.",
        answer: "Just to give you some background: on Monday morning the payroll system went down for about four hours.",
        distractors: ["I will tell you the history of what passed on Monday.", "So, the thing is, on Monday it was a problem with the system of payroll."],
        note: "Just to give you some background + qué pasó, cuándo y cuánto duró. «History» no es lo que pasó (eso es «what happened»), y «pass» no significa «pasar» un hecho." },
      { id: "CV-051", domain: "operations", fn: "story", level: "b2", ref: [CD("turn-out", "turn out", "B2"), PFPS],
        situation: "Explicas la causa, que nadie esperaba: una actualización del proveedor.",
        answer: "It turned out that the supplier had installed an update without telling us.",
        distractors: ["It resulted that the supplier installed an update without say us.", "Finally it was that the supplier has installed an update without telling us."],
        note: "It turned out that…: así se cuenta algo que se descubrió al final (Cambridge, B2). Lo anterior, en past perfect (had installed)." },
      { id: "CV-052", domain: "operations", fn: "story", level: "b2", ref: [CD("manage", "manage", "B1"), CD("in-the-end", "in the end", "B1")],
        situation: "Cuentas cómo se resolvió.",
        answer: "In the end, we managed to run the payroll manually, so nobody was paid late.",
        distractors: ["At the end, we could run the payroll manually, so nobody was paid late.", "In the end, we achieved running the payroll manually."],
        note: "In the end = al final, después de pensarlo o intentarlo mucho (Cambridge, B1). Un logro concreto: managed to, no could." },
      { id: "CV-053", domain: "meetings", fn: "clarify", level: "b2", ref: [CD("for-the-time-being", "for the time being", "C1"), CD("workaround")],
        situation: "Alguien pregunta si ya está arreglado. No del todo: hay una solución provisional.",
        answer: "Not completely. For the time being, there's a workaround, and IT expects a permanent fix this week.",
        distractors: ["Not completely. By the moment there's a workaround and IT waits a fix this week.", "Yes and no. Now there's a provisional solution, IT expects to fix it maybe."],
        note: "For the time being = de momento, por un tiempo (C1). «By the moment» es un calco de «por el momento»." },
      { id: "CV-054", domain: "stakeholders", fn: "story", level: "b2", ref: [CD("sort-out", "sort out", "B2")],
        situation: "Cierras con lo que vais a cambiar para que no vuelva a pasar.",
        answer: "We've sorted out the immediate problem, and we've agreed with the supplier that they'll warn us before any update.",
        distractors: ["We have solutioned the problem and the supplier will notice us before updates.", "The problem is sorted and now we will see what passes with the supplier."],
        note: "Sort out (B2) = resolver un problema. «Solution» es solo sustantivo; «notice» es darse cuenta, no avisar (eso es warn o let someone know). «What passes» es un calco de «lo que pase»." }
    ],

    /* ---------------------------------------------------------------- Úsalo: decirlo en 1 minuto */
    challenges: [
      { id: "B4-038", domain: "operations", scenario: "bad_news", level: "b2",
        brief: "En la reunión semanal, cuenta en 60–90 segundos una incidencia de tu trabajo (real o inventada): qué pasó, por qué, qué conseguisteis hacer y qué cambia a partir de ahora.",
        mustUse: [{ t: "had + participio", m: "\\bhad (?:already |just |never )?\\w+(?:ed|en|ne|wn|t)\\b" }, { t: "managed to / were able to", m: "managed to|(?:was|were) able to" }, { t: "workaround / outage / behind schedule…", m: "workaround|outage|downtime|glitch|behind schedule|invoice|overspend|complaint|escalat" }],
        framework: ["Contexto: qué y cuándo", "Causa: lo que había pasado antes", "Qué conseguisteis hacer", "Qué cambia a partir de ahora"],
        modelAnswer: "Just to give you some background: last Tuesday, the expenses app was down for most of the morning. It turned out that the supplier had changed a setting without telling us, so nobody could submit claims. We weren't able to fix it ourselves, so we escalated it to the supplier, and in the meantime we set up a workaround with a simple online form. In the end, we managed to process every claim before the monthly deadline. Going forward, the supplier will warn us before any change, and we'll test the app the day after each update.",
        selfCheck: ["¿Quedó claro el orden de los hechos (had + participio para lo anterior)?", "¿Usaste managed to o were able to para lo que conseguisteis, y no could?", "¿Terminaste con qué cambia a partir de ahora?"],
        ref: [CD("turn-out", "turn out", "B2"), CD("manage", "manage", "B1"), CD("escalate"), CD("workaround")] }
    ]
  });
})();
