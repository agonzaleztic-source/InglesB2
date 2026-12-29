// El click de #go (pantalla de conexión, index.html) comprobaba la conexión
// con /me antes de guardar un Worker (ver tests/accesibilidad-conexion.test.js
// y tests/comprobacion.test.js), pero no comprobaba nada al pegar una clave
// directa de Anthropic: una clave caducada o mal copiada solo se descubría
// dentro de la app, al generar el primer ejercicio. Ahora también se
// comprueba con GET /v1/models (no gasta cupo) antes de guardarla. No se
// puede requerir index.html (es una página, no un módulo), así que se
// extrae el click de #go como texto —igual que los tests citados arriba—
// y se ejecuta con vm. No se modifica index.html.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

const m = html.match(/const goBtn = document\.getElementById\("go"\);[\s\S]*?\r?\n\r?\n {2}document\.getElementById\("free"\)/);
assert.ok(m, "no se encontró el click de #go en index.html");
const clickSrc = m[0].replace(/\r?\n {2}document\.getElementById\("free"\)$/, "");

function crearElemento(valorInicial = "") {
  let vecesEnfocado = 0;
  const listeners = {};
  return {
    value: valorInicial,
    textContent: "",
    disabled: false,
    addEventListener(ev, fn) { listeners[ev] = fn; },
    listeners,
    get vecesEnfocado() { return vecesEnfocado; },
    focus() { vecesEnfocado++; },
  };
}

function cargarClick({ fetchImpl, ep = "" }) {
  const elementos = {
    go: crearElemento(),
    ep: crearElemento(ep),
    eppass: crearElemento(),
    epErr: crearElemento(),
  };
  let guardadoEn = null;
  let arrancadoCon = null;
  let peticion = null;
  const sandbox = {
    document: {
      getElementById(id) { return elementos[id]; },
    },
    localStorage: { setItem(k, v) { guardadoEn = { k, v }; } },
    fetch(url, opts) { peticion = { url, opts }; return fetchImpl(url, opts); },
    AbortController: class { constructor() { this.signal = {}; } abort() {} },
    setTimeout,
    clearTimeout,
    mensajeDeComprobacion: require("../logica.js").mensajeDeComprobacion,
    mensajeDeComprobacionClave: require("../logica.js").mensajeDeComprobacionClave,
    start(cfg) { arrancadoCon = cfg; },
    CFG_KEY: "aptis-conexion",
  };
  vm.runInNewContext(clickSrc, sandbox);
  return {
    elementos,
    click: () => elementos.go.listeners.click(),
    guardado: () => guardadoEn,
    arranque: () => arrancadoCon,
    peticion: () => peticion,
  };
}

test("clave válida (200 de /v1/models): guarda y arranca en modo key, sin tocar el foco del aviso", async () => {
  const { elementos, click, guardado, arranque, peticion } = cargarClick({
    ep: "sk-ant-buena123",
    fetchImpl: async () => ({ status: 200, json: async () => ({ data: [] }) }),
  });
  await click();
  assert.equal(elementos.epErr.vecesEnfocado, 0);
  assert.ok(guardado(), "debe guardar la clave comprobada");
  assert.equal(arranque().mode, "key");
  assert.equal(arranque().key, "sk-ant-buena123");
  assert.equal(peticion().url, "https://api.anthropic.com/v1/models");
  assert.equal(peticion().opts.headers["x-api-key"], "sk-ant-buena123");
});

test("clave rechazada (401): el foco vuelve al aviso, no se guarda", async () => {
  const { elementos, click, guardado } = cargarClick({
    ep: "sk-ant-mala",
    fetchImpl: async () => ({ status: 401, json: async () => ({ error: { type: "authentication_error", message: "invalid x-api-key" } }) }),
  });
  await click();
  assert.equal(elementos.epErr.textContent, "La clave no es válida o ha sido revocada.");
  assert.equal(elementos.epErr.vecesEnfocado, 1, "el foco debe volver al aviso de error");
  assert.equal(guardado(), null, "no debe guardarse una clave rechazada");
});

test("sin red o Anthropic no responde: el foco vuelve al aviso y un segundo intento guarda sin comprobar", async () => {
  let llamadas = 0;
  const { elementos, click, guardado, arranque } = cargarClick({
    ep: "sk-ant-loquesea",
    fetchImpl: async () => { llamadas++; throw new Error("network error"); },
  });
  await click();
  assert.match(elementos.epErr.textContent, /no se pudo comprobar la clave/i);
  assert.equal(elementos.epErr.vecesEnfocado, 1);
  assert.equal(guardado(), null);

  await click();
  assert.equal(llamadas, 1, "el segundo clic no debe repetir la comprobación que ya falló");
  assert.ok(guardado(), "el segundo clic debe guardar sin comprobar");
  assert.equal(arranque().mode, "key");
});

test("mientras comprueba la clave, avisa en el aviso y desactiva el botón", async () => {
  let resolverFetch;
  const { elementos, click } = cargarClick({
    ep: "sk-ant-buena",
    fetchImpl: () => new Promise((resolve) => { resolverFetch = resolve; }),
  });
  const pendiente = click();
  assert.equal(elementos.epErr.textContent, "Comprobando la clave…");
  assert.equal(elementos.go.disabled, true);
  resolverFetch({ status: 200, json: async () => ({ data: [] }) });
  await pendiente;
  assert.equal(elementos.epErr.textContent, "");
  assert.equal(elementos.go.disabled, false);
});
