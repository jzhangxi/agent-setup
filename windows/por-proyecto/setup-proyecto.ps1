[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)]
    [ValidateSet('Angular', 'AspNet')]
    [string]$Tipo,

    [Parameter(Mandatory)]
    [string]$RutaProyecto
)

$ErrorActionPreference = 'Stop'
$proyecto = Get-Item -LiteralPath $RutaProyecto
if ($proyecto -isnot [System.IO.DirectoryInfo]) {
    throw "RutaProyecto debe ser la carpeta del proyecto: $RutaProyecto"
}

$grupos = @(
    @{
        Origen = 'mattpocock/skills'
        Skills = @(
            'grill-with-docs'
            'domain-modeling'
            'improve-codebase-architecture'
            'codebase-design'
            'diagnosing-bugs'
        )
    }
    @{ Origen = 'addyosmani/agent-skills'; Skills = @('code-review-and-quality') }
    @{ Origen = 'DietrichGebert/ponytail'; Skills = @('ponytail') }
    @{ Origen = 'cloudflare/security-audit-skill'; Skills = @('security-audit') }
)

if ($Tipo -eq 'Angular') {
    $grupos += @(
        @{ Origen = 'angular/skills'; Skills = @('angular-developer') }
        @{ Origen = 'anthropics/skills'; Skills = @('frontend-design') }
        @{ Origen = 'vercel-labs/agent-skills'; Skills = @('web-design-guidelines') }
        @{ Origen = 'pbakaus/impeccable'; Skills = @('impeccable') }
    )
}

Push-Location -LiteralPath $proyecto.FullName
try {
    foreach ($grupo in $grupos) {
        $origen = $grupo.Origen
        $skills = $grupo.Skills
        $accion = "Copiar para Codex y Claude Code: $($skills -join ', ')"
        if (!$PSCmdlet.ShouldProcess($proyecto.FullName, $accion)) {
            continue
        }

        & npx.cmd -y 'skills@latest' add $origen --skill @skills -a codex claude-code --copy --yes
        if ($LASTEXITCODE -ne 0) {
            throw "La CLI de skills fallo al instalar desde $origen (codigo $LASTEXITCODE)."
        }

        foreach ($skill in $skills) {
            foreach ($directorio in '.agents', '.claude') {
                $archivo = Join-Path $proyecto.FullName "$directorio/skills/$skill/SKILL.md"
                if (!(Test-Path -LiteralPath $archivo -PathType Leaf)) {
                    throw "La CLI termino, pero falta $archivo"
                }
            }
        }
    }
} finally {
    Pop-Location
}

$archivoAgents = Join-Path $proyecto.FullName 'AGENTS.md'
if (!(Test-Path -LiteralPath $archivoAgents) -and $PSCmdlet.ShouldProcess($archivoAgents, 'Crear instrucciones compartidas')) {
    Set-Content -LiteralPath $archivoAgents -Value '# Instrucciones del proyecto' -Encoding UTF8
}

$archivoClaude = Join-Path $proyecto.FullName 'CLAUDE.md'
$referencia = '@AGENTS.md'
if (!(Test-Path -LiteralPath $archivoClaude)) {
    if ($PSCmdlet.ShouldProcess($archivoClaude, 'Crear con referencia a AGENTS.md')) {
        Set-Content -LiteralPath $archivoClaude -Value $referencia -Encoding UTF8
    }
} elseif (!(Select-String -LiteralPath $archivoClaude -Pattern '^\s*@(?:\./)?AGENTS\.md\s*$' -Quiet)) {
    if ($PSCmdlet.ShouldProcess($archivoClaude, 'Agregar referencia a AGENTS.md')) {
        Add-Content -LiteralPath $archivoClaude -Value @('', $referencia)
    }
}
