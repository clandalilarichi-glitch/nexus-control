import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type Config = { enabled: boolean; notify_mentions: boolean; auto_clear_on_message: boolean; mention_message: string; return_message: string };
const defaults: Config = { enabled: false, notify_mentions: true, auto_clear_on_message: true, mention_message: "", return_message: "" };

const copy: Record<string, Record<string,string>> = {
  es: {back:"Volver a módulos",eyebrow:"CONFIGURACIÓN DEL SERVIDOR",title:"Sistema AFK",description:"Gestiona los estados de ausencia y los avisos automáticos.",enabled:"Activar módulo AFK",enabledHelp:"Permite que los miembros indiquen que están ausentes con /afk.",mentions:"Avisar cuando mencionen a alguien ausente",mentionsHelp:"NEXUS BOT responderá con un embed indicando el motivo y el tiempo de ausencia.",clear:"Retirar AFK al volver a escribir",clearHelp:"El estado AFK se elimina automáticamente cuando el miembro envía un mensaje.",save:"Guardar configuración",saving:"Guardando…",loading:"Cargando configuración…",saved:"Configuración guardada. NEXUS BOT la recibirá automáticamente.",error:"No se pudo guardar la configuración.",premium:"NEXUS BOT PREMIUM",mentionCustom:"Mensaje personalizado al mencionar",mentionHelp:"Puedes usar {user}, {reason} y {duration}. Déjalo vacío para usar el mensaje predeterminado.",returnCustom:"Mensaje personalizado al regresar",returnHelp:"Puedes usar {user} y {duration}. Déjalo vacío para usar el mensaje predeterminado.",locked:"Disponible con NEXUS BOT PREMIUM."},
  en: {back:"Back to modules",eyebrow:"SERVER CONFIGURATION",title:"AFK system",description:"Manage absence statuses and automatic notices.",enabled:"Enable AFK module",enabledHelp:"Allow members to set their absence status with /afk.",mentions:"Notify when an absent member is mentioned",mentionsHelp:"NEXUS BOT will reply with an embed showing the reason and absence duration.",clear:"Clear AFK when the member speaks",clearHelp:"The AFK status is automatically removed when the member sends a message.",save:"Save settings",saving:"Saving…",loading:"Loading settings…",saved:"Settings saved. NEXUS BOT will receive them automatically.",error:"Could not save settings.",premium:"NEXUS BOT PREMIUM",mentionCustom:"Custom message when mentioned",mentionHelp:"Use {user}, {reason}, and {duration}. Leave empty for the default message.",returnCustom:"Custom return message",returnHelp:"Use {user} and {duration}. Leave empty for the default message.",locked:"Available with NEXUS BOT PREMIUM."},
  fr: {back:"Retour aux modules",eyebrow:"CONFIGURATION DU SERVEUR",title:"Système AFK",description:"Gérez les absences et les notifications automatiques.",enabled:"Activer le module AFK",enabledHelp:"Permet aux membres d'indiquer leur absence avec /afk.",mentions:"Signaler les membres absents lorsqu'ils sont mentionnés",mentionsHelp:"NEXUS BOT répondra avec un embed indiquant le motif et la durée.",clear:"Désactiver AFK au retour du membre",clearHelp:"Le statut AFK est retiré automatiquement lorsque le membre écrit.",save:"Enregistrer",saving:"Enregistrement…",loading:"Chargement…",saved:"Configuration enregistrée. NEXUS BOT la recevra automatiquement.",error:"Impossible d'enregistrer la configuration.",premium:"NEXUS BOT PREMIUM",mentionCustom:"Message personnalisé lors d’une mention",mentionHelp:"Utilisez {user}, {reason} et {duration}. Laissez vide pour le message par défaut.",returnCustom:"Message personnalisé au retour",returnHelp:"Utilisez {user} et {duration}. Laissez vide pour le message par défaut.",locked:"Disponible avec NEXUS BOT PREMIUM."},
  de: {back:"Zurück zu Modulen",eyebrow:"SERVERKONFIGURATION",title:"AFK-System",description:"Verwalte Abwesenheitsstatus und automatische Hinweise.",enabled:"AFK-Modul aktivieren",enabledHelp:"Mitglieder können ihre Abwesenheit mit /afk einstellen.",mentions:"Bei Erwähnung abwesender Mitglieder benachrichtigen",mentionsHelp:"NEXUS BOT antwortet mit einem Embed mit Grund und Dauer der Abwesenheit.",clear:"AFK beim Schreiben automatisch beenden",clearHelp:"Der AFK-Status wird entfernt, sobald das Mitglied eine Nachricht sendet.",save:"Einstellungen speichern",saving:"Speichern…",loading:"Laden…",saved:"Gespeichert. NEXUS BOT erhält die Einstellungen automatisch.",error:"Einstellungen konnten nicht gespeichert werden.",premium:"NEXUS BOT PREMIUM",mentionCustom:"Eigene Nachricht bei Erwähnung",mentionHelp:"Verwende {user}, {reason} und {duration}. Leer lassen für die Standardnachricht.",returnCustom:"Eigene Rückkehrnachricht",returnHelp:"Verwende {user} und {duration}. Leer lassen für die Standardnachricht.",locked:"Mit NEXUS BOT PREMIUM verfügbar."},
  it: {back:"Torna ai moduli",eyebrow:"CONFIGURAZIONE SERVER",title:"Sistema AFK",description:"Gestisci gli stati di assenza e gli avvisi automatici.",enabled:"Attiva il modulo AFK",enabledHelp:"Consente ai membri di impostare l'assenza con /afk.",mentions:"Avvisa quando viene menzionato un membro assente",mentionsHelp:"NEXUS BOT risponderà con un embed che mostra il motivo e la durata.",clear:"Rimuovi AFK quando il membro scrive",clearHelp:"Lo stato AFK viene rimosso automaticamente quando il membro invia un messaggio.",save:"Salva configurazione",saving:"Salvataggio…",loading:"Caricamento…",saved:"Configurazione salvata. NEXUS BOT la riceverà automaticamente.",error:"Impossibile salvare la configurazione.",premium:"NEXUS BOT PREMIUM",mentionCustom:"Messaggio personalizzato quando viene menzionato",mentionHelp:"Usa {user}, {reason} e {duration}. Lascia vuoto per il messaggio predefinito.",returnCustom:"Messaggio personalizzato al ritorno",returnHelp:"Usa {user} e {duration}. Lascia vuoto per il messaggio predefinito.",locked:"Disponibile con NEXUS BOT PREMIUM."},
  pt: {back:"Voltar aos módulos",eyebrow:"CONFIGURAÇÃO DO SERVIDOR",title:"Sistema AFK",description:"Gere estados de ausência e avisos automáticos.",enabled:"Ativar módulo AFK",enabledHelp:"Permite que os membros indiquem ausência com /afk.",mentions:"Avisar quando mencionarem um membro ausente",mentionsHelp:"O NEXUS BOT responderá com um embed indicando o motivo e a duração.",clear:"Remover AFK quando o membro voltar a escrever",clearHelp:"O estado AFK é removido automaticamente quando o membro envia uma mensagem.",save:"Guardar configuração",saving:"A guardar…",loading:"A carregar…",saved:"Configuração guardada. O NEXUS BOT irá recebê-la automaticamente.",error:"Não foi possível guardar a configuração.",premium:"NEXUS BOT PREMIUM",mentionCustom:"Mensagem personalizada ao mencionar",mentionHelp:"Usa {user}, {reason} e {duration}. Deixa vazio para usar a mensagem padrão.",returnCustom:"Mensagem personalizada ao regressar",returnHelp:"Usa {user} e {duration}. Deixa vazio para usar a mensagem padrão.",locked:"Disponível com NEXUS BOT PREMIUM."}
};

export default function AFKPage({ onBack, language, guildId }: Props) {
  const t = copy[language] || copy.es;
  const [config, setConfig] = useState<Config>(defaults);
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/afk", { credentials: "same-origin", cache: "no-store" })
      .then(async response => {
        const body = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(body.error || t.error);
        return body;
      })
      .then(body => { if (active) { setConfig({ ...defaults, ...(body.config || {}) }); setIsPremium(Boolean(body.isPremium)); } })
      .catch(error => { if (active) setMessage(error.message || t.error); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId, language]);
  async function save() {
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/afk", {
        method: "PUT", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isPremium ? config : { enabled: config.enabled, notify_mentions: config.notify_mentions, auto_clear_on_message: config.auto_clear_on_message })
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || t.error);
      setConfig({ ...defaults, ...(body.config || config) });
      setIsPremium(Boolean(body.isPremium));
      setMessage(t.saved);
    } catch (error: any) { setMessage(error.message || t.error); }
    finally { setSaving(false); }
  }
  const toggle = (key: "enabled" | "notify_mentions" | "auto_clear_on_message", title: string, help: string) => (
    <label className="settings-toggle-row">
      <span><strong>{title}</strong><small>{help}</small></span>
      <input type="checkbox" checked={config[key]} onChange={event => setConfig(value => ({ ...value, [key]: event.target.checked }))}/>
    </label>
  );
  return <div className="module-page">
    <button className="back-link" onClick={onBack}>‹ {t.back}</button>
    <div className="page-heading"><div><span className="eyebrow">{t.eyebrow}</span><h1>{t.title}</h1><p>{t.description}</p></div></div>
    {loading ? <div className="empty-state">{t.loading}</div> : <>
      <section className="content-card community-role-card">
        <div className="card-heading"><div><h3>{t.title}</h3><p>{t.description}</p></div></div>
        {toggle("enabled", t.enabled, t.enabledHelp)}
        {toggle("notify_mentions", t.mentions, t.mentionsHelp)}
        {toggle("auto_clear_on_message", t.clear, t.clearHelp)}
      </section>
      <section className="content-card community-role-card">
        <div className="card-heading"><div><h3>{t.premium}</h3><p>{isPremium ? t.premium : t.locked}</p></div></div>
        <label className="settings-toggle-row">
          <span><strong>{t.mentionCustom}</strong><small>{t.mentionHelp}</small></span>
          <textarea maxLength={1500} rows={3} value={config.mention_message} disabled={!isPremium} onChange={event => setConfig(value => ({ ...value, mention_message: event.target.value }))}/>
        </label>
        <label className="settings-toggle-row">
          <span><strong>{t.returnCustom}</strong><small>{t.returnHelp}</small></span>
          <textarea maxLength={1500} rows={3} value={config.return_message} disabled={!isPremium} onChange={event => setConfig(value => ({ ...value, return_message: event.target.value }))}/>
        </label>
      </section>
      <div className="levels-save-row"><button className="primary-button" onClick={() => void save()} disabled={saving}>{saving ? t.saving : t.save}</button>{message && <span className="soft-status">{message}</span>}</div>
    </>}
  </div>;
}
