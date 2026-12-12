import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Activity, Bell, Bot, ChevronDown, ChevronRight, CircleHelp, Command,
  Crown, Gauge, LayoutDashboard, LifeBuoy, Search, Settings2,
  ShieldCheck, Users, X, Menu, ArrowUpRight, LockKeyhole, Server,
} from "lucide-react";
import { categories, modules, type NexusModule } from "./data/modules";
import nexusControlLogo from "../file_0000000086988210a49af685cbc38cb1.webp";
import nexusControlBanner from "../file_00000000332081f482562e400f38d6e9.webp";
import { localizeCategory, localizeModules, type NexusLanguage } from "./data/moduleTranslations";
import CommunityPage from "./CommunityPage";

type View = "overview" | "servers" | "modules" | "premium" | "moderation" | "users" | "settings" | "faq" | "support";


const interfaceText: Record<string, Record<string, string>> = {
  es: { workspace:"ESPACIO DE TRABAJO", connect:"Conecta Discord", loading:"Cargando servidores…", choose:"Seleccionar servidor", none:"Sin servidores disponibles", selected:"Servidor seleccionado", manageable:"servidores administrables", connectStart:"Conecta Discord para empezar", general:"GENERAL", management:"GESTIÓN", system:"SISTEMA", dashboard:"Dashboard", servers:"Mis servidores", modules:"Módulos", premium:"Premium", moderation:"Moderación", users:"Usuarios", settings:"Configuración", faq:"Preguntas frecuentes", support:"Soporte", discover:"Descubrir Premium", premiumTitle:"Desbloquea Premium", premiumDesc:"Potencia tu comunidad con herramientas avanzadas.", discordConnected:"DISCORD CONECTADO", preview:"ENTORNO DE VISTA PREVIA", connectButton:"Conectar Discord", close:"Cerrar menú", language:"Idioma del panel" },
  en: { workspace:"WORKSPACE", connect:"Connect Discord", loading:"Loading servers…", choose:"Select a server", none:"No available servers", selected:"Selected server", manageable:"manageable servers", connectStart:"Connect Discord to get started", general:"GENERAL", management:"MANAGEMENT", system:"SYSTEM", dashboard:"Dashboard", servers:"My servers", modules:"Modules", premium:"Premium", moderation:"Moderation", users:"Users", settings:"Settings", faq:"Frequently asked questions", support:"Support", discover:"Discover Premium", premiumTitle:"Unlock Premium", premiumDesc:"Power up your community with advanced tools.", discordConnected:"DISCORD CONNECTED", preview:"PREVIEW ENVIRONMENT", connectButton:"Connect Discord", close:"Close menu", language:"Dashboard language" },
  fr: { workspace:"ESPACE DE TRAVAIL", connect:"Connecter Discord", loading:"Chargement des serveurs…", choose:"Choisir un serveur", none:"Aucun serveur disponible", selected:"Serveur sélectionné", manageable:"serveurs administrables", connectStart:"Connectez Discord pour commencer", general:"GÉNÉRAL", management:"GESTION", system:"SYSTÈME", dashboard:"Tableau de bord", servers:"Mes serveurs", modules:"Modules", premium:"Premium", moderation:"Modération", users:"Utilisateurs", settings:"Paramètres", faq:"Questions fréquentes", support:"Assistance", discover:"Découvrir Premium", premiumTitle:"Débloquer Premium", premiumDesc:"Développez votre communauté avec des outils avancés.", discordConnected:"DISCORD CONNECTÉ", preview:"ENVIRONNEMENT DE PRÉVISUALISATION", connectButton:"Connecter Discord", close:"Fermer le menu", language:"Langue du panneau" },
  de: { workspace:"ARBEITSBEREICH", connect:"Discord verbinden", loading:"Server werden geladen…", choose:"Server auswählen", none:"Keine Server verfügbar", selected:"Ausgewählter Server", manageable:"verwaltbare Server", connectStart:"Verbinde Discord, um zu beginnen", general:"ALLGEMEIN", management:"VERWALTUNG", system:"SYSTEM", dashboard:"Dashboard", servers:"Meine Server", modules:"Module", premium:"Premium", moderation:"Moderation", users:"Benutzer", settings:"Einstellungen", faq:"Häufige Fragen", support:"Support", discover:"Premium entdecken", premiumTitle:"Premium freischalten", premiumDesc:"Stärke deine Community mit erweiterten Tools.", discordConnected:"DISCORD VERBUNDEN", preview:"VORSCHAUUMGEBUNG", connectButton:"Discord verbinden", close:"Menü schließen", language:"Sprache des Panels" },
  it: { workspace:"SPAZIO DI LAVORO", connect:"Collega Discord", loading:"Caricamento server…", choose:"Seleziona un server", none:"Nessun server disponibile", selected:"Server selezionato", manageable:"server gestibili", connectStart:"Collega Discord per iniziare", general:"GENERALE", management:"GESTIONE", system:"SISTEMA", dashboard:"Dashboard", servers:"I miei server", modules:"Moduli", premium:"Premium", moderation:"Moderazione", users:"Utenti", settings:"Impostazioni", faq:"Domande frequenti", support:"Assistenza", discover:"Scopri Premium", premiumTitle:"Sblocca Premium", premiumDesc:"Potenzia la tua community con strumenti avanzati.", discordConnected:"DISCORD CONNESSO", preview:"AMBIENTE DI ANTEPRIMA", connectButton:"Collega Discord", close:"Chiudi menu", language:"Lingua del pannello" },
  pt: { workspace:"ESPAÇO DE TRABALHO", connect:"Ligar Discord", loading:"A carregar servidores…", choose:"Selecionar servidor", none:"Nenhum servidor disponível", selected:"Servidor selecionado", manageable:"servidores administráveis", connectStart:"Liga o Discord para começar", general:"GERAL", management:"GESTÃO", system:"SISTEMA", dashboard:"Dashboard", servers:"Os meus servidores", modules:"Módulos", premium:"Premium", moderation:"Moderação", users:"Utilizadores", settings:"Definições", faq:"Perguntas frequentes", support:"Suporte", discover:"Descobrir Premium", premiumTitle:"Desbloqueia o Premium", premiumDesc:"Dá mais força à tua comunidade com ferramentas avançadas.", discordConnected:"DISCORD LIGADO", preview:"AMBIENTE DE PRÉ-VISUALIZAÇÃO", connectButton:"Ligar Discord", close:"Fechar menu", language:"Idioma do painel" }
};

function App() {
  const [view, setView] = useState<View>("overview");
  const [selected, setSelected] = useState<NexusModule | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authUser, setAuthUser] = useState<{ username: string; globalName?: string | null } | null>(null);
  const [guilds, setGuilds] = useState<{ id: string; name: string; icon: string | null; owner: boolean }[]>([]);
  const [selectedGuildId, setSelectedGuildId] = useState(() => window.localStorage.getItem("nexus-control-selected-guild") || "");
  const [guildsLoading, setGuildsLoading] = useState(false);
  const [botGuildCount, setBotGuildCount] = useState<number | null>(null);
  const [estimatedUserCount, setEstimatedUserCount] = useState<number | null>(null);
  const [language, setLanguage] = useState<NexusLanguage>(() => { const saved = window.localStorage.getItem("nexus-control-language"); return saved && ["es","en","fr","de","it","pt"].includes(saved) ? saved as NexusLanguage : "es"; });
  const t = (key: string) => interfaceText[language]?.[key] ?? interfaceText.es[key] ?? key;
  useEffect(() => { window.localStorage.setItem("nexus-control-language", language); }, [language]);
  useEffect(() => { if (selectedGuildId) window.localStorage.setItem("nexus-control-selected-guild", selectedGuildId); }, [selectedGuildId]);
  const [faqQuery, setFaqQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data?.authenticated && data.user) setAuthUser(data.user); })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!authUser) {
      setGuilds([]);
      setSelectedGuildId("");
      return;
    }
    let active = true;
    setGuildsLoading(true);
    fetch("/api/discord/guilds", { credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("No se pudieron cargar los servidores")))
      .then((data) => {
        if (!active) return;
        const available = Array.isArray(data?.guilds) ? data.guilds : [];
        setGuilds(available);
        setSelectedGuildId((current) => available.some((guild: { id: string }) => guild.id === current) ? current : available.some((guild: { id: string }) => guild.id === window.localStorage.getItem("nexus-control-selected-guild")) ? window.localStorage.getItem("nexus-control-selected-guild") || "" : "");
      })
      .catch(() => { if (active) setGuilds([]); })
      .finally(() => { if (active) setGuildsLoading(false); });
    return () => { active = false; };
  }, [authUser]);

  useEffect(() => {
    let active = true;
    const loadBotStats = () => {
      fetch("/api/public/bot-stats", { cache: "no-store" })
        .then((response) => response.ok ? response.json() : null)
        .then((data) => {
          if (active) {
            setBotGuildCount(data?.available && Number.isSafeInteger(data.guildCount) ? data.guildCount : null);
            setEstimatedUserCount(data?.available && Number.isSafeInteger(data.estimatedUserCount) ? data.estimatedUserCount : null);
          }
        })
        .catch(() => { if (active) { setBotGuildCount(null); setEstimatedUserCount(null); } });
    };
    loadBotStats();
    const interval = window.setInterval(loadBotStats, 60000);
    return () => { active = false; window.clearInterval(interval); };
  }, []);

  const startDiscordLogin = () => { window.location.assign("/api/auth/discord/login"); };

  const translatedModules = useMemo(() => localizeModules(modules, language as "es" | "en" | "fr" | "de" | "it" | "pt"), [language]);
  const filteredModules = useMemo(() => translatedModules.filter((item) => {
    const matchesQuery = (item.name + " " + item.description).toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (category === "Todos" || item.category === category);
  }), [translatedModules, query, category]);

  const openModules = () => { setView("modules"); setSelected(null); setMobileOpen(false); };
  const nav = [
    { id: "overview" as const, label: t("dashboard"), icon: LayoutDashboard, group: "GENERAL" },
    { id: "servers" as const, label: t("servers"), icon: Server, group: "GENERAL" },
    { id: "modules" as const, label: t("modules"), icon: Command, group: "GESTIÓN" },
    { id: "premium" as const, label: t("premium"), icon: Crown, group: "GESTIÓN" },
    { id: "moderation" as const, label: t("moderation"), icon: ShieldCheck, group: "GESTIÓN" },
    { id: "users" as const, label: t("users"), icon: Users, group: "GESTIÓN" },
    { id: "settings" as const, label: t("settings"), icon: Settings2, group: "SISTEMA" },
    { id: "faq" as const, label: t("faq"), icon: CircleHelp, group: "SISTEMA" },
    { id: "support" as const, label: t("support"), icon: LifeBuoy, group: "SISTEMA" },
  ];

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-scrim" aria-label={t("close")} onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><img src={nexusControlLogo} alt="NEXUS CONTROL" /></div>
          <div><div className="brand-name">NEXUS<span> CONTROL</span></div><div className="brand-caption">{({es:"CENTRO DE CONTROL",en:"COMMAND CENTER",fr:"CENTRE DE COMMANDE",de:"KONTROLLZENTRUM",it:"CENTRO DI CONTROL",pt:"CENTRO DE COMANDO"} as Record<string,string>)[language] || "CENTRO DE CONTROL"}</div></div>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label={t("close")}><X size={18}/></button>
        </div>
        <div className="workspace-label">{t("workspace")}</div>
        <div className="server-switch">
          <div className="server-avatar">{guilds.find((guild) => guild.id === selectedGuildId)?.name.slice(0, 1).toUpperCase() || "N"}</div>
          <div className="server-info"><select className="server-select" aria-label={({es:"Seleccionar servidor de Discord",en:"Select Discord server",fr:"Choisir un serveur Discord",de:"Discord-Server auswählen",it:"Seleziona il server Discord",pt:"Selecionar servidor Discord"} as Record<string,string>)[language] || "Seleccionar servidor de Discord"} value={selectedGuildId} onChange={(event) => setSelectedGuildId(event.target.value)} disabled={!authUser || guildsLoading || guilds.length === 0}><option value="">{!authUser ? t("connect") : guildsLoading ? t("loading") : guilds.length ? t("choose") : t("none")}</option>{guilds.map((guild) => <option key={guild.id} value={guild.id}>{guild.name}</option>)}</select><span>{selectedGuildId ? t("selected") : authUser ? `${guilds.length} ${t("manageable")}` : t("connectStart")}</span></div>
          <ChevronDown size={16} />
        </div>
        <nav className="main-nav grouped-nav">
          {([t("general"), t("management"), t("system")] as const).map((group, groupIndex) => (
            <div className="nav-group" key={group}>
              <div className="nav-label">{group}</div>
              {nav.filter((item) => item.group === (["GENERAL", "GESTIÓN", "SISTEMA"][groupIndex])).map(({ id, label, icon: Icon }) => (
                <button key={id} className={`nav-item ${view === id && !selected ? "active" : ""}`} onClick={() => { setView(id); setSelected(null); setMobileOpen(false); }}>
                  <Icon size={18}/><span>{label}</span>{id === "modules" && <span className="nav-count">46</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="premium-card">
            <div className="premium-icon"><Crown size={17}/></div>
            <strong>{t("premiumTitle")}</strong>
            <p>{t("premiumDesc")}</p>
            <button onClick={() => setView("premium")}>{t("discover")} <ArrowUpRight size={14}/></button>
          </div>
          <div className="profile-row"><div className="profile-avatar">{authUser ? (authUser.globalName || authUser.username).slice(0, 1).toUpperCase() : "?"}</div><div className="profile-text"><strong>{authUser ? (authUser.globalName || authUser.username) : (({es:"Sesión no iniciada",en:"Not signed in",fr:"Non connecté",de:"Nicht angemeldet",it:"Sessione non avviata",pt:"Sessão não iniciada"} as Record<string,string>)[language] || "Sesión no iniciada")}</strong><span>{authUser ? (({es:"Cuenta Discord conectada",en:"Discord account connected",fr:"Compte Discord connecté",de:"Discord-Konto verbunden",it:"Account Discord collegato",pt:"Conta Discord ligada"} as Record<string,string>)[language] || "Cuenta Discord conectada") : (({es:"Conecta tu cuenta Discord",en:"Connect your Discord account",fr:"Connectez votre compte Discord",de:"Verbinde dein Discord-Konto",it:"Collega il tuo account Discord",pt:"Liga a tua conta Discord"} as Record<string,string>)[language] || "Conecta tu cuenta Discord")}</span></div><button className="icon-button" aria-label={t("faq")} onClick={() => { setView("faq"); setSelected(null); }}><CircleHelp size={17}/></button></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label={t("close")}><Menu size={20}/></button>
          <div className="breadcrumb">NEXUS CONTROL <ChevronRight size={14}/><span>{selected ? selected.name : nav.find(n => n.id === view)?.label ?? "Módulos"}</span></div>
          <div className="top-actions"><span className="environment"><i/> {authUser ? t("discordConnected") : t("preview")}</span><button className="icon-button notification-button" aria-label="Notificaciones"><Bell size={18}/></button>{authUser ? <span className="discord-user">{authUser.globalName || authUser.username}</span> : <button className="discord-login-button" onClick={startDiscordLogin}><span className="discord-mark">◉</span> {t("connectButton")}</button>}</div>
        </header>

        <div className="page-content">
          {selected ? (
            <ModuleDetail module={selected} onBack={openModules} language={language} guildId={selectedGuildId}/>
          ) : view === "overview" ? (
            <Overview onModules={openModules} onServers={() => setView("servers")} authUser={authUser} guildCount={guilds.length} botGuildCount={botGuildCount} estimatedUserCount={estimatedUserCount} language={language}/>
          ) : view === "servers" ? (
            <ServersPage guilds={guilds} selectedGuildId={selectedGuildId} onSelect={setSelectedGuildId} loading={guildsLoading} connected={!!authUser} onConnect={startDiscordLogin} language={language}/>
          ) : view === "modules" ? (
            <ModulesPage items={filteredModules} query={query} setQuery={setQuery} category={category} setCategory={setCategory} onSelect={setSelected} language={language}/>
          ) : view === "premium" ? (
            <PremiumPage language={language}/>
          ) : view === "moderation" ? (
            <ModerationPreviewPage language={language}/>
          ) : view === "users" ? (
            <ComingSoonPage kind="users" language={language} title="Usuarios" description="Consulta y gestiona la actividad de los miembros cuando conectemos los datos del bot." icon={<Users size={22}/>}/>
          ) : view === "faq" ? (
            <FaqPage query={faqQuery} setQuery={setFaqQuery} openFaq={openFaq} setOpenFaq={setOpenFaq} language={language}/>
          ) : view === "support" ? (
            <SupportPage language={language}/>
          ) : (
            <SettingsPage authUser={authUser} language={language} setLanguage={setLanguage}/>
          )}
          <footer className="footer"><span>© 2026 NEXUS CONTROL</span><span>{({es:"Construido para comunidades.",en:"Built for communities.",fr:"Conçu pour les communautés.",de:"Für Communities entwickelt.",it:"Creato per le community.",pt:"Criado para comunidades."} as Record<string,string>)[language]} <b>{({es:"Hecho con propósito.",en:"Made with purpose.",fr:"Fait avec conviction.",de:"Mit Sinn entwickelt.",it:"Creato con uno scopo.",pt:"Feito com propósito."} as Record<string,string>)[language]}</b></span><span>v0.1.0 · Vista previa</span></footer>
        </div>
      </main>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function Overview({ onModules, onServers, authUser, guildCount, botGuildCount, estimatedUserCount, language }: { onModules: () => void; onServers: () => void; authUser: { username: string; globalName?: string | null } | null; guildCount: number; botGuildCount: number | null; estimatedUserCount: number | null; language: string }) {
  const copy: Record<string, string[]> = {
    es:["CENTRO DE CONTROL","Bienvenido a","Gestiona tus comunidades desde un solo lugar.","Conecta tu cuenta de Discord y administra todas tus comunidades desde un solo lugar.","Gestionar módulos","Resumen general","Estado actual de tu espacio de trabajo · Últimos 30 días","PREPARADO PARA CONECTAR","Servidores","Comunidades administrables","Conecta Discord","Módulos disponibles","Catálogo completo","Estado de la API","Comprobación pendiente","Suscripción","Consulta los planes Premium","Empieza por aquí","Completa estos pasos para poner en marcha tu panel.","Conecta tu cuenta de Discord","Inicia sesión de forma segura con Discord OAuth2.","Selecciona tu servidor","Elige un servidor donde tengas permisos de administración.","Configura tus módulos","Personaliza cada herramienta según tu comunidad.","Pendiente","Acceso rápido","Atajos a las herramientas principales.","Explora las 46 herramientas","Mis servidores de Discord","Selecciona la comunidad que quieres gestionar","Permisos y roles","Disponible al conectar Discord","Ajustes del servidor","Disponible al seleccionar servidor","Servidores usando NEXUS BOT","Recuento global del bot · Conexión con la API pendiente","Servidores usando NEXUS BOT","Recuento global del bot · Conexión con la API pendiente","Recuento global actualizado","Configuración de protección","Ajustes personalizables por servidor cuando conectemos el bot.","Filtro anti-spam","Activar detección automática","Límite de mensajes","Ventana de detección","Acción al detectar spam","Protección anti-raid","Activar protección de entradas","Entradas máximas","Intervalo de tiempo","Acción ante una oleada","Sanciones progresivas","Aplicar escalado automático","Avisar al equipo de moderación","Configuración bloqueada hasta conectar NEXUS BOT"],
    en:["CONTROL CENTER","Welcome to","Manage your communities from one place.","Connect your Discord account and manage all your communities from one place.","Manage modules","Overview","Current workspace status · Last 30 days","READY TO CONNECT","Servers","Manageable communities","Connect Discord","Available modules","Full catalogue","API status","Check pending","Subscription","Explore Premium plans","Get started","Complete these steps to set up your dashboard.","Connect your Discord account","Sign in securely with Discord OAuth2.","Select your server","Choose a server where you have administration permissions.","Configure your modules","Customize each tool for your community.","Pending","Quick access","Shortcuts to the main tools.","Explore all 46 tools","My Discord servers","Select the community you want to manage","Permissions and roles","Available after connecting Discord","Server settings","Available after selecting a server","Servers using NEXUS BOT","Global bot count · API connection pending","Servers using NEXUS BOT","Global bot count · API connection pending","Global count updated","Protection settings","Settings you can customize per server once the bot is connected.","Anti-spam filter","Enable automatic detection","Message limit","Detection window","Action when spam is detected","Anti-raid protection","Enable join protection","Maximum joins","Time interval","Action during a raid","Progressive sanctions","Apply automatic escalation","Notify the moderation team","Settings locked until NEXUS BOT is connected"],
    fr:["CENTRE DE CONTRÔLE","Bienvenue sur","Gérez vos communautés depuis un seul endroit.","Connectez votre compte Discord et gérez toutes vos communautés depuis un seul endroit.","Gérer les modules","Vue d'ensemble","État actuel de votre espace de travail · 30 derniers jours","PRÊT À ÊTRE CONNECTÉ","Serveurs","Communautés administrables","Connecter Discord","Modules disponibles","Catalogue complet","État de l'API","Vérification en attente","Abonnement","Découvrir les offres Premium","Pour commencer","Suivez ces étapes pour configurer votre panneau.","Connecter votre compte Discord","Connectez-vous en toute sécurité avec Discord OAuth2.","Sélectionner votre serveur","Choisissez un serveur où vous avez les droits d'administration.","Configurer vos modules","Personnalisez chaque outil pour votre communauté.","En attente","Accès rapide","Raccourcis vers les outils principaux.","Explorer les 46 outils","Mes serveurs Discord","Sélectionnez la communauté à gérer","Permissions et rôles","Disponible après connexion à Discord","Paramètres du serveur","Disponible après sélection d'un serveur","Serveurs utilisant NEXUS BOT","Nombre global de serveurs · Connexion API en attente","Serveurs utilisant NEXUS BOT","Nombre global de serveurs · Connexion API en attente","Nombre global actualisé","Configuration de protection","Paramètres personnalisables par serveur lorsque le bot sera connecté.","Filtre anti-spam","Activer la détection automatique","Limite de messages","Fenêtre de détection","Action en cas de spam","Protection anti-raid","Activer la protection des arrivées","Nombre maximum d'arrivées","Intervalle de temps","Action en cas de raid","Sanctions progressives","Appliquer l'escalade automatique","Avertir l'équipe de modération","Configuration verrouillée jusqu'à la connexion de NEXUS BOT"],
    de:["KONTROLLZENTRUM","Willkommen bei","Verwalte deine Communities an einem Ort.","Verbinde dein Discord-Konto und verwalte alle deine Communities zentral.","Module verwalten","Übersicht","Aktueller Status deines Arbeitsbereichs · Letzte 30 Tage","BEREIT ZUM VERBINDEN","Server","Verwaltbare Communities","Discord verbinden","Verfügbare Module","Vollständiger Katalog","API-Status","Prüfung ausstehend","Abonnement","Premium-Angebote ansehen","Erste Schritte","Schließe diese Schritte ab, um dein Dashboard einzurichten.","Discord-Konto verbinden","Melde dich sicher über Discord OAuth2 an.","Server auswählen","Wähle einen Server, auf dem du Verwaltungsrechte hast.","Module konfigurieren","Passe jedes Tool an deine Community an.","Ausstehend","Schnellzugriff","Direktlinks zu den wichtigsten Tools.","Alle 46 Tools entdecken","Meine Discord-Server","Wähle die Community aus, die du verwalten möchtest","Berechtigungen und Rollen","Nach Discord-Verbindung verfügbar","Servereinstellungen","Nach Auswahl eines Servers verfügbar","Server mit NEXUS BOT","Globale Bot-Statistik · API-Verbindung ausstehend","Server mit NEXUS BOT","Globale Bot-Statistik · API-Verbindung ausstehend","Globale Anzahl aktualisiert","Schutzeinstellungen","Einstellungen, die nach der Bot-Verbindung pro Server angepasst werden können.","Anti-Spam-Filter","Automatische Erkennung aktivieren","Nachrichtenlimit","Erkennungszeitraum","Aktion bei Spam","Anti-Raid-Schutz","Beitrittsschutz aktivieren","Maximale Beitritte","Zeitintervall","Aktion bei einem Raid","Progressive Sanktionen","Automatische Eskalation anwenden","Moderationsteam benachrichtigen","Einstellungen bis zur Verbindung von NEXUS BOT gesperrt"],
    it:["CENTRO DI CONTROLLO","Benvenuto su","Gestisci le tue community da un unico posto.","Collega il tuo account Discord e gestisci tutte le community da un unico posto.","Gestisci moduli","Panoramica","Stato attuale del tuo spazio di lavoro · Ultimi 30 giorni","PRONTO PER LA CONNESSIONE","Server","Community gestibili","Collega Discord","Moduli disponibili","Catalogo completo","Stato API","Verifica in attesa","Abbonamento","Scopri i piani Premium","Per iniziare","Completa questi passaggi per configurare il pannello.","Collega il tuo account Discord","Accedi in modo sicuro con Discord OAuth2.","Seleziona il tuo server","Scegli un server in cui hai i permessi di amministrazione.","Configura i moduli","Personalizza ogni strumento per la tua community.","In attesa","Accesso rapido","Collegamenti agli strumenti principali.","Esplora tutti i 46 strumenti","I miei server Discord","Seleziona la community da gestire","Permessi e ruoli","Disponibile dopo aver collegato Discord","Impostazioni server","Disponibile dopo aver selezionato un server","Server che usano NEXUS BOT","Statistica globale del bot · Connessione API in attesa","Server che usano NEXUS BOT","Statistica globale del bot · Connessione API in attesa","Conteggio globale aggiornato","Configurazione protezione","Impostazioni personalizzabili per server dopo il collegamento del bot.","Filtro anti-spam","Attiva rilevamento automatico","Limite messaggi","Finestra di rilevamento","Azione in caso di spam","Protezione anti-raid","Attiva protezione ingressi","Ingressi massimi","Intervallo di tempo","Azione durante un raid","Sanzioni progressive","Applica escalation automatica","Avvisa il team di moderazione","Configurazione bloccata fino al collegamento di NEXUS BOT"],
    pt:["CENTRO DE CONTROLO","Bem-vindo ao","Gere as tuas comunidades num só lugar.","Liga a tua conta Discord e gere todas as tuas comunidades num só lugar.","Gerir módulos","Visão geral","Estado atual do teu espaço de trabalho · Últimos 30 dias","PRONTO PARA LIGAR","Servidores","Comunidades administráveis","Ligar Discord","Módulos disponíveis","Catálogo completo","Estado da API","Verificação pendente","Subscrição","Consultar planos Premium","Começa aqui","Conclui estes passos para configurar o teu painel.","Liga a tua conta Discord","Inicia sessão de forma segura com Discord OAuth2.","Seleciona o teu servidor","Escolhe um servidor onde tenhas permissões de administração.","Configura os teus módulos","Personaliza cada ferramenta para a tua comunidade.","Pendente","Acesso rápido","Atalhos para as ferramentas principais.","Explora as 46 ferramentas","Os meus servidores Discord","Seleciona a comunidade que pretendes gerir","Permissões e cargos","Disponível após ligar o Discord","Definições do servidor","Disponível após selecionar um servidor","Servidores que usam o NEXUS BOT","Estatística global do bot · Ligação API pendente","Contagem global atualizada"]
  };
  const c = copy[language] ?? copy.es;
  const greeting = authUser ? (language==="es" ? `Hola, ${authUser.globalName || authUser.username}. ` : `${language==="fr"?"Bonjour":language==="de"?"Hallo":language==="it"?"Ciao":"Olá"}, ${authUser.globalName || authUser.username}. `) + c[2] : c[3];
  return <>
    <div className="nexus-hero-banner"><img src={nexusControlBanner} alt="Banner oficial de NEXUS CONTROL" /></div>
    <div className="legacy-welcome"><div className="legacy-welcome-copy"><span className="eyebrow">{c[0]}</span><h1>{c[1]} <span>NEXUS CONTROL</span></h1><p>{greeting}</p><button className="primary-button" onClick={onModules}>{c[4]} <ArrowUpRight size={16}/></button></div></div>
    <div className="section-heading"><div><h2>{c[5]}</h2><p>{c[6]}</p></div><span className="preview-pill"><i/> {c[7]}</span></div>
    <div className="stat-grid">
      <StatCard icon={<Server size={19}/>} label={c[8]} value={String(guildCount)} note={authUser ? c[9] : c[10]} tone="blue"/>
      <StatCard icon={<Bot size={19}/>} label={c[35]} value={botGuildCount === null ? "—" : String(botGuildCount)} note={botGuildCount === null ? c[36] : c[37]} tone="cyan"/>
      <StatCard icon={<Command size={19}/>} label={c[11]} value="46" note={c[12]} tone="violet"/>
      <StatCard icon={<ShieldCheck size={19}/>} label={c[13]} value="—" note={c[14]} tone="cyan"/>
      <StatCard icon={<Crown size={19}/>} label={c[15]} value="FREE" note={c[16]} tone="green"/>
    </div>
    <div className="section-heading"><div><h2>{({es:"NEXUS BOT EN CIFRAS",en:"NEXUS BOT AT A GLANCE",fr:"NEXUS BOT EN CHIFFRES",de:"NEXUS BOT IN ZAHLEN",it:"NEXUS BOT IN CIFRE",pt:"NEXUS BOT EM NÚMEROS"} as Record<string,string>)[language] || "NEXUS BOT EN CIFRAS"}</h2><p>{({es:"Estadísticas globales de todos los servidores donde está presente el bot.",en:"Global statistics across all servers where the bot is present.",fr:"Statistiques globales de tous les serveurs où le bot est présent.",de:"Globale Statistiken aller Server, auf denen der Bot vertreten ist.",it:"Statistiche globali di tutti i server in cui è presente il bot.",pt:"Estatísticas globais de todos os servidores onde o bot está presente."} as Record<string,string>)[language] || "Estadísticas globales de NEXUS BOT."}</p></div></div>
    <div className="stat-grid global-stat-grid">
      <StatCard icon={<Server size={19}/>} label={({es:"Servidores registrados",en:"Registered servers",fr:"Serveurs enregistrés",de:"Registrierte Server",it:"Server registrati",pt:"Servidores registados"} as Record<string,string>)[language] || "Servidores registrados"} value={botGuildCount === null ? "—" : String(botGuildCount)} note={({es:"Servidores donde está instalado NEXUS BOT",en:"Servers where NEXUS BOT is installed",fr:"Serveurs où NEXUS BOT est installé",de:"Server, auf denen NEXUS BOT installiert ist",it:"Server in cui è installato NEXUS BOT",pt:"Servidores onde o NEXUS BOT está instalado"} as Record<string,string>)[language] || "Servidores donde está instalado NEXUS BOT"} tone="blue"/>
      <StatCard icon={<Users size={19}/>} label={({es:"Usuarios estimados",en:"Estimated users",fr:"Utilisateurs estimés",de:"Geschätzte Nutzer",it:"Utenti stimati",pt:"Utilizadores estimados"} as Record<string,string>)[language] || "Usuarios estimados"} value={estimatedUserCount === null ? "—" : estimatedUserCount.toLocaleString(language)} note={({es:"Suma aproximada de miembros en todos los servidores; puede incluir bots y miembros repetidos",en:"Approximate member total across servers; may include bots and duplicate members",fr:"Total approximatif des membres sur tous les serveurs ; peut inclure des bots et des doublons",de:"Ungefähre Mitgliederzahl aller Server; kann Bots und doppelte Mitglieder enthalten",it:"Totale approssimativo dei membri su tutti i server; può includere bot e membri duplicati",pt:"Total aproximado de membros em todos os servidores; pode incluir bots e membros repetidos"} as Record<string,string>)[language] || "Miembros aproximados en todos los servidores"} tone="violet"/>
      <StatCard icon={<Command size={19}/>} label={({es:"Módulos disponibles",en:"Available modules",fr:"Modules disponibles",de:"Verfügbare Module",it:"Moduli disponibili",pt:"Módulos disponíveis"} as Record<string,string>)[language] || "Módulos disponibles"} value="46" note={({es:"Catálogo completo de NEXUS BOT",en:"Full NEXUS BOT catalogue",fr:"Catalogue complet de NEXUS BOT",de:"Vollständiger NEXUS-BOT-Katalog",it:"Catalogo completo di NEXUS BOT",pt:"Catálogo completo do NEXUS BOT"} as Record<string,string>)[language] || "Catálogo completo de NEXUS BOT"} tone="cyan"/>
      <StatCard icon={<ShieldCheck size={19}/>} label={({es:"Reglas de automoderación",en:"Auto-moderation rules",fr:"Règles d'automodération",de:"Automoderationsregeln",it:"Regole di automoderazione",pt:"Regras de automoderação"} as Record<string,string>)[language] || "Reglas de automoderación"} value="—" note={({es:"Reglas configuradas en todos los servidores",en:"Rules configured across all servers",fr:"Règles configurées sur tous les serveurs",de:"Regeln auf allen Servern konfiguriert",it:"Regole configurate su tutti i server",pt:"Regras configuradas em todos os servidores"} as Record<string,string>)[language] || "Reglas configuradas en todos los servidores"} tone="green"/>
    </div>
    <div className="lower-grid"><section className="content-card"><div className="card-heading"><div><h3>{c[17]}</h3><p>{c[18]}</p></div><span className="step-count">0/3</span></div><div className="setup-list"><SetupStep number="01" title={c[19]} description={c[20]} status={c[25]}/><SetupStep number="02" title={c[21]} description={c[22]} status={c[25]}/><SetupStep number="03" title={c[23]} description={c[24]} status={c[25]}/></div></section><section className="content-card quick-card"><div className="card-heading"><div><h3>{c[26]}</h3><p>{c[27]}</p></div><div className="quick-icon"><Gauge size={18}/></div></div><button className="quick-link" onClick={onModules}><span className="quick-link-icon"><Command size={17}/></span><span><b>{c[4]}</b><small>{c[28]}</small></span><ChevronRight size={17}/></button><button className="quick-link" onClick={onServers}><span className="quick-link-icon"><Server size={17}/></span><span><b>{c[29]}</b><small>{c[30]}</small></span><ChevronRight size={17}/></button><div className="quick-link disabled"><span className="quick-link-icon"><LockKeyhole size={17}/></span><span><b>{c[31]}</b><small>{c[32]}</small></span><LockKeyhole size={14}/></div><div className="quick-link disabled"><span className="quick-link-icon"><Settings2 size={17}/></span><span><b>{c[33]}</b><small>{c[34]}</small></span><LockKeyhole size={14}/></div></section></div>
  </>;
}
function StatCard({ icon, label, value, note, tone }: { icon: ReactNode; label: string; value: string; note: string; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;
}
function SetupStep({ number, title, description, status }: { number: string; title: string; description: string; status: string }) {
  return <div className="setup-step"><div className="step-number">{number}</div><div><b>{title}</b><p>{description}</p></div><div className="step-status">{status}</div></div>;
}

function ModulesPage({ items, query, setQuery, category, setCategory, onSelect, language }: { items: NexusModule[]; query: string; setQuery: (v: string) => void; category: string; setCategory: (v: string) => void; onSelect: (v: NexusModule) => void; language: string }) {
  const copy: Record<string,string[]> = {
    es:["CENTRO DE HERRAMIENTAS","Módulos","Todas las herramientas de NEXUS BOT, organizadas para que configures tu comunidad a tu manera.","módulos","Buscar un módulo...","Limpiar búsqueda","Configurar","No encontramos módulos","Prueba con otro término o categoría.","Servidores a usar o NEXUS BOT","Estatística global do bot · Ligação à API pendente","Configuração de proteção","Definições personalizáveis por servidor quando o bot estiver ligado.","Filtro anti-spam","Ativar deteção automática","Limite de mensagens","Janela de deteção","Ação ao detetar spam","Proteção anti-raid","Ativar proteção de entradas","Entradas máximas","Intervalo de tempo","Ação durante um raid","Sanções progressivas","Aplicar escalonamento automático","Notificar a equipa de moderação","Configuração bloqueada até ligar o NEXUS BOT"],
    en:["TOOL CENTER","Modules","All NEXUS BOT tools, organized so you can configure your community your way.","modules","Search modules...","Clear search","Configure","No modules found","Try another term or category."],
    fr:["CENTRE D'OUTILS","Modules","Tous les outils NEXUS BOT, organisés pour configurer votre communauté comme vous le souhaitez.","modules","Rechercher un module...","Effacer la recherche","Configurer","Aucun module trouvé","Essayez un autre terme ou une autre catégorie."],
    de:["WERKZEUGZENTRUM","Module","Alle NEXUS-BOT-Tools, damit du deine Community nach deinen Vorstellungen einrichten kannst.","Module","Module suchen...","Suche löschen","Konfigurieren","Keine Module gefunden","Versuche einen anderen Begriff oder eine andere Kategorie."],
    it:["CENTRO STRUMENTI","Moduli","Tutti gli strumenti NEXUS BOT, organizzati per configurare la tua community come preferisci.","moduli","Cerca un modulo...","Cancella ricerca","Configura","Nessun modulo trovato","Prova un altro termine o una categoria."],
    pt:["CENTRO DE FERRAMENTAS","Módulos","Todas as ferramentas NEXUS BOT, organizadas para configurares a tua comunidade à tua maneira.","módulos","Pesquisar um módulo...","Limpar pesquisa","Configurar","Não foram encontrados módulos","Experimenta outro termo ou categoria."]
  };
  const c=copy[language]??copy.es;
  const lang=language as "es"|"en"|"fr"|"de"|"it"|"pt";
  return <><PageHeading eyebrow={c[0]} title={c[1]} description={c[2]} action={<span className="module-total"><b>46</b> {c[3]}</span>}/><div className="module-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={c[4]} aria-label={c[4]}/>{query && <button onClick={() => setQuery("")} aria-label={c[5]}><X size={15}/></button>}</div><div className="filter-row">{categories.map(item => <button key={item} className={category === item ? "filter-chip selected" : "filter-chip"} onClick={() => setCategory(item)}>{localizeCategory(item, lang)}</button>)}</div></div><div className="module-grid">{items.map(item => <button className="module-card" key={item.id} onClick={() => onSelect(item)}><div className="module-card-top"><div className="module-symbol"><ModuleGlyph id={item.id}/></div>{item.premium && <span className="premium-tag"><Crown size={11}/> PREMIUM</span>}</div><h3>{item.name}</h3><p>{item.description}</p><div className="module-card-bottom"><span>{localizeCategory(item.category, lang)}</span><span className="module-open">{c[6]} <ChevronRight size={14}/></span></div></button>)}</div>{items.length === 0 && <div className="empty-state"><Search size={24}/><b>{c[7]}</b><span>{c[8]}</span></div>}</>;
}
function ModuleGlyph({ id }: { id: string }) {
  const symbols: Record<string, string> = {
    logros: "🏆",
    afiliaciones: "🧩",
    afk: "🌙",
    ia: "🧠",
    alianzas: "🤝",
    "anti-estafas": "🛡️",
    api: "🔌",
    postulaciones: "📋",
    auditoria: "🔍",
    automatizaciones: "⚙️",
    backups: "💾",
    cumpleanos: "🎂",
    boosters: "💎",
    calendario: "📅",
    comunidad: "👥",
    confesiones: "🤫",
    "comandos-personalizados": "⌨️",
    diagnostico: "🩺",
    economia: "🪙",
    sorteos: "🎁",
    "invitaciones-vanity": "🎟️",
    niveles: "📈",
    minijuegos: "🎮",
    moderacion: "🛡️",
    musica: "🎵",
    "notificaciones-externas": "🔔",
    onboarding: "🚪",
    socios: "🏅",
    encuestas: "📊",
    "perfiles-reputacion": "🪪",
    "radio-fm": "📻",
    recordatorios: "⏰",
    "publicaciones-programadas": "🗓️",
    "estadisticas-staff": "📉",
    starboard: "⭐",
    sugerencias: "💡",
    "roles-temporales": "⏳",
    "salas-temporales": "🎙️",
    tickets: "🎫",
    torneos: "⚔️",
    traduccion: "🌐",
    reportes: "🚩",
    verificacion: "🔐",
    "panel-web": "🖥️",
    bump: "🚀",
    votos: "🗳️",
  };
  return <span aria-hidden="true">{symbols[id] ?? "✦"}</span>;
}

function ModuleDetail({ module, onBack, language, guildId }: { module: NexusModule; onBack: () => void; language: NexusLanguage; guildId: string }) {
  const [enabled, setEnabled] = useState(false);
  if (module.id === "comunidad") return <CommunityPage onBack={onBack} language={language} guildId={guildId}/>;
  const copy:Record<string,string[]> = {
    es:["Volver a módulos","CONFIGURACIÓN","Estado del módulo","Activa o desactiva esta herramienta en el servidor seleccionado.","Activar módulo","Vista previa de configuración","Los cambios todavía no se guardan ni se envían a NEXUS BOT. Primero conectaremos Discord y la API segura.","Opciones específicas","Este módulo tendrá sus propios ajustes, permisos, canales y automatizaciones. Los campos se implementarán según las funciones reales del módulo.","Configuración avanzada","Próximamente","Categoría","Plan","Premium previsto","Por definir","Guardado","No conectado"],
    en:["Back to modules","SETTINGS","Module status","Enable or disable this tool on the selected server.","Enable module","Configuration preview","Changes are not saved or sent to NEXUS BOT yet. First, we'll connect Discord and the secure API.","Specific options","This module will have its own settings, permissions, channels and automations. Fields will be implemented according to the module's actual features.","Advanced settings","Coming soon","Category","Plan","Premium planned","To be defined","Saved","Not connected"],
    fr:["Retour aux modules","CONFIGURATION","État du module","Activez ou désactivez cet outil sur le serveur sélectionné.","Activer le module","Aperçu de la configuration","Les modifications ne sont pas encore enregistrées ni envoyées à NEXUS BOT. Nous connecterons d'abord Discord et l'API sécurisée.","Options spécifiques","Ce module disposera de ses propres paramètres, permissions, salons et automatisations. Les champs seront définis selon ses fonctionnalités réelles.","Configuration avancée","Bientôt disponible","Catégorie","Offre","Premium prévu","À définir","Enregistrement","Non connecté"],
    de:["Zurück zu Modulen","EINSTELLUNGEN","Modulstatus","Aktiviere oder deaktiviere dieses Tool auf dem ausgewählten Server.","Modul aktivieren","Konfigurationsvorschau","Änderungen werden noch nicht gespeichert oder an NEXUS BOT gesendet. Zuerst verbinden wir Discord und die sichere API.","Spezifische Optionen","Dieses Modul erhält eigene Einstellungen, Berechtigungen, Kanäle und Automatisierungen. Die Felder richten sich nach den tatsächlichen Funktionen des Moduls.","Erweiterte Einstellungen","Demnächst","Kategorie","Plan","Premium geplant","Noch festzulegen","Speicherstatus","Nicht verbunden"],
    it:["Torna ai moduli","CONFIGURAZIONE","Stato del modulo","Attiva o disattiva questo strumento nel server selezionato.","Attiva modulo","Anteprima configurazione","Le modifiche non vengono ancora salvate né inviate a NEXUS BOT. Prima collegheremo Discord e l'API sicura.","Opzioni specifiche","Questo modulo avrà impostazioni, autorizzazioni, canali e automazioni dedicate. I campi saranno implementati in base alle sue funzioni reali.","Configurazione avanzata","Prossimamente","Categoria","Piano","Premium previsto","Da definire","Salvataggio","Non collegato"],
    pt:["Voltar aos módulos","CONFIGURAÇÃO","Estado do módulo","Ativa ou desativa esta ferramenta no servidor selecionado.","Ativar módulo","Pré-visualização da configuração","As alterações ainda não são guardadas nem enviadas para o NEXUS BOT. Primeiro vamos ligar o Discord e a API segura.","Opções específicas","Este módulo terá definições, permissões, canais e automatizações próprias. Os campos serão implementados de acordo com as funcionalidades reais do módulo.","Configuração avançada","Em breve","Categoria","Plano","Premium previsto","Por definir","Guardado","Não ligado"]
  };
  const c=copy[language]??copy.es;
  return <><button className="back-link" onClick={onBack}>‹ {c[0]}</button><PageHeading eyebrow={`${c[1]} · ${localizeCategory(module.category, language).toUpperCase()}`} title={module.name} description={module.description}/><div className="detail-layout"><section className="content-card detail-main"><div className="detail-title-row"><div><h3>{c[2]}</h3><p>{c[3]}</p></div><button className={`toggle ${enabled ? "toggle-on" : ""}`} onClick={() => setEnabled(!enabled)} aria-label={c[4]}><span/></button></div><div className="notice-box"><LockKeyhole size={18}/><div><b>{c[5]}</b><p>{c[6]}</p></div></div><div className="coming-settings"><h3>{c[7]}</h3><p>{c[8]}</p><div className="placeholder-row"><span>{c[9]}</span><span>{c[10]}</span></div></div></section><aside className="content-card detail-side"><div className="module-symbol large"><ModuleGlyph id={module.id}/></div><h3>{module.name}</h3><p>{module.description}</p><div className="detail-meta"><span>{c[11]}</span><b>{localizeCategory(module.category, language)}</b></div><div className="detail-meta"><span>{c[12]}</span><b>{module.premium ? c[13] : c[14]}</b></div><div className="detail-meta"><span>{c[15]}</span><b className="not-saved">{c[16]}</b></div></aside></div></>;
}
function SettingsPage({ authUser, language, setLanguage }: { authUser: { username: string; globalName?: string | null } | null; language: NexusLanguage; setLanguage: (v: NexusLanguage) => void }) {
  const copy: Record<string,string[]> = {
    es:["PREFERENCIAS","Configuración","Ajustes generales de NEXUS CONTROL y preferencias de tu espacio de trabajo.","Cuenta y acceso","Tu identidad y permisos en el panel.","Cuenta de Discord","Inicia sesión para administrar tus servidores.","Conectada","No conectada","Idioma del panel","Estado del proyecto","Componentes que se conectarán en las siguientes etapas.","Autenticación Discord","Inicio de sesión OAuth2 y sesión protegida mediante Cloudflare KV.","Implementada","API de NEXUS BOT","Comunicación segura entre panel y bot.","Pendiente","Persistencia","Configuración y preferencias del panel.","Por definir"],
    en:["PREFERENCES","Settings","General NEXUS CONTROL settings and workspace preferences.","Account and access","Your identity and permissions in the dashboard.","Discord account","Sign in to manage your servers.","Connected","Not connected","Dashboard language","Project status","Components to be connected in upcoming stages.","Discord authentication","OAuth2 sign-in and session protected through Cloudflare KV.","Implemented","NEXUS BOT API","Secure communication between the dashboard and the bot.","Pending","Persistence","Dashboard settings and preferences.","To be defined"],
    fr:["PRÉFÉRENCES","Paramètres","Paramètres généraux de NEXUS CONTROL et préférences de votre espace de travail.","Compte et accès","Votre identité et vos autorisations dans le panneau.","Compte Discord","Connectez-vous pour gérer vos serveurs.","Connecté","Non connecté","Langue du panneau","État du projet","Composants à connecter lors des prochaines étapes.","Authentification Discord","Connexion OAuth2 et session protégée par Cloudflare KV.","Implémentée","API NEXUS BOT","Communication sécurisée entre le panneau et le bot.","En attente","Persistance","Paramètres et préférences du panneau.","À définir"],
    de:["EINSTELLUNGEN","Einstellungen","Allgemeine NEXUS-CONTROL-Einstellungen und Arbeitsbereich-Präferenzen.","Konto und Zugriff","Deine Identität und Berechtigungen im Dashboard.","Discord-Konto","Melde dich an, um deine Server zu verwalten.","Verbunden","Nicht verbunden","Sprache des Panels","Projektstatus","Komponenten, die in den nächsten Phasen verbunden werden.","Discord-Authentifizierung","OAuth2-Anmeldung und durch Cloudflare KV geschützte Sitzung.","Implementiert","NEXUS-BOT-API","Sichere Kommunikation zwischen Dashboard und Bot.","Ausstehend","Datenspeicherung","Dashboard-Einstellungen und Präferenzen.","Noch festzulegen"],
    it:["PREFERENZE","Impostazioni","Impostazioni generali di NEXUS CONTROL e preferenze dello spazio di lavoro.","Account e accesso","La tua identità e i tuoi permessi nel pannello.","Account Discord","Accedi per gestire i tuoi server.","Connesso","Non connesso","Lingua del pannello","Stato del progetto","Componenti che verranno collegati nelle prossime fasi.","Autenticazione Discord","Accesso OAuth2 e sessione protetta tramite Cloudflare KV.","Implementata","API NEXUS BOT","Comunicazione sicura tra il pannello e il bot.","In attesa","Persistenza","Impostazioni e preferenze del pannello.","Da definire"],
    pt:["PREFERÊNCIAS","Definições","Definições gerais do NEXUS CONTROL e preferências do espaço de trabalho.","Conta e acesso","A tua identidade e permissões no painel.","Conta Discord","Inicia sessão para gerir os teus servidores.","Ligada","Não ligada","Idioma do painel","Estado do projeto","Componentes que serão ligados nas próximas etapas.","Autenticação Discord","Início de sessão OAuth2 e sessão protegida através do Cloudflare KV.","Implementada","API do NEXUS BOT","Comunicação segura entre o painel e o bot.","Pendente","Persistência","Definições e preferências do painel.","Por definir"]
  };
  const c=copy[language]??copy.es;
  return <><PageHeading eyebrow={c[0]} title={c[1]} description={c[2]}/><div className="settings-grid"><section className="content-card"><div className="card-heading"><div><h3>{c[3]}</h3><p>{c[4]}</p></div><LockKeyhole size={18}/></div><div className="setting-row"><div><b>{c[5]}</b><p>{authUser ? (language==="es"?`Sesión iniciada como ${authUser.globalName || authUser.username}.`: `${language==="fr"?"Session ouverte en tant que":language==="de"?"Angemeldet als":language==="it"?"Accesso effettuato come":language==="pt"?"Sessão iniciada como":"Signed in as"} ${authUser.globalName || authUser.username}.`) : c[6]}</p></div><span className="soft-status">{authUser ? c[7] : c[8]}</span></div><div className="setting-row language-setting"><div><b>{c[9]}</b><p>{c[9]} · Español, English, Français, Deutsch, Italiano, Português.</p></div><select value={language} onChange={(event) => setLanguage(event.target.value as NexusLanguage)}><option value="es">Español</option><option value="en">English</option><option value="fr">Français</option><option value="de">Deutsch</option><option value="it">Italiano</option><option value="pt">Português</option></select></div></section><section className="content-card"><div className="card-heading"><div><h3>{c[10]}</h3><p>{c[11]}</p></div><Activity size={18}/></div><div className="setting-row"><div><b>{c[12]}</b><p>{c[13]}</p></div><span className="soft-status">{c[14]}</span></div><div className="setting-row"><div><b>{c[15]}</b><p>{c[16]}</p></div><span className="soft-status">{c[17]}</span></div><div className="setting-row"><div><b>{c[18]}</b><p>{c[19]}</p></div><span className="soft-status">{c[20]}</span></div></section></div></>;
}
export default App;

function ServersPage({ guilds, selectedGuildId, onSelect, loading, connected, onConnect, language }: { guilds: {id:string;name:string;icon:string|null;owner:boolean}[]; selectedGuildId:string; onSelect:(v:string)=>void; loading:boolean; connected:boolean; onConnect:()=>void; language:string }) {
  const [serverQuery, setServerQuery] = useState("");
  const copy:Record<string,string[]> = {
    es:["GENERAL","Mis servidores","Consulta y selecciona los servidores de Discord que puedes administrar.","Tus comunidades","Selecciona el servidor en el que quieres trabajar.","disponibles","Conecta tu cuenta de Discord","Necesitamos tu autorización para consultar tus servidores.","Conectar con Discord","Cargando servidores…","No hay servidores administrables disponibles.","Propietario","Administrador","Seleccionar","Buscar servidor por nombre…","No hay servidores que coincidan con la búsqueda."],
    en:["GENERAL","My servers","View and select the Discord servers you can manage.","Your communities","Select the server you want to work with.","available","Connect your Discord account","We need your authorization to retrieve your servers.","Connect Discord","Loading servers…","No manageable servers available.","Owner","Administrator","Select","Search servers by name…","No servers match your search."],
    fr:["GÉNÉRAL","Mes serveurs","Consultez et sélectionnez les serveurs Discord que vous pouvez gérer.","Vos communautés","Sélectionnez le serveur sur lequel vous souhaitez travailler.","disponibles","Connectez votre compte Discord","Nous avons besoin de votre autorisation pour consulter vos serveurs.","Connecter Discord","Chargement des serveurs…","Aucun serveur administrable disponible.","Propriétaire","Administrateur","Sélectionner","Rechercher un serveur…","Aucun serveur ne correspond à la recherche."],
    de:["ALLGEMEIN","Meine Server","Zeige die Discord-Server an, die du verwalten kannst, und wähle einen aus.","Deine Communities","Wähle den Server aus, mit dem du arbeiten möchtest.","verfügbar","Verbinde dein Discord-Konto","Wir benötigen deine Zustimmung, um deine Server abzurufen.","Discord verbinden","Server werden geladen…","Keine verwaltbaren Server verfügbar.","Inhaber","Administrator","Auswählen","Server suchen…","Keine passenden Server gefunden."],
    it:["GENERALE","I miei server","Visualizza e seleziona i server Discord che puoi gestire.","Le tue community","Seleziona il server su cui vuoi lavorare.","disponibili","Collega il tuo account Discord","Abbiamo bisogno della tua autorizzazione per consultare i tuoi server.","Collega Discord","Caricamento server…","Nessun server gestibile disponibile.","Proprietario","Amministratore","Seleziona","Cerca un server…","Nessun server corrisponde alla ricerca."],
    pt:["GERAL","Os meus servidores","Consulta e seleciona os servidores Discord que podes gerir.","As tuas comunidades","Seleciona o servidor em que pretendes trabalhar.","disponíveis","Liga a tua conta Discord","Precisamos da tua autorização para consultar os teus servidores.","Ligar Discord","A carregar servidores…","Não existem servidores administráveis disponíveis.","Proprietário","Administrador","Selecionar","Pesquisar servidor…","Nenhum servidor corresponde à pesquisa."]
  };
  const c=copy[language]??copy.es;
  const filteredGuilds=guilds.filter(guild=>guild.name.toLocaleLowerCase().includes(serverQuery.trim().toLocaleLowerCase()));
  return <><PageHeading eyebrow={c[0]} title={c[1]} description={c[2]}/><div className="legacy-server-panel content-card"><div className="card-heading"><div><h3>{c[3]}</h3><p>{c[4]}</p></div><span className="soft-status">{guilds.length} {c[5]}</span></div>{!connected ? <div className="empty-state"><Server size={28}/><b>{c[6]}</b><span>{c[7]}</span><button className="primary-button" onClick={onConnect}>{c[8]} <ArrowUpRight size={15}/></button></div> : loading ? <div className="empty-state">{c[9]}</div> : guilds.length === 0 ? <div className="empty-state">{c[10]}</div> : <><label className="search-box server-search"><Search size={16}/><input value={serverQuery} onChange={event=>setServerQuery(event.target.value)} placeholder={c[14]} aria-label={c[14]}/>{serverQuery && <button type="button" aria-label="Clear search" onClick={()=>setServerQuery("")}><X size={15}/></button>}</label>{filteredGuilds.length===0 ? <div className="empty-state">{c[15]}</div> : <div className="guild-grid">{filteredGuilds.map(guild=><button key={guild.id} className={selectedGuildId===guild.id?"guild-card selected":"guild-card"} onClick={()=>onSelect(guild.id)}><span className="guild-avatar">{guild.icon ? <img src={"https://cdn.discordapp.com/icons/"+guild.id+"/"+guild.icon+".png?size=96"} alt=""/> : guild.name.slice(0,2).toUpperCase()}</span><span><b>{guild.name}</b><small>{guild.owner?c[11]:c[12]}</small></span><span className="guild-check">{selectedGuildId===guild.id?"✓":c[13]}</span></button>)}</div>}</>}</div></>;
}

function PremiumPage({language}:{language:string}) {
  const copy:Record<string,string[]> = {
    es:["NEXUS BOT PREMIUM","Planes y ventajas","Descubre las opciones Premium para ampliar las herramientas de tu comunidad.","Empieza gratis","Funciones esenciales para gestionar tu comunidad.","23 módulos gratuitos previstos","Niveles, XP y rachas incluidos","Herramientas esenciales de seguridad","Más control para tu comunidad","También disponible por 49,99 € al año.","Acceso a módulos Premium previstos","Funciones avanzadas y personalización","Prueba gratuita de 3 días","Los pagos y la activación se conectarán en una fase posterior."],
    en:["NEXUS BOT PREMIUM","Plans and benefits","Discover Premium options to expand your community tools.","Start for free","Essential features to manage your community.","23 planned free modules","Levels, XP and streaks included","Essential security tools","More control for your community","Also available for €49.99 per year.","Access to planned Premium modules","Advanced features and customization","3-day free trial","Payments and activation will be connected in a later phase."],
    fr:["NEXUS BOT PREMIUM","Offres et avantages","Découvrez les options Premium pour enrichir les outils de votre communauté.","Commencez gratuitement","Les fonctions essentielles pour gérer votre communauté.","23 modules gratuits prévus","Niveaux, XP et séries inclus","Outils de sécurité essentiels","Plus de contrôle pour votre communauté","Également disponible à 49,99 € par an.","Accès aux modules Premium prévus","Fonctions avancées et personnalisation","Essai gratuit de 3 jours","Les paiements et l'activation seront connectés ultérieurement."],
    de:["NEXUS BOT PREMIUM","Tarife und Vorteile","Entdecke Premium-Optionen für zusätzliche Community-Tools.","Kostenlos starten","Wichtige Funktionen zur Verwaltung deiner Community.","23 geplante kostenlose Module","Level, XP und Serien inklusive","Wichtige Sicherheitstools","Mehr Kontrolle für deine Community","Auch für 49,99 € pro Jahr erhältlich.","Zugriff auf geplante Premium-Module","Erweiterte Funktionen und Anpassung","3 Tage kostenlos testen","Zahlungen und Aktivierung werden später verbunden."],
    it:["NEXUS BOT PREMIUM","Piani e vantaggi","Scopri le opzioni Premium per ampliare gli strumenti della tua community.","Inizia gratis","Funzioni essenziali per gestire la tua community.","23 moduli gratuiti previsti","Livelli, XP e serie inclusi","Strumenti essenziali di sicurezza","Più controllo per la tua community","Disponibile anche a 49,99 € all'anno.","Accesso ai moduli Premium previsti","Funzioni avanzate e personalizzazione","Prova gratuita di 3 giorni","Pagamenti e attivazione saranno collegati in una fase successiva."],
    pt:["NEXUS BOT PREMIUM","Planos e vantagens","Descobre as opções Premium para expandir as ferramentas da tua comunidade.","Começa grátis","Funcionalidades essenciais para gerir a tua comunidade.","23 módulos gratuitos previstos","Níveis, XP e sequências incluídos","Ferramentas essenciais de segurança","Mais controlo para a tua comunidade","Também disponível por 49,99 € por ano.","Acesso aos módulos Premium previstos","Funcionalidades avançadas e personalização","Teste gratuito de 3 dias","Os pagamentos e a ativação serão ligados numa fase posterior."]
  };
  const c=copy[language]??copy.es;
  return <><PageHeading eyebrow={c[0]} title={c[1]} description={c[2]}/><div className="premium-plans"><section className="content-card plan-card"><span className="plan-kicker">FREE</span><h2>{c[3]}</h2><div className="plan-price">0 €</div><p>{c[4]}</p><ul><li>{c[5]}</li><li>{c[6]}</li><li>{c[7]}</li></ul></section><section className="content-card plan-card featured"><span className="plan-kicker">NEXUS BOT PREMIUM</span><h2>{c[8]}</h2><div className="plan-price">4,99 € <small>/ {language==="en"?"month":language==="fr"?"mois":language==="de"?"Monat":language==="it"?"mese":language==="pt"?"mês":"mes"}</small></div><p>{c[9]}</p><ul><li>{c[10]}</li><li>{c[11]}</li><li>{c[12]}</li></ul><span className="plan-note">{c[13]}</span></section></div></>;
}


function ModerationPreviewPage({language}:{language:string}) {
  const copy:Record<string,string[]> = {
    es:["SEGURIDAD DEL SERVIDOR","Centro de moderación","Vista general de las herramientas de protección y control de la comunidad.","VISTA DE DISEÑO · SIN CONEXIÓN AL BOT","Protección anti-spam","Detección de mensajes repetidos y actividad excesiva.","Protección anti-raid","Control de entradas masivas y actividad sospechosa.","Sanciones progresivas","Escalado automático según el número de avisos.","Historial de moderación","Registro de avisos y acciones del equipo.","Reglas de sanción","Avisos acumulados","Duración de la sanción","3 avisos","10 minutos","5 avisos","60 minutos","7 avisos","24 horas","Límite máximo de timeout","28 días","Historial reciente","Cuando conectemos NEXUS BOT, aquí aparecerán los avisos y sanciones reales del servidor.","Todavía sin datos","Configuración pendiente de conexión","Los controles se habilitarán cuando la conexión segura con NEXUS BOT esté lista."],
    en:["SERVER SECURITY","Moderation center","Overview of the community protection and management tools.","DESIGN PREVIEW · BOT NOT CONNECTED","Anti-spam protection","Detect repeated messages and excessive activity.","Anti-raid protection","Control mass joins and suspicious activity.","Progressive sanctions","Automatic escalation based on warning count.","Moderation history","Record of warnings and staff actions.","Sanction rules","Accumulated warnings","Sanction duration","3 warnings","10 minutes","5 warnings","60 minutes","7 warnings","24 hours","Maximum timeout","28 days","Recent history","Real server warnings and sanctions will appear here once NEXUS BOT is connected.","No data yet","Configuration awaiting connection","Controls will be enabled when the secure NEXUS BOT connection is ready."],
    fr:["SÉCURITÉ DU SERVEUR","Centre de modération","Vue d'ensemble des outils de protection et de gestion de la communauté.","APERÇU DU DESIGN · BOT NON CONNECTÉ","Protection anti-spam","Détection des messages répétés et de l'activité excessive.","Protection anti-raid","Contrôle des arrivées massives et des activités suspectes.","Sanctions progressives","Escalade selon le nombre d'avertissements.","Historique de modération","Registre des avertissements et actions du staff.","Règles de sanction","Avertissements cumulés","Durée de sanction","3 avertissements","10 minutes","5 avertissements","60 minutes","7 avertissements","24 heures","Timeout maximal","28 jours","Historique récent","Les avertissements et sanctions réels apparaîtront ici après la connexion de NEXUS BOT.","Pas encore de données","Configuration en attente de connexion","Les contrôles seront activés lorsque la connexion sécurisée sera prête."],
    de:["SERVERSICHERHEIT","Moderationszentrum","Übersicht der Schutz- und Verwaltungstools für die Community.","DESIGNVORSCHAU · BOT NICHT VERBUNDEN","Anti-Spam-Schutz","Erkennt wiederholte Nachrichten und übermäßige Aktivität.","Anti-Raid-Schutz","Kontrolliert Massenbeitritte und verdächtige Aktivitäten.","Progressive Sanktionen","Eskalation anhand der Anzahl der Verwarnungen.","Moderationsverlauf","Protokoll der Verwarnungen und Teamaktionen.","Sanktionsregeln","Gesammelte Verwarnungen","Sanktionsdauer","3 Verwarnungen","10 Minuten","5 Verwarnungen","60 Minuten","7 Verwarnungen","24 Stunden","Maximales Timeout","28 Tage","Letzte Aktivitäten","Echte Verwarnungen und Sanktionen erscheinen hier, sobald NEXUS BOT verbunden ist.","Noch keine Daten","Konfiguration wartet auf Verbindung","Die Steuerung wird nach Einrichtung der sicheren Verbindung aktiviert."],
    it:["SICUREZZA DEL SERVER","Centro di moderazione","Panoramica degli strumenti di protezione e gestione della community.","ANTEPRIMA DESIGN · BOT NON COLLEGATO","Protezione anti-spam","Rileva messaggi ripetuti e attività eccessiva.","Protezione anti-raid","Controlla ingressi di massa e attività sospette.","Sanzioni progressive","Escalation automatica in base al numero di avvisi.","Cronologia moderazione","Registro degli avvisi e delle azioni dello staff.","Regole sanzioni","Avvisi accumulati","Durata sanzione","3 avvisi","10 minuti","5 avvisi","60 minuti","7 avvisi","24 ore","Timeout massimo","28 giorni","Cronologia recente","Gli avvisi e le sanzioni reali appariranno qui dopo il collegamento di NEXUS BOT.","Ancora nessun dato","Configurazione in attesa di connessione","I controlli saranno attivati quando la connessione sicura sarà pronta."],
    pt:["SEGURANÇA DO SERVIDOR","Centro de moderação","Visão geral das ferramentas de proteção e gestão da comunidade.","PRÉ-VISUALIZAÇÃO · BOT NÃO LIGADO","Proteção anti-spam","Deteta mensagens repetidas e atividade excessiva.","Proteção anti-raid","Controla entradas em massa e atividade suspeita.","Sanções progressivas","Escalonamento automático conforme o número de avisos.","Histórico de moderação","Registo de avisos e ações da equipa.","Regras de sanção","Avisos acumulados","Duração da sanção","3 avisos","10 minutos","5 avisos","60 minutos","7 avisos","24 horas","Timeout máximo","28 dias","Histórico recente","Os avisos e sanções reais aparecerão aqui quando o NEXUS BOT estiver ligado.","Ainda sem dados","Configuração à espera de ligação","Os controlos serão ativados quando a ligação segura estiver pronta."]
  };
  const c=copy[language]??copy.es;
  const protections=[{icon:"✉",title:c[4],description:c[5]},{icon:"⚡",title:c[6],description:c[7]},{icon:"⚖",title:c[8],description:c[9]},{icon:"▤",title:c[10],description:c[11]}];
  return <><PageHeading eyebrow={c[0]} title={c[1]} description={c[2]}/><div className="moderation-preview"><div className="moderation-preview-banner"><div className="moderation-preview-mark"><ShieldCheck size={22}/></div><div><b>{c[3]}</b><p>{c[27]}</p></div><span className="moderation-preview-status">{language==="es"?"PREPARADO":language==="fr"?"EN PRÉPARATION":language==="de"?"VORBEREITET":language==="it"?"PRONTO":language==="pt"?"PREPARADO":"READY"}</span></div><div className="moderation-feature-grid">{protections.map(item=><article className="content-card moderation-feature" key={item.title}><div className="moderation-feature-icon">{item.icon}</div><div className="moderation-feature-copy"><h3>{item.title}</h3><p>{item.description}</p></div><span className="moderation-feature-state">{c[26]}</span></article>)}</div><section className="content-card moderation-rules"><div className="card-heading"><div><h3>{c[12]}</h3><p>{c[13]}</p></div><ShieldCheck size={18}/></div><div className="moderation-rule-head"><span>{c[13]}</span><span>{c[14]}</span></div>{[[c[15],c[16]],[c[17],c[18]],[c[19],c[20]]].map((rule,index)=><div className="moderation-rule" key={index}><span className="moderation-rule-step">{index+1}</span><b>{rule[0]}</b><span>{rule[1]}</span></div>)}<div className="moderation-limit"><span>{c[21]}</span><b>{c[22]}</b></div></section><section className="content-card moderation-history"><div className="card-heading"><div><h3>{c[23]}</h3><p>{c[24]}</p></div><Activity size={18}/></div><div className="moderation-empty"><ShieldCheck size={25}/><b>{c[25]}</b><span>{c[26]}</span></div></section><section className="content-card moderation-settings"><div className="card-heading"><div><h3>{c[28]}</h3><p>{c[29]}</p></div><Settings2 size={18}/></div><div className="moderation-settings-group"><div className="moderation-settings-title"><ShieldCheck size={15}/><b>{c[30]}</b></div><div className="moderation-settings-row"><span>{c[31]}</span><span className="moderation-disabled-control">OFF <LockKeyhole size={12}/></span></div><div className="moderation-settings-row"><span>{c[32]}</span><span className="moderation-disabled-control">5 / 10 s <LockKeyhole size={12}/></span></div><div className="moderation-settings-row"><span>{c[33]}</span><span className="moderation-disabled-control">10 segundos <LockKeyhole size={12}/></span></div><div className="moderation-settings-row"><span>{c[34]}</span><span className="moderation-disabled-control">Timeout <LockKeyhole size={12}/></span></div></div><div className="moderation-settings-group"><div className="moderation-settings-title"><Activity size={15}/><b>{c[35]}</b></div><div className="moderation-settings-row"><span>{c[36]}</span><span className="moderation-disabled-control">OFF <LockKeyhole size={12}/></span></div><div className="moderation-settings-row"><span>{c[37]}</span><span className="moderation-disabled-control">5 <LockKeyhole size={12}/></span></div><div className="moderation-settings-row"><span>{c[38]}</span><span className="moderation-disabled-control">10 segundos <LockKeyhole size={12}/></span></div><div className="moderation-settings-row"><span>{c[39]}</span><span className="moderation-disabled-control">Bloquear entradas <LockKeyhole size={12}/></span></div></div><div className="moderation-settings-group"><div className="moderation-settings-title"><ShieldCheck size={15}/><b>{c[40]}</b></div><div className="moderation-settings-row"><span>{c[41]}</span><span className="moderation-disabled-control">ON <LockKeyhole size={12}/></span></div><div className="moderation-settings-row"><span>{c[42]}</span><span className="moderation-disabled-control">ON <LockKeyhole size={12}/></span></div></div><div className="moderation-settings-note"><LockKeyhole size={14}/><span>{c[43]}</span></div></section></div></>; 
}
 
function ComingSoonPage({title,description,icon,language,kind}:{title:string;description:string;icon:ReactNode;language:string;kind:"moderation"|"users"}) {
  const copy:Record<string,string[]> = {
    es:["GESTIÓN DEL SERVIDOR","Preparado para conectar","Esta sección forma parte del diseño del panel. Su funcionamiento se activará cuando esté disponible la conexión segura con NEXUS BOT.","En desarrollo"],
    en:["SERVER MANAGEMENT","Ready to connect","This section is part of the dashboard design. It will become available when the secure connection to NEXUS BOT is ready.","In development"],
    fr:["GESTION DU SERVEUR","Prêt à être connecté","Cette section fait partie du panneau. Elle sera activée lorsque la connexion sécurisée à NEXUS BOT sera disponible.","En développement"],
    de:["SERVERVERWALTUNG","Bereit zur Verbindung","Dieser Bereich ist Teil des Dashboard-Designs. Er wird aktiviert, sobald die sichere Verbindung zu NEXUS BOT verfügbar ist.","In Entwicklung"],
    it:["GESTIONE DEL SERVER","Pronto per la connessione","Questa sezione fa parte del pannello. Sarà attivata quando sarà disponibile la connessione sicura a NEXUS BOT.","In sviluppo"],
    pt:["GESTÃO DO SERVIDOR","Pronto para ligar","Esta secção faz parte do painel. Será ativada quando a ligação segura ao NEXUS BOT estiver disponível.","Em desenvolvimento"]
  };
  const c=copy[language]??copy.es;
  const heading=kind==="moderation"?({es:"Moderación",en:"Moderation",fr:"Modération",de:"Moderation",it:"Moderazione",pt:"Moderação"} as Record<string,string>)[language]:({es:"Usuarios",en:"Users",fr:"Utilisateurs",de:"Benutzer",it:"Utenti",pt:"Utilizadores"} as Record<string,string>)[language];
  const desc=kind==="moderation"?({es:"El centro de moderación del servidor se integrará con las herramientas de NEXUS BOT.",en:"The server moderation center will be integrated with NEXUS BOT tools.",fr:"Le centre de modération du serveur sera intégré aux outils de NEXUS BOT.",de:"Das Moderationszentrum des Servers wird in die NEXUS-BOT-Tools integriert.",it:"Il centro di moderazione del server sarà integrato con gli strumenti di NEXUS BOT.",pt:"O centro de moderação do servidor será integrado nas ferramentas do NEXUS BOT."} as Record<string,string>)[language]:({es:"Consulta y gestiona la actividad de los miembros cuando conectemos los datos del bot.",en:"View and manage member activity once the bot data is connected.",fr:"Consultez et gérez l'activité des membres lorsque les données du bot seront connectées.",de:"Sieh und verwalte die Mitgliederaktivität, sobald die Bot-Daten verbunden sind.",it:"Consulta e gestisci l'attività dei membri quando saranno collegati i dati del bot.",pt:"Consulta e gere a atividade dos membros quando os dados do bot estiverem ligados."} as Record<string,string>)[language];
  return <><PageHeading eyebrow={c[0]} title={heading||title} description={desc||description}/><section className="content-card coming-page"><div className="coming-page-icon">{icon}</div><h3>{c[1]}</h3><p>{c[2]}</p><span className="soft-status">{c[3]}</span></section></>;
}

function SupportPage({language}:{language:string}) {
  const copy:Record<string,string[]> = {
    es:["CENTRO DE AYUDA","Soporte","¿Necesitas ayuda con NEXUS CONTROL o NEXUS BOT? Estamos aquí para orientarte.","Contacta con soporte","Para consultas, incidencias o ayuda con tu cuenta, escribe al equipo de NEXUS."],
    en:["HELP CENTER","Support","Need help with NEXUS CONTROL or NEXUS BOT? We're here to guide you.","Contact support","For questions, issues or account assistance, email the NEXUS team."],
    fr:["CENTRE D'AIDE","Assistance","Besoin d'aide avec NEXUS CONTROL ou NEXUS BOT ? Nous sommes là pour vous aider.","Contacter l'assistance","Pour toute question, incident ou aide concernant votre compte, écrivez à l'équipe NEXUS."],
    de:["HILFECENTER","Support","Brauchst du Hilfe mit NEXUS CONTROL oder NEXUS BOT? Wir helfen dir gerne weiter.","Support kontaktieren","Bei Fragen, Problemen oder Hilfe mit deinem Konto schreibe dem NEXUS-Team."],
    it:["CENTRO ASSISTENZA","Supporto","Hai bisogno di aiuto con NEXUS CONTROL o NEXUS BOT? Siamo qui per guidarti.","Contatta il supporto","Per domande, problemi o assistenza con il tuo account, scrivi al team NEXUS."],
    pt:["CENTRO DE AJUDA","Suporte","Precisas de ajuda com o NEXUS CONTROL ou NEXUS BOT? Estamos aqui para te orientar.","Contactar o suporte","Para dúvidas, problemas ou ajuda com a tua conta, escreve à equipa NEXUS."]
  };
  const c=copy[language]??copy.es;
  return <><PageHeading eyebrow={c[0]} title={c[1]} description={c[2]}/><section className="content-card support-card"><div className="support-icon"><LifeBuoy size={24}/></div><h3>{c[3]}</h3><p>{c[4]}</p><a href="mailto:soportenexusbot@gmail.com">soportenexusbot@gmail.com</a></section></>;
}

const faqEntries = [
  {q:"¿Qué es NEXUS CONTROL?",a:"Es el panel web desde el que podrás conectar tu cuenta de Discord, seleccionar tus comunidades y configurar NEXUS BOT."},
  {q:"¿Cómo conecto mi cuenta de Discord?",a:"Pulsa «Conectar Discord» y autoriza el acceso solicitado. NEXUS CONTROL utiliza OAuth2 para identificar tu cuenta y consultar los servidores que puedes administrar."},
  {q:"¿Por qué no aparece mi servidor?",a:"Solo se muestran servidores en los que tienes permisos de propietario, administrador o gestionar servidor. Comprueba también que has autorizado el acceso a la lista de servidores."},
  {q:"¿Cuántos módulos tiene NEXUS BOT?",a:"El catálogo actual está formado por 46 módulos independientes, incluidos Bump y Votos."},
  {q:"¿Qué diferencia hay entre FREE y PREMIUM?",a:"FREE incluye las herramientas esenciales y Niveles, XP y rachas. PREMIUM amplía el catálogo con módulos exclusivos y funciones avanzadas."},
  {q:"¿Cuánto cuesta NEXUS BOT PREMIUM?",a:"Los precios previstos son 4,99 € al mes o 49,99 € al año. La contratación y los pagos se habilitarán cuando se conecte el sistema de suscripciones."},
  {q:"¿Cómo puedo obtener ayuda?",a:"Puedes escribir al equipo de soporte en soportenexusbot@gmail.com e indicar tu servidor y una descripción del problema."},
  {q:"¿En qué idiomas estará disponible el panel?",a:"El proyecto conserva seis idiomas: español, inglés, francés, alemán, italiano y portugués."}
];

function FaqPage({query,setQuery,openFaq,setOpenFaq,language}:{query:string;setQuery:(v:string)=>void;openFaq:number|null;setOpenFaq:(v:number|null)=>void;language:string}) {
  const translations: Record<string, string[][]> = {
    en:[["What is NEXUS CONTROL?","It is the web dashboard where you connect Discord, select communities and configure NEXUS BOT."],["How do I connect Discord?","Select Connect Discord and authorize the requested access. OAuth2 identifies your account and retrieves manageable servers."],["Why can't I see my server?","Only servers where you own, administer or have Manage Server permission are listed."],["How many modules does NEXUS BOT have?","The current catalogue contains 46 independent modules, including Bump and Votes."],["What is the difference between FREE and PREMIUM?","FREE includes essential tools and Levels, XP and streaks. PREMIUM adds exclusive modules and advanced features."],["How much does PREMIUM cost?","Planned prices are €4.99 per month or €49.99 per year. Checkout will be enabled later."],["How can I get support?","Email soportenexusbot@gmail.com with your server name and a description of the issue."],["Which languages are supported?","The project supports Spanish, English, French, German, Italian and Portuguese."]],
    fr:[["Qu'est-ce que NEXUS CONTROL ?","C'est le panneau web permettant de connecter Discord, choisir vos communautés et configurer NEXUS BOT."],["Comment connecter Discord ?","Cliquez sur Connecter Discord et autorisez l'accès demandé via OAuth2."],["Pourquoi mon serveur n'apparaît-il pas ?","Seuls les serveurs que vous possédez ou que vous pouvez gérer sont affichés."],["Combien de modules existe-t-il ?","Le catalogue comprend 46 modules indépendants, dont Bump et Votes."],["Quelle différence entre FREE et PREMIUM ?","FREE comprend les outils essentiels et les niveaux, XP et séries. PREMIUM ajoute des modules exclusifs."],["Quel est le prix de PREMIUM ?","Les tarifs prévus sont de 4,99 € par mois ou 49,99 € par an."],["Comment contacter l'assistance ?","Écrivez à soportenexusbot@gmail.com en décrivant votre problème."],["Quelles langues sont disponibles ?","Espagnol, anglais, français, allemand, italien et portugais."]],
    de:[["Was ist NEXUS CONTROL?","Das Webpanel zum Verbinden von Discord, Auswählen deiner Communities und Konfigurieren von NEXUS BOT."],["Wie verbinde ich Discord?","Wähle Discord verbinden und erteile die angeforderten OAuth2-Berechtigungen."],["Warum sehe ich meinen Server nicht?","Angezeigt werden Server, die du besitzt oder verwalten darfst."],["Wie viele Module gibt es?","Der Katalog umfasst 46 eigenständige Module, darunter Bump und Abstimmungen."],["Was ist der Unterschied zwischen FREE und PREMIUM?","FREE enthält wichtige Tools sowie Level, XP und Serien. PREMIUM bietet exklusive Module."],["Was kostet PREMIUM?","Geplant sind 4,99 € monatlich oder 49,99 € jährlich."],["Wie erhalte ich Support?","Schreibe an soportenexusbot@gmail.com und beschreibe dein Problem."],["Welche Sprachen werden unterstützt?","Spanisch, Englisch, Französisch, Deutsch, Italienisch und Portugiesisch."]],
    it:[["Che cos'è NEXUS CONTROL?","È il pannello web per collegare Discord, scegliere le community e configurare NEXUS BOT."],["Come collego Discord?","Seleziona Connetti Discord e autorizza l'accesso richiesto tramite OAuth2."],["Perché non vedo il mio server?","Sono mostrati solo i server che possiedi o che puoi gestire."],["Quanti moduli ha NEXUS BOT?","Il catalogo attuale comprende 46 moduli indipendenti, inclusi Bump e Voti."],["Qual è la differenza tra FREE e PREMIUM?","FREE include gli strumenti essenziali e livelli, XP e serie. PREMIUM aggiunge moduli esclusivi."],["Quanto costa PREMIUM?","I prezzi previsti sono 4,99 € al mese o 49,99 € all'anno."],["Come posso ricevere assistenza?","Scrivi a soportenexusbot@gmail.com descrivendo il problema."],["Quali lingue sono disponibili?","Spagnolo, inglese, francese, tedesco, italiano e portoghese."]],
    pt:[["O que é o NEXUS CONTROL?","É o painel web para ligar o Discord, escolher comunidades e configurar o NEXUS BOT."],["Como ligo a minha conta Discord?","Seleciona Ligar Discord e autoriza o acesso solicitado através de OAuth2."],["Porque não aparece o meu servidor?","Apenas são listados servidores que possuis ou podes gerir."],["Quantos módulos tem o NEXUS BOT?","O catálogo atual inclui 46 módulos independentes, incluindo Bump e Votos."],["Qual é a diferença entre FREE e PREMIUM?","FREE inclui ferramentas essenciais e níveis, XP e sequências. PREMIUM acrescenta módulos exclusivos."],["Quanto custa o PREMIUM?","Os preços previstos são 4,99 € por mês ou 49,99 € por ano."],["Como posso contactar o suporte?","Escreve para soportenexusbot@gmail.com e descreve o problema."],["Que idiomas estão disponíveis?","Espanhol, inglês, francês, alemão, italiano e português."]]
  };
  const labels = faqEntries.map((item,index)=>language==="es"?item:( {q:translations[language]?.[index]?.[0]??item.q,a:translations[language]?.[index]?.[1]??item.a} ));
  const visible = labels.map((item,index)=>({...item,index})).filter(item=>(item.q+" "+item.a).toLowerCase().includes(query.toLowerCase()));
  const title = ({en:"Frequently asked questions",fr:"Questions fréquentes",de:"Häufige Fragen",it:"Domande frequenti",pt:"Perguntas frequentes"} as Record<string,string>)[language] || "Preguntas frecuentes";
  const subtitle = ({en:"Find answers about your account, servers, modules and subscription.",fr:"Trouvez des réponses sur votre compte, vos serveurs, les modules et l'abonnement.",de:"Antworten zu Konto, Servern, Modulen und Abonnement.",it:"Trova risposte su account, server, moduli e abbonamento.",pt:"Encontra respostas sobre a conta, servidores, módulos e subscrição."} as Record<string,string>)[language] || "Resuelve tus dudas sobre la cuenta, los servidores, los módulos y la suscripción.";
  const ui:Record<string,string[]> = {
    es:["CENTRO DE AYUDA","Buscar en las preguntas frecuentes...","No encontramos preguntas que coincidan con tu búsqueda.","¿No encuentras lo que buscas?","Contacta con nuestro equipo de soporte.","Contactar"],
    en:["HELP CENTER","Search frequently asked questions...","No questions match your search.","Can't find what you're looking for?","Contact our support team.","Contact"],
    fr:["CENTRE D'AIDE","Rechercher dans les questions fréquentes...","Aucune question ne correspond à votre recherche.","Vous ne trouvez pas ce que vous cherchez ?","Contactez notre équipe d'assistance.","Contacter"],
    de:["HILFECENTER","Häufige Fragen durchsuchen...","Keine Fragen entsprechen deiner Suche.","Nicht gefunden, wonach du suchst?","Kontaktiere unser Support-Team.","Kontakt"],
    it:["CENTRO ASSISTENZA","Cerca nelle domande frequenti...","Nessuna domanda corrisponde alla tua ricerca.","Non trovi quello che cerchi?","Contatta il nostro team di supporto.","Contatta"],
    pt:["CENTRO DE AJUDA","Pesquisar nas perguntas frequentes...","Não encontrámos perguntas correspondentes à tua pesquisa.","Não encontraste o que procuras?","Contacta a nossa equipa de suporte.","Contactar"]
  };
  const u=ui[language]??ui.es;
  return <><PageHeading eyebrow={u[0]} title={title} description={subtitle}/><div className="faq-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={u[1]}/></div><div className="faq-list">{visible.map(item=><section className={openFaq===item.index?"faq-item open":"faq-item"} key={item.index}><button onClick={()=>setOpenFaq(openFaq===item.index?null:item.index)}><span>{item.q}</span><ChevronDown size={18}/></button>{openFaq===item.index&&<p>{item.a}</p>}</section>)}{visible.length===0&&<div className="empty-state">{u[2]}</div>}</div><div className="faq-contact"><LifeBuoy size={20}/><span><b>{u[3]}</b><small>{u[4]}</small></span><a href="mailto:soportenexusbot@gmail.com">{u[5]}</a></div></>;
}