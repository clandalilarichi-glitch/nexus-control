# NEXUS CONTROL

Panel web independiente para administrar NEXUS BOT.

## Objetivo

Construir desde una base limpia un panel web moderno, seguro, multilingüe y preparado para Cloudflare Pages. NEXUS CONTROL se conecta con NEXUS BOT mediante una API; no contiene el proceso del bot ni sustituye su alojamiento en FadeHost.

## Decisiones de producto ya aprobadas

- NEXUS CONTROL y NEXUS BOT se desarrollan en repositorios y proyectos de ChatGPT separados.
- Este repositorio contiene exclusivamente el panel web y sus servicios propios.
- El despliegue web objetivo es Cloudflare Pages.
- El panel debe permitir configurar cada módulo de forma individual y ofrecer sus opciones específicas; no limitarse a botones de activar/desactivar.
- Se debe conservar la compatibilidad con los seis idiomas ya contemplados en el proyecto. Antes de tocar la internacionalización, identificar y mantener los seis idiomas y sus códigos existentes.
- Los anuncios podrán programarse de forma opcional; el personal también podrá publicar mensajes manualmente.
- La XP pertenece al módulo Niveles.
- Bump y Votos son módulos independientes dentro del catálogo de 46 módulos.
- La arquitectura debe separar interfaz, autenticación, integración/API, configuración y persistencia.

## Forma de trabajo

1. Definir arquitectura, seguridad y estructura antes de implementar funcionalidades.
2. Construir y comprobar la base técnica.
3. Diseñar el panel y sus flujos de administración.
4. Integrar la API de NEXUS BOT cuando el contrato de comunicación esté definido.
5. Probar cada parte antes de desplegar.

## Estado

Reinicio de la base del repositorio. La implementación funcional todavía no se ha iniciado.
