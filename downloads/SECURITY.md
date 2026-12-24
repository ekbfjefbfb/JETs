# Seguridad de JET

## Versiones soportadas

La última release firmada (`0.1.x`) recibe correcciones de seguridad. Las
versiones anteriores se consideran obsoletas.

## Cómo reportar una vulnerabilidad

No abras un issue público con detalles explotables.

1. Abre un **GitHub Security Advisory privado** en
   `https://github.com/ekbfjefbfb/JET/security/advisories/new`.
2. Incluye: versión, sistema operativo, pasos mínimos, impacto y prueba de
   concepto si la tienes.
3. Si el formulario privado no está disponible en el repositorio, abre un
   issue **sin detalles técnicos** titulado `Security contact request` y el
   mantenedor propondrá un canal privado.

Compromiso de respuesta:

- acuse de recibo en 72 h laborables;
- evaluación inicial en 7 días;
- fix o mitigación coordinada antes de publicar detalles;
- crédito público si lo autorizas.

No se acepta hackback, escaneo de terceros ni acceso a datos ajenos.

## Superficie de confianza

JET es local-first y de código privado:

- no hay backend propio ni telemetría;
- el estado vive en `.team/state.json` y viaja por Git;
- los tokens OAuth viven en el keyring del sistema o en un fichero 0600;
- los agentes se ejecutan en un PTY con los permisos del usuario;
- las instalaciones descargan de `raw.githubusercontent.com/ekbfjefbfb/JETs` y
  verifican SHA-256 y una firma GPG con huella fijada;
- solo se distribuyen binarios firmados para Linux x86_64 y Windows x86_64; no
  se publica ni se compila código fuente en la máquina del usuario.

## Verificación de releases

Huella de firma:

```text
6692 5857 0178 97D5 D782  D037 9D43 5B04 C343 3AAC
```

```bash
curl -fsSLO https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-signing-key.asc
curl -fsSLO https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/SHA256SUMS
curl -fsSLO https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/SHA256SUMS.asc
gpg --show-keys --with-colons jet-signing-key.asc | awk -F: '$1=="fpr"{print $10; exit}'
gpg --import jet-signing-key.asc
gpg --verify SHA256SUMS.asc SHA256SUMS
sha256sum -c SHA256SUMS
```

La huella debe coincidir con la publicada aquí y en el README. Una firma
válida de otra clave no es aceptable.

## Dependencias y SBOM

Cada release incluye un SBOM CycloneDX en `sbom/`. El proceso interno de
release ejecuta análisis de dependencias, lint, tests y escaneo de secretos
antes de firmar los artefactos.

## Alcance y límites

JET ejecuta agentes y comandos que el usuario configure. No puede proteger
contra un agente malicioso, un repositorio comprometido o un usuario que
conceda autonomía total. La autoprotección de JET termina donde empieza el
código que el usuario decide ejecutar.
