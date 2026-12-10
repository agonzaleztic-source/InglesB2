# Instrucciones compartidas del proyecto

## Reglas generales
- Responder siempre en español.
- Analizar el código existente antes de modificarlo.
- Evitar cambios innecesarios.
- Priorizar seguridad, rendimiento y mantenimiento.
- No instalar dependencias sin autorización.
- No exponer credenciales ni claves API.
- No ejecutar acciones destructivas sin autorización.

## Coordinación entre agentes
- Leer TASKS.md y HANDOFF.md al comenzar.
- Respetar el trabajo realizado por otros agentes.
- No modificar archivos asignados a otro agente activo.
- Ejecutar las pruebas correspondientes.
- Actualizar TASKS.md al terminar una tarea.
- Actualizar HANDOFF.md antes de finalizar.

## Optimización del consumo
- Leer únicamente los archivos relevantes.
- Evitar explicaciones repetitivas.
- Reutilizar código existente.
- No repetir análisis ya documentados.
- Solicitar aclaraciones cuando sean necesarias.

## Control de versiones
- Revisar git status antes de modificar archivos.
- Mantener cambios pequeños y verificables.
- No hacer push sin autorización.

## Agentes nocturnos (rutinas de Claude en ramas claude/*)
- Siguen la lista de tareas de su rutina, no TASKS.md, y trabajan como indica la rutina: crean su rama, hacen push de ella y abren su PR. Nunca fusionan ni despliegan.
- No editan TASKS.md ni HANDOFF.md (cada noche abren varios PR y chocarían); sí los leen para no repetir trabajo.
- Las reglas de arriba sobre push y dependencias se aplican al trabajo interactivo con Codex o Claude.
