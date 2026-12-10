// Safari en iOS hace zoom automático de toda la página al enfocar un <input>,
// <textarea> o <select> cuyo font-size calculado sea menor que 16px. El campo
// de la pantalla de conexión (#setup input, index.html) y los <select> de los
// ejercicios de huecos (.sel/.selInline, src/app.jsx) llevaban 15px: cada vez
// que alguien los tocaba desde el móvil la página saltaba de tamaño. Este
// test falla si alguien vuelve a bajar esos font-size de 16px.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");

function fontSizePx(bloque, nombre) {
  const m = bloque.match(/font-size:\s*([\d.]+)px/);
  assert.ok(m, `no se encontró font-size en el bloque de ${nombre}`);
  return Number(m[1]);
}

test("#setup input (index.html) tiene font-size >= 16px", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const m = html.match(/#setup input\{[^}]*\}/);
  assert.ok(m, "no se encontró la regla #setup input en index.html");
  assert.ok(fontSizePx(m[0], "#setup input") >= 16,
    "#setup input debe llevar font-size >= 16px (si no, Safari en iOS hace zoom al enfocarlo)");
});

test(".sel,.selInline (src/app.jsx) tienen font-size >= 16px", () => {
  const src = fs.readFileSync(path.join(ROOT, "src", "app.jsx"), "utf8");
  const m = src.match(/\.sel,\.selInline\{[^}]*\}/);
  assert.ok(m, "no se encontró la regla .sel,.selInline en src/app.jsx");
  assert.ok(fontSizePx(m[0], ".sel,.selInline") >= 16,
    ".sel,.selInline debe llevar font-size >= 16px (si no, Safari en iOS hace zoom al abrir el desplegable)");
});
