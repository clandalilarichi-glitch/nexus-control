import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type EventName = "member.join" | "member.leave" | "message.delete" | "message.update" | "channel.create" | "channel.delete" | "role.create" | "role.delete";
type Webhook = {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  events: EventName[];
  secret: string;
  secretConfigured: boolean;
};
type ConfigResponse = { config?: { webhooks?: Array<Omit<Webhook, "secret">> }; isPremium?: boolean; limits?: { webhooks?: number } };

const EVENT_NAMES: EventName[] = [
  "member.join", "member.leave", "message.delete", "message.update",
  "channel.create", "channel.delete", "role.create", "role.delete"
];
const FREE_EVENTS = new Set<EventName>(["member.join", "member.leave"]);
const words: Record<string, Record<string, string>> = {
  es: { back:"Volver a módulos", eyebrow:"CONFIGURACIÓN DEL SERVIDOR", title:"API e integraciones", desc:"Conecta NEXUS BOT con servicios externos mediante webhooks HTTPS firmados.", add:"Añadir webhook", save:"Guardar configuración", saving:"Guardando…", loading:"Cargando configuración…", saved:"Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.", noGuild:"Selecciona un servidor para configurar las integraciones.", name:"Nombre de la integración", url:"URL HTTPS de destino", enabled:"Webhook activo", events:"Eventos que se enviarán", secret:"Secreto de firma", secretPlaceholder:"Genera un secreto o pega uno propio (mínimo 32 caracteres)", generate:"Generar / renovar", copy:"Copiar secreto", copied:"Secreto copiado. Guárdalo ahora: no volverá a mostrarse.", secretStored:"Hay un secreto guardado. Por seguridad no se puede volver a consultar; puedes renovarlo.", newSecret:"Secreto nuevo: cópialo y guárdalo antes de salir.", remove:"Eliminar", free:"FREE: 1 webhook y eventos de entrada/salida de miembros.", premium:"PREMIUM: hasta 10 webhooks y todos los eventos disponibles.", upgrade:"Los eventos avanzados y las conexiones adicionales requieren PREMIUM.", security:"Seguridad", securityText:"Solo se aceptan destinos HTTPS públicos. Cada entrega incluye una firma HMAC-SHA256, marca temporal e identificador único. No se envían tokens de Discord ni contenido de mensajes.", empty:"Todavía no hay webhooks configurados.", statusOn:"Activo", statusOff:"Pausado", event_member_join:"Miembro entra", event_member_leave:"Miembro sale", event_message_delete:"Mensaje eliminado", event_message_update:"Mensaje editado", event_channel_create:"Canal creado", event_channel_delete:"Canal eliminado", event_role_create:"Rol creado", event_role_delete:"Rol eliminado", error:"No se pudo completar la operación.", secretRequired:"Genera un secreto para guardar un webhook nuevo." },
  en: { back:"Back to modules", eyebrow:"SERVER SETTINGS", title:"API & integrations", desc:"Connect NEXUS BOT to external services through signed HTTPS webhooks.", add:"Add webhook", save:"Save settings", saving:"Saving…", loading:"Loading settings…", saved:"Settings saved. NEXUS BOT will receive the changes automatically.", noGuild:"Select a server to configure integrations.", name:"Integration name", url:"HTTPS destination URL", enabled:"Webhook enabled", events:"Events to send", secret:"Signing secret", secretPlaceholder:"Generate a secret or enter your own (at least 32 characters)", generate:"Generate / rotate", copy:"Copy secret", copied:"Secret copied. Store it now: it will not be shown again.", secretStored:"A secret is stored. For security it cannot be retrieved; you can rotate it.", newSecret:"New secret: copy and store it before leaving.", remove:"Remove", free:"FREE: 1 webhook and member join/leave events.", premium:"PREMIUM: up to 10 webhooks and all available events.", upgrade:"Advanced events and additional connections require PREMIUM.", security:"Security", securityText:"Only public HTTPS destinations are accepted. Each delivery includes an HMAC-SHA256 signature, timestamp and unique ID. Discord tokens and message content are never sent.", empty:"No webhooks configured yet.", statusOn:"Active", statusOff:"Paused", event_member_join:"Member joins", event_member_leave:"Member leaves", event_message_delete:"Message deleted", event_message_update:"Message edited", event_channel_create:"Channel created", event_channel_delete:"Channel deleted", event_role_create:"Role created", event_role_delete:"Role deleted", error:"The operation could not be completed.", secretRequired:"Generate a secret before saving a new webhook." },
  fr: { back:"Retour aux modules", eyebrow:"PARAMÈTRES DU SERVEUR", title:"API et intégrations", desc:"Connectez NEXUS BOT à des services externes avec des webhooks HTTPS signés.", add:"Ajouter un webhook", save:"Enregistrer", saving:"Enregistrement…", loading:"Chargement…", saved:"Paramètres enregistrés. NEXUS BOT recevra automatiquement les changements.", noGuild:"Sélectionnez un serveur pour configurer les intégrations.", name:"Nom de l’intégration", url:"URL HTTPS de destination", enabled:"Webhook activé", events:"Événements envoyés", secret:"Secret de signature", secretPlaceholder:"Générez un secret ou saisissez le vôtre (32 caractères minimum)", generate:"Générer / renouveler", copy:"Copier le secret", copied:"Secret copié. Conservez-le : il ne sera plus affiché.", secretStored:"Un secret est enregistré. Il ne peut pas être récupéré ; vous pouvez le renouveler.", newSecret:"Nouveau secret : copiez-le et conservez-le avant de quitter.", remove:"Supprimer", free:"FREE : 1 webhook et événements d’arrivée/de départ.", premium:"PREMIUM : jusqu’à 10 webhooks et tous les événements.", upgrade:"Les événements avancés et les connexions supplémentaires nécessitent PREMIUM.", security:"Sécurité", securityText:"Seules les destinations HTTPS publiques sont acceptées. Chaque envoi inclut une signature HMAC-SHA256, un horodatage et un identifiant unique. Aucun jeton Discord ni contenu de message n’est envoyé.", empty:"Aucun webhook configuré.", statusOn:"Actif", statusOff:"En pause", event_member_join:"Arrivée d’un membre", event_member_leave:"Départ d’un membre", event_message_delete:"Message supprimé", event_message_update:"Message modifié", event_channel_create:"Salon créé", event_channel_delete:"Salon supprimé", event_role_create:"Rôle créé", event_role_delete:"Rôle supprimé", error:"L’opération a échoué.", secretRequired:"Générez un secret avant d’enregistrer un nouveau webhook." },
  de: { back:"Zurück zu Modulen", eyebrow:"SERVER-EINSTELLUNGEN", title:"API & Integrationen", desc:"Verbinde NEXUS BOT über signierte HTTPS-Webhooks mit externen Diensten.", add:"Webhook hinzufügen", save:"Einstellungen speichern", saving:"Speichert…", loading:"Einstellungen werden geladen…", saved:"Gespeichert. NEXUS BOT erhält die Änderungen automatisch.", noGuild:"Wähle einen Server für die Integrationen aus.", name:"Integrationsname", url:"HTTPS-Ziel-URL", enabled:"Webhook aktiviert", events:"Zu sendende Ereignisse", secret:"Signaturgeheimnis", secretPlaceholder:"Geheimnis generieren oder eigenes eingeben (mindestens 32 Zeichen)", generate:"Generieren / erneuern", copy:"Geheimnis kopieren", copied:"Geheimnis kopiert. Sicher speichern; es wird nicht erneut angezeigt.", secretStored:"Ein Geheimnis ist gespeichert. Es kann nicht abgerufen, aber erneuert werden.", newSecret:"Neues Geheimnis: vor dem Verlassen kopieren und speichern.", remove:"Entfernen", free:"FREE: 1 Webhook und Mitglieder-Beitritt/-Austritt.", premium:"PREMIUM: bis zu 10 Webhooks und alle verfügbaren Ereignisse.", upgrade:"Erweiterte Ereignisse und zusätzliche Verbindungen benötigen PREMIUM.", security:"Sicherheit", securityText:"Nur öffentliche HTTPS-Ziele sind erlaubt. Jede Zustellung enthält eine HMAC-SHA256-Signatur, einen Zeitstempel und eine eindeutige ID. Discord-Tokens und Nachrichteninhalte werden nie gesendet.", empty:"Noch keine Webhooks konfiguriert.", statusOn:"Aktiv", statusOff:"Pausiert", event_member_join:"Mitglied tritt bei", event_member_leave:"Mitglied verlässt", event_message_delete:"Nachricht gelöscht", event_message_update:"Nachricht bearbeitet", event_channel_create:"Kanal erstellt", event_channel_delete:"Kanal gelöscht", event_role_create:"Rolle erstellt", event_role_delete:"Rolle gelöscht", error:"Der Vorgang konnte nicht abgeschlossen werden.", secretRequired:"Erzeuge vor dem Speichern eines neuen Webhooks ein Geheimnis." },
  it: { back:"Torna ai moduli", eyebrow:"IMPOSTAZIONI SERVER", title:"API e integrazioni", desc:"Collega NEXUS BOT ai servizi esterni tramite webhook HTTPS firmati.", add:"Aggiungi webhook", save:"Salva configurazione", saving:"Salvataggio…", loading:"Caricamento…", saved:"Configurazione salvata. NEXUS BOT riceverà automaticamente le modifiche.", noGuild:"Seleziona un server per configurare le integrazioni.", name:"Nome integrazione", url:"URL HTTPS di destinazione", enabled:"Webhook attivo", events:"Eventi da inviare", secret:"Segreto di firma", secretPlaceholder:"Genera un segreto o inseriscine uno (almeno 32 caratteri)", generate:"Genera / rinnova", copy:"Copia segreto", copied:"Segreto copiato. Conservalo: non verrà mostrato di nuovo.", secretStored:"È salvato un segreto. Non può essere recuperato, ma puoi rinnovarlo.", newSecret:"Nuovo segreto: copialo e conservalo prima di uscire.", remove:"Elimina", free:"FREE: 1 webhook ed eventi di ingresso/uscita membri.", premium:"PREMIUM: fino a 10 webhook e tutti gli eventi disponibili.", upgrade:"Eventi avanzati e connessioni aggiuntive richiedono PREMIUM.", security:"Sicurezza", securityText:"Sono accettate solo destinazioni HTTPS pubbliche. Ogni invio include una firma HMAC-SHA256, timestamp e ID univoco. Non vengono inviati token Discord né contenuti dei messaggi.", empty:"Nessun webhook configurato.", statusOn:"Attivo", statusOff:"In pausa", event_member_join:"Membro entra", event_member_leave:"Membro esce", event_message_delete:"Messaggio eliminato", event_message_update:"Messaggio modificato", event_channel_create:"Canale creato", event_channel_delete:"Canale eliminato", event_role_create:"Ruolo creato", event_role_delete:"Ruolo eliminato", error:"Impossibile completare l’operazione.", secretRequired:"Genera un segreto prima di salvare un nuovo webhook." },
  pt: { back:"Voltar aos módulos", eyebrow:"DEFINIÇÕES DO SERVIDOR", title:"API e integrações", desc:"Liga o NEXUS BOT a serviços externos através de webhooks HTTPS assinados.", add:"Adicionar webhook", save:"Guardar configuração", saving:"A guardar…", loading:"A carregar…", saved:"Configuração guardada. O NEXUS BOT receberá as alterações automaticamente.", noGuild:"Seleciona um servidor para configurar as integrações.", name:"Nome da integração", url:"URL HTTPS de destino", enabled:"Webhook ativo", events:"Eventos a enviar", secret:"Segredo de assinatura", secretPlaceholder:"Gera um segredo ou introduz o teu (mínimo 32 caracteres)", generate:"Gerar / renovar", copy:"Copiar segredo", copied:"Segredo copiado. Guarda-o: não será mostrado novamente.", secretStored:"Existe um segredo guardado. Não pode ser recuperado, mas podes renová-lo.", newSecret:"Novo segredo: copia-o e guarda-o antes de sair.", remove:"Eliminar", free:"FREE: 1 webhook e eventos de entrada/saída de membros.", premium:"PREMIUM: até 10 webhooks e todos os eventos disponíveis.", upgrade:"Eventos avançados e ligações adicionais requerem PREMIUM.", security:"Segurança", securityText:"Só são aceites destinos HTTPS públicos. Cada envio inclui uma assinatura HMAC-SHA256, data/hora e ID único. Não são enviados tokens Discord nem conteúdo de mensagens.", empty:"Ainda não existem webhooks configurados.", statusOn:"Ativo", statusOff:"Em pausa", event_member_join:"Membro entra", event_member_leave:"Membro sai", event_message_delete:"Mensagem eliminada", event_message_update:"Mensagem editada", event_channel_create:"Canal criado", event_channel_delete:"Canal eliminado", event_role_create:"Cargo criado", event_role_delete:"Cargo eliminado", error:"Não foi possível concluir a operação.", secretRequired:"Gera um segredo antes de guardar um webhook novo." }
};

function newSecret() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), value => value.toString(16).padStart(2, "0")).join("");
}
function newWebhook(index: number): Webhook {
  return { id: crypto.randomUUID(), name: "Integración " + index, url: "", enabled: true, events: ["member.join"], secret: newSecret(), secretConfigured: false };
}

export default function ApiPage({ onBack, language, guildId }: Props) {
  const t = words[language] || words.es;
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [isPremium, setIsPremium] = useState(false);
  const [maximum, setMaximum] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState(false);

  useEffect(() => {
    if (!guildId) { setLoading(false); return; }
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/api", { credentials: "same-origin", cache: "no-store" })
      .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || t.error);
        return data as ConfigResponse;
      })
      .then(data => {
        if (!active) return;
        setWebhooks((data.config?.webhooks || []).map(item => ({ ...item, secret: "" })));
        setIsPremium(Boolean(data.isPremium));
        setMaximum(data.limits?.webhooks || (data.isPremium ? 10 : 1));
      })
      .catch(error => { if (active) { setMessage(error instanceof Error ? error.message : t.error); setMessageError(true); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId]);

  const update = (id: string, patch: Partial<Webhook>) => setWebhooks(current => current.map(item => item.id === id ? { ...item, ...patch } : item));
  const toggleEvent = (webhook: Webhook, event: EventName) => {
    if (!isPremium && !FREE_EVENTS.has(event)) return;
    const events = webhook.events.includes(event) ? webhook.events.filter(value => value !== event) : [...webhook.events, event];
    update(webhook.id, { events });
  };
  const save = async () => {
    if (!guildId || saving) return;
    setSaving(true); setMessage(""); setMessageError(false);
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/api", {
        method: "PUT", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ webhooks: webhooks.map(({ secretConfigured, ...item }) => item) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || t.error);
      const secrets = new Map(webhooks.map(item => [item.id, item.secret]));
      setWebhooks((data.config?.webhooks || []).map((item: Omit<Webhook, "secret">) => ({
        ...item, secret: secrets.get(item.id) || ""
      })));
      setIsPremium(Boolean(data.isPremium));
      setMaximum(data.limits?.webhooks || (data.isPremium ? 10 : 1));
      setMessage(t.saved);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.error);
      setMessageError(true);
    } finally { setSaving(false); }
  };
  const copySecret = async (secret: string) => {
    try { await navigator.clipboard.writeText(secret); setMessage(t.copied); setMessageError(false); }
    catch { setMessage("No se pudo copiar. Selecciona el secreto y cópialo manualmente."); setMessageError(true); }
  };

  if (!guildId) return <div className="empty-state">{t.noGuild}</div>;
  return <div className="levels-page">
    <button className="back-link" onClick={onBack}>‹ {t.back}</button>
    <div className="page-heading"><div><span className="eyebrow">{t.eyebrow}</span><h1>{t.title}</h1><p>{t.desc}</p></div></div>
    <section className="content-card community-role-card levels-card">
      <div className="card-heading"><div><h3>{isPremium ? t.premium : t.free}</h3><p>{t.upgrade}</p></div><span className="soft-status">{isPremium ? "PREMIUM" : "FREE"}</span></div>
      {loading ? <div className="empty-state">{t.loading}</div> : <>
        {webhooks.length === 0 && <div className="empty-state">{t.empty}</div>}
        {webhooks.map((webhook, index) => <section className="content-card community-role-card levels-card" key={webhook.id}>
          <div className="card-heading">
            <div><h3>{webhook.name || ("Webhook " + (index + 1))}</h3><p>{webhook.enabled ? t.statusOn : t.statusOff}</p></div>
            <button type="button" className={`toggle ${webhook.enabled ? "toggle-on" : ""}`} role="switch" aria-checked={webhook.enabled} onClick={() => update(webhook.id, { enabled: !webhook.enabled })}><span /></button>
          </div>
          <div className="community-form-grid levels-fields">
            <label className="field-label">{t.name}<input maxLength={60} value={webhook.name} onChange={event => update(webhook.id, { name: event.target.value })} /></label>
            <label className="field-label">{t.url}<input type="url" maxLength={2048} value={webhook.url} onChange={event => update(webhook.id, { url: event.target.value })} placeholder="https://example.com/nexus/webhook" /></label>
          </div>
          <div className="field-label">{t.events}</div>
          <div className="community-form-grid levels-fields">
            {EVENT_NAMES.map(event => <label className="field-label" key={event}>
              <span><input type="checkbox" checked={webhook.events.includes(event)} disabled={!isPremium && !FREE_EVENTS.has(event)} onChange={() => toggleEvent(webhook, event)} /> {t["event_" + event.replace(".", "_")]}</span>
            </label>)}
          </div>
          <label className="field-label">{t.secret}<input type="text" autoComplete="off" spellCheck={false} value={webhook.secret} placeholder={webhook.secretConfigured ? t.secretStored : t.secretPlaceholder} onChange={event => update(webhook.id, { secret: event.target.value })} /></label>
          <div className="levels-save-row">
            <button type="button" className="secondary-button" onClick={() => update(webhook.id, { secret: newSecret(), secretConfigured: false })}>{t.generate}</button>
            {webhook.secret && <button type="button" className="secondary-button" onClick={() => void copySecret(webhook.secret)}>{t.copy}</button>}
            <button type="button" className="secondary-button" onClick={() => setWebhooks(current => current.filter(item => item.id !== webhook.id))}>{t.remove}</button>
          </div>
          {webhook.secret && <p className="soft-status">{t.newSecret}</p>}
          {!webhook.secret && webhook.secretConfigured && <p className="soft-status">{t.secretStored}</p>}
        </section>)}
        <div className="levels-save-row">
          <button type="button" className="secondary-button" disabled={webhooks.length >= maximum} onClick={() => setWebhooks(current => [...current, newWebhook(current.length + 1)])}>{t.add}</button>
          <button type="button" className="primary-button" disabled={saving} onClick={() => void save()}>{saving ? t.saving : t.save}</button>
        </div>
        {message && <p className={messageError ? "soft-status error-text" : "soft-status"}>{message}</p>}
      </>}
    </section>
    <section className="content-card community-role-card levels-card">
      <div className="card-heading"><h3>{t.security}</h3></div>
      <p className="soft-status">{t.securityText}</p>
    </section>
  </div>;
}
