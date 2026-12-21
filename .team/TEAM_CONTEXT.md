# JET, Contexto compartido del equipo

> Archivo generado automáticamente por JET. No lo edites a mano.
> Proyecto: **JETs**  Actualizado: `2026-12-21T02:42:08.906882210+00:00`

**Resumen:** 0 abiertas, 0 en curso, 0 bloqueadas, 0 completadas, 1 personas

## Reglas obligatorias para agentes de IA

1. Antes de tocar código, ejecuta `.team/bin/jet status` (o `jet status`) y lee tu bandeja local.
2. Trabaja únicamente en tareas asignadas a tu identidad local. Si no tienes tareas, pide instrucciones; no inventes trabajo.
3. Actúa como un compañero senior: entiende, planifica, verifica con pruebas y revisa tu diff. No declares terminado sin evidencia.
4. Respeta los archivos y ramas bloqueados por otras personas. Si necesitas uno, coordina primero.
5. Registra el avance con `jet log <ID> "nota"` y cierra con `jet done <ID> --note "..."`. La nota de estado en texto plano de cada tarea está en `.team/tasks/<ID>.md` (responsable, rama, archivos, comando de prueba y último commit en verde); léela al retomar tras una caída.
6. No edites `.team/state.json` ni este archivo manualmente. Usa siempre el CLI. JET sincroniza el estado automáticamente.
7. Antes de crear código o una rama, revisa las tareas completadas para no duplicar trabajo.
8. Asignación a colaboradores: Cuando crees tareas para tus compañeros, aparecen en el listado de ese colaborador. Tu bandeja personal (`jet status`) solo muestra tareas asignadas a ti; es normal que esté en 0 si creaste tareas para otros. No consideres esto un error.
9. Cero dudas al crear: Si recibes nombres o temas, crea las tareas de inmediato con `jet create --to ...`. No pidas confirmaciones previas.

## Tareas activas

_No hay tareas activas._

## Bloqueos de archivos y ramas

_Sin bloqueos activos._

## Completadas recientemente

_Todavía no hay tareas completadas._

## Conversación reciente

_Sin mensajes del equipo._

## Últimos eventos

- `2026-12-18T20:53:16+00:00`  **GIT**  ekbfjefbfb  de07c019: feat(landing): documentación en cabecera y UX editorial de docs
- `2026-12-18T21:09:46+00:00`  **GIT**  ekbfjefbfb  d1c2c0df: feat(landing): jerarquía editorial de la documentación
- `2026-12-18T22:05:25+00:00`  **GIT**  ekbfjefbfb  25d930c4: feat(landing): espacio útil y privacidad explícita en la documentación
- `2026-12-18T22:58:12+00:00`  **GIT**  ekbfjefbfb  6e4064ba: release: publicar JET 0.1.26
- `2026-12-18T23:12:23+00:00`  **GIT**  ekbfjefbfb  08a31da2: feat(landing): botones de terminal con chip contenido y jerarquía
- `2026-12-18T23:20:27+00:00`  **GIT**  ekbfjefbfb  403a8a1a: feat(landing): docs a todo el ancho y sin líneas innecesarias
- `2026-12-18T23:45:46+00:00`  **GIT**  ekbfjefbfb  6aef855f: release: publicar JET 0.1.27
- `2026-12-18T23:59:25+00:00`  **GIT**  ekbfjefbfb  6dd0158c: feat(landing): docs con jerarquía editorial en dos columnas
- `2026-12-19T00:34:15+00:00`  **GIT**  ekbfjefbfb  d0865ba1: release: publicar JET 0.1.28
- `2026-12-20T01:51:17+00:00`  **GIT**  ekbfjefbfb  c4e69882: feat(landing): scroll fluido, bucle sin corte y hero sin ruido
- `2026-12-20T03:11:55+00:00`  **GIT**  ekbfjefbfb  d7b107a0: feat(landing): tema claro Apple y acabado sin líneas
- `2026-12-20T03:23:25+00:00`  **GIT**  ekbfjefbfb  e4848c6b: release: publicar JET 0.1.30
- `2026-12-20T04:04:19+00:00`  **GIT**  ekbfjefbfb  f711c86a: feat(landing): más ancho útil y menos margen lateral
- `2026-12-20T04:37:43+00:00`  **GIT**  ekbfjefbfb  9578eac8: release: publicar JET 0.1.31
- `2026-12-20T05:02:16+00:00`  **GIT**  ekbfjefbfb  ff527f56: release: publicar JET 0.1.32
- `2026-12-20T05:51:23+00:00`  **GIT**  ekbfjefbfb  88856987: release: publicar JET 0.1.33
- `2026-12-20T15:43:52+00:00`  **GIT**  ekbfjefbfb  f4525084: release: publicar JET 0.1.34
- `2026-12-20T16:15:20+00:00`  **GIT**  ekbfjefbfb  e2a41171: release: publicar JET 0.1.35
- `2026-12-20T18:54:03+00:00`  **GIT**  ekbfjefbfb  e7dbbdba: feat(landing): tema oscuro editorial y segmentados elevados
- `2026-12-20T19:25:23+00:00`  **GIT**  ekbfjefbfb  ee9e3722: release: publicar JET 0.1.36 con Presupuesto de agentes
- `2026-12-20T21:15:52+00:00`  **GIT**  ekbfjefbfb  7a688d17: release: publicar JET 0.1.37 con pulido de UI
- `2026-12-21T01:58:15+00:00`  **GIT**  ekbfjefbfb  53764f61: docs(landing): quitar texto innecesario y duplicados
- `2026-12-21T02:14:50+00:00`  **RAMA**  ekbfjefbfb  rama main (15380519)
- `2026-12-21T02:14:50+00:00`  **RAMA**  ekbfjefbfb  rama origin/main (15380519)
- `2026-12-21T02:14:50+00:00`  **GIT**  ekbfjefbfb  15380519: release: publicar JET 0.1.38 con chips de radio y sombra

## Equipo

- ekbfjefbfb  id `ekbfjefbfb`  rol **Jefe**  última señal `2026-12-21T02:42:08.906881248+00:00`

## CLI JET

```bash
.team/bin/team status --json        # mi bandeja + bloqueos del equipo
.team/bin/team list --all --json    # todas las tareas y estado
.team/bin/team create --to "Nombre" --title "..." --context "..." --branch "feat/..." --files "a,b"
.team/bin/team take JET-XXXX        # empezar una tarea asignada a mí
.team/bin/team log JET-XXXX "avance"
.team/bin/team done JET-XXXX --note "resultado" --pr "https://..."
.team/bin/team sync                  # forzar sincronización con GitHub
```

_La sincronización de JET usa una rama dedicada `team-sync`; la rama de trabajo nunca se modifica._
