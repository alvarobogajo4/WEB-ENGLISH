/* css/legacy.css sustituye al CDN de Tailwind: es un subconjunto estático generado a partir
 * de las clases que usan las pantallas antiguas. Si una pantalla usa una clase que no está,
 * se vería sin estilo: este test lo detecta. Arreglo: sh scripts/legacy-css/build.sh */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const css = fs.readFileSync(path.join(root, "css/legacy.css"), "utf8");
const own = ["css/ui.css", "css/hoy.css"].map((f) => fs.readFileSync(path.join(root, f), "utf8")).join("\n")
  + fs.readFileSync(path.join(root, "index.html"), "utf8");
const esc = (c) => c.replace(/[:/.[\]%#()',!&>+*]/g, (m) => "\\" + m);

function classTokens(src) {
  const out = new Set();
  for (const m of src.matchAll(/class(?:Name)?\s*=\s*["`]([^"`]*)["`]/g)) {
    // Solo las partes literales: lo que hay dentro de ${…} se revisa en su propia cadena.
    const lit = m[1].replace(/\$\{[^}]*\}?/g, " ");
    for (const t of lit.split(/\s+/)) if (/^[!-]?[a-z][a-z0-9:/.[\]%#(),'_-]*$/i.test(t)) out.add(t);
  }
  // Clases en cadenas sueltas ("text-emerald-300", ternarias, etc.)
  for (const m of src.matchAll(/["`]((?:[a-z:-]*(?:text|bg|border|ring|from|to|via)-(?:zinc|amber|rose|emerald|sky|violet|white)[a-z0-9/.-]*\s*)+)["`]/g))
    for (const t of m[1].split(/\s+/)) if (t) out.add(t);
  return out;
}

test("legacy.css: no carga el CDN de Tailwind y define la paleta clara y oscura", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.ok(!/cdn\.tailwindcss\.com/.test(html));
  assert.ok(html.includes("css/legacy.css"));
  assert.match(css, /prefers-color-scheme: dark/);
  assert.match(css, /--lg-amber-400/);
});

test("legacy.css: cada clase que usan las pantallas antiguas existe", () => {
  const src = fs.readFileSync(path.join(root, "js/app.js"), "utf8");
  const missing = [...classTokens(src)].filter((c) => {
    if (/^(ui-|hoy|fade-in$|group$|peer$)/.test(c)) return false;
    if (own.includes(`.${c}`) || own.includes(`.${c} `)) return false;
    return !css.includes(`.${esc(c)}`);
  });
  assert.deepStrictEqual(missing, [], `Faltan en css/legacy.css: ${missing.join(" ")}`);
});
