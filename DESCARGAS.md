# Descargas de JET

## Dónde viven los binarios

La landing pública no usa GitHub Releases. Los artefactos viven en el repositorio `JETs`, carpeta `downloads/`:

```
https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/
```

La landing enlaza directamente a:

- `jet-linux.sh`
- `jet-macos.sh`
- `jet-windows.ps1`
- `jet-windows.bat`
- `jet-0.1.51-linux-x86_64.tar.gz`
- `jet-0.1.51-linux-x86_64.AppImage`
- `jet-0.1.51-windows-x86_64.zip` (build Windows cross-compilada; sin Authenticode)
- `jet_0.1.51_amd64.deb`
- `jet-0.1.51-source.tar.gz` (solo para el fallback de macOS)
- `latest.json` y `latest.json.asc` (manifiesto firmado que consulta `jet update`)
- `SHA256SUMS`

## Por qué no hay releases públicas

GitHub añade automáticamente “Código fuente (zip)” y “Código fuente (tar.gz)” a cada release y no permite eliminarlos. Para no exponer enlaces de código en la página de descarga:

1. No se publican releases ni tags en `JETs`; los binarios y la fuente viven en `downloads/`.
2. El código de la app vive solo en el repositorio privado `JET`.
3. Los binarios se sirven desde `downloads/` con URLs raw.
4. Los instaladores y la landing usan esas URLs, no `/releases/`.

## Actualizar JET

`jet update` (o `team update`) consulta la última versión publicada en JETs,
compara con la instalada y ejecuta el instalador oficial de la plataforma con
verificación SHA-256 y firma GPG:

```bash
jet update --check   # solo indica la versión publicada y si hay una nueva
jet update           # descarga y aplica la actualización
jet update --force   # reinstala aunque sea la misma versión
```

En la app, **Ajustes → Actualizaciones → Buscar actualizaciones** hace la misma
comprobación en segundo plano y ofrece **Actualizar a vX** cuando hay una
versión nueva. Tras actualizar, reinicia JET si estaba abierto.

`jet update` consulta `downloads/latest.json` y verifica su firma `latest.json.asc` contra la clave pública incrustada y el SHA-256 del instalador; `VERSION` y `VERSION-windows` se publican como respaldo legible (ambos en 0.1.51).

La versión vigente también se publica en `downloads/VERSION` (Linux y macOS) y `downloads/VERSION-windows` (Windows), ambos en 0.1.51.

## Verificar un artefacto

```bash
cd downloads
sha256sum -c SHA256SUMS
```

Los instaladores descargan `SHA256SUMS`, buscan su archivo y abortan si la suma no coincide. Nunca instalan un binario sin verificar.

## Publicar una versión nueva

1. Subir `version` en `Cargo.toml`.
2. Ejecutar `cargo fmt --check`, `clippy -D warnings`, tests y build release.
3. Generar `.tar.gz`, `.deb`, `.AppImage`, la fuente y, cuando corresponda, el ZIP de Windows.
4. Copiar los artefactos a `JETs/downloads/`, incluida la fuente para el fallback de macOS y `latest.json`/`latest.json.asc` firmados.
5. Regenerar `SHA256SUMS` con los nombres base, sin rutas y firmar `SHA256SUMS.asc`.
6. Actualizar `VERSION` en los instaladores y las URLs de la landing.
7. Hacer commit y push a `JETs/main`.
8. Verificar las URLs raw y `sha256sum -c`.

El `source.tar.gz` solo existe para que macOS pueda compilar cuando no hay binario; no se crea un tag ni una release pública.

## Windows

`jet.exe` se compila con `cargo xwin` para `x86_64-pc-windows-msvc` y se enlaza con `windows_subsystem = "windows"` en release. `team.exe` queda como consola. El ZIP incluye README, LICENSE y las licencias OFL de las fuentes.

Desde Linux, el compilador de recursos y el archivador de LLVM deben estar en `PATH`. Ubuntu instala `llvm-rc` y `llvm-ar` sin enlace al nombre sin versión, así que una compilación limpia falla con `failed to find tool "llvm-ar"` si no se exporta la carpeta:

```bash
export PATH="/usr/lib/llvm-14/bin:$PATH"   # ajusta la versión instalada
cargo xwin build --release -p jet-app --target x86_64-pc-windows-msvc
```

`build.rs` localiza `llvm-rc` aunque no esté en `PATH`, pero `llvm-ar` lo necesita `cc-rs` para las dependencias nativas. En una máquina Windows con Visual Studio no hace falta nada de esto: `RC.EXE` y `lib.exe` ya vienen con el toolchain MSVC.

## Seguridad

- Sin tokens ni claves en `.team/`, instaladores o ZIP.
- Checksums SHA-256 publicados junto a los binarios.
- La landing no hace peticiones a servicios externos durante la navegación.

## Firma GPG

La clave de release tiene la huella:

```text
6692 5857 0178 97D5 D782  D037 9D43 5B04 C343 3AAC
```

Verificación manual de las sumas y de un artefacto:

```bash
curl -fsSLO https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-signing-key.asc
curl -fsSLO https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/SHA256SUMS
curl -fsSLO https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/SHA256SUMS.asc
gpg --show-keys --with-colons jet-signing-key.asc | awk -F: '$1=="fpr"{print $10; exit}'
gpg --import jet-signing-key.asc
gpg --verify SHA256SUMS.asc SHA256SUMS
sha256sum -c SHA256SUMS
```

La huella debe coincidir con `66925857017897D5D782D0379D435B04C3433AAC`. Los instaladores Linux y macOS hacen esta comprobación solos y no instalan si la firma falta o no valida.
