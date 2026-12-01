# GitNexus por repositorio

GitNexus indexa llamadas, dependencias, flujos e impacto de cambios. La CLI se instala globalmente; el MCP, el índice y las skills se configuran **solo en los repositorios que lo necesiten**. No instales hooks adicionales por defecto.

## 1. Instalación global — una vez por ordenador

Abre **PowerShell normal**. Necesitas Git y Node.js **22.18 o posterior de la rama 22.x**, o **24.11 o posterior**. Si ya usas Node.js 24.15.0 para [Context Mode](../../../global/ahorro-contexto.md#context-mode-v2), puedes usar esa misma versión.

```powershell
node --version
git --version
npm.cmd install -g gitnexus
gitnexus --version
```

El paquete se instala en el entorno global de npm del Node activo. Si cambias de versión con NVM y `gitnexus` deja de estar disponible, vuelve a la versión anterior o instala el paquete en la nueva.

Para actualizar la CLI: `npm.cmd install -g gitnexus`. Si ya registraste el MCP globalmente y quieres pasar al ámbito por proyecto, comprueba los registros existentes desde una carpeta sin configuración de proyecto y elimina solo los registros globales (si existen):

```powershell
Set-Location $HOME
claude mcp remove --scope user gitnexus
codex mcp remove gitnexus
```

Esto no elimina la CLI ni los índices. Si instalaste además un plugin o hooks globales, retira esa integración por su vía de instalación antes de continuar; quitar el MCP no elimina los hooks o las skills globales.

## 2. Configuración por proyecto — repetir en cada repositorio

Abre PowerShell en la raíz del checkout que vas a utilizar (no en la carpeta padre de varios proyectos). Ejecuta los pasos 2.1 a 2.4 en orden una sola vez. No repitas el registro MCP ni la instalación de skills en cada sesión. Durante el desarrollo, mantén activo el proceso watch descrito en el apartado 3.

### 2.1. Inicializar el índice e instalar las skills

En **PowerShell normal**, abre la raíz del repositorio Git. Ejecuta primero el setup por proyecto de agent-setup para que existan `.agents/skills/`, `.claude/skills/`, `AGENTS.md` y `CLAUDE.md`.

```powershell
New-Item -ItemType Directory -Force -Path '.agents' | Out-Null
gitnexus analyze --skip-agents-md
gitnexus status
```

La opción `--skip-agents-md` conserva las instrucciones propias de ambos agentes y permite que GitNexus instale sus seis skills estándar en `.claude/skills/` y las replique en `.agents/skills/` si existe `.agents/`. Comprueba los `SKILL.md` resultantes en ambos directorios. Conserva `CLAUDE.md` como importación de `AGENTS.md` y añade manualmente la [plantilla de exploración](AGENTS.code-exploration.md) una sola vez.

Si ya existe un índice generado con `--index-only` y las skills no aparecen, comprueba la versión y repite la inicialización con `gitnexus analyze --force --skip-agents-md` (reconstruye el grafo; no es necesario en cada sesión).

Para un proyecto que solo quiera el grafo y el MCP, sin skills ni archivos de instrucciones generados, la alternativa es:

```powershell
gitnexus analyze --index-only
gitnexus status
```

No confundas `--index-only` con la instalación completa: omite la generación de instrucciones y skills. Comprueba que `status` reconoce el índice. Sustituye `NombreDeFuncion` por una función que sepas que tiene al menos un llamador:

```powershell
gitnexus context NombreDeFuncion
gitnexus impact NombreDeFuncion --direction upstream
```

Contrasta al menos un llamador con el código. Si hay varios símbolos con el mismo nombre, añade `--file` con la ruta del archivo. Comprueba también los cambios locales no confirmados: el estado del último commit no prueba por sí solo que el grafo refleje el árbol de trabajo. Si falla la búsqueda de texto completo en Windows, consulta los requisitos de Visual C++ y OpenSSL en la [guía de diagnóstico de GitNexus](https://github.com/abhigyanpatwari/GitNexus/blob/main/gitnexus/README.md#windows-full-text-search-unavailable).

### 2.2. Conectar GitNexus a Claude Code

Desde la misma raíz:

```powershell
claude mcp add --scope local gitnexus -- cmd.exe /c gitnexus.cmd mcp
claude mcp list
```

El ámbito local es personal y específico de ese proyecto; no crea un registro global ni un archivo MCP compartido. Si ya existe el registro local correcto, no lo vuelvas a añadir.

### 2.3. Conectar GitNexus a Codex

En la misma raíz, crea el directorio si falta y abre la configuración por proyecto:

```powershell
New-Item -ItemType Directory -Force -Path '.codex' | Out-Null
notepad '.codex/config.toml'
```

Añade este bloque sin duplicarlo y conserva los demás ajustes:

```toml
[mcp_servers.gitnexus]
command = "cmd.exe"
args = ["/c", "gitnexus.cmd", "mcp"]
```

Guarda el archivo y marca el proyecto como de confianza en Codex si corresponde. No uses `codex mcp add` para este paso: registra el MCP a nivel de usuario. Si la configuración debe ser personal, no incluyas el TOML en las subidas a Git/TFVC.

### 2.4. Instrucciones y comprobación en ambos clientes

Añade una sola vez la [plantilla de exploración](AGENTS.code-exploration.md) al `AGENTS.md` del proyecto; conserva `CLAUDE.md` importándolo. Si ya la añadiste al configurar Serena, no la repitas.

Abre una sesión nueva de Claude Code y otra de Codex en el checkout. Comprueba `/mcp` en la CLI de cada cliente y pide a cada agente: «Usa GitNexus para identificar quién llama a NombreDeFuncion y cita el archivo del llamador». Verifica que hay una llamada MCP real al repositorio correcto y que coincide con la prueba de CLI del paso 2.1. El registro por proyecto no aísla necesariamente el acceso a otros índices; especifica el checkout correcto en las consultas.

## 3. Uso y mantenimiento

### Skills oficiales: auditoría y selección

Las seis skills estándar se instalan con `analyze` (sin `--index-only` ni `--skip-skills`). No es necesario instalar el plugin completo para utilizarlas.

| Skill | Qué añade | Uso recomendado |
| --- | --- | --- |
| `gitnexus-exploring` | Consulta del grafo con límites pequeños, contexto de símbolos y trazas selectivas. | Entender arquitectura y flujos. |
| `gitnexus-impact-analysis` | Dependientes, flujos afectados y alcance del cambio. | Antes de cambios estructurales o contratos compartidos; no en cada edición trivial. |
| `gitnexus-debugging` | Rastreo desde síntomas hasta llamadores y callee; verifica el código fuente. | Fallos que atraviesan módulos; complementa diagnosing-bugs. |
| `gitnexus-refactoring` | Orden de cambios, impacto, previsualización de renombrados y pruebas. | Refactorizaciones transversales; Serena para las locales. |
| `gitnexus-guide` | Referencia de herramientas MCP y esquema del grafo. | Bajo demanda, no leer en cada tarea. |
| `gitnexus-cli` | Indexar, consultar estado, limpiar índices y otros comandos. | Mantenimiento del índice. |

El [catálogo estándar](https://github.com/abhigyanpatwari/GitNexus/blob/82007f2e9412009afa3fbd35ea6a5f01cd95a7ce/gitnexus/src/cli/standard-skills.ts) distingue estas seis de las skills adicionales del plugin y del propio repositorio de GitNexus. `gitnexus-plan`, `gitnexus-work`, `gitnexus-review` y `gitnexus-lfg` forman otro flujo de planificación, implementación y revisión; no se incorporan por defecto porque se solapan con Superpowers y nuestra delegación. Las skills `gitnexus-pdg-query` y `gitnexus-taint-analysis` son especializadas en las capas PDG/taint y su implementación; no son necesarias para el uso habitual. La opción `--skills` de analyze genera además skills específicas de comunidades del repositorio; no es la opción para instalar las seis estándar y no la activamos por defecto.

En las consultas, vincula el repositorio/check-out correcto, utiliza resultados acotados, verifica la frescura y contrasta el código cuando sea necesario. No asumas que el grafo resuelve todos los enlaces dinámicos. No ejecutes una cadena completa de análisis para un cambio simple. La existencia de una skill no obliga a usarla.

### Mantener actualizado el índice — watch (preferente)

Cada vez que empieces a trabajar en el repositorio, abre una terminal PowerShell independiente desde su raíz y ejecuta:

```powershell
gitnexus analyze --watch
```

Mantén esta terminal abierta mientras trabajes con Claude Code o Codex. Ejecuta un solo watch por checkout; ambos agentes consultan el mismo índice. Watch realiza una actualización inicial y actualizaciones incrementales ante cambios de archivos, sin regenerar las instrucciones ni las skills. Espera a que termine el refresco inicial antes de consultar el grafo.

No combines `--watch` con `--index-only`, `--skip-agents-md` ni flags de embeddings explícitos. No ejecutes una segunda indexación mientras el watcher esté activo. Detén el proceso con Ctrl+C al terminar de trabajar.

Si watch no está activo y necesitas actualizar un índice desfasado, usa la alternativa manual:

```powershell
gitnexus status
gitnexus analyze --index-only
```

No utilices auto-sync ni operaciones remotas en proyectos que usan Git solo localmente y TFVC para las subidas. Si watch falla o el índice no refleja los cambios, comprueba la salida de la terminal y el checkout antes de reiniciar o recurrir a la actualización manual.

### Embeddings locales (opcional)

El grafo, las referencias y el análisis de impacto funcionan sin embeddings. Si necesitas búsqueda semántica adicional, instala el runtime local e indexa con CPU o, si hay una GPU NVIDIA compatible, CUDA.

```powershell
gitnexus embeddings install
gitnexus analyze --index-only --embeddings --embedding-device cpu
```

Alternativa CUDA:

```powershell
gitnexus embeddings install --cuda
gitnexus analyze --index-only --embeddings --embedding-device cuda
```

No necesitas un proveedor de inferencia externo para este modo local. CUDA acelera los embeddings, no todo el grafo. Verifica los flags con `gitnexus analyze --help` y el dispositivo real en la salida de tu versión instalada; CUDA en Windows no está validado en este entorno. Para refrescar embeddings con flags explícitos, detén watch antes de la ejecución puntual y vuelve a iniciarlo después; watch no admite esos flags. No instales el runtime CUDA en todos los equipos por defecto.

La vía manual por proyecto es la recomendada. La instalación global completa (`gitnexus setup -c claude,codex`) y los plugins oficiales son alternativas, no pasos de esta guía: instalan integraciones adicionales que pueden duplicar MCP, skills y hooks. La convivencia de hooks con RTK y Context Mode y el ahorro real de tokens todavía no están medidos.

## Fuentes oficiales

- [Requisitos y comandos de GitNexus](https://github.com/abhigyanpatwari/GitNexus/blob/main/gitnexus/README.md)
- [Integración de GitNexus con Codex](https://github.com/abhigyanpatwari/GitNexus/blob/main/docs/editor-setup.md)
