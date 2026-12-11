# NEXUS CONTROL

Panel web independiente para administrar NEXUS BOT.

## Arquitectura inicial

- **Frontend:** React + TypeScript + Vite.
- **Destino de despliegue:** Cloudflare Pages.
- **Integración futura:** API segura de NEXUS BOT, alojado por separado en FadeHost.
- **Autenticación:** Discord OAuth2 mediante Cloudflare Pages Functions; los secretos permanecen en el servidor y las sesiones se guardan en Cloudflare KV.
- **Estado actual:** interfaz inicial en modo vista previa. No existe todavía conexión real con Discord, persistencia ni API del bot.

## Desarrollo local

```bash
npm install
npm run dev
```

Comprobaciones:

```bash
npm run typecheck
npm run build
```

## Variables

Copia `.env.example` a `.env.local` para configurar únicamente variables públicas del frontend. No pongas secretos OAuth, tokens de Discord ni claves privadas en variables `VITE_*`.

## Decisiones de producto

- NEXUS CONTROL y NEXUS BOT viven en repositorios y despliegues separados.
- Este repositorio contiene exclusivamente el panel y sus servicios propios.
- El despliegue web objetivo es Cloudflare Pages.
- Cada uno de los 46 módulos tendrá configuración específica; no será solo un interruptor de activación.
- Se conservarán los seis idiomas del proyecto. Antes de implementar traducciones se identificarán sus códigos y catálogos existentes.
- La programación de anuncios será opcional; el staff también podrá publicar manualmente.
- La XP pertenece al módulo Niveles.
- Bump y Votos son módulos independientes.

## Configuración de Discord OAuth2 en Cloudflare Pages

La URL de retorno que debe registrarse en Discord Developer Portal es:

`https://nexus-bot-474.pages.dev/api/auth/discord/callback`

En Cloudflare Pages, configura estas variables y secretos de producción:

- `DISCORD_CLIENT_ID` — ID de aplicación de Discord.
- `DISCORD_CLIENT_SECRET` — secreto OAuth2 de Discord (como Secret, nunca como variable pública).
- `SESSION_SECRET` — secreto aleatorio largo (mínimo 32 bytes).
- `AUTH_SESSIONS` — binding a un namespace de Cloudflare KV para almacenar sesiones. Crea el namespace y asígnalo con el mismo nombre de binding en Pages > Settings > Functions.

El flujo solicita únicamente los scopes `identify` y `guilds`. El usuario no debe compartir su contraseña ni el token del bot. Los endpoints implementados son `/api/auth/discord/login`, `/api/auth/discord/callback`, `/api/auth/me`, `/api/auth/logout` y `/api/discord/guilds`.

## Próximas etapas

1. Completar la base visual y navegación.
2. Identificar los seis idiomas ya aprobados e implementar i18n sin perder compatibilidad.
3. Diseñar autenticación Discord y sesiones seguras en Cloudflare.
4. Definir contrato API con NEXUS BOT.
5. Implementar selección de servidor y permisos.
6. Crear formularios de configuración específicos por módulo y persistencia.
7. Añadir pruebas y despliegue.

<!-- Cloudflare Pages redeploy trigger: 2026-12-11 -->
