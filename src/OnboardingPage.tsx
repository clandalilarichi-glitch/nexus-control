import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";

type Config = {
  presentation_enabled: boolean;
  presentation_channel_id: string | null;
  presentation_prompt: string;
  presentation_questions: string;
};
const defaults: Config = {
  presentation_enabled: false,
  presentation_channel_id: null,
  presentation_prompt: "¡Demos la bienvenida a {username}! Cuando quieras, cuéntanos algo sobre ti.",
  presentation_questions: "¿Cómo te llamas?\n¿Qué juegos o aficiones tienes?\n¿Qué te gustaría encontrar en esta comunidad?"
};
const labels: Record<string, string[]> = {
  es: ["Volver a módulos","ONBOARDING DE DISCORD","Onboarding","Configura la presentación automática cuando una persona complete el proceso de bienvenida de Discord.","Activar Onboarding","Canal de presentaciones","Mensaje de presentación","Preguntas para nuevos miembros","Guardar configuración","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios al sincronizar.","No se pudo guardar la configuración.","Cargando…","Selecciona un canal","Selecciona un servidor para configurar Onboarding.","Para activarlo, selecciona un canal válido.","Usa {username}, {server} y {membercount} en tus textos.","Si Discord no exige completar Onboarding, la presentación no se bloqueará por ese motivo."],
  en: ["Back to modules","DISCORD ONBOARDING","Onboarding","Configure an automatic introduction after a member completes Discord's onboarding flow.","Enable Onboarding","Introduction channel","Introduction message","Questions for new members","Save settings","Saving…","Settings saved. NEXUS BOT will receive the changes on its next sync.","Could not save settings.","Loading…","Select a channel","Select a server to configure Onboarding.","Select a valid channel to enable it.","Use {username}, {server} and {membercount} in your text.","If Discord does not require onboarding, the introduction will not be blocked."],
  fr: ["Retour aux modules","ONBOARDING DISCORD","Onboarding","Configurez une présentation automatique lorsqu’un membre termine le parcours d’accueil Discord.","Activer Onboarding","Salon de présentation","Message de présentation","Questions pour les nouveaux membres","Enregistrer","Enregistrement…","Paramètres enregistrés. NEXUS BOT recevra les changements à la prochaine synchronisation.","Échec de l’enregistrement.","Chargement…","Choisir un salon","Sélectionnez un serveur pour configurer Onboarding.","Choisissez un salon valide pour l’activer.","Utilisez {username}, {server} et {membercount}.","Si Discord n’exige pas l’onboarding, la présentation ne sera pas bloquée."],
  de: ["Zurück zu Modulen","DISCORD-ONBOARDING","Onboarding","Richte eine automatische Vorstellung ein, sobald ein Mitglied den Discord-Onboarding-Ablauf abgeschlossen hat.","Onboarding aktivieren","Vorstellungskanal","Vorstellungsnachricht","Fragen für neue Mitglieder","Einstellungen speichern","Wird gespeichert…","Gespeichert. NEXUS BOT erhält die Änderungen bei der nächsten Synchronisierung.","Speichern fehlgeschlagen.","Wird geladen…","Kanal auswählen","Wähle einen Server für Onboarding.","Wähle zum Aktivieren einen gültigen Kanal.","Verwende {username}, {server} und {membercount}.","Wenn Discord kein Onboarding verlangt, wird die Vorstellung nicht blockiert."],
  it: ["Torna ai moduli","ONBOARDING DISCORD","Onboarding","Configura una presentazione automatica quando un membro completa il percorso di benvenuto di Discord.","Attiva Onboarding","Canale presentazioni","Messaggio di presentazione","Domande per i nuovi membri","Salva impostazioni","Salvataggio…","Impostazioni salvate. NEXUS BOT riceverà le modifiche alla prossima sincronizzazione.","Impossibile salvare.","Caricamento…","Seleziona un canale","Seleziona un server per configurare Onboarding.","Seleziona un canale valido per attivarlo.","Usa {username}, {server} e {membercount}.","Se Discord non richiede l’onboarding, la presentazione non verrà bloccata."],
  pt: ["Voltar aos módulos","ONBOARDING DO DISCORD","Onboarding","Configura uma apresentação automática quando alguém concluir o processo de boas-vindas do Discord.","Ativar Onboarding","Canal de apresentações","Mensagem de apresentação","Perguntas para novos membros","Guardar configurações","A guardar…","Configurações guardadas. O NEXUS BOT receberá as alterações na próxima sincronização.","Não foi possível guardar.","A carregar…","Selecionar canal","Seleciona um servidor para configurar o Onboarding.","Seleciona um canal válido para ativar.","Usa {username}, {server} e {membercount}.","Se o Discord não exigir onboarding, a apresentação não ficará bloqueada."]
};

export default function OnboardingPage({ onBack, language, guildId }: { onBack: () => void; language: NexusLanguage; guildId: string }) {
  const t = labels[language] || labels.es;
  const [config, setConfig] = useState<Config>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/onboarding", { credentials: "same-origin", cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || t[11]);
        if (active) setConfig({ ...defaults, ...(data.config || {}) });
      })
      .catch(error => { if (active) setMessage(error instanceof Error ? error.message : t[11]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId]);
  async function save() {
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/onboarding", {
        method: "PUT", credentials: "same-origin",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(config)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t[11]);
      setConfig({ ...defaults, ...(data.config || {}) });
      setMessage(t[10]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t[11]);
    } finally { setSaving(false); }
  }
  return <div className="module-page">
    <button className="back-button" onClick={onBack}>← {t[0]}</button>
    <div className="page-heading"><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div>
    {loading ? <p>{t[12]}</p> : <>
      <section className="content-card community-role-card">
        <div className="card-heading"><div><h3>{t[4]}</h3><p>{t[17]}</p></div>
          <button type="button" className={"toggle " + (config.presentation_enabled ? "toggle-on" : "")} role="switch" aria-checked={config.presentation_enabled} onClick={() => setConfig(value => ({ ...value, presentation_enabled: !value.presentation_enabled }))}><span /></button>
        </div>
        <label className="field-label">{t[5]}<DiscordChannelSelect guildId={guildId} language={language} value={config.presentation_channel_id || ""} onChange={value => setConfig(current => ({ ...current, presentation_channel_id: value || null }))}/></label>
        <label className="field-label">{t[6]}<textarea className="community-input" value={config.presentation_prompt} maxLength={1000} onChange={event => setConfig(current => ({ ...current, presentation_prompt: event.target.value }))}/></label>
        <label className="field-label">{t[7]}<textarea className="community-input" value={config.presentation_questions} maxLength={1000} onChange={event => setConfig(current => ({ ...current, presentation_questions: event.target.value }))}/></label>
        <p>{t[18]}</p>
      </section>
      <div className="community-save-row"><span role="status">{message}</span><button type="button" className="primary-button" onClick={() => void save()} disabled={saving}>{saving ? t[9] : t[8]}</button></div>
    </>}
  </div>;
}
