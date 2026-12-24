#!/usr/bin/env sh
# Instala JET en ~/.local sin privilegios.
# Descarga el binario publicado, comprueba su SHA-256 y coloca jet, team,
# el lanzador y el icono. No compila ni clona el repositorio.
set -eu

VERSION="0.1.54"
BASE="${JET_RELEASE_BASE:-https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads}"
case "$(uname -m)" in
  x86_64|amd64) ARCH="x86_64" ;;
  aarch64|arm64)
    echo "No hay binario Linux arm64 publicado para esta release. Solo se publica Linux x86_64." >&2
    exit 1
    ;;
  *)
    echo "Arquitectura no soportada: $(uname -m). Esta release publica Linux x86_64." >&2
    exit 1
    ;;
esac
ARCHIVE="jet-${VERSION}-linux-${ARCH}.tar.gz"
FOLDER="jet-${VERSION}-linux-${ARCH}"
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
    curl -fL --retry 2 "$url" -o "$dest"
  elif command -v wget >/dev/null 2>&1; then
    wget -q "$url" -O "$dest"
  else
    echo "Falta curl o wget para descargar JET." >&2
    exit 1
  fi
}

need tar
need sha256sum
need mktemp

# Verifica SHA256SUMS.asc contra la clave publicada. Si no hay firma, solo
# avisa (o falla si JET_REQUIRE_SIGNATURE=1). Una firma presente que no valide
# aborta siempre: no se degrada a checksum.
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

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT INT TERM

echo "Descargando JET ${VERSION}..."
download "${BASE}/${ARCHIVE}?v=${VERSION}" "${tmp}/${ARCHIVE}"
download "${BASE}/SHA256SUMS?v=${VERSION}" "${tmp}/SHA256SUMS"
download "${BASE}/SHA256SUMS.asc?v=${VERSION}" "${tmp}/SHA256SUMS.asc" 2>/dev/null || true
if [ -s "${tmp}/SHA256SUMS.asc" ]; then
  download "${BASE}/jet-signing-key.asc?v=${VERSION}" "${tmp}/jet-signing-key.asc" || {
    echo "Hay firma pero no se pudo descargar la clave pública. No se instala nada." >&2
    exit 1
  }
fi
verify_sums_signature "${tmp}/SHA256SUMS" "${tmp}/SHA256SUMS.asc" "${tmp}/jet-signing-key.asc" "${tmp}/gnupg"

(
  cd "$tmp"
  grep "  ${ARCHIVE}$" SHA256SUMS | sha256sum -c -
) || {
  echo "La verificación del paquete falló. No se instala nada." >&2
  exit 1
}

tar -xzf "${tmp}/${ARCHIVE}" -C "$tmp"
src="${tmp}/${FOLDER}"

bin="${HOME}/.local/bin"
apps="${HOME}/.local/share/applications"
icons="${HOME}/.local/share/icons/hicolor/scalable/apps"
mkdir -p "$bin" "$apps" "$icons"

install -m 755 "${src}/jet" "${bin}/jet"
install -m 755 "${src}/team" "${bin}/team"
install -m 644 "${src}/jet.svg" "${icons}/jet.svg"
install -m 644 "${src}/jet.desktop" "${apps}/jet.desktop"
sed -i "s|^Exec=jet$|Exec=${bin}/jet|" "${apps}/jet.desktop"

if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "$apps" >/dev/null 2>&1 || true
fi

cat <<EOF
JET instalado:
  ${bin}/jet
  ${bin}/team
  ${apps}/jet.desktop

Si ${bin} no está en PATH, añade:
  export PATH="\$HOME/.local/bin:\$PATH"

Abre JET desde el menú de aplicaciones o ejecuta:
  ${bin}/jet
EOF
