# UX de JET

Especificación vigente de la interfaz Rust/egui. La app es de escritorio, oscura y de una sola
ventana. El contenido manda; el chrome desaparece. Cada superficie se mide por jerarquía, ritmo,
contraste y control, no por cantidad de adornos.

Las fuentes, la escala de radios y las decisiones de búsqueda están documentadas en
[`ux-research-2026.md`](ux-research-2026.md).

## Principios

- **Jerarquía antes que densidad.** Un título domina; el contexto explica; los metadatos acompañan.
  No se muestran dos elementos con el mismo peso si no compiten por la misma decisión.
- **Estructura sin cajas en listas.** La jerarquía se construye con espacio, alineación, tamaño,
  contraste y la escalera tonal. Tareas, completadas y registro son filas editoriales con hairline
  y hover/selección tonal, nunca tarjetas ni cajas alrededor de cada fila. Las tarjetas se reservan
  para contenedores reales (modales y paneles flotantes), con `SURFACE_CARD`, radio 16 y un hairline
  de 1 px. La bienvenida usa vidrio suave redondeado solo para los proyectos recientes y una píldora
  perla para la acción principal, sin bordes duros. No hay separadores decorativos, puntos, guiones
  ni subrayados; los únicos trazos permitidos son funcionales: lupa, documento, chevrons, cerrar y
  la marca GitHub.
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

- Escalera de superficies obsidiana **neutra pura sin tinte azul** (0.1.36, guía dark 2026):
  profundo `#080809`, fondo `#0E0E0F`, superficie `#141415`, tarjeta `#1A1A1B`, menú `#212122`,
  hover `#232325` y elevado `#2D2D2F`; borde `#3A3A3C`, borde de control `#848486` y foco
  `#848484` (≥3:1, WCAG 1.4.11). Texto principal `#F0F0F0` (≥16:1 sobre el fondo y ≥11:1 incluso
  sobre `RAISED`), secundario `#CCCCCE` (≥12:1), terciario `#B8B8BA` (≥10:1) y metatexto `#A0A0A2`
  (≥7:1 sobre el fondo y ≥4.5:1 sobre `RAISED`). Nada es blanco puro (`#FFFFFF`); el cuerpo es
  Medium (500) para conservar trazo sobre oscuro y evitar el efecto borroso del Regular a 12–13 px.
  Ninguna superficie, chrome, tarjeta ni terminal lleva tinte de color.
- **Color semántico visible, nunca decorativo.** El azul información `#84B2FA`, lavanda creación
  `#BEA6F6`, verde agua colaboración `#8ADED6`, hielo avances `#B2CEF2`, platino monocromo
  agente/atención `#D6D6D8`, verde éxito `#96D6B2` y coral riesgo `#FFB0B8` superan 7:1 sobre el
  lienzo y se usan juntos con la etiqueta de texto (el color nunca es la única señal). La paleta se
  concentra en el Registro, estados y terminal; el chrome de navegación sigue neutro para no
  competir. El dorado desapareció: no hay acentos ámbar decorativos.
- Geist Sans para la interfaz: cuerpo Medium (500), controles/etiquetas SemiBold (600) y títulos por
  tamaño; JetBrains Mono para IDs, ramas, horas y código, con OpenMono e iconos como respaldo de la
  terminal.
- Ningún texto informativo baja de 10.5 px; el cuerpo de lectura está entre 13 y 15 px. La
  bienvenida usa 15 px para la explicación y 13 px para el atajo, no 12 px.
- El velo de comodidad visual baja la luz del fondo, pero nunca secuestra el texto: su alpha máximo
  es 12/255. El modo oscuro ya reduce la luz; un velo fuerte sobre texto cansa la vista.
- Los campos en reposo son una superficie tonal con **radio suave de 8 px**, sin borde. Al enfocar
  aparece una línea fina **gris neutra**, nunca dorada; desaparece al salir. Los botones primarios son
  planos en papel gris frío, de 36 px visuales sobre un objetivo de 44 px; las acciones secundarias son texto
  que se ilumina.
- Un botón primario deshabilitado explica el motivo en la misma superficie, no solo al pasar el
  puntero: `Crear tarea` muestra «Escribe un título para crear la tarea» y el campo Título lleva un
  ejemplo. La persona no tiene que adivinar qué falta.
- **Objetivos:** búsqueda 44 px, resultados de Quick Open 44 px, enviar/cerrar chat 40 px y filas
  del árbol 28 px. El dibujo visual no crece con el hitbox: se mantiene la densidad y se gana área
  de impacto (Fitts). Los controles de ventana usan 40 px de hit con dibujo de 34×30 y las pestañas
  44 px; el chrome deja de ser un objetivo de precisión.
- **Escala de radios Apple HIG:** 6 para keycaps e iconos, 10 para controles, campos y botones,
  14 para menús flotantes, popovers y Quick Open, 16 para tarjetas, modales y burbujas de chat.
  Redondeo suave y continuo, sin esquinas duras ni botones enmarcados; los secundarios son tonales
  (relleno suave sin hairline) y las acciones de fila usan píldora al hover. Los paneles grandes
  permanecen rectos y no se anidan dos radios iguales sin ajuste óptico.
- **Pulsación táctil sobria:** todo botón custom tiene press state (Apple HIG): se hunde 0.5 px,
  oscurece su relleno ~10–12 %, suma una sombra exterior negra translúcida (Geist: nunca un halo
  opaco ni de color) y un filo interior de 1.5 px que simula el hundimiento (Material/Compose
  `innerShadow`). El hover solo mueve tono neutro; el color no se usa como decoración de estado.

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
  compiten en la cabecera: viven en el detalle y en Equipo. Un hairline inferior de 1 px
  (`BG_DEEP → BORDER` al 42 %) cierra la barra como en la cabecera de Vercel, solo en la app
  nativa; la landing conserva su propio tratamiento web.
- **Iconografía ProIcons (MIT):** set lineal oficial descargado del repositorio de ProCode;
  rejilla 24×24 con 2 px de padding, trazo 1.5 px centrado, cabos y uniones redondos, geometría
  suave sin esquinas duras ni rellenos obstructivos. Menús a 18 px, chrome a 16–18 px y
  acciones a 16 px; todo se tiñe con la escalera neutra. `Chat` es un globo continuo redondeado,
  `Más` son tres puntos horizontales limpios, `GitHub` usa la marca oficial del set y cada
  icono de menú ocupa una columna alineada con etiqueta visible. El icono se alinea a la rejilla
  física (`pixels_per_point`), se rasteriza al píxel exacto y se muestrea `NEAREST` 1:1 para no
  emborronarse al 125–150 %; tamaños 16/20 px. El icono nunca es la única señal: siempre acompaña
  a texto accesible. Contenedor visual de 30 px
  (`RADIUS_CONTROL = 10 px`, dentro del hit de 44 px) con lavado translúcido sutil en hover
  (~5.5%) y activo (~8.5%).
- El buscador flota centrado; entre 960 y 1179 px se angosta a 200–240 px y se desplaza 30–40 px a
  la izquierda para dejar aire antes de Chat y Más. A 960 px no toca ningún control.
- La cabecera **no muestra tareas ni agentes**: el estado de la sesión vive en la barra de terminal.
  Así la navegación (proyecto, buscar, Chat, Más) no compite con el trabajo en curso.
- **Menú `Más`:** desplegable de 300 px que se abre al pasar el ratón (también con clic o teclado),
  con iconos ProIcons en todas las entradas, filas compactas de 38 px, apertura animada desde el
  gatillo y placement sin desbordes; se cierra suavemente al salir de su zona. `Nueva tarea` es
  texto en la cabecera del tablero, con `Cmd/Ctrl+N` como atajo.
- **Paneles y divisores:** los laterales (detalle de tarea, explorador, terminal, chat) comparten
  el fondo oscuro del chat; sus límites son hairlines mínimas de 1 px (rail, explorador/visor,
  tablero/terminal y chat/tablero). En la terminal hay una sola línea, la de arriba de los botones;
  el estado de cada tarea usa iconos nítidos (círculo, play, candado, check), no puntos borrosos.
- **Rail izquierdo de 44 px:** `Archivos` vive a la izquierda, como en VS Code, con indicador activo
  y sin ocupar la cabecera; `Chat` y `Más` siguen a la derecha. Las chips de filtros, alcance y
  pestañas son pastillas con radio completo y sombra suave, no subrayados.
- **Buscador centrado:** una línea visual de 320×28 px con lupa, placeholder y `Ctrl/Cmd+P`, sobre
  un objetivo de 44 px de alto. No es una caja rellena y no duplica campos: al activarse, abre la
  tarjeta de Quick Open sobre el contenido.
- La barra no muestra el icono ni el nombre de GitHub si no hay conexión. La conexión vive en
  `Más → GitHub` y en la tarjeta contextual del tablero.

## Bienvenida

- Composición centrada ópticamente en una columna de 480 px como máximo (320–480 según el ancho de
  ventana), con título Semibold 34 px, subtítulo 15.5 px y una sola acción dominante. **Sin logo ni
  icono central y sin la marca `JET` arriba a la izquierda**; la barra superior de bienvenida solo
  conserva los controles de ventana y el arrastre. Sin pasos numerados ni ilustraciones.
- Sin proyecto reciente: **Elegir carpeta** en píldora perla de 52 px con icono de carpeta, sombra
  suave, hover con elevación de 0.9 px y 160 ms, y press state; debajo, el atajo `Ctrl/Cmd+O`.
- Con recientes: tarjetas de material grafito neutro elevado (radio 16, sin borde duro) en dos
  niveles —la más reciente 74 px (`Continuar en …`) y hasta dos secundarias 62 px (`Abrir …`)— con
  un filo interior translúcido muy tenue y sombra suave. Cada tarjeta muestra nombre, resumen real y
  actividad, con chevron; al pasar el ratón o enfocar (160 ms) se aclara la superficie, se refuerza
  el filo y **se despliega sin mover el layout la ruta real del proyecto** en mono 11.5 px. Debajo,
  **Elegir otra carpeta** como píldora tonal de grafito de 44 px. El atajo recuerda `Enter continuar`.
- Un proyecto reciente solo se ofrece si la ruta sigue siendo un repositorio Git real.
- Los errores de apertura se muestran en la misma columna, debajo del atajo, en un panel suave de
  radio 16 con título en tono de peligro y detalle envuelto. No se abre un modal para explicar un
  fallo de apertura.
- **Espacio profundo nativo full-bleed, monocromo**, sin WebView: cielo `#020203 → #080809`, sin
  nebulosas azules, violetas ni mezclas de color; solo un halo grafito apenas perceptible y una
  bruma plateada muy tenue a lo largo de la banda estelar. 340 estrellas deterministas
  (230 de campo y 110 de polvo galáctico) en blanco/gris neutro, tres profundidades, parpadeo y
  flotación lentos (repintado 110 ms) más un parallax de puntero suavizado de ≤4.5 px en las capas
  cercanas. La capa se pinta sobre el fondo de egui antes del chrome y la barra superior es
  transparente: el cielo llega hasta el borde superior sin corte de 46 px. Con
  `JET_REDUCE_MOTION` no hay parallax, parpadeo ni repintados periódicos; el centro se atenúa un
  38 % detrás del contenido.
  Fuentes: [Apple HIG · Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)
  y [Materials](https://developer.apple.com/design/human-interface-guidelines/materials) (consultadas 2026-12-20).
- Teclado y accesibilidad: `Enter` abre el reciente más reciente o elige carpeta si no hay;
  `Ctrl/Cmd+O` elige carpeta; `Tab` recorre tarjetas y píldoras, `Enter`/`Espacio` las activan.
  Todas las tarjetas son botones con nombre accesible, foco visible y cursor de mano.

## Tablero

- Tres métricas de carga en una sola línea: **Pendientes**, **En curso** y **Bloqueadas**. No son
  tarjetas, no son botones y no repiten el total de la pestaña. Aceptan arrastres durante una
  operación de drag; el resaltado aparece solo entonces.
- La cabecera del tablero no tiene una CTA blanca: `Nueva tarea` es texto y las acciones de cada
  tarea viven en su fila. La persona conserva el foco en el trabajo, no en el chrome.
- Las tareas se ordenan por urgencia de bandeja. Cada fila conserva una estructura estable de
  lista editorial sin tarjeta permanente: hairline separador y hover/selección tonal neutro con
  rail fino de 2×20 px, nunca color decorativo.
  - título Medium de 15 px como punto focal, alineado con las métricas;
  - ID mono a la derecha; el contexto largo no ocupa la fila y se lee en el detalle;
  - responsable o agente solo cuando la tarea no es mía;
  - menú de acciones que se revela al pasar el ratón o al enfocar, sin tres puntos permanentes.
- **Sin glifo de estado por fila.** El estado se deduce de la sección, las métricas y el contexto;
  no se repite con círculos, cuadrados ni checks. La fila entera se puede arrastrar desde el cuerpo
  de una tarea propia; no hay asa de dos líneas.
- **Fila compacta de una sola línea** (52 px normal y 64 px bloqueada en ancho; en estrecho se adapta
  a dos líneas). Solo una tarea bloqueada enseña su motivo en la fila; las tareas en curso y el
  resto no repiten avances largos: el contexto y las notas viven en el detalle y su tooltip. Las
  completadas reutilizan la misma anatomía de fila editorial con acción `Reabrir` contenida.
- **Una tarea creada con agente se entrega:** al crear una tarea propia con OpenCode o Claude Code, JET
  la toma, abre o cambia a la sesión del agente, la titula `Agente · ID`, escribe el prompt con
  contexto, rama y archivos, expande la terminal y le da el foco. El detalle muestra «Ver terminal»
  mientras el agente trabaja. La sesión es un PTY completo, sin restricciones para leer, probar,
  escribir o interactuar.
- Las tareas completadas reutilizan la misma anatomía con el título atenuado y
  `por persona · hace X` a la derecha. El Registro usa filas de 48 px (58 px en compacto) con una
  ventana inicial de 80 eventos recientes y `Cargar más eventos` en bloques de 200, para no volcar
  cientos de filas de golpe. Hora en mono `FAINT`, tipo de evento con color semántico y etiqueta
  textual, autor en `DIM` y mensaje en texto principal `#F0F0F0`: el mensaje manda y los metadatos
  acompañan. Los filtros `Todo`, `Equipo` y `GitHub` son píldoras suaves de 44 px de objetivo
  (32 px visuales); el activo usa superficie elevada y texto principal, sin subrayados ni bordes
  duros.
- Un clic en una fila abre el detalle. Clic derecho abre las acciones. El menú ofrece únicamente
  transiciones válidas para el estado actual.
- **Base de investigación para reducir carga mental (consultada 2026-12-21):**
  [NN/g, *Minimize Cognitive Load to Maximize Usability*](https://www.nngroup.com/articles/minimize-cognitive-load/)
  distingue la carga intrínseca de la extrínseca (ruido visual y repetición que no ayuda a decidir);
  [NN/g, *Progressive Disclosure*](https://www.nngroup.com/articles/progressive-disclosure/)
  recomienda mostrar primero lo esencial y revelar el resto bajo demanda, con dos niveles como
  máximo; [NN/g, *10 Usability Heuristics*](https://www.nngroup.com/articles/ten-usability-heuristics/)
  pide diseño estético y minimalista (cada dato extra compite con lo relevante) y
  [NN/g, *Memory Recognition and Recall*](https://www.nngroup.com/articles/recognition-and-recall/)
  explica que mostrar cues reduce el esfuerzo frente a obligar a recordar. Por eso las filas en
  curso no repiten notas, el motivo solo aparece cuando bloquea una acción y el Registro entrega
  los eventos recientes por tandas.

## Detalle e inspectores

- El detalle es un inspector lateral, no un modal centrado. Deja visible el tablero, lo reordena y
  se adapta al ancho disponible; la terminal conserva su ancho completo.
- Cabecera: título, estado, responsable, prioridad y rama en una línea secundaria, ID y una única
  acción primaria. El título se muestra completo y se envuelve en dos líneas si hace falta; no se
  trunca en el inspector. Las acciones excepcionales viven en el menú de la fila.
- Secciones: Contexto, Archivos, Avances y Nueva nota. El texto completo se conserva; la lista solo
  muestra una vista previa medida.
- **Tarjeta de Presupuesto en el detalle**: superficie tonal compacta con cabecera `Presupuesto ›`
  y coste semántico, línea `de $X · restan $Y · Z % usado`, barra de 4 px con marca discreta del
  umbral de aviso y aviso/corte con icono. Al pasar el cursor se eleva el tono, aparece un borde
  hairline y el chevron se desplaza 1.6 px; al pulsar se abre el modal. Su popover lateral (324 px)
  entra deslizándose y con fundido en 140 ms y sale en 110 ms; muestra proyecto y fecha de precios,
  Hoy, Tarea actual, restante, barra, tokens sin precio, aviso/corte y la pista de clic. Respeta
  `JET_REDUCE_MOTION`. La tarjeta es un control de teclado: `Tab` muestra el foco neutro, `Enter` o
  `Espacio` abren el modal y el popover también aparece con el foco para lectores de pantalla.
  Las fotos de gasto se cachean 500 ms (clave proyecto·tarea·agente) y se invalidan al mutar la
  política, el corte o el gasto; las animaciones de hover no consultan SQLite en cada frame.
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

### Presupuesto de agentes

- Modal de 760×670 px, sin crecer: pestañas fijas arriba (`Resumen`, `Políticas`, `Historial`) y
  marca de actualización a la derecha para que la navegación no salte entre vistas.
- **Resumen**: tarjeta principal con el límite que más aprieta, importe restante grande, píldora
  de estado (`Dentro del límite`, `Aviso`, `Corte activo`, `Corte de emergencia`) y anillo de
  progreso con porcentaje real; dos fichas compactas `Hoy` y `Tarea actual` con chips de tarea;
  aviso o banda de corte con icono y acciones; desglose editorial por agente y modelo con columnas
  alineadas, porcentaje del mes, `sin precio` honesto y hairlines; exportación a CSV/JSON y
  `Cerrar` alineado a la derecha. Si no hay consumo, estado vacío HIG con placa, título y detalle.
- **Políticas**: formulario compacto en columnas (tres límites, aviso y modelo barato, cuatro
  agentes), acciones de corte con explicación de la elegida, permisos por rol y tarjeta de
  emergencia con icono; `Restablecer borrador` y `Guardar política` viven en un pie fijo.
- **Historial**: línea de tiempo con placa de icono semántica, tipo de decisión, actor, tarea,
  regla, nota y fecha a la derecha; estado vacío HIG cuando aún no hay decisiones.
- **Resumen compacto** en Políticas e Historial: anillo pequeño, restante, límite y píldora de
  estado en una franja de 56 px; mantiene contexto sin repetir el dashboard.
- **Borrador de política sin guardar**: si se cierra, `Esc`, cambio de proyecto o salida con campos
  modificados, el borrador (campos, roles, acción y pestaña `Políticas`) se conserva en
  `.team/drafts.json` sin errores ni avisos transitorios; al reabrir se restaura sobre el contexto
  de la tarea actual. Un formulario idéntico a la política vigente no crea borrador y se descarta;
  guardar con éxito limpia el borrador en disco de inmediato.
- **Acciones honestas**: los botones deshabilitados (como seguir con otro modelo cuando el tope
  mensual es duro) explican el motivo al hover; guardar, restablecer, exportar, subir límite,
  cambiar modelo y emergencia comparten la misma validación y el mismo pie fijo.

## Chat

- El chat es un dock derecho de 340 px, redimensionable entre 260 y 560 px, que **reordena solo el
  tablero**; la terminal y el PTY conservan su ancho completo.
- Se abre desde `Chat` en la cabecera, se cierra con la X, con `Esc` o desde `Más`. Un borrador no
  vacío o el campo enfocado no se pierden. Al abrirse desde teclado, el foco pasa al compositor.
- Fondo casi negro opaco, burbujas neutras sin borde y radio contenido de 12 px; las propias van a la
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

- **Visor de solo lectura**, no un editor. Se abre desde el icono de Archivos del rail lateral
  izquierdo (estilo VS Code) o con `Ctrl/Cmd+4`; `Ctrl/Cmd+P` abre Archivos y una paleta de
  búsqueda centrada arriba, como el Quick Open de VS Code.
- Explorador de 300 px construido desde Git (`git ls-files` más no rastreados). Carpetas primero,
  orden alfabético y árbol plegable. Chevron para carpetas, nombre Medium en carpetas y Regular en
  archivos; **guías de rama mínimas** (verticales por ancestro y codo corto, 1 px) conectan la
  jerarquía como en VS Code. Cada carpeta muestra chevron e icono de carpeta abierta/cerrada en la
  misma columna que los **iconos de archivo con color por lenguaje** (Rust, TS/JS, Python, JSON,
  TOML/YAML, Markdown, shell, C/C++, Go, CSS/HTML…).
- La selección es una banda plana sin radio; no hay una barra lateral ni una caja. Las filas miden
  28 px para que el árbol sea fácil de pulsar sin perder densidad. Los archivos bloqueados muestran
  `bloqueado` en platino y el ID de la tarea en la cabecera del visor.
- **Buscar es una tarjeta centrada arriba** (680 px, radio 16 y sombra), no un campo en el árbol:
  lupa, campo gris tonal, tecla `Esc` visible, etiqueta de grupo, filas de 44 px con icono
  coloreado, nombre resaltado y carpeta alineada a la derecha en sans (sin mono); el resultado
  activo es una pastilla elevada.
  Con la consulta vacía muestra recientes; si no hay, los primeros archivos del proyecto. Filtra
  por ruta completa al instante y muestra hasta diez resultados. Se recorre con `↑`/`↓`, se abre
  con `Enter` y `Esc` limpia la consulta antes de cerrar. Sin coincidencias ofrece
  `Limpiar búsqueda`. El fondo se atenúa muy ligeramente para dar foco.
- Al abrir un archivo se expanden sus ancestros, el árbol lo revela y el visor vuelve al inicio.
- El visor muestra el nombre como título, la carpeta como breadcrumb y, debajo, lenguaje, líneas
  y tamaño. Es solo lectura y limpio: sin editor, sin acción de abrir fuera, sin buscador de
  palabras dentro del archivo y sin botones de copiar; nunca añade una barra extra sobre el código.
- El visor vacío ofrece `Buscar archivo` como acción tonal con atajo `Ctrl/Cmd+P`
  visible en píldora; placa de icono, título y explicación centrados como estado vacío
  Apple HIG. No es un callejón sin salida.
- La búsqueda de archivos vive fuera, en la paleta `Ctrl/Cmd+P`. Dentro del visor solo quedan la
  navegación por símbolos y el plegado de bloques; el código se lee directamente.
- En imágenes, `Extraer texto OCR` usa Tesseract local en segundo plano y muestra el texto
  seleccionable al lado. Si falta Tesseract, el error lo explica; no se inventa texto.
- El código usa JetBrains Mono de 12.5 px, números de línea y resaltado sobrio (sin azul). Solo se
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

- Barra de 44 px: cada sesión visible como chip pastilla con sombra (`bash`, agente, …), menú
  `Sesión`, `Ver tarea` cuando hay una tarea activa, `Cambios`, menú `Agentes` y un chevron para
  plegar. Cambiar de sesión es un clic directo, no un submenú obligatorio; el menú `Sesión` solo
  añade las sesiones que no caben en las pestañas y las acciones de gestión, sin repetir las
  visibles. La barra y el divisor con el tablero usan hairlines mínimas de 1 px (estilo VS Code),
  sin bandas ni marcos que compitan con el texto.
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
  que emite el proceso. El fondo del PTY es el mismo negro grafito neutro de la base de JET
  (`#080809`), sin tinte azul, y su barra de sesión comparte ese fondo; hay **una sola hairline
  mínima**, la del divisor encima de la barra de botones. El texto base es `#EEF1F6` y los 15
  colores ANSI superan **7:1 (AAA)** sobre `#080809`; los grises tenues de las TUI se elevan como
  mínimo a 7:1 por celda conservando su tono. El cursor azul sereno `#7CBAFF` supera 8:1.
- **OpenCode usa su TUI y su tema por defecto**: JET ya no instala ni inyecta el tema `jet` ni
  sobrescribe el tema de OpenCode; el perfil opcional solo aplica movimiento reducido o modo calma
  en sesiones lanzadas desde JET, sin tocar `cli.json`.
- La tipografía del PTY es **JetBrains Mono** con **OpenMono** (Iosevka) e iconos Nerd Font como
  respaldo de glifos, incluida en el binario con variantes regular, bold e italic; no depende de la
  fuente monoespaciada del sistema. En Linux ya no se consulta `gsettings` ni `fc-match`.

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
  platino; si hay un riesgo crítico, en rojo. El panel ordena primero lo crítico y lo más antiguo,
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
  `Autónomo 0/3`) y el menú marca el estado activo con un check monocromo. Nunca dice `Auto` cuando
  está en Manual: el estado y el presupuesto se leen sin abrir el menú.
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

En la barra de la terminal, el botón de estado abre tres niveles (Manual, Supervisado y Autónomo)
y muestra siempre el activo en su etiqueta y en el check del menú:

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
en OpenCode, Claude Code, Cursor, Gemini, Codex y VS Code, instala todas las skills del catálogo
(incluidas `openui` y `ephemeral-runtime`) en las tres rutas globales y escribe el bloque gestionado
de `AGENTS.md`/`CLAUDE.md`. Es idempotente y preserva la configuración previa del usuario. Al
terminar, las filas pasan a `Conectado` sin recargar.

La sección vive en Ajustes, no en el tablero: el trabajo diario no carga con configuración. El
estado se refresca al abrir Ajustes y persiste entre reinicios porque se lee del perfil real, no de
un flag de la UI. En Windows el CLI global se instala como `team.exe`. Las rutas de OpenCode y sus
skills respetan `XDG_CONFIG_HOME` cuando es absoluto; si no, usan `$HOME/.config`. VS Code usa su
ruta real por sistema: `.config/Code/User` en Linux, `Library/Application Support/Code/User` en
macOS y `AppData/Roaming/Code/User` en Windows.

## Código efímero Just-in-Time (skill `ephemeral-runtime`)

La mayoría de vistas administrativas, filtros, exportadores, gráficas y cruces
de datos son de un solo uso; convertirlos en código permanente crea deuda de
mantenimiento sin aportar valor duradero. JET añade la skill
**`ephemeral-runtime`** (Zero-Repo Footprint) sin retirar `openui`: `openui`
sigue siendo la vía para UI generativa permanente y `ephemeral-runtime` cubre
las herramientas ad-hoc que nacen y mueren en una sesión.

- **Cero huella en el repo:** el código se genera exclusivamente en
  `/tmp/ephemeral-session/<id>/`; no se escribe en `src/`, no se instala nada en
  el proyecto y no se ejecuta `git add/commit/push`. Al cerrar se compara
  `git status --porcelain` con la foto inicial.
- **Esquema en vivo y solo lectura:** lee `schema.prisma`, `models.py`,
  migraciones o catálogo real; ejecuta solo `SELECT` con parámetros enlazados y
  transacción de solo lectura (`BEGIN TRANSACTION READ ONLY` en PostgreSQL,
  `mode=ro`/`PRAGMA query_only` en SQLite), con límite de filas y sin exponer
  secretos ni PII.
- **Validación antes de servir:** typecheck/lint/AST, allowlist de SQL, bloqueo
  de `eval`, llamadas externas y escrituras; CSP restrictivo sin
  `unsafe-inline`/`unsafe-eval`. Si se incrusta, `<iframe sandbox>` en origen
  separado y nunca `allow-scripts` + `allow-same-origin` juntos.
- **Navegador real:** se sirve en `127.0.0.1:<puerto libre>` y se abre en
  Chromium real vía Playwright MCP (`browser_navigate` headed, snapshot, clics,
  consola, red y captura), no solo como archivo o componente abstracto. `jet
  preview` sigue siendo para el frontend permanente del repo; el efímero no
  escribe `.team/preview.*`.
- **Limpieza y promoción:** al cerrar se mata el servidor y su grupo, se borra
  la sesión temporal y se libera el puerto. Solo una orden explícita («promover
  a permanente» / «Fijar esta herramienta») crea tarea, rama, tests, PR y
  verificación real; nunca se promociona en silencio.
- **Motor nativo en JET:** `jet ephemeral init|serve|list|open|focus|export|close|clean`
  (CLI) y `jet_ephemeral` (MCP) gestionan el ciclo de vida sin abrir workspace
  ni tocar `.team/`. El servidor estático propio escucha en `127.0.0.1`, aplica
  CSP estricta y bloquea traversal y métodos distintos de `GET`/`HEAD`; la
  exportación produce un ZIP o carpeta fuera del repo.
- **Panel lateral Vista efímera (navegador interno):** inspector no modal
  accesible con el icono de ojo en el rail izquierdo y en `Más → Vista
  efímera`; se abre automáticamente cuando un agente sirve una sesión nueva o
  mueve el ratón sobre una sesión activa. Es inmersivo: ocupa hasta 760 px y
  muestra solo la captura real del navegador a gran tamaño, sin lista de
  archivos, URL, pie explicativo, texto superpuesto ni botón de abrir fuera.
  Sobre la vista se dibujan el rectángulo de foco y el cursor animado del
  agente (240 ms entre posiciones, pulso al hacer clic/arrastrar/escribir) con
  gestos `move`/`click`/`drag`/`scroll`/`type`/`hover`. Acciones mínimas al
  pie: Exportar .zip y Cerrar y limpiar (mata el servidor y borra
  `/tmp/ephemeral-session/<id>`). El agente conduce un navegador real con
  Playwright MCP (`browser_click`, `browser_type`, `browser_press_key`,
  `browser_drag`, `browser_hover`) y publica el cursor con
  `jet ephemeral pointer`; `jet ephemeral snapshot` captura `preview.png` con
  Chromium real, y `serve` intenta la primera captura automática. El panel
  refresca el manifiesto cada 120 ms y comparte cortina, foco y `Esc` de los
  demás inspectores.
- **Navegador interno real (extensión Chrome)**: `jet ephemeral browser <id>`
  lanza un Chromium real en modo app con la extensión JET embebida: barra de
  dirección/búsqueda, recarga, atrás y la vista efímera en un `iframe` real que
  el usuario puede usar directamente (escribir en su buscador, filtrar, hacer
  clic, añadir datos), sin PNG ni pestaña del navegador del sistema. Acepta
  `localhost:puerto`, IPv4, dominios y rutas relativas; la barra de dirección
  selecciona todo al enfocar y responde a `Ctrl+L`, `Ctrl+R` y `Alt+←`. La
  paleta de la extensión replica la de la app (obsidiana neutra, hairline y
  verde solo para éxito). La extensión vive en
  `crates/jet-app/assets/ephemeral-extension/` y se escribe en
  `/tmp/ephemeral-session/<id>/.jet-browser/`; se limpia al cerrar la sesión.
  `jet ephemeral snapshot` sigue disponible como captura para miniaturas y el
  panel lateral de la app muestra la vista inmersiva sin texto de relleno.
- **Deriva y evidencia honesta:** `jet ephemeral list`/`session_view` exponen
  SHA-256 de los archivos, `preview_stale` (fuente más nueva que la captura) y
  `export_drift` (cambios posteriores a la exportación). `jet_verify` sin
  perfil devuelve `skipped: true`, `verified: false`, `passed: false` e
  `isError`; el cierre y la auditoría exigen commit cuando la tarea declara
  archivos o rama, y marcan `commit-no-verificable` si el proyecto no es Git.
  `jet list --all` y `jet_list_tasks {scope: "all"}` incluyen activas y
  completadas no archivadas; las mutaciones sin remoto dicen
  `sync: "local_only"`.

Fuentes consultadas (2026-12-21):

- [MDN, `<iframe>`: sandbox](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe):
  sin `allow-same-origin` el contenido recibe un origen especial; combinar
  `allow-scripts` y `allow-same-origin` en el mismo origen permite quitar el
  sandbox.
- [MDN, `Content-Security-Policy`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy):
  directivas `default-src`, `script-src`, `connect-src` y `object-src`;
  restricción de scripts inline, `eval` y conexiones externas.
- [PostgreSQL, `SET TRANSACTION`](https://www.postgresql.org/docs/current/sql-set-transaction.html):
  `READ ONLY` prohíbe `INSERT/UPDATE/DELETE/MERGE`, DDL y `GRANT/REVOKE`; es
  una noción de alto nivel que conviene reforzar con un rol sin escritura.
- [WebContainers, Introduction](https://webcontainers.io/guides/introduction):
  runtime Node.js client-side dentro de la pestaña del navegador.
- [E2B Docs](https://e2b.dev/docs): sandboxes aislados para ejecutar código de
  agentes, con pausa y destrucción.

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

- Contraste mínimo sobre el fondo: texto principal ≥ 16:1, secundario ≥ 12:1, terciario ≥ 10:1 y
  metatexto ≥ 7:1; sobre `RAISED` el mínimo es ≥ 4.5:1 (AAA para texto pequeño, guía Apple HIG).
  Ningún texto informativo baja de 10.5 px.
- Todos los controles dibujados a mano tienen nombre accesible y foco visible. Los controles de
  ventana se anuncian como minimizar, maximizar/restaurar y cerrar. Los campos muestran un anillo
  solo al enfocar; los ajustes binarios se leen como `Activado` o `Desactivado`.
- Las animaciones son de 120–180 ms y solo se solicitan repintados cuando hay un cambio real. La
  bienvenida usa un cielo estrellado con parpadeo, flotación y parallax lentos opcionales; con
  reducir movimiento queda estático y sin repintados periódicos. Todo el movimiento respeta la
  preferencia.
- La UI no bloquea la apertura de un proyecto con red: la hidratación y la sincronización corren en
  workers y la ventana aparece con el estado local.

## Movimiento

| Superficie | Duración | Curva |
| --- | --- | --- |
| Hover de fila, pestaña, botón | 120 ms | cubic-out |
| Entrada de tarjeta lateral / detalle | 220 ms | Quint out |
| Salida de tarjeta lateral / detalle | 150 ms | ease-in |
| Relleno de la barra de Presupuesto | 420 ms | lineal con ease-out de entrada |
| Popover de Presupuesto (entrada / salida) | 140 / 110 ms | cubic-out |
| Apertura del chat | 180 ms | cubic-out |
| Toast | 160 ms de entrada, 420 ms de salida | cubic-out |
| Cambio de pestaña | 160 ms | lineal corta |

- El hilo del chat usa scroll suave solo si la preferencia de movimiento lo permite; los saltos
  explícitos al mensaje más reciente son inmediatos. Las animaciones de estado de JET avanzan con
  el tiempo real y acotan el delta de un frame tardío, para que la entrada y la salida sigan siendo
  suaves tras un rato de inactividad. `JET_REDUCE_MOTION=1` desactiva el movimiento no esencial en
  cualquier plataforma y deja los estados finales al instante. La detección automática de la
  preferencia del sistema está implementada para GNOME en Linux; Windows y macOS aún requieren esa
  variable.
- Referencia de accesibilidad: [W3C, Animation from Interactions (2.3.3)](
  https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), recomienda
  desactivar el movimiento no esencial o respetar la preferencia de movimiento reducido. Se usa
  como guía de diseño; el criterio WCAG citado es para contenido web.

## Validación

- `cargo fmt --all -- --check`
- `cargo clippy --workspace --all-targets -- -D warnings`
- `cargo test --workspace` (152 pruebas)
- `scripts/qa.sh` (dos clones, sync, tareas, chat y cierre)
