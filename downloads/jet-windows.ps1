$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

# Instala JET en el perfil del usuario, sin administrador.
# Verifica SHA-256 y, si el release publica SHA256SUMS.asc, también la firma
# GPG. Si aún no hay binario, compila la fuente publicada.
$Version = "0.1.31"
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

$RequireSignature = if ($env:JET_REQUIRE_SIGNATURE) { $env:JET_REQUIRE_SIGNATURE -eq "1" } else { $false }
$Fingerprint = if ($env:JET_GPG_FINGERPRINT) { $env:JET_GPG_FINGERPRINT } else { "66925857017897D5D782D0379D435B04C3433AAC" }
$script:SignatureChecked = $false

function Verify-Signature([string]$Sums) {
    if ($script:SignatureChecked) {
        return
    }
    $script:SignatureChecked = $true
    $sigPath = Join-Path $Temp "SHA256SUMS.asc"
    $keyPath = Join-Path $Temp "jet-signing-key.asc"
    $hasSignature = $false
    try {
        Invoke-WebRequest -UseBasicParsing -Uri "$Base/SHA256SUMS.asc?v=$Version" -OutFile $sigPath
        $hasSignature = (Test-Path $sigPath) -and ((Get-Item $sigPath).Length -gt 0)
    } catch {
        $hasSignature = $false
    }
    if (-not $hasSignature) {
        if ($RequireSignature) {
            throw "El release no publica SHA256SUMS.asc y JET_REQUIRE_SIGNATURE=1. No se instala nada."
        }
        Write-Warning "Release sin firma GPG; solo se comprueba SHA-256 (sin identidad de la clave)."
        return
    }
    if (-not (Get-Command gpg -ErrorAction SilentlyContinue)) {
        throw "Hay firma GPG pero gpg no está instalado. Instala GnuPG o usa un release sin firma."
    }
    try {
        Invoke-WebRequest -UseBasicParsing -Uri "$Base/jet-signing-key.asc?v=$Version" -OutFile $keyPath
    } catch {
        throw "Hay firma pero no se pudo descargar jet-signing-key.asc. No se instala nada."
    }
    $gnupg = Join-Path $Temp "gnupg"
    New-Item -ItemType Directory -Force -Path $gnupg | Out-Null
    $oldHome = $env:GNUPGHOME
    $env:GNUPGHOME = $gnupg
    try {
        & gpg --batch --quiet --import $keyPath 2>$null
        if ($LASTEXITCODE -ne 0) {
            throw "No se pudo importar la clave de firma. No se instala nada."
        }
        $status = & gpg --batch --status-fd 1 --verify $sigPath $Sums 2>$null
        if ($LASTEXITCODE -ne 0) {
            throw "La firma GPG de SHA256SUMS no es válida. No se instala nada."
        }
        $valid = @($status | Where-Object { $_ -match '^\[GNUPG:\] VALIDSIG ' }) |
            Select-Object -First 1
        if (-not $valid) {
            throw "La firma no identifica una clave. No se instala nada."
        }
        if ($Fingerprint) {
            $expected = ($Fingerprint -replace '\s', '').ToUpperInvariant()
            $signedBy = (($valid -split '\s+')[-1]).ToUpperInvariant()
            if ($signedBy -ne $expected) {
                throw "La firma no corresponde a la huella fijada ($expected)."
            }
        } else {
            Write-Warning "JET_GPG_FINGERPRINT no está fijada; la firma es válida pero no se comprueba la identidad de la clave."
        }
    } finally {
        $env:GNUPGHOME = $oldHome
    }
}

function Verify-Hash([string]$File, [string]$Name, [string]$Sums) {
    Verify-Signature $Sums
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
    $binaryAvailable = $true
    try {
        Write-Host "Descargando JET $Version..."
        Invoke-WebRequest -UseBasicParsing -Uri "$Base/$Archive?v=$Version" -OutFile "$Temp/$Archive"
        Invoke-WebRequest -UseBasicParsing -Uri "$Base/SHA256SUMS?v=$Version" -OutFile "$Temp/SHA256SUMS"
    } catch {
        $binaryAvailable = $false
        Write-Host "No hay binario precompilado para Windows x86_64 en este release."
    }
    if ($binaryAvailable) {
        # Un checksum inválido NO cae al fallback de fuente: aborta. El
        # fallback solo cubre el caso legítimo de que el asset no exista.
        Verify-Hash "$Temp/$Archive" $Archive "$Temp/SHA256SUMS"
        Expand-Archive -Path "$Temp/$Archive" -DestinationPath $Temp
        $source = Join-Path $Temp $Folder
        $built = $true
    } else {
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
