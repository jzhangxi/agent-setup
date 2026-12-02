[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)]
    [ValidateSet('Angular', 'AspNet')]
    [string]$Tipo,

    [Parameter(Mandatory)]
    [string]$RutaProyecto,

    [ValidatePattern('^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$')]
    [string]$VersionCli = '1.9.1',

    [switch]$Forzar,
    [switch]$Actualizar,
    [switch]$Serena,
    [switch]$GitNexus,
    [switch]$SoloPlan
)

$grupos = @(
    @{
        Origen = 'mattpocock/skills'
        Ref = 'fe3b143d813e0d9f0b22531e4e4c5f239745d643'
        Skills = @(
            'grill-with-docs'
            'domain-modeling'
            'improve-codebase-architecture'
            'codebase-design'
            'diagnosing-bugs'
        )
    }
    @{ Origen = 'addyosmani/agent-skills'; Ref = 'e997ac5b9a74eab332d5e9793bb38a38c8cfdd74'; Skills = @('code-review-and-quality') }
    @{ Origen = 'DietrichGebert/ponytail'; Ref = 'ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10'; Skills = @('ponytail') }
    @{ Origen = 'cloudflare/security-audit-skill'; Ref = 'c1c8a8c1471069fb0e188eeaff69b8e8db6564a8'; Skills = @('security-audit') }
)

if ($Tipo -eq 'Angular') {
    $grupos += @(
        @{ Origen = 'angular/skills'; Ref = 'b3f7bc1d84159ed89f2eb64b510ef9286b8de5e5'; Skills = @('angular-developer') }
        @{ Origen = 'anthropics/skills'; Ref = 'e4bb5d960d87126ff3b3a8af1a104b7db67560ba'; Skills = @('frontend-design') }
        @{ Origen = 'vercel-labs/agent-skills'; Ref = '5a37a6329fbad3666c3207392a6a7c0110e92efb'; Skills = @('web-design-guidelines') }
        @{ Origen = 'pbakaus/impeccable'; Ref = 'e6337ac1b950fffdc5df80c4fe818a2a7b28ae29'; Skills = @('impeccable') }
    )
}

$ErrorActionPreference = 'Stop'
if ($SoloPlan) { $WhatIfPreference = $true }
$proyecto = Get-Item -LiteralPath $RutaProyecto -Force
if ($proyecto -isnot [IO.DirectoryInfo]) {
    throw "RutaProyecto debe ser la carpeta del proyecto: $RutaProyecto"
}
for ($directorio = $proyecto; $directorio; $directorio = $directorio.Parent) {
    if ($directorio.Attributes -band [IO.FileAttributes]::ReparsePoint) {
        throw "RutaProyecto atraviesa un enlace o punto de reanálisis: $($directorio.FullName)"
    }
}

function Confirmar-Destino {
    param([string]$Ruta, [switch]$Archivo)

    $partes = $Ruta -split '/'
    $rutaActual = $proyecto.FullName
    for ($i = 0; $i -lt $partes.Count; $i++) {
        $rutaActual = Join-Path $rutaActual $partes[$i]
        try {
            $elemento = Get-Item -LiteralPath $rutaActual -Force -ErrorAction Stop
        } catch [System.Management.Automation.ItemNotFoundException] {
            return
        }
        if (($elemento.Attributes -band [IO.FileAttributes]::ReparsePoint) -or
            ($elemento -is [IO.FileInfo] -and $elemento.LinkType -eq 'HardLink')) {
            throw "Destino rechazado por enlace o punto de reanálisis: $rutaActual"
        }

        $esArchivo = $Archivo -and $i -eq $partes.Count - 1
        if ($esArchivo -and $elemento -isnot [IO.FileInfo]) {
            throw "El destino debe ser un archivo: $rutaActual"
        }
        if (!$esArchivo -and $elemento -isnot [IO.DirectoryInfo]) {
            throw "El destino debe ser una carpeta: $rutaActual"
        }
    }
}

function Test-ImportacionAgents {
    param([string]$Contenido)

    $cerca = ''
    $nivelCerca = 0
    $sangriaCerca = 3
    $comentario = $false
    $lineasVisibles = foreach ($linea in ($Contenido -split '\r?\n')) {
        $nivel = 0
        while ($linea -match '^ {0,3}>[ \t]?(.*)$') {
            $nivel++
            $linea = $Matches[1]
        }
        if ($cerca -and $nivel -lt $nivelCerca) {
            $cerca = ''
            ''
        }
        if ($cerca) {
            if ($nivel -eq $nivelCerca -and $linea -match
                ('^ {0,' + $sangriaCerca + '}' + $cerca[0] + '{' + $cerca.Length + ',}[ \t]*$')) {
                $cerca = ''
                ''
            }
            continue
        }
        if (!$comentario -and $linea -match '^ {0,3}((?:[-+*]|\d{1,9}[.)]) {1,4})?(`{3,}(?!`)[^`]*$|~{3,}.*$)') {
            $sangriaCerca = 3 + $Matches[1].Length
            $cerca = [regex]::Match($Matches[2], '^(`+|~+)').Value
            $nivelCerca = $nivel
            continue
        }
        if ($comentario) {
            $cierre = $linea.IndexOf('-->')
            if ($cierre -lt 0) { continue }
            $linea = $linea.Substring($cierre + 3)
            $comentario = $false
        }
        $linea = $linea -replace '<!--.*?-->', ' '
        if ($linea.Contains('<!--')) {
            $linea = $linea.Substring(0, $linea.IndexOf('<!--'))
            $comentario = $true
        }
        if ($linea -match '^(?: {4}| {0,3}\t)') { continue }
        $linea
    }
    $texto = $lineasVisibles -join "`n"
    $texto = $texto -replace '(?<!`)(`+)(?!`)(?:(?!\n[ \t]*\n)[\s\S])*?(?<!`)\1(?!`)', ' '
    return $texto -cmatch '(?:^|\s)@(?:\./)?AGENTS\.md(?=\s|$)'
}

function Test-WatchGitNexus {
    try {
        $procesos = Get-CimInstance -ClassName Win32_Process -ErrorAction Stop
        if (!$procesos) { throw 'Win32_Process no devolvió procesos.' }
    } catch {
        Write-Warning 'No se pudo determinar el estado de watch de GitNexus. Se omite analyze.'
        return $true
    }

    foreach ($proceso in $procesos) {
        if (!$proceso.CommandLine -and $proceso.Name -match '^(?:node|bun|gitnexus)\.exe$') {
            Write-Warning 'Hay procesos de GitNexus o de su entorno sin línea de comandos visible. Se omite analyze.'
            return $true
        }
        if ($proceso.ProcessId -ne $PID -and
            $proceso.CommandLine -match '(?:\bgitnexus\b|\brun\.cjs\b).*?\banalyze\b.*?(?:\s|")--watch\b') {
            Write-Warning 'Hay un gitnexus analyze --watch en ejecución. Se omite analyze.'
            return $true
        }
    }
    return $false
}

function Registrar-McpLocal {
    param([string]$Nombre, [string[]]$Comando)

    if (!$claude) { return }
    # La consulta puede conectar al servidor. En el plan solo se muestra la operación condicional.
    if (!$WhatIfPreference) {
        $ErrorActionPreference = 'Continue'
        $consulta = & $claude.Path mcp get $Nombre 2>&1
        $resultado = $LASTEXITCODE
        $ErrorActionPreference = 'Stop'
        if ($resultado -eq 0) { return }
        if (($consulta -join [Environment]::NewLine) -notmatch ('No MCP server found with name:?\s+[''"]?' + $Nombre + '\b')) {
            Write-Warning "No se pudo comprobar el registro MCP de $Nombre. Se omite el alta."
            return
        }
    }
    if ($PSCmdlet.ShouldProcess($proyecto.FullName, "Registrar $Nombre con claude mcp add --scope local si falta ($($Comando -join ' '))")) {
        & $claude.Path mcp add --scope local $Nombre -- @Comando
        if ($LASTEXITCODE -ne 0) { throw "Falló el registro MCP de $Nombre (código $LASTEXITCODE)." }
    }
}

$git = Get-Command git -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if (!$Forzar) {
    if (!$git) { throw 'Git no está en PATH. Usa -Forzar para omitir la comprobación de la raíz.' }
    $raizGit = & $git.Path -C $proyecto.FullName rev-parse --show-toplevel 2>$null
    if ($LASTEXITCODE -ne 0 -or !$raizGit -or [IO.Path]::GetFullPath($raizGit) -ne $proyecto.FullName) {
        throw "RutaProyecto debe ser la raíz de un repositorio Git: $($proyecto.FullName). Usa -Forzar para omitir la comprobación."
    }
}

Confirmar-Destino 'AGENTS.md' -Archivo
Confirmar-Destino 'CLAUDE.md' -Archivo
Confirmar-Destino 'skills-lock.json' -Archivo
$archivoAgents = Join-Path $proyecto.FullName 'AGENTS.md'
$archivoClaude = Join-Path $proyecto.FullName 'CLAUDE.md'
$agentes = '.agents', '.claude'
foreach ($agente in $agentes) {
    Confirmar-Destino "$agente/skills"
}
foreach ($grupo in $grupos) {
    $grupo.Destinos = @(
        foreach ($skill in $grupo.Skills) {
            foreach ($agente in $agentes) {
                $destino = "$agente/skills/$skill/SKILL.md"
                Confirmar-Destino $destino -Archivo
                $destino
            }
        }
    )
}

$exploracion = $Serena -or $GitNexus
if ($exploracion) {
    Confirmar-Destino '.gitignore' -Archivo
    $archivoIgnore = Join-Path $proyecto.FullName '.gitignore'
    $plantilla = Join-Path $PSScriptRoot 'general/exploracion-codigo/AGENTS.code-exploration.md'
    if (!(Test-Path -LiteralPath $plantilla -PathType Leaf)) {
        throw "Falta la plantilla de exploración: $plantilla. Usa el script desde el repositorio agent-setup."
    }
    $claude = Get-Command claude -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (!$claude) { Write-Warning 'Claude Code no está en PATH. Se omite el registro MCP local.' }
}
if ($Serena) {
    foreach ($archivo in '.serena/project.yml', '.serena/project.local.yml', '.serena/.gitignore') {
        Confirmar-Destino $archivo -Archivo
    }
    Confirmar-Destino '.serena/cache'
}
if ($GitNexus) {
    Confirmar-Destino '.gitnexus'
    foreach ($agente in $agentes) {
        foreach ($skill in 'exploring', 'impact-analysis', 'debugging', 'refactoring', 'guide', 'cli') {
            Confirmar-Destino "$agente/skills/gitnexus-$skill/SKILL.md" -Archivo
        }
    }
}

$npx = Get-Command npx.cmd -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if (!$npx) { Write-Warning 'npx.cmd no está en PATH. Se omite la instalación de skills.' }

Push-Location -LiteralPath $proyecto.FullName
try {
    foreach ($grupo in $grupos) {
        $origen = $grupo.Origen
        if ($grupo.Ref) {
            $origen = "$origen#$($grupo.Ref)"
        } else {
            Write-Warning "Origen de skills sin fijar: $origen. Configura Ref para fijar la revisión."
        }

        $skills = $grupo.Skills
        $faltan = @($grupo.Destinos | Where-Object { !(Test-Path -LiteralPath $_ -PathType Leaf) })
        if (!$Actualizar -and !$faltan) { continue }

        $accion = "Copiar con skills@$VersionCli desde $($origen): $($skills -join ', ')"
        if ($npx -and $PSCmdlet.ShouldProcess($proyecto.FullName, $accion)) {
            foreach ($agente in $agentes) {
                [IO.Directory]::CreateDirectory((Join-Path $proyecto.FullName $agente)) | Out-Null
            }

            & $npx.Path -y "skills@$VersionCli" add $origen --skill @skills -a codex claude-code --copy --yes
            if ($LASTEXITCODE -ne 0) {
                throw "La CLI de skills falló al instalar desde $origen (código $LASTEXITCODE)."
            }
            foreach ($destino in $grupo.Destinos) {
                if (!(Test-Path -LiteralPath $destino -PathType Leaf)) {
                    throw "La CLI terminó, pero falta $destino"
                }
            }
        }
    }

    $agentsExiste = Test-Path -LiteralPath $archivoAgents -PathType Leaf
    $contenidoAgents = if ($agentsExiste) {
        Get-Content -LiteralPath $archivoAgents -Raw -Encoding UTF8
    } else {
        '# Instrucciones del proyecto'
    }
    $marca = '<!-- agent-setup:exploracion -->'
    $marcaFin = '<!-- /agent-setup:exploracion -->'
    $agregarExploracion = $exploracion -and $contenidoAgents -cnotmatch ('(?m)^' + [regex]::Escape($marca) + '\s*$')
    if ($agregarExploracion -and $contenidoAgents -cmatch ('(?m)^' + [regex]::Escape($marcaFin) + '\s*$')) {
        throw "Falta el marcador inicial de exploración en $archivoAgents."
    }
    if ($exploracion -and !$agregarExploracion -and
        $contenidoAgents -cnotmatch ('(?m)^' + [regex]::Escape($marcaFin) + '\s*$')) {
        throw "Falta el marcador final de exploración en $archivoAgents."
    }

    if (!$agentsExiste -or $agregarExploracion) {
        $accion = if ($agregarExploracion) { 'Añadir instrucciones compartidas de exploración' } else { 'Crear instrucciones compartidas' }
        if ($PSCmdlet.ShouldProcess($archivoAgents, $accion)) {
            if ($agregarExploracion) {
                $texto = (Get-Content -LiteralPath $plantilla -Raw -Encoding UTF8).TrimEnd()
                $bloque = '', $marca, $texto, $marcaFin
                if ($agentsExiste) {
                    Add-Content -LiteralPath $archivoAgents -Value $bloque -Encoding UTF8
                } else {
                    Set-Content -LiteralPath $archivoAgents -Value (@($contenidoAgents) + $bloque) -Encoding UTF8
                }
            } else {
                Set-Content -LiteralPath $archivoAgents -Value $contenidoAgents -Encoding UTF8
            }
        }
    }

    $contenidoClaude = if (Test-Path -LiteralPath $archivoClaude -PathType Leaf) {
        Get-Content -LiteralPath $archivoClaude -Raw -Encoding UTF8
    }
    if (!(Test-ImportacionAgents $contenidoClaude) -and
        $PSCmdlet.ShouldProcess($archivoClaude, 'Añadir importación de AGENTS.md')) {
        if ($contenidoClaude) {
            Set-Content -LiteralPath $archivoClaude -Value ("@AGENTS.md" + [Environment]::NewLine * 2 + $contenidoClaude) -Encoding UTF8 -NoNewline
        } else {
            Set-Content -LiteralPath $archivoClaude -Value '@AGENTS.md' -Encoding UTF8
        }
    }

    if ($exploracion) {
        $lineas = if (Test-Path -LiteralPath $archivoIgnore -PathType Leaf) {
            Get-Content -LiteralPath $archivoIgnore -Encoding UTF8
        }
        $patrones = @('.serena/cache/', '.serena/project.local.yml', '.gitnexus/' | Where-Object {
            $_ -cnotin $lineas -and "/$_" -cnotin $lineas
        })
        if ($patrones -and $PSCmdlet.ShouldProcess($archivoIgnore, "Añadir exclusiones: $($patrones -join ', ')")) {
            Add-Content -LiteralPath $archivoIgnore -Value (@('') + $patrones) -Encoding UTF8
        }
    }

    if ($Serena) {
        $comandoSerena = Get-Command serena -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
        if (!$comandoSerena) {
            Write-Warning 'Serena no está en PATH. Se omiten la indexación y el registro de Serena.'
        } else {
            if (!(Test-Path -LiteralPath '.serena/project.yml' -PathType Leaf) -and
                $PSCmdlet.ShouldProcess($proyecto.FullName, 'Ejecutar serena project create --index')) {
                & $comandoSerena.Path project create --index
                if ($LASTEXITCODE -ne 0) { throw "Falló la creación del proyecto Serena (código $LASTEXITCODE)." }
            }
            Registrar-McpLocal serena @('serena', 'start-mcp-server', '--context', 'claude-code', '--project', $proyecto.FullName)
        }
    }

    if ($GitNexus) {
        $comandoGitNexus = Get-Command gitnexus -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
        if (!$comandoGitNexus) {
            Write-Warning 'GitNexus no está en PATH. Se omiten la indexación y el registro de GitNexus.'
        } else {
            if (!(Test-Path -LiteralPath '.gitnexus' -PathType Container) -and
                $PSCmdlet.ShouldProcess($proyecto.FullName, 'Ejecutar gitnexus analyze --skip-agents-md si watch está detenido') -and
                !(Test-WatchGitNexus)) {
                & $comandoGitNexus.Path analyze --skip-agents-md
                if ($LASTEXITCODE -ne 0) { throw "Falló el análisis de GitNexus (código $LASTEXITCODE)." }
            }

            $lanzador = @($comandoGitNexus.Path, 'mcp')
            if ($comandoGitNexus.Path -match '\.(cmd|bat)$') {
                $cmd = Get-Command cmd.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
                if (!$cmd) {
                    Write-Warning 'cmd.exe no está en PATH. Se omite el registro del lanzador de GitNexus.'
                    return
                }
                $lanzador = @($cmd.Path, '/c', 'call') + $lanzador
            }
            Registrar-McpLocal gitnexus $lanzador
        }
    }
} finally {
    Pop-Location
}
