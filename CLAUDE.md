# Equipo de agentes

Hay un equipo de subagentes en `~/.claude/agents/`: `po`, `arquitecto`, `desarrollador`, `qa`, `auditor`, `documentador`.
La sesión principal coordina; los subagentes no se llaman entre sí.

- `/feature <pedido>` — funcionalidad nueva: PO → arquitecto → desarrolladores (worktrees en paralelo) → QA + auditor → documentador.
- `/bugfix <descripción>` — test que reproduce → arreglo de causa raíz → QA + auditor.
- `/revisar [rama|PR]` — auditor + QA sobre cambios existentes.
- `/equipo-init` — prepara el CLAUDE.md de un proyecto (stack, comandos de build/test, convenciones).

Para cambios triviales no hace falta el flujo completo: proponé el atajo.

## Reglas generales
- Push, PR y merge solo cuando el usuario lo pide. El hook `~/.claude/hooks/proteger-git.js` bloquea push forzado, push/commit/merge sobre main/master/develop (salvo el primer commit y el primer push de un repo nuevo) y `gh pr merge`.
- Nada se da por terminado sin build y tests en verde.
- Modelos: coordinador y auditor en Opus; arquitecto, desarrollador y QA en Sonnet; documentador en Haiku.
