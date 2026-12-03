# Revisión del vocabulario · diciembre de 2026

**Alcance:** 64 ítems de `js/data_c1.js`.

| Grupo | Ítems |
|---|---|
| Vida diaria (phrasal verbs, idioms, colocaciones, palabras) | 40 (`EV-001…040`) |
| People Analytics / RR. HH. | 24 (`HR-001…024`) |

**Ningún id ha cambiado**: el progreso guardado sigue siendo válido.

## Fuente y método

- **[Cambridge Dictionary](https://dictionary.cambridge.org/)**: se consultó la entrada de cada expresión y se buscó la acepción que usa el ejercicio. Cuando Cambridge da el nivel MCER de esa acepción (*English Vocabulary Profile*), se anota; si no lo da, el enlace va sin nivel, para no inventarlo.
- Las fuentes están en `js/content/fuentes-01.js`, que añade `ref` a cada ítem por su id sin tocar el ítem (`E20_DATA.addRefs`). La sesión de 30 minutos las muestra tras responder («✓ Comprobado: Cambridge Dictionary (B2)»).

Para cada ítem se comprobó lo siguiente:
1. La explicación en español (`meaningEs`) coincide con una acepción del diccionario.
2. **Solo una de las 4 opciones es correcta**.
3. El nivel de la app es el oficial. Como la app solo distingue B2 y C1, lo que Cambridge marca C1 o C2 pasa a `c1`.

**Resultado:** ninguna explicación estaba mal. Hay 4 ejercicios con una segunda respuesta posible y 6 con el nivel por debajo del oficial.

## A · Ejercicios con más de una respuesta correcta (4)

| Id | Problema | Cambio |
|---|---|---|
| EV-015 *call it a day* | *call it a night* también existe (Cambridge: «to stop what you have been doing in the evening or night») | Opción *night* → *moment* |
| EV-029 *boring* | «The film was so *tiring* that I fell asleep» también tiene sentido | Opción *tiring* → *tired* |
| HR-001 *attrition* | «Our *retention* rate rose to 14%» también era gramatical | La frase añade «more people are leaving» |
| HR-021 *internal mobility* | *internal movement* también se usa en RR. HH. | Opción *movement* → *locomotion* |

## B · Nivel según Cambridge (6), de B2 a C1

- EV-009 *come over* (C1)
- EV-012 *under the weather* (C2)
- EV-013 *be in the same boat* (C2)
- EV-015 *call it a day* (C2)
- HR-010 *workforce* (C2)
- HR-013 *hand in your notice* (C2)

## C · Términos de RR. HH. que no recogen los diccionarios generales (5)

Cambridge y Oxford Learner's no tienen entrada para *time-to-hire* (HR-003), *full-time equivalent* (HR-006), *data cleansing* (HR-007), *workforce planning* (HR-010) ni *employer brand* (HR-020). Se enlaza la palabra clave de cada uno: *hire*, *equivalent*, *cleanse*, *workforce* y *brand*, esta última con su acepción de negocio («the set of qualities that people connect with a particular … organization»). El uso de los términos completos es el habitual en RR. HH., pero **no se ha podido contrastar con una fuente profesional** (CIPD, SHRM, Eurostat). Desde el entorno de trabajo no se pudo acceder a esas webs. **Actualización:** resuelto con SHRM y Eurostat en `2026-12-terminos-hr.md`, que corrige HR-003 y HR-007.

## D · Sin cambios de contenido (54)

Al resto de ítems solo se les añade la fuente.
