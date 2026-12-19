import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type Config = {
  enabled: boolean;
  channel_id: string | null;
  free_daily_limit: number;
  premium_daily_limit: number;
  premium_system_prompt: string;
  premium_temperature: number;
};
const defaults: Config = {
  enabled: false,
  channel_id: null,
  free_daily_limit: 5,
  premium_daily_limit: 50,
  premium_system_prompt: "",
  premium_temperature: 0.7
};
const copy: Record<string, Record<string, string>> = {
  es: {back:"Volver a módulos",eyebrow:"ASISTENTE INTELIGENTE",title:"Inteligencia artificial",description:"Activa NEXUS IA para responder preguntas de tu comunidad mediante un proveedor compatible configurado en el bot.",enabled:"Activar NEXUS IA",enabledHelp:"Permite utilizar el comando /ia en este servidor.",channel:"Canal permitido",channelHelp:"Déjalo vacío para permitir consultas en cualquier canal.",free:"FREE · LÍMITES",freeLimit:"Preguntas diarias por miembro",premium:"PREMIUM · CONFIGURACIÓN AVANZADA",premiumLimit:"Preguntas diarias por miembro",prompt:"Instrucciones adicionales del servidor",promptHelp:"Define el tono o el contexto de la comunidad. No introduzcas secretos ni datos personales.",temperature:"Creatividad (temperatura)",save:"Guardar configuración",saving:"Guardando…",loading:"Cargando configuración…",saved:"Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.",error:"No se pudo guardar la configuración.",locked:"Estas opciones requieren NEXUS BOT PREMIUM.",provider:"El administrador debe configurar AI_API_KEY y AI_MODEL en FadeHost. La clave no se guarda en este panel.",private:"Las respuestas son privadas por defecto. El usuario puede elegir hacerlas públicas al usar /ia."},
  en: {back:"Back to modules",eyebrow:"SMART ASSISTANT",title:"Artificial intelligence",description:"Enable NEXUS AI to answer community questions through a compatible provider configured in the bot.",enabled:"Enable NEXUS AI",enabledHelp:"Allow the /ia command on this server.",channel:"Allowed channel",channelHelp:"Leave empty to allow questions in any channel.",free:"FREE · LIMITS",freeLimit:"Daily questions per member",premium:"PREMIUM · ADVANCED SETTINGS",premiumLimit:"Daily questions per member",prompt:"Additional server instructions",promptHelp:"Set the community tone or context. Do not enter secrets or personal data.",temperature:"Creativity (temperature)",save:"Save settings",saving:"Saving…",loading:"Loading settings…",saved:"Settings saved. NEXUS BOT will receive the changes automatically.",error:"Could not save settings.",locked:"These options require NEXUS BOT PREMIUM.",provider:"The administrator must configure AI_API_KEY and AI_MODEL in FadeHost. The key is never stored in this panel.",private:"Answers are private by default. Users can choose public replies when running /ia."},
  fr: {back:"Retour aux modules",eyebrow:"ASSISTANT INTELLIGENT",title:"Intelligence artificielle",description:"Activez NEXUS IA pour répondre aux questions de la communauté via un fournisseur compatible configuré dans le bot.",enabled:"Activer NEXUS IA",enabledHelp:"Autoriser la commande /ia sur ce serveur.",channel:"Salon autorisé",channelHelp:"Laissez vide pour autoriser tous les salons.",free:"FREE · LIMITES",freeLimit:"Questions quotidiennes par membre",premium:"PREMIUM · PARAMÈTRES AVANCÉS",premiumLimit:"Questions quotidiennes par membre",prompt:"Instructions supplémentaires du serveur",promptHelp:"Définissez le ton ou le contexte de la communauté. N’ajoutez aucun secret ni donnée personnelle.",temperature:"Créativité (température)",save:"Enregistrer",saving:"Enregistrement…",loading:"Chargement…",saved:"Configuration enregistrée. NEXUS BOT recevra les changements.",error:"Impossible d’enregistrer.",locked:"Ces options nécessitent NEXUS BOT PREMIUM.",provider:"L’administrateur doit configurer AI_API_KEY et AI_MODEL dans FadeHost. La clé n’est jamais stockée dans ce panneau.",private:"Les réponses sont privées par défaut. L’utilisateur peut choisir une réponse publique avec /ia."},
  de: {back:"Zurück zu Modulen",eyebrow:"INTELLIGENTER ASSISTENT",title:"Künstliche Intelligenz",description:"Aktiviere NEXUS KI, um Community-Fragen über einen im Bot konfigurierten kompatiblen Anbieter zu beantworten.",enabled:"NEXUS KI aktivieren",enabledHelp:"Den Befehl /ia auf diesem Server erlauben.",channel:"Erlaubter Kanal",channelHelp:"Leer lassen, um alle Kanäle zu erlauben.",free:"FREE · LIMITS",freeLimit:"Tägliche Fragen pro Mitglied",premium:"PREMIUM · ERWEITERTE EINSTELLUNGEN",premiumLimit:"Tägliche Fragen pro Mitglied",prompt:"Zusätzliche Serveranweisungen",promptHelp:"Lege Ton und Kontext der Community fest. Keine Geheimnisse oder persönlichen Daten eingeben.",temperature:"Kreativität (Temperatur)",save:"Einstellungen speichern",saving:"Speichern…",loading:"Laden…",saved:"Gespeichert. NEXUS BOT erhält die Änderungen automatisch.",error:"Einstellungen konnten nicht gespeichert werden.",locked:"Diese Optionen erfordern NEXUS BOT PREMIUM.",provider:"Der Administrator muss AI_API_KEY und AI_MODEL in FadeHost konfigurieren. Der Schlüssel wird nicht in diesem Panel gespeichert.",private:"Antworten sind standardmäßig privat. Nutzer können /ia öffentlich ausführen."},
  it: {back:"Torna ai moduli",eyebrow:"ASSISTENTE INTELLIGENTE",title:"Intelligenza artificiale",description:"Attiva NEXUS IA per rispondere alle domande della community tramite un provider compatibile configurato nel bot.",enabled:"Attiva NEXUS IA",enabledHelp:"Consenti il comando /ia in questo server.",channel:"Canale consentito",channelHelp:"Lascia vuoto per consentire le domande in tutti i canali.",free:"FREE · LIMITI",freeLimit:"Domande giornaliere per membro",premium:"PREMIUM · IMPOSTAZIONI AVANZATE",premiumLimit:"Domande giornaliere per membro",prompt:"Istruzioni aggiuntive del server",promptHelp:"Definisci tono e contesto della community. Non inserire segreti o dati personali.",temperature:"Creatività (temperatura)",save:"Salva configurazione",saving:"Salvataggio…",loading:"Caricamento…",saved:"Configurazione salvata. NEXUS BOT riceverà automaticamente le modifiche.",error:"Impossibile salvare.",locked:"Queste opzioni richiedono NEXUS BOT PREMIUM.",provider:"L'amministratore deve configurare AI_API_KEY e AI_MODEL su FadeHost. La chiave non viene salvata nel pannello.",private:"Le risposte sono private per impostazione predefinita. L'utente può scegliere risposte pubbliche con /ia."},
  pt: {back:"Voltar aos módulos",eyebrow:"ASSISTENTE INTELIGENTE",title:"Inteligência artificial",description:"Ativa o NEXUS IA para responder às perguntas da comunidade através de um fornecedor compatível configurado no bot.",enabled:"Ativar NEXUS IA",enabledHelp:"Permitir o comando /ia neste servidor.",channel:"Canal permitido",channelHelp:"Deixa vazio para permitir perguntas em qualquer canal.",free:"FREE · LIMITES",freeLimit:"Perguntas diárias por membro",premium:"PREMIUM · CONFIGURAÇÕES AVANÇADAS",premiumLimit:"Perguntas diárias por membro",prompt:"Instruções adicionais do servidor",promptHelp:"Define o tom ou contexto da comunidade. Não introduzas segredos nem dados pessoais.",temperature:"Criatividade (temperatura)",save:"Guardar configuração",saving:"A guardar…",loading:"A carregar…",saved:"Configuração guardada. O NEXUS BOT receberá as alterações automaticamente.",error:"Não foi possível guardar.",locked:"Estas opções requerem NEXUS BOT PREMIUM.",provider:"O administrador deve configurar AI_API_KEY e AI_MODEL no FadeHost. A chave nunca é guardada neste painel.",private:"As respostas são privadas por defeito. O utilizador pode escolher respostas públicas ao usar /ia."}
};

export default function AIPage({ onBack, language, guildId }: Props) {
  const t = copy[language] || copy.es;
  const [config, setConfig] = useState<Config>(defaults);
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/ai", { credentials: "same-origin", cache: "no-store" })
      .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || t.error);
        return data;
      })
      .then(data => {
        if (active) {
          setConfig({ ...defaults, ...(data.config || {}) });
          setIsPremium(Boolean(data.isPremium));
        }
      })
      .catch(error => { if (active) setMessage(error instanceof Error ? error.message : t.error); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId, language]);
  async function save() {
    setSaving(true);
    setMessage("");
    const payload = isPremium
      ? config
      : { enabled: config.enabled, channel_id: config.channel_id, free_daily_limit: config.free_daily_limit };
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/ai", {
        method: "PUT", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || t.error);
      setConfig({ ...defaults, ...(data.config || config) });
      setIsPremium(Boolean(data.isPremium));
      setMessage(t.saved);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.error);
    } finally {
      setSaving(false);
    }
  }
  return <div className="module-page ai-page">
    <button className="back-link" onClick={onBack}>‹ {t.back}</button>
    <div className="page-heading"><div><span className="eyebrow">{t.eyebrow}</span><h1>{t.title}</h1><p>{t.description}</p></div></div>
    {loading ? <div className="empty-state">{t.loading}</div> : <>
      <section className="content-card community-role-card">
        <div className="card-heading"><div><h3>{t.title}</h3><p>{t.enabledHelp}</p></div></div>
        <label className="settings-toggle-row">
          <span><strong>{t.enabled}</strong><small>{t.enabledHelp}</small></span>
          <input type="checkbox" checked={config.enabled} onChange={event => setConfig(value => ({ ...value, enabled: event.target.checked }))}/>
        </label>
        <label className="ai-field"><span>{t.channel}</span><DiscordChannelSelect guildId={guildId} value={config.channel_id || ""} onChange={value => setConfig(current => ({ ...current, channel_id: value || null }))} language={language} allowedTypes={[0,5]}/><small>{t.channelHelp}</small></label>
      </section>
      <section className="content-card community-role-card">
        <div className="card-heading"><div><h3>{t.free}</h3><p>{t.freeLimit}</p></div></div>
        <label className="ai-field"><span>{t.freeLimit}</span><input type="number" min={1} max={10} value={config.free_daily_limit} onChange={event => setConfig(current => ({ ...current, free_daily_limit: Math.max(1, Math.min(10, Number(event.target.value) || 1)) }))}/></label>
      </section>
      <section className="content-card community-role-card">
        <div className="card-heading"><div><h3>{t.premium}</h3><p>{isPremium ? t.premium : t.locked}</p></div></div>
        <label className="ai-field"><span>{t.premiumLimit}</span><input type="number" min={10} max={200} disabled={!isPremium} value={config.premium_daily_limit} onChange={event => setConfig(current => ({ ...current, premium_daily_limit: Math.max(10, Math.min(200, Number(event.target.value) || 10)) }))}/></label>
        <label className="ai-field"><span>{t.prompt}</span><textarea rows={4} maxLength={1200} disabled={!isPremium} value={config.premium_system_prompt} onChange={event => setConfig(current => ({ ...current, premium_system_prompt: event.target.value }))}/><small>{t.promptHelp}</small></label>
        <label className="ai-field"><span>{t.temperature}: {config.premium_temperature.toFixed(1)}</span><input type="range" min={0} max={1.2} step={0.1} disabled={!isPremium} value={config.premium_temperature} onChange={event => setConfig(current => ({ ...current, premium_temperature: Number(event.target.value) }))}/></label>
      </section>
      <p className="ai-note">{t.provider}</p>
      <p className="ai-note">{t.private}</p>
      <div className="levels-save-row"><button className="primary-button" disabled={saving} onClick={() => void save()}>{saving ? t.saving : t.save}</button>{message && <span className="soft-status" role="status">{message}</span>}</div>
    </>}
  </div>;
}
