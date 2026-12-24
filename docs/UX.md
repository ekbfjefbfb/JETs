# Investigación y referentes de UX

Este documento conserva las fuentes que sostienen las decisiones de producto. La especificación
vigente de la interfaz está en **[docs/ui-ux.md](ui-ux.md)** y la auditoría por pantalla en
**[docs/UI-AUDIT.md](UI-AUDIT.md)**.

## Referentes

- **Don Norman** — modelo conceptual, affordances, feedback inmediato y recuperación de errores.
  Fuente: *The Design of Everyday Things*; [IxDF, Don Norman](https://ixdf.org/literature/topics/don-norman).
- **Jakob Nielsen** — 10 heurísticas de usabilidad y evaluación heurística.
  Fuente: [Nielsen Norman Group](https://www.nngroup.com/people/jakob-nielsen/).
- **Steve Krug** — *Don’t Make Me Think*: una decisión por pantalla, acciones autoexplicativas.
- **Alan Cooper** — objetivos del usuario y personas; la bandeja enfocada aplica ese modelo.
- **Susan Weinschenk y Jared Spool** — carga cognitiva, atención y psicología aplicada.
- **Leyes de UX** — Fitts, Hick, Jakob, Miller, Tesler, Doherty, estética-usabilidad y Gestalt.
  Fuente: [Laws of UX](https://lawsofux.com/).
- **Baymard Institute** — investigación empírica sobre formularios, checkout y fricción.
  Fuente: [baymard.com/research](https://baymard.com/research).

## Investigación HCI citada

- **Carnegie Mellon University, HCII** — referencia mundial en interacción humano-computadora.
- **Stanford d.school** — Design Thinking y prototipado centrado en personas.
- **MIT Media Lab y CSAIL** — interfaces tangibles e interacción avanzada.
- **University of Washington, DUB** — accesibilidad e interacción social.
- **Tsinghua University y Zhejiang University** — HCI, diseño inteligente y visualización a escala.
- **ETH Zúrich y UCL Interaction Centre (UCLIC)** — ergonomía, ética y estándares.
- **Don Norman, Jakob Nielsen, Ben Shneiderman, Brad Myers, Hiroshi Ishii** — pioneros cuyas leyes y
  patrones siguen definiendo la disciplina.

## Apple HIG aplicada

- **Jerarquía, armonía y consistencia** como principios rectores.
- **Layout:** orden por importancia, alineación, agrupación, revelación progresiva y separación entre
  controles y contenido.
- **Materials:** la capa funcional se distingue del contenido; en la interfaz nativa se traduce en
  tono, hairlines y elevación sutil, no en blur decorativo.
- **Toolbars y sidebars:** pocos elementos, acciones secundarias en un menú `Más`, navegación
  reconocible y paneles que no tapan el contenido.
- **Panels:** inspectores que actualizan su contenido con la selección y respetan anchos mínimos.
- **Typography:** cuerpo de 13–15 px, metadatos de 11–12 px, sin texto informativo por debajo de 11 px.
- **Motion:** 120–180 ms, curvas de salida, sin animación continua.

## Evidencia 2026 consultada

- **NN/g, 24 de abril de 2026** — [10 Guidelines for Designing Your Site’s AI Chatbots](https://www.nngroup.com/articles/ai-chatbots-design-guidelines):
  un único punto de entrada, disponible en todas las vistas y con divulgación progresiva.
- **Quality and User Experience, 20 de octubre de 2026** — [UX heuristics for digital applications in
  identity ecosystems](https://doi.org/10.1007/s41233-026-00081-0): transparencia del estado,
  consentimiento y soberanía para cancelar o revocar.
- **NDSS 2026, KAIST/University of Maryland** — [Connecting the Dots](https://www.ndss-symposium.org/ndss-paper/connecting-the-dots-an-investigative-study-on-linking-private-user-data-across-messaging-apps/):
  no inferir identidades por avatares; exigir confirmación y vínculo revocable.
- **Universidad de Tsinghua, 3 de noviembre de 2026** — [AI 编程进阶, lección 4](https://edu.cs.tsinghua.edu.cn/ai-prog/course/04):
  recuperación de errores con material original y cambios pequeños y verificables.

## Handoff hacia agentes y superficies separadas

La autonomía no se delega a ciegas. La revisión de patrones de 2026 coincide en cuatro condiciones:

- **Estado visible:** el agente debe mostrar qué está haciendo y en qué tarea, también en segundo plano.
- **Control inmediato:** detener, pausar o tomar el control sin reiniciar el trabajo.
- **Contexto transferido:** objetivo, rama, archivos, criterios y límites viajan con la tarea.
- **Superficies separadas:** conversación, actividad y notificaciones no se mezclan en una sola lista.

Fuentes consultadas:

- **Agentic AI UX Checklist, 3 de octubre de 2026** — permisos, aprobaciones, estado visible, detener y revisar el registro posterior.
  [uxpickle.com/templates/agentic-ai-ux-checklist](https://uxpickle.com/templates/agentic-ai-ux-checklist)
- **Apple HIG, Generative AI** — transparencia, expectativas de capacidad, privacidad y controles para refinar o revertir.
  [developer.apple.com/design/human-interface-guidelines/generative-ai](https://developer.apple.com/design/human-interface-guidelines/generative-ai)
- **Microsoft HAX / agent principles** — estado del agente visible y control humano durante la ejecución.
  [microsoft.com/haxtoolkit/ai-guidelines](https://www.microsoft.com/en-us/haxtoolkit/ai-guidelines)
- **UX Patterns Guide, Activity Feed** — separar actividad, notificaciones, chat y auditoría; no volcar eventos de presencia o conversación en el feed.
  [uxpatternsguide.com/patterns/activity-feed](https://uxpatternsguide.com/patterns/activity-feed)

Aplicación en JET: la tarea viaja con contexto, rama y archivos; el agente se abre siempre en el
PTY integrado de abajo; el estado «Agente · ID» es visible en la
barra superior, la fila de la tarea, el detalle y el chat; «Detener» está disponible cuando
corre en el PTY; y los mensajes de chat no entran en el Registro. El chat agrupa por autor,
separa por día (Hoy/Ayer), muestra presencia, permite copiar cada mensaje y marca a los
participantes IA.
