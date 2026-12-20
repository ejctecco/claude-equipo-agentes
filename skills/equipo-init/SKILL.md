---
name: equipo-init
description: Prepara un proyecto para trabajar con el equipo de agentes - detecta stack, comandos de build/test y convenciones, y crea o completa el CLAUDE.md del proyecto. Usar cuando el usuario escribe /equipo-init o al usar /feature en un proyecto sin CLAUDE.md.
---

# /equipo-init — preparar un proyecto

1. Explorá el proyecto (podés usar el agente `Explore`):
   - Stack y versiones: `pom.xml` / `build.gradle` (Java), `package.json` (Node/front), `*.csproj` (.NET), `requirements.txt` / `pyproject.toml`, etc. Si es un monorepo (ej. `backend/` + `frontend/`), cubrí cada parte.
   - Comandos reales de **build, test, test de una sola clase, lint/format y levantar la app**. Verificá que existan (wrapper `mvnw`, scripts de `package.json`). En Windows, preferí `mvnw.cmd` o `./mvnw` según la shell.
   - Estructura de carpetas y capas (controller / service / repository, etc.).
   - Convenciones visibles: idioma del código, nombres, cómo se escriben los tests (JUnit 5, Mockito, Testcontainers…), manejo de errores, DTOs.
   - Base de datos y migraciones (Flyway, Liquibase, JPA ddl-auto).
   - Rama base (`git branch -a`) y formato de commits (`git log --oneline -20`).
2. Si ya hay un `CLAUDE.md`, **completalo** sin borrar lo que el usuario escribió. Si no, crealo con esta forma:

```markdown
# <Proyecto>
<qué es, una línea>

## Stack
## Comandos
- Build:
- Tests (todos):
- Test de una clase:
- Levantar la app:
## Estructura
## Convenciones
## Base de datos
## Git
- Rama base: <main|develop>
- Ramas: feature/<x>, fix/<x>
- Commits: <formato observado>

## Equipo de agentes
- Usar /feature, /bugfix y /revisar para trabajo no trivial.
- Ningún agente hace push, PR ni merge sin pedido explícito del usuario.
- Antes de dar algo por terminado: build + tests en verde.
```

3. Corré el comando de tests una vez para confirmar que funciona y anotá cuánto tarda. Si falla de antemano, avisale al usuario (los agentes van a necesitar una suite en verde como punto de partida).
4. Mostrale al usuario el CLAUDE.md resultante y preguntá si quiere ajustar algo.
