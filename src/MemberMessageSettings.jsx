import { useEffect, useMemo, useState } from "react";
import { Check, Image as ImageIcon, LoaderCircle, Save, UserRound, DoorOpen } from "lucide-react";

const COPY = {
  es: {
    titleWelcome: "Configuración de Bienvenidas",
    titleGoodbye: "Configuración de Despedidas",
    introWelcome: "Personaliza el mensaje que recibirá cada nuevo miembro.",
    introGoodbye: "Personaliza el mensaje que se publicará cuando alguien abandone el servidor.",
    welcomeEnabled: "Activar mensajes de bienvenida",
    goodbyeEnabled: "Activar mensajes de despedida",
    channel: "Canal de Discord",
    channelSelect: "Selecciona un canal",
    loadingChannels: "Cargando canales...",
    noChannels: "No hay canales disponibles donde NEXUS BOT pueda enviar mensajes.",
    channelsError: "No se pudieron cargar los canales de Discord.",
    savedChannelUnavailable: "Canal guardado (no disponible)",
    channelHelp: "Pega el ID del canal donde se publicarán los mensajes. Activa el modo desarrollador en Discord para copiarlo.",
    message: "Mensaje personalizado",
    mention: "Mencionar al nuevo miembro",
    image: "URL de imagen (opcional)",
    imageHelp: "Debe ser una dirección HTTPS pública.",
    variables: "Variables disponibles",
    preview: "Vista previa",
    save: "Guardar configuración",
    saving: "Guardando...",
    loading: "Cargando configuración...",
    saved: "Configuración guardada correctamente.",
    noGuild: "Selecciona un servidor para configurar este módulo.",
    error: "No se pudo cargar la configuración.",
    defaultWelcome: "¡Bienvenido {usuario} a {servidor}! Ya somos {miembros} miembros.",
    defaultGoodbye: "¡{usuario} ha salido de {servidor}!"
  },
  en: {
    titleWelcome: "Welcome settings",
    titleGoodbye: "Goodbye settings",
    introWelcome: "Customize the message every new member receives.",
    introGoodbye: "Customize the message posted when someone leaves the server.",
    welcomeEnabled: "Enable welcome messages",
    goodbyeEnabled: "Enable goodbye messages",
    channel: "Discord channel",
    channelSelect: "Select a channel",
    loadingChannels: "Loading channels...",
    noChannels: "No channels are available where NEXUS BOT can send messages.",
    channelsError: "Could not load Discord channels.",
    savedChannelUnavailable: "Saved channel (unavailable)",
    channelHelp: "Paste the ID of the channel where messages will be posted. Enable Developer Mode in Discord to copy it.",
    message: "Custom message",
    mention: "Mention the new member",
    image: "Image URL (optional)",
    imageHelp: "Must be a public HTTPS address.",
    variables: "Available variables",
    preview: "Preview",
    save: "Save settings",
    saving: "Saving...",
    loading: "Loading settings...",
    saved: "Settings saved successfully.",
    noGuild: "Select a server to configure this module.",
    error: "Could not load settings.",
    defaultWelcome: "Welcome {usuario} to {servidor}! We are now {miembros} members.",
    defaultGoodbye: "{usuario} has left {servidor}!"
  },
  fr: {
    titleWelcome: "Paramètres de bienvenue",
    titleGoodbye: "Paramètres de départ",
    introWelcome: "Personnalisez le message reçu par chaque nouveau membre.",
    introGoodbye: "Personnalisez le message publié lorsqu'un membre quitte le serveur.",
    welcomeEnabled: "Activer les messages de bienvenue",
    goodbyeEnabled: "Activer les messages de départ",
    channel: "Salon Discord",
    channelSelect: "Sélectionnez un salon",
    loadingChannels: "Chargement des salons...",
    noChannels: "Aucun salon disponible où NEXUS BOT peut envoyer des messages.",
    channelsError: "Impossible de charger les salons Discord.",
    savedChannelUnavailable: "Salon enregistré (indisponible)",
    channelHelp: "Collez l'ID du salon. Activez le mode développeur dans Discord pour le copier.",
    message: "Message personnalisé",
    mention: "Mentionner le nouveau membre",
    image: "URL de l'image (facultatif)",
    imageHelp: "Une adresse HTTPS publique est requise.",
    variables: "Variables disponibles",
    preview: "Aperçu",
    save: "Enregistrer",
    saving: "Enregistrement...",
    loading: "Chargement...",
    saved: "Configuration enregistrée.",
    noGuild: "Sélectionnez un serveur pour configurer ce module.",
    error: "Impossible de charger la configuration.",
    defaultWelcome: "Bienvenue {usuario} sur {servidor} ! Nous sommes {miembros} membres.",
    defaultGoodbye: "{usuario} a quitté {servidor} !"
  },
  de: {
    titleWelcome: "Willkommens-Einstellungen",
    titleGoodbye: "Abschieds-Einstellungen",
    introWelcome: "Passe die Nachricht für neue Mitglieder an.",
    introGoodbye: "Passe die Nachricht an, die beim Verlassen des Servers gesendet wird.",
    welcomeEnabled: "Willkommensnachrichten aktivieren",
    goodbyeEnabled: "Abschiedsnachrichten aktivieren",
    channel: "Discord-Kanal",
    channelSelect: "Kanal auswählen",
    loadingChannels: "Kanäle werden geladen...",
    noChannels: "Keine Kanäle verfügbar, in denen NEXUS BOT Nachrichten senden kann.",
    channelsError: "Discord-Kanäle konnten nicht geladen werden.",
    savedChannelUnavailable: "Gespeicherter Kanal (nicht verfügbar)",
    channelHelp: "Füge die Kanal-ID ein. Aktiviere den Entwicklermodus in Discord, um sie zu kopieren.",
    message: "Eigene Nachricht",
    mention: "Neues Mitglied erwähnen",
    image: "Bild-URL (optional)",
    imageHelp: "Eine öffentliche HTTPS-Adresse ist erforderlich.",
    variables: "Verfügbare Variablen",
    preview: "Vorschau",
    save: "Einstellungen speichern",
    saving: "Speichern...",
    loading: "Einstellungen werden geladen...",
    saved: "Einstellungen gespeichert.",
    noGuild: "Wähle einen Server aus, um dieses Modul einzurichten.",
    error: "Einstellungen konnten nicht geladen werden.",
    defaultWelcome: "Willkommen {usuario} auf {servidor}! Wir sind jetzt {miembros} Mitglieder.",
    defaultGoodbye: "{usuario} hat {servidor} verlassen!"
  },
  it: {
    titleWelcome: "Impostazioni benvenuto",
    titleGoodbye: "Impostazioni uscita",
    introWelcome: "Personalizza il messaggio ricevuto da ogni nuovo membro.",
    introGoodbye: "Personalizza il messaggio pubblicato quando qualcuno lascia il server.",
    welcomeEnabled: "Attiva i messaggi di benvenuto",
    goodbyeEnabled: "Attiva i messaggi di uscita",
    channel: "Canale Discord",
    channelSelect: "Seleziona un canale",
    loadingChannels: "Caricamento canali...",
    noChannels: "Nessun canale disponibile in cui NEXUS BOT possa inviare messaggi.",
    channelsError: "Impossibile caricare i canali Discord.",
    savedChannelUnavailable: "Canale salvato (non disponibile)",
    channelHelp: "Incolla l'ID del canale. Attiva la modalità sviluppatore su Discord per copiarlo.",
    message: "Messaggio personalizzato",
    mention: "Menziona il nuovo membro",
    image: "URL immagine (facoltativo)",
    imageHelp: "È richiesto un indirizzo HTTPS pubblico.",
    variables: "Variabili disponibili",
    preview: "Anteprima",
    save: "Salva configurazione",
    saving: "Salvataggio...",
    loading: "Caricamento configurazione...",
    saved: "Configurazione salvata.",
    noGuild: "Seleziona un server per configurare questo modulo.",
    error: "Impossibile caricare la configurazione.",
    defaultWelcome: "Benvenuto {usuario} su {servidor}! Ora siamo {miembros} membri.",
    defaultGoodbye: "{usuario} ha lasciato {servidor}!"
  },
  pt: {
    titleWelcome: "Configuração de boas-vindas",
    titleGoodbye: "Configuração de despedidas",
    introWelcome: "Personaliza a mensagem recebida por cada novo membro.",
    introGoodbye: "Personaliza a mensagem publicada quando alguém sai do servidor.",
    welcomeEnabled: "Ativar mensagens de boas-vindas",
    goodbyeEnabled: "Ativar mensagens de despedida",
    channel: "Canal do Discord",
    channelSelect: "Seleciona um canal",
    loadingChannels: "A carregar canais...",
    noChannels: "Não há canais disponíveis onde o NEXUS BOT possa enviar mensagens.",
    channelsError: "Não foi possível carregar os canais do Discord.",
    savedChannelUnavailable: "Canal guardado (indisponível)",
    channelHelp: "Cola o ID do canal. Ativa o modo de programador no Discord para o copiar.",
    message: "Mensagem personalizada",
    mention: "Mencionar o novo membro",
    image: "URL da imagem (opcional)",
    imageHelp: "É necessário um endereço HTTPS público.",
    variables: "Variáveis disponíveis",
    preview: "Pré-visualização",
    save: "Guardar configuração",
    saving: "A guardar...",
    loading: "A carregar configuração...",
    saved: "Configuração guardada.",
    noGuild: "Seleciona um servidor para configurar este módulo.",
    error: "Não foi possível carregar a configuração.",
    defaultWelcome: "Bem-vindo {usuario} a {servidor}! Somos agora {miembros} membros.",
    defaultGoodbye: "{usuario} saiu de {servidor}!"
  }
};

const fieldStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "12px 13px",
  borderRadius: "10px",
  border: "1px solid rgba(86,140,255,0.3)",
  background: "#111426",
  color: "#f4f6ff",
  outline: "none"
};

export default function MemberMessageSettings({ kind, guild, language = "es", embedded = false }) {
  const isWelcome = kind === "welcome";
  const copy = COPY[language] || COPY.es;
  const [settings, setSettings] = useState({
    enabled: false,
    channel_id: "",
    message_template: isWelcome ? copy.defaultWelcome : copy.defaultGoodbye,
    mention_member: true,
    image_url: ""
  });
  const [loading, setLoading] = useState(false);
  const [channels, setChannels] = useState([]);
  const [channelsLoading, setChannelsLoading] = useState(false);
  const [channelsError, setChannelsError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    if (!guild?.id) {
      setError(copy.noGuild);
      return () => { active = false; };
    }

    async function load() {
      setLoading(true);
      setChannelsLoading(true);
      setError("");
      setChannelsError("");
      try {
        const [response, channelResponse] = await Promise.all([
          fetch(`/api/guilds/${guild.id}/${kind}`, { credentials: "include" }),
          fetch(`/api/guilds/${guild.id}/channels`, { credentials: "include" })
        ]);
        const data = await response.json();
        const channelData = await channelResponse.json();
        if (!response.ok) throw new Error(data.message || copy.error);
        if (active) {
          setSettings({
            enabled: Boolean(data.settings?.enabled),
            channel_id: data.settings?.channel_id || "",
            message_template: data.settings?.message_template || (isWelcome ? copy.defaultWelcome : copy.defaultGoodbye),
            mention_member: data.settings?.mention_member !== false,
            image_url: data.settings?.image_url || ""
          });
          if (channelResponse.ok && Array.isArray(channelData.channels)) {
            setChannels(channelData.channels);
            setChannelsError("");
          } else {
            setChannels([]);
            setChannelsError(channelData.message || copy.channelsError);
          }
        }
      } catch (err) {
        if (active) setError(err.message || copy.error);
      } finally {
        if (active) {
          setLoading(false);
          setChannelsLoading(false);
        }
      }
    }

    load();
    return () => { active = false; };
  }, [guild?.id, kind, language]);

  const preview = useMemo(() => {
    return settings.message_template
      .replaceAll("{usuario}", "UsuarioEjemplo")
      .replaceAll("{servidor}", guild?.name || "Nexus Gaming")
      .replaceAll("{miembros}", "125");
  }, [settings.message_template, guild?.name]);

  function update(field, value) {
    setSettings(current => ({ ...current, [field]: value }));
    setNotice("");
  }

  async function save() {
    if (!guild?.id || saving) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/guilds/${guild.id}/${kind}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || copy.error);
      setSettings(current => ({ ...current, ...data.settings }));
      setNotice(data.message || copy.saved);
    } catch (err) {
      setError(err.message || copy.error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {!embedded && (
      <div className="welcome">
        <div>
          <span className="eyebrow">
            {isWelcome ? <UserRound size={14} /> : <DoorOpen size={14} />}
            {" "}NEXUS CONTROL · FREE
          </span>
          <h1>{isWelcome ? copy.titleWelcome : copy.titleGoodbye}</h1>
          <p>{isWelcome ? copy.introWelcome : copy.introGoodbye}</p>
        </div>
        <div className="status-pill"><i />{guild?.name || "—"}</div>
      </div>
      )}

      {!guild?.id ? (
        <div className="panel-card" style={{ marginTop: 22, padding: 22 }}>{copy.noGuild}</div>
      ) : loading ? (
        <div className="panel-card" style={{ marginTop: 22, padding: 36, textAlign: "center" }}>
          <LoaderCircle size={25} /> <p>{copy.loading}</p>
        </div>
      ) : (
        <div className="panel-card" style={{ marginTop: 22, padding: "clamp(18px, 3vw, 28px)", width: "100%", maxWidth: 1120, boxSizing: "border-box", background: "linear-gradient(145deg, rgba(20,27,52,0.98), rgba(13,17,34,0.98))", border: "1px solid rgba(88,140,255,0.2)", boxShadow: "0 18px 48px rgba(0,0,0,0.18)" }}>
          {error && <p role="alert" style={{ color: "#ff9ba9", marginBottom: 16 }}>{error}</p>}
          {notice && <p role="status" style={{ color: "#79ddb5", marginBottom: 16 }}><Check size={15} style={{ verticalAlign: "middle" }} /> {notice}</p>}

          <label style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 22, cursor: "pointer" }}>
            <input type="checkbox" checked={settings.enabled} onChange={event => update("enabled", event.target.checked)} />
            <strong>{isWelcome ? copy.welcomeEnabled : copy.goodbyeEnabled}</strong>
          </label>

          <label htmlFor="member-message-channel" style={{ display: "block", marginBottom: 8 }}>{copy.channel}</label>
          <select
            id="member-message-channel"
            value={settings.channel_id}
            onChange={event => update("channel_id", event.target.value)}
            disabled={channelsLoading || channels.length === 0}
            style={fieldStyle}
          >
            <option value="">{channelsLoading ? copy.loadingChannels : copy.channelSelect}</option>
            {settings.channel_id && !channels.some(channel => channel.id === settings.channel_id) && (
              <option value={settings.channel_id}>{copy.savedChannelUnavailable}</option>
            )}
            {channels.map(channel => (
              <option key={channel.id} value={channel.id}>
                {channel.type === "announcement" ? "📣" : "#"} {channel.name}
              </option>
            ))}
          </select>
          <p style={{ color: "#8997b8", fontSize: 11, marginTop: 7 }}>
            {channelsError || (!channelsLoading && channels.length === 0 ? copy.noChannels : copy.channelHelp)}
          </p>

          <label style={{ display: "block", margin: "20px 0 8px" }}>{copy.message}</label>
          <textarea
            value={settings.message_template}
            onChange={event => update("message_template", event.target.value)}
            rows={5}
            maxLength={2000}
            style={{ ...fieldStyle, resize: "vertical", lineHeight: 1.6 }}
          />

          <div style={{ marginTop: 12, padding: 13, borderRadius: 10, background: "rgba(88,170,255,0.07)", border: "1px solid rgba(88,170,255,0.16)" }}>
            <strong style={{ fontSize: 12 }}>{copy.variables}</strong>
            <p style={{ color: "#aeb9d5", fontSize: 11, marginTop: 7 }}>
              {"{usuario}"} · {"{servidor}"}{isWelcome ? " · {miembros}" : ""}
            </p>
          </div>

          {isWelcome && (
            <>
              <label style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 20, cursor: "pointer" }}>
                <input type="checkbox" checked={settings.mention_member} onChange={event => update("mention_member", event.target.checked)} />
                {copy.mention}
              </label>
              <label style={{ display: "block", margin: "20px 0 8px" }}>
                <ImageIcon size={15} style={{ verticalAlign: "middle" }} /> {copy.image}
              </label>
              <input value={settings.image_url} onChange={event => update("image_url", event.target.value)} placeholder="https://..." style={fieldStyle} />
              <p style={{ color: "#8997b8", fontSize: 11, marginTop: 7 }}>{copy.imageHelp}</p>
              {settings.image_url && (
                <img src={settings.image_url} alt="" style={{ display: "block", maxWidth: "100%", maxHeight: 220, objectFit: "contain", marginTop: 14, borderRadius: 10 }} />
              )}
            </>
          )}

          <div style={{ marginTop: 24, padding: "18px 20px", borderRadius: 14, background: "linear-gradient(120deg, rgba(64,112,205,0.13), rgba(117,78,196,0.1))", border: "1px solid rgba(112,145,255,0.24)" }}>
            <strong style={{ fontSize: 12 }}>{copy.preview}</strong>
            <p style={{ color: "#e5eaf7", whiteSpace: "pre-wrap", lineHeight: 1.6, marginTop: 10 }}>{preview}</p>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}>
          <button type="button" onClick={save} disabled={saving} style={{ minHeight: 44, marginTop: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 9, padding: "12px 20px", borderRadius: 10, border: "1px solid rgba(116,164,255,0.35)", background: "linear-gradient(110deg, #246bd6, #5946b8)", color: "#fff", fontWeight: 700, cursor: saving ? "wait" : "pointer", opacity: saving ? 0.7 : 1 }}>
            {saving ? <LoaderCircle size={16} /> : <Save size={16} />}
            {saving ? copy.saving : copy.save}
          </button>
          </div>
        </div>
      )}
    </>
  );
}
