# English Daily

> Antes «English 20 Minutes». La app se llama **English Daily** desde diciembre de 2026 (la academia se organiza en bloques de 15 minutos).

## Cómo está organizada (diciembre de 2026)

| Pestaña | Qué hay |
|---|---|
| **Hoy** | La unidad B2 en curso como un camino de lecciones (la siguiente, resaltada), o el test, el refuerzo, la revisión mensual o la vuelta tras una pausa; la semana con objetivo de 3–4 días y el apunte rápido |
| **Temario** | Las 14 unidades de B2 sólido y, plegado, el programa anterior de 16 unidades (con tu progreso intacto). Puedes abrir cualquiera |
| **Progreso** | Programa (unidades aprobadas, bloques hechos, listening real, revisiones mensuales, speaking), constancia y vocabulario activo |
| **Perfil** | Cuenta, «Dilo también en voz alta», copia de seguridad, tutor del ordenador, copia en GitHub (opcional), cerrar sesión y reiniciar progreso |

## B2 sólido (diciembre de 2026, en construcción)

Temario: [`docs/academia/temario-b2.md`](docs/academia/temario-b2.md). Código: `js/b2.js` (lógica pura, tests en `tests/b2.test.js`); contenido por unidad en `js/content/b2-uNN.js`.

- **14 unidades**, cada una ligada a una situación de reunión, con las 36 lecciones de gramática de la sección B1-B2 de British Council. Cada unidad es un camino de lecciones de 10–15 minutos: gramática, entender (vocabulario), frases para reuniones, Use of English, listening real y «Úsalo», y un test (70 %).
- **Lección de gramática:** calentamiento (3 preguntas antes de la regla) → ficha (forma, usos con ejemplos de trabajo, contraste, palabras señal, error típico, nota sobre inglés americano y fuentes) → práctica con corrección al momento → «vuelve a probar» las 3 del principio, escribiendo.
- **Ejercicios con animación:** «¿Está bien dicha?» (una frase completa con la respuesta o con una de las opciones incorrectas del mismo ejercicio; decides si es correcta) en las lecciones de gramática, y «Empareja» (cada palabra con su equivalente corto en español, campos `term` y `gloss`) en las de vocabulario. El acierto salta, el fallo tiembla, cada paso entra desde la derecha y la lección acaba con un anillo con tu porcentaje. Con «reducir movimiento» activado en el sistema, todo queda quieto.
- **Hechas:** la unidad 1, «Tu puesto y tu equipo» (4 fichas, 38 ejercicios de gramática, 5 de error, 8 de orden, 12 palabras y 5 situaciones), y la unidad 2, «Contar una incidencia» (2 fichas, 22 de gramática, 5 de error, 5 de orden, 2 transformaciones, 12 palabras de sistemas, proyectos, finanzas y clientes, 5 situaciones y un reto para hablar). Las unidades 3–14 aparecen como «Pronto».
- Las lecciones hechas se guardan en `academia.lessons` (`"b01.pp"` → fecha) y se fusionan entre dispositivos.

## La academia (programa anterior: fases 1 a 3, diciembre de 2026)

Diseño completo y fuentes: [`docs/academia/diseno.md`](docs/academia/diseno.md). Código: `js/academia.js` (lógica pura, con tests en `tests/academia.test.js`); el reproductor es `js/hoy.js`.

- **16 unidades**, 3 clases cada una (A Gramática · B Vocabulario y Use of English · C Aplica), y 3 bloques de unos 15 minutos por clase: 144 bloques.
- **Test de unidad** de 12 ítems sin pistas. Si no llegas al 70 %, la app te propone un **refuerzo** con los fallos y puedes repetir el test.
- **Revisión mensual** cada 28 días y **vuelta suave** si pasan más de 7 días sin clase.
  - El 70 %, los 28 días y los 7 días son **criterios míos**, no de una fuente oficial.
- **Listening real**: cada unidad usa una parte de los exámenes de muestra oficiales de Cambridge (B2 First y C1 Advanced, 2 papers cada uno). La app enlaza el ZIP oficial (audio, examen y clave) y corrige tus respuestas con la clave oficial.
  - En el paper 1 de B2 el audio es un solo archivo: los minutos de inicio de cada parte son aproximados (medidos por las pausas).
  - Cambridge no indica el acento de cada audio y no he encontrado transcripción oficial.
  - Una parte de listening dura 8–15 minutos de audio, así que ese bloque puede pasar de 15.
- **Escucha del tema** (en el mismo bloque, debajo del examen): uno o dos enlaces por unidad con voces reales, del tema de la unidad, y qué buscar al escuchar:
  - BBC Learning English · *6 Minute English* (transcripción y vocabulario; algunos, ficha y quiz);
  - ABC Education (Australia) · *Business English* (vídeo con transcripción);
  - ELLLO (conversaciones reales con transcripción y quiz);
  - TED (charlas con transcripción).

  Los 20 enlaces se comprobaron uno a uno el 9 de diciembre de 2026 (están en `REAL`, en `js/academia.js`). El país del hablante solo se indica cuando la página lo dice.
- **Speaking** de 1 minuto con los 4 criterios del handbook de B2 First (autoevaluación de 1 a 3).
- Teoría nueva en español con ejemplos en inglés, contrastada con *English Grammar Today* (Cambridge Dictionary); las preposiciones de un verbo o adjetivo, con su entrada del diccionario:
  - unidades 1 y 2 en `js/content/teoria-01.js` (fase 1);
  - unidades 3 a 8 en `js/content/teoria-02.js` (fase 2);
  - unidades 9 a 16 en `js/content/teoria-03.js` (fase 3). La 16 es un repaso de los errores más repetidos de todo el curso.
- Práctica nueva: `lote-09.js` (unidades 1–2, 18 ítems), `lote-10.js` (unidades 3–8, 71 ítems) y `lote-11.js` (unidades 9–15, 57 ítems). Cada tema de gramática de las unidades 3–15 tiene al menos 3 ejercicios (lo comprueba `tests/academia.test.js`).
- Se retiraron de la navegación «Practicar», el nivel, la voz sintética y las zonas de mejora. Su código y tus datos siguen ahí; el progreso por id se conserva.

- **Entrada:** si hay cuenta configurada y no has entrado, la app abre una pantalla de entrada (email y contraseña, Google o «Continuar sin cuenta»). Una vez dentro, no vuelve a salir.
- **Diseño:** `css/ui.css`, el sistema de diseño (claro u oscuro según el dispositivo, tipografía del sistema, un acento ámbar), con la base de estilos incluida; `css/hoy.css`, el reproductor de las clases. Sin dependencias externas.
- **Repasar mis errores** (Progreso → Errores recurrentes): una tanda con los ejercicios de la academia que tocan tus patrones de error activos (hasta 12), en el mismo reproductor que las clases.

PWA de **práctica diaria** para pasar de **B1+/B2 a un inglés fluido (B2+ → C1)**: conversación con soltura y vocabulario amplio, dentro y fuera del trabajo. El contexto profesional es un perfil de **HR Data Analytics** en una multinacional con **jefe australiano** y proyectos con EE. UU. y Reino Unido.

Objetivo práctico: **conversar con naturalidad** (small talk, contar historias, opinar), **intervenir en reuniones sin bloquearse**, entender a los demás (acentos incluidos), hablar de datos con precisión y presentar ante 30–40 personas.

## Tu cuenta y «Mi progreso»

- **Tu cuenta (Firebase, gratis):** entras con email y contraseña (o con Google en el navegador) y tu progreso es el mismo en el iPhone, la tablet y el ordenador.
  - Se sincroniza solo: al abrir la app, al volver a ella y unos segundos después de cada respuesta.
  - Si practicas en dos dispositivos, los progresos **se juntan solos** (`C.Merge` en `js/core.js`): nada se pierde.
  - Cómo crear el proyecto y cómo funciona: [`docs/cuenta-firebase.md`](docs/cuenta-firebase.md).
  - Sin configurar (`js/firebase-config.js` = `null`), la app guarda en el dispositivo como siempre.
- **Progreso** (pestaña):
  - **programa:** unidades aprobadas, bloques hechos, listening real, revisiones mensuales y speaking;
  - **constancia:** racha y días por semana durante 8 semanas, con objetivo de 3–4;
  - **vocabulario activo:** chunks aprendidos, dominados y usados de verdad;
  - **acierto por tipo:** con la tendencia de los últimos 14 días frente a los 14 anteriores, que sale del registro diario `state.daily`;
  - **más detalle:** tu nivel de expresión, errores recurrentes (con «Repasar mis errores») y banco de palabras.
- **Actualización automática:** al publicar una versión nueva, la app se recarga sola cuando estás en el inicio; nunca a mitad de un ejercicio.

## Plan del día (`/plan-del-dia`) y práctica por tu cuenta

Para que lo de cada sesión se **asiente**, el tutor del ordenador prepara cada día un plan a partir de **tus fallos y tus frases reales**. Lo hace con tu suscripción de Claude Code, **sin gastar tokens de API**.

1. En el PC, abre Claude Code en esta carpeta y escribe `/plan-del-dia` (opcionalmente con un foco: `conectores`, `phrasal`…). Tarda un par de minutos.
2. Lee tu progreso de la nube y deja en ella `plan-para-app-AAAA-MM-DD.json` con:
   - **2–3 consejos** sobre errores tuyos concretos («Dijiste *explain me*…»), con una frase lista para usar;
   - **6–10 ejercicios nuevos** sobre esos fallos. Se guardan en tu progreso (`personal`), pero desde diciembre de 2026 la app no tiene pantalla para practicarlos: la antigua zona «Para ti» del Skills Lab se retiró con la limpieza del código antiguo;
   - **3 temas para hablar** en voz alta, con las expresiones que tienes que meter.
3. En el móvil no tienes que hacer nada: la app lo añade al abrirse. Nunca reemplaza tu progreso.


## Funcionalidades

- **Academia guiada:** 16 unidades de B2 a C1 en 4 etapas, con clases de 3 bloques de 15 minutos, test por unidad (se aprueba con el 70 %), refuerzo si no apruebas, revisión mensual y vuelta suave tras una pausa. Detalle en [`docs/academia/diseno.md`](docs/academia/diseno.md).
- **Repetición espaciada SM-2** (el algoritmo de SuperMemo, adaptado de [m98/fluent](https://github.com/m98/fluent), licencia MIT): cada respuesta recibe una nota de 0 a 5 y cada ítem tiene su propio factor de facilidad. Los aciertos alejan el repaso y un fallo lo devuelve al principio. El progreso se guarda por id de ítem.
- **Errores recurrentes:** cada ítem pertenece a un patrón (una regla de gramática, un tipo de trampa del español, una función de conversación, un tipo de vocabulario…). La app guarda tus fallos con *tu respuesta → la correcta*; 2–3 fallos = emergente, 4 o más = crítico, y queda superado con 3 aciertos seguidos.
- **Apunte rápido:** tras una clase o reunión marcas los chunks que usaste de verdad, lo que no te salió (vuelve al repaso) y palabras nuevas (van al banco).
- **Banco personal de vocabulario:** apuntas las palabras que oyes en reuniones y entran en tus repasos.
- **Copia de seguridad:** exporta e importa tu progreso en un archivo `.json`. Si el progreso guardado se daña, la app no lo sobrescribe: guarda una copia y te avisa.
- **A prueba de cierres:** si iOS cierra la app a mitad de un bloque, al volver ese mismo día sigues en el mismo paso.
- **PWA instalable y offline.**

## Estructura

```
index.html          Shell de la app (sin build ni CDN de estilos)
css/ui.css          Sistema de diseño (base de estilos, claro/oscuro, componentes ui-)
css/hoy.css         Reproductor de clases y apunte rápido
js/core.js          Núcleo puro y testeable: Util, SRS (SM-2), Errors, Level, racha, estado/importación/fusión, Answer y Train (corrección de los ejercicios)…
js/data_c1.js       Contenido base y configuración
js/content/         Lotes de contenido (lote-NN.js, fuentes-NN.js) y teoría de la academia (teoria-NN.js)
js/academia.js      Programa anterior de 16 unidades: clases, tests, repasos y listening real (lógica pura)
js/b2.js            B2 sólido: unidades, lecciones, test y guía de «Hoy» (lógica pura; reutiliza academia.js)
js/sesion30.js      Ejercicios del reproductor (S30.Ex), cierre de sesión y apunte rápido
js/hoy.js           Reproductor de clases y pantalla del apunte rápido
js/cuenta.js        Cuenta (Firebase) · js/firebase-config.js su configuración
js/app.js           App: Store, Sync/Nube/Cuenta, Content, SRS, Academia, Stats, Views, App
worker/             Corrector con IA (Cloudflare Worker). La app ya no lo usa
manifest.json       Manifest PWA
sw.js               Service worker (network-first con timeout de 3 s)
tests/              Tests (node:test, sin dependencias)
scripts/validate.js Validador del contenido (base y lotes, enlazados en index.html y sw.js)
scripts/runway.js   Días de contenido nuevo que quedan en cada pool (npm run runway)
scripts/serve.js    Servidor local con sincronización automática con progreso/ (npm start)
scripts/onedrive.js Carpeta puente con el iPhone: OneDrive/English20
scripts/nube.js     Guardado en la nube (gist secreto) desde el ordenador, con gh
scripts/fluidez.js  Progreso de la skill /fluidez-activa (estado · registrar · banco)
scripts/nivel.js    Chequeos de nivel de /chequeo-nivel (estado · metricas · registrar)
.claude/skills/     Skills fluidez-activa (tutor), chequeo-nivel (nivel de expresión) y generar-contenido (lotes)
progreso/           Tus datos de fluidez activa (personales: fuera de git)
package.json        Scripts: npm start · npm test · npm run validate · npm run check · npm run runway · npm run fluidez
```

## Tutor de fluidez en Claude Code

La app entrena sobre todo el **reconocimiento**: eliges entre opciones. Para que lo que reconoces te **salga al hablar**, el proyecto incluye la skill `/fluidez-activa` (en `.claude/skills/fluidez-activa/`). Al abrir Claude Code en esta carpeta y escribir `/fluidez-activa` (opcionalmente con un tema), recibes una lección de unos 20 minutos:

| Bloque | Min | Qué entrena |
|---|---|---|
| Calentamiento | 3 | Recuperar los chunks que tocan hoy a partir de situaciones nuevas |
| Chunks nuevos | 4 | 4–5 expresiones completas del tema y una frase personal con cada una |
| Producción forzada | 6 | 3 rondas de 2–4 frases con 3–5 chunks obligatorios, de más a menos guiada, y la última con réplica |
| Circunloquio | 3 | Explicar en inglés una palabra que no sabes, sin decirla (*It's a kind of…*) |
| Ráfaga anti-traducción | 2 | 4 preguntas para responder en menos de 10 s; solo cuenta la soltura |
| Cierre | 1 | Registro automático del progreso y archivo de chunks para la app |

**Cómo se conecta con la app:**
- **De la app al tutor:** con `npm start` es automático (`progreso/app-estado.json`). Sin él, exporta una copia desde el panel y el tutor la encuentra sola (en Descargas, el Escritorio de OneDrive o esta carpeta). De ahí saca tus **errores recurrentes**, las palabras del banco que aún no dominas y **tus últimos retos hablados**: empieza la lección mejorando lo que de verdad dijiste.
- **Del tutor a la app:** al cerrar, `node scripts/fluidez.js banco` crea `progreso/banco-para-app-AAAA-MM-DD.json`. Con `npm start` la app lo añade sola al abrirse; si no, impórtalo. Esos chunks se **añaden** a tu banco y entran en el repaso diario. Tu progreso no cambia.
- **El mismo algoritmo:** el progreso de los chunks usa el SM-2 de `js/core.js`. Un chunk es **activo** cuando lo produces bien en 3 repasos espaciados.

Para ver tu estado sin abrir una lección: `npm run fluidez`.

## Tu nivel de expresión

El objetivo no es aprobar un examen, sino **expresarte con cualquier persona y en cualquier situación**. Por eso se mide la **producción**, no el reconocimiento, con los criterios del MCER para la expresión hablada más la adaptación de registro. El resultado se sitúa en la escala de Cambridge:

| Nivel | B1 | B1+ | B2 | B2+ | C1 | C1+ |
|---|---|---|---|---|---|---|
| Escala Cambridge (aprox.) | 145 | 155 | 165 | 175 | 185 | 195 |

- **Chequeo mensual** (`/chequeo-nivel` en Claude Code, unos 25 minutos). Son 6 tareas comparables de un mes a otro: small talk, contar algo que te pasó, opinar y defenderlo, discrepar o intervenir con Mark, explicar un dato y el mismo mensaje para tu jefe y para un amigo. Se evalúan 6 criterios (**rango, corrección, fluidez, interacción, coherencia y adaptación**), cada uno con una cita tuya como prueba, y un **mapa de situaciones**. Un script añade métricas objetivas: palabras por turno, variedad léxica, conectores, chunks propios y muletillas. Durante el chequeo no hay correcciones: el feedback llega al final.
- **Indicadores continuos** entre chequeos: ritmo y muletillas de tus retos hablados, patrones de error, listening y, desde `/fluidez-activa`, chunks activos, porcentaje de uso espontáneo y la valoración del tutor sobre interacción y adaptación. Se muestran como tendencia, no como nivel.
- **El foco cierra el círculo:** el criterio y la situación más débiles del último chequeo pasan a ser el foco de `/fluidez-activa`, que les dedica una ronda y orienta la elección de tema.
- **En la app:** la tarjeta «Tu nivel de expresión» muestra tu nivel, tu posición en la escala con el objetivo (B2+), la evolución, los criterios, el mapa de situaciones, los puntos fuertes y débiles con su acción, y los indicadores. Importa `progreso/nivel-para-app-AAAA-MM-DD.json`: se añade y no reemplaza nada.
- **Límites:** es una estimación con margen de ± medio nivel, no un certificado. La pronunciación no se evalúa, porque el dictado la convierte en texto.

## Guardado automático en la nube (recomendado)

Una sola vez, en la app del iPhone: tarjeta **«Activa el guardado automático»** → abre la página de GitHub → Expiration: *No expiration* → **Generate token** → copia la llave (`ghp_…`), pégala en la app y pulsa **Conectar**.

A partir de ahí todo es automático:
- Cada respuesta se guarda en un **gist secreto** de tu cuenta de GitHub (`estado.json`). La llave solo da permiso sobre gists y se queda en el dispositivo: nunca va en las copias exportadas.
- El tutor del ordenador (`/fluidez-activa`, `/chequeo-nivel`) lee esa copia con la sesión de GitHub del ordenador (`gh`) y sube ahí lo que prepara para ti. La app lo **añade sola** al abrirse.
- Si practicas en otro dispositivo, al abrir la app se usa lo más reciente. Si has practicado en los dos sin conexión, la app te pregunta con cuál te quedas.
- Privacidad: el gist no aparece en tu perfil ni en buscadores, pero cualquiera que tenga su enlace podría leerlo. No dictes datos de la empresa.

Si no activas la nube, sigue funcionando el puente manual con OneDrive (abajo).

## En el iPhone (uso diario) y el puente con el ordenador

1. **Instalar:** en **Safari**, abre https://alvarobogajo4.github.io/WEB-ENGLISH/ → Compartir → **«Añadir a pantalla de inicio»**. Se abre a pantalla completa y funciona sin conexión.
2. **Clase diaria:** desde el icono. El progreso se guarda en el iPhone (y en tu cuenta, si la tienes).
3. **Antes de una lección con el tutor** (`/fluidez-activa` en el ordenador, 2–3 veces por semana): en la app, **Exportar copia** → *Guardar en Archivos* → OneDrive → **English20**. El tutor busca primero en esa carpeta y usa la copia más reciente.
4. **Después de la lección:** el tutor deja `banco-para-app-….json` (y `/chequeo-nivel`, `nivel-para-app-….json`) en **OneDrive/English20**. En el iPhone: **Importar copia** → Archivos → OneDrive → English20. Solo añade: no borra nada.


## Ejecutar

- **Recomendado en el ordenador:** `npm start` y abre http://127.0.0.1:8080 (otro puerto: `PORT=8091 npm start`). La app se **sincroniza sola** con la carpeta `progreso/`: guarda su estado en `progreso/app-estado.json`, que lee `/fluidez-activa`, y añade sin que hagas nada los archivos que generan las skills (chunks y chequeos de nivel). Sin exportar ni importar. El servidor solo escucha en tu equipo.
- **Rápido:** doble clic en `index.html`. Funciona todo salvo el modo offline y la sincronización; el dictado depende del navegador.
- **Como PWA (instalable y offline):** sírvela por HTTP.
  ```bash
  python -m http.server 8080
  # abre http://localhost:8080
  ```
- **Publicar:** GitHub Pages, en Settings → Pages → Branch `main` / root.

## Desarrollo

No hay dependencias ni paso de build; solo hace falta Node ≥ 20.

```bash
npm run check      # valida el contenido y ejecuta los tests (hazlo antes de cada commit)
npm run validate   # solo el contenido: ids, huecos, opciones, regex de los retos, muletillas…
npm test           # solo los tests del núcleo
```

El validador falla (código 1) si hay errores y muestra como avisos lo que conviene revisar, por ejemplo una respuesta modelo con muletillas que el panel de Delivery penalizaría.

## Persistencia (`localStorage`)

Clave `e20_c1_v1`. Se mantiene desde la v1 y cada versión migra la anterior, así que el progreso antiguo se conserva (`State.normalize` en `js/core.js`):

```js
{
  version: 8,
  streak:      { current, best, lastDate },
  items:       { "MM-007": { ef, reps, interval, due, seen, correct, lapses, lastSeen } }, // SM-2
  errors:      { "g:Present perfect": { label, n, ok, run, last, lastOk, dates, examples } },
  sessions:    [{ date, ts, level, score: { vocab: { ok, total }, grammar, listening, challenges } }],
  custom:      [{ id: "U-…", en, es, example, created }],          // banco personal
  nivel:       [ /* chequeos de /chequeo-nivel */ ],
  fluidez:     { fecha, activos, enUso, sesiones, espontaneoPct, criterios },
  delivery:    [{ date, secs, words, wpm, fillers, authority, social }],
  productions: [{ date, id, scenario, brief, text, spoken, secs, wpm, score, social }], // últimos 30 retos y frases de «Úsalo»
  gym:         { last: { connectors: "YYYY-MM-DD", … } },          // último día de cada zona del Skills Lab
  daily:       { "YYYY-MM-DD": { grammar: [aciertos, total], connectors: […], … } },  // «Mi progreso» (últimos 180 días)
  hoy:         { learned: { "CN-001": "YYYY-MM-DD" }, sessions: [{ date, total, ok, first, secs }], speakAloud, // sesión de 30 min
                 notes: [{ id: "N-…", date, where, es, en }], used: { "CN-001": ["YYYY-MM-DD"] }, logs: [{ date, where, used, notes, words }], // apunte rápido
                 focus: "mix" | "grammar" | "connectors" | "phrasal" | "uoe", topicLast: { "connectors:contrast": "YYYY-MM-DD" } }, // foco y temas
  settings:    { tts, voice: "en-GB" | "en-US" | "en-AU", level: "b2" | "c1", lastExport, produceFirst, synced }
}
```

Desde la limpieza de diciembre de 2026 algunos campos ya no los usa ninguna pantalla (`delivery`, `productions`, `gym`, `personal`, `plan`, `settings.tts/voice/level/produceFirst`, `hoy.focus/topicLast`), pero se conservan tal cual para no perder nada; `sessions` (las sesiones antiguas) sigue contando para tus días de práctica. La academia guarda lo suyo en `academia`, y el bloque en curso va aparte, en `localStorage` (clave `e20_clase_run`), solo para ese día.

## Añadir contenido

El contenido crece **por lotes**: `npm run runway` dice qué pools se quedan sin ítems nuevos en menos de 14 días, y la skill `/generar-contenido` escribe el siguiente `js/content/lote-NN.js` orientado a tus errores reales, lo enlaza en `index.html` y `sw.js` y lo valida. También puedes escribir un lote a mano con el formato de `js/content/lote-02.js`. Las reglas están en la cabecera de `js/data_c1.js`. Las más importantes:

1. Cada ítem necesita un `id` **único y estable**. Añade siempre al final y no renumeres.
2. Indica `level: "b2"` o `"c1"`. Si falta, se usa `POOL_DEFAULT_LEVEL`.
3. **Formato hueco** (`collocations`, `hrVocab`, `grammar`): un solo `___` y `answer` incluido en `options`.
4. **`listening`:** cada línea tiene `who` (`mark`, `sarah` o `jake`) y `answer` es el índice de la opción correcta.
5. **`challenges`:** `mustUse[].m` es una expresión regular y la `modelAnswer` debe cumplirlas todas. Pon `context: "social"` en los retos de conversación informal.
6. **Distractores:** gramaticales pero peores, o con un único error típico del hispanohablante. Nada que se descarte solo por estar mal construido.
7. **`registerUpgrade`:** `tone` puede ser `natural`, `formal` o `buzzword`.
8. Ejecuta `npm run check` antes de hacer commit.

## Ideas para siguientes iteraciones

- Más ejercicios en los temas C1 (inversión, nominalización, concesión): 6–8 por tema.
- Dar un sitio en la academia a los ejercicios que prepara `/plan-del-dia`.
