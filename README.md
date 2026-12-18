# JET — Landing

## Descargar JET

Versión `0.1.21`. Los archivos viven en [`downloads/`](downloads/) y se sirven con URLs raw:

| Sistema | Descarga recomendada | Alternativas |
| --- | --- | --- |
| Linux x86_64 | [AppImage](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.21-linux-x86_64.AppImage?v=0.1.21) | [`jet_0.1.21_amd64.deb`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet_0.1.21_amd64.deb?v=0.1.21), [`.tar.gz`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.21-linux-x86_64.tar.gz?v=0.1.21), [instalador `jet-linux.sh`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-linux.sh?v=0.1.21) |
| Windows x86_64 | [`JET-Setup-0.1.21.exe`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/JET-Setup-0.1.21.exe?v=0.1.21) | [`jet.exe` portable](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.21-windows-x86_64.exe?v=0.1.21), [`team.exe`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/team-0.1.21-windows-x86_64.exe?v=0.1.21), [ZIP](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.21-windows-x86_64.zip?v=0.1.21), [`.ps1`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-windows.ps1?v=0.1.21), [`.bat`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-windows.bat?v=0.1.21) |
| macOS Apple Silicon / Intel | [Instalador `jet-macos.sh`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-macos.sh?v=0.1.21) | Usa el binario si existe; en `0.1.21` compila la fuente verificada y requiere Rust ≥ 1.85 |
| Verificar | [`SHA256SUMS`](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/SHA256SUMS?v=0.1.21) | [Fuente reproducible](https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.21-source.tar.gz?v=0.1.21) |

Linux y Windows ya incluyen binarios precompilados y **no necesitan Rust**. macOS requiere Rust solo mientras no haya un binario precompilado. Todos los instaladores comprueban SHA-256 antes de instalar y no piden permisos de administrador. En Windows, la versión completa son `jet.exe` y `team.exe` en la misma carpeta; el ZIP los contiene juntos.

Instalación rápida en Linux:

```sh
curl -L https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-linux.sh?v=0.1.21 -o jet-linux.sh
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

## Confianza y verificación

- Código MPL-2.0; documentación y capturas CC BY 4.0.
- Firma GPG de releases: huella `6692 5857 0178 97D5 D782 D037 9D43 5B04 C343 3AAC`.
- Verificación paso a paso: [`docs/TRUST.md`](docs/TRUST.md) y [`SECURITY.md`](SECURITY.md).
- SBOM CycloneDX: [`sbom/jet-0.1.21.cdx.json`](sbom/jet-0.1.21.cdx.json).
- Sin telemetría: [`TELEMETRY.md`](TELEMETRY.md).
- Licencia y modelo open core: [`LICENSING.md`](LICENSING.md).
- Perfiles y posicionamiento: [`docs/PERSONAS.md`](docs/PERSONAS.md) y [`docs/MARKETING.md`](docs/MARKETING.md).
