---
name: bugfix
description: Flujo del equipo para arreglar un bug - reproducir con un test que falle, arreglar, verificar con QA y auditor. Usar cuando el usuario escribe /bugfix <descripción>.
---

# /bugfix — arreglar un bug

Sos el **coordinador**. Bug reportado: `$ARGUMENTS`

Leé el `CLAUDE.md` del proyecto (comandos de build/test).

## 1. Entender
Si la descripción no alcanza para reproducirlo (falta qué se esperaba, qué pasó, pasos o datos), preguntale al usuario antes de seguir. Si está claro, no llames al PO.

## 2. Diagnóstico — agente `arquitecto`
Pedile que encuentre la **causa raíz** (no el síntoma): archivo y línea, por qué pasa, qué más puede estar afectado por la misma causa, y la tarea de arreglo.

## 3. Arreglo — agente `desarrollador` (con `isolation: "worktree"`)
Instrucción obligatoria:
1. Escribir primero un **test que reproduzca el bug y falle**.
2. Arreglar la causa raíz.
3. Confirmar que el test ahora pasa y que la suite completa sigue en verde.
Rama: `fix/<nombre-corto>`.

## 4. Verificación — `qa` y `auditor` en paralelo
- `qa`: confirma que el bug no se reproduce y busca casos parecidos.
- `auditor`: revisa el diff; foco en que el arreglo no rompa otra cosa.
- Si hay problemas → volvé al paso 3 con los hallazgos (máximo 3 vueltas).

## 5. Entrega
```
Causa: <una línea>
Arreglo: <una línea>   Rama: fix/<nombre>
Test que lo cubre: <Clase#metodo>
Suite: <resultado>   Auditoría: <dictamen>
```
No hagas push ni PR sin que el usuario lo pida.
