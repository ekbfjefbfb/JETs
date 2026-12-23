# JET 0.1.51 — guía para beta

JET es una app de escritorio nativa en Rust para coordinar tareas, personas y agentes de IA sobre un repositorio Git. La interfaz vive arriba; abajo, una terminal PTY real donde se ejecutan OpenCode, Claude, Git o cualquier comando.

## Instalar

### Linux x86_64

```bash
curl -L https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-linux.sh?v=0.1.51 -o jet-linux.sh
sh jet-linux.sh
```

El instalador descarga el binario, comprueba su SHA-256 y deja `jet` y `team` en `~/.local/bin`. También hay `.deb`, `.AppImage` y `.tar.gz` en `downloads/`.

### Windows x86_64

La versión 0.1.51 se publica para Linux y Windows (build Windows cross-compilada desde Linux; sin Authenticode). `jet update` en Windows consulta el manifiesto firmado `downloads/latest.json` y `downloads/VERSION-windows` (0.1.51).

Descarga la **versión completa en un solo `.exe`**:

https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/JET-Setup-0.1.51.exe?v=0.1.51

El instalador deja `jet.exe` (app) y `team.exe` (CLI/MCP) en `%LOCALAPPDATA%\Programs\JET`, crea el acceso directo en Inicio, añade la carpeta al PATH del usuario y abre la app. No pide administrador ni Rust.

#### Descargar y abrir desde PowerShell

```powershell
$dir = "$env:USERPROFILE\Downloads\JET"
New-Item -ItemType Directory -Force -Path $dir | Out-Null
Invoke-WebRequest -UseBasicParsing "https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/JET-Setup-0.1.51.exe?v=0.1.51" -OutFile "$dir\JET-Setup-0.1.51.exe"
Unblock-File "$dir\JET-Setup-0.1.51.exe" -ErrorAction SilentlyContinue
Start-Process "$dir\JET-Setup-0.1.51.exe"
```

#### Descargar y abrir desde CMD

```cmd
mkdir "%USERPROFILE%\Downloads\JET" 2>nul
curl.exe -L "https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/JET-Setup-0.1.51.exe?v=0.1.51" -o "%USERPROFILE%\Downloads\JET\JET-Setup-0.1.51.exe"
start "" "%USERPROFILE%\Downloads\JET\JET-Setup-0.1.51.exe"
```

Para abrir JET después de instalar:

1. El propio instalador abre la app al terminar.
2. Si no se abrió, pulsa **Inicio** y abre **JET**.
3. También puedes pulsar **Win+R**, escribir `%LOCALAPPDATA%\Programs\JET` y doble clic en `jet.exe`.
4. Si SmartScreen avisa porque el binario no está firmado: **Más información → Ejecutar de todas formas**.

Desde PowerShell, después de instalar:

```powershell
cd $env:LOCALAPPDATA\Programs\JET
.\jet.exe
.\team.exe --version
.\team.exe connect --global
```

`jet.exe` abre la interfaz. `team.exe` no abre ventana: es solo la CLI/MCP para terminal y agentes.

Si prefieres no instalar, descarga los portables en la misma carpeta:

- `jet.exe`: https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.51-windows-x86_64.exe?v=0.1.51
- `team.exe`: https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/team-0.1.51-windows-x86_64.exe?v=0.1.51
- ZIP con ambos: https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-0.1.51-windows-x86_64.zip?v=0.1.51

```powershell
cd $env:USERPROFILE\Downloads\JET
.\jet.exe
.\team.exe --version
```

SmartScreen puede avisar porque el binario no está firmado con Authenticode; comprueba el SHA-256 antes de ejecutarlo y consulta `docs/WINDOWS-SIGNING.md`. Los instaladores `jet-windows.ps1` y `jet-windows.bat` siguen disponibles como alternativa.

### Verificar

```bash
sha256sum -c SHA256SUMS
```

Las sumas están en `downloads/SHA256SUMS`. La fuente se publica solo como fallback de macOS, dentro de `downloads/`.

## Primer arranque

1. Abre `jet` y elige la carpeta del proyecto.
2. JET crea `.team/state.json` y `.team/TEAM_CONTEXT.md` si no existen.
3. El tablero abre con la **interfaz compacta permanente**: cabecera única, buscador centrado y un solo menú `Más`; Archivos y Chat viven dentro de ese menú, sin botones duplicados.
4. Crea una tarea con `Ctrl+N` o desde `Más`.
5. `Empezar` toma la tarea; `Delegar al agente` lanza OpenCode/Claude en el PTY integrado y escribe el contexto.

## Qué hace

- **Tareas**: bandeja por persona, prioridad, rama, archivos, contexto, notas, bloqueo, completar y archivar.
- **Agentes**: sesiones PTY por tarea, agente visible, detener, terminal integrada y estado real.
- **Chat**: panel derecho, mensajes del equipo, respuestas, reintento y borradores.
- **Archivos**: explorador Git plegable, visor de solo lectura, búsqueda Quick Open, resaltado, metadatos y bloqueos.
- **Terminal**: PTY nativo integrado en la parte inferior de JET, con OpenMono, la tipografía ligera de OpenCode; colores ANSI intactos. No abre una terminal externa.
- **GitHub**: cuenta, repositorio, issues como tareas, PRs, colaboradores y MCP.
- **Comodidad visual**: baja la luz con sensor IIO o hora local; transición suave y reduced-motion.
- **Interfaz única permanente**: la cabecera compacta es la única vista; no hay modo alternativo ni botón para activarlo.

## Límites conocidos de esta beta

- **Windows x86_64** está cross-compilado (Setup, ZIP y portables); falta una pasada en Windows nativo y la firma Authenticode. `jet.exe` es GUI y `team.exe` consola.
- **macOS** aún no tiene binario publicado; el instalador compila la fuente verificada y requiere Rust ≥ 1.85 y Xcode Command Line Tools.
- El sensor de luz usa IIO en Linux; si no existe, usa la hora local y lo dice en Ajustes.
- Las releases de GitHub no se usan para distribuir: los binarios viven en `downloads/` del repo JETs. GitHub no permite eliminar los enlaces automáticos de código fuente de una release, por eso se retiraron las releases y los tags públicos.
- El código de la app permanece en el repositorio privado `JET`. La landing solo contiene la web y los binarios.

## Feedback de beta

Incluye:

- sistema y versión (`jet --version`, `team --version`);
- qué esperabas y qué ocurrió;
- captura o pasos mínimos;
- si afecta a una tarea, su ID.

No adjuntes tokens, claves SSH ni contenido de `.team/state.json`.

## Actualizar

```bash
jet update --check
jet update
```

En Windows, ejecuta `team.exe update --check` y `team.exe update` desde la carpeta de instalación (o descarga el `JET-Setup` más reciente). En la app también puedes usar **Ajustes → Actualizaciones → Buscar actualizaciones**.
