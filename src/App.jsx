
import { useEffect, useState, Children, cloneElement, isValidElement } from "react";

import {
  LayoutDashboard, Server, Puzzle, Crown, ShieldCheck, Users,
  Settings, LifeBuoy, Bell, Search, ChevronDown, Activity,
  Zap, ArrowUpRight, Menu, Globe, Cpu, Database, LogOut,
  Check, RefreshCw, Power, AlertCircle, Save, Download, X,
} from "lucide-react";

import "./App.css";
import CommunitySettings from "./CommunitySettings.jsx";

const menu = [
  {
    title: "GENERAL",
    items: [
      { name: "Dashboard", icon: LayoutDashboard },
      { name: "Mis servidores", icon: Server }
    ]
  },
  {
    title: "GESTIÓN",
    items: [
      { name: "Módulos", icon: Puzzle },
      { name: "Comunidad", icon: Users },
      { name: "Premium", icon: Crown },
      { name: "Moderación", icon: ShieldCheck },
      { name: "Usuarios", icon: Users }
    ]
  },
  {
    title: "SISTEMA",
    items: [
      { name: "Configuración", icon: Settings },
      { name: "Soporte", icon: LifeBuoy }
    ]
  }
];

const languages = [
  { value: "es", label: "Español" },
  { value: "en", label: "English" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
  { value: "it", label: "Italiano" },
  { value: "pt", label: "Português" }
];

const timezones = [
  { value: "Europe/Madrid", label: "Madrid (España)" },
  { value: "Europe/London", label: "Londres" },
  { value: "Europe/Paris", label: "París" },
  { value: "Europe/Berlin", label: "Berlín" },
  { value: "Europe/Rome", label: "Roma" },
  { value: "Europe/Lisbon", label: "Lisboa" },
  { value: "Europe/Amsterdam", label: "Ámsterdam" },
  { value: "Europe/Brussels", label: "Bruselas" },
  { value: "Europe/Moscow", label: "Moscú" },
  { value: "America/New_York", label: "Nueva York" },
  { value: "America/Chicago", label: "Chicago" },
  { value: "America/Denver", label: "Denver" },
  { value: "America/Los_Angeles", label: "Los Ángeles" },
  { value: "America/Mexico_City", label: "Ciudad de México" },
  { value: "America/Bogota", label: "Bogotá" },
  { value: "America/Lima", label: "Lima" },
  { value: "America/Santiago", label: "Santiago de Chile" },
  { value: "America/Argentina/Buenos_Aires", label: "Buenos Aires" },
  { value: "America/Sao_Paulo", label: "São Paulo" },
  { value: "Asia/Tokyo", label: "Tokio" },
  { value: "Asia/Shanghai", label: "Shanghái" },
  { value: "Asia/Dubai", label: "Dubái" },
  { value: "Asia/Kolkata", label: "Calcuta" },
  { value: "Australia/Sydney", label: "Sídney" },
  { value: "UTC", label: "UTC" }
];

const translations = {
  es: {},
  en: {
    "GENERAL": "GENERAL", "GESTIÓN": "MANAGEMENT", "SISTEMA": "SYSTEM",
    "CENTRO DE CONTROL": "CONTROL CENTER", "Dashboard": "Dashboard",
    "Mis servidores": "My servers", "Módulos": "Modules",
    "Moderación": "Moderation", "Configuración": "Settings",
    "Usuarios": "Users", "Soporte": "Support",
    "Bienvenido a": "Welcome to", "Resumen general": "General overview",
    "Últimos 30 días": "Last 30 days", "Servidores": "Servers",
    "Estado de la API": "API status", "Suscripción": "Subscription",
    "Comprobando": "Checking", "Conectada": "Connected",
    "Desconectada": "Disconnected", "Actividad del sistema": "System activity",
    "Estado de los componentes": "Component status",
    "Base de datos": "Database", "Configurada": "Configured",
    "Autenticación Discord": "Discord authentication",
    "Pendiente": "Pending", "Backend NEXUS CONTROL": "NEXUS CONTROL backend",
    "Conectado": "Connected", "Desconectado": "Disconnected",
    "Cuenta Discord": "Discord account", "Autenticada": "Authenticated",
    "Accesos rápidos": "Quick access", "Herramientas principales": "Main tools",
    "Gestionar módulos": "Manage modules",
    "Centro de moderación": "Moderation center",
    "Mis servidores de Discord": "My Discord servers",
    "Selecciona la comunidad que quieres gestionar": "Select the community you want to manage",
    "Conectar con Discord": "Connect with Discord",
    "Conectar Discord": "Connect Discord", "Iniciar sesión": "Log in",
    "Sistema preparado": "System ready",
    "Estado actual de tu servidor": "Current server status",
    "Servidores que puedes administrar": "Servers you can manage",
    "Módulos disponibles": "Available modules",
    "Nexus Gaming · Permanente": "Nexus Gaming · Lifetime",
    "API EN LÍNEA": "API ONLINE", "COMPROBANDO API": "CHECKING API",
    "GESTIÓN DEL SERVIDOR": "SERVER MANAGEMENT",
    "Gestión de": "Manage", "módulos": "modules",
    "Activa y configura los módulos disponibles para tu comunidad.": "Enable and configure the modules available for your community.",
    "Sin servidor": "No server", "Total de módulos": "Total modules",
    "Activados": "Enabled", "Módulos activos en este servidor": "Active modules on this server",
    "Módulos gratuitos": "Free modules", "Módulos exclusivos": "Exclusive modules",
    "Cargando módulos...": "Loading modules...",
    "Consultando la configuración del servidor.": "Loading server configuration.",
    "Disponibles sin suscripción.": "Available without a subscription.",
    "Módulos Premium": "Premium modules",
    "Requieren una suscripción NEXUS BOT PREMIUM.": "Require a NEXUS BOT PREMIUM subscription.",
    "Activado": "Enabled", "Desactivado": "Disabled",
    "Guardando...": "Saving...", "Desactivar": "Disable",
    "Activar": "Enable", "No hay módulos disponibles para mostrar.": "There are no modules to display.",
    "Idioma del servidor": "Server language",
    "Selecciona el idioma principal de esta comunidad.": "Select this community's primary language.",
    "Idioma": "Language",
    "Esta preferencia se guardará para el servidor seleccionado.": "This preference will be saved for the selected server.",
    "Zona horaria": "Time zone",
    "Configura la zona horaria utilizada por las funciones del servidor.": "Configure the time zone used by server features.",
    "Se utilizará para interpretar horarios, eventos y recordatorios.": "It will be used to interpret schedules, events and reminders.",
    "Guardar cambios": "Save changes",
    "Configuración general": "General settings",
    "Personaliza las preferencias de tu servidor de Discord.": "Customize your Discord server preferences.",
    "Cargando configuración...": "Loading settings...",
    "Consultando las preferencias guardadas del servidor.": "Loading saved server preferences.",
    "Premium": "Premium",
    "Consulta y selecciona los servidores de Discord que puedes administrar.": "View and select the Discord servers you can manage.",
    "Información sobre los planes y las ventajas de NEXUS BOT PREMIUM.": "Information about NEXUS BOT PREMIUM plans and benefits.",
    "El centro de moderación estará disponible aquí.": "The moderation center will be available here.",
    "Herramientas de gestión de usuarios de tu comunidad.": "User management tools for your community.",
    "Centro de ayuda y soporte de NEXUS CONTROL.": "NEXUS CONTROL help and support center.",
    "Esta sección estará disponible próximamente.": "This section will be available soon.",
    "Esta sección todavía está en desarrollo.": "This section is still under development.",
    "Selecciona un servidor": "Select a server",
    "Cambiar servidor": "Change server",
    "Inicia sesión con Discord": "Log in with Discord",
    "TUS SERVIDORES": "YOUR SERVERS",
    "No hay servidores disponibles.": "No servers available.",
    "NEXUS PREMIUM": "NEXUS PREMIUM",
    "Desbloquea todo el potencial de tu comunidad.": "Unlock your community's full potential.",
    "Descubrir Premium": "Discover Premium",
    "CONTROL PANEL": "CONTROL PANEL",
    "Buscar": "Search", "Notificaciones": "Notifications",
    "Buscar en NEXUS CONTROL": "Search NEXUS CONTROL", "Buscar secciones y módulos...": "Search sections and modules...", "Sección": "Section", "Módulo": "Module", "No se encontraron resultados.": "No results found.", "No tienes notificaciones nuevas": "You have no new notifications", "Cuando NEXUS CONTROL tenga avisos para tu cuenta o tus servidores, aparecerán aquí.": "When NEXUS CONTROL has alerts for your account or servers, they will appear here.", "Centro de notificaciones en preparación": "Notification center coming soon", "Cerrar búsqueda": "Close search", "Cerrar notificaciones": "Close notifications",
    "Cerrar sesión": "Log out", "Comprobando...": "Checking...",
    "Backend conectado correctamente": "Backend connected successfully",
    "Backend desconectado": "Backend disconnected",
    "API no disponible": "API unavailable",
    "El bot todavía no está registrado en este servidor.": "The bot is not registered on this server yet.",
    "No se pudieron cargar los módulos.": "Could not load modules.",
    "No se pudo modificar el módulo.": "Could not update the module.",
    "Este módulo requiere una suscripción NEXUS BOT PREMIUM.": "This module requires a NEXUS BOT PREMIUM subscription.",
    "Inicia sesión y selecciona un servidor para consultar sus módulos.": "Log in and select a server to view its modules.",
    "Inicia sesión y selecciona un servidor para consultar su configuración.": "Log in and select a server to view its settings.",
    "No se pudo cargar la configuración.": "Could not load settings.",
    "No se pudo guardar la configuración.": "Could not save settings.",
    "Configuración actualizada correctamente.": "Settings updated successfully."
  },
  fr: {
    "GENERAL": "GÉNÉRAL", "GESTIÓN": "GESTION", "SISTEMA": "SYSTÈME",
    "CENTRO DE CONTROL": "CENTRE DE CONTRÔLE",
    "Dashboard": "Tableau de bord", "Mis servidores": "Mes serveurs",
    "Módulos": "Modules", "Moderación": "Modération",
    "Configuración": "Paramètres", "Usuarios": "Utilisateurs",
    "Soporte": "Assistance", "Bienvenido a": "Bienvenue sur",
    "Resumen general": "Vue d'ensemble", "Últimos 30 días": "30 derniers jours",
    "Servidores": "Serveurs", "Estado de la API": "État de l'API",
    "Suscripción": "Abonnement", "Comprobando": "Vérification",
    "Conectada": "Connectée", "Desconectada": "Déconnectée",
    "Actividad del sistema": "Activité du système",
    "Estado de los componentes": "État des composants",
    "Base de datos": "Base de données", "Configurada": "Configurée",
    "Autenticación Discord": "Authentification Discord",
    "Pendiente": "En attente", "Backend NEXUS CONTROL": "Backend NEXUS CONTROL",
    "Conectado": "Connecté", "Desconectado": "Déconnecté",
    "Cuenta Discord": "Compte Discord", "Autenticada": "Authentifiée",
    "Accesos rápidos": "Accès rapides", "Herramientas principales": "Outils principaux",
    "Gestionar módulos": "Gérer les modules",
    "Centro de moderación": "Centre de modération",
    "Mis servidores de Discord": "Mes serveurs Discord",
    "Selecciona la comunidad que quieres gestionar": "Sélectionnez la communauté à gérer",
    "Conectar con Discord": "Se connecter avec Discord",
    "Conectar Discord": "Connecter Discord", "Iniciar sesión": "Se connecter",
    "Sistema preparado": "Système prêt", "Estado actual de tu servidor": "État actuel du serveur",
    "Servidores que puedes administrar": "Serveurs que vous pouvez administrer",
    "Módulos disponibles": "Modules disponibles",
    "Nexus Gaming · Permanente": "Nexus Gaming · À vie",
    "API EN LÍNEA": "API EN LIGNE", "COMPROBANDO API": "VÉRIFICATION DE L'API",
    "GESTIÓN DEL SERVIDOR": "GESTION DU SERVEUR",
    "Gestión de": "Gestion des", "módulos": "modules",
    "Activa y configura los módulos disponibles para tu comunidad.": "Activez et configurez les modules disponibles pour votre communauté.",
    "Sin servidor": "Aucun serveur", "Total de módulos": "Nombre total de modules",
    "Activados": "Activés", "Módulos activos en este servidor": "Modules actifs sur ce serveur",
    "Módulos gratuitos": "Modules gratuits", "Módulos exclusivos": "Modules exclusifs",
    "Cargando módulos...": "Chargement des modules...",
    "Consultando la configuración del servidor.": "Consultation de la configuration du serveur.",
    "Disponibles sin suscripción.": "Disponibles sans abonnement.",
    "Módulos Premium": "Modules Premium",
    "Requieren una suscripción NEXUS BOT PREMIUM.": "Nécessitent un abonnement NEXUS BOT PREMIUM.",
    "Activado": "Activé", "Desactivado": "Désactivé",
    "Guardando...": "Enregistrement...", "Desactivar": "Désactiver",
    "Activar": "Activer", "No hay módulos disponibles para mostrar.": "Aucun module à afficher.",
    "Idioma del servidor": "Langue du serveur",
    "Selecciona el idioma principal de esta comunidad.": "Sélectionnez la langue principale de cette communauté.",
    "Idioma": "Langue",
    "Esta preferencia se guardará para el servidor seleccionado.": "Cette préférence sera enregistrée pour le serveur sélectionné.",
    "Zona horaria": "Fuseau horaire",
    "Configura la zona horaria utilizada por las funciones del servidor.": "Configurez le fuseau horaire utilisé par les fonctions du serveur.",
    "Se utilizará para interpretar horarios, eventos y recordatorios.": "Il sera utilisé pour interpréter les horaires, événements et rappels.",
    "Guardar cambios": "Enregistrer les modifications",
    "Configuración general": "Paramètres généraux",
    "Personaliza las preferencias de tu servidor de Discord.": "Personnalisez les préférences de votre serveur Discord.",
    "Cargando configuración...": "Chargement des paramètres...",
    "Consultando las preferencias guardadas del servidor.": "Chargement des préférences enregistrées du serveur.",
    "Premium": "Premium", "Consulta y selecciona los servidores de Discord que puedes administrar.": "Consultez et sélectionnez les serveurs Discord que vous pouvez administrer.",
    "Información sobre los planes y las ventajas de NEXUS BOT PREMIUM.": "Informations sur les offres et avantages de NEXUS BOT PREMIUM.",
    "El centro de moderación estará disponible aquí.": "Le centre de modération sera disponible ici.",
    "Herramientas de gestión de usuarios de tu comunidad.": "Outils de gestion des utilisateurs de votre communauté.",
    "Centro de ayuda y soporte de NEXUS CONTROL.": "Centre d'aide et d'assistance NEXUS CONTROL.",
    "Esta sección estará disponible próximamente.": "Cette section sera bientôt disponible.",
    "Esta sección todavía está en desarrollo.": "Cette section est encore en développement.",
    "Selecciona un servidor": "Sélectionnez un serveur",
    "Cambiar servidor": "Changer de serveur",
    "Inicia sesión con Discord": "Connectez-vous avec Discord",
    "TUS SERVIDORES": "VOS SERVEURS",
    "No hay servidores disponibles.": "Aucun serveur disponible.",
    "NEXUS PREMIUM": "NEXUS PREMIUM",
    "Desbloquea todo el potencial de tu comunidad.": "Libérez tout le potentiel de votre communauté.",
    "Descubrir Premium": "Découvrir Premium",
    "CONTROL PANEL": "PANNEAU DE CONTRÔLE",
    "Buscar": "Rechercher", "Notificaciones": "Notifications",
    "Buscar en NEXUS CONTROL": "Rechercher dans NEXUS CONTROL", "Buscar secciones y módulos...": "Rechercher des sections et modules...", "Sección": "Section", "Módulo": "Module", "No se encontraron resultados.": "Aucun résultat trouvé.", "No tienes notificaciones nuevas": "Aucune nouvelle notification", "Cuando NEXUS CONTROL tenga avisos para tu cuenta o tus servidores, aparecerán aquí.": "Les alertes de votre compte ou de vos serveurs apparaîtront ici.", "Centro de notificaciones en preparación": "Centre de notifications en préparation", "Cerrar búsqueda": "Fermer la recherche", "Cerrar notificaciones": "Fermer les notifications",
    "Cerrar sesión": "Se déconnecter", "Comprobando...": "Vérification...",
    "Backend conectado correctamente": "Backend connecté avec succès",
    "Backend desconectado": "Backend déconnecté", "API no disponible": "API indisponible",
    "El bot todavía no está registrado en este servidor.": "Le bot n'est pas encore enregistré sur ce serveur.",
    "No se pudieron cargar los módulos.": "Impossible de charger les modules.",
    "No se pudo modificar el módulo.": "Impossible de modifier le module.",
    "Este módulo requiere una suscripción NEXUS BOT PREMIUM.": "Ce module nécessite un abonnement NEXUS BOT PREMIUM.",
    "Inicia sesión y selecciona un servidor para consultar sus módulos.": "Connectez-vous et sélectionnez un serveur pour afficher ses modules.",
    "Inicia sesión y selecciona un servidor para consultar su configuración.": "Connectez-vous et sélectionnez un serveur pour afficher ses paramètres.",
    "No se pudo cargar la configuración.": "Impossible de charger les paramètres.",
    "No se pudo guardar la configuración.": "Impossible d'enregistrer les paramètres.",
    "Configuración actualizada correctamente.": "Paramètres mis à jour avec succès."
  },
  de: {
    "GENERAL": "ALLGEMEIN", "GESTIÓN": "VERWALTUNG", "SISTEMA": "SYSTEM",
    "CENTRO DE CONTROL": "KONTROLLZENTRUM",
    "Dashboard": "Dashboard", "Mis servidores": "Meine Server",
    "Módulos": "Module", "Moderación": "Moderation",
    "Configuración": "Einstellungen", "Usuarios": "Benutzer",
    "Soporte": "Support", "Bienvenido a": "Willkommen bei",
    "Resumen general": "Übersicht", "Últimos 30 días": "Letzte 30 Tage",
    "Servidores": "Server", "Estado de la API": "API-Status",
    "Suscripción": "Abonnement", "Comprobando": "Wird geprüft",
    "Conectada": "Verbunden", "Desconectada": "Getrennt",
    "Actividad del sistema": "Systemaktivität",
    "Estado de los componentes": "Komponentenstatus",
    "Base de datos": "Datenbank", "Configurada": "Konfiguriert",
    "Autenticación Discord": "Discord-Authentifizierung",
    "Pendiente": "Ausstehend", "Backend NEXUS CONTROL": "NEXUS CONTROL Backend",
    "Conectado": "Verbunden", "Desconectado": "Getrennt",
    "Cuenta Discord": "Discord-Konto", "Autenticada": "Authentifiziert",
    "Accesos rápidos": "Schnellzugriff", "Herramientas principales": "Hauptwerkzeuge",
    "Gestionar módulos": "Module verwalten",
    "Centro de moderación": "Moderationszentrum",
    "Mis servidores de Discord": "Meine Discord-Server",
    "Selecciona la comunidad que quieres gestionar": "Wähle die Community aus, die du verwalten möchtest",
    "Conectar con Discord": "Mit Discord verbinden",
    "Conectar Discord": "Discord verbinden", "Iniciar sesión": "Anmelden",
    "Sistema preparado": "System bereit", "Estado actual de tu servidor": "Aktueller Serverstatus",
    "Servidores que puedes administrar": "Server, die du verwalten kannst",
    "Módulos disponibles": "Verfügbare Module",
    "Nexus Gaming · Permanente": "Nexus Gaming · Dauerhaft",
    "API EN LÍNEA": "API ONLINE", "COMPROBANDO API": "API WIRD GEPRÜFT",
    "GESTIÓN DEL SERVIDOR": "SERVERVERWALTUNG",
    "Gestión de": "Verwaltung der", "módulos": "Module",
    "Activa y configura los módulos disponibles para tu comunidad.": "Aktiviere und konfiguriere die verfügbaren Module für deine Community.",
    "Sin servidor": "Kein Server", "Total de módulos": "Module insgesamt",
    "Activados": "Aktiviert", "Módulos activos en este servidor": "Aktive Module auf diesem Server",
    "Módulos gratuitos": "Kostenlose Module", "Módulos exclusivos": "Exklusive Module",
    "Cargando módulos...": "Module werden geladen...",
    "Consultando la configuración del servidor.": "Serverkonfiguration wird abgerufen.",
    "Disponibles sin suscripción.": "Ohne Abonnement verfügbar.",
    "Módulos Premium": "Premium-Module",
    "Requieren una suscripción NEXUS BOT PREMIUM.": "Erfordern ein NEXUS BOT PREMIUM-Abonnement.",
    "Activado": "Aktiviert", "Desactivado": "Deaktiviert",
    "Guardando...": "Speichern...", "Desactivar": "Deaktivieren",
    "Activar": "Aktivieren", "No hay módulos disponibles para mostrar.": "Keine Module verfügbar.",
    "Idioma del servidor": "Serversprache",
    "Selecciona el idioma principal de esta comunidad.": "Wähle die Hauptsprache dieser Community.",
    "Idioma": "Sprache",
    "Esta preferencia se guardará para el servidor seleccionado.": "Diese Einstellung wird für den ausgewählten Server gespeichert.",
    "Zona horaria": "Zeitzone",
    "Configura la zona horaria utilizada por las funciones del servidor.": "Konfiguriere die Zeitzone für die Serverfunktionen.",
    "Se utilizará para interpretar horarios, eventos y recordatorios.": "Sie wird für Zeitpläne, Ereignisse und Erinnerungen verwendet.",
    "Guardar cambios": "Änderungen speichern",
    "Configuración general": "Allgemeine Einstellungen",
    "Personaliza las preferencias de tu servidor de Discord.": "Passe die Einstellungen deines Discord-Servers an.",
    "Cargando configuración...": "Einstellungen werden geladen...",
    "Consultando las preferencias guardadas del servidor.": "Gespeicherte Servereinstellungen werden abgerufen.",
    "Premium": "Premium", "Consulta y selecciona los servidores de Discord que puedes administrar.": "Sieh dir die Discord-Server an, die du verwalten kannst.",
    "Información sobre los planes y las ventajas de NEXUS BOT PREMIUM.": "Informationen zu NEXUS BOT PREMIUM-Tarifen und Vorteilen.",
    "El centro de moderación estará disponible aquí.": "Das Moderationszentrum wird hier verfügbar sein.",
    "Herramientas de gestión de usuarios de tu comunidad.": "Werkzeuge zur Benutzerverwaltung deiner Community.",
    "Centro de ayuda y soporte de NEXUS CONTROL.": "NEXUS CONTROL Hilfe- und Supportcenter.",
    "Esta sección estará disponible próximamente.": "Dieser Bereich wird bald verfügbar sein.",
    "Esta sección todavía está en desarrollo.": "Dieser Bereich befindet sich noch in Entwicklung.",
    "Selecciona un servidor": "Server auswählen",
    "Cambiar servidor": "Server wechseln",
    "Inicia sesión con Discord": "Mit Discord anmelden",
    "TUS SERVIDORES": "DEINE SERVER",
    "No hay servidores disponibles.": "Keine Server verfügbar.",
    "NEXUS PREMIUM": "NEXUS PREMIUM",
    "Desbloquea todo el potencial de tu comunidad.": "Schalte das volle Potenzial deiner Community frei.",
    "Descubrir Premium": "Premium entdecken",
    "CONTROL PANEL": "KONTROLLPANEL",
    "Buscar": "Suchen", "Notificaciones": "Benachrichtigungen",
    "Buscar en NEXUS CONTROL": "NEXUS CONTROL durchsuchen", "Buscar secciones y módulos...": "Bereiche und Module suchen...", "Sección": "Bereich", "Módulo": "Modul", "No se encontraron resultados.": "Keine Ergebnisse gefunden.", "No tienes notificaciones nuevas": "Du hast keine neuen Benachrichtigungen", "Cuando NEXUS CONTROL tenga avisos para tu cuenta o tus servidores, aparecerán aquí.": "Hinweise zu deinem Konto oder deinen Servern erscheinen hier.", "Centro de notificaciones en preparación": "Benachrichtigungscenter in Vorbereitung", "Cerrar búsqueda": "Suche schließen", "Cerrar notificaciones": "Benachrichtigungen schließen",
    "Cerrar sesión": "Abmelden", "Comprobando...": "Wird geprüft...",
    "Backend conectado correctamente": "Backend erfolgreich verbunden",
    "Backend desconectado": "Backend getrennt", "API no disponible": "API nicht verfügbar",
    "El bot todavía no está registrado en este servidor.": "Der Bot ist auf diesem Server noch nicht registriert.",
    "No se pudieron cargar los módulos.": "Module konnten nicht geladen werden.",
    "No se pudo modificar el módulo.": "Modul konnte nicht geändert werden.",
    "Este módulo requiere una suscripción NEXUS BOT PREMIUM.": "Dieses Modul erfordert ein NEXUS BOT PREMIUM-Abonnement.",
    "Inicia sesión y selecciona un servidor para consultar sus módulos.": "Melde dich an und wähle einen Server, um seine Module anzuzeigen.",
    "Inicia sesión y selecciona un servidor para consultar su configuración.": "Melde dich an und wähle einen Server, um seine Einstellungen anzuzeigen.",
    "No se pudo cargar la configuración.": "Einstellungen konnten nicht geladen werden.",
    "No se pudo guardar la configuración.": "Einstellungen konnten nicht gespeichert werden.",
    "Configuración actualizada correctamente.": "Einstellungen erfolgreich aktualisiert."
  },
  it: {
    "GENERAL": "GENERALE", "GESTIÓN": "GESTIONE", "SISTEMA": "SISTEMA",
    "CENTRO DE CONTROL": "CENTRO DI CONTROLLO",
    "Dashboard": "Dashboard", "Mis servidores": "I miei server",
    "Módulos": "Moduli", "Moderación": "Moderazione",
    "Configuración": "Impostazioni", "Usuarios": "Utenti",
    "Soporte": "Supporto", "Bienvenido a": "Benvenuto su",
    "Resumen general": "Riepilogo generale", "Últimos 30 días": "Ultimi 30 giorni",
    "Servidores": "Server", "Estado de la API": "Stato API",
    "Suscripción": "Abbonamento", "Comprobando": "Verifica in corso",
    "Conectada": "Connessa", "Desconectada": "Disconnessa",
    "Actividad del sistema": "Attività del sistema",
    "Estado de los componentes": "Stato dei componenti",
    "Base de datos": "Database", "Configurada": "Configurato",
    "Autenticación Discord": "Autenticazione Discord",
    "Pendiente": "In sospeso", "Backend NEXUS CONTROL": "Backend NEXUS CONTROL",
    "Conectado": "Connesso", "Desconectado": "Disconnesso",
    "Cuenta Discord": "Account Discord", "Autenticada": "Autenticato",
    "Accesos rápidos": "Accessi rapidi", "Herramientas principales": "Strumenti principali",
    "Gestionar módulos": "Gestisci moduli",
    "Centro de moderación": "Centro di moderazione",
    "Mis servidores de Discord": "I miei server Discord",
    "Selecciona la comunidad que quieres gestionar": "Seleziona la community da gestire",
    "Conectar con Discord": "Connetti con Discord",
    "Conectar Discord": "Connetti Discord", "Iniciar sesión": "Accedi",
    "Sistema preparado": "Sistema pronto", "Estado actual de tu servidor": "Stato attuale del server",
    "Servidores que puedes administrar": "Server che puoi amministrare",
    "Módulos disponibles": "Moduli disponibili",
    "Nexus Gaming · Permanente": "Nexus Gaming · Permanente",
    "API EN LÍNEA": "API ONLINE", "COMPROBANDO API": "VERIFICA API",
    "GESTIÓN DEL SERVIDOR": "GESTIONE SERVER",
    "Gestión de": "Gestione dei", "módulos": "moduli",
    "Activa y configura los módulos disponibles para tu comunidad.": "Attiva e configura i moduli disponibili per la tua community.",
    "Sin servidor": "Nessun server", "Total de módulos": "Moduli totali",
    "Activados": "Attivati", "Módulos activos en este servidor": "Moduli attivi su questo server",
    "Módulos gratuitos": "Moduli gratuiti", "Módulos exclusivos": "Moduli esclusivi",
    "Cargando módulos...": "Caricamento moduli...",
    "Consultando la configuración del servidor.": "Caricamento della configurazione del server.",
    "Disponibles sin suscripción.": "Disponibili senza abbonamento.",
    "Módulos Premium": "Moduli Premium",
    "Requieren una suscripción NEXUS BOT PREMIUM.": "Richiedono un abbonamento NEXUS BOT PREMIUM.",
    "Activado": "Attivato", "Desactivado": "Disattivato",
    "Guardando...": "Salvataggio...", "Desactivar": "Disattiva",
    "Activar": "Attiva", "No hay módulos disponibles para mostrar.": "Nessun modulo da mostrare.",
    "Idioma del servidor": "Lingua del server",
    "Selecciona el idioma principal de esta comunidad.": "Seleziona la lingua principale di questa community.",
    "Idioma": "Lingua",
    "Esta preferencia se guardará para el servidor seleccionado.": "Questa preferenza verrà salvata per il server selezionato.",
    "Zona horaria": "Fuso orario",
    "Configura la zona horaria utilizada por las funciones del servidor.": "Configura il fuso orario utilizzato dalle funzioni del server.",
    "Se utilizará para interpretar horarios, eventos y recordatorios.": "Verrà utilizzato per interpretare orari, eventi e promemoria.",
    "Guardar cambios": "Salva modifiche",
    "Configuración general": "Impostazioni generali",
    "Personaliza las preferencias de tu servidor de Discord.": "Personalizza le preferenze del tuo server Discord.",
    "Cargando configuración...": "Caricamento impostazioni...",
    "Consultando las preferencias guardadas del servidor.": "Caricamento delle preferenze salvate del server.",
    "Premium": "Premium", "Consulta y selecciona los servidores de Discord que puedes administrar.": "Consulta e seleziona i server Discord che puoi amministrare.",
    "Información sobre los planes y las ventajas de NEXUS BOT PREMIUM.": "Informazioni sui piani e sui vantaggi di NEXUS BOT PREMIUM.",
    "El centro de moderación estará disponible aquí.": "Il centro di moderazione sarà disponibile qui.",
    "Herramientas de gestión de usuarios de tu comunidad.": "Strumenti di gestione degli utenti della tua community.",
    "Centro de ayuda y soporte de NEXUS CONTROL.": "Centro assistenza e supporto NEXUS CONTROL.",
    "Esta sección estará disponible próximamente.": "Questa sezione sarà disponibile prossimamente.",
    "Esta sección todavía está en desarrollo.": "Questa sezione è ancora in fase di sviluppo.",
    "Selecciona un servidor": "Seleziona un server",
    "Cambiar servidor": "Cambia server",
    "Inicia sesión con Discord": "Accedi con Discord",
    "TUS SERVIDORES": "I TUOI SERVER",
    "No hay servidores disponibles.": "Nessun server disponibile.",
    "NEXUS PREMIUM": "NEXUS PREMIUM",
    "Desbloquea todo el potencial de tu comunidad.": "Sblocca tutto il potenziale della tua community.",
    "Descubrir Premium": "Scopri Premium",
    "CONTROL PANEL": "PANNELLO DI CONTROLLO",
    "Buscar": "Cerca", "Notificaciones": "Notifiche",
    "Buscar en NEXUS CONTROL": "Cerca in NEXUS CONTROL", "Buscar secciones y módulos...": "Cerca sezioni e moduli...", "Sección": "Sezione", "Módulo": "Modulo", "No se encontraron resultados.": "Nessun risultato trovato.", "No tienes notificaciones nuevas": "Non hai nuove notifiche", "Cuando NEXUS CONTROL tenga avisos para tu cuenta o tus servidores, aparecerán aquí.": "Gli avvisi per il tuo account o i tuoi server appariranno qui.", "Centro de notificaciones en preparación": "Centro notifiche in preparazione", "Cerrar búsqueda": "Chiudi ricerca", "Cerrar notificaciones": "Chiudi notifiche",
    "Cerrar sesión": "Esci", "Comprobando...": "Verifica in corso...",
    "Backend conectado correctamente": "Backend connesso correttamente",
    "Backend desconectado": "Backend disconnesso", "API no disponible": "API non disponibile",
    "El bot todavía no está registrado en este servidor.": "Il bot non è ancora registrato su questo server.",
    "No se pudieron cargar los módulos.": "Impossibile caricare i moduli.",
    "No se pudo modificar el módulo.": "Impossibile modificare il modulo.",
    "Este módulo requiere una suscripción NEXUS BOT PREMIUM.": "Questo modulo richiede un abbonamento NEXUS BOT PREMIUM.",
    "Inicia sesión y selecciona un servidor para consultar sus módulos.": "Accedi e seleziona un server per visualizzare i suoi moduli.",
    "Inicia sesión y selecciona un servidor para consultar su configuración.": "Accedi e seleziona un server per visualizzare le sue impostazioni.",
    "No se pudo cargar la configuración.": "Impossibile caricare le impostazioni.",
    "No se pudo guardar la configuración.": "Impossibile salvare le impostazioni.",
    "Configuración actualizada correctamente.": "Impostazioni aggiornate correttamente."
  },
  pt: {
    "GENERAL": "GERAL", "GESTIÓN": "GESTÃO", "SISTEMA": "SISTEMA",
    "CENTRO DE CONTROL": "CENTRO DE CONTROLO",
    "Dashboard": "Painel", "Mis servidores": "Os meus servidores",
    "Módulos": "Módulos", "Moderación": "Moderação",
    "Configuración": "Definições", "Usuarios": "Utilizadores",
    "Soporte": "Suporte", "Bienvenido a": "Bem-vindo ao",
    "Resumen general": "Resumo geral", "Últimos 30 días": "Últimos 30 dias",
    "Servidores": "Servidores", "Estado de la API": "Estado da API",
    "Suscripción": "Subscrição", "Comprobando": "A verificar",
    "Conectada": "Ligada", "Desconectada": "Desligada",
    "Actividad del sistema": "Atividade do sistema",
    "Estado de los componentes": "Estado dos componentes",
    "Base de datos": "Base de dados", "Configurada": "Configurada",
    "Autenticación Discord": "Autenticação Discord",
    "Pendiente": "Pendente", "Backend NEXUS CONTROL": "Backend NEXUS CONTROL",
    "Conectado": "Ligado", "Desconectado": "Desligado",
    "Cuenta Discord": "Conta Discord", "Autenticada": "Autenticada",
    "Accesos rápidos": "Acessos rápidos", "Herramientas principales": "Ferramentas principais",
    "Gestionar módulos": "Gerir módulos",
    "Centro de moderación": "Centro de moderação",
    "Mis servidores de Discord": "Os meus servidores Discord",
    "Selecciona la comunidad que quieres gestionar": "Seleciona a comunidade que pretendes gerir",
    "Conectar con Discord": "Ligar ao Discord",
    "Conectar Discord": "Ligar Discord", "Iniciar sesión": "Iniciar sessão",
    "Sistema preparado": "Sistema preparado", "Estado actual de tu servidor": "Estado atual do teu servidor",
    "Servidores que puedes administrar": "Servidores que podes administrar",
    "Módulos disponibles": "Módulos disponíveis",
    "Nexus Gaming · Permanente": "Nexus Gaming · Permanente",
    "API EN LÍNEA": "API ONLINE", "COMPROBANDO API": "A VERIFICAR API",
    "GESTIÓN DEL SERVIDOR": "GESTÃO DO SERVIDOR",
    "Gestión de": "Gestão de", "módulos": "módulos",
    "Activa y configura los módulos disponibles para tu comunidad.": "Ativa e configura os módulos disponíveis para a tua comunidade.",
    "Sin servidor": "Sem servidor", "Total de módulos": "Total de módulos",
    "Activados": "Ativados", "Módulos activos en este servidor": "Módulos ativos neste servidor",
    "Módulos gratuitos": "Módulos gratuitos", "Módulos exclusivos": "Módulos exclusivos",
    "Cargando módulos...": "A carregar módulos...",
    "Consultando la configuración del servidor.": "A consultar a configuração do servidor.",
    "Disponibles sin suscripción.": "Disponíveis sem subscrição.",
    "Módulos Premium": "Módulos Premium",
    "Requieren una suscripción NEXUS BOT PREMIUM.": "Requerem uma subscrição NEXUS BOT PREMIUM.",
    "Activado": "Ativado", "Desactivado": "Desativado",
    "Guardando...": "A guardar...", "Desactivar": "Desativar",
    "Activar": "Ativar", "No hay módulos disponibles para mostrar.": "Não existem módulos para mostrar.",
    "Idioma del servidor": "Idioma do servidor",
    "Selecciona el idioma principal de esta comunidad.": "Seleciona o idioma principal desta comunidade.",
    "Idioma": "Idioma",
    "Esta preferencia se guardará para el servidor seleccionado.": "Esta preferência será guardada para o servidor selecionado.",
    "Zona horaria": "Fuso horário",
    "Configura la zona horaria utilizada por las funciones del servidor.": "Configura o fuso horário utilizado pelas funções do servidor.",
    "Se utilizará para interpretar horarios, eventos y recordatorios.": "Será utilizado para interpretar horários, eventos e lembretes.",
    "Guardar cambios": "Guardar alterações",
    "Configuración general": "Definições gerais",
    "Personaliza las preferencias de tu servidor de Discord.": "Personaliza as preferências do teu servidor Discord.",
    "Cargando configuración...": "A carregar definições...",
    "Consultando las preferencias guardadas del servidor.": "A consultar as preferências guardadas do servidor.",
    "Premium": "Premium", "Consulta y selecciona los servidores de Discord que puedes administrar.": "Consulta e seleciona os servidores Discord que podes administrar.",
    "Información sobre los planes y las ventajas de NEXUS BOT PREMIUM.": "Informações sobre os planos e as vantagens do NEXUS BOT PREMIUM.",
    "El centro de moderación estará disponible aquí.": "O centro de moderação estará disponível aqui.",
    "Herramientas de gestión de usuarios de tu comunidad.": "Ferramentas de gestão de utilizadores da tua comunidade.",
    "Centro de ayuda y soporte de NEXUS CONTROL.": "Centro de ajuda e suporte do NEXUS CONTROL.",
    "Esta sección estará disponible próximamente.": "Esta secção estará disponível em breve.",
    "Esta sección todavía está en desarrollo.": "Esta secção ainda está em desenvolvimento.",
    "Selecciona un servidor": "Seleciona um servidor",
    "Cambiar servidor": "Mudar servidor",
    "Inicia sesión con Discord": "Inicia sessão com o Discord",
    "TUS SERVIDORES": "OS TEUS SERVIDORES",
    "No hay servidores disponibles.": "Não existem servidores disponíveis.",
    "NEXUS PREMIUM": "NEXUS PREMIUM",
    "Desbloquea todo el potencial de tu comunidad.": "Desbloqueia todo o potencial da tua comunidade.",
    "Descubrir Premium": "Descobrir Premium",
    "CONTROL PANEL": "PAINEL DE CONTROLO",
    "Buscar": "Pesquisar", "Notificaciones": "Notificações",
    "Buscar en NEXUS CONTROL": "Pesquisar no NEXUS CONTROL", "Buscar secciones y módulos...": "Pesquisar secções e módulos...", "Sección": "Secção", "Módulo": "Módulo", "No se encontraron resultados.": "Não foram encontrados resultados.", "No tienes notificaciones nuevas": "Não tens notificações novas", "Cuando NEXUS CONTROL tenga avisos para tu cuenta o tus servidores, aparecerán aquí.": "Os avisos da tua conta ou dos teus servidores aparecerão aqui.", "Centro de notificaciones en preparación": "Centro de notificações em preparação", "Cerrar búsqueda": "Fechar pesquisa", "Cerrar notificaciones": "Fechar notificações",
    "Cerrar sesión": "Terminar sessão", "Comprobando...": "A verificar...",
    "Backend conectado correctamente": "Backend ligado corretamente",
    "Backend desconectado": "Backend desligado", "API no disponible": "API indisponível",
    "El bot todavía no está registrado en este servidor.": "O bot ainda não está registado neste servidor.",
    "No se pudieron cargar los módulos.": "Não foi possível carregar os módulos.",
    "No se pudo modificar el módulo.": "Não foi possível alterar o módulo.",
    "Este módulo requiere una suscripción NEXUS BOT PREMIUM.": "Este módulo requer uma subscrição NEXUS BOT PREMIUM.",
    "Inicia sesión y selecciona un servidor para consultar sus módulos.": "Inicia sessão e seleciona um servidor para consultar os seus módulos.",
    "Inicia sesión y selecciona un servidor para consultar su configuración.": "Inicia sessão e seleciona um servidor para consultar as suas definições.",
    "No se pudo cargar la configuración.": "Não foi possível carregar as definições.",
    "No se pudo guardar la configuración.": "Não foi possível guardar as definições.",
    "Configuración actualizada correctamente.": "Definições atualizadas com sucesso."
  }
};

const moduleTranslations = {
  en: {
    "Logros y desafíos": "Achievements and challenges",
    "Afiliaciones": "Affiliations",
    "Sistema AFK": "AFK system",
    "Alianzas": "Alliances",
    "Postulaciones": "Applications",
    "Auditoría": "Audit",
    "Automatizaciones": "Automations",
    "Backups": "Backups",
    "Cumpleaños": "Birthdays",
    "Calendario y eventos": "Calendar and events",
    "Comunidad": "Community",
    "Confesiones": "Confessions",
    "Comandos personalizados": "Custom commands",
    "Diagnóstico": "Diagnostics",
    "Economía": "Economy",
    "Sorteos": "Giveaways",
    "Invitaciones y vanity": "Invites and vanity",
    "Niveles, XP y rachas": "Levels, XP and streaks",
    "Minijuegos": "Mini-games",
    "Moderación y seguridad": "Moderation and security",
    "Música": "Music",
    "Notificaciones externas": "External notifications",
    "Onboarding": "Onboarding",
    "Socios": "Partners",
    "Encuestas": "Polls",
    "Perfiles y reputación": "Profiles and reputation",
    "Radio FM": "FM Radio",
    "Recordatorios": "Reminders",
    "Publicaciones programadas": "Scheduled posts",
    "Estadísticas del staff": "Staff statistics",
    "Sugerencias": "Suggestions",
    "Roles temporales": "Temporary roles",
    "Salas de voz temporales": "Temporary voice channels",
    "Tickets": "Tickets",
    "Torneos": "Tournaments",
    "Traducción": "Translation",
    "Reportes": "Reports",
    "Verificación": "Verification",
    "Panel web": "Web panel"
  },
  fr: {
    "Logros y desafíos": "Succès et défis",
    "Afiliaciones": "Affiliations", "Sistema AFK": "Système AFK",
    "Alianzas": "Alliances", "Postulaciones": "Candidatures",
    "Auditoría": "Audit", "Automatizaciones": "Automatisations",
    "Backups": "Sauvegardes", "Cumpleaños": "Anniversaires",
    "Calendario y eventos": "Calendrier et événements",
    "Comunidad": "Communauté", "Confesiones": "Confessions",
    "Comandos personalizados": "Commandes personnalisées",
    "Diagnóstico": "Diagnostic", "Economía": "Économie",
    "Sorteos": "Concours", "Invitaciones y vanity": "Invitations et vanity",
    "Niveles, XP y rachas": "Niveaux, XP et séries",
    "Minijuegos": "Mini-jeux", "Moderación y seguridad": "Modération et sécurité",
    "Música": "Musique", "Notificaciones externas": "Notifications externes",
    "Onboarding": "Accueil", "Socios": "Partenaires",
    "Encuestas": "Sondages", "Perfiles y reputación": "Profils et réputation",
    "Radio FM": "Radio FM", "Recordatorios": "Rappels",
    "Publicaciones programadas": "Publications programmées",
    "Estadísticas del staff": "Statistiques du staff",
    "Sugerencias": "Suggestions", "Roles temporales": "Rôles temporaires",
    "Salas de voz temporales": "Salons vocaux temporaires",
    "Tickets": "Tickets", "Torneos": "Tournois",
    "Traducción": "Traduction", "Reportes": "Rapports",
    "Verificación": "Vérification", "Panel web": "Panneau web"
  },
  de: {
    "Logros y desafíos": "Erfolge und Herausforderungen",
    "Afiliaciones": "Partnerschaften", "Sistema AFK": "AFK-System",
    "Alianzas": "Allianzen", "Postulaciones": "Bewerbungen",
    "Auditoría": "Prüfung", "Automatizaciones": "Automatisierungen",
    "Backups": "Sicherungen", "Cumpleaños": "Geburtstage",
    "Calendario y eventos": "Kalender und Veranstaltungen",
    "Comunidad": "Community", "Confesiones": "Geständnisse",
    "Comandos personalizados": "Benutzerdefinierte Befehle",
    "Diagnóstico": "Diagnose", "Economía": "Wirtschaft",
    "Sorteos": "Gewinnspiele", "Invitaciones y vanity": "Einladungen und Vanity",
    "Niveles, XP y rachas": "Level, XP und Serien",
    "Minijuegos": "Minispiele", "Moderación y seguridad": "Moderation und Sicherheit",
    "Música": "Musik", "Notificaciones externas": "Externe Benachrichtigungen",
    "Onboarding": "Onboarding", "Socios": "Partner",
    "Encuestas": "Umfragen", "Perfiles y reputación": "Profile und Reputation",
    "Radio FM": "FM-Radio", "Recordatorios": "Erinnerungen",
    "Publicaciones programadas": "Geplante Beiträge",
    "Estadísticas del staff": "Teamstatistiken",
    "Sugerencias": "Vorschläge", "Roles temporales": "Temporäre Rollen",
    "Salas de voz temporales": "Temporäre Sprachkanäle",
    "Tickets": "Tickets", "Torneos": "Turniere",
    "Traducción": "Übersetzung", "Reportes": "Meldungen",
    "Verificación": "Verifizierung", "Panel web": "Webpanel"
  },
  it: {
    "Logros y desafíos": "Obiettivi e sfide",
    "Afiliaciones": "Affiliazioni", "Sistema AFK": "Sistema AFK",
    "Alianzas": "Alleanze", "Postulaciones": "Candidature",
    "Auditoría": "Audit", "Automatizaciones": "Automazioni",
    "Backups": "Backup", "Cumpleaños": "Compleanni",
    "Calendario y eventos": "Calendario ed eventi",
    "Comunidad": "Community", "Confesiones": "Confessioni",
    "Comandos personalizados": "Comandi personalizzati",
    "Diagnóstico": "Diagnostica", "Economía": "Economia",
    "Sorteos": "Giveaway", "Invitaciones y vanity": "Inviti e vanity",
    "Niveles, XP y rachas": "Livelli, XP e serie",
    "Minijuegos": "Minigiochi", "Moderación y seguridad": "Moderazione e sicurezza",
    "Música": "Musica", "Notificaciones externas": "Notifiche esterne",
    "Onboarding": "Onboarding", "Socios": "Partner",
    "Encuestas": "Sondaggi", "Perfiles y reputación": "Profili e reputazione",
    "Radio FM": "Radio FM", "Recordatorios": "Promemoria",
    "Publicaciones programadas": "Post programmati",
    "Estadísticas del staff": "Statistiche dello staff",
    "Sugerencias": "Suggerimenti", "Roles temporales": "Ruoli temporanei",
    "Salas de voz temporales": "Canali vocali temporanei",
    "Tickets": "Ticket", "Torneos": "Tornei",
    "Traducción": "Traduzione", "Reportes": "Segnalazioni",
    "Verificación": "Verifica", "Panel web": "Pannello web"
  },
  pt: {
    "Logros y desafíos": "Conquistas e desafios",
    "Afiliaciones": "Afiliações", "Sistema AFK": "Sistema AFK",
    "Alianzas": "Alianças", "Postulaciones": "Candidaturas",
    "Auditoría": "Auditoria", "Automatizaciones": "Automações",
    "Backups": "Cópias de segurança", "Cumpleaños": "Aniversários",
    "Calendario y eventos": "Calendário e eventos",
    "Comunidad": "Comunidade", "Confesiones": "Confissões",
    "Comandos personalizados": "Comandos personalizados",
    "Diagnóstico": "Diagnóstico", "Economía": "Economia",
    "Sorteos": "Passatempos", "Invitaciones y vanity": "Convites e vanity",
    "Niveles, XP y rachas": "Níveis, XP e sequências",
    "Minijuegos": "Minijogos", "Moderación y seguridad": "Moderação e segurança",
    "Música": "Música", "Notificaciones externas": "Notificações externas",
    "Onboarding": "Integração", "Socios": "Parceiros",
    "Encuestas": "Inquéritos", "Perfiles y reputación": "Perfis e reputação",
    "Radio FM": "Rádio FM", "Recordatorios": "Lembretes",
    "Publicaciones programadas": "Publicações agendadas",
    "Estadísticas del staff": "Estatísticas da equipa",
    "Sugerencias": "Sugestões", "Roles temporales": "Cargos temporários",
    "Salas de voz temporales": "Canais de voz temporários",
    "Tickets": "Tickets", "Torneos": "Torneios",
    "Traducción": "Tradução", "Reportes": "Denúncias",
    "Verificación": "Verificação", "Panel web": "Painel web"
  }
};


const extraTranslations = {
  en: {
    "Comprobando conexión...": "Checking connection...",
    "Completada": "Completed", "Pendiente": "Pending", "En proceso": "In progress",
    "Fallida": "Failed", "Cancelada": "Cancelled", "Registrada": "Recorded",
    "Desconocido": "Unknown", "Desconocida": "Unknown",
    "Advertencia": "Warning", "Expulsión": "Kick", "Baneo": "Ban", "Desbaneo": "Unban",
    "Sin resultado guardado": "No saved result", "Pendiente de evaluación": "Pending evaluation",
    "Sin regla configurada": "No rule configured", "Aplicada": "Applied",
    "No aplicada": "Not applied", "No ejecutada": "Not executed",
    "Usuario": "User", "Acción": "Action", "Motivo": "Reason", "Moderador": "Moderator",
    "Fecha": "Date", "Estado": "Status", "Sanción progresiva": "Progressive sanction",
    "Avisos acumulados": "Accumulated warnings", "Duración automática (minutos)": "Automatic duration (minutes)",
    "Resultado progresivo": "Progressive result", "No se pudo cargar la moderación.": "Could not load moderation.",
    "No se pudo cargar el historial.": "Could not load history.", "Error cargando moderación.": "Error loading moderation.",
    "No se pudo guardar.": "Could not save.", "El número de avisos debe ser al menos 1.": "The number of warnings must be at least 1.",
    "La duración debe estar entre 1 y 40320 minutos.": "The duration must be between 1 and 40320 minutes.",
    "No se pudo guardar la regla.": "Could not save the rule.",
    "Regla actualizada correctamente en PostgreSQL.": "Rule updated successfully in PostgreSQL.",
    "Regla creada correctamente en PostgreSQL.": "Rule created successfully in PostgreSQL.",
    "Error al guardar la regla.": "Error saving the rule.",
    "Introduce un ID de usuario de Discord válido (15–22 números). No se admite solo el nombre.": "Enter a valid Discord user ID (15–22 digits). A username alone is not accepted.",
    "Debes indicar el motivo de la sanción.": "You must provide a reason for the sanction.",
    "La duración del timeout debe estar entre 1 y 40320 minutos.": "The timeout duration must be between 1 and 40320 minutes.",
    "No se pudo registrar la solicitud de sanción.": "Could not register the sanction request.",
    "Solicitud registrada y pendiente de ejecución por NEXUS BOT.": "Request registered and pending execution by NEXUS BOT.",
    "Error al registrar la sanción.": "Error registering the sanction.",
    "No se pudo eliminar la regla.": "Could not delete the rule.",
    "No se pudo consultar la sesión": "Could not check the session",
    "NEXUS BOT está registrado y listo para configurarse.": "NEXUS BOT is registered and ready to be configured.",
    "Invita NEXUS BOT para empezar a gestionarlo.": "Invite NEXUS BOT to start managing it.",
    "No se pudo verificar el acceso de gestión.": "Could not verify management access.",
    "No se pudo comprobar el estado. Inténtalo de nuevo.": "Could not check the status. Try again.",
    "No se pudo conectar con NEXUS CONTROL.": "Could not connect to NEXUS CONTROL.",
    "Sistema preparado": "System ready", "Planes disponibles para cada comunidad": "Plans available for each community",
    "Servidores administrables": "Manageable servers", "Con permisos de gestión": "With management permissions",
    "NEXUS BOT instalado": "NEXUS BOT installed", "Listos para gestionar": "Ready to manage",
    "Pendientes de invitar": "Pending invitation", "Instalación necesaria": "Installation required",
    "Estado por verificar": "Status to be checked", "servidor disponible": "server available",
    "servidores disponibles": "servers available", "Volver al Dashboard": "Back to Dashboard",
    "No se encontraron servidores administrables": "No manageable servers found",
    "Comprueba que has iniciado sesión con la cuenta correcta y que tienes permisos de Administrador o Gestionar servidor.": "Make sure you are signed in with the correct account and have Administrator or Manage Server permissions.",
    "Comprobando la instalación de NEXUS BOT en tus servidores...": "Checking NEXUS BOT installation on your servers...",
    "Pendiente de comprobación.": "Pending check.", "Propietario": "Owner",
    "Permisos de gestión": "Management permissions", "Bot pendiente de invitar": "Bot invitation pending",
    "Sin acceso": "No access", "Estado no disponible": "Status unavailable",
    "Premium permanente": "Permanent Premium", "Seleccionado": "Selected",
    "Gestionar servidor": "Manage server", "Invitar NEXUS BOT": "Invite NEXUS BOT",
    "No disponible": "Unavailable",
    "Centro de moderación": "Moderation center",
    "Gestiona las acciones de moderación de tu comunidad.": "Manage moderation actions in your community.",
    "Sincronizando datos con PostgreSQL...": "Syncing data with PostgreSQL...",
    "Aplicar una sanción": "Apply a sanction",
    "Gestiona las medidas de moderación de los miembros de tu servidor.": "Manage moderation measures for your server members.",
    "Tipo de sanción": "Sanction type", "ID del usuario que se desea desbanear": "ID of the user to unban",
    "Usuario o ID de Discord": "Discord username or ID", "Introduce el usuario o ID de Discord": "Enter the Discord username or ID",
    "Duración del timeout": "Timeout duration", "1 minuto": "1 minute", "5 minutos": "5 minutes",
    "10 minutos": "10 minutes", "30 minutos": "30 minutes", "1 hora": "1 hour",
    "6 horas": "6 hours", "12 horas": "12 hours", "24 horas": "24 hours", "7 días": "7 days",
    "Aplicar sanciones progresivas": "Apply progressive sanctions",
    "Permite tener en cuenta las reglas progresivas configuradas para los avisos acumulados.": "Uses the progressive rules configured for accumulated warnings.",
    "Describe el motivo de la sanción...": "Describe the reason for the sanction...",
    "Vista previa de la acción": "Action preview",
    "Se registrará una advertencia para el usuario.": "A warning will be recorded for the user.",
    "El usuario será expulsado del servidor.": "The user will be kicked from the server.",
    "El usuario será baneado del servidor.": "The user will be banned from the server.",
    "Se retirará el baneo del usuario indicado.": "The ban will be lifted for the specified user.",
    "La solicitud se guardará en PostgreSQL como pendiente. NEXUS BOT deberá procesarla para ejecutar la acción en Discord.": "The request will be saved as pending in PostgreSQL. NEXUS BOT must process it to perform the action in Discord.",
    "Registrando solicitud...": "Registering request...", "Aplicar sanción": "Apply sanction",
    "Herramientas de moderación": "Moderation tools", "Historial de sanciones": "Sanction history",
    "Consulta las acciones realizadas.": "Review actions taken.",
    "Avisos de usuarios": "User warnings", "Revisa las advertencias acumuladas.": "Review accumulated warnings.",
    "Sanciones progresivas": "Progressive sanctions", "Configura las medidas automáticas.": "Configure automatic measures.",
    "Registros de moderación": "Moderation logs", "Consulta el registro de actividad.": "Review the activity log.",
    "Próximamente": "Coming soon", "Volver a moderación": "Back to moderation",
    "Aquí aparecerán las sanciones registradas en tu servidor.": "Sanctions recorded on your server will appear here.",
    "Buscar usuario, moderador o motivo...": "Search user, moderator or reason...",
    "Buscar usuario, moderador o motivo": "Search user, moderator or reason",
    "Filtrar por tipo de sanción": "Filter by sanction type",
    "Todas las sanciones": "All sanctions", "Advertencias": "Warnings", "Timeouts": "Timeouts",
    "Expulsiones": "Kicks", "Baneos": "Bans", "Desbaneos": "Unbans",
    "Fecha desde": "Date from", "Fecha hasta": "Date to", "Exportar CSV": "Export CSV",
    "Limpiar filtros": "Clear filters", "Sanción": "Sanction", "Sin motivo": "No reason",
    "Cargando historial...": "Loading history...", "Todavía no hay sanciones registradas.": "No sanctions have been recorded yet.",
    "Actualizar...": "Updating...", "Consulta las advertencias recibidas por los miembros de tu servidor.": "Review warnings received by your server members.",
    "Buscar por nombre o ID de usuario...": "Search by username or user ID...",
    "Total de avisos": "Total warnings", "Usuarios advertidos": "Warned users",
    "Cargando avisos...": "Loading warnings...", "Todavía no hay avisos registrados.": "No warnings have been recorded yet.",
    "Actualizar avisos...": "Updating warnings...", "Sistema de sanciones automáticas": "Automatic sanction system",
    "Configura las acciones según los avisos acumulados.": "Configure actions based on accumulated warnings.",
    "Sistema activado": "System enabled", "Sistema desactivado": "System disabled",
    "Acción": "Action", "Duración (minutos)": "Duration (minutes)", "Eliminar regla": "Delete rule",
    "Guardar regla": "Save rule", "+ Añadir regla": "+ Add rule",
    "Las reglas se guardan en PostgreSQL. Su ejecución automática depende de la integración del bot.": "Rules are saved in PostgreSQL. Their automatic execution depends on bot integration.",
    "Consulta las acciones realizadas por el equipo de moderación de tu servidor.": "Review actions taken by your server's moderation team.",
    "Registros actualizados.": "Records updated.", "Actualizar registros": "Refresh records",
    "Buscar usuario, moderador o motivo...": "Search user, moderator or reason...",
    "Todas las acciones": "All actions", "Total de registros": "Total records",
    "Expulsiones y baneos": "Kicks and bans", "Cargando registros...": "Loading records...",
    "Todavía no hay registros de moderación.": "No moderation records yet."
  },
  fr: {
    "Comprobando conexión...": "Vérification de la connexion...",
    "Completada": "Terminée", "Pendiente": "En attente", "En proceso": "En cours",
    "Fallida": "Échouée", "Cancelada": "Annulée", "Registrada": "Enregistrée",
    "Desconocido": "Inconnu", "Desconocida": "Inconnue",
    "Advertencia": "Avertissement", "Expulsión": "Expulsion", "Baneo": "Bannissement", "Desbaneo": "Débannissement",
    "Sin resultado guardado": "Aucun résultat enregistré", "Pendiente de evaluación": "En attente d'évaluation",
    "Sin regla configurada": "Aucune règle configurée", "Aplicada": "Appliquée",
    "No aplicada": "Non appliquée", "No ejecutada": "Non exécutée",
    "Usuario": "Utilisateur", "Acción": "Action", "Motivo": "Motif", "Moderador": "Modérateur",
    "Fecha": "Date", "Estado": "Statut", "Sanción progresiva": "Sanction progressive",
    "Avisos acumulados": "Avertissements cumulés", "Duración automática (minutos)": "Durée automatique (minutes)",
    "Resultado progresivo": "Résultat progressif", "No se pudo cargar la moderación.": "Impossible de charger la modération.",
    "No se pudo cargar el historial.": "Impossible de charger l'historique.", "Error cargando moderación.": "Erreur lors du chargement de la modération.",
    "No se pudo guardar.": "Impossible d'enregistrer.", "El número de avisos debe ser al menos 1.": "Le nombre d'avertissements doit être d'au moins 1.",
    "La duración debe estar entre 1 y 40320 minutos.": "La durée doit être comprise entre 1 et 40320 minutes.",
    "No se pudo guardar la regla.": "Impossible d'enregistrer la règle.",
    "Regla actualizada correctamente en PostgreSQL.": "Règle mise à jour dans PostgreSQL.",
    "Regla creada correctamente en PostgreSQL.": "Règle créée dans PostgreSQL.",
    "Error al guardar la regla.": "Erreur lors de l'enregistrement de la règle.",
    "Introduce un ID de usuario de Discord válido (15–22 números). No se admite solo el nombre.": "Saisissez un ID utilisateur Discord valide (15 à 22 chiffres). Le nom seul n'est pas accepté.",
    "Debes indicar el motivo de la sanción.": "Vous devez indiquer le motif de la sanction.",
    "La duración del timeout debe estar entre 1 y 40320 minutos.": "La durée du timeout doit être comprise entre 1 et 40320 minutes.",
    "No se pudo registrar la solicitud de sanción.": "Impossible d'enregistrer la demande de sanction.",
    "Solicitud registrada y pendiente de ejecución por NEXUS BOT.": "Demande enregistrée, en attente d'exécution par NEXUS BOT.",
    "Error al registrar la sanción.": "Erreur lors de l'enregistrement de la sanction.",
    "No se pudo eliminar la regla.": "Impossible de supprimer la règle.",
    "No se pudo consultar la sesión": "Impossible de vérifier la session",
    "NEXUS BOT está registrado y listo para configurarse.": "NEXUS BOT est enregistré et prêt à être configuré.",
    "Invita NEXUS BOT para empezar a gestionarlo.": "Invitez NEXUS BOT pour commencer à le gérer.",
    "No se pudo verificar el acceso de gestión.": "Impossible de vérifier l'accès de gestion.",
    "No se pudo comprobar el estado. Inténtalo de nuevo.": "Impossible de vérifier l'état. Réessayez.",
    "No se pudo conectar con NEXUS CONTROL.": "Impossible de se connecter à NEXUS CONTROL.",
    "Sistema preparado": "Système prêt", "Planes disponibles para cada comunidad": "Offres disponibles pour chaque communauté",
    "Servidores administrables": "Serveurs administrables", "Con permisos de gestión": "Avec les permissions de gestion",
    "NEXUS BOT instalado": "NEXUS BOT installé", "Listos para gestionar": "Prêts à gérer",
    "Pendientes de invitar": "En attente d'invitation", "Instalación necesaria": "Installation nécessaire",
    "Estado por verificar": "État à vérifier", "servidor disponible": "serveur disponible",
    "servidores disponibles": "serveurs disponibles", "Volver al Dashboard": "Retour au tableau de bord",
    "No se encontraron servidores administrables": "Aucun serveur administrable trouvé",
    "Comprueba que has iniciado sesión con la cuenta correcta y que tienes permisos de Administrador o Gestionar servidor.": "Vérifiez que vous êtes connecté au bon compte et que vous disposez des permissions Administrateur ou Gérer le serveur.",
    "Comprobando la instalación de NEXUS BOT en tus servidores...": "Vérification de l'installation de NEXUS BOT sur vos serveurs...",
    "Pendiente de comprobación.": "Vérification en attente.", "Propietario": "Propriétaire",
    "Permisos de gestión": "Permissions de gestion", "Bot pendiente de invitar": "Bot en attente d'invitation",
    "Sin acceso": "Aucun accès", "Estado no disponible": "État indisponible",
    "Premium permanente": "Premium à vie", "Seleccionado": "Sélectionné",
    "Gestionar servidor": "Gérer le serveur", "Invitar NEXUS BOT": "Inviter NEXUS BOT",
    "No disponible": "Indisponible",
    "Centro de moderación": "Centre de modération",
    "Gestiona las acciones de moderación de tu comunidad.": "Gérez les actions de modération de votre communauté.",
    "Sincronizando datos con PostgreSQL...": "Synchronisation des données avec PostgreSQL...",
    "Aplicar una sanción": "Appliquer une sanction",
    "Gestiona las medidas de moderación de los miembros de tu servidor.": "Gérez les mesures de modération des membres de votre serveur.",
    "Tipo de sanción": "Type de sanction", "ID del usuario que se desea desbanear": "ID de l'utilisateur à débannir",
    "Usuario o ID de Discord": "Nom d'utilisateur ou ID Discord", "Introduce el usuario o ID de Discord": "Saisissez le nom d'utilisateur ou l'ID Discord",
    "Duración del timeout": "Durée du timeout", "1 minuto": "1 minute", "5 minutos": "5 minutes",
    "10 minutos": "10 minutes", "30 minutos": "30 minutes", "1 hora": "1 heure",
    "6 horas": "6 heures", "12 horas": "12 heures", "24 horas": "24 heures", "7 días": "7 jours",
    "Aplicar sanciones progresivas": "Appliquer des sanctions progressives",
    "Permite tener en cuenta las reglas progresivas configuradas para los avisos acumulados.": "Prend en compte les règles progressives configurées pour les avertissements cumulés.",
    "Describe el motivo de la sanción...": "Décrivez le motif de la sanction...",
    "Vista previa de la acción": "Aperçu de l'action",
    "Se registrará una advertencia para el usuario.": "Un avertissement sera enregistré pour l'utilisateur.",
    "El usuario será expulsado del servidor.": "L'utilisateur sera expulsé du serveur.",
    "El usuario será baneado del servidor.": "L'utilisateur sera banni du serveur.",
    "Se retirará el baneo del usuario indicado.": "Le bannissement de l'utilisateur indiqué sera levé.",
    "La solicitud se guardará en PostgreSQL como pendiente. NEXUS BOT deberá procesarla para ejecutar la acción en Discord.": "La demande sera enregistrée comme en attente dans PostgreSQL. NEXUS BOT devra la traiter pour exécuter l'action sur Discord.",
    "Registrando solicitud...": "Enregistrement de la demande...", "Aplicar sanción": "Appliquer la sanction",
    "Herramientas de moderación": "Outils de modération", "Historial de sanciones": "Historique des sanctions",
    "Consulta las acciones realizadas.": "Consultez les actions effectuées.",
    "Avisos de usuarios": "Avertissements des utilisateurs", "Revisa las advertencias acumuladas.": "Consultez les avertissements cumulés.",
    "Sanciones progresivas": "Sanctions progressives", "Configura las medidas automáticas.": "Configurez les mesures automatiques.",
    "Registros de moderación": "Journaux de modération", "Consulta el registro de actividad.": "Consultez le journal d'activité.",
    "Próximamente": "Bientôt disponible", "Volver a moderación": "Retour à la modération",
    "Aquí aparecerán las sanciones registradas en tu servidor.": "Les sanctions enregistrées sur votre serveur apparaîtront ici.",
    "Buscar usuario, moderador o motivo...": "Rechercher un utilisateur, un modérateur ou un motif...",
    "Buscar usuario, moderador o motivo": "Rechercher un utilisateur, un modérateur ou un motif",
    "Filtrar por tipo de sanción": "Filtrer par type de sanction",
    "Todas las sanciones": "Toutes les sanctions", "Advertencias": "Avertissements", "Timeouts": "Timeouts",
    "Expulsiones": "Expulsions", "Baneos": "Bannissements", "Desbaneos": "Débannissements",
    "Fecha desde": "Date de début", "Fecha hasta": "Date de fin", "Exportar CSV": "Exporter CSV",
    "Limpiar filtros": "Effacer les filtres", "Sanción": "Sanction", "Sin motivo": "Aucun motif",
    "Cargando historial...": "Chargement de l'historique...", "Todavía no hay sanciones registradas.": "Aucune sanction enregistrée pour le moment.",
    "Actualizando...": "Mise à jour...", "Consulta las advertencias recibidas por los miembros de tu servidor.": "Consultez les avertissements reçus par les membres de votre serveur.",
    "Buscar por nombre o ID de usuario...": "Rechercher par nom ou ID utilisateur...",
    "Total de avisos": "Nombre total d'avertissements", "Usuarios advertidos": "Utilisateurs avertis",
    "Cargando avisos...": "Chargement des avertissements...", "Todavía no hay avisos registrados.": "Aucun avertissement enregistré pour le moment.",
    "Actualizar avisos...": "Mise à jour des avertissements...", "Sistema de sanciones automáticas": "Système de sanctions automatiques",
    "Configura las acciones según los avisos acumulados.": "Configurez les actions selon les avertissements cumulés.",
    "Sistema activado": "Système activé", "Sistema desactivado": "Système désactivé",
    "Acción": "Action", "Duración (minutos)": "Durée (minutes)", "Eliminar regla": "Supprimer la règle",
    "Guardar regla": "Enregistrer la règle", "+ Añadir regla": "+ Ajouter une règle",
    "Las reglas se guardan en PostgreSQL. Su ejecución automática depende de la integración del bot.": "Les règles sont enregistrées dans PostgreSQL. Leur exécution automatique dépend de l'intégration du bot.",
    "Consulta las acciones realizadas por el equipo de moderación de tu servidor.": "Consultez les actions effectuées par l'équipe de modération de votre serveur.",
    "Registros actualizados.": "Journaux mis à jour.", "Actualizar registros": "Actualiser les journaux",
    "Todas las acciones": "Toutes les actions", "Total de registros": "Nombre total d'enregistrements",
    "Expulsiones y baneos": "Expulsions et bannissements", "Cargando registros...": "Chargement des journaux...",
    "Todavía no hay registros de moderación.": "Aucun journal de modération pour le moment."
  },
  de: {
    "Comprobando conexión...": "Verbindung wird geprüft...",
    "Completada": "Abgeschlossen", "Pendiente": "Ausstehend", "En proceso": "In Bearbeitung",
    "Fallida": "Fehlgeschlagen", "Cancelada": "Abgebrochen", "Registrada": "Erfasst",
    "Desconocido": "Unbekannt", "Desconocida": "Unbekannt",
    "Advertencia": "Verwarnung", "Expulsión": "Kick", "Baneo": "Bann", "Desbaneo": "Entbannung",
    "Sin resultado guardado": "Kein gespeichertes Ergebnis", "Pendiente de evaluación": "Auswertung ausstehend",
    "Sin regla configurada": "Keine Regel konfiguriert", "Aplicada": "Angewendet",
    "No aplicada": "Nicht angewendet", "No ejecutada": "Nicht ausgeführt",
    "Usuario": "Benutzer", "Acción": "Aktion", "Motivo": "Grund", "Moderador": "Moderator",
    "Fecha": "Datum", "Estado": "Status", "Sanción progresiva": "Progressive Sanktion",
    "Avisos acumulados": "Gesammelte Verwarnungen", "Duración automática (minutos)": "Automatische Dauer (Minuten)",
    "Resultado progresivo": "Progressives Ergebnis", "No se pudo cargar la moderación.": "Moderation konnte nicht geladen werden.",
    "No se pudo cargar el historial.": "Verlauf konnte nicht geladen werden.", "Error cargando moderación.": "Fehler beim Laden der Moderation.",
    "No se pudo guardar.": "Speichern fehlgeschlagen.", "El número de avisos debe ser al menos 1.": "Die Anzahl der Verwarnungen muss mindestens 1 sein.",
    "La duración debe estar entre 1 y 40320 minutos.": "Die Dauer muss zwischen 1 und 40320 Minuten liegen.",
    "No se pudo guardar la regla.": "Regel konnte nicht gespeichert werden.",
    "Regla actualizada correctamente en PostgreSQL.": "Regel erfolgreich in PostgreSQL aktualisiert.",
    "Regla creada correctamente en PostgreSQL.": "Regel erfolgreich in PostgreSQL erstellt.",
    "Error al guardar la regla.": "Fehler beim Speichern der Regel.",
    "Introduce un ID de usuario de Discord válido (15–22 números). No se admite solo el nombre.": "Gib eine gültige Discord-Benutzer-ID (15–22 Ziffern) ein. Ein Benutzername allein reicht nicht aus.",
    "Debes indicar el motivo de la sanción.": "Du musst einen Grund für die Sanktion angeben.",
    "La duración del timeout debe estar entre 1 y 40320 minutos.": "Die Timeout-Dauer muss zwischen 1 und 40320 Minuten liegen.",
    "No se pudo registrar la solicitud de sanción.": "Sanktionsanfrage konnte nicht registriert werden.",
    "Solicitud registrada y pendiente de ejecución por NEXUS BOT.": "Anfrage registriert und wartet auf Ausführung durch NEXUS BOT.",
    "Error al registrar la sanción.": "Fehler beim Registrieren der Sanktion.",
    "No se pudo eliminar la regla.": "Regel konnte nicht gelöscht werden.",
    "No se pudo consultar la sesión": "Sitzung konnte nicht geprüft werden",
    "NEXUS BOT está registrado y listo para configurarse.": "NEXUS BOT ist registriert und kann konfiguriert werden.",
    "Invita NEXUS BOT para empezar a gestionarlo.": "Lade NEXUS BOT ein, um mit der Verwaltung zu beginnen.",
    "No se pudo verificar el acceso de gestión.": "Verwaltungszugriff konnte nicht überprüft werden.",
    "No se pudo comprobar el estado. Inténtalo de nuevo.": "Status konnte nicht geprüft werden. Versuche es erneut.",
    "No se pudo conectar con NEXUS CONTROL.": "Verbindung zu NEXUS CONTROL fehlgeschlagen.",
    "Sistema preparado": "System bereit", "Planes disponibles para cada comunidad": "Verfügbare Tarife für jede Community",
    "Servidores administrables": "Verwaltbare Server", "Con permisos de gestión": "Mit Verwaltungsberechtigungen",
    "NEXUS BOT instalado": "NEXUS BOT installiert", "Listos para gestionar": "Bereit zur Verwaltung",
    "Pendientes de invitar": "Einladung ausstehend", "Instalación necesaria": "Installation erforderlich",
    "Estado por verificar": "Status muss geprüft werden", "servidor disponible": "Server verfügbar",
    "servidores disponibles": "Server verfügbar", "Volver al Dashboard": "Zurück zum Dashboard",
    "No se encontraron servidores administrables": "Keine verwaltbaren Server gefunden",
    "Comprueba que has iniciado sesión con la cuenta correcta y que tienes permisos de Administrador o Gestionar servidor.": "Prüfe, ob du mit dem richtigen Konto angemeldet bist und Administrator- oder Server-Verwalten-Berechtigungen hast.",
    "Comprobando la instalación de NEXUS BOT en tus servidores...": "NEXUS BOT-Installation auf deinen Servern wird geprüft...",
    "Pendiente de comprobación.": "Prüfung ausstehend.", "Propietario": "Eigentümer",
    "Permisos de gestión": "Verwaltungsberechtigungen", "Bot pendiente de invitar": "Bot muss noch eingeladen werden",
    "Sin acceso": "Kein Zugriff", "Estado no disponible": "Status nicht verfügbar",
    "Premium permanente": "Dauerhaftes Premium", "Seleccionado": "Ausgewählt",
    "Gestionar servidor": "Server verwalten", "Invitar NEXUS BOT": "NEXUS BOT einladen",
    "No disponible": "Nicht verfügbar",
    "Centro de moderación": "Moderationszentrum",
    "Gestiona las acciones de moderación de tu comunidad.": "Verwalte die Moderationsmaßnahmen deiner Community.",
    "Sincronizando datos con PostgreSQL...": "Daten werden mit PostgreSQL synchronisiert...",
    "Aplicar una sanción": "Sanktion anwenden",
    "Gestiona las medidas de moderación de los miembros de tu servidor.": "Verwalte Moderationsmaßnahmen für Mitglieder deines Servers.",
    "Tipo de sanción": "Sanktionstyp", "ID del usuario que se desea desbanear": "ID des Benutzers, dessen Bann aufgehoben werden soll",
    "Usuario o ID de Discord": "Discord-Benutzername oder -ID", "Introduce el usuario o ID de Discord": "Discord-Benutzername oder -ID eingeben",
    "Duración del timeout": "Timeout-Dauer", "1 minuto": "1 Minute", "5 minutos": "5 Minuten",
    "10 minutos": "10 Minuten", "30 minutos": "30 Minuten", "1 hora": "1 Stunde",
    "6 horas": "6 Stunden", "12 horas": "12 Stunden", "24 horas": "24 Stunden", "7 días": "7 Tage",
    "Aplicar sanciones progresivas": "Progressive Sanktionen anwenden",
    "Permite tener en cuenta las reglas progresivas configuradas para los avisos acumulados.": "Berücksichtigt die für gesammelte Verwarnungen konfigurierten progressiven Regeln.",
    "Describe el motivo de la sanción...": "Beschreibe den Grund für die Sanktion...",
    "Vista previa de la acción": "Aktionsvorschau",
    "Se registrará una advertencia para el usuario.": "Für den Benutzer wird eine Verwarnung erfasst.",
    "El usuario será expulsado del servidor.": "Der Benutzer wird vom Server gekickt.",
    "El usuario será baneado del servidor.": "Der Benutzer wird vom Server gebannt.",
    "Se retirará el baneo del usuario indicado.": "Der Bann des angegebenen Benutzers wird aufgehoben.",
    "La solicitud se guardará en PostgreSQL como pendiente. NEXUS BOT deberá procesarla para ejecutar la acción en Discord.": "Die Anfrage wird in PostgreSQL als ausstehend gespeichert. NEXUS BOT muss sie verarbeiten, um die Aktion auf Discord auszuführen.",
    "Registrando solicitud...": "Anfrage wird registriert...", "Aplicar sanción": "Sanktion anwenden",
    "Herramientas de moderación": "Moderationstools", "Historial de sanciones": "Sanktionsverlauf",
    "Consulta las acciones realizadas.": "Sieh dir durchgeführte Aktionen an.",
    "Avisos de usuarios": "Benutzerverwarnungen", "Revisa las advertencias acumuladas.": "Prüfe gesammelte Verwarnungen.",
    "Sanciones progresivas": "Progressive Sanktionen", "Configura las medidas automáticas.": "Konfiguriere automatische Maßnahmen.",
    "Registros de moderación": "Moderationsprotokolle", "Consulta el registro de actividad.": "Sieh dir das Aktivitätsprotokoll an.",
    "Próximamente": "Demnächst", "Volver a moderación": "Zurück zur Moderation",
    "Aquí aparecerán las sanciones registradas en tu servidor.": "Hier erscheinen die auf deinem Server erfassten Sanktionen.",
    "Buscar usuario, moderador o motivo...": "Benutzer, Moderator oder Grund suchen...",
    "Buscar usuario, moderador o motivo": "Benutzer, Moderator oder Grund suchen",
    "Filtrar por tipo de sanción": "Nach Sanktionstyp filtern",
    "Todas las sanciones": "Alle Sanktionen", "Advertencias": "Verwarnungen", "Timeouts": "Timeouts",
    "Expulsiones": "Kicks", "Baneos": "Banns", "Desbaneos": "Entbannungen",
    "Fecha desde": "Datum ab", "Fecha hasta": "Datum bis", "Exportar CSV": "CSV exportieren",
    "Limpiar filtros": "Filter zurücksetzen", "Sanción": "Sanktion", "Sin motivo": "Kein Grund",
    "Cargando historial...": "Verlauf wird geladen...", "Todavía no hay sanciones registradas.": "Noch keine Sanktionen erfasst.",
    "Actualizando...": "Wird aktualisiert...", "Consulta las advertencias recibidas por los miembros de tu servidor.": "Sieh dir die Verwarnungen deiner Servermitglieder an.",
    "Buscar por nombre o ID de usuario...": "Nach Benutzername oder Benutzer-ID suchen...",
    "Total de avisos": "Verwarnungen insgesamt", "Usuarios advertidos": "Verwarnte Benutzer",
    "Cargando avisos...": "Verwarnungen werden geladen...", "Todavía no hay avisos registrados.": "Noch keine Verwarnungen erfasst.",
    "Actualizar avisos...": "Verwarnungen werden aktualisiert...", "Sistema de sanciones automáticas": "Automatisches Sanktionssystem",
    "Configura las acciones según los avisos acumulados.": "Konfiguriere Aktionen anhand gesammelter Verwarnungen.",
    "Sistema activado": "System aktiviert", "Sistema desactivado": "System deaktiviert",
    "Acción": "Aktion", "Duración (minutos)": "Dauer (Minuten)", "Eliminar regla": "Regel löschen",
    "Guardar regla": "Regel speichern", "+ Añadir regla": "+ Regel hinzufügen",
    "Las reglas se guardan en PostgreSQL. Su ejecución automática depende de la integración del bot.": "Die Regeln werden in PostgreSQL gespeichert. Ihre automatische Ausführung hängt von der Bot-Integration ab.",
    "Consulta las acciones realizadas por el equipo de moderación de tu servidor.": "Sieh dir die Aktionen des Moderationsteams deines Servers an.",
    "Registros actualizados.": "Protokolle aktualisiert.", "Actualizar registros": "Protokolle aktualisieren",
    "Todas las acciones": "Alle Aktionen", "Total de registros": "Einträge insgesamt",
    "Expulsiones y baneos": "Kicks und Banns", "Cargando registros...": "Protokolle werden geladen...",
    "Todavía no hay registros de moderación.": "Noch keine Moderationsprotokolle vorhanden."
  },
  it: {
    "Comprobando conexión...": "Verifica della connessione...",
    "Completada": "Completata", "Pendiente": "In attesa", "En proceso": "In corso",
    "Fallida": "Non riuscita", "Cancelada": "Annullata", "Registrada": "Registrata",
    "Desconocido": "Sconosciuto", "Desconocida": "Sconosciuta",
    "Advertencia": "Avvertimento", "Expulsión": "Espulsione", "Baneo": "Ban", "Desbaneo": "Rimozione del ban",
    "Sin resultado guardado": "Nessun risultato salvato", "Pendiente de evaluación": "In attesa di valutazione",
    "Sin regla configurada": "Nessuna regola configurata", "Aplicada": "Applicata",
    "No aplicada": "Non applicata", "No ejecutada": "Non eseguita",
    "Usuario": "Utente", "Acción": "Azione", "Motivo": "Motivo", "Moderador": "Moderatore",
    "Fecha": "Data", "Estado": "Stato", "Sanción progresiva": "Sanzione progressiva",
    "Avisos acumulados": "Avvertimenti accumulati", "Duración automática (minutos)": "Durata automatica (minuti)",
    "Resultado progresivo": "Risultato progressivo", "No se pudo cargar la moderación.": "Impossibile caricare la moderazione.",
    "No se pudo cargar el historial.": "Impossibile caricare la cronologia.", "Error cargando moderación.": "Errore durante il caricamento della moderazione.",
    "No se pudo guardar.": "Impossibile salvare.", "El número de avisos debe ser al menos 1.": "Il numero di avvertimenti deve essere almeno 1.",
    "La duración debe estar entre 1 y 40320 minutos.": "La durata deve essere compresa tra 1 e 40320 minuti.",
    "No se pudo guardar la regla.": "Impossibile salvare la regola.",
    "Regla actualizada correctamente en PostgreSQL.": "Regola aggiornata correttamente in PostgreSQL.",
    "Regla creada correctamente en PostgreSQL.": "Regola creata correttamente in PostgreSQL.",
    "Error al guardar la regla.": "Errore durante il salvataggio della regola.",
    "Introduce un ID de usuario de Discord válido (15–22 números). No se admite solo el nombre.": "Inserisci un ID utente Discord valido (15–22 cifre). Il solo nome utente non è accettato.",
    "Debes indicar el motivo de la sanción.": "Devi indicare il motivo della sanzione.",
    "La duración del timeout debe estar entre 1 y 40320 minutos.": "La durata del timeout deve essere compresa tra 1 e 40320 minuti.",
    "No se pudo registrar la solicitud de sanción.": "Impossibile registrare la richiesta di sanzione.",
    "Solicitud registrada y pendiente de ejecución por NEXUS BOT.": "Richiesta registrata e in attesa di esecuzione da parte di NEXUS BOT.",
    "Error al registrar la sanción.": "Errore durante la registrazione della sanzione.",
    "No se pudo eliminar la regla.": "Impossibile eliminare la regola.",
    "No se pudo consultar la sesión": "Impossibile verificare la sessione",
    "NEXUS BOT está registrado y listo para configurarse.": "NEXUS BOT è registrato e pronto per la configurazione.",
    "Invita NEXUS BOT para empezar a gestionarlo.": "Invita NEXUS BOT per iniziare a gestirlo.",
    "No se pudo verificar el acceso de gestión.": "Impossibile verificare l'accesso di gestione.",
    "No se pudo comprobar el estado. Inténtalo de nuevo.": "Impossibile verificare lo stato. Riprova.",
    "No se pudo conectar con NEXUS CONTROL.": "Impossibile connettersi a NEXUS CONTROL.",
    "Sistema preparado": "Sistema pronto", "Planes disponibles para cada comunidad": "Piani disponibili per ogni community",
    "Servidores administrables": "Server gestibili", "Con permisos de gestión": "Con autorizzazioni di gestione",
    "NEXUS BOT instalado": "NEXUS BOT installato", "Listos para gestionar": "Pronti per la gestione",
    "Pendientes de invitar": "In attesa di invito", "Instalación necesaria": "Installazione necessaria",
    "Estado por verificar": "Stato da verificare", "servidor disponible": "server disponibile",
    "servidores disponibles": "server disponibili", "Volver al Dashboard": "Torna alla dashboard",
    "No se encontraron servidores administrables": "Nessun server gestibile trovato",
    "Comprueba que has iniciado sesión con la cuenta correcta y que tienes permisos de Administrador o Gestionar servidor.": "Verifica di aver effettuato l'accesso con l'account corretto e di avere i permessi di Amministratore o Gestisci server.",
    "Comprobando la instalación de NEXUS BOT en tus servidores...": "Verifica dell'installazione di NEXUS BOT sui tuoi server...",
    "Pendiente de comprobación.": "Verifica in attesa.", "Propietario": "Proprietario",
    "Permisos de gestión": "Permessi di gestione", "Bot pendiente de invitar": "Bot in attesa di invito",
    "Sin acceso": "Nessun accesso", "Estado no disponible": "Stato non disponibile",
    "Premium permanente": "Premium permanente", "Seleccionado": "Selezionato",
    "Gestionar servidor": "Gestisci server", "Invitar NEXUS BOT": "Invita NEXUS BOT",
    "No disponible": "Non disponibile",
    "Centro de moderación": "Centro di moderazione",
    "Gestiona las acciones de moderación de tu comunidad.": "Gestisci le azioni di moderazione della tua community.",
    "Sincronizando datos con PostgreSQL...": "Sincronizzazione dei dati con PostgreSQL...",
    "Aplicar una sanción": "Applica una sanzione",
    "Gestiona las medidas de moderación de los miembros de tu servidor.": "Gestisci le misure di moderazione per i membri del tuo server.",
    "Tipo de sanción": "Tipo di sanzione", "ID del usuario que se desea desbanear": "ID dell'utente da sbannare",
    "Usuario o ID de Discord": "Nome utente o ID Discord", "Introduce el usuario o ID de Discord": "Inserisci il nome utente o l'ID Discord",
    "Duración del timeout": "Durata del timeout", "1 minuto": "1 minuto", "5 minutos": "5 minuti",
    "10 minutos": "10 minuti", "30 minutos": "30 minuti", "1 hora": "1 ora",
    "6 horas": "6 ore", "12 horas": "12 ore", "24 horas": "24 ore", "7 días": "7 giorni",
    "Aplicar sanciones progresivas": "Applica sanzioni progressive",
    "Permite tener en cuenta las reglas progresivas configuradas para los avisos acumulados.": "Consente di applicare le regole progressive configurate per gli avvertimenti accumulati.",
    "Describe el motivo de la sanción...": "Descrivi il motivo della sanzione...",
    "Vista previa de la acción": "Anteprima dell'azione",
    "Se registrará una advertencia para el usuario.": "Verrà registrato un avvertimento per l'utente.",
    "El usuario será expulsado del servidor.": "L'utente verrà espulso dal server.",
    "El usuario será baneado del servidor.": "L'utente verrà bannato dal server.",
    "Se retirará el baneo del usuario indicado.": "Il ban dell'utente indicato verrà rimosso.",
    "La solicitud se guardará en PostgreSQL como pendiente. NEXUS BOT deberá procesarla para ejecutar la acción en Discord.": "La richiesta verrà salvata come in attesa in PostgreSQL. NEXUS BOT dovrà elaborarla per eseguire l'azione su Discord.",
    "Registrando solicitud...": "Registrazione della richiesta...", "Aplicar sanción": "Applica sanzione",
    "Herramientas de moderación": "Strumenti di moderazione", "Historial de sanciones": "Cronologia delle sanzioni",
    "Consulta las acciones realizadas.": "Consulta le azioni eseguite.",
    "Avisos de usuarios": "Avvertimenti degli utenti", "Revisa las advertencias acumuladas.": "Controlla gli avvertimenti accumulati.",
    "Sanciones progresivas": "Sanzioni progressive", "Configura las medidas automáticas.": "Configura le misure automatiche.",
    "Registros de moderación": "Registri di moderazione", "Consulta el registro de actividad.": "Consulta il registro delle attività.",
    "Próximamente": "Prossimamente", "Volver a moderación": "Torna alla moderazione",
    "Aquí aparecerán las sanciones registradas en tu servidor.": "Qui appariranno le sanzioni registrate sul tuo server.",
    "Buscar usuario, moderador o motivo...": "Cerca utente, moderatore o motivo...",
    "Buscar usuario, moderador o motivo": "Cerca utente, moderatore o motivo",
    "Filtrar por tipo de sanción": "Filtra per tipo di sanzione",
    "Todas las sanciones": "Tutte le sanzioni", "Advertencias": "Avvertimenti", "Timeouts": "Timeout",
    "Expulsiones": "Espulsioni", "Baneos": "Ban", "Desbaneos": "Rimozioni ban",
    "Fecha desde": "Data da", "Fecha hasta": "Data a", "Exportar CSV": "Esporta CSV",
    "Limpiar filtros": "Cancella filtri", "Sanción": "Sanzione", "Sin motivo": "Nessun motivo",
    "Cargando historial...": "Caricamento cronologia...", "Todavía no hay sanciones registradas.": "Non sono ancora state registrate sanzioni.",
    "Actualizando...": "Aggiornamento...", "Consulta las advertencias recibidas por los miembros de tu servidor.": "Consulta gli avvertimenti ricevuti dai membri del tuo server.",
    "Buscar por nombre o ID de usuario...": "Cerca per nome o ID utente...",
    "Total de avisos": "Totale avvertimenti", "Usuarios advertidos": "Utenti avvertiti",
    "Cargando avisos...": "Caricamento avvertimenti...", "Todavía no hay avisos registrados.": "Non sono ancora stati registrati avvertimenti.",
    "Actualizar avisos...": "Aggiornamento avvertimenti...", "Sistema de sanciones automáticas": "Sistema di sanzioni automatiche",
    "Configura las acciones según los avisos acumulados.": "Configura le azioni in base agli avvertimenti accumulati.",
    "Sistema activado": "Sistema attivato", "Sistema desactivado": "Sistema disattivato",
    "Acción": "Azione", "Duración (minutos)": "Durata (minuti)", "Eliminar regla": "Elimina regola",
    "Guardar regla": "Salva regola", "+ Añadir regla": "+ Aggiungi regola",
    "Las reglas se guardan en PostgreSQL. Su ejecución automática depende de la integración del bot.": "Le regole vengono salvate in PostgreSQL. La loro esecuzione automatica dipende dall'integrazione del bot.",
    "Consulta las acciones realizadas por el equipo de moderación de tu servidor.": "Consulta le azioni eseguite dal team di moderazione del tuo server.",
    "Registros actualizados.": "Registri aggiornati.", "Actualizar registros": "Aggiorna registri",
    "Todas las acciones": "Tutte le azioni", "Total de registros": "Totale registrazioni",
    "Expulsiones y baneos": "Espulsioni e ban", "Cargando registros...": "Caricamento registri...",
    "Todavía no hay registros de moderación.": "Non ci sono ancora registri di moderazione."
  },
  pt: {
    "Comprobando conexión...": "A verificar a ligação...",
    "Completada": "Concluída", "Pendiente": "Pendente", "En proceso": "Em curso",
    "Fallida": "Falhada", "Cancelada": "Cancelada", "Registrada": "Registada",
    "Desconocido": "Desconhecido", "Desconocida": "Desconhecida",
    "Advertencia": "Advertência", "Expulsión": "Expulsão", "Baneo": "Banimento", "Desbaneo": "Remoção do banimento",
    "Sin resultado guardado": "Sem resultado guardado", "Pendiente de evaluación": "A aguardar avaliação",
    "Sin regla configurada": "Nenhuma regra configurada", "Aplicada": "Aplicada",
    "No aplicada": "Não aplicada", "No ejecutada": "Não executada",
    "Usuario": "Utilizador", "Acción": "Ação", "Motivo": "Motivo", "Moderador": "Moderador",
    "Fecha": "Data", "Estado": "Estado", "Sanción progresiva": "Sanção progressiva",
    "Avisos acumulados": "Avisos acumulados", "Duración automática (minutos)": "Duração automática (minutos)",
    "Resultado progresivo": "Resultado progressivo", "No se pudo cargar la moderación.": "Não foi possível carregar a moderação.",
    "No se pudo cargar el historial.": "Não foi possível carregar o histórico.", "Error cargando moderación.": "Erro ao carregar a moderação.",
    "No se pudo guardar.": "Não foi possível guardar.", "El número de avisos debe ser al menos 1.": "O número de avisos deve ser pelo menos 1.",
    "La duración debe estar entre 1 y 40320 minutos.": "A duração deve estar entre 1 e 40320 minutos.",
    "No se pudo guardar la regla.": "Não foi possível guardar a regra.",
    "Regla actualizada correctamente en PostgreSQL.": "Regra atualizada com sucesso no PostgreSQL.",
    "Regla creada correctamente en PostgreSQL.": "Regra criada com sucesso no PostgreSQL.",
    "Error al guardar la regla.": "Erro ao guardar a regra.",
    "Introduce un ID de usuario de Discord válido (15–22 números). No se admite solo el nombre.": "Introduz um ID de utilizador Discord válido (15–22 dígitos). O nome sozinho não é aceite.",
    "Debes indicar el motivo de la sanción.": "Tens de indicar o motivo da sanção.",
    "La duración del timeout debe estar entre 1 y 40320 minutos.": "A duração do timeout deve estar entre 1 e 40320 minutos.",
    "No se pudo registrar la solicitud de sanción.": "Não foi possível registar o pedido de sanção.",
    "Solicitud registrada y pendiente de ejecución por NEXUS BOT.": "Pedido registado e pendente de execução pelo NEXUS BOT.",
    "Error al registrar la sanción.": "Erro ao registar a sanção.",
    "No se pudo eliminar la regla.": "Não foi possível eliminar a regra.",
    "No se pudo consultar la sesión": "Não foi possível consultar a sessão",
    "NEXUS BOT está registrado y listo para configurarse.": "O NEXUS BOT está registado e pronto a configurar.",
    "Invita NEXUS BOT para empezar a gestionarlo.": "Convida o NEXUS BOT para começares a geri-lo.",
    "No se pudo verificar el acceso de gestión.": "Não foi possível verificar o acesso de gestão.",
    "No se pudo comprobar el estado. Inténtalo de nuevo.": "Não foi possível verificar o estado. Tenta novamente.",
    "No se pudo conectar con NEXUS CONTROL.": "Não foi possível ligar ao NEXUS CONTROL.",
    "Sistema preparado": "Sistema preparado", "Planes disponibles para cada comunidad": "Planos disponíveis para cada comunidade",
    "Servidores administrables": "Servidores que podes gerir", "Con permisos de gestión": "Com permissões de gestão",
    "NEXUS BOT instalado": "NEXUS BOT instalado", "Listos para gestionar": "Prontos para gerir",
    "Pendientes de invitar": "A aguardar convite", "Instalación necesaria": "Instalação necessária",
    "Estado por verificar": "Estado por verificar", "servidor disponible": "servidor disponível",
    "servidores disponibles": "servidores disponíveis", "Volver al Dashboard": "Voltar ao painel",
    "No se encontraron servidores administrables": "Não foram encontrados servidores que possas gerir",
    "Comprueba que has iniciado sesión con la cuenta correcta y que tienes permisos de Administrador o Gestionar servidor.": "Confirma que iniciaste sessão com a conta correta e tens permissões de Administrador ou Gerir servidor.",
    "Comprobando la instalación de NEXUS BOT en tus servidores...": "A verificar a instalação do NEXUS BOT nos teus servidores...",
    "Pendiente de comprobación.": "A aguardar verificação.", "Propietario": "Proprietário",
    "Permisos de gestión": "Permissões de gestão", "Bot pendiente de invitar": "Bot a aguardar convite",
    "Sin acceso": "Sem acesso", "Estado no disponible": "Estado indisponível",
    "Premium permanente": "Premium permanente", "Seleccionado": "Selecionado",
    "Gestionar servidor": "Gerir servidor", "Invitar NEXUS BOT": "Convidar NEXUS BOT",
    "No disponible": "Indisponível",
    "Centro de moderación": "Centro de moderação",
    "Gestiona las acciones de moderación de tu comunidad.": "Gere as ações de moderação da tua comunidade.",
    "Sincronizando datos con PostgreSQL...": "A sincronizar dados com o PostgreSQL...",
    "Aplicar una sanción": "Aplicar uma sanção",
    "Gestiona las medidas de moderación de los miembros de tu servidor.": "Gere as medidas de moderação dos membros do teu servidor.",
    "Tipo de sanción": "Tipo de sanção", "ID del usuario que se desea desbanear": "ID do utilizador a desbanir",
    "Usuario o ID de Discord": "Nome de utilizador ou ID do Discord", "Introduce el usuario o ID de Discord": "Introduz o nome de utilizador ou ID do Discord",
    "Duración del timeout": "Duração do timeout", "1 minuto": "1 minuto", "5 minutos": "5 minutos",
    "10 minutos": "10 minutos", "30 minutos": "30 minutos", "1 hora": "1 hora",
    "6 horas": "6 horas", "12 horas": "12 horas", "24 horas": "24 horas", "7 días": "7 dias",
    "Aplicar sanciones progresivas": "Aplicar sanções progressivas",
    "Permite tener en cuenta las reglas progresivas configuradas para los avisos acumulados.": "Permite considerar as regras progressivas configuradas para os avisos acumulados.",
    "Describe el motivo de la sanción...": "Descreve o motivo da sanção...",
    "Vista previa de la acción": "Pré-visualização da ação",
    "Se registrará una advertencia para el usuario.": "Será registada uma advertência para o utilizador.",
    "El usuario será expulsado del servidor.": "O utilizador será expulso do servidor.",
    "El usuario será baneado del servidor.": "O utilizador será banido do servidor.",
    "Se retirará el baneo del usuario indicado.": "O banimento do utilizador indicado será removido.",
    "La solicitud se guardará en PostgreSQL como pendiente. NEXUS BOT deberá procesarla para ejecutar la acción en Discord.": "O pedido será guardado como pendente no PostgreSQL. O NEXUS BOT terá de o processar para executar a ação no Discord.",
    "Registrando solicitud...": "A registar pedido...", "Aplicar sanción": "Aplicar sanção",
    "Herramientas de moderación": "Ferramentas de moderação", "Historial de sanciones": "Histórico de sanções",
    "Consulta las acciones realizadas.": "Consulta as ações realizadas.",
    "Avisos de usuarios": "Avisos dos utilizadores", "Revisa las advertencias acumuladas.": "Revê os avisos acumulados.",
    "Sanciones progresivas": "Sanções progressivas", "Configura las medidas automáticas.": "Configura as medidas automáticas.",
    "Registros de moderación": "Registos de moderação", "Consulta el registro de actividad.": "Consulta o registo de atividade.",
    "Próximamente": "Em breve", "Volver a moderación": "Voltar à moderação",
    "Aquí aparecerán las sanciones registradas en tu servidor.": "As sanções registadas no teu servidor aparecerão aqui.",
    "Buscar usuario, moderador o motivo...": "Pesquisar utilizador, moderador ou motivo...",
    "Buscar usuario, moderador o motivo": "Pesquisar utilizador, moderador ou motivo",
    "Filtrar por tipo de sanción": "Filtrar por tipo de sanção",
    "Todas las sanciones": "Todas as sanções", "Advertencias": "Advertências", "Timeouts": "Timeouts",
    "Expulsiones": "Expulsões", "Baneos": "Banimentos", "Desbaneos": "Remoções de banimento",
    "Fecha desde": "Data desde", "Fecha hasta": "Data até", "Exportar CSV": "Exportar CSV",
    "Limpiar filtros": "Limpar filtros", "Sanción": "Sanção", "Sin motivo": "Sem motivo",
    "Cargando historial...": "A carregar histórico...", "Todavía no hay sanciones registradas.": "Ainda não existem sanções registadas.",
    "Actualizando...": "A atualizar...", "Consulta las advertencias recibidas por los miembros de tu servidor.": "Consulta as advertências recebidas pelos membros do teu servidor.",
    "Buscar por nombre o ID de usuario...": "Pesquisar por nome ou ID de utilizador...",
    "Total de avisos": "Total de avisos", "Usuarios advertidos": "Utilizadores advertidos",
    "Cargando avisos...": "A carregar avisos...", "Todavía no hay avisos registrados.": "Ainda não existem avisos registados.",
    "Actualizar avisos...": "A atualizar avisos...", "Sistema de sanciones automáticas": "Sistema de sanções automáticas",
    "Configura las acciones según los avisos acumulados.": "Configura as ações de acordo com os avisos acumulados.",
    "Sistema activado": "Sistema ativado", "Sistema desactivado": "Sistema desativado",
    "Acción": "Ação", "Duración (minutos)": "Duração (minutos)", "Eliminar regla": "Eliminar regra",
    "Guardar regla": "Guardar regra", "+ Añadir regla": "+ Adicionar regra",
    "Las reglas se guardan en PostgreSQL. Su ejecución automática depende de la integración del bot.": "As regras são guardadas no PostgreSQL. A sua execução automática depende da integração do bot.",
    "Consulta las acciones realizadas por el equipo de moderación de tu servidor.": "Consulta as ações realizadas pela equipa de moderação do teu servidor.",
    "Registros actualizados.": "Registos atualizados.", "Actualizar registros": "Atualizar registos",
    "Todas las acciones": "Todas as ações", "Total de registros": "Total de registos",
    "Expulsiones y baneos": "Expulsões e banimentos", "Cargando registros...": "A carregar registos...",
    "Todavía no hay registros de moderación.": "Ainda não existem registos de moderação."
  }
};


const currentModuleTranslations = {
  en: {
    "Moderación y seguridad": "Moderation and security", "Comunidad": "Community",
    "Niveles, XP y rachas": "Levels, XP and streaks", "Economía": "Economy",
    "Sorteos y eventos": "Giveaways and events", "Invitaciones y Vanity": "Invites and vanity",
    "Boosters": "Boosters", "Alianzas": "Alliances", "Afiliaciones": "Affiliations",
    "Socios": "Partners", "Postulaciones": "Applications", "Tickets y soporte": "Tickets and support",
    "Sugerencias": "Suggestions", "Bump": "Bump", "Votos": "Votes",
    "Salas de voz temporales": "Temporary voice channels", "Calendario y eventos": "Calendar and events",
    "Copias de seguridad": "Backups", "Comandos personalizados": "Custom commands",
    "Cumpleaños": "Birthdays", "Encuestas avanzadas": "Advanced polls", "Recordatorios": "Reminders",
    "Starboard": "Starboard", "Confesiones anónimas": "Anonymous confessions", "Sistema AFK": "AFK system",
    "Música": "Music", "Traducción": "Translation", "Torneos y competiciones": "Tournaments and competitions",
    "Perfiles y reputación": "Profiles and reputation", "Notificaciones externas": "External notifications",
    "Inteligencia artificial": "Artificial intelligence", "Estadísticas y gestión de staff": "Staff statistics and management",
    "Panel web": "Web panel", "Radio FM": "FM Radio", "Verificación avanzada": "Advanced verification",
    "Anti-estafas y anti-phishing": "Anti-scam and anti-phishing", "Registro de auditoría avanzado": "Advanced audit log",
    "Roles temporales": "Temporary roles", "Logros y desafíos": "Achievements and challenges",
    "Minijuegos y trivia": "Mini-games and trivia", "Onboarding inteligente": "Smart onboarding",
    "Reportes de usuarios": "User reports", "Automatizaciones inteligentes": "Smart automations",
    "Diagnóstico del servidor": "Server diagnostics", "API e integraciones externas": "API and external integrations",
    "Publicaciones programadas": "Scheduled posts"
  },
  fr: {
    "Moderación y seguridad": "Modération et sécurité", "Comunidad": "Communauté",
    "Niveles, XP y rachas": "Niveaux, XP et séries", "Economía": "Économie",
    "Sorteos y eventos": "Tirages au sort et événements", "Invitaciones y Vanity": "Invitations et vanity",
    "Boosters": "Boosters", "Alianzas": "Alliances", "Afiliaciones": "Affiliations",
    "Socios": "Partenaires", "Postulaciones": "Candidatures", "Tickets y soporte": "Tickets et assistance",
    "Sugerencias": "Suggestions", "Bump": "Bump", "Votos": "Votes",
    "Salas de voz temporales": "Salons vocaux temporaires", "Calendario y eventos": "Calendrier et événements",
    "Copias de seguridad": "Sauvegardes", "Comandos personalizados": "Commandes personnalisées",
    "Cumpleaños": "Anniversaires", "Encuestas avanzadas": "Sondages avancés", "Recordatorios": "Rappels",
    "Starboard": "Starboard", "Confesiones anónimas": "Confessions anonymes", "Sistema AFK": "Système AFK",
    "Música": "Musique", "Traducción": "Traduction", "Torneos y competiciones": "Tournois et compétitions",
    "Perfiles y reputación": "Profils et réputation", "Notificaciones externas": "Notifications externes",
    "Inteligencia artificial": "Intelligence artificielle", "Estadísticas y gestión de staff": "Statistiques et gestion du staff",
    "Panel web": "Panneau web", "Radio FM": "Radio FM", "Verificación avanzada": "Vérification avancée",
    "Anti-estafas y anti-phishing": "Anti-arnaque et anti-phishing", "Registro de auditoría avanzado": "Journal d'audit avancé",
    "Roles temporales": "Rôles temporaires", "Logros y desafíos": "Succès et défis",
    "Minijuegos y trivia": "Mini-jeux et quiz", "Onboarding inteligente": "Intégration intelligente",
    "Reportes de usuarios": "Signalements des utilisateurs", "Automatizaciones inteligentes": "Automatisations intelligentes",
    "Diagnóstico del servidor": "Diagnostic du serveur", "API e integraciones externas": "API et intégrations externes",
    "Publicaciones programadas": "Publications programmées"
  },
  de: {
    "Moderación y seguridad": "Moderation und Sicherheit", "Comunidad": "Community",
    "Niveles, XP y rachas": "Level, XP und Serien", "Economía": "Wirtschaft",
    "Sorteos y eventos": "Gewinnspiele und Events", "Invitaciones y Vanity": "Einladungen und Vanity",
    "Boosters": "Booster", "Alianzas": "Allianzen", "Afiliaciones": "Partnerschaften",
    "Socios": "Partner", "Postulaciones": "Bewerbungen", "Tickets y soporte": "Tickets und Support",
    "Sugerencias": "Vorschläge", "Bump": "Bump", "Votos": "Abstimmungen",
    "Salas de voz temporales": "Temporäre Sprachkanäle", "Calendario y eventos": "Kalender und Veranstaltungen",
    "Copias de seguridad": "Backups", "Comandos personalizados": "Benutzerdefinierte Befehle",
    "Cumpleaños": "Geburtstage", "Encuestas avanzadas": "Erweiterte Umfragen", "Recordatorios": "Erinnerungen",
    "Starboard": "Starboard", "Confesiones anónimas": "Anonyme Geständnisse", "Sistema AFK": "AFK-System",
    "Música": "Musik", "Traducción": "Übersetzung", "Torneos y competiciones": "Turniere und Wettbewerbe",
    "Perfiles y reputación": "Profile und Reputation", "Notificaciones externas": "Externe Benachrichtigungen",
    "Inteligencia artificial": "Künstliche Intelligenz", "Estadísticas y gestión de staff": "Teamstatistiken und -verwaltung",
    "Panel web": "Webpanel", "Radio FM": "FM-Radio", "Verificación avanzada": "Erweiterte Verifizierung",
    "Anti-estafas y anti-phishing": "Anti-Betrug und Anti-Phishing", "Registro de auditoría avanzado": "Erweitertes Audit-Protokoll",
    "Roles temporales": "Temporäre Rollen", "Logros y desafíos": "Erfolge und Herausforderungen",
    "Minijuegos y trivia": "Minispiele und Quiz", "Onboarding inteligente": "Intelligentes Onboarding",
    "Reportes de usuarios": "Benutzermeldungen", "Automatizaciones inteligentes": "Intelligente Automatisierungen",
    "Diagnóstico del servidor": "Serverdiagnose", "API e integraciones externas": "API und externe Integrationen",
    "Publicaciones programadas": "Geplante Beiträge"
  },
  it: {
    "Moderación y seguridad": "Moderazione e sicurezza", "Comunidad": "Community",
    "Niveles, XP y rachas": "Livelli, XP e serie", "Economía": "Economia",
    "Sorteos y eventos": "Giveaway ed eventi", "Invitaciones y Vanity": "Inviti e vanity",
    "Boosters": "Booster", "Alianzas": "Alleanze", "Afiliaciones": "Affiliazioni",
    "Socios": "Partner", "Postulaciones": "Candidature", "Tickets y soporte": "Ticket e supporto",
    "Sugerencias": "Suggerimenti", "Bump": "Bump", "Votos": "Voti",
    "Salas de voz temporales": "Canali vocali temporanei", "Calendario y eventos": "Calendario ed eventi",
    "Copias de seguridad": "Backup", "Comandos personalizados": "Comandi personalizzati",
    "Cumpleaños": "Compleanni", "Encuestas avanzadas": "Sondaggi avanzati", "Recordatorios": "Promemoria",
    "Starboard": "Starboard", "Confesiones anónimas": "Confessioni anonime", "Sistema AFK": "Sistema AFK",
    "Música": "Musica", "Traducción": "Traduzione", "Torneos y competiciones": "Tornei e competizioni",
    "Perfiles y reputación": "Profili e reputazione", "Notificaciones externas": "Notifiche esterne",
    "Inteligencia artificial": "Intelligenza artificiale", "Estadísticas y gestión de staff": "Statistiche e gestione dello staff",
    "Panel web": "Pannello web", "Radio FM": "Radio FM", "Verificación avanzada": "Verifica avanzata",
    "Anti-estafas y anti-phishing": "Anti-truffa e anti-phishing", "Registro de auditoría avanzado": "Registro di audit avanzato",
    "Roles temporales": "Ruoli temporanei", "Logros y desafíos": "Obiettivi e sfide",
    "Minijuegos y trivia": "Minigiochi e quiz", "Onboarding inteligente": "Onboarding intelligente",
    "Reportes de usuarios": "Segnalazioni degli utenti", "Automatizaciones inteligentes": "Automazioni intelligenti",
    "Diagnóstico del servidor": "Diagnostica del server", "API e integraciones externas": "API e integrazioni esterne",
    "Publicaciones programadas": "Post programmati"
  },
  pt: {
    "Moderación y seguridad": "Moderação e segurança", "Comunidad": "Comunidade",
    "Niveles, XP y rachas": "Níveis, XP e sequências", "Economía": "Economia",
    "Sorteos y eventos": "Passatempos e eventos", "Invitaciones y Vanity": "Convites e vanity",
    "Boosters": "Boosters", "Alianzas": "Alianças", "Afiliaciones": "Afiliações",
    "Socios": "Parceiros", "Postulaciones": "Candidaturas", "Tickets y soporte": "Tickets e suporte",
    "Sugerencias": "Sugestões", "Bump": "Bump", "Votos": "Votos",
    "Salas de voz temporales": "Canais de voz temporários", "Calendario y eventos": "Calendário e eventos",
    "Copias de seguridad": "Cópias de segurança", "Comandos personalizados": "Comandos personalizados",
    "Cumpleaños": "Aniversários", "Encuestas avanzadas": "Inquéritos avançados", "Recordatorios": "Lembretes",
    "Starboard": "Starboard", "Confesiones anónimas": "Confissões anónimas", "Sistema AFK": "Sistema AFK",
    "Música": "Música", "Traducción": "Tradução", "Torneos y competiciones": "Torneios e competições",
    "Perfiles y reputación": "Perfis e reputação", "Notificaciones externas": "Notificações externas",
    "Inteligencia artificial": "Inteligência artificial", "Estadísticas y gestión de staff": "Estatísticas e gestão da equipa",
    "Panel web": "Painel web", "Radio FM": "Rádio FM", "Verificación avanzada": "Verificação avançada",
    "Anti-estafas y anti-phishing": "Anti-fraude e anti-phishing", "Registro de auditoría avanzado": "Registo de auditoria avançado",
    "Roles temporales": "Cargos temporários", "Logros y desafíos": "Conquistas e desafios",
    "Minijuegos y trivia": "Minijogos e perguntas", "Onboarding inteligente": "Integração inteligente",
    "Reportes de usuarios": "Denúncias de utilizadores", "Automatizaciones inteligentes": "Automações inteligentes",
    "Diagnóstico del servidor": "Diagnóstico do servidor", "API e integraciones externas": "API e integrações externas",
    "Publicaciones programadas": "Publicações agendadas"
  }
};


const runtimeTranslations = {
  en: {
    "Centro de moderación": "Moderation center",
    "Gestiona las acciones de moderación de tu comunidad.": "Manage moderation actions in your community.",
    "Sincronizando datos con PostgreSQL...": "Syncing data with PostgreSQL...",
    "Aplicar una sanción": "Apply a punishment",
    "Gestiona las medidas de moderación de los miembros de tu servidor.": "Manage moderation actions for your server members.",
    "Tipo de sanción": "Punishment type",
    "Advertencia": "Warning",
    "Expulsión": "Kick",
    "Baneo": "Ban",
    "Desbaneo": "Unban",
    "ID del usuario que se desea desbanear": "ID of the user to unban",
    "Introduce el usuario o ID de Discord": "Enter the Discord username or ID",
    "Duración del timeout": "Timeout duration",
    "1 minuto": "1 minute",
    "5 minutos": "5 minutes",
    "10 minutos": "10 minutes",
    "30 minutos": "30 minutes",
    "1 hora": "1 hour",
    "6 horas": "6 hours",
    "12 horas": "12 hours",
    "24 horas": "24 hours",
    "7 días": "7 days",
    "Aplicar sanciones progresivas": "Apply progressive punishments",
    "Permite tener en cuenta las reglas progresivas configuradas para los avisos acumulados.": "Applies the progressive rules configured for accumulated warnings.",
    "Motivo": "Reason",
    "Describe el motivo de la sanción...": "Describe the reason for this punishment...",
    "Se registrará una advertencia para el usuario.": "A warning will be recorded for this user.",
    "El usuario será expulsado del servidor.": "The user will be kicked from the server.",
    "El usuario será baneado del servidor.": "The user will be banned from the server.",
    "Se retirará el baneo del usuario indicado.": "The ban will be removed for the specified user.",
    "Aplicar sanción": "Apply punishment",
    "Avisos de usuarios": "User warnings",
    "Configura las medidas automáticas.": "Configure automatic actions.",
    "Registros de moderación": "Moderation records",
    "Buscar usuario, moderador o motivo...": "Search user, moderator or reason...",
    "Buscar usuario, moderador o motivo": "Search user, moderator or reason",
    "Filtrar por tipo de sanción": "Filter by punishment type",
    "Sanción": "Punishment",
    "Todavía no hay sanciones registradas.": "No punishments have been recorded yet.",
    "Buscar por nombre o ID de usuario...": "Search by username or user ID...",
    "Todavía no hay avisos registrados.": "No warnings have been recorded yet.",
    "Advertencias": "Warnings",
    "Timeouts": "Timeouts",
    "Acción": "Action",
    "Todavía no hay registros de moderación.": "No moderation records yet.",
    "Administra las comunidades de Discord en las que tienes permisos de gestión.": "Manage the Discord communities where you have management permissions.",
    "● NEXUS BOT instalado": "● NEXUS BOT installed", "● Bot pendiente de invitar": "● Bot invitation pending",
    "● Sin acceso": "● No access", "● Estado no disponible": "● Status unavailable", "● Comprobando...": "● Checking...",
    "Gestión de la comunidad": "Community management"
  },
  fr: {
    "Centro de moderación": "Centre de modération",
    "Gestiona las acciones de moderación de tu comunidad.": "Gérez les actions de modération de votre communauté.",
    "Sincronizando datos con PostgreSQL...": "Synchronisation des données avec PostgreSQL...",
    "Aplicar una sanción": "Appliquer une sanction",
    "Gestiona las medidas de moderación de los miembros de tu servidor.": "Gérez les mesures de modération des membres de votre serveur.",
    "Tipo de sanción": "Type de sanction",
    "Advertencia": "Avertissement",
    "Expulsión": "Expulsion",
    "Baneo": "Bannissement",
    "Desbaneo": "Débannissement",
    "ID del usuario que se desea desbanear": "ID de l’utilisateur à débannir",
    "Introduce el usuario o ID de Discord": "Saisissez le nom d’utilisateur ou l’ID Discord",
    "Duración del timeout": "Durée du timeout",
    "1 minuto": "1 minute",
    "5 minutos": "5 minutes",
    "10 minutos": "10 minutes",
    "30 minutos": "30 minutes",
    "1 hora": "1 heure",
    "6 horas": "6 heures",
    "12 horas": "12 heures",
    "24 horas": "24 heures",
    "7 días": "7 jours",
    "Aplicar sanciones progresivas": "Appliquer les sanctions progressives",
    "Permite tener en cuenta las reglas progresivas configuradas para los avisos acumulados.": "Applique les règles progressives configurées en fonction des avertissements cumulés.",
    "Motivo": "Motif",
    "Describe el motivo de la sanción...": "Décrivez le motif de la sanction...",
    "Se registrará una advertencia para el usuario.": "Un avertissement sera enregistré pour cet utilisateur.",
    "El usuario será expulsado del servidor.": "L’utilisateur sera expulsé du serveur.",
    "El usuario será baneado del servidor.": "L’utilisateur sera banni du serveur.",
    "Se retirará el baneo del usuario indicado.": "Le bannissement de l’utilisateur indiqué sera levé.",
    "Aplicar sanción": "Appliquer la sanction",
    "Avisos de usuarios": "Avertissements des utilisateurs",
    "Configura las medidas automáticas.": "Configurez les mesures automatiques.",
    "Registros de moderación": "Historique de modération",
    "Buscar usuario, moderador o motivo...": "Rechercher un utilisateur, un modérateur ou un motif...",
    "Buscar usuario, moderador o motivo": "Rechercher un utilisateur, un modérateur ou un motif",
    "Filtrar por tipo de sanción": "Filtrer par type de sanction",
    "Sanción": "Sanction",
    "Todavía no hay sanciones registradas.": "Aucune sanction n’a encore été enregistrée.",
    "Buscar por nombre o ID de usuario...": "Rechercher par nom ou ID utilisateur...",
    "Todavía no hay avisos registrados.": "Aucun avertissement n’a encore été enregistré.",
    "Advertencias": "Avertissements",
    "Timeouts": "Timeouts",
    "Acción": "Action",
    "Todavía no hay registros de moderación.": "Aucun historique de modération pour le moment.",
    "Administra las comunidades de Discord en las que tienes permisos de gestión.": "Gérez les communautés Discord pour lesquelles vous disposez des permissions nécessaires.",
    "● NEXUS BOT instalado": "● NEXUS BOT installé", "● Bot pendiente de invitar": "● Invitation du bot en attente",
    "● Sin acceso": "● Aucun accès", "● Estado no disponible": "● État indisponible", "● Comprobando...": "● Vérification...",
    "Gestión de la comunidad": "Gestion de la communauté"
  },
  de: {
    "Centro de moderación": "Moderationszentrum",
    "Gestiona las acciones de moderación de tu comunidad.": "Verwalte die Moderationsaktionen deiner Community.",
    "Sincronizando datos con PostgreSQL...": "Daten werden mit PostgreSQL synchronisiert...",
    "Aplicar una sanción": "Maßnahme anwenden",
    "Gestiona las medidas de moderación de los miembros de tu servidor.": "Verwalte Moderationsmaßnahmen für Mitglieder deines Servers.",
    "Tipo de sanción": "Art der Maßnahme",
    "Advertencia": "Verwarnung",
    "Expulsión": "Kick",
    "Baneo": "Bann",
    "Desbaneo": "Entbannung",
    "ID del usuario que se desea desbanear": "ID des Nutzers, der entbannt werden soll",
    "Introduce el usuario o ID de Discord": "Discord-Benutzername oder ID eingeben",
    "Duración del timeout": "Timeout-Dauer",
    "1 minuto": "1 Minute",
    "5 minutos": "5 Minuten",
    "10 minutos": "10 Minuten",
    "30 minutos": "30 Minuten",
    "1 hora": "1 Stunde",
    "6 horas": "6 Stunden",
    "12 horas": "12 Stunden",
    "24 horas": "24 Stunden",
    "7 días": "7 Tage",
    "Aplicar sanciones progresivas": "Progressive Maßnahmen anwenden",
    "Permite tener en cuenta las reglas progresivas configuradas para los avisos acumulados.": "Berücksichtigt die für angesammelte Verwarnungen konfigurierten Regeln.",
    "Motivo": "Grund",
    "Describe el motivo de la sanción...": "Grund für die Maßnahme beschreiben...",
    "Se registrará una advertencia para el usuario.": "Für diesen Nutzer wird eine Verwarnung gespeichert.",
    "El usuario será expulsado del servidor.": "Der Nutzer wird vom Server gekickt.",
    "El usuario será baneado del servidor.": "Der Nutzer wird vom Server gebannt.",
    "Se retirará el baneo del usuario indicado.": "Der Bann des angegebenen Nutzers wird aufgehoben.",
    "Aplicar sanción": "Maßnahme anwenden",
    "Avisos de usuarios": "Nutzerverwarnungen",
    "Configura las medidas automáticas.": "Konfiguriere automatische Maßnahmen.",
    "Registros de moderación": "Moderationsprotokoll",
    "Buscar usuario, moderador o motivo...": "Nutzer, Moderator oder Grund suchen...",
    "Buscar usuario, moderador o motivo": "Nutzer, Moderator oder Grund suchen",
    "Filtrar por tipo de sanción": "Nach Maßnahmentyp filtern",
    "Sanción": "Maßnahme",
    "Todavía no hay sanciones registradas.": "Noch keine Maßnahmen erfasst.",
    "Buscar por nombre o ID de usuario...": "Nach Benutzername oder Nutzer-ID suchen...",
    "Todavía no hay avisos registrados.": "Noch keine Verwarnungen erfasst.",
    "Advertencias": "Verwarnungen",
    "Timeouts": "Timeouts",
    "Acción": "Aktion",
    "Todavía no hay registros de moderación.": "Noch keine Moderationseinträge vorhanden.",
    "Administra las comunidades de Discord en las que tienes permisos de gestión.": "Verwalte die Discord-Communities, für die du Verwaltungsberechtigungen hast.",
    "● NEXUS BOT instalado": "● NEXUS BOT installiert", "● Bot pendiente de invitar": "● Bot muss noch eingeladen werden",
    "● Sin acceso": "● Kein Zugriff", "● Estado no disponible": "● Status nicht verfügbar", "● Comprobando...": "● Wird geprüft...",
    "Gestión de la comunidad": "Community-Verwaltung"
  },
  it: {
    "Centro de moderación": "Centro di moderazione",
    "Gestiona las acciones de moderación de tu comunidad.": "Gestisci le azioni di moderazione della tua community.",
    "Sincronizando datos con PostgreSQL...": "Sincronizzazione dei dati con PostgreSQL...",
    "Aplicar una sanción": "Applica una sanzione",
    "Gestiona las medidas de moderación de los miembros de tu servidor.": "Gestisci le misure di moderazione per i membri del tuo server.",
    "Tipo de sanción": "Tipo di sanzione",
    "Advertencia": "Avvertimento",
    "Expulsión": "Espulsione",
    "Baneo": "Ban",
    "Desbaneo": "Rimozione del ban",
    "ID del usuario que se desea desbanear": "ID dell’utente da sbannare",
    "Introduce el usuario o ID de Discord": "Inserisci il nome utente o l’ID Discord",
    "Duración del timeout": "Durata del timeout",
    "1 minuto": "1 minuto",
    "5 minutos": "5 minuti",
    "10 minutos": "10 minuti",
    "30 minutos": "30 minuti",
    "1 hora": "1 ora",
    "6 horas": "6 ore",
    "12 horas": "12 ore",
    "24 horas": "24 ore",
    "7 días": "7 giorni",
    "Aplicar sanciones progresivas": "Applica sanzioni progressive",
    "Permite tener en cuenta las reglas progresivas configuradas para los avisos acumulados.": "Applica le regole progressive configurate per gli avvertimenti accumulati.",
    "Motivo": "Motivo",
    "Describe el motivo de la sanción...": "Descrivi il motivo della sanzione...",
    "Se registrará una advertencia para el usuario.": "Verrà registrato un avvertimento per questo utente.",
    "El usuario será expulsado del servidor.": "L’utente verrà espulso dal server.",
    "El usuario será baneado del servidor.": "L’utente verrà bannato dal server.",
    "Se retirará el baneo del usuario indicado.": "Il ban dell’utente indicato verrà rimosso.",
    "Aplicar sanción": "Applica sanzione",
    "Avisos de usuarios": "Avvertimenti degli utenti",
    "Configura las medidas automáticas.": "Configura le azioni automatiche.",
    "Registros de moderación": "Registri di moderazione",
    "Buscar usuario, moderador o motivo...": "Cerca utente, moderatore o motivo...",
    "Buscar usuario, moderador o motivo": "Cerca utente, moderatore o motivo",
    "Filtrar por tipo de sanción": "Filtra per tipo di sanzione",
    "Sanción": "Sanzione",
    "Todavía no hay sanciones registradas.": "Non sono ancora state registrate sanzioni.",
    "Buscar por nombre o ID de usuario...": "Cerca per nome o ID utente...",
    "Todavía no hay avisos registrados.": "Non sono ancora stati registrati avvertimenti.",
    "Advertencias": "Avvertimenti",
    "Timeouts": "Timeout",
    "Acción": "Azione",
    "Todavía no hay registros de moderación.": "Non ci sono ancora registri di moderazione.",
    "Administra las comunidades de Discord en las que tienes permisos de gestión.": "Gestisci le community Discord per cui disponi delle autorizzazioni necessarie.",
    "● NEXUS BOT instalado": "● NEXUS BOT installato", "● Bot pendiente de invitar": "● Bot in attesa di invito",
    "● Sin acceso": "● Nessun accesso", "● Estado no disponible": "● Stato non disponibile", "● Comprobando...": "● Verifica in corso...",
    "Gestión de la comunidad": "Gestione della community"
  },
  pt: {
    "Centro de moderación": "Centro de moderação",
    "Gestiona las acciones de moderación de tu comunidad.": "Gere as ações de moderação da tua comunidade.",
    "Sincronizando datos con PostgreSQL...": "A sincronizar dados com o PostgreSQL...",
    "Aplicar una sanción": "Aplicar uma sanção",
    "Gestiona las medidas de moderación de los miembros de tu servidor.": "Gere as medidas de moderação dos membros do teu servidor.",
    "Tipo de sanción": "Tipo de sanção",
    "Advertencia": "Aviso",
    "Expulsión": "Expulsão",
    "Baneo": "Banimento",
    "Desbaneo": "Remoção do banimento",
    "ID del usuario que se desea desbanear": "ID do utilizador a desbloquear",
    "Introduce el usuario o ID de Discord": "Introduz o nome de utilizador ou ID do Discord",
    "Duración del timeout": "Duração do timeout",
    "1 minuto": "1 minuto",
    "5 minutos": "5 minutos",
    "10 minutos": "10 minutos",
    "30 minutos": "30 minutos",
    "1 hora": "1 hora",
    "6 horas": "6 horas",
    "12 horas": "12 horas",
    "24 horas": "24 horas",
    "7 días": "7 dias",
    "Aplicar sanciones progresivas": "Aplicar sanções progressivas",
    "Permite tener en cuenta las reglas progresivas configuradas para los avisos acumulados.": "Aplica as regras progressivas configuradas para os avisos acumulados.",
    "Motivo": "Motivo",
    "Describe el motivo de la sanción...": "Descreve o motivo da sanção...",
    "Se registrará una advertencia para el usuario.": "Será registado um aviso para este utilizador.",
    "El usuario será expulsado del servidor.": "O utilizador será expulso do servidor.",
    "El usuario será baneado del servidor.": "O utilizador será banido do servidor.",
    "Se retirará el baneo del usuario indicado.": "O banimento do utilizador indicado será removido.",
    "Aplicar sanción": "Aplicar sanção",
    "Avisos de usuarios": "Avisos dos utilizadores",
    "Configura las medidas automáticas.": "Configura as medidas automáticas.",
    "Registros de moderación": "Registos de moderação",
    "Buscar usuario, moderador o motivo...": "Pesquisar utilizador, moderador ou motivo...",
    "Buscar usuario, moderador o motivo": "Pesquisar utilizador, moderador ou motivo",
    "Filtrar por tipo de sanción": "Filtrar por tipo de sanção",
    "Sanción": "Sanção",
    "Todavía no hay sanciones registradas.": "Ainda não existem sanções registadas.",
    "Buscar por nombre o ID de usuario...": "Pesquisar por nome ou ID de utilizador...",
    "Todavía no hay avisos registrados.": "Ainda não existem avisos registados.",
    "Advertencias": "Avisos",
    "Timeouts": "Timeouts",
    "Acción": "Ação",
    "Todavía no hay registros de moderación.": "Ainda não existem registos de moderação.",
    "Administra las comunidades de Discord en las que tienes permisos de gestión.": "Gere as comunidades Discord para as quais tens permissões de gestão.",
    "● NEXUS BOT instalado": "● NEXUS BOT instalado", "● Bot pendiente de invitar": "● Bot a aguardar convite",
    "● Sin acceso": "● Sem acesso", "● Estado no disponible": "● Estado indisponível", "● Comprobando...": "● A verificar...",
    "Gestión de la comunidad": "Gestão da comunidade"
  }
};

function translateText(value, language) {
  if (typeof value !== "string" || language === "es") return value;

  const dictionary = { ...(translations[language] || translations.es), ...(extraTranslations[language] || {}), ...(runtimeTranslations[language] || {}) };
  const modulesDictionary = moduleTranslations[language] || {};
  const extraModuleLabels = {
    en: { "Comunidad": "Community" },
    fr: { "Comunidad": "Communauté" },
    de: { "Comunidad": "Community" },
    it: { "Comunidad": "Community" },
    pt: { "Comunidad": "Comunidade" }
  };
  const trimmed = value.trim();

  let translated = dictionary[trimmed] || modulesDictionary[trimmed] || extraModuleLabels[language]?.[trimmed];

  if (!translated && trimmed.startsWith("Hola, ")) {
    const username = trimmed.slice(6).replace(". Gestiona tus comunidades desde un solo lugar.", "");
    const greetings = {
      en: `Hello, ${username}. Manage your communities from one place.`,
      fr: `Bonjour, ${username}. Gérez vos communautés depuis un seul endroit.`,
      de: `Hallo, ${username}. Verwalte deine Communities an einem Ort.`,
      it: `Ciao, ${username}. Gestisci le tue community da un unico posto.`,
      pt: `Olá, ${username}. Gere as tuas comunidades num só lugar.`
    };
    translated = greetings[language];
  }

  if (!translated && trimmed.startsWith("Conecta tu cuenta de Discord")) {
    const messages = {
      en: "Connect your Discord account to manage your communities from one place.",
      fr: "Connectez votre compte Discord pour gérer vos communautés depuis un seul endroit.",
      de: "Verbinde dein Discord-Konto, um deine Communities zentral zu verwalten.",
      it: "Collega il tuo account Discord per gestire le tue community da un unico posto.",
      pt: "Liga a tua conta Discord para gerir as tuas comunidades num só lugar."
    };
    translated = messages[language];
  }

  if (!translated && trimmed.startsWith("Estado actual de ")) {
    const name = trimmed.slice("Estado actual de ".length);
    const messages = {
      en: `Current status of ${name}`,
      fr: `État actuel de ${name}`,
      de: `Aktueller Status von ${name}`,
      it: `Stato attuale di ${name}`,
      pt: `Estado atual de ${name}`
    };
    translated = messages[language];
  }


  if (!translated) {
    const count = (pattern) => {
      const match = trimmed.match(pattern);
      return match ? Number(match[1]) : null;
    };
    const timeoutMinutes = count(/^Se aplicará un timeout de (\d+) minutos\.$/);
    const records = count(/^(\d+) registros encontrados\.$/);
    const warningCount = count(/^(\d+) avisos$/);
    const warningsInDb = count(/^(\d+) avisos registrados en PostgreSQL\.$/);
    const downloaded = count(/^CSV descargado con (\d+) registros\.$/);
    if (timeoutMinutes !== null) {
      const messages = {
        en: "A timeout of " + timeoutMinutes + " minutes will be applied.",
        fr: "Un timeout de " + timeoutMinutes + " minutes sera appliqué.",
        de: "Es wird ein Timeout von " + timeoutMinutes + " Minuten angewendet.",
        it: "Verrà applicato un timeout di " + timeoutMinutes + " minuti.",
        pt: "Será aplicado um timeout de " + timeoutMinutes + " minutos."
      };
      translated = messages[language];
    } else if (records !== null) {
      const messages = {
        en: records + " records found.",
        fr: records + " enregistrements trouvés.",
        de: records + " Einträge gefunden.",
        it: records + " registrazioni trovate.",
        pt: records + " registos encontrados."
      };
      translated = messages[language];
    } else if (warningCount !== null) {
      const messages = {
        en: warningCount + " warnings",
        fr: warningCount + " avertissements",
        de: warningCount + " Verwarnungen",
        it: warningCount + " avvertimenti",
        pt: warningCount + " avisos"
      };
      translated = messages[language];
    } else if (warningsInDb !== null) {
      const messages = {
        en: warningsInDb + " warnings recorded in PostgreSQL.",
        fr: warningsInDb + " avertissements enregistrés dans PostgreSQL.",
        de: warningsInDb + " Verwarnungen in PostgreSQL erfasst.",
        it: warningsInDb + " avvertimenti registrati in PostgreSQL.",
        pt: warningsInDb + " avisos registados no PostgreSQL."
      };
      translated = messages[language];
    } else if (downloaded !== null) {
      const messages = {
        en: "CSV downloaded with " + downloaded + " records.",
        fr: "CSV téléchargé avec " + downloaded + " enregistrements.",
        de: "CSV mit " + downloaded + " Einträgen heruntergeladen.",
        it: "CSV scaricato con " + downloaded + " registrazioni.",
        pt: "CSV transferido com " + downloaded + " registos."
      };
      translated = messages[language];
    }
  }

  if (!translated) return value;

  return value.replace(trimmed, translated);
}

function Translate({ children, language }) {
  function walk(node) {
    if (typeof node === "string") {
      return translateText(node, language);
    }

    if (typeof node === "number" || node == null || typeof node === "boolean") {
      return node;
    }

    if (Array.isArray(node)) {
      return node.map((child, index) => (
        <span key={index}>{walk(child)}</span>
      ));
    }

    if (isValidElement(node)) {
      const props = { ...node.props };

      ["aria-label", "title", "placeholder"].forEach((attribute) => {
        if (typeof props[attribute] === "string") {
          props[attribute] = translateText(props[attribute], language);
        }
      });

      if (props.children !== undefined) {
        props.children = walk(props.children);
      }

      return cloneElement(node, props);
    }

    return node;
  }

  return <>{Children.map(children, walk)}</>;
}

function App() {
  const [apiStatus, setApiStatus] = useState("checking");
  const [apiMessage, setApiMessage] = useState("Comprobando conexión...");
  const [reachStats, setReachStats] = useState(null);
  const [reachStatsLoading, setReachStatsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [selectedGuild, setSelectedGuild] = useState(null);
  const [guildBotStatus, setGuildBotStatus] = useState({});
  const [guildsStatusLoading, setGuildsStatusLoading] = useState(false);
  const [serverMenuOpen, setServerMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [supportSearch, setSupportSearch] = useState("");
  const [supportCategory, setSupportCategory] = useState("all");
  const [supportOpenFaq, setSupportOpenFaq] = useState(0);

  const [modules, setModules] = useState([]);
  const [modulesLoading, setModulesLoading] = useState(false);
  const [modulesError, setModulesError] = useState("");
  const [updatingModule, setUpdatingModule] = useState(null);

  const [settings, setSettings] = useState({
    language: "es",
    timezone: "Europe/Madrid"
  });
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [settingsMessage, setSettingsMessage] = useState("");
  // Estado visual de la sección de Moderación.
const [moderationType, setModerationType] = useState("warn");
const [moderationView, setModerationView] = useState("main");
const [moderationSearch, setModerationSearch] = useState("");
const [moderationDateFrom, setModerationDateFrom] = useState("");
const [moderationDateTo, setModerationDateTo] = useState("");
const [moderationRefreshMessage, setModerationRefreshMessage] = useState("");
const [moderationHistorySearch, setModerationHistorySearch] = useState("");
const [moderationHistoryType, setModerationHistoryType] = useState("all");
const [moderationHistoryDateFrom, setModerationHistoryDateFrom] = useState("");
const [moderationHistoryDateTo, setModerationHistoryDateTo] = useState("");
const [moderationTarget, setModerationTarget] = useState("");
const [moderationReason, setModerationReason] = useState("");
const [moderationDuration, setModerationDuration] = useState("10");
const [moderationProgressive, setModerationProgressive] = useState(true);
const [moderationCases, setModerationCases] = useState([]);
const [moderationCounts, setModerationCounts] = useState({ total: 0, warns: 0, timeouts: 0, kicks: 0, bans: 0, unbans: 0 });
const [moderationLoading, setModerationLoading] = useState(false);
const [moderationError, setModerationError] = useState("");
const [moderationTotal, setModerationTotal] = useState(0);
const [moderationRefreshKey, setModerationRefreshKey] = useState(0);
const [moderationSaving, setModerationSaving] = useState(false);
const [moderationActionMessage, setModerationActionMessage] = useState("");
const [progressiveSaveMessage, setProgressiveSaveMessage] = useState("");


const [progressiveEnabled, setProgressiveEnabled] = useState(true);

const [progressiveRules, setProgressiveRules] = useState([
  { id: 1, warnings: 1, action: "warn", duration: 0 },
  { id: 2, warnings: 2, action: "warn", duration: 0 },
  { id: 3, warnings: 3, action: "timeout", duration: 10 },
  { id: 4, warnings: 4, action: "timeout", duration: 30 },
  { id: 5, warnings: 5, action: "timeout", duration: 60 },
  { id: 6, warnings: 6, action: "timeout", duration: 360 },
  { id: 7, warnings: 7, action: "timeout", duration: 1440 },
  { id: 8, warnings: 8, action: "timeout", duration: 10080 }
]);

const getModerationMetadata = (item) => {
  if (!item?.metadata) return {};
  if (typeof item.metadata === "string") {
    try { return JSON.parse(item.metadata); } catch { return {}; }
  }
  return item.metadata;
};

const getProgressiveResult = (item) =>
  getModerationMetadata(item).progressive_result || null;

const getModerationStatusLabel = (status) => ({
  completed: "Completada",
  pending: "Pendiente",
  processing: "En proceso",
  failed: "Fallida",
  cancelled: "Cancelada",
  recorded: "Registrada"
}[status] || status || "Desconocido");

const getModerationActionLabel = (action) => ({
  warn: "Advertencia",
  timeout: "Timeout",
  kick: "Expulsión",
  ban: "Baneo",
  unban: "Desbaneo"
}[action] || action || "Desconocida");

const getProgressiveSummary = (item) => {
  const metadata = getModerationMetadata(item);
  const result = metadata.progressive_result;

  if (!result) {
    if (metadata.progressive !== true) return "—";
    return item.status === "completed"
      ? "Sin resultado guardado"
      : "Pendiente de evaluación";
  }

  const rawAction = String(result.action_type || "").toLowerCase();
  const action = ["unknown", "none", "null"].includes(rawAction)
    ? "Sin regla configurada"
    : (rawAction ? getModerationActionLabel(result.action_type) : "Sin regla configurada");
  const warnings = result.warning_count
    ? `${result.warning_count} avisos`
    : "";
  const duration = result.duration_minutes
    ? `${result.duration_minutes} min`
    : "";
  const details = [warnings, duration].filter(Boolean).join(" · ");

  if (result.applied === true) {
    return [action, details, "Aplicada"].filter(Boolean).join(" · ");
  }
  if (result.attempted === true) {
    return [action, details, "No aplicada"].filter(Boolean).join(" · ");
  }
  return [action, details, "No ejecutada"].filter(Boolean).join(" · ");
};

const getModerationStatusStyle = (status) => {
  const styles = {
    completed: { color: "#79ddb5", background: "rgba(67,217,157,0.12)" },
    pending: { color: "#f4c76b", background: "rgba(244,199,107,0.12)" },
    processing: { color: "#8fc5ff", background: "rgba(88,170,255,0.12)" },
    failed: { color: "#ff9ba9", background: "rgba(255,100,120,0.12)" },
    cancelled: { color: "#b8bfd1", background: "rgba(184,191,209,0.12)" },
    recorded: { color: "#b8bfd1", background: "rgba(184,191,209,0.12)" }
  };
  return styles[status] || { color: "#b8bfd1", background: "rgba(184,191,209,0.12)" };
};

const exportModerationCsv = () => {
  const headers = [
    "Usuario", "Acción", "Motivo", "Moderador", "Fecha", "Estado",
    "Sanción progresiva", "Avisos acumulados", "Duración automática (minutos)",
    "Resultado progresivo"
  ];

  const rows = moderationCases.map((item) => {
    const metadata = getModerationMetadata(item);
    const progressive = metadata.progressive_result || null;

    return [
      item.target_username || item.target_user_id || "Desconocido",
      getModerationActionLabel(item.action_type),
      item.reason || "",
      item.moderator_username || item.moderator_user_id || "Desconocido",
      item.created_at ? new Date(item.created_at).toLocaleString() : "",
      getModerationStatusLabel(item.status),
      progressive?.action_type
        ? (["unknown", "none", "null"].includes(String(progressive.action_type).toLowerCase())
            ? "Sin regla configurada"
            : getModerationActionLabel(progressive.action_type))
        : (metadata.progressive === true ? "Sin regla configurada" : "—"),
      progressive?.warning_count ?? "",
      progressive?.duration_minutes ?? "",
      progressive
        ? (progressive.applied === true ? "Aplicada" : progressive.attempted === true ? "No aplicada" : "No ejecutada")
        : (metadata.progressive === true
            ? (item.status === "completed" ? "Sin resultado guardado" : "Pendiente de evaluación")
            : "—")
    ];
  });

  const csvContent = [headers, ...rows]
    .map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
  const blob = new Blob(["\uFEFF", csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `nexus-registros-moderacion-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  setModerationRefreshMessage(`CSV descargado con ${moderationCases.length} registros.`);
};

  const language = settings.language || "es";

  useEffect(() => {
    if (activeSection !== "Moderación" || !selectedGuild) return;
    let active = true;
    async function loadModeration() {
      setModerationLoading(true);
      setModerationError("");
      try {
        const base = `/api/guilds/${selectedGuild.id}/moderation`;
        const params = new URLSearchParams({
          search: moderationView === "history" ? moderationHistorySearch : moderationSearch,
          type: moderationView === "history" ? moderationHistoryType : (moderationView === "logs" ? moderationType : "all"),
          from: moderationView === "history" ? moderationHistoryDateFrom : moderationDateFrom,
          to: moderationView === "history" ? moderationHistoryDateTo : moderationDateTo,
          limit: "200"
        });
        const [summaryResponse, casesResponse] = await Promise.all([
          fetch(base, { credentials: "include" }),
          fetch(`${base}/cases?${params.toString()}`, { credentials: "include" })
        ]);
        const summary = await summaryResponse.json();
        const casesData = await casesResponse.json();
        if (!summaryResponse.ok || !summary.success) throw new Error(summary.message || "No se pudo cargar la moderación.");
        if (!casesResponse.ok || !casesData.success) throw new Error(casesData.message || "No se pudo cargar el historial.");
        if (!active) return;
        setModerationCounts(summary.counts || { total: 0, warns: 0, timeouts: 0, kicks: 0, bans: 0, unbans: 0 });
        setProgressiveEnabled(Boolean(summary.settings?.progressive_enabled));
        setProgressiveRules((summary.rules || []).map((rule) => ({
          id: rule.id, warnings: rule.warning_count, action: rule.action_type,
          duration: rule.duration_minutes || 0, enabled: rule.enabled
        })));
        setModerationCases(casesData.cases || []);
        setModerationTotal(casesData.total || 0);
      } catch (error) {
        if (active) setModerationError(error.message || "Error cargando moderación.");
      } finally {
        if (active) setModerationLoading(false);
      }
    }
    loadModeration();
    return () => { active = false; };
  }, [activeSection, selectedGuild?.id, moderationView, moderationHistorySearch, moderationHistoryType, moderationHistoryDateFrom, moderationHistoryDateTo, moderationSearch, moderationType, moderationDateFrom, moderationDateTo, moderationRefreshKey]);

  async function saveProgressiveEnabled(enabled) {
    if (!selectedGuild || moderationSaving) return;
    setModerationSaving(true);
    setModerationError("");
    try {
      const response = await fetch(`/api/guilds/${selectedGuild.id}/moderation/settings`, {
        method: "PATCH", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progressive_enabled: enabled })
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "No se pudo guardar.");
      setProgressiveEnabled(data.settings.progressive_enabled);
    } catch (error) {
      setModerationError(error.message);
    } finally { setModerationSaving(false); }
  }

  async function saveProgressiveRule(rule) {
    if (!selectedGuild || moderationSaving) return;

    const warningCount = Number(rule.warnings);
    const duration = Number(rule.duration);
    const isExistingRule = Number.isInteger(Number(rule.id)) && Number(rule.id) > 0;

    if (!Number.isInteger(warningCount) || warningCount < 1) {
      setModerationError("El número de avisos debe ser al menos 1.");
      return;
    }

    if (
      rule.action === "timeout" &&
      (!Number.isInteger(duration) || duration < 1 || duration > 40320)
    ) {
      setModerationError("La duración debe estar entre 1 y 40320 minutos.");
      return;
    }

    setModerationSaving(true);
    setModerationError("");
    setProgressiveSaveMessage("");

    try {
      const endpoint = isExistingRule
        ? `/api/guilds/${selectedGuild.id}/moderation/rules/${rule.id}`
        : `/api/guilds/${selectedGuild.id}/moderation/rules`;

      const response = await fetch(endpoint, {
        method: isExistingRule ? "PATCH" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          warning_count: warningCount,
          action_type: rule.action,
          duration_minutes: rule.action === "timeout" ? duration : null
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "No se pudo guardar la regla.");
      }

      const savedRule = {
        id: data.rule.id,
        warnings: data.rule.warning_count,
        action: data.rule.action_type,
        duration: data.rule.duration_minutes || 0,
        enabled: data.rule.enabled
      };

      setProgressiveRules((rules) =>
        rules.map((item) =>
          String(item.id) === String(rule.id) ? savedRule : item
        ).filter((item, index, all) =>
          all.findIndex((candidate) => String(candidate.id) === String(item.id)) === index
        )
      );

      setProgressiveSaveMessage(
        isExistingRule
          ? "Regla actualizada correctamente en PostgreSQL."
          : "Regla creada correctamente en PostgreSQL."
      );
      setModerationRefreshKey((key) => key + 1);
    } catch (error) {
      setModerationError(error.message || "Error al guardar la regla.");
    } finally {
      setModerationSaving(false);
    }
  }

  async function applyModerationCase() {
    if (!selectedGuild || moderationSaving) return;

    const targetUserId = moderationTarget.trim();
    const reason = moderationReason.trim();

    if (!/^\d{15,22}$/.test(targetUserId)) {
      setModerationError("Introduce un ID de usuario de Discord válido (15–22 números). No se admite solo el nombre.");
      setModerationActionMessage("");
      return;
    }

    if (!reason) {
      setModerationError("Debes indicar el motivo de la sanción.");
      setModerationActionMessage("");
      return;
    }

    const durationMinutes = moderationType === "timeout"
      ? Number(moderationDuration)
      : null;

    if (
      moderationType === "timeout" &&
      (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 40320)
    ) {
      setModerationError("La duración del timeout debe estar entre 1 y 40320 minutos.");
      setModerationActionMessage("");
      return;
    }

    setModerationSaving(true);
    setModerationError("");
    setModerationActionMessage("");

    try {
      const response = await fetch(
        `/api/guilds/${selectedGuild.id}/moderation/cases`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            target_user_id: targetUserId,
            action_type: moderationType,
            reason,
            duration_minutes: durationMinutes,
            metadata: {
              progressive: moderationType === "warn" && moderationProgressive
            }
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || data.message || "No se pudo registrar la solicitud de sanción.");
      }

      setModerationActionMessage(
        data.message || "Solicitud registrada y pendiente de ejecución por NEXUS BOT."
      );
      setModerationTarget("");
      setModerationReason("");
      setModerationRefreshKey((key) => key + 1);
    } catch (error) {
      setModerationError(error.message || "Error al registrar la sanción.");
    } finally {
      setModerationSaving(false);
    }
  }

  async function deleteProgressiveRule(ruleId) {
    if (Number(ruleId) < 0) {
      setProgressiveRules((rules) => rules.filter((rule) => String(rule.id) !== String(ruleId)));
      return;
    }
    if (!selectedGuild || moderationSaving || !Number.isInteger(Number(ruleId))) return;
    setModerationSaving(true);
    setModerationError("");
    try {
      const response = await fetch(`/api/guilds/${selectedGuild.id}/moderation/rules/${ruleId}`, {
        method: "DELETE", credentials: "include"
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "No se pudo eliminar la regla.");
      setProgressiveRules((rules) => rules.filter((rule) => String(rule.id) !== String(ruleId)));
    } catch (error) { setModerationError(error.message); }
    finally { setModerationSaving(false); }
  }


  useEffect(() => {
    let active = true;

    async function checkApi() {
      try {
        const response = await fetch("/api/status", {
          credentials: "include"
        });

        if (!response.ok) throw new Error("API no disponible");

        const data = await response.json();

        if (active && data.success) {
          setApiStatus("online");
          setApiMessage("Backend conectado correctamente");
        }
      } catch {
        if (active) {
          setApiStatus("offline");
          setApiMessage("Backend desconectado");
        }
      }
    }

    checkApi();
    const interval = setInterval(checkApi, 15000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadReachStats() {
      try {
        const response = await fetch("/api/stats", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error("Stats unavailable");
        if (active) setReachStats(data);
      } catch (error) {
        if (active) setReachStats(null);
      } finally {
        if (active) setReachStatsLoading(false);
      }
    }

    loadReachStats();
    const interval = setInterval(loadReachStats, 60000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include"
        });

        if (response.status === 401) {
          if (active) setUser(null);
          return;
        }

        if (!response.ok) throw new Error("No se pudo consultar la sesión");

        const data = await response.json();

        if (active && data.authenticated) {
          const guilds = data.guilds || data.user.guilds || [];

          setUser({ ...data.user, guilds });

          const nexusGaming = guilds.find(
            (guild) => guild.name === "Nexus Gaming"
          );

          setSelectedGuild(nexusGaming || guilds[0] || null);
        }
      } catch (error) {
        console.error("Error consultando usuario:", error);
      } finally {
        if (active) setAuthLoading(false);
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (activeSection !== "Mis servidores" || !user?.guilds?.length) {
      setGuildsStatusLoading(false);
      return;
    }

    let active = true;
    const guildList = user.guilds;

    async function checkGuilds() {
      setGuildsStatusLoading(true);

      const entries = await Promise.all(guildList.map(async (guild) => {
        try {
          const response = await fetch(
            `/api/guilds/${guild.id}/modules`,
            { credentials: "include" }
          );

          const data = await response.json().catch(() => ({}));

          if (response.ok) {
            return [guild.id, {
              status: "installed",
              premium: data.premium || { active: false, permanent: false, trial: false },
              message: "NEXUS BOT está registrado y listo para configurarse."
            }];
          }

          if (response.status === 409) {
            return [guild.id, { status: "not_installed", message: "NEXUS BOT no está instalado en este servidor." }];
          }

          if (response.status === 503 && data.registrationPending) {
            return [guild.id, {
              status: "sync_pending",
              message: "NEXUS BOT no está sincronizado con PostgreSQL. Si ya aparece en tu servidor, no lo invites de nuevo."
            }];
          }

          if (response.status === 403) {
            return [guild.id, { status: "no_access", message: "No se pudo verificar el acceso de gestión." }];
          }

          return [guild.id, { status: "error", message: "No se pudo comprobar el estado. Inténtalo de nuevo." }];
        } catch {
          return [guild.id, { status: "error", message: "No se pudo conectar con NEXUS CONTROL." }];
        }
      }));

      if (active) {
        setGuildBotStatus(Object.fromEntries(entries));
        setGuildsStatusLoading(false);
      }
    }

    checkGuilds();

    return () => {
      active = false;
    };
  }, [activeSection, user]);

  useEffect(() => {
    if (activeSection !== "Módulos" && activeSection !== "Dashboard") return;

    if (!user || !selectedGuild) {
      setModules([]);
      setModulesError("Inicia sesión y selecciona un servidor para consultar sus módulos.");
      return;
    }

    let active = true;

    async function loadModules() {
      setModulesLoading(true);
      setModulesError("");

      try {
        const response = await fetch(
          `/api/guilds/${selectedGuild.id}/modules`,
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            (response.status === 409
              ? "El bot todavía no está registrado en este servidor."
              : "No se pudieron cargar los módulos.")
          );
        }

        if (active) setModules(data.modules || []);
      } catch (error) {
        if (active) {
          setModules([]);
          setModulesError(error.message);
        }
      } finally {
        if (active) setModulesLoading(false);
      }
    }

    loadModules();

    return () => {
      active = false;
    };
  }, [activeSection, selectedGuild, user]);

  // Carga el idioma y la zona horaria de cada servidor seleccionado.
  useEffect(() => {
    if (!user || !selectedGuild) {
      setSettings({ language: "es", timezone: "Europe/Madrid" });
      return;
    }

    let active = true;

    async function loadSettings() {
      try {
        const response = await fetch(
          `/api/guilds/${selectedGuild.id}/settings`,
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "No se pudo cargar la configuración.");
        }

        if (active) {
          setSettings({
            language: data.settings?.language || "es",
            timezone: data.settings?.timezone || "Europe/Madrid"
          });
        }
      } catch (error) {
        if (active && activeSection === "Configuración") {
          setSettingsError(error.message);
        }
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, [selectedGuild, user]);

  useEffect(() => {
    if (activeSection !== "Configuración") return;

    if (!user || !selectedGuild) {
      setSettingsError("Inicia sesión y selecciona un servidor para consultar su configuración.");
    }
  }, [activeSection, user, selectedGuild]);

  function loginWithDiscord() {
    window.location.href = "/api/auth/discord";
  }

  async function logout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include"
      });

      setUser(null);
      setSelectedGuild(null);
      setServerMenuOpen(false);
      setActiveSection("Dashboard");
      setModules([]);
      setSettingsError("");
      setSettingsMessage("");
    } catch (error) {
      console.error("Error cerrando sesión:", error);
    }
  }

  function selectGuild(guild) {
    setSelectedGuild(guild);
    setServerMenuOpen(false);
    setModules([]);
    setSettingsError("");
    setSettingsMessage("");
  }

  function navigate(section) {
    setActiveSection(section);
    setServerMenuOpen(false);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setSearchQuery("");
    setNotificationsOpen(false);
  }

  async function toggleModule(module) {
    if (!selectedGuild || updatingModule) return;

    setUpdatingModule(module.id);
    setModulesError("");

    try {
      const response = await fetch(
        `/api/guilds/${selectedGuild.id}/modules/${module.id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ enabled: !module.enabled })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "No se pudo modificar el módulo.");
      }

      setModules((current) =>
        current.map((item) =>
          item.id === module.id
            ? {
                ...item,
                enabled: data.module.enabled,
                configured_enabled: data.module.enabled
              }
            : item
        )
      );
    } catch (error) {
      setModulesError(error.message);
    } finally {
      setUpdatingModule(null);
    }
  }

  function updateSetting(field, value) {
    setSettings((current) => ({ ...current, [field]: value }));
    setSettingsMessage("");
    setSettingsError("");
  }

  async function saveSettings() {
    if (!selectedGuild || settingsSaving) return;

    setSettingsSaving(true);
    setSettingsError("");
    setSettingsMessage("");

    try {
      const response = await fetch(
        `/api/guilds/${selectedGuild.id}/settings`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: settings.language,
            timezone: settings.timezone
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "No se pudo guardar la configuración.");
      }

      setSettings({
        language: data.settings?.language || settings.language,
        timezone: data.settings?.timezone || settings.timezone
      });

      setSettingsMessage(
        data.message || "Configuración actualizada correctamente."
      );
    } catch (error) {
      setSettingsError(error.message);
    } finally {
      setSettingsSaving(false);
    }
  }

  const guilds = user?.guilds || [];

  const freeModules = modules.filter(
    (module) => String(module.tier).toUpperCase() === "FREE"
  );

  const premiumModules = modules.filter(
    (module) => String(module.tier).toUpperCase() === "PREMIUM"
  );

  const enabledModules = modules.filter((module) => module.enabled).length;

  function renderDashboard() {
    const reachCopy = {
      es: { title: "Miembros estimados alcanzados", detail: "Suma de miembros en servidores con NEXUS BOT", servers: "servidores sincronizados", updated: "Última actualización", pending: "Esperando datos del bot" },
      en: { title: "Estimated member reach", detail: "Combined members across servers with NEXUS BOT", servers: "servers synchronized", updated: "Last updated", pending: "Waiting for bot data" },
      fr: { title: "Membres estimés atteints", detail: "Total des membres des serveurs avec NEXUS BOT", servers: "serveurs synchronisés", updated: "Dernière mise à jour", pending: "En attente des données du bot" },
      de: { title: "Geschätzte erreichte Mitglieder", detail: "Mitglieder insgesamt auf Servern mit NEXUS BOT", servers: "Server synchronisiert", updated: "Zuletzt aktualisiert", pending: "Warte auf Bot-Daten" },
      it: { title: "Membri stimati raggiunti", detail: "Totale membri nei server con NEXUS BOT", servers: "server sincronizzati", updated: "Ultimo aggiornamento", pending: "In attesa dei dati del bot" },
      pt: { title: "Membros estimados alcançados", detail: "Total de membros nos servidores com NEXUS BOT", servers: "servidores sincronizados", updated: "Última atualização", pending: "Aguardando dados do bot" }
    }[language] || {
      title: "Miembros estimados alcanzados", detail: "Suma de miembros en servidores con NEXUS BOT", servers: "servidores sincronizados", updated: "Última actualización", pending: "Esperando datos del bot"
    };
    const reachNumber = reachStats
      ? new Intl.NumberFormat(language).format(reachStats.estimated_members)
      : "—";
    const reachUpdated = reachStats?.updated_at
      ? new Date(reachStats.updated_at).toLocaleString(language)
      : reachCopy.pending;
    return (
      <>
        <div
          className="nexus-hero-banner"
          style={{
            width: "100%",
            marginBottom: "26px",
            overflow: "hidden",
            borderRadius: "16px",
            border: "1px solid rgba(56, 139, 255, 0.35)",
            boxShadow: "0 8px 30px rgba(0, 100, 255, 0.14)"
          }}
        >
          <img
            src="/nexus-control-banner.png"
            alt="NEXUS CONTROL - Tu panel de control para NEXUS BOT"
            style={{
              display: "block",
              width: "100%",
              height: "auto",
              objectFit: "cover"
            }}
          />
        </div>

        <div className="welcome">
          <div>
            <span className="eyebrow">
              <Zap size={14} /> CENTRO DE CONTROL
            </span>

            <h1>
              Bienvenido a <span>NEXUS CONTROL</span>
            </h1>

            <p>
              {user
                ? `Hola, ${user.global_name || user.username}. Gestiona tus comunidades desde un solo lugar.`
                : "Conecta tu cuenta de Discord para gestionar tus comunidades desde un solo lugar."}
            </p>

            {!user && (
              <button onClick={loginWithDiscord} style={{ marginTop: "18px", cursor: "pointer" }}>
                Conectar con Discord <ArrowUpRight size={16} />
              </button>
            )}
          </div>

          <div className="status-pill">
            <i />
            Sistema preparado
          </div>
        </div>

        <div className="section-heading">
          <div>
            <h2>Resumen general</h2>
            <p>
              {selectedGuild
                ? `Estado actual de ${selectedGuild.name}`
                : "Estado actual de tu servidor"}
            </p>
          </div>

          <button className="date-button">
            Últimos 30 días <ChevronDown size={15} />
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <span>Servidores</span>
              <div className="stat-icon blue"><Server /></div>
            </div>
            <strong>{String(guilds.length).padStart(2, "0")}</strong>
            <small>Servidores que puedes administrar</small>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Módulos</span>
              <div className="stat-icon purple"><Puzzle /></div>
            </div>
            <strong>{modules.length || 46}</strong>
            <small>Módulos disponibles</small>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Estado de la API</span>
              <div className="stat-icon cyan"><Activity /></div>
            </div>

            <strong className={apiStatus === "online" ? "online" : ""}>
              {apiStatus === "checking"
                ? "Comprobando"
                : apiStatus === "online" ? "Conectada" : "Desconectada"}
            </strong>

            <small>{apiMessage}</small>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>{reachCopy.title}</span>
              <div className="stat-icon cyan"><Users /></div>
            </div>
            <strong>{reachStatsLoading ? "…" : reachNumber}</strong>
            <small>{reachCopy.detail}</small>
            <small>
              {reachStats
                ? `${reachStats.tracked_servers} ${reachCopy.servers} · ${reachCopy.updated}: ${reachUpdated}`
                : reachCopy.pending}
            </small>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Planes</span>
              <div className="stat-icon gold"><Crown /></div>
            </div>
            <strong>FREE / PREMIUM</strong>
            <small>Planes disponibles para cada comunidad</small>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="panel-card activity-card">
            <div className="panel-heading">
              <div>
                <h3>Actividad del sistema</h3>
                <p>Estado de los componentes</p>
              </div>

              <span className="live-tag">
                {apiStatus === "online" ? "API EN LÍNEA" : "COMPROBANDO API"}
              </span>
            </div>

            <div className="activity-row">
              <div className="activity-icon blue"><Database /></div>
              <div>
                <strong>Base de datos</strong>
                <span>PostgreSQL · Cloudflare Hyperdrive</span>
              </div>
              <span className="component-status">Configurada</span>
            </div>

            <div className="activity-row">
              <div className="activity-icon purple"><Globe /></div>
              <div>
                <strong>Autenticación Discord</strong>
                <span>OAuth2</span>
              </div>
              <span className={`component-status ${user ? "" : "pending"}`}>
                {user ? "Conectada" : "Pendiente"}
              </span>
            </div>

            <div className="activity-row">
              <div className="activity-icon cyan"><Cpu /></div>
              <div>
                <strong>Backend NEXUS CONTROL</strong>
                <span>{apiMessage}</span>
              </div>

              <span className={`component-status ${apiStatus !== "online" ? "pending" : ""}`}>
                {apiStatus === "online"
                  ? "Conectado"
                  : apiStatus === "checking" ? "Comprobando" : "Desconectado"}
              </span>
            </div>

            {user && (
              <div className="activity-row">
                <div className="activity-icon blue"><Users /></div>
                <div>
                  <strong>Cuenta Discord</strong>
                  <span>{user.username}</span>
                </div>
                <span className="component-status">Autenticada</span>
              </div>
            )}
          </div>

          <div className="panel-card quick-card">
            <div className="panel-heading">
              <div>
                <h3>Accesos rápidos</h3>
                <p>Herramientas principales</p>
              </div>
            </div>

            <button onClick={() => navigate("Módulos")}>
              <Puzzle /><span>Gestionar módulos</span><ArrowUpRight />
            </button>

            <button onClick={() => navigate("Moderación")}>
              <ShieldCheck /><span>Centro de moderación</span><ArrowUpRight />
            </button>

            <button onClick={() => navigate("Configuración")}>
              <Settings /><span>Configuración</span><ArrowUpRight />
            </button>
          </div>
        </div>

        {user && guilds.length > 0 && (
          <div className="panel-card" style={{ marginTop: "24px", padding: "22px" }}>
            <div className="panel-heading">
              <div>
                <h3>Mis servidores de Discord</h3>
                <p>Selecciona la comunidad que quieres gestionar</p>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "18px" }}>
              {guilds.map((guild) => (
                <button
                  type="button"
                  key={guild.id}
                  onClick={() => selectGuild(guild)}
                  aria-pressed={selectedGuild?.id === guild.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px",
                    borderRadius: "12px",
                    cursor: "pointer",
                    border: selectedGuild?.id === guild.id
                      ? "1px solid #388bff"
                      : "1px solid rgba(255,255,255,0.12)",
                    background: selectedGuild?.id === guild.id
                      ? "rgba(56,139,255,0.15)"
                      : "rgba(255,255,255,0.04)",
                    color: "inherit"
                  }}
                >
                  {guild.icon ? (
                    <img src={guild.icon} alt="" style={{ width: "36px", height: "36px", borderRadius: "10px", objectFit: "cover" }} />
                  ) : <Server size={24} />}

                  <span>{guild.name}</span>
                  {selectedGuild?.id === guild.id && <Check size={16} color="#388bff" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </>
    );
  }

  function renderModules() {
    return (
      <>
        <div className="welcome">
          <div>
            <span className="eyebrow"><Puzzle size={14} /> GESTIÓN DEL SERVIDOR</span>
            <h1>Gestión de <span>módulos</span></h1>
            <p>Activa y configura los módulos disponibles para tu comunidad.</p>
          </div>

          <div className="status-pill">
            <i />
            {selectedGuild?.name || "Sin servidor"}
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-top"><span>Total de módulos</span><div className="stat-icon blue"><Puzzle /></div></div>
            <strong>{modules.length || 46}</strong>
            <small>Módulos disponibles</small>
          </div>

          <div className="stat-card">
            <div className="stat-top"><span>Activados</span><div className="stat-icon cyan"><Power /></div></div>
            <strong>{enabledModules}</strong>
            <small>Módulos activos en este servidor</small>
          </div>

          <div className="stat-card">
            <div className="stat-top"><span>FREE</span><div className="stat-icon blue"><Check /></div></div>
            <strong>{modules.length ? freeModules.length : "—"}</strong>
            <small>Módulos gratuitos</small>
          </div>

          <div className="stat-card">
            <div className="stat-top"><span>PREMIUM</span><div className="stat-icon gold"><Crown /></div></div>
            <strong>{modules.length ? premiumModules.length : "—"}</strong>
            <small>Módulos exclusivos</small>
          </div>
        </div>

        {modulesError && (
          <div className="panel-card" style={{ marginTop: "22px", borderColor: "rgba(255, 100, 120, 0.4)", display: "flex", alignItems: "center", gap: "12px", color: "#ff9ba9" }}>
            <AlertCircle size={20} />
            <span>{modulesError}</span>
          </div>
        )}

        {modulesLoading ? (
          <div className="panel-card" style={{ marginTop: "22px", padding: "45px", textAlign: "center" }}>
            <RefreshCw size={28} style={{ color: "#58aaff", animation: "spin 1s linear infinite" }} />
            <h3>Cargando módulos...</h3>
            <p style={{ color: "#aeb9d5", fontSize: "12px" }}>Consultando la configuración del servidor.</p>
          </div>
        ) : modules.length > 0 ? (
          <>
            {[
              { title: "Módulos gratuitos", description: "Disponibles sin suscripción.", items: freeModules, tier: "FREE" },
              { title: "Módulos Premium", description: "Requieren una suscripción NEXUS BOT PREMIUM.", items: premiumModules, tier: "PREMIUM" }
            ].map((group) => (
              <div key={group.tier} style={{ marginTop: "28px" }}>
                <div className="section-heading">
                  <div><h2>{group.title}</h2><p>{group.description}</p></div>
                  <span className="live-tag">{group.items.length} MÓDULOS</span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "15px" }}>
                  {group.items.map((module) => {
                    const busy = updatingModule === module.id;

                    return (
                      <div className="panel-card" key={module.id} style={{ padding: "18px", borderColor: module.enabled ? "rgba(67, 217, 157, 0.35)" : undefined }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                          <div className={`stat-icon ${group.tier === "PREMIUM" ? "gold" : "blue"}`}>
                            {group.tier === "PREMIUM" ? <Crown size={18} /> : <Puzzle size={18} />}
                          </div>

                          <span className="live-tag" style={{
                            background: group.tier === "PREMIUM" ? "rgba(255,190,65,0.13)" : "rgba(49,131,255,0.14)",
                            color: group.tier === "PREMIUM" ? "#ffd27b" : "#78baff"
                          }}>{group.tier}</span>
                        </div>

                        <h3 style={{ fontSize: "14px", margin: "16px 0 7px" }}>
                          {currentModuleTranslations[language]?.[module.name] || moduleTranslations[language]?.[module.name] || module.name}
                        </h3>

                        <p style={{ fontSize: "10px", color: "#9eabc9", margin: "0 0 17px", wordBreak: "break-word" }}>
                          ID: {module.id}
                        </p>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", borderTop: "1px solid rgba(135,151,207,0.13)", paddingTop: "14px" }}>
                          <span style={{ fontSize: "10px", color: module.enabled ? "#70ddb0" : "#a1adca" }}>
                            {module.enabled ? "Activado" : "Desactivado"}
                          </span>

                          <button
                            type="button"
                            disabled={Boolean(updatingModule)}
                            onClick={() => toggleModule(module)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "7px",
                              border: "1px solid rgba(86,140,255,0.35)",
                              borderRadius: "9px",
                              padding: "8px 11px",
                              background: module.enabled ? "rgba(30,151,110,0.16)" : "rgba(46,90,177,0.2)",
                              color: module.enabled ? "#79ddb5" : "#9bc5ff",
                              cursor: busy ? "wait" : "pointer",
                              fontSize: "10px",
                              opacity: updatingModule && !busy ? 0.55 : 1
                            }}
                          >
                            {busy ? <RefreshCw size={13} /> : module.enabled ? <Power size={13} /> : <Check size={13} />}
                            {busy ? "Guardando..." : module.enabled ? "Desactivar" : "Activar"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </>
        ) : !modulesError ? (
          <div className="panel-card" style={{ marginTop: "22px", padding: "30px" }}>
            <p style={{ color: "#aeb9d5" }}>No hay módulos disponibles para mostrar.</p>
          </div>
        ) : null}
      </>
    );
  }

  function renderSettings() {
    return (
      <>
        <div className="welcome">
          <div>
            <span className="eyebrow"><Settings size={14} /> SISTEMA</span>
            <h1>Configuración <span>general</span></h1>
            <p>Personaliza las preferencias de tu servidor de Discord.</p>
          </div>

          <div className="status-pill"><i />{selectedGuild?.name || "Sin servidor"}</div>
        </div>

        {settingsError && (
          <div className="panel-card" style={{ marginTop: "22px", display: "flex", alignItems: "center", gap: "12px", color: "#ff9ba9", borderColor: "rgba(255, 100, 120, 0.4)" }}>
            <AlertCircle size={20} /><span>{settingsError}</span>
          </div>
        )}

        {settingsMessage && (
          <div className="panel-card" style={{ marginTop: "22px", display: "flex", alignItems: "center", gap: "12px", color: "#79ddb5", borderColor: "rgba(67, 217, 157, 0.35)" }}>
            <Check size={20} /><span>{settingsMessage}</span>
          </div>
        )}

        {settingsLoading ? (
          <div className="panel-card" style={{ marginTop: "22px", padding: "45px", textAlign: "center" }}>
            <RefreshCw size={28} style={{ color: "#58aaff", animation: "spin 1s linear infinite" }} />
            <h3>Cargando configuración...</h3>
            <p style={{ color: "#aeb9d5", fontSize: "12px" }}>Consultando las preferencias guardadas del servidor.</p>
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: "18px", marginTop: "24px", alignItems: "stretch" }}>
            <div className="panel-card" style={{ padding: "24px", minWidth: 0 }}>
              <div className="panel-heading">
                <div>
                  <h3><Globe size={18} style={{ verticalAlign: "middle", marginRight: "8px" }} />Idioma del servidor</h3>
                  <p>Selecciona el idioma principal de esta comunidad.</p>
                </div>
              </div>

              <div style={{ marginTop: "22px", maxWidth: "480px" }}>
                <label htmlFor="nexus-language" style={{ display: "block", marginBottom: "9px", color: "#aeb9d5", fontSize: "12px" }}>Idioma</label>

                <select
                  disabled={!selectedGuild || settingsLoading}
                  id="nexus-language"
                  value={settings.language}
                  onChange={(event) => updateSetting("language", event.target.value)}
                  style={{ width: "100%", padding: "13px 14px", borderRadius: "10px", border: "1px solid rgba(86,140,255,0.3)", background: "#111426", color: "#f4f6ff", outline: "none" }}
                >
                  {languages.map((item) => (
                    <option key={item.value} value={item.value}>{item.label}</option>
                  ))}
                </select>

                <p style={{ color: "#8997b8", fontSize: "11px", marginTop: "9px" }}>
                  Esta preferencia se guardará para el servidor seleccionado.
                </p>
              </div>
            </div>

            <div className="panel-card" style={{ padding: "24px", minWidth: 0 }}>
              <div className="panel-heading">
                <div>
                  <h3><Activity size={18} style={{ verticalAlign: "middle", marginRight: "8px" }} />Zona horaria</h3>
                  <p>Configura la zona horaria utilizada por las funciones del servidor.</p>
                </div>
              </div>

              <div style={{ marginTop: "22px", maxWidth: "480px" }}>
                <label htmlFor="nexus-timezone" style={{ display: "block", marginBottom: "9px", color: "#aeb9d5", fontSize: "12px" }}>Zona horaria</label>

                <select
                  disabled={!selectedGuild || settingsLoading}
                  id="nexus-timezone"
                  value={settings.timezone}
                  onChange={(event) => updateSetting("timezone", event.target.value)}
                  style={{ width: "100%", padding: "13px 14px", borderRadius: "10px", border: "1px solid rgba(86,140,255,0.3)", background: "#111426", color: "#f4f6ff", outline: "none" }}
                >
                  {timezones.map((item) => (
                    <option key={item.value} value={item.value}>{item.label}</option>
                  ))}
                </select>

                <p style={{ color: "#8997b8", fontSize: "11px", marginTop: "9px" }}>
                  Se utilizará para interpretar horarios, eventos y recordatorios.
                </p>
              </div>
            </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "22px" }}>
              <button
                type="button"
                onClick={saveSettings}
                disabled={settingsSaving || !selectedGuild}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "9px",
                  padding: "12px 20px",
                  borderRadius: "10px",
                  border: "1px solid rgba(86,140,255,0.4)",
                  background: "rgba(46,90,177,0.3)",
                  color: "#b9d6ff",
                  cursor: settingsSaving ? "wait" : "pointer",
                  opacity: settingsSaving || !selectedGuild ? 0.6 : 1
                }}
              >
                {settingsSaving ? <RefreshCw size={16} /> : <Save size={16} />}
                {settingsSaving ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </>
        )}
      </>
    );
  }

  function renderServers() {
    const guildList = user?.guilds || [];
    const installedCount = guildList.filter((guild) => guildBotStatus[guild.id]?.status === "installed").length;
    const pendingCount = guildList.filter((guild) => guildBotStatus[guild.id]?.status === "not_installed").length;
    const checkingCount = guildList.filter((guild) => !guildBotStatus[guild.id] || ["checking", "sync_pending"].includes(guildBotStatus[guild.id]?.status)).length;
    const inviteUrl = "https://discord.com/oauth2/authorize?client_id=1573108009683517562&permissions=0&scope=bot%20applications.commands";

    const statusDetails = (status) => {
      if (status === "installed") return { label: "NEXUS BOT instalado", color: "#65d6a2", background: "rgba(54, 211, 153, .10)", border: "rgba(54, 211, 153, .24)" };
      if (status === "not_installed") return { label: "Bot pendiente de invitar", color: "#f0bd69", background: "rgba(240, 189, 105, .10)", border: "rgba(240, 189, 105, .24)" };
      if (status === "sync_pending") return { label: "Sincronización pendiente", color: "#aab5ca", background: "rgba(170, 181, 202, .09)", border: "rgba(170, 181, 202, .2)" };
      if (status === "no_access") return { label: "Sin acceso", color: "#f08c8c", background: "rgba(240, 140, 140, .09)", border: "rgba(240, 140, 140, .2)" };
      if (status === "error") return { label: "Estado no disponible", color: "#f0bd69", background: "rgba(240, 189, 105, .09)", border: "rgba(240, 189, 105, .2)" };
      return { label: "Comprobando...", color: "#aab5ca", background: "rgba(170, 181, 202, .09)", border: "rgba(170, 181, 202, .2)" };
    };

    return (
      <div className="welcome">
        <div style={{ width: "100%" }}>
          <div style={{
            position: "relative", overflow: "hidden", padding: "clamp(22px, 4vw, 34px)",
            borderRadius: "22px", border: "1px solid rgba(88, 166, 255, .22)",
            background: "linear-gradient(120deg, rgba(28, 73, 139, .30), rgba(20, 25, 48, .92) 58%, rgba(80, 48, 125, .24))",
            boxShadow: "0 18px 50px rgba(0,0,0,.18)"
          }}>
            <div style={{ position: "absolute", width: "220px", height: "220px", borderRadius: "50%", right: "-75px", top: "-115px", background: "rgba(69, 139, 255, .13)", filter: "blur(2px)", pointerEvents: "none" }} />
            <span className="eyebrow"><Server size={14} /> NEXUS CONTROL</span>
            <h1 style={{ marginTop: "12px", marginBottom: "8px" }}>Mis servidores</h1>
            <p style={{ maxWidth: "650px", color: "#aab6d0", lineHeight: 1.65 }}>
              Administra las comunidades de Discord en las que tienes permisos de gestión.
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "9px", flexWrap: "wrap", marginTop: "20px" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "7px", padding: "7px 11px", borderRadius: "30px", color: "#9bcaff", background: "rgba(56,139,255,.12)", border: "1px solid rgba(56,139,255,.22)", fontSize: "12px", fontWeight: 700 }}>
                <Server size={14} /> {guildList.length} {guildList.length === 1 ? "servidor" : "servidores"}
              </span>
              {user && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "7px", padding: "7px 11px", borderRadius: "30px", color: "#75ddb0", background: "rgba(54,211,153,.09)", border: "1px solid rgba(54,211,153,.18)", fontSize: "12px" }}>
                  <Check size={14} /> Cuenta Discord conectada
                </span>
              )}
            </div>
          </div>

          <div className="dashboard-grid" style={{ marginTop: "18px", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: "13px" }}>
            {[
              { label: "Servidores administrables", value: guildList.length, detail: "Con permisos de gestión", color: "#8fc5ff", icon: <Users size={18} /> },
              { label: "NEXUS BOT instalado", value: installedCount, detail: "Listos para gestionar", color: "#65d6a2", icon: <Check size={18} /> },
              { label: "Pendientes de invitar", value: pendingCount, detail: "Instalación necesaria", color: "#f0bd69", icon: <ArrowUpRight size={18} /> },
              { label: "Comprobando", value: checkingCount, detail: "Estado por verificar", color: "#aab5ca", icon: <RefreshCw size={18} /> }
            ].map((stat) => (
              <div className="panel" key={stat.label} style={{ padding: "17px 18px", minWidth: 0, border: "1px solid rgba(130, 157, 210, .12)", background: "linear-gradient(145deg, rgba(25, 34, 60, .82), rgba(15, 19, 35, .9))" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
                  <p style={{ color: "#aab6d0", fontSize: "12px", lineHeight: 1.4, margin: 0 }}>{stat.label}</p>
                  <span style={{ display: "grid", placeItems: "center", width: "34px", height: "34px", flex: "0 0 34px", borderRadius: "11px", color: stat.color, background: "rgba(120, 150, 210, .09)" }}>{stat.icon}</span>
                </div>
                <strong style={{ display: "block", fontSize: "30px", marginTop: "12px", color: stat.color, letterSpacing: "-1px" }}>{stat.value}</strong>
                <span style={{ display: "block", color: "#8997b8", fontSize: "11px", marginTop: "4px" }}>{stat.detail}</span>
              </div>
            ))}
          </div>

          {!user && (
            <div className="panel" style={{ marginTop: "18px", padding: "24px", border: "1px solid rgba(88,166,255,.2)" }}>
              <h3>Conecta tu cuenta de Discord</h3>
              <p style={{ color: "#aab6d0", fontSize: "13px", marginTop: "8px", lineHeight: 1.6 }}>
                Inicia sesión para consultar los servidores que puedes administrar.
              </p>
              <button type="button" onClick={loginWithDiscord} disabled={authLoading} style={{ marginTop: "16px", padding: "11px 16px", borderRadius: "10px", cursor: authLoading ? "wait" : "pointer" }}>
                {authLoading ? "Comprobando..." : "Iniciar sesión con Discord"}
              </button>
            </div>
          )}

          {user && guildList.length === 0 && (
            <div className="panel" style={{ marginTop: "18px", padding: "24px", textAlign: "center" }}>
              <div style={{ width: "54px", height: "54px", display: "grid", placeItems: "center", margin: "0 auto 14px", borderRadius: "17px", color: "#8fc5ff", background: "rgba(56,139,255,.12)" }}><Server size={25} /></div>
              <h3>No se encontraron servidores administrables</h3>
              <p style={{ color: "#aab6d0", fontSize: "13px", marginTop: "8px", lineHeight: 1.6 }}>
                Comprueba que has iniciado sesión con la cuenta correcta y que tienes permisos de Administrador o Gestionar servidor.
              </p>
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", margin: "26px 0 13px" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: "19px" }}>Servidores administrables</h2>
              <p style={{ color: "#8997b8", fontSize: "12px", marginTop: "5px" }}>Selecciona una comunidad para abrir sus herramientas de gestión.</p>
            </div>
            {guildsStatusLoading && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#aab6d0", fontSize: "12px" }}>
                <RefreshCw size={14} /> Comprobando la instalación...
              </span>
            )}
          </div>

          <div className="dashboard-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 290px), 1fr))", gap: "14px" }}>
            {guildList.map((guild) => {
              const status = guildBotStatus[guild.id] || { status: "checking", message: "Pendiente de comprobación." };
              const statusView = statusDetails(status.status);
              const isSelected = selectedGuild?.id === guild.id;

              return (
                <div className="panel" key={guild.id} style={{
                  display: "flex", flexDirection: "column", gap: "15px", minWidth: 0,
                  padding: "19px", borderRadius: "17px",
                  border: isSelected ? "1px solid rgba(67, 145, 255, .68)" : "1px solid rgba(130, 157, 210, .13)",
                  background: isSelected ? "linear-gradient(145deg, rgba(29, 66, 116, .35), rgba(17, 22, 40, .96))" : "linear-gradient(145deg, rgba(25, 31, 52, .88), rgba(15, 19, 35, .96))",
                  boxShadow: isSelected ? "0 0 0 1px rgba(67,145,255,.08), 0 12px 30px rgba(20,80,160,.12)" : undefined
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "13px", minWidth: 0 }}>
                    {guild.icon ? (
                      <img src={guild.icon} alt="" style={{ width: "54px", height: "54px", flex: "0 0 54px", borderRadius: "16px", objectFit: "cover", border: "1px solid rgba(255,255,255,.1)" }} />
                    ) : (
                      <div style={{ width: "54px", height: "54px", flex: "0 0 54px", borderRadius: "16px", display: "grid", placeItems: "center", background: "linear-gradient(145deg, rgba(56,139,255,.24), rgba(112,79,190,.2))", border: "1px solid rgba(112,155,255,.2)", color: "#a9ceff", fontWeight: 800, fontSize: "20px" }}>
                        {(guild.name || "D").slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h3 style={{ margin: 0, fontSize: "15px", overflowWrap: "anywhere", lineHeight: 1.35 }}>{guild.name}</h3>
                      <p style={{ color: "#8997b8", fontSize: "11px", marginTop: "5px" }}>
                        {guild.owner ? "Propietario" : "Permisos de gestión"}
                      </p>
                    </div>
                    {isSelected && <span title="Seleccionado" style={{ color: "#8fc5ff", flex: "0 0 auto" }}><Check size={18} /></span>}
                  </div>

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "7px", padding: "6px 9px", borderRadius: "30px", color: statusView.color, background: statusView.background, border: `1px solid ${statusView.border}`, fontSize: "11px", fontWeight: 700 }}>
                      <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: statusView.color }} />
                      {statusView.label}
                    </span>
                    {status.premium?.permanent && (
                      <span style={{ fontSize: "10px", color: "#d8b7ff", background: "rgba(151, 92, 220, .14)", border: "1px solid rgba(151,92,220,.2)", padding: "5px 8px", borderRadius: "20px" }}>
                        Premium permanente
                      </span>
                    )}
                  </div>

                  <p style={{ color: "#8997b8", fontSize: "12px", lineHeight: 1.55, margin: 0, minHeight: "36px" }}>{status.message}</p>

                  {status.status === "installed" ? (
                    <button
                      type="button"
                      onClick={() => {
                        selectGuild(guild);
                        setActiveSection("Módulos");
                      }}
                      style={{ width: "100%", padding: "11px 14px", borderRadius: "10px", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
                    >
                      Gestionar servidor <ArrowUpRight size={15} />
                    </button>
                  ) : status.status === "not_installed" ? (
                    <a
                      href={inviteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", padding: "11px 14px", borderRadius: "10px", textDecoration: "none", background: "linear-gradient(100deg, #246bd6, #397fe5)", color: "#fff", fontWeight: 700, fontSize: "13px", boxShadow: "0 7px 18px rgba(36,107,214,.2)" }}
                    >
                      Invitar NEXUS BOT <ArrowUpRight size={15} />
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      style={{ width: "100%", padding: "11px 14px", borderRadius: "10px", opacity: .55, cursor: "not-allowed" }}
                    >
                      {status.status === "checking" ? "Comprobando..." : "No disponible"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  function renderPremium() {
    const copy = {
      es: {
        eyebrow: "NEXUS BOT · PLANES", title: "Lleva tu comunidad más lejos",
        intro: "Desbloquea herramientas exclusivas y funciones avanzadas para tu servidor.",
        trial: "3 días de prueba gratuita", trialText: "Prueba NEXUS PREMIUM antes de elegir un plan.",
        monthly: "Mensual", yearly: "Anual", month: "mes", year: "año",
        popular: "MEJOR PRECIO", choose: "Próximamente", included: "Ventajas de Premium",
        exclusive: "Acceso a los módulos exclusivos Premium",
        advanced: "Funciones avanzadas para gestionar tu comunidad",
        updates: "Acceso a las mejoras y novedades Premium",
        free: "Los módulos FREE, incluidos Niveles, XP y rachas, seguirán siendo gratuitos.",
        permanent: "Nexus Gaming y NEXUS BOT Official dispondrán de Premium permanente.",
        payment: "La contratación y los pagos se habilitarán en una fase posterior."
      },
      en: {
        eyebrow: "NEXUS BOT · PLANS", title: "Take your community further",
        intro: "Unlock exclusive tools and advanced features for your server.",
        trial: "3-day free trial", trialText: "Try NEXUS PREMIUM before choosing a plan.",
        monthly: "Monthly", yearly: "Yearly", month: "month", year: "year",
        popular: "BEST VALUE", choose: "Coming soon", included: "Premium benefits",
        exclusive: "Access to exclusive Premium modules",
        advanced: "Advanced tools to manage your community",
        updates: "Access to Premium improvements and new features",
        free: "FREE modules, including Levels, XP and streaks, will remain free.",
        permanent: "Nexus Gaming and NEXUS BOT Official will have permanent Premium.",
        payment: "Subscriptions and payments will be enabled in a later phase."
      },
      fr: {
        eyebrow: "NEXUS BOT · OFFRES", title: "Faites grandir votre communauté",
        intro: "Débloquez des outils exclusifs et des fonctions avancées pour votre serveur.",
        trial: "3 jours d’essai gratuit", trialText: "Essayez NEXUS PREMIUM avant de choisir une offre.",
        monthly: "Mensuel", yearly: "Annuel", month: "mois", year: "an",
        popular: "MEILLEUR PRIX", choose: "Bientôt disponible", included: "Avantages Premium",
        exclusive: "Accès aux modules Premium exclusifs",
        advanced: "Outils avancés pour gérer votre communauté",
        updates: "Accès aux améliorations et nouveautés Premium",
        free: "Les modules FREE, dont les niveaux, XP et séries, resteront gratuits.",
        permanent: "Nexus Gaming et NEXUS BOT Official bénéficieront de Premium à vie.",
        payment: "Les abonnements et paiements seront activés lors d’une phase ultérieure."
      },
      de: {
        eyebrow: "NEXUS BOT · TARIFE", title: "Bringe deine Community weiter",
        intro: "Schalte exklusive Tools und erweiterte Funktionen für deinen Server frei.",
        trial: "3 Tage kostenlos testen", trialText: "Teste NEXUS PREMIUM vor der Tarifwahl.",
        monthly: "Monatlich", yearly: "Jährlich", month: "Monat", year: "Jahr",
        popular: "BESTER PREIS", choose: "Demnächst", included: "Premium-Vorteile",
        exclusive: "Zugriff auf exklusive Premium-Module",
        advanced: "Erweiterte Tools zur Verwaltung deiner Community",
        updates: "Zugriff auf Premium-Verbesserungen und neue Funktionen",
        free: "FREE-Module, einschließlich Level, XP und Serien, bleiben kostenlos.",
        permanent: "Nexus Gaming und NEXUS BOT Official erhalten dauerhaft Premium.",
        payment: "Abonnements und Zahlungen werden in einer späteren Phase aktiviert."
      },
      it: {
        eyebrow: "NEXUS BOT · PIANI", title: "Fai crescere la tua community",
        intro: "Sblocca strumenti esclusivi e funzioni avanzate per il tuo server.",
        trial: "3 giorni di prova gratuita", trialText: "Prova NEXUS PREMIUM prima di scegliere un piano.",
        monthly: "Mensile", yearly: "Annuale", month: "mese", year: "anno",
        popular: "MIGLIOR PREZZO", choose: "Prossimamente", included: "Vantaggi Premium",
        exclusive: "Accesso ai moduli Premium esclusivi",
        advanced: "Strumenti avanzati per gestire la tua community",
        updates: "Accesso ai miglioramenti e alle novità Premium",
        free: "I moduli FREE, inclusi livelli, XP e serie, resteranno gratuiti.",
        permanent: "Nexus Gaming e NEXUS BOT Official avranno Premium permanente.",
        payment: "Abbonamenti e pagamenti saranno attivati in una fase successiva."
      },
      pt: {
        eyebrow: "NEXUS BOT · PLANOS", title: "Leva a tua comunidade mais longe",
        intro: "Desbloqueia ferramentas exclusivas e funcionalidades avançadas para o teu servidor.",
        trial: "3 dias de teste gratuito", trialText: "Experimenta o NEXUS PREMIUM antes de escolher um plano.",
        monthly: "Mensal", yearly: "Anual", month: "mês", year: "ano",
        popular: "MELHOR PREÇO", choose: "Em breve", included: "Vantagens Premium",
        exclusive: "Acesso aos módulos Premium exclusivos",
        advanced: "Ferramentas avançadas para gerir a tua comunidade",
        updates: "Acesso a melhorias e novidades Premium",
        free: "Os módulos FREE, incluindo níveis, XP e sequências, continuarão gratuitos.",
        permanent: "Nexus Gaming e NEXUS BOT Official terão Premium permanente.",
        payment: "As subscrições e os pagamentos serão ativados numa fase posterior."
      }
    };
    const t = copy[language] || copy.es;
    return (
      <div className="welcome" style={{ display: "block" }}>
        <div style={{ marginBottom: "28px" }}>
          <span className="eyebrow"><Crown size={14} /> {t.eyebrow}</span>
          <h1 style={{ marginTop: "14px" }}>{t.title}</h1>
          <p>{t.intro}</p>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "9px", marginTop: "18px", padding: "10px 14px", borderRadius: "12px", border: "1px solid rgba(183,146,255,.35)", background: "rgba(142,91,255,.12)", color: "#d7c3ff", fontWeight: 700, fontSize: "13px" }}>
            <Zap size={16} /> {t.trial}
          </div>
          <p style={{ marginTop: "8px", fontSize: "13px" }}>{t.trialText}</p>
        </div>

        <div className="dashboard-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "18px" }}>
          <div className="panel" style={{ border: "1px solid rgba(137,151,184,.22)", padding: "24px" }}>
            <span style={{ color: "#aab5ce", fontSize: "13px", fontWeight: 700 }}>{t.monthly}</span>
            <div style={{ display: "flex", alignItems: "baseline", gap: "7px", margin: "16px 0 20px" }}>
              <strong style={{ fontSize: "38px", color: "#f5f7ff" }}>4,99 €</strong>
              <span style={{ color: "#8997b8" }}> / {t.month}</span>
            </div>
            <div style={{ padding: "11px 12px", borderRadius: "10px", background: "rgba(137,151,184,.09)", color: "#aab5ce", textAlign: "center", fontSize: "13px", fontWeight: 700 }}>{t.choose}</div>
          </div>

          <div className="panel" style={{ border: "1px solid rgba(202,164,85,.55)", padding: "24px", position: "relative", background: "linear-gradient(155deg, rgba(164,124,43,.13), rgba(17,20,38,.96) 58%)" }}>
            <span style={{ position: "absolute", top: "15px", right: "15px", color: "#e5c477", fontSize: "10px", fontWeight: 800, letterSpacing: ".8px" }}>{t.popular}</span>
            <span style={{ color: "#e5c477", fontSize: "13px", fontWeight: 700 }}>{t.yearly}</span>
            <div style={{ display: "flex", alignItems: "baseline", gap: "7px", margin: "16px 0 20px" }}>
              <strong style={{ fontSize: "38px", color: "#fff2cf" }}>49,99 €</strong>
              <span style={{ color: "#b7a982" }}> / {t.year}</span>
            </div>
            <div style={{ padding: "11px 12px", borderRadius: "10px", background: "rgba(202,164,85,.13)", color: "#e5c477", textAlign: "center", fontSize: "13px", fontWeight: 700 }}>{t.choose}</div>
          </div>
        </div>

        <div className="panel" style={{ marginTop: "22px", padding: "24px" }}>
          <h3 style={{ marginBottom: "18px" }}>{t.included}</h3>
          {[t.exclusive, t.advanced, t.updates].map((item) => (
            <div key={item} style={{ display: "flex", alignItems: "center", gap: "11px", padding: "10px 0", color: "#dce4f7", fontSize: "14px" }}>
              <Check size={17} color="#8f79ff" /> {item}
            </div>
          ))}
        </div>

        <div style={{ marginTop: "18px", padding: "16px 18px", borderRadius: "12px", background: "rgba(56,139,255,.08)", border: "1px solid rgba(56,139,255,.2)" }}>
          <p style={{ margin: 0, color: "#c5d5f3", fontSize: "13px" }}>{t.free}</p>
          <p style={{ margin: "10px 0 0", color: "#c5d5f3", fontSize: "13px" }}>{t.permanent}</p>
          <p style={{ margin: "10px 0 0", color: "#8997b8", fontSize: "12px" }}>{t.payment}</p>
        </div>
      </div>
    );
  }

  function renderUsers() {
    const copy = {
      es: {
        eyebrow: "GESTIÓN DE LA COMUNIDAD", title: "Centro de usuarios",
        intro: "Consulta y administra los miembros de tu servidor desde un único lugar.",
        selected: "Servidor seleccionado", noServer: "Selecciona un servidor para continuar.",
        directory: "Directorio de miembros", directoryText: "La lista de miembros se mostrará cuando NEXUS BOT esté conectado y sincronizando los datos de Discord.",
        roles: "Roles y permisos", rolesText: "Organiza los miembros por roles y revisa sus permisos desde el panel.",
        activity: "Actividad de miembros", activityText: "Consulta actividad, incorporaciones y participación cuando la sincronización esté disponible.",
        waiting: "Pendiente de conexión con NEXUS BOT", waitingText: "La interfaz está preparada. Todavía no hay datos de miembros conectados a este panel.",
        privacy: "Privacidad y seguridad", privacyText: "Solo se mostrarán datos de los servidores que puedes administrar y para los que tengas permisos suficientes.",
        connect: "Conectar bot para habilitar estas herramientas"
      },
      en: {
        eyebrow: "COMMUNITY MANAGEMENT", title: "User center",
        intro: "View and manage your server members from one place.",
        selected: "Selected server", noServer: "Select a server to continue.",
        directory: "Member directory", directoryText: "The member list will appear when NEXUS BOT is connected and syncing Discord data.",
        roles: "Roles and permissions", rolesText: "Organize members by roles and review permissions from the dashboard.",
        activity: "Member activity", activityText: "View activity, joins and participation when synchronization is available.",
        waiting: "Waiting for NEXUS BOT connection", waitingText: "The interface is ready. No member data is connected to this dashboard yet.",
        privacy: "Privacy and security", privacyText: "Only data from servers you can manage with sufficient permissions will be shown.",
        connect: "Connect the bot to enable these tools"
      },
      fr: {
        eyebrow: "GESTION DE LA COMMUNAUTÉ", title: "Centre des utilisateurs",
        intro: "Consultez et gérez les membres de votre serveur depuis un seul endroit.",
        selected: "Serveur sélectionné", noServer: "Sélectionnez un serveur pour continuer.",
        directory: "Répertoire des membres", directoryText: "La liste apparaîtra lorsque NEXUS BOT sera connecté et synchronisera les données Discord.",
        roles: "Rôles et permissions", rolesText: "Organisez les membres par rôle et consultez leurs permissions depuis le panneau.",
        activity: "Activité des membres", activityText: "Consultez l'activité, les arrivées et la participation lorsque la synchronisation sera disponible.",
        waiting: "En attente de connexion à NEXUS BOT", waitingText: "L'interface est prête. Aucune donnée de membre n'est encore connectée à ce panneau.",
        privacy: "Confidentialité et sécurité", privacyText: "Seules les données des serveurs que vous pouvez gérer avec les permissions nécessaires seront affichées.",
        connect: "Connectez le bot pour activer ces outils"
      },
      de: {
        eyebrow: "COMMUNITY-VERWALTUNG", title: "Benutzerbereich",
        intro: "Zeige und verwalte die Mitglieder deines Servers an einem Ort.",
        selected: "Ausgewählter Server", noServer: "Wähle einen Server aus, um fortzufahren.",
        directory: "Mitgliederverzeichnis", directoryText: "Die Mitgliederliste erscheint, sobald NEXUS BOT verbunden ist und Discord-Daten synchronisiert.",
        roles: "Rollen und Berechtigungen", rolesText: "Organisiere Mitglieder nach Rollen und überprüfe Berechtigungen im Dashboard.",
        activity: "Mitgliederaktivität", activityText: "Sieh Aktivität, Beitritte und Teilnahme, sobald die Synchronisierung verfügbar ist.",
        waiting: "Warte auf die Verbindung mit NEXUS BOT", waitingText: "Die Oberfläche ist bereit. Es sind noch keine Mitgliederdaten mit diesem Dashboard verbunden.",
        privacy: "Datenschutz und Sicherheit", privacyText: "Angezeigt werden nur Daten von Servern, die du mit ausreichenden Berechtigungen verwalten kannst.",
        connect: "Verbinde den Bot, um diese Werkzeuge zu aktivieren"
      },
      it: {
        eyebrow: "GESTIONE DELLA COMMUNITY", title: "Centro utenti",
        intro: "Consulta e gestisci i membri del tuo server da un unico posto.",
        selected: "Server selezionato", noServer: "Seleziona un server per continuare.",
        directory: "Elenco membri", directoryText: "L'elenco apparirà quando NEXUS BOT sarà connesso e sincronizzerà i dati di Discord.",
        roles: "Ruoli e permessi", rolesText: "Organizza i membri per ruolo e controlla i permessi dal pannello.",
        activity: "Attività dei membri", activityText: "Consulta attività, nuovi ingressi e partecipazione quando la sincronizzazione sarà disponibile.",
        waiting: "In attesa della connessione a NEXUS BOT", waitingText: "L'interfaccia è pronta. Nessun dato dei membri è ancora collegato a questo pannello.",
        privacy: "Privacy e sicurezza", privacyText: "Saranno mostrati solo i dati dei server che puoi gestire con permessi sufficienti.",
        connect: "Collega il bot per abilitare questi strumenti"
      },
      pt: {
        eyebrow: "GESTÃO DA COMUNIDADE", title: "Centro de utilizadores",
        intro: "Consulta e gere os membros do teu servidor num único local.",
        selected: "Servidor selecionado", noServer: "Seleciona um servidor para continuar.",
        directory: "Lista de membros", directoryText: "A lista será apresentada quando o NEXUS BOT estiver ligado e a sincronizar os dados do Discord.",
        roles: "Cargos e permissões", rolesText: "Organiza os membros por cargo e consulta as permissões no painel.",
        activity: "Atividade dos membros", activityText: "Consulta atividade, entradas e participação quando a sincronização estiver disponível.",
        waiting: "À espera da ligação ao NEXUS BOT", waitingText: "A interface está pronta. Ainda não existem dados de membros ligados a este painel.",
        privacy: "Privacidade e segurança", privacyText: "Só serão apresentados dados dos servidores que podes gerir com permissões suficientes.",
        connect: "Liga o bot para ativar estas ferramentas"
      }
    };
    const t = copy[language] || copy.es;
    const cardStyle = {
      padding: "22px", borderRadius: "15px",
      background: "linear-gradient(145deg, rgba(7,16,38,.9), rgba(7,12,29,.84))",
      border: "1px solid var(--border)", minWidth: 0
    };
    return (
      <>
        <div className="welcome">
          <div>
            <span className="eyebrow"><Users size={14} /> {t.eyebrow}</span>
            <h1>{t.title}</h1>
            <p>{t.intro}</p>
          </div>
          <div className="status-pill"><i /> {selectedGuild ? selectedGuild.name : t.noServer}</div>
        </div>

        <div style={{ ...cardStyle, marginBottom: "18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <div className="stat-icon blue"><Server size={18} /></div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <strong style={{ display: "block", fontSize: "13px" }}>{t.selected}</strong>
              <span style={{ display: "block", color: "#8997b8", fontSize: "12px", marginTop: "5px" }}>
                {selectedGuild?.name || t.noServer}
              </span>
            </div>
          </div>
        </div>

        <div className="stats-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          <div style={cardStyle}>
            <div className="stat-icon blue"><Users size={18} /></div>
            <h3 style={{ margin: "16px 0 8px", fontSize: "15px" }}>{t.directory}</h3>
            <p style={{ color: "#aab6d4", fontSize: "12px", lineHeight: 1.7, margin: 0 }}>{t.directoryText}</p>
          </div>
          <div style={cardStyle}>
            <div className="stat-icon purple"><ShieldCheck size={18} /></div>
            <h3 style={{ margin: "16px 0 8px", fontSize: "15px" }}>{t.roles}</h3>
            <p style={{ color: "#aab6d4", fontSize: "12px", lineHeight: 1.7, margin: 0 }}>{t.rolesText}</p>
          </div>
          <div style={cardStyle}>
            <div className="stat-icon cyan"><Activity size={18} /></div>
            <h3 style={{ margin: "16px 0 8px", fontSize: "15px" }}>{t.activity}</h3>
            <p style={{ color: "#aab6d4", fontSize: "12px", lineHeight: 1.7, margin: 0 }}>{t.activityText}</p>
          </div>
        </div>

        <div className="panel-card" style={{ marginTop: "18px", padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "13px" }}>
            <div className="stat-icon gold"><Database size={18} /></div>
            <div>
              <h3 style={{ margin: 0, fontSize: "15px" }}>{t.waiting}</h3>
              <p style={{ margin: "7px 0 0", color: "#aab6d4", fontSize: "12px", lineHeight: 1.7 }}>{t.waitingText}</p>
            </div>
          </div>
          <div style={{ marginTop: "18px", padding: "13px 15px", borderRadius: "10px", background: "rgba(49,91,232,.09)", border: "1px solid rgba(49,91,232,.22)", color: "#b9c9eb", fontSize: "12px" }}>
            <ShieldCheck size={15} style={{ verticalAlign: "middle", marginRight: "8px" }} />
            {t.privacy}
            <p style={{ margin: "7px 0 0 23px", color: "#8997b8", lineHeight: 1.6 }}>{t.privacyText}</p>
          </div>
          <p style={{ margin: "15px 0 0", color: "#8997b8", fontSize: "11px" }}>{t.connect}</p>
        </div>
      </>
    );
  }

  function renderSupport() {
    const copy = {
      es: {
        eyebrow: "CENTRO DE AYUDA", title: "¿En qué podemos ayudarte?",
        intro: "Encuentra respuestas rápidas sobre NEXUS CONTROL y NEXUS BOT.",
        contact: "¿No encuentras la respuesta?", contactText: "Nuestro equipo puede ayudarte con tu consulta.",
        email: "Contactar con soporte", before: "Antes de contactar", security: "Seguridad: nunca compartas contraseñas, tokens ni códigos de acceso.",
        search: "Buscar una pregunta...", all: "Todas las categorías", account: "Cuenta y servidores", modules: "Módulos y planes", bot: "NEXUS BOT", payments: "Premium y pagos",
        noResults: "No encontramos preguntas que coincidan con tu búsqueda.",
        faqs: [
          ["Cuenta y servidores","¿Cómo inicio sesión en NEXUS CONTROL?","Pulsa «Conectar Discord» e inicia sesión en la cuenta que tenga permisos para administrar el servidor."],
          ["Cuenta y servidores","¿Cómo selecciono mi servidor?","Abre el selector de servidores del menú lateral y elige una comunidad que puedas administrar."],
          ["Cuenta y servidores","¿Por qué no aparece mi servidor?","Comprueba que has iniciado sesión con la cuenta correcta y que tienes permisos suficientes en ese servidor. Después, vuelve a cargar la página."],
          ["NEXUS BOT","¿Cómo invito NEXUS BOT a mi servidor?","Utiliza el botón «Invitar a NEXUS BOT» del panel y completa la autorización de Discord. Debes tener permiso para gestionar el servidor."],
          ["NEXUS BOT","¿Es necesario tener el bot conectado?","Sí. Las funciones que dependen de Discord necesitan que NEXUS BOT esté invitado y operativo en el servidor."],
          ["Módulos y planes","¿Cómo activo o desactivo un módulo?","Selecciona primero el servidor, entra en «Módulos» y utiliza el control del módulo. El cambio se guarda para ese servidor."],
          ["Módulos y planes","¿Qué diferencia hay entre FREE y PREMIUM?","FREE incluye las funciones gratuitas. PREMIUM desbloquea módulos y ventajas adicionales. Niveles, XP y rachas permanecen gratuitos."],
          ["Premium y pagos","¿Cuánto cuesta NEXUS PREMIUM?","Los precios previstos son 4,99 € al mes o 49,99 € al año, con una prueba gratuita de 3 días. La contratación se habilitará en una fase posterior."],
          ["Premium y pagos","¿Cómo puedo contratar o cancelar Premium?","La contratación y la gestión de pagos todavía no están habilitadas desde el panel. Se anunciarán cuando el sistema de pagos esté disponible."],
          ["Cuenta y servidores","¿Cómo cambio el idioma?","Entra en «Configuración» y selecciona uno de los seis idiomas disponibles. La preferencia se guarda para el servidor seleccionado."],
          ["NEXUS BOT","¿Qué hago si un módulo no funciona?","Comprueba que el bot está invitado, que tiene los permisos necesarios y que el módulo está activado. Si continúa el problema, contacta con soporte e incluye el servidor y los pasos para reproducirlo."],
          ["Cuenta y servidores","¿Cómo reporto un error?","Escribe a soportenexusbot@gmail.com indicando qué estabas haciendo, qué resultado esperabas y qué ocurrió. No incluyas contraseñas ni tokens."]
        ]
      },
      en: {
        eyebrow:"HELP CENTER", title:"How can we help?", intro:"Find quick answers about NEXUS CONTROL and NEXUS BOT.",
        contact:"Can't find your answer?", contactText:"Our team can help with your question.", email:"Contact support", before:"Before contacting us", security:"Security: never share passwords, tokens or access codes.",
        search:"Search questions...", all:"All categories", account:"Account and servers", modules:"Modules and plans", bot:"NEXUS BOT", payments:"Premium and payments",
        noResults:"No questions match your search.",
        faqs:[
          ["Account and servers","How do I sign in to NEXUS CONTROL?","Select “Connect Discord” and sign in with an account that can manage the server."],
          ["Account and servers","How do I select my server?","Open the server selector in the sidebar and choose a community you can manage."],
          ["Account and servers","Why can't I see my server?","Check that you are using the correct Discord account and have sufficient permissions, then reload the page."],
          ["NEXUS BOT","How do I invite NEXUS BOT?","Use the “Invite NEXUS BOT” button and complete Discord authorization. You need permission to manage the server."],
          ["NEXUS BOT","Does the bot need to be connected?","Yes. Features that rely on Discord require NEXUS BOT to be invited and running in the server."],
          ["Modules and plans","How do I enable or disable a module?","Select a server, open “Modules” and use the module control. The change is saved for that server."],
          ["Modules and plans","What is the difference between FREE and PREMIUM?","FREE includes free features. PREMIUM unlocks additional modules and benefits. Levels, XP and streaks remain free."],
          ["Premium and payments","How much does NEXUS PREMIUM cost?","Planned prices are €4.99 per month or €49.99 per year, with a 3-day free trial. Checkout will be enabled in a later phase."],
          ["Premium and payments","How can I subscribe or cancel Premium?","Purchases and payment management are not enabled in the panel yet. They will be announced when payments are available."],
          ["Account and servers","How do I change the language?","Open “Settings” and choose one of the six available languages. The preference is saved for the selected server."],
          ["NEXUS BOT","What should I do if a module doesn't work?","Check that the bot is invited, has the required permissions and the module is enabled. If the issue continues, contact support with the server and reproduction steps."],
          ["Account and servers","How do I report a bug?","Email soportenexusbot@gmail.com with what you were doing, what you expected and what happened. Never include passwords or tokens."]
        ]
      },
      fr: {
        eyebrow:"CENTRE D’AIDE", title:"Comment pouvons-nous vous aider ?", intro:"Trouvez rapidement des réponses sur NEXUS CONTROL et NEXUS BOT.",
        contact:"Vous ne trouvez pas la réponse ?", contactText:"Notre équipe peut vous aider.", email:"Contacter l’assistance", before:"Avant de nous contacter", security:"Sécurité : ne partagez jamais vos mots de passe, jetons ou codes d’accès.",
        search:"Rechercher une question...", all:"Toutes les catégories", account:"Compte et serveurs", modules:"Modules et offres", bot:"NEXUS BOT", payments:"Premium et paiements",
        noResults:"Aucune question ne correspond à votre recherche.",
        faqs:[
          ["Compte et serveurs","Comment me connecter à NEXUS CONTROL ?","Cliquez sur « Connecter Discord » et connectez-vous avec un compte autorisé à gérer le serveur."],
          ["Compte et serveurs","Comment choisir mon serveur ?","Ouvrez le sélecteur de serveurs dans le menu latéral et choisissez une communauté que vous pouvez gérer."],
          ["Compte et serveurs","Pourquoi mon serveur n’apparaît-il pas ?","Vérifiez le compte Discord utilisé et vos permissions, puis rechargez la page."],
          ["NEXUS BOT","Comment inviter NEXUS BOT ?","Utilisez le bouton « Inviter NEXUS BOT » et terminez l’autorisation Discord. Vous devez pouvoir gérer le serveur."],
          ["NEXUS BOT","Le bot doit-il être connecté ?","Oui. Les fonctions liées à Discord nécessitent que NEXUS BOT soit invité et actif sur le serveur."],
          ["Modules et offres","Comment activer ou désactiver un module ?","Sélectionnez un serveur, ouvrez « Modules » et utilisez le contrôle du module. Le changement est enregistré pour ce serveur."],
          ["Modules et offres","Quelle est la différence entre FREE et PREMIUM ?","FREE comprend les fonctions gratuites. PREMIUM débloque des modules et avantages supplémentaires. Les niveaux, XP et séries restent gratuits."],
          ["Premium et paiements","Combien coûte NEXUS PREMIUM ?","Les tarifs prévus sont de 4,99 € par mois ou 49,99 € par an, avec 3 jours d’essai gratuit. Le paiement sera activé ultérieurement."],
          ["Premium et paiements","Comment souscrire ou annuler Premium ?","Les achats et la gestion des paiements ne sont pas encore disponibles dans le panneau."],
          ["Compte et serveurs","Comment changer la langue ?","Ouvrez « Paramètres » et choisissez l’une des six langues disponibles."],
          ["NEXUS BOT","Que faire si un module ne fonctionne pas ?","Vérifiez que le bot est invité, possède les permissions requises et que le module est activé. Contactez l’assistance si le problème persiste."],
          ["Compte et serveurs","Comment signaler un bug ?","Écrivez à soportenexusbot@gmail.com en décrivant les étapes et le résultat obtenu. N’envoyez jamais de mot de passe ni de jeton."]
        ]
      },
      de: {
        eyebrow:"HILFECENTER", title:"Wie können wir helfen?", intro:"Hier findest du schnelle Antworten zu NEXUS CONTROL und NEXUS BOT.",
        contact:"Keine passende Antwort gefunden?", contactText:"Unser Team hilft dir gerne weiter.", email:"Support kontaktieren", before:"Vor der Kontaktaufnahme", security:"Sicherheit: Teile niemals Passwörter, Tokens oder Zugangscodes.",
        search:"Frage suchen...", all:"Alle Kategorien", account:"Konto und Server", modules:"Module und Tarife", bot:"NEXUS BOT", payments:"Premium und Zahlungen",
        noResults:"Keine passende Frage gefunden.",
        faqs:[
          ["Konto und Server","Wie melde ich mich bei NEXUS CONTROL an?","Wähle „Discord verbinden“ und melde dich mit einem Konto an, das den Server verwalten darf."],
          ["Konto und Server","Wie wähle ich meinen Server aus?","Öffne die Serverauswahl in der Seitenleiste und wähle eine Community, die du verwalten darfst."],
          ["Konto und Server","Warum wird mein Server nicht angezeigt?","Prüfe dein Discord-Konto und deine Berechtigungen und lade die Seite erneut."],
          ["NEXUS BOT","Wie lade ich NEXUS BOT ein?","Nutze die Schaltfläche „NEXUS BOT einladen“ und schließe die Discord-Autorisierung ab."],
          ["NEXUS BOT","Muss der Bot verbunden sein?","Ja. Discord-abhängige Funktionen benötigen einen eingeladenen und aktiven NEXUS BOT."],
          ["Module und Tarife","Wie aktiviere oder deaktiviere ich ein Modul?","Wähle einen Server, öffne „Module“ und nutze den Schalter des Moduls. Die Änderung wird für diesen Server gespeichert."],
          ["Module und Tarife","Was ist der Unterschied zwischen FREE und PREMIUM?","FREE enthält kostenlose Funktionen. PREMIUM bietet zusätzliche Module und Vorteile. Level, XP und Serien bleiben kostenlos."],
          ["Premium und Zahlungen","Was kostet NEXUS PREMIUM?","Geplant sind 4,99 € pro Monat oder 49,99 € pro Jahr sowie 3 Tage kostenloser Test. Zahlungen werden später aktiviert."],
          ["Premium und Zahlungen","Wie kann ich Premium abonnieren oder kündigen?","Käufe und Zahlungsverwaltung sind im Panel noch nicht freigeschaltet."],
          ["Konto und Server","Wie ändere ich die Sprache?","Öffne „Einstellungen“ und wähle eine der sechs verfügbaren Sprachen."],
          ["NEXUS BOT","Was mache ich, wenn ein Modul nicht funktioniert?","Prüfe Einladung, Bot-Berechtigungen und Modulstatus. Wenn das Problem bleibt, kontaktiere den Support."],
          ["Konto und Server","Wie melde ich einen Fehler?","Schreibe an soportenexusbot@gmail.com und beschreibe die Schritte und das Ergebnis. Sende niemals Passwörter oder Tokens."]
        ]
      },
      it: {
        eyebrow:"CENTRO ASSISTENZA", title:"Come possiamo aiutarti?", intro:"Trova risposte rapide su NEXUS CONTROL e NEXUS BOT.",
        contact:"Non trovi la risposta?", contactText:"Il nostro team può aiutarti.", email:"Contatta l’assistenza", before:"Prima di contattarci", security:"Sicurezza: non condividere password, token o codici di accesso.",
        search:"Cerca una domanda...", all:"Tutte le categorie", account:"Account e server", modules:"Moduli e piani", bot:"NEXUS BOT", payments:"Premium e pagamenti",
        noResults:"Nessuna domanda corrisponde alla ricerca.",
        faqs:[
          ["Account e server","Come accedo a NEXUS CONTROL?","Seleziona «Connetti Discord» e accedi con un account autorizzato a gestire il server."],
          ["Account e server","Come seleziono il server?","Apri il selettore dei server nel menu laterale e scegli una community che puoi gestire."],
          ["Account e server","Perché il mio server non appare?","Controlla l’account Discord e i permessi, quindi ricarica la pagina."],
          ["NEXUS BOT","Come invito NEXUS BOT?","Usa il pulsante «Invita NEXUS BOT» e completa l’autorizzazione Discord."],
          ["NEXUS BOT","Il bot deve essere connesso?","Sì. Le funzioni che dipendono da Discord richiedono che NEXUS BOT sia invitato e attivo."],
          ["Moduli e piani","Come attivo o disattivo un modulo?","Seleziona un server, apri «Moduli» e usa il controllo del modulo. La modifica viene salvata per quel server."],
          ["Moduli e piani","Qual è la differenza tra FREE e PREMIUM?","FREE include le funzioni gratuite. PREMIUM sblocca moduli e vantaggi aggiuntivi. Livelli, XP e serie restano gratuiti."],
          ["Premium e pagamenti","Quanto costa NEXUS PREMIUM?","I prezzi previsti sono 4,99 € al mese o 49,99 € all’anno, con 3 giorni di prova gratuita. I pagamenti saranno attivati in seguito."],
          ["Premium e pagamenti","Come posso abbonarmi o annullare Premium?","Gli acquisti e la gestione dei pagamenti non sono ancora disponibili nel pannello."],
          ["Account e server","Come cambio la lingua?","Apri «Impostazioni» e scegli una delle sei lingue disponibili."],
          ["NEXUS BOT","Cosa faccio se un modulo non funziona?","Controlla che il bot sia invitato, abbia i permessi necessari e che il modulo sia attivo. Se il problema continua, contatta l’assistenza."],
          ["Account e server","Come segnalo un errore?","Scrivi a soportenexusbot@gmail.com descrivendo i passaggi e il risultato. Non inviare password o token."]
        ]
      },
      pt: {
        eyebrow:"CENTRO DE AJUDA", title:"Como podemos ajudar?", intro:"Encontra respostas rápidas sobre o NEXUS CONTROL e o NEXUS BOT.",
        contact:"Não encontraste a resposta?", contactText:"A nossa equipa pode ajudar.", email:"Contactar o suporte", before:"Antes de contactar", security:"Segurança: nunca partilhes palavras-passe, tokens ou códigos de acesso.",
        search:"Pesquisar uma pergunta...", all:"Todas as categorias", account:"Conta e servidores", modules:"Módulos e planos", bot:"NEXUS BOT", payments:"Premium e pagamentos",
        noResults:"Não encontrámos perguntas correspondentes.",
        faqs:[
          ["Conta e servidores","Como inicio sessão no NEXUS CONTROL?","Seleciona «Ligar Discord» e inicia sessão com uma conta que possa gerir o servidor."],
          ["Conta e servidores","Como seleciono o meu servidor?","Abre o seletor de servidores no menu lateral e escolhe uma comunidade que possas gerir."],
          ["Conta e servidores","Porque não aparece o meu servidor?","Verifica a conta Discord e as permissões e, em seguida, atualiza a página."],
          ["NEXUS BOT","Como convido o NEXUS BOT?","Usa o botão «Convidar NEXUS BOT» e conclui a autorização do Discord."],
          ["NEXUS BOT","O bot precisa de estar ligado?","Sim. As funcionalidades dependentes do Discord exigem que o NEXUS BOT esteja convidado e ativo."],
          ["Módulos e planos","Como ativo ou desativo um módulo?","Seleciona um servidor, abre «Módulos» e utiliza o controlo do módulo. A alteração fica guardada nesse servidor."],
          ["Módulos e planos","Qual é a diferença entre FREE e PREMIUM?","FREE inclui funcionalidades gratuitas. PREMIUM desbloqueia módulos e vantagens adicionais. Níveis, XP e sequências continuam gratuitos."],
          ["Premium e pagamentos","Quanto custa o NEXUS PREMIUM?","Os preços previstos são 4,99 € por mês ou 49,99 € por ano, com 3 dias de teste gratuito. Os pagamentos serão ativados posteriormente."],
          ["Premium e pagamentos","Como posso subscrever ou cancelar o Premium?","As compras e a gestão de pagamentos ainda não estão disponíveis no painel."],
          ["Conta e servidores","Como altero o idioma?","Abre «Configurações» e escolhe um dos seis idiomas disponíveis."],
          ["NEXUS BOT","O que faço se um módulo não funcionar?","Confirma que o bot foi convidado, tem as permissões necessárias e que o módulo está ativo. Se o problema continuar, contacta o suporte."],
          ["Conta e servidores","Como reporto um erro?","Envia um e-mail para soportenexusbot@gmail.com com os passos e o resultado. Nunca incluas palavras-passe ou tokens."]
        ]
      }
    };
    const t = copy[language] || copy.es;
    const categories = [...new Set(t.faqs.map((item) => item[0]))];
    const query = supportSearch.trim().toLocaleLowerCase();
    const filteredFaqs = t.faqs.filter((item) =>
      (supportCategory === "all" || item[0] === supportCategory) &&
      (!query || item[1].toLocaleLowerCase().includes(query) || item[2].toLocaleLowerCase().includes(query) || item[0].toLocaleLowerCase().includes(query))
    );
    return (
      <div className="welcome" style={{ display: "block", width: "100%" }}>
        <div style={{ marginBottom: "24px" }}>
          <span className="eyebrow"><LifeBuoy size={14} /> {t.eyebrow}</span>
          <h1 style={{ marginTop: "14px" }}>{t.title}</h1>
          <p>{t.intro}</p>
        </div>
        <div className="dashboard-grid" style={{ gridTemplateColumns: "minmax(0, 1fr) minmax(260px, 0.65fr)", gap: "16px", alignItems: "start" }}>
          <div className="panel" style={{ minWidth: 0 }}>
            <h3 style={{ marginBottom: "14px" }}>Preguntas frecuentes</h3>
            <input aria-label={t.search} type="search" value={supportSearch} onChange={(event) => { setSupportSearch(event.target.value); setSupportOpenFaq(0); }} placeholder={t.search} style={{ width: "100%", boxSizing: "border-box", padding: "12px", borderRadius: "9px", marginBottom: "12px" }} />
            <select aria-label={t.all} value={supportCategory} onChange={(event) => { setSupportCategory(event.target.value); setSupportOpenFaq(0); }} style={{ width: "100%", boxSizing: "border-box", padding: "11px", borderRadius: "9px", marginBottom: "14px" }}>
              <option value="all">{t.all}</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            <div style={{ display: "grid", gap: "9px" }}>
              {filteredFaqs.map((item, index) => (
                <div key={item[1]} style={{ border: "1px solid rgba(135,151,207,0.16)", borderRadius: "10px", overflow: "hidden", background: "rgba(255,255,255,0.02)" }}>
                  <button type="button" aria-expanded={supportOpenFaq === index} onClick={() => setSupportOpenFaq(supportOpenFaq === index ? -1 : index)} style={{ width: "100%", minHeight: "50px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "13px 15px", textAlign: "left", border: 0, background: "transparent", color: "#f2f5ff", cursor: "pointer" }}>
                    <span style={{ fontWeight: 600, lineHeight: 1.5 }}>{item[1]}</span><ChevronDown size={17} style={{ flex: "0 0 auto", transform: supportOpenFaq === index ? "rotate(180deg)" : "none" }} />
                  </button>
                  {supportOpenFaq === index && <p style={{ margin: 0, padding: "0 15px 15px", color: "#aab6d0", fontSize: "13px", lineHeight: 1.7 }}>{item[2]}</p>}
                </div>
              ))}
              {filteredFaqs.length === 0 && <p style={{ padding: "18px 8px", color: "#8997b8", textAlign: "center" }}>{t.noResults}</p>}
            </div>
          </div>
          <div style={{ display: "grid", gap: "16px", minWidth: 0 }}>
            <div className="panel">
              <h3>{t.contact}</h3>
              <p style={{ color: "#8997b8", fontSize: "13px", lineHeight: 1.6, marginTop: "9px" }}>{t.contactText}</p>
              <p style={{ marginTop: "15px", fontWeight: 700 }}>soportenexusbot@gmail.com</p>
              <a href="mailto:soportenexusbot@gmail.com?subject=NEXUS%20CONTROL%20-%20Solicitud%20de%20soporte" style={{ display: "inline-flex", justifyContent: "center", marginTop: "15px", padding: "11px 15px", borderRadius: "9px", background: "#246bd6", color: "#fff", textDecoration: "none", fontWeight: 600 }}>{t.email}</a>
            </div>
            <div className="panel">
              <h3>{t.before}</h3>
              <p style={{ color: "#8997b8", fontSize: "13px", lineHeight: 1.7, marginTop: "10px" }}>{t.security}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderPlaceholder() {
    if (activeSection === "Moderación") {
      return (
        <div className="welcome">
          <div style={{ width: "100%" }}>
            <span className="eyebrow">
              <ShieldCheck size={14} /> NEXUS CONTROL
            </span>

            <h1>Centro de moderación</h1>
            <p>Gestiona las acciones de moderación de tu comunidad.</p>
            {moderationError && <p role="alert" style={{ color: "#ff8b8b", marginTop: "12px" }}>{moderationError}</p>}
            {moderationLoading && <p style={{ color: "#8997b8", marginTop: "12px" }}>Sincronizando datos con PostgreSQL...</p>}

            <div className="dashboard-grid" style={{ marginTop: "28px" }}>
              
<div className="panel">
  <h3>Aplicar una sanción</h3>

  <p style={{ color: "#8997b8", fontSize: "13px", marginTop: "8px" }}>
    Gestiona las medidas de moderación de los miembros de tu servidor.
  </p>

  <label style={{ display: "block", marginTop: "20px" }}>
    Tipo de sanción
  </label>

  <select
    value={moderationType}
    onChange={(e) => setModerationType(e.target.value)}
    style={{
      width: "100%",
      marginTop: "8px",
      padding: "12px",
      borderRadius: "10px"
    }}
  >
    <option value="warn">Advertencia</option>
    <option value="timeout">Timeout</option>
    <option value="kick">Expulsión</option>
    <option value="ban">Baneo</option>
    <option value="unban">Desbaneo</option>
  </select>

  <label style={{ display: "block", marginTop: "18px" }}>
    {moderationType === "unban"
      ? "ID del usuario que se desea desbanear"
      : "Usuario o ID de Discord"}
  </label>

  <input
    value={moderationTarget}
    onChange={(e) => setModerationTarget(e.target.value)}
    placeholder="Introduce el usuario o ID de Discord"
    style={{
      width: "100%",
      marginTop: "8px",
      padding: "12px",
      borderRadius: "10px"
    }}
  />

  {moderationType === "timeout" && (
    <>
      <label style={{ display: "block", marginTop: "18px" }}>
        Duración del timeout
      </label>

      <select
        value={moderationDuration}
        onChange={(e) => setModerationDuration(e.target.value)}
        style={{
          width: "100%",
          marginTop: "8px",
          padding: "12px",
          borderRadius: "10px"
        }}
      >
        <option value="1">1 minuto</option>
        <option value="5">5 minutos</option>
        <option value="10">10 minutos</option>
        <option value="30">30 minutos</option>
        <option value="60">1 hora</option>
        <option value="360">6 horas</option>
        <option value="720">12 horas</option>
        <option value="1440">24 horas</option>
        <option value="10080">7 días</option>
      </select>
    </>
  )}

  {moderationType === "warn" && (
    <div style={{
      marginTop: "18px",
      padding: "14px",
      borderRadius: "10px",
      background: "rgba(255,255,255,0.035)",
      border: "1px solid rgba(255,255,255,0.07)"
    }}>
      <label style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        cursor: "pointer"
      }}>
        <input
          type="checkbox"
          checked={moderationProgressive}
          onChange={(e) => setModerationProgressive(e.target.checked)}
        />
        **Aplicar sanciones progresivas**
      </label>

      <p style={{
        color: "#8997b8",
        fontSize: "12px",
        marginTop: "8px"
      }}>
        Permite tener en cuenta las reglas progresivas configuradas para los avisos acumulados.
      </p>
    </div>
  )}

  <label style={{ display: "block", marginTop: "18px" }}>
    Motivo
  </label>

  <textarea
    value={moderationReason}
    onChange={(e) => setModerationReason(e.target.value)}
    placeholder="Describe el motivo de la sanción..."
    rows={4}
    style={{
      width: "100%",
      marginTop: "8px",
      padding: "12px",
      borderRadius: "10px",
      resize: "vertical"
    }}
  />

  <div style={{
    marginTop: "20px",
    padding: "15px",
    borderRadius: "10px",
    background: "rgba(49,91,232,0.09)",
    border: "1px solid rgba(49,91,232,0.22)"
  }}>
    <strong>Vista previa de la acción</strong>

    <p style={{
      color: "#8997b8",
      fontSize: "13px",
      marginTop: "8px"
    }}>
      {moderationType === "warn" && "Se registrará una advertencia para el usuario."}
      {moderationType === "timeout" && `Se aplicará un timeout de ${moderationDuration} minutos.`}
      {moderationType === "kick" && "El usuario será expulsado del servidor."}
      {moderationType === "ban" && "El usuario será baneado del servidor."}
      {moderationType === "unban" && "Se retirará el baneo del usuario indicado."}
    </p>
  </div>

  <p style={{
    marginTop: "16px",
    color: "#8997b8",
    fontSize: "12px"
  }}>
    La solicitud se guardará en PostgreSQL como pendiente. NEXUS BOT deberá procesarla para ejecutar la acción en Discord.
  </p>

  {moderationActionMessage && (
    <p role="status" style={{
      marginTop: "12px",
      color: "#63d6a2",
      fontSize: "13px"
    }}>
      {moderationActionMessage}
    </p>
  )}

  <button
    type="button"
    onClick={applyModerationCase}
    disabled={moderationSaving || !selectedGuild}
    style={{
      width: "100%",
      marginTop: "12px",
      padding: "13px",
      opacity: moderationSaving || !selectedGuild ? 0.6 : 1,
      cursor: moderationSaving || !selectedGuild ? "not-allowed" : "pointer"
    }}
  >
    {moderationSaving ? "Registrando solicitud..." : "Aplicar sanción"}
  </button>
</div>


              <div className="panel">
                {moderationView === "main" ? (
                  <>
                    <h3>Herramientas de moderación</h3>
                    <div style={{ display: "grid", gap: "12px", marginTop: "18px" }}>
                      <button
                        type="button"
                        onClick={() => setModerationView("history")}
                        style={{ textAlign: "left", padding: "16px" }}
                      >
                        <strong>Historial de sanciones</strong>
                        <p style={{ marginTop: "6px", color: "#8997b8", fontSize: "13px" }}>
                          Consulta las acciones realizadas.
                        </p>
                      </button>

                      {[
                        ["Avisos de usuarios", "Revisa las advertencias acumuladas.", "warnings"],
                        ["Sanciones progresivas", "Configura las medidas automáticas.", "progressive"],
                        ["Registros de moderación", "Consulta el registro de actividad.", "logs"]
                      ].map(([title, description, view]) => (
                        <button
                          type="button"
                          key={title}
                          onClick={() => setModerationView(view)}
                          style={{
                            padding: "16px",
                            borderRadius: "12px",
                            background: "rgba(255,255,255,0.035)",
                            border: "1px solid rgba(255,255,255,0.07)",
                            color: "inherit",
                            textAlign: "left",
                            cursor: "pointer"
                          }}
                        >
                          <strong>{title}</strong>
                          <p style={{ marginTop: "6px", color: "#8997b8", fontSize: "13px" }}>
                            {description}
                          </p>
                          <span style={{ color: "#8997b8", fontSize: "12px" }}>
                            Próximamente
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setModerationView("main")}
                      style={{ marginBottom: "20px" }}
                    >
                      ← Volver a moderación
                    </button>

                    {moderationView === "history" ? (
                      <>
                        <h3>Historial de sanciones</h3>
                        <p style={{ color: "#8997b8", fontSize: "13px", marginTop: "8px" }}>
                          Aquí aparecerán las sanciones registradas en tu servidor.
                        </p>
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                            gap: "12px",
                            marginTop: "20px"
                          }}
                        >
                          <input
                            type="text"
                            value={moderationHistorySearch}
                            onChange={(e) => setModerationHistorySearch(e.target.value)}
                            placeholder="Buscar usuario, moderador o motivo..."
                            aria-label="Buscar usuario, moderador o motivo"
                            style={{ width: "100%", minWidth: 0, padding: "12px", borderRadius: "10px" }}
                          />
                          <select
                            value={moderationHistoryType}
                            onChange={(e) => setModerationHistoryType(e.target.value)}
                            aria-label="Filtrar por tipo de sanción"
                            style={{ width: "100%", minWidth: 0, padding: "12px", borderRadius: "10px" }}
                          >
                            <option value="all">Todas las sanciones</option>
                            <option value="warn">Advertencias</option>
                            <option value="timeout">Timeouts</option>
                            <option value="kick">Expulsiones</option>
                            <option value="ban">Baneos</option>
                            <option value="unban">Desbaneos</option>
                          </select>
                          <input
                            type="date"
                            value={moderationHistoryDateFrom}
                            max={moderationHistoryDateTo || undefined}
                            onChange={(e) => setModerationHistoryDateFrom(e.target.value)}
                            aria-label="Fecha desde"
                            title="Fecha desde"
                            style={{ width: "100%", minWidth: 0, padding: "12px", borderRadius: "10px" }}
                          />
                          <input
                            type="date"
                            value={moderationHistoryDateTo}
                            min={moderationHistoryDateFrom || undefined}
                            onChange={(e) => setModerationHistoryDateTo(e.target.value)}
                            aria-label="Fecha hasta"
                            title="Fecha hasta"
                            style={{ width: "100%", minWidth: 0, padding: "12px", borderRadius: "10px" }}
                          />
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginTop: "10px" }}>
                          <button
                            type="button"
                            onClick={exportModerationCsv}
                            disabled={moderationLoading || moderationCases.length === 0}
                            style={{
                              padding: "9px 13px",
                              borderRadius: "8px",
                              cursor: moderationLoading || moderationCases.length === 0 ? "not-allowed" : "pointer",
                              opacity: moderationLoading || moderationCases.length === 0 ? 0.55 : 1
                            }}
                          >
                            Exportar CSV
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setModerationHistorySearch("");
                              setModerationHistoryType("all");
                              setModerationHistoryDateFrom("");
                              setModerationHistoryDateTo("");
                            }}
                            style={{ padding: "9px 13px", borderRadius: "8px", cursor: "pointer" }}
                          >
                            Limpiar filtros
                          </button>
                        </div>
                        <div style={{ overflowX: "auto", marginTop: "20px" }}>
                          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                            <thead>
                              <tr>
                                {["Usuario", "Sanción", "Resultado progresivo", "Motivo", "Moderador", "Fecha", "Estado"].map((item) => (
                                  <th key={item} style={{ padding: "12px", borderBottom: "1px solid rgba(255,255,255,0.1)", color: "#8997b8", fontSize: "12px" }}>
                                    {item}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {moderationCases.length ? moderationCases.map((item) => (
                                <tr key={item.id}>
                                  <td style={{ padding: "12px" }}>{item.target_username || item.target_user_id || "Desconocido"}</td>
                                  <td style={{ padding: "12px" }}>{getModerationActionLabel(item.action_type)}</td>
                                  <td style={{ padding: "12px", minWidth: "190px" }}>{getProgressiveSummary(item)}</td>
                                  <td style={{ padding: "12px" }}>{item.reason || "Sin motivo"}</td>
                                  <td style={{ padding: "12px" }}>{item.moderator_username || item.moderator_user_id || "Desconocido"}</td>
                                  <td style={{ padding: "12px" }}>{item.created_at ? new Date(item.created_at).toLocaleString() : "—"}</td>
                                  <td style={{ padding: "12px" }}>
                                    <span style={{ ...getModerationStatusStyle(item.status), display: "inline-block", padding: "5px 9px", borderRadius: "20px", fontSize: "11px", fontWeight: 600 }}>
                                      {getModerationStatusLabel(item.status)}
                                    </span>
                                  </td>
                                </tr>
                              )) : (
                                <tr><td colSpan={7} style={{ padding: "28px 12px", textAlign: "center", color: "#8997b8" }}>
                                  {moderationLoading ? "Cargando historial..." : "Todavía no hay sanciones registradas."}
                                </td></tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                        <p style={{ color: "#8997b8", fontSize: "12px", marginTop: "16px" }}>
                          {moderationLoading ? "Actualizando..." : `${moderationTotal} registros encontrados.`}
                        </p>
                      </>
                    ) : moderationView === "warnings" ? (
                      <>
                        <h3>Avisos de usuarios</h3>
                        <p style={{ color: "#8997b8", fontSize: "13px", marginTop: "8px" }}>
                          Consulta las advertencias recibidas por los miembros de tu servidor.
                        </p>

                        <input
                          type="text"
                          value={moderationSearch}
                          onChange={(e) => setModerationSearch(e.target.value)}
                          placeholder="Buscar por nombre o ID de usuario..."
                          style={{ width: "100%", marginTop: "20px", padding: "13px", borderRadius: "10px" }}
                        />

                        <div className="dashboard-grid" style={{ marginTop: "20px" }}>
                          <div className="panel">
                            <span style={{ color: "#8997b8", fontSize: "13px" }}>Total de avisos</span>
                            <h2 style={{ marginTop: "10px" }}>{moderationCounts.warns || 0}</h2>
                          </div>
                          <div className="panel">
                            <span style={{ color: "#8997b8", fontSize: "13px" }}>Usuarios advertidos</span>
                            <h2 style={{ marginTop: "10px" }}>{new Set(moderationCases.filter((item) => item.action_type === "warn").map((item) => item.target_user_id)).size}</h2>
                          </div>
                        </div>

                        <div style={{ overflowX: "auto", marginTop: "24px" }}>
                          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                            <thead>
                              <tr>
                                {["Usuario", "Motivo", "Moderador", "Fecha", "Total de avisos"].map((item) => (
                                  <th key={item} style={{ padding: "12px", borderBottom: "1px solid rgba(255,255,255,0.1)", color: "#8997b8", fontSize: "12px" }}>
                                    {item}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {moderationCases.filter((item) => item.action_type === "warn").length ? moderationCases.filter((item) => item.action_type === "warn").map((item) => (
                                <tr key={item.id}>
                                  <td style={{ padding: "12px" }}>{item.target_username || item.target_user_id || "Desconocido"}</td>
                                  <td style={{ padding: "12px" }}>{item.reason || "Sin motivo"}</td>
                                  <td style={{ padding: "12px" }}>{item.moderator_username || item.moderator_user_id || "Desconocido"}</td>
                                  <td style={{ padding: "12px" }}>{item.created_at ? new Date(item.created_at).toLocaleString() : "—"}</td>
                                  <td style={{ padding: "12px" }}>—</td>
                                </tr>
                              )) : (
                                <tr><td colSpan={5} style={{ padding: "28px 12px", textAlign: "center", color: "#8997b8" }}>
                                  {moderationLoading ? "Cargando avisos..." : "Todavía no hay avisos registrados."}
                                </td></tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                        <p style={{ color: "#8997b8", fontSize: "12px", marginTop: "16px" }}>
                          {moderationLoading ? "Actualizando avisos..." : `${moderationCounts.warns || 0} avisos registrados en PostgreSQL.`}
                        </p>
                      </>
                    ) : (
                      <>
                        <h3>
                          {moderationView === "progressive" ? "Sanciones progresivas" : "Registros de moderación"}
                        </h3>
                     
{moderationView === "progressive" ? (
  <div style={{ marginTop: "20px" }}>
    {progressiveSaveMessage && (
      <div
        role="status"
        aria-live="polite"
        style={{
          color: "#35c98a",
          fontSize: "13px",
          margin: "0 0 16px",
          padding: "12px 14px",
          background: "rgba(53, 201, 138, 0.12)",
          border: "1px solid rgba(53, 201, 138, 0.35)",
          borderRadius: "8px",
          display: "block"
        }}
      >
        <strong>{progressiveSaveMessage}</strong>
      </div>
    )}
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "12px",
      marginBottom: "20px"
    }}>
      <div>
        <h4 style={{ margin: 0 }}>Sistema de sanciones automáticas</h4>
        <p style={{ color: "#8997b8", fontSize: "13px" }}>
          Configura las acciones según los avisos acumulados.
        </p>
      </div>
      <button
        onClick={() => saveProgressiveEnabled(!progressiveEnabled)}
        style={{
          padding: "10px 16px",
          borderRadius: "8px",
          border: "none",
          background: progressiveEnabled ? "#16865b" : "#596579",
          color: "white",
          cursor: "pointer"
        }}
      >
        {progressiveEnabled ? "Sistema activado" : "Sistema desactivado"}
      </button>
    </div>

    {progressiveRules.map((rule) => (
      <div key={rule.id} style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: "12px",
        alignItems: "center",
        padding: "14px",
        marginBottom: "10px",
        background: "rgba(255,255,255,0.035)",
        border: "1px solid rgba(255,255,255,0.07)",
        borderRadius: "10px"
      }}>
        <label>
          <span style={{ display: "block", color: "#8997b8", fontSize: "12px" }}>
            Avisos acumulados
          </span>
          <input
            type="number"
            min="1"
            value={rule.warnings}
            onChange={(e) => setProgressiveRules(rules =>
              rules.map(r => r.id === rule.id
                ? { ...r, warnings: Math.max(1, Number(e.target.value)) }
                : r
              )
            )}
            style={{ width: "100%", padding: "9px", marginTop: "6px", borderRadius: "7px" }}
          />
        </label>

        <label>
          <span style={{ display: "block", color: "#8997b8", fontSize: "12px" }}>
            Acción
          </span>
          <select
            value={rule.action}
            onChange={(e) => setProgressiveRules(rules =>
              rules.map(r => r.id === rule.id
                ? { ...r, action: e.target.value }
                : r
              )
            )}
            style={{ width: "100%", padding: "9px", marginTop: "6px", borderRadius: "7px" }}
          >
            <option value="timeout">Timeout</option>
            <option value="kick">Expulsión</option>
            <option value="ban">Baneo</option>
          </select>
        </label>

        {rule.action === "timeout" && (
          <label>
            <span style={{ display: "block", color: "#8997b8", fontSize: "12px" }}>
              Duración (minutos)
            </span>
            <input
              type="number"
              min="1"
              value={rule.duration}
              onChange={(e) => setProgressiveRules(rules =>
                rules.map(r => r.id === rule.id
                  ? { ...r, duration: Math.max(1, Number(e.target.value)) }
                  : r
                )
              )}
              style={{ width: "100%", padding: "9px", marginTop: "6px", borderRadius: "7px" }}
            />
          </label>
        )}

        <button
          onClick={() => deleteProgressiveRule(rule.id)}
          style={{
            gridColumn: "1 / -1",
            justifySelf: "end",
            background: "#8e3545",
            color: "white",
            border: "none",
            padding: "7px 12px",
            borderRadius: "7px",
            cursor: "pointer"
          }}
        >
          Eliminar regla
        </button>
        <button
          type="button"
          disabled={moderationSaving}
          onClick={() => saveProgressiveRule(rule)}
          style={{
            gridColumn: "1 / -1",
            justifySelf: "end",
            background: "#315be8",
            color: "white",
            border: "none",
            padding: "7px 12px",
            borderRadius: "7px",
            cursor: "pointer"
          }}
        >
          Guardar regla
        </button>
      </div>
    ))}

    <button
      onClick={() => setProgressiveRules(rules => [
        ...rules,
        {
          id: -Date.now(),
          warnings: Math.max(0, ...rules.map(r => r.warnings)) + 1,
          action: "timeout",
          duration: 10
        }
      ])}
      style={{
        padding: "10px 16px",
        background: "#315be8",
        color: "white",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer"
      }}
    >
      + Añadir regla
    </button>

    <p style={{ color: "#8997b8", fontSize: "12px", marginTop: "16px" }}>
      Las reglas se guardan en PostgreSQL. Su ejecución automática depende de la integración del bot.
    </p>
  </div>
) : (
  <div style={{ marginTop: "20px" }}>
   
<h4 style={{ marginBottom: "8px" }}>Registros de moderación</h4>

<p style={{ color: "#8997b8", fontSize: "13px", marginBottom: "20px" }}>
  Consulta las acciones realizadas por el equipo de moderación de tu servidor.
</p>

<div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "18px" }}>
  <button
    type="button"
    onClick={() => { setModerationRefreshMessage("Registros actualizados."); setModerationRefreshKey((key) => key + 1); }}
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      padding: "10px 14px",
      borderRadius: "8px",
      border: "1px solid rgba(99, 145, 255, 0.35)",
      background: "rgba(74, 112, 220, 0.16)",
      color: "inherit",
      cursor: "pointer",
      fontWeight: 600
    }}
  >
    <RefreshCw size={16} />
    Actualizar registros
  </button>
  <button
    type="button"
    onClick={exportModerationCsv}
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      padding: "10px 14px",
      borderRadius: "8px",
      border: "1px solid rgba(99, 145, 255, 0.35)",
      background: "rgba(74, 112, 220, 0.16)",
      color: "inherit",
      cursor: "pointer",
      fontWeight: 600
    }}
  >
    <Download size={16} />
    Exportar CSV
  </button>
  {moderationRefreshMessage && (
    <span role="status" style={{ color: "#8997b8", fontSize: "12px" }}>
      {moderationRefreshMessage}
    </span>
  )}
</div>

<div style={{
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "20px"
}}>
  <input
    type="text"
    placeholder="Buscar usuario, moderador o motivo..."
    value={moderationSearch}
    onChange={(e) => setModerationSearch(e.target.value)}
    style={{
      flex: "1",
      minWidth: "220px",
      padding: "11px",
      borderRadius: "8px"
    }}
  />
  <select
    value={moderationType}
    onChange={(e) => setModerationType(e.target.value)}
    style={{ padding: "11px", borderRadius: "8px" }}
  >
    <option value="all">Todas las acciones</option>
    <option value="warn">Advertencias</option>
    <option value="timeout">Timeouts</option>
    <option value="kick">Expulsiones</option>
    <option value="ban">Baneos</option>
    <option value="unban">Desbaneos</option>
  </select>

  <input
    type="date"
    value={moderationDateFrom}
    onChange={(e) => setModerationDateFrom(e.target.value)}
    title="Fecha desde"
    aria-label="Fecha desde"
    max={moderationDateTo || undefined}
    style={{ padding: "11px", borderRadius: "8px" }}
  />

  <input
    type="date"
    value={moderationDateTo}
    onChange={(e) => setModerationDateTo(e.target.value)}
    title="Fecha hasta"
    aria-label="Fecha hasta"
    min={moderationDateFrom || undefined}
    style={{ padding: "11px", borderRadius: "8px" }}
  />
</div>

<div style={{
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
  gap: "12px",
  marginBottom: "22px"
}}>
  {[
    ["Total de registros", String(moderationCounts.total || 0)],
    ["Advertencias", String(moderationCounts.warns || 0)],
    ["Timeouts", String(moderationCounts.timeouts || 0)],
    ["Expulsiones y baneos", String((moderationCounts.kicks || 0) + (moderationCounts.bans || 0))]
  ].map(([label, value]) => (
    <div key={label} style={{
      padding: "16px",
      borderRadius: "10px",
      background: "rgba(255,255,255,0.035)",
      border: "1px solid rgba(255,255,255,0.07)"
    }}>
      <p style={{ color: "#8997b8", fontSize: "12px" }}>{label}</p>
      <h3 style={{ marginTop: "8px" }}>{value}</h3>
    </div>
  ))}
</div>

<div style={{ overflowX: "auto" }}>
  <table style={{
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "1050px"
  }}>
    <thead>
      <tr style={{ textAlign: "left", color: "#8997b8" }}>
        {["Usuario", "Acción", "Resultado progresivo", "Motivo", "Moderador", "Fecha", "Estado"].map(item => (
          <th key={item} style={{ padding: "13px 10px" }}>{item}</th>
        ))}
      </tr>
    </thead>
    <tbody>
      {moderationCases.length ? moderationCases.map((item) => (
        <tr key={item.id}>
          <td style={{ padding: "12px 10px" }}>{item.target_username || item.target_user_id || "Desconocido"}</td>
          <td style={{ padding: "12px 10px" }}>{getModerationActionLabel(item.action_type)}</td>
          <td style={{ padding: "12px 10px", minWidth: "190px" }}>{getProgressiveSummary(item)}</td>
          <td style={{ padding: "12px 10px" }}>{item.reason || "Sin motivo"}</td>
          <td style={{ padding: "12px 10px" }}>{item.moderator_username || item.moderator_user_id || "Desconocido"}</td>
          <td style={{ padding: "12px 10px" }}>{item.created_at ? new Date(item.created_at).toLocaleString() : "—"}</td>
          <td style={{ padding: "12px 10px" }}>
            <span style={{ ...getModerationStatusStyle(item.status), display: "inline-block", padding: "5px 9px", borderRadius: "20px", fontSize: "11px", fontWeight: 600 }}>
              {getModerationStatusLabel(item.status)}
            </span>
          </td>
        </tr>
      )) : (
        <tr><td colSpan={7} style={{ padding: "30px 12px", textAlign: "center", color: "#8997b8" }}>
          {moderationLoading ? "Cargando registros..." : "Todavía no hay registros de moderación."}
        </td></tr>
      )}
    </tbody>
  </table>
</div>

<p style={{ color: "#8997b8", fontSize: "12px", marginTop: "16px" }}>
  {moderationLoading ? "Actualizando registros..." : `${moderationTotal} registros encontrados en PostgreSQL.`}
</p>

  </div>
)}

                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    const descriptions = {
      "Mis servidores": "Consulta y selecciona los servidores de Discord que puedes administrar.",
      "Premium": "Información sobre los planes y las ventajas de NEXUS BOT PREMIUM.",
      "Usuarios": "Herramientas de gestión de usuarios de tu comunidad.",
      "Soporte": "Centro de ayuda y soporte de NEXUS CONTROL."
    };

    return (
      <div className="welcome">
        <div>
          <span className="eyebrow"><Settings size={14} /> NEXUS CONTROL</span>
          <h1>{activeSection}</h1>
          <p>{descriptions[activeSection] || "Esta sección estará disponible próximamente."}</p>
          <p style={{ marginTop: "12px", color: "#8997b8" }}>
            Esta sección todavía está en desarrollo.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Translate language={settings.language}>
      <div className="app">
        <div className="ambient ambient-blue" />
        <div className="ambient ambient-purple" />

        {mobileMenuOpen && (
          <button
            type="button"
            className="mobile-sidebar-overlay"
            aria-label="Cerrar menú de navegación"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <aside className={`sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}>
          <button
            type="button"
            className="mobile-sidebar-close"
            aria-label="Cerrar menú"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={19} />
          </button>
          <div className="brand">
            <div className="brand-icon">
              <img src="/nexus-control.png" alt="Logo NEXUS CONTROL" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            </div>

            <div className="brand-text">
              <h2>NEXUS</h2>
              <span>CONTROL PANEL</span>
            </div>
          </div>

          <div style={{ position: "relative", marginBottom: "20px" }}>
            <button
              type="button"
              className="server-card"
              onClick={() => setServerMenuOpen(!serverMenuOpen)}
              disabled={!user || guilds.length === 0}
              aria-expanded={serverMenuOpen}
              style={{ width: "100%", cursor: user && guilds.length > 0 ? "pointer" : "default", textAlign: "left" }}
            >
              <div className="server-avatar">
                {selectedGuild?.icon ? (
                  <img src={selectedGuild.icon} alt={selectedGuild.name} style={{ width: "100%", height: "100%", borderRadius: "12px", objectFit: "cover" }} />
                ) : selectedGuild?.name?.slice(0, 2).toUpperCase() || "NG"}
              </div>

              <div className="server-info">
                <strong>{selectedGuild?.name || "Selecciona un servidor"}</strong>
                <span>{user ? "Cambiar servidor" : "Inicia sesión con Discord"}</span>
              </div>

              <ChevronDown size={16} style={{ transform: serverMenuOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }} />
            </button>

            {serverMenuOpen && (
              <div style={{
                position: "absolute", top: "calc(100% + 8px)", left: 0, right: 0,
                zIndex: 100, padding: "8px", borderRadius: "14px",
                background: "#111426", border: "1px solid rgba(75, 135, 255, 0.35)",
                boxShadow: "0 15px 40px rgba(0,0,0,0.45)", maxHeight: "280px", overflowY: "auto"
              }}>
                <div style={{ padding: "8px 10px", color: "#8993ad", fontSize: "11px", fontWeight: "700", letterSpacing: "1px" }}>
                  TUS SERVIDORES
                </div>

                {guilds.map((guild) => (
                  <button
                    type="button"
                    key={guild.id}
                    onClick={() => selectGuild(guild)}
                    style={{
                      width: "100%", display: "flex", alignItems: "center", gap: "10px",
                      padding: "10px", border: "none", borderRadius: "9px",
                      cursor: "pointer", color: "#f4f6ff",
                      background: selectedGuild?.id === guild.id ? "rgba(56,139,255,0.17)" : "transparent",
                      textAlign: "left"
                    }}
                  >
                    {guild.icon ? (
                      <img src={guild.icon} alt="" style={{ width: "34px", height: "34px", borderRadius: "9px", objectFit: "cover" }} />
                    ) : (
                      <div style={{ width: "34px", height: "34px", borderRadius: "9px", display: "grid", placeItems: "center", background: "rgba(56,139,255,0.15)" }}>
                        <Server size={17} />
                      </div>
                    )}

                    <span style={{ flex: 1, fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {guild.name}
                    </span>

                    {selectedGuild?.id === guild.id && <Check size={17} color="#388bff" />}
                  </button>
                ))}

                {guilds.length === 0 && (
                  <p style={{ color: "#8993ad", padding: "10px" }}>No hay servidores disponibles.</p>
                )}
              </div>
            )}
          </div>

          <nav>
            {menu.map((group) => (
              <div className="nav-group" key={group.title}>
                <span className="nav-title">{group.title}</span>

                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.name;

                  return (
                    <button
                      type="button"
                      className={`nav-item ${isActive ? "active" : ""}`}
                      key={item.name}
                      onClick={() => navigate(item.name)}
                    >
                      <Icon size={18} />
                      <span>{item.name}</span>
                      {isActive && <span className="active-indicator" />}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <div className="premium-box">
              <div className="premium-icon"><Crown size={20} /></div>
              <strong>NEXUS PREMIUM</strong>
              <p>Desbloquea todo el potencial de tu comunidad.</p>
              <button onClick={() => navigate("Premium")}>
                Descubrir Premium <ArrowUpRight size={14} />
              </button>
            </div>

            <span className="version">NEXUS CONTROL · v1.0</span>
          </div>
        </aside>

        <main className="main">
          <header className="topbar">
            <button
              type="button"
              className="mobile-menu"
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>

            <div className="breadcrumb">
              <span>NEXUS CONTROL</span>
              <i>/</i>
              {activeSection}
            </div>

            <div className="top-actions">
              <a
                href="https://discord.com/oauth2/authorize?client_id=1573108009683517562&permissions=0&scope=bot%20applications.commands"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "9px 12px",
                  borderRadius: "9px",
                  border: "1px solid rgba(88,166,255,0.35)",
                  background: "rgba(88,166,255,0.12)",
                  color: "#8fc5ff",
                  fontSize: "13px",
                  fontWeight: 600,
                  textDecoration: "none",
                  whiteSpace: "nowrap"
                }}
              >
                Invitar a NEXUS BOT
              </a>
              <div className="top-tool-wrap">
                <button type="button" className={"icon-button " + (searchOpen ? "tool-active" : "")} aria-label="Buscar" aria-expanded={searchOpen} onClick={() => { setSearchOpen(open => !open); setNotificationsOpen(false); setSearchQuery(""); }}>
                  <Search size={19} />
                </button>
                {searchOpen && (
                  <div className="top-tool-panel search-panel">
                    <div className="top-tool-heading">
                      <strong>Buscar en NEXUS CONTROL</strong>
                      <button type="button" className="tool-close" aria-label="Cerrar búsqueda" onClick={() => setSearchOpen(false)}><X size={16} /></button>
                    </div>
                    <input autoFocus type="search" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} placeholder="Buscar secciones y módulos..." />
                    <div className="search-results">
                      {[
                        ...menu.flatMap(group => group.items.map(item => ({ name: item.name, type: "Sección" }))),
                        ...modules.map(module => ({ name: module.name, type: "Módulo" }))
                      ]
                        .filter((item, index, list) => list.findIndex(entry => entry.name === item.name) === index)
                        .filter(item => !searchQuery.trim() || item.name.toLowerCase().includes(searchQuery.trim().toLowerCase()))
                        .slice(0, 10)
                        .map(item => (
                          <button type="button" key={item.type + "-" + item.name} onClick={() => {
                            const section = menu.flatMap(group => group.items).find(entry => entry.name === item.name);
                            navigate(section ? section.name : "Módulos");
                          }}>
                            <span><Search size={14} /> {item.name}</span><small>{item.type}</small>
                          </button>
                        ))}
                      {searchQuery.trim() && ![...menu.flatMap(group => group.items.map(item => item.name)), ...modules.map(module => module.name)].some(name => name.toLowerCase().includes(searchQuery.trim().toLowerCase())) && (
                        <p className="tool-empty">No se encontraron resultados.</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <div className="top-tool-wrap">
                <button type="button" className={"icon-button notification " + (notificationsOpen ? "tool-active" : "")} aria-label="Notificaciones" aria-expanded={notificationsOpen} onClick={() => { setNotificationsOpen(open => !open); setSearchOpen(false); }}>
                  <Bell size={19} />
                </button>
                {notificationsOpen && (
                  <div className="top-tool-panel notification-panel">
                    <div className="top-tool-heading">
                      <strong>Notificaciones</strong>
                      <button type="button" className="tool-close" aria-label="Cerrar notificaciones" onClick={() => setNotificationsOpen(false)}><X size={16} /></button>
                    </div>
                    <div className="notification-empty">
                      <span><Bell size={21} /></span>
                      <strong>No tienes notificaciones nuevas</strong>
                      <p>Cuando NEXUS CONTROL tenga avisos para tu cuenta o tus servidores, aparecerán aquí.</p>
                      <small>Centro de notificaciones en preparación</small>
                    </div>
                  </div>
                )}
              </div>

              {user ? (
                <div className="profile" title="Cerrar sesión" style={{ cursor: "pointer" }} onClick={logout}>
                  {user.avatar ? (
                    <img src={user.avatar} alt="Avatar de Discord" style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }} />
                  ) : (
                    <div className="profile-avatar">{(user.global_name || user.username || "N").slice(0, 1)}</div>
                  )}

                  <div className="profile-info">
                    <strong>{user.global_name || user.username}</strong>
                    <span>@{user.username}</span>
                  </div>

                  <LogOut size={16} />
                </div>
              ) : (
                <button className="profile" onClick={loginWithDiscord} disabled={authLoading} style={{ cursor: "pointer" }}>
                  <div className="profile-avatar">{authLoading ? "..." : "N"}</div>
                  <div className="profile-info">
                    <strong>{authLoading ? "Comprobando..." : "Conectar Discord"}</strong>
                    <span>Iniciar sesión</span>
                  </div>
                  <ChevronDown size={16} />
                </button>
              )}
            </div>
          </header>

          <section className="content">
            {activeSection === "Dashboard"
              ? renderDashboard()
              : activeSection === "Mis servidores"
                ? renderServers()
                : activeSection === "Módulos"
                ? renderModules()
                : activeSection === "Comunidad"
                  ? <CommunitySettings guild={selectedGuild} language={settings.language} />
                : activeSection === "Premium"
                  ? renderPremium()
                : activeSection === "Usuarios"
                  ? renderUsers()
                : activeSection === "Soporte"
                  ? renderSupport()
                : activeSection === "Configuración"
                  ? renderSettings()
                  : renderPlaceholder()}

            <footer>
              © 2026 NEXUS CONTROL · Desarrollado para NEXUS GAMING
            </footer>
          </section>
        </main>
      </div>
    </Translate>
  );
}

export default App;