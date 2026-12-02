# JET — Landing

## Descargar JET

Linux, macOS y Windows, release v0.1.2:

```sh
curl -L https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-linux.sh -o jet-linux.sh
sh jet-linux.sh
```

macOS y Windows tienen instaladores propios en la misma release. Todos
verifican SHA-256 antes de instalar y no requieren permisos de administrador.
Linux deja `jet` y `team` en `~/.local/bin`; Windows crea un acceso en Inicio.

El código fuente completo de esta versión vive en `source/`. La landing es
estática y no hace peticiones a servicios externos durante la navegación.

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
- fondo Canvas, scrub 01→04 y demo con play/pausa/repetir;
- teclado, tabs, copia y foco de los bloques de código;
- detección Linux/macOS/Windows/Android/iPad;
- `prefers-reduced-motion`, cambio en caliente y fallbacks sin JS, GSAP o imágenes;
- axe WCAG 2.1 AA, enlaces, headings, metadatos y targets de 44 px;
- presupuesto de rendimiento con 4G y CPU 4× en Chromium.

## Breakpoints

| Ancho | Comportamiento |
| --- | --- |
| 320–390 | Hero apilado, botones completos, navegación compacta, cinema con progreso arriba a la izquierda y demo arriba a la derecha |
| 768 | Dos columnas de características, descarga apilada |
| 1024 | Hero a dos columnas y cinema de escritorio |
| 1440 | Ancho editorial máximo y validación principal del cinema |
| Landscape | Hero compacto a dos columnas para conservar CTA y demo sobre el fold |

## Contrato de motion

- El scroll controla el cinema con GSAP ScrollTrigger y `scrub: 1.2`.
- El frame final termina visible, sin pin ni scroll-jacking.
- El demo es voluntario: `Ver demo` reproduce 01→04; el botón permite pausar, continuar y repetir.
- Un scroll manual interrumpe el demo y reconstruye el scrub desde la posición real.
- `prefers-reduced-motion` desactiva demo, parallax y animaciones continuas.
- El fondo Canvas funciona a 24 fps, DPR máximo 1.25 y se pausa cuando el cinema está visible.
- El cinema limita el DPR móvil a 1.25 y el render de motion a 30 fps.

## Fallbacks

- Sin JavaScript: todo el contenido y los tres paneles de instalación son visibles.
- Sin GSAP: el cinema muestra una captura estática y el CTA pasa a `Ver cómo funciona`.
- Si falla WebP: se usa el PNG de respaldo.
- Android e iPad no reciben recomendaciones de descarga de escritorio.

## Presupuesto de rendimiento

Medido con Chromium, 4G a 1,6 Mbps, latencia 50 ms y CPU 4×:

- carga inicial móvil: ≤ 600 KB;
- LCP: ≤ 2,5 s;
- CLS: ≤ 0,1;
- TBT aproximado: ≤ 200 ms;
- ningún long task del demo > 200 ms.

Última medición local: 384 KB, LCP 2,18 s, CLS 0 y TBT aproximado de 49 ms.

## Diseño

Editorial Minimalist / Neo-Swiss: tipografía Geist, líneas de 1 px, superficies carbón, proporción áurea y movimiento lineal sin rebotes. La captura real del producto es el centro del cinema; la demo es opcional y nunca bloquea el scroll.

## Documentación

- [Guía para beta](BETA.md)
- [Cómo funcionan las descargas](DESCARGAS.md)
