/* =============================================================================
 * English 20 Minutes — «Hoy»: pantalla de la sesión de 30 minutos
 * -----------------------------------------------------------------------------
 * Pinta la sesión que construye js/sesion30.js (Aprende · Practica · Repasa ·
 * Para esta semana). No guarda nada por su cuenta: todo pasa por un adaptador
 * que le da la app (js/app.js), para que el progreso sea el de siempre:
 *   adapter.view()                    → { items, learned, sessions, speakAloud }
 *   adapter.answer(step, q, example)  → guarda la respuesta (SM-2 + errores)
 *   adapter.finish(session, results)  → cierra la sesión (chunks aprendidos, racha)
 *   adapter.exit()                    → vuelve al inicio
 *   adapter.saveRun(snap) / clearRun() → posición en curso (si iOS cierra la app,
 *                                        al volver se continúa en el mismo paso)
 * Estilos en css/hoy.css (todo bajo .hoy).
 * ========================================================================== */
(function () {
  "use strict";
  const C = window.E20_CORE, D = window.E20_DATA, S = window.E20_S30;

  /* h("div.clase", { onclick }, hijos…) — el texto siempre va como textContent. */
  function h(sel, attrs, ...kids) {
    const [tag, ...cls] = sel.split(".");
    const el = document.createElement(tag || "div");
    if (cls.length) el.className = cls.join(" ");
    if (attrs && (typeof attrs !== "object" || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, "");
      else if (v !== false && v != null) el.setAttribute(k, v);
    }
    for (const k of kids.flat(Infinity)) if (k != null && k !== false) el.append(k instanceof Node ? k : document.createTextNode(String(k)));
    return el;
  }
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  function sentenceEl(text, highlight) {
    if (highlight) {
      const i = text.toLowerCase().indexOf(highlight.toLowerCase());
      if (i >= 0) return h("p.sentence", text.slice(0, i), h("mark", text.slice(i, i + highlight.length)), text.slice(i + highlight.length));
    }
    const parts = String(text).split("___");
    return h("p.sentence", parts[0], parts.length > 1 ? h("span.gap", "_____") : null, parts.slice(1).join("___"));
  }

  let root = null, A = null, run = null;
  const speakAloud = () => !!A.view().speakAloud;

  /* ------------------------------------------------------------ Entrada */
  /* session: una sesión ya construida (p. ej. una tanda de «Practica por tema»);
   * si no se pasa, se construye la sesión diaria de 30 minutos. */
  function start(el, adapter, session = null) {
    root = el; A = adapter;
    const today = C.Util.today();
    session = session || S.build(D, A.view(), today, C);
    begin({ session, today, i: 0, results: [], shownBlock: null });
  }

  /* Continúa una sesión guardada (mismo día). Devuelve false si no es válida. */
  function resume(el, adapter, snap) {
    if (!snap || snap.today !== C.Util.today() || !snap.session || !Array.isArray(snap.session.steps) || !(snap.i < snap.session.steps.length)) return false;
    root = el; A = adapter;
    begin({ session: snap.session, today: snap.today, i: snap.i, results: Array.isArray(snap.results) ? snap.results : [], shownBlock: null });
    return true;
  }

  function begin(r) {
    stop();
    run = { ...r, blockStart: Date.now(), stepStart: Date.now() };
    run.tick = setInterval(updateClock, 1000);
    step();
  }
  function stop() { if (run && run.tick) clearInterval(run.tick); }
  function persist() { A.saveRun({ session: run.session, today: run.today, i: run.i, results: run.results }); }
  function leave() { stop(); run = null; A.clearRun(); A.exit(); }

  function updateClock() {
    const el = root && root.querySelector("#hoy-clock");
    if (!el || !run) return;
    const cur = run.session.steps[run.i];
    if (!cur) return;
    const secs = (Date.now() - run.blockStart) / 1000, max = S.blockSeconds(cur.block, run.session.blocks || S.BLOCKS);
    el.textContent = `${mmss(secs)} / ${mmss(max)}`;
    el.classList.toggle("over", secs > max);
  }

  function frame(cur, body) {
    const b = (run.session.blocks || S.BLOCKS).find((x) => x.key === cur.block);
    const pct = Math.round((run.i / run.session.steps.length) * 100);
    const exit = h("button.ghost", { "aria-label": "Salir de la sesión", onclick: () => {
      if (confirm("¿Salir de la sesión? Lo que has respondido ya está guardado.")) leave();
    } }, "✕");
    root.replaceChildren(h("div.hoy",
      h("div.topbar", exit, h("span.chip", `${b.n} · ${b.title}`), h("span.clock", { id: "hoy-clock" }, "")),
      h("div.bar", { role: "progressbar", "aria-valuenow": String(pct), "aria-valuemin": "0", "aria-valuemax": "100" }, h("span", { style: `width:${pct}%` })),
      h("section.card.fade", body)));
    updateClock();
    window.scrollTo({ top: 0 });
    const first = root.querySelector("input[type=text], textarea");
    if (first) first.focus({ preventScroll: true });
  }

  function step() {
    const cur = run.session.steps[run.i];
    if (!cur) return leave();
    persist();
    if (run.shownBlock !== cur.block) {
      run.shownBlock = cur.block;
      run.blockStart = Date.now();
      // En las tandas por tema, el resumen va directo (sin pantalla de «Empezar el bloque»).
      if (!(cur.block === "close" && run.session.kind === "topic")) return blockIntro(cur);
    }
    run.stepStart = Date.now();
    frame(cur, RENDER[cur.type](cur));
  }

  function blockIntro(cur) {
    const b = (run.session.blocks || S.BLOCKS).find((x) => x.key === cur.block);
    const n = run.session.steps.filter((s) => s.block === cur.block).length;
    frame(cur, [
      h("p.eyebrow", `Bloque ${b.n} de ${(run.session.blocks || S.BLOCKS).length} · ${b.minutes} min`),
      h("h2", b.title),
      h("p.muted", b.subtitle),
      cur.block !== "close" ? h("p.small.muted", `${n === 1 ? "1 paso" : `${n} pasos`}. Si se acaba el tiempo, el reloj se pone ámbar y sigue: no se corta nada.`) : null,
      h("button.primary", { onclick: () => { run.blockStart = Date.now(); run.stepStart = Date.now(); frame(cur, RENDER[cur.type](cur)); } }, "Empezar el bloque")
    ]);
  }

  /* Guarda la respuesta. example = { given, expected } si falla (para «Tus errores recurrentes»). */
  function answer(cur, q, example = null) {
    const secs = Math.min(600, Math.round((Date.now() - run.stepStart) / 1000));
    run.results.push({ id: cur.srs, type: cur.type, q, secs });
    if (cur.srs && q != null) A.answer(cur, q, q < 3 ? example : null);
  }
  function next() { run.i++; step(); }

  /* Fuente con la que se comprobó el ejercicio: «✓ Comprobado: Cambridge Dictionary · B2».
   * ref = { src, url, level } o una lista de ellos. */
  function refEl(ref) {
    const list = (Array.isArray(ref) ? ref : ref ? [ref] : []).filter((r) => r && r.src);
    if (!list.length) return null;
    const link = (r, label) => (/^https:\/\//.test(r.url || "") ? h("a", { href: r.url, target: "_blank", rel: "noopener" }, label) : label);
    // Varias entradas de la misma fuente (p. ej. un texto completo): el nombre una vez y un enlace por palabra.
    const groups = new Map();
    for (const r of list) groups.set(r.src, [...(groups.get(r.src) || []), r]);
    const word = (r) => decodeURIComponent(String(r.url || "").split("/").pop() || "").replace(/-/g, " ");
    return h("p.ref", "✓ Comprobado: ", [...groups.entries()].map(([src, rs], gi) => [gi ? " · " : "",
      rs.length === 1
        ? [link(rs[0], src), rs[0].level ? ` (${rs[0].level})` : ""]
        : [`${src}: `, rs.map((r, i) => [i ? ", " : "", link(r, word(r)), r.level ? ` (${r.level})` : ""])]]));
  }

  function feedback(ok, { answer: ans, why, model, extra } = {}) {
    const cur = run && run.session.steps[run.i];
    return h("div.fb" + (ok === true ? ".ok" : ok === false ? ".ko" : ""),
      ok === true ? h("p.fbh", "✓ Bien") : ok === false ? h("p.fbh", "✗ No es así") : null,
      ans ? h("p", h("span.muted", "Respuesta: "), h("strong", ans)) : null,
      model ? h("p", h("span.muted", "Un nativo diría: "), h("em", model)) : null,
      why ? h("p.small", why) : null,
      extra || null,
      cur ? refEl(cur.ref) : null,
      speakAloud() && ok !== false ? h("p.small.aloud", "🔊 Ahora dilo en voz alta, una vez, a ritmo normal.") : null);
  }
  const contBtn = (label = "Continuar") => {
    const b = h("button.primary", { onclick: next }, label);
    setTimeout(() => b.focus({ preventScroll: true }), 0); // Enter = continuar
    return b;
  };

  const RENDER = {
    card(cur) {
      const c = cur.chunk;
      return [
        h("div.pills", h("span.pill", c.kind), c.tag ? h("span.pill.alt", c.tag) : null, h("span.pill.lvl", c.level.toUpperCase())),
        h("h2.chunk", c.en),
        h("p", c.es),
        h("div.ex", h("p.label", "En contexto"), sentenceEl(c.inContext, c.en)),
        c.example ? h("div.ex", h("p.label", "Otro ejemplo"), h("p.sentence", c.example)) : null,
        h("button.primary", { onclick: () => { answer(cur, null); next(); } }, "Entendido")
      ];
    },

    choose(cur) {
      const box = h("div.opts"), out = h("div");
      cur.options.forEach((o) => box.append(h("button.opt", { onclick: (e) => {
        const ok = o === cur.answer;
        box.querySelectorAll("button").forEach((b) => { b.disabled = true; if (b.textContent === cur.answer) b.classList.add("right"); });
        if (!ok) e.currentTarget.classList.add("wrong");
        answer(cur, S.quality({ correct: ok }), { given: o, expected: cur.answer });
        out.replaceChildren(feedback(ok, { answer: ok ? null : cur.answer, why: cur.why }), contBtn());
      } }, o)));
      return [h("p.prompt", cur.prompt), sentenceEl(cur.sentence, cur.highlight), box, out];
    },

    fn(cur) { return RENDER.choose(cur); },

    gapType(cur) {
      let hinted = false;
      const input = h("input", { type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", placeholder: "Escribe aquí", "aria-label": "Tu respuesta", lang: "en" });
      const hint = h("div"), out = h("div");
      const check = () => {
        if (!input.value.trim()) return input.focus();
        // Use of English: la ortografía cuenta (manual de B2 First); solo se ignoran mayúsculas y puntuación.
        const ok = cur.exact ? cur.accepted.some((a) => C.Answer.norm(a) === C.Answer.norm(input.value)) : C.Answer.accepts(input.value, cur.accepted);
        input.disabled = true; actions.remove(); hint.remove();
        answer(cur, S.quality({ correct: ok, hinted }), { given: input.value.trim(), expected: cur.answer });
        const extra = ok ? null : h("button.link", { onclick: () => {
          // «Lo mío también vale»: otra forma correcta que el contenido no tenía prevista.
          run.results[run.results.length - 1].q = 3;
          A.answer(cur, 3, null);
          next();
        } }, cur.exact ? "Mi respuesta también vale (y está bien escrita)" : "Lo mío también es correcto");
        out.replaceChildren(feedback(ok, { answer: ok && !cur.model ? null : cur.answer, model: cur.model, why: cur.why, extra }), contBtn());
      };
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); check(); } });
      const actions = h("div.row",
        h("button.primary", { onclick: check }, "Comprobar"),
        cur.hintOptions ? h("button.secondary", { onclick: (e) => {
          hinted = true; e.currentTarget.remove();
          hint.replaceChildren(h("p.small.muted", "Pista (la nota baja un poco):"), h("div.chips", cur.hintOptions.map((o) => h("span.pill", o))));
          input.focus();
        } }, "Ver opciones") : cur.hintText ? h("button.secondary", { onclick: (e) => {
          hinted = true; e.currentTarget.remove();
          hint.replaceChildren(h("p.small.muted", `${cur.hintText} (la nota baja un poco)`));
          input.focus();
        } }, "Ver pista") : null);
      return [h("p.prompt", cur.prompt), cur.source ? h("p.source", cur.source) : null, cur.stem ? h("p.stem", cur.stem) : null, sentenceEl(cur.sentence), input, hint, actions, out];
    },

    produce(cur) {
      let tries = 0;
      const ta = h("textarea", { rows: "3", autocapitalize: "sentences", spellcheck: "false", placeholder: "Escribe tu frase", "aria-label": "Tu frase", lang: "en" });
      const out = h("div");
      const grade = () => h("div",
        h("p.small.muted", "Compárate con el modelo: ¿lo tuyo es igual de correcto y natural?"),
        h("div.grade", [["wrong", "No era así"], ["almost", "Casi"], ["ok", "Igual de bien"]].map(([v, l]) =>
          h("button.secondary", { onclick: () => { answer(cur, S.quality({ verdict: v }), { given: ta.value.trim(), expected: cur.model }); next(); } }, l))));
      const check = () => {
        if (!ta.value.trim()) return ta.focus();
        tries++;
        const used = C.Answer.uses(ta.value, cur.uses);
        if (!used && tries < 2) {
          out.replaceChildren(h("div.fb.ko", h("p.fbh", `No veo «${cur.target}» ni otra expresión de este tipo.`), h("p.small", "Inténtalo otra vez: la gracia es usarla.")));
          return ta.focus();
        }
        ta.disabled = true; btn.remove();
        out.replaceChildren(
          h("div.fb" + (used ? ".ok" : ".ko"), h("p.fbh", used ? "✓ Has usado la expresión" : `Esta vez no ha salido «${cur.target}»`),
            h("p", h("span.muted", "Un nativo diría: "), h("em", cur.model)),
            cur.why ? h("p.small", cur.why) : null,
            refEl(cur.ref),
            speakAloud() && used ? h("p.small.aloud", "🔊 Ahora dilo en voz alta, una vez, a ritmo normal.") : null),
          grade());
      };
      const btn = h("button.primary", { onclick: check }, "Comprobar");
      return [h("p.prompt", cur.prompt), h("p.source", cur.source), ta, btn, out];
    },

    /* Texto completo tipo examen (Use of English, partes 2 y 3): 8 huecos dentro del texto
     * que se corrigen juntos, con ortografía exacta. La nota sale del número de aciertos. */
    cloze(cur) {
      const inputs = [];
      const para = h("p.cloze");
      cur.segments.forEach((seg, i) => {
        para.append(seg);
        const g = cur.gaps[i];
        if (!g) return;
        const inp = h("input.gapin", { type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", lang: "en", "aria-label": `Hueco ${g.n}${g.stem ? ` (${g.stem})` : ""}`, placeholder: String(g.n) });
        inputs.push(inp);
        para.append(h("span.gapwrap", inp, g.stem ? h("span.gapstem", g.stem) : null));
      });
      const out = h("div");
      const check = () => {
        if (inputs.some((x) => !x.value.trim()) && !confirm("Hay huecos vacíos. ¿Corregir igualmente?")) return;
        btn.remove();
        const res = cur.gaps.map((g, i) => {
          const given = inputs[i].value.trim();
          const ok = g.accepted.some((a) => C.Answer.norm(a) === C.Answer.norm(given));
          inputs[i].disabled = true; inputs[i].classList.add(ok ? "right" : "wrong");
          return { g, given, ok };
        });
        const nOk = res.filter((r) => r.ok).length, ratio = nOk / res.length;
        const q = ratio >= 0.875 ? 5 : ratio >= 0.625 ? 3 : 1;
        const wrong = res.filter((r) => !r.ok);
        answer(cur, q, wrong.length ? { given: wrong.map((r) => `${r.g.n}: ${r.given || "—"}`).join(" · "), expected: wrong.map((r) => `${r.g.n}: ${r.g.answer}`).join(" · ") } : null);
        out.replaceChildren(
          h("div.fb" + (q >= 3 ? ".ok" : ".ko"), h("p.fbh", `${nOk}/${res.length} bien`),
            wrong.length ? h("ul.summary", wrong.map((r) => h("li", h("strong", `${r.g.n}. ${r.g.accepted.join(" / ")}`), r.given ? h("span.muted", ` (pusiste «${r.given}»)`) : null, h("span.small", ` — ${r.g.why}`)))) : h("p.small", "Todo bien: como en el examen."),
            refEl(cur.ref)),
          contBtn());
      };
      const btn = h("button.primary", { onclick: check }, "Corregir el texto");
      return [h("p.prompt", cur.prompt), h("h2", cur.title), para, btn, out];
    },

    /* Tus apuntes y tu banco: escribes cómo se dice. Si coincide, bien a la primera;
     * si no, ves lo que apuntaste y te puntúas tú (puede haber otra forma correcta). */
    recall(cur) {
      const input = h("input", { type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", placeholder: "En inglés", "aria-label": "Cómo se dice", lang: "en" });
      const out = h("div");
      const check = () => {
        if (!input.value.trim()) return input.focus();
        input.disabled = true; btn.remove();
        const given = input.value.trim();
        if (C.Answer.accepts(given, cur.accepted)) {
          answer(cur, S.quality({ correct: true }));
          out.replaceChildren(feedback(true, { why: cur.why }), contBtn());
          return;
        }
        out.replaceChildren(
          h("div.fb", h("p", h("span.muted", "Lo apuntaste así: "), h("strong", cur.answer)), cur.why ? h("p.small", cur.why) : null),
          h("p.small.muted", "¿Lo tuyo dice lo mismo y es correcto?"),
          h("div.grade", [["wrong", "No era así"], ["almost", "Casi"], ["ok", "Igual de bien"]].map(([v, l]) =>
            h("button.secondary", { onclick: () => { answer(cur, S.quality({ verdict: v }), { given, expected: cur.answer }); next(); } }, l))));
      };
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); check(); } });
      const btn = h("button.primary", { onclick: check }, "Comprobar");
      return [h("p.prompt", cur.prompt), h("p.source", cur.source), input, btn, out];
    },

    spot(cur) {
      const toks = C.Train.tokens(cur.sentence), right = C.Train.spotIndex(cur.sentence, cur.wrong);
      const box = h("div.tokens"), out = h("div");
      toks.forEach((t, i) => box.append(h("button.tok", { onclick: (e) => {
        const ok = i === right;
        box.querySelectorAll("button").forEach((b, k) => { b.disabled = true; if (k === right) b.classList.add("wrong"); });
        if (!ok) e.currentTarget.classList.add("picked");
        answer(cur, S.quality({ correct: ok }), { given: C.Train.core(t), expected: cur.wrong });
        out.replaceChildren(feedback(ok, { answer: C.Train.fixed(cur.sentence, cur.wrong, cur.fix), why: cur.why }), contBtn());
      } }, t)));
      return [h("p.prompt", cur.prompt), box, out];
    },

    order(cur) {
      const { toks, end } = C.Train.orderTokens(cur.sentence);
      const order = C.Train.shuffleOrder(toks.length);
      const picked = [];
      const line = h("p.sentence.built", "…"), pool = h("div.tokens"), out = h("div");
      const redraw = () => { line.textContent = picked.length ? picked.map((k) => toks[k]).join(" ") + (picked.length === toks.length ? end : "") : "…"; };
      order.forEach((k) => pool.append(h("button.tok", { onclick: (e) => {
        picked.push(k); e.currentTarget.disabled = true; redraw();
        if (picked.length === toks.length) {
          const said = picked.map((x) => toks[x]);
          const ok = C.Train.orderOk(said, cur.sentence, cur.alt);
          pool.remove(); undo.remove();
          answer(cur, S.quality({ correct: ok }), { given: said.join(" "), expected: cur.sentence });
          out.replaceChildren(feedback(ok, { answer: ok ? null : cur.sentence, why: cur.why }), contBtn());
        }
      } }, toks[k])));
      const undo = h("button.link", { onclick: () => {
        const k = picked.pop(); if (k == null) return;
        pool.querySelectorAll("button")[order.indexOf(k)].disabled = false; redraw();
      } }, "Deshacer");
      return [h("p.prompt", cur.prompt), line, pool, undo, out];
    },

    close(cur) {
      const res = run.results.filter((r) => r.q != null);
      const ok = res.filter((r) => r.q >= 3).length, first = res.filter((r) => r.q >= 5).length;
      const mins = Math.round(run.results.reduce((a, r) => a + (r.secs || 0), 0) / 60);
      const stats = h("div.stats",
        h("div", h("strong", `${ok}/${res.length}`), h("span.small.muted", "bien")),
        h("div", h("strong", String(first)), h("span.small.muted", "a la primera")),
        h("div", h("strong", `${mins} min`), h("span.small.muted", "de práctica")));
      if (run.session.kind === "topic") {
        return [
          h("p.eyebrow", "Tanda terminada"),
          stats,
          h("p.muted.small", res.length - first
            ? "Lo que no te ha salido a la primera vuelve antes en tu repaso espaciado."
            : "Todo a la primera: estos ejercicios tardarán más en volver."),
          A.again ? h("button.primary", { onclick: () => { A.finish(run.session, run.results); const s0 = run.session; stop(); run = null; A.clearRun(); A.again(s0); } }, "Otra tanda") : null,
          h("button.secondary.wide", { onclick: () => { A.finish(run.session, run.results); leave(); } }, "Volver al inicio")
        ];
      }
      return [
        h("p.eyebrow", "Hoy"),
        stats,
        h("h2", "Llévate esto a tu próxima reunión o clase"),
        h("p.muted.small", "Intenta usar al menos uno. Los tienes también en la pantalla de inicio, en «Lo de esta semana»."),
        h("ul.carry", cur.carry.map((c) => h("li", h("strong", c.en), h("span.small.muted", c.tag || c.kind), h("p.small", c.example || c.inContext)))),
        h("button.primary", { onclick: () => { A.finish(run.session, run.results); leave(); } }, "Terminar")
      ];
    }
  };

  /* ------------------------------------------------------------ Apunte rápido */
  /* Justo después de una clase o reunión, 2 minutos. adapter:
   *   chunks()  → [{ id, en, tag, kind, used }] los de estas dos semanas
   *   pending() → apuntes sin la versión en inglés
   *   save(log, completions) → { used, notes, words, filled }
   *   exit()    → vuelve al inicio */
  function apunte(el, adapter) {
    stop(); run = null;
    root = el;
    const W = S.WHERE;
    let where = null;
    const used = new Set();

    const whereBox = h("div.seg", Object.entries(W).map(([k, label]) => h("button.segbtn", { type: "button", "aria-pressed": "false", onclick: (e) => {
      where = k;
      whereBox.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
    } }, label)));

    const chunks = adapter.chunks();
    const chunkBox = chunks.length
      ? h("div.chips", chunks.map((c) => h("button.chipbtn", { type: "button", "aria-pressed": "false", title: c.tag || c.kind, onclick: (e) => {
          const on = !used.has(c.id);
          if (on) used.add(c.id); else used.delete(c.id);
          e.currentTarget.setAttribute("aria-pressed", String(on));
        } }, c.used ? `${c.en} ✓` : c.en)))
      : h("p.small.muted", "Cuando aprendas chunks en la sesión de «Hoy», aparecerán aquí para marcarlos.");

    // Filas que se añaden: lo que no te salió (es → en) y palabras que oíste (en → es).
    const noteRow = () => h("div.pair",
      h("textarea", { rows: "2", "data-f": "es", placeholder: "Lo que querías decir (en español o como te salió)", "aria-label": "Lo que querías decir" }),
      h("input", { type: "text", "data-f": "en", lang: "en", autocapitalize: "off", autocorrect: "off", spellcheck: "false", placeholder: "Cómo se dice bien (si lo sabes)", "aria-label": "Cómo se dice bien" }));
    const wordRow = () => h("div.pair.two",
      h("input", { type: "text", "data-f": "en", lang: "en", autocapitalize: "off", autocorrect: "off", spellcheck: "false", placeholder: "En inglés", "aria-label": "Palabra en inglés" }),
      h("input", { type: "text", "data-f": "es", placeholder: "Significado", "aria-label": "Significado" }));
    const notes = h("div", noteRow()), words = h("div", wordRow());
    const addBtn = (box, make, max, label) => {
      const b = h("button.link", { type: "button", onclick: () => {
        box.append(make());
        if (box.children.length >= max) b.remove();
        const last = box.lastElementChild.querySelector("textarea, input"); if (last) last.focus();
      } }, label);
      return b;
    };
    const read = (box) => [...box.children].map((row) => Object.fromEntries([...row.querySelectorAll("[data-f]")].map((i) => [i.dataset.f, i.value.trim()])));

    const pending = adapter.pending();
    const pendBox = pending.length ? h("section.block",
      h("h3", `Completa tus apuntes pendientes (${pending.length})`),
      h("p.small.muted", "¿Ya sabes cómo se dice? Al completarlos entran en tu repaso."),
      pending.map((n) => h("div.pend",
        h("p.small", h("span.muted", `${n.date} · `), n.es),
        h("input", { type: "text", "data-id": n.id, lang: "en", autocapitalize: "off", autocorrect: "off", spellcheck: "false", placeholder: "Cómo se dice", "aria-label": `Cómo se dice: ${n.es}` })))) : null;

    const msg = h("p.small.msg", { role: "status" });
    const save = () => {
      const ws = read(words);
      if (ws.some((w) => w.en && !w.es)) { msg.textContent = "Pon el significado de cada palabra (si no, no se puede repasar)."; return; }
      const completions = {};
      if (pendBox) pendBox.querySelectorAll("input[data-id]").forEach((i) => { if (i.value.trim()) completions[i.dataset.id] = i.value.trim(); });
      const r = adapter.save({ where: where || "otra", used: [...used], notes: read(notes), words: ws }, completions);
      done(r);
    };

    const done = (r) => {
      const line = (n, one, many) => `${n} ${n === 1 ? one : many}`;
      const empty = !r.used && !r.notes && !r.words && !r.filled;
      root.replaceChildren(h("div.hoy", h("section.card.fade",
        h("p.eyebrow", "Apunte guardado"),
        h("h2", empty ? "No había nada que guardar" : "Hecho"),
        empty ? h("p.muted", "Si te acuerdas de algo luego, vuelve a abrir el apunte rápido.") : h("ul.summary",
          r.used ? h("li", `✓ ${line(r.used, "chunk usado de verdad", "chunks usados de verdad")}. Es lo que más cuenta.`) : null,
          r.notes ? h("li", `${line(r.notes, "cosa que no te salió", "cosas que no te salieron")}: ${[
            r.notesReady ? `${r.notesReady} entra${r.notesReady === 1 ? "" : "n"} en tu repaso desde la próxima sesión` : "",
            r.notes - r.notesReady ? `${r.notes - r.notesReady} queda${r.notes - r.notesReady === 1 ? "" : "n"} pendiente${r.notes - r.notesReady === 1 ? "" : "s"}: complétal${r.notes - r.notesReady === 1 ? "a" : "as"} en el próximo apunte cuando sepas cómo se dice` : ""
          ].filter(Boolean).join("; ")}.`) : null,
          r.filled ? h("li", `${line(r.filled, "apunte completado", "apuntes completados")}: ya entra${r.filled === 1 ? "" : "n"} en tu repaso.`) : null,
          r.words ? h("li", `${line(r.words, "palabra nueva", "palabras nuevas")} en tu banco.`) : null),
        h("button.primary", { onclick: () => adapter.exit() }, "Volver al inicio"))));
      window.scrollTo({ top: 0 });
    };

    root.replaceChildren(h("div.hoy",
      h("div.topbar", h("button.ghost", { "aria-label": "Salir sin guardar", onclick: () => adapter.exit() }, "✕"), h("span.chip", "Apunte rápido"), h("span.clock", "2 min")),
      h("section.card.fade",
        h("p.muted.small", "Justo después de una clase o una reunión. Lo que no te salió vuelve en tu repaso."),
        pendBox,
        h("section.block", h("h3", "¿Dónde?"), whereBox),
        h("section.block", h("h3", "¿Usaste alguno?"), h("p.small.muted", "Toca los que te salieron, aunque fuera regular."), chunkBox),
        h("section.block", h("h3", "Lo que quisiste decir y no te salió"), notes, addBtn(notes, noteRow, S.MAX_NOTES_PER_LOG, "+ Añadir otra")),
        h("section.block", h("h3", "Palabras o expresiones que oíste"), words, addBtn(words, wordRow, S.MAX_WORDS_PER_LOG, "+ Añadir otra")),
        h("p.small.muted", "Se guarda en tu progreso (y en tu nube privada). No apuntes datos reales de la empresa."),
        msg,
        h("button.primary", { onclick: save }, "Guardar apunte"))));
    window.scrollTo({ top: 0 });
  }

  /* ------------------------------------------------------------ Practica por tema */
  /* adapter: topics() → [{ id, title, subtitle, total, mastered, due, last, subs: [{ key, label, n, desc }], parts }]
   *          startTopic(id, sub) · exit() */
  function topics(el, adapter) {
    stop(); run = null;
    root = el;
    // Subtemas: los 6 con más ejercicios a la vista y el resto en un desplegable.
    const chip = (t, x) => h("button.chipbtn", { onclick: () => adapter.startTopic(t.id, x.key) }, `${x.label} · ${x.n}`);
    const subChips = (t) => {
      if (!t.subs.length) return null;
      const top = t.subs.slice(0, 6), more = t.subs.slice(6);
      return [
        h("div.chips", top.map((x) => chip(t, x))),
        more.length ? h("details.more", h("summary", `Ver todos los temas (${t.subs.length})`), h("div.chips", more.map((x) => chip(t, x)))) : null
      ];
    };
    const card = (t) => {
      const head = h("div.trow",
        h("div", h("h3", t.title), h("p.small.muted", t.subtitle)),
        h("span.small.muted.nowrap", t.total ? `${t.mastered}/${t.total}` : ""));
      const meta = h("p.small.muted", [
        t.due ? `${t.due} para repasar` : "",
        t.last ? `última vez: ${t.last}` : "aún sin practicar"
      ].filter(Boolean).join(" · "));
      if (t.parts) {
        return h("section.block", head, meta, t.subs.map((p) => p.n
          ? h("button.part", { onclick: () => adapter.startTopic(t.id, p.key) }, h("strong", p.label), h("span.small.muted", `${p.desc} · ${p.n} ejercicios`))
          : h("div.part.off", h("strong", p.label), h("span.small.muted", `${p.desc} · Próximamente: con contenido nuevo contrastado con Cambridge.`))));
      }
      return h("section.block", head, meta,
        h("button.primary", { onclick: () => adapter.startTopic(t.id, null) }, `Practicar · ${S.TOPIC_N} ejercicios`),
        subChips(t));
    };
    root.replaceChildren(h("div.hoy",
      h("div.topbar", h("button.ghost", { "aria-label": "Volver", onclick: () => adapter.exit() }, "✕"), h("span.chip", "Practica por tema"), h("span.clock", "5–10 min")),
      h("section.card.fade",
        h("p.muted.small", "Tandas cortas de un solo tipo. Usan tu mismo progreso: lo que falles vuelve en el repaso de tu sesión diaria. No cuentan para la racha."),
        adapter.topics().map(card))));
    window.scrollTo({ top: 0 });
  }

  window.E20_HOY = { start, resume, stop, apunte, topics };
})();
