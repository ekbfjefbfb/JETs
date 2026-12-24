# Canal de release verificable

JET es software propietario de código privado. La verificación pública de cada
release se apoya en cuatro piezas:

- sumas SHA-256 en `downloads/SHA256SUMS`;
- firma GPG desacoplada `downloads/SHA256SUMS.asc`;
- manifiesto firmado `downloads/latest.json` + `downloads/latest.json.asc`,
  que usa `jet update`;
- SBOM CycloneDX de la versión en `sbom/`.

La clave de release tiene la huella fijada
`6692 5857 0178 97D5 D782  D037 9D43 5B04 C343 3AAC`, comprobada por los
instaladores y publicada en `SECURITY.md`, `docs/TRUST.md` y este documento.

## Qué fija el proceso interno

- Dependencias bloqueadas por versión exacta en el repositorio privado.
- Toolchain de compilación fijado y ejecutado en un entorno controlado.
- `SOURCE_DATE_EPOCH` alineado con el commit cuando corresponde.
- Binarios release publicados sin símbolos de depuración.
- Generación y firma de los artefactos en el mismo pipeline que produce el
  SBOM y las sumas.

## Qué puedo verificar como usuario

```bash
cd downloads
sha256sum -c SHA256SUMS
gpg --verify SHA256SUMS.asc SHA256SUMS
gpg --verify latest.json.asc latest.json
```

Los instaladores Linux y Windows repiten la comprobación de SHA-256 y firma
GPG antes de instalar y fallan cerrados ante una firma ausente, inválida o una
huella distinta de la fijada.

## Límites actuales

- No se publica el código fuente ni se ofrece compilación local: JET solo se
  distribuye como binario firmado para Linux x86_64 y Windows x86_64.
- La reproducibilidad bit a bit del binario no es una garantía pública de este
  canal; el enlazador, el sistema operativo y el entorno de compilación pueden
  cambiar el hash.
- La verificación recomendada es **GPG + SHA-256 + SBOM**, no reconstruir el
  binario.
- Windows no lleva firma Authenticode y Linux no publica notarización de Apple;
  la confianza se apoya en la firma GPG de las sumas y en la huella fijada.
