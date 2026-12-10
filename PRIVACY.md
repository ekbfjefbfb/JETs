# Privacidad

JET es una aplicación **local-first**. No hay una cuenta JET, no hay un
servidor de JET y no se envía telemetría.

## Qué datos guarda

- `.team/state.json`, `.team/TEAM_CONTEXT.md`, `.team/agent_sessions.json`:
  estado del equipo en el repositorio, bajo control del usuario.
- `.team/local.json`: preferencias locales del proyecto.
- `~/.config/jet/`: preferencias globales, client id de OAuth, token de GitHub
  en el keyring o fichero `0600`.
- `~/.config/jet/release-signing-key.asc`: clave privada de release, solo en la
  máquina del mantenedor, nunca en el repositorio.

## Qué sale a la red

Solo cuando el usuario lo pide o configura:

- Git (`fetch`/`push`) contra el remoto del proyecto;
- GitHub (`gh` u OAuth nativo) para cuenta, issues, PRs, colaboradores y
  secretos de Actions;
- búsqueda/lectura web desde `jet_web` o `jet web`, contra el proveedor
  configurado;
- descarga de agentes/herramientas desde sus canales oficiales.

JET no envía el contenido de `.team/` a ningún servicio propio ni de terceros.

## Tokens

El token OAuth de GitHub se guarda en Secret Service/Keychain o en un fichero
`0600` fuera del repositorio. El helper de Git lo entrega solo a
`https://github.com`. `jet github logout` lo borra.

## Borrado

Borrar `.team/` elimina el estado del proyecto. `jet github logout` elimina el
token. Los datos globales se pueden borrar a mano de `~/.config/jet/`.

## Menores y datos sensibles

JET no está dirigido a menores y no recopila datos personales. No introduzcas
secretos en títulos, notas o chat si el repositorio se comparte.
