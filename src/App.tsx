import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Activity, Bell, Bot, ChevronDown, ChevronRight, CircleHelp, Command,
  Crown, Gauge, LayoutDashboard, LifeBuoy, Search, Settings2,
  ShieldCheck, Users, X, Menu, ArrowUpRight, LockKeyhole, Server,
} from "lucide-react";
import { categories, modules, type NexusModule } from "./data/modules";
import { localizeCategory, localizeModules } from "./data/moduleTranslations";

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
  const [selectedGuildId, setSelectedGuildId] = useState("");
  const [guildsLoading, setGuildsLoading] = useState(false);
  const [language, setLanguage] = useState(() => { const saved = window.localStorage.getItem("nexus-control-language"); return saved && ["es","en","fr","de","it","pt"].includes(saved) ? saved : "es"; });
  const t = (key: string) => interfaceText[language]?.[key] ?? interfaceText.es[key] ?? key;
  useEffect(() => { window.localStorage.setItem("nexus-control-language", language); }, [language]);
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
        setSelectedGuildId((current) => available.some((guild: { id: string }) => guild.id === current) ? current : "");
      })
      .catch(() => { if (active) setGuilds([]); })
      .finally(() => { if (active) setGuildsLoading(false); });
    return () => { active = false; };
  }, [authUser]);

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
          <div className="brand-mark"><Bot size={23} strokeWidth={2.2} /></div>
          <div><div className="brand-name">NEXUS<span> CONTROL</span></div><div className="brand-caption">COMMAND CENTER</div></div>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Cerrar"><X size={18}/></button>
        </div>
        <div className="workspace-label">{t("workspace")}</div>
        <div className="server-switch">
          <div className="server-avatar">{guilds.find((guild) => guild.id === selectedGuildId)?.name.slice(0, 1).toUpperCase() || "N"}</div>
          <div className="server-info"><select className="server-select" aria-label="Seleccionar servidor de Discord" value={selectedGuildId} onChange={(event) => setSelectedGuildId(event.target.value)} disabled={!authUser || guildsLoading || guilds.length === 0}><option value="">{!authUser ? t("connect") : guildsLoading ? t("loading") : guilds.length ? t("choose") : t("none")}</option>{guilds.map((guild) => <option key={guild.id} value={guild.id}>{guild.name}</option>)}</select><span>{selectedGuildId ? t("selected") : authUser ? `${guilds.length} ${t("manageable")}` : t("connectStart")}</span></div>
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
          <div className="profile-row"><div className="profile-avatar">{authUser ? (authUser.globalName || authUser.username).slice(0, 1).toUpperCase() : "?"}</div><div className="profile-text"><strong>{authUser ? (authUser.globalName || authUser.username) : "Sesión no iniciada"}</strong><span>{authUser ? "Cuenta Discord conectada" : "Conecta tu cuenta Discord"}</span></div><button className="icon-button" aria-label="Preguntas frecuentes" onClick={() => { setView("faq"); setSelected(null); }}><CircleHelp size={17}/></button></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Abrir menú"><Menu size={20}/></button>
          <div className="breadcrumb">NEXUS CONTROL <ChevronRight size={14}/><span>{selected ? selected.name : nav.find(n => n.id === view)?.label ?? "Módulos"}</span></div>
          <div className="top-actions"><span className="environment"><i/> {authUser ? t("discordConnected") : t("preview")}</span><button className="icon-button notification-button" aria-label="Notificaciones"><Bell size={18}/></button>{authUser ? <span className="discord-user">{authUser.globalName || authUser.username}</span> : <button className="discord-login-button" onClick={startDiscordLogin}><span className="discord-mark">◉</span> {t("connectButton")}</button>}</div>
        </header>

        <div className="page-content">
          {selected ? (
            <ModuleDetail module={selected} onBack={openModules}/>
          ) : view === "overview" ? (
            <Overview onModules={openModules} onServers={() => setView("servers")} authUser={authUser} guildCount={guilds.length}/>
          ) : view === "servers" ? (
            <ServersPage guilds={guilds} selectedGuildId={selectedGuildId} onSelect={setSelectedGuildId} loading={guildsLoading} connected={!!authUser} onConnect={startDiscordLogin}/>
          ) : view === "modules" ? (
            <ModulesPage items={filteredModules} query={query} setQuery={setQuery} category={category} setCategory={setCategory} onSelect={setSelected} language={language}/>
          ) : view === "premium" ? (
            <PremiumPage/>
          ) : view === "moderation" ? (
            <ComingSoonPage title="Moderación" description="El centro de moderación del servidor se integrará con las herramientas de NEXUS BOT." icon={<ShieldCheck size={22}/>}/>
          ) : view === "users" ? (
            <ComingSoonPage title="Usuarios" description="Consulta y gestiona la actividad de los miembros cuando conectemos los datos del bot." icon={<Users size={22}/>}/>
          ) : view === "faq" ? (
            <FaqPage query={faqQuery} setQuery={setFaqQuery} openFaq={openFaq} setOpenFaq={setOpenFaq} language={language}/>
          ) : view === "support" ? (
            <SupportPage/>
          ) : (
            <SettingsPage authUser={authUser} language={language} setLanguage={setLanguage}/>
          )}
          <footer className="footer"><span>© 2026 NEXUS CONTROL</span><span>Construido para comunidades. <b>Hecho con propósito.</b></span><span>v0.1.0 · Vista previa</span></footer>
        </div>
      </main>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function Overview({ onModules, onServers, authUser, guildCount }: { onModules: () => void; onServers: () => void; authUser: { username: string; globalName?: string | null } | null; guildCount: number }) {
  return <>
    <div className="legacy-welcome"><div className="legacy-welcome-copy"><span className="eyebrow">CENTRO DE CONTROL</span><h1>Bienvenido a <span>NEXUS CONTROL</span></h1><p>{authUser ? `Hola, ${authUser.globalName || authUser.username}. Gestiona tus comunidades desde un solo lugar.` : "Conecta tu cuenta de Discord y administra todas tus comunidades desde un solo lugar."}</p><button className="primary-button" onClick={onModules}>Gestionar módulos <ArrowUpRight size={16}/></button></div><div className="legacy-welcome-orb"><div className="legacy-orb-core"><Bot size={48}/><b>NEXUS</b></div><span className="legacy-orbit-dot one"/><span className="legacy-orbit-dot two"/></div></div>
    <div className="section-heading"><div><h2>Resumen general</h2><p>Estado actual de tu espacio de trabajo · Últimos 30 días</p></div><span className="preview-pill"><i/> PREPARADO PARA CONECTAR</span></div>
    <div className="stat-grid">
      <StatCard icon={<Server size={19}/>} label="Servidores" value={String(guildCount)} note={authUser ? "Comunidades administrables" : "Conecta Discord"} tone="blue"/>
      <StatCard icon={<Command size={19}/>} label="Módulos disponibles" value="46" note="Catálogo completo" tone="violet"/>
      <StatCard icon={<ShieldCheck size={19}/>} label="Estado de la API" value="—" note="Comprobación pendiente" tone="cyan"/>
      <StatCard icon={<Crown size={19}/>} label="Suscripción" value="FREE" note="Consulta los planes Premium" tone="green"/>
    </div>
    <div className="lower-grid"><section className="content-card"><div className="card-heading"><div><h3>Empieza por aquí</h3><p>Completa estos pasos para poner en marcha tu panel.</p></div><span className="step-count">0/3</span></div><div className="setup-list"><SetupStep number="01" title="Conecta tu cuenta de Discord" description="Inicia sesión de forma segura con Discord OAuth2."/><SetupStep number="02" title="Selecciona tu servidor" description="Elige un servidor donde tengas permisos de administración."/><SetupStep number="03" title="Configura tus módulos" description="Personaliza cada herramienta según tu comunidad."/></div></section><section className="content-card quick-card"><div className="card-heading"><div><h3>Acceso rápido</h3><p>Atajos a las herramientas principales.</p></div><div className="quick-icon"><Gauge size={18}/></div></div><button className="quick-link" onClick={onModules}><span className="quick-link-icon"><Command size={17}/></span><span><b>Gestionar módulos</b><small>Explora las 46 herramientas</small></span><ChevronRight size={17}/></button><button className="quick-link" onClick={onServers}><span className="quick-link-icon"><Server size={17}/></span><span><b>Mis servidores de Discord</b><small>Selecciona la comunidad que quieres gestionar</small></span><ChevronRight size={17}/></button><div className="quick-link disabled"><span className="quick-link-icon"><LockKeyhole size={17}/></span><span><b>Permisos y roles</b><small>Disponible al conectar Discord</small></span><LockKeyhole size={14}/></div><div className="quick-link disabled"><span className="quick-link-icon"><Settings2 size={17}/></span><span><b>Ajustes del servidor</b><small>Disponible al seleccionar servidor</small></span><LockKeyhole size={14}/></div></section></div>
  </>;
}

function StatCard({ icon, label, value, note, tone }: { icon: ReactNode; label: string; value: string; note: string; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;
}
function SetupStep({ number, title, description }: { number: string; title: string; description: string }) {
  return <div className="setup-step"><div className="step-number">{number}</div><div><b>{title}</b><p>{description}</p></div><div className="step-status">Pendiente</div></div>;
}

function ModulesPage({ items, query, setQuery, category, setCategory, onSelect, language }: { items: NexusModule[]; query: string; setQuery: (v: string) => void; category: string; setCategory: (v: string) => void; onSelect: (v: NexusModule) => void; language: string }) {
  return <><PageHeading eyebrow="CENTRO DE HERRAMIENTAS" title="Módulos" description="Todas las herramientas de NEXUS BOT, organizadas para que configures tu comunidad a tu manera." action={<span className="module-total"><b>46</b> módulos</span>}/><div className="module-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar un módulo..."/>{query && <button onClick={() => setQuery("")} aria-label="Limpiar"><X size={15}/></button>}</div><div className="filter-row">{categories.map(item => <button key={item} className={category === item ? "filter-chip selected" : "filter-chip"} onClick={() => setCategory(item)}>{localizeCategory(item, language as "es" | "en" | "fr" | "de" | "it" | "pt")}</button>)}</div></div><div className="module-grid">{items.map(item => <button className="module-card" key={item.id} onClick={() => onSelect(item)}><div className="module-card-top"><div className="module-symbol"><ModuleGlyph id={item.id}/></div>{item.premium && <span className="premium-tag"><Crown size={11}/> PREMIUM</span>}</div><h3>{item.name}</h3><p>{item.description}</p><div className="module-card-bottom"><span>{localizeCategory(item.category, language as "es" | "en" | "fr" | "de" | "it" | "pt")}</span><span className="module-open">Configurar <ChevronRight size={14}/></span></div></button>)}</div>{items.length === 0 && <div className="empty-state"><Search size={24}/><b>No encontramos módulos</b><span>Prueba con otro término o categoría.</span></div>}</>;
}

function ModuleGlyph({ id }: { id: string }) {
  const symbols: Record<string, string> = { logros: "🏆", comunidad: "👥", moderacion: "🛡️", niveles: "📈", bump: "🚀", votos: "🗳️", economia: "🪙", sorteos: "🎁", verificacion: "🔐", traduccion: "🌐", tickets: "🎫", musica: "🎵", onboarding: "👋", alianzas: "🤝" };
  return <span aria-hidden="true">{symbols[id] ?? "✦"}</span>;
}

function ModuleDetail({ module, onBack }: { module: NexusModule; onBack: () => void }) {
  const [enabled, setEnabled] = useState(false);
  return <><button className="back-link" onClick={onBack}>‹ Volver a módulos</button><PageHeading eyebrow={`CONFIGURACIÓN · ${module.category.toUpperCase()}`} title={module.name} description={module.description}/><div className="detail-layout"><section className="content-card detail-main"><div className="detail-title-row"><div><h3>Estado del módulo</h3><p>Activa o desactiva esta herramienta en el servidor seleccionado.</p></div><button className={`toggle ${enabled ? "toggle-on" : ""}`} onClick={() => setEnabled(!enabled)} aria-label="Activar módulo"><span/></button></div><div className="notice-box"><LockKeyhole size={18}/><div><b>Vista previa de configuración</b><p>Los cambios todavía no se guardan ni se envían a NEXUS BOT. Primero conectaremos Discord y la API segura.</p></div></div><div className="coming-settings"><h3>Opciones específicas</h3><p>Este módulo tendrá sus propios ajustes, permisos, canales y automatizaciones. Los campos se implementarán según las funciones reales del módulo.</p><div className="placeholder-row"><span>Configuración avanzada</span><span>Próximamente</span></div></div></section><aside className="content-card detail-side"><div className="module-symbol large"><ModuleGlyph id={module.id}/></div><h3>{module.name}</h3><p>{module.description}</p><div className="detail-meta"><span>Categoría</span><b>{module.category}</b></div><div className="detail-meta"><span>Plan</span><b>{module.premium ? "Premium previsto" : "Por definir"}</b></div><div className="detail-meta"><span>Guardado</span><b className="not-saved">No conectado</b></div></aside></div></>;
}
function SettingsPage({ authUser, language, setLanguage }: { authUser: { username: string; globalName?: string | null } | null; language: string; setLanguage: (v: string) => void }) {
  return <><PageHeading eyebrow="PREFERENCIAS" title="Configuración" description="Ajustes generales de NEXUS CONTROL y preferencias de tu espacio de trabajo."/><div className="settings-grid"><section className="content-card"><div className="card-heading"><div><h3>Cuenta y acceso</h3><p>Tu identidad y permisos en el panel.</p></div><LockKeyhole size={18}/></div><div className="setting-row"><div><b>Cuenta de Discord</b><p>{authUser ? `Sesión iniciada como ${authUser.globalName || authUser.username}.` : "Inicia sesión para administrar tus servidores."}</p></div><span className="soft-status">{authUser ? "Conectada" : "No conectada"}</span></div><div className="setting-row language-setting"><div><b>Idioma del panel</b><p>{({ es: "Idioma del panel", en: "Dashboard language", fr: "Langue du panneau", de: "Sprache des Panels", it: "Lingua del pannello", pt: "Idioma do painel" } as Record<string, string>)[language] ?? "Idioma del panel"} · Español, English, Français, Deutsch, Italiano, Português.</p></div><select value={language} onChange={(event) => setLanguage(event.target.value)}><option value="es">Español</option><option value="en">English</option><option value="fr">Français</option><option value="de">Deutsch</option><option value="it">Italiano</option><option value="pt">Português</option></select></div></section><section className="content-card"><div className="card-heading"><div><h3>Estado del proyecto</h3><p>Componentes que se conectarán en las siguientes etapas.</p></div><Activity size={18}/></div><div className="setting-row"><div><b>Autenticación Discord</b><p>Inicio de sesión OAuth2 y sesión protegida mediante Cloudflare KV.</p></div><span className="soft-status">Implementada</span></div><div className="setting-row"><div><b>API de NEXUS BOT</b><p>Comunicación segura entre panel y bot.</p></div><span className="soft-status">Pendiente</span></div><div className="setting-row"><div><b>Persistencia</b><p>Configuración y preferencias del panel.</p></div><span className="soft-status">Por definir</span></div></section></div></>;
}
export default App;

function ServersPage({ guilds, selectedGuildId, onSelect, loading, connected, onConnect }: { guilds: {id:string;name:string;icon:string|null;owner:boolean}[]; selectedGuildId:string; onSelect:(v:string)=>void; loading:boolean; connected:boolean; onConnect:()=>void }) {
  return <><PageHeading eyebrow="GENERAL" title="Mis servidores" description="Consulta y selecciona los servidores de Discord que puedes administrar."/><div className="legacy-server-panel content-card"><div className="card-heading"><div><h3>Tus comunidades</h3><p>Selecciona el servidor en el que quieres trabajar.</p></div><span className="soft-status">{guilds.length} disponibles</span></div>{!connected ? <div className="empty-state"><Server size={28}/><b>Conecta tu cuenta de Discord</b><span>Necesitamos tu autorización para consultar tus servidores.</span><button className="primary-button" onClick={onConnect}>Conectar con Discord <ArrowUpRight size={15}/></button></div> : loading ? <div className="empty-state">Cargando servidores…</div> : guilds.length === 0 ? <div className="empty-state">No hay servidores administrables disponibles.</div> : <div className="guild-grid">{guilds.map(guild=><button key={guild.id} className={selectedGuildId===guild.id?"guild-card selected":"guild-card"} onClick={()=>onSelect(guild.id)}><span className="guild-avatar">{guild.icon ? <img src={"https://cdn.discordapp.com/icons/"+guild.id+"/"+guild.icon+".png?size=96"} alt=""/> : guild.name.slice(0,2).toUpperCase()}</span><span><b>{guild.name}</b><small>{guild.owner?"Propietario":"Administrador"}</small></span><span className="guild-check">{selectedGuildId===guild.id?"✓":"Seleccionar"}</span></button>)}</div>}</div></>;
}

function PremiumPage() {
  return <><PageHeading eyebrow="NEXUS BOT PREMIUM" title="Planes y ventajas" description="Descubre las opciones Premium para ampliar las herramientas de tu comunidad."/><div className="premium-plans"><section className="content-card plan-card"><span className="plan-kicker">FREE</span><h2>Empieza gratis</h2><div className="plan-price">0 €</div><p>Funciones esenciales para gestionar tu comunidad.</p><ul><li>23 módulos gratuitos previstos</li><li>Niveles, XP y rachas incluidos</li><li>Herramientas esenciales de seguridad</li></ul></section><section className="content-card plan-card featured"><span className="plan-kicker">NEXUS BOT PREMIUM</span><h2>Más control para tu comunidad</h2><div className="plan-price">4,99 € <small>/ mes</small></div><p>También disponible por 49,99 € al año.</p><ul><li>Acceso a módulos Premium previstos</li><li>Funciones avanzadas y personalización</li><li>Prueba gratuita según disponibilidad</li></ul><span className="plan-note">Pagos y activación se conectarán en una fase posterior.</span></section></div></>;
}

function ComingSoonPage({title,description,icon}:{title:string;description:string;icon:ReactNode}) {
  return <><PageHeading eyebrow="GESTIÓN DEL SERVIDOR" title={title} description={description}/><section className="content-card coming-page"><div className="coming-page-icon">{icon}</div><h3>Preparado para conectar</h3><p>Esta sección forma parte del diseño del panel. Su funcionamiento se activará cuando esté disponible la conexión segura con NEXUS BOT.</p><span className="soft-status">En desarrollo</span></section></>;
}

function SupportPage() {
  return <><PageHeading eyebrow="CENTRO DE AYUDA" title="Soporte" description="¿Necesitas ayuda con NEXUS CONTROL o NEXUS BOT? Estamos aquí para orientarte."/><section className="content-card support-card"><div className="support-icon"><LifeBuoy size={24}/></div><h3>Contacta con soporte</h3><p>Para consultas, incidencias o ayuda con tu cuenta, escribe al equipo de NEXUS.</p><a href="mailto:soportenexusbot@gmail.com">soportenexusbot@gmail.com</a></section></>;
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
  return <><PageHeading eyebrow="CENTRO DE AYUDA" title={title} description={subtitle}/><div className="faq-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar en las preguntas frecuentes..."/></div><div className="faq-list">{visible.map(item=><section className={openFaq===item.index?"faq-item open":"faq-item"} key={item.index}><button onClick={()=>setOpenFaq(openFaq===item.index?null:item.index)}><span>{item.q}</span><ChevronDown size={18}/></button>{openFaq===item.index&&<p>{item.a}</p>}</section>)}{visible.length===0&&<div className="empty-state">No encontramos preguntas que coincidan con tu búsqueda.</div>}</div><div className="faq-contact"><LifeBuoy size={20}/><span><b>¿No encuentras lo que buscas?</b><small>Contacta con nuestro equipo de soporte.</small></span><a href="mailto:soportenexusbot@gmail.com">Contactar</a></div></>;
}
