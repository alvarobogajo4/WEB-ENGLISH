# Revisión de conectores y phrasal verbs · noviembre de 2026

**Alcance:** los 64 ítems de `js/content/lote-04.js` (32 conectores `CN-001…032` y 32 phrasal verbs `PV-001…032`).
**Ningún id ha cambiado**: el progreso guardado sigue siendo válido.

## Fuentes y método

| Fuente | Qué se comprobó |
|---|---|
| [Cambridge Dictionary](https://dictionary.cambridge.org/) | Definición y ejemplos de la acepción usada en el ejercicio, y su **nivel MCER**. Cambridge muestra el nivel del *English Vocabulary Profile* en cada acepción |
| [Oxford Learner's Dictionaries](https://www.oxfordlearnersdictionaries.com/) | Segundo contraste de la definición y, cuando la entrada lo indica, el nivel de las listas Oxford 3000/5000 |
| [Cambridge Grammar · In case](https://dictionary.cambridge.org/grammar/british-grammar/in-case) | El contraste *in case* / *if* (CN-031) |

Para cada ítem se comprobó lo siguiente:
1. El significado y el uso del ejercicio coinciden con una acepción del diccionario.
2. **Solo una de las 4 opciones es correcta**: una opción incorrecta no puede ser gramatical y válida en esa frase.
3. El nivel de la app (`b2` / `c1`) coincide con el nivel oficial de esa acepción.

Cada ítem lleva ahora `ref: [{ src, url, level? }]`. La app lo muestra tras responder («✓ Comprobado: Cambridge Dictionary (B2)»). `level` solo aparece cuando la fuente lo da para esa acepción.

**Sin cambios de contenido:** 42 ítems (solo se les añade la fuente).

## A · Ejercicios con más de una respuesta correcta (11)

| Id | Problema | Cambio |
|---|---|---|
| CN-005 *that said* | «*Despite this*, I'd like to see the numbers…» también es correcta | Opción *Despite this* → *Instead* |
| CN-009 *such as* | «…investing in cycling, *for example* Amsterdam…» también es correcta | Opción *for example,* → *so as*; explicación corregida |
| CN-013 *admittedly* | «*Actually*, the first version had bugs, but…» también encaja | Opción *Actually* → *Consequently* |
| CN-014 *though* | «It's noisy at night, *however*.» también es correcta | Opción *however,* → *even though* |
| CN-021 *funnily enough* | «*In contrast*, now I can't stop» es aceptable | Opción *In contrast* → *By the way* |
| CN-025 *consequently* | «…; *actually*, we revised…» es aceptable | Opción *actually* → *otherwise* |
| CN-029 *plus* | *Moreover* y *Furthermore* son correctas (solo difieren en registro) | Opciones → *Besides of*, *On top* |
| CN-030 *take* | Frase rota: con la respuesta quedaba «— take, turnover only tells you…» | Frase → «Some metrics are lagging indicators. ___ turnover, for example: it only tells you what already happened.»; opciones *Take / Put / Give / Consider of* |
| CN-031 *in case* | «Bring a charger *if* the meeting runs late» también es correcta | Frase → «I've already saved a backup copy ___ the server goes down during the demo.» (con *already*, *if* no tiene sentido) |
| PV-003 *take over* | «Sarah will *take on* his accounts» también es correcta (Cambridge: *take something on* = aceptar una responsabilidad) | Opción *take on* → *take in* |
| PV-017 *step down* | «The CEO will *step back*» también es plausible | Opción *step back* → *step up* |

## B · Uso distinto de la definición oficial (3)

| Id | Fuente | Cambio |
|---|---|---|
| CN-022 *on the contrary* | Cambridge: «used to show that you think or feel the opposite of what has just been stated» | Frase → «The team didn't resist the change. ___, they embraced it from day one.»; la tarea, en la misma forma |
| CN-008 *on top of that* | Cambridge: «in addition to something, especially something unpleasant» | Se añade ese matiz a la explicación (el uso positivo no es incorrecto) |
| PV-030 *scale up* | Cambridge: *scale something up*; Oxford: «to increase the size or number of something» (transitivo) | Frase → «If the pilot works, we'll ___ the programme across the whole company.» |

## C · Nivel según el English Vocabulary Profile (13)

- **De C1 a B2** (el nivel oficial es B2 o inferior):
  - conectores: CN-012 *in other words* (B2), CN-013 *admittedly* (B2), CN-016 *which* de relativo (B1), CN-017 *not only* (B2), CN-020 *provided* (B2), CN-022 *on the contrary* (B2; Oxford: C1), CN-025 *consequently* (B2) y CN-028 *while* concesivo (B2);
  - phrasal verbs: PV-024 *pay off* (B2) y PV-027 *lay off* (B2).
- **De B2 a C1:** PV-015 *get back to* (C1), PV-002 *hold off* (C2) y PV-028 *narrow down* (C2). La app solo distingue B2 y C1; el nivel exacto queda en `ref`.

En la app, `b2` significa «contenido central hasta B2». Por eso los ítems de nivel oficial A2 o B1 se quedan en `b2`.

## Fuentes no disponibles

- **British Council LearnEnglish:** bloquea el acceso automático (HTTP 403). No se ha intentado sortear.
- **English Grammar Profile:** su web se dibuja con JavaScript desde servidores externos y no se puede consultar desde el entorno de trabajo. Para la gramática se usa *English Grammar Today* (Cambridge Dictionary).

## Salvaguardas añadidas

- `scripts/validate.js`:
  - `ref` debe apuntar a una fuente oficial reconocida y llevar un nivel MCER válido;
  - un hueco a principio de frase exige una respuesta que empiece en mayúscula (el error que tenía CN-030).
- `tests/fuentes.test.js`: los 64 ítems llevan fuente y las correcciones siguen en su sitio.
