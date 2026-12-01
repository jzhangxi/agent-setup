# Exploración de código con GitNexus

GitNexus indexa el código de un repositorio Git. Úsalo para encontrar quién llama a una función, seguir un flujo o ver qué otras partes del código podrían verse afectadas por un cambio.

Instala la CLI y registra el servidor MCP una vez por usuario. Crea un índice por cada repositorio Git que quieras explorar. Añade la [plantilla de exploración](AGENTS.code-exploration.md) al `AGENTS.md` de los repositorios que usen GitNexus.

## Instalar la CLI en Windows

Abre **PowerShell normal**. Necesitas Git y Node.js **22.18 o posterior de la rama 22.x**, o **24.11 o posterior**. Si ya usas Node.js 24.15.0 para [Context Mode](../../../global/ahorro-contexto.md#context-mode-v2), puedes usar esa misma versión.

```powershell
node --version
git --version
npm.cmd install -g gitnexus
gitnexus --version
```

El paquete se instala en el entorno global de npm del Node activo. Si cambias de versión con NVM y `gitnexus` deja de estar disponible, vuelve a la versión anterior o instala el paquete en la nueva.

## Inicializar cada proyecto e instalar sus skills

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

## Skills oficiales: auditoría y selección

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

## Mantener actualizado el índice

Desde la raíz del repositorio:

```powershell
gitnexus status
gitnexus analyze --index-only
```

Actualiza cuando el grafo sea necesario y esté desfasado, especialmente tras cambios externos, cambios de rama o sincronizaciones de TFVC. Como alternativa, una terminal por repositorio puede ejecutar:

```powershell
gitnexus analyze --watch
```

El modo watch actualiza el índice inicial e incrementalmente sin regenerar las instrucciones ni las skills; **no admite** `--index-only`, `--skip-agents-md` ni flags de embeddings explícitos. Evita lanzar otra reconstrucción del mismo índice mientras watch esté trabajando. Detén el proceso con Ctrl+C cuando no lo necesites. No utilices auto-sync ni operaciones remotas para proyectos que usan Git solo localmente y TFVC para las subidas.

## Embeddings locales (opcional)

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

No necesitas un proveedor de inferencia externo para este modo local. CUDA acelera los embeddings, no todo el grafo. Verifica los flags con `gitnexus analyze --help` y el dispositivo real en la salida de tu versión instalada; CUDA en Windows no está validado en este entorno. Para refrescar embeddings usa una ejecución puntual cuando sea necesario; watch no admite esos flags. No instales el runtime CUDA en todos los equipos por defecto.

## Conectar GitNexus al cliente

Registra el MCP en cada cliente que uses. Ambos pueden consultar el mismo índice si abren el mismo checkout y usan el mismo directorio de datos de GitNexus.

### Conectar GitNexus a Claude Code

En **PowerShell normal**, registra el servidor por usuario. `cmd.exe` ejecuta el `gitnexus.cmd` de la instalación compartida de npm.

```powershell
claude mcp add --scope user gitnexus -- cmd.exe /c gitnexus.cmd mcp
claude mcp list
```

Abre el repositorio indexado en Claude Code y comprueba que GitNexus esté conectado en `/mcp`. Pide que identifique quién llama a la misma función que probaste en PowerShell. La comprobación en una sesión de Claude Code en Windows queda pendiente.

### Conectar GitNexus a Codex

Desde **PowerShell normal**, registra el servidor MCP por usuario. En Windows, `cmd.exe` ejecuta el archivo `gitnexus.cmd` de la instalación global de npm.

```powershell
codex mcp add gitnexus -- cmd.exe /c gitnexus.cmd mcp
codex mcp list
```

Comprueba que `gitnexus` figura en el listado. Abre el repositorio indexado en Codex Desktop e inicia un chat nuevo. Pide que use GitNexus para identificar quién llama a la misma función y que cite el archivo del llamador. La integración queda verificada cuando la actividad del chat muestra una llamada al MCP de GitNexus y el resultado coincide con la comprobación en la CLI.

La conexión MCP manual junto con las skills por proyecto es la vía principal. No instalamos hooks de GitNexus por defecto: sus adaptadores enriquecen búsquedas y avisan de índices obsoletos, lo que puede solaparse con [RTK y Context Mode](../../../global/ahorro-contexto.md). La convivencia y el ahorro real de tokens todavía no están medidos. Como alternativa de integración global completa, `gitnexus setup -c claude,codex` instala MCP, skills y hooks; también existe la vía del plugin oficial descrita en la [guía de integración](https://github.com/abhigyanpatwari/GitNexus/blob/main/docs/editor-setup.md). Elige una vía, no acumules MCP, skills y hooks duplicados. Codex puede requerir aprobar los nuevos hooks en `/hooks`.

## Fuentes oficiales

- [Requisitos y comandos de GitNexus](https://github.com/abhigyanpatwari/GitNexus/blob/main/gitnexus/README.md)
- [Integración de GitNexus con Codex](https://github.com/abhigyanpatwari/GitNexus/blob/main/docs/editor-setup.md)
