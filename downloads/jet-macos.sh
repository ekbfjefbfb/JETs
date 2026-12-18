#!/usr/bin/env sh
# Instala JET en ~/.local sin privilegios.
# Descarga el archivo publicado para la arquitectura real, verifica SHA-256
# y coloca jet y team. No compila ni clona el repositorio.
set -eu

VERSION="0.1.20"
BASE="${JET_RELEASE_BASE:-https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads}"

case "$(uname -m)" in
  arm64|aarch64) ARCH="arm64" ;;
  x86_64|amd64) ARCH="x86_64" ;;
  *)
    echo "Arquitectura no soportada: $(uname -m)." >&2
    exit 1
    ;;
esac
ARCHIVE="jet-${VERSION}-macos-${ARCH}.tar.gz"
FOLDER="jet-${VERSION}-macos-${ARCH}"
REQUIRE_SIGNATURE="${JET_REQUIRE_SIGNATURE:-1}"
FINGERPRINT="${JET_GPG_FINGERPRINT:-66925857017897D5D782D0379D435B04C3433AAC}"

need() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Falta $1. Instálalo y vuelve a ejecutar este script." >&2
    exit 1
  fi
}

download() {
  url="$1"
  dest="$2"
  if command -v curl >/dev/null 2>&1; then
    curl -fL --retry 2 "$url" -o "$dest" || return 1
  elif command -v wget >/dev/null 2>&1; then
    wget -q "$url" -O "$dest" || return 1
  else
    echo "Falta curl o wget para descargar JET." >&2
    return 1
  fi
}

need tar
need shasum
need mktemp

# La firma cubre SHA256SUMS, no cada binario. Si está presente, se exige
# válida; si falta, se avisa o se falla con JET_REQUIRE_SIGNATURE=1.
verify_sums_signature() {
  sums="$1"
  sig="$2"
  key="$3"
  home="$4"
  if [ ! -s "$sig" ]; then
    if [ "$REQUIRE_SIGNATURE" = "1" ]; then
      echo "El release no publica SHA256SUMS.asc y JET_REQUIRE_SIGNATURE=1. No se instala nada." >&2
      exit 1
    fi
    echo "Aviso: release sin firma GPG; solo se comprueba el SHA-256." >&2
    return 0
  fi
  need gpg
  if [ ! -s "$key" ]; then
    echo "Hay firma pero falta jet-signing-key.asc. No se instala nada." >&2
    exit 1
  fi
  mkdir -p "$home"
  chmod 700 "$home"
  if ! GNUPGHOME="$home" gpg --batch --quiet --import "$key" >/dev/null 2>&1; then
    echo "No se pudo importar la clave de firma. No se instala nada." >&2
    exit 1
  fi
  status="$home/verify.status"
  if ! GNUPGHOME="$home" gpg --batch --status-fd 3 --verify "$sig" "$sums" 3>"$status" >/dev/null 2>&1; then
    echo "La firma GPG de SHA256SUMS no es válida. No se instala nada." >&2
    exit 1
  fi
  signed_by="$(awk '/VALIDSIG/{print $NF; exit}' "$status")"
  if [ -z "$signed_by" ]; then
    echo "La firma no identifica una clave. No se instala nada." >&2
    exit 1
  fi
  if [ -n "$FINGERPRINT" ]; then
    expected="$(printf '%s' "$FINGERPRINT" | tr -d '[:space:]' | tr 'a-f' 'A-F')"
    if [ "$signed_by" != "$expected" ]; then
      echo "La firma no corresponde a la huella fijada ($expected)." >&2
      exit 1
    fi
  else
    echo "Aviso: JET_GPG_FINGERPRINT no está fijada; la firma es válida pero no se comprueba la identidad de la clave." >&2
  fi
}

tmp="$(mktemp -d "${TMPDIR:-/tmp}/jet.XXXXXX")"
trap 'rm -rf "$tmp"' EXIT INT TERM
bin="${HOME}/.local/bin"
mkdir -p "$bin"

echo "Descargando JET ${VERSION} para macOS ${ARCH}..."
if download "${BASE}/${ARCHIVE}?v=${VERSION}" "${tmp}/${ARCHIVE}" \
  && download "${BASE}/SHA256SUMS?v=${VERSION}" "${tmp}/SHA256SUMS"; then
  download "${BASE}/SHA256SUMS.asc?v=${VERSION}" "${tmp}/SHA256SUMS.asc" 2>/dev/null || true
  if [ -s "${tmp}/SHA256SUMS.asc" ]; then
    download "${BASE}/jet-signing-key.asc?v=${VERSION}" "${tmp}/jet-signing-key.asc" || {
      echo "Hay firma pero no se pudo descargar la clave pública. No se instala nada." >&2
      exit 1
    }
  fi
  verify_sums_signature "${tmp}/SHA256SUMS" "${tmp}/SHA256SUMS.asc" "${tmp}/jet-signing-key.asc" "${tmp}/gnupg"
  expected="$(grep "  ${ARCHIVE}$" "${tmp}/SHA256SUMS" | awk '{print $1}')"
  if [ -z "$expected" ]; then
    echo "El release no publica el checksum de ${ARCHIVE}." >&2
    exit 1
  fi
  actual="$(shasum -a 256 "${tmp}/${ARCHIVE}" | awk '{print $1}')"
  if [ "$actual" != "$expected" ]; then
    echo "La verificación del paquete falló. No se instala nada." >&2
    exit 1
  fi
  tar -xzf "${tmp}/${ARCHIVE}" -C "$tmp"
  src="${tmp}/${FOLDER}"
  install -m 755 "${src}/jet" "${bin}/jet"
  install -m 755 "${src}/team" "${bin}/team"
else
  echo "Esta release aún no tiene binario precompilado para macOS ${ARCH}." >&2
  echo "Compilando desde la fuente verificada del release..." >&2
  if ! command -v cargo >/dev/null 2>&1; then
    echo "Falta Rust (https://rustup.rs). Instálalo y vuelve a ejecutar el script." >&2
    exit 1
  fi
  SOURCE="jet-${VERSION}-source.tar.gz"
  download "${BASE}/${SOURCE}?v=${VERSION}" "${tmp}/${SOURCE}" || {
    echo "No se pudo descargar la fuente de JET ${VERSION}." >&2
    exit 1
  }
  download "${BASE}/SHA256SUMS?v=${VERSION}" "${tmp}/SHA256SUMS" || {
    echo "No se pudo descargar SHA256SUMS; no se instala nada." >&2
    exit 1
  }
  download "${BASE}/SHA256SUMS.asc?v=${VERSION}" "${tmp}/SHA256SUMS.asc" 2>/dev/null || true
  if [ -s "${tmp}/SHA256SUMS.asc" ]; then
    download "${BASE}/jet-signing-key.asc?v=${VERSION}" "${tmp}/jet-signing-key.asc" || {
      echo "Hay firma pero no se pudo descargar la clave pública. No se instala nada." >&2
      exit 1
    }
  fi
  verify_sums_signature "${tmp}/SHA256SUMS" "${tmp}/SHA256SUMS.asc" "${tmp}/jet-signing-key.asc" "${tmp}/gnupg"
  expected="$(grep "  ${SOURCE}$" "${tmp}/SHA256SUMS" | awk '{print $1}')"
  if [ -z "$expected" ]; then
    echo "El release no publica el checksum de ${SOURCE}; no se instala nada." >&2
    exit 1
  fi
  actual="$(shasum -a 256 "${tmp}/${SOURCE}" | awk '{print $1}')"
  if [ "$actual" != "$expected" ]; then
    echo "La verificación de la fuente falló. No se instala nada." >&2
    exit 1
  fi
  tar -xzf "${tmp}/${SOURCE}" -C "$tmp"
  src="${tmp}/jet-${VERSION}-source"
  (cd "$src" && cargo build --release -p jet-app -p jet-cli)
  install -m 755 "${src}/target/release/jet" "${bin}/jet"
  install -m 755 "${src}/target/release/team" "${bin}/team"
fi
# El binario no está notarizado; se quitó el aislamiento tras verificar bytes.
xattr -d com.apple.quarantine "${bin}/jet" "${bin}/team" 2>/dev/null || true

cat <<EOF
JET instalado:
  ${bin}/jet
  ${bin}/team

Si ${bin} no está en PATH, añade a ~/.zshrc:
  export PATH="\$HOME/.local/bin:\$PATH"

Abre JET con:
  ${bin}/jet
EOF
