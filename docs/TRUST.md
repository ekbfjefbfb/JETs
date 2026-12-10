# Confianza y verificabilidad

## Qué garantiza JET

- **Local-first:** no hay servidor JET ni telemetría.
- **Código auditable:** MPL-2.0, dependencias en `Cargo.lock`, SBOM por release.
- **Releases firmadas:** `SHA256SUMS.asc` con huella fijada
  `6692 5857 0178 97D5 D782 D037 9D43 5B04 C343 3AAC`.
- **Instaladores fail-closed:** Linux/macOS no instalan sin firma válida.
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

El objetivo es que `SOURCE_DATE_EPOCH`, `--locked` y el mismo toolchain
produzcan el mismo binario. Hoy la build incluye rutas y metadatos del entorno;
la reproducibilidad bit a bit está en el roadmap. No se afirma que ya sea
perfecta.

## Auditoría

- `cargo audit`, `cargo deny` y gitleaks en CI.
- Dependabot para dependencias.
- Reporte privado de vulnerabilidades en GitHub Security Advisories.
- Si el proyecto crece, auditoría externa publicada.

## Por qué MPL-2.0

Permite leer y modificar el núcleo, exige compartir las modificaciones de los
archivos cubiertos y deja espacio a módulos empresariales en archivos separados.
No impide que alguien lea el código: ninguna licencia pública lo impide. La
confianza se gana con transparencia, firmas y una comunidad viva, no con una
licencia que prometa lo imposible.

## Modelo comercial

Open core: núcleo MPL-2.0; funciones empresariales propietarias (SSO, políticas
de flota, auditoría exportable, soporte con SLA). La seguridad básica y la
verificación de firmas nunca se cobran.
