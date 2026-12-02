[CmdletBinding(SupportsShouldProcess)]
param(
    [ValidatePattern('^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$')]
    [string]$Version = 'v1.3.0',

    [ValidatePattern('^[0-9A-Fa-f]{64}$')]
    [string]$Sha256
)

$ErrorActionPreference = 'Stop'
if (!$Sha256) {
    if ($Version -cne 'v1.3.0') {
        throw 'Indica -Sha256 con el hash oficial del ZIP para la versión elegida.'
    }

    # SHA-256 publicado por GitHub para rtk-x86_64-pc-windows-msvc.zip de v1.3.0.
    $Sha256 = '350863b6a2ad31f6a359b4ce63a644e3fe859be6fd070dd0ea971b2bd4c0b971'
}

$rtkDir = Join-Path $env:ProgramFiles 'RTK'
$rtkExe = Join-Path $rtkDir 'rtk.exe'
if (!$PSCmdlet.ShouldProcess($rtkDir, "Verificar RTK $Version, instalarlo y registrar el Path del sistema")) {
    return
}

$identity = [Security.Principal.WindowsIdentity]::GetCurrent()
try {
    $principal = [Security.Principal.WindowsPrincipal]::new($identity)
    if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
        throw 'Abre PowerShell como administrador y vuelve a ejecutar el instalador.'
    }
} finally {
    $identity.Dispose()
}

foreach ($destino in $rtkDir, $rtkExe) {
    $elemento = Get-Item -LiteralPath $destino -Force -ErrorAction SilentlyContinue
    if ($elemento.Attributes -band [IO.FileAttributes]::ReparsePoint) {
        throw "Destino rechazado por enlace o punto de reanálisis: $destino"
    }
}

$tempRoot = (Resolve-Path -LiteralPath $env:TEMP).ProviderPath
$rtkTemp = Join-Path $tempRoot ('rtk-install-' + [guid]::NewGuid())
$nombreZip = 'rtk-x86_64-pc-windows-msvc.zip'
$uri = "https://github.com/rtk-ai/rtk/releases/download/$Version/$nombreZip"

New-Item -ItemType Directory -Path $rtkTemp -Confirm:$false | Out-Null
try {
    $zip = Join-Path $rtkTemp $nombreZip
    Invoke-WebRequest -UseBasicParsing -Uri $uri -OutFile $zip
    if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $Sha256) {
        throw "El SHA-256 de $nombreZip no coincide con el esperado para RTK $Version."
    }

    Expand-Archive -LiteralPath $zip -DestinationPath (Join-Path $rtkTemp 'expanded')
    $exe = Get-ChildItem (Join-Path $rtkTemp 'expanded') -Filter 'rtk.exe' -File -Recurse |
        Select-Object -First 1
    if (-not $exe) { throw 'El ZIP no contiene rtk.exe.' }

    if (Test-Path -LiteralPath $rtkExe) {
        if (!(Test-Path -LiteralPath $rtkExe -PathType Leaf) -or
            (Get-FileHash -LiteralPath $rtkExe -Algorithm SHA256).Hash -ne
            (Get-FileHash -LiteralPath $exe.FullName -Algorithm SHA256).Hash) {
            throw "Ya existe $rtkExe y no coincide con el binario verificado. Renómbralo como respaldo antes de reemplazarlo."
        }
    } else {
        New-Item -ItemType Directory -Path $rtkDir -Force -Confirm:$false | Out-Null
        [IO.File]::Copy($exe.FullName, $rtkExe, $false)
    }

    # Conserva el tipo del valor y las referencias como %SystemRoot%.
    $environmentKey = [Microsoft.Win32.Registry]::LocalMachine.OpenSubKey(
        'SYSTEM\CurrentControlSet\Control\Session Manager\Environment', $true)
    try {
        $machinePath = $environmentKey.GetValue(
            'Path', $null, [Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)
        $pathKind = [Microsoft.Win32.RegistryValueKind]::ExpandString
        if ($null -ne $machinePath) {
            $pathKind = $environmentKey.GetValueKind('Path')
        }

        $pathForComparison = $machinePath
        if ($pathKind -eq [Microsoft.Win32.RegistryValueKind]::ExpandString) {
            $pathForComparison = [Environment]::ExpandEnvironmentVariables([string]$machinePath)
        }
        $pathFolders = ($pathForComparison -split ';') | ForEach-Object {
            $_.Trim().Trim('"').TrimEnd('\', '/').Replace('/', '\')
        }
        if ($rtkDir -notin $pathFolders) {
            $newPath = $rtkDir
            if ($machinePath) {
                $newPath = "$machinePath;$rtkDir"
            }
            $environmentKey.SetValue('Path', $newPath, $pathKind)
        }
    } finally {
        $environmentKey.Dispose()
    }
} finally {
    $tempResuelto = (Resolve-Path -LiteralPath $rtkTemp).ProviderPath
    if ($tempResuelto -eq $rtkTemp -and
        [IO.Path]::GetDirectoryName($tempResuelto) -eq $tempRoot.TrimEnd('\') -and
        !((Get-Item -LiteralPath $tempResuelto -Force).Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        Remove-Item -LiteralPath $tempResuelto -Recurse -Force -Confirm:$false
    }
}
