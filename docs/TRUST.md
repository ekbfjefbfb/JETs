# Confianza y verificabilidad

## Qué garantiza JET

- **Local-first:** no hay servidor JET ni telemetría.
- **Código privado:** JET es software propietario; el código fuente no se
  publica. Cada release publica su SBOM para saber qué componentes incluye el
  binario que ejecutas.
- **Releases firmadas:** `SHA256SUMS.asc` con huella fijada
  `6692 5857 0178 97D5 D782 D037 9D43 5B04 C343 3AAC`.
- **Instaladores fail-closed:** Linux y Windows no instalan sin firma válida.
- **Tokens fuera del repo:** keyring o fichero 0600; el helper Git solo responde
  a `https://github.com`.
- **Sin auto-merge ni auto-push:** las decisiones irreversibles son humanas.

## Qué no garantiza

- Que un agente de IA no haga algo malo si le das autonomía total.
- Que un repositorio o una dependencia externa no estén comprometidos.
- Que un binario de una versión antigua siga recibiendo parches.
- Que una firma válida sea de la clave oficial si no comparas la huella por un
  segundo canal.

## Cómo verificar una release

1. Descarga `SHA256SUMS`, `SHA256SUMS.asc` y `jet-signing-key.asc` del canal
   oficial.
2. Compara la huella con la publicada en `SECURITY.md`, README y release notes.
3. `gpg --verify SHA256SUMS.asc SHA256SUMS`.
4. `sha256sum -c SHA256SUMS`.
5. Revisa el SBOM y el CHANGELOG.

## Reproducibilidad

El objetivo interno es que dependencias fijadas, toolchains bloqueados y
entornos de compilación controlados produzcan el mismo binario. Hoy la build
incluye rutas y metadatos del entorno; la reproducibilidad bit a bit está en el
roadmap. No se afirma que ya sea perfecta.

## Auditoría

- Auditorías de dependencias, licencias y escaneo de secretos en CI.
- Dependabot para dependencias.
- Reporte privado de vulnerabilidades en GitHub Security Advisories.
- Si el proyecto crece, auditoría externa bajo NDA y publicada.

## Por qué código privado

El código público se puede leer, modificar y redistribuir. Las versiones
alteradas con el nombre de JET pueden dañar a usuarios y empresas. La decisión
es proteger la integridad del binario que se ejecuta y el trabajo invertido en
el producto. La confianza se gana con binarios firmados, sumas SHA-256, SBOM,
instaladores fail-closed, ausencia de telemetría y límites declarados.

## Modelo comercial

Software propietario con licencia por asiento para equipos; funciones
empresariales como SSO, políticas de flota, auditoría exportable y soporte con
SLA. La seguridad básica y la verificación de firmas nunca se cobran.
