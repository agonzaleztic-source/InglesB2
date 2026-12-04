// Los campos de la pantalla de conexión (#ep, #eppass) no están en un
// <form>, así que pulsar Enter no hacía nada: había que ir a buscar el
// botón «Guardar y empezar» con el ratón o el dedo, algo que no espera
// quien viene de cualquier otro formulario de inicio de sesión ni quien
// navega con teclado. Ahora Enter en cualquiera de los dos campos equivale
// a pulsar el botón. No se puede requerir index.html (es una página, no un
// módulo), así que se extrae el cableado como texto —igual que
// tests/accesibilidad-conexion.test.js hace con el click de #go— y se
// ejecuta con vm. No se modifica index.html.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

const m = html.match(/const passWrap = document\.getElementById\("epPassWrap"\);[\s\S]*?eppass"\)\.addEventListener\("keydown", enviarConEnter\);/);
assert.ok(m, "no se encontró el cableado de Enter de #ep/#eppass en index.html");
const src = m[0];

function crearElemento() {
  const listeners = {};
  let clicks = 0;
  return {
    style: { _display: "", set display(v) { this._display = v; }, get display() { return this._display; } },
    disabled: false,
    addEventListener(ev, fn) { listeners[ev] = fn; },
    listeners,
    get clicks() { return clicks; },
    // Un <button disabled>.click() no dispara su propio listener en un
    // navegador real: lo mismo aquí, para no esconder ese caso.
    click() { if (!this.disabled && listeners.click) { clicks++; listeners.click(); } },
  };
}

function cargar() {
  const elementos = { epPassWrap: crearElemento(), ep: crearElemento(), eppass: crearElemento(), go: crearElemento() };
  elementos.go.addEventListener("click", () => {});
  const sandbox = { document: { getElementById(id) { return elementos[id]; } } };
  vm.runInNewContext(src, sandbox);
  return elementos;
}

test("Enter en #ep equivale a pulsar «Guardar y empezar»", () => {
  const elementos = cargar();
  elementos.ep.listeners.keydown({ key: "Enter" });
  assert.equal(elementos.go.clicks, 1);
});

test("Enter en #eppass equivale a pulsar «Guardar y empezar»", () => {
  const elementos = cargar();
  elementos.eppass.listeners.keydown({ key: "Enter" });
  assert.equal(elementos.go.clicks, 1);
});

test("otra tecla distinta de Enter no envía el formulario", () => {
  const elementos = cargar();
  elementos.ep.listeners.keydown({ key: "Tab" });
  elementos.eppass.listeners.keydown({ key: "a" });
  assert.equal(elementos.go.clicks, 0);
});

test("Enter mientras el botón está disabled (comprobando la conexión) no hace nada", () => {
  const elementos = cargar();
  elementos.go.disabled = true;
  elementos.ep.listeners.keydown({ key: "Enter" });
  assert.equal(elementos.go.clicks, 0);
});
