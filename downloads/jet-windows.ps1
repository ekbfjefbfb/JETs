$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

# Instala JET en el perfil del usuario, sin administrador.
# Usa el ZIP firmado por SHA-256; si aún no existe, compila la fuente publicada.
$Version = "0.1.3"
$Base = if ($env:JET_RELEASE_BASE) {
    $env:JET_RELEASE_BASE
} else {
    "https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads"
}

$Arch = [System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture
if ($Arch -ne [System.Runtime.InteropServices.Architecture]::X64) {
    throw "Esta release es para Windows x86_64. Arquitectura detectada: $Arch."
}

$Archive = "jet-$Version-windows-x86_64.zip"
$Folder = "jet-$Version-windows-x86_64"
$Temp = Join-Path ([System.IO.Path]::GetTempPath()) ("jet-install-" + [guid]::NewGuid())
$Target = Join-Path $env:LOCALAPPDATA "Programs\JET"
New-Item -ItemType Directory -Path $Temp | Out-Null

function Verify-Hash([string]$File, [string]$Name, [string]$Sums) {
    $line = Get-Content $Sums |
        Where-Object { $_ -match "\s+$([regex]::Escape($Name))$" } |
        Select-Object -First 1
    if (-not $line) {
        throw "El release no publica el checksum de $Name."
    }
    $expected = ($line.Trim() -split '\s+')[0]
    $actual = (Get-FileHash $File -Algorithm SHA256).Hash
    if ($actual -ne $expected) {
        throw "La verificación de $Name falló. No se instala nada."
    }
}

try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $built = $false
    try {
        Write-Host "Descargando JET $Version..."
        Invoke-WebRequest -UseBasicParsing -Uri "$Base/$Archive?v=$Version" -OutFile "$Temp/$Archive"
        Invoke-WebRequest -UseBasicParsing -Uri "$Base/SHA256SUMS?v=$Version" -OutFile "$Temp/SHA256SUMS"
        Verify-Hash "$Temp/$Archive" $Archive "$Temp/SHA256SUMS"
        Expand-Archive -Path "$Temp/$Archive" -DestinationPath $Temp
        $source = Join-Path $Temp $Folder
        $built = $true
    } catch {
        Write-Host "No hay binario precompilado para Windows x86_64 en este release."
        Write-Host "Compilando desde la fuente verificada..."
        if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
            throw "Falta Rust (https://rustup.rs). Instálalo y vuelve a ejecutar el script."
        }
        if (-not (Get-Command tar -ErrorAction SilentlyContinue)) {
            throw "Falta tar.exe, incluido en Windows 10/11."
        }
        $SourceArchive = "jet-$Version-source.tar.gz"
        $SourceFolder = "jet-$Version-source"
        Invoke-WebRequest -UseBasicParsing -Uri "$Base/$SourceArchive?v=$Version" -OutFile "$Temp/$SourceArchive"
        Invoke-WebRequest -UseBasicParsing -Uri "$Base/SHA256SUMS?v=$Version" -OutFile "$Temp/SHA256SUMS"
        Verify-Hash "$Temp/$SourceArchive" $SourceArchive "$Temp/SHA256SUMS"
        tar -xzf "$Temp/$SourceArchive" -C $Temp
        $source = Join-Path $Temp $SourceFolder
        Push-Location $source
        try {
            cargo build --release -p jet-app -p jet-cli
        } finally {
            Pop-Location
        }
        $source = Join-Path $source "target\release"
        $built = $true
    }

    if (-not $built) {
        throw "No se pudo preparar JET."
    }
    New-Item -ItemType Directory -Force -Path $Target | Out-Null
    Copy-Item -Force "$source\jet.exe" "$Target\jet.exe"
    Copy-Item -Force "$source\team.exe" "$Target\team.exe"

    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    $entries = @()
    if ($userPath) { $entries = $userPath -split ';' | Where-Object { $_ } }
    if ($entries -notcontains $Target) {
        [Environment]::SetEnvironmentVariable(
            "Path",
            (($entries + $Target) -join ';'),
            "User"
        )
    }

    $startMenu = Join-Path $env:APPDATA "Microsoft\Windows\Start Menu\Programs"
    New-Item -ItemType Directory -Force -Path $startMenu | Out-Null
    $shortcutPath = Join-Path $startMenu "JET.lnk"
    $shell = New-Object -ComObject WScript.Shell
    $shortcut = $shell.CreateShortcut($shortcutPath)
    $shortcut.TargetPath = Join-Path $Target "jet.exe"
    $shortcut.WorkingDirectory = $HOME
    $shortcut.IconLocation = Join-Path $Target "jet.exe"
    $shortcut.Description = "JET, coordinación local de equipos y agentes"
    $shortcut.Save()

    Write-Host ""
    Write-Host "JET instalado:"
    Write-Host "  $(Join-Path $Target 'jet.exe')"
    Write-Host "  $(Join-Path $Target 'team.exe')"
    Write-Host ""
    Write-Host "Abre JET desde el menú Inicio o ejecuta:"
    Write-Host "  `"$(Join-Path $Target 'jet.exe')`""
} finally {
    Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $Temp
}
