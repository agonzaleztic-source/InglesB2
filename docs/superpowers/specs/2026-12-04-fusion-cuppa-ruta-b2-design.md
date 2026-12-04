# Fusión de Cuppa English en Ruta B2 — diseño

Fecha: 4 dic 2026 · Estado: borrador para aprobar · Repos: `agonzaleztic-source/InglesB2` (Ruta B2) y `agonzaleztic-source/cuppa-english` (Cuppa)

## Por qué

El estudio tiene dos apps para el mismo examen (Aptis General B2). El titular quiere cerrar frentes, no abrirlos. Ruta B2 es el producto: nombre sin «Aptis», textos legales, cobro con Lemon Squeezy, modo IA vía Worker, simulacros, 293 tests y agente nocturno. Su punto débil es el modo gratuito sin clave: 47 preguntas de Core y unas 45 tareas de destrezas, que se agotan pronto. Cuppa tiene justo eso: mucho contenido original revisado y un hábito diario (desafíos, repaso espaciado). Al terminar habrá **una sola app, Ruta B2**, con el contenido y el método diario de Cuppa, y Cuppa quedará retirada.

## Objetivos

1. El banco sin clave de Ruta B2 incorpora el contenido de Cuppa: preguntas de gramática (24 unidades), colocaciones (152), formación de palabras (100), cultura británica (60) y las tareas de Reading, Listening, Writing y Speaking (64) que encajen en el formato de cada parte.
2. Nueva sección **«Hoy»** en Ruta B2: 5 desafíos diarios al estilo de Cuppa (palabras nuevas, repaso espaciado, gramática, una destreza y rincón británico) con vocabulario de 288 palabras en repaso espaciado.
3. Quien ya usaba Cuppa conserva su progreso de vocabulario al pasar a Ruta B2.
4. Cuppa queda retirada: su dirección lleva a Ruta B2.

## No objetivos

- No se toca el cobro, el Worker, los prompts del modo IA ni los textos legales (salvo una línea si hiciera falta, ver Restricciones).
- No se reescribe Ruta B2 sin React ni se cambia su sistema de build.
- No se traen de Cuppa los logros, niveles por puntos ni la interfaz bilingüe: Ruta B2 sigue en español con los ejercicios en inglés. Se puede valorar después.
- No se añaden dependencias.

## Anti-objetivos (sería un fracaso aunque funcione)

- Romper el progreso guardado de los usuarios de Ruta B2 (`aptis-progreso-*`, ver `normalizaProgreso` en `logica.js`).
- Bajar la calidad del contenido: cada pregunta importada debe seguir teniendo una sola respuesta correcta y su explicación.
- Que la app deje de funcionar sin conexión o tarde más en abrir de forma notable.
- Más presencia de la marca «Aptis» de la que ya hay.

## Situación actual

**Ruta B2.** Código en `src/app.jsx` (React, compilado a `app.js` con `npm run build`; `app.js` se sube porque Pages no compila). Banco sin clave en `banco.js` (`window.BANK`): `core` (objetos `{q, opts, correct, tag, why, deep}`), y `r1..r4`, `l1..l4`, `w1..w4`, `s1..s4` con la forma de la respuesta del modelo para cada parte. `delBanco(def, seen)` elige lo no visto. Progreso: `{days, skills, lessons, errors, seen, usedTopics, simulacros}` saneado por `normalizaProgreso`; `seen` guarda hasta 260 marcas. Precache en `sw.js` (`SHELL`, `VERSION`) y lista de publicación en `publicar.mjs` (`PUBLICOS`). Tests con `node --test tests/`. Repo público, GitHub Pages desde la raíz de `master`. Agente nocturno con PR abiertos (#59-#62) y #42 en espera del abogado.

**Cuppa.** Sin build: `js/app.js` (IIFE) y datos en `js/data/{vocab,grammar,skills}.js` sobre `window.DATA`: `vocab` (24 unidades × 12 palabras `[palabra, categoría, sinónimo, definición, ejemplo, español]`), `gapOpts`, `grammar` (24 unidades `{title, level, ex, rule, es, qs}`; cada pregunta `[frase, correcta, mal1, mal2, explicación, {mal: por qué}]`), `reading/listening/writing/speaking` (18/18/12/16 con `part`), `british` (60), `wordform` (100), `colloc` (152). Progreso en `localStorage['cuppa_v1']` (cajas de repaso por palabra: `{box, due, up}`; colocaciones `c:i`, formación `f:i`). Validador `tools/check.js`.

Las dos apps se publican en `agonzaleztic-source.github.io`, **el mismo origen**: Ruta B2 puede leer `cuppa_v1` del `localStorage`. (La copia antigua en `alegsbrio.github.io` es otro origen y no se migra; Cuppa tiene exportar/importar en JSON para ese caso.)

## Enfoques considerados

1. **Contenido y método diario de Cuppa dentro de Ruta B2** — elegido por el titular. Conserva el cobro, los tests y una sola app; es el más trabajoso.
2. Cuppa como base y portarle pago e IA — descartado: se pierden los 293 tests y hay que rehacer el cobro.
3. Cuppa intacta dentro de Ruta B2 en `/diario/` — descartado: dos interfaces y dos progresos dentro de un producto de pago.

## Diseño

### Fase 1 · Contenido (sin cambiar la interfaz)

- Los datos de Cuppa entran en Ruta B2 como `datos/cuppa-vocab.js`, `datos/cuppa-gramatica.js`, `datos/cuppa-destrezas.js`, scripts clásicos que cuelgan de `window.CUPPA` (no `window.DATA`, para no chocar). Se cargan en `index.html` antes de `app.js`, se añaden a `SHELL` en `sw.js` (subiendo `VERSION`) y a `PUBLICOS` en `publicar.mjs`.
- Un conversor puro (`conversor-cuppa.js`, con `module.exports` como `parse-json.js`) transforma en tiempo de carga los datos de Cuppa a la forma del banco:
  - gramática, colocaciones, formación de palabras y cultura británica → entradas de `core` (`q`, `opts` barajadas de forma determinista, `correct`, `tag` = título de la unidad o «Colocaciones»/«Formación de palabras»/«Cultura británica», `why` = explicación; `deep` cuando haya `rule`/`es` de la unidad y las explicaciones por opción).
  - destrezas → la parte de Ruta B2 cuyo formato coincida. Una tarea que no encaje sin inventar contenido **no se importa** y queda listada en el informe del conversor.
- `BANK` se amplía con lo convertido sin tocar las entradas existentes. `delBanco` sigue igual.
- Tests nuevos: forma de cada entrada convertida (una sola correcta, opciones sin duplicados, `why` no vacío), recuento por sección, que los ids/marcas para `seen` sean estables entre cargas, y el informe de tareas no importadas.

### Fase 2 · Sección «Hoy»

- Pantalla nueva, primera de la navegación: los 5 desafíos del día (palabras nuevas, repaso, gramática, una destreza, rincón británico), con el motor de repaso espaciado de Cuppa (cajas 0-5 con los mismos intervalos que `GAPS` en Cuppa) portado a una función pura en `logica.js` con tests.
- El progreso gana un campo nuevo `vocab` (`{palabra: {box, due, up}}`, más `c:i` y `f:i`), saneado en `normalizaProgreso` con el mismo criterio que los demás. Los progresos antiguos lo reciben vacío. La racha sigue usando `days` y `streakOf`.
- Migración: si `vocab` está vacío y existe `localStorage['cuppa_v1']`, se importan sus cajas una sola vez (saneadas) y se avisa al usuario. Importar un JSON exportado desde Cuppa también se acepta en la importación de progreso.
- La sección funciona igual sin clave y con clave; no llama al modelo.

### Fase 3 · Retirada de Cuppa

- En `cuppa-english`, `index.html` pasa a ser una página corta que explica que Cuppa ahora es Ruta B2 y lleva a `https://agonzaleztic-source.github.io/InglesB2/` (con su progreso, que se migra solo al abrir Ruta B2 en el mismo navegador). El service worker de Cuppa se sustituye por uno que se desregistra y borra su caché, para que los usuarios con la app instalada no se queden con la versión antigua.
- El repo `cuppa-english` se archiva después en GitHub.

## Restricciones

- Ejercicios en inglés británico, nivel B1→B2; contenido original (las reglas de calidad de `CuppaEnglish/CLAUDE.md` pasan a Ruta B2).
- CSP de `index.html` sin relajar; nada de peticiones externas nuevas.
- Toda cadena que llegue al DOM, escapada (React ya lo hace; nada de `dangerouslySetInnerHTML` con datos).
- `npm run build` tras cambiar `src/app.jsx` y subir `app.js`; `npm test` en verde en cada fase.
- El agente nocturno de InglesB2 tiene PR abiertos que tocan `src/app.jsx`: se fusionan o cierran antes de empezar la fase 2, y su lista de tareas no toca `src/app.jsx`, `banco.js` ni `logica.js` mientras dure la fusión.
- Cada fase en su rama y su PR; nada se fusiona ni se despliega sin la orden del titular (un push a `master` publica en Pages).
- Implementa Codex por fases; Claude revisa cada PR antes de pedir la fusión.

## Lo que queda a criterio de quien lo construye

- Nombres internos, barajado determinista concreto y la forma exacta del informe del conversor.
- Cómo encaja visualmente «Hoy» en la navegación actual, siguiendo el estilo existente de Ruta B2.
- Qué tareas de destrezas de Cuppa encajan en cada parte, siempre que no se invente contenido.

## Decisiones tomadas tras la revisión del diseño (a criterio de Claude; el titular puede cambiarlas)

1. **Historial de lo visto.** Las entradas importadas llevan un id estable y corto (`cu:g:<unidad>-<n>`, `cu:c:<i>`, `cu:f:<i>`, `cu:b:<i>`, `cu:<id de tarea>`). El tope de `seen` sube de 260 a 1.500 marcas para cubrir el banco ampliado (unos 30 KB en `localStorage`, aceptable). «Hoy» no usa `seen`: lleva su propio repaso en `vocab`. La destreza del día sí marca `seen`, como cualquier destreza.
2. **Tres opciones.** Las preguntas de Cuppa se importan con sus 3 opciones. No se inventan distractores. Los tests y la pantalla de Core aceptan 3 o 4 opciones.
3. **Destrezas.** Se importan solo las tareas que encajen en una parte de Ruta B2 sin reescribir el contenido. El conversor informa del número por parte. No hay un mínimo: el valor de la fase 1 está sobre todo en Core (unas 500 preguntas nuevas). Las que no encajen siguen disponibles en «Hoy» como «destreza del día», usando el formato de Cuppa portado a un componente propio.
4. **Contenido de «Hoy».** Se reproduce el comportamiento de Cuppa sin rediseñarlo: los mismos 5 desafíos, los mismos tipos de pregunta por palabra (definición, hueco con los distractores de `gapOpts`, sinónimo), el mismo número de palabras nuevas al día y los mismos intervalos de repaso. Al terminar los 5 desafíos se marca el día como hecho para la racha, y se puede seguir repasando lo pendiente.
5. **Migración.** El orden de los datos de Cuppa es un contrato: los datos se copian tal cual y lo nuevo se añade siempre al final, para que `c:i` y `f:i` sigan apuntando a lo mismo. Un test lo vigila comparando con una huella de los textos. Un JSON exportado de Cuppa se reconoce por su forma (lleva `words` y no `days`/`skills`) y se convierte. Si no es de ninguna de las dos, se rechaza con un aviso.
6. **Orden y retirada.** Cada fase se publica en Ruta B2 al fusionarse, con la orden del titular. Ruta B2 ya es pública y gratuita. La fase 3 (retirar Cuppa) solo empieza cuando «Hoy» está publicado en Ruta B2 y comprobado. Hasta entonces Cuppa sigue funcionando igual.
