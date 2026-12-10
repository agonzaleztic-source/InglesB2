# Prompts para trabajar con Codex y Claude

Flujo: Claude planifica → Codex implementa → Claude audita → Codex corrige.
No hace falta que ambos revisen las tareas pequeñas.

## Claude — Arquitecto
Actúa como arquitecto de software senior. Lee AGENTS.md, TASKS.md y HANDOFF.md. Analiza el proyecto y prepara un plan de implementación detallado. Divide el trabajo en tareas verificables para Codex. Actualiza los archivos compartidos. No implementes código todavía.

## Codex — Desarrollador
Actúa como desarrollador senior. Lee AGENTS.md, TASKS.md y HANDOFF.md. Implementa la siguiente tarea pendiente siguiendo el plan acordado. Ejecuta las pruebas necesarias y actualiza los archivos compartidos. No repitas análisis ya realizados.

## Claude — Auditor
Revisa los cambios realizados por Codex mediante git diff y el historial de Git. Busca errores funcionales, vulnerabilidades y problemas de rendimiento. Documenta los hallazgos en HANDOFF.md ordenados por gravedad. No modifiques el código.

## Cambio de agente (cualquiera de los dos)
Lee AGENTS.md, TASKS.md y HANDOFF.md. Revisa el estado actual de Git. Continúa desde el punto donde terminó el agente anterior, sin repetir el trabajo completado.

## Control del consumo
- Codex: /status (límites), /model, /review, /compact
- Claude: /usage, /status, /model, /compact, /context, /code-review
- Al llegar al límite de uno: actualizar HANDOFF.md (o anotarlo a mano) y seguir con el otro.
