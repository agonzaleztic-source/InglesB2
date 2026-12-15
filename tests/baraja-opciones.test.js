const { test } = require("node:test");
const assert = require("node:assert/strict");
const { barajaOpciones } = require("../logica.js");
global.window = {};
require("../banco.js");
const banco = window.BANK;

test("baraja todo el banco sin cambiar respuestas, enunciados, explicaciones ni originales", () => {
  const copia = JSON.parse(JSON.stringify(banco));
  for (const [id, sets] of Object.entries(banco)) {
    for (const d of id === "core" ? [{ questions: sets }] : sets) {
      const nuevo = barajaOpciones(id, d, () => 0);
      if (["r2", "l3"].includes(id) || /^[ws]/.test(id)) {
        assert.deepEqual(nuevo, d);
      } else if (d.questions || d.gaps) {
        const campo = d.questions ? "questions" : "gaps";
        const esperado = d[campo].map(({ opts, correct, ...resto }) => ({
          ...resto, opts: [...opts.slice(1), opts[0]], correct: (correct + opts.length - 1) % opts.length,
        }));
        assert.deepEqual(nuevo, { ...d, [campo]: esperado });
      } else {
        const campo = d.bank ? "bank" : "options";
        assert.notDeepEqual(nuevo[campo], d[campo]);
        assert.deepEqual(nuevo.answers.map(i => nuevo[campo][i]), d.answers.map(i => d[campo][i]));
        assert.deepEqual(nuevo.whys, d.whys);
      }
    }
  }
  assert.deepEqual(banco, copia);
});

test("conserva listas ausentes e índices inválidos sin romper las demás preguntas", () => {
  const opts = ["a", "b"];
  const malas = [null, {}, { correct: 0 }, ...[-1, 2, 0.5, "1"].map(correct => ({ opts, correct }))];
  const check = [...malas, { opts, correct: 0 }];
  assert.deepEqual(barajaOpciones("leccion", { check }, () => 0).check,
    [...malas, { opts: ["b", "a"], correct: 1 }]);
  for (const d of [null, {}, { bank: opts }, { bank: opts, answers: [0, 2] }]) {
    assert.deepEqual(barajaOpciones("r1", d, () => 0), d);
  }
  assert.deepEqual(barajaOpciones("core", {}), {});
});

test("las cuatro posiciones reciben la misma proporción aproximada con semilla fija", () => {
  let semilla = 17;
  const rand = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  const cuenta = [0, 0, 0, 0];
  const d = { questions: [banco.core[0]] };
  for (let i = 0; i < 4000; i++) {
    const [q] = barajaOpciones("core", d, rand).questions;
    assert.equal(q.opts[q.correct], "had known");
    cuenta[q.correct]++;
  }
  for (const n of cuenta) assert.ok(n > 900 && n < 1100, cuenta.join(", "));
});
