# Changelog

## 0.1.71 — 2026-12-28

### Notificaciones de Seguridad pulidas

- **Aviso flotante en píldora tonal** abajo a la derecha del tablero (pivote inferior derecho), con sombra suave, sin bordes ni líneas y sin tapar la cabecera.
- **Sin punto**: iconos semánticos reales (`Check` éxito, `CircleAlert` error, `Lock` info); fuera el círculo punteado de información.
- **Animación elite**: entrada/salida con cortina suave (`jet_animate_bool`, 180–200 ms y respeta `reduce_motion`), `X` de 44 px que anima el cierre y texto envuelto acotado al ancho del aviso.
- **Auto-dismiss coherente**: éxito/info a los 8 s y error a los 18 s; el cierre manual marca salida animada y el aviso desaparece al terminar.
- **Copy humano**: `1 proveedor con error` / `N proveedores con error` en el aviso de escaneo, en lugar de `proveedor(es)`.
- **Verificación**: fmt, clippy `-D warnings`, tests `security_panel` 11/11 (con test nuevo de aviso, animación y auto-dismiss), catálogo i18n sin duplicados, Xvfb real 1440×900, artefactos 0.1.71 + SBOM + GPG, raw/clean install/update y Playwright JETs/landing. Detalle en [docs/releases/0.1.71.md](docs/releases/0.1.71.md).

## 0.1.70 — 2026-12-28

### Seguridad multicloud (AWS + Cloudflare), Extensiones elite e iconos reales, botones píldora

- **AWS real**: conectar con Access Key ID + Secret Access Key + región (session token opcional) validando contra STS `GetCallerIdentity` con firma **SigV4 nativa** en Rust (sin SDK ni shell); escaneo de buckets S3 (`ListAllMyBuckets` + Public Access Block + PolicyStatus + ACL) y grupos de seguridad EC2 (`DescribeSecurityGroups`) con hallazgos honestos (`aws.s3_public_access_block_*`, `aws.s3_bucket_public_policy`, `aws.s3_bucket_public_acl`, `aws.security_group_open_ingress`) y huecos explícitos para IAM/CloudTrail/EBS/multi-región.
- **Cloudflare real**: conectar con API Token validado en `/user/tokens/verify`; zonas paginadas + ajustes SSL/TLS (`ssl` off/flexible, `always_use_https` off, Development Mode, Security Level `essentially_off`, TLS 1.0) y comodines DNS sin proxy, con huecos por permisos del token y cobertura declarada.
- **Modal Conectar proveedor**: AWS muestra campos propios (`Access Key ID`, `Secret Access Key`, `Región`, `Session token (opcional)`) con foco real y sin exponer secretos; Cloudflare usa el campo de token. Logos reales AWS/Cloudflare y `jet security connect aws --token-stdin` acepta JSON o `AccessKeyId:SecretAccessKey:Región[:SessionToken]`.
- **Extensiones elite minimalista**: lateral izquierdo suave con **línea divisoria vertical fina** al abrirse, cabecera limpia a 16.5 px, búsqueda en píldora tonal sin spinner circular, secciones sin hairlines decorativas, tarjetas tonales sin borde ni línea interna y acciones secundarias (activar host/quitar) en mini menú chevron; solo `Comandos` queda visible como texto discreto.
- **Iconos reales en Extensiones**: icono real del VSIX instalado extraído de su `package.json`, iconos publicados por Open VSX / registro MCP / avatar de GitHub y marcas reales de Simple Icons (Microsoft, Python, Go, Rust, ESLint, TypeScript, Playwright, PostgreSQL, Docker, Git, JavaScript, etc.) en lugar de placeholders genéricos.
- **Botones píldora nativos**: todos los botones de texto del tema pasan a píldora (radio = altura/2, 32→16 px) manteniendo hit de 44 px; las CTA blancas dejan de ser cajas semi-cuadradas y no compiten con la interfaz.
- **Verificación**: fmt, clippy workspace `-D warnings`, tests jet-core/jet-cli/jet-app, Xvfb real de Extensions y modal AWS/Cloudflare, artefactos 0.1.70 + SBOM + GPG, raw/clean install/update y Playwright JETs/landing. Detalle en [docs/releases/0.1.70.md](docs/releases/0.1.70.md).

## 0.1.69 — 2026-12-28

### Navegador embebido por CDP screencast (Chrome headless + textura egui)

- **Fuera el reparent X11**: ya no se incrusta una ventana hija de Chromium con `override-redirect`, XShape, foco X11 ni adoptador por `CreateNotify`. Eso peleaba con mutter/XWayland y causaba parpadeos y saltos al abrir el panel y al pasar el ratón sobre menús y popovers. Se eliminan ~1.200 líneas de gestión de ventanas.
- **Chrome de Google en headless**: JET lanza Chrome for Testing (`--headless=new` + `--remote-debugging-port` en loopback) y pinta la página en el panel como una textura egui normal. `Page.startScreencast` entrega fotogramas JPEG (con ack); la página se dibuja dentro del panel y los menús, popovers y modales de egui quedan encima sin trucos.
- **Entrada real reenviada por CDP**: ratón (mover, clic simple/doble, arrastrar), rueda y teclado (`Input.dispatchMouseEvent`, `dispatchKeyEvent`, `insertText`) llegan a la página; las métricas de página se ajustan al viewport del panel con `Emulation.setDeviceMetricsOverride`.
- **Mismo navegador para persona y agente**: `browser_pid` y `cdp_url` se registran en el manifiesto de la sesión, así que `jet ephemeral pointer/snapshot` sigue funcionando contra el mismo Chrome.
- **Sin dependencia de Devin**: el binario lo aporta Chrome for Testing gestionado por JET (`jet browser install`); ya no se usa el Chromium prestado de cachés de terceros.
- **Multiplataforma**: el mismo código sirve en Linux, Windows y macOS (no hay X11 ni Wayland en la ruta).

## 0.1.68 — 2026-12-28

### Seguridad minimalista con la bandeja de Tareas

- **Bandeja lateral compartida**: el detalle de un hallazgo usa exactamente la misma bandeja lateral que el detalle de Tareas (`show_modal`: `SidePanel::right`, fondo del chat, padding de 24 px, título del hallazgo a 17 px en la cabecera con `X` de 44 px, animación de cortina al entrar/salir, redimensionable y cierre con `Esc`). Fuera el panel propio con cabecera duplicada; fuera el título repetido en el cuerpo.
- **Sin sidebar grande ni dots**: la navegación de Seguridad vive en un mini menú de sección en la cabecera que **se abre al pasar el ratón** y muestra un **icono por sección** (`Cobertura`, `Hallazgos`, `Rutas`, `Inventario`, `Conexiones`, `Actividad`). Eliminado el punto rojo del botón de Seguridad del rail y todo punto, elipsis o spinner circular en Seguridad; el refresco es siempre el icono normal.
- **Nada compite con nada**: erradicado el botón blanco grande del detalle; `Lanzar agente` queda como acción ligera de texto y las acciones secundarias en el mini menú chevron. El contenido usa todo el ancho y el cuerpo de la bandeja se expande limpio, sin cajas, líneas horizontales ni metadatos de más.
- **Verificación**: fmt, clippy `-D warnings`, tests workspace, E2E CLI, `team verify`, Xvfb real 1440×900 (hover del menú, bandeja lateral, rail sin dot), artefactos 0.1.68 + SBOM + GPG, raw/clean install/update y Playwright JETs/landing. Detalle en [docs/releases/0.1.68.md](docs/releases/0.1.68.md).

## 0.1.67 — 2026-12-28

### Seguridad de escritorio, limpia y sin fricción

- **Navegación lateral a ancho máximo**: panel izquierdo con cabecera `Seguridad`, refresco y estado breve; contenido a todo el ancho disponible sin columnas centradas ni huecos laterales.
- **Menos botones, más claridad**: acciones secundarias en mini menús de chevron por conexión y por hallazgo; `Conectar` como única acción en proveedores desconectados; filtros de Hallazgos y Actividad en un solo menú; sin botones de relleno.
- **Detalle de hallazgo lateral**: la lista de Hallazgos abre un panel lateral desplegable con `X` y `Lanzar agente` como única acción primaria visible; sin pestañas ajenas ni detalle permanente.
- **Conectar proveedor corregido**: el campo de token aparece primero, recibe foco real (se pide una sola vez sobre el widget) y se puede escribir/pegar; modal simplificado con `Conectar`, `Usar mi sesión de GitHub` y `Obtener token`. Escaneo en segundo plano ya no bloquea los botones.
- **Lenguaje humano y sin líneas**: cobertura con `Cubre`/`Falta` en frases claras (`descubrir activos`, `vigilar cambios`, `detectar riesgos`, `contener ataques`, `confirmar cambios`) y pendientes por revisar; eliminadas líneas horizontales, metadatos técnicos ruidosos y la insignia de confianza.
- **Lanzar agente**: `Crear tarea` desaparece de Seguridad; `Lanzar agente` prepara el borrador trazable y lanza el agente con su worktree/prompt (si no hay agente abre la configuración).
- **Investigación aplicada**: navegación lateral y divulgación progresiva (NN/g), panel izquierdo (Carbon), simplicidad (Alipay), leyes de UX, Kansei Engineering y arquitectura de navegador nativo (host + motor embebido, menús/desbordamiento de Windows, menús y menús contextuales de Apple/NN/g).
- **Verificación**: fmt, clippy -D warnings, tests workspace, E2E CLI, `team verify`, Xvfb, artefactos 0.1.67+SBOM+GPG, raw/clean install/update y Playwright JETs/landing. Detalle en [docs/releases/0.1.67.md](docs/releases/0.1.67.md).

## 0.1.66 — 2026-12-28

### Rediseño total de Seguridad, marcas reales y cero relleno

- **Cobertura tipo dashboard operativo**: tabla de proveedores con logos reales (GitHub, Vercel, Supabase, Render, OpenTelemetry), matriz compacta de 5 capacidades con check/cruz y detalle en tooltip, estado/activos/tiempo reales a la derecha y huecos agregados por categoría en una sola línea (sin volcar 146 líneas ni párrafos de relleno).
- **Cabecera y acciones mínimas**: solo título y refresco icon-only; fuera `Escanear ahora` de texto, línea de estado repetida y `Vigilancia continua…`; métricas grandes con etiquetas breves (proveedores, activos, abiertos, críticos/altos, rutas si >0, huecos).
- **Conexiones compacta**: logos reales, estado textual, cuenta/método y acciones mínimas (Vercel IP, Render 4 acciones, Supabase pausar/restaurar, OTLP); sin párrafos de permisos/respondedor repetidos.
- **Estado vacío directo**: filas de proveedores con logos reales y acciones de texto `Conectar` / `Configurar agente`, sin héroe ni CTA `Añadir infraestructura`.
- **Marcas reales**: SVG de Simple Icons (CC0, atribución en `assets/icons/brands/BRAND-ICONS.md`) y test de validación; sin iconos genéricos para proveedores.
- **Investigación aplicada**: NN/g Dashboards y IBM Carbon Dashboards (jerarquía, métricas limitadas, espacio, divulgación progresiva).
- **Verificación**: fmt, clippy -D warnings, tests workspace, E2E CLI, `team verify`, Xvfb, artefactos 0.1.66+SBOM+GPG, raw/clean install/update y Playwright JETs/landing. Detalle en [docs/releases/0.1.66.md](docs/releases/0.1.66.md).

## 0.1.65 — 2026-12-28

### Pulido de Seguridad y menú

- **Menú Más**: icono ProIcons para `Paleta de comandos` (Sparkles) y test de cobertura de iconos ampliado a `Chat` y `Paleta de comandos`.
- **Seguridad**: eliminados los botones `Añadir infraestructura` y el bloque genérico del estado vacío; cabecera compacta con estado real y `Escanear ahora` solo con conexiones; filas directas de proveedores con `Conectar`/`Configurar agente`; modal `Conectar proveedor` sin texto de relleno; sin puntos ni líneas al hover.
- **Cobertura GitHub**: respuesta declarada disponible (workflow disable/enable + PR determinista write-all) para que la matriz coincida con la respuesta real.
- **Cero saltos y textos naturales**: estado de escaneo inline con spinner en cabecera (sin fila que desplace el layout), avisos como overlay flotante, pestaña activa sin reinicio de scroll, contadores 0 ocultos, plurales correctos (`1 conexión`, `1 activo`, `1 proyecto visible`, `1 repositorio visible`) y `Escanear ahora` mantiene ancho al trabajar.
- **Verificación**: fmt, clippy -D warnings, tests workspace, E2E CLI, `team verify`, Xvfb, artefactos 0.1.65+SBOM+GPG, raw/clean install/update y Playwright JETs/landing. Detalle en [docs/releases/0.1.65.md](docs/releases/0.1.65.md).


## 0.1.64 — 2026-12-28

### UI de Seguridad inmersiva, paleta con iconos, navegador sin parpadeo/Google y siguiente ola real

- **Seguridad inmersiva**: ancho fluido hasta 1560 px, cabecera con estado real, métricas reales con huecos, pestañas con iconos y línea funcional, filtros compactos, maestra-detalle de hallazgos con búsqueda, detalle enriquecido y acciones GitHub/Supabase; sin viñetas/puntos decorativos, sin relleno y sin bordes visibles al hover.
- **Paleta de comandos**: teja de icono ProIcons por fila y por sección, selección tonal, hover tonal sin líneas.
- **Navegador nativo**: inicio/búsqueda DuckDuckGo con migración del inicio Google guardado; flags `--disable-sync` y sin promociones de cuenta Google; frame congelado retenido durante la transición XShape para eliminar el destello al cerrar overlays, fondo X11 oscuro y placeholder «Buscar o escribe una URL».
- **Contención GitHub/Supabase y PRs deterministas**: `disable-workflow`/`enable-workflow` con read-back, idempotencia, política y TTL; `open-pr --finding` para `permissions: write-all` (rama + contents + PR + read-back, nunca muta la base); `pause-supabase`/`restore-supabase` con estado read-back y TTL; modales UI para ambos y auditoría encadenada.
- **TTL activo**: la app revierte TTL vencidos cada 10 s en hilo y persiste; `jet security daemon [--interval N] [--once]` mantiene TTL y aceptaciones caducadas sin escanear proveedores.
- **Siguiente ola**: detecciones `otlp.genai_prompt_injection` y `otlp.mcp_tool_call_burst` sobre OTLP; `validity` de secret scanning (active/inactive) y push protection desactivada; impacto con avisos NAT/CDN/multi-activo/CIDR amplio; cliente HTTP nativo `ureq`+`rustls` sin `curl` y sin redirecciones.
- **Pruebas/verificación**: fmt, clippy workspace -D warnings, tests workspace, `team verify`, Xvfb, artefactos Linux/Windows 0.1.64+SBOM, GPG, raw/clean install/update y Playwright JET/JETs. Detalle en [docs/RESILIENCIA.md](docs/RESILIENCIA.md) y [docs/releases/0.1.64.md](docs/releases/0.1.64.md).


## 0.1.63 — 2026-12-28

### JET Security: hardening de GitHub Actions, gobernanza con SLA/caducidad e impacto con telemetría OTLP real

- **GitHub Actions supply chain**: análisis de workflows (`/actions/workflows` + contents base64 puro) con reglas deterministas `github.actions_unpinned_action` (Media: tag/rama/sin ref frente a SHA de 40 hex; ignora locales y acciones fijadas), `github.actions_write_all` (Alta: `permissions: write-all`) y `github.actions_pull_request_target` (Media), con evidencia por workflow/línea, límite de 30 workflows/repo y huecos honestos.
- **Gobernanza de hallazgos**: `FindingGovernance` con propietario, SLA por severidad (Crítica 24 h, Alta 72 h, Media 7 d, Baja 30 d), SLA personalizable (`--sla-hours`) y **aceptación temporal de riesgo** (`--accept-hours` 1..720 + motivo obligatorio). Al vencer, `scan`/`expire` reabren el hallazgo, limpian la aceptación y auditan `acceptance_expired`; sin aceptación eterna. CLI `finding <ID>` ampliado; UI muestra propietario/SLA/aceptación y añade modal `Gobernanza…`.
- **Simulación de impacto OTLP local**: el preview de bloqueo Vercel (IP/CIDR) cuenta eventos OTLP de las últimas 24 h dentro del objetivo, devuelve `impact` estructurado y evidencia `impacto_otlp_24h=N_eventos/M_activos`, con advertencia honesta de tráfico no instrumentado/NAT/CDN; Render Postgres advierte que el impacto de tráfico no es medible con OTLP de aplicación.
- **Pruebas/verificación**: fmt, clippy workspace -D warnings, tests workspace (core con workflows base64, gobernanza/caducidad e impacto; app con modal Gobernanza), CLI E2E real actualizado, Xvfb, `team verify`, artefactos Linux/Windows 0.1.63+SBOM, GPG, raw/clean install/update y Playwright JET/JETs. Detalle en [docs/RESILIENCIA.md](docs/RESILIENCIA.md) y [docs/releases/0.1.63.md](docs/releases/0.1.63.md).


## 0.1.62 — 2026-12-27

### JET Security: contención verificable en Render, TTL auditado y ejecución crítica sin fricción

- **Render como proveedor de respuesta real**: `POST /services/{id}/suspend` y `/resume` con preview dry-run, confirmación explícita, read-back (`GET /services/{id}`), idempotencia y rollback; `PATCH /postgres/{id}` para restringir `ipAllowList` eliminando rangos abiertos con `--allow <CIDR>` obligatorios (sin inventar allowlist), conservación de entradas seguras, lectura read-back y `restore-postgres` desde el último recibo verificado. API key Read & write requerida y 403 explícito sin mutar.
- **CLI/UI Render**: `jet security respond suspend-service|resume-service|restrict-postgres|restore-postgres … [--apply]`; modal Render con recurso, allowlist, motivo, TTL, preview, confirmación y resultado; botones en Cobertura y en el hallazgo de Postgres abierto; preview dry-run automático al abrir desde un hallazgo.
- **Paginación Render con cursor**: hasta 500 servicios y 500 Postgres por pasada (5×100) con topes declarados como huecos; hallazgos de Postgres abierto con `postgres_id` y `open_cidrs`.
- **TTL auditado y rollback automático**: `--ttl-minutes N` (1…10080) en `block-ip`, `suspend-service` y `restrict-postgres`; recibos con `ttl_minutes`, `expires_at`, `reverted` y `previous_state`; al vencer se ejecuta `unblock_ip`/`resume_service`/`restore_postgres` con read-back y auditoría encadenada (`ttl_rollback`) antes de cada escaneo o con `jet security expire`; un rollback fallido queda `unverified` visible y se reintenta. Si JET está apagado, la reversión espera al siguiente arranque/escaneo (límite honesto).
- **Política del propietario ampliada**: `protected_assets[]` en `policy.json` con `jet security policy protect-asset|unprotect-asset`; JET nunca suspende ni restringe activos protegidos; `resume-service`/`restore-postgres`/`unblock-ip` nunca se impiden. Contadores visibles en modales.
- **Respuesta crítica**: la UI lanza preview dry-run solo-lectura al abrir contención desde un hallazgo y ejecuta la acción real tras confirmación explícita (`--apply`/botón); avisos de impacto de CIDR amplio, apertura/cierre de allowlist y TTL; el motor determinista de políticas y la confirmación humana siguen siendo el juez final frente a la IA.
- **Pruebas/verificación**: fmt, clippy workspace -D warnings, tests workspace (core 490 incl. Render suspend/resume/allowlist/rollback/política/TTL/paginación; app 365; CLI/E2E), CLI E2E real con Render/TTL/expire y secretos ausentes, Xvfb real, `team verify`, artefactos Linux/Windows firmados, SBOM 0.1.62, raw/clean install/update y Playwright JET/JETs. Detalle en [docs/RESILIENCIA.md](docs/RESILIENCIA.md) y [docs/releases/0.1.62.md](docs/releases/0.1.62.md).


## 0.1.61 — 2026-12-27

### JET Security más implacable: Protobuf, auth logs Supabase, rutas de ataque, auditoría encadenada y política del propietario

- **OTLP/HTTP Protobuf + JSON**: receptor con decodificador Protobuf puro para logs/métricas/trazas (`application/x-protobuf`), límites de profundidad/mensajes/wire types, misma redacción/allowlist/detecciones y respuesta Protobuf válida; `agent-config` y UI pasan a `http/protobuf` (`encoding: proto`) manteniendo JSON.
- **Supabase Auth Logs**: consulta fija y acotada a `GET /v1/projects/{ref}/analytics/endpoints/logs` (`source='auth_logs'`, HTTP 400–499, 10 min, 200 filas) con detección `supabase.auth_failure_burst` (≥5 fallos por IP, Alta) y huecos honestos para permisos/plan/errores/`remote_addr` ausente.
- **Toma de cuenta y señal degradada**: `otlp.auth_success_after_failures` (≥5 fallos + éxito del mismo IP+activo en 10 min → Crítica), `otlp.telemetry_stale` (≥30 min sin eventos OTLP; ≥24 h Alta; se resuelve con señal fresca) y `resilience.provider_unavailable` (escaneo fallido; se resuelve con escaneo correcto). El escaneo del agente OTLP ya no exige token.
- **Rutas de ataque (CTEM)**: nueva pestaña `Rutas`, `jet security paths` y `state.attack_paths`: secreto GitHub → despliegue `deploys_from` (verificado) → Postgres Render abierto (inferido por cuenta) y `leaked_service_key` + RLS Supabase (verificado), con pasos, evidencia y remediación.
- **Sin techos ciegos**: paginación real GitHub hasta 500 repos/100 alertas por repo; Vercel con cursor `until` hasta 500 proyectos y análisis de 200; topes declarados como huecos; frescura y errores en cobertura.
- **Auditoría tamper-evident**: cadena SHA-256 con `prev_hash`/`hash` en `AuditEntry`, verificación `jet security audit --verify` y estado en UI; entradas legacy reportadas sin reescribir; mutaciones fail-closed si la cadena está alterada. Informe con `integrity.payload_sha256` y cadena verificable (`jet security report --verify`).
- **Política del propietario**: `.team/security/policy.json` con `protected_ips` IPv4/IPv6 (IP/CIDR normalizados, validación fail-closed), CLI `jet security policy show|protect|unprotect`; preview/apply rechazan solapes con rangos protegidos; desbloquear nunca se impide; aviso de impacto para CIDR amplios y conteo visible en modal.
- **UI/CLI**: pestaña Rutas, cadena de auditoría en Actividad, nota de política en contención, textos Protobuf/JSON e i18n ES/EN; `status --json` ampliado. Docs `docs/RESILIENCIA.md` y `docs/releases/0.1.61.md` actualizadas con límites honestos y hoja de ruta 2027 (gRPC/TLS/mTLS, eBPF/GenAI/MCP, supply chain SLSA/secretos vivos, respuesta multi-proveedor/TTL, keyring/KMS/sin curl, SLA/firma de informes).


## 0.1.60 — 2026-12-27

### JET Security: resiliencia cibernética autónoma («Connect once. Protect continuously.»)

- **Nueva vista central Seguridad** (`Ctrl/Cmd+5`, rail izquierdo, `Más → Seguridad`, paleta `Abrir Seguridad`): identidad JET (obsidiana neutra, superficies grafito, hairlines, filas editoriales, 44 px), pestañas **Cobertura · Hallazgos · Inventario · Conexiones · Actividad**, estados vacíos/error/carga honestos, i18n ES/EN y teclado/foco completo. Los modales de conexión y respuesta entran en `browser_overlay_active`.
- **Conectar en minutos con validación real**: conectores GitHub, Vercel, Render y Supabase + agente OTLP; la credencial se valida contra la API antes de guardar y un fallo no deja conexión ni vault. Tokens en vault local `0600` fuera del repositorio, nunca en `argv` (`curl --config -`), estado, eventos, auditoría ni logs; permisos amplios y symlinks rechazados.
- **Descubrimiento e inventario normalizado**: repositorios, proyectos, despliegues, servicios, Postgres, proyectos Supabase y hosts/servicios de agente; relaciones **repo → deploy** con correlación (secreto en repo público o desplegado → crítico).
- **Cobertura honesta**: cinco capacidades por proveedor (descubrimiento, supervisión, detección, respuesta, verificación) y huecos explícitos; `403/402/404/429` y truncamientos se reportan como huecos, no como éxito vacío.
- **Detecciones deterministas**: branch protection ausente, secret scanning y Dependabot de GitHub, variables de sistema expuestas y despliegues en error de Vercel, Postgres de Render abierto a `0.0.0.0/0`/`::/0`, advisors de seguridad de Supabase, ráfagas OTLP (≥5 fallos de auth o ≥3 intentos de inyección/traversal por IP+activo en 5 min), con evidencia y remediación.
- **Receptor OTLP/HTTP JSON propio** (`/v1/logs`, `/v1/metrics`, `/v1/traces`): allowlist de atributos, redacción de secretos/emails/PEM/JSON, límite 1 MiB, retención acotada (600 eventos/7 días), loopback por defecto y token obligatorio fuera de loopback; `jet security agent-config` genera la configuración de SDK/Collector (`encoding: json`).
- **Respuesta defensiva real y controlada**: Vercel Firewall con preview dry-run, confirmación explícita (`--apply` o casilla + botón en UI), guardia de IPs (privadas/loopback/reservadas/multicast/IPv4-mapped/`/0` rechazadas), `ip.insert`/`ip.remove` con `hostname: "*"`, verificación read-back sobre `active.ips[]`, idempotencia y rollback `unblock-ip`; auditoría, recibos e informe exportable. Sin auto-respuesta silenciosa, sin hackback y sin prometer bloqueo si el plan/permiso no permite leer el firewall.
- **Integración con el ciclo de desarrollo**: `Crear tarea` en la UI y `jet security task <ID>` convierten un hallazgo en tarea JET (prioridad por severidad, evidencia y remediación, sin duplicados). Mientras JET está abierto se escanea cada 5 minutos si hay proveedores conectados y el receptor OTLP loopback se inicia al abrir Seguridad (se puede detener; errores de puerto visibles).
- **CLI**: `jet security status|connect|disconnect|scan|findings|assets|coverage|events|audit|preview-block|respond|finding|task|report|agent-config|otlp|watch`, con `--json` también en errores y tokens solo por stdin/vault/entorno/sesión existente.
- **Corrección colateral de Extensiones**: las tarjetas con títulos/versiones o metadatos largos (red/entorno) ya no ensanchan el panel lateral; el texto se ajusta/trunca con tooltip y el ancho del panel queda estable.
- **Pruebas y verificación**: tests core con mocks HTTP/OTLP (vault/permisos/symlink, fail-closed, cobertura, relaciones, detecciones, redacción, retención, OTLP servidor, bloqueo/rollback sobre `active.ips[]` oficial, estado corrupto y esquema desconocido), CLI E2E real contra mock local, tests UI y app real Xvfb; `shared headers` de GitHub (`Accept` oficial + versión de API 2022-11-28). Detalle en [docs/RESILIENCIA.md](docs/RESILIENCIA.md).


## 0.1.59 — 2026-12-26

### Flujo diario: paleta de comandos universal, Ahora y recientes persistentes

- **Paleta de comandos universal** (`Ctrl/Cmd+K` fuera de la terminal, `Ctrl/Cmd+Shift+P` en cualquier parte —también con la terminal enfocada— y `Más → Paleta de comandos`): un campo para ejecutar las acciones reales de la app (Nueva tarea, Buscar archivo, vistas, Atención, Chat, Extensiones, Navegador, Revisión, agentes, GitHub, Presupuesto, Ajustes, cambiar de proyecto…), abrir tareas por ID/título/contexto y lanzar lo que toca **Ahora**.
- **«Ahora» contextual**: atención pendiente, agente vivo, sincronización con error y última tarea en curso o seleccionada; solo datos reales del estado actual, sin gamificación ni rachas inventadas.
- **Recientes persistentes** en `.team/local.json` (`recent_commands`, máximo 10): comandos y tareas usados; se guardan al ejecutar y sobreviven al reinicio, acotados al cargar.
- **Búsqueda bilingüe y tolerante**: acciones y tareas a la vez, sin distinguir mayúsculas ni acentos, sinónimos ES/EN (`new task` → `Nueva tarea`) y subsecuencia aproximada; nunca abre vacía; sin coincidencias ofrece `Limpiar búsqueda` y pista de teclado. Atajos visibles por fila, categorías, iconos, contador real y lista desplazable con teclado completo (`↑/↓`, `Enter`, `Esc` limpia/cierra, `Tab` vuelve al campo); el hover no roba la selección inicial hasta mover el ratón. Accesible con `WidgetInfo` por fila.
- **Reserva del navegador**: la paleta y el Quick Open de archivos entran en `browser_overlay_active` para que el Chromium nativo nunca tape overlays egui.
- **Atajos documentados en Ajustes** y en README: `Ctrl/Cmd+K` reserva el kill-line de la terminal; `Ctrl/Cmd+Shift+P` es global.

### Navegador: carga visible, CDP acotado y navegación fail-closed

- **Barra de progreso visible de verdad**: se pinta en una franja fija de 2 px encima del viewport nativo (antes quedaba dentro del rectángulo que tapa la ventana X11 de Chromium y nunca se veía). Los eventos `Page.frameStartedLoading`/`Page.frameStoppedLoading` del frame principal sincronizan la carga tras clics, redirects y formularios.
- **Arranque sin errores fatales**: pulsar Recargar/Detener/Navegar mientras CDP aún conecta ya no muestra «El navegador nativo aún se está iniciando» ni deja Chromium aparcado fuera de pantalla; las acciones esperan o se encolan (`pending_navigate`) y la barra deshabilita controles hasta que CDP responde.
- **CDP sin bloquear el frame**: `CdpClient::try_connect` hace un solo intento con timeout estricto para la UI; `http_get` respeta el timeout (sin alargarlo a 800 ms) y el handshake WebSocket usa el timeout de conexión en lugar de 6 s; los comandos quedan acotados. Se elimina el sondeo `Page.getFrameTree` que congelaba la UI durante navegaciones lentas.
- **Navegación fallida no envenena la URL guardada**: solo se persiste la URL cuando CDP acepta la navegación; `http://` inválido muestra el error real y conserva la última página válida en `session.json`.
- **Reconexión y limpieza**: si el WebSocket CDP falla repetidamente se suelta y se reconecta; al cerrar el panel con una vista de agente activa, su navegador se apaga cuando la sesión efímera termina (antes podía quedar vivo hasta salir de JET). La captura de overlay se limita a un intento cada 300 ms.
- **Fallback de ventana propio más estricto**: `find_own_window` solo acepta la clase exacta `jet` (no `JETBrowser`) si falta `_NET_WM_PID`.

### Extensiones e i18n fail-closed

- **Errores reales del registro**: `ExtensionRegistry::list()` distingue registro inexistente (lista vacía) de errores de lectura (propagados) y de manifiestos ilegibles/inválidos (error con ruta); `remove("publisher/name")` borra por clave directa sin depender de listar el resto. La UI muestra `No se pudieron leer las extensiones instaladas` en vez de un vacío falso.
- **Mensajes traducibles**: errores y avisos del mercado/navegador/extensiones pasan por `tf!`/`tr_display` (incluidos `La búsqueda en línea terminó sin respuesta`, `El extension host terminó sin respuesta`, `{} no disponible`, `1 omitido`, `No se pudo preparar el navegador`, etc.) para que `JET_LANG=en` no deje restos en español; catálogo `i18n/en.tsv` ampliado y probado.

## 0.1.58 — 2026-12-26

### Auditoría de lógica del navegador: carga real, overlays fail-closed y pestañas

- **Carga visible en enlaces y redirects**: el cliente CDP ahora conserva eventos `Page.frameStartedLoading`/`Page.frameStoppedLoading` del frame principal (sin perderlos mientras espera respuestas) y el navegador sincroniza `loading` con ellos; la barra de progreso y el botón Detener aparecen también al pulsar enlaces, no solo al navegar desde la barra.
- **Overlays fail-closed**: si al abrir un menú/popover no hay captura CDP disponible (página cargando o error), Chromium se oculta igualmente con XShape y el overlay egui queda visible y operable; nunca se deja la ventana hija tapando el menú.
- **XShape con fallback cerrado**: si la petición de shape falla, se oculta desmapeando en vez de dejar el navegador encima; al restaurar se recupera el estado visible.
- **Pestaña activa**: pulsar la pestaña ya activa (`Tu navegador`/`Agente`) ya no aparca/restaura ni provoca trabajo innecesario.
- **Pruebas**: `cargo fmt`, `clippy -D warnings`, workspace completo, `team verify`, y verificación real Xvfb de navegación local, persistencia de URL en clic, cambio de pestañas, overlays y limpieza de procesos.

## 0.1.57 — 2026-12-24

### UI de Extensiones pulida, divisorias y Chat como acción secundaria

- **Panel de Extensiones pulido**: tarjetas con borde hairline sutil que se ilumina al hover, icono en tile con borde y contraste cuidado, divisoria interna antes de badges/acciones en tarjetas instaladas y de mercado, línea completa bajo el buscador, divisorias de sección con trazo hasta el borde, separador entre `Instaladas` y `Mercado en línea`, y línea en la vista `Comandos`; el resultado de comando gana borde semántico.
- **Chat fuera de la cabecera**: `Chat` deja de ser botón primario de la barra superior y pasa a `Más → Chat` como acción secundaria; `Ctrl/Cmd+J` sigue abriendo/cerrando el chat y `Esc` lo cierra. La cabecera queda más limpia y se recalcula la reserva del buscador.
- **Navegador sin parpadeo y con sesiones claras**: `Tu navegador` y `Agente · {título}` como pestañas explícitas; cambiar de vista aparca el Chromium saliente en caliente (XShape, sin matar ni recargar) y conserva página/scroll/historial; cerrar el panel ya no mata el navegador. Se corrige la adopción cruzada de ventanas cuando había varios Chromium (filtro estricto por `_NET_WM_PID`), se guarda la URL en cada navegación (clics/redirecciones) ignorando `chrome-error://`/`about:`, y se evita el flash blanco con fondo inicial oscuro. Bootstraps de diagnóstico reasegurados tras navegación.
- **Pruebas y verificación**: test del menú `Más` (9 entradas con `Chat` y sin `Archivos`), tests UI de extensiones/atajos/pestañas `Tu navegador`/`Agente`, guard de URLs internas, app real Xvfb con capturas del panel con divisorias, menú `Más` abriendo el chat, navegador real con clic en enlace persistido al instante, cambio de pestaña conservando ambos procesos y cierre normal sin zombis; workspace completo, `team verify` y release 0.1.57.

## 0.1.56 — 2026-12-24

### Go sin PATH de escritorio, navegador sin cursor falso y UI en inglés

- **Activar `golang.go` al lanzar desde el escritorio**: el extension host descubre el binario `go` aunque no esté en el `PATH` mínimo de la app (`JET_GO_BIN`, `GOROOT/bin`, `PATH`, `$HOME/go/bin`, `$HOME/.local/go/bin`, `$HOME/sdk/go*`, `mise`, `asdf`, `gvm`, `/usr/local/go/bin`, `/usr/lib/go-*/bin`, `snap`, Homebrew y Windows `Program Files`/`LocalAppData`/Scoop/Chocolatey), añade su carpeta al `PATH` del host y fija `GOROOT`. `golang.go` activa con 74 comandos aun con `PATH=/usr/bin:/bin` y Go en `$HOME/.local/go`.
- **Navegador sin cursor falso de la IA**: se elimina la inyección del cursor DOM animado (`__jet-agent-cursor`/`__jetCursor`) que alteraba el documento y provocaba saltos visuales; los gestos `jet ephemeral pointer` siguen siendo eventos CDP reales (`Input.dispatchMouseEvent`/`Input.dispatchKeyEvent`) y el puntero visible es el real del PC. El bootstrap de diagnóstico sigue instalándose sin tocar el DOM y se reasegura al completar la carga si la página navegó mientras se conectaba CDP.
- **Navegador estable**: un gesto `pointer` o una sesión nueva de la IA ya no abre ni cambia el panel del navegador por sorpresa; solo `jet ephemeral browser` (petición explícita) lo abre o enfoca, mientras el aviso indica que la vista está disponible. Se eliminan así los saltos de layout durante el trabajo.
- **Interfaz en inglés completa y selector ES/EN**: se añade `Idioma de la interfaz` en Ajustes (`Automático`/`Español`/`English`) persistido en `.team/local.json` (`language`) y aplicado en caliente; `JET_LANG` mantiene prioridad como override explícito y el locale del sistema sigue funcionando si no hay preferencia. Se completa el catálogo inglés con comandos de extensiones, navegador, ajustes, presupuesto, terminal y avisos (incluidas las cadenas nuevas de 0.1.55).
- **Toolchains sin PATH de escritorio**: la misma búsqueda robusta cubre Node (`JET_NODE_BIN`, `PATH`, nvm, Volta, fnm, mise, asdf, rutas estándar Linux/macOS/Windows) y elige la versión más reciente de SDKs/gestores; `GOROOT` inválido no bloquea el Go encontrado.
- **Pruebas**: detección de Go y Node (unidad + CLI real con `PATH=/usr/bin:/bin` y `$HOME/.local/go`), bootstrap sin cursor falso, panel no auto-abierto por `pointer` pero sí por `browser` explícito, persistencia/aplicación de idioma, app real Xvfb en inglés con `golang.go` (74 comandos, `go.environment.status`), navegador real con `window.__jetCursor` indefinido y `__jetDiag` activo, y workspace completo en verde.

## 0.1.55 — 2026-12-24

### Software propietario y canal sin código fuente

- **Licencia propietaria**: el código de JET es privado y propietario (nueva licencia en `LICENSE`, `LICENSING.md`, `TRADEMARKS.md` y páginas públicas de confianza/landing); se retiran MPL-2.0 y las referencias a open source/Rust en la web pública.
- **Canal sin código fuente ni macOS**: se dejan de publicar tarballs `*-source.tar.gz` y el fallback de compilación en `jet-windows.ps1`; macOS no está soportado. Solo se distribuyen binarios firmados Linux x86_64 y Windows x86_64, SBOM y manifiesto `latest.json` firmado. Documentación de descargas, beta y confianza alineada.

### Extensiones: comandos desde la UI y atajos de flujo diario

- **Vista de comandos inline**: botón `Comandos` en tarjetas VSIX que sustituye el mercado en el panel izquierdo por la lista de comandos de la extensión, reutiliza el buscador superior como filtro y activa el host en segundo plano.
- **Ejecución real sin bloquear la UI**: `Ejecutar` lanza el comando en segundo plano y muestra resultado, mensajes, salida y error real, con `Copiar salida` y scroll automático al resultado; estado de host por tarjeta actualizado.
- **Atajos y navegación**: `Ctrl/Cmd+Shift+E` alterna Extensiones; `Esc` o `Volver a extensiones` sale de la vista de comandos a la lista antes de cerrar el panel, y cerrar el panel limpia la vista de comandos.
- **Pruebas**: tests UI de vista de comandos, filtro, resultado, error, copiar y atajos (`extension_shortcuts_toggle_panel_and_escape_unwinds_commands_first`, `extensions_installed_cards_show_notes_host_result_and_collapse`), workspace completo verde y prueba real bajo Xvfb ejecutando `go.environment.status` y `go.get.package` de `golang.go` con salida visible.

## 0.1.54 — 2026-12-24

### Extensiones: compatibilidad real, packs y rediseño del panel

- **Golang y languageclient**: se añaden las clases/estructuras que faltaban en el shim (`CallHierarchyItem`, `CallHierarchyIncomingCall`/`OutgoingCall`, `TypeHierarchyItem`, `DocumentHighlight`, `LinkedEditingRanges`, `InlayHintLabelPart`, `ColorInformation`, `ColorPresentation`, `DiagnosticRelatedInformation`, `SnippetTextEdit`, `SemanticTokensEdit(s)`, etc.), todos los enums oficiales con sus valores reales y `TestController` completo (`createTestItem`, `createRunProfile`, `createTestRun`, colecciones). `golang.go` 0.60.0 activa con 74 comandos y ejecuta comandos reales (requiere el binario `go` en PATH). Un Proxy de último recurso devuelve una clase segura para símbolos PascalCase futuros y lo registra en logs `[compat]`.
- **ESM real**: las extensiones `type: module`/`.mjs` cargan con `module.register` interceptando `import ... from "vscode"`; resolución de `main` sin extensión como Node (`./out/extension` → `.js`/`.json`/`.node`/`index.js`). Probado con `esbenp.prettier-vscode` (2 comandos) y `dbaeumer.vscode-eslint` (6 comandos).
- **Packs de Open VSX sin romper la instalación**: `extensionPack` es best-effort; si un miembro no está publicado (p. ej. `ms-python.vscode-pylance`, propietario) se omite y queda como aviso visible (`1 omitido` en la tarjeta, `notes` en CLI/JSON), mientras `extensionDependencies` sigue fallando cerrado con mensaje claro. Probado instalando `ms-python.python` 2026.14.0 real y activándolo con 36 comandos.
- **Navegador nativo robusto**: recuperación automática una vez ante un perfil de Chromium corrupto aunque el proceso llegue a crear ventana antes de caerse (aparta el perfil a `profile.recover-*` y relanza con uno limpio); la detección para incrustar prefiere un navegador con ventana y descarta `chrome-headless-shell`/`headless_shell` (si solo hay headless, se descarga Chrome for Testing automáticamente); el ancho máximo del panel derecho usa el ancho real medido del panel de extensiones. Probado en app real con perfil corrupto recuperado y página de Google cargada dentro del panel.
- **Tarjetas de extensiones pulidas**: confirmación destructiva inline (`¿Quitar publisher/name? Se podarán sus integraciones MCP.` con `Cancelar`/`Confirmar quitar`), títulos largos truncados con tooltip, y estado del host persistente por tarjeta.
- **Errores útiles**: si `activate()` rechaza sin motivo se usa el último mensaje de error del host en vez de `undefined`; stack y salida se conservan en JSON.
- **UI/UX del panel de extensiones**: rediseño con ancho estable (388 px por defecto, 300–560), buscador con spinner/limpiar, aviso semántico descartable y acotado que trunca errores largos con tooltip sin desbordar el layout, tarjetas con icono por lenguaje, descripción acotada, pills de estado, estado del host por tarjeta (`Host · N`/`Host con error`), packs omitidos visibles, acciones alineadas, plegado a 3 instaladas con `Ver todas (N instaladas)`, mercado compacto con pills de fuentes y skeletons. Tests de UI para aviso largo, plegado, notas y host.
- **Web**: el canal público JETs permaneció en **0.1.52** (`b95c120`) mientras se validaba esta corrección; **0.1.54** la publica y sustituye a la regresión 0.1.53.

## 0.1.53 — 2026-12-23

### Extension host real para VSIX

- **Host Node incrustado** (`crates/jet-core/assets/vsix-host.js`): carga el `main` de una extensión VSIX instalada (CommonJS y respaldo ESM), intercepta `require("vscode")` con un shim de APIs habituales y la activa en un proceso aislado con timeout (25 s por `activate`/comando, 40 s total).
- **Dependencias y exports reales**: activa `extensionDependencies` en orden con detección de ciclos, permite `vscode.extensions.getExtension(id).activate()` y expone en `.exports` el valor devuelto por `activate()` (contrato oficial de VS Code).
- **Configuración real**: defaults de `contributes.configuration`, settings globales del host y `.vscode/settings.json` con `inspect()` (`defaultValue`/`globalValue`/`workspaceValue`) y `update()` persistente + evento `affectsConfiguration`.
- **Workspace y documentos**: `workspace.fs` real (lectura/escritura/stat/listado/rename/copy con `FileSystemError`), `findFiles` con globs, `openTextDocument`, `showTextDocument`, edición en memoria con `TextEditorEdit`/`applyEdit`, `save()` a disco y eventos de documento; diagnósticos con `getDiagnostics`/`onDidChangeDiagnostics`; `languages.match` con puntuación oficial; `l10n.t` con bundle y argumentos posicionales/nombrados; `Uri`, ediciones, símbolos y stubs adicionales de APIs.
- **Comandos de extensión**: `registerCommand` falla si se duplica el ID, `registerTextEditorCommand` pasa editor + edit builder, lista la unión de `contributes.commands` (extensión y dependencias activas) y comandos registrados, y ejecuta con argumentos JSON devolviendo resultado serializado seguro, mensajes, salida y logs; un comando no registrado falla cerrado con el listado de disponibles.
- **Endurecimiento del host**: grupo de procesos propio en Unix con `SIGKILL` al grupo al agotar el tiempo, lectura de pipes por canales acotados (4 MB stdout / 256 KB stderr), drenaje limitado, límites de salida (256 KB/canal), logs/mensajes/webviews, serialización segura ante ciclos/BigInt, vaciado de stdout antes de salir y `deactivate()` + limpieza de `subscriptions` al terminar.
- **UI**: botón `Activar host` en tarjetas VSIX instaladas que lanza la activación en segundo plano y muestra `Host OK · N comandos`; la descripción del mercado refleja el host incluido.
- **CLI**: `team extensions activate|commands|exec <extensión> [--args JSON] [--workspace RUTA] [--json]` con `stack` en errores JSON.
- **Pruebas reales**: `ms-python/vscode-python-envs` 1.46.0 (37 comandos, activado desde la app real con Xvfb + clic XTest y por CLI ejecutando `python-envs.viewLogs`) y `DeepEcon/stata-mcp` 0.5.3 (11 comandos, `showOutput`/`detectStataPath`); tests unitarios con VSIX sintético (dependencias, exports, config, l10n, fs, diagnósticos, webviews, timeouts síncrono/asíncrono).
- **Límite honesto**: subconjunto de la API de VS Code, no el extension host completo; requiere Node 18+ (`PATH` o `JET_NODE_BIN`); APIs no implementadas fallan con el error real y `openExternal` no abre aplicaciones en el host headless.

## 0.1.52 — 2026-12-23

### Graphy, interacciones y microanimaciones

- **Graphy instalable de un clic**: el catálogo JETs declara `cargo` para `rosshhun/graphy` (`graphy@1.0.0 --no-default-features`); JET ejecuta `cargo install` en segundo plano con límite de 900 s, guarda el binario en el runtime de la extensión y reescribe el comando MCP a ruta absoluta. Probado con instalación real y `initialize` MCP de `graphy serve --watch .`; `team connect` lo registra como `jet-ext-rosshhun-graphy`.
- **Microanimaciones**: transición suave de superficie al pasar el ratón por las tarjetas de extensiones y spinner animado en la carga/búsqueda del mercado.
- **CLI/UI**: etiqueta `JETs · cargo` para entradas instaladas desde crates.io y JSON de búsqueda con `kind: cargo`.

## 0.1.51 — 2026-12-23

### Navegador: tarjetas por encima y sin parpadeo

- **Overlays sobre el navegador**: menús (`Más`, `Equipo`, sesiones, agentes), chat, popovers y modales se pintan por encima del navegador nativo; las tarjetas egui ya no quedan tapadas por la ventana X11 de Chromium.
- **Sin parpadeo**: al abrir un overlay se congela un frame real de la página capturado por CDP y se pinta en el viewport; solo entonces se desmapea Chromium. Al cerrar se conserva el frame hasta remapear la ventana, sin hueco negro ni salto visual.
- **Rail original**: se mantiene la línea divisoria de siempre; iconos blancos/gris neutro sin puntos ni líneas de indicador.

El resto de novedades de la serie 0.1.50 (VSIX Open VSX/GitHub, Graphy/OpenUI, runtime MCP, enjambre) sigue incluido.

## 0.1.50 — 2026-12-23

### Extensiones VSIX (Open VSX)

- **Mercado Open VSX**: búsqueda en vivo en `open-vsx.org` (incluye populares con búsqueda vacía) junto a JETs y el registro MCP; tarjetas con origen `Open VSX · VSIX`.
- **Instalación VSIX automatizada**: descarga del `.vsix` real por https, verificación SHA-256 con el checksum publicado por Open VSX, extracción segura (sin traversal ni symlinks), validación de `extension/package.json`, guardado del `.vsix` y del árbol extraído, y resolución automática de `extensionDependencies`/`extensionPack` desde Open VSX con límites y detección de ciclos.
- **Límite honesto**: el `.vsix` se instala y verifica, pero la ejecución de código VS Code requiere un extension host (fase siguiente); la UI lo indica.
- **UI sobria**: tarjetas y buscador sin bordes ni líneas decorativas, metadatos como texto plano, botones tonales/ghost (`Instalar`, `Quitar`, `Reintentar`) en vez de píldoras blancas llamativas.
- **Navegador estable para IA y usuario**: Chromium nace fuera de pantalla hasta ser reparentado (sin parpadeo), la app sondea sesiones efímeras aunque esté inactiva para que la IA abra frontends/web locales automáticamente, y se eliminan líneas decorativas de la barra.
- **GitHub open source**: fuente `github:owner/repo` que instala el `.vsix` del último release verificando el `digest` SHA-256 de la API de GitHub; probado con `VSCodeVim/Vim`. Graphy (`rosshhun/graphy`) añadido al catálogo JETs como MCP (`graphy serve --watch .`) y receta de OpenUI (web local en el navegador interno).
- **Iconos sobrios**: se conserva la línea divisoria original del rail; se eliminan los indicadores de puntos de los iconos y el color de acento (blanco/gris neutro).
- **Extensiones MCP conectadas al runtime**: al conectar el proyecto o instalar/eliminar una extensión, las MCP instaladas se registran automáticamente en `.mcp.json`, `opencode.json`, Cursor, Gemini, Devin, Codex y VS Code/Copilot con nombre `jet-ext-*`, rutas de artefacto absolutas y poda al desinstalar.
- **Enjambre de agentes**: acción «Lanzar enjambre» en el menú Agentes que toma hasta 3 tareas abiertas propias priorizadas y lanza agentes de IA en paralelo en sus worktrees.

## 0.1.49 — 2026-12-22

### Navegador nativo en el panel derecho

- **Navegador Chromium real** en el panel derecho redimensionable (tarado a sangre, sin cortes): barra nativa mínima con atrás, adelante, recargar, buscador/dirección y cerrar; sin pies, chips ni texto decorativo. Se elimina el nombre «Vista efímera» de la interfaz: ahora es **Navegador** en rail, menú y panel.
- **Buscador Google para la persona y para la IA**: el texto que no es una URL se busca en `https://www.google.com/search?q=…`; dominios, hosts locales y rutas se navegan directamente. Al enfocar el campo se selecciona todo (como Chrome). `Ctrl/Cmd+L` enfoca el buscador y `Ctrl/Cmd+R` recarga.
- **Sesión persistente**: perfil, cookies e última URL viven en `$XDG_DATA_HOME/jet/browser/navegador` (o `JET_BROWSER_HOME`) y se reanudan al abrir. Las sesiones efímeras de agentes se siguen mostrando y controlando por CDP en el mismo navegador; el reparentado X11 se recalcula al redimensionar.
- **Navegador listo sin instalar nada**: detección ampliada (PATH, rutas estándar de Chrome/Chromium/Edge/Brave en Linux/Windows/macOS y cachés de Playwright/Puppeteer) y descarga automática de **Chrome for Testing** desde la API oficial de Google (`last-known-good-versions-with-downloads.json`) en segundo plano si no hay ninguno, con `jet browser install` usando la misma ruta.
- **Barra de dirección pulida**: selección total fiable al hacer clic o con `Ctrl/Cmd+L` (escribir reemplaza la URL en vez de insertarse en medio), candado en https, URL `http://` para localhost/IP privada/`.local`, botón recargar/detener, barra de progreso animada y estado de carga real por `document.readyState`, `Esc` cierra el panel y los errores muestran **Reintentar**.
- **Robustez**: limpieza de `SingletonLock` huérfanos, recuperación automática una vez de perfiles corruptos y persistencia de la URL al navegar y al salir.

### Mercado de extensiones online en sidebar izquierdo

- **Vista lateral izquierda estilo VS Code** (rail + sidebar redimensionable), no modal ni panel derecho: cabecera Extensiones con actualizar/cerrar, buscador fijo, secciones **Instaladas** y **Mercado** con tarjetas, permisos declarados y estados vacío/carga/error. El panel puede convivir abierto con el navegador de la derecha.
- **Búsqueda en vivo en internet (no catálogo local)**: al escribir se consultan por https el índice curado de JETs (`raw.githubusercontent.com/ekbfjefbfb/JETs/main/extensions/index.json`) y el **Registro oficial de servidores MCP** (`registry.modelcontextprotocol.io/v0.1/servers?search=…&version=latest`, desde 3 letras), en segundo plano y con debounce. Cada tarjeta marca su origen (`JETs` o `MCP Registry`) y las fuentes con error se muestran sin ocultar a la otra. `JET_EXTENSIONS_INDEX_URL` permite otro espejo; `JET_EXTENSIONS_INDEX`/`--index` quedan solo como override explícito de CLI para desarrollo/air-gapped.
- **Instalación fail-closed**: las entradas de JETs descargan su artefacto https y verifican SHA-256 obligatorio; las del registro MCP consultan los metadatos npm oficiales, descargan el tarball de `registry.npmjs.org`, verifican su integridad **SHA-512** (y `shasum` SHA-1 si existe), guardan el SHA-256 y solo entonces escriben el manifiesto con `npx --yes paquete@versión` y las variables de entorno requeridas. Los paquetes con argumentos obligatorios o no-npm se omiten en vez de ofrecer un botón roto. Se puede quitar una extensión instalada y `team extensions search|install` usa la misma búsqueda/resolución online.
- **Catálogo inicial publicado en JETs**: `jet/clock`, `jet/system-info` y `jet/git-info`, servidores MCP stdio reales en Node.js sin dependencias.

### Landing, documentación y verificación

- Landing y documentación actualizadas a 0.1.49, incluida la página de equipos con solicitud de acceso y la disponibilidad de Presupuesto.
- Documentación técnica nueva: `docs/NAVEGADOR.md` (decisión Chromium+CDP frente a CEF) y `docs/EXTENSIONES.md` (índice, permisos, SHA-256 y referencias Open VSX).
- Release local Linux y Windows (build Windows cross-compilada, sin Authenticode, pendiente de prueba nativa) en `release-0.1.49/publish/`, tag firmado `v0.1.49`.

## 0.1.48 — 2026-12-22

### Núcleo verificable y seguro (Fase 2)

- **Evidencia firmada:** cada verificación queda encadenada con `prev_hash`, SHA-256 canónico y firma Ed25519; se verifica offline con `team evidence verify` y `scripts/verify-evidence.py` + OpenSSL. Clave en el keyring del sistema (Linux `secret-service`) con respaldo 0600.
- **WAL primero y crash-safe:** `control.db` (schema 2) guarda el snapshot en la misma transacción que el WAL; `reconcile_wal` reaplica tras un crash y se probó con 24 `SIGKILL` y puntos de fallo inyectados.
- **Merge determinista con HLC:** sin reloj de pared, rol sin escalada por empate, `project_id` estricto con migración explícita e historial encadenado por hash. Leyes verificadas con proptest y fuzzing real (`cargo-fuzz` sobre `decode_state` y `update_manifest`).

### App local: accesibilidad, rendimiento y notificaciones (Fase 4, Linux)

- **Benchmarks publicados y reproducibles** en `docs/BENCHMARKS.md` y `docs/benchmarks/latest.json` (`scripts/bench-native.sh`): arranque en frío 106,86 ms, trabajo de UI por frame p95 0,84 ms, RSS en reposo 156,30 MB, 1 frame en 5 s de reposo y 3,18 % de CPU idle en OpenGL software (Xvfb/llvmpipe, i3-1215U). El script falla si se incumple cualquier presupuesto.
- **Repintado bajo demanda:** se elimina el sondeo periódico de la UI y el repintado permanente con la terminal colapsada; el worker de presupuesto solo despierta la app cuando hay avisos. Espera de PTY acotada a 500 ms tras `SIGKILL` y barrera anti-pánico por frame.
- **Accesibilidad real:** `jet_core::a11y` compartido y `theme::reduce_motion` con caché TTL 5 s y lectura Linux/Windows/macOS; contraste y targets ≥44 pt medidos; tarjeta contextual del terminal con iconos ProIcons, textos claros, `widget_info` y acciones Copiar/Pegar/Seleccionar/Limpiar. QA con Orca/AT-SPI real superado.
- **Notificaciones nativas:** `notify-send`/`org.freedesktop.Notifications` en Linux y toast WinRT en Windows, desacoplado de la UI, sin contenido sensible y con opt-out `JET_NOTIFICATIONS=0`. Prueba gráfica real con el daemon `dunst` del sistema verificada (payload D-Bus, geometría y captura).

### MCP y toolbox (Fase 3)

- `destructiveHint=true` en las herramientas con acciones destructivas o irreversibles (`jet_archive_task`, `jet_github`, `jet_set_role`, `jet_complete_task`, `jet_chat`, `jet_budget`, `jet_ephemeral`, `jet_attention`).
- `budget::guard` en el dispatch central de MCP: con presupuesto cortado o parada de emergencia las herramientas que lanzan trabajo, red o procesos devuelven error estructurado sin ejecutar; las consultas y `jet_budget` (`resume`/`stop`) siguen disponibles para recuperar.
- Endurecimiento previo en la misma línea: scopes `read`/`write`/`admin` con tokens de cliente guardados como hash, toolbox sin traversal ni symlinks fuera del árbol, CDP y servidor efímero solo en loopback con permisos privados, SSRF con rangos reservados bloqueados y clave de Brave fuera de `argv`.

### Plataforma, empaquetado y release

- Bump del workspace a **0.1.48**. Release local firmado con GPG en `release-0.1.48/publish/`: binarios Linux (`tar.gz`, `.deb`, AppImage), binarios Windows cross-compilados (`jet.exe` GUI y `team.exe` consola, ZIP e instaladores), fuente, SBOM CycloneDX, `latest.json` y `SHA256SUMS` con firmas `.asc`.
- Icono de Windows embebido con `windres` en targets GNU (`*-windows-gnu`), manteniendo `llvm-rc` para MSVC.
- Incluye las mejoras de la landing de la misma fecha (página de confianza, acento verde, vídeo de cierre).
- **Límites honestos:** los binarios Windows están cross-compilados y firmados en el manifiesto, pero no se han ejecutado en una máquina Windows real ni llevan Authenticode; macOS no tiene binario precompilado; Narrator y VoiceOver siguen pendientes de validación nativa. El release está generado en local y **no publicado aún** en JETs/GitHub ni en la landing.

## 0.1.47 — 2026-12-22

### Bienvenida restaurada: cielo estrellado y botón en píldora

- Se restaura íntegra la bienvenida original (`crates/jet-app/src/welcome.rs`): cielo espacial
  monocromo de 340 estrellas deterministas con parpadeo, flotación y parallax suave (estático con
  `JET_REDUCE_MOTION`), CTA perla en **píldora redonda de 52 px** con icono de carpeta, hover/press
  nativos y píldora tonal secundaria, con la copia y atajos originales. Se revierte el fondo plano
  y el botón cuadrado introducidos en 0.1.46.
- **Panel lateral vacío en GNOME Wayland corregido:** la app elige el backend X11 de winit
  cuando existe `DISPLAY` (X11 o XWayland) y restaurar `WAYLAND_DISPLAY`/`WAYLAND_SOCKET` en los
  procesos hijos una vez creada la ventana. Así la ventana de JET existe en X11/XWayland y el
  Chromium nativo (`--ozone-platform=x11`) puede reparentarse dentro de ella; en Wayland puro sin
  `DISPLAY` el panel muestra un error claro en vez de quedar vacío. `JET_FORCE_WAYLAND=1` permite
  saltarse el forzado para depurar.
- El resto de 0.1.46 se mantiene: navegador Chromium nativo en el panel lateral con CDP real,
  gestos y cursor, snapshot del mismo navegador, estado `live`, fail-closed en presupuesto,
  duplicados archivados rechazados y `:free` explícito. Cambio solo de la app local: no se toca la
  landing ni se publica en JETs; Windows sigue en 0.1.43.

## 0.1.46 — 2026-12-22

### Navegador Chromium nativo dentro del panel lateral (Linux)

- **Una sola superficie real:** `jet ephemeral browser` / `jet_ephemeral
  {action:"browser"}` ya no abre una ventana ni una pestaña externa: JET lanza
  un Chromium real con `--app=<url> --remote-debugging-port=<libre>
  --class=JETBrowser` y reparenta su ventana X11 dentro de la ventana de la app
  (`x11rb`) sobre el viewport del panel lateral. El usuario hace clic y escribe
  directamente en la página; no hay PNG vivo, dots, extensión Chrome ni
  segunda ventana. Se retira la extensión Chrome embebida y su flujo.
- **Selector de ventana robusto:** Chromium 133 crea ventanas auxiliares
  llamadas «chrome» además de la ventana real de la app; el selector exige
  ventana visible (`IsViewable`), PID del navegador y prioriza el título real
  de la página frente al cascarón auxiliar.
- **CDP propio sin dependencias nuevas:** `CdpClient` habla WebSocket RFC 6455
  sobre TCP local (`/json/list`, handshake con `Content-Length` y timeout),
  con `Runtime.evaluate`, `Input.dispatchMouseEvent`,
  `Input.dispatchKeyEvent`, `Page.navigate`, `Page.reload`,
  `Page.getNavigationHistory`/`navigateToHistoryEntry` y
  `Page.captureScreenshot`.
- **Mismo navegador para persona e IA:** `jet ephemeral pointer` /
  `jet_ephemeral {action:"pointer"}` inyecta gestos reales (`move`, `hover`,
  `click`, `drag` con `--to-x/--to-y`, `scroll` con `--scroll-y` —negativo
  aceptado— y `type` con `--text`, tecleo carácter a carácter). El cursor del
  agente se dibuja dentro de la página con `requestAnimationFrame` y easing
  (60 fps, pulso sincronizado con el clic real) y se reinstala solo tras
  recargar o navegar (`Page.addScriptToEvaluateOnNewDocument` + recolocación
  periódica). Cada gesto espera el siguiente frame como ack y devuelve
  `pointer_delivered: true` junto a un estado `live` fresco: URL, título,
  scroll, elemento activo y `diagnostics` (errores JS, errores de consola,
  peticiones fallidas y externas).
- **Estado continuo, no fotos ciegas:** la app publica `.live.json` de forma
  atómica cada ~260 ms y `session_view` lo expone; el agente decide con deltas
  reales sin pedir una captura en cada paso.
- **Evidencia del mismo navegador:** `jet ephemeral snapshot` captura
  `preview.png` por CDP del Chromium embebido vivo (852×638 en la prueba real);
  solo cae a un headless de respaldo si no hay navegador nativo. `serve` ya no
  lanza un headless para la miniatura inicial.
- **Un Chromium caliente por sesión:** barra superior nativa con ProIcons
  (atrás, adelante, recargar) y campo de dirección con Enter; navegar, recargar
  e historial no matan el proceso. Ocultar el panel desmapea la ventana y
  reabrirlo la vuelve a mapear conservando el mismo PID, CDP, página y cursor.
  Morir la app o cerrar la sesión mata y entierra el grupo de procesos; prueba
  real de 10 ciclos lanzar→CDP→detener con 0 procesos vivos y 0 zombis.
- **Bienvenida de producto, no maqueta:** el CTA principal pasa de píldora de
  52 px con sombra de marketing a botón nativo perla de 44 px, radio 10, icono
  de carpeta ProIcons, elevación discreta de 1 px, filo superior sutil, hover y
  press con hundimiento de 1 px, foco visible y `Elegir carpeta…`; el
  secundario `Elegir otra carpeta…` es tonal con radio 10 y hairline. Se
  elimina el cielo de 340 estrellas/puntos y el parallax: fondo grafito sobrio
  con degradado y dos halos suaves estáticos. Copia más corta, sin tooltip
  redundante.
- **P0 de honestidad:** `create_task` y `edit_task` rechazan duplicados
  exactos incluso contra tareas archivadas (indican el ID y el estado); los
  modelos `:free` explícitos se registran como `$0.00` con fuente `free-model`
  mientras un desconocido sigue `priced: false`; los hooks de presupuesto son
  fail-closed (el plugin de OpenCode y `budget hook` deniegan con motivo si el
  binario falla, falta el proyecto o la respuesta es inválida; `record` ya no
  fabrica un `allowed: true`); el perfil Node ejecuta `npm run lint` y
  `npm test` reales (sin `--if-present`), Playwright MCP usa `--isolated` y
  `verify` sin perfil devuelve `not_applicable`/`skipped` en vez de verde.
- **Documentación y skill:** `ephemeral-runtime` en `.team`, `.opencode`,
  `.claude` y `agent.rs` enseña el flujo nativo (sin Playwright ni ventana
  externa en efímero), `docs/ui-ux.md` y README describen el panel real y la
  nueva bienvenida. Release Linux; Windows sigue en 0.1.43 por
  `VERSION-windows`.

## 0.1.45 — 2026-12-21

### Cajas de agente: OpenCode y los CLIs vuelven a arrancar dentro de bubblewrap

- **Causa raíz reproducida:** las sesiones de agente lanzadas por JET en un
  worktree morían al instante dentro de la caja con
  `PlatformError: Unknown: FileSystem.open (~/.local/share/opencode/log/opencode.log)`
  y, tras permitir ese directorio, con
  `mkdir (~/.local/state/opencode/locks/…)`: el `HOME` estaba montado en solo
  lectura y los CLIs necesitan escribir logs, bases de sesión, auth y locks.
- **Bindings explícitos de estado:** la caja monta de escritura solo las rutas
  de estado existentes de los agentes soportados —`~/.local/share/opencode`
  (o `$XDG_DATA_HOME/opencode`), `~/.claude`, `~/.claude.json`, `~/.codex`,
  `~/.gemini`, `~/.cursor` y `~/.local/state/claude`—. `.ssh`, `.bashrc`,
  `~/.config/opencode` y el resto de `$HOME` siguen en solo lectura; los
  worktrees hermanos continúan ocultos con `tmpfs`.
- **Estado aislado por caja:** `XDG_STATE_HOME` apunta a
  `.team/agent_boxes/<ID>/state` (se crea y limpia en cada arranque), por lo
  que los locks y PTY de OpenCode no se comparten entre cajas.
- **Pruebas:** test puro de bindings permitidos/prohibidos, test real con
  `bwrap` que escribe estado de OpenCode/Claude mientras `.bashrc` sigue en
  solo lectura, y arranque real de la TUI de OpenCode dentro de la caja sin
  `PlatformError` ni `EROFS`. `docs/AGENT-BOXES.md` actualizado.
- **Verificación:** 791 tests verdes / 7 ignorados; fmt y clippy workspace
  `-D warnings` limpios. Release Linux 0.1.45; Windows sigue en 0.1.43.

## 0.1.44 — 2026-12-21

### Vista efímera con icono y ratón visible del agente

- **Icono de Vista efímera**: ojo lineal en el rail izquierdo (segundo botón,
  hit 44 px, indicador activo y tooltip con estado de sesión) y en el ítem
  `Vista efímera` del menú `Más`, mapeado en `draw_menu_icon`.
- **Ratón humano para la IA**: el agente controla el ratón y el teclado reales
  de la vista con Playwright MCP (`browser_click`, `browser_type`,
  `browser_press_key`, `browser_hover`, `browser_drag`, `browser_select_option`,
  `browser_fill_form`) y publica cada gesto con `jet ephemeral pointer <id>
  --x --y --gesture move|click|drag|scroll|type|hover` o `jet_ephemeral
  {action: "pointer"}`. El manifiesto guarda `pointer` normalizado y el panel
  lateral anima el cursor entre posiciones (240 ms), con pulso al hacer clic,
  arrastrar o escribir, sin texto ni etiquetas superpuestas sobre la captura.
- **Panel más vivo**: el panel se abre solo cuando el agente mueve el ratón
  sobre una sesión activa, refresca el manifiesto cada 120 ms y dibuja el
  rectángulo de foco sin rótulo para que la interfaz hable por sí sola.
- **Skill `ephemeral-runtime`**: instruye a mover el cursor con `pointer` antes
  y después de cada gesto real, guardar `preview.png` y verificar con snapshot,
  consola y red; `openui` se mantiene.
- **Vista efímera inmersiva**: el panel lateral es ahora un navegador interno
  sin lista de archivos, URL, pie explicativo, texto superpuesto ni botón de
  abrir fuera; muestra la captura real del navegador a gran tamaño, el foco y
  el ratón animado del agente, con acciones mínimas Exportar .zip y Cerrar y
  limpiar. Ocupa hasta 760 px y respeta `Esc` y el foco. El agente mueve el
  cursor con `jet ephemeral pointer` y puede pedir `snapshot` (Chromium real)
  para actualizar `preview.png`; `serve` intenta la primera captura automática.
- **Bordes más honestos**: `jet_verify` sin perfil ya no devuelve `passed: true`
  (marca `skipped`, `verified: false`, `passed: false` e `isError`); el cierre
  y la auditoría exigen commit cuando la tarea declara archivos o rama, y
  reportan `commit-no-verificable` si no hay repositorio Git. `jet list --all`
  y `jet_list_tasks {scope: "all"}` incluyen activas y completadas no
  archivadas; las mutaciones sin remoto informan `sync: "local_only"`;
  `jet_context` devuelve el contexto completo también en `structuredContent`;
  `jet_web search` consulta las fuentes en paralelo y ordena por relevancia
  exacta; `jet ephemeral list` y `session_view` exponen SHA-256,
  `preview_stale` y `export_drift`.
- **Entradas duras en el servidor**: `create_task` y `edit_task` rechazan
  duplicados exactos de título+contexto; `files` debe existir (también fuera de
  Git) y `new_paths` se valida contra rutas absolutas o `..`, se rechaza si ya
  existe y se persiste en `Task.new_paths` (visible en `get_task`). Las
  decisiones `attention resolve` inexistentes devuelven error; `jet_chat`
  limita a 2000 caracteres, rechaza mensaje vacío y permite borrar con
  `jet chat --delete <ID>` / `jet_chat {delete}` (autor o Jefe).
- **Verificación sin verde fabricado**: `verify` exige commit no vacío y el
  manifiesto del perfil (`Cargo.toml`, `package.json`, `pyproject.toml`…);
  `node` ejecuta `npm run lint` real sin `--if-present`; la salida incluye
  `status: verified|failed|not_applicable`; `--staged` + `--task` se rechaza
  antes de detectar perfil. `jet_audit` marca `cierre-sin-verificacion` y
  `commit-no-verificable` en proyectos sin Git.
- **Presupuesto con dientes**: `check` valida que la tarea exista (error si
  no); límites duros de tokens por tarea y mes (`jet budget policy
  --task-tokens`, `--monthly-tokens`) que cortan aunque el modelo no tenga
  precio; la foto separa `today_input_tokens`, `today_output_tokens`,
  `today_cache_read_tokens` y `today_cache_write_tokens`; `budget.db` se crea
  con permisos 0600 y archivar limpia el límite excepcional huérfano.
- **Navegador interno con extensión Chrome (Linux)**: `jet ephemeral browser
  <id>` / `jet_ephemeral {action: "browser"}` escribe la extensión Chrome
  embebida en `.jet-browser/` de la sesión temporal y abre Chromium real en
  modo app con iframe real, barra de dirección/búsqueda, atrás y recarga; sin
  PNG ni ventana del navegador del sistema. Acepta `localhost:puerto`, IPv4 y
  rutas relativas (no confunde `localhost:45881` con un esquema), muestra el
  título de la sesión en la ventana y ofrece Ctrl+L / Ctrl+R / Alt+←. La
  paleta coincide con la app. `serve` captura `preview.png` automáticamente
  con Chromium real (corregido el temporal `.png` y la preferencia por
  Chromium completo sobre headless-shell).
- **Protocolo honesto sin falsos positivos históricos**: `cierre-sin-verificacion`
  se exige a las tareas estrictas (`--evidence`); las tareas nuevas
  (`protocol: 2`) exigen además pruebas y commit cuando declaran solo rama, y
  las históricas se juzgan con las reglas vigentes cuando se cerraron. Así la
  puerta no bloquea commits por 225 tareas anteriores a 0.1.44, pero un cierre
  nuevo sin evidencia sigue siendo error.
- **Navegador aislado y doctor**: Playwright MCP se registra con `--isolated`
  (contexto por agente/tarea) y `connect` migra entradas JET existentes;
  `jet_doctor` comprueba Chromium/Playwright y `jet_doctor` MCP expone
  `browser.available` y avisa si falta.
- **Verificación**: 789 tests verdes / 7 ignorados; fmt y clippy workspace
  `-D warnings` limpios.
- **Release Linux 0.1.44**: los binarios Linux (`.AppImage`, `.deb`, `.tar.gz`),
  el instalador `.sh`, la fuente y el SBOM son 0.1.44; Windows permanece en la
  última build publicada 0.1.43 (la landing usa
  `data-windows-version="0.1.43"` y `jet-windows.ps1`/`.bat` fijan esa
  versión). `jet update` consulta primero `downloads/VERSION-windows` en
  Windows para no ofrecer una actualización que aún no existe.

## 0.1.43 — 2026-12-21

### Flujo de Presupuesto sin saltos y Tablero/Registro más ligeros

- **Volver al detalle de origen**: al abrir Presupuesto desde la tarjeta del detalle o desde `Más`
  con el detalle abierto y cerrarlo (X, `Esc`, fondo o `Cerrar`), la app vuelve al mismo detalle con
  su tarea, scroll y nota a medio escribir intactos. Si el modal se abrió desde `Más` sin detalle,
  se queda en el tablero.
- **Errores de lectura sin bucle**: si `snapshot_for` falla, el modal se cierra, conserva el
  borrador, devuelve al detalle de origen y muestra un único toast de error en vez de quedarse
  atrapado notificando en cada frame.
- **Atajo de modelo claro**: cuando el atajo de una hora ya está activo, la banda de corte muestra
  su caducidad (`hasta HH:MM UTC`), el botón `Seguir con …` queda deshabilitado y explica por qué;
  ya no duplica decisiones ni registros. El tope mensual duro conserva su motivo propio.
- **Tablero más escaneable**: las filas `En curso` dejan de repetir el último avance en una segunda
  línea truncada; solo `Bloqueada` muestra su motivo, porque es una acción pendiente. El resto
  queda en una línea de 52 px; las notas siguen en el detalle y el tooltip.
- **Registro por tandas**: ventana inicial de 80 eventos recientes y `Cargar más eventos` en
  bloques de 200; hora en `FAINT`, autor en `DIM` y mensaje en texto principal para que el mensaje
  domine y el resto acompañe.
- **Evidencia web**: NN/g *Minimize Cognitive Load to Maximize Usability*, *Progressive
  Disclosure*, *10 Usability Heuristics* y *Memory Recognition and Recall* (consultadas
  2026-12-21), citadas en `docs/ui-ux.md`.
- **Verificación**: 781 tests verdes / 7 ignorados; fmt y clippy `-D warnings` limpios.
- **Cabecera estilo Vercel (solo app)**: hairline inferior de 1 px en la barra superior de la app,
  sin marcos ni sombras; la landing no cambia.
- **Auditoría de agentes JET**: `jet doctor` 28/28 en verde; skills `jet-team`, `jet-relentless`,
  `jet-web`, `jet-security` y `openui` instaladas en proyecto y global (OpenCode, Claude Code,
  Codex/`.agents`); Playwright MCP registrado junto a `jet` en OpenCode, Claude Code, Cursor,
  Gemini, Codex, Copilot/VS Code y Devin; `jet browser install` disponible.
- **Cinco skills nuevos para agentes implacables**: `jet-devil-advocate` (interroga la idea y obliga
  a elegir camino antes de escribir código), `jet-visual-clone` (clonado visual por ingeniería
  inversa con captura contra captura en navegador), `jet-empathy-audit` (deuda de empatía y
  accesibilidad real con teclado, lector, 3G y pantallas diminutas), `jet-friction-hunter`
  (reseñas 1–2★ de competidores → tickets propios) y `jet-living-tutorial` (guía viva tras cada
  función compleja con el porqué del historial Git y ejemplos ejecutables).
- **Skill `ephemeral-runtime` (Código Efímero / Just-in-Time)**: genera vistas, informes, cruces y
  scripts ad-hoc solo en `/tmp/ephemeral-session/<id>` sin contaminar el repo; consulta el esquema
  en vivo en solo lectura (`SELECT` y transacción read-only), valida estáticamente (tipos/AST,
  allowlist SQL, CSP), sirve en `127.0.0.1` y abre el resultado en navegador real con Playwright
  MCP (snapshot, interacción, consola, red y captura); limpia al cerrar y solo promueve a PR con
  tests si el usuario lo pide explícitamente. `openui` se conserva como skill de UI generativa.
- **Motor efímero nativo y panel lateral**: CLI `jet ephemeral init|serve|list|open|focus|export|close|clean`,
  MCP `jet_ephemeral` (31 herramientas) y panel lateral no modal `Más → Vista efímera` que se abre
  solo cuando un agente sirve una sesión nueva. Muestra `preview.png`, los archivos temporales y la
  señal «El agente está mirando: …» con el rectángulo de foco normalizado sobre la captura; botones
  Abrir en navegador, Exportar .zip y Cerrar y limpiar. El servidor estático propio sirve solo
  `127.0.0.1` con CSP estricta, bloquea traversal y métodos de escritura; la exportación ZIP/carpeta
  sale fuera del repo y la limpieza mata el grupo de procesos y borra la sesión temporal.
- **Evidencia web de `ephemeral-runtime`**: MDN `<iframe>` sandbox y `Content-Security-Policy`,
  PostgreSQL `SET TRANSACTION`, WebContainers Introduction y E2B Docs (consultadas 2026-12-21),
  citadas en `docs/ui-ux.md`.

## 0.1.42 — 2026-12-21

### Presupuesto a prueba de producción: teclado, borradores y snapshot cacheado

- **Rendimiento real**: detalle y modal comparten una foto de Presupuesto cacheada 500 ms por
  proyecto·tarea·agente; el hover, los cambios de pestaña y las microanimaciones ya no abren SQLite
  en cada frame. Cualquier acción que cambia política, límite, modelo o emergencia invalida la
  caché propia y la del detalle para refrescar en el siguiente frame; también caduca al cambiar
  de proyecto, tarea o agente.
- **Tarjeta accesible por teclado**: sigue el foco `Tab` con anillo neutro, se activa con `Enter`
  o `Espacio` y muestra su popover también al recibir foco, sin depender del ratón. Hover, foco y
  pulsado animan la misma superficie.
- **Borradores de política**: los cambios sin guardar en Políticas sobreviven a cerrar el modal,
  `Esc`, abrir otro modal, cambiar de proyecto y salir de la app; se guardan en
  `.team/drafts.json` sin errores/avisos transitorios y se restauran en la pestaña `Políticas` al
  reabrir. Los formularios idénticos a la política vigente no generan borrador y guardar con éxito
  limpia el borrador anterior en disco.
- **Acciones más claras**: el botón de cambiar de modelo deshabilitado por tope mensual explica el
  motivo; guardar/resetear/exportar se mantienen en el pie fijo y la invalidación de caché ya cubre
  subir límite, cambio de modelo y emergencia.
- **Pruebas añadidas**: caché reutilizada/invalidada y aislada por proyecto/tarea/agente, motor de
  animación con tiempo real y delta acotado tras inactividad, borradores (sucio/limpio, no
  transitorios, ida y vuelta a disco y restauración en app nueva). Total 772 tests verdes / 7
  ignorados; fmt y clippy `-D warnings` limpios. Verificado en Xvfb: foco de teclado con anillo +
  popover, apertura con Enter, edición de política, cierre con `Esc`, reapertura con borrador
  restaurado, guardado y reset con pie fijo.

## 0.1.41 — 2026-12-21

### Presupuesto: tarjeta rica en el detalle, modal a fondo y microanimaciones de entrada/salida

- **Tarjeta de Presupuesto en el detalle**: cabecera `Presupuesto ›` con chevron que se desliza al
  pasar el cursor, coste semántico, línea de límite/restante/porcentaje, barra de progreso con
  marca del umbral de aviso, tokens sin precio y aviso/corte con icono. El fondo y el borde
  hairline se animan al hover y el pulsado añade una respuesta tonal. Sigue siendo compacta: no
  crece ni compite con el contexto de la tarea.
- **Popover animado**: al pasar el cursor aparece a la izquierda de la tarjeta (324 px) con
  fundido y deslizamiento de entrada (140 ms) y salida (110 ms); muestra proyecto y fecha de
  precios, Hoy, Tarea actual, restante, barra, tokens sin precio, aviso/corte y la pista de clic.
- **Entrada y salida de la tarjeta**: el detalle se repliega como cortina manteniendo el contenido
  visible mientras se desvanece; la tarjeta aparece con fundido y la barra se llena desde 0 hasta
  su porcentaje real en 420 ms, y se repliega al cerrar. Funciona también tras inactividad porque
  las animaciones de estado usan tiempo real con delta acotado, no un salto de frame.
- **Modal de Presupuesto rediseñado sin agrandarlo (760×670)**: pestañas fijas arriba, resumen con
  tarjeta principal de límite activo + anillo de porcentaje real, fichas Hoy/Tarea actual, avisos
  y bandas de corte con icono y acciones, desglose editorial por agente/modelo con % del mes,
  estados vacíos HIG, Políticas en columnas compactas con pie fijo (`Restablecer borrador` /
  `Guardar política`), Historial como línea de tiempo con iconos semánticos y resumen compacto de
  56 px en las pestañas secundarias.
- **Documento**: `docs/ui-ux.md` actualizado con la tarjeta, el modal y las nuevas duraciones;
  `JET_REDUCE_MOTION=1` mantiene los estados finales instantáneos.
- **Verificación**: 765 tests verdes / 7 ignorados, fmt y clippy `-D warnings` limpios; capturas
  Xvfb de la tarjeta en estados sano, aviso, corte, emergencia, sin límite y vacío, del modal en
  Resumen/Políticas/Historial y grabación de entrada/salida con barra y popover animados.

## 0.1.40 — 2026-12-21

### Un solo divisor en la terminal e iconos de estado limpios en las tareas

- **Terminal**: una sola hairline divisoria, la que queda encima de la barra de
  botones (divisor tablero/terminal); se retiró la segunda línea bajo la barra
  para que el PTY y su barra compartan la misma superficie oscura.
- **Tareas**: los puntos diminutos y halos de estado se sustituyen por iconos
  ProIcons nítidos y centrados: `Circle` (pendiente), `Play` (en curso),
  `Lock` (bloqueada) y `Check` (completada), tintados con la paleta semántica.
  Se acabaron los halos borrosos y los puntos sucios; la fila gana un estado
  legible y limpio sin mover el layout.
- **Buscador**: el campo de Quick Open comparte el gris tonal de los campos de
  JET y toda su tipografía usa la sans común de la interfaz (Geist Sans), sin
  mono en rutas, contador ni tecla Esc; el atajo `Ctrl/Cmd+P` de la cabecera
  también pasa a sans.
- **Explorador estilo VS Code**: cada carpeta muestra chevron e icono de
  carpeta abierta/cerrada (tinte frío) en la misma columna que el icono de
  archivo, y las ramas conectan con el ítem sin dejar huecos.
- **Estado vacío HIG**: el visor sin archivo muestra placa de icono redondeada,
  título 17 px, explicación centrada y botón tonal `Buscar archivo` con la tecla
  de atajo en píldora; carga/errores usan el mismo lenguaje.
- **Verificación**: 765 tests verdes / 7 ignorados, fmt y clippy `-D warnings`
  limpios; verificado en Xvfb.

## 0.1.39 — 2026-12-21

### OpenCode con su TUI por defecto, Archivos con ramas/colores, Quick Open y divisores de terminal

- **OpenCode por defecto**: JET deja de instalar e inyectar el tema `jet`; OpenCode usa su TUI y su
  tema por defecto. El ajuste de OpenCode solo aplica movimiento reducido/modo calma en sesiones
  lanzadas desde JET y nunca toca `cli.json`.
- **Archivos**: árbol con guías de rama mínimas (verticales y codo por ancestro), iconos de archivo
  con color por lenguaje (paleta más viva en árbol, búsqueda y cabecera del visor) y división
  hairline mínima tras el rail, entre explorador y visor y en el divisor de la terminal, como el
  chat. Quick Open rediseñado: tarjeta de 680 px radio 16 con sombra, lupa, tecla Esc visible, filas
  de 44 px con icono coloreado, carpeta alineada a la derecha y resultado activo en pastilla
  elevada. Los paneles laterales (detalle de tarea) comparten el oscuro del chat con hairline en
  vez de superficie gris.
- **Terminal**: divisores hairline mínimos estilo VS Code entre tablero y terminal y bajo la barra
  de sesión (sin invadir el PTY); pestañas de sesión como chips pastilla con sombra; el resto del
  PTY conserva su paleta ANSI validada.
- **Atención en rojo, Más al hover y auditoría real del Presupuesto**:
  - Atención y avisos de Presupuesto en coral de riesgo; Más se abre al pasar el ratón (300 px) y
    el resumen flotante de tarea pasa a 300 px.
  - El aro de foco solo aparece con teclado: sin aro blanco en el chip `Resumen`.
  - Auditoría real: `team budget status --json` sobre JET (8 filas sin precio, `—` honesto, export
    CSV/JSON de 33 405 registros) y flujo temporal con límite $1: 0.75 $ sin aviso, 1.20 $ corte
    `task`/`suggest_cheaper`, `guard` Cursor deniega, `raise` +$1 deja límite $2 sin corte,
    emergencia/resume, override y export CSV/JSON; `format_tokens` muestra `2.00B`.
  - Verificado en Xvfb: hover Más, chips sin aro, aviso rojo al 90 %, árbol con ramas/colores,
    Quick Open y divisores de terminal.
- **Verificación**: 765 tests verdes / 7 ignorados, fmt y clippy `-D warnings` limpios.

## 0.1.38 — 2026-12-21

### Chips consistentes en filtros, pestañas y alcance

- **Un solo componente `chip`**: Completadas/Archivadas y el alcance de Tareas
  (`Todo el equipo`, `Mis tareas`, `Asignadas por ti`) dejan el subrayado y
  pasan a chips pastilla con contador; también lo usan los filtros de Registro
  (`Todo`, `Equipo`, `Git`), las pestañas de Presupuesto y los selectores de
  roles y preferencias.
- **Aspecto**: pastilla de 32 px visuales (radio completo) dentro de un hit de
  44 px, elevada con sombra suave y sin subrayados ni bordes duros; en reposo
  todas las chips se distinguen por su relleno tenue y su sombra, la activa
  sube de superficie y el hover se anima con la curva rápida. Teclado
  (Enter/Espacio) y foco redondeado incluidos. Verificado en Xvfb con
  Completadas, Archivadas y Presupuesto.

## 0.1.37 — 2026-12-20

### Pulido de UI: tarjetas honestas, menús suaves, rail de Archivos y Completadas

- **Presupuesto en tarjetas**: `Hoy`, `Tarea actual` (con ID como etiqueta) y
  `Restante del límite` tienen altura fija e igual, sin desbordes ni guiones
  huérfanos. `format_tokens` usa `B`/`T` (`12.55B` en vez de `12553.85M`); si
  solo hay tokens sin precio el importe es `—`, nunca `$0.00`; el restante sano
  va en verde suave, el aviso en platino y el corte en rojo. Barra y foco de
  pestañas con radio correcto; resumen al hover en un solo nivel (radio 14).
- **Menús**: iconos ProIcons coherentes en todas las acciones (Editar, Archivar,
  Bloquear, Enviar, Restaurar, Reabrir, etc.); filas compactas de 38 px, ancho
  contenido, chevron en lugar de puntos suspensivos en tareas y apertura
  animada desde el gatillo (seed de animación incluido), sin saltos ni
  desbordes en ningún borde. Botones de acción a 32 px visuales con hit de
  44 px; Reabrir/Restaurar sin tarjeta propia que compita con la fila.
- **Archivos al rail izquierdo** estilo VS Code (44 px, indicador activo),
  fuera de la cabecera; `Ctrl+4`/`Ctrl+P` siguen funcionando y el clic alterna
  entre Archivos y la vista anterior.
- **Completadas y Archivadas**: paneles más limpios con pestañas de alcance
  redondeadas, breadcrumb `Archivadas`, filas con hover sutil y acción ghost
  alineada; menú kebab con icono y sin huecos.
- **Paleta**: el dorado/ámbar de agente y atención pasa a platino monocromo
  (`#D6D6D8`); se conservan verde éxito y coral riesgo como únicas señales
  semánticas de color.
- **Verificación**: 765 tests en verde (311 app + 2 document_extractor + 39 CLI
  + 5 backlog + 43 integración CLI + 4 e2e + 6 GitHub + 355 core), 7
  ignorados; fmt y clippy `-D warnings` limpios; verificación visual Xvfb
  1440×900 de rail, modal, detalle/hover, kebab, Completadas y Archivadas.

## 0.1.36 — 2026-12-20

### Presupuesto de agentes: mide, avisa, corta y deja rastro (local)

- **Medición real**: daemon local con SQLite WAL en `.team/budget.db` que lee
  hooks y transcripts de OpenCode (plugin V2 + `opencode.db`), Claude Code
  (`~/.claude/projects`), Codex (`token_usage_record`) y Cursor (hook `stop` +
  transcripts), atribuye a tarea/repo/agente/modelo y deduplica por
  `external_id`. Tabla de precios fechada al 2026-12-20 con tarifas oficiales;
  si falta el precio se guardan tokens y `—`, nunca una cifra inventada.
- **Vigilancia y corte**: tres números en tarjetas (hoy, tarea actual y
  restante) sin invadir la cabecera, aviso discreto al 80 %, corte al 100 % con
  límites por tarea/repo/agente y tope duro mensual, `pause`/`kill`/`suggest_cheaper`,
  interruptor de emergencia y salidas de un clic (subir límite o seguir con el
  modelo más barato durante una hora). Roles autorizados (`raise_roles`) con
  verificación en backend.
- **Hooks bloqueantes e integración**: `jet connect`/`--global` instalan hooks
  de Claude Code, Codex y Cursor y el plugin V2 de OpenCode; `jet budget`
  (`status`, `policy`, `raise`, `stop`, `resume`, `switch-model`, `export`,
  `scan`, `daemon`, `hook`), `jet_budget` MCP (`status`, `check`, `raise`,
  `stop`, `resume`, `switch_model`, `export`) y `jet budget` reenviado por la
  app. Skill `jet-team` actualizada para consultar `jet_budget check`.
- **Equipo**: política y agregados de consumo (`budget`, `budget_stop`,
  `budget_usage`) comparten `.team/state.json` y `team-sync`; el tope mensual y
  los límites por agente/repo suman a todo el equipo con merge determinista.
  Historial de decisiones y export CSV/JSON.
- **UI nativa HIG**: cabecera limpia (sin números ni ruido); `Presupuesto` vive en «Más» y en el detalle de tarea como una tarjeta suave que, al pasar el ratón, despliega la tarjeta de resumen (hoy, tarea y restante) y, al hacer clic, abre el modal «Presupuesto de agentes» con tarjetas de métricas, barra de límite, pestañas Resumen / Políticas / Historial, banda de corte con acciones de un clic, interruptor de emergencia y exportación. Los avisos/cortes se notifican sin abrir ventanas solas. Verificado en Xvfb.
- **Verificación**: 762 tests en verde (308 app + 2 document_extractor +
  39 CLI + 5 backlog + 43 integración CLI + 4 e2e + 6 GitHub + 355 core), 7
  ignorados; fmt/clippy `-D warnings` limpios; cubre precios honestos, dedupe
  por `external_id`, límites, emergencia, prelación del tope mensual,
  overrides, merge de equipo, exports, transcripts de los cuatro agentes,
  hooks bloqueantes reales por CLI y `jet_budget` por MCP. Verificado en Xvfb
  1440×900: cabecera limpia, modal desde «Más», tarjeta de presupuesto en el
  detalle con despliegue al hover y clic, banda de corte con subida de límite
  y atajo de modelo, interruptor de emergencia e historial. Documentado en
  `docs/PRESUPUESTO.md` con fuentes.

### Playwright MCP y OpenUI integrados para que la IA pruebe frontends reales

- **Navegador MCP junto a JET**: `jet connect` (proyecto) y `jet connect --global`
  registran el servidor `playwright` (`npx -y @playwright/mcp@latest
  --browser=chromium`) junto a `jet` en OpenCode, Claude Code, Cursor, VS Code/
  Copilot, Codex CLI, Gemini CLI y Devin. Si el usuario ya tiene su propio
  servidor `playwright`, se respeta sin sobrescribirlo; en Codex TOML se añade
  `[mcp_servers.playwright]` solo si falta fuera del bloque gestionado.
- **Flujo IA + usuario**: `jet preview --no-browser` y
  `jet_preview {open_browser: false}` levantan el dev server (incluido el
  estático `index.html` y `flutter run -d web-server` para Flutter) y devuelven
  la URL; la IA la abre con `browser_navigate` y verifica con
  `browser_snapshot`, `browser_click`, `browser_type`, `browser_console_messages`,
  `browser_network_requests` y `browser_take_screenshot` en ventana headed,
  mientras el usuario ve el frontend. `browser_close` cierra la sesión.
- **Descarga explícita del navegador**: nuevo `jet browser install`
  (`npx -y @playwright/mcp@latest install-browser chromium`) deja Chromium listo
  para Playwright MCP; JET también acepta `jet preview` reenviado desde el
  binario de la app (verbos `preview` y `browser`).
- **Skills e instrucciones actualizadas**: `jet-team`, `openui` y el bloque
  `AGENTS.md`/`CLAUDE.md` enseñan el flujo obligatorio `jet preview` →
  Playwright MCP `browser_*` → captura/consola; prohíben inventar clics,
  consola o capturas; OpenUI sigue siendo solo para UI generativa web/móvil
  (no para la UI nativa egui de JET ni PTY). Documentado con fuentes en
  `docs/BROWSER-MCP.md`.
- **Verificación real**: `npx -y @playwright/mcp@latest --browser=chromium`
  respondió `initialize`, `tools/list` (25 herramientas), `browser_navigate`,
  `browser_snapshot`, `browser_evaluate` y `browser_console_messages` contra un
  servidor local de prueba; Chromium 1259 quedó descargado en
  `~/.cache/ms-playwright`; `jet connect --global` en HOME aislado escribió
  `jet` + `playwright` en los 12 archivos de clientes. Suite y builds en verde.

## 0.1.35 — 2026-12-20

### Espacio profundo neutro sin azul, bienvenida limpia y materiales nativos

- **Fuera el tinte azul y los cruces de color**: toda la escalera de superficies pasa a obsidiana
  **neutra pura** (`#080809` base, `#0E0E0F` fondo, `#141415` superficie, `#1A1A1B` tarjeta,
  `#2D2D2F` elevado) con texto `#F0F0F0`/`#CCCCCE`/`#B8B8BA`/`#A0A0A2`. Ninguna superficie, chrome,
  tarjeta ni terminal lleva tinte azul; el color semántico queda reservado al Registro, estados y
  ANSI del PTY, siempre con etiqueta textual. Foco neutro `#848484` y borde de control `#848486`.
- **Bienvenida limpia y nativa**: se eliminan el logo/icono central y la marca `JET` de arriba a la
  izquierda; el chrome de bienvenida solo conserva los controles de ventana. El fondo es espacio
  profundo monocromo full-bleed `#020203 → #080809`, sin nebulosas ni azul/violeta: 340 estrellas
  blancas/grises deterministas (230 de campo + 110 de polvo galáctico), una bruma plateada apenas
  perceptible, parpadeo y flotación lentos, y parallax de puntero suavizado de ≤4.5 px entre capas;
  con `JET_REDUCE_MOTION` queda completamente estático y sin repintados periódicos. Título 34 px,
  subtítulo 15.5 px y una sola CTA perla.
- **Piel de tarjetas y píldoras**: las tarjetas recientes dejan el vidrio claro y pasan a material
  grafito elevado neutro en dos niveles (74/62 px, radio 16), con filo interior translúcido muy
  sutil, sombra suave y hover de 160 ms que aclara la superficie y despliega la ruta real del
  proyecto sin mover el layout; la píldora tonal `Elegir otra carpeta` comparte ese material. La CTA
  perla eleva 0.9 px y crece su sombra al hover. Todo mantiene contraste AAA y transiciones de
  120–160 ms.
- **Terminal cohesionada**: el fondo del PTY vuelve a ser el mismo negro grafito neutro de la base
  de JET (`#080809`), y su barra de sesión comparte exactamente ese fondo; desaparecen la banda
  elevada y el hairline que competían con el contenido. Se conservan el texto base `#EEF1F6`, el
  cursor `#7CBAFF`, los 15 colores ANSI ≥7:1, el suelo por celda de 7:1 y el tema `jet` de OpenCode
  en grises neutros.
- **Documentación e investigación**: `docs/ui-ux.md`, `docs/ux-research-2026.md` y `docs/QA.md`
  actualizados con las fuentes Apple HIG (Dark Mode, Materials, Color) y WWDC19 sobre jerarquía
  base/elevada en grises neutros, contrato de contraste ≥7:1 y uso sobrio del color.
- Verificado con `fmt --check`, `clippy --workspace --all-targets -D warnings`, suite completa del
  workspace (**744 pasados / 7 ignorados / 0 fallos**) y capturas Xvfb de bienvenida sin logo/marca,
  espacio monocromo, hover con ruta, tarjetas grafito, tablero, Registro y terminal cohesionada.

## 0.1.34 — 2026-12-20

### Claridad de paleta, cielo estrellado full-bleed y hover que despliega detalle

- **Tipografía y contraste recuperan claridad**: el cuerpo pasa a **Geist Sans Medium (500)** real
  (antes Regular se veía fino y borroso a 12–13 px sobre oscuro) y controles/etiquetas a SemiBold
  (600). La escalera de superficies sube a obsidiana fría (`#080A0F → #30343E`), el texto principal
  a `#F0F2F6` (≥16:1), secundario `#CCD1DA`, terciario `#B8BECA` y metatexto `#A0A7B5` (≥7:1 de
  suelo). Se eliminan los grises apagados que hacían que tablero y Registro parecieran borrados.
- **Registro con paleta semántica real**: tipos de evento con color por significado —información
  azul `#84B2FA` (tareas tomadas, PR), creación lavanda `#BEA6F6`, éxito verde `#96D6B2`,
  colaboración verde agua `#8ADED6`, avances hielo `#B2CEF2`, Git ámbar `#E2BE86` y bloqueo coral
  `#FFB0B8`— siempre junto a su etiqueta textual. Filas de 48 px (58 px compacto), hora mono 12.5,
  autor y mensaje legibles, hover tonal; filtros `Todo`/`Equipo`/`Git` en píldoras suaves de 44 px
  con estado activo claro, sin subrayados.
- **Centro y tablero**: títulos SemiBold 15.5, contexto 13.5 en `DIM` brillante, meta completa
  (`#ID · Urgente · persona`) en 12.5 sin truncar el nombre, anillo de estado abierto más visible
  y hover/selección con superficie acorde a la nueva escalera. El vacío central respira con la
  misma jerarquía.
- **Terminal legible con superficie propia**: fondo espacial profundo `#080A0F`, barra de sesión
  elevada `#16181E` con hairline superior, texto base `#EEF1F6` y cursor `#7CBAFF`. Paleta ANSI de
  16 colores renovada con todos los tonos ≥ **7:1 (AAA)** sobre el fondo; el suelo por celda de las
  TUI (`ensure_readable_fg`) sube de 4.5 a **7:1** conservando el tono, por lo que los grises tenues
  de OpenCode y otras TUI se leen sin convertirse en blanco. Tema `jet` de OpenCode alineado.
- **Bienvenida con cielo estrellado nativo full-bleed**: fondo espacial `#04060C → #0B0F18` con
  nebulosas tenues, ~370 estrellas mínimas deterministas (tres profundidades + banda de polvo
  estelar) y barra superior transparente; el cielo llega hasta el borde superior sin corte de
  46 px. Parpadeo/flotación muy lentos solo con movimiento permitido; con `JET_REDUCE_MOTION`
  queda estático y sin repintados periódicos. Fondo pintado en la capa base de egui antes del
  chrome, sin WebView.
- **Hover que despliega información real**: al pasar el ratón o enfocar una tarjeta reciente se
  revela la ruta real del proyecto dentro del mismo vidrio con fundido y deslizamiento leve, sin
  mover el layout ni inventar datos. Pruebas egui de clic real actualizadas.
- **Navegador lateral integrado**: investigado el estado del arte (VS Code Simple Browser usa
  webview/iframe con limitaciones de foco y X-Frame-Options; `egui_webview` 0.3 exige eframe/egui
  0.38 + wgpu y en Linux CEF >1 GiB; el overlay WebKitGTK/wry no es fiable en Wayland). Queda como
  tarea JET-T2Z3EQ con arquitectura y fuentes; no se publica una integración a medias.
- Verificado con `fmt --check`, `clippy --workspace --all-targets -D warnings`, suite completa del
  workspace (**744 pasados / 7 ignorados / 0 fallos**) y capturas Xvfb antes/después de bienvenida
  (con/sin recientes y hover), tablero, Registro y terminal con paleta ANSI real.

## 0.1.33 — 2026-12-20

### Bienvenida Apple HIG 2026 con fondo ambiental nativo; botones de Equipo siempre vivos

- **Inicio rediseñado**: columna única centrada ópticamente con el icono de la app,
  título Semibold, subtítulo y una sola acción dominante. Sin recientes, **Elegir
  carpeta** es una píldora perla de 52 px con icono de carpeta, sombra suave y
  press state; con recientes, tarjetas de vidrio translúcido redondeadas (radio
  16, sin borde) para **Continuar en …** y **Abrir …** (nombre, resumen real y
  actividad, chevron, hover/foco y clic en toda la tarjeta), más **Elegir otra
  carpeta** como píldora tonal de 44 px. El error de apertura se explica en un
  panel suave debajo del atajo, sin modal.
- **Fondo ambiental sin WebView**: degradado vertical obsidiana `BG_DEEP → BG`
  con resplandores radiales suaves (azul frío, verde agua, ámbar y luz de
  estudio) pintados con mallas egui y deriva lenta. Con `JET_REDUCE_MOTION` o
  la preferencia del sistema queda completamente estático y sin repintados
  periódicos; la animación de entrada es de 160 ms.
- **Teclado y accesibilidad**: `Enter` continúa el reciente más reciente o elige
  carpeta si no hay; `Ctrl/Cmd+O` elige carpeta; `Tab` recorre tarjetas y
  píldoras y `Enter`/`Espacio` las activan. Tarjetas y píldoras son botones con
  nombre accesible, foco visible y cursor de mano; el error se anuncia como
  etiqueta. Textos i18n existentes sin claves nuevas.
- **Botones de Equipo reparados tras modales**: el fondo de cierre y la tarjeta
  compartían `Order::Foreground`; tras cerrar un modal con `Esc` o la X, el
  orden de capas podía dejar el fondo encima y todos los clics caían en él. La
  tarjeta se reafirma arriba en cada frame con `ctx.move_to_top`; verificado en
  Xvfb que `Invitar colaborador` → `Esc` → `Invitar colaborador` reabre el modal
  y `Revisar` abre el inspector de GitHub.
- **Pruebas nuevas**: malla radial (vértices, caída de alfa y borde a cero),
  deriva acotada y lenta, y clics reales egui sobre tarjetas reciente y
  píldoras perla/tonal. `fmt`, `clippy -D warnings` y suite del workspace en
  verde (743 tests / 7 ignoradas); smoke Xvfb con y sin recientes y error real
  de proyecto corrupto.

## 0.1.32 — 2026-12-19

### Apple HIG: nada duro ni cuadrado

- **Radios suaves globales**: controles y campos 10 px, superficies flotantes y
  menús 14 px, tarjetas/modales y burbujas 16 px, keycaps 6 px. Las filas del
  tablero y su hover usan radio 14 en lugar de 8/5, y las acciones primarias
  mantienen la píldora.
- **Botones secundarios tonales**: `BtnKind::Outline` deja de dibujar hairline
  y pasa a relleno suave redondeado sin borde duro; deshabilitado conserva
  superficie tonal. Ningún botón de colaborador, GitHub o menú se ve como una
  caja con marco.
- Aplica a panel de Equipo, tarjeta GitHub, inspector, modal de invitar,
  tarjetas del tablero, kebab y menús flotantes; se conserva contraste AA y
  `JET_REDUCE_MOTION`.
- Verificado con fmt, clippy `-D warnings`, tests del workspace, captura Xvfb y
  artefactos 0.1.32 publicados en JETs e instalados con `jet update`.

## 0.1.31 — 2026-12-19

### Colaboradores y tarjetas que responden; OpenCode legible dentro de JET

- **Botones de colaboradores e invitaciones**: el avatar ya no reserva layout
  con `ui.put` (ahora pinta con `paint_at`), así los chips del modal de invitar
  no se solapan y su clic coincide con lo visible. El modal de invitar usa
  `show_form_modal` con pie fijo: **Invitar** y **Cancelar** siempre visibles,
  chips suaves sin borde duro y botón habilitado al elegir o escribir usuario.
- **Tarjeta En curso**: la acción primaria (`Empezar`, `Continuar`, `Ver
  agente`, `Desbloquear`) se registra con un hit real de 44 px sobre la fila,
  fondo suave en píldora y foco visible; `Ver agente`/`Continuar` despliegan
  la terminal a un mínimo de 56 % de la ventana (44 % de tablero) para que la
  TUI respire. Confirmación inline de quitar colaborador en una sola línea
  suave (`¿Quitar a @beto? Conserva su perfil y tareas.`).
- **TUI de OpenCode sin fatiga visual dentro de JET**: suelo de contraste por
  celda (4,5:1) que aclara u oscurece los grises tenues y `SGR 2` de las TUI
  conservando el tono, sin tocar fondos ni colores que ya cumplen; `NO_COLOR`
  sigue intacto.
- Verificado con fmt, clippy `-D warnings`, tests del workspace (incluido clic
  real egui en la acción de la tarjeta), smoke Xvfb de invitar/colaboradores y
  captura de OpenCode más legible; artefactos 0.1.31 publicados en JETs e
  instalados con `jet update`.

## 0.1.30 — 2026-12-19

### GitHub y Equipo: ciclo de vida completo sin fricción

- **La conexión se mantiene viva**: login nativo por Device Flow siempre (app,
  CLI y MCP), scope `offline_access` para tokens renovables y renovación
  automática con `client_id` público sin `client_secret`. El worker de GitHub
  despierta al entrar en la ventana de 60 s antes de caducar, reintenta cada
  60 s si falla y reconcilia la identidad pendiente después de renovar. La UI
  muestra «Sesión nativa · renovación automática · caduca …», «Sesión caducada ·
  reconecta» y errores humanos (`incorrect_client_credentials`,
  `bad_refresh_token`, `device_flow_disabled`) con acción para reconectar.
- **Invitaciones recibidas**: el inspector lista las invitaciones de la cuenta
  con repositorio, quién invita y permiso; **Aceptar** y **Rechazar** ejecutan
  `PATCH`/`DELETE /user/repository_invitations/{id}` sin salir de JET. La
  tarjeta del panel de Equipo muestra «N invitaciones recibidas» con acción
  **Revisar**.
- **Invitaciones enviadas**: cada pendiente del repositorio muestra **Cancelar
  invitación** (`DELETE /repos/{owner}/{repo}/invitations/{id}`) cuando la
  cuenta es administradora.
- **Gestionar colaboradores**: **Quitar** aparece con permiso de administrador
  y nunca para la propia cuenta; pide confirmación inline antes de llamar a
  `DELETE /repos/{owner}/{repo}/collaborators/{username}`. Avisa de que no
  borra el perfil local ni las tareas y traduce permisos/404/422 a mensajes
  accionables.
- **Desconectar y revocar**: **Desconectar** borra el token nativo, limpia
  `github_account` del proyecto, retira el helper de Git y refresca la sesión
  (también en CLI y MCP). **Revocar en GitHub** abre la página de autorizaciones
  de la OAuth App con el `client_id` que emitió el token.
- Documentado en `docs/GITHUB-UX.md` y `docs/github-auth.md` con fuentes de
  GitHub Docs (OAuth Device Flow, caducidad/revocación, invitaciones y
  colaboradores). Verificado con fmt, clippy `-D warnings`, 735 tests verdes /
  7 ignorados, smoke visual en Xvfb del panel, modal, confirmación inline y
  desconexión.

## 0.1.29 — 2026-12-19

### GitHub y Equipo: despliegue al pasar el cursor y conexión guiada

- **Panel de Equipo con hover-intent**: pasar el cursor por la pila de avatares
  de la cabecera despliega el panel tras 140 ms; se mantiene mientras el
  puntero está en la pila o en la tarjeta (220 ms de gracia al salir) y se
  cierra al salir. Un clic lo fija; otro clic, la X, `Esc` o un clic fuera lo
  cierran y suprimen la reapertura por hover hasta abandonar la pila. Clic,
  teclado y lector de pantalla conservan la ruta completa.
- **Tarjeta de conexión GitHub en el panel**: estado real y una sola acción
  contextual. **Conectar** inicia el OAuth nativo automáticamente y abre el
  modal con el código/estado; **Elegir repo** abre GitHub con el nombre del
  repositorio enfocado; **Verificar** refresca el acceso; **Gestionar** abre el
  inspector; una sesión caducada muestra **Reconectar** y una autorización en
  curso **Ver código**. Invitar sin sesión válida conecta primero GitHub en vez
  de abrir un formulario condenado a fallar.
- **Inspector GitHub con menos pasos**: foco automático en repositorio/nombre
  y confirmación con Enter para conectar o crear; tras autorizar la cuenta el
  foco pasa al siguiente paso. `begin_github_login` se comparte entre el modal
  y la tarjeta del panel.
- Documentado en `docs/GITHUB-UX.md` (revelación progresiva y alternativas de
  teclado/clic al hover según NN/g). Verificado con fmt, clippy `-D warnings`,
  `cargo test --workspace -- --test-threads=1` (724 verdes / 7 ignoradas),
  build release y captura Xvfb abriendo el panel solo con movimiento del ratón.

## 0.1.28 — 2026-12-18

### TUI cómoda: letra, color y tema JET para OpenCode

- **Preferencias de terminal en Ajustes**: fuente JetBrains Mono u OpenMono,
  tamaño 12–18 px (zoom 11–20 con `Ctrl/Cmd +`, `-`, `0`), interlineado
  compacto/normal/amplio, aire interior, cursor bloque/barra/subrayado con
  parpadeo opcional y color TrueColor/256/16 o `NO_COLOR`. Se guardan en
  `.team/local.json` y se aplican en caliente; el alto de fila nunca recorta
  glifos y la PTY se redimensiona con la nueva rejilla. Todo respeta
  `JET_REDUCE_MOTION` y el parpadeo se apaga con movimiento reducido.
- **Paleta ANSI con contraste validado**: 16 colores propios sobre el fondo
  obsidiana `#0D0E11`, texto ≥ 15:1, cursor ≥ 7:1, colores ANSI 1–15 ≥ 4,5:1;
  cuantización explícita de RGB a xterm-256 o ANSI-16 cuando se elige un modo
  reducido y render monocromo con `NO_COLOR`.
- **Tema y perfil JET para OpenCode**: instala el tema V2 completo
  `~/.config/opencode/themes/jet.json` (grafito, superficies elevadas,
  `@dialog`, sintaxis, diffs y Markdown semánticos) sin sobrescribir un tema
  ajeno, e inyecta `OPENCODE_CLI_CONFIG_CONTENT` solo en procesos lanzados
  desde JET: tema `jet`, animaciones según reduced-motion y modo calma opt-in
  (Markdown renderizado, agrupación automática, diffs con ajuste, sin pistas
  ni métricas, pensamiento oculto y scroll sin aceleración). El `cli.json`
  global del usuario no se modifica.
- **Otras CLIs**: todas las sesiones PTY heredan el entorno de color/terminal
  (`TERM`, `COLORTERM`, `NO_COLOR`, `CLICOLOR`/`FORCE_COLOR` coherentes con el
  modo elegido y `JET_REDUCE_MOTION`), además de la tipografía y el render de
  JET. Documentado en `docs/TUI.md`.
- Verificado: `cargo fmt --all -- --check`,
  `cargo clippy --workspace --all-targets -- -D warnings`,
  `cargo test --workspace -- --test-threads=1` (721 verdes / 7 ignoradas),
  tema y config inline probados con OpenCode v2.3.0 real y capturas Xvfb de
  JET con OpenCode, Ajustes → Terminal y TUI y zoom.

## 0.1.27 — 2026-12-18

### Bienvenida fiable en el arranque

- **Detección de proyecto**: la app solo auto-abre el directorio actual si es
  un repositorio Git real (`.git` o `git rev-parse --show-toplevel`). Un
  `.team/state.json` suelto —por ejemplo en la carpeta personal tras abrirla
  como proyecto— ya no se trata como proyecto ni oculta la bienvenida.
- **Recientes y último proyecto**: la lista de recientes solo ofrece
  repositorios Git reales, tal como especifica `docs/ui-ux.md`. Al abrir JET
  desde `$HOME` sin repositorio aparece «Abre un proyecto» o «Continúa donde
  lo dejaste» según haya recientes válidos. `--repo RUTA` y `JET_REPO` siguen
  abriendo explícitamente cualquier carpeta válida.
- **Comando `jet update` y Ajustes**: `jet update` (reenviado a `team update`)
  consulta la última versión publicada en JETs, compara versiones y ejecuta el
  instalador oficial con verificación SHA-256 y firma GPG; `jet update --check`
  solo consulta y `--force` reinstala. En Ajustes, **Actualizaciones** permite
  buscar y aplicar la nueva versión en segundo plano sin congelar la interfaz.
- Incluye todo lo de 0.1.26: transiciones nativas, rejilla de espaciado
  4/8 px, terminal adaptativa sin solapes, paleta grafito neutro y landing
  0.1.27.
- Verificado: `cargo fmt --all -- --check`,
  `cargo clippy --workspace --all-targets -- -D warnings`,
  `cargo test --workspace -- --test-threads=1` (706 verdes / 7 ignoradas),
  build release y prueba en Xvfb desde `$HOME` con `.team` suelto mostrando la
  bienvenida.

## 0.1.26 — 2026-12-18

### Aire en el chrome y transiciones nativas de élite

- **Iconos y etiquetas con aire**: menús, cabecera y barra de terminal usan una
  geometría constante (objetivo táctil 44 px, dibujo 30 px, icono 18–20 px,
  etiqueta 13,5 px, padding 12 px, aire 12–16 px y chevron 16 px). Perfil/equipo,
  Agentes, bash, Más, Archivos, Chat, kebab, selectores, filas de Equipo y
  acciones de fila dejan de rozarse. Los botones de la terminal conservan 44 px
  de objetivo táctil con 30 px visuales y un test fija su geometría.
- **Transiciones de apertura y cierre**: modales centrados con fundido y
  desplazamiento óptico de 8 px (200 ms al entrar / 140 ms al salir, Out Quint
  para entrar y salida acelerada); paneles laterales (detalle, ajustes, GitHub,
  atención) con cortina de ancho y contenido de ancho fijo sin reflow
  (220/150 ms); menús, kebab, selectores y menús contextuales con fundido y
  deslizamiento; popover de Equipo, panel de Archivos y chat con cierre animado;
  terminal que se pliega/estira junto al tablero (220/160 ms). La primera
  apertura también anima (sembrado a 0) y todo respeta `JET_REDUCE_MOTION` y la
  preferencia del sistema.
- **Paleta grafito neutro e iconos 2×**: escalera de superficies sin tinte azul
  y rasterizado 2× de SVG para iconos sedosos a 16–20 px.
- **Landing y documentación**: jerarquía editorial de `docs.html`, búsqueda
  bilingüe y enlaces de descarga actualizados a 0.1.26.
- Verificado en el commit de release: `cargo fmt --all -- --check`,
  `cargo clippy --workspace --all-targets -- -D warnings`,
  `cargo test --workspace -- --test-threads=1`, builds release Linux/Windows y
  capturas Xvfb de menús, modal, detalle, Equipo y terminal.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.26.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.25 — 2026-12-18

### Cajas aisladas por agente y trabajo paralelo sin contención

- **Cajas aisladas (Linux/bubblewrap)**: cada agente de una tarea se ejecuta con
  namespaces propios de PID, IPC y UTS (`--unshare-pid/ipc/uts`,
  `--die-with-parent`). La raíz queda en solo lectura, el worktree propio,
  `.git` y `.team` son de escritura, los worktrees hermanos se ocultan con
  `tmpfs`, `/tmp` y la caché son privados, y cada caja reserva un puerto libre
  real (`JET_PORT`/`PORT`) con lease persistente. `JET_BOX_NET=isolated` añade
  un network namespace propio (modo offline). Si no hay bubblewrap se conserva
  el fallback de worktree local y el detalle lo refleja; `JET_BOX_BACKEND=off`
  lo fuerza. Limpieza de caja y puerto al completar y poda de cajas/leases
  huérfanos al arrancar. Documentado en `docs/AGENT-BOXES.md`.
- **Ownership y contención**: `crates/jet-core/src/ownership.rs` define las
  áreas del repositorio y `team ownership` (humano y `--json`) agrupa locks
  solapados (incluido directorio contra archivo hijo), ignora caducados y
  recomienda cómo partir la tarea. `team audit` detecta esos solapes con test
  de regresión.
- **Refactor seguro**: los handoffs se separan en
  `crates/jet-core/src/sessions/handoff.rs` (230 líneas) manteniendo la API;
  `sessions.rs` baja de ~1.010 a ~795 líneas. Guía en
  `docs/PARALLEL-WORK.md`.
- Incluye el rediseño de UI e iconos SVG por lenguaje ya integrado en `main`.
- Verificado en el commit de release: `cargo fmt --all -- --check`,
  `cargo clippy --workspace --all-targets -- -D warnings`,
  `cargo test --workspace -- --test-threads=1` (700 verdes / 7 ignoradas) y
  builds release Linux/Windows; pruebas reales de aislamiento con `bwrap`.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.25.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.24 — 2026-12-18

### App bilingüe automática ES/EN y legibilidad óptica

- **Idioma automático según el sistema operativo**: locale `es*` → español;
  cualquier otro → inglés. Override explícito con `JET_LANG=es|en`. La
  detección usa `sys-locale` y no cambia el idioma de los tests existentes.
- **Catálogo y macro de traducción**: `i18n/en.tsv` con ~1.100 entradas
  curadas, `tr_display` para textos finales y la proc-macro `tf!` para traducir
  plantillas `format!` antes de interpolar. Traducción dinámica de eventos de
  `jet-core`, autoría de completadas, fechas relativas, etiquetas del árbol de
  archivos y roles/estados.
- **Toda la interfaz en inglés o español**: barra superior y menú Más, tareas,
  completadas, registro, detalle, ajustes, archivos, chat, equipo, GitHub,
  atención, invitación, nuevo/editar/completar tarea, bienvenida y estados
  vacíos. Verificado en vivo en Xvfb en ambos idiomas.
- **Legibilidad de élite en obsidiana**: el cuerpo sube a Geist Medium (500) y
  controles/énfasis a SemiBold (600); botones a 14 px con más aire horizontal y
  etiquetas de acciones/encabezados a 13,5 px. Los iconos ProIcons pasan a trazo
  2,25 px sobre rejilla 24 y los glifos pequeños suben a 16–20 px para igualar el
  peso óptico del texto y no desaparecer sobre fondo oscuro.
- **Ajustes de layout**: resumen de flujo sin truncar «In progress», selector
  de alcance y filtros medidos con el texto traducido, modales de nueva/editar
  tarea más altos para mostrar «Más opciones» y títulos/versiones localizados.
- Verificado: `fmt --check`, `clippy --workspace --all-targets -D warnings`,
  688 pruebas verdes / 7 ignoradas, capturas ES/EN en Xvfb; builds Linux y
  Windows.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.24.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.23 — 2026-12-18

### Iconos nítidos en toda la interfaz y auditoría de chrome

- **Causa raíz del borrosado**: los SVG se rasterizaban en tamaños lógicos no
  enteros (15/17/18 px) que al 125 % del sistema caían en píxeles fraccionarios
  y se reescalaban con interpolación lineal. `Icon::paint` ahora alinea el rect
  a la rejilla física (`pixels_per_point`), rasteriza al píxel exacto y usa
  muestreo `NEAREST` 1:1; tamaños normalizados a 16/20 px.
- **Archivos**: el `file-text` a 14 px colapsaba pliegue y líneas internas en
  un borrón; ahora usa el documento simple `file` a 20 px. **Chat** pasa a
  `comment` de 20 px, con slots de 18 px + 7 px y etiquetas alineadas a 38 px;
  `HEADER_TOOLS_BASE` sube a 296.
- **Resto de iconos dibujados a mano migrados a ProIcons oficiales**: icono
  de archivos del rail, chat del panel, check de estado/entrega, copiar,
  responder, cerrar de toast/chat, carpeta de proyecto en «Cambiar de
  proyecto», chevrones de selects, plegado de diffs y árbol de archivos, y
  menú kebab (`more`). Se añaden `copy` y `arrow-reply` de ProIcons.
- Verificado en Xvfb; suite completa 684 pruebas verdes / 7 ignoradas;
  `fmt --check` y `clippy -D warnings` limpios.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.23.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.22 — 2026-12-18

### Iconografía ProIcons oficial, limpia y redondeada

- Chrome, menús y acciones pasan a **ProIcons** (ProCode, MIT), set lineal
  descargado de la fuente oficial (71 SVG, sin dibujar a mano): rejilla 24×24
  con 2 px de padding, trazo 1.5 px centrado, cabos y uniones redondos,
  geometría suave sin esquinas duras ni rellenos obstructivos.
- Menú **Más** a 18 px con columna alineada: Tareas (`task-list`), Equipo
  (`person-multiple`), Completadas (`checkmark-circle`), Registro (`history`),
  GitHub (marca oficial `github`) y Ajustes (`settings`); el chevron del botón
  Más también es icono. Chrome a 16–18 px: carpeta, búsqueda, Archivos, Chat
  (`comment`), cerrar y acciones de fila; iconos de lenguaje re-mapeados.
- Licencia MIT de ProIcons incluida en instalador Windows y artefactos Linux;
  README de assets y guía UI actualizados. Verificado en vivo en Xvfb.
- Suite completa: 684 pruebas verdes / 7 ignoradas; `fmt --check` y `clippy -D
  warnings` limpios; builds Linux y Windows verificados.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.22.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.21 — 2026-12-17

### Fix visual de Cambiar de proyecto

- La fila del proyecto actual en el modal **Cambiar de proyecto** medía 40 px
  para dos líneas: la ruta quedaba fuera del fondo de selección. Ahora cada
  fila mide 48 px reales, con nombre, `(actual)`, ruta e icono dibujados dentro
  del mismo rect; la lista crece como `filas × 52 − 4` con 4 px de separación.
- El buscador usa `SURFACE` sobre la tarjeta `SURFACE_CARD` del modal para
  leerse como campo propio con hairline, en lugar de fundirse con el fondo.
- Test de alturas actualizado; verificado en vivo en Xvfb. 684 pruebas verdes /
  7 ignoradas por red; `fmt --check` y `clippy -D warnings` limpios.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.21.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.20 — 2026-12-17

### Obsidiana neutra AAA y UI nativa plana

- Paleta obsidiana neutra calibrada en toda la app: texto principal `#D8DCE4`
  (≥11:1), secundario `#BCC1CA` (≥8.3:1), terciario `#B5BAC4` (≥7.7:1) y
  metatexto `#AEB3BD` (≥7.2:1) sobre toda la escalera, por encima de AAA y del
  ≥7:1 de Apple HIG para color personalizado. Estados semánticos (`#CCB084`
  atención, `#96C4AB` éxito, `#E6A0A4` riesgo) también ≥7:1 en todas las
  superficies; tests bloquean cualquier regresión.
- Sintaxis, terminal, burbujas de chat, toggles y toasts sincronizados con la
  escalera neutra: fondo de terminal `#0D0E11`, comentarios de código ≥5:1,
  sin blancos cálidos sueltos ni azul decorativo. Hover siempre tonal neutro.
- Tareas, completadas, registro y bienvenida permanecen como filas editoriales
  planas, sin tarjetas ni cajas por fila. Los cards quedan solo en contenedores
  reales (modales y paneles) con `SURFACE_CARD`, radio 10 y hairline unificado;
  la escala de radios documentada coincide con los tokens reales.
- Botones custom con press state táctil sobrio: hundimiento de 0.5 px,
  oscurecido ~10–12 %, sombra exterior negra translúcida (Geist: nunca halo
  opaco ni de color) y filo interior de 1.5 px (Material/Compose `innerShadow`;
  Apple HIG exige press state). Verificado en vivo en Xvfb.
- 684 pruebas verdes / 7 ignoradas por red; `fmt --check` y `clippy -D
  warnings` limpios; builds Linux y Windows verificados.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.20.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.19 — 2026-12-17

### MCP `jet_merge_task` y auditoría visual en vivo

- Nueva herramienta MCP `jet_merge_task` (superficie de 29 herramientas):
  integra una tarea completada con rebase + fast-forward seguro y devuelve
  `outcome` (`merged`/`up_to_date`/`conflict`/`blocked`), `worktree` y
  `agent_prompt` en conflicto, además de `sync`. Instrucciones y skill actualizadas.
- `team merge` sincroniza el estado tras persistir el resultado de integración
  y el borrador de Completar se guarda también al abrir `Ver cambios`.
- Auditoría visual en vivo en Xvfb de menú, detalle, Ajustes, Completar y
  Ver cambios: `Ver cambios` queda compacto para que `rama → base` + aviso no
  desborden el modal, y sin diff de rama muestra un motivo claro en lugar del
  mensaje genérico de cambios sin commitear.
- 683 pruebas verdes / 7 ignoradas por red; `fmt --check` y `clippy -D
  warnings` limpios; builds Linux y Windows verificados.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.19.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.18 — 2026-12-17

### Acabado visual: elevación, foco y jerarquía sin carga

- Capas flotantes con borde hairline consistente y velo más profundo (modales,
  panel lateral, menús y popover de Equipo): profundidad clara sin subir la
  luminancia ni añadir brillo.
- Firma de estado activo unificada: subrayado fino en ámbitos del tablero y
  riel de selección más nítido en tareas; títulos de fila a 15 px medium para
  una jerarquía más clara.
- Revisión guiada por UX Principles Human–AI (transparencia progresiva, control,
  fallo elegante) y Microsoft HAX Guidelines (18 prácticas basadas en evidencia).
- 682 pruebas verdes / 7 ignoradas por red; `fmt --check` y `clippy -D
  warnings` limpios; build Linux y Windows verificado.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.18.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.17 — 2026-12-17

### Percepción humana: integración visible y lenguaje claro

- Estado persistente de integración por tarea (`Integración: Integrada en main`,
  `Conflicto de integración`, `Sin integrar`) visible en tarjeta, completadas y
  detalle, con motivo/commit en tooltip; deja de depender de un toast efímero.
- Modal Completar más informativo y humano: resumen `rama → base`, botón
  `Ver cambios` con diff real de la rama, aviso preventivo si el checkout
  principal está sucio o en otra rama y evidencia existente; altura ajustada.
- Lenguaje sin jerga: se ocultan rutas de worktree en detalle y completar
  (`Copia aislada · rama …`), avisos de cambios sin guardar en lenguaje claro.
- 682 pruebas verdes / 7 ignoradas por red; `fmt --check` y `clippy -D
  warnings` limpios; build Linux y Windows verificado.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.17.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.16 — 2026-12-17

### Integración con rebase y fallback a sesión de agente

- Nuevo flujo de aprobación/integración: al completar una tarea con rama de
  worktree, JET rebasa la rama sobre la base y avanza el checkout principal con
  fast-forward solo si está en esa base y limpio; `team merge <ID>` expone el
  mismo flujo para CLI y la app lo ejecuta automáticamente al completar.
- Ante conflicto de rebase se aborta limpio en el worktree temporal (la rama y
  el checkout principal quedan intactos), se prepara el worktree de la tarea y
  se lanza una sesión del agente con el prompt exacto para resolver, verificar
  y reintentar; si el checkout base está sucio o en otra rama se bloquea sin
  tocar nada.
- Pruebas reales de rebase limpio, rama ya integrada, conflicto con aborto y
  worktree de agente, checkout sucio bloqueado y tarea no aprobada.
- 682 pruebas verdes / 7 ignoradas por red; `fmt --check` y `clippy -D
  warnings` limpios; builds Linux y Windows verificados.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.16.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.15 — 2026-12-17

### Worktrees invisibles por tarea, cero fricción

- Un worktree y una rama por tarea se preparan automáticamente al lanzar el
  agente (checkout e índice aislados, sin compartir checkout principal); la
  persona no ejecuta ningún comando de Git.
- Copia automática de configuración local ignorada del proyecto (`.env`,
  `*.local`, etc.) al worktree nuevo, sin copiar cachés ni `target/`,
  `node_modules/` y sin sobrescribir archivos existentes.
- El PTY del agente recibe `JET_TASK_ID`, `JET_WORKTREE`, `JET_PORT` y `PORT`
  con un puerto libre por tarea para evitar choques de dev servers/servicios
  en paralelo.
- Limpieza automática del worktree limpio también en `jet done` y poda de
  worktrees limpios de tareas cerradas, archivadas o huérfanas al abrir el
  proyecto; los que tienen cambios locales se conservan y se avisan sin
  perder trabajo.
- 677 pruebas verdes / 7 ignoradas por red; `fmt --check` y `clippy -D
  warnings` limpios; build Linux y Windows verificado.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.15.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.14 — 2026-12-17

### Nota de estado en texto plano y recuperación tras caídas

- Cada tarea activa genera `.team/tasks/<ID>.md` en texto plano (y una copia
  `.jet-task.md` en su worktree): responsable, estado, rama, archivos
  esperados, comandos exactos de prueba, último commit en verde, contexto y
  último avance. Se regenera en cada mutación y al arrancar el agente, y se
  expone en `jet show`, `jet resume` y las herramientas MCP.
- La evidencia de verificación guarda también `exact_commands` y el último
  commit en verde (`last_green_commit`/`last_green_at`) solo cuando la
  verificación completa del workspace pasa; una ejecución rápida o roja no lo
  sobrescribe. Así se puede repetir el comando exacto en otro worktree.

### Bloqueos de archivos con caducidad visible

- Los bloqueos derivados de tareas en curso o bloqueadas tienen TTL
  configurable con `JET_LOCK_TTL_SECS` (2 h por defecto); la presencia reciente
  del responsable los renueva.
- Los caducados se muestran como `OBSOLETO` en `jet status`, el contexto de
  agentes y `jet_locks` (MCP), y dejan de aparecer como bloqueos vigentes para
  que una sesión caída no frene al equipo. El explorador de la app también
  ignora bloqueos obsoletos.
- 675 pruebas verdes / 7 ignoradas por red; `fmt --check` y `clippy -D
  warnings` limpios; build Linux y Windows verificado.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.14.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.13 — 2026-12-17

### Espacio, cabecera sin solapes y botón de estado claro

- La pila de avatares de GitHub y el botón `+` de invitar respiran: avatares
  separados 2 px (4 px al pasar el cursor), chevron con hueco propio, `+` a
  8 px del bloque de presencia y filas del panel GitHub con más aire.
- Corregido el solape de la cabecera a 1366 px: el ancho de `Atención N` se
  reserva antes de dibujar las herramientas para que `Buscar archivo`,
  `Archivos`, `Chat` y la pila de equipo nunca se pisen.
- El botón de estado de autonomía de la terminal muestra siempre el modo real
  (`Manual`, `Supervisado 1/1`, `Autónomo 0/3`) y su menú marca el activo con
  un check monocromo; documentación y README dejan de llamarlo `Auto`.
- Radios de chat, compositor, atajos y filas de búsqueda normalizados a la
  escala 4/6/8/10/12; el cierre del panel Equipo usa el icono Lucide `X`.

### Obsidiana neutra, menos brillo y contraste medido 2026

- Paleta recalibrada a obsidiana neutra con menos luminancia: fondo #0D0E11,
  profundo #08090B, superficie #131519, tarjeta #17191E, menú #191B21, hover
  #1D2026, texto #D8DCE4 sin blanco deslumbrante, secundario #ACB2BE y
  terciario #9097A4; bordes, acentos y botones primarios más serenos.
- Contraste WCAG 2.2 medido en toda la escalera: texto principal AAA (≥11:1),
  secundario AAA (≥7:1) y terciario/metatexto AA (≥4.5:1), también bajo el
  velo de comodidad visual; una prueba bloquea regresiones de brillo y tinte.
- Bienvenida sin resplandores ni animación de fondo: degradado plano de dos
  tonos y cero repintados periódicos; se quitaron halos y sombras interiores
  brillantes de la landing, y el tema de sintaxis/visor se oscureció para
  evitar deslumbramiento.
- Landing actualizada a los mismos tokens neutros y CTA plana.

### Visor limpio, sin buscador interno ni botones de copiar

- Eliminado por completo el buscador de palabras dentro del archivo y del
  texto OCR: barra, contador, resaltados, atajo `Ctrl/Cmd+F`, estado y pruebas
  asociadas. También se retiró el botón `Copiar texto` del OCR (el texto sigue
  siendo seleccionable) para que el visor sea solo lectura limpia.
- Se mantienen `Buscar archivo` global (`Ctrl/Cmd+P`), la paleta Quick Open y
  la navegación por símbolos; el visor no añade barras ni acciones extra.

### Verificación

- 670 pruebas verdes / 7 ignoradas por red; `fmt --check` y `clippy
  -D warnings` limpios; revisión visual en Xvfb de la cabecera a 1366 px con
  `Atención`, pila de equipo y `+`, menú de autonomía con check, visor sin
  buscador interno y bienvenida sin resplandores.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.13.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.12 — 2026-12-17

### Iconos Lucide monocromos

- El explorador, la búsqueda rápida, la cabecera del visor, la actividad del
  agente y el modal Cambios dejan atrás los glifos Nerd Font de colores y usan
  **iconos lineales Lucide** oficiales (lienzo 24×24, trazo 2, cabos y uniones
  redondos) embebidos como SVG tintable y pintados en un solo tono.
- Mapa coherente de los 82 lenguajes y ecosistemas a iconos reconocibles y
  serenos: React (`atom`), Gradle/paquetes (`package`), Docker (`container`),
  Rust (`settings`), JSON (`braces`), SQL (`database`), Markdown
  (`book-open-text`), Swift (`bird`), Ruby (`gem`), Java (`coffee`), Go
  (`rabbit`), Objective-C (`apple`) y familias de sistemas/configuración.
- Navegación y acciones unificadas con Lucide: Tareas, Equipo, Completadas,
  Registro, Ajustes, Más, Archivos, Chat, búsqueda, carpeta, nuevas tareas,
  invitar, sincronizar, Empezar/Continuar/Completar/Ver agente, Reabrir,
  Desbloquear, Archivar, badges de commit/PR y cierre de modales.
- Licencia ISC de Lucide incluida en `assets/icons/LUCIDE-LICENSE.txt`, en los
  paquetes de release y en el instalador de Windows.

### Tarjetas, grafito neutro y radios mínimos

- Superficie oscura recalibrada a **grafito neutro** (fondo #101113, superficie
  #17181C, tarjeta #1B1C21, menú #1C1D22) con texto #ECEEF1 y contraste AA/AAA
  conservado también bajo el velo de comodidad visual.
- Escala de radios reducida a lo esencial: 4 keycaps, 6 controles y campos,
  8 superficies flotantes, 10 tarjetas/modales y 12 burbujas; se acabó el
  redondeo excesivo de 14–16 px. Modales con borde hairline y sombra serena.
- Landing: tarjetas de descarga en #101113 con borde hairline, hover #17181B,
  recomendada con borde sutil y radio 10; badges y controles compactos.
- 670 pruebas verdes / 7 ignoradas por red; `fmt --check` y `clippy -D
  warnings` limpios; verificación visual en Xvfb del explorador con iconos
  Lucide, visor, modal de tarea, Tareas y Completadas.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.12.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.11 — 2026-12-16

### Iconos reales por lenguaje (sin puntos)

- El explorador, la paleta `Ctrl+P`, la cabecera del visor, la actividad del
  agente y el modal Cambios usan **iconos reales por lenguaje** de la fuente
  Nerd Font embebida (`OpenMono-icons.ttf`), no puntos de colores: 82 lenguajes
  y ecosistemas con glifo propio, especialización React para `.tsx`/`.jsx` y
  Gradle, y pruebas que validan cada glifo en el atlas de `egui`.
- El estado de GitHub conserva el icono real de GitHub; nada de marcadores
  genéricos en la interfaz.

### GitHub funciona de verdad

- **Crear repositorio desde cualquier carpeta**: si el proyecto aún no es Git,
  JET inicializa el repositorio, oculta `.team/` con el exclude local y crea el
  commit inicial (o uno vacío si la carpeta no tiene archivos) antes de publicar.
  La sesión OAuth nativa o el perfil de `gh` se inyectan tanto en `gh` como en
  Git para que el push autentique en repositorios privados; si `gh` crea el
  repositorio y falla sólo el push, JET completa el push y conserva el remoto.
- **Conectar un repositorio existente** funciona también en carpetas sin Git:
  se inicializa el repositorio, se trae la rama principal por defecto y, si hay
  archivos locales con el mismo nombre, se conservan como cambios frente al
  remoto y se materializan únicamente los archivos remotos que faltan. `origin`
  se restaura si la conexión falla antes de completarse.
- **Sincronización y workers al vuelo**: al crear o conectar un repositorio se
  reactivan los workers de sincronización y actividad de archivos sin reiniciar
  la app; el helper local `git-credential` (o el perfil aislado de `gh`) se
  respalda y se restaura al cerrar sesión nativa. El estado de GitHub y la
  cuenta nativa ya se consultan antes de que el proyecto tenga Git, así no hace
  falta repetir el login al crear o conectar.
- El modal de GitHub muestra la cuenta activa sin errores artificiales de
  «observador»; los errores de acción van separados del estado de conexión y
  los textos de validación/conexión son limpios. Se aceptan `owner/repo`,
  `github.com/owner/repo`, `www.github.com/owner/repo` y URLs con o sin `.git`.

### Pulido visual de élite

- **Tareas activas y Completadas**: filas editoriales planas con hairlines,
  hover/selección tonal y metadatos compactos; sin tarjetas permanentes. En
  Completadas el cierre se resume en dos líneas con badges clicables de commit
  y PR, acción clara **Reabrir/Restaurar** con icono circular dentro de la fila
  y kebab `⋯`.
- **Colaboradores mínimos junto a Más**: como máximo 1 o 2 avatares de 22 px
  con jerarquía visual y movimiento suave, invitación discreta y sin chip `+N`;
  JET no aparece como colaborador y la cuenta propia se incluye. El panel
  desplegable mantiene a todo el equipo sin recortes.
- **Agente detenido**: pantalla negra pura con el aviso centrado y la acción
  discreta «Reiniciar sesión», tanto con proceso vivo como ya liberado
  (`process None`), sin bandas grises ni el antiguo error de apertura.
- **Cambio de carpeta**: overlay de carga alineado con la interfaz real, barra
  de terminal plegada de 44 px y esqueleto limpio, sin bloques grises ni saltos
  de layout.

### Verificación

- 668 pruebas verdes y 0 fallos (7 ignoradas por red/entorno); `fmt --check` y
  `clippy --workspace --all-targets -- -D warnings` limpios.
- Verificación visual en Xvfb 1360×860: listas activas y Completadas, pila de
  colaboradores pequeña junto a Más, overlay de cambio de carpeta, «Agente
  detenido» y flujo real del modal GitHub crear/conectar con `gh` y remoto
  locales simulados (incluido push de `team-sync`, conservación de archivos
  locales y restauración del helper al cerrar sesión).

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.11.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.10 — 2026-12-16

### Colaboradores estilo Canva

- **Pila de colaboradores en la cabecera**, fuera de cualquier card, junto a
  Archivos/Chat/Más: avatares reales de GitHub, anillo de presencia, chip `+N`
  si hay más personas y chevron que rota al desplegar.
- El panel nace **anclado bajo la pila** con apertura/cierre suave (opacidad +
  desplazamiento, 180 ms), filas con hover animado y altura corregida para que
  nunca se recorte la última persona.
- Hover en la pila: los avatares se separan con suavidad y muestran el resumen
  de cada persona; el botón `+` invita con GitHub.
- Roster unificado: equipo JET + colaboradores con acceso directo en GitHub,
  sin duplicados; las cuentas externas abren la gestión de acceso en GitHub.
- Cursores de presencia con interpolación exponencial por frame (movimiento
  fluido estilo lienzo colaborativo) y respeto a reducir movimiento.

### Invitación y GitHub más limpios

- El modal de invitación muestra candidatos del repositorio con su avatar real
  de GitHub y rol; si GitHub no está conectado ofrece **Abrir GitHub**.
- Las listas de personas con acceso e invitaciones pendientes del panel GitHub
  usan avatares reales.
- Toast de invitación honesto: indica si el mensaje se copió al portapapeles
  y textos de invitación más claros.
- 655 pruebas verdes (7 ignoradas por red/entorno), `fmt` y `clippy -D warnings`
  limpios; verificación visual en Xvfb 1360×860 y 980×700.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.10.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.9 — 2026-12-15

### Rendimiento y fluidez del visor

- **Carga asíncrona de archivos**: leer, resaltar con `syntect` y construir el
  AST con `tree-sitter` sale del hilo de UI a un worker `jet-file-preview` con
  token de generación. Abrir un archivo grande muestra «Cargando archivo» al
  instante y permite seguir usando el explorador, quick open o cambiar de
  archivo; un resultado tardío ya no pisa la selección actual.
- **Caché acotada** por sello de tamaño y modificación (8 archivos / 32 MB):
  volver a un archivo reciente es instantáneo; si cambia en disco se recarga.
- **Árbol virtualizado** con `show_rows` y detección de lenguaje perezosa solo
  para filas visibles: ya no recorre ni abre cabeceras de todo el repositorio
  al entrar en Archivos.
- `git ls-files` usa timeout de 5 s para no bloquear la UI si Git se cuelga.
- El buscador interno se recalcula cuando termina la carga asíncrona.
- Pruebas nuevas: carga no bloqueante, caché e invalidación por cambio,
  archivo binario, detección perezosa y aplanado del árbol; 652 pruebas verdes.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.9.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.8 — 2026-12-15

### Visor y detección de lenguajes

- Motor **Nivel 2**: resaltado TextMate con `syntect` + `two-face` (Rust puro)
  y tema propio **JET Warm Editorial**; negritas/cursivas, comentarios
  multilínea, strings, diffs unificados coloreados y puntos de color por
  lenguaje en árbol, quick open, cabecera y actividad del agente.
- Motor **Nivel 3**: AST real con `tree-sitter` para Rust, TypeScript/TSX,
  JavaScript/JSX, Python, Go, Dart, C, C++ y JSON; panel **Símbolos** con
  filtro y salto, breadcrumb estructural, plegado de bloques y aviso de
  errores sintácticos.
- Detección corregida: `Gemfile`/`Rakefile`/`Podfile` → Ruby,
  `.editorconfig` → Config, `.bashrc`/`.zshrc` → Shell,
  `build.gradle`/`Jenkinsfile` → Groovy, `.gitignore` → Ignore y etiquetas
  propias para Dockerfile, Makefile, Just y Dotenv.
- Catálogo ampliado a **80+ lenguajes**: se suman Groovy, Objective-C/C++,
  MATLAB, Pascal, Elm, Crystal, Nim, Tcl, AWK, Ada, VHDL, Verilog,
  SystemVerilog, Vim script, Racket, D, CoffeeScript, GDScript, GLSL, WGSL,
  reStructuredText, AsciiDoc, LaTeX, Vue, Svelte, Astro y Puppet.
- Detección por contenido: shebang robusto (`env -S`, versiones, BOM,
  `FOO=bar`), modelines de Vim/Emacs, firmas `<?php`/`<?xml`/HTML/JSON y
  desambiguación de `.m` entre Objective-C y MATLAB.
- La gramática se elige por lenguaje detectado: scripts `.txt` con shebang
  ya no caen en texto plano, F# no se pinta como GLSL y PowerShell dispone
  de lexer de respaldo con comentarios, cadenas, variables y cmdlets.
- Árbol, quick open, filas de actividad y cabecera del diff reutilizan la
  misma detección cacheada por contenido.

### Calidad

- 648 pruebas en verde en el workspace (7 ignoradas por red/entorno), `fmt`
  y `clippy --workspace --all-targets -D warnings` limpios.
- Verificación visual en Xvfb del visor con `.editorconfig`, `Gemfile`,
  `build.gradle`, `calc.m` (MATLAB), `model.m` (Objective-C), `script.ps1`
  (PowerShell), `script.txt` (Shell por shebang), `main.fs` y `page.vue`.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.8.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.7 — 2026-12-15

### MCP y agentes

- MCP Tasks (2025-11-25): tareas MCP con notificaciones de progreso,
  cancelación y `jet_attention` para decisiones humanas estructuradas.
- Plano de control en SQLite WAL: revisiones CAS, Outbox transaccional y
  sincronización de Atención entre procesos.
- Prueba de carrera en `tasks/list` canalizado y paginación.

### Interfaz

- Iconos familiares: `⋯` en Más, carpeta en proyecto, chevron en terminal,
  play en Continuar, equipo, rama Git, lista con viñetas y engranaje.
- Cards con contraste armónico: superficie y borde en reposo, hover y
  selección coherentes, 14 px de aire interior y foco alineado al borde.
- Borde sutil en las burbujas propias del chat.
- **Tareas** vuelve a estar en el menú Más para regresar desde Completadas o
  Registro.
- **Ver agente** usa un ojo en lugar de la flecha circular que parecía un
  anillo; el modal «Enviar a un agente» muestra sus botones sin scroll.

### Visor y revisión

- El visor reconoce más lenguajes (Zig, Dart, Scala, Elixir, Erlang, Haskell,
  OCaml, F#, Clojure, Lisp, R, Julia, Perl, PowerShell, Batch, HCL, Protobuf,
  GraphQL, Nix, Solidity, Assembly, INI, Fortran y CMake) y scripts sin
  extensión por shebang.
- Abrir «Cambios» en una carpeta sin Git explica el motivo en lugar de
  mostrar la ayuda críptica de `git diff --cached`.

### Terminal

- Detener un agente desde la UI o al salir de la TUI muestra un aviso neutro
  **«Agente detenido»**; ya no pinta una banda roja de error ni marca la
  pestaña como fallida.

### Distribución

- Preparación de MSIX para Microsoft Store (manifiesto, assets y script);
  pendiente de cuenta y envío.
- Landing: correo de contacto correcto y prueba de versión derivada del HTML.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.7.exe`
  (CRT estático, sin `VCRUNTIME140.dll`; sin Authenticode).
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.6 — 2026-12-13

### Windows

- `jet.exe` y `team.exe` se enlazan con CRT estático: ya no importan
  `VCRUNTIME140.dll` ni dependen del VC++ Redistributable. Un Windows limpio
  puede arrancar la app después del instalador.
- Verificado con `llvm-readobj --coff-imports`: los tres ejecutables
  (incluido `JET-Setup-0.1.6.exe`, que ya era estático) quedan sin runtime
  dinámico de MSVC.
- `SHA256SUMS` y GPG se mantienen; sin Authenticode, SmartScreen puede avisar.

### Descargas

- Linux tar.gz, `.deb` y AppImage.
- Windows ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.6.exe`.
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.5 — 2026-12-12

### Marca

- Logo nuevo: J geométrica y cursor ámbar sobre cuadrado cálido, legible a
  16 px. Fuente SVG, PNG de 512 y `jet.ico` con 16/24/32/48/64/128/256.
- El icono viaja en la ventana y en los recursos PE de `jet.exe` y
  `JET-Setup.exe`; el acceso directo de Windows usa el mismo icono.
- La bienvenida vuelve a ser solo texto: la marca vive en el icono de la app,
  no repartida por la interfaz.

### Chat

- Se puede seleccionar el texto de una burbuja con el ratón y copiarlo con
  `Ctrl+C`. El menú contextual (Copiar mensaje, Responder) se ancla al clic
  derecho sin bloquear la selección; el pill flotante sigue copiando exacto.

### Pruebas

- Regresión de los assets del icono (7 tamaños, límites del ICO, PNG RGBA de
  8 bits en 256) y del ciclo abrir/cerrar del menú contextual.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.5.exe`.
  Los tres ejecutables llevan el icono de la app; la pasada en hardware
  nativo sigue pendiente y no se oculta en la guía de beta.
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.4 — 2026-12-10

### Seguridad y confianza

- OAuth nativo de GitHub para `git push` HTTPS y secretos de Actions, sin
  `gh auth login`.
- Helper `git-credential` local, solo para `github.com`; no imprime el token.
- Firma GPG de producción, huella fijada y verificación obligatoria en Linux y
  macOS.
- SBOM CycloneDX y auditoría de dependencias en CI.
- Licencia MPL-2.0 para código y CC BY 4.0 para documentación.
- `SECURITY.md`, `PRIVACY.md`, `TELEMETRY.md`, `TRADEMARKS.md`.

### Producto

- Cancelación MCP real: mata el comando en curso, no solo el siguiente.
- Cambiar de proyecto guarda el handoff de los agentes y detiene su PTY.
- Reiniciar conserva tarea y prompt exacto.
- Accesibilidad validada con Orca/AT-SPI.
- Refactor completo: ningún archivo de `jet-app` supera 3k líneas.
- Windows MSVC compila, clippy y enlaza tests con `cargo-xwin`.

### Descargas

- Linux tar.gz, .deb y AppImage.
- Windows ZIP, portable y `JET-Setup-0.1.4.exe` de un solo archivo.
- macOS: instalador que compila la fuente actual.
- `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.3 — 2026-12-03

- Rediseño compacto, terminal única, autopiloto y ecosistema real.

## 0.1.2 — 2026-12-01

- Terminal integrada, OAuth nativo, OpenMono y distribución raw.

## 0.1.1 — 2026-11-30

- UI plana, ajustes Sí/No, chat con Enviar.

## 0.1.0 — 2026-11-29

- Primera release pública.
