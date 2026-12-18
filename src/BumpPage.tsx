import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type Milestone = { threshold: number; coins: number; xp: number; enabled: boolean };
type Config = {
  enabled: boolean;
  bump_channel_id: string | null;
  description: string;
  invite_url: string;
  cooldown_seconds: number;
  disboard_enabled: boolean;
  disboard_channel_id: string | null;
  premium_rewards_enabled: boolean;
  reward_role_id: string | null;
  reward_every: number;
  reward_milestones: Milestone[];
};
const defaults: Config = {
  enabled: false,
  bump_channel_id: null,
  description: "",
  invite_url: "",
  cooldown_seconds: 7200,
  disboard_enabled: false,
  disboard_channel_id: null,
  premium_rewards_enabled: false,
  reward_role_id: null,
  reward_every: 5,
  reward_milestones: [
    { threshold: 5, coins: 250, xp: 100, enabled: true },
    { threshold: 10, coins: 600, xp: 250, enabled: true },
    { threshold: 25, coins: 1500, xp: 600, enabled: true },
    { threshold: 50, coins: 3500, xp: 1500, enabled: true },
    { threshold: 100, coins: 8000, xp: 3500, enabled: true }
  ]
};
const copy: Record<string, string[]> = {
  es: ["Volver a módulos","CONFIGURACIÓN DEL SERVIDOR","Bump","Promociona tu comunidad con NEXUS y registra también los bumps realizados con Disboard.","Activar Bump NEXUS","Canal donde se publicarán las promociones","ID del canal de promoción","Descripción del servidor","Enlace de invitación HTTPS","Enfriamiento entre bumps","2 horas","4 horas","6 horas","12 horas","24 horas","Compatibilidad con Disboard","Registrar bumps confirmados por Disboard","Canal de Disboard (vacío = cualquier canal)","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración.","Selecciona un servidor para configurar el módulo.","Los comandos serán /bump publicar, /bump estadisticas y /bump top. El registro de Disboard depende de que su bot publique el mensaje de confirmación en un canal visible para NEXUS BOT.", "Recompensas PREMIUM", "Activar recompensas por bumps (solo PREMIUM)", "ID del rol que recibirá el usuario", "Bumps necesarios por recompensa", "Se asigna automáticamente al alcanzar cada múltiplo. El bot necesita Gestionar roles y tener su rol por encima del rol de recompensa.", "Hitos de monedas y XP", "Activa y ajusta cada recompensa. Solo cuentan bumps NEXUS confirmados; cada hito se entrega una sola vez.", "Bumps necesarios", "Monedas", "XP", "Activar"],
  en: ["Back to modules","SERVER SETTINGS","Bump","Promote your community with NEXUS and also track bumps made with Disboard.","Enable NEXUS Bump","Channel where promotions will be published","Promotion channel ID","Server description","HTTPS invite link","Cooldown between bumps","2 hours","4 hours","6 hours","12 hours","24 hours","Disboard compatibility","Track bumps confirmed by Disboard","Disboard channel (empty = any channel)","Save settings","Loading settings…","Saving…","Settings saved. NEXUS BOT will receive the changes automatically.","Could not save settings.","Select a server to configure this module.","Commands will be /bump publicar, /bump estadisticas and /bump top. Disboard tracking requires its confirmation message to be visible to NEXUS BOT.", "PREMIUM rewards", "Enable bump rewards (PREMIUM only)", "ID of the role users will receive", "Bumps required per reward", "Automatically assigned at each milestone. The bot needs Manage Roles and its highest role must be above the reward role.", "Coin and XP milestones", "Enable and adjust each reward. Only confirmed NEXUS bumps count; each milestone is granted once.", "Required bumps", "Coins", "XP", "Enable"],
  fr: ["Retour aux modules","PARAMÈTRES DU SERVEUR","Bump","Faites connaître votre communauté avec NEXUS et suivez aussi les bumps Disboard.","Activer Bump NEXUS","Salon de publication","ID du salon de promotion","Description du serveur","Lien d'invitation HTTPS","Délai entre les bumps","2 heures","4 heures","6 heures","12 heures","24 heures","Compatibilité Disboard","Suivre les bumps confirmés par Disboard","Salon Disboard (vide = tous les salons)","Enregistrer","Chargement…","Enregistrement…","Configuration enregistrée. NEXUS BOT recevra les changements automatiquement.","Échec de l'enregistrement.","Sélectionnez un serveur.","Commandes : /bump publicar, /bump estadisticas et /bump top. Le suivi Disboard dépend du message de confirmation visible par NEXUS BOT.", "Récompenses PREMIUM", "Activer les récompenses de bump (PREMIUM uniquement)", "ID du rôle attribué aux membres", "Bumps nécessaires par récompense", "Attribution automatique à chaque palier. Le bot doit gérer les rôles et son rôle le plus élevé doit être au-dessus du rôle de récompense.", "Jalons de pièces et XP", "Activez et ajustez chaque récompense. Seuls les bumps NEXUS confirmés comptent; chaque palier est attribué une seule fois.", "Bumps requis", "Pièces", "XP", "Activer"],
  de: ["Zurück zu Modulen","SERVER-EINSTELLUNGEN","Bump","Bewirb deine Community mit NEXUS und erfasse auch Disboard-Bumps.","NEXUS Bump aktivieren","Kanal für Veröffentlichungen","Promo-Kanal-ID","Serverbeschreibung","HTTPS-Einladungslink","Abklingzeit zwischen Bumps","2 Stunden","4 Stunden","6 Stunden","12 Stunden","24 Stunden","Disboard-Kompatibilität","Von Disboard bestätigte Bumps erfassen","Disboard-Kanal (leer = alle Kanäle)","Einstellungen speichern","Lädt…","Speichert…","Gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Speichern fehlgeschlagen.","Server auswählen.","Befehle: /bump publicar, /bump estadisticas und /bump top. Disboard-Tracking benötigt eine für NEXUS BOT sichtbare Bestätigung.", "PREMIUM-Belohnungen", "Bump-Belohnungen aktivieren (nur PREMIUM)", "ID der zu vergebenden Rolle", "Erforderliche Bumps pro Belohnung", "Automatische Vergabe bei jedem Meilenstein. Der Bot benötigt Rollen verwalten und seine höchste Rolle muss über der Belohnungsrolle stehen.", "Münz- und XP-Meilensteine", "Aktiviere und passe jede Belohnung an. Nur bestätigte NEXUS-Bumps zählen; jeder Meilenstein wird einmal vergeben.", "Erforderliche Bumps", "Münzen", "XP", "Aktivieren"],
  it: ["Torna ai moduli","IMPOSTAZIONI SERVER","Bump","Promuovi la community con NEXUS e registra anche i bump eseguiti con Disboard.","Attiva Bump NEXUS","Canale per le promozioni","ID canale promozione","Descrizione del server","Link invito HTTPS","Intervallo tra i bump","2 ore","4 ore","6 ore","12 ore","24 ore","Compatibilità Disboard","Registra i bump confermati da Disboard","Canale Disboard (vuoto = tutti)","Salva configurazione","Caricamento…","Salvataggio…","Configurazione salvata. NEXUS BOT riceverà automaticamente le modifiche.","Salvataggio non riuscito.","Seleziona un server.","Comandi: /bump publicar, /bump estadisticas e /bump top. Il monitoraggio Disboard richiede un messaggio di conferma visibile a NEXUS BOT.", "Ricompense PREMIUM", "Attiva ricompense bump (solo PREMIUM)", "ID del ruolo da assegnare", "Bump necessari per ricompensa", "Assegnazione automatica a ogni traguardo. Il bot deve poter gestire i ruoli e il suo ruolo più alto deve essere sopra quello premio.", "Traguardi monete e XP", "Attiva e modifica ogni ricompensa. Contano solo i bump NEXUS confermati; ogni traguardo viene assegnato una sola volta.", "Bump necessari", "Monete", "XP", "Attiva"],
  pt: ["Voltar aos módulos","DEFINIÇÕES DO SERVIDOR","Bump","Promove a comunidade com o NEXUS e regista também os bumps feitos com Disboard.","Ativar Bump NEXUS","Canal onde serão publicadas as promoções","ID do canal de promoção","Descrição do servidor","Link de convite HTTPS","Intervalo entre bumps","2 horas","4 horas","6 horas","12 horas","24 horas","Compatibilidade com Disboard","Registar bumps confirmados pelo Disboard","Canal Disboard (vazio = todos os canais)","Guardar configuração","A carregar…","A guardar…","Configuração guardada. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar.","Seleciona um servidor.","Comandos: /bump publicar, /bump estadisticas e /bump top. O registo Disboard depende de uma confirmação visível para o NEXUS BOT.", "Recompensas PREMIUM", "Ativar recompensas por bump (apenas PREMIUM)", "ID do cargo a atribuir", "Bumps necessários por recompensa", "Atribuição automática em cada marco. O bot precisa de Gerir cargos e o seu cargo mais alto deve estar acima do cargo de recompensa.", "Marcos de moedas e XP", "Ativa e ajusta cada recompensa. Só contam bumps NEXUS confirmados; cada marco é atribuído uma vez.", "Bumps necessários", "Moedas", "XP", "Ativar"]
};
export default function BumpPage({ onBack, language, guildId }: Props) {
  const t = copy[language] || copy.es;
  const [config, setConfig] = useState<Config>(defaults);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!guildId) return;
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/bump", { credentials: "same-origin", cache: "no-store" })
      .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || t[22]);
        return data.config || defaults;
      })
      .then(value => { if (active) setConfig({ ...defaults, ...value }); })
      .catch(error => { if (active) setMessage(error instanceof Error ? error.message : t[22]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId]);
  const save = async () => {
    if (!guildId || saving) return;
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/bump", {
        method: "PUT", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || t[22]);
      setConfig({ ...defaults, ...data.config });
      setMessage(t[21]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t[22]);
    } finally { setSaving(false); }
  };
  if (!guildId) return <div className="empty-state">{t[23]}</div>;
  return <div className="levels-page">
    <button className="back-link" onClick={onBack}>‹ {t[0]}</button>
    <div className="page-heading"><div><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div></div>
    {loading ? <section className="content-card community-role-card"><div className="empty-state">{t[19]}</div></section> : <>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t[4]}</h3></div><button type="button" className={`toggle ${config.enabled ? "toggle-on" : ""}`} role="switch" aria-checked={config.enabled} onClick={() => setConfig(v => ({ ...v, enabled: !v.enabled }))}><span /></button></div>
        <div className="community-form-grid levels-fields">
          <label className="field-label">{t[6]}<input value={config.bump_channel_id || ""} onChange={e => setConfig(v => ({ ...v, bump_channel_id: e.target.value || null }))} placeholder="123456789012345678" /></label>
          <label className="field-label">{t[7]}<textarea maxLength={1000} value={config.description} onChange={e => setConfig(v => ({ ...v, description: e.target.value }))} /></label>
          <label className="field-label">{t[8]}<input type="url" maxLength={2048} value={config.invite_url} onChange={e => setConfig(v => ({ ...v, invite_url: e.target.value }))} placeholder="https://discord.gg/..." /></label>
          <label className="field-label">{t[9]}<select value={config.cooldown_seconds} onChange={e => setConfig(v => ({ ...v, cooldown_seconds: Number(e.target.value) }))}><option value={7200}>{t[10]}</option><option value={14400}>{t[11]}</option><option value={21600}>{t[12]}</option><option value={43200}>{t[13]}</option><option value={86400}>{t[14]}</option></select></label>
        </div>
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t[15]}</h3><p>{t[16]}</p></div><button type="button" className={`toggle ${config.disboard_enabled ? "toggle-on" : ""}`} role="switch" aria-checked={config.disboard_enabled} onClick={() => setConfig(v => ({ ...v, disboard_enabled: !v.disboard_enabled }))}><span /></button></div>
        <label className="field-label">{t[17]}<input value={config.disboard_channel_id || ""} onChange={e => setConfig(v => ({ ...v, disboard_channel_id: e.target.value || null }))} placeholder="123456789012345678" /></label>
        <p className="soft-status">{t[24]}</p>
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t[25]}</h3><p>{t[26]}</p></div><button type="button" className={`toggle ${config.premium_rewards_enabled ? "toggle-on" : ""}`} role="switch" aria-checked={config.premium_rewards_enabled} onClick={() => setConfig(v => ({ ...v, premium_rewards_enabled: !v.premium_rewards_enabled }))}><span /></button></div>
        <div className="community-form-grid levels-fields">
          <label className="field-label">{t[27]}<input value={config.reward_role_id || ""} onChange={e => setConfig(v => ({ ...v, reward_role_id: e.target.value || null }))} placeholder="123456789012345678" /></label>
          <label className="field-label">{t[28]}<input type="number" min={2} max={100} value={config.reward_every} onChange={e => setConfig(v => ({ ...v, reward_every: Math.min(100, Math.max(2, Number(e.target.value) || 2)) }))} /></label>
        </div>
        <p className="soft-status">{t[29]}</p>
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t[30]}</h3><p>{t[31]}</p></div></div>
        {config.reward_milestones.map((milestone, index) => <div className="community-form-grid levels-fields" key={milestone.threshold}>
          <label className="field-label">{t[32]}<input type="number" min={1} max={1000000} value={milestone.threshold} onChange={e => setConfig(v => ({ ...v, reward_milestones: v.reward_milestones.map((item, i) => i === index ? { ...item, threshold: Math.max(1, Number(e.target.value) || 1) } : item) }))} /></label>
          <label className="field-label">{t[33]}<input type="number" min={0} max={1000000000} value={milestone.coins} onChange={e => setConfig(v => ({ ...v, reward_milestones: v.reward_milestones.map((item, i) => i === index ? { ...item, coins: Math.max(0, Number(e.target.value) || 0) } : item) }))} /></label>
          <label className="field-label">{t[34]}<input type="number" min={0} max={1000000000} value={milestone.xp} onChange={e => setConfig(v => ({ ...v, reward_milestones: v.reward_milestones.map((item, i) => i === index ? { ...item, xp: Math.max(0, Number(e.target.value) || 0) } : item) }))} /></label>
          <label className="field-label">{t[35]}<input type="checkbox" checked={milestone.enabled} onChange={e => setConfig(v => ({ ...v, reward_milestones: v.reward_milestones.map((item, i) => i === index ? { ...item, enabled: e.target.checked } : item) }))} /></label>
        </div>)}
      </section>
      <section className="levels-save-row"><button className="primary-button" onClick={save} disabled={saving}>{saving ? t[20] : t[18]}</button>{message && <span className="soft-status">{message}</span>}</section>
    </>}
  </div>;
}
