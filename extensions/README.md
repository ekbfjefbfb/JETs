# Mercado de extensiones de JET

Índice público que consulta JET:

```
https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/extensions/index.json
```

Cada entrada declara un manifiesto validado (nombre, publisher, versión, tipo
MCP/LSP/DAP, comando argv, scope mínimo, red y entorno) y, si publica un
artefacto, su URL `https://` y su SHA-256 obligatorio. La app y
`jet extensions search|install` descargan el índice por https (con caché
local), verifican el SHA-256 del artefacto antes de instalarlo y nunca
ejecutan instalaciones en el hilo de la interfaz.

Los artefactos de ejemplo (`clock.mjs`, `system-info.mjs`, `git-info.mjs`) son
servidores MCP stdio reales en Node.js, sin dependencias externas.
