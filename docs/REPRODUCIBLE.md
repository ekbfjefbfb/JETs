# Reproducibilidad

Objetivo: que cualquiera pueda reconstruir un binario y comparar su hash con el
publicado. Hoy es una meta en progreso, no una garantía perfecta.

## Qué está fijado

- `Cargo.lock` versionado y usado con `--locked`.
- Toolchain declarado en `rust-toolchain.toml` (si existe) y CI con versión
  estable.
- Dependencias directas con versión exacta en `Cargo.toml` o lockfile.
- `SOURCE_DATE_EPOCH` se puede fijar al timestamp del commit.
- Los assets se generan con `scripts/package-release.sh` y se firman.

## Build local

```bash
export SOURCE_DATE_EPOCH="$(git log -1 --format=%ct)"
cargo build --release --locked -p jet-app -p jet-cli
sha256sum target/release/jet target/release/team
```

## Limitaciones actuales

- Las rutas absolutas del workspace pueden aparecer en debug info; el binario
  release se publica stripped, pero no se ha demostrado bit a bit.
- El enlazador y la versión de Rust cambian el binario.
- Windows usa MSVC/cargo-xwin; macOS usa el toolchain de Apple.
- La reproducibilidad bit a bit necesita `--remap-path-prefix`, un contenedor
  fijado y verificación en dos máquinas.

No se afirma que el hash local coincida siempre con el publicado. La
verificación recomendada hoy es GPG + SHA-256 + SBOM, no reproducir el binario.
La reproducibilidad fuerte está en `ROADMAP.md`.
