import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Activity, Bell, Bot, BarChart3, ChevronDown, ChevronRight, CircleHelp, Command,
  Crown, Gauge, LayoutDashboard, LifeBuoy, Search, Settings2,
  ShieldCheck, Users, X, Menu, ArrowUpRight, LockKeyhole, Server, Newspaper,
  Gift, Trophy, CalendarDays, Sparkles, Target,
} from "lucide-react";
import { categories, modules, type NexusModule } from "./data/modules";
import nexusControlLogo from "../file_0000000086988210a49af685cbc38cb1.webp";
import nexusControlBanner from "../file_00000000332081f482562e400f38d6e9.webp";
import { localizeCategory, localizeModules, type NexusLanguage } from "./data/moduleTranslations";
import CommunityPage from "./CommunityPage";
import OnboardingPage from "./OnboardingPage";
import ProfilesPage from "./ProfilesPage";
import ModerationPage from "./ModerationPage";
import LevelsPage from "./LevelsPage";
import EconomyPage from "./EconomyPage";
import AchievementsPage from "./AchievementsPage";
import TicketsPage from "./TicketsPage";
import PartnersPage from "./PartnersPage";
import AlliancesPage from "./AlliancesPage";
import AffiliationsPage from "./AffiliationsPage";
import TournamentsPage from "./TournamentsPage";
import GiveawaysPage from "./GiveawaysPage";
import CalendarPage from "./CalendarPage";
import RemindersPage from "./RemindersPage";
import ScheduledPostsPage from "./ScheduledPostsPage";
import TemporaryRolesPage from "./TemporaryRolesPage";
import AntiScamPage from "./AntiScamPage";
import ReportsPage from "./ReportsPage";
import ApplicationsPage from "./ApplicationsPage";
import SuggestionsPage from "./SuggestionsPage";
import PollsPage from "./PollsPage";
import ConfessionsPage from "./ConfessionsPage";
import MinigamesPage from "./MinigamesPage";
import InvitesPage from "./InvitesPage";
import VerificationPage from "./VerificationPage";
import BumpPage from "./BumpPage";
import ApiPage from "./ApiPage";
import AutomationsPage from "./AutomationsPage";
import BackupsPage from "./BackupsPage";
import BirthdaysPage from "./BirthdaysPage";
import CustomCommandsPage from "./CustomCommandsPage";
import DiagnosticsPage from "./DiagnosticsPage";
import ExternalNotificationsPage from "./ExternalNotificationsPage";
import BoostersPage from "./BoostersPage";
import VotesPage from "./VotesPage";
import MusicPage from "./MusicPage";
import RadioFmPage from "./RadioFmPage";
import AFKPage from "./AFKPage";
import AIPage from "./AIPage";
import NewsPage from "./NewsPage";
import StaffStatisticsPage from "./StaffStatisticsPage";
import StarboardPage from "./StarboardPage";
import TemporaryVoicePage from "./TemporaryVoicePage";
import TranslationPage from "./TranslationPage";

type View = "overview" | "servers" | "modules" | "premium" | "rewards" | "rewards-admin" | "web-analytics" | "moderation" | "users" | "settings" | "faq" | "support" | "news";


const interfaceText: Record<string, Record<string, string>> = {
  es: { workspace:"ESPACIO DE TRABAJO", connect:"Conecta Discord", loading:"Cargando servidores…", choose:"Seleccionar servidor", none:"Sin servidores disponibles", selected:"Servidor seleccionado", manageable:"servidores administrables", connectStart:"Conecta Discord para empezar", general:"GENERAL", management:"GESTIÓN", system:"SISTEMA", dashboard:"Dashboard", servers:"Mis servidores", modules:"Módulos", premium:"Premium", moderation:"Moderación", users:"Usuarios", settings:"Configuración", faq:"Preguntas frecuentes", support:"Soporte", discover:"Descubrir Premium", premiumTitle:"Desbloquea Premium", premiumDesc:"Potencia tu comunidad con herramientas avanzadas.", discordConnected:"DISCORD CONECTADO", preview:"ENTORNO DE VISTA PREVIA", connectButton:"Conectar Discord", close:"Cerrar menú", language:"Idioma del panel" },
  en: { workspace:"WORKSPACE", connect:"Connect Discord", loading:"Loading servers…", choose:"Select a server", none:"No available servers", selected:"Selected server", manageable:"manageable servers", connectStart:"Connect Discord to get started", general:"GENERAL", management:"MANAGEMENT", system:"SYSTEM", dashboard:"Dashboard", servers:"My servers", modules:"Modules", premium:"Premium", moderation:"Moderation", users:"Users", settings:"Settings", faq:"Frequently asked questions", support:"Support", discover:"Discover Premium", premiumTitle:"Unlock Premium", premiumDesc:"Power up your community with advanced tools.", discordConnected:"DISCORD CONNECTED", preview:"PREVIEW ENVIRONMENT", connectButton:"Connect Discord", close:"Close menu", language:"Dashboard language" },
  fr: { workspace:"ESPACE DE TRAVAIL", connect:"Connecter Discord", loading:"Chargement des serveurs…", choose:"Choisir un serveur", none:"Aucun serveur disponible", selected:"Serveur sélectionné", manageable:"serveurs administrables", connectStart:"Connectez Discord pour commencer", general:"GÉNÉRAL", management:"GESTION", system:"SYSTÈME", dashboard:"Tableau de bord", servers:"Mes serveurs", modules:"Modules", premium:"Premium", moderation:"Modération", users:"Utilisateurs", settings:"Paramètres", faq:"Questions fréquentes", support:"Assistance", discover:"Découvrir Premium", premiumTitle:"Débloquer Premium", premiumDesc:"Développez votre communauté avec des outils avancés.", discordConnected:"DISCORD CONNECTÉ", preview:"ENVIRONNEMENT DE PRÉVISUALISATION", connectButton:"Connecter Discord", close:"Fermer le menu", language:"Langue du panneau" },
  de: { workspace:"ARBEITSBEREICH", connect:"Discord verbinden", loading:"Server werden geladen…", choose:"Server auswählen", none:"Keine Server verfügbar", selected:"Ausgewählter Server", manageable:"verwaltbare Server", connectStart:"Verbinde Discord, um zu beginnen", general:"ALLGEMEIN", management:"VERWALTUNG", system:"SYSTEM", dashboard:"Dashboard", servers:"Meine Server", modules:"Module", premium:"Premium", moderation:"Moderation", users:"Benutzer", settings:"Einstellungen", faq:"Häufige Fragen", support:"Support", discover:"Premium entdecken", premiumTitle:"Premium freischalten", premiumDesc:"Stärke deine Community mit erweiterten Tools.", discordConnected:"DISCORD VERBUNDEN", preview:"VORSCHAUUMGEBUNG", connectButton:"Discord verbinden", close:"Menü schließen", language:"Sprache des Panels" },
  it: { workspace:"SPAZIO DI LAVORO", connect:"Collega Discord", loading:"Caricamento server…", choose:"Seleziona un server", none:"Nessun server disponibile", selected:"Server selezionato", manageable:"server gestibili", connectStart:"Collega Discord per iniziare", general:"GENERALE", management:"GESTIONE", system:"SISTEMA", dashboard:"Dashboard", servers:"I miei server", modules:"Moduli", premium:"Premium", moderation:"Moderazione", users:"Utenti", settings:"Impostazioni", faq:"Domande frequenti", support:"Assistenza", discover:"Scopri Premium", premiumTitle:"Sblocca Premium", premiumDesc:"Potenzia la tua community con strumenti avanzati.", discordConnected:"DISCORD CONNESSO", preview:"AMBIENTE DI ANTEPRIMA", connectButton:"Collega Discord", close:"Chiudi menu", language:"Lingua del pannello" },
  pt: { workspace:"ESPAÇO DE TRABALHO", connect:"Ligar Discord", loading:"A carregar servidores…", choose:"Selecionar servidor", none:"Nenhum servidor disponível", selected:"Servidor selecionado", manageable:"servidores administráveis", connectStart:"Liga o Discord para começar", general:"GERAL", management:"GESTÃO", system:"SISTEMA", dashboard:"Dashboard", servers:"Os meus servidores", modules:"Módulos", premium:"Premium", moderation:"Moderação", users:"Utilizadores", settings:"Definições", faq:"Perguntas frequentes", support:"Suporte", discover:"Descobrir Premium", premiumTitle:"Desbloqueia o Premium", premiumDesc:"Dá mais força à tua comunidade com ferramentas avançadas.", discordConnected:"DISCORD LIGADO", preview:"AMBIENTE DE PRÉ-VISUALIZAÇÃO", connectButton:"Ligar Discord", close:"Fechar menu", language:"Idioma do painel" }
};

function App() {
  const [view, setView] = useState<View>(() => new URLSearchParams(window.location.search).has("premium") ? "premium" : "overview");
  const [selected, setSelected] = useState<NexusModule | null>(null);
  const [rewardsAdminAccess, setRewardsAdminAccess] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authUser, setAuthUser] = useState<{ id?: string; username: string; globalName?: string | null; avatar?: string | null } | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [guilds, setGuilds] = useState<{ id: string; name: string; icon: string | null; owner: boolean; hasBot: boolean | null }[]>([]);
  const [selectedGuildId, setSelectedGuildId] = useState(() => window.localStorage.getItem("nexus-control-selected-guild") || "");
  const [guildsLoading, setGuildsLoading] = useState(false);
  const [botGuildCount, setBotGuildCount] = useState<number | null>(null);
  const [estimatedUserCount, setEstimatedUserCount] = useState<number | null>(null);
  const [botGuildIds, setBotGuildIds] = useState<string[] | null>(null);
  const [premiumGuildCount, setPremiumGuildCount] = useState<number | null>(null);
  const [freeGuildCount, setFreeGuildCount] = useState<number | null>(null);
  const [autoModerationRuleCount, setAutoModerationRuleCount] = useState<number | null>(null);
  const [apiStatus, setApiStatus] = useState<"checking" | "online" | "offline">("checking");
  const [language, setLanguage] = useState<NexusLanguage>(() => { const saved = window.localStorage.getItem("nexus-control-language"); return saved && ["es","en","fr","de","it","pt"].includes(saved) ? saved as NexusLanguage : "es"; });
  const [theme, setTheme] = useState<"nexus" | "light">(() => window.localStorage.getItem("nexus-control-theme") === "light" ? "light" : "nexus");
  useEffect(() => { window.localStorage.setItem("nexus-control-theme", theme); }, [theme]);
  const t = (key: string) => interfaceText[language]?.[key] ?? interfaceText.es[key] ?? key;
  useEffect(() => { window.localStorage.setItem("nexus-control-language", language); }, [language]);
  useEffect(() => { if (selectedGuildId) window.localStorage.setItem("nexus-control-selected-guild", selectedGuildId); }, [selectedGuildId]);
  const [preferencesSyncReady, setPreferencesSyncReady] = useState(false);
  const [faqQuery, setFaqQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  type NexusNotification = { id: string; title: string; message: string; createdAt: number; read: boolean };
  const [notifications, setNotifications] = useState<NexusNotification[]>(() => {
    try {
      const saved = window.localStorage.getItem("nexus-control-notifications");
      if (saved) return JSON.parse(saved) as NexusNotification[];
    } catch { /* recover with the initial system notices */ }
    return [
      { id: "notification-center-ready", title: "Centro de notificaciones activado", message: "Aquí aparecerán los avisos importantes de NEXUS CONTROL.", createdAt: Date.now(), read: false },
      { id: "bot-connection-pending", title: "Conexión con NEXUS BOT pendiente", message: "Los avisos de actividad del bot estarán disponibles cuando completemos la conexión segura.", createdAt: Date.now() - 60000, read: false }
    ];
  });
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => window.localStorage.getItem("nexus-control-notifications-enabled") !== "false");
  useEffect(() => { window.localStorage.setItem("nexus-control-notifications-enabled", String(notificationsEnabled)); }, [notificationsEnabled]);
  const unreadNotifications = notifications.filter((item) => !item.read).length;
  useEffect(() => { window.localStorage.setItem("nexus-control-notifications", JSON.stringify(notifications)); }, [notifications]);
  const markAllNotificationsRead = () => setNotifications((items) => items.map((item) => ({ ...item, read: true })));
  const markNotificationRead = (id: string) => setNotifications((items) => items.map((item) => item.id === id ? { ...item, read: true } : item));
  type NexusActivity = { id: string; title: string; detail: string; createdAt: number };
  const [activity, setActivity] = useState<NexusActivity[]>(() => {
    try {
      const saved = window.localStorage.getItem("nexus-control-activity");
      if (saved) return (JSON.parse(saved) as NexusActivity[]).slice(0, 8);
    } catch { /* start with an empty activity history */ }
    return [];
  });
  const recordActivity = (title: string, detail: string) => {
    setActivity((items) => [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, title, detail, createdAt: Date.now() }, ...items].slice(0, 8));
  };
  useEffect(() => { window.localStorage.setItem("nexus-control-activity", JSON.stringify(activity)); }, [activity]);
  useEffect(() => {
    if (!authUser?.id) {
      setPreferencesSyncReady(false);
      return;
    }
    let active = true;
    setPreferencesSyncReady(false);
    fetch("/api/account/preferences", { credentials: "same-origin", cache: "no-store" })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("No se pudieron cargar las preferencias")))
      .then((data) => {
        if (!active) return;
        const saved = data?.preferences;
        if (saved) {
          if (["es", "en", "fr", "de", "it", "pt"].includes(saved.language)) setLanguage(saved.language);
          if (saved.theme === "nexus" || saved.theme === "light") setTheme(saved.theme);
          if (typeof saved.notificationsEnabled === "boolean") setNotificationsEnabled(saved.notificationsEnabled);
          if (Array.isArray(saved.activity)) setActivity(saved.activity.slice(0, 8));
          if (Array.isArray(saved.notifications)) setNotifications(saved.notifications.slice(0, 50));
          if (typeof saved.selectedGuildId === "string") setSelectedGuildId(saved.selectedGuildId);
        }
        setPreferencesSyncReady(true);
      })
      .catch(() => { if (active) setPreferencesSyncReady(false); });
    return () => { active = false; };
  }, [authUser?.id]);

  useEffect(() => {
    if (!authUser?.id || !preferencesSyncReady) return;
    const timeout = window.setTimeout(() => {
      fetch("/api/account/preferences", {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, theme, notificationsEnabled, activity, notifications, selectedGuildId }),
      }).catch(() => undefined);
    }, 700);
    return () => window.clearTimeout(timeout);
  }, [authUser?.id, preferencesSyncReady, language, theme, notificationsEnabled, activity, notifications, selectedGuildId]);



  useEffect(() => {
    fetch("/api/auth/me", { credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data?.authenticated && data.user) setAuthUser(data.user); })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    let active = true;
    setRewardsAdminAccess(false);
    if (!authUser?.id) return () => { active = false; };
    fetch("/api/owner/rewards", { credentials: "same-origin", cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (active) setRewardsAdminAccess(data?.authorized === true); })
      .catch(() => { if (active) setRewardsAdminAccess(false); });
    return () => { active = false; };
  }, [authUser?.id]);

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
            setBotGuildIds(data?.available && Array.isArray(data.guildIds) ? data.guildIds : null);
            setPremiumGuildCount(data?.available && Number.isSafeInteger(data.premiumGuildCount) ? data.premiumGuildCount : null);
            setFreeGuildCount(data?.available && Number.isSafeInteger(data.freeGuildCount) ? data.freeGuildCount : null);
            setAutoModerationRuleCount(data?.available && Number.isSafeInteger(data.autoModerationRuleCount) ? data.autoModerationRuleCount : null);
          }
        })
        .catch(() => { if (active) { setBotGuildCount(null); setEstimatedUserCount(null); setBotGuildIds(null); setPremiumGuildCount(null); setFreeGuildCount(null); setAutoModerationRuleCount(null); } });
    };
    loadBotStats();
    const interval = window.setInterval(loadBotStats, 300000);
    return () => { active = false; window.clearInterval(interval); };
  }, []);

  useEffect(() => {
    let active = true;
    const checkApi = async () => {
      try {
        const [healthResponse, botResponse] = await Promise.all([
          fetch("/api/public/health", { cache: "no-store" }),
          fetch("/api/public/bot-stats", { cache: "no-store" }),
        ]);
        const health = healthResponse.ok ? await healthResponse.json() : null;
        const bot = botResponse.ok ? await botResponse.json() : null;
        if (active) setApiStatus(health?.status === "ok" && bot?.available === true ? "online" : "offline");
      } catch {
        if (active) setApiStatus("offline");
      }
    };
    checkApi();
    const interval = window.setInterval(checkApi, 300000);
    return () => { active = false; window.clearInterval(interval); };
  }, []);

  const startDiscordLogin = () => { window.location.assign("/api/auth/discord/login"); };
  const handleLogout = async () => {
    const response = await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
    if (response.ok) {
      setProfileMenuOpen(false);
      setAuthUser(null);
      setGuilds([]);
      setSelectedGuildId("");
      window.localStorage.removeItem("nexus-control-selected-guild");
    }
  };
  const discordAvatarUrl = authUser?.avatar && authUser.id ? `https://cdn.discordapp.com/avatars/${authUser.id}/${authUser.avatar}.${authUser.avatar.startsWith("a_") ? "gif" : "png"}?size=128` : null;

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
    { id: "rewards" as const, label: "NEXUS REWARDS", icon: Gift, group: "GESTIÓN" },
    ...(rewardsAdminAccess ? [{ id: "rewards-admin" as const, label: "REWARDS ADMIN", icon: ShieldCheck, group: "GESTIÓN" }, { id: "web-analytics" as const, label: "WEB ANALYTICS", icon: BarChart3, group: "SISTEMA" }] : []),
    { id: "moderation" as const, label: t("moderation"), icon: ShieldCheck, group: "GESTIÓN" },
    { id: "users" as const, label: t("users"), icon: Users, group: "GESTIÓN" },
    { id: "news" as const, label: ({es:"Novedades",en:"What's new",fr:"Nouveautés",de:"Neuigkeiten",it:"Novità",pt:"Novidades"} as Record<string,string>)[language] || "Novedades", icon: Newspaper, group: "SISTEMA" },
    { id: "settings" as const, label: t("settings"), icon: Settings2, group: "SISTEMA" },
    { id: "faq" as const, label: t("faq"), icon: CircleHelp, group: "SISTEMA" },
    { id: "support" as const, label: t("support"), icon: LifeBuoy, group: "SISTEMA" },
  ];

  return (
    <div className="app-shell" data-theme={theme}>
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
                <button key={id} className={`nav-item ${view === id && !selected ? "active" : ""}`} onClick={() => { setView(id); setSelected(null); setMobileOpen(false); recordActivity(({es:"Sección abierta",en:"Section opened",fr:"Section ouverte",de:"Bereich geöffnet",it:"Sezione aperta",pt:"Secção aberta"} as Record<string,string>)[language] || "Sección abierta", label); }}>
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
          <div className="top-actions">{selectedGuildId && botGuildIds !== null && !botGuildIds.includes(selectedGuildId) && <a className="invite-bot-button" href={"https://discord.com/oauth2/authorize?client_id=1573108009683517562&scope=bot%20applications.commands&permissions=268553280&guild_id="+selectedGuildId+"&disable_guild_select=true"} target="_blank" rel="noopener noreferrer"><Bot size={15}/><span>{({es:"Invitar al bot",en:"Invite bot",fr:"Inviter le bot",de:"Bot einladen",it:"Invita il bot",pt:"Convidar o bot"} as Record<string,string>)[language] || "Invitar al bot"}</span><ArrowUpRight size={13}/></a>}<span className="environment"><i/> {authUser ? t("discordConnected") : t("preview")}</span><div className="notification-wrap"><button className={`icon-button notification-button ${notificationsOpen ? "notification-active" : ""}`} aria-label="Notificaciones" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}><Bell size={18}/>{notificationsEnabled && unreadNotifications > 0 && <span className="notification-count">{unreadNotifications > 9 ? "9+" : unreadNotifications}</span>}</button>{notificationsOpen && <section className="notification-panel" aria-label="Centro de notificaciones"><div className="notification-panel-head"><div><b>{({es:"Notificaciones",en:"Notifications",fr:"Notifications",de:"Benachrichtigungen",it:"Notifiche",pt:"Notificações"} as Record<string,string>)[language]}</b><span>{unreadNotifications} {({es:"sin leer",en:"unread",fr:"non lues",de:"ungelesen",it:"da leggere",pt:"por ler"} as Record<string,string>)[language]}</span></div><button onClick={markAllNotificationsRead} disabled={unreadNotifications === 0}>{({es:"Marcar todas como leídas",en:"Mark all as read",fr:"Tout marquer comme lu",de:"Alle als gelesen markieren",it:"Segna tutte come lette",pt:"Marcar todas como lidas"} as Record<string,string>)[language]}</button></div><div className="notification-list">{notifications.length ? notifications.map((item) => <article className={`notification-item ${item.read ? "is-read" : "is-unread"}`} key={item.id} role="button" tabIndex={item.read ? -1 : 0} aria-label={item.read ? item.title : `${item.title} · marcar como leída`} onClick={() => !item.read && markNotificationRead(item.id)} onKeyDown={(event) => { if (!item.read && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); markNotificationRead(item.id); } }}><span className="notification-item-icon"><Bell size={15}/></span><div><b>{item.title}</b><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleString(language === "es" ? "es-ES" : language)}</small></div>{!item.read && <i aria-label="Sin leer"/>}</article>) : <div className="notification-empty">{({es:"No tienes notificaciones.",en:"You have no notifications.",fr:"Vous n’avez aucune notification.",de:"Du hast keine Benachrichtigungen.",it:"Non hai notifiche.",pt:"Não tens notificações."} as Record<string,string>)[language]}</div>}</div></section>}</div>{authUser ? <div className="profile-menu-wrap"><button className="profile-menu-trigger" aria-label="Perfil y cerrar sesión" aria-expanded={profileMenuOpen} onClick={() => setProfileMenuOpen((open) => !open)}>{discordAvatarUrl ? <img src={discordAvatarUrl} alt="Foto de perfil de Discord"/> : <span className="profile-avatar-fallback">{(authUser.globalName || authUser.username).slice(0,1).toUpperCase()}</span>}<span className="profile-account-name">{authUser.globalName || authUser.username}</span></button>{profileMenuOpen && <div className="profile-menu"><div className="profile-menu-user">{authUser.globalName || authUser.username}<small>Discord</small></div><button onClick={handleLogout}>{({es:"Cerrar sesión",en:"Log out",fr:"Se déconnecter",de:"Abmelden",it:"Esci",pt:"Terminar sessão"} as Record<string,string>)[language]}</button></div>}</div> : <button className="discord-login-button" onClick={startDiscordLogin}><span className="discord-mark">◉</span> {t("connectButton")}</button>}</div>
        </header>

        <div className="page-content">
          {selected ? selected.id === "notificaciones-externas" ? (
            <ExternalNotificationsPage guildId={selectedGuildId} language={language}/>
          ) : selected.id === "diagnostico" ? (
            <DiagnosticsPage guildId={selectedGuildId} language={language}/>
          ) : selected.id === "comandos-personalizados" ? (
            <CustomCommandsPage guildId={selectedGuildId} language={language}/>
          ) : selected.id === "cumpleanos" ? (
            <BirthdaysPage guildId={selectedGuildId} language={language}/>
          ) : selected.id === "backups" ? (
            <BackupsPage guildId={selectedGuildId} language={language}/>
          ) : selected.id === "moderacion" ? (
            <ModerationPage guildId={selectedGuildId} language={language}/>
          ) : (
            <ModuleDetail module={selected} onBack={openModules} language={language} guildId={selectedGuildId}/>
          ) : view === "overview" ? (
            <Overview onModules={() => { recordActivity("Módulos", "Acceso al catálogo de módulos"); openModules(); }} onServers={() => { recordActivity("Mis servidores", "Acceso a la lista de servidores"); setView("servers"); }} onClearActivity={() => setActivity([])} activity={activity} authUser={authUser} selectedGuildId={selectedGuildId} guildCount={guilds.length} botGuildCount={botGuildCount} premiumGuildCount={premiumGuildCount} freeGuildCount={freeGuildCount} autoModerationRuleCount={autoModerationRuleCount} estimatedUserCount={estimatedUserCount} apiStatus={apiStatus} language={language}/>
          ) : view === "servers" ? (
            <ServersPage guilds={guilds} selectedGuildId={selectedGuildId} onSelect={(id) => { setSelectedGuildId(id); const name = guilds.find((guild) => guild.id === id)?.name || "Servidor"; recordActivity("Servidor seleccionado", name); }} loading={guildsLoading} connected={!!authUser} onConnect={startDiscordLogin} language={language}/>
          ) : view === "modules" ? (
            <ModulesPage items={filteredModules} query={query} setQuery={setQuery} category={category} setCategory={setCategory} onSelect={setSelected} language={language}/>
          ) : view === "premium" ? (
            <PremiumPage language={language} guildId={selectedGuildId}/>
          ) : view === "rewards" ? (
            <RewardsPage language={language} botGuildCount={botGuildCount}/>
          ) : view === "rewards-admin" ? (
            <RewardsAdminPage language={language} botGuildCount={botGuildCount}/>
          ) : view === "web-analytics" ? (
            <WebAnalyticsPage language={language}/>
          ) : view === "moderation" ? (
            <ModerationPage guildId={selectedGuildId} language={language}/>
          ) : view === "users" ? (
            <UsersPreviewPage language={language}/>
          ) : view === "faq" ? (
            <FaqPage query={faqQuery} setQuery={setFaqQuery} openFaq={openFaq} setOpenFaq={setOpenFaq} language={language}/>
          ) : view === "support" ? (
            <SupportPage language={language}/>
          ) : view === "news" ? (
            <NewsPage language={language}/>
          ) : (
            <SettingsPage authUser={authUser} apiStatus={apiStatus} language={language} theme={theme} setTheme={setTheme} notificationsEnabled={notificationsEnabled} setNotificationsEnabled={setNotificationsEnabled} setLanguage={(nextLanguage) => { setLanguage(nextLanguage); recordActivity("Idioma actualizado", ({es:"Idioma del panel cambiado",en:"Dashboard language changed",fr:"Langue du tableau de bord modifiée",de:"Dashboard-Sprache geändert",it:"Lingua della dashboard modificata",pt:"Idioma do painel alterado"} as Record<string,string>)[nextLanguage] || "Idioma cambiado"); }}/>
          )}
          <footer className="footer"><span>© 2026 NEXUS CONTROL</span><span>{({es:"Construido para comunidades.",en:"Built for communities.",fr:"Conçu pour les communautés.",de:"Für Communities entwickelt.",it:"Creato per le community.",pt:"Criado para comunidades."} as Record<string,string>)[language]} <b>{({es:"Hecho con propósito.",en:"Made with purpose.",fr:"Fait avec conviction.",de:"Mit Sinn entwickelt.",it:"Creato con uno scopo.",pt:"Feito com propósito."} as Record<string,string>)[language]}</b></span><span>v1.0</span></footer>
        </div>
      </main>
      <AnalyticsConsent page={view} language={language}/>
    </div>
  );
}

function AnalyticsConsent({page,language}:{page:string;language:string}) {
  const [consent,setConsent]=useState<"accepted"|"rejected"|null>(() => {
    const saved=window.localStorage.getItem("nexus-web-analytics-consent");
    return saved==="accepted"||saved==="rejected"?saved:null;
  });
  useEffect(()=>{
    if(consent!=="accepted") return;
    let visitorId=window.localStorage.getItem("nexus-web-analytics-visitor");
    if(!visitorId){visitorId=window.crypto.randomUUID();window.localStorage.setItem("nexus-web-analytics-visitor",visitorId);}
    fetch("/api/analytics/event",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({path:"/control/"+page,visitorId}),keepalive:true}).catch(()=>undefined);
  },[consent,page]);
  if(consent!==null) return null;
  const en=language==="en";
  const choose=(value:"accepted"|"rejected")=>{window.localStorage.setItem("nexus-web-analytics-consent",value);setConsent(value);};
  return <aside role="dialog" aria-label={en?"Analytics consent":"Consentimiento de analítica"} style={{position:"fixed",zIndex:1000,bottom:16,left:16,right:16,maxWidth:680,margin:"0 auto",padding:18,borderRadius:14,background:"#101827",border:"1px solid #334155",boxShadow:"0 12px 40px rgba(0,0,0,.4)",color:"#f8fafc"}}>
    <strong>{en?"Help us improve NEXUS CONTROL":"Ayúdanos a mejorar NEXUS CONTROL"}</strong>
    <p style={{margin:"8px 0 14px",fontSize:13,lineHeight:1.5,color:"#cbd5e1"}}>{en?"With your permission, we collect anonymous page views, country, device category and referring site. We do not store IP addresses or Discord account details. You can reject optional analytics.":"Con tu permiso, recopilamos visitas anónimas, país, tipo de dispositivo y sitio de procedencia. No guardamos direcciones IP ni datos de tu cuenta de Discord. Puedes rechazar la analítica opcional."}</p>
    <div style={{display:"flex",gap:10,justifyContent:"flex-end",flexWrap:"wrap"}}>
      <button className="secondary-button" onClick={()=>choose("rejected")}>{en?"Reject":"Rechazar"}</button>
      <button className="primary-button" onClick={()=>choose("accepted")}>{en?"Accept analytics":"Aceptar analítica"}</button>
    </div>
  </aside>;
}

function RewardsPage({language,botGuildCount}:{language:string;botGuildCount:number|null}) {
  const copy:Record<string,string[]> = {
    es:["PROGRAMA OFICIAL DE RECOMPENSAS","NEXUS REWARDS","Tu comunidad crece. Nosotros recompensamos. Un programa para agradecer a los servidores que forman parte del universo NEXUS.","Servidores usando NEXUS BOT","Próximo objetivo","Progreso hacia la siguiente meta","Recompensas por crecimiento","No son sorteos: todos los servidores elegibles podrán recibir la recompensa al alcanzarse cada hito.","Cada servidor se verificará manualmente antes de aprobar el premio. No hay entregas automáticas; consulta las reglas de elegibilidad que aparecen a continuación.","Eventos especiales","Celebraciones y sorteos especiales durante todo el año.","Eventos de comunidad","Actividades adicionales para mantener viva la comunidad.","Datos todavía no disponibles","¡Todas las metas alcanzadas!","10 servidores","25 servidores","50 servidores","100 servidores","1 mes de Premium","2 meses de Premium","3 meses de Premium","6 meses de Premium","Diciembre","1 de enero","Marzo / abril","Junio / julio","31 de octubre","Fecha por confirmar","Sorteo especial de Premium en Navidad.","Sorteo para comenzar el año.","Celebración especial de Semana Santa.","Sorteo de verano con Premium de regalo.","Sorteo especial de Halloween.","Gran celebración y sorteo anual de NEXUS BOT.","14 de febrero","Fecha por anunciar","Septiembre","Noviembre","Los eventos y recompensas se muestran como calendario previsto. Las participaciones y entregas se habilitarán cuando estén publicadas sus condiciones oficiales."],
    en:["OFFICIAL REWARDS PROGRAM","NEXUS REWARDS","Your community grows. We give back. A rewards program to thank the servers that are part of the NEXUS universe.","Servers using NEXUS BOT","Next milestone","Progress to the next milestone","Growth rewards","These are not raffles: every eligible server can receive the reward when each milestone is reached.","Each server will be checked manually before a reward is approved. No rewards are delivered automatically; see the eligibility rules below.","Special events","Celebrations and special giveaways throughout the year.","Community events","Additional activities to keep the community engaged.","Data not available yet","All milestones reached!","10 servers","25 servers","50 servers","100 servers","1 month of Premium","2 months of Premium","3 months of Premium","6 months of Premium","December","January 1","March / April","June / July","October 31","Date to be announced","Special Premium Christmas giveaway.","A giveaway to start the year.","Special Easter celebration.","Summer giveaway with Premium as a gift.","Special Halloween giveaway.","The annual NEXUS BOT celebration and major giveaway.","February 14","To be announced","September","November","Events and rewards are shown as a planned calendar. Entries and prize delivery will open once their official rules are published."],
    fr:["PROGRAMME OFFICIEL DE RÉCOMPENSES","NEXUS REWARDS","Votre communauté grandit. Nous vous récompensons. Un programme pour remercier les serveurs qui font partie de l’univers NEXUS.","Serveurs utilisant NEXUS BOT","Prochain objectif","Progression vers le prochain objectif","Récompenses de croissance","Ce ne sont pas des tirages au sort : chaque serveur éligible pourra recevoir sa récompense lorsque chaque étape sera atteinte.","Chaque serveur sera vérifié manuellement avant l’approbation d’une récompense. Aucune récompense n’est remise automatiquement ; consultez les règles ci-dessous.","Événements spéciaux","Célébrations et événements spéciaux tout au long de l’année.","Événements communautaires","Des activités supplémentaires pour faire vivre la communauté.","Données pas encore disponibles","Tous les objectifs sont atteints !","10 serveurs","25 serveurs","50 serveurs","100 serveurs","1 mois de Premium","2 mois de Premium","3 mois de Premium","6 mois de Premium","Décembre","1er janvier","Mars / avril","Juin / juillet","31 octobre","Date à confirmer","Tirage spécial Premium de Noël.","Un tirage pour commencer l’année.","Célébration spéciale de Pâques.","Tirage d’été avec Premium offert.","Tirage spécial d’Halloween.","Grande célébration et tirage annuel de NEXUS BOT.","14 février","À annoncer","Septembre","Novembre","Les événements et récompenses sont présentés comme un calendrier prévisionnel. Les participations et remises seront ouvertes après publication des règles officielles."],
    de:["OFFIZIELLES BELOHNUNGSPROGRAMM","NEXUS REWARDS","Deine Community wächst. Wir geben etwas zurück. Ein Belohnungsprogramm für Server im NEXUS-Universum.","Server mit NEXUS BOT","Nächstes Ziel","Fortschritt zum nächsten Ziel","Wachstumsbelohnungen","Dies sind keine Verlosungen: Jeder berechtigte Server kann die Belohnung beim Erreichen des jeweiligen Ziels erhalten.","Jeder Server wird vor der Freigabe einer Belohnung manuell geprüft. Es erfolgt keine automatische Auszahlung; die Teilnahmebedingungen stehen unten.","Besondere Events","Feiern und besondere Gewinnspiele das ganze Jahr über.","Community-Events","Zusätzliche Aktivitäten für eine lebendige Community.","Daten noch nicht verfügbar","Alle Ziele erreicht!","10 Server","25 Server","50 Server","100 Server","1 Monat Premium","2 Monate Premium","3 Monate Premium","6 Monate Premium","Dezember","1. Januar","März / April","Juni / Juli","31. Oktober","Termin folgt","Besondere Premium-Weihnachtsverlosung.","Eine Verlosung zum Jahresbeginn.","Besondere Osterfeier.","Sommerverlosung mit Premium als Geschenk.","Besondere Halloween-Verlosung.","Das große jährliche NEXUS-BOT-Jubiläumsevent.","14. Februar","Termin folgt","September","November","Events und Belohnungen sind als geplanter Kalender gekennzeichnet. Teilnahmen und Prämien werden nach Veröffentlichung der offiziellen Regeln freigeschaltet."],
    it:["PROGRAMMA UFFICIALE PREMI","NEXUS REWARDS","La tua community cresce. Noi la premiamo. Un programma per ringraziare i server che fanno parte dell’universo NEXUS.","Server che utilizzano NEXUS BOT","Prossimo obiettivo","Avanzamento verso il prossimo obiettivo","Premi per la crescita","Non sono estrazioni: ogni server idoneo potrà ricevere il premio al raggiungimento di ciascun traguardo.","Ogni server sarà verificato manualmente prima dell’approvazione del premio. Nessun premio viene consegnato automaticamente; consulta le regole qui sotto.","Eventi speciali","Celebrazioni ed eventi speciali durante tutto l’anno.","Eventi della community","Attività aggiuntive per mantenere viva la community.","Dati non ancora disponibili","Tutti gli obiettivi raggiunti!","10 server","25 server","50 server","100 server","1 mese di Premium","2 mesi di Premium","3 mesi di Premium","6 mesi di Premium","Dicembre","1 gennaio","Marzo / aprile","Giugno / luglio","31 ottobre","Data da confermare","Estrazione speciale Premium di Natale.","Un’estrazione per iniziare l’anno.","Celebrazione speciale di Pasqua.","Estrazione estiva con Premium in regalo.","Estrazione speciale di Halloween.","La grande celebrazione e l’estrazione annuale di NEXUS BOT.","14 febbraio","Da annunciare","Settembre","Novembre","Eventi e premi sono mostrati come calendario previsto. Le partecipazioni e le consegne saranno attivate dopo la pubblicazione del regolamento ufficiale."],
    pt:["PROGRAMA OFICIAL DE RECOMPENSAS","NEXUS REWARDS","A tua comunidade cresce. Nós recompensamos. Um programa para agradecer aos servidores que fazem parte do universo NEXUS.","Servidores que utilizam o NEXUS BOT","Próximo objetivo","Progresso até ao próximo objetivo","Recompensas por crescimento","Não são sorteios: todos os servidores elegíveis poderão receber a recompensa quando cada meta for alcançada.","Cada servidor será verificado manualmente antes da aprovação do prémio. Não há entregas automáticas; consulta as regras de elegibilidade abaixo.","Eventos especiais","Celebrações e sorteios especiais ao longo do ano.","Eventos da comunidade","Atividades adicionais para manter a comunidade ativa.","Dados ainda não disponíveis","Todos os objetivos alcançados!","10 servidores","25 servidores","50 servidores","100 servidores","1 mês de Premium","2 meses de Premium","3 meses de Premium","6 meses de Premium","Dezembro","1 de janeiro","Março / abril","Junho / julho","31 de outubro","Data por confirmar","Sorteio especial de Premium no Natal.","Um sorteio para começar o ano.","Celebração especial da Páscoa.","Sorteio de verão com Premium de oferta.","Sorteio especial de Halloween.","Grande celebração e sorteio anual do NEXUS BOT.","14 de fevereiro","A anunciar","Setembro","Novembro","Os eventos e recompensas são apresentados como calendário previsto. As participações e entregas serão ativadas após a publicação do regulamento oficial."]
  };
  const c=copy[language]??copy.es;
  const goals=[10,25,50,100];
  const next=botGuildCount===null?-1:goals.findIndex((goal)=>botGuildCount<goal);
  const goal=next>=0?goals[next]:null;
  const previous=next>0?goals[next-1]:0;
  const progress=botGuildCount===null||goal===null?0:Math.max(0,Math.min(100,((botGuildCount-previous)/(goal-previous))*100));
  const names=["NEXUS Christmas","NEXUS New Year","NEXUS Easter","NEXUS Summer","NEXUS Halloween","NEXUS Anniversary"];
  return <div className="rewards-page">
    <PageHeading eyebrow={c[0]} title={c[1]} description={c[2]}/>
    <section className="rewards-hero"><div className="rewards-hero-glow"/><div className="rewards-hero-content"><span className="rewards-kicker"><Sparkles size={14}/> NEXUS COMMUNITY PROGRAM</span><h2>{c[1]}</h2><p>{c[2]}</p></div><div className="rewards-hero-mark"><Gift size={54}/></div></section>
    <section className="rewards-overview-grid">
      <article className="rewards-stat-card"><span className="rewards-stat-icon"><Server size={18}/></span><small>{c[3]}</small><strong>{botGuildCount===null?"—":botGuildCount.toLocaleString(language)}</strong><span>{botGuildCount===null?c[13]:"NEXUS BOT"}</span></article>
      <article className="rewards-stat-card rewards-next-card"><span className="rewards-stat-icon"><Target size={18}/></span><small>{c[4]}</small><strong>{goal===null?(botGuildCount===null?"—":c[14]):c[15+next]}</strong><span>{goal===null?c[13]:c[19+next]}</span></article>
    </section>
    <section className="rewards-section"><div className="rewards-section-heading"><div><span className="eyebrow">NEXUS MILESTONES</span><h2>{c[6]}</h2><p>{c[7]}</p></div><Trophy size={23}/></div>
      {goal!==null&&botGuildCount!==null&&<div className="rewards-progress-card"><div className="rewards-progress-top"><b>{c[5]}</b><span>{botGuildCount} / {goal}</span></div><div className="rewards-progress-track"><span style={{width:progress+"%"}}/></div></div>}
      <div className="rewards-milestones">{goals.map((value,index)=><article className={botGuildCount!==null&&botGuildCount>=value?"rewards-milestone reached":"rewards-milestone"} key={value}><div className="rewards-milestone-icon">{botGuildCount!==null&&botGuildCount>=value?<Trophy size={19}/>:<Target size={19}/>}</div><div><strong>{c[15+index]}</strong><span>{c[19+index]}</span></div><small>{botGuildCount!==null&&botGuildCount>=value?"✓":"0"+(index+1)}</small></article>)}</div>
      <p className="rewards-eligibility"><ShieldCheck size={15}/>{c[8]}</p>
    </section>
    <section className="rewards-section"><div className="rewards-section-heading"><div><span className="eyebrow">NEXUS GROWTH RULES</span><h2>{language==="en"?"Eligibility and continuity":"Elegibilidad y continuidad"}</h2><p>{language==="en"?"Clear rules so milestones reward active communities.":"Reglas claras para que los hitos premien a comunidades activas."}</p></div><ShieldCheck size={23}/></div>
      <div className="rewards-secondary-grid">
        <article className="rewards-secondary-card"><ShieldCheck size={16}/><div><b>{language==="en"?"Growth eligibility":"Elegibilidad de crecimiento"}</b><span>{language==="en"?"The server must have added NEXUS BOT before the milestone is reached and must still be using it when eligibility is checked.":"El servidor debe haber añadido NEXUS BOT antes de alcanzarse el hito y seguir utilizándolo cuando se compruebe la elegibilidad."}</span></div></article>
        <article className="rewards-secondary-card"><CalendarDays size={16}/><div><b>{language==="en"?"NEXUS LOYALTY":"NEXUS LOYALTY"}</b><span>{language==="en"?"Loyalty rewards are planned for servers that keep NEXUS BOT over time. After receiving a gift, the server must continue using the bot for at least 90 days. Reward tiers will be published once finalized.":"Las recompensas de fidelidad están previstas para servidores que mantienen NEXUS BOT a lo largo del tiempo. Tras recibir un regalo, el servidor debe seguir utilizando el bot durante al menos 90 días. Los tramos y premios se publicarán cuando estén definidos."}</span></div></article>
        <article className="rewards-secondary-card"><Users size={16}/><div><b>{language==="en"?"NEXUS COMMUNITY":"NEXUS COMMUNITY"}</b><span>{language==="en"?"A future category for recognizing individual members. It is not active yet.":"Una futura categoría para reconocer a miembros individuales. Todavía no está activa."}</span></div></article>
      </div>
    </section>
    <section className="rewards-section"><div className="rewards-section-heading"><div><span className="eyebrow">NEXUS YEARLY EVENTS</span><h2>{c[9]}</h2><p>{c[10]}</p></div><CalendarDays size={23}/></div>
      <div className="rewards-event-grid">{names.map((name,index)=><article className="rewards-event-card" key={name}><div className="rewards-event-icon"><Gift size={19}/></div><div className="rewards-event-date">{c[23+index]}</div><h3>{name}</h3><p>{c[29+index]}</p></article>)}</div>
    </section>
    <section className="rewards-section"><div className="rewards-section-heading"><div><span className="eyebrow">COMMUNITY ACTIVITIES</span><h2>{c[11]}</h2><p>{c[12]}</p></div><Sparkles size={23}/></div>
      <div className="rewards-secondary-grid">{["NEXUS Valentine","NEXUS Community Day","NEXUS Back to School","NEXUS Black Friday"].map((name,index)=><article className="rewards-secondary-card" key={name}><Sparkles size={16}/><div><b>{name}</b><span>{c[35+index]}</span></div></article>)}</div>
    </section>
    <div className="rewards-note"><CalendarDays size={17}/><p>{c[39]}</p></div>
  </div>;
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function Overview({ onModules, onServers, onClearActivity, activity, authUser, selectedGuildId, guildCount, botGuildCount, premiumGuildCount, freeGuildCount, autoModerationRuleCount, estimatedUserCount, apiStatus, language }: { onModules: () => void; onServers: () => void; onClearActivity: () => void; activity: { id: string; title: string; detail: string; createdAt: number }[]; authUser: { username: string; globalName?: string | null } | null; selectedGuildId: string; guildCount: number; botGuildCount: number | null; premiumGuildCount: number | null; freeGuildCount: number | null; autoModerationRuleCount: number | null; estimatedUserCount: number | null; apiStatus: "checking" | "online" | "offline"; language: string }) {
  const copy: Record<string, string[]> = {
    es:["CENTRO DE CONTROL","Bienvenido a","Gestiona tus comunidades desde un solo lugar.","Conecta tu cuenta de Discord y administra todas tus comunidades desde un solo lugar.","Gestionar módulos","Resumen general","Estado actual de tu espacio de trabajo · Últimos 30 días","PREPARADO PARA CONECTAR","Servidores","Comunidades administrables","Conecta Discord","Módulos disponibles","Catálogo completo","Estado de la API","Comprobación pendiente","Suscripción","Consulta los planes Premium","Empieza por aquí","Completa estos pasos para poner en marcha tu panel.","Conecta tu cuenta de Discord","Inicia sesión de forma segura con Discord OAuth2.","Selecciona tu servidor","Elige un servidor donde tengas permisos de administración.","Configura tus módulos","Personaliza cada herramienta según tu comunidad.","Pendiente","Acceso rápido","Atajos a las herramientas principales.","Explora las 46 herramientas","Mis servidores de Discord","Selecciona la comunidad que quieres gestionar","Permisos y roles","Disponible al conectar Discord","Ajustes del servidor","Disponible al seleccionar servidor","Servidores usando NEXUS BOT","Recuento global del bot · Conexión con la API pendiente","Servidores usando NEXUS BOT","Recuento global del bot · Conexión con la API pendiente","Recuento global actualizado","Configuración de protección","Ajustes personalizables por servidor cuando conectemos el bot.","Filtro anti-spam","Activar detección automática","Límite de mensajes","Ventana de detección","Acción al detectar spam","Protección anti-raid","Activar protección de entradas","Entradas máximas","Intervalo de tiempo","Acción ante una oleada","Sanciones progresivas","Aplicar escalado automático","Avisar al equipo de moderación","Configuración bloqueada hasta conectar NEXUS BOT"],
    en:["CONTROL CENTER","Welcome to","Manage your communities from one place.","Connect your Discord account and manage all your communities from one place.","Manage modules","Overview","Current workspace status · Last 30 days","READY TO CONNECT","Servers","Manageable communities","Connect Discord","Available modules","Full catalogue","API status","Check pending","Subscription","Explore Premium plans","Get started","Complete these steps to set up your dashboard.","Connect your Discord account","Sign in securely with Discord OAuth2.","Select your server","Choose a server where you have administration permissions.","Configure your modules","Customize each tool for your community.","Pending","Quick access","Shortcuts to the main tools.","Explore all 46 tools","My Discord servers","Select the community you want to manage","Permissions and roles","Available after connecting Discord","Server settings","Available after selecting a server","Servers using NEXUS BOT","Global bot count · API connection pending","Servers using NEXUS BOT","Global bot count · API connection pending","Global count updated","Protection settings","Settings you can customize per server once the bot is connected.","Anti-spam filter","Enable automatic detection","Message limit","Detection window","Action when spam is detected","Anti-raid protection","Enable join protection","Maximum joins","Time interval","Action during a raid","Progressive sanctions","Apply automatic escalation","Notify the moderation team","Settings locked until NEXUS BOT is connected"],
    fr:["CENTRE DE CONTRÔLE","Bienvenue sur","Gérez vos communautés depuis un seul endroit.","Connectez votre compte Discord et gérez toutes vos communautés depuis un seul endroit.","Gérer les modules","Vue d'ensemble","État actuel de votre espace de travail · 30 derniers jours","PRÊT À ÊTRE CONNECTÉ","Serveurs","Communautés administrables","Connecter Discord","Modules disponibles","Catalogue complet","État de l'API","Vérification en attente","Abonnement","Découvrir les offres Premium","Pour commencer","Suivez ces étapes pour configurer votre panneau.","Connecter votre compte Discord","Connectez-vous en toute sécurité avec Discord OAuth2.","Sélectionner votre serveur","Choisissez un serveur où vous avez les droits d'administration.","Configurer vos modules","Personnalisez chaque outil pour votre communauté.","En attente","Accès rapide","Raccourcis vers les outils principaux.","Explorer les 46 outils","Mes serveurs Discord","Sélectionnez la communauté à gérer","Permissions et rôles","Disponible après connexion à Discord","Paramètres du serveur","Disponible après sélection d'un serveur","Serveurs utilisant NEXUS BOT","Nombre global de serveurs · Connexion API en attente","Serveurs utilisant NEXUS BOT","Nombre global de serveurs · Connexion API en attente","Nombre global actualisé","Configuration de protection","Paramètres personnalisables par serveur lorsque le bot sera connecté.","Filtre anti-spam","Activer la détection automatique","Limite de messages","Fenêtre de détection","Action en cas de spam","Protection anti-raid","Activer la protection des arrivées","Nombre maximum d'arrivées","Intervalle de temps","Action en cas de raid","Sanctions progressives","Appliquer l'escalade automatique","Avertir l'équipe de modération","Configuration verrouillée jusqu'à la connexion de NEXUS BOT"],
    de:["KONTROLLZENTRUM","Willkommen bei","Verwalte deine Communities an einem Ort.","Verbinde dein Discord-Konto und verwalte alle deine Communities zentral.","Module verwalten","Übersicht","Aktueller Status deines Arbeitsbereichs · Letzte 30 Tage","BEREIT ZUM VERBINDEN","Server","Verwaltbare Communities","Discord verbinden","Verfügbare Module","Vollständiger Katalog","API-Status","Prüfung ausstehend","Abonnement","Premium-Angebote ansehen","Erste Schritte","Schließe diese Schritte ab, um dein Dashboard einzurichten.","Discord-Konto verbinden","Melde dich sicher über Discord OAuth2 an.","Server auswählen","Wähle einen Server, auf dem du Verwaltungsrechte hast.","Module konfigurieren","Passe jedes Tool an deine Community an.","Ausstehend","Schnellzugriff","Direktlinks zu den wichtigsten Tools.","Alle 46 Tools entdecken","Meine Discord-Server","Wähle die Community aus, die du verwalten möchtest","Berechtigungen und Rollen","Nach Discord-Verbindung verfügbar","Servereinstellungen","Nach Auswahl eines Servers verfügbar","Server mit NEXUS BOT","Globale Bot-Statistik · API-Verbindung ausstehend","Server mit NEXUS BOT","Globale Bot-Statistik · API-Verbindung ausstehend","Globale Anzahl aktualisiert","Schutzeinstellungen","Einstellungen, die nach der Bot-Verbindung pro Server angepasst werden können.","Anti-Spam-Filter","Automatische Erkennung aktivieren","Nachrichtenlimit","Erkennungszeitraum","Aktion bei Spam","Anti-Raid-Schutz","Beitrittsschutz aktivieren","Maximale Beitritte","Zeitintervall","Aktion bei einem Raid","Progressive Sanktionen","Automatische Eskalation anwenden","Moderationsteam benachrichtigen","Einstellungen bis zur Verbindung von NEXUS BOT gesperrt"],
    it:["CENTRO DI CONTROLLO","Benvenuto su","Gestisci le tue community da un unico posto.","Collega il tuo account Discord e gestisci tutte le community da un unico posto.","Gestisci moduli","Panoramica","Stato attuale del tuo spazio di lavoro · Ultimi 30 giorni","PRONTO PER LA CONNESSIONE","Server","Community gestibili","Collega Discord","Moduli disponibili","Catalogo completo","Stato API","Verifica in attesa","Abbonamento","Scopri i piani Premium","Per iniziare","Completa questi passaggi per configurare il pannello.","Collega il tuo account Discord","Accedi in modo sicuro con Discord OAuth2.","Seleziona il tuo server","Scegli un server in cui hai i permessi di amministrazione.","Configura i moduli","Personalizza ogni strumento per la tua community.","In attesa","Accesso rapido","Collegamenti agli strumenti principali.","Esplora tutti i 46 strumenti","I miei server Discord","Seleziona la community da gestire","Permessi e ruoli","Disponibile dopo aver collegato Discord","Impostazioni server","Disponibile dopo aver selezionato un server","Server che usano NEXUS BOT","Statistica globale del bot · Connessione API in attesa","Server che usano NEXUS BOT","Statistica globale del bot · Connessione API in attesa","Conteggio globale aggiornato","Configurazione protezione","Impostazioni personalizzabili per server dopo il collegamento del bot.","Filtro anti-spam","Attiva rilevamento automatico","Limite messaggi","Finestra di rilevamento","Azione in caso di spam","Protezione anti-raid","Attiva protezione ingressi","Ingressi massimi","Intervallo di tempo","Azione durante un raid","Sanzioni progressive","Applica escalation automatica","Avvisa il team di moderazione","Configurazione bloccata fino al collegamento di NEXUS BOT"],
    pt:["CENTRO DE CONTROLO","Bem-vindo ao","Gere as tuas comunidades num só lugar.","Liga a tua conta Discord e gere todas as tuas comunidades num só lugar.","Gerir módulos","Visão geral","Estado atual do teu espaço de trabalho · Últimos 30 dias","PRONTO PARA LIGAR","Servidores","Comunidades administráveis","Ligar Discord","Módulos disponíveis","Catálogo completo","Estado da API","Verificação pendente","Subscrição","Consultar planos Premium","Começa aqui","Conclui estes passos para configurar o teu painel.","Liga a tua conta Discord","Inicia sessão de forma segura com Discord OAuth2.","Seleciona o teu servidor","Escolhe um servidor onde tenhas permissões de administração.","Configura os teus módulos","Personaliza cada ferramenta para a tua comunidade.","Pendente","Acesso rápido","Atalhos para as ferramentas principais.","Explora as 46 ferramentas","Os meus servidores Discord","Seleciona a comunidade que pretendes gerir","Permissões e cargos","Disponível após ligar o Discord","Definições do servidor","Disponível após selecionar um servidor","Servidores que usam o NEXUS BOT","Estatística global do bot · Ligação API pendente","Contagem global atualizada"]
  };
  const c = copy[language] ?? copy.es;
  const [activityFilter, setActivityFilter] = useState("all");
  const activityFilters = ({es:[["all","Todas"],["navigation","Navegación"],["servers","Servidores"],["settings","Configuración"],["modules","Módulos"]],en:[["all","All"],["navigation","Navigation"],["servers","Servers"],["settings","Settings"],["modules","Modules"]],fr:[["all","Tout"],["navigation","Navigation"],["servers","Serveurs"],["settings","Paramètres"],["modules","Modules"]],de:[["all","Alle"],["navigation","Navigation"],["servers","Server"],["settings","Einstellungen"],["modules","Module"]],it:[["all","Tutte"],["navigation","Navigazione"],["servers","Server"],["settings","Impostazioni"],["modules","Moduli"]],pt:[["all","Todas"],["navigation","Navegação"],["servers","Servidores"],["settings","Definições"],["modules","Módulos"]]} as Record<string,string[][]>)[language] || [["all","Todas"],["navigation","Navegación"],["servers","Servidores"],["settings","Configuración"],["modules","Módulos"]];
  const filteredActivity = activity.filter((item) => activityFilter === "all" || (activityFilter === "servers" && /servidor|server/i.test(item.title + " " + item.detail)) || (activityFilter === "settings" && /idioma|language|langue|sprache|lingua/i.test(item.title + " " + item.detail)) || (activityFilter === "modules" && /módulo|modul|module/i.test(item.title + " " + item.detail)) || (activityFilter === "navigation" && !/servidor|server|idioma|language|langue|sprache|lingua|módulo|modul|module/i.test(item.title + " " + item.detail)));
  const clearActivity = () => { const message = ({es:"¿Quieres borrar todo el historial de actividad?",en:"Clear the entire activity history?",fr:"Effacer tout l’historique d’activité ?",de:"Den gesamten Aktivitätsverlauf löschen?",it:"Cancellare tutta la cronologia delle attività?",pt:"Apagar todo o histórico de atividade?"} as Record<string,string>)[language] || "¿Quieres borrar todo el historial de actividad?"; if (window.confirm(message)) onClearActivity(); };
  const completedSteps = Number(!!authUser) + Number(!!selectedGuildId);
  const doneLabel = ({es:"Completado",en:"Completed",fr:"Terminé",de:"Abgeschlossen",it:"Completato",pt:"Concluído"} as Record<string,string>)[language] || "Completado";
  const greeting = authUser ? (language==="es" ? `Hola, ${authUser.globalName || authUser.username}. ` : `${language==="fr"?"Bonjour":language==="de"?"Hallo":language==="it"?"Ciao":"Olá"}, ${authUser.globalName || authUser.username}. `) + c[2] : c[3];
  return <>
    <div className="nexus-hero-banner"><img src={nexusControlBanner} alt="Banner oficial de NEXUS CONTROL" /></div>
    <div className="legacy-welcome"><div className="legacy-welcome-copy"><span className="eyebrow">{c[0]}</span><h1>{c[1]} <span>NEXUS CONTROL</span></h1><p>{greeting}</p><button className="primary-button" onClick={onModules}>{c[4]} <ArrowUpRight size={16}/></button></div></div>
    <div className="section-heading"><div><h2>{c[5]}</h2><p>{c[6]}</p></div><span className={`preview-pill ${botGuildCount !== null ? "stats-connected" : ""}`}><i/> {botGuildCount !== null ? ({es:"ESTADÍSTICAS CONECTADAS",en:"STATS CONNECTED",fr:"STATISTIQUES CONNECTÉES",de:"STATISTIKEN VERBUNDEN",it:"STATISTICHE COLLEGATE",pt:"ESTATÍSTICAS LIGADAS"} as Record<string,string>)[language] || "ESTADÍSTICAS CONECTADAS" : c[7]}</span></div>
    <div className="stat-grid">
      <StatCard icon={<Server size={19}/>} label={c[8]} value={String(guildCount)} note={authUser ? c[9] : c[10]} tone="blue"/>
      <StatCard icon={<Bot size={19}/>} label={c[35]} value={botGuildCount === null ? "—" : String(botGuildCount)} note={botGuildCount === null ? c[36] : c[37]} tone="cyan"/>
      <StatCard icon={<Command size={19}/>} label={c[11]} value="46" note={c[12]} tone="violet"/>
      <StatCard icon={<Activity size={19}/>} label={c[13]} value={apiStatus === "online" ? ({es:"Operativa",en:"Online",fr:"Opérationnelle",de:"Verfügbar",it:"Operativa",pt:"Operacional"} as Record<string,string>)[language] : apiStatus === "offline" ? ({es:"Sin respuesta",en:"Unreachable",fr:"Injoignable",de:"Nicht erreichbar",it:"Non raggiungibile",pt:"Sem resposta"} as Record<string,string>)[language] : ({es:"Comprobando…",en:"Checking…",fr:"Vérification…",de:"Prüfung…",it:"Verifica…",pt:"A verificar…"} as Record<string,string>)[language]} note={apiStatus === "online" ? ({es:"API de NEXUS CONTROL respondiendo correctamente",en:"NEXUS CONTROL API is responding",fr:"L’API NEXUS CONTROL répond correctement",de:"Die NEXUS-CONTROL-API antwortet",it:"L’API NEXUS CONTROL risponde",pt:"A API NEXUS CONTROL está a responder"} as Record<string,string>)[language] : apiStatus === "offline" ? ({es:"No se ha podido confirmar la respuesta de la API",en:"Could not confirm an API response",fr:"Impossible de confirmer la réponse de l’API",de:"API-Antwort konnte nicht bestätigt werden",it:"Impossibile confermare la risposta dell’API",pt:"Não foi possível confirmar a resposta da API"} as Record<string,string>)[language] : c[14]} tone="cyan"/>
      <StatCard icon={<Crown size={19}/>} label={c[15]} value="FREE" note={c[16]} tone="green"/>
    </div>
    <div className="section-heading"><div><h2>{({es:"NEXUS BOT EN CIFRAS",en:"NEXUS BOT AT A GLANCE",fr:"NEXUS BOT EN CHIFFRES",de:"NEXUS BOT IN ZAHLEN",it:"NEXUS BOT IN CIFRE",pt:"NEXUS BOT EM NÚMEROS"} as Record<string,string>)[language] || "NEXUS BOT EN CIFRAS"}</h2><p>{({es:"Estadísticas globales de todos los servidores donde está presente el bot.",en:"Global statistics across all servers where the bot is present.",fr:"Statistiques globales de tous les serveurs où le bot est présent.",de:"Globale Statistiken aller Server, auf denen der Bot vertreten ist.",it:"Statistiche globali di tutti i server in cui è presente il bot.",pt:"Estatísticas globais de todos os servidores onde o bot está presente."} as Record<string,string>)[language] || "Estadísticas globales de NEXUS BOT."}</p></div></div>
    <div className="stat-grid global-stat-grid">
      <GlobalStatCard icon={<Server size={19}/>} label={({es:"Servidores registrados",en:"Registered servers",fr:"Serveurs enregistrés",de:"Registrierte Server",it:"Server registrati",pt:"Servidores registados"} as Record<string,string>)[language] || "Servidores registrados"} value={botGuildCount === null ? "—" : String(botGuildCount)} note={({es:"Servidores donde está instalado NEXUS BOT",en:"Servers where NEXUS BOT is installed",fr:"Serveurs où NEXUS BOT est installé",de:"Server, auf denen NEXUS BOT installiert ist",it:"Server in cui è installato NEXUS BOT",pt:"Servidores onde o NEXUS BOT está instalado"} as Record<string,string>)[language] || "Servidores donde está instalado NEXUS BOT"} status={botGuildCount === null ? ({es:"PENDIENTE DE CONEXIÓN",en:"CONNECTION PENDING",fr:"CONNEXION EN ATTENTE",de:"VERBINDUNG AUSSTEHEND",it:"CONNESSIONE IN ATTESA",pt:"LIGAÇÃO PENDENTE"} as Record<string,string>)[language] : ({es:"DATO REAL",en:"LIVE DATA",fr:"DONNÉE RÉELLE",de:"ECHTZEITDATEN",it:"DATO REALE",pt:"DADO REAL"} as Record<string,string>)[language]} statusTone={botGuildCount === null ? "pending" : "live"} tone="blue"/>
      <GlobalStatCard icon={<Users size={19}/>} label={({es:"Usuarios estimados",en:"Estimated users",fr:"Utilisateurs estimés",de:"Geschätzte Nutzer",it:"Utenti stimati",pt:"Utilizadores estimados"} as Record<string,string>)[language] || "Usuarios estimados"} value={estimatedUserCount === null ? "—" : estimatedUserCount.toLocaleString(language)} note={({es:"Suma aproximada de miembros en todos los servidores; puede incluir bots y miembros repetidos",en:"Approximate member total across servers; may include bots and duplicate members",fr:"Total approximatif des membres sur tous les serveurs ; peut inclure des bots et des doublons",de:"Ungefähre Mitgliederzahl aller Server; kann Bots und doppelte Mitglieder enthalten",it:"Totale approssimativo dei membri su tutti i server; può includere bot e membri duplicati",pt:"Total aproximado de membros em todos os servidores; pode incluir bots e membros repetidos"} as Record<string,string>)[language] || "Miembros aproximados en todos los servidores"} status={estimatedUserCount === null ? ({es:"PENDIENTE DE CONEXIÓN",en:"CONNECTION PENDING",fr:"CONNEXION EN ATTENTE",de:"VERBINDUNG AUSSTEHEND",it:"CONNESSIONE IN ATTESA",pt:"LIGAÇÃO PENDENTE"} as Record<string,string>)[language] : ({es:"ESTIMACIÓN REAL",en:"LIVE ESTIMATE",fr:"ESTIMATION RÉELLE",de:"ECHTZEITSCHÄTZUNG",it:"STIMA REALE",pt:"ESTIMATIVA REAL"} as Record<string,string>)[language]} statusTone={estimatedUserCount === null ? "pending" : "live"} tone="violet"/>
      <GlobalStatCard icon={<Users size={19}/>} label={({es:"Servidores con NEXUS BOT FREE",en:"Servers using NEXUS BOT FREE",fr:"Serveurs avec NEXUS BOT FREE",de:"Server mit NEXUS BOT FREE",it:"Server con NEXUS BOT FREE",pt:"Servidores com NEXUS BOT FREE"} as Record<string,string>)[language]} value={freeGuildCount === null ? "—" : String(freeGuildCount)} note={({es:"Servidores sin una suscripción Premium registrada",en:"Servers without a registered Premium entitlement",fr:"Serveurs sans droit Premium enregistré",de:"Server ohne registrierten Premium-Anspruch",it:"Server senza un entitlement Premium registrato",pt:"Servidores sem entitlement Premium registado"} as Record<string,string>)[language]} status={freeGuildCount === null ? "PENDIENTE DE DATOS" : "DATO REAL"} statusTone={freeGuildCount === null ? "pending" : "live"} tone="cyan"/>
      <GlobalStatCard icon={<Crown size={19}/>} label={({es:"Servidores con NEXUS BOT PREMIUM",en:"Servers using NEXUS BOT PREMIUM",fr:"Serveurs avec NEXUS BOT PREMIUM",de:"Server mit NEXUS BOT PREMIUM",it:"Server con NEXUS BOT PREMIUM",pt:"Servidores com NEXUS BOT PREMIUM"} as Record<string,string>)[language]} value={premiumGuildCount === null ? "—" : String(premiumGuildCount)} note={({es:"Incluye los servidores con Premium permanente registrado",en:"Includes servers with permanent Premium recorded",fr:"Inclut les serveurs avec Premium permanent enregistré",de:"Enthält Server mit dauerhaft registriertem Premium",it:"Include i server con Premium permanente registrato",pt:"Inclui servidores com Premium permanente registado"} as Record<string,string>)[language]} status={premiumGuildCount === null ? "PENDIENTE DE DATOS" : "DATO REAL"} statusTone={premiumGuildCount === null ? "pending" : "live"} tone="violet"/>
      <GlobalStatCard icon={<Command size={19}/>} label={({es:"Módulos disponibles",en:"Available modules",fr:"Modules disponibles",de:"Verfügbare Module",it:"Moduli disponibili",pt:"Módulos disponíveis"} as Record<string,string>)[language] || "Módulos disponibles"} value="46" note={({es:"Catálogo completo de NEXUS BOT",en:"Full NEXUS BOT catalogue",fr:"Catalogue complet de NEXUS BOT",de:"Vollständiger NEXUS-BOT-Katalog",it:"Catalogo completo di NEXUS BOT",pt:"Catálogo completo do NEXUS BOT"} as Record<string,string>)[language] || "Catálogo completo de NEXUS BOT"} status={({es:"CATÁLOGO",en:"CATALOGUE",fr:"CATALOGUE",de:"KATALOG",it:"CATALOGO",pt:"CATÁLOGO"} as Record<string,string>)[language]} statusTone="catalogue" tone="cyan"/>
      <GlobalStatCard icon={<ShieldCheck size={19}/>} label={({es:"Reglas de automoderación",en:"Auto-moderation rules",fr:"Règles d'automodération",de:"Automoderationsregeln",it:"Regole di automoderazione",pt:"Regras de automoderação"} as Record<string,string>)[language] || "Reglas de automoderación"} value={autoModerationRuleCount === null ? "—" : autoModerationRuleCount.toLocaleString(language)} note={({es:"Total de reglas activas configuradas en los servidores conectados",en:"Total active rules configured across connected servers",fr:"Total des règles actives configurées sur les serveurs connectés",de:"Aktive Regeln auf allen verbundenen Servern",it:"Totale delle regole attive configurate sui server collegati",pt:"Total de regras ativas configuradas nos servidores ligados"} as Record<string,string>)[language]} status={autoModerationRuleCount === null ? ({es:"PENDIENTE DE DATOS",en:"DATA PENDING",fr:"DONNÉES EN ATTENTE",de:"DATEN AUSSTEHEND",it:"DATI IN ATTESA",pt:"DADOS PENDENTES"} as Record<string,string>)[language] : ({es:"DATO REAL",en:"LIVE DATA",fr:"DONNÉE RÉELLE",de:"ECHTZEITDATEN",it:"DATO REALE",pt:"DADO REAL"} as Record<string,string>)[language]} statusTone={autoModerationRuleCount === null ? "pending" : "live"} tone="green"/>
    </div>
    <section className="connection-overview">
      <div className="section-heading"><div><h2>{({es:"ESTADO DE CONEXIONES Y SERVICIOS",en:"CONNECTIONS AND SERVICES",fr:"ÉTAT DES CONNEXIONS ET SERVICES",de:"VERBINDUNGS- UND DIENSTSTATUS",it:"STATO DI CONNESSIONI E SERVIZI",pt:"ESTADO DAS LIGAÇÕES E SERVIÇOS"} as Record<string,string>)[language] || "ESTADO DE CONEXIONES Y SERVICIOS"}</h2><p>{({es:"Consulta qué partes del panel están conectadas y cuáles siguen pendientes.",en:"See which parts of the panel are connected and which are still pending.",fr:"Consultez les éléments connectés et ceux encore en attente.",de:"Sieh, welche Bereiche verbunden sind und welche noch ausstehen.",it:"Controlla quali parti sono collegate e quali sono ancora in attesa.",pt:"Consulta o que está ligado e o que continua pendente."} as Record<string,string>)[language]}</p></div></div>
      <div className="connection-status-grid">
        {[
          {key:"discord",title:({es:"Cuenta Discord",en:"Discord account",fr:"Compte Discord",de:"Discord-Konto",it:"Account Discord",pt:"Conta Discord"} as Record<string,string>)[language],detail:authUser ? ({es:"Inicio de sesión activo",en:"Signed in",fr:"Session active",de:"Angemeldet",it:"Sessione attiva",pt:"Sessão iniciada"} as Record<string,string>)[language] : ({es:"Necesitas iniciar sesión",en:"Sign-in required",fr:"Connexion requise",de:"Anmeldung erforderlich",it:"Accesso richiesto",pt:"É necessário iniciar sessão"} as Record<string,string>)[language],live:!!authUser},
          {key:"server",title:({es:"Servidor seleccionado",en:"Selected server",fr:"Serveur sélectionné",de:"Ausgewählter Server",it:"Server selezionato",pt:"Servidor selecionado"} as Record<string,string>)[language],detail:selectedGuildId ? ({es:"Comunidad elegida para gestionar",en:"Community selected for management",fr:"Communauté sélectionnée pour la gestion",de:"Community zur Verwaltung ausgewählt",it:"Community selezionata per la gestione",pt:"Comunidade selecionada para gestão"} as Record<string,string>)[language] : ({es:"Selecciona una comunidad",en:"Choose a community",fr:"Choisissez une communauté",de:"Wähle eine Community",it:"Seleziona una community",pt:"Seleciona uma comunidade"} as Record<string,string>)[language],live:!!selectedGuildId},
          {key:"api",title:"API NEXUS CONTROL",detail:apiStatus === "online" ? ({es:"Comprobación correcta",en:"Health check passed",fr:"Vérification réussie",de:"Prüfung erfolgreich",it:"Verifica riuscita",pt:"Verificação concluída"} as Record<string,string>)[language] : apiStatus === "offline" ? ({es:"No responde correctamente",en:"Not responding correctly",fr:"Ne répond pas correctement",de:"Antwortet nicht korrekt",it:"Non risponde correttamente",pt:"Não risponde corretamente"} as Record<string,string>)[language] : ({es:"Comprobando disponibilidad",en:"Checking availability",fr:"Vérification de la disponibilité",de:"Verfügbarkeit wird geprüft",it:"Verifica disponibilità",pt:"A verificar disponibilidade"} as Record<string,string>)[language],live:apiStatus === "online"},
          {key:"bot",title:"NEXUS BOT",detail:botGuildCount !== null ? ({es:"Estadísticas recibidas",en:"Statistics received",fr:"Statistiques reçues",de:"Statistiken empfangen",it:"Statistiche ricevute",pt:"Estatísticas recebidas"} as Record<string,string>)[language] : ({es:"Esperando conexión segura",en:"Waiting for secure connection",fr:"En attente de connexion sécurisée",de:"Warte auf sichere Verbindung",it:"In attesa di connessione sicura",pt:"À espera de ligação segura"} as Record<string,string>)[language],live:botGuildCount !== null},
          {key:"modules",title:({es:"Configuración de módulos",en:"Module configuration",fr:"Configuration des modules",de:"Modulkonfiguration",it:"Configurazione moduli",pt:"Configuração dos módulos"} as Record<string,string>)[language],detail:({es:"Se habilitará al completar cada módulo del bot",en:"Will be enabled as each bot module is completed",fr:"Sera activée à mesure que chaque module du bot sera terminé",de:"Wird nach Fertigstellung jedes Bot-Moduls aktiviert",it:"Sarà attivata completando ogni modulo del bot",pt:"Será ativada à medida que cada módulo do bot for concluído"} as Record<string,string>)[language],live:false}
        ].map((item)=><div className="connection-status-card" key={item.key}><span className={`connection-status-dot ${item.live ? "is-live" : ""}`}/><div><b>{item.title}</b><small>{item.detail}</small></div><span className={`connection-status-label ${item.live ? "is-live" : ""}`}>{item.live ? ({es:"CONECTADO",en:"CONNECTED",fr:"CONNECTÉ",de:"VERBUNDEN",it:"COLLEGATO",pt:"LIGADO"} as Record<string,string>)[language] : ({es:"PENDIENTE",en:"PENDING",fr:"EN ATTENTE",de:"AUSSTEHEND",it:"IN ATTESA",pt:"PENDENTE"} as Record<string,string>)[language]}</span></div>)}
      </div>
    </section>
    <div className="lower-grid"><section className="content-card"><div className="card-heading"><div><h3>{c[17]}</h3><p>{c[18]}</p></div><span className="step-count">{completedSteps}/3</span></div><div className="setup-list"><SetupStep number="01" title={c[19]} description={c[20]} status={authUser ? doneLabel : c[25]}/><SetupStep number="02" title={c[21]} description={c[22]} status={selectedGuildId ? doneLabel : c[25]}/><SetupStep number="03" title={c[23]} description={c[24]} status={c[25]}/></div></section><section className="content-card quick-card"><div className="card-heading"><div><h3>{c[26]}</h3><p>{c[27]}</p></div><div className="quick-icon"><Gauge size={18}/></div></div><button className="quick-link" onClick={onModules}><span className="quick-link-icon"><Command size={17}/></span><span><b>{c[4]}</b><small>{c[28]}</small></span><ChevronRight size={17}/></button><button className="quick-link" onClick={onServers}><span className="quick-link-icon"><Server size={17}/></span><span><b>{c[29]}</b><small>{c[30]}</small></span><ChevronRight size={17}/></button><div className="quick-link disabled"><span className="quick-link-icon"><LockKeyhole size={17}/></span><span><b>{c[31]}</b><small>{c[32]}</small></span><LockKeyhole size={14}/></div><div className="quick-link disabled"><span className="quick-link-icon"><Settings2 size={17}/></span><span><b>{c[33]}</b><small>{c[34]}</small></span><LockKeyhole size={14}/></div></section></div>
    <section className="content-card recent-activity-card">
      <div className="card-heading"><div><h3>{({es:"Actividad reciente",en:"Recent activity",fr:"Activité récente",de:"Letzte Aktivitäten",it:"Attività recente",pt:"Atividade recente"} as Record<string,string>)[language] || "Actividad reciente"}</h3><p>{({es:"Últimas acciones realizadas en este panel.",en:"Latest actions performed in this dashboard.",fr:"Dernières actions effectuées dans ce panneau.",de:"Zuletzt in diesem Dashboard ausgeführte Aktionen.",it:"Ultime azioni eseguite in questo pannello.",pt:"Últimas ações realizadas neste painel."} as Record<string,string>)[language] || "Últimas acciones realizadas en este panel."}</p></div><Activity size={18}/></div>
      <div className="recent-activity-controls"><div className="recent-activity-filters">{activityFilters.map(([value,label]) => <button type="button" key={value} className={activityFilter === value ? "activity-filter active" : "activity-filter"} onClick={() => setActivityFilter(value)}>{label}</button>)}</div><button type="button" className="activity-clear-button" onClick={clearActivity} disabled={!activity.length}>{({es:"Borrar historial",en:"Clear history",fr:"Effacer l’historique",de:"Verlauf löschen",it:"Cancella cronologia",pt:"Apagar histórico"} as Record<string,string>)[language] || "Borrar historial"}</button></div>
      {filteredActivity.length ? <div className="recent-activity-list">{filteredActivity.map((item) => <article className="recent-activity-item" key={item.id}><span className="recent-activity-icon"><Activity size={15}/></span><div><b>{item.title}</b><p>{item.detail}</p><small>{new Date(item.createdAt).toLocaleString(language, { dateStyle: "short", timeStyle: "short" })}</small></div></article>)}</div> : <div className="recent-activity-empty"><Activity size={22}/><b>{activity.length ? ({es:"No hay actividad en este filtro",en:"No activity matches this filter",fr:"Aucune activité dans ce filtre",de:"Keine Aktivitäten in diesem Filter",it:"Nessuna attività per questo filtro",pt:"Não há atividade neste filtro"} as Record<string,string>)[language] : ({es:"Todavía no hay actividad registrada",en:"No activity recorded yet",fr:"Aucune activité enregistrée",de:"Noch keine Aktivitäten erfasst",it:"Nessuna attività registrata",pt:"Ainda não há atividade registada"} as Record<string,string>)[language] || "Todavía no hay actividad registrada"}</b><span>{activity.length ? ({es:"Prueba otro filtro para ver el resto de acciones.",en:"Try another filter to see other actions.",fr:"Essayez un autre filtre pour voir les autres actions.",de:"Wähle einen anderen Filter für weitere Aktivitäten.",it:"Prova un altro filtro per vedere le altre azioni.",pt:"Experimenta outro filtro para ver outras ações."} as Record<string,string>)[language] : ({es:"Las acciones que realices en NEXUS CONTROL aparecerán aquí. No se muestran datos de ejemplo.",en:"Actions you perform in NEXUS CONTROL will appear here. No sample data is shown.",fr:"Les actions effectuées dans NEXUS CONTROL apparaîtront ici. Aucune donnée fictive n'est affichée.",de:"Deine Aktionen in NEXUS CONTROL erscheinen hier. Es werden keine Beispieldaten angezeigt.",it:"Le azioni eseguite in NEXUS CONTROL appariranno qui. Non vengono mostrati dati di esempio.",pt:"As ações realizadas no NEXUS CONTROL aparecerão aqui. Não são apresentados dados de exemplo."} as Record<string,string>)[language] || "Las acciones que realices en NEXUS CONTROL aparecerán aquí."}</span></div>}
    </section>
  </>;
}
function StatCard({ icon, label, value, note, tone }: { icon: ReactNode; label: string; value: string; note: string; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;
}
function SetupStep({ number, title, description, status }: { number: string; title: string; description: string; status: string }) {
  return <div className="setup-step"><div className="step-number">{number}</div><div><b>{title}</b><p>{description}</p></div><div className="step-status">{status}</div></div>;
}
function GlobalStatCard({ icon, label, value, note, status, statusTone, tone }: { icon: ReactNode; label: string; value: string; note: string; status: string; statusTone: "pending" | "live" | "catalogue"; tone: string }) {
  return <article className="stat-card global-stat-card">
    <div className={`stat-icon ${tone}`}>{icon}</div>
    <div className="stat-label">{label}</div>
    <div className="stat-value">{value}</div>
    <div className="global-stat-status"><i className={statusTone}/>{status}</div>
    <div className="stat-note">{note}</div>
  </article>;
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
  return <><PageHeading eyebrow={c[0]} title={c[1]} description={c[2]} action={<span className="module-total"><b>46</b> {c[3]}</span>}/><div className="module-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={c[4]} aria-label={c[4]}/>{query && <button onClick={() => setQuery("")} aria-label={c[5]}><X size={15}/></button>}</div><div className="filter-row">{categories.map(item => <button key={item} className={category === item ? "filter-chip selected" : "filter-chip"} onClick={() => setCategory(item)}>{localizeCategory(item, lang)}</button>)}</div></div><div className="module-grid">{items.map(item => <button className="module-card" key={item.id} onClick={() => onSelect(item)}><div className="module-card-top"><div className="module-symbol"><ModuleGlyph id={item.id}/></div><span className="premium-tag">FREE + PREMIUM</span></div><h3>{item.name}</h3><p>{item.description}</p><div className="module-card-bottom"><span>{localizeCategory(item.category, lang)}</span><span className="module-open">{c[6]} <ChevronRight size={14}/></span></div></button>)}</div>{items.length === 0 && <div className="empty-state"><Search size={24}/><b>{c[7]}</b><span>{c[8]}</span></div>}</>;
}
function RewardsAdminPage({language,botGuildCount}:{language:string;botGuildCount:number|null}) {
  type RewardsState = {
    growth: { milestones: { servers:number; months:number }[] };
    loyalty: { tiers: { months:number; days:number }[]; retentionDays:number };
    events: { id:string; name:string; dateLabel:string; prepared:boolean; category:"special"|"community" }[];
    community: { enabled:boolean; notes:string };
    history: { id:string; section:string; action:string; createdAt:string }[];
  };
  const [section,setSection]=useState("growth");
  const [state,setState]=useState<RewardsState|null>(null);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState("");
  const en=language==="en";
  const labels=en?{
    eyebrow:"PRIVATE ADMINISTRATION",title:"NEXUS REWARDS ADMIN",desc:"Owner-only workspace to prepare and supervise the rewards programme.",
    growth:"Growth",growthDesc:"Milestones and server eligibility.",loyalty:"Loyalty",loyaltyDesc:"Rewards for servers that stay with NEXUS BOT.",events:"Events",eventsDesc:"Annual celebrations and community activities.",community:"Community",communityDesc:"Recognition for individual members.",history:"History",historyDesc:"Audit trail of administrative changes.",
    total:"Servers using NEXUS BOT",milestones:"Growth milestones",reward:"Premium reward",servers:"servers",months:"months",pending:"Pending manual verification",verify:"Every server must be checked before any reward is approved. Milestones are cumulative: 10 servers = 1 month, 25 = 2 months, 50 = 3 months and 100 = 6 months.",
    draft:"DRAFT · NOT ACTIVE",loyaltyInfo:"Draft proposal for server loyalty. These values can be adjusted, but the programme stays inactive until its final rules are approved.",stay:"Required retention after receiving a reward (days)",prepare:"Prepared for administration",save:"Save changes",saving:"Saving…",saved:"Changes saved.",loadError:"Could not load Rewards Admin settings.",saveError:"Could not save. Cloudflare KV may have reached its daily write quota.",
    eventInfo:"Events are shown as planned. Marking one as prepared does not start a draw or accept entries.",prepared:"Prepared",planned:"Not prepared",communityInfo:"The member-reward scope and rules still need final approval. This section cannot be activated here.",communityNote:"Planning notes",communityPlaceholder:"Notes about member eligibility and reward rules…",noHistory:"No administrative changes have been recorded yet.",delivery:"PRIZE DELIVERY DISABLED",deliveryInfo:"Premium prize delivery and draws are hard-disabled. No reward or winner is issued automatically.",refresh:"Reload"
  }:{
    eyebrow:"ADMINISTRACIÓN PRIVADA",title:"NEXUS REWARDS ADMIN",desc:"Espacio privado del propietario para preparar y supervisar el programa de recompensas.",
    growth:"Growth",growthDesc:"Hitos y elegibilidad de servidores.",loyalty:"Loyalty",loyaltyDesc:"Recompensas para servidores que permanecen con NEXUS BOT.",events:"Events",eventsDesc:"Celebraciones anuales y actividades de comunidad.",community:"Community",communityDesc:"Reconocimientos para miembros individuales.",history:"Historial",historyDesc:"Registro de cambios administrativos.",
    total:"Servidores usando NEXUS BOT",milestones:"Hitos de crecimiento",reward:"Recompensa Premium",servers:"servidores",months:"meses",pending:"Pendiente de verificación manual",verify:"Cada servidor debe revisarse antes de aprobar cualquier premio. Los hitos son acumulados: 10 servidores = 1 mes, 25 = 2 meses, 50 = 3 meses y 100 = 6 meses.",
    draft:"BORRADOR · NO ACTIVO",loyaltyInfo:"Propuesta de fidelidad para servidores. Estos valores se pueden ajustar, pero el programa seguirá inactivo hasta aprobar sus reglas definitivas.",stay:"Permanencia obligatoria tras recibir un premio (días)",prepare:"Preparado para administración",save:"Guardar cambios",saving:"Guardando…",saved:"Cambios guardados.",loadError:"No se pudo cargar la configuración de Rewards Admin.",saveError:"No se pudo guardar. Es posible que Cloudflare KV haya alcanzado su cuota diaria de escrituras.",
    eventInfo:"Los eventos aparecen como previstos. Marcar uno como preparado no inicia un sorteo ni acepta participaciones.",prepared:"Preparado",planned:"Sin preparar",communityInfo:"El alcance y las reglas de los premios a miembros todavía necesitan aprobación definitiva. Esta sección no se puede activar desde aquí.",communityNote:"Notas de planificación",communityPlaceholder:"Notas sobre elegibilidad de miembros y reglas de premios…",noHistory:"Todavía no hay cambios administrativos registrados.",delivery:"ENTREGAS DESACTIVADAS",deliveryInfo:"La entrega de Premium promocional y los sorteos están bloqueados. No se entrega ningún premio ni se elige ningún ganador automáticamente.",refresh:"Recargar"
  };
  const load=async()=>{
    setLoading(true);setError("");
    try{
      const response=await fetch("/api/owner/rewards",{credentials:"same-origin",cache:"no-store"});
      const data=await response.json();
      if(!response.ok||!data?.authorized||!data?.state) throw new Error(data?.error||labels.loadError);
      setState(data.state);
    }catch(e){setError(e instanceof Error?e.message:labels.loadError);}
    finally{setLoading(false);}
  };
  useEffect(()=>{void load();},[]);
  const save=async()=>{
    if(!state)return;
    setSaving(true);setError("");setSuccess("");
    try{
      const response=await fetch("/api/owner/rewards",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({state})});
      const data=await response.json();
      if(!response.ok||!data?.success)throw new Error(data?.error||labels.saveError);
      setState(data.state);setSuccess(labels.saved);
    }catch(e){setError(e instanceof Error?e.message:labels.saveError);}
    finally{setSaving(false);}
  };
  const updateLoyalty=(index:number,key:"months"|"days",value:number)=>{
    setState(current=>current?({...current,loyalty:{...current.loyalty,tiers:current.loyalty.tiers.map((tier,i)=>i===index?{...tier,[key]:value}:tier)}}):current);
  };
  const cards=[
    {id:"growth",icon:"🎯",title:labels.growth,desc:labels.growthDesc},
    {id:"loyalty",icon:"💙",title:labels.loyalty,desc:labels.loyaltyDesc},
    {id:"events",icon:"🎁",title:labels.events,desc:labels.eventsDesc},
    {id:"community",icon:"👥",title:labels.community,desc:labels.communityDesc},
    {id:"history",icon:"📜",title:labels.history,desc:labels.historyDesc}
  ];
  return <><PageHeading eyebrow={labels.eyebrow} title={labels.title} description={labels.desc}/>
    <div className="module-grid">{cards.map(item=><button type="button" className="module-card" key={item.id} onClick={()=>setSection(item.id)} aria-pressed={section===item.id} style={{textAlign:"left",cursor:"pointer",borderColor:section===item.id?"#438bff":undefined}}><div className="module-card-top"><div className="module-symbol">{item.icon}</div><span className="premium-tag">{section===item.id?(en?"OPEN":"ABIERTO"):(en?"READY":"PREPARACIÓN")}</span></div><h3>{item.title}</h3><p>{item.desc}</p></button>)}</div>
    {loading?<section className="content-card" style={{marginTop:20}}>{en?"Loading settings…":"Cargando configuración…"}</section>:error&&!state?<section className="content-card" style={{marginTop:20}}><p>{error}</p><button className="primary-button" onClick={()=>void load()}>{labels.refresh}</button></section>:state&&<>
      {section==="growth"&&<section className="content-card" style={{marginTop:20}}>
        <div className="module-card-top"><div><small>{labels.total}</small><h2 style={{margin:"8px 0 0",fontSize:32}}>{botGuildCount===null?"—":botGuildCount}</h2></div><span className="premium-tag">GROWTH</span></div>
        <h3 style={{marginTop:20}}>{labels.milestones}</h3><div className="module-grid">{state.growth.milestones.map(item=>{const reached=botGuildCount!==null&&botGuildCount>=item.servers;return <article className="module-card" key={item.servers}><div className="module-card-top"><div className="module-symbol">🏆</div><span className="premium-tag">{reached?(en?"REACHED":"ALCANZADO"):(en?"PENDING":"PENDIENTE")}</span></div><h3>{item.servers} {labels.servers}</h3><p>{labels.reward}: <strong>{item.months} {labels.months}</strong></p></article>;})}</div>
        <p style={{marginTop:18}}>{labels.verify}</p><small>{labels.pending}</small>
      </section>}
      {section==="loyalty"&&<section className="content-card" style={{marginTop:20}}>
        <div className="module-card-top"><h3>{labels.loyalty}</h3><span className="premium-tag">{labels.draft}</span></div><p>{labels.loyaltyInfo}</p>
        <div className="module-grid">{state.loyalty.tiers.map((tier,index)=><article className="module-card" key={index}><h3>{tier.months} {en?"months":"meses"}</h3><label>{en?"Premium reward (days)":"Recompensa Premium (días)"}</label><input type="number" min="0" max="365" value={tier.days} onChange={e=>updateLoyalty(index,"days",Number(e.target.value))}/></article>)}</div>
        <div style={{marginTop:18}}><label>{labels.stay}</label><input type="number" min="0" max="3650" value={state.loyalty.retentionDays} onChange={e=>setState(current=>current?({...current,loyalty:{...current.loyalty,retentionDays:Number(e.target.value)}}):current)}/></div>
      </section>}
      {section==="events"&&<section className="content-card" style={{marginTop:20}}><p>{labels.eventInfo}</p><div className="users-feature-grid">{state.events.map(event=><article className="content-card" key={event.id}><div className="module-card-top"><span className="premium-tag">{event.category==="special"?(en?"SPECIAL":"ESPECIAL"):(en?"COMMUNITY":"COMUNIDAD")}</span><input aria-label={event.name} type="checkbox" checked={event.prepared} onChange={e=>setState(current=>current?({...current,events:current.events.map(item=>item.id===event.id?{...item,prepared:e.target.checked}:item)}):current)}/></div><h3>{event.name}</h3><p>{event.dateLabel}</p><small>{event.prepared?labels.prepared:labels.planned}</small></article>)}</div></section>}
      {section==="community"&&<section className="content-card" style={{marginTop:20}}><div className="module-card-top"><h3>{labels.community}</h3><span className="premium-tag">{labels.draft}</span></div><p>{labels.communityInfo}</p><label>{labels.communityNote}</label><textarea rows={5} value={state.community.notes} placeholder={labels.communityPlaceholder} onChange={e=>setState(current=>current?({...current,community:{...current.community,notes:e.target.value}}):current)}/></section>}
      {section==="history"&&<section className="content-card" style={{marginTop:20}}><h3>{labels.history}</h3>{state.history.length? <div className="recent-activity-list">{state.history.map(item=><article className="recent-activity-item" key={item.id}><span className="recent-activity-icon"><Activity size={15}/></span><div><b>{item.section}</b><p>{item.action}</p><small>{new Date(item.createdAt).toLocaleString(language)}</small></div></article>)}</div>:<p>{labels.noHistory}</p>}</section>}
      <section className="content-card" style={{marginTop:20}}><h3 style={{color:"#fbbf24"}}>🔒 {labels.delivery}</h3><p>{labels.deliveryInfo}</p></section>
      {section!=="growth"&&<div style={{display:"flex",justifyContent:"flex-end",marginTop:16}}><button className="primary-button" onClick={()=>void save()} disabled={saving}>{saving?labels.saving:labels.save}</button></div>}
      {success&&<p role="status" style={{color:"#22c55e",marginTop:12}}>{success}</p>}
      {error&&<p role="alert" style={{color:"#f87171",marginTop:12}}>{error}</p>}
    </>}
  </>;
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
  if (module.id === "estadisticas-staff") return <StaffStatisticsPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "starboard") return <StarboardPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "salas-temporales") return <TemporaryVoicePage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "traduccion") return <TranslationPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "afk") return <AFKPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "ia") return <AIPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "comunidad") return <CommunityPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "onboarding") return <OnboardingPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "perfiles-reputacion") return <ProfilesPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "niveles") return <LevelsPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "economia") return <EconomyPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "logros") return <AchievementsPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "tickets") return <TicketsPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "socios") return <PartnersPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "alianzas") return <AlliancesPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "afiliaciones") return <AffiliationsPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "torneos") return <TournamentsPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "sorteos") return <GiveawaysPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "roles-temporales") return <TemporaryRolesPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "anti-estafas") return <AntiScamPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "reportes") return <ReportsPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "postulaciones") return <ApplicationsPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "sugerencias") return <SuggestionsPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "encuestas") return <PollsPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "confesiones") return <ConfessionsPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "minijuegos") return <MinigamesPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "calendario") return <CalendarPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "recordatorios") return <RemindersPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "publicaciones-programadas") return <ScheduledPostsPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "invitaciones-vanity") return <InvitesPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "verificacion") return <VerificationPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "bump") return <BumpPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "boosters") return <BoostersPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "musica") return <MusicPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "radio-fm") return <RadioFmPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "votos") return <VotesPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "api") return <ApiPage onBack={onBack} language={language} guildId={guildId}/>;
  if (module.id === "automatizaciones") return <AutomationsPage onBack={onBack} language={language} guildId={guildId}/>;
  const copy:Record<string,string[]> = {
    es:["Volver a módulos","CONFIGURACIÓN","Estado del módulo","Activa o desactiva esta herramienta en el servidor seleccionado.","Activar módulo","Vista previa de configuración","Los cambios todavía no se guardan ni se envían a NEXUS BOT. Primero conectaremos Discord y la API segura.","Opciones específicas","Este módulo tendrá sus propios ajustes, permisos, canales y automatizaciones. Los campos se implementarán según las funciones reales del módulo.","Configuración avanzada","Próximamente","Categoría","Plan","Premium previsto","Por definir","Guardado","No conectado"],
    en:["Back to modules","SETTINGS","Module status","Enable or disable this tool on the selected server.","Enable module","Configuration preview","Changes are not saved or sent to NEXUS BOT yet. First, we'll connect Discord and the secure API.","Specific options","This module will have its own settings, permissions, channels and automations. Fields will be implemented according to the module's actual features.","Advanced settings","Coming soon","Category","Plan","Premium planned","To be defined","Saved","Not connected"],
    fr:["Retour aux modules","CONFIGURATION","État du module","Activez ou désactivez cet outil sur le serveur sélectionné.","Activer le module","Aperçu de la configuration","Les modifications ne sont pas encore enregistrées ni envoyées à NEXUS BOT. Nous connecterons d'abord Discord et l'API sécurisée.","Options spécifiques","Ce module disposera de ses propres paramètres, permissions, salons et automatisations. Les champs seront définis selon ses fonctionnalités réelles.","Configuration avancée","Bientôt disponible","Catégorie","Offre","Premium prévu","À définir","Enregistrement","Non connecté"],
    de:["Zurück zu Modulen","EINSTELLUNGEN","Modulstatus","Aktiviere oder deaktiviere dieses Tool auf dem ausgewählten Server.","Modul aktivieren","Konfigurationsvorschau","Änderungen werden noch nicht gespeichert oder an NEXUS BOT gesendet. Zuerst verbinden wir Discord und die sichere API.","Spezifische Optionen","Dieses Modul erhält eigene Einstellungen, Berechtigungen, Kanäle und Automatisierungen. Die Felder richten sich nach den tatsächlichen Funktionen des Moduls.","Erweiterte Einstellungen","Demnächst","Kategorie","Plan","Premium geplant","Noch festzulegen","Speicherstatus","Nicht verbunden"],
    it:["Torna ai moduli","CONFIGURAZIONE","Stato del modulo","Attiva o disattiva questo strumento nel server selezionato.","Attiva modulo","Anteprima configurazione","Le modifiche non vengono ancora salvate né inviate a NEXUS BOT. Prima collegheremo Discord e l'API sicura.","Opzioni specifiche","Questo modulo avrà impostazioni, autorizzazioni, canali e automazioni dedicate. I campi saranno implementati in base alle sue funzioni reali.","Configurazione avanzata","Prossimamente","Categoria","Piano","Premium previsto","Da definire","Salvataggio","Non collegato"],
    pt:["Voltar aos módulos","CONFIGURAÇÃO","Estado do módulo","Ativa ou desativa esta ferramenta no servidor selecionado.","Ativar módulo","Pré-visualização da configuração","As alterações ainda não são guardadas nem enviadas para o NEXUS BOT. Primeiro vamos ligar o Discord e a API segura.","Opções específicas","Este módulo terá definições, permissões, canais e automatizações próprias. Os campos serão implementados de acordo com as funcionalidades reais do módulo.","Configuração avançada","Em breve","Categoria","Plano","Premium previsto","Por definir","Guardado","Não ligado"]
  };
  const c=copy[language]??copy.es;

  return <><button className="back-link" onClick={onBack}>‹ {c[0]}</button><PageHeading eyebrow={`${c[1]} · ${localizeCategory(module.category, language).toUpperCase()}`} title={module.name} description={module.description}/><div className="detail-layout"><section className="content-card detail-main"><div className="detail-title-row"><div><h3>{c[2]}</h3><p>{c[3]}</p></div><button className={`toggle ${enabled ? "toggle-on" : ""}`} onClick={() => setEnabled(!enabled)} aria-label={c[4]}><span/></button></div><div className="notice-box"><LockKeyhole size={18}/><div><b>{c[5]}</b><p>{c[6]}</p></div></div><div className="coming-settings"><h3>{c[7]}</h3><p>{c[8]}</p><div className="placeholder-row"><span>{c[9]}</span><span>{c[10]}</span></div></div></section><aside className="content-card detail-side"><div className="module-symbol large"><ModuleGlyph id={module.id}/></div><h3>{module.name}</h3><p>{module.description}</p><div className="detail-meta"><span>{c[11]}</span><b>{localizeCategory(module.category, language)}</b></div><div className="detail-meta"><span>{c[12]}</span><b>FREE + PREMIUM</b></div><div className="detail-meta"><span>{c[15]}</span><b className="not-saved">{c[16]}</b></div></aside></div></>;
}
function SettingsPage({ authUser, apiStatus, language, setLanguage, theme, setTheme, notificationsEnabled, setNotificationsEnabled }: { authUser: { username: string; globalName?: string | null } | null; apiStatus: "checking" | "online" | "offline"; language: NexusLanguage; setLanguage: (v: NexusLanguage) => void; theme: "nexus" | "light"; setTheme: (v: "nexus" | "light") => void; notificationsEnabled: boolean; setNotificationsEnabled: (v: boolean) => void }) {
  const copy: Record<string,string[]> = {
    es:["PREFERENCIAS","Configuración general","Administra tus preferencias, tu cuenta y el estado de los servicios de NEXUS CONTROL.","Cuenta y acceso","Tu identidad de Discord y el acceso al panel.","Cuenta de Discord","Inicia sesión para administrar tus servidores.","Conectada","No conectada","Idioma del panel","Estado de las conexiones","Servicios y componentes de la plataforma.","Autenticación Discord","Inicio de sesión OAuth2 y sesión protegida mediante Cloudflare KV.","Implementada","API de NEXUS BOT","Comunicación segura entre el panel y el bot.","Pendiente de conexión","Persistencia de preferencias","El idioma, el tema, las notificaciones y el historial se sincronizan con tu cuenta. La configuración de servidor ya se guarda por separado en los módulos que tienen formularios conectados; faltan los módulos aún en desarrollo.","Parcial","Preferencias del panel","Personaliza cómo utilizas NEXUS CONTROL.","Apariencia","Interfaz oscura NEXUS","Tema visual actual del panel.","Notificaciones","Centro de notificaciones del panel.","Disponible","Preferencias de servidor","Ajustes que se aplicarán al servidor seleccionado.","Configuración por servidor","Los ajustes de los módulos conectados se guardan por servidor en Cloudflare KV y se recuperan al volver a entrar. Los módulos que aún muestran una vista previa todavía no guardan sus opciones.","Pendiente de conexión","Seguridad de la cuenta","Protección de tu sesión y acceso.","Sesión protegida","La sesión de Discord se gestiona mediante autenticación segura.","Activa","Los cambios de servidor estarán disponibles cuando conectemos NEXUS BOT.","Almacenamiento de sesión","La sesión se gestiona mediante Cloudflare KV.","Implementado"],
    en:["PREFERENCES","General settings","Manage your preferences, account and NEXUS CONTROL service status.","Account and access","Your Discord identity and access to the dashboard.","Discord account","Sign in to manage your servers.","Connected","Not connected","Dashboard language","Connection status","Platform services and components.","Discord authentication","OAuth2 sign-in and session protected through Cloudflare KV.","Implemented","NEXUS BOT API","Secure communication between the dashboard and the bot.","Awaiting connection","Preference storage","Language, theme, notifications and activity history sync with your account. Server configuration is already stored separately in modules with connected forms; modules still in development remain pending.","Partial","Dashboard preferences","Customize how you use NEXUS CONTROL.","Appearance","NEXUS dark interface","Current dashboard visual theme.","Notifications","Dashboard notification center.","Available","Server preferences","Settings that will apply to the selected server.","Server configuration","Connected module settings are stored per server in Cloudflare KV and restored when you return. Modules still showing a preview do not yet save their options.","Awaiting connection","Account security","Protection for your session and access.","Protected session","Your Discord session is managed through secure authentication.","Active","Server changes will be available once NEXUS BOT is connected.","Session storage","The session is managed through Cloudflare KV.","Implemented"],
    fr:["PRÉFÉRENCES","Paramètres généraux","Gérez vos préférences, votre compte et l’état des services NEXUS CONTROL.","Compte et accès","Votre identité Discord et votre accès au panneau.","Compte Discord","Connectez-vous pour gérer vos serveurs.","Connecté","Non connecté","Langue du panneau","État des connexions","Services et composants de la plateforme.","Authentification Discord","Connexion OAuth2 et session protégée par Cloudflare KV.","Implémentée","API NEXUS BOT","Communication sécurisée entre le panneau et le bot.","En attente de connexion","Enregistrement des préférences","La langue, le thème, les notifications et l’historique sont synchronisés avec votre compte. La configuration des serveurs est déjà enregistrée séparément dans les modules dont les formulaires sont connectés ; les modules encore en développement restent en attente.","Partiel","Préférences du panneau","Personnalisez votre utilisation de NEXUS CONTROL.","Apparence","Interface sombre NEXUS","Thème visuel actuel du panneau.","Notifications","Centre de notifications du panneau.","Disponible","Préférences du serveur","Paramètres appliqués au serveur sélectionné.","Configuration du serveur","Les paramètres des modules connectés sont enregistrés par serveur dans Cloudflare KV et restaurés à votre retour. Les modules affichant encore un aperçu n’enregistrent pas encore leurs options.","En attente de connexion","Sécurité du compte","Protection de votre session et de votre accès.","Session protégée","Votre session Discord est gérée par une authentification sécurisée.","Active","Les modifications du serveur seront disponibles après la connexion de NEXUS BOT.","Stockage de la session","La session est gérée via Cloudflare KV.","Implémenté"],
    de:["EINSTELLUNGEN","Allgemeine Einstellungen","Verwalte deine Einstellungen, dein Konto und den Status der NEXUS-CONTROL-Dienste.","Konto und Zugriff","Deine Discord-Identität und dein Zugriff auf das Dashboard.","Discord-Konto","Melde dich an, um deine Server zu verwalten.","Verbunden","Nicht verbunden","Sprache des Panels","Verbindungsstatus","Dienste und Komponenten der Plattform.","Discord-Authentifizierung","OAuth2-Anmeldung und durch Cloudflare KV geschützte Sitzung.","Implementiert","NEXUS-BOT-API","Sichere Kommunikation zwischen Dashboard und Bot.","Verbindung ausstehend","Einstellungen speichern","Sprache, Design, Benachrichtigungen und Aktivitätsverlauf werden mit deinem Konto synchronisiert. Serverkonfigurationen werden bereits getrennt in Modulen mit verbundenen Formularen gespeichert; Module in Entwicklung stehen noch aus.","Teilweise","Dashboard-Einstellungen","Passe die Nutzung von NEXUS CONTROL an.","Darstellung","NEXUS-Dunkeloberfläche","Aktuelles visuelles Thema des Panels.","Benachrichtigungen","Benachrichtigungscenter des Panels.","Verfügbar","Servereinstellungen","Einstellungen für den ausgewählten Server.","Serverkonfiguration","Einstellungen verbundener Module werden pro Server in Cloudflare KV gespeichert und beim nächsten Besuch wiederhergestellt. Module mit einer Vorschau speichern ihre Optionen noch nicht.","Verbindung ausstehend","Kontosicherheit","Schutz deiner Sitzung und deines Zugriffs.","Geschützte Sitzung","Deine Discord-Sitzung wird sicher authentifiziert.","Aktiv","Serveränderungen sind verfügbar, sobald NEXUS BOT verbunden ist.","Sitzungsspeicherung","Die Sitzung wird über Cloudflare KV verwaltet.","Implementiert"],
    it:["PREFERENZE","Impostazioni generali","Gestisci le tue preferenze, il tuo account e lo stato dei servizi NEXUS CONTROL.","Account e accesso","La tua identità Discord e l’accesso al pannello.","Account Discord","Accedi per gestire i tuoi server.","Connesso","Non connesso","Lingua del pannello","Stato delle connessioni","Servizi e componenti della piattaforma.","Autenticazione Discord","Accesso OAuth2 e sessione protetta tramite Cloudflare KV.","Implementata","API NEXUS BOT","Comunicazione sicura tra il pannello e il bot.","In attesa di connessione","Salvataggio preferenze","Lingua, tema, notifiche e cronologia attività si sincronizzano con il tuo account. La configurazione del server è già salvata separatamente nei moduli con moduli di configurazione collegati; i moduli ancora in sviluppo restano in sospeso.","Parziale","Preferenze del pannello","Personalizza il modo in cui utilizzi NEXUS CONTROL.","Aspetto","Interfaccia scura NEXUS","Tema visivo attuale del pannello.","Notifiche","Centro notifiche del pannello.","Disponibile","Preferenze server","Impostazioni applicate al server selezionato.","Configurazione server","Le impostazioni dei moduli collegati vengono salvate per server in Cloudflare KV e ripristinate al ritorno. I moduli che mostrano ancora un'anteprima non salvano ancora le proprie opzioni.","In attesa di connessione","Sicurezza account","Protezione della sessione e dell’accesso.","Sessione protetta","La sessione Discord è gestita tramite autenticazione sicura.","Attiva","Le modifiche al server saranno disponibili dopo il collegamento di NEXUS BOT.","Archiviazione della sessione","La sessione è gestita tramite Cloudflare KV.","Implementata"],
    pt:["PREFERÊNCIAS","Definições gerais","Gere as tuas preferências, a tua conta e o estado dos serviços NEXUS CONTROL.","Conta e acesso","A tua identidade Discord e o acesso ao painel.","Conta Discord","Inicia sessão para gerir os teus servidores.","Ligada","Não ligada","Idioma do painel","Estado das ligações","Serviços e componentes da plataforma.","Autenticação Discord","Início de sessão OAuth2 e sessão protegida através do Cloudflare KV.","Implementada","API do NEXUS BOT","Comunicação segura entre o painel e o bot.","À espera de ligação","Guardar preferências","O idioma, o tema, as notificações e o histórico sincronizam com a tua conta. A configuração do servidor já é guardada separadamente nos módulos com formulários ligados; os módulos ainda em desenvolvimento continuam pendentes.","Parcial","Preferências do painel","Personaliza a forma como utilizas o NEXUS CONTROL.","Aparência","Interface escura NEXUS","Tema visual atual do painel.","Notificações","Centro de notificações do painel.","Disponível","Preferências do servidor","Definições aplicadas ao servidor selecionado.","Configuração do servidor","As definições dos módulos ligados são guardadas por servidor no Cloudflare KV e restauradas quando regressas. Os módulos que ainda mostram uma pré-visualização ainda não guardam as suas opções.","À espera de ligação","Segurança da conta","Proteção da tua sessão e do teu acesso.","Sessão protegida","A sessão Discord é gerida através de autenticação segura.","Ativa","As alterações do servidor estarão disponíveis quando o NEXUS BOT estiver ligado.","Armazenamento da sessão","A sessão é gerida através do Cloudflare KV.","Implementado"]
  };
  const c=copy[language]??copy.es;
  const accountName=authUser?.globalName||authUser?.username;
  return <><PageHeading eyebrow={c[0]} title={c[1]} description={c[2]}/><div className="settings-grid settings-grid-expanded">
    <section className="content-card settings-section"><div className="card-heading"><div><h3>{c[3]}</h3><p>{c[4]}</p></div><LockKeyhole size={18}/></div>
      <div className="setting-row"><div><b>{c[5]}</b><p>{authUser ? (language==="es"?`Sesión iniciada como ${accountName}.`: `${language==="fr"?"Session ouverte en tant que":language==="de"?"Angemeldet als":language==="it"?"Accesso effettuato come":language==="pt"?"Sessão iniciada como":"Signed in as"} ${accountName}.`) : c[6]}</p></div><span className="soft-status">{authUser ? c[7] : c[8]}</span></div>
      <div className="setting-row language-setting"><div><b>{c[9]}</b><p>Español · English · Français · Deutsch · Italiano · Português</p></div><select aria-label={c[9]} value={language} onChange={(event) => setLanguage(event.target.value as NexusLanguage)}><option value="es">Español</option><option value="en">English</option><option value="fr">Français</option><option value="de">Deutsch</option><option value="it">Italiano</option><option value="pt">Português</option></select></div>
    </section>
    <section className="content-card settings-section"><div className="card-heading"><div><h3>{c[21]}</h3><p>{c[22]}</p></div><Settings2 size={18}/></div>
      <div className="setting-row appearance-setting"><div><b>{c[23]}</b><p>{c[24]}</p></div><select aria-label={c[23]} value={theme} onChange={(event) => setTheme(event.target.value as "nexus" | "light")}><option value="nexus">{({es:"Oscuro NEXUS",en:"NEXUS dark",fr:"NEXUS sombre",de:"NEXUS dunkel",it:"NEXUS scuro",pt:"NEXUS escuro"} as Record<string,string>)[language]}</option><option value="light">{({es:"Claro",en:"Light",fr:"Clair",de:"Hell",it:"Chiaro",pt:"Claro"} as Record<string,string>)[language]}</option></select></div>
      <div className="setting-row notification-preference-row"><div><b>{({es:"Notificaciones del panel",en:"Dashboard notifications",fr:"Notifications du panneau",de:"Dashboard-Benachrichtigungen",it:"Notifiche del pannello",pt:"Notificações do painel"} as Record<string,string>)[language]}</b><p>{({es:"Activa o pausa el contador de avisos sin borrar tus notificaciones.",en:"Turn the notification badge on or off without deleting your notifications.",fr:"Activez ou désactivez le compteur sans supprimer vos notifications.",de:"Aktiviere oder pausiere den Hinweiszähler, ohne Benachrichtigungen zu löschen.",it:"Attiva o disattiva il contatore senza eliminare le notifiche.",pt:"Ativa ou pausa o contador sem apagar as notificações."} as Record<string,string>)[language]}</p></div><button type="button" className={`toggle ${notificationsEnabled ? "toggle-on" : ""}`} role="switch" aria-checked={notificationsEnabled} aria-label={({es:"Activar notificaciones del panel",en:"Enable dashboard notifications",fr:"Activer les notifications du panneau",de:"Dashboard-Benachrichtigungen aktivieren",it:"Attiva le notifiche del pannello",pt:"Ativar notificações do painel"} as Record<string,string>)[language]} onClick={() => setNotificationsEnabled(!notificationsEnabled)}><span/></button><span className="soft-status">{notificationsEnabled ? ({es:"Activadas",en:"Enabled",fr:"Activées",de:"Aktiviert",it:"Attive",pt:"Ativadas"} as Record<string,string>)[language] : ({es:"Pausadas",en:"Paused",fr:"En pause",de:"Pausiert",it:"In pausa",pt:"Pausadas"} as Record<string,string>)[language]}</span></div>
    </section>
    <section className="content-card settings-section"><div className="card-heading"><div><h3>{c[10]}</h3><p>{c[11]}</p></div><Activity size={18}/></div>
      <div className="setting-row"><div><b>{c[12]}</b><p>{c[13]}</p></div><span className="soft-status">{c[14]}</span></div>
      <div className="setting-row"><div><b>{c[15]}</b><p>{c[16]}</p></div><span className={`soft-status ${apiStatus === "online" ? "" : "status-pending"}`}>{apiStatus === "online" ? ({es:"Conectada",en:"Connected",fr:"Connectée",de:"Verbunden",it:"Connessa",pt:"Ligada"} as Record<string,string>)[language] : apiStatus === "checking" ? ({es:"Comprobando…",en:"Checking…",fr:"Vérification…",de:"Wird geprüft…",it:"Verifica…",pt:"A verificar…"} as Record<string,string>)[language] : ({es:"Sin conexión",en:"Disconnected",fr:"Déconnectée",de:"Getrennt",it:"Disconnessa",pt:"Desligada"} as Record<string,string>)[language]}</span></div>
      <div className="setting-row"><div><b>{c[18]}</b><p>{c[19]}</p></div><span className="soft-status status-pending">{c[20]}</span></div>
    </section>
    <section className="content-card settings-section security-settings-card"><div className="card-heading"><div><h3>{c[34]}</h3><p>{c[35]}</p></div><ShieldCheck size={18}/></div>
      <div className="security-detail"><div className="security-detail-icon"><LockKeyhole size={16}/></div><div className="security-detail-copy"><b>{c[36]}</b><p>{c[37]}</p></div><span className="soft-status">{c[38]}</span></div>
      <div className="security-detail"><div className="security-detail-icon"><Server size={16}/></div><div className="security-detail-copy"><b>{c[40]}</b><p>{c[41]}</p></div><span className="soft-status">{c[42]}</span></div>
      <div className="settings-footer-note"><LockKeyhole size={14}/><span>{c[39]}</span></div>
    </section>
  </div></>;
}

export default App;

function ServersPage({ guilds, selectedGuildId, onSelect, loading, connected, onConnect, language }: { guilds: {id:string;name:string;icon:string|null;owner:boolean;hasBot:boolean|null}[]; selectedGuildId:string; onSelect:(v:string)=>void; loading:boolean; connected:boolean; onConnect:()=>void; language:string }) {
  const [serverQuery, setServerQuery] = useState("");
  const copy:Record<string,string[]> = {
    es:["GENERAL","Mis servidores","Consulta y selecciona los servidores de Discord que puedes administrar.","Tus comunidades","Selecciona el servidor en el que quieres trabajar.","disponibles","Conecta tu cuenta de Discord","Necesitamos tu autorización para consultar tus servidores.","Conectar con Discord","Cargando servidores…","No hay servidores administrables disponibles.","Propietario","Administrador","Seleccionar","Buscar servidor por nombre…","No hay servidores que coincidan con la búsqueda.","Armazenamento da sessão","A sessão é gerida através do Cloudflare KV.","Implementado"],
    en:["GENERAL","My servers","View and select the Discord servers you can manage.","Your communities","Select the server you want to work with.","available","Connect your Discord account","We need your authorization to retrieve your servers.","Connect Discord","Loading servers…","No manageable servers available.","Owner","Administrator","Select","Search servers by name…","No servers match your search."],
    fr:["GÉNÉRAL","Mes serveurs","Consultez et sélectionnez les serveurs Discord que vous pouvez gérer.","Vos communautés","Sélectionnez le serveur sur lequel vous souhaitez travailler.","disponibles","Connectez votre compte Discord","Nous avons besoin de votre autorisation pour consulter vos serveurs.","Connecter Discord","Chargement des serveurs…","Aucun serveur administrable disponible.","Propriétaire","Administrateur","Sélectionner","Rechercher un serveur…","Aucun serveur ne correspond à la recherche."],
    de:["ALLGEMEIN","Meine Server","Zeige die Discord-Server an, die du verwalten kannst, und wähle einen aus.","Deine Communities","Wähle den Server aus, mit dem du arbeiten möchtest.","verfügbar","Verbinde dein Discord-Konto","Wir benötigen deine Zustimmung, um deine Server abzurufen.","Discord verbinden","Server werden geladen…","Keine verwaltbaren Server verfügbar.","Inhaber","Administrator","Auswählen","Server suchen…","Keine passenden Server gefunden."],
    it:["GENERALE","I miei server","Visualizza e seleziona i server Discord che puoi gestire.","Le tue community","Seleziona il server su cui vuoi lavorare.","disponibili","Collega il tuo account Discord","Abbiamo bisogno della tua autorizzazione per consultare i tuoi server.","Collega Discord","Caricamento server…","Nessun server gestibile disponibile.","Proprietario","Amministratore","Seleziona","Cerca un server…","Nessun server corrisponde alla ricerca."],
    pt:["GERAL","Os meus servidores","Consulta e seleciona os servidores Discord que podes gerir.","As tuas comunidades","Seleciona o servidor em que pretendes trabalhar.","disponíveis","Liga a tua conta Discord","Precisamos da tua autorização para consultar os teus servidores.","Ligar Discord","A carregar servidores…","Não existem servidores administráveis disponíveis.","Proprietário","Administrador","Selecionar","Pesquisar servidor…","Nenhum servidor corresponde à pesquisa."]
  };
  const c=copy[language]??copy.es;
  const filteredGuilds=guilds.filter(guild=>guild.name.toLocaleLowerCase().includes(serverQuery.trim().toLocaleLowerCase()));
  return <><PageHeading eyebrow={c[0]} title={c[1]} description={c[2]}/><div className="legacy-server-panel content-card"><div className="card-heading"><div><h3>{c[3]}</h3><p>{c[4]}</p></div><span className="soft-status">{guilds.length} {c[5]}</span></div>{!connected ? <div className="empty-state"><Server size={28}/><b>{c[6]}</b><span>{c[7]}</span><button className="primary-button" onClick={onConnect}>{c[8]} <ArrowUpRight size={15}/></button></div> : loading ? <div className="empty-state">{c[9]}</div> : guilds.length === 0 ? <div className="empty-state">{c[10]}</div> : <><label className="search-box server-search"><Search size={16}/><input value={serverQuery} onChange={event=>setServerQuery(event.target.value)} placeholder={c[14]} aria-label={c[14]}/>{serverQuery && <button type="button" aria-label="Clear search" onClick={()=>setServerQuery("")}><X size={15}/></button>}</label>{filteredGuilds.length===0 ? <div className="empty-state">{c[15]}</div> : <div className="guild-grid">{filteredGuilds.map(guild=><div key={guild.id} className={selectedGuildId===guild.id?"guild-card selected":"guild-card"} role="button" tabIndex={0} onClick={()=>onSelect(guild.id)} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();onSelect(guild.id);}}}><span className="guild-avatar">{guild.icon ? <img src={"https://cdn.discordapp.com/icons/"+guild.id+"/"+guild.icon+".png?size=96"} alt=""/> : guild.name.slice(0,2).toUpperCase()}</span><span><b>{guild.name}</b><small>{guild.owner?c[11]:c[12]}</small></span><span className="guild-check">{selectedGuildId===guild.id?"✓":c[13]}</span>{guild.hasBot === false && <a className="invite-bot-button guild-invite-button" href="https://discord.com/oauth2/authorize?client_id=1573108009683517562&scope=bot%20applications.commands&permissions=0" target="_blank" rel="noopener noreferrer" onClick={event=>event.stopPropagation()}><Bot size={14}/><span>{({es:"Invitar",en:"Invite",fr:"Inviter",de:"Einladen",it:"Invita",pt:"Convidar"} as Record<string,string>)[language] || "Invitar"}</span><ArrowUpRight size={12}/></a>}</div>)}</div>}</>}</div><OwnerPremiumCard guildId={selectedGuildId} language={language}/></>;
}


function OwnerPremiumCard({ guildId, language }: { guildId: string; language: string }) {
  const [isOwner, setIsOwner] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const labels: Record<string, string[]> = {
    es: ["GESTIÓN EXCLUSIVA","Premium permanente","Concede o retira el acceso Premium permanente para el servidor seleccionado.","Activar Premium permanente","Retirar Premium permanente","Guardando…","Estado actualizado.","No se pudo actualizar. Inténtalo de nuevo."],
    en: ["OWNER CONTROLS","Permanent Premium","Grant or revoke permanent Premium for the selected server.","Enable permanent Premium","Revoke permanent Premium","Saving…","Status updated.","Could not update. Please try again."],
    fr: ["GESTION PROPRIÉTAIRE","Premium permanent","Accordez ou retirez le Premium permanent du serveur sélectionné.","Activer le Premium permanent","Retirer le Premium permanent","Enregistrement…","Statut mis à jour.","Échec de la mise à jour. Réessayez."],
    de: ["INHABERSTEUERUNG","Dauerhaftes Premium","Dauerhaftes Premium für den ausgewählten Server aktivieren oder entziehen.","Dauerhaftes Premium aktivieren","Dauerhaftes Premium entziehen","Wird gespeichert…","Status aktualisiert.","Aktualisierung fehlgeschlagen. Bitte erneut versuchen."],
    it: ["GESTIONE PROPRIETARIO","Premium permanente","Attiva o revoca il Premium permanente per il server selezionato.","Attiva Premium permanente","Revoca Premium permanente","Salvataggio…","Stato aggiornato.","Impossibile aggiornare. Riprova."],
    pt: ["GESTÃO DO PROPRIETÁRIO","Premium permanente","Concede ou remove o Premium permanente do servidor selecionado.","Ativar Premium permanente","Remover Premium permanente","A guardar…","Estado atualizado.","Não foi possível atualizar. Tenta novamente."]
  };
  const c = labels[language] ?? labels.es;
  useEffect(() => {
    let active = true;
    setIsOwner(false);
    setError("");
    if (!guildId) return () => { active = false; };
    setLoading(true);
    fetch("/api/owner/premium?guildId=" + encodeURIComponent(guildId), { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || c[7]);
        return data;
      })
      .then((data) => {
        if (!active || !data) return;
        setIsOwner(true);
        setEnabled(data.premiumPermanent === true);
      })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : c[7]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId]);
  const toggle = async () => {
    if (!guildId || saving) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/owner/premium", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guildId, enabled: !enabled })
      });
      if (!response.ok) throw new Error("save");
      const data = await response.json();
      setEnabled(data.status === "premium_permanent");
    } catch {
      setError(c[7]);
    } finally {
      setSaving(false);
    }
  };
  if (!guildId || (!isOwner && !loading && !error)) return null;
  return <section className="content-card settings-section" style={{ marginTop: 18 }}>
    <div className="card-heading"><div><div className="eyebrow">{c[0]}</div><h3>{c[1]}</h3><p>{c[2]}</p></div><Crown size={19}/></div>
    {loading ? <div className="empty-state">Cargando…</div> : isOwner ? <div className="setting-row"><div><b>{enabled ? "PREMIUM PERMANENTE ACTIVO" : "FREE"}</b><p>{enabled ? "Este servidor tiene acceso Premium sin fecha de caducidad." : "Este servidor utiliza el acceso gratuito."}</p></div><button className={enabled ? "secondary-button" : "primary-button"} onClick={toggle} disabled={saving}>{saving ? c[5] : enabled ? c[4] : c[3]}</button></div> : null}
    {error && <p className="form-error">{error}</p>}
  </section>;
}

function PremiumPage({language,guildId}:{language:string;guildId:string}) {
  const [trialLoading, setTrialLoading] = useState(false);
  const [trialMessage, setTrialMessage] = useState("");
  const [trialStarted, setTrialStarted] = useState(false);
  const [trialUsed, setTrialUsed] = useState(false);
  const [billingStatus, setBillingStatus] = useState("loading");
  const [billingExpiresAt, setBillingExpiresAt] = useState("");
  const [canCancel, setCanCancel] = useState(false);
  const [checkoutAvailable, setCheckoutAvailable] = useState(false);
  const [billingLoading, setBillingLoading] = useState("");
  const [billingMessage, setBillingMessage] = useState("");
  const [billingMessageError, setBillingMessageError] = useState(false);

  const trialCopy:Record<string,string[]> = {
    es:["Activar prueba gratuita de 3 días","Selecciona primero un servidor de Discord.","La prueba gratuita se ha activado durante 3 días.","No se pudo activar la prueba. Comprueba los permisos o si ya se utilizó.","Prueba ya utilizada"],
    en:["Start 3-day free trial","Select a Discord server first.","Your 3-day free trial is now active.","Could not start the trial. Check permissions or whether it was already used.","Trial already used"],
    fr:["Activer l’essai gratuit de 3 jours","Sélectionnez d’abord un serveur Discord.","Votre essai gratuit de 3 jours est activé.","Impossible d’activer l’essai. Vérifiez les autorisations ou son utilisation précédente.","Essai déjà utilisé"],
    de:["3-tägigen Gratiszeitraum starten","Wähle zuerst einen Discord-Server aus.","Dein 3-tägiger Gratiszeitraum ist jetzt aktiv.","Der Testzeitraum konnte nicht gestartet werden. Prüfe Berechtigungen oder vorherige Nutzung.","Testzeitraum bereits genutzt"],
    it:["Attiva la prova gratuita di 3 giorni","Seleziona prima un server Discord.","La prova gratuita di 3 giorni è attiva.","Impossibile attivare la prova. Controlla i permessi o se è già stata utilizzata.","Prova già utilizzata"],
    pt:["Ativar teste gratuito de 3 dias","Seleciona primeiro um servidor Discord.","O teste gratuito de 3 dias está ativo.","Não foi possível ativar o teste. Verifica as permissões ou se já foi utilizado.","Teste já utilizado"]
  };
  const trialLabels = trialCopy[language] ?? trialCopy.es;

  const billingCopy:Record<string,string[]> = {
    es:["Plan FREE","Prueba gratuita activa","Premium mensual activo","Premium anual activo","Premium permanente","Pagar 4,99 €/mes con PayPal","Pagar 49,99 €/año con PayPal","Cancelar suscripción","No se pudo completar la operación de PayPal.","La suscripción se ha cancelado.","PayPal está confirmando tu suscripción. Actualiza el estado en unos instantes.","Has vuelto de PayPal sin completar el pago.","Consultando Premium…","Próxima renovación / vencimiento:","Conectando con PayPal…","Los pagos de PayPal todavía no están configurados."],
    en:["FREE plan","Free trial active","Monthly Premium active","Yearly Premium active","Permanent Premium","Pay €4.99/month with PayPal","Pay €49.99/year with PayPal","Cancel subscription","The PayPal operation could not be completed.","The subscription has been cancelled.","PayPal is confirming your subscription. Refresh the status in a moment.","You returned from PayPal without completing payment.","Checking Premium…","Next renewal / expiry:","Connecting to PayPal…","PayPal payments are not configured yet."],
    fr:["Offre FREE","Essai gratuit actif","Premium mensuel actif","Premium annuel actif","Premium permanent","Payer 4,99 €/mois avec PayPal","Payer 49,99 €/an avec PayPal","Annuler l’abonnement","L’opération PayPal n’a pas abouti.","L’abonnement a été annulé.","PayPal confirme votre abonnement. Actualisez le statut dans un instant.","Vous êtes revenu de PayPal sans terminer le paiement.","Vérification de Premium…","Prochaine échéance :","Connexion à PayPal…","Les paiements PayPal ne sont pas encore configurés."],
    de:["FREE-Tarif","Kostenlose Testphase aktiv","Monatliches Premium aktiv","Jährliches Premium aktiv","Dauerhaftes Premium","4,99 €/Monat mit PayPal zahlen","49,99 €/Jahr mit PayPal zahlen","Abonnement kündigen","Der PayPal-Vorgang konnte nicht abgeschlossen werden.","Das Abonnement wurde gekündigt.","PayPal bestätigt dein Abonnement. Aktualisiere den Status in Kürze.","Du bist von PayPal zurückgekehrt, ohne die Zahlung abzuschließen.","Premium wird geprüft…","Nächste Verlängerung / Ablauf:","Verbindung mit PayPal…","PayPal-Zahlungen sind noch nicht konfiguriert."],
    it:["Piano FREE","Prova gratuita attiva","Premium mensile attivo","Premium annuale attivo","Premium permanente","Paga 4,99 €/mese con PayPal","Paga 49,99 €/anno con PayPal","Annulla abbonamento","Operazione PayPal non completata.","L’abbonamento è stato annullato.","PayPal sta confermando l’abbonamento. Aggiorna lo stato tra poco.","Sei tornato da PayPal senza completare il pagamento.","Verifica Premium…","Prossimo rinnovo / scadenza:","Connessione a PayPal…","I pagamenti PayPal non sono ancora configurati."],
    pt:["Plano FREE","Teste gratuito ativo","Premium mensal ativo","Premium anual ativo","Premium permanente","Pagar 4,99 €/mês com PayPal","Pagar 49,99 €/ano com PayPal","Cancelar subscrição","Não foi possível concluir a operação PayPal.","A subscrição foi cancelada.","O PayPal está a confirmar a subscrição. Atualiza o estado dentro de instantes.","Voltaste do PayPal sem concluir o pagamento.","A verificar Premium…","Próxima renovação / validade:","A ligar ao PayPal…","Os pagamentos PayPal ainda não estão configurados."]
  };
  const billingLabels = billingCopy[language] ?? billingCopy.es;
  const locale = ({es:"es-ES",en:"en-GB",fr:"fr-FR",de:"de-DE",it:"it-IT",pt:"pt-PT"} as Record<string,string>)[language] || "es-ES";

  useEffect(() => {
    setTrialStarted(false);
    setTrialMessage("");
    setBillingMessage("");
    setBillingMessageError(false);
    let active = true;
    if (!guildId) {
      setBillingStatus("free");
      setBillingExpiresAt("");
      setTrialUsed(false);
      setCanCancel(false);
      setCheckoutAvailable(false);
      return () => { active = false; };
    }
    setBillingStatus("loading");
    fetch("/api/premium/status?guildId=" + encodeURIComponent(guildId), { credentials:"same-origin" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || billingLabels[8]);
        if (active) {
          setBillingStatus(data.status || "free");
          setBillingExpiresAt(data.expiresAt || "");
          setTrialUsed(data.trialUsed === true);
          setCanCancel(data.cancelable === true);
          setCheckoutAvailable(data.checkoutAvailable === true);
        }
      })
      .catch((error) => {
        if (active) {
          setBillingStatus("free");
          setCheckoutAvailable(false);
          setBillingMessage(error instanceof Error ? error.message : billingLabels[8]);
          setBillingMessageError(true);
        }
      });
    return () => { active = false; };
  }, [guildId]);

  useEffect(() => {
    const result = new URLSearchParams(window.location.search).get("premium");
    if (result === "success") {
      setBillingMessage(billingLabels[10]);
      setBillingMessageError(false);
    } else if (result === "cancelled") {
      setBillingMessage(billingLabels[11]);
      setBillingMessageError(false);
    }
  }, [language]);

  const startTrial = async () => {
    if (!guildId || trialLoading || trialStarted || trialUsed) {
      if (!guildId) setTrialMessage(trialLabels[1]);
      return;
    }
    setTrialLoading(true);
    setTrialMessage("");
    try {
      const response = await fetch("/api/premium/trial", {
        method:"POST",
        credentials:"same-origin",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({guildId})
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || trialLabels[3]);
      setTrialStarted(true);
      setTrialUsed(true);
      setBillingStatus("trial");
      setBillingExpiresAt(data.expiresAt || "");
      setTrialMessage(trialLabels[2]);
    } catch (error) {
      setTrialMessage(error instanceof Error ? error.message : trialLabels[3]);
    } finally {
      setTrialLoading(false);
    }
  };

  const startCheckout = async (plan:"monthly"|"yearly") => {
    if (!guildId || billingLoading) return;
    setBillingLoading(plan);
    setBillingMessage("");
    setBillingMessageError(false);
    try {
      const response = await fetch("/api/premium/checkout", {
        method:"POST",
        credentials:"same-origin",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({guildId, plan})
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.approvalUrl) throw new Error(data.error || billingLabels[8]);
      window.location.assign(data.approvalUrl);
    } catch (error) {
      setBillingMessage(error instanceof Error ? error.message : billingLabels[8]);
      setBillingMessageError(true);
    } finally {
      setBillingLoading("");
    }
  };

  const cancelSubscription = async () => {
    if (!guildId || billingLoading) return;
    setBillingLoading("cancel");
    setBillingMessage("");
    setBillingMessageError(false);
    try {
      const response = await fetch("/api/premium/cancel", {
        method:"POST",
        credentials:"same-origin",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({guildId})
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || billingLabels[8]);
      setBillingStatus("free");
      setBillingExpiresAt("");
      setCanCancel(false);
      setBillingMessage(billingLabels[9]);
    } catch (error) {
      setBillingMessage(error instanceof Error ? error.message : billingLabels[8]);
      setBillingMessageError(true);
    } finally {
      setBillingLoading("");
    }
  };

  const statusIndex = billingStatus === "trial" ? 1 :
    billingStatus === "premium_monthly" ? 2 :
    billingStatus === "premium_yearly" ? 3 :
    billingStatus === "premium_permanent" ? 4 : 0;

  const copy:Record<string,string[]> = {
    es:["NEXUS BOT PREMIUM","Planes y ventajas","Descubre los 46 módulos, con funciones FREE y PREMIUM.","Empieza gratis","Funciones esenciales para gestionar tu comunidad.","Funciones FREE de los 46 módulos","Niveles, XP y rachas incluidos","Herramientas esenciales de seguridad","Más control para tu comunidad","También disponible por 49,99 € al año por servidor.","Acceso a las funciones PREMIUM de los 46 módulos","Funciones avanzadas y personalización","Prueba gratuita de 3 días","Suscripción recurrente con PayPal; podrás cancelarla desde esta página.","Ahorra un 16 % frente al pago mensual."],
    en:["NEXUS BOT PREMIUM","Plans and benefits","Explore all 46 modules, with FREE and PREMIUM features.","Start for free","Essential features to manage your community.","FREE features across all 46 modules","Levels, XP and streaks included","Essential security tools","More control for your community","Also available for €49.99 per year per server.","Access to PREMIUM features across all 46 modules","Advanced features and customization","3-day free trial","Recurring PayPal subscription; cancel it from this page.","Save 16% compared with monthly billing."],
    fr:["NEXUS BOT PREMIUM","Offres et avantages","Découvrez les 46 modules, avec des fonctions FREE et PREMIUM.","Commencez gratuitement","Les fonctions essentielles pour gérer votre communauté.","Fonctions FREE des 46 modules","Niveaux, XP et séries inclus","Outils de sécurité essentiels","Plus de contrôle pour votre communauté","Également disponible à 49,99 € par an et par serveur.","Accès aux fonctions PREMIUM des 46 modules","Fonctions avancées et personnalisation","Essai gratuit de 3 jours","Abonnement PayPal récurrent, annulable depuis cette page.","Économisez 16 % par rapport au paiement mensuel."],
    de:["NEXUS BOT PREMIUM","Tarife und Vorteile","Entdecke alle 46 Module mit FREE- und PREMIUM-Funktionen.","Kostenlos starten","Wichtige Funktionen zur Verwaltung deiner Community.","FREE-Funktionen in allen 46 Modulen","Level, XP und Serien inklusive","Wichtige Sicherheitstools","Mehr Kontrolle für deine Community","Auch für 49,99 € pro Jahr und Server erhältlich.","Zugriff auf PREMIUM-Funktionen in allen 46 Modulen","Erweiterte Funktionen und Anpassung","3 Tage kostenlos testen","Wiederkehrendes PayPal-Abonnement; auf dieser Seite kündbar.","Spare 16 % im Vergleich zur monatlichen Zahlung."],
    it:["NEXUS BOT PREMIUM","Piani e vantaggi","Scopri tutti i 46 moduli con funzioni FREE e PREMIUM.","Inizia gratis","Funzioni essenziali per gestire la tua community.","Funzioni FREE di tutti i 46 moduli","Livelli, XP e serie inclusi","Strumenti essenziali di sicurezza","Più controllo per la tua community","Disponibile anche a 49,99 € all'anno per server.","Accesso alle funzioni PREMIUM di tutti i 46 moduli","Funzioni avanzate e personalizzazione","Prova gratuita di 3 giorni","Abbonamento PayPal ricorrente, cancellabile da questa pagina.","Risparmia il 16% rispetto al pagamento mensile."],
    pt:["NEXUS BOT PREMIUM","Planos e vantagens","Descobre os 46 módulos, com funcionalidades FREE e PREMIUM.","Começa grátis","Funcionalidades essenciais para gerir a tua comunidade.","Funcionalidades FREE dos 46 módulos","Níveis, XP e sequências incluídos","Ferramentas essenciais de segurança","Mais controlo para a tua comunidade","Também disponível por 49,99 € por ano e por servidor.","Acesso às funcionalidades PREMIUM dos 46 módulos","Funcionalidades avançadas e personalização","Teste gratuito de 3 dias","Subscrição PayPal recorrente, cancelável nesta página.","Poupa 16% em comparação com o pagamento mensal."]
  };
  const c=copy[language]??copy.es;
  return <><PageHeading eyebrow={c[0]} title={c[1]} description={c[2]}/><div className="premium-plans"><section className="content-card plan-card"><span className="plan-kicker">FREE</span><h2>{c[3]}</h2><div className="plan-price">0 €</div><p>{c[4]}</p><ul><li>{c[5]}</li><li>{c[6]}</li><li>{c[7]}</li></ul></section><section className="content-card plan-card featured"><span className="plan-kicker">NEXUS BOT PREMIUM</span><h2>{c[8]}</h2><div className="plan-price">4,99 € <small>/ {language==="en"?"month":language==="fr"?"mois":language==="de"?"Monat":language==="it"?"mese":language==="pt"?"mês":"mes"}</small></div><div className="plan-price plan-price-annual">49,99 € <small>/ {language==="en"?"year":language==="fr"?"an":language==="de"?"Jahr":language==="it"?"anno":language==="pt"?"ano":"año"}</small></div><span className="plan-note">{c[14]}</span><span className="plan-note">{language==="en"?"Each server requires its own subscription.":language==="fr"?"Chaque serveur nécessite son propre abonnement.":language==="de"?"Jeder Server benötigt ein eigenes Abonnement.":language==="it"?"Ogni server richiede un abbonamento separato.":language==="pt"?"Cada servidor precisa da sua própria subscrição.":"Cada servidor necesita su propia suscripción."}</span><p>{c[9]}</p><ul><li>{c[10]}</li><li>{c[11]}</li><li>{c[12]}</li></ul><span className="plan-note">{c[13]}</span><p className="plan-note">{billingStatus === "loading" ? billingLabels[12] : billingLabels[statusIndex]}</p>{billingExpiresAt && <p className="plan-note">{billingLabels[13]} {new Date(billingExpiresAt).toLocaleString(locale)}</p>}{billingStatus === "free" && !trialUsed && <button className="primary-button" type="button" onClick={startTrial} disabled={trialLoading || !guildId}>{trialLoading ? (language==="en"?"Activating…":"Activando…") : trialLabels[0]}</button>}{(billingStatus === "free" || billingStatus === "trial") && <div className="premium-checkout-actions"><button className="primary-button" type="button" onClick={() => startCheckout("monthly")} disabled={!guildId || !checkoutAvailable || Boolean(billingLoading)}>{billingLoading === "monthly" ? billingLabels[14] : billingLabels[5]}</button><button className="primary-button" type="button" onClick={() => startCheckout("yearly")} disabled={!guildId || !checkoutAvailable || Boolean(billingLoading)}>{billingLoading === "yearly" ? billingLabels[14] : billingLabels[6]}</button></div>}{!checkoutAvailable && (billingStatus === "free" || billingStatus === "trial") && <p className="plan-note">{billingLabels[15]}</p>}{canCancel && <button className="secondary-button" type="button" onClick={cancelSubscription} disabled={Boolean(billingLoading)}>{billingLoading === "cancel" ? billingLabels[14] : billingLabels[7]}</button>}{!guildId && <p className="plan-note">{trialLabels[1]}</p>}{trialMessage && <p className={trialStarted ? "form-success" : "form-error"} role="status">{trialMessage}</p>}{billingMessage && <p className={billingMessageError ? "form-error" : "form-success"} role="status">{billingMessage}</p>}</section></div></>;
}


function UsersPreviewPage({language}:{language:string}) {
  const copy:Record<string,string[]> = {
    es:["GESTIÓN DE LA COMUNIDAD","Usuarios","Consulta el directorio, los roles y la actividad de los miembros de tu servidor.","VISTA DE DISEÑO · SIN CONEXIÓN AL BOT","Miembros totales","Nuevos miembros","Miembros activos","Miembros pendientes","Directorio de miembros","Busca y consulta los perfiles de los miembros del servidor.","Roles y permisos","Organiza los miembros según sus roles y permisos.","Actividad reciente","Revisa incorporaciones, salidas y cambios de roles.","Altas y bajas","Controla la evolución de los miembros de tu comunidad.","Todavía no hay miembros para mostrar","Los datos aparecerán aquí cuando NEXUS BOT esté conectado al servidor.","Configuración pendiente de conexión","Las herramientas de gestión se habilitarán al establecer la conexión segura con NEXUS BOT.","Sin datos","Buscar miembros","Nombre o ID de Discord"],
    en:["COMMUNITY MANAGEMENT","Users","View your server member directory, roles and activity.","DESIGN PREVIEW · BOT NOT CONNECTED","Total members","New members","Active members","Pending members","Member directory","Search and view member profiles on your server.","Roles and permissions","Organize members by their roles and permissions.","Recent activity","Review joins, leaves and role changes.","Joins and leaves","Track changes in your community membership.","No members to display yet","Member data will appear here once NEXUS BOT is connected to the server.","Configuration awaiting connection","Management tools will be enabled once the secure NEXUS BOT connection is established.","No data","Search members","Discord name or ID"],
    fr:["GESTION DE LA COMMUNAUTÉ","Utilisateurs","Consultez l’annuaire, les rôles et l’activité des membres de votre serveur.","APERÇU DU DESIGN · BOT NON CONNECTÉ","Membres au total","Nouveaux membres","Membres actifs","Membres en attente","Annuaire des membres","Recherchez et consultez les profils des membres du serveur.","Rôles et autorisations","Organisez les membres selon leurs rôles et autorisations.","Activité récente","Consultez les arrivées, départs et changements de rôles.","Arrivées et départs","Suivez l’évolution du nombre de membres de votre communauté.","Aucun membre à afficher","Les données apparaîtront lorsque NEXUS BOT sera connecté au serveur.","Configuration en attente de connexion","Les outils seront activés après la connexion sécurisée à NEXUS BOT.","Aucune donnée","Rechercher des membres","Nom ou identifiant Discord"],
    de:["COMMUNITY-VERWALTUNG","Benutzer","Sieh dir Mitgliederverzeichnis, Rollen und Aktivitäten deines Servers an.","DESIGNVORSCHAU · BOT NICHT VERBUNDEN","Mitglieder gesamt","Neue Mitglieder","Aktive Mitglieder","Ausstehende Mitglieder","Mitgliederverzeichnis","Suche Mitglieder und zeige ihre Serverprofile an.","Rollen und Berechtigungen","Organisiere Mitglieder nach Rollen und Berechtigungen.","Letzte Aktivitäten","Sieh dir Beitritte, Austritte und Rollenänderungen an.","Beitritte und Austritte","Verfolge die Entwicklung deiner Community-Mitglieder.","Noch keine Mitglieder vorhanden","Mitgliederdaten erscheinen, sobald NEXUS BOT mit dem Server verbunden ist.","Konfiguration wartet auf Verbindung","Die Verwaltungstools werden nach der sicheren Verbindung mit NEXUS BOT aktiviert.","Keine Daten","Mitglieder suchen","Discord-Name oder ID"],
    it:["GESTIONE DELLA COMMUNITY","Utenti","Consulta la directory, i ruoli e l’attività dei membri del tuo server.","ANTEPRIMA DESIGN · BOT NON COLLEGATO","Membri totali","Nuovi membri","Membri attivi","Membri in attesa","Directory membri","Cerca e consulta i profili dei membri del server.","Ruoli e permessi","Organizza i membri in base ai ruoli e ai permessi.","Attività recente","Controlla ingressi, uscite e modifiche ai ruoli.","Ingressi e uscite","Monitora l’evoluzione dei membri della community.","Nessun membro da mostrare","I dati appariranno quando NEXUS BOT sarà collegato al server.","Configurazione in attesa di connessione","Gli strumenti saranno attivati dopo la connessione sicura a NEXUS BOT.","Nessun dato","Cerca membri","Nome o ID Discord"],
    pt:["GESTÃO DA COMUNIDADE","Utilizadores","Consulta o diretório, os cargos e a atividade dos membros do teu servidor.","PRÉ-VISUALIZAÇÃO · BOT NÃO LIGADO","Total de membros","Novos membros","Membros ativos","Membros pendentes","Diretório de membros","Pesquisa e consulta os perfis dos membros do servidor.","Cargos e permissões","Organiza os membros pelos seus cargos e permissões.","Atividade recente","Consulta entradas, saídas e alterações de cargos.","Entradas e saídas","Acompanha a evolução dos membros da tua comunidade.","Ainda não há membros para mostrar","Os dados aparecerão quando o NEXUS BOT estiver ligado ao servidor.","Configuração à espera de ligação","As ferramentas serão ativadas após a ligação segura ao NEXUS BOT.","Sem dados","Pesquisar membros","Nome ou ID do Discord"]
  };
  const c=copy[language]??copy.es;
  const cards=[{icon:<Users size={18}/>,title:c[8],desc:c[9]},{icon:<ShieldCheck size={18}/>,title:c[10],desc:c[11]},{icon:<Activity size={18}/>,title:c[12],desc:c[13]},{icon:<ArrowUpRight size={18}/>,title:c[14],desc:c[15]}];
  return <><PageHeading eyebrow={c[0]} title={c[1]} description={c[2]}/><div className="users-preview">
    <div className="users-preview-banner"><div className="users-preview-banner-icon"><Users size={22}/></div><div><b>{c[3]}</b><p>{c[17]}</p></div><span className="users-preview-status">{language==="es"?"PREPARADO":language==="fr"?"EN PRÉPARATION":language==="de"?"VORBEREITET":language==="it"?"PRONTO":language==="pt"?"PREPARADO":"READY"}</span></div>
    <div className="stat-grid users-stat-grid">{[c[4],c[5],c[6],c[7]].map((label,i)=><article className="stat-card users-stat-card" key={label}><div className={`stat-icon ${["blue","violet","cyan","green"][i]}`}>{[<Users size={17}/>,<ArrowUpRight size={17}/>,<Activity size={17}/>,<ShieldCheck size={17}/>][i]}</div><span className="stat-label">{label}</span><div className="users-stat-placeholder">—</div><small>{c[18]}</small></article>)}</div>
    <div className="users-feature-grid">{cards.map((item)=><article className="content-card users-feature" key={item.title}><div className="users-feature-top"><span>{item.icon}</span><LockKeyhole size={14}/></div><h3>{item.title}</h3><p>{item.desc}</p><small>{c[18]}</small></article>)}</div>
    <section className="content-card users-directory"><div className="card-heading"><div><h3>{c[8]}</h3><p>{c[9]}</p></div><Users size={18}/></div><div className="users-search-placeholder"><Search size={15}/><span>{c[20]}</span><LockKeyhole size={13}/></div><div className="users-empty"><Users size={27}/><b>{c[16]}</b><span>{c[17]}</span><small>{c[19]}</small></div></section>
  </div></>;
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
  {q:"¿Cuánto cuesta NEXUS BOT PREMIUM?",a:"Los precios previstos son 4,99 € al mes o 49,99 € al año por servidor. Cada servidor necesita su propia suscripción. La contratación y los pagos se habilitarán cuando se conecte el sistema de suscripciones."},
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

function WebAnalyticsPage({language}:{language:string}) {
  const [data,setData]=useState<any>(null),[loading,setLoading]=useState(true),[error,setError]=useState(""),[days,setDays]=useState(30);
  const en=language==="en";
  useEffect(()=>{let active=true;setLoading(true);setError("");
    fetch(`/api/owner/web-analytics?days=${days}`,{credentials:"same-origin",cache:"no-store"})
      .then(async response=>{const body=await response.json().catch(()=>({}));if(!response.ok)throw new Error(body.error||"No se pudieron cargar las estadísticas.");return body;})
      .then(body=>{if(active)setData(body);}).catch(reason=>{if(active)setError(reason.message||"Error de conexión.");})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[days]);
  const number=(value:number)=>new Intl.NumberFormat(en?"en-US":"es-ES").format(value||0);
  const trend=data?.trend||[],maxViews=Math.max(1,...trend.map((item:any)=>Number(item.views)||0));
  const points=trend.map((item:any,index:number)=>`${trend.length<2?50:index*100/(trend.length-1)},${92-(Number(item.views)||0)*82/maxViews}`).join(" ");
  const ranges=[{value:1,label:en?"Today":"Hoy"},{value:7,label:en?"7 days":"7 días"},{value:30,label:en?"30 days":"30 días"},{value:365,label:en?"12 months":"12 meses"}];
  return <section className="page-section">
    <div className="page-heading"><div><span className="eyebrow">PRIVATE · OWNER ONLY</span><h1>NEXUS WEB ANALYTICS</h1><p>{en?"Website traffic and audience overview.":"Estadísticas de visitas y actividad de la web."}</p></div></div>
    <div className="news-filter-buttons analytics-range" role="group" aria-label={en?"Date range":"Periodo"}>{ranges.map(item=><button key={item.value} className={days===item.value?"active":""} onClick={()=>setDays(item.value)}>{item.label}</button>)}</div>
    <div className="analytics-export"><button className="secondary-button" onClick={()=>{window.location.href=`/api/owner/web-analytics?days=${days}&format=csv`;}}>{en?"Export CSV":"Exportar CSV"}</button></div>
    {loading?<div className="empty-state">{en?"Loading analytics…":"Cargando estadísticas…"}</div>:error?<div className="empty-state">{error}</div>:data?.configured===false?
      <div className="empty-state"><b>{en?"Database setup required":"Falta configurar la base de datos"}</b><span>{en?"Bind the Cloudflare D1 database as NEXUS_ANALYTICS.":"Vincula la base de datos D1 de Cloudflare con el nombre NEXUS_ANALYTICS."}</span></div>:
      <>
      <div className="stats-grid">
        <article className="stat-card"><span>{en?"Total page views":"Visitas totales"}</span><strong>{number(data?.totals?.pageViews)}</strong></article>
        <article className="stat-card"><span>{en?"Views in selected period":"Visitas del periodo"}</span><strong>{number(data?.totals?.periodViews)}</strong></article>
        <article className="stat-card"><span>{en?"Unique visitors · period":"Visitantes únicos · periodo"}</span><strong>{number(data?.totals?.periodVisitors)}</strong></article>
        <article className="stat-card"><span>{en?"Today's page views":"Visitas de hoy"}</span><strong>{number(data?.totals?.today)}</strong></article>
      </div>
      <div className="stats-grid">
        <article className="stat-card"><span>{en?"Page views vs previous period":"Visitas frente al periodo anterior"}</span><strong>{data?.comparison?.viewsChangePercent===null||data?.comparison?.viewsChangePercent===undefined?"—":`${data.comparison.viewsChangePercent>0?"+":""}${number(data.comparison.viewsChangePercent)}%`}</strong><small>{en?`${number(data?.comparison?.previousViews)} views in previous period`:`${number(data?.comparison?.previousViews)} visitas en el periodo anterior`}</small></article>
        <article className="stat-card"><span>{en?"Unique visitors vs previous period":"Visitantes únicos frente al periodo anterior"}</span><strong>{data?.comparison?.visitorsChangePercent===null||data?.comparison?.visitorsChangePercent===undefined?"—":`${data.comparison.visitorsChangePercent>0?"+":""}${number(data.comparison.visitorsChangePercent)}%`}</strong><small>{en?`${number(data?.comparison?.previousVisitors)} visitors in previous period`:`${number(data?.comparison?.previousVisitors)} visitantes en el periodo anterior`}</small></article>
      </div>
      <div className="panel-card"><p>{en?"Change compares the selected range with the immediately preceding range of the same length. A dash means there is no previous-period data to calculate a percentage.":"La variación compara el periodo seleccionado con el periodo inmediatamente anterior de la misma duración. Un guion indica que no hay datos anteriores para calcular el porcentaje."}</p></div>
      <div className="panel-card"><h2>{en?"Traffic trend":"Evolución del tráfico"}</h2>{trend.length?<><div style={{width:"100%",overflow:"hidden"}}><svg viewBox="0 0 100 100" role="img" aria-label={en?"Daily page views chart":"Gráfica diaria de visitas"} style={{width:"100%",height:"190px",overflow:"visible"}}><polyline points={points} fill="none" stroke="#38bdf8" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round"/>{trend.map((item:any,index:number)=><circle key={item.date} cx={trend.length<2?50:index*100/(trend.length-1)} cy={92-(Number(item.views)||0)*82/maxViews} r="1.8" fill="#8b5cf6"><title>{item.date}: {number(item.views)} {en?"views":"visitas"}</title></circle>)}</svg></div><p>{trend[0].date} — {trend[trend.length-1].date}</p></>:<p>{en?"No activity yet.":"Todavía no hay actividad."}</p>}</div>
      <div className="panel-card"><h2>{en?"Top pages":"Páginas más visitadas"}</h2>{(data?.pages||[]).length?data.pages.map((item:any)=><p key={item.path}>{item.path} · {number(item.views)}</p>):<p>{en?"No visits recorded yet.":"Todavía no hay visitas registradas."}</p>}</div>
      <div className="stats-grid">
        <article className="panel-card"><h2>{en?"Countries":"Países"}</h2>{(data?.countries||[]).length?data.countries.map((item:any)=><p key={item.country}>{item.country} · {number(item.views)}</p>):<p>—</p>}</article>
        <article className="panel-card"><h2>{en?"Traffic sources":"Fuentes de tráfico"}</h2>{(data?.referrers||[]).length?data.referrers.map((item:any)=><p key={item.source}>{item.source} · {number(item.views)}</p>):<p>—</p>}</article>
        <article className="panel-card"><h2>{en?"Devices":"Dispositivos"}</h2>{(data?.devices||[]).length?data.devices.map((item:any)=><p key={item.device}>{item.device} · {number(item.views)}</p>):<p>—</p>}</article>
      </div>
      </>
    }
  </section>;
}