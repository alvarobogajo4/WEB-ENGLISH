/* Teoría de la academia · unidades 1 y 2 (fase 1).
 * Explicaciones en español y ejemplos en inglés. Cada sección resume lo que dice la
 * gramática English Grammar Today del Cambridge Dictionary en la página enlazada
 * (leída en diciembre de 2026). Los ejemplos son frases nuevas, no copiadas, salvo
 * donde se indica «(ejemplo de Cambridge)». */
(function () {
  const CG = (page, name) => ({ src: `Cambridge Grammar · ${name}`, url: `https://dictionary.cambridge.org/grammar/british-grammar/${page}` });
  const D = window.E20_DATA;
  D.THEORY = D.THEORY || {};

  D.THEORY.u01 = {
    intro: "Al terminar la unidad sabrás contar a qué te dedicas, qué estás haciendo estos meses y desde cuándo, sin el error típico «I work here since 2020».",
    sections: [
      { title: "Present simple o present continuous",
        points: [
          "Present simple: lo permanente, las costumbres y los hechos generales. No esperas que cambie.",
          "Present continuous: lo que pasa ahora o alrededor de ahora, y lo temporal. Esperas que cambie."
        ],
        examples: [
          { en: "I work in HR and I live in a small town near the coast.", es: "Lo permanente: tu trabajo y dónde vives." },
          { en: "This month I'm working on a new reporting process.", es: "Lo temporal: estos meses, no siempre." },
          { en: "She lives with her parents. / She's living with her parents.", es: "(ejemplo de Cambridge) La primera es una situación estable; la segunda, temporal." }
        ],
        ref: CG("present-simple-or-present-continuous", "Present simple or present continuous?") },
      { title: "Verbos que casi nunca van en continuo",
        points: [
          "Algunos verbos se usan normalmente en present simple aunque hablen de ahora.",
          "Procesos mentales: know, think (opinión), understand, suppose. Sentimientos: like, love, hate, respect. Cualidades: contain, consist, last.",
          "«Be» en continuo (she's being rude) habla del comportamiento de ahora, no de cómo es alguien."
        ],
        examples: [
          { en: "I know what you mean.", es: "No: I'm knowing what you mean." },
          { en: "I think the plan is too ambitious.", es: "Opinión: present simple." },
          { en: "He's being very quiet today.", es: "Su comportamiento hoy, no su carácter." }
        ],
        warn: "Error frecuente: «I'm understanding» → I understand.",
        ref: CG("present-simple-or-present-continuous", "Present simple or present continuous?") },
      { title: "Present perfect: experiencias, novedades y resultados",
        points: [
          "Une el pasado con el presente: no dices cuándo pasó.",
          "Experiencias hasta hoy, a menudo con ever, never, before, so far.",
          "Novedades recientes con just o recently, y resultados que se notan ahora.",
          "Yet (todavía no / ya, en preguntas), already (ya, antes de lo esperado) y still (sigue sin pasar)."
        ],
        examples: [
          { en: "Have you ever worked with a remote team?", es: "Experiencia: en algún momento hasta hoy." },
          { en: "We've just hired two new analysts.", es: "Novedad reciente." },
          { en: "I haven't finished the report yet, but I've already sent the data.", es: "Yet en negativa; already para algo hecho." }
        ],
        ref: CG("present-perfect-simple-i-have-worked", "Present perfect simple") },
      { title: "For, since y How long…?",
        points: [
          "Para algo que empezó en el pasado y sigue ahora se usa present perfect, no present simple.",
          "For + un periodo (for three years, for ages). Since + un momento de inicio (since 2020, since Monday, since I joined).",
          "La pregunta es How long have you…? (no How long do you…?)."
        ],
        examples: [
          { en: "I've worked here since 2020.", es: "No: I work here since 2020." },
          { en: "We've known each other for ten years.", es: "Un periodo: for." },
          { en: "How long have you been in your current role?", es: "Pregunta por la duración hasta hoy." }
        ],
        warn: "Error de hispanohablante: «since three years» → for three years.",
        ref: [CG("for-or-since", "For or since?"), CG("present-perfect-simple-i-have-worked", "Present perfect simple")] },
      { title: "Present perfect continuous",
        points: [
          "Have/has been + -ing. Pone el foco en la actividad y en su duración.",
          "Una actividad que empezó en el pasado y sigue ahora (con for, since o How long).",
          "Una actividad reciente, ya terminada, cuyo resultado se ve ahora."
        ],
        examples: [
          { en: "I've been learning English for years, but I've been studying seriously since September.", es: "Actividad que sigue: foco en la duración." },
          { en: "Sorry I'm late — I've been talking to a client.", es: "Actividad reciente con un efecto ahora." },
          { en: "How long have you been waiting?", es: "Pregunta típica de duración." }
        ],
        ref: CG("present-perfect-continuous-i-have-been-working", "Present perfect continuous") },
      { title: "Past simple o present perfect",
        points: [
          "Past simple: un momento terminado y definido (yesterday, last year, in 2019, two weeks ago).",
          "Present perfect: un tiempo que llega hasta hoy (today, this year, so far, in the last six months).",
          "Lo habitual: abres un tema con present perfect y das los detalles en past simple."
        ],
        examples: [
          { en: "I joined the company in 2021.", es: "Momento definido: past simple." },
          { en: "We've had three reorganisations this year.", es: "Este año aún no ha terminado." },
          { en: "Have you been to Lisbon? — Yes, I went there last spring.", es: "Abres con present perfect; el detalle, en past simple." }
        ],
        ref: CG("past-simple-or-present-perfect", "Past simple or present perfect?") }
    ],
    produce: {
      task: "Escribe 3 frases tuyas y reales: una con present continuous (estos meses), una con present perfect + for o since y una con present perfect continuous.",
      checks: ["Present continuous para algo temporal", "For con periodo o since con inicio", "Have/has been + -ing"],
      model: "These days I'm preparing a new training plan. I've worked in this team since 2022. I've been studying English every week for six months."
    },
    writeModel: "Hi, I'm a people analytics specialist and I work for a mid-sized company. I usually spend my mornings on data and my afternoons in meetings. At the moment I'm leading a project to improve our onboarding, which is quite a challenge. I've worked in HR for eight years and I've been in my current role since 2023. Recently I've been learning to present results in English, because our new managers are based abroad. What about you — what are you working on at the moment?"
  };

  D.THEORY.u02 = {
    intro: "Al terminar la unidad sabrás contar una anécdota con orden: el fondo, lo que pasó, lo que había pasado antes y cómo eran las cosas antes.",
    sections: [
      { title: "Past simple: lo que pasó",
        points: [
          "Acciones y situaciones terminadas en un momento definido del pasado.",
          "Suele ir con expresiones de tiempo pasado: yesterday, last week, in 2019, two days ago.",
          "En una historia, los hechos principales van en past simple, uno detrás de otro."
        ],
        examples: [
          { en: "We landed at midnight, took a taxi and went straight to the hotel.", es: "Hechos principales, en orden." },
          { en: "I met my first manager in 2015.", es: "Momento definido." }
        ],
        ref: CG("past-simple-or-present-perfect", "Past simple or present perfect?") },
      { title: "Past continuous: el fondo de la historia",
        points: [
          "Was/were + -ing: algo que estaba en curso en un momento del pasado.",
          "Sirve de fondo; la acción principal que lo interrumpe va en past simple.",
          "Muchas veces se puede elegir: el continuo presenta lo que pasaba como algo en marcha; el simple, como algo terminado."
        ],
        examples: [
          { en: "I was presenting the results when the projector stopped working.", es: "Fondo (was presenting) + acción principal (stopped)." },
          { en: "At 9 pm we were still waiting for our luggage.", es: "En curso en ese momento." }
        ],
        ref: CG("past-continuous-or-past-simple", "Past continuous or past simple?") },
      { title: "Past perfect: lo que había pasado antes",
        points: [
          "Had + participio: algo anterior a otro momento del pasado («tiempo hasta entonces»).",
          "Es al pasado lo que el present perfect es al presente.",
          "También para planes que cambiaron: I had planned to…, but…"
        ],
        examples: [
          { en: "When I got to the station, the train had already left.", es: "Primero se fue el tren; después llegué yo." },
          { en: "By the time I was thirty, I had worked in four countries.", es: "Hasta ese momento del pasado." },
          { en: "I had planned to work from home, but my manager called a meeting.", es: "Un plan que cambió." }
        ],
        ref: CG("past-perfect-simple-i-had-worked", "Past perfect simple") },
      { title: "Used to: lo que ya no es así",
        points: [
          "Used to + infinitivo: costumbres o situaciones del pasado que ya no son verdad.",
          "No cambia y no lleva «be»: we used to go (no «we are used to go»).",
          "Negativa: didn't use to. Pregunta: Did you use to…? (Cambridge recomienda no escribir «used» con -d después de did en un examen)."
        ],
        examples: [
          { en: "I used to commute two hours a day, but now I work from home.", es: "Costumbre que ya no." },
          { en: "This building used to be a factory.", es: "Situación (estado) que ya no." },
          { en: "Did you use to play any sport?", es: "Pregunta con did + use to." }
        ],
        ref: CG("used-to", "Used to") },
      { title: "Would para costumbres del pasado",
        points: [
          "Would + infinitivo también cuenta acciones habituales del pasado, típico al narrar.",
          "Solo acciones, no estados: I used to live in Madrid (no «I would live in Madrid»).",
          "Lo habitual: used to abre la escena y would continúa."
        ],
        examples: [
          { en: "When I was a student, we used to meet every Friday. We'd cook together and we'd talk until late.", es: "Used to abre; would sigue." },
          { en: "My grandfather used to have a shop in the village.", es: "Estado: solo used to." }
        ],
        ref: [CG("used-to", "Used to"), CG("would", "Would")] },
      { title: "Be used to y get used to: estar acostumbrado",
        points: [
          "Be used to + nombre o -ing = estar acostumbrado. Puede ser pasado, presente o futuro.",
          "Get used to = acostumbrarse (el proceso).",
          "No es lo mismo que used to + infinitivo (lo que ya no es así)."
        ],
        examples: [
          { en: "I'm used to working with tight deadlines.", es: "Estoy acostumbrado (+ -ing)." },
          { en: "It took me months to get used to the British sense of humour.", es: "Acostumbrarse." },
          { en: "I used to work late. Now I'm used to finishing at five.", es: "Antes / ahora estoy acostumbrado." }
        ],
        warn: "Error frecuente: «I'm used to work» → I'm used to working.",
        ref: CG("used-to", "Used to") }
    ],
    produce: {
      task: "Escribe 3 frases de una historia tuya: una con past continuous + past simple, una con past perfect y una con used to o would.",
      checks: ["Was/were + -ing interrumpido por un past simple", "Had + participio para lo anterior", "Used to o would para una costumbre"],
      model: "I was waiting for my flight when they announced a strike. I had never missed a connection before. When I lived in Dublin, I used to take the bus to work."
    },
    writeModel: "A few years ago I was travelling to a conference in Berlin. I was sitting at the gate, reading my notes, when I realised that I had left my laptop at the security check. I ran back, but by the time I got there, a guard had already taken it to the lost property office. I finally got it back, just before boarding closed. Back then I used to carry everything in one bag and I would always arrive at the airport at the last minute. Now I'm used to checking my bag twice — and I always get there early."
  };
})();
