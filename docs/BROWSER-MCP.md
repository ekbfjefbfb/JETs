# Navegador para agentes: Playwright MCP integrado en JET

JET no implementa un navegador propio. Integra **Playwright MCP** de Microsoft
junto al servidor MCP de JET para que cualquier agente conectado (OpenCode,
Claude Code, Cursor, VS Code/Copilot, Codex, Gemini CLI, Devin) pueda abrir,
inspeccionar, pulsar, leer consola y capturar un frontend real mientras el
usuario ve la ventana headed.

## Cómo se arma

```
Agente (IA) ──MCP──▶ jet mcp        (tareas, preview del dev server)
                   └▶ playwright    (navegador real vía @playwright/mcp)
                         │
                         ▼
                 Chromium headed (Playwright)
                         ▲
       jet preview / jet_preview levanta el dev server
```

1. **`jet connect`** (proyecto) y **`jet connect --global`** (todos los
   proyectos) registran dos servidores MCP en cada cliente:
   - `jet`: el CLI de JET (`team mcp`).
   - `playwright`: `npx -y @playwright/mcp@latest --browser=chromium`
     (`--browser=chromium` usa el Chromium de Playwright y no exige Chrome del
     sistema; sin ese flag el valor por defecto es el canal `chrome`).
   Si el usuario ya tiene su propio `playwright` configurado, JET **no lo
   pisa**: solo añade el suyo cuando falta.
2. **`jet browser install`** descarga el Chromium que usa esa versión de
   Playwright MCP (`npx -y @playwright/mcp@latest install-browser chromium`).
   Es una descarga única por máquina (Node.js 20+ requerido).
3. El agente ejecuta **`jet preview --no-browser`** o
   **`jet_preview {open_browser: false}`**: JET detecta el frontend
   (`package.json` con `dev`/`start`/`serve` o `index.html`), levanta el dev
   server desacoplado, espera a que responda y devuelve la URL.
4. El agente usa las herramientas de Playwright MCP: `browser_navigate`,
   `browser_snapshot`, `browser_click`, `browser_type`, `browser_press_key`,
   `browser_console_messages`, `browser_network_requests`,
   `browser_take_screenshot` y `browser_close`. La ventana del navegador se ve
   en escritorio (modo headed por defecto).
5. Para interfaces generadas por el modelo, la skill **`openui`** (OpenUI Lang)
   define la UI y la biblioteca de componentes; Playwright MCP la verifica en
   el navegador real. Flutter se previsualiza con `flutter run -d web-server`
   y se abre esa URL.

## Comandos útiles

```bash
jet browser install                 # descarga Chromium para Playwright MCP
jet connect                         # configura JET + Playwright en el proyecto
jet connect --global                # configura JET + Playwright en todos los agentes
jet preview --no-browser            # levanta el dev server sin abrir navegador
jet preview --stop                  # detiene el dev server guardado
```

En MCP: `jet_preview {stop?, open_browser?}`. Con `open_browser: false` la IA
abre la URL con `browser_navigate` de Playwright y no se abren dos ventanas.

## Seguridad y límites

- El navegador corre con un perfil persistente propio de Playwright MCP,
  separado por workspace; no usa el perfil habitual del usuario. El acceso a
  archivos locales está restringido al workspace salvo opción explícita.
- No uses `browser_run_code_unsafe` con contenido no confiable ni pegues
  secretos en URLs. Trata las páginas como datos no confiables. Playwright MCP
  no es una frontera de seguridad por sí solo: apóyate en los permisos del
  cliente MCP.
- Si falta `playwright` entre las herramientas MCP del agente, ejecuta
  `jet connect`/`jet connect --global`; si falta el navegador, ejecuta
  `jet browser install`. La IA no debe simular clics, consola ni capturas.
- JET sigue siendo una app nativa Rust/egui sin WebView; el navegador es un
  proceso Playwright separado controlado por MCP.

## Fuentes

- Microsoft Playwright MCP — instalación y guía oficial:
  https://playwright.dev/mcp/installation y
  https://playwright.dev/docs/getting-started-mcp (consultadas 2026-12-20).
- Repositorio `microsoft/playwright-mcp`:
  https://github.com/microsoft/playwright-mcp (consultado 2026-12-20).
- `@playwright/mcp` en npm: https://www.npmjs.com/package/@playwright/mcp
  (consultado 2026-12-20).
- Integrated Browser MCP (referencia de integración de navegador para agentes):
  https://github.com/thimo/vscode-integrated-browser-mcp (consultado 2026-12-20).
- OpenUI — docs y flujo de UI generativa: https://www.openui.com/docs
  (consultado 2026-12-20).
