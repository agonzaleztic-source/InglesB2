// GENERADO con `npm run build` desde src/app.jsx: no editar a mano.
// sha256 de src/app.jsx: 4c7048dd89803ca5d75913716a42d38a683e17fd58e0102cd1e17d17b1497b18
const { useState, useEffect, useRef, useCallback } = React;
const MODEL = "claude-sonnet-5";
const STORE = "aptis-general-b2";
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
window.APTIS_CUPO = null;
const cupoEvento = new EventTarget();
const TOPICS = [
  "commuting by train",
  "second-hand shopping",
  "learning an instrument as an adult",
  "night shifts",
  "city parks",
  "food delivery apps",
  "keeping a diary",
  "renting a flat",
  "amateur football",
  "volunteering at an animal shelter",
  "coastal erosion",
  "board game cafés",
  "sleep and screens",
  "island tourism",
  "repairing instead of replacing",
  "language exchanges",
  "urban beekeeping",
  "noisy neighbours",
  "seasonal work abroad",
  "libraries reinventing themselves",
  "cycling to school",
  "family businesses",
  "a village festival",
  "hospital waiting times",
  "open-air cinema",
  "learning to cook late in life",
  "villages losing population",
  "street markets",
  "wildfire prevention",
  "museums after dark",
  "swimming in rivers",
  "apprenticeships",
  "caring for older relatives",
  "train travel across Europe",
  "a balcony vegetable garden",
  "podcasts on the way to work",
  "small bookshops",
  "sharing a flat",
  "the olive harvest",
  "night buses",
  "amateur choirs",
  "returning to your home town",
  "working in a call centre",
  "school trips",
  "queueing",
  "lost property offices",
  "community radio",
  "winter swimming"
];
async function callClaude(prompt) {
  const cfg = window.APTIS_CONFIG || {};
  const body = { max_tokens: 1e3, messages: [{ role: "user", content: prompt }] };
  let url, headers;
  if (cfg.mode === "worker") {
    url = cfg.endpoint;
    headers = { "content-type": "application/json" };
    if (cfg.pass) headers["x-app-pass"] = cfg.pass;
  } else {
    url = "https://api.anthropic.com/v1/messages";
    headers = {
      "content-type": "application/json",
      "x-api-key": cfg.key,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true"
    };
    body.model = MODEL;
  }
  const noReintentar = (msg) => {
    const e = new Error(msg);
    e.reintentable = false;
    return e;
  };
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new Error("No hay conexión con el modelo. Revisa tu conexión a internet.");
  }
  let res;
  const ctrl = new AbortController();
  const aviso = setTimeout(() => ctrl.abort(), 6e4);
  try {
    res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body), signal: ctrl.signal });
  } catch (err) {
    if (err.name === "AbortError") throw new Error("El modelo tarda demasiado; vuelve a intentarlo.");
    throw new Error("No hay conexión con el modelo. Revisa tu conexión a internet.");
  } finally {
    clearTimeout(aviso);
  }
  if (!res.ok) {
    if (cfg.mode === "worker") {
      let workerMsg;
      try {
        workerMsg = (await res.clone().json()).error;
      } catch {
      }
      if (workerMsg) throw noReintentar(workerMsg);
    }
    if (res.status === 401 || res.status === 403) {
      throw noReintentar("La clave no es válida. Pulsa «cambiar conexión» abajo a la derecha y vuelve a pegarla.");
    }
    if (res.status === 400) {
      throw noReintentar("La API ha rechazado la petición. Si acabas de cambiar la clave, revísala.");
    }
    if (res.status === 429) {
      throw noReintentar("Has llegado al límite de peticiones. Espera un minuto y vuelve a intentarlo.");
    }
    if (res.status === 402) {
      throw noReintentar("Tu cuenta de Anthropic no tiene saldo. Recárgalo en console.anthropic.com → Billing.");
    }
    if (res.status >= 500) {
      throw noReintentar("El modelo no responde ahora mismo. Vuelve a intentarlo en un momento.");
    }
    throw noReintentar("Error " + res.status + " al llamar al modelo.");
  }
  if (cfg.mode === "worker" && res.headers && typeof cupoDeCabeceras === "function") {
    const cupo = cupoDeCabeceras((h) => res.headers.get(h));
    if (cupo) {
      window.APTIS_CUPO = cupo;
      cupoEvento.dispatchEvent(new Event("cambio"));
    }
  }
  const data = await res.json();
  return (data.content || []).map((b) => b.type === "text" ? b.text : "").join("");
}
async function generate(prompt) {
  let last;
  for (let i = 0; i < 2; i++) {
    try {
      return parseJSON(await callClaude(prompt));
    } catch (err) {
      last = err;
      if (!reintentable(err)) throw err;
    }
  }
  throw last;
}
const sinClave = () => (window.APTIS_CONFIG || {}).mode === "banco";
function delBanco(def, vistos) {
  const B = window.BANK || {};
  if (def.id === "core") {
    const pool = B.core || [];
    if (pool.length < 6) throw new Error("El banco de gramática está incompleto.");
    const eleg = shuffle(noVistos(pool, (q) => fp(q.q), vistos));
    const use = eleg.length >= 6 ? eleg.slice(0, 6) : [...eleg, ...shuffle(pool.filter((q) => !eleg.includes(q))).slice(0, 6 - eleg.length)];
    return { intro: "Elige la opción correcta en cada frase.", questions: use };
  }
  const sets = B[def.id] || [];
  if (!sets.length) {
    throw new Error("Esta parte todavía no tiene ejercicios sin conexión. Prueba otra, o añade una clave con «cambiar conexión».");
  }
  const huella = (s) => fp(s.text || s.script || s.scene || s.context || (s.lines || [])[1] || (s.items || [])[0]?.script || (s.items || [])[0]?.text || (s.questions || [])[0]?.q || (s.rounds || [])[0]?.prompt);
  return pick(noVistos(sets, huella, vistos));
}
const blank = () => ({ days: {}, skills: {}, errors: [], seen: [], usedTopics: [], lessons: {}, simulacros: [] });
async function load() {
  try {
    const r = localStorage.getItem(STORE);
    return r ? normalizaProgreso(JSON.parse(r)) : blank();
  } catch {
    return blank();
  }
}
async function save(s) {
  try {
    localStorage.setItem(STORE, JSON.stringify(s));
  } catch (e) {
    console.warn(e);
    avisoAlmacenamiento();
  }
}
const TASKS = [
  {
    id: "core",
    skill: "core",
    name: "Gramática y vocabulario",
    real: "Core · 50 preguntas en 25 min. Aquí haces 6.",
    format: "mcq",
    mins: 5,
    build: (c) => `Genera 6 preguntas del componente Core (Grammar and Vocabulary) del Aptis General, nivel B2.
3 de gramática (frase con hueco) y 3 de vocabulario (collocation, phrasal verb o palabra que se confunde). Todo EN INGLÉS, 4 opciones, una correcta, distractores que un hispanohablante elegiría. Contexto léxico: "${c.topic}".
${c.focus ? `Incluye 2 preguntas sobre: ${c.focus}.` : ""}
${c.avoid ? `El alumno ya ha visto estas frases; genera otras distintas: ${c.avoid}` : ""}
"tag" = el punto exacto en español ("Tercer condicional", "Collocation con make"). "why" = una frase en español.
Devuelve SOLO: {"intro":"","questions":[{"q":"","opts":["","","",""],"correct":0,"tag":"","why":""}]}`
  },
  {
    id: "r1",
    skill: "reading",
    name: "Reading 1 · Palabra en el hueco",
    real: "Texto corto con 5 huecos y un banco de palabras.",
    format: "fill",
    mins: 4,
    build: (c) => `Genera la Parte 1 del Reading del Aptis General (nivel B2). Tema: "${c.topic}".
Un mensaje o nota EN INGLÉS de 70-90 palabras con exactamente 5 huecos escritos [1] [2] [3] [4] [5]. Un banco de 8 palabras: las 5 correctas más 3 distractores gramaticalmente posibles pero incorrectos. Que los huecos exijan colocación o preposición, no solo significado.
${c.avoid ? `No repitas estos textos ya usados: ${c.avoid}` : ""}
Devuelve SOLO: {"intro":"instrucción en español","text":"","bank":["","","","","","","",""],"answers":[0,1,2,3,4],"whys":["explicación breve en español","","","",""]}
answers[i] = índice en "bank" de la palabra del hueco i+1.`
  },
  {
    id: "r2",
    skill: "reading",
    name: "Reading 2 · Ordenar el texto",
    real: "6 frases desordenadas; la primera va dada.",
    format: "order",
    mins: 4,
    build: (c) => `Genera la Parte 2 del Reading del Aptis General (nivel B2). Tema: "${c.topic}".
6 frases EN INGLÉS que forman un email o una anécdota coherente, EN SU ORDEN CORRECTO. Cada frase encadena con la anterior por pronombres, conectores o referencias temporales, sin ser obvio.
${c.avoid ? `No repitas estos textos: ${c.avoid}` : ""}
Devuelve SOLO: {"intro":"qué es el texto, en español","lines":["","","","","",""],"whys":["por qué va en esta posición, en español","","","","",""]}`
  },
  {
    id: "r3",
    skill: "reading",
    name: "Reading 3 · Huecos con opciones",
    real: "Texto largo de opinión con 5 huecos de 3 opciones.",
    format: "fill",
    mins: 5,
    build: (c) => `Genera la Parte 3 del Reading del Aptis General (nivel B2). Tema: "${c.topic}".
Un texto de opinión EN INGLÉS de 130-160 palabras con exactamente 5 huecos [1] [2] [3] [4] [5]. Cada hueco con 3 opciones: la correcta y dos que fallan por matiz, registro o colocación, no por gramática evidente.
${c.avoid ? `No repitas estos textos: ${c.avoid}` : ""}
Devuelve SOLO: {"intro":"instrucción en español","text":"","gaps":[{"opts":["","",""],"correct":0,"why":"en español, una frase"}]}`
  },
  {
    id: "r4",
    skill: "reading",
    name: "Reading 4 · Emparejar titulares",
    real: "5 párrafos y 6 titulares: uno sobra.",
    format: "match",
    mins: 5,
    build: (c) => `Genera la Parte 4 del Reading del Aptis General (nivel B2). Tema general: "${c.topic}".
5 párrafos EN INGLÉS de 40-55 palabras, cada uno sobre un aspecto distinto del tema. 6 titulares breves en inglés: los 5 correctos más 1 que sobra y resulta tentador. Los titulares NO deben compartir palabras literales con su párrafo: obliga a inferir.
${c.avoid ? `No repitas estos textos: ${c.avoid}` : ""}
Devuelve SOLO: {"intro":"instrucción en español","items":[{"label":"A","text":""},{"label":"B","text":""},{"label":"C","text":""},{"label":"D","text":""},{"label":"E","text":""}],"options":["","","","","",""],"answers":[0,1,2,3,4],"whys":["en español","","","",""]}`
  },
  {
    id: "l1",
    skill: "listening",
    name: "Listening 1 · Audios cortos",
    real: "13 audios breves con una pregunta cada uno. Aquí 3.",
    format: "mcq",
    mins: 4,
    build: (c) => `Genera la Parte 1 del Listening del Aptis General (nivel B2). Contextos variados en torno a "${c.topic}".
3 audios independientes EN INGLÉS de 35-50 palabras (mensaje de voz, aviso, conversación breve), cada uno con un dato concreto que captar: una hora, un cambio de plan, un número, un motivo. Cada uno con 1 pregunta EN INGLÉS y 4 opciones. Los distractores deben mencionar datos que SÍ aparecen en el audio pero no responden la pregunta.
${c.avoid ? `No repitas estos audios: ${c.avoid}` : ""}
Devuelve SOLO: {"intro":"instrucción en español","questions":[{"script":"","q":"","opts":["","","",""],"correct":0,"why":"en español"}]}`
  },
  {
    id: "l2",
    skill: "listening",
    name: "Listening 2 · Cuatro hablantes",
    real: "4 monólogos y 5 frases: una sobra.",
    format: "match",
    mins: 5,
    build: (c) => `Genera la Parte 2 del Listening del Aptis General (nivel B2). Tema: "${c.topic}".
4 monólogos EN INGLÉS de 40-55 palabras, personas distintas contando su experiencia sobre el mismo tema, en lenguaje hablado natural. 5 frases resumen EN INGLÉS: 4 correctas y 1 que sobra. Cada frase resume la ACTITUD o la idea de fondo, no palabras sueltas del audio.
${c.avoid ? `No repitas estos audios: ${c.avoid}` : ""}
Devuelve SOLO: {"intro":"instrucción en español","items":[{"label":"Speaker 1","script":""},{"label":"Speaker 2","script":""},{"label":"Speaker 3","script":""},{"label":"Speaker 4","script":""}],"options":["","","","",""],"answers":[0,1,2,3],"whys":["en español","","",""]}`
  },
  {
    id: "l3",
    skill: "listening",
    name: "Listening 3 · ¿Quién lo dice?",
    real: "Conversación: cada idea es de él, de ella o de los dos.",
    format: "match",
    mins: 5,
    build: (c) => `Genera la Parte 3 del Listening del Aptis General (nivel B2). Tema: "${c.topic}".
Una conversación EN INGLÉS entre un hombre (Ben) y una mujer (Clara), 160-200 palabras, alternando turnos marcados "Ben:" y "Clara:", en la que coinciden en algunas ideas y discrepan en otras.
Luego 4 ideas EN INGLÉS parafraseadas, nunca literales del diálogo. Para cada una, quién la expresa: 0 = Ben, 1 = Clara, 2 = los dos. Incluye al menos una de cada.
${c.avoid ? `No repitas estas conversaciones: ${c.avoid}` : ""}
Devuelve SOLO: {"intro":"instrucción en español","script":"","items":[{"label":"1","text":""},{"label":"2","text":""},{"label":"3","text":""},{"label":"4","text":""}],"options":["Ben","Clara","Los dos"],"answers":[0,1,2,0],"whys":["en español","","",""]}`
  },
  {
    id: "l4",
    skill: "listening",
    name: "Listening 4 · Monólogo largo",
    real: "Charla larga con preguntas de idea principal y actitud.",
    format: "mcq",
    mins: 5,
    build: (c) => `Genera la Parte 4 del Listening del Aptis General (nivel B2). Tema: "${c.topic}".
Un monólogo EN INGLÉS de 150-190 palabras: alguien cuenta un proyecto o una experiencia, con matices y una opinión que evoluciona. Lenguaje hablado, con alguna reformulación.
3 preguntas EN INGLÉS de 4 opciones: una de idea principal, una de actitud del hablante y una de detalle implícito. Nada que se responda repitiendo una palabra literal del audio.
${c.avoid ? `No repitas estos audios: ${c.avoid}` : ""}
Devuelve SOLO: {"intro":"título en español","script":"","questions":[{"q":"","opts":["","","",""],"correct":0,"why":"en español"}]}`
  },
  {
    id: "w1",
    skill: "writing",
    name: "Writing 1 · Respuestas cortas",
    real: "5 preguntas de un formulario, 1-5 palabras cada una.",
    format: "write",
    mins: 4,
    build: (c) => `Genera la Parte 1 del Writing del Aptis General. Contexto: te apuntas a un club sobre "${c.topic}".
5 preguntas de formulario EN INGLÉS que se responden con 1 a 5 palabras.
Devuelve SOLO: {"intro":"instrucción en español","context":"presentación del club en inglés, 1 frase","fields":[{"prompt":"","words":"1-5 palabras"}]}`
  },
  {
    id: "w2",
    skill: "writing",
    name: "Writing 2 · Texto breve",
    real: "Un apartado del formulario, 20-30 palabras en frases.",
    format: "write",
    mins: 5,
    build: (c) => `Genera la Parte 2 del Writing del Aptis General. Contexto: club sobre "${c.topic}".
Una única consigna EN INGLÉS que pida contar algo personal en frases completas, 20-30 palabras.
Devuelve SOLO: {"intro":"instrucción en español","context":"en inglés, 1 frase","fields":[{"prompt":"","words":"20-30 palabras"}]}`
  },
  {
    id: "w3",
    skill: "writing",
    name: "Writing 3 · Chat del club",
    real: "3 mensajes de otros socios, 30-40 palabras por respuesta.",
    format: "write",
    mins: 8,
    build: (c) => `Genera la Parte 3 del Writing del Aptis General. Chat de un club sobre "${c.topic}".
3 mensajes EN INGLÉS de tres socios distintos, cada uno con su nombre, en tono coloquial, y cada uno pidiendo algo diferente: una opinión, una experiencia, una recomendación.
Devuelve SOLO: {"intro":"instrucción en español","context":"en inglés, 1 frase de contexto","fields":[{"prompt":"Marta: ...","words":"30-40 palabras"}]}`
  },
  {
    id: "w4",
    skill: "writing",
    name: "Writing 4 · Los dos emails",
    real: "Informal 40-50 palabras y formal 120-150. La parte que más pesa.",
    format: "write",
    mins: 12,
    build: (c) => `Genera la Parte 4 del Writing del Aptis General. Club o servicio relacionado con "${c.topic}".
Una situación EN INGLÉS (un cambio, un problema o una novedad que afecta a los socios) y dos consignas: un email informal a un amigo del club (40-50 palabras) y un email formal a la persona responsable (120-150 palabras) que pida DOS cosas concretas.
Devuelve SOLO: {"intro":"instrucción en español","context":"la situación en inglés, 40-60 palabras","fields":[{"prompt":"Write to your friend...","words":"40-50 palabras"},{"prompt":"Write to the manager...","words":"120-150 palabras"}]}`
  },
  {
    id: "s1",
    skill: "speaking",
    name: "Speaking 1 · Preguntas personales",
    real: "3 preguntas, 30 segundos cada una, sin preparación.",
    format: "speak",
    mins: 4,
    build: (c) => `Genera la Parte 1 del Speaking del Aptis General. Tema cotidiano relacionado con "${c.topic}".
3 preguntas personales EN INGLÉS, sencillas pero que no se respondan con una sola frase.
Devuelve SOLO: {"intro":"instrucción en español","prep":0,"rounds":[{"prompt":"","seconds":30},{"prompt":"","seconds":30},{"prompt":"","seconds":30}],"useful":["expresión útil en inglés","",""]}`
  },
  {
    id: "s2",
    skill: "speaking",
    name: "Speaking 2 · Describir una escena",
    real: "Describes una foto y respondes 2 preguntas, 45 s cada una.",
    format: "speak",
    mins: 4,
    build: (c) => `Genera la Parte 2 del Speaking del Aptis General. Tema: "${c.topic}".
Como no hay imagen, describe la foto en 2 frases EN INGLÉS con detalle visual suficiente para poder hablar de ella. Después: la consigna de descripción y 2 preguntas EN INGLÉS que conecten la escena con la experiencia del candidato.
Devuelve SOLO: {"intro":"instrucción en español","scene":"Picture: ...","prep":0,"rounds":[{"prompt":"Describe the picture.","seconds":45},{"prompt":"","seconds":45},{"prompt":"","seconds":45}],"useful":["expresión útil en inglés","",""]}`
  },
  {
    id: "s3",
    skill: "speaking",
    name: "Speaking 3 · Comparar",
    real: "Comparas dos fotos y respondes 2 preguntas, 45 s cada una.",
    format: "speak",
    mins: 4,
    build: (c) => `Genera la Parte 3 del Speaking del Aptis General. Tema: "${c.topic}".
Describe DOS fotos contrastadas, 1 frase cada una EN INGLÉS. Después: comparar las dos, y 2 preguntas EN INGLÉS sobre ventajas, inconvenientes o cambios con el tiempo.
Devuelve SOLO: {"intro":"instrucción en español","scene":"Picture A: ... / Picture B: ...","prep":0,"rounds":[{"prompt":"Compare the two pictures.","seconds":45},{"prompt":"","seconds":45},{"prompt":"","seconds":45}],"useful":["expresión de comparación en inglés","",""]}`
  },
  {
    id: "s4",
    skill: "speaking",
    name: "Speaking 4 · Tema abstracto",
    real: "1 min de preparación y 2 min para 3 preguntas seguidas.",
    format: "speak",
    mins: 5,
    build: (c) => `Genera la Parte 4 del Speaking del Aptis General. Tema abstracto derivado de "${c.topic}".
Una escena de partida en 1 frase EN INGLÉS y 3 preguntas EN INGLÉS encadenadas: una sobre experiencia personal, otra sobre por qué la gente actúa así, y otra sobre cómo puede cambiar en el futuro. Se responden seguidas en 2 minutos.
Devuelve SOLO: {"intro":"instrucción en español","scene":"Picture: ...","prep":60,"questions3":["","",""],"rounds":[{"prompt":"Answer the three questions.","seconds":120}],"useful":["conector de discurso en inglés","",""]}`
  }
];
const BY_ID = Object.fromEntries(TASKS.map((t) => [t.id, t]));
const skStyle = (skill) => ({ "--sk": `var(--sk-${skill})` });
const SKILLS = { core: "Gramática y vocabulario", reading: "Reading", listening: "Listening", writing: "Writing", speaking: "Speaking" };
const SYLLABUS = [
  { id: "cond", t: "Los tres condicionales y el mixto", a: "Gramática" },
  { id: "perf", t: "Present perfect frente a past simple", a: "Gramática" },
  { id: "futperf", t: "Future perfect y future continuous", a: "Gramática" },
  { id: "pass", t: "Pasiva y pasiva impersonal", a: "Gramática" },
  { id: "rep", t: "Estilo indirecto y verbos de reporte", a: "Gramática" },
  { id: "rel", t: "Oraciones de relativo especificativas y explicativas", a: "Gramática" },
  { id: "mod", t: "Verbos modales de deducción", a: "Gramática" },
  { id: "wish", t: "Wish, if only y los arrepentimientos", a: "Gramática" },
  { id: "ging", t: "Gerundio o infinitivo tras verbo", a: "Gramática" },
  { id: "inv", t: "Inversión: hardly, not only, no sooner", a: "Gramática" },
  { id: "used", t: "Used to, would y be used to", a: "Gramática" },
  { id: "art", t: "Artículos y sustantivos incontables", a: "Gramática" },
  { id: "coll", t: "Collocations con make, do, take y have", a: "Vocabulario" },
  { id: "phr", t: "Phrasal verbs de uso frecuente", a: "Vocabulario" },
  { id: "prep", t: "Preposiciones que dependen del verbo o del adjetivo", a: "Vocabulario" },
  { id: "false", t: "Falsos amigos del español", a: "Vocabulario" },
  { id: "conn", t: "Conectores de contraste y consecuencia", a: "Vocabulario" },
  { id: "reg", t: "Registro formal frente a informal", a: "Vocabulario" },
  { id: "adj", t: "Adjetivos fuertes y matices de intensidad", a: "Vocabulario" },
  { id: "idio", t: "Expresiones idiomáticas cotidianas", a: "Vocabulario" }
];
const COMPONENT_INFO = {
  core: {
    title: "Gramática y vocabulario",
    facts: "50 preguntas · 25 minutos · 30 segundos por pregunta",
    how: "No te da un nivel por sí solo. Sirve para desempatar cuando el resto de tus destrezas te dejan entre dos niveles, así que una nota alta aquí puede empujarte del B1 al B2."
  },
  reading: {
    title: "Reading",
    facts: "4 tareas · 30 minutos · tú repartes el tiempo",
    how: "Las cuatro tareas suben de dificultad. Las dos primeras son rápidas: no les dediques más de diez minutos entre las dos, porque la tercera y la cuarta son las que deciden si llegas al B2."
  },
  listening: {
    title: "Listening",
    facts: "4 partes · unos 40 minutos · cada audio, dos veces",
    how: "Puedes escuchar cada audio dos veces y nada más. La primera escucha es para entender de qué va; la segunda, para cazar el dato. Si intentas responder ya en la primera, te pierdes el resto."
  },
  writing: {
    title: "Writing",
    facts: "4 partes · 50 minutos en total",
    how: "El reparto de tiempo lo decides tú y ahí se pierde mucha gente. Las partes 1 y 2 son cortas y valen poco: despáchalas en diez minutos y reserva la mitad del tiempo para la parte 4, que es la que más pesa."
  },
  speaking: {
    title: "Speaking",
    facts: "4 partes · 12 minutos · te graba un ordenador",
    how: "No hay examinador delante: hablas contra una pantalla y te corrigen después. El silencio penaliza más que un error, así que sigue hablando hasta que se acabe el tiempo aunque te repitas un poco."
  }
};
const THEORY = {
  core: {
    what: "Veinticinco frases con un hueco y cuatro opciones, más veinticinco preguntas de vocabulario: definiciones, palabras que van juntas y verbos con partícula.",
    steps: [
      "Lee la frase entera antes de mirar las opciones. Muchas veces la pista está al final.",
      "Pregúntate qué te están examinando: un tiempo verbal, una preposición, una palabra que acompaña siempre a otra. Identificarlo reduce las cuatro opciones a dos.",
      "En vocabulario fíate del oído, no de la traducción. Si una combinación te suena rara en inglés, suele estar mal aunque en español tenga sentido.",
      "No dejes nada en blanco: fallar no resta. Si dudas más de treinta segundos, marca la más probable y sigue."
    ],
    traps: [
      "Traducir del español. Aquí caen las preposiciones (depend on, no depend of) y los falsos amigos.",
      "Elegir la palabra que significa lo mismo sin comprobar si es la que acompaña. Make a decision es correcto; do a decision, no.",
      "Atascarse en una pregunta difícil y quedarse sin tiempo para diez fáciles del final."
    ]
  },
  r1: {
    what: "Un texto corto, de unas cinco frases, con cinco huecos. Rellenas con palabras de una lista, y sobran algunas.",
    steps: [
      "Lee el texto entero antes de tocar nada. Sin el sentido general, los huecos se rellenan a ciegas.",
      "Para cada hueco, decide primero qué tipo de palabra pide: un verbo, una preposición, un conector. Eso descarta media lista de golpe.",
      "Relee la frase completa con la palabra puesta. Si suena forzada, no es.",
      "Sobran palabras a propósito. Si una no te encaja en ningún sitio, es que era de las que sobran."
    ],
    traps: [
      "Rellenar por significado sin comprobar que encaje gramaticalmente.",
      "Usar la misma palabra en dos huecos. Cada una va una sola vez."
    ]
  },
  r2: {
    what: "Las frases de un texto corto, desordenadas. La primera te la dan colocada y tú ordenas el resto.",
    steps: [
      "Empieza por la frase que te dan y busca cuál puede seguirla. Vas encadenando de una en una, no colocando todas a la vez.",
      "Las pistas son gramaticales, no temáticas. Los pronombres (it, this, they) apuntan a algo nombrado antes; el paso de a a the marca que ya se ha mencionado.",
      "Los conectores mandan: however contradice lo anterior, then continúa, so concluye.",
      "La última suele cerrar el texto: una despedida, una conclusión o una pregunta final.",
      "Al terminar, léelo entero de corrido. Si tropiezas en algún punto, ahí está el error."
    ],
    traps: [
      "Ordenar por lo que parece lógico en vez de por las pistas del texto.",
      "Una frase mal colocada arrastra a la de al lado. Si dudas de dos seguidas, revisa la primera."
    ]
  },
  r3: {
    what: "Un texto largo de opinión con huecos y varias opciones en cada uno. Es la tarea que más separa un B1 de un B2.",
    steps: [
      "Lee el texto completo antes de rellenar nada. Aquí el sentido global decide varios huecos.",
      "Mira la palabra de antes y la de después del hueco. Muchos se resuelven porque hay una preposición fija o una combinación que va siempre junta.",
      "Distingue qué te piden: unos huecos son de conector (contraste, consecuencia), otros de matiz entre sinónimos.",
      "Si dudas entre dos, elige la más natural, no la más rebuscada."
    ],
    traps: [
      "Ir hueco por hueco sin haber leído el conjunto.",
      "Pensar que la palabra más difícil es la más B2. El examen premia la palabra correcta, no la rara."
    ]
  },
  r4: {
    what: "Varios párrafos y una lista de titulares. Emparejas cada párrafo con el suyo y siempre sobra un titular.",
    steps: [
      "Lee un párrafo y resúmelo mentalmente en tres palabras antes de mirar los titulares. Así no te sugestionan.",
      "Busca la idea principal, no un detalle. Un párrafo puede mencionar un dato llamativo que no es de lo que trata.",
      "Empareja primero los que veas claros y deja los dudosos para el final: cada acierto reduce las opciones.",
      "Recuerda que un titular sobra. No fuerces un encaje solo porque te queda uno suelto."
    ],
    traps: [
      "Elegir el titular que repite una palabra del párrafo. Ese suele ser justo el distractor.",
      "Quedarte con el primer titular que encaja sin comprobar si otro encaja mejor."
    ]
  },
  l1: {
    what: "Trece audios breves e independientes, con una pregunta cada uno: un mensaje de voz, un aviso, un trozo de conversación.",
    steps: [
      "Lee la pregunta y las opciones antes de que empiece el audio. Tienes unos segundos y son decisivos.",
      "Concreta qué dato buscas: una hora, un precio, un motivo, un lugar. Escucha a por eso.",
      "Primera escucha para dar con la respuesta, segunda para confirmarla.",
      "Atento a las correcciones sobre la marcha: actually, sorry, it's been changed to. El dato bueno es el segundo."
    ],
    traps: [
      "Quedarte con el primer número o la primera hora que oyes.",
      "Los distractores mencionan datos que sí aparecen en el audio, pero que no responden lo que se pregunta."
    ]
  },
  l2: {
    what: "Cuatro personas hablando por separado del mismo tema y una lista de frases resumen. Emparejas cada hablante con la suya y sobra una.",
    steps: [
      "Lee todas las frases antes de escuchar. Necesitas saber qué distingue a unas de otras.",
      "Escucha la actitud, no las palabras: si está contento, resignado, arrepentido o sorprendido.",
      "En la primera escucha anota una palabra por hablante. En la segunda, empareja.",
      "Sobra una frase. Si dos hablantes te encajan en la misma, uno de los dos va en otra."
    ],
    traps: [
      "Emparejar porque una palabra del audio aparece en la frase. Las frases están parafraseadas justo para castigar eso.",
      "Decidir a los diez segundos de empezar cada hablante. El giro suele estar al final de su intervención."
    ]
  },
  l3: {
    what: "Una conversación entre un hombre y una mujer. Te dan varias ideas y dices de quién es cada una: de él, de ella o de los dos.",
    steps: [
      "Lee las ideas antes de escuchar y ten claro quién es quién desde el primer turno.",
      "Vigila las señales de acuerdo: I agree, so do I, exactly, that's true. Convierten una idea en «los dos» aunque solo uno la haya formulado.",
      "Vigila también el desacuerdo con matiz: I see what you mean, but... Ahí coinciden en parte pero la idea es de uno solo.",
      "Si una idea la dice uno y el otro la rebate, es de uno solo, no de los dos."
    ],
    traps: [
      "Olvidarse de la opción «los dos». Suele haber al menos una y mucha gente no la marca nunca.",
      "Esperar a que ambos digan la frase literalmente. Basta con que uno la exprese y el otro se sume."
    ]
  },
  l4: {
    what: "Una charla larga de una sola persona, con preguntas sobre la idea general, sobre su actitud y sobre algún detalle que no se dice de forma directa.",
    steps: [
      "En la primera escucha sigue el hilo sin intentar contestar. Si te paras en la pregunta uno, pierdes el resto.",
      "Entre las dos escuchas, relee las preguntas y decide qué te falta.",
      "Para las preguntas de actitud fíjate en los adjetivos y en cómo lo cuenta, no en los hechos.",
      "La opinión del hablante suele cambiar a mitad de la charla: at first I thought... but now. La respuesta buena casi siempre es la de después."
    ],
    traps: [
      "Responder con lo que dice al principio cuando luego se desdice.",
      "Buscar una palabra literal. Las opciones están reformuladas."
    ]
  },
  w1: {
    what: "Cinco preguntas de un formulario de inscripción. Se responden con una a cinco palabras, en unos tres minutos.",
    steps: [
      "Responde solo lo que preguntan. No hace falta frase completa.",
      "Cuida la ortografía: en respuestas tan cortas, una falta se ve mucho.",
      "Ve rápido. Esta parte vale poco y el tiempo que ahorras aquí lo necesitas en la parte 4."
    ],
    traps: [
      "Escribir frases largas por quedar bien. No suma y te come minutos."
    ]
  },
  w2: {
    what: "Un apartado del formulario donde tienes que contar algo tuyo en frases completas, entre veinte y treinta palabras.",
    steps: [
      "Frases completas, no una lista de palabras sueltas.",
      "Cuenta las palabras. Quedarte corto o pasarte penaliza aunque el inglés sea correcto.",
      "Mete un conector y un tiempo verbal que no sea el presente. En treinta palabras es lo único que puede enseñar tu nivel."
    ],
    traps: [
      "Responder con una sola frase de diez palabras."
    ]
  },
  w3: {
    what: "Tres socios de un club te escriben en un chat. Respondes a cada uno con treinta o cuarenta palabras.",
    steps: [
      "Registro informal pero correcto: contracciones sí, abreviaturas de móvil no.",
      "Responde a lo que pregunta cada uno. Son tres preguntas distintas, no un tema común.",
      "Dirígete a la persona por su nombre: hace que la respuesta parezca una conversación y no un texto suelto.",
      "Cuenta las palabras de cada respuesta por separado."
    ],
    traps: [
      "Usar el mismo tono que en el email formal de la parte 4.",
      "Dejar una de las tres sin contestar de verdad, respondiendo de refilón."
    ],
    phrases: [
      "That's a good point, actually...",
      "I know what you mean — the same thing happened to me.",
      "Personally, I'd say...",
      "Have you tried...?"
    ]
  },
  w4: {
    what: "Dos emails sobre la misma situación: uno informal a un amigo del club, de cuarenta a cincuenta palabras, y otro formal a la persona responsable, de ciento veinte a ciento cincuenta. Es la parte que más pesa de todo el Writing.",
    steps: [
      "Dedica dos minutos a planificar antes de escribir el formal: apunta los dos puntos que te piden y no empieces hasta tenerlos.",
      "Cambia de registro de verdad. El informal admite contracciones y frases cortas; el formal pide saludo y despedida correctos, párrafos y frases más largas.",
      "Cubre los dos puntos que pide la consigna. Si te dejas uno, te baja el nivel aunque el inglés sea impecable.",
      "Reserva tres minutos al final para releer: concordancias, plurales y tiempos verbales."
    ],
    traps: [
      "Escribir el formal con lenguaje del informal: hi, thanks a lot, bye.",
      "Pasarse de palabras por explayarse en el primer punto y llegar sin espacio al segundo."
    ],
    phrases: [
      "I am writing to enquire about...",
      "I would be grateful if you could...",
      "Could you please clarify whether...?",
      "I look forward to hearing from you.",
      "Informal: Hi Tom, guess what? / Anyway, let me know / See you soon!"
    ]
  },
  s1: {
    what: "Tres preguntas personales sencillas, treinta segundos cada una y sin tiempo de preparación.",
    steps: [
      "Empieza a hablar en cuanto oigas la señal. No hay preparación y los segundos corren.",
      "No respondas con una frase. Da la respuesta, añade el motivo y remata con un ejemplo. Eso llena los treinta segundos.",
      "Si te quedas en blanco, gana tiempo con una frase de arranque mientras piensas."
    ],
    traps: [
      "Contestar en cinco segundos y quedarse callado. El silencio penaliza más que un error."
    ],
    phrases: [
      "I'd say... because...",
      "For example, last summer I...",
      "That's an interesting question. Well,..."
    ]
  },
  s2: {
    what: "Describes una foto durante cuarenta y cinco segundos y luego respondes dos preguntas relacionadas, también de cuarenta y cinco segundos.",
    steps: [
      "Describe de lo general a lo concreto: qué es, dónde ocurre, quién sale, qué están haciendo y qué sensación transmite.",
      "Usa el presente continuo: es el tiempo natural para describir una imagen.",
      "Si no sabes cómo se llama algo, no te calles: it looks like, some kind of, a thing you use for.",
      "Las dos preguntas siguientes ya no van de la foto, van de tu experiencia. Cambia el chip y habla de ti."
    ],
    traps: [
      "Quedarte en una lista de objetos. Enumerar cosas no demuestra nivel."
    ],
    phrases: [
      "In the foreground / In the background...",
      "It seems to be some kind of...",
      "They appear to be...",
      "What strikes me most is..."
    ]
  },
  s3: {
    what: "Dos fotos que contrastan. Las comparas durante cuarenta y cinco segundos y luego respondes dos preguntas sobre ventajas, inconvenientes o cambios con el tiempo.",
    steps: [
      "No describas una y luego la otra: compara desde la primera frase. Eso es exactamente lo que puntúa.",
      "Estructura clara: en qué se parecen, en qué se diferencian, cuál prefieres y por qué.",
      "Los conectores de contraste son la mitad de la nota aquí. Úsalos de forma visible."
    ],
    traps: [
      "Gastar los cuarenta y cinco segundos describiendo la primera foto."
    ],
    phrases: [
      "Both pictures show..., but the main difference is that...",
      "Whereas the first one..., the second one...",
      "Unlike the first picture, this one...",
      "If I had to choose, I'd probably go for..."
    ]
  },
  s4: {
    what: "Un tema abstracto con tres preguntas encadenadas. Tienes un minuto para preparar y dos para responderlas todas seguidas.",
    steps: [
      "Usa el minuto para apuntar dos o tres palabras clave por pregunta. Frases enteras no: luego se nota que lees.",
      "Reparte el tiempo: unos cuarenta segundos por pregunta. Si te pasas en la primera, te quedas sin la tercera.",
      "Marca el paso de una pregunta a otra en voz alta con un conector. Ayuda al corrector a ver que has respondido las tres.",
      "Para cada una: opinión clara, un motivo y un ejemplo o un matiz. Si te sobra tiempo, añade el argumento contrario."
    ],
    traps: [
      "Dedicar los dos minutos a la primera pregunta y dejar dos sin tocar.",
      "Leer las notas palabra por palabra. Se nota en la entonación y baja la nota de fluidez."
    ],
    phrases: [
      "As for the second question,...",
      "It depends on... but on the whole...",
      "Having said that, some people would argue that...",
      "In the long run, I think we'll see..."
    ]
  }
};
function Theory({ id, open }) {
  const t = THEORY[id];
  if (!t) return null;
  return /* @__PURE__ */ React.createElement("details", { className: "theory", open }, /* @__PURE__ */ React.createElement("summary", null, "Cómo se hace esta parte"), /* @__PURE__ */ React.createElement("div", { className: "theoryBody" }, /* @__PURE__ */ React.createElement("p", { className: "theoryWhat" }, t.what), /* @__PURE__ */ React.createElement("h4", null, "Cómo atacarla"), /* @__PURE__ */ React.createElement("ol", { className: "theorySteps" }, t.steps.map((s, i) => /* @__PURE__ */ React.createElement("li", { key: i }, s))), t.traps && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h4", null, "Dónde se falla"), /* @__PURE__ */ React.createElement("ul", { className: "theoryTraps" }, t.traps.map((s, i) => /* @__PURE__ */ React.createElement("li", { key: i }, s)))), t.phrases && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h4", null, "Lenguaje que te sirve"), /* @__PURE__ */ React.createElement("ul", { className: "theoryPhrases" }, t.phrases.map((s, i) => /* @__PURE__ */ React.createElement("li", { key: i }, s))))));
}
function Loading({ text }) {
  return /* @__PURE__ */ React.createElement("div", { className: "loading" }, /* @__PURE__ */ React.createElement("span", { className: "pulse" }), text);
}
function Failed({ onRetry, msg }) {
  const aBanco = () => {
    try {
      localStorage.setItem("aptis-conexion", JSON.stringify({ mode: "banco" }));
    } catch (e) {
      console.warn(e);
      avisoAlmacenamiento();
    }
    location.reload();
  };
  return /* @__PURE__ */ React.createElement("div", { className: "failed" }, /* @__PURE__ */ React.createElement("p", null, msg || "No he podido preparar el ejercicio. Suele ser un corte momentáneo."), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: onRetry }, "Volver a intentarlo"), !sinClave() && /* @__PURE__ */ React.createElement("button", { className: "btn ghost", onClick: aBanco }, "Seguir gratis, sin clave")));
}
function Score({ correct, total }) {
  const p = Math.round(correct / total * 100);
  return /* @__PURE__ */ React.createElement("div", { className: "score" }, /* @__PURE__ */ React.createElement("strong", null, correct, "/", total), /* @__PURE__ */ React.createElement("span", null, p, "% · equivale a un ", level(p)));
}
function Player({ script, label }) {
  const [left, setLeft] = useState(2);
  const [on, setOn] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  const play = () => {
    if (!("speechSynthesis" in window) || left <= 0) return;
    const u = new SpeechSynthesisUtterance(script);
    u.lang = "en-GB";
    u.rate = 0.95;
    u.onend = () => setOn(false);
    u.onerror = () => setOn(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    setOn(true);
    setLeft(left - 1);
  };
  return /* @__PURE__ */ React.createElement("div", { className: "playRow" }, /* @__PURE__ */ React.createElement("button", { className: "btn small", onClick: play, disabled: left <= 0 || on }, on ? "Sonando…" : left > 0 ? label ? `Escuchar ${label}` : "Escuchar" : "Agotado"), /* @__PURE__ */ React.createElement("span", { className: "plays" }, left, " de 2"));
}
function WhyMore({ q, right, chosen, deep }) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const ask = async () => {
    if (deep) {
      setData({ rule: deep.rule, mistake: deep.mistake, examples: deep.examples });
      return;
    }
    setBusy(true);
    try {
      setData(await generate(
        `Un estudiante español que prepara el Aptis B2 ha fallado esto.
PREGUNTA: ${q}
CORRECTA: ${right}
ÉL ELIGIÓ: ${chosen || "nada"}
Explícale la regla de fondo en español, en pocas frases y sin jerga. Di por qué su opción falla. Añade 2 ejemplos nuevos en inglés con traducción.
Devuelve SOLO: {"rule":"","mistake":"","examples":[{"en":"","es":""},{"en":"","es":""}]}`
      ));
    } catch {
      setData({ rule: "No he podido generar la explicación.", mistake: "", examples: [] });
    }
    setBusy(false);
  };
  if (data) return /* @__PURE__ */ React.createElement("div", { className: "deep" }, /* @__PURE__ */ React.createElement("p", { className: "deepRule" }, data.rule), data.mistake && /* @__PURE__ */ React.createElement("p", { className: "deepMiss" }, data.mistake), data.examples?.map((e, i) => /* @__PURE__ */ React.createElement("p", { key: i, className: "deepEx" }, /* @__PURE__ */ React.createElement("span", null, e.en), /* @__PURE__ */ React.createElement("em", null, e.es))));
  return /* @__PURE__ */ React.createElement("button", { className: "linkBtn", onClick: ask, disabled: busy }, busy ? "Pensando…" : "Explícamelo mejor");
}
function TaskRunner({ def, ctx, onDone, onErrors, onSeen }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState(false);
  const [ans, setAns] = useState({});
  const [order, setOrder] = useState([]);
  const [shown, setShown] = useState(false);
  const build = useCallback(async () => {
    setErr(false);
    setData(null);
    setAns({});
    setShown(false);
    try {
      const d = sinClave() ? delBanco(def, ctx.seen || []) : await generate(def.build(ctx));
      setData(barajaOpciones(def.id, d));
      if (def.format === "order") setOrder(shuffle(d.lines.map((_, i) => i).slice(1)));
      const marks = [
        ...(d.questions || []).map((q) => fp(q.q)),
        fp(d.text),
        fp(d.script),
        fp(d.scene),
        fp(d.context),
        fp((d.lines || [])[1]),
        ...(d.items || []).map((i) => fp(i.text || i.script)),
        ...(d.rounds || []).map((r) => fp(r.prompt))
      ].filter(Boolean);
      onSeen(marks, ctx.topic);
    } catch (e) {
      setErr(e.message || true);
    }
  }, [def.id]);
  useEffect(() => {
    build();
  }, [def.id]);
  if (err) return /* @__PURE__ */ React.createElement(Failed, { onRetry: build, msg: typeof err === "string" ? err : null });
  if (!data) return /* @__PURE__ */ React.createElement(Loading, { text: "Preparando un ejercicio que no has hecho nunca…" });
  if (def.format === "mcq") {
    const qs = data.questions || [];
    const nOk = qs.filter((q, i) => ans[i] === q.correct).length;
    const reveal = () => {
      setShown(true);
      onErrors(qs.filter((q, i) => ans[i] !== q.correct).map((q) => ({ tag: q.tag || def.name, q: q.q, right: q.opts[q.correct], why: q.why })));
    };
    return /* @__PURE__ */ React.createElement("div", null, data.intro && /* @__PURE__ */ React.createElement("p", { className: "hint" }, data.intro), data.script && /* @__PURE__ */ React.createElement(Player, { script: data.script }), qs.map((q, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "qblock" }, q.script && /* @__PURE__ */ React.createElement(Player, { script: q.script, label: `audio ${i + 1}` }), /* @__PURE__ */ React.createElement("p", { className: "qtext" }, /* @__PURE__ */ React.createElement("span", { className: "qnum" }, i + 1), q.q), /* @__PURE__ */ React.createElement("div", { className: "opts" }, q.opts.map((o, j) => /* @__PURE__ */ React.createElement(
      "button",
      {
        key: j,
        disabled: shown,
        onClick: () => setAns({ ...ans, [i]: j }),
        className: "opt" + (shown && j === q.correct ? " right" : shown && j === ans[i] ? " wrong" : !shown && j === ans[i] ? " picked" : "")
      },
      /* @__PURE__ */ React.createElement("span", { className: "dot" }),
      o
    ))), shown && /* @__PURE__ */ React.createElement("div", { className: "after" }, /* @__PURE__ */ React.createElement("p", { className: "why " + (ans[i] === q.correct ? "ok" : "no") }, q.tag && /* @__PURE__ */ React.createElement("span", { className: "tag" }, q.tag), q.why), ans[i] !== q.correct && /* @__PURE__ */ React.createElement(WhyMore, { q: q.q, right: q.opts[q.correct], chosen: q.opts[ans[i]], deep: q.deep })))), shown && data.script && /* @__PURE__ */ React.createElement("p", { className: "passage" }, data.script), !shown ? /* @__PURE__ */ React.createElement("button", { className: "btn", disabled: Object.keys(ans).length < qs.length, onClick: reveal }, "Corregir") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Score, { correct: nOk, total: qs.length }), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => onDone(Math.round(nOk / qs.length * 100)) }, "Continuar")));
  }
  if (def.format === "fill") {
    const withBank = Array.isArray(data.bank);
    const n = withBank ? data.answers.length : data.gaps.length;
    const parts = String(data.text).split(/\[\d\]/);
    const right = (i) => withBank ? data.answers[i] : data.gaps[i].correct;
    const nOk = Array.from({ length: n }, (_, i) => ans[i] === right(i) ? 1 : 0).reduce((a, b) => a + b, 0);
    return /* @__PURE__ */ React.createElement("div", null, data.intro && /* @__PURE__ */ React.createElement("p", { className: "hint" }, data.intro), withBank && /* @__PURE__ */ React.createElement("div", { className: "bank" }, data.bank.map((w, i) => /* @__PURE__ */ React.createElement("span", { key: i, className: "chip" }, w))), /* @__PURE__ */ React.createElement("p", { className: "passage" }, parts.map((p, i) => /* @__PURE__ */ React.createElement("span", { key: i }, p, i < n && /* @__PURE__ */ React.createElement(
      "select",
      {
        className: "selInline",
        "aria-label": `Hueco ${i + 1}`,
        disabled: shown,
        value: ans[i] ?? "",
        onChange: (e) => setAns({ ...ans, [i]: Number(e.target.value) })
      },
      /* @__PURE__ */ React.createElement("option", { value: "" }, "____"),
      (withBank ? data.bank : data.gaps[i].opts).map((o, j) => /* @__PURE__ */ React.createElement("option", { key: j, value: j }, o))
    )))), shown && Array.from({ length: n }, (_, i) => /* @__PURE__ */ React.createElement("p", { key: i, className: "why " + (ans[i] === right(i) ? "ok" : "no") }, /* @__PURE__ */ React.createElement("span", { className: "tag" }, i + 1, ". ", (withBank ? data.bank : data.gaps[i].opts)[right(i)]), withBank ? data.whys?.[i] : data.gaps[i].why)), !shown ? /* @__PURE__ */ React.createElement("button", { className: "btn", disabled: Object.keys(ans).length < n, onClick: () => setShown(true) }, "Corregir") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Score, { correct: nOk, total: n }), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => onDone(Math.round(nOk / n * 100)) }, "Continuar")));
  }
  if (def.format === "match") {
    const items = data.items || [];
    const nOk = items.filter((_, i) => ans[i] === data.answers[i]).length;
    return /* @__PURE__ */ React.createElement("div", null, data.intro && /* @__PURE__ */ React.createElement("p", { className: "hint" }, data.intro), data.script && /* @__PURE__ */ React.createElement(Player, { script: String(data.script).replace(/\b([A-Z][a-z]+):/g, "$1 says,") }), items.map((it, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "matchRow" }, /* @__PURE__ */ React.createElement("span", { className: "matchLabel" }, it.label), it.script && /* @__PURE__ */ React.createElement(Player, { script: it.script, label: it.label }), it.text && /* @__PURE__ */ React.createElement("p", { className: data.script ? "matchStatement" : "passage" }, it.text), /* @__PURE__ */ React.createElement(
      "select",
      {
        className: "sel",
        "aria-label": `Respuesta para ${it.label}`,
        disabled: shown,
        value: ans[i] ?? "",
        onChange: (e) => setAns({ ...ans, [i]: Number(e.target.value) })
      },
      /* @__PURE__ */ React.createElement("option", { value: "" }, "— elige —"),
      data.options.map((o, j) => /* @__PURE__ */ React.createElement("option", { key: j, value: j }, o))
    ), shown && /* @__PURE__ */ React.createElement("p", { className: "why " + (ans[i] === data.answers[i] ? "ok" : "no") }, ans[i] === data.answers[i] ? "Correcto. " : `Era «${data.options[data.answers[i]]}». `, data.whys?.[i]), shown && it.script && /* @__PURE__ */ React.createElement("p", { className: "script" }, it.script))), shown && data.script && /* @__PURE__ */ React.createElement("p", { className: "passage" }, data.script), !shown ? /* @__PURE__ */ React.createElement("button", { className: "btn", disabled: Object.keys(ans).length < items.length, onClick: () => setShown(true) }, "Corregir") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Score, { correct: nOk, total: items.length }), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => onDone(Math.round(nOk / items.length * 100)) }, "Continuar")));
  }
  if (def.format === "order") {
    const move = (i, d) => {
      const j = i + d;
      if (j < 0 || j >= order.length) return;
      const next = [...order];
      [next[i], next[j]] = [next[j], next[i]];
      setOrder(next);
    };
    const nOk = order.filter((v, i) => v === i + 1).length;
    return /* @__PURE__ */ React.createElement("div", null, data.intro && /* @__PURE__ */ React.createElement("p", { className: "hint" }, data.intro, " La primera frase ya está colocada."), /* @__PURE__ */ React.createElement("div", { className: "seqRow fixed" }, /* @__PURE__ */ React.createElement("span", { className: "seqText" }, data.lines[0])), order.map((orig, i) => /* @__PURE__ */ React.createElement("div", { key: orig, className: "seqRow " + (shown ? orig === i + 1 ? "right" : "wrong" : "") }, /* @__PURE__ */ React.createElement("span", { className: "seqText" }, data.lines[orig]), !shown && /* @__PURE__ */ React.createElement("span", { className: "seqBtns" }, /* @__PURE__ */ React.createElement("button", { onClick: () => move(i, -1), "aria-label": "Subir" }, "↑"), /* @__PURE__ */ React.createElement("button", { onClick: () => move(i, 1), "aria-label": "Bajar" }, "↓")))), shown && /* @__PURE__ */ React.createElement("div", { className: "solution" }, data.lines.map((l, i) => /* @__PURE__ */ React.createElement("p", { key: i }, /* @__PURE__ */ React.createElement("span", { className: "tag" }, i + 1), data.whys?.[i]))), !shown ? /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setShown(true) }, "Corregir") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Score, { correct: nOk, total: order.length }), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => onDone(Math.round(nOk / order.length * 100)) }, "Continuar")));
  }
  if (def.format === "write") return /* @__PURE__ */ React.createElement(WriteTask, { data, def, onDone });
  if (def.format === "speak") return /* @__PURE__ */ React.createElement(SpeakTask, { data, def, onDone });
  return null;
}
function corrigeWriting(def, fields, vals) {
  const body = fields.map((f, i) => `CONSIGNA: ${f.prompt} (${f.words})
RESPUESTA: ${vals[i] || ""}`).join("\n\n");
  return generate(
    `Eres examinador oficial del Aptis General y corriges esta tarea de Writing (${def.name}) con los criterios reales: cumplimiento de la tarea, registro, cohesión, riqueza léxica y corrección. Penaliza salirse del número de palabras.
${body}
Sé exigente y concreto. Señala solo las correcciones que más le bajan el nivel.
Devuelve SOLO: {"level":"A2|B1|B2|C","summary":"dos frases en español: qué funciona y qué le impide subir","corrections":[{"original":"","better":"","why":"en español"}],"upgrade":"una frase suya reescrita con lenguaje de B2 alto","next":"un consejo concreto en español"}`
  );
}
function WriteTask({ data, def, onDone }) {
  const [vals, setVals] = useState({});
  const [busy, setBusy] = useState(false);
  const [fb, setFb] = useState(null);
  const fields = data.fields || [];
  const grade = async () => {
    if (sinClave()) {
      setFb({
        level: "—",
        summary: "Sin clave no puedo corregir tu texto. Compáralo con la respuesta modelo y repasa la lista: es lo que miraría un examinador.",
        checklist: data.check,
        models: data.model,
        corrections: []
      });
      return;
    }
    setBusy(true);
    try {
      setFb(await corrigeWriting(def, fields, vals));
    } catch (e) {
      setFb({ level: "?", summary: e.message || "No he podido corregirlo. Prueba otra vez.", corrections: [] });
    }
    setBusy(false);
  };
  const enough = fields.every((f, i) => (vals[i] || "").trim().split(/\s+/).filter(Boolean).length >= 2);
  if (fb) return /* @__PURE__ */ React.createElement(Feedback, { fb, onDone: () => onDone(pctOf(fb.level)) });
  return /* @__PURE__ */ React.createElement("div", null, data.intro && /* @__PURE__ */ React.createElement("p", { className: "hint" }, data.intro), data.context && /* @__PURE__ */ React.createElement("p", { className: "passage" }, data.context), fields.map((f, i) => {
    const w = (vals[i] || "").trim().split(/\s+/).filter(Boolean).length;
    return /* @__PURE__ */ React.createElement("div", { key: i, className: "field" }, /* @__PURE__ */ React.createElement("label", { className: "prompt", htmlFor: `write-${def.id}-${i}` }, f.prompt), /* @__PURE__ */ React.createElement(
      "textarea",
      {
        id: `write-${def.id}-${i}`,
        className: "ta " + (def.id === "w1" ? "tiny" : def.id === "w4" && i === 1 ? "" : "small"),
        value: vals[i] || "",
        disabled: busy,
        placeholder: "Write in English…",
        onChange: (e) => setVals({ ...vals, [i]: e.target.value })
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "wc" }, w, " palabras · piden ", f.words));
  }), /* @__PURE__ */ React.createElement("button", { className: "btn", disabled: !enough || busy, onClick: grade }, busy ? "Corrigiendo…" : "Corregir mi texto"));
}
function corrigeSpeaking(def, data, texts) {
  const body = (data.rounds || []).map((r, i) => `PREGUNTA: ${r.prompt}
DIJO: ${texts[i] || ""}`).join("\n\n");
  return generate(
    `Eres examinador de Speaking del Aptis General y evalúas ${def.name}. Esto es una TRANSCRIPCIÓN automática: ignora la puntuación y los errores de transcripción, juzga contenido, gramática hablada, léxico y desarrollo de las ideas.
${data.scene ? `ESCENA: ${data.scene}` : ""}
${body}
Devuelve SOLO: {"level":"A2|B1|B2|C","summary":"dos frases en español","corrections":[{"original":"lo que dijo","better":"cómo se dice","why":"en español"}],"upgrade":"respuesta modelo EN INGLÉS de nivel B2, 60-80 palabras","next":"consejo concreto en español"}
Incluye solo las correcciones que más le bajan el nivel.`
  );
}
function SpeakTask({ data, def, onDone, onRespuesta }) {
  const [phase, setPhase] = useState("brief");
  const [round, setRound] = useState(0);
  const [left, setLeft] = useState(0);
  const [texts, setTexts] = useState([]);
  const [live, setLive] = useState("");
  const [mic, setMic] = useState(true);
  const [fb, setFb] = useState(null);
  const [busy, setBusy] = useState(false);
  const rec = useRef(null);
  const tick = useRef(null);
  const liveRef = useRef("");
  const rounds = data.rounds || [];
  useEffect(() => () => {
    clearInterval(tick.current);
    try {
      rec.current?.stop();
    } catch {
    }
  }, []);
  const countdown = (secs, then) => {
    setLeft(secs);
    clearInterval(tick.current);
    tick.current = setInterval(() => setLeft((v) => {
      if (v <= 1) {
        clearInterval(tick.current);
        then();
        return 0;
      }
      return v - 1;
    }), 1e3);
  };
  const listen = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setMic(false);
      return;
    }
    try {
      const r = new SR();
      r.lang = "en-GB";
      r.continuous = true;
      r.interimResults = true;
      r.onresult = (e) => {
        let out = "";
        for (let i = 0; i < e.results.length; i++) out += e.results[i][0].transcript + " ";
        liveRef.current = out.trim();
        setLive(liveRef.current);
      };
      r.onerror = () => setMic(false);
      r.start();
      rec.current = r;
    } catch {
      setMic(false);
    }
  };
  const startRound = (i) => {
    liveRef.current = "";
    setRound(i);
    setLive("");
    setPhase("speak");
    listen();
    countdown(rounds[i].seconds, () => endRound(i));
  };
  const endRound = (i) => {
    clearInterval(tick.current);
    try {
      rec.current?.stop();
    } catch {
    }
    const said = liveRef.current;
    setTexts((t) => {
      const n = [...t];
      n[i] = said;
      return n;
    });
    if (i + 1 < rounds.length) setTimeout(() => startRound(i + 1), 700);
    else setPhase("review");
  };
  const grade = async () => {
    if (sinClave()) {
      setFb({
        level: "—",
        summary: "Sin clave no puedo evaluar lo que has dicho. Lee la respuesta modelo en voz alta y compárala con la tuya: fíjate en la estructura, no en las palabras exactas.",
        checklist: data.check,
        models: data.model,
        corrections: []
      });
      return;
    }
    setBusy(true);
    try {
      setFb(await corrigeSpeaking(def, data, texts));
    } catch (e) {
      setFb({ level: "?", summary: e.message || "No he podido evaluarlo. Prueba otra vez.", corrections: [] });
    }
    setBusy(false);
  };
  const mm = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  if (fb) return /* @__PURE__ */ React.createElement(Feedback, { fb, modelLabel: "Respuesta modelo", onDone: () => onDone(pctOf(fb.level)) });
  return /* @__PURE__ */ React.createElement("div", null, data.intro && /* @__PURE__ */ React.createElement("p", { className: "hint" }, data.intro), data.scene && /* @__PURE__ */ React.createElement("p", { className: "passage" }, data.scene), data.questions3?.map((q, i) => /* @__PURE__ */ React.createElement("p", { key: i, className: "prompt" }, q)), phase === "brief" && /* @__PURE__ */ React.createElement(React.Fragment, null, rounds.map((r, i) => /* @__PURE__ */ React.createElement("p", { key: i, className: "prompt dim" }, r.prompt, /* @__PURE__ */ React.createElement("span", { className: "secs" }, r.seconds, "s"))), /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Habla en voz alta, sin leer. Si el navegador lo permite, transcribo lo que digas y lo corrijo."), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => data.prep ? (setPhase("prep"), countdown(data.prep, () => startRound(0))) : startRound(0) }, data.prep ? `Empezar · ${data.prep}s de preparación` : "Empezar a hablar")), phase === "prep" && /* @__PURE__ */ React.createElement("div", { className: "timerBox" }, /* @__PURE__ */ React.createElement("span", { className: "timer" }, mm(left)), /* @__PURE__ */ React.createElement("span", null, "preparación · apunta palabras clave, no frases")), phase === "speak" && /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "prompt" }, rounds[round].prompt), /* @__PURE__ */ React.createElement("div", { className: "timerBox live" }, /* @__PURE__ */ React.createElement("span", { className: "timer" }, mm(left)), /* @__PURE__ */ React.createElement("span", null, "pregunta ", round + 1, " de ", rounds.length)), /* @__PURE__ */ React.createElement("p", { className: "live-text" }, live || "…"), /* @__PURE__ */ React.createElement("button", { className: "btn ghost", onClick: () => endRound(round) }, "He terminado")), phase === "review" && /* @__PURE__ */ React.createElement("div", null, !mic && /* @__PURE__ */ React.createElement("p", { className: "hint" }, "No he podido transcribir tu voz: o has denegado el micrófono, o este navegador no lo soporta (va bien en Chrome y Edge; en Safari e iOS no). Escribe abajo, más o menos, lo que has dicho y lo corrijo igual."), rounds.map((r, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "field" }, /* @__PURE__ */ React.createElement("label", { className: "prompt dim", htmlFor: `speak-${def.id}-${i}` }, r.prompt), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      id: `speak-${def.id}-${i}`,
      className: "ta tiny",
      value: texts[i] || "",
      placeholder: "Lo que has dicho…",
      onChange: (e) => setTexts((t) => {
        const n = [...t];
        n[i] = e.target.value;
        return n;
      })
    }
  ))), data.useful && /* @__PURE__ */ React.createElement("div", { className: "upgrade" }, /* @__PURE__ */ React.createElement("span", { className: "tag" }, "Te habrían servido"), data.useful.map((u, i) => /* @__PURE__ */ React.createElement("p", { key: i }, u))), onRespuesta ? /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => onRespuesta(rounds.map((_, i) => texts[i] || "")) }, "Guardar mi respuesta") : /* @__PURE__ */ React.createElement("button", { className: "btn", disabled: busy || texts.join(" ").trim().split(/\s+/).filter(Boolean).length < 15, onClick: grade }, busy ? "Evaluando…" : "Evaluar mi respuesta")));
}
function Feedback({ fb, onDone, modelLabel }) {
  return /* @__PURE__ */ React.createElement("div", null, fb.level !== "—" && /* @__PURE__ */ React.createElement("div", { className: "fbLevel" }, /* @__PURE__ */ React.createElement("strong", null, fb.level), /* @__PURE__ */ React.createElement("span", null, "nivel de esta respuesta")), /* @__PURE__ */ React.createElement("p", { className: "fbSummary" }, fb.summary), fb.checklist && /* @__PURE__ */ React.createElement("div", { className: "checklist" }, /* @__PURE__ */ React.createElement("span", { className: "tag" }, "Compara tu texto con esto"), fb.checklist.map((c, i) => /* @__PURE__ */ React.createElement("p", { key: i }, c))), fb.models?.map((m, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "upgrade" }, /* @__PURE__ */ React.createElement("span", { className: "tag" }, "Respuesta modelo ", fb.models.length > 1 ? i + 1 : ""), /* @__PURE__ */ React.createElement("p", { style: { whiteSpace: "pre-wrap" } }, m))), fb.corrections?.map((c, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "corr" }, /* @__PURE__ */ React.createElement("p", { className: "corrBad" }, c.original), /* @__PURE__ */ React.createElement("p", { className: "corrGood" }, c.better), /* @__PURE__ */ React.createElement("p", { className: "corrWhy" }, c.why))), fb.upgrade && /* @__PURE__ */ React.createElement("div", { className: "upgrade" }, /* @__PURE__ */ React.createElement("span", { className: "tag" }, modelLabel || "Sube de registro así"), /* @__PURE__ */ React.createElement("p", null, fb.upgrade)), fb.next && /* @__PURE__ */ React.createElement("p", { className: "next" }, fb.next), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: onDone }, "Continuar"));
}
const SIM_STORE = "aptis-simulacro";
function loadSim() {
  try {
    const e = JSON.parse(localStorage.getItem(SIM_STORE));
    return SIM.estadoValido(e) ? SIM.compruebaTiempo(e) : null;
  } catch {
    return null;
  }
}
function saveSim(e) {
  try {
    if (e) localStorage.setItem(SIM_STORE, JSON.stringify(e));
    else localStorage.removeItem(SIM_STORE);
  } catch (err) {
    console.warn(err);
    avisoAlmacenamiento();
  }
}
const hayModelo = () => !sinClave();
const totalMins = (skills) => skills.reduce((a, k) => a + SIM.ESTRUCTURA[k].mins, 0);
const durTxt = (m) => m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ""}`.trim() : `${m} min`;
const nivelTxt = (lv) => lv ? SIM.NOMBRE_NIVEL[lv] : "—";
const RUBRICA = {
  writing: [
    ["A1", "Palabras o frases sueltas; cuesta entender qué quieres decir."],
    ["A2", "Se entiende lo básico con frases sencillas; errores frecuentes y poco control del registro."],
    ["B1", "Cumples la tarea con frases enlazadas y vocabulario corriente; los errores no impiden entender."],
    ["B2", "Cubres todos los puntos, ajustas el registro, enlazas ideas con variedad y cometes pocos errores."],
    ["C", "Texto natural y preciso, vocabulario rico, casi sin errores y registro siempre adecuado."]
  ],
  speaking: [
    ["A1", "Palabras sueltas, muchas pausas; no llegas a responder la pregunta."],
    ["A2", "Respondes con frases cortas y sencillas; te quedas callado antes de tiempo."],
    ["B1", "Respondes y das algún motivo; hablas con pausas pero se te sigue sin esfuerzo."],
    ["B2", "Desarrollas cada respuesta con motivos y ejemplos, usas conectores y llenas el tiempo con fluidez."],
    ["C", "Hablas con soltura y precisión, matizas y apenas cometes errores."]
  ]
};
function SimObjetiva({ parte, resp, onResp }) {
  const d = parte.data;
  const fmt = SIM.FORMATO[parte.id];
  const r = resp || {};
  const set = (i, v) => onResp((prev) => ({ ...prev || {}, [i]: v }));
  if (fmt === "mcq") return /* @__PURE__ */ React.createElement("div", null, d.intro && /* @__PURE__ */ React.createElement("p", { className: "hint" }, d.intro), d.script && /* @__PURE__ */ React.createElement(Player, { script: d.script }), (d.questions || []).map((q, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "qblock" }, q.script && /* @__PURE__ */ React.createElement(Player, { script: q.script, label: `audio ${i + 1}` }), /* @__PURE__ */ React.createElement("p", { className: "qtext" }, /* @__PURE__ */ React.createElement("span", { className: "qnum" }, i + 1), q.q), /* @__PURE__ */ React.createElement("div", { className: "opts" }, q.opts.map((o, j) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: j,
      "aria-pressed": r[i] === j,
      onClick: () => set(i, j),
      className: "opt" + (r[i] === j ? " picked" : "")
    },
    /* @__PURE__ */ React.createElement("span", { className: "dot" }),
    o
  ))))));
  if (fmt === "fill") {
    const withBank = Array.isArray(d.bank);
    const n = SIM.itemsDeParte(parte);
    const trozos = String(d.text).split(/\[\d\]/);
    return /* @__PURE__ */ React.createElement("div", null, d.intro && /* @__PURE__ */ React.createElement("p", { className: "hint" }, d.intro), withBank && /* @__PURE__ */ React.createElement("div", { className: "bank" }, d.bank.map((w, i) => /* @__PURE__ */ React.createElement("span", { key: i, className: "chip" }, w))), /* @__PURE__ */ React.createElement("p", { className: "passage" }, trozos.map((t, i) => /* @__PURE__ */ React.createElement("span", { key: i }, t, i < n && /* @__PURE__ */ React.createElement(
      "select",
      {
        className: "selInline",
        "aria-label": `Hueco ${i + 1}`,
        value: r[i] ?? "",
        onChange: (e) => set(i, e.target.value === "" ? void 0 : Number(e.target.value))
      },
      /* @__PURE__ */ React.createElement("option", { value: "" }, "____"),
      (withBank ? d.bank : d.gaps[i].opts).map((o, j) => /* @__PURE__ */ React.createElement("option", { key: j, value: j }, o))
    )))));
  }
  if (fmt === "order") {
    const orden = Array.isArray(resp) ? resp : parte.orden;
    const move = (i, dlt) => {
      const j = i + dlt;
      if (j < 0 || j >= orden.length) return;
      const next = [...orden];
      [next[i], next[j]] = [next[j], next[i]];
      onResp(next);
    };
    return /* @__PURE__ */ React.createElement("div", null, d.intro && /* @__PURE__ */ React.createElement("p", { className: "hint" }, d.intro, " La primera frase ya está colocada."), /* @__PURE__ */ React.createElement("div", { className: "seqRow fixed" }, /* @__PURE__ */ React.createElement("span", { className: "seqText" }, d.lines[0])), orden.map((orig, i) => /* @__PURE__ */ React.createElement("div", { key: orig, className: "seqRow" }, /* @__PURE__ */ React.createElement("span", { className: "seqText" }, d.lines[orig]), /* @__PURE__ */ React.createElement("span", { className: "seqBtns" }, /* @__PURE__ */ React.createElement("button", { onClick: () => move(i, -1), disabled: i === 0, "aria-label": `Subir la frase ${i + 2}` }, "↑"), /* @__PURE__ */ React.createElement("button", { onClick: () => move(i, 1), disabled: i === orden.length - 1, "aria-label": `Bajar la frase ${i + 2}` }, "↓")))));
  }
  if (fmt === "match") return /* @__PURE__ */ React.createElement("div", null, d.intro && /* @__PURE__ */ React.createElement("p", { className: "hint" }, d.intro), d.script && /* @__PURE__ */ React.createElement(Player, { script: String(d.script).replace(/\b([A-Z][a-z]+):/g, "$1 says,") }), (d.items || []).map((it, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "matchRow" }, /* @__PURE__ */ React.createElement("span", { className: "matchLabel" }, it.label), it.script && /* @__PURE__ */ React.createElement(Player, { script: it.script, label: it.label }), it.text && /* @__PURE__ */ React.createElement("p", { className: d.script ? "matchStatement" : "passage" }, it.text), /* @__PURE__ */ React.createElement(
    "select",
    {
      className: "sel",
      "aria-label": `Respuesta para ${it.label}`,
      value: r[i] ?? "",
      onChange: (e) => set(i, e.target.value === "" ? void 0 : Number(e.target.value))
    },
    /* @__PURE__ */ React.createElement("option", { value: "" }, "— elige —"),
    d.options.map((o, j) => /* @__PURE__ */ React.createElement("option", { key: j, value: j }, o))
  ))));
  return null;
}
function SimEscritura({ parte, resp, onResp }) {
  const d = parte.data;
  const r = resp || {};
  return /* @__PURE__ */ React.createElement("div", null, d.intro && /* @__PURE__ */ React.createElement("p", { className: "hint" }, d.intro), d.context && /* @__PURE__ */ React.createElement("p", { className: "passage" }, d.context), (d.fields || []).map((f, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "field" }, /* @__PURE__ */ React.createElement("label", { className: "prompt", htmlFor: `sim-${parte.id}-${i}` }, f.prompt), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      id: `sim-${parte.id}-${i}`,
      className: "ta " + (parte.id === "w1" ? "tiny" : parte.id === "w4" && i === 1 ? "" : "small"),
      value: r[i] || "",
      placeholder: "Write in English…",
      onChange: (e) => {
        const v = e.target.value;
        onResp((prev) => ({ ...prev || {}, [i]: v }));
      }
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "wc" }, SIM.palabras(r[i]), " palabras · piden ", f.words))));
}
function SimHabla({ parte, resp, onResp }) {
  if (Array.isArray(resp)) {
    const n = resp.reduce((a, t) => a + SIM.palabras(t), 0);
    return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Respuesta guardada (", n, " ", n === 1 ? "palabra transcrita" : "palabras transcritas", ")."), /* @__PURE__ */ React.createElement("button", { className: "btn ghost small", onClick: () => onResp(null) }, "Repetir esta parte"));
  }
  return /* @__PURE__ */ React.createElement(SpeakTask, { data: parte.data, def: BY_ID[parte.id], onRespuesta: onResp });
}
function SimParte({ parte, resp, onResp }) {
  const def = BY_ID[parte.id];
  const fmt = SIM.FORMATO[parte.id];
  return /* @__PURE__ */ React.createElement("div", { className: "simParte" }, /* @__PURE__ */ React.createElement("h3", { className: "simParteTitle" }, def.name), fmt === "write" ? /* @__PURE__ */ React.createElement(SimEscritura, { parte, resp, onResp }) : fmt === "speak" ? /* @__PURE__ */ React.createElement(SimHabla, { parte, resp, onResp }) : /* @__PURE__ */ React.createElement(SimObjetiva, { parte, resp, onResp }));
}
function Autoevaluacion({ sec, resps, onGuardar, onCancelar }) {
  const [niveles, setNiveles] = useState(sec.partes.map(() => null));
  const faltan = sec.partes.some((p, i) => !SIM.parteVacia(resps[i]) && !niveles[i]);
  return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Para cada parte, compara lo que has hecho con la respuesta modelo y la lista, y elige con sinceridad el descriptor que mejor te describe. Las partes que dejaste en blanco cuentan 0."), sec.partes.map((p, i) => {
    const d = p.data;
    const vacia = SIM.parteVacia(resps[i]);
    const consignas = (sec.skill === "writing" ? d.fields : d.rounds) || [];
    const modelos = d.model || [];
    const tuyo = (j) => String((resps[i] || {})[j] || "").trim();
    return /* @__PURE__ */ React.createElement("div", { key: i, className: "simParte" }, /* @__PURE__ */ React.createElement("h3", { className: "simParteTitle" }, BY_ID[p.id].name), vacia ? /* @__PURE__ */ React.createElement("p", { className: "hint" }, "En blanco: 0 puntos.") : /* @__PURE__ */ React.createElement(React.Fragment, null, d.scene && /* @__PURE__ */ React.createElement("p", { className: "passage" }, d.scene), consignas.map((c, j) => /* @__PURE__ */ React.createElement("div", { key: j, className: "upgrade" }, /* @__PURE__ */ React.createElement("p", { className: "prompt dim", style: { margin: 0 } }, c.prompt), /* @__PURE__ */ React.createElement("span", { className: "tag" }, "Lo tuyo"), /* @__PURE__ */ React.createElement("p", { style: { whiteSpace: "pre-wrap" } }, tuyo(j) || "—"), modelos.length === consignas.length && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: "tag" }, "Respuesta modelo"), /* @__PURE__ */ React.createElement("p", { style: { whiteSpace: "pre-wrap" } }, modelos[j])))), modelos.length !== consignas.length && modelos.map((m, j) => /* @__PURE__ */ React.createElement("div", { key: j, className: "upgrade" }, /* @__PURE__ */ React.createElement("span", { className: "tag" }, "Respuesta modelo ", modelos.length > 1 ? j + 1 : ""), /* @__PURE__ */ React.createElement("p", { style: { whiteSpace: "pre-wrap" } }, m))), d.check && /* @__PURE__ */ React.createElement("div", { className: "checklist" }, /* @__PURE__ */ React.createElement("span", { className: "tag" }, "Compara tu texto con esto"), d.check.map((c, j) => /* @__PURE__ */ React.createElement("p", { key: j }, c))), /* @__PURE__ */ React.createElement("fieldset", { className: "rubrica" }, /* @__PURE__ */ React.createElement("legend", null, "¿Qué descriptor encaja mejor con tu respuesta?"), RUBRICA[sec.skill].map(([lv, txt]) => /* @__PURE__ */ React.createElement("label", { key: lv, className: "rubricaOpt" + (niveles[i] === lv ? " picked" : "") }, /* @__PURE__ */ React.createElement(
      "input",
      {
        type: "radio",
        name: `rub-${sec.skill}-${i}`,
        checked: niveles[i] === lv,
        onChange: () => setNiveles((n) => {
          const x = [...n];
          x[i] = lv;
          return x;
        })
      }
    ), /* @__PURE__ */ React.createElement("strong", null, SIM.NOMBRE_NIVEL[lv]), " ", txt)))));
  }), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn", disabled: faltan, onClick: () => onGuardar(niveles) }, "Guardar autoevaluación"), /* @__PURE__ */ React.createElement("button", { className: "btn ghost", onClick: onCancelar }, "Volver")));
}
const FUENTE_TXT = {
  auto: "corrección automática",
  modelo: "corregido por el modelo",
  autoevaluacion: "autoevaluación con la rúbrica",
  sin: "sin puntuar",
  pendiente: "pendiente de puntuar"
};
function SimResultado({ sim, setSim, onCerrar }) {
  const [auto, setAuto] = useState(null);
  const [corrigiendo, setCorrigiendo] = useState({});
  const lanzadas = useRef({});
  const { destrezas, total } = SIM.resultadoDe(sim);
  const setCalif = (si, c) => setSim((e) => {
    const calif = [...e.calif];
    calif[si] = c;
    return { ...e, calif };
  });
  const corrige = async (si) => {
    const sec = sim.secciones[si];
    const resps = sim.resp[si] || [];
    setCorrigiendo((c) => ({ ...c, [si]: true }));
    const niveles = [];
    const detalle = [];
    let fallo = null;
    for (let i = 0; i < sec.partes.length; i++) {
      const p = sec.partes[i];
      if (SIM.parteVacia(resps[i])) {
        niveles.push(null);
        detalle.push(null);
        continue;
      }
      try {
        const fb = sec.skill === "writing" ? await corrigeWriting(BY_ID[p.id], p.data.fields || [], resps[i] || {}) : await corrigeSpeaking(BY_ID[p.id], p.data, resps[i] || []);
        const lv = SIM.puntosDeNivel(sec.skill, fb?.level) != null ? fb.level : null;
        if (!lv) fallo = fallo || "El modelo no ha devuelto un nivel reconocible.";
        niveles.push(lv);
        detalle.push({ level: fb?.level || "?", summary: fb?.summary || "" });
      } catch (e) {
        fallo = fallo || e.message || "No he podido corregirlo.";
        niveles.push(null);
        detalle.push(null);
      }
    }
    setCalif(si, { fuente: "modelo", niveles, detalle, error: fallo });
    setCorrigiendo((c) => ({ ...c, [si]: false }));
  };
  useEffect(() => {
    if (!hayModelo()) return;
    sim.secciones.forEach((s, si) => {
      if (SIM.esProductiva(s.skill) && !sim.calif[si] && !lanzadas.current[si]) {
        lanzadas.current[si] = true;
        corrige(si);
      }
    });
  }, []);
  if (auto != null) {
    const sec = sim.secciones[auto];
    return /* @__PURE__ */ React.createElement("div", { className: "stage" }, /* @__PURE__ */ React.createElement("h2", null, "Autoevaluación · ", SIM.ESTRUCTURA[sec.skill].nombre), /* @__PURE__ */ React.createElement(
      Autoevaluacion,
      {
        sec,
        resps: sim.resp[auto] || [],
        onCancelar: () => setAuto(null),
        onGuardar: (niveles) => {
          setCalif(auto, { fuente: "autoevaluacion", niveles });
          setAuto(null);
        }
      }
    ));
  }
  return /* @__PURE__ */ React.createElement("div", { className: "stage" }, /* @__PURE__ */ React.createElement("h2", null, "Resultado del simulacro"), /* @__PURE__ */ React.createElement("p", { className: "simAviso", role: "note" }, /* @__PURE__ */ React.createElement("strong", null, "Es una estimación, no la nota oficial."), " Las fronteras entre niveles son una aproximación de esta app: el British Council no publica una tabla fija y la ajusta en cada versión del examen."), /* @__PURE__ */ React.createElement("div", { className: "simTotal" }, /* @__PURE__ */ React.createElement("span", { className: "simTotalLabel" }, "Total", destrezas.core && sim.secciones.length > 1 ? " (sin el Core)" : ""), /* @__PURE__ */ React.createElement("strong", null, total.puntos == null ? "—" : `${total.puntos} / ${total.max}`), /* @__PURE__ */ React.createElement("span", null, "nivel estimado: ", /* @__PURE__ */ React.createElement("strong", null, nivelTxt(total.nivel)), total.incompleto ? " · faltan destrezas por puntuar" : "")), /* @__PURE__ */ React.createElement("div", { className: "bars" }, sim.secciones.map((s, si) => {
    const r = destrezas[s.skill];
    const c = sim.calif[si];
    return /* @__PURE__ */ React.createElement("div", { key: s.skill, className: "simRes", style: skStyle(s.skill) }, /* @__PURE__ */ React.createElement("div", { className: "barRow" }, /* @__PURE__ */ React.createElement("span", { className: "barLabel" }, /* @__PURE__ */ React.createElement("span", { className: "barDot" }), SIM.ESTRUCTURA[s.skill].nombre), /* @__PURE__ */ React.createElement("div", { className: "bar" }, /* @__PURE__ */ React.createElement("span", { className: "fill", style: { width: `${(r.puntos || 0) / 50 * 100}%` } })), /* @__PURE__ */ React.createElement("span", { className: "barVal" }, r.puntos == null ? "—" : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("strong", null, r.puntos), "/50 · ", nivelTxt(r.nivel)))), /* @__PURE__ */ React.createElement("p", { className: "simResNote" }, r.total != null ? `${r.aciertos} de ${r.total} aciertos · ` : "", FUENTE_TXT[r.fuente], s.motivo === "tiempo" ? " · se acabó el tiempo" : "", s.skill === "core" ? " · en el examen real no da nivel por sí solo" : ""), SIM.esProductiva(s.skill) && (corrigiendo[si] ? /* @__PURE__ */ React.createElement(Loading, { text: "Corrigiendo con el modelo…" }) : (!c || c.error || c.fuente === "sin") && /* @__PURE__ */ React.createElement("div", { className: "simProd" }, c?.error && /* @__PURE__ */ React.createElement("p", { className: "hint" }, c.error), !hayModelo() && !c && /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Sin clave no hay quien corrija esta destreza. Puedes autoevaluarte con la respuesta modelo y una rúbrica, o dejarla sin puntuar: no se inventa ninguna nota."), /* @__PURE__ */ React.createElement("div", { className: "row" }, hayModelo() ? /* @__PURE__ */ React.createElement("button", { className: "btn small", onClick: () => corrige(si) }, "Corregir con el modelo") : /* @__PURE__ */ React.createElement("button", { className: "btn small", onClick: () => setAuto(si) }, "Autoevaluarme con la rúbrica"), c?.fuente !== "sin" && /* @__PURE__ */ React.createElement("button", { className: "btn ghost small", onClick: () => setCalif(si, { fuente: "sin" }) }, "Dejar sin puntuar")))), c?.detalle?.some(Boolean) && /* @__PURE__ */ React.createElement("details", { className: "details" }, /* @__PURE__ */ React.createElement("summary", null, "Qué ha dicho el corrector"), c.detalle.map((x, i) => x && /* @__PURE__ */ React.createElement("p", { key: i, className: "hint" }, /* @__PURE__ */ React.createElement("strong", null, BY_ID[s.partes[i].id].name, ": ", x.level, "."), " ", x.summary))));
  })), /* @__PURE__ */ React.createElement("p", { className: "hint", style: { marginTop: 18 } }, "Las destrezas objetivas se puntúan como proporción de aciertos sobre 50. Writing y Speaking pasan el nivel de cada parte al centro de su franja (la parte 4 del Writing pesa el doble). Queda guardado en tu historial."), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: onCerrar }, "Cerrar el simulacro"));
}
function Simulacro({ historial, onGuarda }) {
  const [sim, setSimRaw] = useState(loadSim);
  const [aviso, setAviso] = useState("");
  const [ahora, setAhora] = useState(Date.now());
  const [confirmar, setConfirmar] = useState(null);
  const [error, setError] = useState(null);
  const restAnterior = useRef(null);
  const cabecera = useRef(null);
  const simRef = useRef(sim);
  simRef.current = sim;
  const setSim = useCallback((fn) => setSimRaw((prev) => {
    const next = typeof fn === "function" ? fn(prev) : fn;
    saveSim(next);
    return next;
  }), []);
  const enMarcha = sim && sim.fase === "examen" && sim.secciones[sim.actual]?.fin;
  useEffect(() => {
    if (!enMarcha) {
      restAnterior.current = null;
      return;
    }
    const tic = () => {
      const t = Date.now();
      const e = simRef.current;
      setAhora(t);
      if (!e || e.fase !== "examen") return;
      const rest2 = SIM.segundosRestantes(e, t);
      const msg = SIM.avisoTiempo(restAnterior.current, rest2);
      if (msg) setAviso(msg);
      restAnterior.current = rest2;
      if (SIM.compruebaTiempo(e, t) !== e) {
        setAviso(`Se acabó el tiempo de ${SIM.ESTRUCTURA[e.secciones[e.actual].skill].nombre}. La sección se ha cerrado.`);
        setSim((x) => x ? SIM.compruebaTiempo(x, t) : x);
      }
    };
    tic();
    const id = setInterval(tic, 1e3);
    return () => clearInterval(id);
  }, [enMarcha]);
  const califJSON = sim ? JSON.stringify(sim.calif) : "";
  useEffect(() => {
    if (sim && sim.fase === "resultado") onGuarda(SIM.entradaHistorial(sim, key()));
  }, [sim?.fase, califJSON]);
  useEffect(() => {
    cabecera.current?.focus();
  }, [sim?.actual, sim?.fase, !!sim?.secciones[sim?.actual]?.fin]);
  const empezar = (modo) => {
    try {
      setError(null);
      setSim(SIM.preparaSimulacro(window.BANK || {}, modo));
    } catch (e) {
      setError(e.message);
    }
  };
  const abandonar = () => {
    setSim(null);
    setConfirmar(null);
    setAviso("");
  };
  const setResp = (si2, pi) => (v) => setSim((e) => {
    const resp = e.resp.map((r) => [...r]);
    resp[si2][pi] = typeof v === "function" ? v(resp[si2][pi]) : v;
    return { ...e, resp };
  });
  if (!sim) return /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Un examen de prueba con los tiempos del Aptis General. El reloj de cada sección corre aunque cierres la pestaña; al agotarse, la sección se cierra y pasas a la siguiente. Al final ves tu puntuación de 0 a 50 por destreza y un nivel MCER estimado."), error && /* @__PURE__ */ React.createElement("p", { className: "hint", role: "alert", style: { color: "var(--bad)" } }, error), /* @__PURE__ */ React.createElement("div", { className: "blocks" }, /* @__PURE__ */ React.createElement("button", { className: "blockRow isNext simCompleto", onClick: () => empezar("completo") }, /* @__PURE__ */ React.createElement("span", { className: "mark" }), /* @__PURE__ */ React.createElement("span", { className: "blockName" }, /* @__PURE__ */ React.createElement("span", { className: "nextTag" }, "Examen completo"), /* @__PURE__ */ React.createElement("strong", null, "Core, Reading, Listening, Writing y Speaking"), /* @__PURE__ */ React.createElement("em", null, "Las cinco secciones seguidas, con una pausa entre una y otra.")), /* @__PURE__ */ React.createElement("span", { className: "blockMins" }, durTxt(totalMins(SIM.ORDEN))))), /* @__PURE__ */ React.createElement("h3", { className: "areaTitle" }, "O una sola destreza"), /* @__PURE__ */ React.createElement("div", { className: "blocks" }, SIM.ORDEN.map((k) => /* @__PURE__ */ React.createElement("button", { key: k, className: "blockRow", style: skStyle(k), onClick: () => empezar(k) }, /* @__PURE__ */ React.createElement("span", { className: "mark" }), /* @__PURE__ */ React.createElement("span", { className: "blockName" }, "Simulacro de ", SIM.ESTRUCTURA[k].nombre, /* @__PURE__ */ React.createElement("em", null, SIM.ESTRUCTURA[k].partes.map((p) => BY_ID[p.id].name.split(" · ")[0]).filter((x, i, a) => a.indexOf(x) === i).join(", "))), /* @__PURE__ */ React.createElement("span", { className: "blockMins" }, SIM.ESTRUCTURA[k].mins, " min")))), !hayModelo() && /* @__PURE__ */ React.createElement("p", { className: "rotaNote" }, "Sin clave, Core, Reading y Listening se corrigen solos. Writing y Speaking los puedes autoevaluar con la respuesta modelo y una rúbrica, o dejarlos sin puntuar."), historial.length > 0 && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h3", { className: "areaTitle" }, "Tus simulacros"), /* @__PURE__ */ React.createElement("div", { className: "tags" }, historial.map((h) => /* @__PURE__ */ React.createElement("div", { key: h.id, className: "tagRow" }, /* @__PURE__ */ React.createElement("span", { className: "tagName" }, h.fecha, " · ", h.modo === "completo" ? "Completo" : SIM.ESTRUCTURA[h.modo]?.nombre || h.modo, /* @__PURE__ */ React.createElement("span", { className: "simHistSk" }, Object.entries(h.destrezas).map(([k, d]) => `${SIM.ESTRUCTURA[k]?.nombre || k} ${d.puntos == null ? "—" : d.puntos}`).join(" · "))), /* @__PURE__ */ React.createElement("span", { className: "tagN" }, h.total?.puntos == null ? "sin total" : `${h.total.puntos}/${h.total.max} · ${nivelTxt(h.total.nivel)}`)))), /* @__PURE__ */ React.createElement("p", { className: "hint", style: { marginTop: 12 } }, "Niveles estimados, no oficiales.")));
  if (sim.fase === "resultado") return /* @__PURE__ */ React.createElement(SimResultado, { sim, setSim, onCerrar: abandonar });
  const si = sim.actual;
  const sec = sim.secciones[si];
  const info = SIM.ESTRUCTURA[sec.skill];
  const previa = si > 0 ? sim.secciones[si - 1] : null;
  const rest = SIM.segundosRestantes(sim, ahora);
  const botonAbandonar = confirmar === "abandonar" ? /* @__PURE__ */ React.createElement("div", { className: "simConfirm", role: "group", "aria-label": "Confirmar abandono" }, /* @__PURE__ */ React.createElement("p", null, "¿Abandonar el simulacro? No se guardará ningún resultado."), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn small", onClick: abandonar }, "Sí, abandonar"), /* @__PURE__ */ React.createElement("button", { className: "btn ghost small", onClick: () => setConfirmar(null) }, "Seguir con el simulacro"))) : /* @__PURE__ */ React.createElement("button", { className: "linkBtn", onClick: () => setConfirmar("abandonar") }, "Abandonar el simulacro");
  return /* @__PURE__ */ React.createElement("div", { className: "stage", style: skStyle(sec.skill) }, /* @__PURE__ */ React.createElement("p", { className: "srOnly", "aria-live": "polite", role: "status" }, aviso), !sec.fin ? /* @__PURE__ */ React.createElement("div", null, previa && /* @__PURE__ */ React.createElement("p", { className: "doneMsg" }, previa.motivo === "tiempo" ? `Se acabó el tiempo de ${SIM.ESTRUCTURA[previa.skill].nombre}.` : `${SIM.ESTRUCTURA[previa.skill].nombre} terminado.`, " ", "Lo que respondiste queda guardado."), /* @__PURE__ */ React.createElement("p", { className: "simPaso" }, "Sección ", si + 1, " de ", sim.secciones.length), /* @__PURE__ */ React.createElement("h2", { ref: cabecera, tabIndex: -1 }, info.nombre), /* @__PURE__ */ React.createElement("p", { className: "realNote" }, durTxt(sec.mins), " · ", sec.partes.length, " ", sec.partes.length === 1 ? "parte" : "partes", ". ", COMPONENT_INFO[sec.skill]?.facts && `En el examen real: ${COMPONENT_INFO[sec.skill].facts}.`), /* @__PURE__ */ React.createElement("p", { className: "hint" }, "El reloj empieza al pulsar el botón y no se para aunque salgas. Si se acaba, la sección se cierra con lo que tengas respondido.", SIM.esProductiva(sec.skill) && sec.skill === "speaking" ? " Cada pregunta tiene además su propio tiempo, como en el examen." : ""), /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setSim((e) => SIM.iniciaSeccion(e)) }, "Empezar ", info.nombre), /* @__PURE__ */ React.createElement("div", { style: { marginTop: 22 } }, botonAbandonar)) : /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "simBar" }, /* @__PURE__ */ React.createElement("span", { className: "simBarName" }, info.nombre, " · sección ", si + 1, " de ", sim.secciones.length), /* @__PURE__ */ React.createElement(
    "span",
    {
      className: "simReloj" + (rest != null && rest <= 60 ? " urge" : ""),
      role: "timer",
      "aria-label": `Tiempo restante: ${SIM.reloj(rest ?? 0)}`
    },
    SIM.reloj(rest ?? 0)
  )), /* @__PURE__ */ React.createElement("h2", { ref: cabecera, tabIndex: -1, className: "srOnly" }, info.nombre), sec.partes.map((p, pi) => /* @__PURE__ */ React.createElement(SimParte, { key: `${si}-${pi}`, parte: p, resp: sim.resp[si][pi], onResp: setResp(si, pi) })), confirmar === "terminar" ? /* @__PURE__ */ React.createElement("div", { className: "simConfirm", role: "group", "aria-label": "Confirmar fin de sección" }, /* @__PURE__ */ React.createElement("p", null, "¿Terminar ", info.nombre, "? Ya no podrás volver a esta sección; lo que no hayas respondido cuenta como fallo."), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn small", onClick: () => {
    setConfirmar(null);
    setSim((e) => SIM.cierraSeccion(e, "usuario"));
  } }, "Sí, terminar la sección"), /* @__PURE__ */ React.createElement("button", { className: "btn ghost small", onClick: () => setConfirmar(null) }, "Seguir respondiendo"))) : /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => setConfirmar("terminar") }, "Terminar la sección"), /* @__PURE__ */ React.createElement("div", { style: { marginTop: 22 } }, botonAbandonar)));
}
function Lesson({ item, seen, onLearn, onBack }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState(false);
  const [ans, setAns] = useState({});
  const [shown, setShown] = useState(false);
  const build = useCallback(async () => {
    setErr(false);
    setData(null);
    setAns({});
    setShown(false);
    if (sinClave()) {
      setErr("Las lecciones del temario se escriben en el momento, así que necesitan una clave. Mientras tanto la teoría la tienes en «Teoría», y cada fallo de los tests te da su explicación y el botón «Explícamelo mejor».");
      return;
    }
    try {
      const leccion = await generate(
        `Eres profesor de inglés preparando a un hispanohablante para el Aptis General (nivel B2). Da una micro-lección sobre: "${item.t}".
Explica en español, claro y sin jerga, centrado en lo que el Aptis pregunta de verdad de este punto. Incluye el error típico que comete un español y por qué lo comete.
Ejemplos EN INGLÉS con traducción, en situaciones cotidianas.
${seen.length ? `No uses estos ejemplos ya vistos: ${seen.join(" | ")}` : ""}
Después 3 preguntas de comprobación tipo Aptis, EN INGLÉS, 4 opciones.
Devuelve SOLO: {"idea":"la regla en español, 3-4 frases","trap":"el error típico del hispanohablante, 2 frases","examples":[{"en":"","es":"","note":"matiz en español"},{"en":"","es":"","note":""},{"en":"","es":"","note":""}],"exam":"en qué parte del Aptis te lo van a preguntar y cómo, 2 frases","check":[{"q":"","opts":["","","",""],"correct":0,"why":"en español"}]}`
      );
      setData(barajaOpciones("leccion", leccion));
    } catch (e) {
      setErr(e.message || true);
    }
  }, [item.id]);
  useEffect(() => {
    build();
  }, [item.id]);
  if (err) return /* @__PURE__ */ React.createElement(Failed, { onRetry: build, msg: typeof err === "string" ? err : null });
  if (!data) return /* @__PURE__ */ React.createElement(Loading, { text: "Preparando la lección con ejemplos nuevos…" });
  const check = data.check || [];
  const nOk = check.filter((c, i) => ans[i] === c.correct).length;
  return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "lessonIdea" }, data.idea), data.trap && /* @__PURE__ */ React.createElement("div", { className: "trap" }, /* @__PURE__ */ React.createElement("span", { className: "tag" }, "Trampa para españoles"), /* @__PURE__ */ React.createElement("p", null, data.trap)), data.examples?.map((e, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "ex" }, /* @__PURE__ */ React.createElement("p", { className: "exEn" }, e.en), /* @__PURE__ */ React.createElement("p", { className: "exEs" }, e.es), e.note && /* @__PURE__ */ React.createElement("p", { className: "exNote" }, e.note))), data.exam && /* @__PURE__ */ React.createElement("div", { className: "upgrade" }, /* @__PURE__ */ React.createElement("span", { className: "tag" }, "En el examen"), /* @__PURE__ */ React.createElement("p", null, data.exam)), /* @__PURE__ */ React.createElement("h3", { className: "checkTitle" }, "Compruébalo"), check.map((c, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "qblock" }, /* @__PURE__ */ React.createElement("p", { className: "qtext" }, /* @__PURE__ */ React.createElement("span", { className: "qnum" }, i + 1), c.q), /* @__PURE__ */ React.createElement("div", { className: "opts" }, c.opts.map((o, j) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: j,
      disabled: shown,
      onClick: () => setAns({ ...ans, [i]: j }),
      className: "opt" + (shown && j === c.correct ? " right" : shown && j === ans[i] ? " wrong" : !shown && j === ans[i] ? " picked" : "")
    },
    /* @__PURE__ */ React.createElement("span", { className: "dot" }),
    o
  ))), shown && /* @__PURE__ */ React.createElement("p", { className: "why " + (ans[i] === c.correct ? "ok" : "no") }, c.why))), !shown ? /* @__PURE__ */ React.createElement("button", { className: "btn", disabled: Object.keys(ans).length < check.length, onClick: () => setShown(true) }, "Corregir") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Score, { correct: nOk, total: check.length }), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("button", { className: "btn", onClick: () => {
    onLearn(nOk === check.length, (data.examples || []).map((e) => fp(e.en)));
    onBack();
  } }, nOk === check.length ? "Marcar como aprendida" : "Guardar y volver"), /* @__PURE__ */ React.createElement("button", { className: "btn ghost", onClick: build }, "Otra tanda de ejemplos"))));
}
function App() {
  const [st, setSt] = useState(null);
  const [view, setView] = useState("hoy");
  const [running, setRunning] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [importMsg, setImportMsg] = useState(null);
  const [cupo, setCupo] = useState(window.APTIS_CUPO);
  const [online, setOnline] = useState(() => typeof navigator === "undefined" ? true : navigator.onLine);
  const importRef = useRef(null);
  useEffect(() => {
    load().then(setSt);
  }, []);
  useEffect(() => {
    const h = () => setCupo(window.APTIS_CUPO);
    cupoEvento.addEventListener("cambio", h);
    return () => cupoEvento.removeEventListener("cambio", h);
  }, []);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  const update = (fn) => setSt((p) => {
    const n = fn(structuredClone(p));
    save(n);
    return n;
  });
  const exportProgress = () => {
    const blob = new Blob([JSON.stringify(st, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aptis-progreso-${key()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const importProgress = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error();
        const merged = normalizaProgreso(data);
        setSt(merged);
        save(merged);
        setImportMsg({ ok: true, text: "Progreso importado." });
      } catch {
        setImportMsg({ ok: false, text: "Ese archivo no es un progreso válido de esta app." });
      }
    };
    reader.readAsText(file);
  };
  if (!st) return /* @__PURE__ */ React.createElement(Shell, null, /* @__PURE__ */ React.createElement(Loading, { text: "Cargando tu progreso…" }));
  const today = key();
  const dayN = Math.floor(Date.now() / 864e5);
  const plan = [
    BY_ID.core,
    BY_ID[["r1", "r2", "r3", "r4"][dayN % 4]],
    BY_ID[["l1", "l2", "l3", "l4"][dayN % 4]],
    BY_ID[["w1", "w2", "w3", "w4"][dayN % 4]],
    BY_ID[["s1", "s2", "s3", "s4"][dayN % 4]]
  ];
  const doneToday = st.days[today]?.blocks || {};
  const doneN = plan.filter((t) => doneToday[t.id]).length;
  const errorTags = Object.entries(st.errors.reduce((a, e) => {
    a[e.tag] = (a[e.tag] || 0) + 1;
    return a;
  }, {})).sort((a, b) => b[1] - a[1]);
  const ctxFor = (def) => {
    const fresh = TOPICS.filter((t) => !st.usedTopics.includes(t));
    return {
      topic: pick(fresh.length > 6 ? fresh : TOPICS),
      avoid: st.seen.slice(0, 18).join(" | "),
      seen: st.seen,
      focus: def.id === "core" ? errorTags.slice(0, 2).map((t) => t[0]).join(", ") : ""
    };
  };
  const finish = (id, skill, pct) => {
    update((s) => {
      s.days[today] = s.days[today] || { blocks: {} };
      s.days[today].blocks[id] = true;
      s.skills[skill] = [...s.skills[skill] || [], { d: today, pct }].slice(-40);
      if (plan.every((t) => s.days[today].blocks[t.id])) s.days[today].done = true;
      return s;
    });
    setRunning(null);
  };
  const addErrors = (list) => update((s) => {
    s.errors = [...list.map((e) => ({ ...e, date: today })), ...s.errors].slice(0, 90);
    return s;
  });
  const addSeen = (marks, topic) => update((s) => {
    s.seen = [...marks, ...s.seen].slice(0, 260);
    s.usedTopics = [topic, ...s.usedTopics.filter((t) => t !== topic)].slice(0, 40);
    return s;
  });
  const runTask = (def) => /* @__PURE__ */ React.createElement("div", { className: "stage" }, /* @__PURE__ */ React.createElement("button", { className: "back", onClick: () => setRunning(null) }, "← Volver"), /* @__PURE__ */ React.createElement("h2", null, def.name), /* @__PURE__ */ React.createElement("p", { className: "realNote" }, def.real), /* @__PURE__ */ React.createElement(Theory, { id: def.id }), /* @__PURE__ */ React.createElement(
    TaskRunner,
    {
      def,
      ctx: ctxFor(def),
      onErrors: addErrors,
      onSeen: addSeen,
      onDone: (pct) => finish(def.id, def.skill, pct)
    }
  ));
  const streak = streakOf(st.days);
  const simEnCurso = view === "hoy" && !running && !!loadSim();
  const weakFirst = (list) => {
    const weak = (s) => errorTags.some(([t]) => t.toLowerCase().includes(s.t.split(" ")[0].toLowerCase())) ? 0 : 1;
    return [...list].sort((a, b) => weak(a) - weak(b));
  };
  const avisoOffline = avisoSinConexion((window.APTIS_CONFIG || {}).mode, online);
  return /* @__PURE__ */ React.createElement(Shell, null, avisoOffline && /* @__PURE__ */ React.createElement("p", { className: "offlineBar", role: "status" }, avisoOffline), /* @__PURE__ */ React.createElement("header", { className: "head" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", null, "Ruta B2"), /* @__PURE__ */ React.createElement("p", { className: "sub" }, sinClave() ? "Modo gratuito: ejercicios que vienen dentro de la app, con la explicación de cada fallo." : "Cada ejercicio se genera de cero. No repite nada de lo que ya has hecho.")), /* @__PURE__ */ React.createElement("div", { className: "streak" }, streak === 0 ? /* @__PURE__ */ React.createElement("span", { className: "streakStart" }, "Hoy empieza tu racha") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: "streakN" }, streak), /* @__PURE__ */ React.createElement("span", { className: "streakL" }, streak === 1 ? "día seguido" : "días seguidos")), /* @__PURE__ */ React.createElement("div", { className: "dots" }, Array.from({ length: 14 }, (_, i) => 13 - i).map((n) => /* @__PURE__ */ React.createElement(
    "span",
    {
      key: n,
      className: "dotDay " + (st.days[back(n)]?.done ? "on" : ""),
      title: st.days[back(n)]?.done ? "sesión completa" : "sin completar"
    }
  ))))), /* @__PURE__ */ React.createElement("nav", { className: "nav" }, [["hoy", "Hoy"], ["simulacro", "Simulacro"], ["teoria", "Teoría"], ["aprender", "Temario"], ["libre", "Por partes"], ["fallos", "Mis fallos"], ["progreso", "Progreso"]].map(([k, l]) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: k,
      className: view === k ? "on" : "",
      onClick: () => {
        setView(k);
        setRunning(null);
        setLesson(null);
      }
    },
    l
  ))), view === "hoy" && (running ? runTask(running) : /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("div", { className: "progressStrip" }, plan.map((t) => /* @__PURE__ */ React.createElement(
    "span",
    {
      key: t.id,
      style: skStyle(t.skill),
      className: "seg " + (doneToday[t.id] ? "on" : ""),
      title: t.name
    }
  )), /* @__PURE__ */ React.createElement("span", { className: "stripLabel" }, /* @__PURE__ */ React.createElement("strong", null, doneN), " de ", plan.length, " · ", plan.reduce((a, t) => a + (doneToday[t.id] ? 0 : t.mins), 0), " min restantes")), doneN === plan.length && /* @__PURE__ */ React.createElement("p", { className: "doneMsg" }, "Sesión completa. Mañana te tocan las siguientes partes del examen."), /* @__PURE__ */ React.createElement("div", { className: "blocks" }, plan.map((t) => {
    const esSiguiente = !doneToday[t.id] && plan.find((x) => !doneToday[x.id])?.id === t.id;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: t.id,
        style: skStyle(t.skill),
        className: "blockRow " + (doneToday[t.id] ? "isDone " : "") + (esSiguiente ? "isNext" : ""),
        onClick: () => setRunning(t)
      },
      /* @__PURE__ */ React.createElement("span", { className: "mark" }),
      /* @__PURE__ */ React.createElement("span", { className: "blockName" }, esSiguiente && /* @__PURE__ */ React.createElement("span", { className: "nextTag" }, "Empieza por aquí"), /* @__PURE__ */ React.createElement("strong", null, t.name), /* @__PURE__ */ React.createElement("em", null, t.real)),
      /* @__PURE__ */ React.createElement("span", { className: "blockMins" }, t.mins, " min")
    );
  })), /* @__PURE__ */ React.createElement("p", { className: "rotaNote" }, "El plan rota: en cuatro días habrás tocado las cuatro partes de cada destreza. Si hoy no tienes tiempo para todo, haz la gramática y una destreza más."), /* @__PURE__ */ React.createElement("button", { className: "simCta", onClick: () => {
    setView("simulacro");
    setRunning(null);
  } }, /* @__PURE__ */ React.createElement("strong", null, simEnCurso ? "Tienes un simulacro a medias" : "Simulacro de examen"), /* @__PURE__ */ React.createElement("span", null, simEnCurso ? "Continúa donde lo dejaste: el reloj de la sección sigue corriendo." : "Cronometrado como el Aptis real, completo o por destrezas, con puntuación de 0 a 50 y nivel estimado.")))), view === "simulacro" && /* @__PURE__ */ React.createElement(
    Simulacro,
    {
      historial: st.simulacros,
      onGuarda: (entrada) => update((s) => {
        s.simulacros = SIM.anadeAlHistorial(s.simulacros, entrada);
        return s;
      })
    }
  ), view === "teoria" && (running ? runTask(running) : /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Cómo funciona cada parte del examen y cómo se ataca. Léelo una vez con calma y vuelve a la parte concreta el día antes de practicarla."), Object.entries(COMPONENT_INFO).map(([sk, info]) => /* @__PURE__ */ React.createElement("div", { key: sk, className: "compBlock" }, /* @__PURE__ */ React.createElement("h3", { className: "compTitle" }, info.title), /* @__PURE__ */ React.createElement("p", { className: "compFacts" }, info.facts), /* @__PURE__ */ React.createElement("p", { className: "compHow" }, info.how), TASKS.filter((t) => t.skill === sk).map((t) => /* @__PURE__ */ React.createElement("div", { key: t.id, className: "theoryCard" }, /* @__PURE__ */ React.createElement("h4", { className: "theoryCardTitle" }, t.name), /* @__PURE__ */ React.createElement(Theory, { id: t.id, open: true }), /* @__PURE__ */ React.createElement("button", { className: "btn ghost small", onClick: () => setRunning(t) }, "Practicarla ahora"))))))), view === "aprender" && (lesson ? /* @__PURE__ */ React.createElement("div", { className: "stage" }, /* @__PURE__ */ React.createElement("button", { className: "back", onClick: () => setLesson(null) }, "← Volver al temario"), /* @__PURE__ */ React.createElement("h2", null, lesson.t), /* @__PURE__ */ React.createElement("p", { className: "realNote" }, lesson.a), /* @__PURE__ */ React.createElement(
    Lesson,
    {
      item: lesson,
      seen: st.lessons[lesson.id]?.examples || [],
      onBack: () => setLesson(null),
      onLearn: (perfect, exs) => update((s) => {
        const prev = s.lessons[lesson.id] || { done: false, examples: [] };
        s.lessons[lesson.id] = { done: prev.done || perfect, examples: [...exs, ...prev.examples].slice(0, 24) };
        return s;
      })
    }
  )) : /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Teoría en español con la trampa concreta en la que caemos los hispanohablantes, y comprobación al final. Si repites una lección los ejemplos son otros. Lo que fallas en los tests sube al principio de la lista."), ["Gramática", "Vocabulario"].map((area) => /* @__PURE__ */ React.createElement("div", { key: area }, /* @__PURE__ */ React.createElement("h3", { className: "areaTitle" }, area), /* @__PURE__ */ React.createElement("div", { className: "blocks" }, weakFirst(SYLLABUS.filter((s) => s.a === area)).map((s) => /* @__PURE__ */ React.createElement("button", { key: s.id, className: "blockRow " + (st.lessons[s.id]?.done ? "isDone" : ""), onClick: () => setLesson(s) }, /* @__PURE__ */ React.createElement("span", { className: "mark" }), /* @__PURE__ */ React.createElement("span", { className: "blockName" }, s.t), /* @__PURE__ */ React.createElement("span", { className: "blockMins" }, st.lessons[s.id]?.done ? "aprendida" : "")))))))), view === "libre" && (running ? runTask(running) : /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Las tareas del Aptis General, una a una. Entra las veces que quieras: el contenido siempre es nuevo."), Object.entries(SKILLS).map(([sk, label]) => /* @__PURE__ */ React.createElement("div", { key: sk }, /* @__PURE__ */ React.createElement("h3", { className: "areaTitle" }, label), /* @__PURE__ */ React.createElement("div", { className: "blocks" }, TASKS.filter((t) => t.skill === sk).map((t) => /* @__PURE__ */ React.createElement("button", { key: t.id, className: "blockRow", onClick: () => setRunning(t) }, /* @__PURE__ */ React.createElement("span", { className: "mark" }), /* @__PURE__ */ React.createElement("span", { className: "blockName" }, t.name, /* @__PURE__ */ React.createElement("em", null, t.real)), /* @__PURE__ */ React.createElement("span", { className: "blockMins" }, t.mins, " min")))))))), view === "fallos" && /* @__PURE__ */ React.createElement("section", null, errorTags.length === 0 ? /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Todavía no hay fallos registrados. Haz un test de gramática y aquí aparecerá lo que se te resiste.") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Tus puntos débiles. Los dos primeros se cuelan automáticamente en el test de gramática de cada día, siempre con frases nuevas."), /* @__PURE__ */ React.createElement("div", { className: "tags" }, errorTags.map(([tag, n]) => {
    const match = SYLLABUS.find((s) => s.t.toLowerCase().includes(tag.split(" ")[0].toLowerCase()));
    return /* @__PURE__ */ React.createElement("div", { key: tag, className: "tagRow" }, /* @__PURE__ */ React.createElement("span", { className: "tagName" }, tag), /* @__PURE__ */ React.createElement("span", { className: "tagRight" }, /* @__PURE__ */ React.createElement("span", { className: "tagN" }, n, " ", n === 1 ? "fallo" : "fallos"), match && /* @__PURE__ */ React.createElement("button", { className: "linkBtn", onClick: () => {
      setView("aprender");
      setLesson(match);
    } }, "ver lección")));
  })), /* @__PURE__ */ React.createElement("details", { className: "details" }, /* @__PURE__ */ React.createElement("summary", null, "Las preguntas que fallé"), st.errors.slice(0, 25).map((e, i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "errItem" }, /* @__PURE__ */ React.createElement("p", { className: "errQ" }, e.q), /* @__PURE__ */ React.createElement("p", { className: "errA" }, e.right, " — ", e.why)))), /* @__PURE__ */ React.createElement("button", { className: "btn ghost", onClick: () => update((s) => {
    s.errors = [];
    return s;
  }) }, "Vaciar la lista"))), view === "progreso" && /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Media de tus 5 últimos intentos en cada destreza."), /* @__PURE__ */ React.createElement("div", { className: "bars" }, Object.entries(SKILLS).map(([k, label]) => {
    const last = (st.skills[k] || []).slice(-5);
    const avg = last.length ? Math.round(last.reduce((a, b) => a + b.pct, 0) / last.length) : null;
    return /* @__PURE__ */ React.createElement("div", { key: k, className: "barRow", style: skStyle(k) }, /* @__PURE__ */ React.createElement("span", { className: "barLabel" }, /* @__PURE__ */ React.createElement("span", { className: "barDot" }), label), /* @__PURE__ */ React.createElement("div", { className: "bar" }, /* @__PURE__ */ React.createElement("span", { className: "fill", style: { width: `${avg || 0}%` } }), /* @__PURE__ */ React.createElement("span", { className: "threshold" })), /* @__PURE__ */ React.createElement("span", { className: "barVal" }, avg == null ? "sin datos" : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("strong", null, avg, "%"), " · ", level(avg))));
  }), /* @__PURE__ */ React.createElement("div", { className: "barScale" }, /* @__PURE__ */ React.createElement("span", { className: "barScaleSpacer" }), /* @__PURE__ */ React.createElement("span", { className: "barScaleBar" }, /* @__PURE__ */ React.createElement("span", { className: "barScaleMark" }, "75% · frontera del B2")), /* @__PURE__ */ React.createElement("span", { className: "barScaleEnd" }))), !Object.keys(st.skills).length && /* @__PURE__ */ React.createElement("p", { className: "barEmpty" }, "Aún no hay nada que medir. Termina un ejercicio y esta pantalla se llena."), cupo && /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Te quedan ", /* @__PURE__ */ React.createElement("strong", null, cupo.quedan), " de ", cupo.limite, " correcciones este mes.", cupo.limite > 0 && cupo.quedan / cupo.limite < 0.1 && " El cupo se renueva el día 1."), /* @__PURE__ */ React.createElement("div", { className: "statRow" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, Object.keys(st.days).length), /* @__PURE__ */ React.createElement("span", null, "días de práctica")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, st.errors.length), /* @__PURE__ */ React.createElement("span", null, "fallos registrados para repasar")), sinClave() ? /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, st.seen.length), /* @__PURE__ */ React.createElement("span", null, "ejercicios ya vistos del banco")) : /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, Object.values(st.lessons).filter((l) => l.done).length, "/", SYLLABUS.length), /* @__PURE__ */ React.createElement("span", null, "lecciones aprendidas"))), /* @__PURE__ */ React.createElement("p", { className: "hint", style: { marginTop: 26 } }, "Son orientativos, no una nota oficial. En el examen real la gramática no puntúa por sí sola: sirve para desempatar cuando estás entre dos niveles en el resto de destrezas."), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 } }, /* @__PURE__ */ React.createElement("button", { className: "btn ghost", style: { marginTop: 0 }, onClick: exportProgress }, "Exportar progreso"), /* @__PURE__ */ React.createElement("button", { className: "btn ghost", style: { marginTop: 0 }, onClick: () => importRef.current.click() }, "Importar progreso"), /* @__PURE__ */ React.createElement("input", { ref: importRef, type: "file", accept: "application/json", style: { display: "none" }, onChange: importProgress })), importMsg && /* @__PURE__ */ React.createElement("p", { className: "hint", style: { color: importMsg.ok ? "var(--good)" : "var(--bad)" } }, importMsg.text), /* @__PURE__ */ React.createElement("p", { className: "hint" }, "Exporta un archivo con todo tu progreso para guardarlo o pasarlo a otro dispositivo, e impórtalo ahí con «Importar progreso». Sustituye lo que hubiera antes en ese dispositivo.")));
}
function Shell({ children }) {
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("style", null, css), /* @__PURE__ */ React.createElement("div", { className: "wrap" }, children));
}
const css = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap');

.wrap{
  --paper:#E7ECE4; --card:#FBFCFA; --ink:#15302A; --ink2:#2E4840; --muted:#63756D;
  --line:rgba(21,48,42,.14); --accent:#2C3B8E; --accentSoft:rgba(44,59,142,.08);
  --ochre:#A97911; --good:#2C6B4F; --bad:#9E3327;
  /* Un color por destreza. Paleta comprobada para daltonismo sobre la tarjeta:
     separación mínima ΔE 9,5 en deuteranopía. El color nunca va solo: cada
     bloque lleva siempre su nombre escrito. */
  --sk-core:#3550C6; --sk-reading:#C98209; --sk-listening:#12928C;
  --sk-writing:#A63A55; --sk-speaking:#6C8C10;
  --sans:'Bricolage Grotesque',system-ui,sans-serif; --serif:'Source Serif 4',Georgia,serif;
  background:var(--paper); color:var(--ink); font-family:var(--sans); min-height:100vh; padding:26px 18px 80px;
}
.wrap *{box-sizing:border-box;}
.wrap > *{max-width:660px; margin-left:auto; margin-right:auto;}
.wrap button:focus-visible{outline:2px solid var(--accent); outline-offset:2px;}

.head{display:flex; justify-content:space-between; align-items:flex-start; gap:20px; flex-wrap:wrap; margin-bottom:24px;}
.head h1{font-size:30px; font-weight:800; letter-spacing:-.03em; margin:0; line-height:1.05;}
.sub{margin:7px 0 0; font-size:13.5px; color:var(--muted); max-width:42ch; line-height:1.5;}
.streak{text-align:right;}
.streakN{font-size:26px; font-weight:800; letter-spacing:-.03em;}
.streakL{font-size:13px; color:var(--muted); margin-left:6px;}
.dots{display:flex; gap:3px; margin-top:8px; justify-content:flex-end;}
.dotDay{width:9px; height:9px; border-radius:2px; background:rgba(21,48,42,.13);}
.dotDay.on{background:var(--accent);}

.nav{display:flex; gap:20px; border-bottom:1px solid var(--line); margin-bottom:26px; overflow-x:auto;}
.nav button{background:none; border:none; font-family:var(--sans); font-size:14.5px; font-weight:600; white-space:nowrap;
  color:var(--muted); padding:0 0 11px; cursor:pointer; border-bottom:2px solid transparent; margin-bottom:-1px;}
.nav button.on{color:var(--ink); border-bottom-color:var(--ink);}
.nav button:hover{color:var(--ink);}

.progressStrip{display:flex; gap:4px; align-items:center; margin-bottom:22px;}
.seg{height:7px; flex:1; border-radius:4px; background:rgba(21,48,42,.11);
  transition:background .25s;}
.seg.on{background:var(--sk, var(--accent));}
.stripLabel{font-size:12.5px; color:var(--muted); margin-left:10px; flex:none;}
.stripLabel strong{color:var(--ink); font-weight:700;}
.doneMsg{font-size:14px; color:var(--good); font-weight:600; margin:0 0 18px;
  background:rgba(44,107,79,.09); border-radius:9px; padding:11px 14px;}
.streakStart{font-size:13.5px; font-weight:600; color:var(--ink2);}
.rotaNote{font-size:12.5px; color:var(--muted); line-height:1.6; margin:20px 0 0;
  padding-top:16px; border-top:1px solid var(--line);}

.areaTitle{font-size:13px; font-weight:600; color:var(--muted); margin:26px 0 10px;}
.blocks{display:flex; flex-direction:column; gap:9px;}

/* Cada bloque lleva el color de su destreza en un filo a la izquierda, para
   que el plan del día se lea de un vistazo y no como cinco filas iguales. */
.blockRow{display:flex; align-items:center; gap:14px; width:100%; text-align:left; cursor:pointer;
  position:relative; overflow:hidden;
  background:var(--card); border:1px solid var(--line); border-radius:11px; padding:15px 17px 15px 20px;
  font-family:var(--sans); font-size:15px; color:var(--ink);
  transition:border-color .15s, transform .15s, box-shadow .15s;}
.blockRow::before{content:""; position:absolute; left:0; top:0; bottom:0; width:4px;
  background:var(--sk, var(--muted));}
.blockRow:hover{border-color:var(--sk, var(--ink2)); transform:translateY(-1px);
  box-shadow:0 3px 10px rgba(21,48,42,.07);}
.blockRow:active{transform:translateY(0);}

.mark{width:17px; height:17px; border-radius:5px; border:1.5px solid rgba(21,48,42,.28); flex:none;
  display:flex; align-items:center; justify-content:center;}
.blockRow.isDone{background:rgba(21,48,42,.035);}
.blockRow.isDone .mark{background:var(--good); border-color:var(--good);}
.blockRow.isDone .mark::after{content:"✓"; color:#fff; font-size:11px; font-weight:800; line-height:1;}
.blockRow.isDone .blockName{color:var(--muted);}
.blockRow.isDone .blockName strong{text-decoration:line-through; text-decoration-color:rgba(21,48,42,.3);}

/* El siguiente sin hacer se marca, para no tener que decidir por dónde seguir. */
.blockRow.isNext{border-color:var(--sk, var(--ink2));
  box-shadow:0 0 0 3px color-mix(in srgb, var(--sk, var(--ink2)) 13%, transparent);}
.nextTag{font-size:10.5px; font-weight:700; letter-spacing:.06em; text-transform:uppercase;
  color:var(--sk, var(--muted)); display:block; margin-bottom:4px;}

.blockName{flex:1; font-weight:600; line-height:1.35; min-width:0;}
.blockName strong{font-weight:600;}
.blockName em{display:block; font-style:normal; font-weight:400; font-size:12.5px; color:var(--muted); margin-top:4px;}
.skTag{display:inline-block; font-size:10.5px; font-weight:700; letter-spacing:.07em; text-transform:uppercase;
  color:var(--sk, var(--muted)); margin-bottom:4px;}
.blockMins{font-size:12.5px; color:var(--muted); flex:none; white-space:nowrap;}

.stage h2{font-size:21px; font-weight:800; letter-spacing:-.02em; margin:14px 0 4px;}
.realNote{font-size:13px; color:var(--muted); margin:0 0 20px;}
.back{background:none; border:none; padding:0; font-family:var(--sans); font-size:13.5px; color:var(--muted); cursor:pointer;}
.back:hover{color:var(--ink);}
.hint{font-size:14px; color:var(--muted); line-height:1.6; margin:0 0 18px;}
.offlineBar{font-size:14px; color:#5E2412; background:#F6E9E1; border:1px solid var(--bad); border-radius:10px; padding:10px 14px; margin:0 0 16px; line-height:1.5;}
.row{display:flex; gap:10px; flex-wrap:wrap;}

.passage,.prompt,.qtext,.opt,.ta,.sel,.selInline,.seqText,.corrBad,.corrGood,.upgrade p,
.live-text,.errQ,.exEn,.exEs,.chip,.matchStatement,.script,.deepEx span{font-family:var(--serif);}

.passage{background:var(--card); border:1px solid var(--line); border-left:3px solid var(--ochre);
  border-radius:0 8px 8px 0; padding:15px 18px; font-size:16px; line-height:1.75; margin:0 0 16px; white-space:pre-wrap;}
.prompt{font-size:16.5px; line-height:1.6; font-weight:600; margin:0 0 14px;}
.prompt.dim{font-weight:400; color:var(--ink2); font-size:15.5px;}
.secs{font-family:var(--sans); font-size:12px; color:var(--muted); margin-left:8px;}
.script{font-size:14.5px; line-height:1.65; color:var(--muted); margin:8px 0 0;}

.bank{display:flex; flex-wrap:wrap; gap:7px; margin-bottom:14px;}
.chip{border:1px solid var(--line); background:var(--card); border-radius:999px; padding:5px 13px; font-size:14.5px;}

.qblock{padding:16px 0; border-top:1px solid var(--line);}
.qblock:first-child{border-top:none;}
.qtext{font-size:16px; line-height:1.6; margin:0 0 12px;}
.qnum{font-family:var(--sans); font-size:12px; font-weight:700; color:var(--muted); margin-right:9px;}
.opts{display:flex; flex-direction:column; gap:6px;}
.opt{display:flex; align-items:center; gap:11px; text-align:left; width:100%; cursor:pointer;
  background:var(--card); border:1px solid var(--line); border-radius:7px; padding:10px 14px; font-size:15px; color:var(--ink);}
.opt:hover:not(:disabled){border-color:var(--ink2);}
.opt:disabled{cursor:default;}
.dot{width:9px; height:9px; border-radius:50%; border:1.5px solid var(--muted); flex:none;}
.opt.picked{border-color:var(--accent); background:var(--accentSoft);}
.opt.picked .dot{background:var(--accent); border-color:var(--accent);}
.opt.right{border-color:var(--good); background:rgba(44,107,79,.09);}
.opt.right .dot{background:var(--good); border-color:var(--good);}
.opt.wrong{border-color:var(--bad); background:rgba(158,51,39,.08);}
.opt.wrong .dot{background:var(--bad); border-color:var(--bad);}

.after{margin-top:9px;}
.why{font-size:13.5px; line-height:1.6; margin:0; color:var(--muted);}
.why.no{color:var(--ink2);}
.tag{display:inline-block; font-size:11px; font-weight:700; color:var(--ochre);
  border:1px solid rgba(169,121,17,.4); border-radius:4px; padding:1px 6px; margin-right:8px;}

.linkBtn{background:none; border:none; padding:0; margin-top:7px; cursor:pointer;
  font-family:var(--sans); font-size:13px; font-weight:600; color:var(--accent); text-decoration:underline;}
.deep{border-left:2px solid var(--accent); padding:2px 0 2px 14px; margin-top:11px;}
.deepRule{margin:0; font-size:14px; line-height:1.6;}
.deepMiss{margin:6px 0 0; font-size:13.5px; line-height:1.6; color:var(--muted);}
.deepEx{margin:9px 0 0; font-size:14.5px; line-height:1.5;}
.deepEx span{display:block;}
.deepEx em{display:block; font-style:normal; font-size:13px; color:var(--muted); font-family:var(--sans);}

/* font-size:16px (no 15px): por debajo de 16px, Safari en iOS hace zoom
   automático de toda la página al enfocar un <select>, lo que descoloca el
   ejercicio en el móvil justo al elegir una respuesta. */
.sel,.selInline{font-size:16px; padding:8px 11px; border-radius:7px; border:1px solid var(--line);
  background:var(--card); color:var(--ink); max-width:100%;}
.selInline{padding:1px 5px; border-radius:4px; margin:0 2px;}

.matchRow{padding:16px 0; border-top:1px solid var(--line);}
.matchRow:first-of-type{border-top:none;}
.matchLabel{font-size:12px; font-weight:700; color:var(--muted); display:block; margin-bottom:7px;}
.matchStatement{font-size:16px; line-height:1.6; margin:0 0 10px;}

.seqRow{display:flex; align-items:center; gap:10px; background:var(--card); border:1px solid var(--line);
  border-radius:7px; padding:11px 14px; margin-bottom:6px;}
.seqRow.fixed{background:none; border-style:dashed;}
.seqRow.right{border-color:var(--good); background:rgba(44,107,79,.07);}
.seqRow.wrong{border-color:var(--bad); background:rgba(158,51,39,.06);}
.seqText{flex:1; font-size:15px; line-height:1.55;}
.seqBtns{display:flex; gap:4px;}
.seqBtns button{background:none; border:1px solid var(--line); border-radius:5px; width:26px; height:26px; cursor:pointer; color:var(--ink2);}
.solution{margin-top:16px;}
.solution p{font-size:13.5px; color:var(--muted); line-height:1.6; margin:0 0 7px;}

.btn{font-family:var(--sans); font-weight:600; font-size:14.5px; background:var(--ink); color:var(--paper);
  border:none; border-radius:8px; padding:12px 22px; cursor:pointer; margin-top:18px;}
.btn:hover:not(:disabled){background:var(--ink2);}
.btn:disabled{opacity:.4; cursor:not-allowed;}
.btn.ghost{background:none; color:var(--ink); border:1px solid var(--line);}
.btn.ghost:hover:not(:disabled){border-color:var(--ink2); background:none;}
.btn.small{padding:8px 15px; font-size:13.5px; margin-top:0;}

.score{display:flex; align-items:baseline; gap:12px; margin-top:22px; padding:14px 18px;
  background:var(--card); border:1px solid var(--line); border-radius:8px;}
.score strong{font-size:24px; font-weight:800; letter-spacing:-.02em;}
.score span{font-size:13.5px; color:var(--muted);}

.playRow{display:flex; align-items:center; gap:12px; margin-bottom:12px;}
.plays{font-size:12.5px; color:var(--muted);}

.field{margin-bottom:22px;}
.ta{width:100%; min-height:210px; font-size:16px; line-height:1.7; padding:14px;
  border:1px solid var(--line); border-radius:8px; background:var(--card); color:var(--ink); resize:vertical;}
.ta.small{min-height:110px;}
.ta.tiny{min-height:64px;}
.ta:focus{outline:none; border-color:var(--accent);}
.wc{font-size:12.5px; color:var(--muted); margin-top:6px;}

.fbLevel{display:flex; align-items:baseline; gap:11px; margin-bottom:14px;}
.fbLevel strong{font-size:34px; font-weight:800; letter-spacing:-.03em;}
.fbLevel span{font-size:13px; color:var(--muted);}
.fbSummary{font-size:15px; line-height:1.65; margin:0 0 20px;}
.corr{border-left:2px solid var(--line); padding:2px 0 2px 15px; margin-bottom:15px;}
.corrBad{margin:0; font-size:15px; color:var(--bad); text-decoration:line-through; text-decoration-thickness:1px;}
.corrGood{margin:3px 0 0; font-size:15px; color:var(--good);}
.corrWhy{margin:5px 0 0; font-size:13px; color:var(--muted);}
.upgrade{background:var(--card); border:1px solid var(--line); border-radius:8px; padding:14px 17px; margin:0 0 16px;}
.upgrade p{margin:8px 0 0; font-size:15.5px; line-height:1.65;}
.next{font-size:14px; line-height:1.6; color:var(--ink2); margin:0;}

.timerBox{display:flex; align-items:center; gap:13px; margin:16px 0;}
.timer{font-size:30px; font-weight:800; letter-spacing:-.03em; font-variant-numeric:tabular-nums;}
.timerBox span:last-child{font-size:13.5px; color:var(--muted);}
.timerBox.live .timer{color:var(--accent);}
.live-text{font-size:15px; line-height:1.7; color:var(--muted); background:var(--card);
  border:1px dashed var(--line); border-radius:8px; padding:13px 16px; margin:0 0 8px; min-height:52px;}

.lessonIdea{font-size:16px; line-height:1.75; margin:0 0 18px;}
.trap{border-left:3px solid var(--bad); padding:2px 0 2px 15px; margin-bottom:20px;}
.trap p{margin:7px 0 0; font-size:14.5px; line-height:1.65;}
.ex{margin-bottom:14px;}
.exEn{margin:0; font-size:16px; line-height:1.5;}
.exEs{margin:2px 0 0; font-size:14.5px; color:var(--muted);}
.exNote{margin:4px 0 0; font-size:12.5px; color:var(--ochre);}
.checkTitle{font-size:16px; font-weight:800; letter-spacing:-.02em; margin:28px 0 6px;}

.tags{margin-top:22px;}
.tagRow{display:flex; justify-content:space-between; align-items:center; gap:14px; padding:11px 0; border-bottom:1px solid var(--line);}
.tagName{font-size:14.5px; font-weight:600;}
.tagRight{display:flex; align-items:center; gap:14px;}
.tagN{font-size:13px; color:var(--muted);}
.tagRight .linkBtn{margin-top:0;}
.details{margin-top:22px;}
.details summary{cursor:pointer; color:var(--muted); font-size:13.5px;}
.errItem{margin-top:15px;}
.errQ{margin:0; font-size:15px; line-height:1.55;}
.errA{margin:4px 0 0; font-size:13px; color:var(--muted);}

.bars{display:flex; flex-direction:column; gap:4px; background:var(--card);
  border:1px solid var(--line); border-radius:11px; padding:18px 18px 12px;}
.barRow{display:flex; align-items:center; gap:13px; padding:7px 0;}
.barLabel{font-size:13.5px; width:150px; flex:none; display:flex; align-items:center; gap:8px;}
.barDot{width:9px; height:9px; border-radius:3px; background:var(--sk, var(--muted)); flex:none;}
.bar{position:relative; flex:1; height:9px; border-radius:5px; background:rgba(21,48,42,.10);}
.fill{position:absolute; left:0; top:0; bottom:0; border-radius:5px; background:var(--sk, var(--ochre));
  transition:width .4s;}
/* La marca del 75% es la frontera del B2: va rotulada, no suelta. */
.threshold{position:absolute; left:75%; top:-5px; bottom:-5px; width:2px;
  background:var(--ink); opacity:.28;}
.barVal{font-size:12.5px; color:var(--muted); width:86px; text-align:right; flex:none; font-variant-numeric:tabular-nums;}
.barVal strong{color:var(--ink); font-weight:700;}
.barScale{display:flex; align-items:center; gap:13px; margin-top:6px; padding-top:9px;
  border-top:1px solid var(--line);}
.barScaleSpacer{width:150px; flex:none;}
.barScaleBar{flex:1; position:relative; height:14px;}
.barScaleMark{position:absolute; left:75%; transform:translateX(-50%); font-size:11px; color:var(--muted); white-space:nowrap;}
.barScaleEnd{width:86px; flex:none;}
.barEmpty{font-size:13px; color:var(--muted); margin:2px 0 0;}

.statRow{display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:12px; margin-top:16px;}
.statRow div{background:var(--card); border:1px solid var(--line); border-radius:11px; padding:15px 16px;}
.statRow strong{display:block; font-size:24px; font-weight:800; letter-spacing:-.02em; line-height:1.1;}
.statRow span{font-size:12.5px; color:var(--muted); line-height:1.45; display:block; margin-top:5px;}

.theory{border:1px solid var(--line); border-radius:9px; background:var(--card); margin:0 0 22px; overflow:hidden;}
.theory summary{cursor:pointer; padding:12px 16px; font-size:13.5px; font-weight:600; color:var(--ink2); list-style:none;}
.theory summary::-webkit-details-marker{display:none;}
.theory summary::before{content:"▸ "; color:var(--muted);}
.theory[open] summary::before{content:"▾ ";}
.theory[open] summary{border-bottom:1px solid var(--line);}
.theoryBody{padding:16px;}
.theoryWhat{font-family:var(--serif); font-size:15.5px; line-height:1.7; margin:0 0 18px;}
.theoryBody h4{font-size:12.5px; font-weight:700; color:var(--muted); margin:16px 0 8px;}
.theoryBody h4:first-of-type{margin-top:0;}
.theorySteps,.theoryTraps,.theoryPhrases{margin:0; padding-left:20px;}
.theorySteps li,.theoryTraps li{font-size:14.5px; line-height:1.65; margin-bottom:9px;}
.theoryTraps li{color:var(--ink2);}
.theoryTraps{list-style:none; padding-left:0;}
.theoryTraps li{border-left:2px solid var(--bad); padding-left:13px;}
.theoryPhrases{list-style:none; padding-left:0;}
.theoryPhrases li{font-family:var(--serif); font-size:15px; line-height:1.55; margin-bottom:8px; color:var(--ink);}

.compBlock{margin-bottom:38px;}
.compTitle{font-size:19px; font-weight:800; letter-spacing:-.02em; margin:0 0 4px;}
.compFacts{font-size:12.5px; color:var(--ochre); margin:0 0 10px; font-weight:600;}
.compHow{font-size:14.5px; line-height:1.65; color:var(--ink2); margin:0 0 20px;}
.theoryCard{margin-bottom:20px;}
.theoryCardTitle{font-size:14.5px; font-weight:600; margin:0 0 8px;}
.theoryCard .btn.small{margin-top:0;}

/* ---------- simulacro ---------- */
.srOnly{position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0;}
.simCta{display:block; width:100%; text-align:left; cursor:pointer; margin-top:20px; font-family:var(--sans); color:var(--paper);
  background:var(--accent); border:none; border-radius:11px; padding:16px 18px;}
.simCta strong{display:block; font-size:16px; font-weight:800; letter-spacing:-.01em;}
.simCta span{display:block; font-size:13px; line-height:1.5; margin-top:4px; opacity:.88;}
.simCta:hover{filter:brightness(1.08);}
.simCta:focus-visible{outline:2px solid var(--ink); outline-offset:2px;}
.simPaso{font-size:12px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color:var(--sk, var(--muted)); margin:0;}
.stage h2:focus{outline:none;}
.simBar{position:sticky; top:0; z-index:5; display:flex; justify-content:space-between; align-items:center; gap:12px;
  background:var(--paper); border-bottom:2px solid var(--sk, var(--line)); padding:10px 0; margin-bottom:8px;}
.simBarName{font-size:13.5px; font-weight:600; color:var(--ink2);}
.simReloj{font-size:26px; font-weight:800; letter-spacing:-.02em; font-variant-numeric:tabular-nums;}
.simReloj.urge{color:var(--bad);}
.simParte{padding:18px 0 6px; border-top:1px solid var(--line); margin-top:10px;}
.simParte:first-of-type{border-top:none;}
.simParteTitle{font-size:16px; font-weight:800; letter-spacing:-.01em; margin:0 0 12px;}
label.prompt{display:block;}
.simConfirm{background:var(--card); border:1px solid var(--line); border-radius:9px; padding:14px 16px; margin-top:18px;}
.simConfirm p{margin:0 0 10px; font-size:14px; line-height:1.55;}
.simAviso{font-size:13.5px; line-height:1.6; background:rgba(169,121,17,.1); border-left:3px solid var(--ochre);
  border-radius:0 8px 8px 0; padding:11px 14px; margin:0 0 18px;}
.simTotal{display:flex; flex-wrap:wrap; align-items:baseline; gap:6px 14px; background:var(--card); border:1px solid var(--line);
  border-radius:11px; padding:16px 18px; margin-bottom:14px;}
.simTotalLabel{font-size:13px; font-weight:700; color:var(--muted); text-transform:uppercase; letter-spacing:.05em;}
.simTotal > strong{font-size:28px; font-weight:800; letter-spacing:-.03em;}
.simTotal span{font-size:13.5px; color:var(--muted);}
.simTotal span strong{color:var(--ink);}
.simRes{padding:4px 0 10px; border-bottom:1px solid var(--line);}
.simRes:last-child{border-bottom:none;}
.simResNote{font-size:12.5px; color:var(--muted); margin:0 0 4px;}
.simProd{margin-top:8px;}
.simProd .hint{margin-bottom:10px;}
.simHistSk{display:block; font-weight:400; font-size:12.5px; color:var(--muted); margin-top:3px;}
.simParte .checklist{background:var(--card); border:1px solid var(--line); border-radius:8px; padding:14px 17px; margin:0 0 16px;}
.simParte .checklist p{margin:8px 0 0; font-size:14px; line-height:1.6;}
.rubrica{border:1px solid var(--line); border-radius:9px; padding:12px 14px; margin:0 0 10px;}
.rubrica legend{font-size:13.5px; font-weight:600; padding:0 6px;}
.rubricaOpt{display:block; font-size:14px; line-height:1.55; padding:8px 10px; border-radius:7px; cursor:pointer;}
.rubricaOpt input{margin-right:8px;}
.rubricaOpt.picked{background:var(--accentSoft);}

.loading{display:flex; align-items:center; gap:11px; font-size:14px; color:var(--muted); padding:26px 0;}
.pulse{width:8px; height:8px; border-radius:50%; background:var(--accent); animation:p 1.2s ease-in-out infinite;}
@keyframes p{0%,100%{opacity:.25;}50%{opacity:1;}}
.failed{padding:20px 0;}
.failed p{font-size:14.5px; color:var(--ink2); margin:0;}

@media (prefers-reduced-motion:reduce){.wrap *{animation:none !important; transition:none !important;}}
@media (max-width:520px){
  .head h1{font-size:25px;}
  /* El menú se salía de la pantalla y cortaba la última pestaña. */
  .nav{gap:0; margin-left:-18px; margin-right:-18px; padding:0 18px;
    scrollbar-width:none; -webkit-overflow-scrolling:touch;}
  .nav::-webkit-scrollbar{display:none;}
  .nav button{font-size:13.5px; padding:0 11px 11px;}
  .nav button:first-child{padding-left:0;}
  .head{margin-bottom:18px;}
  .streak{text-align:left;}
  .dots{justify-content:flex-start;}
  .barRow{flex-wrap:wrap; gap:8px;}
  .barLabel{width:auto; flex:1; font-size:13px;}
  .barVal{width:auto;}
  .bar{flex-basis:100%; order:3;}
  .barScale{display:none;}
  .blockRow{padding:14px 14px 14px 18px;}
}
`;
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.headingRef = React.createRef();
    this.enfocado = false;
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error("Error no controlado en la app:", error, info);
  }
  componentDidUpdate() {
    if (this.state.error && !this.enfocado && this.headingRef.current) {
      this.enfocado = true;
      this.headingRef.current.focus();
    }
  }
  render() {
    if (this.state.error) {
      return /* @__PURE__ */ React.createElement("div", { role: "alert", style: {
        maxWidth: 480,
        margin: "60px auto",
        padding: "0 20px",
        fontFamily: "system-ui,sans-serif",
        color: "#15302A",
        textAlign: "center"
      } }, /* @__PURE__ */ React.createElement("h1", { ref: this.headingRef, tabIndex: -1, style: { fontSize: 20, margin: "0 0 10px" } }, "Algo ha ido mal"), /* @__PURE__ */ React.createElement("p", { style: { fontSize: 14.5, lineHeight: 1.6, color: "#63756D", margin: "0 0 20px" } }, "Esta pantalla ha fallado de forma inesperada. Tu progreso guardado hasta ahora no se pierde. Prueba a recargar; si vuelve a pasar, usa «cambiar conexión» para empezar de nuevo sin perder lo guardado."), /* @__PURE__ */ React.createElement("button", { onClick: () => location.reload(), style: {
        padding: "12px 22px",
        fontSize: 14.5,
        fontWeight: 600,
        background: "#15302A",
        color: "#E7ECE4",
        border: "none",
        borderRadius: 8,
        cursor: "pointer"
      } }, "Recargar la página"));
    }
    return this.props.children;
  }
}
const root = ReactDOM.createRoot(document.getElementById("app"));
root.render(/* @__PURE__ */ React.createElement(ErrorBoundary, null, /* @__PURE__ */ React.createElement(App, null)));
