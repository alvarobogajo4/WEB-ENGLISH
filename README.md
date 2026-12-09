# English Daily

> Antes «English 20 Minutes». La app se llama **English Daily** desde diciembre de 2026 (la sesión principal dura 30 minutos).

## Cómo está organizada (diciembre de 2026)

| Pestaña | Qué hay |
|---|---|
| **Hoy** | Tu próxima clase de la academia (o el test, el refuerzo, la revisión mensual o la vuelta tras una pausa), la semana con objetivo de 3–4 días y el apunte rápido |
| **Temario** | Las 16 unidades por etapas, con el estado de cada clase y bloque. Puedes abrir cualquiera |
| **Progreso** | Programa (unidades aprobadas, bloques hechos, listening real, revisiones mensuales, speaking), constancia y vocabulario activo |
| **Perfil** | Cuenta, «Dilo también en voz alta», copia de seguridad, tutor del ordenador, copia en GitHub (opcional), cerrar sesión y reiniciar progreso |

## La academia (fases 1 a 3, diciembre de 2026)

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
- **Diseño:** `css/ui.css`, el sistema de diseño (claro u oscuro según el dispositivo, tipografía del sistema, un acento ámbar). Las subpáginas, la sesión hablada y su resumen ya usan el sistema de diseño, también el interior de todos sus ejercicios. `css/legacy.css` solo da servicio al código antiguo que ya no se muestra (y aporta la base de estilos): un subconjunto estático de Tailwind (sin CDN, funciona sin conexión) cuyos colores también siguen el modo claro u oscuro. Se regenera con `sh scripts/legacy-css/build.sh` solo si una pantalla antigua usa una clase nueva; `tests/legacy-css.test.js` avisa. Ya no se muestran (el código sigue): las 4 zonas del Skills Lab, el corrector con IA de pago y la antigua pantalla de «Herramientas antiguas».

PWA de **20 minutos diarios** para pasar de **B1+/B2 a un inglés fluido (B2+ → C1)**: conversación con soltura y vocabulario amplio, dentro y fuera del trabajo. El contexto profesional es un perfil de **HR Data Analytics** en una multinacional con **jefe australiano** y proyectos con EE. UU. y Reino Unido.

Objetivo práctico: **conversar con naturalidad** (small talk, contar historias, opinar), **intervenir en reuniones sin bloquearse**, entender a los demás (acentos incluidos), hablar de datos con precisión y presentar ante 30–40 personas.

## La sesión diaria (v2)

Diseñada con las **cuatro áreas de Paul Nation** (estudiar la lengua, entender, expresarse y soltura). La v1 dedicaba unos 15 de los 20 minutos a reconocer (opción múltiple) y menos de 2 a hablar. Para alguien con buen vocabulario pasivo que se bloquea al hablar, era el reparto equivocado.

| Bloque | Min | Qué entrenas | Cómo |
|---|---|---|---|
| **1 · Repaso exprés** | 00–04 | Lo que toca según la repetición espaciada: conversación, reuniones, vocabulario, gramática, una trampa del español y tu banco | 7–8 ítems. En las frases de conversación y reunión, **primero la dices tú** y después ves las opciones. Cada día entra además un ítem de un pool que rota (HR, colocaciones, vocabulario) |
| **2 · Oído** | 04–08 | Entender a Mark (🇦🇺), Sarah (🇬🇧) y Jake (🇺🇸) | 1 audio: preguntas si es nuevo, **dictado con huecos** si ya lo conoces y, al final, **shadowing**: repetir cada frase justo detrás, imitando el ritmo |
| **3 · Soltura 4/3/2** | 08–20 | Que las palabras salgan solas, sin traducir | Un reto (historia, opinión, 1:1, reunión…) contado **tres veces**, en 2:00, 1:30 y 1:00, con los mismos chunks. La app mide tu ritmo en cada ronda. Termina con la **revisión**: tu versión final frente a la modelo |

Cada bloque tiene un reloj de referencia. Si se acaba el tiempo, el bloque no se corta: el reloj pasa a ámbar y sigue contando.

**Fuera de la app** (donde se gana el tiempo de verdad): 20–30 minutos diarios escuchando podcasts o series en inglés australiano o británico sobre temas que te gusten, y una conversación real a la semana (un profesor nativo, o tu 1:1 con Mark preparado con `/fluidez-activa`).

## Tu cuenta y «Mi progreso»

- **Tu cuenta (Firebase, gratis):** entras con email y contraseña (o con Google en el navegador) y tu progreso es el mismo en el iPhone, la tablet y el ordenador.
  - Se sincroniza solo: al abrir la app, al volver a ella y unos segundos después de cada respuesta.
  - Si practicas en dos dispositivos, los progresos **se juntan solos** (`C.Merge` en `js/core.js`): nada se pierde.
  - Cómo crear el proyecto y cómo funciona: [`docs/cuenta-firebase.md`](docs/cuenta-firebase.md).
  - Sin configurar (`js/firebase-config.js` = `null`), la app guarda en el dispositivo como siempre.
- **📈 Mi progreso** (botón en la tarjeta «Hoy»):
  - **zonas de mejora:** tus errores recurrentes y los tipos con menos acierto, cada uno con un botón que abre una tanda de ese punto;
  - **constancia:** racha y días por semana durante 8 semanas, con objetivo de 5;
  - **vocabulario activo:** chunks aprendidos, dominados y usados de verdad;
  - **acierto por tipo:** con la tendencia de los últimos 14 días frente a los 14 anteriores, que sale del registro diario `state.daily`.
- **Actualización automática:** al publicar una versión nueva, la app se recarga sola cuando estás en el inicio; nunca a mitad de un ejercicio.

## Hoy: la sesión de 30 minutos (la principal desde diciembre de 2026)

Al abrir la app, la tarjeta **«Hoy»** tiene un solo botón. La sesión está centrada en **ejercicios**: la práctica oral la cubren tus clases y tus reuniones en inglés, y la app te prepara para ellas.

| Bloque | Min | Qué haces |
|---|---|---|
| **1 · Aprende** | 10 | 3 chunks nuevos al día (un conector, un phrasal verb y una expresión): tarjeta con significado y ejemplos, reconocerlo con opciones y escribir una frase tuya con él |
| **2 · Practica** | 12 | 10 ejercicios con lo de estas dos semanas: ¿qué función cumple el conector?, une las frases, hueco escrito, reformular, encontrar el error y ordenar |
| **3 · Repasa** | 6 | Repaso espaciado (SM-2) escribiendo, sin opciones delante; ver las opciones es una pista que baja la nota |
| **4 · Para esta semana** | 2 | Los 3 chunks que te llevas a tu próxima reunión o clase (también en el inicio, en «Lo de esta semana») |

- Usa el **progreso de siempre**: el repaso espaciado y «Tus errores recurrentes» son los mismos que en el resto de la app, y todo va a la nube si está activada. Cuenta para la racha.
- Si iOS cierra la app a mitad de sesión, al volver ese mismo día sigues en el mismo paso.
- «Dilo también en voz alta» (opcional) añade un paso hablado tras cada respuesta.
- **📝 Apunte rápido (2 min, justo después de una clase o reunión):** marcas dónde fue, qué chunks de estas dos semanas usaste de verdad, lo que quisiste decir y no te salió (en español o como te salió, y cómo se dice bien si lo sabes) y las palabras que oíste.
  - Lo que no te salió entra en **Repasa** desde la sesión siguiente (hasta 3 por sesión, con repaso espaciado). Si aún no sabes cómo se dice, queda **pendiente** y lo completas en el próximo apunte.
  - Las palabras van a tu banco y también entran en Repasa (hasta 2 por sesión).
  - Los chunks usados de verdad se cuentan en el inicio («usados de verdad») y se marcan con ✓ en «Lo de esta semana». Es la mejor señal de vocabulario activo.
- **Foco de la sesión** (en la tarjeta «Hoy»): *Mezcla* (un conector, un phrasal verb y una expresión al día), *Gramática* (Practica con huecos, encontrar el error y ordenar), *Conectores* o *Phrasal verbs* (los 3 chunks nuevos del día son de ese tipo) y *Use of English* (Practica con formato B2 First: partes 1 y 4).
- **🎯 Practica por tema (5–10 min):** tandas de 8 ejercicios de un solo tipo, con subtemas: gramática por tema, conectores por función, phrasal verbs y **Use of English con el formato oficial de Cambridge B2 First** (Reading and Use of English, partes 1–4, según el manual oficial para profesores). Las 4 partes tienen contenido: parte 1 (opción múltiple: colocaciones), parte 2 (huecos abiertos, `openCloze`, 24), parte 3 (formación de palabras, `wordFormation`, 24) y parte 4 (transformaciones, 32). Se aplican las reglas del manual: una sola palabra sin contracciones en la parte 2, la palabra base siempre cambia en la parte 3, 2–5 palabras con la clave sin cambiar en la parte 4 (las contracciones cuentan como dos, salvo *can't*) y la **ortografía exacta** en las partes 2–4 (`C.Uoe` en `js/core.js`; el validador lo exige). Además, **«Texto completo · como en el examen»** (`uoeTexts`): un texto de unas 150 palabras con 8 huecos de la parte 2 o de la parte 3, corregido de una vez; uno por semana. Hay 8 textos (4 de cada parte, lotes 07 y 08), originales y con cada palabra clave contrastada con el Cambridge Dictionary (nivel MCER de la acepción usada). Usan tu mismo progreso (lo que falles vuelve en el repaso) y no cuentan para la racha.
- **Fuentes:** el contenido se contrasta con fuentes oficiales: el manual de B2 First (formato), el Cambridge Dictionary (nivel MCER de cada acepción según el English Vocabulary Profile, ejemplos y *English Grammar Today*) y los Oxford Learner's Dictionaries (listas Oxford 3000/5000). Revisados hasta ahora: conectores y phrasal verbs (`docs/revisiones/2026-11-conectores-phrasal.md`), Use of English (partes 1–4) y gramática, «Encuentra el error» y «Ordena la frase» (`docs/revisiones/2026-11-gramatica.md`). Y expresiones y colocaciones (`docs/revisiones/2026-12-expresiones-colocaciones.md`). Cada ítem revisado lleva `ref: { src, url, level }` y, tras responder, la app muestra «✓ Comprobado: …» con el enlace.
- El resto de la app (sesión clásica de 20 min, Entrenar en silencio, Skills Lab, nivel, estadísticas, banco y copia de seguridad) sigue igual, en **«Más»**.
- Código: lógica en `js/sesion30.js` (probada en `tests/sesion30.test.js`), pantalla en `js/hoy.js`, estilos en `css/hoy.css` (sin dependencias externas). Datos en `state.hoy` (ver «Persistencia»).

## Nivel B2 / C1

En el panel eliges el nivel.
- **B2 (por defecto):** prioriza el contenido B2, es decir, frases directas y gramática base. El C1 solo entra si no queda B2 pendiente.
- **C1:** mezcla todo y añade el registro ejecutivo (*greenlight an initiative, move the needle…*).

La dificultad se adapta: la app te propone subir a C1 cuando superas el 85 % en 5 sesiones seguidas en B2. Si en C1 encadenas 3 sesiones por debajo del 60 %, te sugiere consolidar unos días en B2. Con preguntas de opción múltiple, la zona en la que más se aprende está entre el 70 y el 85 % de aciertos.

## Entrenar en silencio (3 / 5 / 10 min)

Para el gimnasio o el transporte: **todo se hace tocando**, sin hablar, escribir ni escuchar (la voz no suena sola; solo si pulsas «Escuchar»). Cada entrenamiento mezcla, con prioridad a lo que toca repasar y a tus patrones de error:
- **Encuentra el error**: una frase con un error típico del hispanohablante; tocas la palabra que falla.
- **Ordena la frase**: tocas las palabras en orden (preguntas indirectas, adverbios, so/such, inversión…).
- **¿Suena natural?**: la versión de un nativo frente al calco del español.
- **Une las parejas**: colocaciones, phrasal verbs, conectores, idioms y falsos amigos.
- Gramática, vocabulario, conectores, phrasal verbs, idioms, trampas del español y frases de reunión y conversación (los ejercicios de opciones de siempre).
- **Tus correcciones** («¿cuál es la versión correcta?») y tu banco de palabras.

Cada respuesta trae su explicación. Contenido en `js/content/lote-06.js` (pools `errorSpot`, `wordOrder`, `natural`, `match`); lógica en `C.Train` (`js/core.js`).

## Skills Lab: zonas de 5 minutos

La sesión de 20 minutos entrena lo general. El **Skills Lab** sirve para entrenar **a propósito** una destreza concreta, en drills de unos 5 minutos que haces cuando quieras. No cuentan para la racha.

| Zona | Qué te da | Ejemplo |
|---|---|---|
| **Conectores y discurso** | Enlazar ideas como un C1: contraste, concesión, causa, consecuencia, reformular… con su registro (hablado o escrito) | *That said, I'd like to see the numbers first.* |
| **Phrasal verbs** | Los que de verdad usan los nativos en el trabajo y fuera de él | *We need to **cut down on** travel.* |
| **Reformular** | Decir lo mismo con otra estructura, usando una palabra clave (rango gramatical) | *They will announce… → The results **will be announced**…* |
| **Expresiones e idioms** | Idioms actuales, con su registro: con amigos, en el trabajo, en una presentación | *Let's address **the elephant in the room**.* |

**Cada drill tiene 3 pasos**, de reconocer a producir:
1. **Reconoce:** un hueco con opciones exigentes.
2. **Produce:** lo dices tú, hablando o escribiendo, con el elemento de la zona.
3. **Úsalo:** una frase tuya, de tu trabajo o de tu vida. Es el paso que convierte lo que reconoces en lo que dices. Esta frase también llega a `/fluidez-activa`.

**Cómo se corrige lo que produces:**
- Si coincide con la respuesta esperada (sin contar mayúsculas, puntuación ni contracciones), está bien al momento.
- Si no coincide y tienes la **corrección con IA** conectada, Claude la corrige: qué falla, por qué (en español) y cómo lo diría un nativo. Acepta cualquier respuesta correcta, no solo la modelo.
- Sin IA (o sin conexión), ves la respuesta modelo y te autoevalúas: *No era así* / *Casi* / *Igual de bien* (teclas `1`–`3`).

**La zona de hoy:** la app sugiere cada día la zona más débil, teniendo en cuenta tu acierto, tus errores activos y los días que llevas sin tocarla. Además, mete 1 ítem de esa zona en el repaso exprés de la sesión diaria. Los fallos del Skills Lab son patrones de error como los demás: salen en «Tus errores recurrentes» y en «Repasar mis errores».

**Contenido:** 126 ítems para empezar (32 conectores, 32 phrasal verbs, 32 de reformular y 30 idioms). Con un drill de cada zona cada dos días, dan para **1 semana de ítems nuevos**; después siguen los repasos. `npm run runway` avisa de cuándo pedir más a `/generar-contenido`.

## Plan del día (`/plan-del-dia`) y práctica por tu cuenta

Para que lo de cada sesión se **asiente**, el tutor del ordenador prepara cada día un plan a partir de **tus fallos y tus frases reales**. Lo hace con tu suscripción de Claude Code, **sin gastar tokens de API**.

1. En el PC, abre Claude Code en esta carpeta y escribe `/plan-del-dia` (opcionalmente con un foco: `conectores`, `phrasal`…). Tarda un par de minutos.
2. Lee tu progreso de la nube y deja en ella `plan-para-app-AAAA-MM-DD.json` con:
   - **2–3 consejos** sobre errores tuyos concretos («Dijiste *explain me*…»), con una frase lista para usar;
   - **6–10 ejercicios nuevos** sobre esos fallos, que forman la zona **«Para ti»** del Skills Lab. Cada día entran 2 en el repaso exprés, con repetición espaciada, hasta que se fijan;
   - **3 temas para hablar** en voz alta, con las expresiones que tienes que meter.
3. En el móvil no tienes que hacer nada: la app lo añade al abrirse. Nunca reemplaza tu progreso.

**Al terminar cada sesión o drill**, la tarjeta **«Para practicar por tu cuenta»** te da 3 temas para hablar un minuto en voz alta (de camino, en la moto, andando): el reto de hoy contado otra vez sin mirar, lo que no te salió y los temas del plan. Se monta con lo que acabas de hacer, sin IA y sin conexión.

## Corregir lo que dices, gratis

Sin pagar nada, tus frases se corrigen de dos formas:
- **Autocorrección (en la app):** al terminar el reto hablado comparas tu respuesta con la modelo y escribes 1–2 frases tuyas «lo que dije → cómo lo diría». Se guardan como tarjetas **«Tu corrección»**: vuelven en el repaso diario (hasta 3 al día) y tienes que decirlas bien sin mirar.
- **Tu tutor (`/plan-del-dia` en Claude Code, con tu suscripción, sin coste extra):** lee tus últimas frases reales, corrige las que más se notan con la regla en español y te las manda a la app también como «Tu corrección», junto con los ejercicios y consejos del día.

La corrección automática con IA de abajo es **opcional y de pago**; la app no la necesita.

## Corrección con IA (opcional, de pago)

**Cómo funciona, con una analogía:** la app es la web pública, así que no puede guardar la llave de pago de la IA, porque cualquiera podría verla. Por eso hay un **portero** (un pequeño servidor gratuito en Cloudflare, carpeta `worker/`). La app le pasa tu frase junto con *tu* llave de acceso personal. El portero comprueba que eres tú, añade la llave de Anthropic, que solo él conoce, y te devuelve la corrección.

```
App (iPhone / PC) ──frase + llave de acceso──▶ Portero (Cloudflare Worker) ──▶ Claude
                  ◀────── corrección ──────────  (guarda la llave de Anthropic)
```

**Coste mínimo:** se usa `claude-haiku-5-5`, sin «pensamiento», con esfuerzo bajo y respuestas cortas: unos 900 tokens de entrada y 150 de salida, es decir, **unas 0,02 centésimas de dólar por corrección (menos de 0,15 $ al mes con 20 al día)**. Solo se llama a la IA cuando tu frase no coincide con la esperada. Si algún día quieres más matiz, cambia `MODEL` a `claude-opus-5-5` en `worker/wrangler.toml` (unas 40 veces más caro). Protecciones:
- solo responde a la web publicada y a tu ordenador;
- exige tu llave de acceso;
- tiene un límite de 60 correcciones al día (`DAILY_LIMIT`);
- no acepta frases de más de 400 caracteres (ni retos hablados de más de 2.000).

**Qué corrige:**
- **Frases del Skills Lab** («Produce» y «Úsalo»): qué falla, por qué y cómo lo diría un nativo.
- **Tu reto hablado (4/3/2)**: al terminar las 3 rondas, la IA lee la ronda más larga y te devuelve los 2–3 errores que más se notan (🔴🟡🟢, con la regla en español), te pide que **los digas bien antes de ver la solución**, reescribe tu respuesta en **versión B2+** y te da 2–3 expresiones para robar. Está calibrado para un B2 alto: pocos puntos, los que importan. Cuesta algo más que una frase (≈ 0,1 céntimos con Haiku). Con `SPEECH_MODEL = "claude-sonnet-5-5"` en `wrangler.toml` los retos se corrigen con un modelo mejor sin encarecer las frases sueltas.
- **Tus errores vuelven:** cada error corregido se guarda como tarjeta «Tu corrección» (ves lo que dijiste y tienes que decirlo bien) y entra en el repaso espaciado de la sesión diaria, hasta 3 al día. Sus patrones aparecen como «Tus errores · Gramática», «… · Calco del español», etc.

Pon además un límite de gasto mensual en la consola de Anthropic.

**Puesta en marcha (una sola vez, unos 15 minutos, desde el ordenador):**
1. Crea una llave de API en [console.anthropic.com](https://console.anthropic.com) (Settings → API keys) y ponle un límite de gasto (Settings → Limits).
2. Crea una cuenta gratuita en [Cloudflare](https://dash.cloudflare.com/sign-up).
3. En una terminal, dentro de la carpeta `worker/`:
   ```bash
   npm install
   npx wrangler login                      # abre el navegador para autorizar
   npx wrangler kv namespace create LIMITS # copia el id y pégalo en wrangler.toml (quita los #)
   npx wrangler secret put ANTHROPIC_API_KEY   # pega la llave de Anthropic
   npx wrangler secret put ACCESS_KEY          # inventa una llave larga (20+ caracteres) y guárdala
   npx wrangler deploy                      # te da la dirección: https://english20-corrector.<tu-usuario>.workers.dev
   ```
4. En la app (en cada dispositivo): Skills Lab → **Activar la corrección con IA** → pega la dirección y tu llave de acceso → **Conectar**.

**Privacidad:** a la IA solo van tu frase y el ejercicio. La llave de acceso se queda en el dispositivo y no viaja en las copias exportadas. No escribas datos reales de la empresa.

## Funcionalidades

- **Dilo antes de verlo:** en las frases de reunión y conversación (y en el registro C1) primero produces la frase, hablando o escribiendo, y luego eliges entre las opciones. Recuperar algo de memoria fija mucho más que reconocerlo, y es justo el paso de vocabulario pasivo a activo. La nota SM-2 combina las dos cosas: si eliges bien pero tu versión se parece poco a la buena, el ítem vuelve antes. Se puede desactivar en el panel.
- **Dictado de repaso en el listening:** los audios que ya conoces no repiten las mismas preguntas (se acabarían memorizando). Escuchas una frase y escribes las 3 palabras que faltan. Entrena el oído fino: separar palabras en el habla encadenada.
- **Tarjetas del banco con micro:** dices la expresión en voz alta y la app compara tu versión con la buena.
- **Tus retos llegan al tutor:** el texto de cada reto (dictado o escrito) se guarda y `/fluidez-activa` lo usa para darte feedback sobre lo que de verdad dijiste.
- **Repetición espaciada SM-2** (el algoritmo de SuperMemo, adaptado de [m98/fluent](https://github.com/m98/fluent), licencia MIT): cada respuesta recibe una nota de 0 a 5 y cada ítem tiene su propio factor de facilidad. Los aciertos alejan el repaso (1, 6, 15, 38 días… hasta 180) y un fallo lo devuelve al principio para ese mismo día. Las tarjetas de tu banco se autoevalúan con tres botones (*No lo sabía* / *Con dudas* / *Lo sabía*, también con las teclas `1`–`3`): *Con dudas* cuenta como acierto, pero el repaso vuelve antes. Acertar antes de tiempo cuenta en tu historial pero no adelanta el calendario. El progreso de la versión anterior (cajas Leitner) se migra automáticamente.
- **Errores recurrentes:** cada ítem pertenece a un patrón (una regla de gramática, un tipo de trampa del español, una función de conversación, un tipo de vocabulario o un hablante del listening). La app guarda tus fallos con *tu respuesta → la correcta*. Con 2–3 fallos en 30 días el patrón es **emergente** y con 4 o más, **crítico**. Las sesiones diarias dan prioridad a esos patrones, y el botón **Repasar mis errores** prepara un repaso solo con ellos. Un patrón queda **superado** con 3 aciertos seguidos, el último en un día posterior al último fallo.
- **Resumen con avances y foco:** al terminar ves qué patrones has superado, cuáles empeoran y los 3 en los que conviene centrarse en la próxima sesión.
- **Banco personal de vocabulario:** apuntas las palabras que oyes en reuniones (también desde el móvil) y se repasan como tarjetas: ves el significado en español, intentas decirlo en inglés y te autoevalúas. Las expresiones de los audios se pueden añadir con un clic.
- **Listening con voz por hablante:** Mark habla con voz australiana (`en-AU`) si el dispositivo la tiene. Puedes repetir el audio y ponerlo más lento, y la transcripción aparece al responder.
- **Responder hablando:** dictado con la Web Speech API en inglés británico, americano o australiano. El texto aparece en directo y luego se puede corregir.
- **Panel de Delivery:** tiempo hablado, ritmo (palabras por minuto) y muletillas. En los retos de trabajo marca lo que resta autoridad (*I think, maybe, I'm sorry…*). En los sociales solo marca el relleno (*um, you know, basically…*), porque ahí *I think* es natural. El *sorry* para interrumpir (*Sorry to jump in…*) nunca cuenta.
- **Registro marcado:** las expresiones C1 indican si son naturales, formales o **jerga corporativa** que conviene usar con moderación.
- **Distractores exigentes:** las opciones incorrectas son gramaticales pero peores (tono, matiz) o tienen un único error típico del hispanohablante (*explain you, until Thursday, rotation…*).
- **Privacidad:** el dictado lo procesa el navegador en servidores externos. La app lo avisa: no dictes datos reales de la empresa.
- **Racha diaria y panel de progreso** por bloque y por ámbito (People Analytics, Reuniones, Datos…), con **dominio de 0 a 5 ★**. Las estrellas salen de la precisión (90/80/65/50/30 %), pero 4★ exige tener dominado el 25 % del contenido y 5★, el 50 %. Así acertar unas pocas preguntas fáciles no da la máxima nota.
- **Copia de seguridad:** exporta e importa tu progreso en un archivo `.json` (para no perderlo o pasarlo a otro dispositivo). Si el progreso guardado se daña, la app no lo sobrescribe: guarda una copia y te avisa.
- **Sesión a prueba de recargas:** si recargas o cierras la pestaña a mitad de sesión, al volver continúas donde estabas (ese mismo día). El reloj se pausa mientras la pestaña está oculta.
- **Atajos:** `1`–`4` para elegir opción y `Enter` para continuar. `Esc` pide confirmación antes de salir de la sesión.
- **PWA instalable y offline.**

## Estructura

```
index.html          Shell de la app (Tailwind CDN, tema oscuro)
js/core.js          Núcleo puro y testeable: Util, SRS (SM-2), Errors, Mastery, Level, racha, estado/importación, muletillas, Answer (corrección offline), Gym (zona sugerida)
js/data_c1.js       Contenido base: 300 ítems en 10 pools, más configuración de sesión y niveles
js/content/         Lotes de contenido (lote-NN.js) que añaden ítems a los pools (lote-04 y lote-05: Skills Lab)
worker/             Corrector con IA (Cloudflare Worker): logic.js y handler.js (probados con node:test), index.js (llama a Claude)
js/app.js           App: Store, Content, Stats, Speech, Voice, Session, Views, App
manifest.json       Manifest PWA
sw.js               Service worker (network-first con timeout de 3 s)
icons/icon.svg      Icono
tests/              Tests del núcleo (node:test, sin dependencias)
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

Cómo se forma la sesión (`SESSION_MIX` y `SESSION_ROTATION` en `data_c1.js`):

| Bloque | Nivel B2 | Nivel C1 |
|---|---|---|
| Repaso exprés | 2 conversación + 1 reunión + 1 vocabulario amplio + 2 gramática + 1 trampa + 1 rotatorio (HR → colocación → vocabulario) + hasta 2 de tu banco | 1 + 1 + 1 registro + 1 colocación + 2 gramática + 1 trampa + 1 rotatorio (HR → vocabulario) + banco |
| Oído | 1 audio | 1 audio |
| Soltura 4/3/2 | 1 reto × 3 rondas | 1 reto × 3 rondas |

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
2. **Sesión diaria:** desde el icono. El progreso se guarda en el iPhone.
3. **Antes de una lección con el tutor** (`/fluidez-activa` en el ordenador, 2–3 veces por semana): en la app, **Exportar copia** → *Guardar en Archivos* → OneDrive → **English20**. El tutor busca primero en esa carpeta y usa la copia más reciente.
4. **Después de la lección:** el tutor deja `banco-para-app-….json` (y `/chequeo-nivel`, `nivel-para-app-….json`) en **OneDrive/English20**. En el iPhone: **Importar copia** → Archivos → OneDrive → English20. Solo añade: no borra nada.

Consejos: para hablar, el micrófono del teclado del iPhone suele reconocer mejor que el de la app. Para oír a Mark con acento australiano, descarga una voz en Ajustes → Accesibilidad → Contenido leído → Voces → Inglés (Australia).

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

## Voz: compatibilidad

| Navegador | Audios (síntesis) | Voz australiana para Mark | Dictado (responder hablando) |
|---|---|---|---|
| **Microsoft Edge** | Sí | **Sí, voces "Natural" online** | Sí (necesita internet) |
| Chrome | Sí | Depende de las voces del sistema | Sí (necesita internet) |
| Safari (macOS / iOS) | Sí | Sí, si está instalada en Ajustes → Accesibilidad → Contenido leído | Sí |
| Firefox | Sí | Depende del sistema | No. Se responde por escrito |

Si no hay voz australiana, Mark suena con otra voz inglesa y la app lo avisa. **Para practicar con el acento de tu jefe, usa Microsoft Edge.**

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

La sesión en curso se guarda aparte, en `sessionStorage` (clave `e20_session`), y se descarta al terminar, al salir o al cambiar de día.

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

- Shadowing con micro: comparar lo que repites con la frase original.
- Colocaciones de nivel B2: hoy son todas C1, así que en B2 entran directamente las C1.
- Audios con voz neural pregrabada (mp3) para un acento australiano real en cualquier navegador.
- Plataforma: compilar Tailwind, fuentes locales, iconos PNG, CSP y despliegue en Pages.
