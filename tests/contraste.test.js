/* Contraste de los colores de texto del sistema de diseño (css/ui.css), en claro y oscuro.
 * Umbral: 4,5:1, el mínimo de WCAG 2.1 AA para texto normal (criterio 1.4.3); la fórmula
 * de luminancia relativa es la de la propia norma. Si un cambio de color baja de ahí,
 * el texto pequeño (etiquetas, notas, pestañas) se lee mal con el móvil al sol. */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

const css = fs.readFileSync(path.join(__dirname, "..", "css/ui.css"), "utf8");

function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/* Bloques de tokens: el primero es el tema claro; el de [data-theme="dark"] el oscuro. */
function tokens(block) {
  const out = {};
  for (const m of block.matchAll(/--ui-([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi)) out[m[1]] = m[2].toLowerCase();
  return out;
}
const light = tokens(css.slice(css.indexOf(":root"), css.indexOf("}", css.indexOf(":root"))));
const darkStart = css.indexOf(':root[data-theme="dark"]');
const dark = tokens(css.slice(darkStart, css.indexOf("}", darkStart)));

/* Cada texto con los fondos sobre los que aparece. */
const PAIRS = [
  ["text", ["bg", "surface", "surface-2"]],
  ["text-2", ["bg", "surface", "surface-2"]],
  ["text-3", ["bg", "surface", "surface-2"]],
  ["accent", ["bg", "surface", "accent-bg"]],
  ["ok", ["bg", "surface", "ok-bg"]],
  ["ko", ["bg", "surface", "ko-bg"]],
  ["on-accent", ["accent"]],
];

for (const [name, t] of [["claro", light], ["oscuro", dark]]) {
  test(`contraste de texto ≥ 4,5:1 en tema ${name}`, () => {
    for (const [fg, bgs] of PAIRS) for (const bg of bgs) {
      assert.ok(t[fg] && t[bg], `falta --ui-${fg} o --ui-${bg} en el tema ${name}`);
      const r = ratio(t[fg], t[bg]);
      assert.ok(r >= 4.5, `--ui-${fg} sobre --ui-${bg} (${name}): ${r.toFixed(2)}:1`);
    }
  });
}
