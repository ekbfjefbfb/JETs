#!/usr/bin/env sh
# Instala JET en ~/.local sin privilegios.
# Descarga el binario publicado, comprueba su SHA-256 y coloca jet, team,
# el lanzador y el icono. No compila ni clona el repositorio.
set -eu

VERSION="0.1.2"
BASE="${JET_RELEASE_BASE:-https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads}"
ARCHIVE="jet-${VERSION}-linux-x86_64.tar.gz"
FOLDER="jet-${VERSION}-linux-x86_64"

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

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT INT TERM

echo "Descargando JET ${VERSION}..."
download "${BASE}/${ARCHIVE}?v=${VERSION}" "${tmp}/${ARCHIVE}"
download "${BASE}/SHA256SUMS?v=${VERSION}" "${tmp}/SHA256SUMS"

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
