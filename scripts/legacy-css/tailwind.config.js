/* Genera css/legacy.css: las clases de Tailwind que usan las pantallas antiguas, con
 * colores que salen de variables (--lg-*) para que sigan el modo claro u oscuro.
 * Solo hace falta regenerarlo si una pantalla antigua usa una clase nueva (el test
 * tests/legacy-css.test.js avisa). Desde la raíz del repositorio:
 *   npx tailwindcss@3.4.16 -c scripts/legacy-css/tailwind.config.js -i scripts/legacy-css/in.css -o css/legacy.css --minify
 */
const HUES = ["zinc", "amber", "rose", "emerald", "sky", "violet"];
const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const v = (name) => `rgb(var(--lg-${name}) / <alpha-value>)`;
const colors = { transparent: "transparent", current: "currentColor", inherit: "inherit", white: v("white"), black: "rgb(0 0 0 / <alpha-value>)" };
for (const h of HUES) colors[h] = Object.fromEntries(SHADES.map((s) => [s, v(`${h}-${s}`)]));
module.exports = {
  content: ["./index.html", "./js/app.js", "./js/data_c1.js"],
  theme: {
    colors,
    extend: { fontFamily: { sans: ["-apple-system", "BlinkMacSystemFont", "\"SF Pro Text\"", "\"Segoe UI\"", "system-ui", "sans-serif"] } }
  }
};
