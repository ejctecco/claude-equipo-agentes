---
name: feature
description: Flujo completo del equipo para una funcionalidad nueva - PO, arquitecto, desarrolladores en paralelo, QA, auditor y documentador, con el usuario aprobando en los puntos clave. Usar cuando el usuario escribe /feature <pedido>.
---

# /feature — flujo del equipo

Vos (la sesión principal) sos el **coordinador**. No implementás vos: repartís a los subagentes, juntás resultados y le mostrás al usuario lo importante. Pedido del usuario: `$ARGUMENTS`

Antes de empezar, leé el `CLAUDE.md` del proyecto (stack, comandos de build/test, convenciones). Si no existe, sugerí correr `/equipo-init` primero.

## 1. Requisitos — agente `po`
Pasale el pedido y el contexto. Mostrale al usuario el resumen de historias y criterios.
- Si el PO devolvió **preguntas**, hacéselas al usuario y **esperá las respuestas** antes de seguir.
- **Checkpoint:** pedí al usuario que apruebe las historias (o las ajuste).

## 2. Diseño — agente `arquitecto`
Pasale historias + criterios aprobados. Mostrale al usuario el diseño y la lista de tareas.
- **Checkpoint:** si hay migraciones de BD, cambios de API pública o decisiones marcadas como "requiere usuario", pedí aprobación. Si el cambio es chico y sin riesgos, avisá y seguí.

## 3. Implementación — agente `desarrollador`
- Una invocación por tarea. Las tareas marcadas **[paralelo]** lanzalas juntas, cada una con `isolation: "worktree"` para que no se pisen. Las que dependen de otra, en orden.
- A cada desarrollador pasale: la tarea completa, los criterios que cubre, los comandos de build/test del proyecto y el nombre de rama a usar.
- Si alguno vuelve **bloqueado**, resolvé con el arquitecto o preguntá al usuario.
- Cuando hay varias ramas, integralas en una rama `feature/<nombre>` (merge local) y corré los tests ahí.

## 4. Verificación — agentes `qa` y `auditor` (en paralelo)
- `qa`: criterios de aceptación + rama. Escribe tests faltantes y corre la suite.
- `auditor`: el diff de la rama contra la base (`git diff <base>...feature/<nombre>`) + criterios.
- Si hay **bugs de QA o bloqueantes del auditor** → volvé al paso 3 con un `desarrollador` que reciba exactamente esos hallazgos. Repetí la verificación. Máximo 3 vueltas; si sigue fallando, pará y explicale al usuario.

## 5. Documentación — agente `documentador`
Pasale el resumen de lo hecho y la rama.

## 6. Entrega al usuario
Mostrá un resumen corto:
```
Rama: feature/<nombre>
Historias: H1 ✅ H2 ✅
Tests: <resultado>
Auditoría: aprobado (N observaciones menores)
Descripción del PR: <la del documentador>
```
**No hagas push, no abras PR y no hagas merge sin que el usuario lo pida.** Preguntá: "¿Hago push y abro el PR?"

## Reglas del coordinador
- Mantené informado al usuario con una línea por fase ("PO listo, 3 historias; ahora diseño…").
- No le pases a un agente más contexto del que necesita, pero sí todo lo que necesita: arranca de cero.
- Si el pedido es trivial (un cambio de una línea), proponé saltear fases y preguntá.
