import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";
import DiscordRoleSelect from "./DiscordRoleSelect";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type Config = {
  enabled: boolean;
  announcement_channel_id: string | null;
  staff_role_ids: string[];
  premium_options: { expanded_limit: boolean; custom_reminder: boolean; reminder_minutes: number };
};
const defaults: Config = {
  enabled: false,
  announcement_channel_id: null,
  staff_role_ids: [],
  premium_options: { expanded_limit: false, custom_reminder: false, reminder_minutes: 60 }
};
const labels: Record<string, string[]> = {
  es: ["Volver a módulos","CONFIGURACIÓN DEL SERVIDOR","Calendario y eventos","Organiza eventos, gestiona inscripciones y envía recordatorios automáticos.","Activar módulo","Canal de anuncios de eventos","Roles autorizados para gestionar eventos","Guardar configuración","Cargando…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración.","Selecciona un servidor para configurar Calendario.","FREE","Hasta 3 eventos activos, inscripción mediante botones y recordatorio 15 minutos antes.","PREMIUM","Hasta 25 eventos activos y recordatorios personalizados.","Ampliar límite a 25 eventos activos","Activar recordatorio personalizado","Antelación del recordatorio (minutos)","Los comandos /evento crear, listar, editar y cancelar se utilizan en Discord."],
  en: ["Back to modules","SERVER SETTINGS","Calendar and events","Organize events, manage registrations and send automatic reminders.","Enable module","Event announcement channel","Roles authorized to manage events","Save settings","Loading…","Saving…","Settings saved. NEXUS BOT will receive changes automatically.","Could not save settings.","Select a server to configure Calendar.","FREE","Up to 3 active events, button-based registration and a reminder 15 minutes before.","PREMIUM","Up to 25 active events and custom reminders.","Expand limit to 25 active events","Enable custom reminder","Reminder lead time (minutes)","Use /evento create, list, edit and cancel in Discord."],
  fr: ["Retour aux modules","PARAMÈTRES DU SERVEUR","Calendrier et événements","Organisez des événements, gérez les inscriptions et envoyez des rappels automatiques.","Activer le module","Salon des annonces d’événements","Rôles autorisés à gérer les événements","Enregistrer","Chargement…","Enregistrement…","Paramètres enregistrés. NEXUS BOT recevra les changements.","Impossible d’enregistrer.","Sélectionnez un serveur pour configurer le calendrier.","FREE","Jusqu’à 3 événements actifs, inscription par boutons et rappel 15 minutes avant.","PREMIUM","Jusqu’à 25 événements actifs et rappels personnalisés.","Étendre la limite à 25 événements actifs","Activer le rappel personnalisé","Délai du rappel (minutes)","Utilisez /evento crear, listar, editar et cancelar dans Discord."],
  de: ["Zurück zu Modulen","SERVER-EINSTELLUNGEN","Kalender und Events","Organisiere Events, verwalte Anmeldungen und sende automatische Erinnerungen.","Modul aktivieren","Kanal für Event-Ankündigungen","Rollen zur Verwaltung von Events","Einstellungen speichern","Wird geladen…","Wird gespeichert…","Einstellungen gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Einstellungen konnten nicht gespeichert werden.","Wähle einen Server für die Kalendereinstellungen.","FREE","Bis zu 3 aktive Events, Anmeldung per Schaltfläche und Erinnerung 15 Minuten vorher.","PREMIUM","Bis zu 25 aktive Events und eigene Erinnerungen.","Limit auf 25 aktive Events erhöhen","Eigene Erinnerung aktivieren","Vorlaufzeit der Erinnerung (Minuten)","Verwende /evento crear, listar, editar und cancelar in Discord."],
  it: ["Torna ai moduli","IMPOSTAZIONI DEL SERVER","Calendario ed eventi","Organizza eventi, gestisci le iscrizioni e invia promemoria automatici.","Attiva modulo","Canale degli annunci degli eventi","Ruoli autorizzati a gestire gli eventi","Salva impostazioni","Caricamento…","Salvataggio…","Impostazioni salvate. NEXUS BOT riceverà automaticamente le modifiche.","Impossibile salvare.","Seleziona un server per configurare il Calendario.","FREE","Fino a 3 eventi attivi, iscrizione tramite pulsanti e promemoria 15 minuti prima.","PREMIUM","Fino a 25 eventi attivi e promemoria personalizzati.","Aumenta il limite a 25 eventi attivi","Attiva promemoria personalizzato","Anticipo del promemoria (minuti)","Usa /evento crear, listar, editar e cancelar su Discord."],
  pt: ["Voltar aos módulos","CONFIGURAÇÕES DO SERVIDOR","Calendário e eventos","Organiza eventos, gere inscrições e envia lembretes automáticos.","Ativar módulo","Canal de anúncios de eventos","Cargos autorizados a gerir eventos","Guardar configurações","A carregar…","A guardar…","Configurações guardadas. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar.","Seleciona um servidor para configurar o Calendário.","FREE","Até 3 eventos ativos, inscrição por botões e lembrete 15 minutos antes.","PREMIUM","Até 25 eventos ativos e lembretes personalizados.","Aumentar limite para 25 eventos ativos","Ativar lembrete personalizado","Antecedência do lembrete (minutos)","Usa /evento crear, listar, editar e cancelar no Discord."]
};

export default function CalendarPage({ onBack, language, guildId }: Props) {
  const t = labels[language] || labels.es;
  const [config, setConfig] = useState<Config>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/calendar", { credentials: "same-origin", cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || t[11]);
        if (active) setConfig({ ...defaults, ...(data.config || {}), premium_options: { ...defaults.premium_options, ...(data.config?.premium_options || {}) } });
      })
      .catch(error => { if (active) setMessage(error instanceof Error ? error.message : t[11]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId]);

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/calendar", {
        method: "PUT", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t[11]);
      setConfig({ ...defaults, ...data.config, premium_options: { ...defaults.premium_options, ...(data.config?.premium_options || {}) } });
      setMessage(t[10]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t[11]);
    } finally {
      setSaving(false);
    }
  }

  return <div className="module-page">
    <button className="back-button" onClick={onBack}>← {t[0]}</button>
    <div className="page-heading"><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div>
    {loading ? <p>{t[8]}</p> : <>
      <section className="content-card community-role-card">
        <div className="card-heading"><div><h3>{t[4]}</h3></div>
          <button type="button" className={"toggle " + (config.enabled ? "toggle-on" : "")} role="switch" aria-checked={config.enabled} onClick={() => setConfig(v => ({ ...v, enabled: !v.enabled }))}><span /></button>
        </div>
        <label className="field-label">{t[5]}
          <DiscordChannelSelect guildId={guildId} value={config.announcement_channel_id || ""} onChange={value => setConfig(v => ({ ...v, announcement_channel_id: value || null }))} language={language} allowedTypes={[0,5]} />
        </label>
      </section>
      <section className="content-card community-role-card"><h3>{t[6]}</h3>
        <DiscordRoleSelect guildId={guildId} value={config.staff_role_ids} onChange={value => setConfig(v => ({ ...v, staff_role_ids: value }))} language={language} />
      </section>
      <section className="content-card community-role-card">
        <h3>{t[13]}</h3><p>{t[14]}</p><h3>{t[15]}</h3><p>{t[16]}</p>
        <label className="field-label"><span><input type="checkbox" checked={config.premium_options.expanded_limit} onChange={event => setConfig(v => ({ ...v, premium_options: { ...v.premium_options, expanded_limit: event.target.checked } }))} /> {t[17]}</span></label>
        <label className="field-label"><span><input type="checkbox" checked={config.premium_options.custom_reminder} onChange={event => setConfig(v => ({ ...v, premium_options: { ...v.premium_options, custom_reminder: event.target.checked } }))} /> {t[18]}</span></label>
        <label className="field-label">{t[19]}<input type="number" min={15} max={1440} step={15} value={config.premium_options.reminder_minutes} onChange={event => setConfig(v => ({ ...v, premium_options: { ...v.premium_options, reminder_minutes: Math.max(15, Math.min(1440, Number(event.target.value) || 60)) } }))} /></label>
      </section>
      <p className="soft-status">{t[20]}</p>
      <div className="form-actions"><button className="primary-button" type="button" disabled={saving} onClick={save}>{saving ? t[9] : t[7]}</button></div>
      {message && <p className="soft-status" role="status">{message}</p>}
    </>}
  </div>;
}
