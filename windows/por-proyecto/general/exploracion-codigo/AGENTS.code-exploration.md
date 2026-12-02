## Exploración de código

- Elige la herramienta de menor coste que resuelva la tarea. Usa la búsqueda nativa y RTK para localizar archivos y texto cuando lo permita el contexto activo de Serena.
- Si Serena está configurado, verifica el proyecto activo y sigue sus instrucciones nativas para navegar por símbolos y referencias, leer fragmentos de código, editar y refactorizar cambios localizados.
- Si GitNexus está configurado, usa la skill estándar pertinente para explorar la arquitectura, seguir flujos y dependencias, o evaluar cambios estructurales. Selecciona el checkout correcto, limita los resultados del grafo y comprueba la vigencia del índice.
- Usa el análisis de impacto de GitNexus antes de cambios importantes que afecten a varios módulos. Usa Serena para inspeccionar y editar símbolos con precisión.
- Evita consultas duplicadas y lecturas completas innecesarias. Combina herramientas cuando cada una aporte evidencia. Contrasta los resultados del grafo con el código fuente y las pruebas pertinentes para comprobar el comportamiento en ejecución.
- La regla local sobre `watch` prevalece sobre cualquier skill, aviso o ejemplo de GitNexus que indique ejecutar `analyze`. Nunca reindexes manualmente mientras `gitnexus analyze --watch` esté activo. Si necesitas un índice al día y el watcher está activo, deja que termine su actualización. Con permisos de escritura, usa `gitnexus analyze --index-only` solo si hace falta actualizar y has confirmado que el watcher está detenido. En solo lectura o si desconoces el estado del watcher, consulta el índice existente o el código fuente.
- Serena suele actualizar su índice LSP automáticamente. Si una integración falta o resulta insuficiente, usa las herramientas nativas según las instrucciones del cliente activo.
- Mantén concisas las instrucciones del proyecto y las memorias de onboarding. Evita duplicarlas o generar documentación extensa sin un motivo.
