# Presupuesto de agentes

JET mide lo que gastan tus agentes mientras trabajan y corta antes de que la
factura sorprenda. Es una capacidad nativa de JET, como Tareas o Registro; no
es una marca ni un servicio aparte. Todo ocurre en local, sin cuenta ni nube.

En una frase: **mide, avisa, corta, deja rastro**.

## Qué hace

1. **Mide** — lee hooks y transcripts de OpenCode, Claude Code, Codex y Cursor,
   cuenta tokens de entrada, salida, lectura y escritura de caché, y los
   atribuye a tarea, repositorio, agente y modelo. El almacén es SQLite en
   `.team/budget.db` (WAL).
2. **Vigila** — el modal «Presupuesto de agentes» muestra tres tarjetas con el
   gasto de hoy, el de la tarea actual y el restante del límite; el aviso al
   80 % es discreto (un aviso y un toast, no un dashboard). El restante se lee
   en verde suave mientras está sano, en rojo si hay corte o emergencia.
3. **Corta** — al llegar al 100 % deniega la siguiente acción del agente con el
   motivo `Presupuesto agotado. Pide más o cambia de modelo.`, pausa la sesión o
   mata el proceso según la política. Hay topes independientes por tarea,
   repositorio, agente y un tope duro mensual que nada cruza sin subirlo de
   forma autorizada, además del interruptor de emergencia.
4. **Decide** — política compartida para todo el equipo: límite por defecto por
   tarea, límite del repositorio, tope mensual, límites por agente, umbral de
   aviso, acción al cortar, modelo más barato sugerido y quién puede subir un
   límite. Cada cambio queda registrado con autor, momento y regla.
5. **Deja rastro** — historial de decisiones (avisos, cortes, subidas de
   límite, emergencia y atajos), exportación CSV/JSON y API local/MCP para que
   el propio agente consulte su presupuesto antes de lanzar algo caro.

## Precios honestos

La tabla de precios está fechada al **2026-12-20** y usa tarifas estándar
publicadas por los proveedores (USD por millón de tokens; escritura de caché
al precio de 5 minutos cuando el proveedor distingue duración). Si un modelo o
una variante no está en la tabla, JET **no inventa**: guarda los tokens y
muestra `—`; el JSON guarda `cost_micros: null` y `priced: false`. Si la API del
agente informa un coste positivo, se usa tal cual y se etiqueta `agent`.

Fuentes de la tabla:

- Anthropic — precios oficiales de Claude:
  <https://platform.claude.com/docs/en/about-claude/pricing> (consultado
  2026-12-20).
- OpenAI — precios oficiales de la API (tarifa Standard):
  <https://developers.openai.com/api/docs/pricing> (consultado 2026-12-20).

La tabla es editable en el módulo de presupuesto del núcleo (`PRICES`,
`PRICING_AS_OF`). Cuando cambie un precio, actualiza ambos y los tests internos
que comprueban que JET nunca inventa una cifra.

## Cómo se alimenta

| Agente | Fuente principal | Fuente secundaria | Corte efectivo |
| --- | --- | --- | --- |
| Claude Code | Hook `Stop` (record) y `PreToolUse` (guard) en `.claude/settings.json` | Transcripts `~/.claude/projects/**/*.jsonl` | `PreToolUse` deniega con `permissionDecision: "deny"` |
| Codex CLI | Hooks `Stop` y `PreToolUse` en `.codex/hooks.json` | Rollouts `~/.codex/sessions/**/*.jsonl` (`token_usage_record`) | `PreToolUse` deniega; además el daemon puede detener el PTY |
| Cursor | Hook `stop` (incluye `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_write_tokens`) y `preToolUse` en `.cursor/hooks.json` | Transcripts con `usage` si el formato lo trae | `preToolUse` devuelve `permission: "deny"` |
| OpenCode | Plugin V2 `jet-budget` en `.opencode/plugins/jet-budget.js` (`tool.execute.before` + `message.updated`) | Lectura incremental de `~/.local/share/opencode/opencode.db` (`session_v2`/`session_message`) | El plugin lanza error en `execute.before` y bloquea la herramienta |

`jet connect` instala hooks/plugin a nivel de proyecto y `jet connect --global`
los instala en la configuración global del usuario. Los hooks salen en silencio
si el directorio no pertenece a un proyecto JET existente; nunca crean `.team/`
en carpetas ajenas. En Codex, los hooks no gestionados requieren revisarlos y
confiarlos una vez con `/hooks`; el lector de transcripts y el corte de PTY
siguen funcionando aunque no se confíe en el hook.

En Cursor, los campos de tokens del hook `stop` no aparecen todavía en la
página pública de hooks; los datos se han contrastado con la comunidad y con el
binario instalado, y el código trata los campos como opcionales (si faltan no
se registra nada). Cursor no incluye tokens en los transcripts, por lo que el
hook `stop` es la fuente de verdad.

En OpenCode 2.x el formato de plugins cambió a V2 (`export default
Plugin.define({ id, setup(ctx) })`); el plugin de JET usa `ctx.tool.hook` y
`ctx.event.subscribe`. Los formatos de transcript de los agentes son internos y
pueden cambiar: los parsers ignoran líneas desconocidas y deduplican por
`external_id`, de modo que reler un fichero no duplica consumo.

## Política y equipo

La política vive en `.team/state.json` (`budget`), lo que la sincroniza con la
rama `team-sync` igual que tareas y equipo. Los agregados de consumo del mes se
publican en `budget_usage` por miembro, instancia, día, agente, modelo y tarea,
por lo que el tope mensual y los límites por agente/repo suman a todo el equipo
sin exponer cada mensaje. En local, la fuente de verdad es SQLite; el estado
compartido suma los agregados de otros miembros (excluyendo la propia
instancia). Sin red se usa el último estado sincronizado; el daemon empuja los
agregados nuevos en el siguiente tick.

- **Tope duro mensual (`monthly_limit_micros`)**: no lo puede saltar un atajo de
  modelo. Solo un rol autorizado puede subirlo (queda en el historial).
- **Límite del repositorio (`repo_limit_micros`)**: gasto mensual del proyecto.
- **Límite por tarea (`task_limit_micros` y excepciones `task_limits`)**.
- **Límite por agente (`agent_limits`)**: mensual por agente.
- **Aviso (`warn_percent`, por defecto 80 %)**.
- **Acción al cortar (`pause`, `kill`, `suggest_cheaper`)**.
- **Quién puede subir límites (`raise_roles`, por defecto Jefe y Admin)**. Un
  colaborador que intenta subir o cambiar la política recibe un error claro;
  solo Jefe/Admin pueden cambiar quién tiene ese permiso.
- **Salidas sin bloqueo**: al cortarse una tarea/agente/repo (nunca el tope
  mensual duro ni la emergencia), el atajo «seguir en otro modelo» abre una
  hora de margen con el modelo más barato configurado; «subir límite» suma un
  importe con un clic (o `jet budget raise`) y queda registrado.
- **Emergencia**: `jet budget stop` / botón «Cortar todo» bloquea todo el gasto
  hasta `jet budget resume` / «Reanudar». Cualquiera puede activarlo; queda
  registrado quién y por qué.

## CLI

```bash
jet budget                              # tres números + desglose
jet budget status --task JET-XXXX       # para una tarea concreta
jet budget policy --task 5 --repo-limit 50 --monthly 100 \
  --agent claude=20 --warn 80 --action suggest \
  --cheaper-model claude-haiku-4-5 --raise-roles lead,admin
jet budget raise task --task JET-XXXX --add 5
jet budget raise monthly --set 150
jet budget stop --reason "factura disparada"
jet budget resume
jet budget switch-model --task JET-XXXX
jet budget export --format csv --out presupuesto.csv
jet budget scan                        # lee transcripts ahora
jet budget daemon --interval 2         # vigilancia sin app abierta (--once para un tick)
jet budget policy --task off           # quita un límite
```

`--repo` elige el proyecto; en hooks el workspace se descubre por el JSON de
stdin (`cwd`/`workspace_roots`) o por `JET_WORKSPACE`.

## MCP

Herramienta `jet_budget`:

- `action: "status"` — foto completa (tres números, límites, desglose, avisos,
  corte, decisiones).
- `action: "check"` — indicador `allowed`; si hay corte devuelve el motivo y
  las opciones (subir límite o cambiar de modelo).
- `action: "raise"` — `scope` (`monthly`, `repo`, `task`, `agent`) con
  `add_usd` o `set_usd`; el backend aplica la misma verificación de rol.
- `action: "switch_model"` — atajo de una hora para seguir con el modelo más
  barato.
- `action: "stop"` / `action: "resume"` — interruptor de emergencia.
- `action: "export"` — devuelve contenido `json` o `csv`.

La skill `jet-team` pide al agente consultar `jet_budget check` antes de lanzar
trabajo caro y respetar el corte; nunca debe rodearlo.

## UI nativa

- **Cabecera limpia**: sin números de gasto ni widgets compitiendo. Archivos
  vive en el rail lateral izquierdo, como en los editores de código.
- **Detalle de tarea**: tarjeta suave «Presupuesto» con gasto y restante de la
  tarea (radio 14, un solo nivel); al pasar el ratón despliega una tarjeta de
  resumen compacta (hoy, tarea actual, restante, tokens sin precio y
  aviso/corte) y al hacer clic abre el modal. También está en el menú «…» de la
  tarea. Si solo hay tokens sin precio, el importe es `—`, nunca `$0.00`.
- **Menú «Más»**: entrada «Presupuesto» que abre el modal de uso; el menú
  desplegable se abre al pasar el ratón (o al clic/teclado), mide 300 px y se
  cierra con suavidad al salir. Todos los menús y kebabs comparten iconos
  ProIcons, filas compactas (38 px) y apertura suave anclada al botón, sin
  desbordar la pantalla ni saltar.
- **Modal «Presupuesto de agentes»**: tres tarjetas de métricas de altura fija
  (tokens en `M`/`B`/`T`, identificador de tarea como etiqueta), barra de
  límite, aviso discreto, banda de corte con acciones de un clic, pestañas
  Resumen / Políticas / Historial, exportación CSV/JSON a `.team/exports/` e
  interruptor de emergencia. No se abre solo al cortar: avisa con un toast
  discreto y espera a que la persona lo consulte.
- **Estética**: obsidiana neutra; verde para éxito/salud, rojo para riesgo; el
  antiguo acento dorado de agente/atención es platino monocromo.

## Límites conocidos

- No sustituye al proveedor: mide y corta, no factura ni concilia.
- La tabla de precios es estándar y fechada; planes de suscripción, descuentos,
  batch, contexto largo o tarifas regionales pueden diferir. Por eso un modelo
  desconocido nunca se convierte en una cifra inventada.
- El corte en Codex/Cursor depende de que sus hooks estén confiados/activos; el
  daemon de JET añade el corte de proceso para agentes lanzados desde JET.
- El consumo de subagentes de Cursor no viene en el hook `stop` del padre.
- En equipo, la sincronización de agregados depende de `team-sync`; sin red se
  aplica el último estado conocido.
- Cursor CLI puede omitir los hooks interactivos `afterAgentResponse`/`stop` en
  modo no interactivo.

## Fuentes

- Claude Code hooks (entrada/salida y códigos de bloqueo):
  <https://code.claude.com/docs/en/hooks> (consultado 2026-12-20).
- Codex CLI hooks (`hooks.json`, confianza `/hooks`, `PreToolUse`):
  <https://developers.openai.com/codex/hooks> (consultado 2026-12-20).
- Cursor hooks (`hooks.json`, `preToolUse`, `stop`):
  <https://cursor.com/docs/hooks> (consultado 2026-12-20).
- Cursor: tokens en el hook `stop` (hilo de soporte, campos opcionales):
  <https://forum.cursor.com/t/how-to-obtain-token-usage-per-request/168317>
  (consultado 2026-12-20).
- OpenCode plugins V2 (`Plugin.define`, `ctx.tool.hook`, descubrimiento en
  `.opencode/plugins/`): <https://opencode.ai/docs/build/plugins/>,
  <https://opencode.ai/docs/build/plugins/server/> y
  <https://opencode.ai/docs/build/plugins/migrate-v1/> (consultados 2026-12-20).
- Precios Anthropic: <https://platform.claude.com/docs/en/about-claude/pricing>
  (consultado 2026-12-20).
- Precios OpenAI: <https://developers.openai.com/api/docs/pricing> (consultado
  2026-12-20).

## Límites por tokens (sin precio conocido)

Además de los límites en USD, la política admite topes duros de tokens que
suman entrada + salida + caché y se aplican aunque el modelo no esté en la
tabla de precios:

```bash
jet budget policy --task-tokens 2000000 --monthly-tokens 50000000
jet budget policy --task-tokens off --monthly-tokens off
```

El corte por tokens no lo puede saltar el atajo de modelo barato; queda
registrado con ámbito `task_tokens` o `monthly_tokens`. La foto de presupuesto
expone por separado `today_input_tokens`, `today_output_tokens`,
`today_cache_read_tokens` y `today_cache_write_tokens`, y `budget check` exige
que la tarea consultada exista.
