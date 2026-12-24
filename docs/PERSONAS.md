# Perfiles objetivo

## 1. Ingeniero individual con agentes

**Quién:** desarrollador senior, indie hacker, consultor técnico. Usa OpenCode,
Claude Code, Codex o Cursor a diario.

**Dolor:** varios agentes en terminales distintas, pierde el hilo, no sabe qué
tarea está en curso, mezcla ramas y no puede revisar quién hizo qué.

**Promesa:** una sola ventana con tareas, chat, GitHub y PTYs; continuidad al
cerrar; sin nube.

**Canal:** GitHub, Hacker News, r/LocalLLaMA, X, YouTube.

## 2. Tech lead de un equipo pequeño

**Quién:** 4–20 personas, varios agentes y ramas, revisión manual.

**Dolor:** el estado vive en chats y cabezas; no hay ownership; los cierres no
tienen evidencia; el agente termina sin que nadie lo sepa.

**Promesa:** bandeja por persona, evidencia en el cierre, Atención que solo
interrumpe cuando importa, handoff reanudable.

**Canal:** LinkedIn, newsletters de ingeniería, comunidades de CTO/EM.

## 3. Platform / DevEx

**Quién:** responsable de herramientas internas, MCP, CI y políticas.

**Dolor:** cada agente tiene su configuración; no hay control local; miedo a
dependencias y supply chain.

**Promesa:** MCP por stdio sin puertos, skills e instrucciones administradas,
releases firmadas, SBOM, sin telemetría.

**Canal:** GitHub, conferencias DevEx, blogs técnicos, Hacker News.

## 4. Agencia / freelance

**Quién:** varios clientes y repos, trabajo intermitente.

**Dolor:** cambiar de proyecto mata sesiones; los jobs siguen contra el repo
viejo; se pierde el contexto.

**Promesa:** cambio de proyecto con confirmación y handoff, aislamiento por
`.team/`, instalador de un solo archivo en Windows.

**Canal:** Upwork/foros freelance, YouTube, LinkedIn.

## 5. Mantenedor de un proyecto con contributors

**Quién:** proyecto con contributors e issues.

**Dolor:** triage manual, PRs sin contexto, colaboradores sin rol claro.

**Promesa:** issues como tareas, PRs enlazados por rama, roles, auditoría.

**Canal:** GitHub, comunidades de desarrollo, Discord de proyectos.

## Comprador enterprise (más adelante)

**Quién:** empresa regulada o equipo grande.

**Qué pide:** SSO, auditoría, políticas, soporte, SBOM, firmas, privacidad.

**Qué no compra:** una herramienta que llame a un backend opaco o que ejecute
agentes sin control.

**Modelo:** licencia propietaria + módulo enterprise + soporte. No se promete
SOC 2 hasta tenerlo.
