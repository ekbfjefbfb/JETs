# Investigación UX 2026

Este documento registra las fuentes que guían las decisiones de interfaz de JET y cómo se
traducen en reglas concretas. No es una bibliografía decorativa: cada decisión de la app debe poder
rastrearse hasta un principio de percepción, una convención de plataforma o una prueba de uso.

## Fuentes principales

- **Apple Human Interface Guidelines 2026 — Layout y Typography.**
  La jerarquía se construye con tamaño, peso, color y espacio; el contenido importante va arriba y a
  la izquierda; se agrupa con espacio negativo antes que con líneas; se usa revelación progresiva
  para no mostrar todas las opciones a la vez. En macOS el texto mínimo recomendado es 10 pt y los
  controles por defecto miden 28×28 pt.
  https://developer.apple.com/design/human-interface-guidelines/layout
  https://developer.apple.com/design/human-interface-guidelines/typography

- **Material Design 3 — Shape y corner radius scale 2026.**
  La escala es 0, 4, 8, 12, 16, 20, 28, 32, 48 y full. Los componentes grandes usan radios mayores;
  los componentes densos de información no deben usar radios grandes. Los radios anidados se
  ajustan ópticamente (radio exterior − padding ≈ radio interior) para que las esquinas no se vean
  desbalanceadas.
  https://m3.material.io/styles/shape/corner-radius-scale

- **Linear — A calmer interface for a product in motion (marzo 2026).**
  “No compitas por atención que no te has ganado”: la navegación y el chrome deben retroceder; se
  reducen iconos y tratamientos de color; la estructura debe sentirse sin que el usuario vea una
  colección de bordes y separadores.
  https://linear.app/now/behind-the-latest-design-refresh

- **Command palette / búsqueda — DesignSystems.one, Setproduct (2026) y 21st.dev (2026).**
  Un palette nunca debe abrirse vacío: con la consulta vacía muestra recientes y sugerencias. El
  foco se queda en el campo; las flechas mueven la selección; Enter ejecuta; Esc cierra. Los
  resultados deben explicar por qué coinciden, con resaltado del texto. El estado sin resultados
  necesita una salida, no una frase muerta.
  https://www.designsystems.one/design-systems/patterns/search-and-command
  https://www.setproduct.com/blog/command-palette-ui-design-guide
  https://21st.dev/blog/react-command-palette-components

- **Nielsen Norman Group — Empty states y búsquedas sin resultados.**
  Un estado vacío debe comunicar el estado del sistema, enseñar qué se puede hacer y ofrecer una vía
  directa para empezar. En búsquedas sin resultados hay que explicar claramente que no hubo
  coincidencias y ofrecer un camino de recuperación; nunca dejar al usuario en un callejón sin
  salida.
  https://www.nngroup.com/articles/empty-state-interface-design/
  https://www.nngroup.com/articles/search-no-results-serp/

- **Leyes de HCI aplicadas.**
  Fitts: objetivos grandes y cercanos; JET mantiene un hit mínimo de 44 px aunque el visual sea más
  pequeño. Hick: menos opciones por pantalla y `Más` para lo secundario. Miller: agrupación por
  proximidad y secciones cortas. Tesler: la complejidad de sincronización, Git y agentes se absorbe
  en workers y valores por defecto. Doherty: respuestas locales por debajo de 400 ms y sin spinners
  que bloqueen. Estética-usabilidad y Gestalt: alineación, cierre, similitud y proximidad antes que
  adornos.
  La investigación de referencia de CHI/CMU, MIT Media Lab, Stanford d.school, University of
  Washington, Tsinghua, Zhejiang y Peking University se usa como marco de evaluación, no como
  autoridad decorativa: cada decisión debe sobrevivir a una prueba de uso real.

## Decisiones de JET

### Búsqueda de archivos

- El disparador visible es el buscador centrado de la cabecera con `Ctrl/Cmd+P`; no hay un segundo
  campo dentro del árbol.
- Al abrir con la consulta vacía se muestran los archivos recientes. Si no hay recientes, se
  muestran los primeros archivos del proyecto. El palette nunca abre en blanco.
- Los resultados se agrupan como `Recientes`, `Archivos` o `Coincidencias`; el contador dice
  `N archivos`.
- El nombre y la ruta resaltan la parte que coincide; el resto queda en tono secundario. El
  resaltado explica el ranking.
- Las flechas mueven la selección sin sacar el foco del campo; Enter abre; Esc limpia la consulta y
  un segundo Esc cierra. El pie cambia de `Esc cerrar` a `Esc limpiar` según el estado.
- Sin coincidencias se muestra el término, una acción `Limpiar búsqueda` y la salida de teclado. No
  hay un estado muerto.
- El visor vacío ofrece `Buscar archivo` como acción directa; además del árbol, el usuario tiene un
  camino explícito para empezar.

### Radios

| Token | Valor | Uso |
| --- | --- | --- |
| `RADIUS_XS` | 4 | keycaps, iconos pequeños, marcas |
| `RADIUS_CONTROL` | 8 | botones, campos, combos, chips seleccionables |
| `RADIUS_FLOATING` | 12 | menús, popovers, Quick Open, asa de chat |
| `RADIUS_CARD` | 14 | modales, toasts, tarjeta contextual de GitHub |
| `RADIUS_BUBBLE` | 16 | burbujas de chat |
| filas/paneles | 0 | tablero, listas, árbol, divisores |

Las filas y paneles no llevan radio: son superficies de trabajo, no tarjetas. Los campos y botones
comparten 8 para que la densidad no se vuelva blanda. Los flotantes usan 12 y las tarjetas 14; las
burbujas 16 porque son objetos conversacionales. Los iconos dibujados a mano conservan radios de 1–3
porque son trazos, no contenedores.

### Tipografía y chrome

- Geist Sans Regular para cuerpo y Medium para títulos, botones y etiquetas. Semibold solo en la
  marca y los headings del sistema.
- Ningún texto informativo por debajo de 10.5 px; cuerpo 13–14 px.
- Sin azul en el chrome. Carbón cálido, blanco cálido para acción, verde salvia para éxito, ámbar
  para agente/atención y rojo apagado para riesgo.
- Sin puntos, checks, asas, subrayados ni separadores decorativos. Los únicos trazos son funcionales:
  lupa, documento, chevrons, cerrar y la marca GitHub.

### Vacíos y recuperación

- Los estados vacíos del tablero, Archivos y Quick Open explican qué falta y ofrecen la siguiente
  acción. No se muestran tarjetas vacías ni ilustraciones.
- Los errores de carga no se confunden con “no hay datos”: el texto distingue cargando, error y
  vacío real.
- Un estado sin resultados siempre tiene `Limpiar búsqueda` o `Ver tareas activas` como salida.

## Futuro inmediato (2026)

La auditoría de producto de diciembre de 2026 fija seis tendencias que JET debe incorporar sin
romper su núcleo nativo:

- **La atención humana es el recurso escaso.** Con agentes en paralelo, el cuello de botella deja de
  ser generar código y pasa a ser decidir qué merece atención. La interfaz debe filtrar, agrupar y
  escalar solo decisiones con impacto; no convertir cada evento en un toast.
  Fuente: Thoughtworks, *Designing agentic delivery for bounded context and bounded human attention*
  (29 sep 2026), https://www.thoughtworks.com/insights/blog/architecture/designing-agentic-delivery-for-bounded-context-and-bounded-human-attention
- **Preguntar menos y preguntar mejor.** Un agente que comparte humano con otros debe decidir si
  buscar, preguntar o seguir con lo que no depende de la respuesta; ordenar preguntas por coste de
  atención, no por orden de llegada.
  Fuente: Wang, Liu y Wang, *When Should AI Agents Ask? Clarification Requests Under Limited Human
  Attention* (arXiv:2610.41129, 30 oct 2026), https://arxiv.org/abs/2610.41129
- **Autonomía acotada con guías, sensores y puertas humanas selectivas.** Las reglas se aplican
  antes de actuar; los tests, tipos y builds verifican después; la persona solo confirma decisiones
  irreversibles o de gran radio. El éxito silencioso y el fallo verboso son el patrón correcto.
  Fuente: Thoughtworks (2026), misma URL; Google Cloud, *Choose a design pattern for your agentic AI
  system* (revisado 28 may 2026), https://cloud.google.com/architecture/choose-design-pattern-agentic-ai-system
- **Tecnología calmada.** La interfaz debe moverse entre periferia y centro: informar sin exigir
  foco, usar la tecnología mínima y seguir siendo usable cuando falla.
  Fuente: Amber Case, *Principles of Calm Technology*, https://calmtech.com/
- **Coordinación adaptativa, no un modo único.** La implicación humana y la saliencia del agente
  cambian según riesgo, confianza y momento; la interfaz debe adaptarse sin obligar al usuario a
  configurar un modo para cada tarea.
  Fuente: Amazon Science, *Designing user experience for agentic AI: A framework for human-AI
  coordination* (11 mar 2026), https://www.amazon.science/blog/designing-ai-agents-that-know-when-to-step-back
- **Interoperabilidad por protocolo abierto.** MCP es el estándar de facto para conectar agentes con
  herramientas y datos; la especificación 2026-07-28 es stateless y el proyecto vive bajo la Agentic
  AI Foundation. JET ya expone 26 herramientas MCP: ese es su activo estratégico.
  Fuente: Model Context Protocol, *Two Years of MCP Builders* (24 nov 2026),
  https://blog.modelcontextprotocol.io/posts/mcp-turns-two/

Decisiones para JET:

1. Conservar el núcleo Rust, el estado local y el MCP; no embeber Node ni un WebView para seguir una
   moda.
2. Medir la interfaz por atención: menos notificaciones, más resúmenes accionables y una sola
   decisión primaria por superficie.
3. Tratar la verificación como producto: `jet verify` antes de cerrar y un resumen corto de
   intención, cobertura y riesgo en la tarea.
4. Persistir contexto de trabajo (vista, borradores, sesión) antes de añadir más funciones.
5. Integrar agentes externos por MCP/ACP como procesos, con permisos y límites explícitos.

## Verificación

- `cargo fmt --all -- --check`
- `cargo clippy --workspace --all-targets -- -D warnings`
- `cargo test --workspace` (suite completa; última auditoría: 531 verdes, 7 ignoradas por red/entorno)
- `scripts/qa.sh` (E2E con dos clones, sync, tareas y chat)
- Revisión visual en Xvfb a 1440×900 y ventanas estrechas, con foco de teclado y capturas de
  Tareas, Archivos, Quick Open con y sin resultados, detalle, Nueva tarea, Ajustes, Invitar y Chat.
