# UX de JET

Especificación vigente de la interfaz Rust/egui. La app es de escritorio, oscura y de una sola
ventana. El contenido manda; el chrome desaparece. Cada superficie se mide por jerarquía, ritmo,
contraste y control, no por cantidad de adornos.

Las fuentes, la escala de radios y las decisiones de búsqueda están documentadas en
[`ux-research-2026.md`](ux-research-2026.md).

## Principios

- **Jerarquía antes que densidad.** Un título domina; el contexto explica; los metadatos acompañan.
  No se muestran dos elementos con el mismo peso si no compiten por la misma decisión.
- **Estructura sin líneas.** La jerarquía se construye con espacio, alineación, tamaño y contraste.
  No hay separadores decorativos, puntos, guiones, subrayados ni cajas alrededor de filas o campos.
  Los únicos trazos permitidos son funcionales: lupa, documento, chevrons, cerrar y la marca GitHub.
- **Simplicidad no es vacío.** Se elimina lo que no ayuda a escanear, decidir o actuar. Cada acción
  secundaria es texto; cada contexto conserva una única acción primaria.
- **Consistencia.** Las pantallas comparten anatomía de fila, radios, tipografía, colores y tiempos.
  Una tarea abierta, completada o un evento del registro se reconocen como parte del mismo sistema.
- **Control y libertad.** Todo panel transitorio se cierra con `Esc`, con `Cerrar` o desde `Más`.
  Ningún panel atrapa al usuario.
- **Reconocer antes que recordar.** El estado se comunica con texto y posición; el ID queda visible;
  la rama y el archivo activo están a la vista cuando existen.
- **Movimiento con propósito.** 120–180 ms, easing de salida cúbica. El movimiento confirma un
  cambio; nunca decora ni bloquea.

## Paleta y tipografía

- Fondo carbón cálido (`#151513`), superficies `#21211E`, texto `#E9E8E2`. Sin azul en el chrome.
- El blanco cálido marca acción, foco, selección y documento abierto. El verde salvia solo informa
  éxito; el ámbar, agente o atención; el rojo, riesgo. El color nunca es la única señal.
- Geist Sans para la interfaz, JetBrains Mono para IDs, ramas, código y horas, y OpenMono para la
  terminal: la misma monoespaciada ligera que OpenCode usa por defecto en su TUI. Títulos en Medium
  (500), cuerpo en Regular (400); Semibold se reserva para la marca y los headings del sistema.
- Ningún texto informativo baja de 10.5 px; el cuerpo de lectura está entre 13 y 15 px. La
  bienvenida usa 15 px para la explicación y 13 px para el atajo, no 12 px.
- El velo de comodidad visual baja la luz del fondo, pero nunca secuestra el texto: su alpha máximo
  es 12/255. El modo oscuro ya reduce la luz; un velo fuerte sobre texto cansa la vista.
- Los campos en reposo son una superficie tonal con **radio suave de 8 px**, sin borde. Al enfocar
  aparece una línea fina **gris neutra**, nunca dorada; desaparece al salir. Los botones primarios son
  blancos cálidos, de 36 px visuales sobre un objetivo de 44 px; las acciones secundarias son texto
  que se ilumina.
- Un botón primario deshabilitado explica el motivo en la misma superficie, no solo al pasar el
  puntero: `Crear tarea` muestra «Escribe un título para crear la tarea» y el campo Título lleva un
  ejemplo. La persona no tiene que adivinar qué falta.
- **Objetivos:** búsqueda 44 px, resultados de Quick Open 44 px, enviar/cerrar chat 40 px y filas
  del árbol 28 px. El dibujo visual no crece con el hitbox: se mantiene la densidad y se gana área
  de impacto (Fitts). Los controles de ventana usan 40 px de hit con dibujo de 34×30 y las pestañas
  44 px; el chrome deja de ser un objetivo de precisión.
- **Escala de radios:** 4 para keycaps e iconos, 8 para controles y campos, 12 para menús,
  popovers y Quick Open, 14 para modales y tarjetas, 16 para burbujas de chat. Redondeo suave,
  sin píldoras ni esquinas duras; filas y paneles grandes permanecen rectos. No se anidan dos
  radios iguales sin ajuste óptico.

## Ventana y shell

- Ventana nativa sin decoraciones. Minimizar, maximizar/restaurar y cerrar se dibujan a mano con
  iconos vectoriales; no dependen de glifos de la fuente.
- El espacio libre de la barra superior arrastra la ventana; doble clic maximiza o restaura.
  La ventana se redimensiona desde los ocho bordes y esquinas, con un área de agarre de 8 px.
- Cerrar con una sesión de agente abierta pide confirmación (`Seguir trabajando` / `Cerrar de todos
  modos`). Las tareas, notas y borradores ya están guardados; la confirmación evita detener un
  agente por un clic accidental cuando la persona está cansada. Alt+F4 respeta la misma regla.
- **Barra unificada de 46 px:** marca `JET`, proyecto (si no se llama JET), buscador, herramientas y
  controles de ventana; el archivo abierto aparece solo en Archivos. La rama y la presencia no
  compiten en la cabecera: viven en el detalle y en Equipo.
- Los iconos de navegación son trazos livianos de 1.25 px sobre una cuadrícula óptica de 14 px
  y siempre llevan etiqueta visible. `Chat` usa una silueta única de globo continuo (`11×11 px`
  alineada al centro de píxel, radio suave de 2.35 px y punta achaflanada sin doble globo ni
  oclusor); `Archivos` recorta el pliegue en esquina sin doble trazo; `Más` es una cuadrícula
  2×2 hueca y legible (`4×4 px`), no cuatro puntos; `Agentes` es una cabeza de robot con antena y
  ojos. Todos comparten un contenedor visual de 30 px (`RADIUS_CONTROL = 8 px`, dentro del hit de
  44 px) con lavado translúcido sutil en hover (~5.5%) y activo (~8.5%) en 3 niveles de jerarquía.
- El buscador flota centrado; entre 960 y 1179 px se angosta a 200–240 px y se desplaza 30–40 px a
  la izquierda para dejar aire antes de Archivos y Chat. A 960 px no toca ningún control.
- La cabecera **no muestra tareas ni agentes**: el estado de la sesión vive en la barra de terminal.
  Así la navegación (proyecto, buscar, Archivos, Chat, Más) no compite con el trabajo en curso.
- **Pestañas de 44 px:** Tareas, Completadas y Registro con sus conteos. En la cabecera de
  herramientas, a la misma altura del buscador, viven `Archivos`, `Chat` y `Más`. La pestaña activa
  se distingue por peso y contraste, sin subrayado ni relleno. `Nueva tarea` es texto en la cabecera
  del tablero, con `Cmd/Ctrl+N` como atajo. El menú `Más` es un desplegable compacto con `Equipo`,
  `GitHub` y `Ajustes`; una **columna fija de iconos lineales en gris** (`MUTED` en reposo, `TEXT`
  al interactuar) y el texto al lado; el gatillo lleva su chevron hacia abajo. Los demás menús
  (Sesión, Agente, kebab) siguen en texto puro. La marca GitHub vive en el panel, no como un icono
  suelto.
- **Sin rail permanente:** `Archivos` y `Chat` viven en la cabecera, junto al buscador. No hay un
  segundo icono compitiendo por el borde izquierdo.
- **Buscador centrado:** una línea visual de 320×28 px con lupa, placeholder y `Ctrl/Cmd+P`, sobre
  un objetivo de 44 px de alto. No es una caja rellena y no duplica campos: al activarse, el mismo
  espacio se convierte en Quick Open sobre el contenido.
- La barra no muestra el icono ni el nombre de GitHub si no hay conexión. La conexión vive en
  `Más → GitHub` y en la tarjeta contextual del tablero.

## Bienvenida

- Sin tarjeta gris, sin pasos numerados ni fondo que compita. El contenido se alinea a 520 px como
  máximo, centrado ópticamente y algo por encima del centro vertical.
- Una sola llamada a la acción: **Elegir carpeta**. Debajo, si existe un proyecto reciente válido,
  una fila silenciosa con nombre, actividad y una flecha. La fila se abre entera.
- Un proyecto reciente solo se ofrece si la ruta sigue siendo un repositorio Git real.
- Los errores de apertura se muestran en la misma columna, debajo de la acción, en el tono de
  peligro. No se abre un modal para explicar un fallo de apertura.
- El fondo es un degradado cálido con dos halos lentos; no hay azul, tarjetas ni ilustraciones.

## Tablero

- Tres métricas de carga en una sola línea: **Pendientes**, **En curso** y **Bloqueadas**. No son
  tarjetas, no son botones y no repiten el total de la pestaña. Aceptan arrastres durante una
  operación de drag; el resaltado aparece solo entonces.
- La cabecera del tablero no tiene una CTA blanca: `Nueva tarea` es texto y las acciones de cada
  tarea viven en su fila. La persona conserva el foco en el trabajo, no en el chrome.
- Las tareas se ordenan por urgencia de bandeja. Cada fila conserva una estructura estable:
  - título Medium de 15 px como punto focal, alineado con las métricas;
  - ID mono a la derecha; el contexto largo no ocupa la fila y se lee en el detalle;
  - responsable o agente solo cuando la tarea no es mía;
  - menú de acciones que se revela al pasar el ratón o al enfocar, sin tres puntos permanentes.
- **Sin glifo de estado por fila.** El estado se deduce de la sección, las métricas y el contexto;
  no se repite con círculos, cuadrados ni checks. La fila entera se puede arrastrar desde el cuerpo
  de una tarea propia; no hay asa de dos líneas.
- **Fila compacta de 46 px** en cualquier ancho. Una tarea bloqueada enseña su motivo en lugar del
  título secundario; el resto reserva la segunda línea para el detalle.
- **Una tarea creada con agente se entrega:** al crear una tarea propia con OpenCode o Claude Code, JET
  la toma, abre o cambia a la sesión del agente, la titula `Agente · ID`, escribe el prompt con
  contexto, rama y archivos, expande la terminal y le da el foco. El detalle muestra «Ver terminal»
  mientras el agente trabaja. La sesión es un PTY completo, sin restricciones para leer, probar,
  escribir o interactuar.
- Las tareas completadas reutilizan la misma anatomía con el título atenuado y
  `por persona   hace X` a la derecha. Los eventos del registro usan filas de 44 px: hora, tipo,
  autor y mensaje, sin punto de color ni separadores. Los filtros `Todo`, `Equipo` y `GitHub` son
  texto que se ilumina; el activo pesa más.
- Un clic en una fila abre el detalle. Clic derecho abre las acciones. El menú ofrece únicamente
  transiciones válidas para el estado actual.

## Detalle e inspectores

- El detalle es un inspector lateral, no un modal centrado. Deja visible el tablero, lo reordena y
  se adapta al ancho disponible; la terminal conserva su ancho completo.
- Cabecera: título, estado, responsable, prioridad y rama en una línea secundaria, ID y una única
  acción primaria. El título se muestra completo y se envuelve en dos líneas si hace falta; no se
  trunca en el inspector. Las acciones excepcionales viven en el menú de la fila.
- Secciones: Contexto, Archivos, Avances y Nueva nota. El texto completo se conserva; la lista solo
  muestra una vista previa medida.
- Ajustes muestra **Identidad** y **Preferencias**; **Ecosistema** y **Atajos** quedan bajo **Avanzado**, plegado por defecto: `Ctrl/Cmd+N`, `Ctrl/Cmd+Enter`,
  `Ctrl/Cmd+R`, `Ctrl/Cmd+1/2/3/4`, `Ctrl/Cmd+P`, `F6` y `Esc`.
- Los inspectores se cierran con `Esc` o con `Cerrar`; el foco vuelve al disparador. No se cierran
  con el primer clic en el tablero, para no perder el primer clic.
- Ajustes y GitHub usan el mismo patrón de inspector. La conexión de GitHub se explica como pasos de
  texto (`01 Cuenta`, `02 Repositorio`, `03 Equipo`, `04 Trabajo`), sin nodos ni conectores dibujados.
  Crear el repositorio privado es el camino principal; `Conectar uno existente` se revela solo al
  pedirlo.

## Formularios

- **Nueva tarea:** modal centrado de 640 px, overlay oscuro y una sola creación primaria. Título,
  contexto, destinatario, agente y opciones avanzadas. El destinatario se confirma con
  «Se enviará a …». El primer agente disponible se preselecciona; «Ninguno» sigue disponible.
- Los campos son superficies tonales sin borde; al enfocar aparece un anillo accesible. Los chips de
  selección y los roles usan peso y contraste de texto, no rellenos ni contornos.
- Los ajustes binarios se leen como `Sí`/`No` a la derecha de la fila. No hay píldora ni knob: toda
  la fila es el objetivo y se activa con clic, `Enter` o `Espacio`; el estado no depende solo del
  color.
- **Enviar a un agente** es un modal centrado de 500 px, no un inspector alto: la elección y la acción
  primaria quedan a menos de 200 px, con el foco inicial en el primer agente.
- `Esc` cierra; el fondo también. `Cmd/Ctrl+Enter` crea la tarea. El foco inicial está en el título.
- **El foco no escapa:** los formularios modales atrapan el foco en su capa. `Tab` y `Shift+Tab`
  recorren solo sus controles; si el foco intenta alcanzar el fondo, vuelve al primer campo.
- Completar una tarea y archivar un proyecto piden confirmación explícita. Un error conserva el
  contenido del formulario.

## Chat

- El chat es un dock derecho de 340 px, redimensionable entre 260 y 560 px, que **reordena solo el
  tablero**; la terminal y el PTY conservan su ancho completo.
- Se abre desde `Chat` en la cabecera, se cierra con la X, con `Esc` o desde `Más`. Un borrador no
  vacío o el campo enfocado no se pierden. Al abrirse desde teclado, el foco pasa al compositor.
- Fondo casi negro opaco, burbujas cálidas sin borde y radio suave de 12 px; las propias van a la
  derecha y las ajenas a la izquierda con avatar. El hilo se ancla al fondo, como WhatsApp.
- La lista se desvanece bajo la cabecera y sobre el compositor con un borde de scroll, en lugar de
  cortarse contra una línea dura. Toda la app mantiene la barra invisible: rueda, trackpad y teclado
  mueven el contenido sin chrome permanente, también en Tareas, Completadas y Archivos.
- El compositor es una superficie tonal con placeholder `Escribe al equipo…` y una flecha de envío
  sin círculo ni caja. Deshabilitada queda tenue; habilitada se vuelve blanca. No hay borde salvo el
  anillo de foco accesible.
- **El chat no es un registro:** sus mensajes viven solo en el panel de chat. El Registro excluye
  `ChatMessage`, igual que los eventos internos, para que la actividad operativa no se mezcle con
  la conversación.
- `Enter` envía; `Shift+Enter` agrega una línea. El campo multilínea crece hasta cinco filas. El
  botón de enviar tiene flecha, nombre accesible y foco visible.
- Los mensajes conservan autor y hora local `HH:MM`. Los eventos operativos no se mezclan con el
  historial del chat.

## Archivos

- **Visor de solo lectura**, no un editor. Se abre desde `Archivos` en la cabecera o con `Ctrl/Cmd+4`;
  `Ctrl/Cmd+P` abre Archivos y una paleta de búsqueda centrada arriba, como el Quick Open de VS Code.
- Explorador de 300 px construido desde Git (`git ls-files` más no rastreados). Carpetas primero,
  orden alfabético y árbol plegable. El texto es la única señal: chevron para carpetas, nombre en
  Medium para carpetas y Regular para archivos. Sin guías verticales de indentación.
- La selección es una banda plana sin radio; no hay una barra lateral ni una caja. Las filas miden
  28 px para que el árbol sea fácil de pulsar sin perder densidad. Los archivos bloqueados muestran
  `bloqueado` en ámbar y el ID de la tarea en la cabecera del visor.
- **Buscar es una paleta centrada arriba**, no un campo en el árbol. Con la consulta vacía muestra
  recientes; si no hay, muestra los primeros archivos del proyecto. Filtra por ruta completa al
  instante, resalta la parte que coincide y muestra hasta diez resultados de 44 px con nombre y
  carpeta. Se recorre con `↑`/`↓`, se abre con `Enter` y `Esc` limpia la consulta antes de cerrar. Sin
  coincidencias ofrece `Limpiar búsqueda`. No hay icono de documento repetido por resultado.
  El fondo se atenúa muy ligeramente para dar foco, sin caja dura.
- Al abrir un archivo se expanden sus ancestros, el árbol lo revela y el visor vuelve al inicio.
- El visor muestra el nombre como título, la carpeta como breadcrumb y, debajo, lenguaje, líneas,
  tamaño y `Solo lectura`. `Copiar` copia el contenido completo y confirma con `Copiado` durante
  1.4 s; no hay editor ni acción de abrir fuera. Es una acción de texto sin caja.
- El visor vacío ofrece `Buscar archivo` como acción directa; no es un callejón sin salida.
- `Ctrl/Cmd+F` busca dentro del archivo o documento: resalta coincidencias, muestra contador y
  permite saltar con `Enter`/`Shift+Enter` o con Anterior/Siguiente. `Esc` cierra la búsqueda sin
  cerrar el archivo.
- En imágenes, `Extraer texto OCR` usa Tesseract local en segundo plano y muestra el texto al lado
  con opción de copiarlo. Si falta Tesseract, el error lo explica; no se inventa texto. `Ctrl/Cmd+F`
  también busca dentro de ese texto OCR, con contador y salto de línea.
- El código usa JetBrains Mono de 12.5 px, números de línea y resaltado cálido (sin azul). Solo se
  maquetan las líneas visibles: archivos de hasta 20 000 líneas y 1,5 MB se desplazan sin bloquear
  el hilo de UI.
- Un archivo binario o demasiado grande se explica en el visor; nunca se muestra basura ni se
  congela la app. PDF, DOCX, PPTX, XLSX y ODT/ODS/ODP se leen como texto extraído localmente, con
  límites explícitos y extracción en segundo plano; los PDF escaneados intentan OCR local con
  `pdftoppm` + `tesseract` si están disponibles. Los formatos legados (.doc/.xls/.ppt) se rechazan
  con una explicación, no se abren a medias.
- El chip de archivo del encabezado solo aparece en Archivos y abre el visor en ese archivo, sin
  duplicar pestañas ni crear un estado paralelo.

## Terminal

- Barra de 44 px: cada sesión visible como pestaña de texto (`bash`, agente, …), menú `Sesión`,
  `Ver tarea` cuando hay una tarea activa, `Cambios`, menú `Agentes` y un chevron para plegar.
  Cambiar de sesión es un clic directo, no un submenú obligatorio; el menú `Sesión` solo añade las
  sesiones que no caben en las pestañas y las acciones de gestión, sin repetir las visibles.
- Por debajo de 1100 px, `Ver tarea` y `Cambios` se pliegan dentro de `Sesión` para que `Manual`,
  `Detener`, `Reintentar` y `Agentes` conserven su sitio. `Agentes` incluye `Detener todos` cuando
  hay más de una sesión. Nada se solapa a 960 px.
- La franja por defecto ocupa el 30 % del alto útil (~235 px), pero la terminal **se estira**: el
  divisor tiene 12 px de zona de arrastre y un asa visible de 36×3 px. Permite hasta 70 % del alto
  útil (75 % con agente), dejando siempre 160 px de tablero. Doble clic en el divisor recupera el
  30 % si la persona lo dejó demasiado grande o pequeño. El tamaño se guarda en la configuración
  local del proyecto. El divisor no depende de hover: se ve siempre, y se ilumina al acercarse.
- El chevron pliega la terminal a su barra de 32 px. El tablero recupera todo el alto y la terminal
  sigue accesible con un clic. Al abrir una sesión o un agente, se despliega de nuevo.
- El agente, el shell y el login viven siempre en el PTY integrado de abajo. No hay terminal
  externa ni ajuste para activarla; el handoff de una tarea prioriza la sesión visible en JET.
- El agente es el proceso directo del PTY. Primero pinta su TUI y después recibe el prompt; si no
  hay señal de TUI en 3 s (script sin interfaz), se envía igual para no bloquear. El prompt es breve:
  ID, título, contexto, rama, archivos y el cierre con `jet done`. No hay paredes de texto.
- Si la TUI muestra un fallo fatal (`Session failed`, `Connection lost`, falta de crédito o clave),
  la pestaña se marca en rojo y aparece `Reintentar`: cierra la sesión fallida y relanza la tarea.
  JET no sigue diciendo que el agente trabaja cuando la propia TUI ya falló.
- Sin Git no se inician workers de worktree ni de sync: abrir un HOME con `.team` no llena el log
  con `git status` fallidos.
- La terminal es **nativa**: conserva su paleta ANSI de 16 colores, los colores RGB y los 256 colores
  que emite el proceso. JET no la tiñe de gris ni la fuerza a la paleta de la interfaz; el resto de
  superficies sigue siendo monocromo cálido.
- La tipografía del PTY es **OpenMono**, la misma que OpenCode usa por defecto en su TUI. Va incluida
  en el binario con sus variantes regular, bold e italic y el respaldo de iconos Nerd Font, así que
  no depende de la fuente monoespaciada del sistema. En Linux ya no se consulta `gsettings` ni
  `fc-match` al arrancar.

## Interfaz única

- No existe un modo alternativo ni un botón para entrar o salir de él. La barra superior compacta,
  el tablero y la terminal son siempre la misma pantalla oscura.
- El menú `Más` es único y vive arriba: mismas acciones, misma jerarquía y ningún duplicado entre
  cabeceras. Chat y Archivos no se repiten como botones y menú a la vez.
- No hay contador de enfoque, audio, partículas ni recompensas. La inmersión viene de quitar ruido
  y de ver el avance real.
- La terminal sigue disponible y se pliega con su chevron porque el agente y las pruebas son parte
  del flujo.

## Divulgación progresiva y calma visual (2026)

La pantalla principal no es un panel de administración: es el trabajo de hoy. El rediseño aplica
cuatro reglas verificables:

- **Una acción principal por vista.** La lista de tareas muestra `Nueva tarea` como texto y las
  acciones de cada tarea viven en su fila; el estado vacío ofrece la misma creación y `Detectar
  tareas` como alternativa secundaria.
- **Menú `Más` mínimo.** Quedan cinco destinos: Equipo, Completadas, Registro, GitHub y Ajustes.
  Crear vive en la lista, invitar en Equipo, sincronizar/cuenta en GitHub y los cambios del agente
  en su chip o en el detalle de la tarea. No se mezclan acciones de naturaleza distinta.
- **Filas de una sola lectura.** La lista muestra título, ID y, solo si hace falta, responsable o
  agente. El contexto largo se consulta en el detalle; una tarea bloqueada sí enseña su motivo.
  Se eliminaron el contexto de dos líneas, el resumen de estados duplicado y la rama/sincronización
  permanentes de la cabecera.
- **Atención sin ruido.** Cuando hay una decisión pendiente, la cabecera muestra `Atención N` en
  ámbar; si hay un riesgo crítico, en rojo. El panel ordena primero lo crítico y lo más antiguo,
  permite posponer o descartar y nunca abre un modal por sí solo. Los eventos rutinarios no se
  convierten en toasts. Un agente que termina sin cerrar, un verify en rojo, una sync caída o una
  cuenta de GitHub distinta entran aquí; el resto vive en el tablero.
- **Continuidad de vista.** JET guarda en `.team/local.json` la última pestaña de trabajo y la tarea
  seleccionada. Archivos es un toggle y no reemplaza esa vista. Al reabrir el proyecto se restauran
  ambos; si la tarea ya no existe, se cae a Tareas sin inventar estado.
- **Sesiones reanudables.** `.team/agent_sessions.json` registra agente, tarea, rama, prompt y
  estado. Si JET se cierra con un agente en marcha, al abrir se marca como interrumpido y se ofrece
  `Continuar`: el prompt incluye el último avance de la tarea. `jet resume <ID>` imprime el handoff
  completo y el siguiente comando. Detener cierra el PTY y su grupo de procesos; Reiniciar conserva
  la tarea y reenvía el último prompt. Cambiar de proyecto guarda cada agente vivo como interrumpido
  y detiene su PTY antes de soltar el proyecto anterior; al volver, Atención ofrece reanudarlo.
- **Permisos explícitos.** Los agentes arrancan pidiendo permisos. `Permitir que los agentes actúen
  sin confirmar permisos` es un opt-in visible en Ajustes; solo entonces OpenCode recibe `--auto` y
  Claude `--dangerously-skip-permissions`.
- **Dos niveles como máximo.** Ajustes mantiene los atajos plegados; GitHub conserva su flujo
  guiado por pasos; Equipo aloja la invitación; la terminal es una sola superficie inferior. No hay
  un segundo modo de interfaz ni ventanas externas para agentes.

Fuentes consultadas (2025–2026):

- [Timothy Graf, *The Architecture of Complexity: Progressive Disclosure in 2026 SaaS Dashboard
  Design*](https://timgraf.com/ui/the-architecture-of-complexity-mastering-progressive-disclosure-in-2026-saas-dashboard-design):
  una acción principal, revelar detalle bajo demanda y evitar más de dos o tres capas.
- [UXPin, *What Is Progressive Disclosure in UX?* (2026)](https://uxpin.com/studio/blog/what-is-progressive-disclosure):
  revelar primero lo esencial y aplazar lo avanzado.
- [Nielsen Norman Group, *Progressive Disclosure*](https://www.nngroup.com/articles/progressive-disclosure):
  jerarquía inicial y navegación limitada; el exceso de opciones simultáneas aumenta el coste.
- [The Bullseye, *Why Calm UI Is Winning in 2026*](https://thebullseye.in/blog/why-calm-ui-is-winning-in-2026-and-how-to-design-for-it):
  espacio en blanco como señal, un solo acento por vista y cromo que retrocede.
- [Envato Elements, *UX/UI design trends for 2026*](https://elements.envato.com/learn/ux-ui-design-trends):
  menos decisiones por sesión, jerarquía visible y movimiento que explica en vez de decorar.
- [GridTerm, *Setting Up Your AI Developer Workspace in 2026*](https://gridterm.com/blog/ai-developer-workspace-setup)
  y [Zylos Research, *AI-Native Development Environments 2026*](https://zylos.ai/research/2026-04-09-ai-native-development-environments-2026-landscape):
  el agente y su terminal deben vivir en el mismo workspace persistente, sin ventanas separadas.
- [Torii, *How to Add Members to GitHub in 2026*](https://www.toriihq.com/articles/how-to-add-member-github):
  invitación por usuario, rol mínimo y estado pendiente visible; se aplica en Equipo, sin exponer
  remote, ramas ni perfiles en la pantalla principal.

Marcos de densidad y fricción que sostienen las decisiones anteriores:

- [Matthew Ström, *Information density*](https://mattstromawn.com/writing/information-density/):
  la densidad no es cuánto cabe, sino cuánto valor recibe la persona por el espacio y el tiempo
  invertidos; por eso la fila enseña título e ID y el contexto espera en el detalle.
- [Edward Tufte, *The Visual Display of Quantitative Information*](https://www.edwardtufte.com/tufte/books_vdqi):
  la razón tinta-datos elimina todo trazo que no informe. Se retiraron la rama, el chip de sync y
  los estados duplicados de la cabecera.
- [Don Norman, *The Design of Everyday Things*](https://www.nngroup.com/books/design-everyday-things/):
  la fricción solo se justifica cuando evita un error irreversible; el resto se elimina. Invitar y
  sincronizar viven donde se usan, no en un menú de acciones mezcladas.
- [Laws of UX, *Hick's Law*](https://lawsofux.com/hicks-law/): cada opción extra retrasa la decisión.
  El menú `Más` se limita a cinco destinos y la vista principal a una sola acción blanca.
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/):
  jerarquía por contraste, controles agrupados por función y cromo que no compite con el contenido.

## Autonomía supervisada y velocidad percibida (2026)

El tablero no espera a que alguien descubra el siguiente paso: lo propone. La acción primaria de la
lista es contextual y siempre una sola:

- **`Empezar #ID`** si hay una tarea pendiente mía: la toma y lanza el agente preferido en el PTY.
- **`Continuar #ID`** si ya está en curso sin agente: lo lanza y enfoca la terminal.
- **`Ver agente #ID`** si el agente vive: salta a su sesión.
- **`Nueva tarea`** solo cuando no hay trabajo accionable. El `+` secundario sigue creando tareas.
- El botón de autonomía de la barra de terminal nombra el modo real (`Manual`, `Supervisado 1/1`,
  `Autónomo 0/3`). Nunca dice `Auto` cuando está en Manual: el estado y el presupuesto se leen sin
  abrir el menú.
- La acción que aparece al pasar por una fila usa el mismo vocabulario y el mismo efecto que la CTA:
  `Empezar` lanza el agente, `Continuar` lanza el agente si no vive y `Ver agente` enfoca la sesión.
  `Empezar tarea` en el detalle también lanza el agente y cierra el detalle; no deja la tarea
  “en curso” sin nadie trabajando.

El tooltip anticipa el ID y el título antes de actuar. La autonomía es **supervisada**: JET hace lo
mecánico (tomar, abrir el PTY, pegar el prompt) y la persona conserva las decisiones irreversibles
(completar, fusionar, publicar). No hay auto-cierre ni auto-push. Si no hay agente instalado, abre
la configuración en vez de fingir que trabaja.

La accesibilidad se valida con AT-SPI y Orca, no solo con tests de geometría: los controles
principales exponen nombre, rol y acción, y «Nueva tarea» se abre desde el árbol del lector.

El cierre exige atribución honesta: si no se indica un commit, el árbol de trabajo debe estar limpio
(sin contar `.team/`, que JET escribe en cada mutación). Un commit explícito debe existir; si no es
HEAD, la rama indicada tiene que contenerlo. Así una tarea no se firma con un commit que no incluye
su trabajo ni con una rama que no lo contiene.

### Autopiloto con presupuesto

En la barra de la terminal, `Auto` abre tres niveles:

- **Manual**: solo la CTA; nada se lanza solo.
- **Supervisado**: lanza una tarea y, cuando el agente termina, se detiene para que revises.
- **Autónomo**: encadena hasta 3 tareas. Solo continúa si el agente cerró de verdad la tarea con el
  protocolo de JET; si terminó sin cerrarla, se detiene con el motivo exacto. Nunca completa,
  fusiona ni publica por su cuenta.

El agente vive como **proceso directo del PTY**, no como una línea escrita dentro de un shell. Por
eso su salida se detecta de verdad: al terminar, `has_exited` es verdadero y el autopiloto reacciona.
El presupuesto de 3 evita bucles; `Detener` o volver a `Manual` lo paran en el acto. También se
detiene al cambiar de proyecto o cerrar la pestaña del agente: son órdenes explícitas, no una
invitación a relanzar la misma tarea. Mientras hay un inspector abierto (detalle, Ajustes o GitHub)
el autopiloto espera; si escribes en el chat, lanza en segundo plano sin robarte el foco. El modo no
se activa solo al arrancar: siempre empieza en Manual.

La carga del proyecto usa un **esqueleto del tablero real**, no una rueda: cinco filas con la misma
altura, contadores, cabecera y franja de terminal. Se desvanece en 140 ms, pulsa muy despacio y se
queda completamente estático con movimiento reducido. La estructura se ve antes de que lleguen los
datos y no hay salto de layout.
- Si la apertura supera 1,2 s aparece `Cancelar apertura` en el pie. Cancelar descarta el job y deja
  intacto el proyecto anterior (o la bienvenida); nunca se pierde trabajo por esperar. La salida
  sigue la regla de NN/g: a partir de 1 s la espera se comunica y, si se alarga, se ofrece una
  interrupción clara.

Fuentes consultadas:

- [Zylos Research, *Agentic UX: Frontend Design Patterns for AI Agents in 2026*](https://zylos.ai/research/2026-05-28-agentic-ux-frontend-design-patterns-ai-agents):
  autonomía progresiva, panel de actividad separado, preview antes de actuar y puertas explícitas
  para acciones de alto riesgo. JET aplica la versión mínima: una acción contextual, el PTY como
  panel de actividad y el cierre como decisión humana.
- [The Good, The Bad and The UX, *Skeleton loading vs Spinner* (dic. 2025)](https://uxgoodpatterns.com/example/skeleton-loading):
  esqueletos de 3–5 filas, misma geometría que el contenido, animación sutil y alternativa sin
  movimiento.
- [Jakob Nielsen, *Response Times: The 3 Important Limits* (NN/g)](https://www.nngroup.com/articles/response-times-3-important-limits):
  0,1 s para manipulación directa, 1 s para no cortar el hilo y 10 s para retener la atención; por
  eso el esqueleto aparece al instante y la cancelación a partir de 1,2 s.
- [Microsoft, *Guidelines for Human-AI Interaction* (HAX)](https://www.microsoft.com/en-us/haxtoolkit/ai-guidelines):
  corrección eficiente, descarte y control; el agente se puede detener y reintentar sin salir del
  workspace.
- [LogRocket, *Designing for instant feedback: The Doherty Threshold in UX* (2025)](https://blog.logrocket.com/ux-design/designing-instant-feedback-doherty-threshold):
  por debajo de 400 ms la interfaz debe sentirse inmediata; si el trabajo real tarda, se comunica
  con estructura y actualizaciones optimistas, no con un spinner genérico.
- [Mavik Labs, *Microinteractions in 2026*](https://www.maviklabs.com/blog/microinteractions-2026):
  100–150 ms para feedback, 150–250 ms para transiciones pequeñas y respeto a `reduce motion`.

## Ecosistema en Ajustes

La sensación de producto cuidado no se compra con adornos: se consigue cuando todo está conectado y
se puede comprobar. `Ajustes` incluye una sección **Ecosistema** con siete filas y un solo botón:

- **App**: versión y proyecto actual.
- **CLI team**: ruta del binario global.
- **MCP**: clientes con el servidor `jet` registrado.
- **Skills**: skills globales instaladas.
- **GitHub**: cuenta vinculada.
- **Agentes**: CLIs disponibles en PATH.
- **Sync**: al día, sincronizando, desactivada o con error.

`Conectar todo` ejecuta la misma operación que `team connect --global`: copia el CLI, registra el MCP
en OpenCode, Claude Code, Cursor, Gemini, Codex y VS Code, instala las cuatro skills en las tres
rutas globales y escribe el bloque gestionado de `AGENTS.md`/`CLAUDE.md`. Es idempotente y preserva
la configuración previa del usuario. Al terminar, las filas pasan a `Conectado` sin recargar.

La sección vive en Ajustes, no en el tablero: el trabajo diario no carga con configuración. El
estado se refresca al abrir Ajustes y persiste entre reinicios porque se lee del perfil real, no de
un flag de la UI. En Windows el CLI global se instala como `team.exe`. Las rutas de OpenCode y sus
skills respetan `XDG_CONFIG_HOME` cuando es absoluto; si no, usan `$HOME/.config`. VS Code usa su
ruta real por sistema: `.config/Code/User` en Linux, `Library/Application Support/Code/User` en
macOS y `AppData/Roaming/Code/User` en Windows.

## Hábito sin adicción

JET no compite por atención: compite por desaparecer cuando la persona ya sabe qué hacer. La
diferencia con un feed adictivo no es la estética, es la intención y la métrica:

- **Una acción obvia por estado.** `Empezar` en una tarea pendiente, `Continuar` en una en curso
  (abre el detalle o enfoca la terminal del agente) y `Desbloquear` en una bloqueada. `Completar`
  vive en el menú contextual y en el detalle: cerrar trabajo es irreversible y merece una decisión
  deliberada, no un check accidental al pasar el ratón.
- **Respuesta inmediata, no recompensa variable.** Los cambios de estado muestran su resultado en
  la misma fila y un toast breve; no hay puntos, monedas, rachas, confeti ni sorpresas aleatorias.
- **Sin anzuelos de retención.** No hay scroll infinito, autoplay, historias efímeras, badges rojos
  permanentes ni notificaciones diseñadas para romper la concentración. El contador de no leídos
  del chat solo existe dentro de su contexto y no se pinta en la cabecera compacta.
- **Memoria muscular.** La fila de contadores y `Nueva tarea` no cambian de sitio; la terminal
  conserva su posición inferior; el menú `Más` mantiene cinco destinos estables. Los atajos
  (`Ctrl/Cmd+N`, `Ctrl/Cmd+R`, `Ctrl/Cmd+1..4`, `Ctrl/Cmd+,`) son la vía rápida, no un modo oculto.
- **Reanudar es más fácil que empezar de cero.** El proyecto reciente se abre desde la bienvenida y
  la terminal vuelve con la última sesión; el trabajo en curso se lee en la primera pantalla sin
  navegar por menús.

El objetivo es el opuesto al de una máquina tragamonedas: que la persona entre, resuelva lo que
venía a resolver y salga con la sensación de control. Si una decisión de diseño aumenta el tiempo
en pantalla sin aumentar el trabajo terminado, se descarta.

Referencias: [Nir Eyal, *Hooked: How to Build Habit-Forming Products*](https://www.nirandfar.com/hooked/),
[BJ Fogg, *Tiny Habits*](https://tinyhabits.com/), [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/)
y [Nielsen Norman Group, *Progressive Disclosure*](https://www.nngroup.com/articles/progressive-disclosure/).

## Accesibilidad y rendimiento

- Contraste mínimo: texto principal ≥ 14:1, secundario ≥ 8:1, terciario ≥ 5:1 sobre el fondo.
  Ningún texto informativo baja de 10.5 px.
- Todos los controles dibujados a mano tienen nombre accesible y foco visible. Los controles de
  ventana se anuncian como minimizar, maximizar/restaurar y cerrar. Los campos muestran un anillo
  solo al enfocar; los ajustes binarios se leen como `Activado` o `Desactivado`.
- Las animaciones son de 120–180 ms y solo se solicitan repintados cuando hay un cambio real. El
  fondo ambiental de la bienvenida y del chat son las únicas texturas en movimiento; respetan la
  preferencia de reducir movimiento.
- La UI no bloquea la apertura de un proyecto con red: la hidratación y la sincronización corren en
  workers y la ventana aparece con el estado local.

## Movimiento

| Superficie | Duración | Curva |
| --- | --- | --- |
| Hover de fila, pestaña, botón | 120 ms | cubic-out |
| Apertura del chat | 180 ms | cubic-out |
| Toast | 160 ms de entrada, 420 ms de salida | cubic-out |
| Cambio de pestaña | 160 ms | lineal corta |

- El hilo del chat usa scroll suave solo si la preferencia de movimiento lo permite; los saltos
  explícitos al mensaje más reciente son inmediatos. `JET_REDUCE_MOTION=1` desactiva el movimiento
  no esencial en cualquier plataforma. La detección automática de la preferencia del sistema está
  implementada para GNOME en Linux; Windows y macOS aún requieren esa variable.
- Referencia de accesibilidad: [W3C, Animation from Interactions (2.3.3)](
  https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), recomienda
  desactivar el movimiento no esencial o respetar la preferencia de movimiento reducido. Se usa
  como guía de diseño; el criterio WCAG citado es para contenido web.

## Validación

- `cargo fmt --all -- --check`
- `cargo clippy --workspace --all-targets -- -D warnings`
- `cargo test --workspace` (152 pruebas)
- `scripts/qa.sh` (dos clones, sync, tareas, chat y cierre)
