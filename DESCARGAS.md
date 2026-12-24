# Descargas de JET

## Dónde viven los binarios

La landing pública no usa GitHub Releases. Los artefactos viven en el repositorio `JETs`, carpeta `downloads/`:

```
https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/
```

La landing enlaza directamente a:

- `jet-linux.sh`
- `jet-windows.ps1`
- `jet-windows.bat`
- `jet-0.1.56-linux-x86_64.tar.gz`
- `jet-0.1.56-linux-x86_64.AppImage`
- `jet-0.1.56-windows-x86_64.zip` (build Windows cross-compilada; sin Authenticode)
- `jet_0.1.56_amd64.deb`
- `latest.json` y `latest.json.asc` (manifiesto firmado que consulta `jet update`)
- `SHA256SUMS` y `SHA256SUMS.asc`

JET se distribuye como binarios para Linux x86_64 y Windows x86_64. No se
publica código fuente ni instaladores que lo compilen.

## Por qué no hay releases públicas

GitHub añade automáticamente “Código fuente (zip)” y “Código fuente (tar.gz)” a cada release y no permite eliminarlos. Para no exponer enlaces de código en la página de descarga:

1. No se publican releases ni tags en `JETs`; solo los binarios viven en `downloads/`.
2. El código de la app es privado y propietario; no se publica.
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

`jet update` consulta `downloads/latest.json` y verifica su firma `latest.json.asc` contra la clave pública incrustada y el SHA-256 del instalador; `VERSION` y `VERSION-windows` se publican como respaldo legible (ambos en 0.1.56).

La versión vigente también se publica en `downloads/VERSION` (Linux) y `downloads/VERSION-windows` (Windows), ambos en 0.1.56.

## Verificar un artefacto

```bash
cd downloads
sha256sum -c SHA256SUMS
```

Los instaladores descargan `SHA256SUMS`, buscan su archivo y abortan si la suma no coincide. Nunca instalan un binario sin verificar.

## Publicar una versión nueva

1. Preparar la versión en el repositorio privado `JET` con formato, lint, tests y build release en verde.
2. Generar los binarios y paquetes de Linux x86_64 (`.tar.gz`, `.deb`, `.AppImage`) y Windows x86_64 (`.exe`, `.zip`). No se genera ningún paquete de código fuente.
3. Copiar los artefactos a `JETs/downloads/` junto con `latest.json`/`latest.json.asc` firmados.
4. Regenerar `SHA256SUMS` con los nombres base, sin rutas, y firmar `SHA256SUMS.asc` con la clave de release.
5. Actualizar `VERSION` en los instaladores y las URLs de la landing.
6. Hacer commit y push a `JETs/main`.
7. Verificar las URLs raw, `sha256sum -c`, `gpg --verify` y la huella fijada.

## Windows

`jet.exe` es la aplicación de escritorio (subsistema GUI) y `team.exe` es la CLI/MCP de consola. El ZIP incluye README, LICENSE y las licencias OFL de las fuentes. La build Windows se cross-compila desde Linux y no lleva firma Authenticode; comprueba siempre `SHA256SUMS`, `SHA256SUMS.asc` y la huella GPG oficial.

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

La huella debe coincidir con `66925857017897D5D782D0379D435B04C3433AAC`. Los instaladores Linux y Windows hacen esta comprobación y verifican el SHA-256; no instalan nada si la firma falta, no valida o la huella no coincide.
