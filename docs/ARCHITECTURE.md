# Arquitectura de JET Team Sync

## 1. Decisión tecnológica

JET es una aplicación **nativa de escritorio**: núcleo, UI, estado, Git,
GitHub, sync y PTY viven en un único binario. La interfaz es nativa sobre
OpenGL, sin WebView, sin navegador, sin servidor HTTP y sin runtime JavaScript.

| Restricción | Decisión |
| --- | --- |
| Núcleo | Nativo: estado, Git, GitHub, sync, PTY y validación. |
| UI | Nativa sobre OpenGL; un único binario. |
| Terminal real | PTY del sistema operativo + emulación VT100. |
| Sin autenticación propia | Identidad y credenciales de Git. |
| Sin tocar la rama de trabajo | Sync por plumbing sobre una rama dedicada. |
| IA coordinada | CLI `team` + servidor MCP local + archivo de contexto + skill instalada automáticamente. |
| Sin servidor | Estado local, watcher de archivos, hilos y Git. |

JET se distribuye para Linux x86_64 y Windows x86_64. El código es privado y
propietario; esta nota describe el diseño del producto, no un manual de
compilación.

## 2. Vista de componentes

```text
┌──────────────────────────────────────────────────────────────────────┐
│ JET app (UI nativa, hilo UI único)                                   │
│                                                                      │
│  Header/Tabs ── Tareas ── Completadas ── Registro ── Modales         │
│  Splitter ↔                                                          │
│  Terminal (widget VT100)                                             │
│      │ input/keys/selection                │ bytes/output           │
│      ▼                                     │                        │
│  PTY master ◀──────────── reader thread ───┘                        │
│      │ ConPTY / forkpty                                              │
│      ▼                                                               │
│   $SHELL → opencode / claude / git / team                            │
│                                                                      │
│  Hilos de soporte:                                                   │
│   - SyncWorker: fetch/merge/push + actividad Git/PR cada N segundos  │
│   - StateWatcher: watcher → reload reactivo al escribir el CLI       │
│   - PTY reader: bytes → canal → parser VT100 → repaint               │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ procesos CLI compartidos
┌───────────────────────────────▼──────────────────────────────────────┐
│ Núcleo compartido                                                    │
│  model/state/merge, ops, context, agent, github, repo, sync, activity│
│  store (locks + escritura atómica)                                   │
└───────────────────────────────┬──────────────────────────────────────┘
                                │
┌───────────────────────────────▼──────────────────────────────────────┐
│ .team/state.json + TEAM_CONTEXT.md   ──fetch/merge/push──▶  GitHub   │
│ .team/local.json (local, no versionado)                              │
│ Git worktree / main branch: intactos                                 │
└──────────────────────────────────────────────────────────────────────┘
```

El CLI y la app comparten la **misma** biblioteca de estado; no hay dos
implementaciones del estado.

## 3. Módulos del núcleo

| Módulo | Responsabilidad |
| --- | --- |
| `model` | Esquema versionado, tareas, notas, desarrolladores, eventos, merge. |
| `store` | Lectura/escritura atómica, locks entre procesos, backup y recuperación. |
| `workspace` | Apertura, identidad, bootstrap, operaciones, contexto, config, latido de presencia e invitación verificada. |
| `ops` | Máquina de estados de tareas y permisos: crear, tomar, asignar, registrar, bloquear, completar, invitar y cambiar roles. |
| `identity` | Identidad local: override → `JET_IDENTITY` → `git config user.name` → usuario del sistema. |
| `repo` | Detección de repo/remoto/rama, `origin` editable, ejecución de Git con timeout, parseo GitHub. |
| `sync` | Merge y publicación en `team-sync` con plumbing, reintentos y locks. |
| `activity` | Commits, ramas y PRs convertidos en eventos deduplicados. |
| `context` | Generación determinista de `.team/TEAM_CONTEXT.md` con tareas, bloqueos y últimos eventos. |
| `agent` | Wrappers `.team/bin/jet` y `.team/bin/team`, `AGENTS.md`/`CLAUDE.md`/`GEMINI.md` administrados y skill canónica para OpenCode, Claude, Codex, Gemini, Cursor, Copilot y Devin. |
| `integrations` | Configuración MCP idempotente para Claude Code, OpenCode, Cursor, VS Code/Copilot, Codex, Gemini y Devin; hook `SessionStart` y detección de clientes. |
| `github` | Consulta real de `gh`: cuenta, repo, permisos, colaboradores, invitaciones pendientes, rama team-sync y errores normalizados; nunca guarda tokens. Incluye `create_repository` para publicar el proyecto y `avatar_url` para la UI. |
| `github_tasks` | Puente issues ↔ tareas: importación deduplicada, publicación de una tarea como issue, prioridad por etiquetas y vínculo persistente `github: {repo, number, url}`. |
| `engine` | Tick de actividad + sync para el worker de la app. |
| `config` | `.team/local.json`: alias, intervalo, split, shell. |
| `util` | IDs, slugs, fechas, escritura atómica. |

## 4. Modelo de estado

```jsonc
{
  "schema_version": 1,
  "project": "mi-proyecto",
  "created_at": "2026-11-23T…",
  "updated_at": "2026-11-23T…",
  "developers": {
    "ana": { "id": "ana", "name": "Ana", "aliases": [], "role": "lead", "last_seen": "…" }
  },
  "tasks": {
    "JET-AB12CD": {
      "title": "Rotar tokens",
      "context": "Contexto técnico para humanos e IA",
      "status": "in_progress",          // open | in_progress | blocked | done
      "priority": "high",              // low | normal | high | urgent
      "assignee_id": "ana", "assignee_name": "Ana",
      "created_by_id": "beto", "created_by_name": "Beto",
      "branch": "feat/tokens", "base_branch": "main",
      "files": ["src/auth.ts"], "agent": "opencode",
      "started_at": "…", "completed_at": null,
      "completed_by_id": null, "completed_by_name": null,
      "completed_branch": null, "commit": null, "pr": null,
      "github": { "repo": "acme/repo", "number": 42, "url": "https://github.com/acme/repo/issues/42" },
      "archived": false,
      "notes": [{ "id": "…", "author_id": "ana", "body": "…", "created_at": "…" }]
    }
  },
  "events": [
    { "id": "…", "at": "…", "actor_id": "ana", "actor_name": "Ana",
      "kind": "task_completed", "task_id": "JET-AB12CD", "message": "…" }
  ]
}
```

- IDs de tarea de 6 caracteres base32 (≈1.07e9 combinaciones), aleatorios y verificados localmente.
- Los eventos se guardan del más nuevo al más antiguo, con tope de 2 000.
- Los archivos locales y las skills están en `.git/info/exclude` para no ensuciar el proyecto.

### Política de merge

El merge del estado (`local`, `remote`) es **conmutativo y determinista**:

1. Desarrolladores: unión por id; gana la señal más reciente; se unen aliases.
2. Tareas:
   - timestamps más nuevos ganan para campos operativos;
   - las notas siempre se unen por id;
   - **done es terminal**: si una de las copias cerró la tarea, el resultado queda cerrado y conserva los metadatos de cierre;
   - empates se resuelven por serialización canónica, sin depender del orden de llegada.
3. Eventos: unión por id y orden descendente por fecha; se descartan eventos internos del propio sync.
4. El contexto se regenera de forma determinista; no incluye marcas temporales volátiles que provoquen commits en cada tick.

### Concurrencia y durabilidad

- Lock exclusivo del sistema operativo para mutaciones y lock compartido para lecturas.
- Escritura `temp file → fsync → rename (+ fsync de directorio)`, con modo `0600`.
- `state.backup.json` se actualiza tras cada escritura válida.
- Si el JSON principal se corrompe, `load_or_create` intenta restaurar el respaldo bajo lock.
- El lock `.sync.lock` serializa fetch/merge/push entre procesos.
- El CLI y la app pueden escribir a la vez: se serializan y el merge recupera el estado de ambos.

## 5. Sincronización Git en detalle

### Bootstrap

- `git rev-parse --show-toplevel` resuelve el repo desde cualquier subdirectorio.
- Se detecta `origin`, identidad y rama. Si no hay estado local, se crea con la identidad actual.
- Se añade un bloque idempotente en `.git/info/exclude`: `.team/`, `.opencode/skills/jet-team/`, `.claude/skills/jet-team/`.

### Fetch + merge

```text
git fetch --quiet --no-tags origin +refs/heads/team-sync:refs/jet/team-sync
git cat-file -e <oid>:.team/state.json
git show <oid>:.team/state.json
        │
        ▼
merge(local, remote)             → estado local actualizado
generate_context(state)          → TEAM_CONTEXT.md
```

Antes de fusionar se comprueba `state.project`: si el remoto pertenece a otro proyecto, JET no mezcla, no publica y devuelve el estado local con un mensaje explícito. Esto evita que dos repositorios que comparten `origin` por error contaminen sus bandejas.

Si `origin/team-sync` no existe, se usa árbol vacío y el primer commit lo crea.

### Publicación sin tocar el worktree

```text
GIT_INDEX_FILE=<.team/.git-index-UUID>
git read-tree <parent|--empty>
git hash-object -w --stdin            # state.json y TEAM_CONTEXT.md
git update-index --add --cacheinfo 100644,<blob>,.team/state.json
git write-tree
git commit-tree <tree> [-p <parent>] -m "jet: sincronizar estado del equipo"
git push --no-verify origin <commit>:refs/heads/team-sync
```

- Se fija autor/committer con la identidad local y un email de Git o fallback `@jet.local`.
- La rama activa, el índice normal y los archivos de trabajo no se modifican.
- Si el push es rechazado por carrera, se reintenta fetch + merge + commit (hasta 3 veces).
- Si no hay cambios semánticos, no se crea commit.
- Los atajos de autenticación interactivos están deshabilitados; cada operación tiene timeout y mata el grupo de procesos completo en Unix.

### Actividad del repositorio

- Se asegura una lista explícita de refs `refs/heads` y `refs/remotes/origin`; se excluye la rama interna `team-sync`. Esto evita realimentar el Registro con los propios commits de sincronización.
- Commits: máx. 40, IDs deterministas `git-commit-<sha>`, autor, fecha y enlace GitHub si aplica.
- Ramas: cabezas recientes (máx. 10), IDs `git-branch-<sha>-<branch>`.
- PRs: `gh pr list` si está instalado/autenticado. Es opcional y nunca bloquea el sync de estado.
- Todos los eventos se deduplican por ID entre máquinas.

## 6. App de escritorio

### Estructura de UI

- **Header unificado**: breadcrumb de archivo de la tarea en curso, rama, presencia y controles de ventana; debajo, pestañas Tareas/Completadas/Registro y menú Más. Archivos vive en el rail izquierdo, junto al chat. Cambiar proyecto, GitHub, Ajustes, Nueva tarea y Detectar trabajo viven en Más.
- **Proyecto**: selector nativo de carpeta, pantalla de bienvenida y último proyecto recordado; cambiar de proyecto no requiere relanzar.
- **Equipo**: riel derecho con desarrolladores; chat de 300 px que nace del rail izquierdo, con fondo opaco, borde tonal y mensajes anclados abajo; reordena solo el tablero, nunca el PTY ni la terminal. El Jefe invita por usuario de GitHub, asigna tareas y cambia roles; la invitación se valida con `gh api` y solo entonces se crea el colaborador local. Los no-Jefe no ven invitar ni reasignar a terceros.
- **GitHub nativo**: `GithubWorker` consulta `gh api` en segundo plano; el chip resume cuenta/colaboradores y expone errores de autenticación, permisos o red. El modal permite conectar `usuario/repositorio` o abrir `gh auth login` en el PTY.
- **Presencia y chat**: el chat son eventos `chat_message` en `state.json` y viaja por `team-sync`. La presencia se publica en refs efímeros `refs/jet/presence/<proyecto>/<persona>` con TTL de 180 s, sin commits. Al detectar la cuenta autenticada de GitHub, la identidad local adopta el handle como alias y reconcilia tareas, notas, cierres e historial del colaborador pendiente.
- **Auto-agente**: al tomar una tarea, la app puede lanzar OpenCode o Claude en el PTY (`auto_agent_on_take`). `Delegar al agente` envía el prompt de la tarea; `Detectar trabajo` ejecuta un agente de análisis que crea tareas automáticamente. `TerminalManager` mantiene varias sesiones PTY en pestañas y `Detener` corta el agente activo.
- **Bandeja**: filtros Todo el equipo, Mis tareas y Asignadas por ti, con scroll vertical independiente.
- **Archivos**: visor de solo lectura, sin editor embebido ni acción de abrir fuera. El árbol sale de `git ls-files` más no rastreados; el archivo se lee bajo demanda (límite 1,5 MB / 20 000 líneas) y se resalta por lenguaje. Solo se maquetan las líneas visibles, así que el scroll no bloquea la UI. `Ctrl/Cmd+4` abre el visor, `Ctrl/Cmd+P` abre la paleta centrada de búsqueda y el chip del encabezado abre el archivo activo. Los bloqueos de tareas se muestran como texto, no como iconos.
- **Zona superior**: bandeja enfocada + rail de equipo / historial / timeline.
- **Divisor** arrastrable (ratio persistido en `.team/local.json`).
- **Zona inferior**: barra de terminal + grid VT100.
- **Paneles**: detalle, ajustes y GitHub son inspectores laterales sin overlay; nueva tarea, completar e invitar son modales centrados negros (`#08090B`) con campos sobre `#141619`. La bienvenida es una vista propia.
- Paleta monocroma en carbón suave (#101114) para UI, estados y acciones. Los acentos de presencia (avatares y cursores) son la única excepción funcional; los avatares usan la imagen real de GitHub y solo caen a iniciales neutras cuando no hay cuenta vinculada.
- Tipografía Geist Sans para la UI, JetBrains Mono para IDs y metadatos y OpenMono para la terminal, la misma que usa OpenCode en su TUI; todas incluidas en el binario bajo SIL Open Font License 1.1.
- Tareas como lista plana estilo Linear: filas de 68 px, glifo de estado, título y contexto a todo el ancho, chevron y acciones solo en hover. Sin tarjetas, contadores duplicados ni botones permanentes por fila.
- Los estados se distinguen por texto, peso, posición y contraste (también para daltonismo).
- La configuración vive en un panel breve: identidad, alias, rol, skill automática y datos del proyecto. Guardar aplica la identidad/alias y re-filtra la bandeja sin reiniciar la aplicación. El remoto Git/GitHub se gestiona desde el chip del encabezado.

### UI nativa

La capa visual es nativa sobre OpenGL, dentro del mismo binario que el núcleo. No hay WebView, TypeScript, servidor HTTP ni una segunda UI. La terminal se renderiza sobre el PTY real.

### Ciclo de datos

```text
UI action ──▶ Workspace::mutate ──▶ state.json + context
                                        │
                        watcher ────────┘
UI refresh ◀── StateWatcher ◀── filesystem
UI refresh ◀── SyncEvent::Finished ◀── SyncWorker (activity+merge+push)
UI refresh ◀── GithubEvent::Finished ◀── GithubWorker (gh api: cuenta/repo/colaboradores)
```

- La UI nunca ejecuta Git ni red en el hilo principal.
- Las mutaciones son locales e inmediatas; el push es asíncrono.
- `StateWatcher` observa el directorio `.team` y recarga el estado cuando el CLI o el worker escriben.
- Cada cambio de estado regenera `TEAM_CONTEXT.md` para que la IA vea el estado actual antes de actuar.
- Los errores de sync son visibles en header + banner con reintento; nunca se pierde el estado local.

### Terminal

- Los agentes, el shell y `gh auth login` se lanzan siempre en el **PTY integrado**, visible en el panel inferior de JET. El campo `use_system_terminal` ya no existe: las configuraciones antiguas que lo incluyan se descartan al cargar.
- No queda ningún código que abra una terminal externa desde la app.
- Emulación VT100 con scrollback, colores ANSI de 16/256/truecolor, soporte bold/italic/underline.
- El widget calcula celdas en base a la fuente monoespaciada embebida y redimensiona el PTY cuando cambia el área; el shell recibe `SIGWINCH`.
- Foco de teclado con filtro que evita que Tab/flechas/Esc muevan el foco fuera del terminal.
- Selección con ratón: al soltar se copia al portapapeles del sistema.
- Clic derecho: Copiar/Pegar/Seleccionar todo; clic central pega; doble clic selecciona palabra.
- Rueda en pantalla alternativa (OpenCode, htop, vim): se traduce a flechas, sin scrollback falso.
- Pegado con bracketed paste cuando la aplicación lo habilita; `Ctrl+Shift+V` / `Shift+Insert`.
- `Ctrl+C` siempre interrumpe el proceso en Linux/Windows.
- Los atajos globales de la app se desactivan cuando el terminal tiene el foco.

### Ventanas y threads

| Hilo | Función | Comunicación |
| --- | --- | --- |
| UI | layout, input, render del PTY | canales internos |
| PTY reader | lee bytes del master | bytes + repintado |
| SyncWorker | actividad Git/PR, merge/push | eventos de sync |
| Watcher de archivos | cambios en `state.json` | repintado + reload |
| GithubWorker | cuenta, repo y colaboradores vía `gh` | eventos de GitHub |
| subproceso git | operaciones con timeout | stdout/stderr capturados |

## 7. IA local

- `TEAM_CONTEXT.md` enumera mis tareas, el trabajo del equipo, ramas, hotspots, bloqueos, completadas, equipo y **últimos eventos**.
- `AGENTS.md`, `CLAUDE.md` y `GEMINI.md` contienen un bloque administrado por JET con el protocolo obligatorio.
- La skill canónica vive en `.team/skills/jet-team/SKILL.md` y se replica en `.opencode` y `.claude`; cubre las 31 herramientas MCP, recursos, prompts, ciclo de tarea, bloqueos, evidencia y recuperación.
- El CLI se invoca desde `.team/bin/jet` (alias de `team`).
- **Servidor MCP local (stdio)**: `jet mcp` implementa JSON-RPC 2.0 completo, handshake clásico `initialize` y descubrimiento moderno `server/discover` (2025-11-25/2026-07-28), `tools/list`, `tools/call`, `resources/list`, `resources/templates/list`, `resources/read`, `prompts/list` y `prompts/get`. Expone 31 herramientas `jet_*`, 5 recursos (`jet://context`, `jet://status`, `jet://team`, `jet://locks`, `jet://skill`), la plantilla `jet://task/{id}` y 3 prompts (`start_task`, `close_task`, `create_task`). Valida argumentos contra JSON Schema, devuelve errores JSON-RPC correctos, soporta batches y no bloquea las mutaciones esperando a Git: `jet_sync` es explícito. Reutiliza el mismo núcleo del workspace; no duplica reglas ni estado.
- **Conexión automática**: el módulo de integraciones escribe `.mcp.json`, `opencode.json`, `.cursor/mcp.json`, la regla `.cursor/rules/jet.mdc`, las instrucciones de Copilot, el hook `SessionStart` de Claude Code, `.gemini/settings.json` + `GEMINI.md`, `.codex/config.toml` y `.devin/mcp_config.json`. Es idempotente, preserva configuración ajena (incluido un `[mcp_servers.jet]` manual de Codex) y oculta en `.git/info/exclude` solo los archivos que genera JET. `jet doctor` verifica que cada skill esté al día y que cada configuración MCP apunte a JET.
- **GitHub silencioso**: `GithubWorker` reutiliza el `Workspace` abierto (no lo reabre), refresca cada 180 s sin mostrar spinner, vincula la cuenta, importa issues asignados y enlaza PRs por rama. Los fallos de colaboradores/invitaciones son advertencias, no desconexiones; cuenta y repositorio se reintentan una vez antes de reportar error.
- `jet connect` muestra el estado de cada conexión y detecta qué clientes están instalados; `jet brief` produce el contexto compacto que consume el hook.
- `jet list`, `jet create`, `jet take`, `jet log`, `jet done`, etc. reenvían al binario local `team` antes de abrir la GUI, así que la app y los agentes usan el mismo estado y las mismas reglas.
- La barra de la terminal detecta **OpenCode** y **Claude** y los abre en el PTY real con un clic; no es un mock ni una segunda app.
- La IA puede:
  - leer tareas (`jet_status`, `jet_list_tasks`, `jet_get_task`, `jet_context`);
  - crear y repartir tareas (`jet_create_task`);
  - tomar tareas propias (`jet_take_task`), registrar avances (`jet_log_task`) y cerrarlas (`jet_complete_task`);
  - no modificar las tareas de otros sin `force`.
- El watcher hace que la acción de la IA en la terminal se refleje en la UI en el mismo segundo.

## 8. Límites y evolución

- v1 usa Git como bus de sincronización: no hay servidor central, base de datos ni OAuth.
- Sin autenticación propia; permisos de escritura Git = permisos de estado.
- No hay merge por campo con CRDT: el estado es pequeño y la política exclusiva "done terminal + notas unidas" resuelve los casos reales de un equipo. Un CRDT podría sustituir el merge sin cambiar la UI.
- El MCP es **local y por stdio**: no abre puertos ni acepta conexiones remotas. Un transporte HTTP con OAuth sería una extensión para equipos distribuidos, no un requisito de la v1.
- Si dos proyectos comparten `origin` por error, JET compara `state.project` antes de fusionar y se niega a mezclar estados ajenos; el remoto no se sobrescribe.
- Las notificaciones de escritorio, selector nativo de carpeta y edición de identidad desde UI son extensiones naturales, no bloqueantes para v1.
