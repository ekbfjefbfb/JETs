# Autenticación de GitHub en JET

JET ofrece dos caminos independientes:

| Camino | Comando | Dependencia | Uso |
|---|---|---|---|
| GitHub CLI | `jet github login` | `gh` instalado y autenticado | Camino ya existente para issues, PR y sincronización |
| OAuth nativo | `jet github login --native` | Ninguna para el usuario | Inicio de sesión sin `gh`, con PKCE o Device Flow |

El OAuth nativo es **opt-in**: no cambia ni sustituye el comportamiento de
`jet github login` con `gh`. JET incluye el **Client ID público** de su OAuth
App para que una instalación nueva no requiera configuración. El Client Secret
no se incluye: un secreto estático dentro de un ejecutable distribuido no puede
protegerse, aunque se cifre con una clave que también viaja en él.

## OAuth App incluida y personalización

Los usuarios no necesitan registrar una app. Quien mantenga una OAuth App propia
debe registrarla en <https://github.com/settings/developers> con homepage
`https://jets-f5zj.onrender.com`. Para el flujo de navegador, registra el
callback `http://127.0.0.1/callback` (sin el literal `PUERTO`). GitHub admite
que el `redirect_uri` loopback utilice después otro puerto, así que JET puede
abrir un puerto efímero distinto en cada intento sin cambiar el registro.
Activa **Enable Device Flow** si vas a entrar desde una terminal sin navegador.

PKCE evita derivar la autorización a un atacante que intercepte el código, pero
una OAuth App puede pedir también `client_secret` en el canje web y en la
renovación de tokens creados por ese camino. JET lo lee opcionalmente de
`JET_GITHUB_CLIENT_SECRET` o de `~/.config/jet/oauth/client-secret` (fuera del
repo, permisos `0600`); nunca lo incrusta en el binario ni en el estado. Device
Flow no necesita ese secreto y es el camino recomendado para una app de
escritorio distribuida.

El `client_id` se resuelve en este orden de precedencia:

1. `jet github login --native --client-id <ID>`.
2. Variable `JET_GITHUB_CLIENT_ID`.
3. Fichero `~/.config/jet/oauth/client-id` (o `$XDG_CONFIG_HOME/jet/oauth/client-id`).
4. Client ID público incluido en JET.

Para exigir una configuración explícita y desactivar el valor incluido se puede
usar `JET_GITHUB_OAUTH_DISABLE_DEFAULT_CLIENT_ID=1`. Si entonces falta el ID, el
comando falla antes de abrir listeners o procesos y muestra instrucciones de
recuperación. El identificador nunca se escribe en `.team/state.json`.

## Flujo completo de navegador

```bash
jet github login --native --timeout-secs 300
jet github accounts
jet github logout
```

La cadena ejecutada es:

1. Generar `code_verifier`, `code_challenge` y `state` con aleatoriedad del SO.
2. Abrir un único `TcpListener` en `127.0.0.1:0`.
3. Abrir el navegador en `/login/oauth/authorize` con PKCE S256.
4. Esperar una sola respuesta, con timeout; validar `state` incluso si falta.
5. Canjear el código en `/login/oauth/access_token` con `code_verifier`.
6. Guardar el token ya emitido y confirmar la cuenta en `/user`.
7. Si `/user` falla, conservar el token como identidad pendiente y reintentar en el siguiente estado/refresco, sin otra autorización.
8. Cerrar y liberar el listener en éxito, error, rechazo o timeout.
9. Mostrar la sesión en `jet github accounts`, sin mostrar el token.
10. `jet github logout` borra la sesión de forma idempotente.

En equipos sin navegador:

```bash
jet github login --native --device --timeout-secs 300
```

JET abre automáticamente la URL de activación con `user_code` ya incluido (o
`verification_uri_complete` cuando GitHub la devuelve), antes de sondear. El
usuario sólo confirma la autorización. El código queda también en la terminal
como recuperación si no se puede abrir un navegador; no hace falta copiarlo en
el recorrido normal.
`authorization_pending` y `slow_down` respetan los intervalos de GitHub. El
incremento de `slow_down` es persistente y acumulativo; un timeout de transporte
reintenta el mismo `device_code` con backoff acotado hasta el deadline.
`access_denied`, `expired_token` y el timeout cierran el proceso con un error
explicable. La variante usada por la app admite cancelación cooperativa: los
intervalos se interrumpen cada 50 ms y la petición HTTP en curso tiene timeout
duro, de modo que cerrar o cambiar de sesión no deja un worker dormido.
Después se ejecutan los mismos pasos de identidad, persistencia, estado y logout.

## Almacén y renovación

JET selecciona el almacén del sistema cuando está disponible:

- Linux: Secret Service mediante `secret-tool`.
- macOS: Keychain mediante `security -i`.
- Windows y equipos sin keyring utilizable: `$XDG_CONFIG_HOME/jet/oauth/github.json`
  o `~/.config/jet/oauth/github.json`.

Windows no anuncia Credential Manager: `cmdkey` no puede leer el secreto y JET
no finge ese backend. El fichero es el backend informado hasta que exista una
integración nativa CredReadW/CredWriteW verificada.

El fichero se escribe con rename atómico, directorio `0700` y fichero `0600`.
Nunca se guarda dentro del repositorio: las rutas deben ser absolutas y el
workspace se comprueba antes de crear token o lock. Para entornos aislados o
pruebas se puede forzar con `JET_GITHUB_OAUTH_BACKEND=file`; un directorio de
configuración ausente o relativo es un error, no una orden de escribir en el
repo. Un keyring bloqueado o sin servicio produce un error accionable, nunca se
convierte en “sin sesión” ni en un logout exitoso.

`curl --config -` recibe URL, headers y formularios por stdin; `security -i`
recibe el payload por stdin. Tokens, códigos, verifier, refresh token y Client
Secret no aparecen en la línea de argumentos de esos procesos.

Si un token caduca y contiene `refresh_token`, `jet github accounts` lo renueva
y lo persiste antes de devolverlo. El Client ID público emitido por la OAuth App
viaja con el token para renovar contra la misma app. Un lock interproceso cubre
la transacción de refresh, login y logout: dos procesos no consumen el mismo
refresh token ni resucitan una sesión cerrada. Si no puede renovarlo, el estado
aparece como caducado; no se simula una sesión activa. Los JSON del CLI y de MCP
sólo contienen cuenta, caducidad, scopes, backend y estado de identidad, nunca
`access_token` ni `refresh_token`.

## App de escritorio

**Más → GitHub → Iniciar sesión con GitHub** inicia Device Flow en un worker,
sin abrir una terminal. El navegador recibe el código incluido y la persona sólo
pulsa Autorizar. La pantalla muestra contacto, código de respaldo, espera,
cuenta/backend/caducidad, identidad pendiente o error concreto. Un segundo clic
no duplica el worker. Cambiar de cuenta cancela el intento anterior; cerrar el
inspector o el proyecto lo cancela también. Cerrar sesión borra el token antes
de limpiar la vista. La cuenta OAuth (`snapshot.native`) no se mezcla con la
cuenta de `gh` usada para issues/PR.

## MCP

`jet_github` acepta:

- `oauth_login` con `client_id` y `timeout_secs` opcionales (flujo de navegador).
- `oauth_status`.
- `oauth_logout`.

Estas tres acciones funcionan aunque el proyecto todavía no tenga remoto. El
Device Flow interactivo se ejecuta desde el CLI, porque muestra el código antes
de quedar a la espera de la confirmación.

## Verificación y límites conocidos

Las pruebas recorren HTTP real contra un servidor loopback controlado:
PKCE/callback, estado incorrecto o ausente, timeout, Device Flow con espera,
canje, renovación, permisos del fichero, lectura de estado y logout. La prueba
de CLI recorre login → token persistido → accounts → logout → ausencia de
sesión. MCP se comprueba por stdio.

`JET_GITHUB_OAUTH_BASE` permite señalar ese servidor local;
`JET_GITHUB_OAUTH_BROWSER` permite sustituir el abridor del navegador en una
prueba controlada. No se usan en funcionamiento normal.

**Verificación real de GitHub (2026-11-30):** Device Flow completado con la app
incluida; GitHub confirmó la cuenta y JET guardó el token en Secret Service con
caducidad y scopes reales. La sesión posterior de `accounts` se leyó desde ese
keyring sin exponer el token. El flujo loopback/PKCE se verifica por HTTP real
contra servidor controlado; no se afirma una autorización web real adicional.

Las operaciones existentes de issues, PR y sync siguen usando `gh`. El token nativo
se usa ahora para publicar por HTTPS y para secretos, sin redirigir esas operaciones
silenciosamente.

## Publicar sin `gh auth login`

```bash
team github login --native --device --timeout-secs 300
team github setup-git
git push origin main
team github secret JET_GPG_PRIVATE_KEY --file /ruta/al/valor
```

`setup-git` (y el login nativo) guardan el helper `git-credential` de JET solo en la
configuración local del repo. El helper responde únicamente a `https://github.com/...`;
el token no viaja a GitLab ni a un host distinto. Los helpers previos se respaldan en
`jet.nativeCredentialBackup` y se restauran al hacer logout.

`github secret` usa el token OAuth como `GH_TOKEN` para `gh secret set`, que hace el
cifrado sealed-box; el valor entra por archivo y por stdin, nunca por argv. Antes
comprueba que la cuenta es admin del repo. El token no se imprime ni se escribe en
el estado.

Requisitos: remoto HTTPS de GitHub y una cuenta con `repo` y admin para secretos.
Si el remoto es SSH, el helper no aplica: sigue usando tu clave SSH.
