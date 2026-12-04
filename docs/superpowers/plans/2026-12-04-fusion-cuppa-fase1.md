# Fusión Cuppa → Ruta B2 · Fase 1 (contenido) — plan de implementación

> **Para agentes:** ejecutar tarea a tarea (Codex implementa; Claude revisa cada tarea antes de la siguiente). Los pasos usan casillas `- [ ]`.

**Objetivo:** el banco sin clave de Ruta B2 incorpora las 192 preguntas de gramática y las 152 colocaciones de Cuppa, sin cambiar la interfaz.

**Arquitectura:** los datos de Cuppa se copian con un importador reproducible a `datos/` (global `window.CUPPA`); un conversor puro los transforma al formato de `BANK.core` y los añade al cargar la página. El tope del historial de vistas sube a 1.500.

**Tecnología:** JavaScript clásico (scripts sin módulos, con `module.exports` condicional como `parse-json.js`), React ya existente en `src/app.jsx` → `app.js` con `npm run build`, tests con `node --test`.

**Diseño:** `docs/superpowers/specs/2026-12-04-fusion-cuppa-ruta-b2-design.md` (leerlo antes de empezar).

## Restricciones globales

- Sin dependencias nuevas; sin peticiones externas; CSP de `index.html` sin tocar.
- No modificar las entradas existentes de `banco.js` ni el cobro, el Worker, los prompts o los textos legales.
- El orden de los datos de Cuppa es un contrato (no reordenar; lo nuevo, siempre al final).
- Tras cambiar `src/app.jsx`: `npm run build` y subir `app.js`. Tras añadir archivos que la app carga: añadirlos a `SHELL` en `sw.js` (subiendo `VERSION`) y a `PUBLICOS` en `publicar.mjs`.
- `npm test` en verde al final de cada tarea. Rama `fusion-cuppa`; un PR al terminar; nada se fusiona sin orden del titular (un push a `master` publica en Pages).
- Commits en español, en imperativo.

## Decisiones de este plan (desviaciones del diseño, a criterio de Claude)

- **Formación de palabras (100) y cultura británica (60) no entran en Core:** la primera es de respuesta escrita sin opciones y la segunda no tiene hueco «___» (Core exige ambos). Van a «Hoy» en la fase 2. **Destrezas** tampoco entran en esta fase: su formato no encaja sin reescribir; van a «Hoy» como «destreza del día».
- **Historial de vistas:** se usa la huella existente `fp(q.q)`, no ids nuevos; basta porque el texto de Cuppa es estable.
- Las explicaciones de Cuppa están en inglés (su método); se importan tal cual. La nota en español de cada unidad se añade a `deep.rule`.

## Puntos de revisión (casos que ningún test cubre por sí solo)

1. Usuario con progreso antiguo (`seen` de 260 huellas) → la app sigue funcionando y conserva lo visto. Test en la tarea 4.
2. Dos preguntas cuyas huellas `fp` coinciden (mismos 45 primeros caracteres alfanuméricos) → la segunda se descarta y aparece en el informe, no rompe el test de duplicados. Test en la tarea 2.
3. `datos/` no carga (CUPPA indefinido) → el conversor no hace nada y la app funciona como hoy. Test en la tarea 2.
4. Sin conexión tras la primera visita → los archivos nuevos están en `SHELL`. Test en la tarea 3.
5. Fallo en Core con una pregunta importada en modo sin clave → «Explícamelo mejor» muestra `deep` y no intenta llamar al modelo. Test en la tarea 2 (toda entrada importada lleva `deep` válido).

---

### Tarea 1: Importador y datos de Cuppa

**Archivos:**
- Crear: `tools/importar-cuppa.mjs`, `datos/cuppa-gramatica.js`, `datos/cuppa-destrezas.js` (generados), `tests/datos-cuppa.test.js`
- Modificar: `CLAUDE.md` (añadir la sección «Criterios de calidad del contenido» de `CuppaEnglish/CLAUDE.md`, literal)

**Interfaces:**
- Produce: `window.CUPPA.grammar` (24 unidades `{title, level, ex, rule, es, qs}`, cada pregunta `[frase, correcta, mal1, mal2, explicación, {mal: porqué}]`) y `window.CUPPA.colloc` (152 entradas `[frase, correcta, mal1, mal2, explicación]`), más `reading/listening/writing/speaking/british/wordform` sin uso en esta fase.

- [ ] **Paso 1: test que falla** — `tests/datos-cuppa.test.js` (cargar `datos/cuppa-gramatica.js` y `datos/cuppa-destrezas.js` con `vm.runInNewContext` en un sandbox `{window:{}}`, como `banco-core.test.js`):
  - `CUPPA.grammar.length === 24` y la suma de `qs.length` es `192`; `CUPPA.colloc.length === 152`.
  - `sandbox.window.DATA === undefined` (no se filtra la global de Cuppa).
  - Contrato de orden: `sha256(CUPPA.colloc.map(c => c[0]).join("\n"))`, `sha256(CUPPA.wordform.map(w => w[0]).join("\n"))` y `sha256(CUPPA.grammar.map(u => u.title).join("\n"))` son iguales a tres constantes fijadas en el test (calcularlas una vez tras la primera importación y escribirlas en el test con un comentario: «si cambia, el progreso importado de Cuppa apunta a otra cosa»).
- [ ] **Paso 2:** `node --test tests/datos-cuppa.test.js` → FALLA (no existen los archivos).
- [ ] **Paso 3: `tools/importar-cuppa.mjs [ruta-a-CuppaEnglish]`** (por defecto `../CuppaEnglish`): lee `js/data/grammar.js` y `js/data/skills.js`, sustituye la línea `window.DATA = …` por `window.CUPPA = window.CUPPA || {};` y el prefijo `DATA.` al inicio de línea por `CUPPA.`, añade una cabecera `/* Copiado de cuppa-english@<commit corto> por tools/importar-cuppa.mjs. No editar a mano. */` y escribe `datos/cuppa-gramatica.js` y `datos/cuppa-destrezas.js`. Falla con un mensaje claro si no encuentra la ruta.
- [ ] **Paso 4:** ejecutar `node tools/importar-cuppa.mjs`, fijar las tres huellas en el test, `node --test tests/datos-cuppa.test.js` → PASA.
- [ ] **Paso 5:** añadir a `CLAUDE.md` los criterios de calidad de Cuppa. Commit: «Importa los datos de gramática y destrezas de Cuppa».

### Tarea 2: Conversor a `BANK.core`

**Archivos:**
- Crear: `conversor-cuppa.js`, `tests/conversor-cuppa.test.js`

**Interfaces:**
- Consume: `window.CUPPA` (tarea 1).
- Produce:
  - `convertirCuppa(C) -> { core: Array<EntradaCore>, informe: { gramatica: number, colocaciones: number } }` (con `C` indefinido o sin datos: `{ core: [], informe: { gramatica: 0, colocaciones: 0 } }`).
  - `anadirAlBanco(bank, entradas, fp) -> { anadidas: number, duplicadas: string[] }`: añade al final de `bank.core` las entradas cuya `fp(q)` no esté ya; `duplicadas` lista las `q` descartadas.
  - `posicionCorrecta(q) -> 0|1|2` = `[...q].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 3`.
  - `EntradaCore = { q, opts (3), correct, tag, why, deep: { rule, mistake, examples: [{ en, es }] }, origen: "cuppa" }`.
  - Al final del archivo, solo en navegador: `if (window.BANK && window.CUPPA) anadirAlBanco(window.BANK, convertirCuppa(window.CUPPA).core, fpBanco)`, con `fpBanco` igual a la `fp` de `app.jsx` (`String(s||"").toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,45)`).

- [ ] **Paso 1: tests que fallan** en `tests/conversor-cuppa.test.js` (cargar con `require`):
  - Gramática: la pregunta `["Listen! Somebody ___ at the door.","is knocking","knocks","knock","'Listen!' tells us…",{knocks:"…",knock:"…"}]` de una unidad `{title:"Present simple vs present continuous", rule:"R", es:"E", ex:["A","B"]}` da `opts[correct] === "is knocking"`, `correct === posicionCorrecta(q)`, los otros dos en el orden original, `tag === "Present simple vs present continuous"`, `why` = la explicación, `deep.rule === "R E"`, `deep.mistake` contiene `«knocks»:` y `«knock»:`, `deep.examples` = `[{en:"A",es:""},{en:"B",es:""}]`, `origen === "cuppa"`.
  - Si falta el porqué de una opción, `deep.mistake` usa los que haya; si no hay ninguno, `deep.mistake === why`.
  - Colocación `["Can I ___ a suggestion?","make","do","say","make + …"]` → `tag === "Colocaciones"`, `why` y `deep.rule` = la explicación, `deep.mistake === "«do» y «say» no van con esta frase."`, `deep.examples[0].en === "Can I make a suggestion?"`.
  - Con los datos reales de `datos/`: `informe` = `{gramatica:192, colocaciones:152}`; toda entrada tiene 3 opciones distintas, una `___` en `q`, `why` y `deep.rule`/`deep.mistake` no vacíos y `deep.examples.length >= 1`.
  - `convertirCuppa(undefined).core.length === 0`.
  - `anadirAlBanco({core:[{q:"Same ___ text"}]}, [{q:"same ___ TEXT!"},{q:"Other ___"}], fp)` → `anadidas === 1`, `duplicadas` = `["same ___ TEXT!"]`.
- [ ] **Paso 2:** `node --test tests/conversor-cuppa.test.js` → FALLA.
- [ ] **Paso 3:** implementar las tres funciones en `conversor-cuppa.js` (script clásico; `module.exports` condicional).
- [ ] **Paso 4:** `node --test tests/conversor-cuppa.test.js` → PASA. Commit: «Convierte gramática y colocaciones de Cuppa al formato del banco».

### Tarea 3: Integración en la app y sin conexión

**Archivos:**
- Modificar: `index.html` (tras `<script src="banco.js"></script>`: `datos/cuppa-gramatica.js`, `datos/cuppa-destrezas.js`, `conversor-cuppa.js`), `sw.js` (`SHELL` + `VERSION = "2026-12-<día>-1"`), `publicar.mjs` (`PUBLICOS` + `"datos"`, `"conversor-cuppa.js"`), `tests/banco-core.test.js`
- Crear: `tests/banco-ampliado.test.js`

**Interfaces:**
- Consume: tareas 1 y 2.

- [ ] **Paso 1: tests que fallan:**
  - `tests/banco-ampliado.test.js`: en un solo sandbox `{window:{}}`, ejecutar en orden `banco.js`, los dos `datos/…` y `conversor-cuppa.js` (como el navegador). `BANK.core.length === 47 + 344 − duplicadas` (calcular `duplicadas` con `anadirAlBanco` sobre una copia) y ninguna huella `fp` repetida.
  - En los tests existentes de coherencia de publicación (`publicacion.test.js`/`sw-offline.test.js`), o en el nuevo si no lo cubren: los tres scripts nuevos están en `SHELL` y en `index.html`, y `datos` y `conversor-cuppa.js` en `PUBLICOS`.
- [ ] **Paso 2:** `npm test` → FALLAN los nuevos.
- [ ] **Paso 3:** cambiar `index.html`, `sw.js` y `publicar.mjs`. En `tests/banco-core.test.js`: aceptar 3 o 4 opciones (`correct` entre `0` y `opts.length − 1`) y permitir `examples[].es === ""` solo si `origen === "cuppa"`; el test debe validar también el banco ampliado (cargar los cuatro scripts).
- [ ] **Paso 4:** `npm test` → PASA. Commit: «Añade las preguntas de Cuppa al banco sin clave».

### Tarea 4: Historial de vistas a 1.500

**Archivos:**
- Modificar: `src/app.jsx` (`addSeen`: `.slice(0, 260)` → `.slice(0, 1500)`), `app.js` (con `npm run build`)
- Test: el que ya comprueba constantes de `src/app.jsx` por texto (seguir el patrón de `tests/limite-errores.test.js`), o `tests/historial-vistos.test.js` nuevo

- [ ] **Paso 1: test que falla:** `addSeen` en `src/app.jsx` recorta a `1500`; y `normalizaProgreso({ seen: <array de 260 cadenas> }).seen.length === 260` (lo antiguo se conserva).
- [ ] **Paso 2:** `npm test` → FALLA el del tope.
- [ ] **Paso 3:** cambiar el tope y `npm run build`.
- [ ] **Paso 4:** `npm test` → PASA; `git diff --stat` muestra `src/app.jsx` y `app.js`. Commit: «Sube el historial de ejercicios vistos a 1.500».

### Tarea 5: Comprobación final y PR

- [ ] **Paso 1:** `npm test` (todo verde) y `npm run build` sin cambios pendientes.
- [ ] **Paso 2:** servir la carpeta en local con `python -m http.server 3110` (puerto fijo de Ruta B2; sin instalar nada) y comprobar en el navegador, en modo sin clave: Core muestra preguntas importadas (con 3 opciones), al fallar una «Explícamelo mejor» enseña la regla sin llamar al modelo, y tras recargar sin red la app abre.
- [ ] **Paso 3:** `git push -u origin fusion-cuppa` y abrir el PR «Fusión con Cuppa · fase 1: 344 preguntas nuevas en el banco sin clave» con el recuento del informe y las duplicadas descartadas. No fusionar.
