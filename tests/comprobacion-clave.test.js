// mensajeDeComprobacionClave(status, cuerpo) decide qué mostrar en #epErr
// cuando index.html comprueba una clave directa de Anthropic con GET
// /v1/models antes de guardarla (paralelo a mensajeDeComprobacion, que hace
// lo mismo con /me para un Worker; ver tests/comprobacion.test.js). El
// formato de error de Anthropic es {error: {type, message}}, no
// {error: "texto"} como en el Worker.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { mensajeDeComprobacionClave } = require("../logica.js");

test("mensajeDeComprobacionClave: 200 no da ningún mensaje", () => {
  assert.equal(mensajeDeComprobacionClave(200, { data: [] }), null);
  assert.equal(mensajeDeComprobacionClave(200, null), null);
});

test("mensajeDeComprobacionClave: 401 y 403 dicen que la clave no vale, aunque no venga cuerpo", () => {
  assert.equal(mensajeDeComprobacionClave(401, null), "La clave no es válida o ha sido revocada.");
  assert.equal(
    mensajeDeComprobacionClave(401, { type: "error", error: { type: "authentication_error", message: "invalid x-api-key" } }),
    "La clave no es válida o ha sido revocada.",
  );
  assert.equal(mensajeDeComprobacionClave(403, {}), "La clave no es válida o ha sido revocada.");
});

test("mensajeDeComprobacionClave: usa el motivo que manda Anthropic en otros errores", () => {
  assert.equal(
    mensajeDeComprobacionClave(429, { type: "error", error: { type: "rate_limit_error", message: "Number of request tokens has exceeded your per-minute rate limit" } }),
    "Number of request tokens has exceeded your per-minute rate limit",
  );
});

test("mensajeDeComprobacionClave: sin cuerpo JSON reconocible, usa un mensaje genérico con el código", () => {
  assert.equal(mensajeDeComprobacionClave(500, null), "No se pudo comprobar la clave (error 500).");
  assert.equal(mensajeDeComprobacionClave(500, {}), "No se pudo comprobar la clave (error 500).");
});

test("mensajeDeComprobacionClave: un error vacío o no textual tampoco se usa", () => {
  assert.equal(mensajeDeComprobacionClave(400, { error: { message: "" } }), "No se pudo comprobar la clave (error 400).");
  assert.equal(mensajeDeComprobacionClave(400, { error: { message: 123 } }), "No se pudo comprobar la clave (error 400).");
  assert.equal(mensajeDeComprobacionClave(400, { error: "texto plano" }), "No se pudo comprobar la clave (error 400).");
});
