export type ModuleCategory =
  | "Comunidad" | "Seguridad" | "Gestión" | "Entretenimiento"
  | "Crecimiento" | "Utilidades";

export type NexusModule = {
  id: string;
  name: string;
  description: string;
  category: ModuleCategory;
  icon: string;
  access: "mixed";
};

export const modules: NexusModule[] = [
  { id: "logros", name: "Logros y desafíos", description: "Objetivos, recompensas y desafíos para la comunidad.", category: "Comunidad", icon: "trophy", access: "mixed" },
  { id: "afiliaciones", name: "Afiliaciones", description: "Gestiona afiliaciones y colaboraciones con otras comunidades.", category: "Crecimiento", icon: "handshake", access: "mixed" },
  { id: "afk", name: "Sistema AFK", description: "Controla estados de ausencia y avisos automáticos.", category: "Utilidades", icon: "moon", access: "mixed" },
  { id: "ia", name: "Inteligencia artificial", description: "Herramientas inteligentes para ayudar a tu comunidad.", category: "Utilidades", icon: "brain", access: "mixed" },
  { id: "alianzas", name: "Alianzas", description: "Solicitudes, acuerdos y seguimiento de alianzas.", category: "Crecimiento", icon: "network", access: "mixed" },
  { id: "anti-estafas", name: "Anti-estafas y phishing", description: "Detecta enlaces y patrones potencialmente peligrosos.", category: "Seguridad" , icon: "shield-alert", access: "mixed" },
  { id: "api", name: "API", description: "Conecta servicios externos de forma controlada.", category: "Gestión", icon: "webhook", access: "mixed" },
  { id: "postulaciones", name: "Postulaciones", description: "Gestiona candidaturas y procesos de selección.", category: "Gestión", icon: "clipboard-list", access: "mixed" },
  { id: "auditoria", name: "Auditoría", description: "Consulta cambios y acciones administrativas.", category: "Seguridad", icon: "file-search", access: "mixed" },
  { id: "automatizaciones", name: "Automatizaciones", description: "Crea flujos y acciones automáticas.", category: "Utilidades", icon: "workflow", access: "mixed" },
  { id: "backups", name: "Copias de seguridad", description: "Gestiona copias y restauraciones de configuración.", category: "Gestión", icon: "database-backup", access: "mixed" },
  { id: "cumpleanos", name: "Cumpleaños", description: "Celebra los cumpleaños de los miembros.", category: "Comunidad", icon: "cake", access: "mixed" },
  { id: "boosters", name: "Boosters", description: "Agradece y recompensa a quienes impulsan el servidor.", category: "Comunidad", icon: "gem", access: "mixed" },
  { id: "calendario", name: "Calendario y eventos", description: "Organiza eventos y actividades de la comunidad.", category: "Comunidad", icon: "calendar-days", access: "mixed" },
  { id: "comunidad", name: "Comunidad", description: "Configura canales, mensajes y herramientas comunitarias.", category: "Comunidad", icon: "users", access: "mixed" },
  { id: "confesiones", name: "Confesiones", description: "Permite enviar confesiones mediante un sistema privado.", category: "Comunidad", icon: "message-circle-heart", access: "mixed" },
  { id: "comandos-personalizados", name: "Comandos personalizados", description: "Crea comandos adaptados a tu servidor.", category: "Utilidades", icon: "terminal", access: "mixed" },
  { id: "diagnostico", name: "Diagnóstico", description: "Revisa el estado y la configuración del servidor.", category: "Gestión", icon: "activity", access: "mixed" },
  { id: "economia", name: "Economía", description: "Administra monedas, tiendas, recompensas y balances.", category: "Entretenimiento", icon: "coins", access: "mixed" },
  { id: "sorteos", name: "Sorteos", description: "Crea sorteos, requisitos y selección de ganadores.", category: "Comunidad", icon: "gift", access: "mixed" },
  { id: "invitaciones-vanity", name: "Invitaciones y vanity", description: "Mide invitaciones y controla enlaces de acceso.", category: "Crecimiento", icon: "link", access: "mixed" },
  { id: "niveles", name: "Niveles, XP y rachas", description: "Configura experiencia, niveles, recompensas y rachas.", category: "Comunidad", icon: "chart-no-axes-column-increasing", access: "mixed" },
  { id: "minijuegos", name: "Minijuegos", description: "Activa juegos y actividades dentro de Discord.", category: "Entretenimiento", icon: "gamepad-2", access: "mixed" },
  { id: "moderacion", name: "Moderación y seguridad", description: "Gestiona normas, sanciones y protección del servidor.", category: "Seguridad", icon: "shield-check", access: "mixed" },
  { id: "musica", name: "Música", description: "Configura reproducción y controles de música.", category: "Entretenimiento", icon: "music", access: "mixed" },
  { id: "notificaciones-externas", name: "Notificaciones externas", description: "Publica avisos de plataformas y servicios conectados.", category: "Utilidades", icon: "bell-ring", access: "mixed" },
  { id: "onboarding", name: "Onboarding", description: "Configura la bienvenida y el recorrido de nuevos miembros.", category: "Comunidad", icon: "door-open", access: "mixed" },
  { id: "socios", name: "Socios", description: "Gestiona socios, beneficios y reconocimiento.", category: "Crecimiento", icon: "badge-check", access: "mixed" },
  { id: "encuestas", name: "Encuestas", description: "Crea encuestas y recopila opiniones.", category: "Comunidad", icon: "chart-pie", access: "mixed" },
  { id: "perfiles-reputacion", name: "Perfiles y reputación", description: "Personaliza perfiles y reputación de miembros.", category: "Comunidad", icon: "contact-round", access: "mixed" },
  { id: "radio-fm", name: "Radio FM", description: "Configura emisoras y reproducción de radio.", category: "Entretenimiento", icon: "radio", access: "mixed" },
  { id: "recordatorios", name: "Recordatorios", description: "Programa avisos personales y comunitarios.", category: "Utilidades", icon: "alarm-clock", access: "mixed" },
  { id: "publicaciones-programadas", name: "Publicaciones programadas", description: "Prepara publicaciones para enviarlas automáticamente.", category: "Comunidad", icon: "calendar-clock", access: "mixed" },
  { id: "estadisticas-staff", name: "Estadísticas del staff", description: "Consulta actividad y métricas del equipo.", category: "Gestión", icon: "chart-no-axes-combined", access: "mixed" },
  { id: "starboard", name: "Starboard", description: "Destaca los mensajes favoritos de la comunidad.", category: "Comunidad", icon: "star", access: "mixed" },
  { id: "sugerencias", name: "Sugerencias", description: "Recibe, revisa y vota propuestas de miembros.", category: "Comunidad", icon: "lightbulb", access: "mixed" },
  { id: "roles-temporales", name: "Roles temporales", description: "Asigna roles con duración y retirada automática.", category: "Gestión", icon: "timer", access: "mixed" },
  { id: "salas-temporales", name: "Salas de voz temporales", description: "Crea canales de voz bajo demanda.", category: "Utilidades", icon: "audio-lines", access: "mixed" },
  { id: "tickets", name: "Tickets", description: "Configura atención, soporte y solicitudes privadas.", category: "Gestión", icon: "ticket", access: "mixed" },
  { id: "torneos", name: "Torneos", description: "Organiza competiciones, participantes y resultados.", category: "Entretenimiento", icon: "swords", access: "mixed" },
  { id: "traduccion", name: "Traducción", description: "Traduce mensajes para facilitar comunidades multilingües.", category: "Utilidades", icon: "languages", access: "mixed" },
  { id: "reportes", name: "Reportes", description: "Permite reportar incidencias y revisarlas.", category: "Seguridad", icon: "flag", access: "mixed" },
  { id: "verificacion", name: "Verificación", description: "Configura controles de acceso para nuevos miembros.", category: "Seguridad", icon: "user-round-check", access: "mixed" },
  { id: "panel-web", name: "Panel web", description: "Administra la experiencia y los accesos al panel.", category: "Gestión", icon: "panels-top-left", access: "mixed" },
  { id: "bump", name: "Bump", description: "Gestiona recordatorios, seguimiento y estadísticas de bump.", category: "Crecimiento", icon: "trending-up", access: "mixed" },
  { id: "votos", name: "Votos", description: "Organiza propuestas, votaciones y resultados.", category: "Comunidad", icon: "vote", access: "mixed" },
];

export const categories: Array<"Todos" | ModuleCategory> = [
  "Todos", "Comunidad", "Seguridad", "Gestión", "Entretenimiento", "Crecimiento", "Utilidades",
];