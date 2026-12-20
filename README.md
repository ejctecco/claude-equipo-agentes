# Equipo de agentes para Claude Code

Un equipo de desarrollo hecho con subagentes de [Claude Code](https://claude.com/claude-code): **PO, arquitecto, desarrolladores, QA, auditor y documentador**. Tu sesión de Claude coordina y los subagentes hacen el trabajo, con puntos donde vos aprobás.

```
/feature agregar cancelación de turnos con aviso por email
```

```
 PO ──► Arquitecto ──► Desarrolladores (en paralelo, worktrees) ──► QA + Auditor ──► Documentador ──► Vos
 historias      diseño y tareas         código + tests              verifican y        README,          revisás
 y criterios                                                        devuelven si       CHANGELOG, PR    y hacés
                                                                    algo falla                          el merge
```

## Roles

| Agente | Modelo | Qué hace | Puede editar |
|---|---|---|---|
| `po` | Opus | Historias de usuario con criterios de aceptación verificables; detecta lo que falta definir y pregunta | No |
| `arquitecto` | Sonnet | Estudia el código real, propone el diseño mínimo y lo parte en tareas paralelizables | No |
| `desarrollador` | Sonnet | Implementa **una** tarea con sus tests, compila, corre la suite y hace commit en su rama | Sí |
| `qa` | Sonnet | Verifica criterio por criterio, escribe los tests que faltan, corre la suite completa | Solo tests |
| `auditor` | Opus | Revisa bugs, datos, seguridad y cumplimiento; dictamen con `archivo:línea` | No |
| `documentador` | Haiku | README, CHANGELOG, docs de API y descripción del PR | Solo docs |

Los modelos se cambian en el campo `model` de cada archivo en `agents/`.

## Comandos

| Comando | Flujo |
|---|---|
| `/feature <pedido>` | PO → (aprobás) → arquitecto → (aprobás si hay riesgo) → desarrolladores en paralelo → QA + auditor (hasta 3 vueltas) → documentador → resumen |
| `/bugfix <descripción>` | Causa raíz → test que reproduce el bug → arreglo → QA + auditor |
| `/revisar [rama\|PR]` | Auditor + QA sobre cambios que ya existen, dictamen consolidado |
| `/equipo-init` | Detecta stack, comandos de build/test y convenciones, y arma el `CLAUDE.md` del proyecto |

## Protección de git

`hooks/proteger-git.js` corre antes de cada comando de shell y bloquea:

- push forzado (`--force`, `-f`, `--force-with-lease`, `+rama`);
- push, commit, merge o rebase sobre `main`, `master` o `develop`;
- `gh pr merge`: el merge lo decide la persona.

Permite el primer commit de un repo vacío y el primer push de una rama protegida que todavía no existe en el remoto (publicar un repo nuevo). Entiende `cd` y `git -C` dentro del comando e ignora texto entre comillas y heredocs, así que un mensaje de commit que diga "push main" no lo dispara.

Si algo se bloquea y de verdad lo querés hacer, ejecutalo vos con `!` adelante en Claude Code.

## Instalación

Requiere Claude Code y Node.js.

```bash
git clone https://github.com/ejctecco/claude-equipo-agentes.git
cd claude-equipo-agentes
node install.js          # no pisa archivos que ya tengas
node install.js --force  # sobrescribe
```

Copia `agents/`, `skills/`, `hooks/` y `CLAUDE.md` a `~/.claude/` (o `$CLAUDE_CONFIG_DIR`) y registra el hook en `settings.json`. Abrí una sesión nueva para que se carguen los agentes.

Después, en cada proyecto: `/equipo-init`.

## Estructura

```
agents/        definición de cada rol (instrucciones, modelo, herramientas)
skills/        comandos /feature, /bugfix, /revisar, /equipo-init
hooks/         proteger-git.js
CLAUDE.md      reglas globales del equipo
install.js     instalador
```

## Consejos

- Empezá con pedidos chicos para calibrar cómo responde cada agente y ajustá sus instrucciones.
- Cada subagente arranca sin contexto: el coordinador le tiene que pasar todo lo que necesita.
- Más agentes no es mejor. Agregá un rol nuevo solo cuando haya un trabajo que ninguno cubre bien.

## Créditos

La idea de coordinadora + una sesión por repo + auditor de solo lectura está inspirada en [Gurizzo/consejo-agentes](https://github.com/Gurizzo/consejo-agentes).

## Licencia

[MIT](LICENSE)
