import { useEffect, useState } from "react";
import { Check, LoaderCircle, Plus, Save, Trash2 } from "lucide-react";

const COPY = {
  es: {
    title: "Presentaciones", intro: "Configura el mensaje y las preguntas que NEXUS BOT publicará automáticamente en el canal de presentaciones.",
    enabled: "Activar presentaciones", channel: "Canal donde se publicarán", channelSelect: "Selecciona un canal", waitOnboarding: "Esperar a que complete el Onboarding (actívalo si tu servidor lo utiliza)",
    loadingChannels: "Cargando canales...", noChannels: "No hay canales disponibles para NEXUS BOT.",
    titleField: "Título de la publicación", message: "Mensaje que acompañará la presentación",
    questions: "Preguntas de la plantilla", questionHelp: "Hasta 5 preguntas que se mostrarán automáticamente para que el miembro responda en el canal.",
    add: "Añadir pregunta", required: "Obligatoria", optional: "Opcional", save: "Guardar configuración",
    saving: "Guardando...", loading: "Cargando configuración...", saved: "Presentaciones guardadas correctamente.",
    noGuild: "Selecciona un servidor.", error: "No se pudo cargar la configuración.",
    defaultTitle: "Nueva presentación", defaultMessage: "¡Demos la bienvenida a {usuario}!",
    defaults: ["¿Cómo quieres que te llamemos?", "¿Qué juegos o aficiones tienes?", "¿Qué esperas encontrar en esta comunidad?"],
    channelError: "No se pudieron cargar los canales de Discord.", preview: "Vista previa", previewName: "UsuarioEjemplo"
  },
  en: {
    title: "Introductions", intro: "Configure the message and questions that NEXUS BOT will automatically post in the introductions channel.",
    enabled: "Enable introductions", channel: "Publishing channel", channelSelect: "Select a channel", waitOnboarding: "Wait for Onboarding to finish (enable this if your server uses it)",
    loadingChannels: "Loading channels...", noChannels: "No channels are available to NEXUS BOT.",
    titleField: "Post title", message: "Message accompanying the introduction",
    questions: "Template questions", questionHelp: "Up to 5 prompts shown automatically for members to answer in the channel.",
    add: "Add question", required: "Required", optional: "Optional", save: "Save settings",
    saving: "Saving...", loading: "Loading settings...", saved: "Introduction settings saved.",
    noGuild: "Select a server.", error: "Could not load settings.",
    defaultTitle: "New introduction", defaultMessage: "Let's welcome {usuario}!",
    defaults: ["What should we call you?", "What games or hobbies do you enjoy?", "What do you hope to find in this community?"],
    channelError: "Could not load Discord channels.", preview: "Preview", previewName: "ExampleUser"
  },
  fr: {
    title: "Présentations", intro: "Configurez le message et les questions que NEXUS BOT publiera automatiquement dans le salon des présentations.",
    enabled: "Activer les présentations", channel: "Salon de publication", channelSelect: "Choisir un salon", waitOnboarding: "Attendre la fin de l'Onboarding (à activer si votre serveur l'utilise)",
    loadingChannels: "Chargement des salons...", noChannels: "Aucun salon disponible pour NEXUS BOT.",
    titleField: "Titre de la publication", message: "Message accompagnant la présentation",
    questions: "Questions du modèle", questionHelp: "Jusqu'à 5 questions affichées automatiquement pour que le membre réponde dans le salon.",
    add: "Ajouter une question", required: "Obligatoire", optional: "Facultatif", save: "Enregistrer",
    saving: "Enregistrement...", loading: "Chargement...", saved: "Présentations enregistrées.",
    noGuild: "Sélectionnez un serveur.", error: "Impossible de charger la configuration.",
    defaultTitle: "Nouvelle présentation", defaultMessage: "Souhaitons la bienvenue à {usuario} !",
    defaults: ["Comment souhaitez-vous être appelé ?", "Quels jeux ou loisirs aimez-vous ?", "Qu'attendez-vous de cette communauté ?"],
    channelError: "Impossible de charger les salons Discord.", preview: "Aperçu", previewName: "UtilisateurExemple"
  },
  de: {
    title: "Vorstellungen", intro: "Lege die Nachricht und Fragen fest, die NEXUS BOT automatisch im Vorstellungs-Kanal veröffentlicht.",
    enabled: "Vorstellungen aktivieren", channel: "Veröffentlichungskanal", channelSelect: "Kanal auswählen", waitOnboarding: "Auf den Abschluss des Onboardings warten (nur aktivieren, wenn dein Server es nutzt)",
    loadingChannels: "Kanäle werden geladen...", noChannels: "Keine verfügbaren Kanäle für NEXUS BOT.",
    titleField: "Beitragstitel", message: "Begleitnachricht zur Vorstellung",
    questions: "Vorlagenfragen", questionHelp: "Bis zu 5 Fragen, die automatisch angezeigt werden und im Kanal beantwortet werden können.",
    add: "Frage hinzufügen", required: "Erforderlich", optional: "Optional", save: "Einstellungen speichern",
    saving: "Speichern...", loading: "Laden...", saved: "Vorstellungen gespeichert.",
    noGuild: "Wähle einen Server aus.", error: "Einstellungen konnten nicht geladen werden.",
    defaultTitle: "Neue Vorstellung", defaultMessage: "Begrüßen wir {usuario}!",
    defaults: ["Wie möchtest du genannt werden?", "Welche Spiele oder Hobbys hast du?", "Was erwartest du von dieser Community?"],
    channelError: "Discord-Kanäle konnten nicht geladen werden.", preview: "Vorschau", previewName: "Beispielnutzer"
  },
  it: {
    title: "Presentazioni", intro: "Configura il messaggio e le domande che NEXUS BOT pubblicherà automaticamente nel canale presentazioni.",
    enabled: "Attiva presentazioni", channel: "Canale di pubblicazione", channelSelect: "Seleziona un canale", waitOnboarding: "Attendi il completamento dell'Onboarding (attiva se il server lo utilizza)",
    loadingChannels: "Caricamento canali...", noChannels: "Nessun canale disponibile per NEXUS BOT.",
    titleField: "Titolo del post", message: "Messaggio che accompagnerà la presentazione",
    questions: "Domande del modello", questionHelp: "Fino a 5 domande mostrate automaticamente a cui il membro può rispondere nel canale.",
    add: "Aggiungi domanda", required: "Obbligatoria", optional: "Facoltativa", save: "Salva configurazione",
    saving: "Salvataggio...", loading: "Caricamento...", saved: "Presentazioni salvate.",
    noGuild: "Seleziona un server.", error: "Impossibile caricare la configurazione.",
    defaultTitle: "Nuova presentazione", defaultMessage: "Diamo il benvenuto a {usuario}!",
    defaults: ["Come preferisci essere chiamato?", "Quali giochi o hobby ti piacciono?", "Cosa ti aspetti da questa community?"],
    channelError: "Impossibile caricare i canali Discord.", preview: "Anteprima", previewName: "UtenteEsempio"
  },
  pt: {
    title: "Apresentações", intro: "Configura a mensagem e as perguntas que o NEXUS BOT publicará automaticamente no canal de apresentações.",
    enabled: "Ativar apresentações", channel: "Canal de publicação", channelSelect: "Seleciona um canal", waitOnboarding: "Aguardar a conclusão do Onboarding (ativar se o servidor o utilizar)",
    loadingChannels: "A carregar canais...", noChannels: "Não há canais disponíveis para o NEXUS BOT.",
    titleField: "Título da publicação", message: "Mensagem que acompanha a apresentação",
    questions: "Perguntas do modelo", questionHelp: "Até 5 perguntas apresentadas automaticamente para o membro responder no canal.",
    add: "Adicionar pergunta", required: "Obrigatória", optional: "Opcional", save: "Guardar configuração",
    saving: "A guardar...", loading: "A carregar...", saved: "Apresentações guardadas.",
    noGuild: "Seleciona um servidor.", error: "Não foi possível carregar a configuração.",
    defaultTitle: "Nova apresentação", defaultMessage: "Vamos dar as boas-vindas a {usuario}!",
    defaults: ["Como gostas de ser tratado?", "Que jogos ou passatempos tens?", "O que esperas encontrar nesta comunidade?"],
    channelError: "Não foi possível carregar os canais do Discord.", preview: "Pré-visualização", previewName: "UtilizadorExemplo"
  }
};

const fieldStyle = {
  width: "100%", boxSizing: "border-box", padding: "12px 13px", borderRadius: 10,
  border: "1px solid rgba(86,140,255,0.3)", background: "#111426", color: "#f4f6ff", outline: "none"
};

export default function PresentationSettings({ guild, language = "es" }) {
  const copy = COPY[language] || COPY.es;
  const [settings, setSettings] = useState({
    enabled: false, channel_id: "", wait_for_onboarding: false, title: copy.defaultTitle,
    message_template: copy.defaultMessage,
    questions: copy.defaults.map((label, index) => ({ label, required: index === 0 }))
  });
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    if (!guild?.id) { setLoading(false); setError(copy.noGuild); return () => { active = false; }; }
    async function load() {
      setLoading(true); setError("");
      try {
        const [settingsResponse, channelsResponse] = await Promise.all([
          fetch(`/api/guilds/${guild.id}/presentations`, { credentials: "include" }),
          fetch(`/api/guilds/${guild.id}/channels`, { credentials: "include" })
        ]);
        const data = await settingsResponse.json();
        const channelData = await channelsResponse.json();
        if (!settingsResponse.ok) throw new Error(data.message || copy.error);
        if (!active) return;
        const saved = data.settings || {};
        setSettings({
          enabled: Boolean(saved.enabled),
          channel_id: saved.channel_id || "",
          wait_for_onboarding: Boolean(saved.wait_for_onboarding),
          title: saved.title || copy.defaultTitle,
          message_template: saved.message_template || copy.defaultMessage,
          questions: Array.isArray(saved.questions) && saved.questions.length
            ? saved.questions.map(question => ({ label: question.label || "", required: Boolean(question.required) }))
            : copy.defaults.map((label, index) => ({ label, required: index === 0 }))
        });
        setChannels(channelsResponse.ok && Array.isArray(channelData.channels) ? channelData.channels.filter(channel => channel.can_embed_links) : []);
        if (!channelsResponse.ok) setError(channelData.message || copy.channelError);
      } catch (err) {
        if (active) setError(err.message || copy.error);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [guild?.id, language]);

  function update(field, value) {
    setSettings(current => ({ ...current, [field]: value }));
    setNotice("");
  }

  function updateQuestion(index, field, value) {
    setSettings(current => ({
      ...current,
      questions: current.questions.map((question, i) => i === index ? { ...question, [field]: value } : question)
    }));
    setNotice("");
  }

  async function save() {
    if (!guild?.id || saving) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/guilds/${guild.id}/presentations`, {
        method: "PATCH", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || copy.error);
      setSettings(current => ({ ...current, ...data.settings }));
      setNotice(data.message || copy.saved);
    } catch (err) { setError(err.message || copy.error); }
    finally { setSaving(false); }
  }

  const previewMessage = settings.message_template.replaceAll("{usuario}", copy.previewName);

  return (
    <section style={{ width: "100%" }}>
      <div className="panel-card" style={{ padding: "clamp(18px, 3vw, 28px)", width: "100%", maxWidth: 1120, boxSizing: "border-box", background: "linear-gradient(145deg, rgba(20,27,52,0.98), rgba(13,17,34,0.98))", border: "1px solid rgba(88,140,255,0.2)" }}>
        {error && <p role="alert" style={{ color: "#ff9ba9", marginBottom: 16 }}>{error}</p>}
        {notice && <p role="status" style={{ color: "#79ddb5", marginBottom: 16 }}><Check size={15} style={{ verticalAlign: "middle" }} /> {notice}</p>}
        {!guild?.id ? <p>{copy.noGuild}</p> : loading ? (
          <div style={{ padding: 32, textAlign: "center" }}><LoaderCircle size={24} /> <p>{copy.loading}</p></div>
        ) : (
          <>
            <label style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, cursor: "pointer" }}>
              <input type="checkbox" checked={settings.enabled} onChange={event => update("enabled", event.target.checked)} />
              <strong>{copy.enabled}</strong>
            </label>

            <label style={{ display: "block", marginBottom: 8 }}>{copy.channel}</label>
            <select value={settings.channel_id} onChange={event => update("channel_id", event.target.value)} disabled={!channels.length} style={fieldStyle}>
              <option value="">{channels.length ? copy.channelSelect : copy.noChannels}</option>
              {settings.channel_id && !channels.some(channel => channel.id === settings.channel_id) && <option value={settings.channel_id}>{settings.channel_id}</option>}
              {channels.map(channel => <option key={channel.id} value={channel.id}># {channel.name}</option>)}
            </select>

            <label style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 16, color: "#dce5ff", cursor: "pointer" }}>
              <input type="checkbox" checked={settings.wait_for_onboarding} onChange={event => update("wait_for_onboarding", event.target.checked)} />
              <span>{copy.waitOnboarding}</span>
            </label>

            <label style={{ display: "block", margin: "20px 0 8px" }}>{copy.titleField}</label>
            <input value={settings.title} maxLength={256} onChange={event => update("title", event.target.value)} style={fieldStyle} />

            <label style={{ display: "block", margin: "20px 0 8px" }}>{copy.message}</label>
            <textarea value={settings.message_template} maxLength={1000} rows={3} onChange={event => update("message_template", event.target.value)} style={{ ...fieldStyle, resize: "vertical" }} />
            <p style={{ color: "#8997b8", fontSize: 11, marginTop: 6 }}>Variable: {"{usuario}"}</p>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 22 }}>
              <div><strong>{copy.questions}</strong><p style={{ color: "#8997b8", fontSize: 11, marginTop: 5 }}>{copy.questionHelp}</p></div>
              <button type="button" disabled={settings.questions.length >= 5} onClick={() => update("questions", [...settings.questions, { label: "", required: false }])} style={{ ...fieldStyle, width: "auto", display: "inline-flex", alignItems: "center", gap: 7, cursor: "pointer", opacity: settings.questions.length >= 5 ? .5 : 1 }}><Plus size={15} /> {copy.add}</button>
            </div>

            <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
              {settings.questions.map((question, index) => (
                <div key={index} style={{ padding: 14, borderRadius: 12, background: "rgba(10,15,31,.65)", border: "1px solid rgba(86,140,255,.16)" }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ color: "#8daeff", fontWeight: 700 }}>{index + 1}.</span>
                    <input value={question.label} maxLength={45} onChange={event => updateQuestion(index, "label", event.target.value)} placeholder={`${copy.questions} ${index + 1}`} style={fieldStyle} />
                    <button type="button" aria-label="Remove question" onClick={() => update("questions", settings.questions.filter((_, i) => i !== index))} disabled={settings.questions.length <= 1} style={{ background: "transparent", color: "#ff9ba9", border: 0, cursor: "pointer", padding: 8 }}><Trash2 size={17} /></button>
                  </div>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 8, margin: "12px 0 0 26px", color: "#aeb9d5", fontSize: 12 }}>
                    <input type="checkbox" checked={question.required} onChange={event => updateQuestion(index, "required", event.target.checked)} />
                    {question.required ? copy.required : copy.optional}
                  </label>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 22, padding: 16, borderRadius: 12, background: "rgba(64,112,205,.1)", border: "1px solid rgba(112,145,255,.2)" }}>
              <strong style={{ fontSize: 12 }}>{copy.preview}</strong>
              <p style={{ color: "#e5eaf7", marginTop: 8 }}>{previewMessage}</p>
              <p style={{ color: "#9eacd0", fontSize: 12, marginTop: 6 }}>{settings.questions.map((question, index) => `${index + 1}. ${question.label || "—"}`).join("  ·  ")}</p>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}>
              <button type="button" onClick={save} disabled={saving} style={{ minHeight: 44, display: "inline-flex", alignItems: "center", gap: 9, padding: "12px 20px", borderRadius: 10, border: "1px solid rgba(116,164,255,.35)", background: "linear-gradient(110deg, #246bd6, #5946b8)", color: "#fff", fontWeight: 700, cursor: saving ? "wait" : "pointer", opacity: saving ? .7 : 1 }}>
                {saving ? <LoaderCircle size={16} /> : <Save size={16} />} {saving ? copy.saving : copy.save}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
