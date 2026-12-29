// En TaskRunner (ejercicios de huecos "fill" y de emparejar "match" de la
// práctica diaria) los <select> no llevaban aria-label: un lector de pantalla
// solo anuncia "combo box" sin decir a qué hueco o elemento corresponde. El
// mismo ejercicio en el simulacro (SimObjetiva, src/app.jsx) ya lleva
// aria-label={`Hueco ${i + 1}`} y aria-label={`Respuesta para ${it.label}`};
// aquí se comprueba que TaskRunner hace lo mismo. No hay framework de render
// de componentes en el repo, así que se comprueba sobre el código fuente,
// como tests/etiquetas-formularios.test.js y el resto de tests de src/app.jsx.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(ROOT, "src", "app.jsx"), "utf8");

function cuerpoDeFuncion(nombre) {
  const inicio = src.indexOf(`function ${nombre}(`);
  assert.ok(inicio >= 0, `no se encontró function ${nombre}`);
  const siguiente = src.indexOf("\nfunction ", inicio + 1);
  return src.slice(inicio, siguiente >= 0 ? siguiente : undefined);
}

test("el hueco de TaskRunner (ejercicio «fill») lleva aria-label con su número", () => {
  const cuerpo = cuerpoDeFuncion("TaskRunner");
  assert.match(cuerpo, /<select className="selInline" aria-label=\{`Hueco \$\{i \+ 1\}`\}/,
    "falta aria-label en el <select> del hueco de TaskRunner");
});

test("el emparejar de TaskRunner (ejercicio «match») lleva aria-label con la etiqueta del elemento", () => {
  const cuerpo = cuerpoDeFuncion("TaskRunner");
  assert.match(cuerpo, /<select className="sel" aria-label=\{`Respuesta para \$\{it\.label\}`\}/,
    "falta aria-label en el <select> de emparejar de TaskRunner");
});
