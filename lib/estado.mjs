import { existsSync } from 'node:fs';
import { join } from 'node:path';

// PowerShell permite consultar también los lanzadores .cmd de npm en Windows.
const consulta = `
$git = $null
foreach ($nombre in 'node', 'npx', 'git', 'claude', 'codex', 'serena', 'gitnexus', 'rtk') {
    $comando = Get-Command $nombre -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (!$comando) {
        Write-Output ("$($nombre): fuera de PATH")
        continue
    }
    if ($nombre -eq 'git') { $git = $comando.Source }
    $version = & $comando.Source --version 2>$null
    if ($LASTEXITCODE -eq 0 -and $version) {
        Write-Output ("$($nombre): " + ($version -join ' '))
    } else {
        Write-Output ("$($nombre): en PATH, versión no disponible")
    }
}
$raiz = 'no'
if ($git) {
    $dentro, $prefijo = & $git rev-parse --is-inside-work-tree --show-prefix 2>$null
    if ($LASTEXITCODE -eq 0 -and $dentro -eq 'true' -and !$prefijo) { $raiz = 'sí' }
} else {
    $raiz = 'sin Git en PATH'
}
Write-Output ("Raíz Git: $raiz")
`;

export function estado({ cwd, powershell, print }) {
  const codigo = powershell(['-NonInteractive', '-Command', consulta]);
  for (const archivo of ['AGENTS.md', 'CLAUDE.md', '.agents', '.claude', '.serena', '.gitnexus']) {
    print(`${archivo}: ${existsSync(join(cwd, archivo)) ? 'presente' : 'ausente'}`);
  }
  return codigo;
}
