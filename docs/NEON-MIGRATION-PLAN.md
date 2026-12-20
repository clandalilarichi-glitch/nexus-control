# Plan de migración integral a Neon PostgreSQL

Estado: preparación técnica en rama `migration/neon-unification`. Este documento no ejecuta cambios en producción ni modifica recursos de Cloudflare o Neon.

## Objetivo

Unificar el almacenamiento persistente de NEXUS CONTROL y NEXUS BOT en la instancia PostgreSQL de Neon que ya utiliza el BOT. No crear una base vacía ni retirar KV/D1 hasta completar la migración, validar los datos y disponer de rollback.

## Fuentes actuales identificadas

- NEXUS CONTROL: KV `AUTH_SESSIONS` (sesiones OAuth, preferencias, configuraciones, índices, estados y cachés).
- NEXUS CONTROL: KV `TOPGG_VOTES` (eventos Top.gg e índice de pendientes).
- NEXUS CONTROL: D1 `NEXUS_ANALYTICS` (tabla `web_analytics_events`).
- NEXUS BOT: PostgreSQL/Neon existente, con tablas de servidores, módulos, economía, moderación, eventos e historiales.

## Principios obligatorios

1. Mantener la base PostgreSQL actual del BOT y ampliarla de forma aditiva.
2. No borrar, vaciar ni desconectar KV/D1 durante la migración.
3. No hacer cutover hasta disponer de copia de seguridad verificable, recuentos comparables y pruebas de lectura/escritura.
4. Definir una sola fuente de verdad para cada dato. No permitir que CONTROL y BOT sobrescriban configuraciones con versiones antiguas.
5. Conservar las semánticas TTL de KV mediante expiración explícita en PostgreSQL; las cachés reconstruibles pueden seguir siendo cachés y no deben convertirse en históricos permanentes.
6. Las sesiones OAuth y sus tokens requieren cifrado a nivel de aplicación antes de persistirse en PostgreSQL. No almacenar tokens en claro en una tabla JSON genérica.
7. Las colas y eventos necesitan identificadores únicos, estados recuperables, reintentos y operaciones idempotentes.
8. Las migraciones SQL deben ser aditivas, repetibles y compatibles con el esquema actual.
9. No incluir secretos, URLs con credenciales ni datos personales reales en commits o logs.

## Modelo de destino por categorías

### Configuraciones y documentos KV

Primera etapa de compatibilidad: una tabla PostgreSQL de registros por namespace y clave, con valor JSONB, fecha de actualización y expiración opcional. Esto permite trasladar claves existentes sin perder su estructura mientras se migran los consumidores. Los datos con alto uso podrán pasar después a tablas relacionales/materializadas para reducir consultas y evitar lecturas por servidor repetidas.

La tabla genérica no debe almacenar sesiones con tokens en claro. Las claves de caché/permisos se pueden reconstruir y deben conservar su TTL corto o excluirse de la migración histórica.

### Sesiones OAuth

Tabla específica de sesiones, con identificador opaco, usuario Discord, expiración y tokens cifrados mediante una clave de cifrado de aplicación guardada como secreto en Cloudflare. El estado OAuth temporal continúa siendo validado mediante cookie firmada; no necesita convertirse en una sesión persistente. El logout debe revocar/eliminar la sesión correspondiente.

### Top.gg

Tabla específica de eventos con `event_id` único, usuario, tipo, fecha, estado, intentos, último error y fechas de procesamiento. El listado de pendientes se consultará por estado/fecha con índice SQL; no se mantendrá un índice JSON read-modify-write. Los eventos fallidos deben tener una política explícita de reintento y revisión.

### Analíticas web

Migrar `web_analytics_events` de D1 a PostgreSQL conservando fecha UTC, ruta, host de referencia, dispositivo, país y hash de visitante. El hash es seudónimo, no anónimo. Definir retención y exportación paginada; optimizar las consultas del panel en vez de copiar las once consultas actuales sin revisión.

### Estadísticas globales y registro de servidores

Sustituir el documento `bot:global-stats` por registros consultables de servidores y estadísticas agregadas. Los endpoints de configuración deben obtener las configuraciones en lote desde SQL, no ejecutar una lectura por servidor y por módulo.

### Datos propios del BOT

Conservar las tablas actuales. Revisar relaciones, borrados, retención y procesos automáticos antes de alterar comportamientos. Las configuraciones sincronizadas en Maps de memoria deben convertirse en lecturas compartidas/persistentes desde la fuente de verdad definida, no en otra copia independiente.

## Fases de ejecución

1. **Inventario final y línea base:** identificar claves dinámicas, escritores, lectores, volúmenes y tablas; registrar recuentos y límites.
2. **Esquema aditivo:** diseñar y revisar tablas, índices, restricciones, TTL y cifrado. Ejecutar primero en entorno de prueba.
3. **Acceso desde CONTROL:** añadir conexión segura desde Cloudflare Pages Functions a Neon, con límites, timeouts, pooling y consultas preparadas.
4. **Adaptadores de almacenamiento:** implementar lecturas/escrituras compatibles y consultas en lote. Mantener KV/D1 como origen durante esta etapa.
5. **Migración de datos:** exportar KV/D1 y comparar con PostgreSQL. Repetir la copia incremental para capturar cambios posteriores.
6. **Validación en sombra:** comparar resultados de lectura y recuentos sin cambiar la fuente de verdad.
7. **Cutover controlado:** cambiar escritores/lectores por categorías, con monitorización y procedimiento de rollback.
8. **Estabilización:** comprobar sesiones, módulos, Top.gg, analíticas, colas, estadísticas y consumo.
9. **Retirada:** desactivar KV/D1 únicamente después de un periodo de estabilidad y aprobación expresa.

## Riesgos y decisiones que deben cerrarse antes del esquema definitivo

- Identificar todas las claves dinámicas y confirmar si cada dato es configuración, histórico, caché, sesión o cola.
- Confirmar el patrón real de conexión desde Pages Functions y evitar límites de consultas/conexiones.
- Medir consultas SQL previstas: trasladar cada KV get como una sentencia SQL individual puede crear un nuevo cuello de botella.
- Acordar la política de cifrado/rotación de claves para tokens OAuth.
- Definir retención de analíticas, eventos Top.gg y registros operativos.
- Revisar procesos que eliminan datos en BOT para distinguir limpieza válida de pérdida de historial.
- Resolver el arranque parcial del BOT si una sincronización de CONTROL falla.
- Confirmar cómo se ejecutará el despliegue de CONTROL y el único redeploy agrupado del BOT.

## Criterio de finalización

La migración no se considera terminada hasta que los datos estén conciliados, los flujos críticos funcionen desde Neon, no haya escrituras divergentes, el rollback esté probado y KV/D1 puedan retirarse sin pérdida de información.
