# Changelog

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
