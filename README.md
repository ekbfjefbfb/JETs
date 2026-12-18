# JET — Landing

## Descargar JET

Versión `0.1.25`. Los archivos viven en [`downloads/`](downloads/) y se sirven con URLs raw:

| Sistema | Descarga recomendada | Alternativas |
| --- | --- | --- |
| Linux x86_64 | [AppImage](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.25-linux-x86_64.AppImage?v=0.1.25) | [`jet_0.1.25_amd64.deb`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet_0.1.25_amd64.deb?v=0.1.25), [`.tar.gz`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.25-linux-x86_64.tar.gz?v=0.1.25), [instalador `jet-linux.sh`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-linux.sh?v=0.1.25) |
| Windows x86_64 | [`JET-Setup-0.1.25.exe`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/JET-Setup-0.1.25.exe?v=0.1.25) | [`jet.exe` portable](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.25-windows-x86_64.exe?v=0.1.25), [`team.exe`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/team-0.1.25-windows-x86_64.exe?v=0.1.25), [ZIP](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.25-windows-x86_64.zip?v=0.1.25), [`.ps1`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-windows.ps1?v=0.1.25), [`.bat`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-windows.bat?v=0.1.25) |
| macOS Apple Silicon / Intel | [Instalador `jet-macos.sh`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-macos.sh?v=0.1.25) | Usa el binario si existe; en `0.1.25` compila la fuente verificada y requiere Rust ≥ 1.85 |
| Verificar | [`SHA256SUMS`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/SHA256SUMS?v=0.1.25) | [Fuente reproducible](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.25-source.tar.gz?v=0.1.25) |

Linux y Windows ya incluyen binarios precompilados y **no necesitan Rust**. macOS requiere Rust solo mientras no haya un binario precompilado. Todos los instaladores comprueban SHA-256 antes de instalar y no piden permisos de administrador. En Windows, la versión completa son `jet.exe` y `team.exe` en la misma carpeta; el ZIP los contiene juntos.

Instalación rápida en Linux:

```sh
curl -L https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-linux.sh?v=0.1.25 -o jet-linux.sh
sh jet-linux.sh
```

La landing es estática y no hace peticiones a servicios externos durante la navegación.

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
- detección Linux/macOS/Windows/Android/iPad, pestaña de instalación alineada al SO y descarga recomendada;
- opciones avanzadas de descarga plegadas bajo demanda;
- versión única: todos los enlaces de descarga coinciden con `data-version`;
- `prefers-reduced-motion`, cambio en caliente sin recarga (scroll, foco y capítulo se conservan) y fallbacks sin JS, GSAP o imágenes;
- fondo ambiental del hero (planeta, órbita y auroras), marquesina de logos, scrollspy y ausencia de puntos decorativos;
- detección de idioma (español para `es-*`, inglés para el resto), cambio ES/EN sin recarga con el control anclado, persistencia y responsive en inglés;
- documentación (`docs.html`): enlace real desde el hero, bilingüe, axe sin violaciones y sin desbordes en 320, 390 y 1440;
- clics rápidos en capítulos, play/pausa y pestañas sin estados contradictorios;
- elección de capítulo durante la carga de frames, fallo parcial/total de imágenes y transición capítulo → Play durante smooth scroll;
- axe WCAG 2.1 AA, enlaces, headings, metadatos y targets de 44 px;
- presupuesto de rendimiento con 4G y CPU 4× en Chromium.

## Breakpoints

| Ancho | Comportamiento |
| --- | --- |
| 320–390 | Hero apilado, botones completos, navegación compacta, cinema con progreso arriba a la izquierda, demo arriba a la derecha y capítulos en dos columnas |
| ≤760 | Una columna de descarga, marquesina de logos (rejilla de tres con movimiento reducido), hero de una columna |
| 768 | Dos columnas de características, descarga aún en tres tarjetas |
| 1024 | Hero de una columna amplia y cinema de escritorio |
| 1440 | Ancho editorial máximo y validación principal del cinema |
| Landscape | Hero compacto para conservar CTA y demo sobre el fold |

## Contrato de motion

- El scroll controla el cinema con GSAP ScrollTrigger y `scrub: 0.15`. El mismo progreso abre la ventana y mueve un barrido de luz sobre la escena; el capítulo activo dibuja su hairline.
- El frame final termina visible, sin pin ni scroll-jacking.
- El hero abre con una cortina simétrica en el titular y fundido escalonado del resto. Los reveals de sección son opacidad y máscara en titulares; nunca desplazan el layout.
- El fondo del hero es un planeta obsidiana con dos órbitas de luz en sentidos opuestos, auroras y una corriente de luz diagonal (estela JET) en movimiento continuo (solo `transform`), con parallax suave de puntero y scroll. Sin canvas, sin partículas, sin estrellas y sin puntos decorativos.
- La franja de herramientas es una marquesina continua con copia `aria-hidden` para un bucle sin salto; se pausa al pasar el puntero.
- La navegación marca la sección visible con `aria-current="location"` y un subrayado que sigue al scroll.
- El vídeo del cierre vive en una tarjeta junto al texto, con `preload="none"` y reproducción solo cuando entra en pantalla; con movimiento reducido se queda en su póster.
- Los capítulos `01–04` son botones: llevan a su tramo del scrub; sin scrub (movimiento reducido) el salto es directo.
- El demo es voluntario: `Ver demo` reproduce 01→04; el botón permite pausar, continuar y repetir.
- Un scroll manual interrumpe el demo y reconstruye el scrub desde la posición real; los desplazamientos programáticos se cancelan al cambiar de capítulo o iniciar Play para que la última orden prevalezca.
- `prefers-reduced-motion` desactiva demo, parallax, marquesina, órbita y animaciones continuas; el fondo queda estático y la franja de logos vuelve a rejilla. El cambio en caliente se aplica en la misma página: mata el scrub y la reproducción sin recargar, pausa el vídeo, conserva scroll y capítulo, y si el foco estaba en el botón de reproducción lo mueve al capítulo activo. Al reactivar motion, el scrub se reconstruye sin reiniciar la demo.
- El cinema compone capas de imágenes; no impone un tope de 30 fps y responde al refresco real.
- Los fotogramas no se descargan durante el primer paint: esperan un scroll real o la intención de abrir la demo/un capítulo.

## Páginas

- `index.html`: la landing.
- `docs.html`: documentación de producto (qué es, cómo funciona, integraciones, plataformas, privacidad y contacto), enlazada desde el hero y la cabecera. Comparte tokens, cabecera y pie con la landing; `docs.css` define la retícula del artículo, el índice sticky con sección activa y la escena ambiental del hero.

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

`<html data-version="0.1.25">` es la versión declarada. `main.js` construye con ella los nombres de archivo y la query `?v=`; un test recorre todos los enlaces a `downloads/`, los compara con esa versión y exige que coincida con `Cargo.toml`. Al publicar una versión se actualiza `data-version` y las URLs estáticas de `index.html`.

## Presupuesto de rendimiento

Medido con Chromium, 4G a 1,6 Mbps, latencia 50 ms y CPU 4×:

- carga inicial móvil: ≤ 600 KB;
- LCP: ≤ 2,5 s;
- CLS: ≤ 0,1;
- TBT aproximado: ≤ 200 ms;
- ningún long task del demo > 200 ms.

Última medición local (2026-12-18, Chromium, 4G, CPU 4×): 305 KB, LCP 2,04 s, CLS 0, TBT aproximado 0 ms y ningún long task del demo. Los números varían por máquina; el contrato son los presupuestos de arriba.

## Diseño

Monocromo estricto: escala de grises neutra, sin azul ni ámbar decorativo, una sola superficie con
desenfoque (la cabecera) y una escala única de radios (4/8/12/16). Jerarquía editorial con Geist,
proporción áurea en la retícula y movimiento ease-out sin rebotes.

Reglas aplicadas:

- **Una acción por sección.** El hero lleva a descargar o ver la demo; Descargar entrega binarios;
  Instalar entrega comandos. Las opciones secundarias de cada plataforma viven en `Más opciones`.
- **Divulgación progresiva.** La tarjeta recomendada muestra una sola acción primaria y una insignia
  textual (`Recomendado`), no solo color. La pestaña de instalación arranca en el SO detectado.
- **Continuidad.** El CTA del hero apunta a `#descargar` sin JS y al archivo exacto con JS; nunca
  ofrece un binario de otro sistema. El capítulo de la demo es un control real.
- **Confianza visible junto a la decisión.** Firma GPG, SHA-256 y MPL-2.0 aparecen en el hero y en la
  zona de descarga, donde nace el miedo a un binario ajeno.
- **Fondo con vida, sin ruido**: el hero lleva un planeta obsidiana con órbitas, auroras y estela JET sobre el
  que el texto mantiene contraste AAA (medido también contra el fondo renderizado). Fuera del hero
  la superficie es sólida; sin canvas, sin estrellas, sin puntos ni separadores con punto medio. La
  jerarquía la llevan la tipografía y los hairlines; el movimiento es continuo y solo compone
  `transform`, `opacity` o `clip-path`.

## Documentación

- [Guía para beta](BETA.md)
- [Cómo funcionan las descargas](DESCARGAS.md)

## Confianza y verificación

- Código MPL-2.0; documentación y capturas CC BY 4.0.
- Firma GPG de releases: huella `6692 5857 0178 97D5 D782 D037 9D43 5B04 C343 3AAC`.
- Verificación paso a paso: [`docs/TRUST.md`](docs/TRUST.md) y [`SECURITY.md`](SECURITY.md).
- SBOM CycloneDX: [`sbom/jet-0.1.25.cdx.json`](sbom/jet-0.1.25.cdx.json).
- Sin telemetría: [`TELEMETRY.md`](TELEMETRY.md).
- Licencia y modelo open core: [`LICENSING.md`](LICENSING.md).
- Perfiles y posicionamiento: [`docs/PERSONAS.md`](docs/PERSONAS.md) y [`docs/MARKETING.md`](docs/MARKETING.md).
