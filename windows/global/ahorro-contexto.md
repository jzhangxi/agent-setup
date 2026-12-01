# Ahorro de contexto y respuestas

## ccusage

ccusage mide el consumo histórico de tokens de Claude Code y Codex a partir de los registros locales de cada cliente. Puedes usar el informe diario como referencia antes de aplicar optimizaciones. Los costes que muestra son estimaciones.

En **PowerShell normal**, instala la CLI para tu usuario.

```powershell
npm.cmd install -g ccusage
```

### Informes de Claude Code

En **PowerShell normal**, consulta los registros de Claude Code.

```powershell
ccusage claude daily
ccusage claude monthly
```

### Informes de Codex

En **PowerShell normal**, consulta los registros de Codex por día, mes o sesión.

```powershell
ccusage codex daily
ccusage codex monthly
ccusage codex session
```

La CLI usa las rutas de registros de cada cliente. Generar un informe no requiere MCP, hooks, skills ni llamadas de inferencia. [Ubicación de los registros e informes](https://ccusage.com/guide/getting-started).

## RTK

RTK reduce la salida de comandos de terminal que llega al contexto. El instalador usa el ZIP oficial para Windows x64.

### Instala RTK en PowerShell como administrador

Abre **PowerShell como administrador**, sitúate en la raíz del repositorio clonado y ejecuta el [instalador compartido de RTK](install-rtk.ps1).

```powershell
.\windows\global\install-rtk.ps1
```

El script fija RTK en `v1.3.0` y comprueba el SHA-256 del ZIP antes de extraerlo. Copia el ejecutable a `$env:ProgramFiles\RTK` y añade la carpeta al `Path` del sistema si hace falta. Usa `-WhatIf` para ver el plan sin descargar ni instalar.

Para elegir otra versión, indica `-Version` con su etiqueta y `-Sha256` con el hash publicado para `rtk-x86_64-pc-windows-msvc.zip` en las [versiones oficiales de RTK](https://github.com/rtk-ai/rtk/releases).

Si el ejecutable existente coincide con el extraído del ZIP verificado, el instalador lo conserva y completa el `Path` si falta. Si difiere, renómbralo como respaldo antes de volver a ejecutar el instalador.

### Hook de Claude Code

Con RTK v0.37.2 o posterior, abre **PowerShell normal** y registra el hook de Claude Code. Confirma el cambio en sus ajustes si el instalador lo pide.

```powershell
& "$env:ProgramFiles\RTK\rtk.exe" --version
& "$env:ProgramFiles\RTK\rtk.exe" init -g
```

Abre una sesión nueva de Claude Code en un repositorio Git. Pide que ejecute `git status --short --branch` y comprueba la reescritura en la actividad y el resultado. Puedes consultar `rtk gain` en PowerShell para ver si registró la ejecución. Esta prueba con Claude Code en Windows queda pendiente.

### Hook de Codex

En **PowerShell normal**, registra el hook global de Codex.

```powershell
& "$env:ProgramFiles\RTK\rtk.exe" init -g --codex
```

### Habilita el hook para Codex Desktop

1. Abre **Codex CLI**, ejecuta `/hooks` y revisa y autoriza el hook `PreToolUse` de RTK si está pendiente.
2. Reinicia Codex Desktop, abre un proyecto que use Git e inicia un chat nuevo.
3. Sigue las [comprobaciones de RTK](#verificar-rtk-en-codex-desktop).

### Verificar RTK en Codex Desktop

Pídele al agente que ejecute cada comando **por separado**, en este orden.

#### 1. Comprueba el acceso al ejecutable por ruta absoluta

```powershell
& 'C:\Program Files\RTK\rtk.exe' --version
```

**Resultado esperado**. El agente muestra la versión de RTK desde el sandbox.

**Lo que observamos**. La copia en `AppData\Local\Programs\RTK` funcionaba en PowerShell normal, pero el sandbox no pudo ejecutarla por ruta absoluta. Con la copia en `C:\Program Files\RTK\rtk.exe`, la prueba sí funcionó.

#### 2. Comprueba qué ejecutable resuelve el agente

```powershell
(Get-Command rtk -CommandType Application -ErrorAction Stop).Source
```

**Resultado esperado**. El `Path` efectivo del agente permite resolver `rtk` como `C:\Program Files\RTK\rtk.exe`.

**Lo que observamos**. La terminal aislada podía ejecutar RTK por ruta absoluta, pero fallaba al buscar `rtk` por nombre. Si el agente sigue heredando un `Path` anterior, cierra sesión en Windows, vuelve a iniciarla y repite las comprobaciones desde un chat nuevo.

#### 3. Comprueba que el hook reescribe el comando y devuelve el estado

Pide el comando tal como está escrito, sin prefijo.

```powershell
git status --short --branch
```

**Resultado esperado**. El hook reescribe el comando y la ejecución devuelve el estado del repositorio.

**Lo que observamos**. En la prueba inicial, el hook reescribió `git status` como `rtk git status`. La ejecución falló porque la terminal aislada no resolvía `rtk` por nombre. Para dar esta prueba por completada, comprueba tanto la reescritura como el resultado del comando.

#### Consultar estadísticas

Si quieres consultar estadísticas, ejecuta `rtk gain` en PowerShell normal. Es opcional.

## Context Mode v2

Context Mode es opcional. Permite indexar salidas grandes de herramientas y recuperar solo los fragmentos necesarios para la tarea.

### Requisitos compartidos

Context Mode v2 requiere Node.js 24.15.0 o posterior. En Windows, sus herramientas de shell también requieren Git for Windows.

Antes del cambio, el equipo tenía Node.js 22.14.0. Con NVM para Windows, instala la versión 24.15.0 en paralelo. Elegimos esa versión porque es la mínima requerida. Comprueba cuál queda activa con la salida de `node --version`.

Ejecuta estos comandos en **PowerShell normal**. Si `nvm use` falla por permisos, repite ese comando desde **PowerShell como administrador**. Vuelve a PowerShell normal para las comprobaciones.

```powershell
nvm install 24.15.0
nvm use 24.15.0
node --version
git --version
```

Instala una vez la CLI de diagnóstico en **PowerShell normal**.

```powershell
npm.cmd install -g context-mode
```

Node.js 22.14.0 sigue disponible con `nvm use 22.14.0` si ya estaba instalado. El cliente que ejecute Context Mode debe encontrar Node.js 24.15.0 o posterior.

### Context Mode en Claude Code

En **PowerShell normal**, instala el plugin y ejecuta el diagnóstico.

```powershell
claude plugin marketplace add mksglu/context-mode
claude plugin install context-mode@context-mode
context-mode doctor
```

Abre Claude Code, comprueba el plugin en `/plugin` y sigue la [prueba de Context Mode](#verificar-context-mode). La prueba de hooks en una sesión de Claude Code en Windows queda pendiente.

### Context Mode en Codex

En **PowerShell normal**, comprueba `codex --version`. Si ya tenías Codex CLI en otra versión de Node, consulta la [instalación de Codex CLI](general.md#codex) para recuperarlo. Instala el plugin y registra la confianza de sus hooks.

```powershell
codex plugin marketplace add mksglu/context-mode
codex plugin add context-mode@context-mode
context-mode setup --agents codex
context-mode doctor
```

Si `doctor` muestra `4 of 4 context-mode plugin hooks untrusted` y pregunta **Fix codex now?**, selecciona **Yes** para que ejecute `context-mode setup --agents codex`. Después, vuelve a ejecutar `context-mode doctor`. En nuestro caso, la fila `codex` pasó de `FAIL` a `PASS` tras el arreglo.

Reinicia Codex Desktop. Abre un chat nuevo y sigue la [prueba de Context Mode](#verificar-context-mode). Usa `context-mode doctor` para verificar la instalación o diagnosticar fallos. Puedes omitirlo al iniciar una sesión normal.

### Verificar Context Mode

Después de instalar Context Mode, abre una sesión nueva en el cliente que quieras comprobar y envía esta petición. La prueba usa un log simulado.

> Usa `ctx_execute` con JavaScript para generar en memoria un log simulado de 10.000 líneas de compilación. Inserta `ERROR TS2322: Type 'string' is not assignable to type 'number'` en la línea 7000. Emite el log como salida de `ctx_execute` para localizar el primer error de compilación. Muéstrame el error y una línea antes y después. Luego llama a `ctx_stats` y muestra el informe. No crees archivos.

**Resultado de la prueba anterior en VS Code**.

- Recuperó el error `TS2322` en la línea 7000 y las líneas 6999 y 7001.
- La sesión completa, con 10 llamadas, produjo 363.194 bytes. Llegaron al modelo 13.385 bytes y quedaron fuera 349.809 bytes (96,3 %).
- El informe registró 1 fuente indexada, 88 fragmentos y 2 búsquedas.

El 96,3 % se refiere a los bytes de esa sesión con un log simulado. Cualquier equivalencia en tokens es una estimación del plugin. También puedes pedir que el cliente ejecute `ctx_stats` en la misma sesión.

Si al terminar la instalación aparece `hook-seen: not seen yet`, haz una llamada a Context Mode desde el cliente que estés comprobando y vuelve a consultar ese indicador.

#### Convivencia con RTK

Pide al agente que ejecute `git status --short --branch` en un repositorio Git. Si devuelve su estado, Git funcionó. Para confirmar también RTK, comprueba en la actividad que el hook reescribió la llamada como `rtk git status --short --branch`.

**Última prueba**. Vimos el estado del repositorio. La reescritura por RTK quedó pendiente de confirmar.

## Caveman

Caveman ofrece una skill para obtener respuestas más breves.

### Caveman en Claude Code

Dentro de **Claude Code**, instala el plugin y recárgalo.

```text
/plugin marketplace add JuliusBrussee/caveman
/plugin install caveman@caveman
/reload-plugins
```

Comprueba el plugin en `/plugin`. Abre una sesión nueva y comprueba la activación del modo configurado. La comprobación en Claude Code para Windows queda pendiente.

### Caveman en Codex

En **PowerShell normal**, instala las skills y el hook `SessionStart` de Codex.

```powershell
npx.cmd -y github:JuliusBrussee/caveman -- --only codex
```

Si usas npm 12 o posterior y el comando devuelve `EALLOWGIT`, usa `npx.cmd --allow-git=root -y github:JuliusBrussee/caveman -- --only codex`. [Compatibilidad del instalador con npm](https://github.com/JuliusBrussee/caveman/blob/main/INSTALL.md#commands-by-agent).

El instalador añade las skills para tu usuario y registra el hook `SessionStart` en `$CODEX_HOME/hooks.json` (`~/.codex/hooks.json` por defecto). En Windows, el hook resuelve `node` desde el `Path` de Codex.

Abre **Codex CLI**, ejecuta `/hooks` y revisa y autoriza el hook `SessionStart` de Caveman. Luego abre un chat nuevo en Codex Desktop y comprueba que Caveman aplica automáticamente el modo configurado al iniciar la sesión. Para volver al estilo habitual durante ese chat, escribe `stop caveman`.

## Fuentes oficiales

- [Instalación de ccusage](https://ccusage.com/guide/installation) y [lectura de registros de Codex](https://ccusage.com/guide/codex/).
- [Guía oficial de instalación de Caveman](https://github.com/JuliusBrussee/caveman/blob/main/INSTALL.md)
- [Código del instalador de Caveman v5.0.0](https://github.com/JuliusBrussee/caveman/blob/v5.0.0/installer/install.js)
- [Última versión estable de RTK](https://github.com/rtk-ai/rtk/releases/latest)
- [Agentes compatibles con RTK](https://github.com/rtk-ai/rtk/blob/develop/docs/guide/getting-started/supported-agents.md)
- [Requisitos e instalación de Context Mode v2](https://github.com/mksglu/context-mode/blob/main/docs/install/README.md)
- [Instalación de Context Mode en Claude Code](https://github.com/mksglu/context-mode/blob/main/docs/install/claude-code.md)
- [Instalación y confianza de los hooks de Context Mode en Codex](https://github.com/mksglu/context-mode/blob/main/docs/install/codex.md)
- [Revisión y autorización de hooks en Codex CLI](https://learn.chatgpt.com/docs/hooks)
