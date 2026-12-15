# Memoria compartida entre Codex y Claude

## Objetivo del proyecto
Preparar el Aptis General B2 con práctica, lecciones y simulacros.

## Estado actual
Barajado de opciones y corrección del banco implementados por Codex, auditados por Claude y cerrados.

## Último agente activo
Claude (2026-12-15).

## Cambios realizados
- Añadido el barajado en logica.js, src/app.jsx y simulacro.js. Regenerado app.js y actualizada la versión de sw.js a 2026-12-15-1.
- Corregidos los enunciados, distractores y explicaciones acordados en banco.js. Añadido tests/baraja-opciones.test.js.

## Decisiones técnicas
Fisher-Yates sobre índices al preparar cada ejercicio. TaskRunner comparte el paso para banco y modelo. Las lecciones usan el campo check y el simulacro inyecta rand. Se mantienen el orden de las explicaciones y el cálculo de huellas. Se conservan las opciones y enunciados de core[6], core[10] y core[39].

## Errores detectados
El entorno devuelve EPERM al capturar la salida de spawnSync. Esto deja vacíos los mensajes que comprueba tests/prelanzamiento.test.mjs en sus casos negativos.

## Pruebas realizadas
- npm run build correcto. Comparación con HEAD de índices correctos y contenido de Writing y Speaking sin diferencias.
- Tres pruebas de barajado superadas con el banco real, datos inválidos y semilla fija.
- npm test ordinario con 35 de 36 archivos superados. Segunda ejecución completa con 36 de 36 al redirigir la salida de los subprocesos de prelanzamiento a archivos temporales mediante /tmp/ingles-stdio.cjs, fuera del repositorio.
- Auditoría de Claude: `npm test` ordinario, 359 de 359. 27.000 barajados del banco real sin cambiar ninguna respuesta; marcar siempre B en el Core pasa del 70 % al 25 %.

## Siguiente tarea
Ampliar Core: el simulacro admite 50 preguntas y el banco tiene 47.
