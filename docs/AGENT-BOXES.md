# Cajas aisladas por agente

JET ya separaba el trabajo por tarea con un `git worktree`, pero todos los agentes seguían compartiendo la misma máquina: procesos, `/tmp`, puertos y hasta la visibilidad de otros worktrees. Esta nota documenta la **caja de agente** implementada en `crates/jet-core/src/isolation.rs` y cómo se integra con el PTY de la app.

> Regla de oro: cada agente en su propia caja; dos sesiones nunca deben compartir checkout, procesos ni archivos temporales. Si el host no puede aislar, JET lo dice y cae al worktree local en vez de fingir aislamiento.

## Qué hace hoy

| Eje | Implementación |
| --- | --- |
| Checkout | Worktree propio `.team/worktrees/<ID>` + rama de tarea. |
| Procesos | `bwrap --unshare-pid --unshare-ipc --unshare-uts --unshare-cgroup-try --die-with-parent`: el agente es PID 1 de su namespace; al morir la caja muere su árbol. |
| Sistema de archivos | `/` en solo lectura; escritura únicamente en el worktree propio, `.git` compartido necesario para Git, `.team` compartido necesario para el puente JET y las rutas de estado de los agentes que existan (`~/.local/share/opencode`, `~/.claude`, `~/.claude.json`, `~/.codex`, `~/.gemini`, `~/.cursor`, `~/.local/state/claude`). El resto de `$HOME` (`.ssh`, `.bashrc`, `~/.config/opencode`…) sigue en solo lectura y los worktrees hermanos se ocultan con `tmpfs`. |
| Temporales y caché | `/tmp` y `/var/tmp` privados; `XDG_CACHE_HOME` apunta a `.team/agent_boxes/<ID>/cache` y `XDG_STATE_HOME` a `.team/agent_boxes/<ID>/state` (locks/PTY de agentes aislados por caja). |
| Puertos | Lease persistente por tarea en `.team/agent_boxes/ports/<puerto>` (rango 21000–29999) exportado como `JET_PORT`/`PORT`; se libera al limpiar la caja. |
| Red | Por defecto se comparte la red del host para que el agente pueda llamar a su API. Con `JET_BOX_NET=isolated` se añade `--unshare-net`: loopback propio y sin salida, útil para tests y tareas offline. |
| Puente JET | `.team` y `.git` se montan de escritura para que `team log`, `team done`, `jet verify` y los commits funcionen dentro de la caja. |
| Evidencia visible | `AgentSessionRecord.box_backend` guarda `bubblewrap`; el detalle de la tarea muestra `Caja aislada (bubblewrap) · rama …` o el fallback `Copia aislada`. |
| Limpieza | Al completar la tarea se elimina `.team/agent_boxes/<ID>` y su lease de puerto; `prune_agent_boxes` elimina cajas de tareas terminadas. |

En Linux se usa **bubblewrap** (`bwrap`), ya presente en Ubuntu/Debian y sin necesidad de root si el kernel permite user namespaces (`/proc/sys/kernel/unprivileged_userns_clone=1`). El arranque real se prueba en `crates/jet-core/src/isolation.rs` con dos cajas concurrentes.

### Variables de entorno

| Variable | Valores | Efecto |
| --- | --- | --- |
| `JET_BOX_BACKEND` | `auto` (defecto), `bwrap`, `off`/`local`/`worktree` | Fuerza bubblewrap o el fallback de worktree. |
| `JET_BOX_NET` | `host` (defecto), `isolated`/`none`/`offline` | Aísla la red de la caja (sin Internet; loopback propio). |

Variables inyectadas en la sesión: `JET_BOX=1`, `JET_BOX_BACKEND`, `JET_BOX_DIR`, `JET_BOX_TASK`, `JET_TASK_ID`, `JET_WORKTREE`, `JET_PORT`, `PORT`, `TMPDIR`, `XDG_CACHE_HOME`, `XDG_STATE_HOME`.

## Requisitos y coste

- Linux con `bwrap` en `PATH` y user namespaces habilitados. Comprobar con `bwrap --ro-bind / / --dev /dev --proc /proc --unshare-pid true`.
- Sin root y sin demonios: cada caja son directorios pequeños en `.team/agent_boxes/<ID>/` (`tmp`, `cache`, `state`) y un archivo de lease de puerto. El coste de arranque es el de un `exec` de `bwrap`, milisegundos.
- La red del host se comparte por defecto por compatibilidad con las APIs de los agentes; para aislamiento de red estricto con NAT por caja hace falta un backend de contenedor/VM (ver ruta abajo).

## Rutas por sistema operativo

| Sistema | Hoy | Siguiente paso |
| --- | --- | --- |
| Linux | `bwrap` automático; fallback worktree si falta. | Backend Docker/Podman opcional con red bridge propia y backend `bwrap --unshare-net` + proxy de unix socket para salida controlada. |
| macOS | Fallback worktree (misma rama y checkout aislado). | `sandbox-exec` no es suficiente para red/puertos por sesión; usar contenedores (Apple `container`/Docker) o VM ligera (Lima/OrbStack) con el mismo `BoxPlan`. |
| Windows | Fallback worktree. | WSL2 o contenedor con Job Object + filesystem virtual; VM ligera (Hyper-V/WSL2) para aislamiento real de red y procesos. |
| Servidores | `bwrap` o contenedor. | MicroVM (Firecracker/Cloud Hypervisor) por tarea cuando el coste de una VM se justifique; el contrato `BoxPlan` no cambia. |

El backend se elige por host, pero el contrato es portable: `BoxPlan` entrega programa, argumentos, entorno, `box_dir`, puerto y backend; la app solo tiene que lanzar ese plan en el PTY.

## Limitaciones honestas

- `bwrap` aísla procesos, montajes, IPC y UTS. El `HOME` del host sigue visible para que la autenticación de los CLIs (OpenCode, Claude, GitHub) funcione; cada agente solo puede escribir su propio estado explícito (`~/.local/share/opencode`, `~/.claude`, `~/.claude.json`, `~/.codex`, `~/.gemini`, `~/.cursor`, `~/.local/state/claude`) y `~/.config/opencode` y el resto de `$HOME` permanecen en solo lectura. No es una frontera contra código malicioso del propio usuario; una caja con `tmpfs` de `HOME` y credenciales copiadas por sesión queda como endurecimiento opcional.
- La red del host se comparte en el modo por defecto. Los agentes que ignoran `PORT`/`JET_PORT` y abren un puerto fijo pueden chocar; para eso está `JET_BOX_NET=isolated` (sin Internet) o el futuro backend de contenedor/VM.
- El `.git` compartido es necesario para que el agente haga commits reales; Git ya serializa sus objetos y cada worktree tiene su índice propio.

## Verificación

```bash
cargo test -p jet-core isolation::tests -- --test-threads=1
```

Los tests cubren: plan bubblewrap (PID/IPC/UTS, `/tmp` privado, `XDG_STATE_HOME` propio, ocultación de worktrees hermanos, `--die-with-parent`), fallback local, leases de puerto únicos, limpieza idempotente, poda de cajas terminadas, bindings explícitos de estado de agentes (sin tocar `.ssh`, `.bashrc` ni `~/.config/opencode`) y pruebas reales de `bwrap` que comprueban que un worktree hermano no se lee, la raíz es solo lectura, el estado de OpenCode/Claude se puede escribir sin que el resto de `$HOME` deje de serlo, el `/tmp` del host no recibe archivos y dos cajas con red aislada pueden escuchar el mismo `127.0.0.1:23999` a la vez. OpenCode se probó dentro de la caja real renderizando su TUI sin `PlatformError` ni `EROFS`.
