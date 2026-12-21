# CI/CD y distribución de JET

La puerta del protocolo de JET no depende de que alguien se acuerde: se ejecuta antes de cada commit (hook de pre-commit) y también en el servidor (GitHub Actions). Si el hook se salta con `--no-verify`, o el commit entra por un clon sin hook, el CI lo detiene.

## La puerta: un solo sitio

`scripts/protocol-gate.sh` es la definición única de la puerta:

```bash
./scripts/protocol-gate.sh              # completa: auditoría + verificación real
./scripts/protocol-gate.sh --quick      # formato y compilación (hook de pre-commit)
./scripts/protocol-gate.sh --staged     # verifica solo lo preparado para commit
./scripts/protocol-gate.sh --commit SHA # commit concreto (CI)
```

Hace dos cosas:

1. `jet audit --strict --open` — ningún cierre sin nota con pruebas, sin commit o con un commit que no existe; sin tareas abandonadas, sin ramas sin asignar, sin títulos duplicados, sin el mismo archivo bloqueado por varias tareas.
2. `jet verify` — ejecuta la verificación real del proyecto (formato, lint y tests según el perfil detectado) y deja la evidencia en `.team/evidence/<commit>.json` con los códigos de salida y el hash del contenido.

### Reglas por generación de tarea

La verificación independiente (`cierre-sin-verificacion`) se exige a las tareas estrictas (`--evidence`). Las tareas creadas o retomadas desde 0.1.44 llevan `protocol: 2`: exigen nota con pruebas y commit cuando declaran archivos **o rama**, y la auditoría marca `commit-no-verificable` si el proyecto no es Git. Las tareas históricas (`protocol: 0`) se juzgan con las reglas que existían cuando se cerraron, para que la puerta no bloquee commits actuales por cierres antiguos; el informe completo las sigue mostrando con sus avisos.

El hook de pre-commit que instala `jet connect` usa ese script cuando el proyecto lo trae y, si no, ejecuta los mismos dos comandos directamente.

### La puerta rápida comprueba que el código compila

El plan rápido (`--quick`) es **formato + compilación** (`cargo fmt --check` y `cargo check --workspace --all-targets`), no solo formato. El motivo es concreto: el commit `be4ac67` de este repositorio dejó un test con una ruta ambigua, pasó la puerta porque el formato no ve los errores de tipo, y dejó `main` sin compilar. Desde ese momento ningún agente podía obtener la evidencia real para cerrar su tarea.

`--all-targets` importa: compila también los targets de test, que es justamente donde estaba el bug. El plan completo no cambia: `clippy` ya compila todo.

El perfil Python ya compilaba (`compileall`); el de Node se queda con el lint, porque no hay un comando de compilación estándar.

### El alcance: lo que se prepara y nada más

El hook usa `jet verify --quick --staged`: la comprobación se limita a los ficheros **preparados** para ese commit (`git diff --cached --name-only`). Sin eso, el trabajo a medio hacer de otro agente bloqueaba commits que no tenían nada que ver con él: la puerta, que existe para proteger a todos, se convertía en un obstáculo.

Cómo se decide:

| Situación | Resultado |
| --- | --- |
| El fallo está en un fichero preparado | **bloquea** (el commit está roto) |
| El fallo está solo en ficheros que no se preparan | **pasa**, y la evidencia nombra los ficheros ajenos |
| El comando falla sin nombrar ninguna ruta | **bloquea** (no se puede atribuir: ante la duda, se para) |
| No hay nada preparado | pasa, y la evidencia lo dice |

Las rutas se leen de la salida real de las herramientas: `Diff in <fichero>:<línea>:` (`cargo fmt --check`) y `--> <fichero>:<línea>:<columna>` (rustc, clippy). La CI **no** usa `--staged`: allí no hay nada preparado y hay que comprobar el repositorio entero.

Dos límites honestos de este alcance:

- La verificación se ejecuta sobre el **árbol de trabajo**, no sobre el índice: si un fichero está preparado roto pero en el disco ya está formateado, la comprobación ve el disco.
- `--staged` no se puede combinar con `--task`: una tarea se cierra con la verificación del workspace completo, nunca con la comprobación parcial. La evidencia parcial se guarda aparte (`.team/evidence/<commit>-staged.json`) para no pisar la evidencia que una tarea tiene enlazada.

### El estado del equipo en CI

El estado de JET (`.team/state.json`) **no vive en `main`**: vive en el ref `refs/jet/team-sync`, que se publica desde la rama `team-sync`. En un clon limpio no hay nada que auditar hasta que se trae, y una auditoría sobre un estado vacío pasa sin mirar ninguna tarea: sería teatro, no puerta.

Por eso la puerta hidrata el estado antes de auditar:

1. Si ya existe `.team/state.json`, se usa.
2. Si no, se busca en `refs/jet/team-sync` o en `refs/remotes/origin/team-sync`.
3. Si tampoco está, se hace `git fetch origin
   '+refs/heads/team-sync:refs/jet/team-sync'`.

Si ninguna vía funciona:

- con `--require-state` (push a `main` y publicación de releases), la puerta **falla**: no se puede fingir que todo está bien.
- sin el flag (PRs, incluidos los de forks), avisa en voz alta de que la auditoría no ha comprobado ninguna tarea, y sigue con la verificación real del código, que sí se aplica siempre.

## Workflows

| Fichero | Cuándo | Qué hace |
| --- | --- | --- |
| `.github/workflows/ci.yml` | push a `main`, PR | `cargo fmt --check`, `cargo clippy -D warnings`, tests, el flujo E2E de dos clones (`e2e/run.sh`) y la suite E2E por MCP (`crates/jet-cli/tests/e2e.rs`) |
| `.github/workflows/protocol.yml` | push a `main`, PR | la puerta completa sobre el commit exacto: auditoría + verificación real, y sube `.team/evidence/` como artefacto |
| `.github/workflows/release.yml` | tag `v*` o manual | puerta de protocolo, build para Linux/macOS/Windows, empaquetado, sumas SHA-256, firma GPG opcional y publicación en GitHub Releases |

### La suite E2E

`crates/jet-cli/tests/e2e.rs` prueba el sistema por la interfaz que usan los agentes, no funciones sueltas:

- una sesión MCP completa por stdio: `initialize`, `tools/list` (25 herramientas), `jet_status`, `jet_create_task`, `jet_take_task`, `jet_log_task` y `jet_complete_task`;
- la puerta de evidencia bloquea un cierre sin pruebas **también por MCP**;
- la excepción explícita pasa, pero queda registrada (`[excepcion]`) y la auditoría la ve;
- otro proceso (la CLI) ve exactamente el mismo estado;
- una tarea estricta no se cierra sin `jet verify` en verde para ese commit;
- un cierre automático no atribuye HEAD con cambios sin commitear; un commit explícito debe existir y, si no es HEAD, la rama indicada debe contenerlo;
- el servidor MCP atiende `ping` mientras una petición lenta sigue en curso, responde por `id` y `notifications/cancelled` mata el comando en curso (probado con un `cargo check` que dormía 30 s);
- la instalación global produce un MCP que arranca y responde;
- el instalador Linux verifica la firma GPG y falla cerrado ante una firma rota o ausente cuando se exige;
- la app expone un árbol AT-SPI navegable con Orca: controles nombrados, activación real de «Nueva tarea» y formulario accesible (`scripts/qa-accessibility.sh`);
- el target Windows MSVC compila y pasa clippy con `cargo xwin` en Linux, y los binarios de test enlazan (`cargo xwin test --no-run`). El job `native` de CI ejecuta la suite real en `windows-latest` y `macos-latest`;
- cambiar de proyecto guarda el handoff de cada agente vivo como interrumpido y detiene su PTY antes de cambiar el Runtime.

`e2e/run.sh` es el punto de entrada de todo el E2E de sistema: la suite por MCP, el flujo de dos clones (`scripts/qa.sh`) y la puerta de protocolo en un clon limpio.

```bash
./e2e/run.sh              # E2E de sistema
JET_E2E_FULL=1 ./e2e/run.sh   # además, formato, lint y tests del workspace
```

Los tests E2E se han comprobado con mutaciones: al desactivar la puerta de evidencia y la de evidencia real en el código, los tests correspondientes fallan. Un test que no puede fallar no prueba nada.

### Comprobaciones de estado sugeridas

Para que la puerta sea real, hay que exigirla en la configuración del repositorio (Settings → Branches → Rule):

- `CI / fmt · clippy · tests`
- `CI / E2E · dos clones · team-sync`
- `Protocolo / Evidencia real · auditoría del protocolo`

Un PR no se puede mergear sin las tres en verde.

## Publicar una release

```bash
# 1. La version del workspace debe coincidir con la etiqueta.
#    Cargo.toml: [workspace.package] version = "0.1.0"

# 2. Etiqueta y subida.
git tag v0.1.36
git push origin v0.1.36
```

El workflow `release.yml` se dispara con la etiqueta, compila para las cuatro plataformas, genera `jet-<version>-<plataforma>-<arquitectura>.tar.gz` (`.zip` en Windows), calcula las sumas SHA-256 y publica el release con `gh release create`. Si el artefacto `.deb` o `.AppImage` ya está construido en `packaging/dist/`, se suma al mismo release automáticamente.

Para publicar una etiqueta que ya existe sin volver a etiquetar: **Actions → Release → Run workflow**, con la etiqueta en el campo `tag`.

### Firma

El workflow **no publica una release sin firma**. `JET_GPG_PRIVATE_KEY` (clave privada en base64) es obligatorio; si falta, el job falla antes de subir nada. La firma se calcula sobre el `SHA256SUMS` común que descargan los instaladores, no sobre las sumas por plataforma. El workflow verifica la firma recién creada y publica `jet-signing-key.asc` junto a `SHA256SUMS.asc`.

Huella de la clave de release, fijada en los instaladores y publicada aquí para que se pueda comprobar por un canal distinto:

```text
6692 5857 0178 97D5 D782  D037 9D43 5B04 C343 3AAC
```

La clave es dedicada a releases, no personal. La primaria es de certificación (5 años) y la subclave de firma dura 2 años. El CI recibe solo la subclave; la primaria queda offline. La clave pública vive en `landing/downloads/jet-signing-key.asc` y se publica junto al release.

Los instaladores de Linux y macOS:

- verifican `SHA256SUMS.asc` con `gpg` y **fallan si no hay firma** por defecto (`JET_REQUIRE_SIGNATURE=1`);
- abortan si la firma existe y no valida, si falta la clave pública o si la huella no coincide con la fijada;
- permiten `JET_GPG_FINGERPRINT` para probar una clave efímera en QA.

El instalador de Windows hace la misma verificación si `gpg` está disponible y `SHA256SUMS.asc` existe; por defecto no exige GnuPG para no romper Windows sin él, y con `JET_REQUIRE_SIGNATURE=1` no acepta un release sin firma. La prueba nativa en PowerShell sigue pendiente.

`scripts/test-installer-signature.sh` genera una clave efímera, sirve los artefactos por HTTP local y demuestra tres rutas: firma válida instala, firma rota aborta y release sin firma con `JET_REQUIRE_SIGNATURE=1` aborta.

Rotación: si se compromete la subclave, se revoca y se añade otra con la misma primaria; la huella publicada no cambia. Si se compromete la primaria, se publica una huella nueva y se firma el primer `SHA256SUMS` con la clave vieja y la nueva. La privada completa y el certificado de revocación están fuera del repositorio, en `~/.config/jet/`, con permisos 600.

Lo que la firma **no** cubre, y hay que decirlo claro:

- No hay notarización de Apple (requiere credenciales de Apple Developer).
- No hay firma de Authenticode para Windows (requiere un certificado de código). Opciones, comandos y estado en `docs/WINDOWS-SIGNING.md`.
- La clave GPG solo firma las sumas; no firma los binarios uno a uno.

## Qué está verificado y qué no

Verificado ejecutando en esta máquina:

- La puerta completa (`scripts/protocol-gate.sh`): auditoría en verde y verificación real en verde, con evidencia escrita en `.team/evidence/<commit>.json`.
- La puerta en un **clon limpio** (lo que hace CI): sin estado en el árbol, la puerta lo trae del ref `team-sync` y audita el board real (4 avisos vivos detectados, no 0 tareas).
- El empaquetado en Linux: binarios, archivo `.tar.gz`, `SHA256SUMS` que `sha256sum -c` valida, contenido extraído y binario ejecutable.
- La firma GPG: clave de prueba generada, sums firmadas y firma verificada con `gpg --verify`.

Pendiente de la primera ejecución real en GitHub:

- Los builds de macOS y Windows (el workflow los define, pero este entorno es Linux; su compilación solo puede probarse en los runners).
- La publicación real del release (requiere que el repositorio sea público o tener acceso al token; está bloqueado por la tarea de publicación del repositorio).

Sin esa ejecución, la afirmación honesta es: **el pipeline está escrito y la puerta está probada; los runners de GitHub aún no lo han ejecutado.**
