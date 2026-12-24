# Plan y resultados de QA — JET v0.1

Fecha de validación: 2026-11-27. Linux Ubuntu 22.04, X11 + XTest y Git CLI.

## 1. Resumen

| Suite | Resultado |
| --- | --- |
| `jet-core` unitarias | **98/98 OK** |
| `jet-cli` integración CLI | **14/14 OK** |
| `jet-cli` MCP unitarias | **14/14 OK** |
| `jet-app` PTY, avatares, chat, foco, terminal, shell y archivos | **41/41 OK** |
| Total | **224/224 OK** |
| Compilación de todos los targets | **OK, 0 warnings** |
| Lint estricto | **OK** |
| Flujo UI real (X11 + XTest) | **OK** (capturas y auditoría) |
| Dos clones sincronizados | **OK** (test automatizado + prueba UI) |
| MCP real por stdio | **OK** (31 herramientas, 5 recursos, 3 prompts y `server/discover`) |
| Conexión automática de clientes | **OK** (10 integraciones: Claude, OpenCode, Cursor, Copilot, Codex, Gemini, Devin y hook) |

La revisión visual completa, con principios HIG/Nielsen y veredicto por pantalla, vive en `docs/UI-AUDIT.md`. La especificación vigente de interacción vive en `docs/ui-ux.md`.

## 2. Pruebas automatizadas

La suite automatizada se ejecuta en el proceso interno de verificación (ver `docs/ci.md`).

Cobertura funcional relevante:

- Ciclo completo crear → tomar → log → completar → historial.
- Roles: primer developer queda Jefe; solo el Jefe invita/asigna a otros; `ensure_lead` migra estados.
- Invitación por usuario de GitHub e idempotencia al repetir el alta.
- Chat: envío en worker con borrador intacto, validación de vacío, lectura paginada, retención independiente de eventos operativos y contexto para agentes.
- Archivos: normalización de rutas, árbol con carpetas primero, detección de lenguaje por extensión, columnas con tabs y glifos anchos, resaltado que conserva el texto, comentarios de bloque entre líneas y tamaños legibles.
- Presencia: refs efímeros por proyecto, sin commits en `team-sync`; posición normalizada, `on_board`, TTL y latido limitado.
- GitHub:
  - normalización de remotos, validación de login y de nombre de repositorio, resumen de errores y vinculación de handle con identidad;
  - parseo de issues y pull requests, prioridad por etiquetas y extracción del número de issue.
- Tareas:
  - edición de título/contexto/rama/archivos/prioridad con permisos;
  - archivado reversible y terminal en el merge, fuera de bandeja y de completadas;
  - vínculo único tarea ↔ issue de GitHub;
  - vínculo automático tarea ↔ PR por rama;
  - identidad local ↔ cuenta de GitHub persistida en `.team/local.json`.
- Validación de título/contexto/destinatario y reglas de propiedad.
- Imposibilidad de tomar/completar tareas ajenas sin `--force`.
- Filtro de bandeja por nombre normalizado/alias; tareas de otros solo en vista de equipo.
- Merge:
  - unión de tareas y notas;
  - cierre terminal aunque la otra copia tenga un timestamp posterior;
  - determinismo independiente del orden;
  - purga de eventos internos heredados.
- Persistencia:
  - locks concurrentes (12 hilos);
  - 8 procesos CLI creando tareas en paralelo sin pérdidas;
  - JSON corrupto → restauración de respaldo;
  - escritura atómica.
- Git sync:
  - no-op sin cambios durable; la presencia usa refs propios y no crea commits;
  - push real a repo bare;
  - no ensucia el worktree;
  - dos clones intercambian tareas/completados;
  - rama `team-sync` separada de `main`.
- Actividad:
  - commits y ramas convertidos en eventos;
  - deduplicación entre ticks;
  - exclusión de refs `jet/team-sync`;
  - limpieza de ruido de versiones anteriores.
- Skill/agente:
  - instalación canónica en `.team/skills`, `.opencode` y `.claude`;
  - protocolo con las 31 herramientas, 5 recursos, 3 prompts, ciclo de tarea y Definition of Done;
  - wrapper ejecutable;
  - contexto con tareas/bloqueos/comandos;
  - JSON estable y determinista.
- MCP e integraciones:
  - `initialize`, `server/discover`, `tools/list`, `tools/call`, `resources/list`, `resources/templates/list`, `resources/read`, `prompts/list` y `prompts/get`;
  - 31 herramientas con esquema estricto, anotaciones y validación de argumentos;
  - errores JSON-RPC `-32700/-32600/-32601/-32602/-32603`, notificaciones sin respuesta y batch;
  - recursos `jet://context`, `jet://status`, `jet://team`, `jet://locks`, `jet://skill` y plantilla `jet://task/{id}`; prompts `start_task`, `close_task` y `create_task`;
  - ciclo crear → tomar → registrar → completar por stdio;
  - sync explícito con `jet_sync`; eventos, bloqueos, invitación y roles por MCP;
  - `jet connect` escribe `.mcp.json`, `opencode.json`, `.cursor/mcp.json`, regla de Cursor, instrucciones de Copilot, hook `SessionStart`, `.gemini/settings.json`, `GEMINI.md`, `.codex/config.toml` y `.devin/mcp_config.json` (10 integraciones);
  - configuración idempotente que preserva claves ajenas, respeta un `[mcp_servers.jet]` manual de Codex y no ensucia el worktree;
  - `jet doctor` comprueba skills al día, 6 configuraciones MCP y las instrucciones por cliente;
  - JSONC inválido se omite sin sobrescribirlo;
  - `state.project` impide fusionar el estado de otro proyecto.
- Terminal:
  - encoding de Enter, flechas, modificadores, F5, Tab+Shift y Ctrl+C;
  - PTY real con lectura de salida y timeout;
  - PTY integrado con shell real y comillas seguras; no se abre una terminal externa.

## 3. Pruebas UI manuales (Xvfb + XTest)

Se ejecutó la app real con `DISPLAY=:99` y se automatizaron ratón/teclado con XTest, además de comprobar el estado con el CLI. Cada pantalla se revisó por captura.

| Escenario | Resultado |
| --- | --- |
| Arranque en repo | shell unificado, archivo activo, rama, identidad y sync visibles sin franjas extra |
| Pantalla de bienvenida | sin logo ni marca JET; cielo monocromo oscuro full-bleed, CTA perla, tarjetas grafito con hover que despliega la ruta, teclado (`Enter`/`Ctrl+O`), error en panel suave y estático con reducir movimiento |
| Foco en formularios | el foco queda atrapado en la capa del modal; 32 Tab no alcanzan el fondo; `Esc` cierra y devuelve el foco al disparador; `Enter` activa el control enfocado |
| Teclado en menús | `Tab` cierra el menú; flechas mueven el foco entre acciones; `Enter` ejecuta la acción enfocada |
| Atajos visibles | Ajustes → `Ver atajos` muestra Ctrl/Cmd+N, Ctrl/Cmd+Enter, Ctrl/Cmd+R, Ctrl/Cmd+1/2/3 y Esc |
| Shell unificado | barra de 46 px con marca, archivo (solo si hay uno activo), rama, presencia y controles vectoriales; pestañas de 36 px |
| Ventana | arrastre, doble clic maximizar/restaurar, resize por ocho bordes, minimizar y cerrar; sin glifos `?` |
| Crear tarea | campos, foco inicial, dropdown, prioridad, confirmación de destinatario, toast y aparición inmediata |
| Asignar a otro desarrollador | el formulario deja de mostrarla en mi bandeja; aparece en el rail de equipo |
| Invitar colaborador | usuario de GitHub validado, rol elegido, alta visible e invitación copiada |
| Permisos de rol | Colaborador no ve invitar/asignar a terceros; Jefe sí |
| Enviar a agente | modal centrado, chips inequívocos, CTA junto a la elección y sesión `Agente · ID` visible |
| Crear tarea con agente | la tarea se crea, pasa a En curso, cambia a la sesión del agente, escribe contexto/rama/archivos y enfoca el PTY |
| Prompt autónomo | espera a que la TUI del agente pinte y quede estable (test unitario); incluye contexto, rama, archivos y `jet done` |
| Chat / Registro | los `ChatMessage` quedan fuera del Registro y de su contador; solo viven en el chat |
| Empezar con agente | la tarea pasa a En curso y OpenCode se abre en el PTY real |
| Pestañas y resumen | Tareas/Completadas/Registro con conteos; tres chips de carga que solo aceptan drop durante arrastre |
| Alcance del tablero | Todo el equipo / Mis tareas / Asignadas por ti como filtros de 30 px; el activo usa relleno sutil, no un bloque gris |
| GitHub sin conexión | fila contextual sin tarjeta ni caja, con `Conectar` como acción secundaria |
| Filas anchas | 56 px, título 15, contexto 13, ID y responsable a la derecha; asa y `⋯` al hover |
| Filas estrechas | por debajo de 720 px el contexto admite dos líneas y los metadatos bajan; sin solapamientos |
| Detalle de tarea | inspector de 620 px, prioridad y rama en línea secundaria, una CTA, contexto, archivos, avances y nota |
| Archivos | explorador Git plegable, paleta de búsqueda centrada, resaltado, metadatos, bloqueos, copiar y vuelta al inicio al cambiar de archivo |
| Archivos sin editor | no hay acción de abrir fuera, edición, buscador interno ni botones de copiar; el visor solo lee y pliega símbolos |
| Quick Open | el buscador centrado o Ctrl/Cmd+P abre la paleta, ↑/↓ recorre, Enter abre, Esc o clic fuera cierran y el árbol revela el archivo |
| Archivos grandes | solo se maquetan las líneas visibles; 20 000 líneas y 1,5 MB no bloquean la UI |
| Completadas | misma anatomía que Tareas: check, título atenuado, contexto y `por persona · tiempo` |
| Registro | filas de 48/58 px con hora, tipo semántico, autor y mensaje; filtros en píldoras suaves de 44 px |
| Chat de equipo | apertura y cierre con el icono del rail, panel redimensionable de 340 px, sin aspa; reordena solo el tablero |
| Cierre del chat | icono del rail, `Esc` o modal; el borrador y el foco no se pierden y la terminal mantiene su ancho |
| Terminal PTY | prompt real, `stty size`, `ls`, clear, historial con flecha ↑, selección/copia y colores ANSI nativos |
| Terminal plegable | chevron a 32 px, tablero recupera el alto y el estado se restaura al abrir sesión/agente |
| Splitter | arrastre, resize del PTY y persistencia del ratio; mínimo de 160 px y máximo 82 % |
| GitHub real | cuenta, repo privado, permiso admin, colaboradores y stepper cuenta → repo → compañero |
| Errores GitHub | el inspector muestra el fallo de `gh`/permisos; el login se abre en el PTY |
| Ajustes | identidad, alias, rol, skill y sync; chips con activo relleno e inactivo con contorno |
| Equipo real con dos personas | Ana (Jefe) y Beto (Colaborador) en clones separados: rail, popover, chat, perfil y filtro por persona |
| Avatares de presencia | imagen de GitHub, activo/inactivo, tooltip y `+N` cuando el equipo no cabe |
| Cursores remotos | cursor con nombre y color por presencia, sin commits en `team-sync` |
| Dos clones | el clon nuevo hidrata antes de registrar; un solo Jefe; cada identidad ve su tarea |
| Sync remoto | tareas y completados viajan por `team-sync`; worktree limpio |
| Error de red | el clon abre sin esperar red, rol provisional Developer y sync en segundo plano |
| UI soak | app real con worker de GitHub: log sin errores y sin repintado continuo innecesario |
| Paleta y contraste | obsidiana neutra sin tinte azul con cuerpo Medium, texto principal ≥16:1, metatexto ≥7:1, semánticos de Registro/estado ≥7:1 y ANSI de terminal ≥7:1 sobre `#080809` |
| Nativo, sin web | sin `web/`, sin servidor HTTP y sin navegador; solo UI nativa + OpenGL + PTY |
| CLI externo con app abierta | el watcher actualiza tablero, rail y contador sin reiniciar |
| Portapapeles | selección con ratón copia automáticamente; Ctrl+Shift+V pega en el PTY |
| Ctrl+C | interrumpe `sleep 100`, devuelve prompt y no copia |
