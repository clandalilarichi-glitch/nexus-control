## Activar el inicio de sesión con Neon

Esta migración mueve las sesiones OAuth nuevas de NEXUS CONTROL a la misma base Neon que ya utiliza NEXUS BOT. KV se conserva como respaldo y para sesiones antiguas durante la transición.

### Requisitos en Cloudflare Pages

Añadir en Settings → Variables and Secrets, tanto en Production como en Preview:

- NEON_DATABASE_URL: URL de conexión de la base Neon existente de NEXUS BOT. Guardarla como secreto.
- SESSION_ENCRYPTION_KEY: secreto aleatorio largo (mínimo 32 bytes de entropía). No reutilizar SESSION_SECRET ni guardarlo en Git.

Mantener los secretos OAuth existentes (DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, SESSION_SECRET, REDIRECT_URI) y el binding KV AUTH_SESSIONS mientras dure el periodo de respaldo.

Generar la clave localmente, sin compartirla ni incluirla en commits:

```bash
openssl rand -base64 48
```

### Aplicar el esquema

1. Confirmar que NEON_DATABASE_URL apunta a la misma base que utiliza NEXUS BOT.
2. Hacer una copia de seguridad verificable de esa base.
3. Ejecutar únicamente migrations/0003_control_oauth_sessions.sql en esa base.
4. No ejecutar todavía 0002_neon_unified_storage.sql: es el borrador de la migración integral y requiere revisar el inventario y los posibles conflictos con el esquema del BOT.

### Comportamiento

- Con NEON_DATABASE_URL configurada, las nuevas sesiones se guardan en Neon.
- Los tokens de Discord se cifran con AES-GCM usando SESSION_ENCRYPTION_KEY.
- Las sesiones antiguas se pueden seguir leyendo desde AUTH_SESSIONS.
- Si Neon falla temporalmente, el callback puede guardar la sesión en KV como respaldo y las lecturas intentan Neon antes de KV.
- El logout elimina la sesión de Neon y trata de limpiar también la copia heredada en KV.
- No retirar el binding KV hasta validar el login, /api/auth/me, carga de servidores y logout durante un periodo estable.

### Prueba después del despliegue

1. Abrir la web y entrar con Discord.
2. Confirmar que vuelve al panel sin error 1101.
3. Recargar la página y confirmar que sigue autenticada.
4. Comprobar que aparecen los servidores de Discord.
5. Cerrar sesión y comprobar que vuelve a pedir autenticación.
6. Revisar logs de Pages: debe aparecer storage: neon en el callback, nunca tokens ni credenciales.
