# JET — Landing

Landing estática de JET. No hace peticiones a servicios externos durante la navegación.

## Servir localmente

Requiere Node.js 18 o superior.

```sh
npm install
npm run dev
# http://127.0.0.1:4173
```

## QA

En equipos con 4 GB de RAM, la pasada por defecto usa solo Chromium:

```sh
npm run test:install
npm test
```

La validación opcional en Firefox y WebKit es más pesada:

```sh
npm run test:cross-browser
```

Para ejecutar los tres motores explícitamente:

```sh
npm run test:all
```

La suite cubre:

- responsive en 320, 390, 768, 1024, 1440 y landscape;
- scrub 01→04 y demo con play/pausa/repetir;
- capítulos de la demo navegables (también con movimiento reducido);
- teclado, tabs, copia por bloque, foco en el destino visible y restauración del foco/etiqueta en el fallback de copiado;
- detección Linux/Windows/Android/iPad, pestaña de instalación alineada al SO y descarga recomendada;
- opciones avanzadas de descarga plegadas bajo demanda;
- versión única: todos los enlaces de descarga coinciden con `data-version` (y los de Windows con `data-windows-version`, que avanza cuando se publique una build Windows);
- `prefers-reduced-motion`, cambio en caliente sin recarga (scroll, foco y capítulo se conservan) y fallbacks sin JS, GSAP o imágenes;
- hero estático de producto (captura real con `preload`, sin fondo animado ni parallax), scrollspy y ausencia de puntos decorativos;
- explicación de producto al escanear: categoría, titular, contraste `Sin JET / Con JET`, flujo en tres pasos, producto, Presupuesto de agentes y FAQ en ES/EN;
- tema oscuro editorial: negro, grafito, tinta clara, azul de acción y metadatos `color-scheme`/`theme-color` coherentes en landing, documentación, equipos, confianza y State of Harness;
- detección de idioma (español para `es-*`, inglés para el resto), cambio ES/EN sin recarga con el control anclado, persistencia y responsive en inglés;
- documentación (`docs.html`): enlace real desde el hero, siete secciones con índice sticky y scrollspy (incluida Presupuesto de agentes), bilingüe, comandos reales copiables con etiqueta accesible propia y feedback local, límites conocidos, enlaces a State of Harness y a `docs/PRESUPUESTO.md`, axe sin violaciones y sin desbordes en 320, 390 y 1440;
- equipos (`teams.html`): producto y problema explicados en el hero, plan con asientos/licencias/SSO/facturación, formulario mailto, copia de correo, FAQ bilingüe, axe AA y sin desbordes;
- confianza (`trust.html`): bilingüe ES/EN, contexto de producto en el hero, huella GPG y comandos copiables con feedback local, garantías, verificación, límites, reproducibilidad, targets de 44 px, sin desbordes en 320/390/1440 y axe AA;
- JET Security / Resiliencia cibernética autónoma (0.1.61): la landing y la documentación describen la nueva vista Seguridad, conectores GitHub/Vercel/Render/Supabase/OTLP, cobertura honesta con huecos, detecciones deterministas y respuesta Vercel Firewall con dry-run, confirmación, verificación read-back y rollback; secretos en vault `0600` fuera del repo y tareas creadas desde hallazgos (`jet security task`);
- State of Harness (`state-of-harness.html`): enlace desde el pie y las acciones rápidas de landing y documentación, ES/EN sin recarga con persistencia, definición de JET en el hero, Presupuesto de agentes disponible en JET 0.1.61 con mockup de cifras de ejemplo, sección de uso real (`jet connect`, `jet budget`, política, exportación), límites conocidos, fuentes públicas citadas, sin peticiones remotas, sin desbordes en 320/390/768/1024/1440/landscape, targets de 44 px, hover/focus de enlaces con contraste, `prefers-reduced-motion` y axe AA en ambos idiomas;
- clics rápidos en capítulos, play/pausa y pestañas sin estados contradictorios;
- elección de capítulo durante la carga de frames, fallo parcial/total de imágenes y transición capítulo → Play durante smooth scroll;
- axe WCAG 2.1 AA, enlaces, headings, metadatos y targets de 44 px;
- presupuesto de rendimiento con 4G y CPU 4× en Chromium.

## Breakpoints

| Ancho | Comportamiento |
| --- | --- |
| 320–390 | Hero apilado, botones completos, navegación compacta, cinema con barra inferior (copy, progreso y play) y capítulos en rejilla 2×2 |
| ≤760 | Hero de una columna, captura del hero a ancho completo con radios menores; descarga en una columna; capítulos de la demo en 2×2 |
| 768 | Hero de una columna; descarga aún en una columna (corte en 900); cinema con barra bajo el marco |
| 1024 | Hero centrado con captura de producto hasta 1040 px; cinema de escritorio |
| 1440 | Ancho editorial máximo (1200 px) y validación principal del cinema |
| Landscape | Hero compacto para conservar CTA y demo sobre el fold |

## Contrato de motion

- El scroll controla el cinema con GSAP ScrollTrigger y `scrub: 0.15` sobre un recorrido de `+=60%`. El escenario es un marco redondeado con los fotogramas a sangre; el progreso asienta el encuadre (`1.015 → 1`) y mueve un barrido de luz. El título, el capítulo y la barra de progreso viven bajo el marco en `.cinema-bar`.
- El frame final termina visible, sin pin ni scroll-jacking.
- El hero es estático y producto primero: categoría, titular que promete el resultado, definición breve, dos CTAs, línea de prueba (`Gratis en beta pública`, `Linux y Windows`, `Sin cuenta`) y una captura real de la app (`screenshots/tasks-2026-960.webp` con `srcset` 480/960/1440, `fetchpriority="high"` y `preload`). Solo un lavado estático azul/neutro muy sutil detrás; sin planeta, auroras, órbitas, estela, parallax de puntero ni `--hero-shift`.
- La captura del hero se anima al entrar con opacidad y un desplazamiento corto (`hero-settle`); los reveals de sección son opacidad y un desplazamiento mínimo; nunca desplazan el layout.
- La navegación marca la sección visible con `aria-current="location"` y un subrayado que sigue al scroll.
- El vídeo del cierre vive en una tarjeta junto al texto, con `preload="none"` y reproducción solo cuando entra en pantalla; con movimiento reducido se queda en su póster.
- Los capítulos `01–04` son botones: llevan a su tramo del scrub; sin scrub (movimiento reducido) el salto es directo.
- El demo es voluntario: `Ver demo` reproduce 01→04; el botón permite pausar, continuar y repetir.
- Un scroll manual interrumpe el demo y reconstruye el scrub desde la posición real; los desplazamientos programáticos se cancelan al cambiar de capítulo o iniciar Play para que la última orden prevalezca.
- `prefers-reduced-motion` desactiva demo, animaciones de entrada, reveals y transiciones; el hero y el resplandor quedan estáticos. El cambio en caliente se aplica en la misma página: mata el scrub y la reproducción sin recargar, pausa el vídeo, conserva scroll y capítulo, y si el foco estaba en el botón de reproducción lo mueve al capítulo activo. Al reactivar motion, el scrub se reconstruye sin reiniciar la demo.
- El cinema compone capas de imágenes; no impone un tope de 30 fps y responde al refresco real.
- Los fotogramas no se descargan durante el primer paint: esperan un scroll real o la intención de abrir la demo/un capítulo. Se decodifican en tiempo libre para que el scroll nunca pague la decodificación.
- El scroll no lee layout por frame: la altura del documento se mide al cambiar (ResizeObserver) y el cinema solo escribe `transform` y `opacity`.
- El póster del vídeo de cierre (`loading="lazy"`) queda encima mientras el vídeo carga y se disuelve durante 600 ms cuando ya está pintando; sin movimiento reducido el vídeo se oculta y el póster permanece.
- El vídeo de cierre entra y sale en negro, así el bucle no corta la imagen de golpe.

## Páginas

- `index.html`: la landing. Explica qué es JET (escritorio nativo para equipos que trabajan con agentes de IA), qué problema resuelve (`#contraste`), cómo funciona (`#producto`), Presupuesto de agentes (`#presupuesto`), descarga e instalación Linux/Windows, preguntas frecuentes y cierre.
- `docs.html`: documentación de producto (qué es, cómo funciona, presupuesto de agentes, integraciones, plataformas, privacidad y contacto), enlazada desde el hero y la cabecera. Comparte tokens oscuros, cabecera y pie con la landing (`--max` de 1200 px); `docs.css` define la retícula del artículo, el índice sticky de siete secciones con sección activa en azul y el lavado estático del hero (`docs-glow`). La sección `#presupuesto` explica qué mide, vigila, corta y comparte Presupuesto de agentes, con comandos reales copiables (`#docs-budget`, `.docs-command-head`), límites conocidos (`.docs-limits`) y enlaces a `state-of-harness.html` y `docs/PRESUPUESTO.md` (`.docs-budget-links`).
- `teams.html`: plan para equipos con JET como producto base, asientos/licencias/SSO/facturación/soporte, formulario de solicitud por correo, contacto, FAQ y copia de correo; bilingüe y con `main.js` compartido.
- `trust.html`: confianza verificable y código privado; contexto de producto en el hero, huella oficial GPG, garantías, verificación de binarios con comandos copiables, límites honestos, reproducibilidad y CTA final. Bilingüe con el sistema compartido.
- `state-of-harness.html`: State of Harness, lectura editorial 2026 de JET sobre el coste y la observabilidad de agentes. Cita fuentes públicas con fecha de consulta y presenta «Presupuesto de agentes» como capacidad nativa disponible en JET 0.1.61, con un mockup DOM de cifras de ejemplo etiquetado como tal, una sección «En marcha» con comandos reales y límites conocidos, y la referencia enlazada a `docs/PRESUPUESTO.md`. Comparte tokens, cabecera, pie y cierre con la landing; `state-of-harness.css` define el hero, el mockup, los hallazgos, las seis tarjetas de capacidad, la puesta en marcha, los límites y las fuentes. Enlazada desde el pie de `index.html` y `docs.html`.

## Idioma

- El `<head>` detecta `navigator.languages[0]` antes del primer pintado: español para `es-*` e
  inglés para cualquier otro locale (incluido `en-*`). Actualiza `<html lang>`, título, descripción,
  Open Graph y Twitter Card.
- Todo el texto visible se sirve en español e inglés con `data-lang`; CSS muestra solo el idioma de
  `<html lang>`, así que no hay parpadeo ni salto al cargar. Sin JavaScript queda el español.
- El control del pie (`data-lang-toggle`) cambia ES/EN en caliente sin recargar: conserva el foco y
  la posición del control, traduce textos dinámicos (plataforma recomendada, copia, cine, etiquetas
  accesibles) y guarda la preferencia en `localStorage`.

## Fallbacks

- Sin JavaScript: todo el contenido y los tres paneles de instalación son visibles; el CTA del hero apunta a `#descargar` (nunca a un binario de otro sistema), los capítulos y los botones Copiar inertes se ocultan, y los comandos quedan seleccionables.
- Sin GSAP: el cinema muestra una captura estática y el CTA queda como enlace a `#producto`, sin reproducir la demo.
- Si falla un WebP concreto, se reutiliza el frame vecino cargado sin descartar la secuencia. Si fallan todos, se usa el PNG de respaldo, se ocultan los capítulos y la demo no puede reactivarse.
- Android e iPad no reciben recomendaciones de descarga de escritorio.

## Versión y enlaces de descarga

`<html data-version="0.1.61" data-windows-version="0.1.61">` declara la versión vigente y, aparte, la última build Windows publicada. `main.js` construye con ellas los nombres de archivo y la query `?v=`; un test recorre todos los enlaces a `downloads/`, comprueba que cada plataforma use su versión y exige que `data-version` coincida con `downloads/VERSION`. Al publicar una versión Linux se actualiza `data-version` y las URLs estáticas de Linux; `data-windows-version` solo cambia cuando sale un binario Windows probado.

## Presupuesto de rendimiento

Medido con Chromium, 4G a 1,6 Mbps, latencia 50 ms y CPU 4×:

- carga inicial móvil: ≤ 600 KB;
- LCP: ≤ 2,5 s;
- CLS: ≤ 0,1;
- TBT aproximado: ≤ 200 ms;
- ningún long task del demo > 200 ms.

Última medición local (2026-12-20, Chromium, 4G, CPU 4×): 311 KB (318 896 bytes), LCP 0,98 s, CLS 0, TBT aproximado 0 ms y ningún long task del demo. Los números varían por máquina; el contrato son los presupuestos de arriba.

## Diseño

Tema oscuro editorial inspirado en Apple HIG: negro `#000000`, grafito `#161617`/`#1d1d1f` en
bandas alternas, tinta `#f5f5f7`, grises secundarios `#a1a1a6`/`#86868b`, hairlines sutiles,
azul de acción `#0071e3` solo en píldoras primarias y azul de enlace `#2997ff` en enlaces y
controles de texto. Contraste AA en texto normal y objetivos táctiles de 44 px. Escala de radios
(10/14/22/28 px más píldora), Geist con fallback al sistema y movimiento ease-out sin rebotes.
La cabecera es la única superficie translúcida (`rgba(0,0,0,.66)` con blur); las secciones
alternan negro y grafito para separar bloques sin adornos.

Reglas aplicadas:

- **Producto primero.** El hero muestra la app real en un marco oscuro redondeado con sombra
  neutra difusa y una captura optimizada (`srcset` y `preload`), no un fondo decorativo. La ceja
  del hero es texto azul sin cápsula; las secciones alternan negro y grafito para separar
  contraste, flujo, descarga, instalación y cierre sin adornos.
- **Una acción por sección.** El hero lleva a descargar o ver la demo; Descargar entrega binarios;
  Instalar entrega comandos. Las opciones secundarias de cada plataforma viven en `Más opciones`.
- **Divulgación progresiva.** La tarjeta recomendada muestra una sola acción primaria y una insignia
  textual (`Recomendado`), no solo color. La pestaña de instalación arranca en el SO detectado.
- **Continuidad.** El CTA del hero apunta a `#descargar` sin JS y al archivo exacto con JS; nunca
  ofrece un binario de otro sistema. El capítulo de la demo es un control real.
- **Confianza visible junto a la decisión.** Firma GPG, SHA-256 y SBOM aparecen en el hero y en la
  zona de descarga, donde nace el miedo a un binario ajeno. JET es software propietario de código
  privado: no se publica el código fuente ni se menciona el lenguaje de implementación en la web.
- **Fondo con vida, sin ruido**: un lavado estático muy sutil azul/neutro detrás del hero y de la
  captura. Fuera de ahí la superficie es sólida; sin canvas, sin partículas, sin estrellas y sin
  puntos ni separadores con punto medio. La jerarquía la llevan la tipografía, los marcos, los
  hairlines y el azul contenido; el movimiento solo compone `transform`, `opacity` o `clip-path`.
