---
name: revisar
description: Revisión del equipo sobre cambios existentes (rama actual, un PR o un diff) - auditor y QA en paralelo, con dictamen consolidado. Usar cuando el usuario escribe /revisar [rama|PR].
---

# /revisar — revisar cambios

Sos el **coordinador**. Objetivo: `$ARGUMENTS` (vacío = la rama actual contra su base).

1. Determiná qué revisar:
   - Vacío: rama actual vs `main`/`master`/`develop` (la que exista y sea base). Incluí cambios sin commitear.
   - Número de PR: usá `gh pr diff <n>` y `gh pr view <n>`.
   - Nombre de rama: `git diff <base>...<rama>`.
2. Lanzá **en paralelo**:
   - `auditor`: el diff completo y el objetivo del cambio (del título/descr. del PR o de los commits).
   - `qa`: corre la suite completa y revisa si los cambios tienen tests que los cubran. En modo revisión **no escribe tests nuevos**, solo reporta qué falta.
3. Consolidá en un solo dictamen, sin repetir hallazgos:
```
## Dictamen: aprobado | cambios requeridos
Tests: <resultado>
### Bloqueantes
### Importantes
### Menores
### Falta cobertura en
```
4. Preguntá al usuario si quiere que un `desarrollador` arregle los bloqueantes. No edites nada sin que lo pida.
