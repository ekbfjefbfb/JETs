# CI y distribución de JET

JET mantiene su código en un repositorio privado. El repositorio público
`JETs` contiene la web, la documentación y los binarios de release; no contiene
código de la aplicación.

## Verificación interna

Antes de publicar una versión, el proceso interno del repositorio privado
ejecuta:

1. Formato y lint sin avisos.
2. Tests unitarios, de integración y E2E de sistema (dos clones, sync, tareas,
   chat, MCP por stdio y puerta de evidencia).
3. Pruebas de instalación y firma de los instaladores.
4. Construcción de los binarios y generación del SBOM CycloneDX.
5. Firma de `SHA256SUMS` y `latest.json` con la clave de release.

La puerta de protocolo de JET audita además que cada cierre tenga nota con
pruebas, commit existente y evidencia real; un cierre sin evidencia se rechaza
salvo excepción explícita y registrada.

## Canal de distribución

- Los artefactos viven exclusivamente en `downloads/` del repositorio `JETs`
  y se sirven por URL raw.
- No se crean GitHub Releases ni tags públicos, porque GitHub añadiría enlaces
  automáticos de código fuente.
- Solo se publican binarios para Linux x86_64 y Windows x86_64. No se publica
  código fuente, parches ni instrucciones para compilar desde fuente.
- macOS no está soportado y no tiene instalador ni binario en el canal.
- Cada versión publica `SHA256SUMS`, `SHA256SUMS.asc`, `latest.json`,
  `latest.json.asc`, `VERSION`/`VERSION-windows`, el instalador de cada
  plataforma y el SBOM correspondiente.

## Firma GPG

La firma se calcula sobre `SHA256SUMS` y sobre `latest.json`, nunca sobre
sumas por plataforma. El canal incluye `jet-signing-key.asc` para verificar sin
depender de un servidor de claves.

Huella de la clave de release:

```text
6692 5857 0178 97D5 D782  D037 9D43 5B04 C343 3AAC
```

La clave es dedicada a releases, no personal. La primaria es de certificación
(5 años) y la subclave de firma dura 2 años. El CI recibe solo la subclave; la
primaria queda offline. La pública se publica junto al release.

Los instaladores:

- **Linux (`jet-linux.sh`):** verifica `SHA256SUMS.asc` con `gpg` y falla si no
  hay firma por defecto (`JET_REQUIRE_SIGNATURE=1`); aborta si la firma no
  valida, si falta la clave pública o si la huella no coincide con la fijada.
  Permite `JET_GPG_FINGERPRINT` para probar una clave efímera en QA.
- **Windows (`jet-windows.ps1`):** verifica SHA-256 siempre y exige firma GPG
  con huella fijada por defecto (`JET_REQUIRE_SIGNATURE=1`); falla si falta
  `SHA256SUMS.asc`, si `gpg` no está instalado, si la firma no valida o si la
  huella no coincide. Permite `JET_GPG_FINGERPRINT` para QA con clave efímera.
  Sin binario precompilado no instala nada.
- **`jet-windows.bat`:** lanza el instalador PowerShell oficial.

`scripts/test-installer-signature.sh` genera una clave efímera, sirve los
artefactos por HTTP local y demuestra las rutas de firma válida, firma rota y
release sin firma.

Rotación: si se compromete la subclave, se revoca y se añade otra con la misma
primaria; la huella publicada no cambia. Si se compromete la primaria, se
publica una huella nueva. La privada completa y el certificado de revocación
están fuera del repositorio, con permisos 600.

## Límites declarados

- No hay firma Authenticode para Windows ni notarización de Apple; requieren
  credenciales y certificados de terceros. Ver `SECURITY.md`.
- La clave GPG firma las sumas y el manifiesto; no firma cada binario por
  separado.
- El canal no ofrece binarios para macOS ni para arquitecturas distintas de
  x86_64.
