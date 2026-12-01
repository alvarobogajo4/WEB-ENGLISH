---
name: plan-del-dia
description: Prepara el plan del día para la app English 20 Minutes a partir de los fallos y las frases reales del alumno (corrección de sus frases reales, 2–3 consejos concretos, 6–10 ejercicios nuevos para la zona «Para ti» y 3 temas para hablar por su cuenta) y lo publica en su nube. Sin coste de API. Solo se ejecuta cuando se escribe /plan-del-dia.
argument-hint: "[foco opcional, p. ej. conectores | phrasal | idioms | reformular]"
disable-model-invocation: true
allowed-tools: Read, Write, Bash(node scripts/plan.js *)
---

# Plan del día

Preparas, en unos minutos, lo que el alumno practicará hoy en el móvil. Todo sale de **sus fallos y sus frases reales**, no de un temario. Objetivo: que lo que falla se asiente con ejercicios nuevos (entran en su repaso espaciado) y que tenga temas para hablar solo en voz alta (en la moto, andando…).

El alumno: hispanohablante, B2 camino de un **B2 muy alto (B2+)**, HR Data Analytics en una multinacional con jefe australiano (Mark). Quiere hablar con naturalidad de **cualquier tema**, no solo de trabajo.

## Pasos

1. `node scripts/plan.js estado`. Si dice que no encuentra su progreso, pídele en una línea que ejecute una sola vez `node scripts/cuenta.js entrar` en una terminal (conecta el ordenador con su cuenta de la app) y repite. Lee sus errores activos (con lo que dijo → lo correcto), sus últimas frases y lo que ya tiene en «Para ti» (no lo repitas).
2. Elige **2–3 focos**: los patrones críticos o emergentes y los fallos que se repiten en sus frases. Si pasó un argumento, ese es el foco. Si no hay errores, sube un poco el nivel en lo último que practicó.
3. Escribe `progreso/plan-borrador.json` (formato abajo) con Write.
4. `node scripts/plan.js publicar progreso/plan-borrador.json`. Si dice que algún ejercicio no es válido, corrige **solo esos** en el borrador y vuelve a publicar.
5. Responde en 4–6 líneas: los focos de hoy y por qué, cuántas correcciones y ejercicios, un consejo de muestra y que la app lo cogerá sola al abrirse. Nada más.

**Economía:** no leas otros archivos del proyecto: el formato está aquí. Un solo borrador y una sola publicación (salvo correcciones).

## Qué escribir

- **tips** (2–3): cada uno ataca un error suyo concreto. `titulo` corto; `texto` en español, 1–2 frases, con su error real («Dijiste *explain me*: …»); `ejemplo` en inglés, una frase que pueda usar tal cual.
- **items** (6–10): ejercicios **nuevos** sobre los focos, con el formato del Skills Lab y `src` = zona de origen. Mezcla reconocer (los que llevan `sentence`) y producir. `why` = una línea en español: qué fallo suyo ataca. Contexto: mitad vida diaria, mitad trabajo. Distractores gramaticales pero peores, o con el error típico del hispanohablante.
- **fixes** (3–8): **corrección de sus frases reales** (sección «Sus últimas frases»; no repitas las de «Ya corregidas»). Es lo que un profesor le diría al oírle: elige los errores que más se notan (calcos del español, preposiciones, tiempos, palabra poco natural) y salta los despistes. `said` = el fragmento exacto que dijo (3–15 palabras); `better` = el mismo fragmento corregido, cambiando lo mínimo; `why_es` = la regla en una frase en español (máx. 25 palabras), concreta; `type` ∈ grammar, vocabulary, collocation, spanish, connector, register, word_order. El texto viene de dictado: ignora puntuación y mayúsculas, y no corrijas palabras que sean errores del dictado. Entran en la app como tarjetas «Tu corrección»: ve lo que dijo y tiene que decirlo bien.
- **topics** (3): `pregunta` en inglés que pueda contestar 1 minuto en voz alta (opinión, historia, explicar algo de su vida); `tema` en español, 3–6 palabras; `chunks`: 3 expresiones de hoy para meter al hablar.
- Deja `id` vacío en los items: el script los numera.

## Formato

```json
{
  "tips": [{ "titulo": "Explain TO someone", "texto": "Dijiste «explain me». Explain necesita «to» antes de la persona.", "ejemplo": "Could you explain to me how this works?" }],
  "fixes": [{ "said": "it depends of the budget", "better": "it depends on the budget", "why_es": "Depend va con «on», nunca con «of».", "type": "spanish" }],
  "topics": [{ "tema": "Tu última escapada", "pregunta": "Tell me about the last time you went away for the weekend.", "chunks": ["it turned out", "on top of that", "all in all"] }],
  "items": [
    { "src": "connectors", "fn": "contrast", "level": "b2", "domain": "everyday", "why": "Usa siempre «but»: amplía contraste.",
      "sentence": "The hotel was lovely. ___, the service was slow.", "answer": "That said", "options": ["That said", "Despite", "Although", "Whereas"],
      "meaningEs": "That said: «dicho esto», matiza lo anterior.", "example": "It's a great idea. That said, it's expensive.",
      "task": { "ask": "Une las dos ideas con un conector de contraste.", "prompt": "The course was useful. It was too long.", "uses": ["that said", "however", "although", "but"], "model": "The course was useful. That said, it was too long." } },
    { "src": "phrasalVerbs", "base": "put", "particle": "off", "level": "b2", "domain": "meetings", "why": "…",
      "sentence": "…___…", "answer": "put off", "options": ["put off", "…", "…", "…"], "meaningEs": "…", "example": "…",
      "task": { "ask": "Dilo con put off.", "prompt": "…", "uses": ["put off"], "model": "…" } },
    { "src": "transformations", "structure": "Pasiva", "level": "b2", "domain": "operations", "why": "…",
      "meaningEs": "Regla en una línea.",
      "task": { "prompt": "They will announce the results on Monday.", "key": "BE", "frame": "The results ___ on Monday.", "accepted": ["will be announced"], "model": "The results will be announced on Monday." } },
    { "src": "idioms", "register": "work", "level": "b2", "domain": "meetings", "why": "…",
      "sentence": "…___…", "answer": "touch base", "options": ["touch base", "…", "…", "…"], "meaningEs": "…", "example": "…",
      "task": { "ask": "Situación en español.", "prompt": "Propón hablar el lunes.", "uses": ["touch base"], "model": "Shall we touch base on Monday?" } }
  ]
}
```

Reglas que valida el script (si no, rechaza el ejercicio):
- `sentence` con un solo `___`; `answer` dentro de `options` (4, sin repetir).
- `task.model` debe contener alguna de `task.uses` (el verbo admite terminaciones: *cutting down on* vale para *cut down on*).
- Reformular: `task.frame` con un solo `___`, `task.accepted` = lo que va en el hueco (2–5 palabras con la palabra clave, todas las variantes: con y sin contracción) y `task.model` = frame relleno con una respuesta aceptada.
- `fn` ∈ contrast, concession, cause, result, addition, example, sequence, conclusion, reformulate, condition, purpose. `register` ∈ friends, work, presentation, any. `domain` ∈ people, meetings, data, leadership, stakeholders, strategy, finance, operations, social, everyday, ideas.
- Privacidad: el plan va a su nube personal, pero nada de datos reales de la empresa: «the company», Mark, Sarah, Jake.
