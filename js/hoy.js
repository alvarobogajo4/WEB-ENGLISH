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
    if (text == null || text === "") return null;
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
      if (!(cur.block === "close" && run.session.kind !== "daily")) return blockIntro(cur);
    }
    run.stepStart = Date.now();
    frame(cur, RENDER[cur.type](cur));
  }

  function blockIntro(cur) {
    const b = (run.session.blocks || S.BLOCKS).find((x) => x.key === cur.block);
    const n = run.session.steps.filter((s) => s.block === cur.block).length;
    frame(cur, [
      h("p.eyebrow", b.label || `Bloque ${b.n} de ${(run.session.blocks || S.BLOCKS).length} · ${b.minutes} min`),
      h("h2", b.title),
      h("p.muted", b.subtitle),
      cur.block !== "close" ? h("p.small.muted", `${n === 1 ? "1 paso" : `${n} pasos`}. Si se acaba el tiempo, el reloj cambia de color y sigue: no se corta nada.`) : null,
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
  /* Escucha del tema de la unidad: enlaces externos con voces reales (BBC, ABC, ELLLO, TED). */
  function realEl(list) {
    if (!list || !list.length) return null;
    return h("div.real",
      h("p.eyebrow", "Escucha del tema · voces reales"),
      h("p.small", "Del tema de la unidad. Antes de escuchar, lee lo que tienes que buscar; mientras, apúntalo; después, escucha otra vez con la transcripción delante."),
      list.map((r) => h("div.realitem",
        h("p.label", r.site),
        h("a.reallink", { href: r.url, target: "_blank", rel: "noopener", lang: "en" }, r.title, " ↗"),
        h("p.small.muted", r.voices, ". ", r.has),
        h("p.small", h("strong", "Busca: "), r.focus))));
  }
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
  const quiet = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Anillo con el porcentaje de aciertos: se llena y el número cuenta hasta el resultado. */
  function ringEl(pct, good) {
    const R = 52, L = 2 * Math.PI * R, NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 120 120"); svg.setAttribute("aria-hidden", "true");
    const circ = (cls) => { const c = document.createElementNS(NS, "circle"); c.setAttribute("cx", "60"); c.setAttribute("cy", "60"); c.setAttribute("r", String(R)); c.setAttribute("class", cls); svg.append(c); return c; };
    circ("trk");
    const val = circ("val");
    val.style.strokeDasharray = String(L);
    val.style.strokeDashoffset = String(L);
    const num = h("b", quiet() ? `${pct} %` : "0 %");
    const box = h("div.ring" + (good ? "" : ".low"), { role: "img", "aria-label": `${pct} % de aciertos` }, svg, num);
    const fin = () => { val.style.strokeDashoffset = String(L * (1 - pct / 100)); };
    if (quiet()) { fin(); return box; }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fin();
      const t0 = performance.now(), dur = 1100;
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        num.textContent = `${Math.round(pct * e)} %`;
        if (k < 1 && num.isConnected) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }));
    return box;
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
      return [h("p.prompt", cur.prompt), cur.source ? h("p.source", cur.source) : null, sentenceEl(cur.sentence, cur.highlight), box, out];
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
        input.disabled = true; input.classList.add(ok ? "right" : "wrong"); actions.remove(); hint.remove();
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
      const line = h("p.sentence.built", { lang: "en", "aria-live": "polite" }, h("span.ph", "…")), pool = h("div.tokens"), out = h("div");
      // Cada palabra elegida entra como una ficha; al deshacer, se quita la última.
      const redraw = () => {
        const full = picked.length === toks.length;
        line.classList.toggle("done", full);
        if (!picked.length) return line.replaceChildren(h("span.ph", "…"));
        const have = line.querySelectorAll(".bw").length;
        if (have > picked.length) line.lastElementChild.remove();
        else { if (!have) line.replaceChildren(); line.append(h("span.bw", toks[picked[picked.length - 1]] + (full ? end : ""))); }
      };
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

    /* Empareja: toca una palabra en inglés y su significado (en cualquier orden). Si es su
     * pareja, las dos se marcan y se apagan; si no, tiemblan. Cada palabra cuenta en tu repaso:
     * bien a la primera si nunca la emparejaste mal. */
    match(cur) {
      const P = cur.pairs, miss = new Map(P.map((p) => [p.id, 0])), out = h("div");
      let sel = null, left = P.length;
      const count = h("p.mcount", { "aria-live": "polite" }, `0 de ${P.length}`);
      const btn = (i, side) => h("button.mt", { type: "button", lang: side, "aria-pressed": "false", "data-i": String(i), "data-side": side,
        onclick: (e) => tap(e.currentTarget) }, side === "en" ? P[i].en : P[i].es);
      const colEn = h("div", cur.en.map((i) => btn(i, "en"))), colEs = h("div", cur.es.map((i) => btn(i, "es")));
      const tap = (b) => {
        if (!sel || sel.dataset.side === b.dataset.side) {
          if (sel) sel.setAttribute("aria-pressed", "false");
          sel = sel === b ? null : b;
          if (sel) sel.setAttribute("aria-pressed", "true");
          return;
        }
        const a = sel; sel = null; a.setAttribute("aria-pressed", "false");
        if (a.dataset.i === b.dataset.i) {
          [a, b].forEach((x) => { x.classList.remove("miss"); x.classList.add("done"); x.disabled = true; });
          left--; count.textContent = `${P.length - left} de ${P.length}`;
          if (!left) finish();
          return;
        }
        // Fallo: cuenta para las dos palabras en inglés implicadas.
        const en = a.dataset.side === "en" ? a : b;
        const id = P[Number(en.dataset.i)].id;
        miss.set(id, miss.get(id) + 1);
        [a, b].forEach((x) => { x.classList.remove("miss"); void x.offsetWidth; x.classList.add("miss"); setTimeout(() => x.classList.remove("miss"), 450); });
      };
      const finish = () => {
        const secs = Math.min(600, Math.round((Date.now() - run.stepStart) / 1000));
        const per = Math.max(1, Math.round(secs / P.length));
        for (const p of P) {
          const ok = miss.get(p.id) === 0, q = S.quality({ correct: ok });
          run.results.push({ id: p.id, type: "match", q, secs: per });
          A.answer({ ...cur, srs: p.id, pool: p.pool }, q, ok ? null : { given: "(emparejada mal)", expected: `${p.en} = ${p.es}` });
        }
        const bad = P.filter((p) => miss.get(p.id));
        out.replaceChildren(
          h("div.fb" + (bad.length ? ".ko" : ".ok"),
            h("p.fbh", bad.length ? `${P.length - bad.length} de ${P.length} a la primera` : "✓ Todas a la primera"),
            bad.length ? h("ul.summary", bad.map((p) => h("li", h("strong", { lang: "en" }, p.en), ` = ${p.es}`))) : null,
            bad.length ? h("p.small", "Estas vuelven antes en tu repaso.") : null),
          contBtn());
      };
      return [h("p.eyebrow", "Empareja"), h("p.prompt", "Une cada palabra con su significado. Toca una de cada columna."), count, h("div.match", colEn, colEs), out];
    },

    /* ¿Está bien dicha? Una frase completa: decides si es correcta o tiene un error. */
    judge(cur) {
      const card = h("p.jcard", { lang: "en" }, cur.shown), out = h("div");
      const pick = (saysRight, b) => {
        const ok = saysRight === cur.isRight;
        row.querySelectorAll("button").forEach((x) => { x.disabled = true; });
        b.classList.add("pick");
        card.classList.add(ok ? "right" : "wrong");
        answer(cur, S.quality({ correct: ok }), { given: saysRight ? "Correcta" : "Tiene un error", expected: cur.correct });
        const [pre, post] = cur.parts || [cur.correct, ""];
        const fix = cur.isRight ? null : h("p.jfix", { lang: "en" }, pre, h("del", cur.used), " ", h("ins", cur.answer), post);
        out.replaceChildren(feedback(ok, {
          why: cur.why,
          extra: cur.isRight ? h("p.small", h("span.muted", "Era correcta: "), h("em", { lang: "en" }, cur.correct)) : [h("p.small.muted", "Así se dice bien:"), fix]
        }), contBtn());
      };
      const row = h("div.jrow",
        h("button.jbtn.ok", { type: "button", onclick: (e) => pick(true, e.currentTarget) }, "✓ Correcta"),
        h("button.jbtn.ko", { type: "button", onclick: (e) => pick(false, e.currentTarget) }, "✗ Tiene un error"));
      return [h("p.eyebrow", "¿Está bien dicha?"), h("p.prompt", "Léela como si la oyeras en una reunión. ¿Un nativo la diría así?"), card, row, out];
    },

    /* ---------------- Academia ---------------- */

    /* Tarjeta informativa (objetivo de la unidad, explicación pendiente…). */
    info(cur) {
      return [
        cur.eyebrow ? h("p.eyebrow", cur.eyebrow) : null,
        h("h2", cur.title),
        (cur.body || []).map((p) => h("p", p)),
        h("button.primary", { onclick: () => { answer(cur, null); next(); } }, "Continuar")
      ];
    },

    /* Teoría: puntos en español, ejemplos en inglés y la fuente. */
    theory(cur) {
      return [
        h("p.eyebrow", `Explicación · ${cur.n} de ${cur.of}`),
        h("h2", cur.title),
        h("ul.points", cur.points.map((p) => h("li", p))),
        cur.examples.length ? h("div.ex", h("p.label", "Ejemplos"), cur.examples.map((e) => h("div.exrow", h("p.sentence", { lang: "en" }, e.en), e.es ? h("p.small.muted", e.es) : null))) : null,
        cur.warn ? h("p.warn", "⚠ ", cur.warn) : null,
        refEl(cur.ref),
        h("button.primary", { onclick: () => { answer(cur, null); next(); } }, "Entendido")
      ];
    },

    /* Ficha de una lección B2 (js/b2.js): forma, usos con ejemplos de trabajo, contraste,
     * palabras señal, error típico, inglés americano y fuentes. */
    ficha(cur) {
      const ex = (list) => (list || []).length ? h("div.fx-ex", list.map((e) => h("div.exrow", h("p.sentence", { lang: "en" }, e.en), e.es ? h("p.small.muted", e.es) : null))) : null;
      return [
        h("p.eyebrow", `Ficha · ${cur.lesson || ""}`),
        h("h2", cur.title),
        h("p.fx-lead", cur.lead),
        h("div.fx-sec", h("p.label", "Cómo se forma"),
          h("dl.fx-form", (cur.form || []).map(([k, v]) => [h("dt", k), h("dd", { lang: "en" }, v)]))),
        h("div.fx-sec", h("p.label", "Cuándo se usa"),
          h("ol.fx-uses", (cur.uses || []).map((u) => h("li", h("p", u.t), ex(u.ex))))),
        cur.contrast ? h("div.fx-sec.fx-contrast", h("p.label", "Ojo con la diferencia"), h("p", cur.contrast.t), ex(cur.contrast.ex)) : null,
        (cur.signals || []).length ? h("div.fx-sec", h("p.label", "Palabras que suelen acompañarlo"), h("div.fx-chips", cur.signals.map((x) => h("span.fx-chip", { lang: "en" }, x)))) : null,
        cur.warn ? h("div.fx-warn",
          h("p.label", "Error típico"),
          h("p.fx-wrong", { lang: "en" }, "✗ ", cur.warn.wrong),
          h("p.fx-right", { lang: "en" }, "✓ ", cur.warn.right),
          h("p.small", cur.warn.why)) : null,
        cur.us ? h("p.fx-us.small", h("strong", "🇺🇸 Inglés americano: "), cur.us) : null,
        refEl([...(cur.ref || []), ...(cur.bc ? [cur.bc] : [])]),
        h("button.primary", { onclick: () => { answer(cur, null); next(); } }, "Entendido, a practicar")
      ];
    },

    /* Escribir: un texto corto con lo de la unidad. Se compara con la lista de
     * comprobación y, si existe, con un texto modelo. La clase C guarda tu texto. */
    write(cur) {
      const ta = h("textarea", { rows: cur.short ? "4" : "8", autocapitalize: "sentences", spellcheck: "false", lang: "en", placeholder: "Escribe en inglés", "aria-label": "Tu texto" });
      const count = h("p.small.muted", "0 palabras");
      ta.addEventListener("input", () => { const n = (ta.value.trim().match(/\S+/g) || []).length; count.textContent = `${n} ${n === 1 ? "palabra" : "palabras"}`; });
      const checks = h("div.checks", (cur.checks || []).map((c) => h("label.check", h("input", { type: "checkbox" }), h("span", c))));
      const out = h("div");
      const done = () => {
        if (!ta.value.trim()) return ta.focus();
        ta.disabled = true; btn.remove();
        if (!cur.short && A.academy) A.academy("writing", cur.unit, { text: ta.value.trim() });
        const n = checks.querySelectorAll("input:checked").length, total = (cur.checks || []).length;
        out.replaceChildren(
          h("div.fb",
            total ? h("p.fbh", `Has marcado ${n} de ${total}`) : null,
            cur.model ? [h("p.small.muted", "Un texto modelo para comparar (no es la única forma correcta):"), h("p.model", { lang: "en" }, cur.model)]
              : h("p.small", "Esta unidad aún no tiene texto modelo. Repasa tu texto con la lista: si falta algo, añádelo."),
            !cur.short ? h("p.small.muted", "Tu texto queda guardado en tu progreso.") : null,
            speakAloud() ? h("p.small.aloud", "🔊 Léelo ahora en voz alta, una vez, a ritmo normal.") : null),
          contBtn());
      };
      const btn = h("button.primary", { onclick: done }, "He terminado");
      return [h("p.eyebrow", cur.short ? "Tus frases" : "Escribir"), h("p.prompt", cur.task), ta, count,
        (cur.checks || []).length ? [h("p.small.muted", "Antes de terminar, marca lo que has usado:"), checks] : null, btn, out];
    },

    /* Decirlo en corto: 1 minuto en voz alta. Después, el modelo y la autoevaluación con los
     * 4 criterios del speaking de Cambridge (manual de B2 First, glosario de criterios). */
    speak(cur) {
      const CRIT = [
        ["gv", "Grammar and Vocabulary", "Gramática y palabras adecuadas a la tarea, con variedad y control."],
        ["dm", "Discourse Management", "Ideas claras, relevantes y conectadas (conectores), sin repetir lo mismo."],
        ["pr", "Pronunciation", "Se te entiende: sonidos, acento de palabra y de frase, entonación."],
        ["ic", "Interactive Communication", "Desarrollas más que el mínimo y propones o preguntas. Si hablas solo, piensa en cómo seguiría la conversación."]
      ];
      const scores = {};
      const clock = h("p.bigclock", "1:00"), out = h("div");
      let timer = null, left = cur.secs;
      const stopTimer = () => { if (timer) clearInterval(timer); timer = null; };
      const grade = () => {
        stopTimer(); go.remove(); end.remove();
        const saveBtn = h("button.primary", { disabled: true, onclick: () => {
          if (A.academy) A.academy("speaking", cur.unit, { ...scores });
          answer(cur, null); next();
        } }, "Guardar y seguir");
        out.replaceChildren(
          h("div.fb", h("p.label", "Un modelo (más largo que tu minuto)"), h("p.model", { lang: "en" }, cur.model), refEl(cur.ref)),
          h("h3", "¿Cómo te ha salido?"),
          h("p.small.muted", "Los 4 criterios con los que Cambridge evalúa el speaking."),
          h("div", CRIT.map(([k, name, desc]) => h("div.crit", h("p", h("strong", name)), h("p.small.muted", desc),
            h("div.seg", [[1, "A mejorar"], [2, "Regular"], [3, "Bien"]].map(([v, l]) => h("button.segbtn", { type: "button", "aria-pressed": "false", onclick: (e) => {
              scores[k] = v;
              e.currentTarget.parentNode.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
              saveBtn.disabled = Object.keys(scores).length < CRIT.length;
            } }, l)))))),
          saveBtn);
      };
      const go = h("button.primary", { onclick: () => {
        go.disabled = true; go.textContent = "Hablando…"; end.hidden = false;
        timer = setInterval(() => {
          left--; clock.textContent = mmss(Math.max(0, left));
          if (left <= 0) { clock.classList.add("over"); grade(); }
        }, 1000);
      } }, "Empezar · 1 minuto");
      const end = h("button.secondary", { hidden: true, onclick: grade }, "He terminado");
      return [
        h("p.eyebrow", "Decirlo en corto · en voz alta"),
        h("p.prompt", cur.brief),
        cur.phrases.length ? [h("p.label", "Usa al menos dos de estas"), h("div.chips", cur.phrases.map((p) => h("span.pill", { lang: "en" }, p)))] : null,
        cur.framework.length ? [h("p.label", "Estructura"), h("ol.points", cur.framework.map((f) => h("li", f)))] : null,
        h("p.small.muted", "Prepáralo 30 segundos sin escribir. Luego habla 1 minuto seguido: si te atascas, reformula y sigue."),
        clock, go, end, out
      ];
    },

    /* Listening real: examen de muestra oficial de Cambridge. Se escucha fuera de la app
     * (PDF + audio del ZIP oficial) y aquí se corrige con la clave oficial. */
    listen(cur) {
      const t = cur.task, a = t.audio, answers = {}, out = h("div");
      const when = a.from ? `del minuto ${a.from} al ${a.to}${a.approx ? " (aproximado: lo he medido por las pausas; la grabación anuncia cada parte)" : ""}` : `unos ${a.minutes} minutos`;
      const rows = t.questions.map((q) => {
        if (t.choices) {
          return h("div.lq", h("span.lqn", String(q.n)), h("div.seg.wrap", t.choices.map((c) => h("button.segbtn", { type: "button", "aria-pressed": "false", "aria-label": `Pregunta ${q.n}: ${c}`, onclick: (e) => {
            answers[q.n] = c;
            e.currentTarget.parentNode.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
          } }, c))));
        }
        const inp = h("input", { type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", lang: "en", "aria-label": `Pregunta ${q.n}`, placeholder: "Tu respuesta" });
        inp.addEventListener("input", () => { answers[q.n] = inp.value; });
        return h("div.lq", h("span.lqn", String(q.n)), inp);
      });
      const check = () => {
        const r = window.E20_ACADEMIA.checkListening(t, answers);
        if (r.res.some((x) => !x.given) && !confirm("Hay preguntas sin responder. ¿Corregir igualmente?")) return;
        btn.remove(); skip.remove();
        if (A.academy) A.academy("listening", cur.unit, { ok: r.ok, total: r.total });
        answer(cur, null);
        const wrong = r.res.filter((x) => !x.ok);
        out.replaceChildren(h("div.fb" + (r.ok / r.total >= 0.6 ? ".ok" : ".ko"),
          h("p.fbh", `${r.ok}/${r.total} bien`),
          wrong.length ? h("ul.summary", wrong.map((x) => h("li", h("strong", `${x.n}. ${x.key}`), x.given ? h("span.muted", ` (pusiste «${x.given}»)`) : h("span.muted", " (sin respuesta)")))) : h("p.small", "Todo bien."),
          h("p.small", "Para entender los fallos: vuelve a escuchar solo esa parte con la pregunta delante. La clave oficial está en el PDF de respuestas del mismo ZIP."),
          refEl(t.ref)), contBtn());
      };
      const btn = h("button.primary", { onclick: check }, "Corregir con la clave oficial");
      const skip = h("button.link", { onclick: () => { answer(cur, null); next(); } }, "Ahora no puedo escuchar: lo dejo para luego");
      return [
        h("p.eyebrow", `Listening real · ${t.exam} · examen de muestra ${t.paperN} · parte ${t.part}`),
        h("h2", "Escucha voces reales y responde"),
        h("ol.points",
          h("li", "Descarga el examen oficial (ZIP de Cambridge, unos ", String(t.mb), " MB; mejor con wifi, una sola vez): ", h("a", { href: t.zip, target: "_blank", rel: "noopener" }, "descargar el ZIP"), "."),
          h("li", "Abre el PDF «", h("em", t.pdf), "» y busca la parte ", String(t.part), ". ", t.task),
          h("li", "Antes de escuchar (2 min): lee las preguntas y subraya las palabras clave."),
          h("li", "Escucha el audio «", h("em", a.files.join("», «")), "», ", when, ". Cada fragmento suena dos veces, como en el examen."),
          h("li", "Apunta tus respuestas abajo y corrige.")),
        h("p.small.muted", "La clave admite como opcionales las palabras entre paréntesis y, en las respuestas escritas, la ortografía cuenta."),
        h("div.lqs", rows), btn, skip, out,
        realEl(cur.real)
      ];
    },

    /* Expresiones de los audios antiguos (voces sintéticas): se pueden guardar en tu banco. */
    glossary(cur) {
      return [
        h("p.eyebrow", "Expresiones útiles de la unidad"),
        h("p.small.muted", "Salen de los audios de práctica antiguos de la app. Guarda en tu banco las que quieras repasar."),
        h("ul.gloss", cur.items.map((g) => h("li", h("span", h("strong", { lang: "en" }, g.en), h("span.small.muted", ` — ${g.es}`)),
          A.addWord ? h("button.link", { onclick: (e) => { A.addWord(g.en, g.es); e.currentTarget.disabled = true; e.currentTarget.textContent = "✓ En tu banco"; } }, "Guardar") : null))),
        h("button.primary", { onclick: () => { answer(cur, null); next(); } }, "Continuar")
      ];
    },

    close(cur) {
      const res = run.results.filter((r) => r.q != null);
      const ok = res.filter((r) => r.q >= 3).length, first = res.filter((r) => r.q >= 5).length;
      const mins = Math.round(run.results.reduce((a, r) => a + (r.secs || 0), 0) / 60);
      const stats = h("div.stats",
        h("div", h("strong", `${ok}/${res.length}`), h("span.small.muted", "bien")),
        h("div", h("strong", String(first)), h("span.small.muted", "a la primera")),
        h("div", h("strong", `${mins} min`), h("span.small.muted", "de práctica")));
      const k = run.session.kind;
      if (k === "clase" || k === "leccion" || k === "test" || k === "refuerzo" || k === "mensual" || k === "reenganche" || k === "errores") {
        const pct = res.length ? Math.round((ok / res.length) * 100) : null;
        const graded = k === "test" || k === "mensual";
        const pass = window.E20_ACADEMIA ? window.E20_ACADEMIA.PASS : 70;
        const finishAnd = (then) => { const r = A.finish(run.session, run.results) || {}; stop(); run = null; A.clearRun(); then(r); };
        return [
          h("p.eyebrow", k === "leccion" ? "Lección terminada" : k === "clase" ? "Bloque terminado" : k === "test" ? "Test terminado" : k === "mensual" ? "Revisión mensual terminada" : "Hecho"),
          pct != null ? ringEl(pct, pct >= pass) : null,
          res.length ? stats : null,
          graded && pct != null ? h("h2", k === "test" ? (pct >= pass ? `Aprobado: ${pct} %` : `${pct} %: toca refuerzo`) : `${pct} %`) : null,
          h("p.muted.small", k === "test"
            ? (pct >= pass ? "Unidad cerrada. Lo que has fallado vuelve en tu repaso espaciado." : `Se aprueba con el ${pass} %. La siguiente clase será un refuerzo con lo que has fallado; después repites el test.`)
            : res.length && res.length - first ? "Lo que no te ha salido a la primera vuelve antes en tu repaso espaciado." : "Tu progreso está guardado."),
          A.again ? h("button.primary", { onclick: () => finishAnd(() => A.again()) }, "Siguiente") : null,
          h("button.secondary.wide", { onclick: () => finishAnd(() => A.exit()) }, "Volver a Hoy")
        ];
      }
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

  window.E20_HOY = { start, resume, stop, apunte };
})();
