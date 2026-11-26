/* Prototipo de la sesión de 30 minutos (fase 1): pantalla.
 * Guarda su progreso en localStorage con la clave e20_proto_v1, separada de la app
 * (e20_c1_v1): probar el prototipo no cambia tu progreso real. */
(function () {
  "use strict";
  const C = window.E20_CORE, D = window.E20_DATA, S = window.E20_S30;
  const KEY = "e20_proto_v1";
  const app = document.getElementById("app");

  const load = () => { try { return S.normalize(JSON.parse(localStorage.getItem(KEY) || "null")); } catch { return S.blank(); } };
  const save = (st) => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* modo privado: sigue sin guardar */ } };

  /* h("div.clase", { onclick }, hijos…) — el texto siempre va como textContent (sin HTML inyectado). */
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
    for (const k of kids.flat()) if (k != null && k !== false) el.append(k instanceof Node ? k : document.createTextNode(String(k)));
    return el;
  }
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  /* Frase con el hueco resaltado (o con una expresión resaltada). */
  function sentenceEl(text, highlight) {
    if (highlight) {
      const i = text.toLowerCase().indexOf(highlight.toLowerCase());
      if (i >= 0) return h("p.sentence", text.slice(0, i), h("mark", text.slice(i, i + highlight.length)), text.slice(i + highlight.length));
    }
    const parts = String(text).split("___");
    return h("p.sentence", parts[0], parts.length > 1 ? h("span.gap", "_____") : null, parts.slice(1).join("___"));
  }

  let state = load();
  let run = null; // { session, i, results, blockStart, stepStart, tick }

  /* ------------------------------------------------------------ Inicio */
  function home() {
    stopClock();
    const last = state.sessions[state.sessions.length - 1];
    const learned = Object.keys(state.learned).length;
    app.replaceChildren(
      h("section.hero",
        h("p.eyebrow", "Prototipo · fase 1"),
        h("h1", "Tus 30 minutos de hoy"),
        h("p.muted", "Aprendes 3 chunks nuevos, los practicas escribiendo y repasas lo que toca. Lo hablado, en tus reuniones y clases.")),
      h("ol.plan", S.BLOCKS.map((b) => h("li",
        h("span.num", String(b.n)),
        h("div", h("strong", b.title), h("span.muted.small", b.subtitle)),
        h("span.min", `${b.minutes} min`)))),
      h("label.toggle",
        h("input", { type: "checkbox", checked: state.speakAloud, onchange: (e) => { state.speakAloud = e.target.checked; save(state); } }),
        h("span", h("strong", "Dilo también en voz alta"), h("span.muted.small", "Después de escribir, lo dices. Unos segundos más por ejercicio."))),
      h("button.primary", { onclick: start }, "Empezar"),
      h("p.muted.small.center", last
        ? `Última sesión: ${last.date} · ${last.ok}/${last.total} bien · ${learned} chunks aprendidos`
        : "El prototipo guarda su progreso aparte: no cambia el de la app."),
      h("p.small.center", h("a", { href: "./" }, "Volver a la app actual"))
    );
  }

  /* ------------------------------------------------------------ Sesión */
  function start() {
    const today = C.Util.today();
    const session = S.build(D, state, today, C);
    run = { session, today, i: 0, results: [], blockStart: Date.now(), stepStart: Date.now(), shownBlock: null };
    run.tick = setInterval(updateClock, 1000);
    step();
  }
  function stopClock() { if (run && run.tick) clearInterval(run.tick); }

  function updateClock() {
    const el = document.getElementById("clock");
    if (!el || !run) return;
    const cur = run.session.steps[run.i];
    const secs = (Date.now() - run.blockStart) / 1000, max = S.blockSeconds(cur.block);
    el.textContent = `${mmss(secs)} / ${mmss(max)}`;
    el.classList.toggle("over", secs > max);
  }

  function frame(cur, body) {
    const b = S.BLOCKS.find((x) => x.key === cur.block);
    const pct = Math.round((run.i / run.session.steps.length) * 100);
    app.replaceChildren(
      h("div.topbar",
        h("button.ghost", { onclick: () => { if (confirm("¿Salir de la sesión? Lo respondido ya está guardado.")) home(); }, "aria-label": "Salir" }, "✕"),
        h("span.chip", `${b.n} · ${b.title}`),
        h("span.clock", { id: "clock" }, "")),
      h("div.bar", h("span", { style: `width:${pct}%` })),
      h("section.card.fade", body)
    );
    updateClock();
    const first = app.querySelector("input[type=text], textarea");
    if (first) first.focus({ preventScroll: true });
  }

  function step() {
    const cur = run.session.steps[run.i];
    if (!cur) return home();
    if (run.shownBlock !== cur.block) {
      run.shownBlock = cur.block;
      run.blockStart = Date.now();
      return blockIntro(cur);
    }
    run.stepStart = Date.now();
    const R = RENDER[cur.type];
    frame(cur, R(cur));
  }

  function blockIntro(cur) {
    const b = S.BLOCKS.find((x) => x.key === cur.block);
    const n = run.session.steps.filter((s) => s.block === cur.block).length;
    frame(cur, [
      h("p.eyebrow", `Bloque ${b.n} de ${S.BLOCKS.length} · ${b.minutes} min`),
      h("h2", b.title),
      h("p.muted", b.subtitle),
      cur.block !== "close" ? h("p.small.muted", `${n} pasos. Si se acaba el tiempo, el reloj se pone ámbar y sigue: no se corta nada.`) : null,
      h("button.primary", { onclick: () => { run.blockStart = Date.now(); run.stepStart = Date.now(); frame(cur, RENDER[cur.type](cur)); } }, "Empezar el bloque")
    ]);
  }

  /* Guarda la respuesta y pasa al siguiente paso. */
  function answer(cur, q) {
    const secs = Math.round((Date.now() - run.stepStart) / 1000);
    run.results.push({ id: cur.srs, type: cur.type, q, secs });
    if (cur.srs && q != null) { state = S.record(state, cur.srs, q, run.today, C); save(state); }
  }
  function next() { run.i++; step(); }

  /* Bloque de feedback común: ✓ / ✗, la respuesta, la regla y (opcional) «dilo en voz alta». */
  function feedback(ok, { answer: ans, why, model, extra } = {}) {
    return h("div.fb" + (ok === true ? ".ok" : ok === false ? ".ko" : ""),
      ok === true ? h("p.fbh", "✓ Bien") : ok === false ? h("p.fbh", "✗ No es así") : null,
      ans ? h("p", h("span.muted", "Respuesta: "), h("strong", ans)) : null,
      model ? h("p", h("span.muted", "Un nativo diría: "), h("em", model)) : null,
      why ? h("p.small", why) : null,
      extra || null,
      state.speakAloud && ok !== false ? h("p.small.aloud", "🔊 Ahora dilo en voz alta, una vez, a ritmo normal.") : null);
  }
  const contBtn = (label = "Continuar") => h("button.primary", { onclick: next }, label);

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
      const box = h("div.opts");
      const out = h("div");
      cur.options.forEach((o) => box.append(h("button.opt", { onclick: (e) => {
        const ok = o === cur.answer;
        box.querySelectorAll("button").forEach((b) => { b.disabled = true; if (b.textContent === cur.answer) b.classList.add("right"); });
        if (!ok) e.currentTarget.classList.add("wrong");
        answer(cur, S.quality({ correct: ok }));
        out.replaceChildren(feedback(ok, { answer: ok ? null : cur.answer, why: cur.why }), contBtn());
      } }, o)));
      return [h("p.prompt", cur.prompt), sentenceEl(cur.sentence, cur.highlight), box, out];
    },

    fn(cur) { return RENDER.choose(cur); },

    gapType(cur) {
      let hinted = false;
      const input = h("input", { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", placeholder: "Escribe aquí", "aria-label": "Tu respuesta" });
      const hint = h("div");
      const out = h("div");
      const check = () => {
        if (!input.value.trim()) return input.focus();
        const ok = C.Answer.accepts(input.value, cur.accepted);
        input.disabled = true; actions.remove(); hint.remove();
        const q = S.quality({ correct: ok, hinted });
        answer(cur, q);
        const extra = ok ? null : h("button.link", { onclick: () => {
          // «Lo mío también vale»: otra forma correcta que el contenido no tenía prevista.
          run.results[run.results.length - 1].q = 3;
          state = S.record(state, cur.srs, 3, run.today, C); save(state); next();
        } }, "Lo mío también es correcto");
        out.replaceChildren(feedback(ok, { answer: ok && !cur.model ? null : cur.answer, model: cur.model, why: cur.why, extra }), contBtn());
      };
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
      const actions = h("div.row",
        h("button.primary", { onclick: check }, "Comprobar"),
        cur.hintOptions ? h("button.secondary", { onclick: (e) => {
          hinted = true; e.currentTarget.remove();
          hint.replaceChildren(h("p.small.muted", "Pista (la nota baja un poco):"), h("div.chips", cur.hintOptions.map((o) => h("span.pill", o))));
        } }, "Ver opciones") : null);
      return [h("p.prompt", cur.prompt), cur.source ? h("p.source", cur.source) : null, sentenceEl(cur.sentence), input, hint, actions, out];
    },

    produce(cur) {
      let tries = 0;
      const ta = h("textarea", { rows: "3", autocapitalize: "sentences", spellcheck: "false", placeholder: "Escribe tu frase", "aria-label": "Tu frase" });
      const out = h("div");
      const grade = () => h("div",
        h("p.small.muted", "Compárate con el modelo: ¿lo tuyo es igual de correcto y natural?"),
        h("div.grade", [["wrong", "No era así"], ["almost", "Casi"], ["ok", "Igual de bien"]].map(([v, l]) =>
          h("button.secondary", { onclick: () => { answer(cur, S.quality({ verdict: v })); next(); } }, l))));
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
          h("div.fb" + (used ? ".ok" : ".ko"), h("p.fbh", used ? `✓ Has usado la expresión` : `Esta vez no ha salido «${cur.target}»`),
            h("p", h("span.muted", "Un nativo diría: "), h("em", cur.model)),
            cur.why ? h("p.small", cur.why) : null,
            state.speakAloud && used ? h("p.small.aloud", "🔊 Ahora dilo en voz alta, una vez, a ritmo normal.") : null),
          grade());
      };
      const btn = h("button.primary", { onclick: check }, "Comprobar");
      return [h("p.prompt", cur.prompt), h("p.source", cur.source), ta, btn, out];
    },

    spot(cur) {
      const toks = C.Train.tokens(cur.sentence), right = C.Train.spotIndex(cur.sentence, cur.wrong);
      const box = h("div.tokens"), out = h("div");
      toks.forEach((t, i) => box.append(h("button.tok", { onclick: (e) => {
        const ok = i === right;
        box.querySelectorAll("button").forEach((b, k) => { b.disabled = true; if (k === right) b.classList.add("wrong"); });
        if (!ok) e.currentTarget.classList.add("picked");
        answer(cur, S.quality({ correct: ok }));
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
          const ok = C.Train.orderOk(picked.map((x) => toks[x]), cur.sentence, cur.alt);
          pool.remove(); undo.remove();
          answer(cur, S.quality({ correct: ok }));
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
      const mins = Math.round(run.results.reduce((a, r) => a + r.secs, 0) / 60);
      return [
        h("p.eyebrow", "Hoy"),
        h("div.stats",
          h("div", h("strong", `${ok}/${res.length}`), h("span.small.muted", "bien")),
          h("div", h("strong", String(first)), h("span.small.muted", "a la primera")),
          h("div", h("strong", `${mins} min`), h("span.small.muted", "de práctica"))),
        h("h2", "Llévate esto a tu próxima reunión o clase"),
        h("p.muted.small", "Intenta usar al menos uno. Después, en el apunte rápido (fase 3), marcarás cuál te salió."),
        h("ul.carry", cur.carry.map((c) => h("li", h("strong", c.en), h("span.small.muted", c.tag || c.kind), h("p.small", c.example || c.inContext)))),
        h("button.primary", { onclick: () => {
          state = S.finish(state, run.session, run.results, run.today); save(state); stopClock(); home();
        } }, "Terminar")
      ];
    }
  };

  home();
})();
