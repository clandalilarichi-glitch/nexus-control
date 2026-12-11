import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Activity, Bell, Bot, ChevronDown, ChevronRight, CircleHelp, Command,
  Crown, Gauge, LayoutDashboard, LifeBuoy, Search, Settings2,
  ShieldCheck, Sparkles, Users, X, Menu, ArrowUpRight, LockKeyhole,
} from "lucide-react";
import { categories, modules, type NexusModule } from "./data/modules";

type View = "overview" | "modules" | "settings";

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

  const filteredModules = useMemo(() => modules.filter((item) => {
    const matchesQuery = (item.name + " " + item.description).toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (category === "Todos" || item.category === category);
  }), [query, category]);

  const openModules = () => { setView("modules"); setSelected(null); setMobileOpen(false); };
  const nav = [
    { id: "overview" as const, label: "Resumen", icon: LayoutDashboard },
    { id: "modules" as const, label: "Módulos", icon: Command },
    { id: "settings" as const, label: "Configuración", icon: Settings2 },
  ];

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-scrim" aria-label="Cerrar menú" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Bot size={23} strokeWidth={2.2} /></div>
          <div><div className="brand-name">NEXUS<span> CONTROL</span></div><div className="brand-caption">COMMAND CENTER</div></div>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Cerrar"><X size={18}/></button>
        </div>
        <div className="workspace-label">ESPACIO DE TRABAJO</div>
        <div className="server-switch">
          <div className="server-avatar">{guilds.find((guild) => guild.id === selectedGuildId)?.name.slice(0, 1).toUpperCase() || "N"}</div>
          <div className="server-info"><select className="server-select" aria-label="Seleccionar servidor de Discord" value={selectedGuildId} onChange={(event) => setSelectedGuildId(event.target.value)} disabled={!authUser || guildsLoading || guilds.length === 0}><option value="">{!authUser ? "Conecta Discord" : guildsLoading ? "Cargando servidores…" : guilds.length ? "Seleccionar servidor" : "Sin servidores disponibles"}</option>{guilds.map((guild) => <option key={guild.id} value={guild.id}>{guild.name}</option>)}</select><span>{selectedGuildId ? "Servidor seleccionado" : authUser ? `${guilds.length} servidores administrables` : "Conecta Discord para empezar"}</span></div>
          <ChevronDown size={16} />
        </div>
        <div className="nav-label">GENERAL</div>
        <nav className="main-nav">
          {nav.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${view === id && !selected ? "active" : ""}`} onClick={() => { setView(id); setSelected(null); setMobileOpen(false); }}>
              <Icon size={18}/><span>{label}</span>{id === "modules" && <span className="nav-count">46</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="premium-card">
            <div className="premium-icon"><Crown size={17}/></div>
            <strong>Desbloquea Premium</strong>
            <p>Potencia tu comunidad con herramientas avanzadas.</p>
            <button onClick={() => setView("settings")}>Descubrir Premium <ArrowUpRight size={14}/></button>
          </div>
          <button className="nav-item muted"><LifeBuoy size={18}/><span>Centro de ayuda</span><ArrowUpRight size={14}/></button>
          <div className="profile-row"><div className="profile-avatar">{authUser ? (authUser.globalName || authUser.username).slice(0, 1).toUpperCase() : "?"}</div><div className="profile-text"><strong>{authUser ? (authUser.globalName || authUser.username) : "Sesión no iniciada"}</strong><span>{authUser ? "Cuenta Discord conectada" : "Conecta tu cuenta Discord"}</span></div><button className="icon-button" aria-label="Ayuda"><CircleHelp size={17}/></button></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Abrir menú"><Menu size={20}/></button>
          <div className="breadcrumb">NEXUS CONTROL <ChevronRight size={14}/><span>{selected ? selected.name : nav.find(n => n.id === view)?.label ?? "Módulos"}</span></div>
          <div className="top-actions"><span className="environment"><i/> {authUser ? "DISCORD CONECTADO" : "ENTORNO DE VISTA PREVIA"}</span><button className="icon-button notification-button" aria-label="Notificaciones"><Bell size={18}/></button>{authUser ? <span className="discord-user">{authUser.globalName || authUser.username}</span> : <button className="discord-login-button" onClick={startDiscordLogin}><span className="discord-mark">◉</span> Conectar Discord</button>}</div>
        </header>

        <div className="page-content">
          {selected ? (
            <ModuleDetail module={selected} onBack={openModules}/>
          ) : view === "overview" ? (
            <Overview onModules={openModules}/>
          ) : view === "modules" ? (
            <ModulesPage items={filteredModules} query={query} setQuery={setQuery} category={category} setCategory={setCategory} onSelect={setSelected}/>
          ) : (
            <SettingsPage authUser={authUser}/>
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

function Overview({ onModules }: { onModules: () => void }) {
  return <>
    <div className="welcome-banner"><div className="welcome-glow"/><div className="welcome-copy"><div className="welcome-tag"><Sparkles size={13}/> TU CENTRO DE CONTROL</div><h1>Tu comunidad,<br/><span>bajo control.</span></h1><p>Configura, organiza y lleva tu servidor de Discord al siguiente nivel desde un solo lugar.</p><button className="primary-button" onClick={onModules}>Explorar módulos <ArrowUpRight size={16}/></button></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-core"><Bot size={58}/><span>NEXUS</span></div><div className="float-chip chip-one"><ShieldCheck size={16}/> Seguridad</div><div className="float-chip chip-two"><Users size={16}/> Comunidad</div><div className="float-chip chip-three"><Activity size={16}/> Control total</div></div></div>
    <div className="section-heading"><div><h2>Vista general</h2><p>El punto de partida para administrar tu servidor.</p></div><span className="preview-pill"><i/> PREPARADO PARA CONECTAR</span></div>
    <div className="stat-grid">
      <StatCard icon={<Command size={19}/>} label="Módulos disponibles" value="46" note="Catálogo completo" tone="blue"/>
      <StatCard icon={<ShieldCheck size={19}/>} label="Seguridad" value="—" note="Pendiente de conexión" tone="violet"/>
      <StatCard icon={<Users size={19}/>} label="Miembros" value="—" note="Conecta un servidor" tone="cyan"/>
      <StatCard icon={<Activity size={19}/>} label="Estado del bot" value="—" note="Sin conexión todavía" tone="green"/>
    </div>
    <div className="lower-grid"><section className="content-card"><div className="card-heading"><div><h3>Empieza por aquí</h3><p>Completa estos pasos para poner en marcha tu panel.</p></div><span className="step-count">0/3</span></div><div className="setup-list"><SetupStep number="01" title="Conecta tu cuenta de Discord" description="Inicia sesión de forma segura con Discord OAuth2."/><SetupStep number="02" title="Selecciona tu servidor" description="Elige un servidor donde tengas permisos de administración."/><SetupStep number="03" title="Configura tus módulos" description="Personaliza cada herramienta según tu comunidad."/></div></section><section className="content-card quick-card"><div className="card-heading"><div><h3>Acceso rápido</h3><p>Atajos a las herramientas principales.</p></div><div className="quick-icon"><Gauge size={18}/></div></div><button className="quick-link" onClick={onModules}><span className="quick-link-icon"><Command size={17}/></span><span><b>Catálogo de módulos</b><small>Explora las 46 herramientas</small></span><ChevronRight size={17}/></button><div className="quick-link disabled"><span className="quick-link-icon"><LockKeyhole size={17}/></span><span><b>Permisos y roles</b><small>Disponible al conectar Discord</small></span><LockKeyhole size={14}/></div><div className="quick-link disabled"><span className="quick-link-icon"><Settings2 size={17}/></span><span><b>Ajustes del servidor</b><small>Disponible al seleccionar servidor</small></span><LockKeyhole size={14}/></div></section></div>
  </>;
}

function StatCard({ icon, label, value, note, tone }: { icon: ReactNode; label: string; value: string; note: string; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;
}
function SetupStep({ number, title, description }: { number: string; title: string; description: string }) {
  return <div className="setup-step"><div className="step-number">{number}</div><div><b>{title}</b><p>{description}</p></div><div className="step-status">Pendiente</div></div>;
}

function ModulesPage({ items, query, setQuery, category, setCategory, onSelect }: { items: NexusModule[]; query: string; setQuery: (v: string) => void; category: string; setCategory: (v: string) => void; onSelect: (v: NexusModule) => void }) {
  return <><PageHeading eyebrow="CENTRO DE HERRAMIENTAS" title="Módulos" description="Todas las herramientas de NEXUS BOT, organizadas para que configures tu comunidad a tu manera." action={<span className="module-total"><b>46</b> módulos</span>}/><div className="module-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar un módulo..."/>{query && <button onClick={() => setQuery("")} aria-label="Limpiar"><X size={15}/></button>}</div><div className="filter-row">{categories.map(item => <button key={item} className={category === item ? "filter-chip selected" : "filter-chip"} onClick={() => setCategory(item)}>{item}</button>)}</div></div><div className="module-grid">{items.map(item => <button className="module-card" key={item.id} onClick={() => onSelect(item)}><div className="module-card-top"><div className="module-symbol"><ModuleGlyph id={item.id}/></div>{item.premium && <span className="premium-tag"><Crown size={11}/> PREMIUM</span>}</div><h3>{item.name}</h3><p>{item.description}</p><div className="module-card-bottom"><span>{item.category}</span><span className="module-open">Configurar <ChevronRight size={14}/></span></div></button>)}</div>{items.length === 0 && <div className="empty-state"><Search size={24}/><b>No encontramos módulos</b><span>Prueba con otro término o categoría.</span></div>}</>;
}

function ModuleGlyph({ id }: { id: string }) {
  const symbols: Record<string, string> = { logros: "🏆", comunidad: "👥", moderacion: "🛡️", niveles: "📈", bump: "🚀", votos: "🗳️", economia: "🪙", sorteos: "🎁", verificacion: "🔐", traduccion: "🌐", tickets: "🎫", musica: "🎵", onboarding: "👋", alianzas: "🤝" };
  return <span aria-hidden="true">{symbols[id] ?? "✦"}</span>;
}

function ModuleDetail({ module, onBack }: { module: NexusModule; onBack: () => void }) {
  const [enabled, setEnabled] = useState(false);
  return <><button className="back-link" onClick={onBack}>‹ Volver a módulos</button><PageHeading eyebrow={`CONFIGURACIÓN · ${module.category.toUpperCase()}`} title={module.name} description={module.description}/><div className="detail-layout"><section className="content-card detail-main"><div className="detail-title-row"><div><h3>Estado del módulo</h3><p>Activa o desactiva esta herramienta en el servidor seleccionado.</p></div><button className={`toggle ${enabled ? "toggle-on" : ""}`} onClick={() => setEnabled(!enabled)} aria-label="Activar módulo"><span/></button></div><div className="notice-box"><LockKeyhole size={18}/><div><b>Vista previa de configuración</b><p>Los cambios todavía no se guardan ni se envían a NEXUS BOT. Primero conectaremos Discord y la API segura.</p></div></div><div className="coming-settings"><h3>Opciones específicas</h3><p>Este módulo tendrá sus propios ajustes, permisos, canales y automatizaciones. Los campos se implementarán según las funciones reales del módulo.</p><div className="placeholder-row"><span>Configuración avanzada</span><span>Próximamente</span></div></div></section><aside className="content-card detail-side"><div className="module-symbol large"><ModuleGlyph id={module.id}/></div><h3>{module.name}</h3><p>{module.description}</p><div className="detail-meta"><span>Categoría</span><b>{module.category}</b></div><div className="detail-meta"><span>Plan</span><b>{module.premium ? "Premium previsto" : "Por definir"}</b></div><div className="detail-meta"><span>Guardado</span><b className="not-saved">No conectado</b></div></aside></div></>;
}
function SettingsPage({ authUser }: { authUser: { username: string; globalName?: string | null } | null }) {
  return <><PageHeading eyebrow="PREFERENCIAS" title="Configuración" description="Ajustes generales de NEXUS CONTROL y preferencias de tu espacio de trabajo."/><div className="settings-grid"><section className="content-card"><div className="card-heading"><div><h3>Cuenta y acceso</h3><p>Tu identidad y permisos en el panel.</p></div><LockKeyhole size={18}/></div><div className="setting-row"><div><b>Cuenta de Discord</b><p>{authUser ? `Sesión iniciada como ${authUser.globalName || authUser.username}.` : "Inicia sesión para administrar tus servidores."}</p></div><span className="soft-status">{authUser ? "Conectada" : "No conectada"}</span></div><div className="setting-row"><div><b>Idiomas disponibles</b><p>La interfaz conservará los seis idiomas previstos: español, inglés, francés, alemán, italiano y portugués.</p></div><span className="soft-status">6 idiomas previstos</span></div></section><section className="content-card"><div className="card-heading"><div><h3>Estado del proyecto</h3><p>Componentes que se conectarán en las siguientes etapas.</p></div><Activity size={18}/></div><div className="setting-row"><div><b>Autenticación Discord</b><p>Inicio de sesión OAuth2 y sesión protegida mediante Cloudflare KV.</p></div><span className="soft-status">Implementada</span></div><div className="setting-row"><div><b>API de NEXUS BOT</b><p>Comunicación segura entre panel y bot.</p></div><span className="soft-status">Pendiente</span></div><div className="setting-row"><div><b>Persistencia</b><p>Configuración y preferencias del panel.</p></div><span className="soft-status">Por definir</span></div></section></div></>;
}
export default App;