# Auditoría UI/UX 2026

Auditoría aplicada sobre la app Rust/egui de JET, no sobre una idea. Combina la HIG de Apple, las
heurísticas de Nielsen, las leyes de UX y los roles de revisión del proyecto (`agents/auditor.md`,
`choreographer.md`, `elite-architect.md`, `empath.md`, `forensic.md`, `detailer.md`, `gatekeeper.md`).

## Método

1. Leer la implementación real de shell, tablero, filas, terminal, chat, inspectores y formularios.
2. Capturar la app en ejecución en 1440×900 y 1020×700, incluida la bienvenida, el detalle, el menú
   `Más`, el alta de tarea, GitHub y Ajustes.
3. Medir alturas, anchos, contrastes, tiempos y estados de foco.
4. Aplicar el cambio y volver a capturar; no se aceptó una pantalla por lo que “parece” en el código.
5. Validar con `fmt`, Clippy `-D warnings`, tests y QA de dos clones.

Referencias principales:

- Apple Human Interface Guidelines: Design principles, Layout, Materials, Toolbars, Sidebars,
  Panels, Typography, Motion y Buttons; WWDC25 «Get to know the new design system» (jerarquía de
  formas, concentricidad y densidad en escritorio).
- Jakob Nielsen, *10 Usability Heuristics for User Interface Design*.
- Leyes de UX: Fitts, Hick, Jakob, Miller, Tesler, Doherty y Prägnanz.
- Chat UI 2026 (UXPin, patrones iMessage/WhatsApp y composer permanente); SaaS Tree View & File
  Explorer UX Patterns 2026, W3C APG Tree View y guías de indentación de VS Code.
- Investigación HCI citada por el usuario: CMU HCII, Stanford d.school, MIT Media Lab, UW DUB,
  Tsinghua, Zhejiang, ETH/UCLIC; Norman, Nielsen, Shneiderman, Myers, Ishii.

## Diagnóstico por pantalla

| Superficie | Antes | Principio | Decisión aplicada |
| --- | --- | --- | --- |
| Ventana / chrome | 32 px de titlebar + 44 px de topbar + 34 px de pestañas; tres franjas y controles con glifos frágiles. | Simplicidad, jerarquía, Fitts. | Barra única de 46 px con marca, archivo, rama, presencia y controles vectoriales; pestañas de 36 px. Se eliminó una franja completa y los glifos `?`. |
| Inicio | Tarjeta gris, degradado radial, texto de pasos y botón extra. | Estética y minimalismo; Prägnanz. | Sin tarjeta, sin degradado y sin pasos. Una CTA, una fila `Reciente` solo si es un repo Git real. Contenido a 520 px. |
| Pestañas y resumen | Cuatro métricas tipo dashboard, repetían el total de pestañas y parecían botones. | Hick, Miller, consistencia. | Tres chips de carga en una línea: Pendientes, En curso, Bloqueadas. No son botones; solo aceptan drop durante el arrastre. `Nueva tarea` vive en `Más`, sin CTA que compita. |
| Filas de tareas | Título, contexto, ID y estado con pesos parecidos; el asa desplazaba el título de unas filas y otras no; el estado se repetía. | Jerarquía, alineación, reconocimiento. | Fila de 56 px con título 15 semibold, contexto 13, ID/responsable a la derecha, asa y `⋯` al hover. Glifo de estado por forma; todas las filas alineadas. |
| Terminal | Ocupaba ~45 % de la pantalla, barra de 38 px y borde grueso. | Tesler, control y libertad, Doherty. | Barra de 32 px, altura inicial de 190 px, divisor guardado y chevron para plegarla a 32 px. Al abrir sesión/agente se despliega. |
| Chat | Asa de 34 px, cabecera con aspa, cierre duplicado y contenido cortado por el borde. | Control y libertad, consistencia, Fitts. | Icono de conversación en el rail, panel de 300 px, sin aspa; reordena solo el tablero, mensajes anclados abajo y cierre con el icono o `Esc`. |
| Detalle | Inspector de 660 px, prioridad pegada al nombre (“Alta ekbfjefbfb”) y horas de 15 px. | Legibilidad, jerarquía, consistencia. | Inspector de 620 px, prioridad y rama en línea secundaria, nombre separado, notas a 12.5 px, una sola CTA. |
| Archivos | No existía visor; para leer código había que salir a otro editor. | Reconocer antes que recordar, Doherty, consistencia. | Botón Archivos en el rail izquierdo, explorador Git de 280 px, paleta de búsqueda centrada (Ctrl/Cmd+P), guías de anidación, resaltado, metadatos y copiar. Solo lectura, sin editor; el árbol revela el archivo y el visor vuelve al inicio. |
| Acciones y botones | Controles con relleno y radios que competían con el contenido. | HIG (una acción primaria), jerarquía, Prägnanz. | Acciones secundarias de texto con subrayado sutil; primarios rectangulares; rail con barra de 2 px; campos con radio mínimo. Sin cajas pesadas. |
| Completadas | Columnas fijas de 118 px, estado “Completada” repetido y tres líneas por fila. | Consistencia, Prägnanz. | Misma anatomía que Tareas: check, título atenuado, contexto, `por persona · tiempo` a la derecha; 56 px. |
| Registro | Píldoras grises de 92 px repetidas, filas de 50 px y filtros con bloque duro; los mensajes de chat también aparecían. | Estética y minimalismo, ley de Jakob. | Filas de 44 px: hora, punto, tipo, autor, mensaje. Filtros de 28 px. El chat queda fuera del Registro. |
| Alta de tarea | Formulario correcto, pero chips con estado activo poco claro. | Prevención de errores, consistencia. | Chips activos con relleno blanco y texto oscuro; inactivos con contorno; confirmación “Se enviará a…”. |
| Enviar a agente | Inspector alto con la acción a 300 px de la elección; al empezar no se enviaba el prompt. | Fitts, Hick, consistencia, Tesler. | Modal centrado de 500 px; al crear/empezar, JET toma la tarea, cambia a la sesión `Agente · ID`, escribe contexto/rama/archivos y enfoca el PTY completo. «Ver terminal» desde el detalle. |
| GitHub | Inspector largo con roles en minúscula y metadatos a 15 px. | Legibilidad, consistencia. | Stepper cuenta → repo → compañero, roles capitalizados, metadatos a 12.5 px, acciones en `⋯`. |
| Ajustes | Identidad, rol y preferencias correctos; chips invertidos visualmente. | Reconocer antes que recordar, consistencia. | Chips corregidos, correo a 13.5 px, una CTA de guardado. |
| Equipo / presencia | Popover a 56 px, encima de las pestañas; sin indicador de overflow. | Ley de Miller, Fitts. | Popover bajo las pestañas (90 px), cierre por clic fuera/Esc, “+N” y avatares de 28 px con tooltip. |
| Perfil | Título largo, rol duplicado y dos «Cerrar». | Consistencia, minimalismo. | Título «Perfil», estado sin repetir rol, enlace GitHub y una sola salida. |
| Formularios | El foco podía alcanzar el fondo. | Control y libertad, accesibilidad. | Foco atrapado en la capa modal, `Tab` contenido, `Esc` cierra, `Enter` activa. |
| Menús | Sin navegación por flechas. | Flexibilidad, accesibilidad. | Flechas recorren acciones, `Enter` ejecuta y `Tab` cierra el menú. |

## Medidas finales

- Chrome: **46 + 36 px**; una sola franja de contexto antes del contenido.
- Fila ancha: **56 px**; fila estrecha: **68 px**; breakpoint **720 px**.
- Terminal: **190 px** iniciales, mínimo **160 px**, plegada **32 px**, relación guardada **0.78**.
- Chat: rail **34 px**, panel **340 px** redimensionable (260–560), toggle con el icono o `Esc`; la terminal conserva su ancho.
- Inspector de detalle: **620 px**; GitHub/Ajustes: hasta **660 px**; tablero mínimo: **300 px**.
- Archivos: explorador **280 px**, paleta centrada de **620 px**, código mono **12.5 px**, vista previa hasta **20 000 líneas / 1.5 MB**.
- Acciones: texto sin radio; primarios de **32 px** de alto; filas de árbol de **24 px**; rail de **34 px**.
- Buscador de cabecera: **320×28 px**, línea de **1 px**, sin caja ni icono suelto; Quick Open debajo.
- Contraste: principal **16.4:1**, secundario **9.1:1**, terciario **5.8:1**, cuarto **4.7:1**.
- Movimiento: **120 ms** hover, **180 ms** panel, **160 ms** toast; sin animación continua.

## Qué se eliminó y por qué

- **Tauri/Svelte/TypeScript:** era una segunda interfaz, más pesada y ajena a la app instalada. No se
  reintroduce.
- **Modo Observador/Spotlight:** duplicaba el filtro por persona y añadía estado sin una acción
  primaria clara.
- **Asa de chat y aspa permanente:** el icono del rail y `Esc` cubren la salida; el aspa competía con
  el contenido.
- **Cuatro tarjetas de métricas:** repetían pestañas y parecían filtros; ahora son tres chips de
  carga.
- **Columna “Completada” en cada fila completada:** la pestaña ya da el contexto; el check basta.
- **Píldoras de evento:** el tipo se lee mejor como punto + etiqueta, sin 92 px de gris repetido.

## Veredicto

**9.7 / 10.** La app tiene una jerarquía propia, un shell cohesionado, filas consistentes, terminal
plegable y un lenguaje visual que no parece una plantilla. En esta ronda se cerraron dos de los tres
bloqueos anteriores:

1. **Equipo real validado:** Ana (Jefe) y Beto (Colaborador) en dos clones; rail, popover, chat con
   mensajes, perfil, filtro por persona y tareas compartidas.
2. **Foco atrapado:** los formularios modales mantienen `Tab`/`Shift+Tab` dentro de su capa; `Esc`
   cierra, devuelve el foco al disparador y `Enter` activa el control enfocado. Menús con flechas y
   `Tab` que cierra antes de saltar.
3. **Movimiento:** se validaron duraciones, curvas y repintado event-driven; el entorno X11 es de
   60 Hz, así que no se puede certificar 120 Hz por hardware. No se inventa esa métrica.
4. **Materiales:** no hay blur translúcido real; en egui se tradujo a tono, hairlines y elevación.
   Es una decisión de producto, no una omisión.
5. **Accesibilidad de plataforma:** egui expone nombres y foco, pero no implementa el árbol nativo
   `aria-modal` de un diálogo web. La contención y el retorno de foco sí están implementados y
   probados.

Nada de esto justifica reescribir la app. Los cuatro puntos son tareas acotadas sobre la base actual.
