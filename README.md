# JET Team Sync

Aplicación de escritorio **nativa en Rust** para coordinar equipos de desarrollo que trabajan con agentes de IA. Arriba vive el estado compartido del equipo; abajo, una **terminal real (PTY)** donde ejecutar `opencode`, `claude`, `git` o cualquier comando.

- Sin login, sin cuentas y sin backend propio.
- Identidad y credenciales desde Git; **GitHub nativo** con cuenta `gh`, repositorio, colaboradores y errores visibles.
- **Chat de equipo** en un panel derecho redimensionable: se abre y cierra con `Chat`, la X o `Esc`. Reordena solo el tablero; la terminal y el PTY conservan su ancho completo. Compositor con `Enviar` como texto, burbujas agrupadas por autor, separadores Hoy/Ayer, copiar mensaje con clic derecho y estado del agente que trabaja en cada tarea. Sus mensajes no contaminan el Registro. **Presencia** con avatares reales de GitHub y cursores en el tablero.
- **OpenCode y Claude Code** a un clic, cada uno en su propia sesión PTY con pestañas para cambiar sin reiniciar.
- **MCP automático para cualquier agente**: Claude Code, OpenCode, Cursor, VS Code/Copilot, Codex o Gemini descubren las herramientas `jet_*` al abrir el proyecto. Cero configuración y cero comandos que memorizar. El servidor atiende peticiones en paralelo: una verificación larga no bloquea `ping`, cada petición tiene timeout y `notifications/cancelled` corta la espera y mata el comando en curso.
- **GitHub en ambos sentidos**: cuenta `gh`, issues como tareas, tareas como issues, PRs, comentarios y colaboradores reales, también desde MCP. La app vincula tu cuenta, importa tus issues y enlaza PRs por rama automáticamente.
- `AGENTS.md` y `CLAUDE.md` administrados por JET; cualquier agente lee `.team/TEAM_CONTEXT.md` antes de tocar código.
- Estado compartido en `.team/state.json`, sincronizado en una rama dedicada `team-sync`. El cierre no atribuye HEAD con cambios sin commitear: exige árbol limpio o un commit explícito que exista y pertenezca a la rama registrada.
- Contexto para agentes en `.team/TEAM_CONTEXT.md` + skill instalada automáticamente para OpenCode y Claude Code.
- Bandeja enfocada: cada persona ve **solo las tareas que le pertenecen**, con los bloqueos del resto visibles.
- Equipo con roles: el **Jefe** invita por usuario de GitHub y asigna tareas; cada **Colaborador** ve solo su bandeja.
- **Empezar con agente** lanza OpenCode/Claude Code directamente en el **PTY integrado** de abajo, escribe el prompt con contexto/rama/archivos y deja el agente visible en la fila de la tarea y en el chat. **Tomar sin agente** reserva la tarea para trabajarla a mano. Estado "Trabajando en…", sesión titulada `Agente · ID` y botón Detener; «Ver terminal» desde el detalle.
- **Visor de archivos** de solo lectura con explorador Git, abierto desde `Archivos` en la cabecera o con `Ctrl/Cmd+4`, paleta de búsqueda centrada como Quick Open, guías de anidación, resaltado por lenguaje, números de línea, metadatos y bloqueos de tareas visibles. El buscador centrado de la cabecera (`Ctrl/Cmd+P`) abre el Quick Open y el chip de archivo salta al archivo de la tarea. Sin editor, sin buscador interno ni botones de copiar: lectura limpia con navegación por símbolos.
- **Trabajo primero**: la lista muestra título, ID y estado; el contexto largo vive en el detalle y en el motivo de bloqueo. `Nueva tarea` es texto en la cabecera del tablero y la terminal integrada arranca plegada, sin ventanas externas.
- **Menú `Más` mínimo**: Equipo, Completadas, Registro, GitHub y Ajustes. Crear, invitar, sincronizar y revisar cambios viven junto al elemento sobre el que actúan, no amontonados en un menú.
- **Acción siguiente en la fila**: `Empezar`, `Continuar` o `Ver agente` viven en el menú contextual de cada tarea; la cabecera no compite con una CTA global. La persona conserva completar, fusionar y publicar.
- **Atención con criterio**: la cabecera muestra `Atención N` solo cuando hay decisiones pendientes (agente sin cerrar, verify en rojo, sync caída, cuenta distinta). El panel ordena por riesgo y antigüedad, permite posponer y no interrumpe con modales automáticos.
- **Continuidad**: se restauran la última pestaña y la tarea seleccionada; `.team/agent_sessions.json` registra las sesiones de agente y `jet resume <ID>` imprime el handoff con el siguiente comando. Detener cierra el PTY y su grupo; Reiniciar conserva tarea y prompt; cambiar de proyecto guarda los agentes como interrumpidos para reanudarlos al volver.
- **Permisos explícitos**: los agentes piden permisos por defecto. La autonomía total (`--auto`/`--dangerously-skip-permissions`) es un toggle visible en Ajustes, apagado por defecto.
- **Carga con esqueleto real**: al abrir un proyecto se ve la estructura del tablero (cabecera, contadores, cinco filas y terminal), no una rueda; estático con movimiento reducido.
- **Autopiloto con presupuesto**: el botón de estado de la terminal muestra siempre el modo activo (`Manual`, `Supervisado 1/1` o `Autónomo 0/3`) y su menú marca el elegido con un check: Manual, Supervisado (una tarea y parada para revisar) y Autónomo (hasta 3 tareas, solo si el agente las cierra). Nunca fusiona ni publica; se detiene si un agente termina sin cerrar, si no queda trabajo o si se agota el presupuesto.
- **Nota de estado por tarea y bloqueos con caducidad**: cada tarea activa escribe una nota en texto plano en `.team/tasks/<ID>.md` (y `.jet-task.md` en su worktree) con responsable, rama, archivos esperados, comandos exactos de prueba y último commit en verde; se regenera en cada mutación y se lee al retomar tras una caída. Los bloqueos de archivo caducan tras un TTL configurable (`JET_LOCK_TTL_SECS`, 2 h por defecto), se marcan `OBSOLETO` cuando la sesión deja de estar activa y dejan de bloquear; la evidencia guarda comando y código de salida exactos.
- **Worktrees invisibles por tarea (cero fricción)**: al lanzar un agente, JET crea automáticamente un worktree y una rama propios en `.team/worktrees/<ID>` sin pedir comandos de Git; copia la configuración local ignorada (`.env`, `*.local`, …) sin arrastrar cachés, inyecta `JET_TASK_ID`, `JET_WORKTREE`, `JET_PORT` y un `PORT` libre por tarea para que los servidores locales no choquen, y al cerrar elimina el worktree si quedó limpio. Los huérfanos limpios se podan al abrir el proyecto; si hay cambios sin commitear se conservan y se avisa. El tablero, la revisión humana y la evidencia siguen siendo la capa de coordinación del equipo.
- **Integración con rebase y fallback a agente**: al aprobar/completar una tarea con rama de trabajo, JET rebasa la rama sobre la base y avanza el checkout principal con fast-forward solo si está limpio y en la base; si hay conflicto aborta el rebase limpio, conserva la rama intacta, prepara el worktree y lanza una sesión de agente con el prompt de resolución (o devuelve el prompt vía `jet merge <ID>` / MCP `jet_merge_task`). Si el checkout base está sucio o en otra rama, bloquea sin tocar nada. El resultado queda visible en la tarjeta, en Completadas y en el detalle, y al completar se muestra `rama → base`, aviso de disponibilidad del checkout y `Ver cambios` con el diff real.
- **Ecosistema en un vistazo**: Ajustes muestra App, CLI, MCP, Skills, GitHub, Agentes y Sync con su estado real; `Conectar todo` instala CLI, MCP, skills e instrucciones globales en un clic, preservando la configuración existente.
- **Detección de trabajo en un clic**: el agente analiza código, tests y terminal y crea las tareas con contexto y agente sugerido. La skill también le obliga a crearlas cuando detecta un bug o deuda real.
- **Invitación real**: valida la cuenta en GitHub antes de crear al colaborador; si no existe o falla la API, no queda ningún usuario fantasma. Cancelar no oculta una invitación tardía: si GitHub ya la recibió, JET lo avisa al cerrar el trabajo. Un Colaborador no puede autopromoverse ni reasignar/invitar a terceros.
- **Sin menciones artificiales**: la coordinación usa perfil, rol y especialidad; la interfaz no exige arrobas ni nombres de usuario.
- Selector nativo de carpeta y **pantalla de bienvenida Apple HIG centrada**: icono de la app, CTA perla, recientes en vidrio suave y fondo ambiental nativo (azul/verde agua/ámbar) que respeta reducir movimiento; continuar el proyecto más reciente, elegir otro o abrir uno nuevo sin relanzar la app.
- **Presupuesto de agentes, local y de equipo**: daemon SQLite dentro de JET que lee hooks/transcripts de OpenCode, Claude Code, Codex y Cursor y atribuye consumo a tarea, repo, agente y modelo. Tarjeta nativa en el detalle de tarea (al pasar el ratón despliega hoy, tarea actual y restante; un clic abre el modal) y acceso desde «Más», sin números en la cabecera. Aviso discreto al 80 %, corte al 100 % con límites por tarea/repo/agente y tope duro mensual, interruptor de emergencia, desglose honesto por agente/modelo (si falta precio: tokens y `—`), historial de decisiones, export CSV/JSON, `jet budget`, `jet_budget` MCP, hooks bloqueantes en los cuatro agentes y acciones de un clic para subir límite o seguir con un modelo más barato. Ver [docs/PRESUPUESTO.md](docs/PRESUPUESTO.md).
- **Navegador para agentes con Playwright MCP**: `jet connect` y `jet connect --global` registran junto al MCP `jet` el servidor `playwright` (`npx -y @playwright/mcp@latest --browser=chromium`) en todos los clientes, sin pisar una configuración propia. `jet preview --no-browser` levanta el dev server y la IA abre, pulsa, lee consola y captura el frontend real con las herramientas `browser_*`, con ventana headed visible; `jet browser install` descarga Chromium la primera vez. OpenUI y Playwright MCP se usan juntos para UI generativa verificada. Ver [docs/BROWSER-MCP.md](docs/BROWSER-MCP.md).
- **Código efímero Just-in-Time y navegador nativo lateral**: `jet ephemeral init|serve|list|open|focus|pointer|browser|snapshot|export|close|clean` y `jet_ephemeral` (MCP) generan vistas, informes o scripts ad-hoc en `/tmp/ephemeral-session/<id>` sin tocar el repo, los sirven en `127.0.0.1` con CSP estricta y los muestran en el panel lateral **Vista efímera** (icono de ojo en el rail y en `Más → Vista efímera`). El panel incrusta un **Chromium nativo real** (ventana X11 reparentada en el viewport, sin pestaña ni ventana externa, sin extensión Chrome y sin PNG vivo) con barra superior nativa de atrás/adelante/recargar/dirección; usuario e IA operan el mismo navegador: los gestos `jet ephemeral pointer` (`move`/`hover`/`click`/`drag`/`scroll`/`type` con `--text`, `--to-x/--to-y`, `--scroll-y`) se inyectan por CDP como eventos reales de ratón/teclado, con cursor animado a 60 fps en la página, reinstalación tras navegar/recargar y ack `pointer_delivered` + estado `live` (URL, título, scroll, foco y `diagnostics` de errores/consola/red). Un solo Chromium caliente por sesión: navegar, ocultar y reabrir el panel reutiliza la misma instancia y cerrar no deja zombis. `jet ephemeral snapshot` captura `preview.png` del mismo navegador vía CDP como evidencia puntual; `list` expone SHA-256, `preview_stale`, `export_drift` y `live`. `openui` se conserva para UI generativa.
- **App nativa Rust**: UI, estado, Git, GitHub, sync y PTY en un solo binario. Sin WebView ni runtime JavaScript para la app; el servidor HTTP local solo sirve sesiones efímeras aisladas en `127.0.0.1`.
- **Chrome neutro minimal**: acciones, pestañas, selección y documento abierto comparten un papel frío; sin azul decorativo. El color queda para información: presencia de personas, éxito, atención de agentes y riesgo, además de la sintaxis del visor y la **paleta ANSI nativa** de la terminal.
- Los agentes se ven siempre en el **PTY integrado**, con sesión `Agente · ID`, prompt autónomo, estado «Trabajando en…» y «Detener». En la terminal, **Ctrl/Cmd+clic** abre las rutas en el visor de JET y los enlaces en el navegador (el hover lo anuncia), y el **ratón se reenvía a las TUI que lo piden** (OpenCode, htop, vim): clics, arrastre y rueda funcionan dentro; Shift+arrastre selecciona texto.
- UI en **obsidiana neutra** con superficies grafito, texto sin blanco deslumbrante y contraste AA/AAA medido; radios suaves Apple HIG (6/10/14/16), chips pastilla con sombra, acciones primarias y CTA en píldora, secundarios tonales sin marcos duros y filas editoriales sin cajas. **Geist Sans** (13–15 px), **JetBrains Mono** para IDs y terminal (OpenMono como alternativa), barra única de 46 px, rail izquierdo de Archivos, terminal plegada en una barra de 44 px que se expande al lanzar o enfocar un agente, y movimiento de 120–180 ms con foco visible solo al navegar por teclado.
- **Filtro por persona** en el rail de equipo y detalle accesible sin modos especiales: la información y las acciones viven en la misma superficie.

## Capturas

| Tareas | Chat |
| --- | --- |
| ![Tareas](docs/screenshots/tasks.png) | ![Chat](docs/screenshots/chat.png) |

| Completadas | Registro |
| --- | --- |
| ![Completadas](docs/screenshots/completed.png) | ![Registro](docs/screenshots/logs.png) |

| Detalle | Nueva tarea |
| --- | --- |
| ![Detalle](docs/screenshots/detail.png) | ![Nueva tarea](docs/screenshots/new-task.png) |

| GitHub | Ajustes |
| --- | --- |
| ![GitHub](docs/screenshots/github.png) | ![Ajustes](docs/screenshots/settings.png) |

| Invitar al equipo | Bienvenida |
| --- | --- |
| ![Invitar](docs/screenshots/invite.png) | ![Bienvenida](docs/screenshots/welcome.png) |

## Descargar

Descargas públicas: <https://github.com/ekbfjefbfb/JETs/tree/main/downloads>

| Sistema | Descarga recomendada | Alternativas |
| --- | --- | --- |
| Linux x86_64 | [AppImage](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.48-linux-x86_64.AppImage?v=0.1.48) | [`jet_0.1.48_amd64.deb`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet_0.1.48_amd64.deb?v=0.1.48), [`.tar.gz`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.48-linux-x86_64.tar.gz?v=0.1.48), [instalador `jet-linux.sh`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-linux.sh?v=0.1.48) |
| Windows x86_64 (última: 0.1.48) | [`JET-Setup-0.1.48.exe`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/JET-Setup-0.1.48.exe?v=0.1.48) | [`jet.exe` portable](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.48-windows-x86_64.exe?v=0.1.48), [`team.exe`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/team-0.1.48-windows-x86_64.exe?v=0.1.48), [ZIP](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.48-windows-x86_64.zip?v=0.1.48), [`.ps1`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-windows.ps1?v=0.1.48), [`.bat`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-windows.bat?v=0.1.48) |
| macOS Apple Silicon / Intel | [`jet-macos.sh`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-macos.sh?v=0.1.48) | Compila la fuente verificada; requiere Rust ≥ 1.85 |
| Verificar | [`SHA256SUMS`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/SHA256SUMS?v=0.1.48) | [`SHA256SUMS.asc`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/SHA256SUMS.asc?v=0.1.48), [`jet-signing-key.asc`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-signing-key.asc?v=0.1.48), [Fuente](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.48-source.tar.gz?v=0.1.48), [guía de beta](docs/BETA.md) |

La versión 0.1.48 publica binarios Linux, Windows (cross-compilados desde Linux, sin Authenticode) y la fuente para macOS (Linux y Windows ya incluyen binarios precompilados y **no necesitan Rust**). macOS requiere Rust solo mientras no haya binario precompilado. Todos los instaladores comprueban SHA-256 antes de instalar y no piden permisos de administrador. Los instaladores Unix exigen y verifican `SHA256SUMS.asc` con la huella fijada `6692 5857 0178 97D5 D782 D037 9D43 5B04 C343 3AAC`; si la firma falta o no valida, no instalan nada. En Windows, la versión completa son `jet.exe` y `team.exe` en la misma carpeta; el ZIP los contiene juntos.

Instalación rápida en Linux:

```bash
curl -L https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-linux.sh?v=0.1.48 -o jet-linux.sh
sh jet-linux.sh
```

Actualizar una instalación existente (consulta JETs, verifica SHA-256 y firma GPG e instala la última versión):

```bash
jet update          # busca y aplica la actualización
jet update --check  # solo comprueba si hay versión nueva
jet update --force  # reinstala la versión publicada
```

También está disponible en **Ajustes → Actualizaciones → Buscar actualizaciones**.

## Requisitos

- Rust ≥ 1.85 (`rustup` recomendado).
- Git.
- Linux con X11 o Wayland y OpenGL. Dependencias de compilación habituales en Ubuntu/Debian:

```bash
sudo apt install build-essential pkg-config libx11-dev libxkbcommon-dev \
  libwayland-dev libgl1-mesa-dev libegl1-mesa-dev
```

- Opcional: `gh` autenticado, para incorporar PRs al Registro. La sincronización de estado no lo necesita.
- Opcional: OpenCode o Claude Code. JET genera las skills para ambos.

## Compilar y ejecutar

```bash
cargo build --release

# App (usa el directorio actual como proyecto si es un repo Git)
./target/release/jet

# O abre una ruta explícita
./target/release/jet --repo /ruta/a/tu/repositorio

# CLI / skill
./target/release/team --help
```

Instalación local sin privilegios:

```bash
./scripts/install.sh
jet --repo /ruta/a/tu/repositorio
```

Esto copia `jet` y `team` en `~/.local/bin`, y crea el lanzador de escritorio. Asegúrate de que `~/.local/bin` esté en `PATH` para que la app encuentre el CLI y los agentes encuentren el wrapper del proyecto.

## Primeros pasos

1. Abre la app. La pantalla de bienvenida muestra **Elegir carpeta** o, si ya tienes proyectos, tarjetas para **Continuar** / **Abrir** y **Elegir otra carpeta**; pulsa `Enter` para continuar el más reciente o `Ctrl/Cmd+O` para elegir carpeta.
2. La identidad se detecta con `git config user.name` (o `JET_IDENTITY` / `.team/local.json`). La primera persona del equipo queda como **Jefe**.
3. La app crea `.team/`, registra tu identidad, instala la skill y **conecta automáticamente los agentes por MCP** (Claude Code, OpenCode, Cursor, VS Code/Copilot). Comprueba el resultado con `jet connect`.
4. Abre **Más → GitHub** (o la tarjeta contextual del tablero). El inspector abre cuatro pasos: cuenta `gh`, repositorio, equipo y trabajo en GitHub. Si el proyecto aún no está en GitHub, **Crear en GitHub y publicar** crea el repositorio privado, conecta `origin` y sube el primer commit. Para usar uno existente, abre **Conectar uno existente**, pega `usuario/repositorio` y valida el acceso.
5. En el paso 3, **Invitar a un compañero** pide su usuario de GitHub, comprueba que existe y le da acceso de escritura. La persona acepta la invitación, clona el repo, inicia sesión con `gh` y abre la carpeta en JET: su cuenta se vincula y sus tareas llegan a **Mis tareas**. El panel incluye **Copiar instrucciones** con los tres pasos.
6. Coordina en el **chat de la izquierda**: pasa el ratón por el rail para abrirlo; se cierra al salir o con `Esc` y empuja el tablero sin taparlo. Los mensajes viajan por `team-sync`; la presencia usa refs efímeros y los avatares/cursores muestran quién está activo. El chat separa por día, agrupa mensajes, permite copiar con clic derecho y muestra el agente que trabaja en cada tarea.
7. Crea una tarea con **Nueva tarea** (`Cmd/Ctrl+N`) o desde la terminal: `jet create --to "Ana" --title "..." --context "..." --branch "feat/..." --files "src/a.rs"`.
8. Toma una tarea con **Empezar** (o `jet take <ID>`). Con `auto_agent_on_take` activo, JET abre OpenCode o Claude en el PTY para que puedas supervisarlo.
9. Al terminar, **Completar** (`jet done <ID> --note "..."`) registra rama, commit y PR.
10. Con GitHub conectado, importa trabajo con `jet github import --mine` o publica una tarea con `jet github push <ID>`. Los issues quedan vinculados y no se duplican al reimportar.

## Sincronización con Git

La rama de trabajo **nunca se modifica**. JET mantiene una rama huérfana/dedicada:

```text
main / feature/*          team-sync
───────────────           ─────────────────────────────────
código del proyecto       .team/state.json
                          .team/TEAM_CONTEXT.md
```

- El estado se lee con `git fetch origin team-sync` y se fusiona de forma determinista.
- La publicación usa plumbing de Git (`read-tree`, `hash-object`, `update-index`, `write-tree`, `commit-tree`, `push`), sin crear un worktree ni tocar el índice de trabajo.
- `.team/` y las skills locales se excluyen mediante `.git/info/exclude`; `git status` permanece limpio.
- Los cierres de tareas son terminales al fusionar: una copia offline con una nota posterior no puede "reabrir" una tarea completada.
- Ante una carrera de push, se vuelve a leer, fusionar y reintentar.
- Si no hay remoto, la app sigue funcionando en modo local; si falla la red, muestra un banner de error y conserva el estado local para reintentar.

La sincronización periódica se hace en un hilo de fondo (8 s por defecto) y la actividad Git/PR cada 60/120 s. Las operaciones de estado usan un lock entre procesos y escritura atómica con respaldo.

## Configuración sencilla

**Más → Ajustes** (`Ctrl/Cmd+,`) abre un panel lateral para identidad y preferencias:

- **Nombre visible**: vacío usa `git config user.name`. Puedes usar otro nombre para el equipo.
- **Alias**: nombres alternativos separados por coma, para que las tareas antiguas sigan llegando a ti.
- **Rol**: Jefe o Colaborador. Solo un Jefe puede invitar, asignar a otros y cambiar roles ajenos.
- **Skill automática** y **Abrir agente al empezar**: integración con OpenCode/Claude Code y auto-arranque del agente.
- **Importar mis issues de GitHub**: sincronización silenciosa cada 3 minutos; se puede desactivar sin perder el vínculo de identidad ni el enlace de PRs.
- **Guardar** aplica identidad/alias y vuelve a filtrar tu bandeja sin reiniciar.

GitHub tiene **un único punto de entrada**: `Más → GitHub`. Ahí se conecta la cuenta `gh`, el repositorio, se revisan permisos, rama `team-sync`, colaboradores, invitaciones pendientes y errores. El remoto ya no se duplica en Ajustes ni en la cabecera.

## IA como skill automática

Al abrir un proyecto, JET genera:

```text
.team/TEAM_CONTEXT.md                       contexto compartido legible por IA
.team/bin/jet                               wrapper local: jet list/create/take/log/done
.team/skills/jet-team/SKILL.md              copia canónica local
.opencode/skills/jet-team/SKILL.md          descubrimiento automático en OpenCode
.claude/skills/jet-team/SKILL.md            descubrimiento automático en Claude Code
AGENTS.md / CLAUDE.md / GEMINI.md           bloque administrado por JET en la raíz
.codex/config.toml                          servidor MCP local para Codex CLI
.gemini/settings.json                       servidor MCP local para Gemini CLI
.devin/mcp_config.json                      servidor MCP local para Devin Desktop
```

El wrapper apunta al CLI instalado junto a la app o al que esté en `PATH`. La skill es un protocolo operativo completo: **MCP primero**, mapa de las 31 herramientas, 5 recursos y la plantilla de tarea, ciclo obligatorio de tarea, creación proactiva de tareas con evidencia, definición de terminado, concurrencia, recuperación, seguridad y roles. Los archivos `AGENTS.md`, `CLAUDE.md` y `GEMINI.md` llevan un bloque compacto con las mismas garantías para cualquier agente, incluso si no carga skills.

Skills élite instaladas junto a `jet-team`: `jet-relentless` (no abandonar hasta verificar), `jet-web` (investigación citada), `jet-security` (auditoría defensiva), `openui` (UI generativa; se conserva para reducir tokens con OpenUI Lang), `jet-devil-advocate` (interroga idea, negocio y arquitectura antes de codificar y obliga a elegir entre dos caminos), `jet-visual-clone` (clonado visual por ingeniería inversa con comparación captura contra captura en Playwright), `jet-empathy-audit` (accesibilidad real con teclado, lector de pantalla, 3G lenta y pantallas diminutas), `jet-friction-hunter` (reseñas públicas 1–2★ de competidores convertidas en tickets propios), `jet-living-tutorial` (tutoriales vivos con el porqué del historial Git y ejemplos ejecutables) y `ephemeral-runtime` (código efímero Just-in-Time: vistas, informes y scripts ad-hoc en `/tmp/ephemeral-session/<id>`, esquema en solo lectura, validación estática, apertura en el Chromium nativo embebido en el panel lateral con control real por CDP, limpieza automática y promoción a PR solo si se pide explícitamente).

El motor efímero es nativo de JET: `jet ephemeral init|serve|list|open|focus|pointer|browser|snapshot|export|close|clean` (y la herramienta MCP `jet_ephemeral`) crea la sesión en `/tmp`, la sirve en `127.0.0.1` con CSP estricta, la muestra en el **panel lateral Vista efímera** con Chromium incrustado, la opera con gestos CDP reales, la exporta a ZIP o carpeta y la limpia. El repositorio no se toca.

Flujo típico en la terminal:

```bash
jet status --json
jet list --all
jet take JET-AB12CD
jet log JET-AB12CD "Endpoint implementado; faltan tests de revocación"
jet done JET-AB12CD --note "Tests 18/18" --pr "https://github.com/acme/repo/pull/42"
```

También se puede pedir a la IA que reparta trabajo:

```bash
jet create --to "Carlos" --title "Migrar índices" --context "Preparar migración reversible y probar en staging" --branch "chore/indices" --files "migrations/0093.sql"
```

## Agentes conectados por MCP (cero configuración)

JET expone su estado como un **servidor MCP local por stdio**. No hay puertos, tokens ni servicios externos: el agente habla con el mismo binario y la misma fuente de verdad.

El servidor soporta el handshake clásico `initialize` y el descubrimiento moderno `server/discover`. Expone **31 herramientas** `jet_*`, 5 recursos (`jet://context`, `jet://status`, `jet://team`, `jet://locks`, `jet://skill`), la plantilla `jet://task/{id}` y 3 prompts (`start_task`, `close_task`, `create_task`). Valida cada argumento contra su JSON Schema, devuelve errores JSON-RPC correctos y no bloquea las mutaciones esperando a Git: `jet_sync` es explícito.

Al abrir un proyecto, JET deja todo conectado:

| Cliente | Archivo generado | Integración |
| --- | --- | --- |
| Claude Code | `.mcp.json` + `.claude/settings.json` | herramientas `jet_*` y contexto al iniciar sesión |
| OpenCode | `opencode.json` | `mcp.servers.jet` (transporte local) |
| Cursor | `.cursor/mcp.json` + `.cursor/rules/jet.mdc` | herramientas y regla siempre activa |
| VS Code / Copilot | `.mcp.json` + `.github/copilot-instructions.md` | herramientas e instrucciones del proyecto |
| Codex CLI | `.codex/config.toml` | `[mcp_servers.jet]` gestionado, sin duplicar configuración manual |
| Gemini CLI | `.gemini/settings.json` + `GEMINI.md` | servidor MCP y contexto del proyecto |
| Devin Desktop | `.devin/mcp_config.json` | servidor MCP por proyecto |

Los archivos son idempotentes, preservan la configuración existente y se ocultan en `.git/info/exclude` cuando los genera JET, para no ensuciar `git status`. Si un archivo tiene comentarios JSONC o una estructura inesperada, JET lo respeta y lo reporta en `jet connect` en vez de sobrescribirlo.

Herramientas disponibles para el agente:

```text
jet_status          identidad, bandeja, contadores y bloqueos (punto de entrada)
jet_list_tasks      mine / all / completed, con búsqueda
jet_get_task        tarea completa con notas
jet_edit_task       corregir título, contexto, rama, archivos o prioridad
jet_archive_task    archivar o restaurar sin borrar historial
jet_create_task     crear y repartir sin pedir confirmación
jet_take_task       empezar una tarea propia
jet_log_task        registrar avance verificable
jet_complete_task   cerrar con pruebas, rama, commit y PR
jet_block_task      bloquear con motivo
jet_unblock_task    reactivar
jet_assign_task     reasignar (solo Jefe a terceros)
jet_chat            chat del equipo
jet_team            personas y roles
jet_context         contexto completo en Markdown
jet_github          cuenta, issues, PRs, importar y publicar tareas
```

Comandos útiles:

```bash
jet connect           # escribe/verifica todas las conexiones y detecta clientes
jet connect --json    # mismo resultado, apto para scripts
jet mcp               # sirve MCP por stdio (lo lanzan los clientes)
jet brief             # contexto compacto para hooks de sesión
jet doctor            # comprueba MCP, skills, repositorio y proyecto
```

El hook `SessionStart` de Claude Code ejecuta `jet brief` y entrega al modelo las tareas propias, los bloqueos y los últimos eventos antes del primer mensaje. OpenCode, Cursor y Copilot reciben el contexto por la skill, la regla del proyecto o las instrucciones administradas. Si el cliente no soporta MCP, el CLI `.team/bin/jet` sigue funcionando como respaldo con la misma lógica.

## GitHub: cuentas, issues y tareas

JET admite dos caminos de cuenta: el CLI `gh` y su **OAuth nativo** con Device Flow/PKCE. El chip **GitHub** de la app o `jet github login --native --device` abre el flujo incluido; `jet github accounts` muestra la cuenta activa, avatar, permisos y colaboradores reales. El login nativo instala un helper de Git local para que `git push` por HTTPS use ese token, y `jet github secret` permite subir secretos de Actions sin `gh auth login`.

El trabajo puede viajar en ambos sentidos:

```bash
jet github issues --mine          # issues asignados a mi cuenta
jet github sync                   # vincula cuenta, importa mis issues y enlaza PRs
jet github sync --all             # importa todos los issues abiertos
jet github import --mine          # issues → tareas (deduplicado)
jet github import 42 57           # issues concretos
jet github push JET-AB12CD        # tarea → issue y vínculo persistente
jet github prs                    # pull requests
jet github comment 42 "Revisado"  # comentario
jet github close 42               # cierre
```

La app hace `jet github sync` sola cada 90 s: al detectar la cuenta `gh` la vincula con tu identidad local, guarda `github_account` en `.team/local.json`, importa los issues que tienen tu login como asignado y enlaza cada PR con la tarea cuya rama coincide. Se puede desactivar la importación automática en **Ajustes**; el vínculo de identidad y PRs sigue siendo automático.

El refresco de GitHub es **silencioso cada 3 minutos**: no muestra “cargando”, no reabre el proyecto y no lanza una terminal. El botón de actualizar del panel fuerza un refresco manual. Los fallos de colaboradores o invitaciones se guardan como advertencias y no se muestran como pérdida de conexión; solo una caída de la cuenta o del repositorio se considera error.

- La importación guarda `github: { repo, number, url }` en la tarea, usa el cuerpo del issue como contexto y traduce etiquetas (`bug`, `high`, `urgent`, `low`) a prioridad.
- Reimportar no duplica: las tareas ya vinculadas se omiten.
- El agente puede hacer lo mismo con la herramienta MCP `jet_github` (`status`, `accounts`, `issues`, `prs`, `sync`, `import`, `create_issue`, `comment`, `close`), sin terminal.
- Los commits y PRs siguen apareciendo en el **Registro** como actividad del repositorio.
- `jet edit` corrige tareas existentes y `jet archive` las retira del backlog sin borrar notas, eventos ni historial; `jet unarchive` las restaura.

## CLI

`jet` y `team` son el mismo CLI: `jet list`, `jet create`, `jet done`, `jet log`, etc. se reenvían al binario local `team`, de modo que la app, la skill y los agentes comparten una sola lógica.

| Comando | Función |
| --- | --- |
| `jet` / `jet status` | Resumen de mi bandeja, equipo y bloqueos. |
| `jet list [--all] [--completed] [--json]` | Tareas activas (mías por defecto) o historial. |
| `jet show <ID>` | Detalle y notas. |
| `jet edit <ID> [--title] [--context] [--branch] [--files] [--priority]` | Corrige una tarea existente sin perder historial. |
| `jet archive <ID> [--reason]` / `jet unarchive <ID>` | Archiva o restaura una tarea sin borrarla. |
| `jet create --title --context [--to] [--branch] [--base] [--files] [--priority] [--agent]` | Crear y repartir; `--agent` fija el agente sugerido. |
| `jet take <ID>` | Empezar una tarea propia. |
| `jet log <ID> "<nota>"` | Registrar avance. |
| `jet done <ID> [--note] [--branch] [--commit] [--pr] [--force]` | Cerrar y archivar. |
| `jet assign <ID> --to "<nombre>"` | Reasignar (solo Jefe si es a otra persona). |
| `jet invite <usuario-github>` | Añadir un colaborador por su usuario de GitHub (solo Jefe). |
| `jet role [jefe\|colaborador] [--to "<nombre>"]` | Consultar o cambiar roles. |
| `jet block <ID> [--reason]` / `jet unblock <ID>` | Bloqueo explícito. |
| `jet chat [mensaje] [--last N]` | Envía un mensaje al equipo o muestra los últimos. |
| `jet github [--json]` | Cuenta, repositorio, permisos y colaboradores reales de GitHub. |
| `jet github accounts` | Muestra la cuenta activa, avatar, permisos y equipo de GitHub. |
| `jet github issues [--state] [--mine]` | Lista issues del repositorio. |
| `jet github sync [--all]` | Vincula cuenta, importa issues y enlaza PRs por rama. |
| `jet github import <N...> [--all] [--mine]` | Importa issues como tareas, sin duplicar. |
| `jet github push <ID>` | Publica una tarea como issue y la vincula. |
| `jet github comment <N> "texto"` / `jet github close <N>` | Comenta o cierra un issue. |
| `jet github prs` | Lista pull requests. |
| `jet github login` | Inicia sesión con `gh auth login`. |
| `jet github login --native [--device]` | Inicia sesión con OAuth nativo, sin `gh`. |
| `jet github setup-git` | Configura el helper de Git del repo para el token nativo. |
| `jet github secret <NOMBRE> --file <RUTA>` | Sube un secreto de Actions con el token nativo. |
| `jet sync` | Fuerza merge/push y actividad de GitHub/PR. |
| `jet context [--path]` | Imprime el contexto de agentes. |
| `jet connect [--json]` | Conecta y verifica Claude Code, OpenCode, Cursor, Copilot y otros agentes. |
| `jet mcp` | Sirve el estado como servidor MCP local por stdio. |
| `jet brief` | Contexto compacto para el hook de inicio de sesión. |
| `jet whoami [--json]` | Identidad y rutas locales. |
| `jet doctor [--json]` | Diagnóstico de repo/remoto/estado/skills. |
| `jet ephemeral init\|serve\|list\|open\|focus\|pointer\|browser\|snapshot\|export\|close\|clean` | Código efímero en `/tmp` con Chromium nativo en el panel lateral, gestos CDP reales, evidencia y limpieza. |

Opciones globales: `--repo RUTA`, `--json`, `--offline` (no publica tras mutar). Las mutaciones se sincronizan automáticamente salvo `--offline`; un fallo de red no pierde el cambio local y avisa por stderr. Salida sin color cuando no es TTY o con `NO_COLOR=1`.

## Terminal

PTY nativo (`portable-pty` + emulación VT100). Por defecto, **agentes y login de GitHub se abren en el PTY integrado** de JET. No hay opción de terminal externa: el shell, los agentes y `gh auth login` viven en la misma app.

- Arranca en la raíz del proyecto con `$SHELL` (configurable con `shell` en `.team/local.json`).
- Soporta aplicaciones TUI: flechas, Tab, Esc, PageUp/Down, F1–F12, secuencias de modificadores, truecolor, 256 colores y **paleta ANSI nativa**, sin recolorear la salida del programa.
- Redimensiona el PTY al arrastrar el divisor o la ventana.
- Selección de texto con el ratón → **se copia automáticamente** al soltar.
- **Clic derecho** abre Copiar / Pegar / Seleccionar todo; **clic central** pega; **doble clic** selecciona la palabra bajo el cursor.
- **Rueda** en OpenCode, htop o vim (pantalla alternativa) se traduce a flechas, como en una terminal nativa.
- Pegar: `Ctrl+Shift+V` o `Shift+Insert`.
- `Ctrl+C` interrumpe el proceso; `Enter`, Backspace, etc. se envían al PTY.
- Scrollback de 5 000 líneas con rueda.
- **Sesiones múltiples**: `+ Sesión` abre otra terminal; las pestañas `bash`, `OpenCode` y `Claude` permiten cambiar sin reiniciar el agente. `Cerrar` termina solo la sesión activa.
- **OpenCode** y **Claude** abren el agente en su propia sesión, sin salir de JET; `Detener` corta el agente activo.
- El foco de teclado se indica con `Escribiendo` en la barra de la terminal.
- `Ctrl+Shift+C` copia la selección; `Ctrl+C` sigue interrumpiendo el proceso.
- `Reiniciar` reinicia solo la sesión activa; no cierra la app.

Atajos de la app (fuera de la terminal): `Ctrl+N` nueva tarea, `Ctrl+1/2/3/4` vistas, `Ctrl+P` buscar archivo, `Ctrl+R` sincronizar y `Esc` cierra modales.

## Estructura

```text
.
├── crates/
│   ├── jet-core/     Estado, merge, contexto, GitHub, Git sync, actividad, skill, integraciones MCP, operaciones
│   ├── jet-cli/      Binarios `team`/`jet`, comandos, servidor MCP y tests E2E
│   └── jet-app/      Release estable egui + PTY + watcher + workers
├── crates/jet-app/assets/fonts/  Geist Sans, JetBrains Mono y OpenMono, licencias incluidas
├── docs/              Arquitectura, UX, QA y capturas
├── packaging/         Lanzador .desktop e icono
├── scripts/           install.sh, qa.sh, demo.sh
├── Cargo.toml         Workspace Rust
├── Makefile           Atajos build/test/install
└── README.md
```

Detalle técnico en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), decisiones de diseño en [docs/ui-ux.md](docs/ui-ux.md), auditoría en [docs/UI-AUDIT.md](docs/UI-AUDIT.md) y matriz de pruebas en [docs/QA.md](docs/QA.md).

## Dirección de UI 2027

La app es **Rust nativo con egui/OpenGL**, sin WebView ni TypeScript. La dirección es un instrumento callado: una sola CTA por vista, acciones secundarias en menús `⋯`, cabecera inmersiva, chat que se abre/cierra desde menús y una terminal PTY real. La prioridad es estabilidad, suavidad y claridad. No se mantiene una segunda UI en paralelo.

## Calidad y pruebas

```bash
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
./scripts/qa.sh
```

La suite cubre **791 pruebas**: ciclo de vida, edición y archivado reversible, enlaces con issues de GitHub, merge determinista y sin pérdida de notas/cierres, concurrencia multihilo y multiproceso, recuperación de estado corrupto, deduplicación de eventos, exclusión de commits internos, sincronización entre dos clones, worktree limpio, filtrado de bandeja por identidad, roles e invitación, chat, presencia, vinculación con GitHub, generación de contexto/skill, servidor MCP (initialize, tools/list, ciclo create→take→log→complete, recursos), cobertura de skills, configuración MCP de cada cliente, motor efímero (servidor HTTP local con CSP, export ZIP/carpeta, limpieza y panel lateral), navegador nativo embebido (reparent X11, CDP real, cursor persistente, 10 ciclos sin zombis), validaciones duras de entradas, presupuesto con tokens y entrada/salida PTY. Además hay QA manual de UI documentada.

## Seguridad y límites de la v1

- No hay autenticación propia: **quien tenga permiso de escritura en el repo puede modificar el estado**.
- El archivo de estado puede contener contexto técnico; no guardes secretos en tareas.
- La terminal ejecuta un shell real con tus permisos. Es intencionalmente una terminal, no un sandbox.
- La sincronización usa credenciales Git locales (HTTPS/SSH). Los prompts interactivos están desactivados.
- `.team/TEAM_CONTEXT.md` y `.team/state.json` se generan localmente y están en `.gitignore`; el estado se publica solo en la rama `team-sync`.
- La identidad y los alias se editan desde **AJUSTES** o `.team/local.json` / `JET_IDENTITY`.
- El chat se comparte por `team-sync`; la presencia viaja por refs efímeros del proyecto y no genera commits. No escribas secretos en el chat.
- No hay MCP remoto ni puertos abiertos: el servidor MCP es local (stdio) y se ejecuta con tus permisos. Los clientes que lo lanzan pueden leer y mutar el estado del equipo, igual que el CLI.
- Es una app de escritorio local: no expone puertos, no sirve una web y no requiere navegador.
- Windows/macOS deben compilar, pero la ruta QA principal es Linux X11/Wayland.

## Licencia

MPL-2.0. La documentación y las capturas están bajo CC BY 4.0. Geist Sans, JetBrains Mono y OpenMono se usan bajo SIL Open Font License 1.1 (ver `crates/jet-app/assets/fonts/GEIST-OFL.txt`, `crates/jet-app/assets/fonts/JETBRAINS-MONO-OFL.txt` y `crates/jet-app/assets/fonts/openmono/OpenMono-OFL.txt`).

## Seguridad y confianza

- Código MPL-2.0; documentación CC BY 4.0.
- Releases firmadas con GPG: huella `6692 5857 0178 97D5 D782 D037 9D43 5B04 C343 3AAC`.
- Windows aún **sin firma Authenticode**: SmartScreen puede avisar. Opciones y verificación en `docs/WINDOWS-SIGNING.md`.
- SBOM CycloneDX por release, `cargo audit`/`cargo deny`/gitleaks en CI.
- Sin telemetría: `TELEMETRY.md`.
- Cómo verificar: `docs/TRUST.md` y `SECURITY.md`.
- Modelo open core y por qué MPL-2.0: `LICENSING.md`.
