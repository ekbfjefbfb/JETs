# Changelog

## 0.1.6 — 2026-12-13

### Windows

- `jet.exe` y `team.exe` se enlazan con CRT estático: ya no importan
  `VCRUNTIME140.dll` ni dependen del VC++ Redistributable. Un Windows limpio
  puede arrancar la app después del instalador.
- Verificado con `llvm-readobj --coff-imports`: los tres ejecutables
  (incluido `JET-Setup-0.1.6.exe`, que ya era estático) quedan sin runtime
  dinámico de MSVC.
- `SHA256SUMS` y GPG se mantienen; sin Authenticode, SmartScreen puede avisar.

### Descargas

- Linux tar.gz, `.deb` y AppImage.
- Windows ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.6.exe`.
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.5 — 2026-12-12

### Marca

- Logo nuevo: J geométrica y cursor ámbar sobre cuadrado cálido, legible a
  16 px. Fuente SVG, PNG de 512 y `jet.ico` con 16/24/32/48/64/128/256.
- El icono viaja en la ventana y en los recursos PE de `jet.exe` y
  `JET-Setup.exe`; el acceso directo de Windows usa el mismo icono.
- La bienvenida vuelve a ser solo texto: la marca vive en el icono de la app,
  no repartida por la interfaz.

### Chat

- Se puede seleccionar el texto de una burbuja con el ratón y copiarlo con
  `Ctrl+C`. El menú contextual (Copiar mensaje, Responder) se ancla al clic
  derecho sin bloquear la selección; el pill flotante sigue copiando exacto.

### Pruebas

- Regresión de los assets del icono (7 tamaños, límites del ICO, PNG RGBA de
  8 bits en 256) y del ciclo abrir/cerrar del menú contextual.

### Descargas

- Linux: tar.gz, `.deb` y AppImage.
- Windows: ZIP, `jet.exe` portable, `team.exe` y `JET-Setup-0.1.5.exe`.
  Los tres ejecutables llevan el icono de la app; la pasada en hardware
  nativo sigue pendiente y no se oculta en la guía de beta.
- macOS: instalador que compila la fuente verificada.
- SBOM CycloneDX, `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.4 — 2026-12-10

### Seguridad y confianza

- OAuth nativo de GitHub para `git push` HTTPS y secretos de Actions, sin
  `gh auth login`.
- Helper `git-credential` local, solo para `github.com`; no imprime el token.
- Firma GPG de producción, huella fijada y verificación obligatoria en Linux y
  macOS.
- SBOM CycloneDX y auditoría de dependencias en CI.
- Licencia MPL-2.0 para código y CC BY 4.0 para documentación.
- `SECURITY.md`, `PRIVACY.md`, `TELEMETRY.md`, `TRADEMARKS.md`.

### Producto

- Cancelación MCP real: mata el comando en curso, no solo el siguiente.
- Cambiar de proyecto guarda el handoff de los agentes y detiene su PTY.
- Reiniciar conserva tarea y prompt exacto.
- Accesibilidad validada con Orca/AT-SPI.
- Refactor completo: ningún archivo de `jet-app` supera 3k líneas.
- Windows MSVC compila, clippy y enlaza tests con `cargo-xwin`.

### Descargas

- Linux tar.gz, .deb y AppImage.
- Windows ZIP, portable y `JET-Setup-0.1.4.exe` de un solo archivo.
- macOS: instalador que compila la fuente actual.
- `SHA256SUMS` y `SHA256SUMS.asc`.

## 0.1.3 — 2026-12-03

- Rediseño compacto, terminal única, autopiloto y ecosistema real.

## 0.1.2 — 2026-12-01

- Terminal integrada, OAuth nativo, OpenMono y distribución raw.

## 0.1.1 — 2026-11-30

- UI plana, ajustes Sí/No, chat con Enviar.

## 0.1.0 — 2026-11-29

- Primera release pública.
