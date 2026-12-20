import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";

type Props = { guildId: string; language: NexusLanguage; rolePanel?: ReactNode };
type Config = {
  welcome_enabled: boolean;
  welcome_channel_id: string | null;
  welcome_message: string;
  welcome_image_url: string | null;
  welcome_embed_title: string;
  welcome_embed_description: string;
  welcome_embed_color: string;
  welcome_embed_thumbnail_url: string | null;
  goodbye_enabled: boolean;
  goodbye_channel_id: string | null;
  goodbye_message: string;
  goodbye_image_url: string | null;
  goodbye_embed_title: string;
  goodbye_embed_description: string;
  goodbye_embed_color: string;
  goodbye_embed_thumbnail_url: string | null;
  autorole_enabled: boolean;
  autorole_role_ids: string[];
  presentation_enabled: boolean;
  presentation_channel_id: string | null;
  presentation_prompt: string;
  presentation_questions: string;
  announcements_enabled: boolean;
  announcements_channel_id: string | null;
  announcement_message: string;
  announcement_publish_requested_at: string | null;
  announcement_image_url: string | null;
  rules_enabled: boolean;
  rules_channel_id: string | null;
  rules_content: string;
  rules_publish_requested_at: string | null;
  rules_image_url: string | null;
  guide_enabled: boolean;
  guide_channel_id: string | null;
  guide_content: string;
  guide_publish_requested_at: string | null;
  guide_image_url: string | null;
  daily_questions_enabled: boolean;
  daily_questions_channel_id: string | null;
  daily_questions_frequency: string;
  daily_questions_time: string;
  daily_questions_custom: string;
  daily_questions_image_url: string | null;
};

const labels: Record<string, string[]> = {
  es: ["Bienvenidas y despedidas", "Bienvenidas", "Despedidas", "Autoroles", "Canal de bienvenida (ID)", "Mensaje de bienvenida", "Canal de despedida (ID)", "Mensaje de despedida", "IDs de roles automáticos (separados por comas)", "Guardar configuración", "Guardando…", "Configuración guardada. NEXUS BOT la sincronizará en breve.", "Selecciona un servidor para configurar Comunidad.", "Cargando configuración…", "Imagen personalizada (opcional)", "Imagen personalizada (opcional)", "Asignar estos roles automáticamente cuando alguien entre al servidor.", "Presentaciones de nuevos miembros", "Publicar una presentación automática en el canal elegido.", "Activar presentaciones", "Canal de presentaciones (ID)", "Mensaje de presentación", "Plantilla de presentación", "", "Escribe aquí la plantilla que deberán seguir los nuevos miembros.", "Cargando canales…", "Selecciona un canal", "Aún no hay canales disponibles. El bot debe estar conectado para sincronizarlos.", "Información de la comunidad", "Describe brevemente tu comunidad y sus normas o temática.", "Descripción de la comunidad", "Canal destacado", "Añadir canal destacado", "Anuncios", "Configura el canal y redacta los comunicados de tu comunidad.", "Activar anuncios", "Canal de anuncios", "Contenido del anuncio", "Publicar anuncio", "Anuncio enviado a la cola. NEXUS BOT lo publicará en Discord al sincronizar.", "Normas del servidor", "Activa las normas y elige dónde publicarlas.", "Activar normas", "Canal de normas", "Contenido de las normas", "Publicar normas", "Normas enviadas a la cola. NEXUS BOT las publicará en Discord al sincronizar.", "Guía del servidor", "Explica cómo orientarse por el servidor y qué encontrarás en sus canales.", "Activar guía", "Canal de la guía", "Contenido de la guía", "Publicar guía", "Guía enviada a la cola. NEXUS BOT la publicará en Discord al sincronizar.", "Preguntas diarias", "Publica preguntas para animar la participación de la comunidad.", "Activar preguntas diarias", "Canal de preguntas", "Frecuencia", "Cada día", "Cada semana", "Hora de publicación", "Preguntas personalizadas (una por línea)", "Si lo dejas vacío, se usarán preguntas automáticas.", "Imagen personalizada (opcional)", "URL imagen personalizada"],
  en: ["Welcome and goodbye", "Welcome messages", "Goodbye messages", "Auto roles", "Welcome channel (ID)", "Welcome message", "Goodbye channel (ID)", "Goodbye message", "Auto-role IDs (comma-separated)", "Save settings", "Saving…", "Settings saved. NEXUS BOT will sync them shortly.", "Select a server to configure Community.", "Loading settings…", "Custom image (optional)", "Custom image (optional)", "Automatically assign these roles when someone joins the server.", "New member introductions", "Automatically post an introduction in the selected channel.", "Enable introductions", "Introduction channel (ID)", "Introduction message", "Introduction template", "", "Write here the template new members should follow.", "Loading channels…", "Select a channel", "No channels are available yet. The bot must be online to sync them.", "Community information", "Briefly describe your community, its rules or topic.", "Community description", "Featured channel", "Add featured channel", "Announcements", "Choose the channel and write your community announcements.", "Enable announcements", "Announcements channel", "Announcement content", "Publish announcement", "Announcement queued. NEXUS BOT will publish it to Discord on the next sync.", "Server rules", "Enable the rules and choose where to publish them.", "Enable rules", "Rules channel", "Rules content", "Publish rules", "Rules queued. NEXUS BOT will publish them to Discord on the next sync.", "Server guide", "Explain how to navigate the server and what members can find in its channels.", "Enable guide", "Guide channel", "Guide content", "Publish guide", "Guide queued. NEXUS BOT will publish it to Discord on the next sync.", "Daily questions", "Post questions to encourage community participation.", "Enable daily questions", "Questions channel", "Frequency", "Every day", "Every week", "Posting time", "Custom questions (one per line)", "Leave empty to use automatic questions.", "Custom image (optional)", "Custom image URL"],
  fr: ["Bienvenue et départ", "Messages de bienvenue", "Messages de départ", "Rôles automatiques", "Salon de bienvenue (ID)", "Message de bienvenue", "Salon de départ (ID)", "Message de départ", "IDs des rôles automatiques (séparés par des virgules)", "Enregistrer", "Enregistrement…", "Paramètres enregistrés. NEXUS BOT les synchronisera bientôt.", "Sélectionnez un serveur pour configurer la communauté.", "Chargement…", "Image personnalisée (facultatif)", "Image personnalisée (facultatif)", "Attribuer automatiquement ces rôles à l’arrivée d’un membre.", "Présentations des nouveaux membres", "Publier automatiquement une présentation dans le salon choisi.", "Activer les présentations", "Salon de présentation (ID)", "Message de présentation", "Modèle de présentation", "", "Écrivez ici le modèle que les nouveaux membres devront suivre.", "Chargement des salons…", "Sélectionnez un salon", "Aucun salon disponible. Le bot doit être connecté pour les synchroniser.", "Informations de la communauté", "Décrivez brièvement votre communauté, ses règles ou son thème.", "Description de la communauté", "Salon à la une", "Ajouter un salon", "Annonces", "Choisissez le salon et rédigez les annonces de votre communauté.", "Activer les annonces", "Salon des annonces", "Contenu de l’annonce", "Publier l’annonce", "Annonce mise en file d’attente. NEXUS BOT la publiera lors de la prochaine synchronisation.", "Règles du serveur", "Activez les règles et choisissez où les publier.", "Activer les règles", "Salon des règles", "Contenu des règles", "Publier les règles", "Règles mises en file d’attente. NEXUS BOT les publiera lors de la prochaine synchronisation.", "Guide du serveur", "Expliquez comment naviguer sur le serveur et ce que les membres trouveront dans ses salons.", "Activer le guide", "Salon du guide", "Contenu du guide", "Publier le guide", "Guide mis en file d’attente. NEXUS BOT le publiera lors de la prochaine synchronisation.", "Questions quotidiennes", "Publiez des questions pour encourager la participation.", "Activer les questions quotidiennes", "Salon des questions", "Fréquence", "Chaque jour", "Chaque semaine", "Heure de publication", "Questions personnalisées (une par ligne)", "Laissez vide pour utiliser les questions automatiques.", "Image personnalisée (facultatif)", "URL de l’image personnalisée"],
  de: ["Willkommen und Abschied", "Willkommensnachrichten", "Abschiedsnachrichten", "Automatische Rollen", "Willkommenskanal (ID)", "Willkommensnachricht", "Abschiedskanal (ID)", "Abschiedsnachricht", "IDs automatischer Rollen (kommagetrennt)", "Einstellungen speichern", "Speichern…", "Einstellungen gespeichert. NEXUS BOT synchronisiert sie in Kürze.", "Wähle einen Server für die Community-Konfiguration.", "Einstellungen werden geladen…", "Eigenes Bild (optional)", "Eigenes Bild (optional)", "Diese Rollen beim Beitritt automatisch zuweisen.", "Vorstellungen neuer Mitglieder", "Automatische Vorstellung im ausgewählten Kanal veröffentlichen.", "Vorstellungen aktivieren", "Vorstellungskanal (ID)", "Vorstellungstext", "Vorstellungsvorlage", "", "Schreibe hier die Vorlage, an der sich neue Mitglieder orientieren sollen.", "Kanäle werden geladen…", "Kanal auswählen", "Noch keine Kanäle verfügbar. Der Bot muss verbunden sein, um sie zu synchronisieren.", "Community-Informationen", "Beschreibe kurz deine Community, Regeln oder Themen.", "Community-Beschreibung", "Hervorgehobener Kanal", "Kanal hervorheben", "Ankündigungen", "Wähle den Kanal und verfasse Mitteilungen für deine Community.", "Ankündigungen aktivieren", "Ankündigungskanal", "Inhalt der Ankündigung", "Ankündigung veröffentlichen", "Ankündigung vorgemerkt. NEXUS BOT veröffentlicht sie bei der nächsten Synchronisierung.", "Serverregeln", "Aktiviere die Regeln und wähle den Veröffentlichungskanal.", "Regeln aktivieren", "Regelkanal", "Regelinhalt", "Regeln veröffentlichen", "Regeln vorgemerkt. NEXUS BOT veröffentlicht sie bei der nächsten Synchronisierung.", "Serverleitfaden", "Erkläre die Orientierung auf dem Server und was Mitglieder in den Kanälen finden.", "Leitfaden aktivieren", "Leitfaden-Kanal", "Inhalt des Leitfadens", "Leitfaden veröffentlichen", "Leitfaden vorgemerkt. NEXUS BOT veröffentlicht ihn bei der nächsten Synchronisierung.", "Tägliche Fragen", "Veröffentliche Fragen zur Förderung der Community-Beteiligung.", "Tägliche Fragen aktivieren", "Fragenkanal", "Häufigkeit", "Jeden Tag", "Jede Woche", "Veröffentlichungszeit", "Eigene Fragen (eine pro Zeile)", "Leer lassen für automatische Fragen.", "Eigenes Bild (optional)", "URL des eigenen Bildes"],
  it: ["Benvenuto e uscita", "Messaggi di benvenuto", "Messaggi di uscita", "Ruoli automatici", "Canale di benvenuto (ID)", "Messaggio di benvenuto", "Canale di uscita (ID)", "Messaggio di uscita", "ID ruoli automatici (separati da virgole)", "Salva impostazioni", "Salvataggio…", "Impostazioni salvate. NEXUS BOT le sincronizzerà a breve.", "Seleziona un server per configurare la community.", "Caricamento…", "Immagine personalizzata (facoltativa)", "Immagine personalizzata (facoltativa)", "Assegna automaticamente questi ruoli quando un membro entra.", "Presentazioni dei nuovi membri", "Pubblicare automaticamente una presentazione nel canale scelto.", "Attiva presentazioni", "Canale presentazioni (ID)", "Messaggio di presentazione", "Modello di presentazione", "", "Scrivi qui il modello che i nuovi membri dovranno seguire.", "Caricamento canali…", "Seleziona un canale", "Nessun canale disponibile. Il bot deve essere online per sincronizzarli.", "Informazioni sulla community", "Descrivi brevemente la community, le regole o il tema.", "Descrizione della community", "Canale in evidenza", "Aggiungi canale in evidenza", "Annunci", "Scegli il canale e scrivi gli annunci della tua community.", "Attiva annunci", "Canale annunci", "Contenuto dell’annuncio", "Pubblica annuncio", "Annuncio in coda. NEXUS BOT lo pubblicherà alla prossima sincronizzazione.", "Regole del server", "Attiva le regole e scegli dove pubblicarle.", "Attiva regole", "Canale delle regole", "Contenuto delle regole", "Pubblica regole", "Regole in coda. NEXUS BOT le pubblicherà alla prossima sincronizzazione.", "Guida del server", "Spiega come orientarsi nel server e cosa si trova nei suoi canali.", "Attiva guida", "Canale della guida", "Contenuto della guida", "Pubblica guida", "Guida in coda. NEXUS BOT la pubblicherà alla prossima sincronizzazione.", "Domande quotidiane", "Pubblica domande per incoraggiare la partecipazione della community.", "Attiva domande quotidiane", "Canale delle domande", "Frequenza", "Ogni giorno", "Ogni settimana", "Orario di pubblicazione", "Domande personalizzate (una per riga)", "Lascia vuoto per usare domande automatiche.", "Immagine personalizzata (facoltativa)", "URL immagine personalizzata"],
  pt: ["Boas-vindas e despedidas", "Mensagens de boas-vindas", "Mensagens de saída", "Cargos automáticos", "Canal de boas-vindas (ID)", "Mensagem de boas-vindas", "Canal de saída (ID)", "Mensagem de despedida", "IDs de cargos automáticos (separados por vírgulas)", "Guardar definições", "A guardar…", "Definições guardadas. O NEXUS BOT irá sincronizá-las em breve.", "Seleciona um servidor para configurar a comunidade.", "A carregar definições…", "Imagem personalizada (opcional)", "Imagem personalizada (opcional)", "Atribuir automaticamente estes cargos quando alguém entrar no servidor.", "Apresentações de novos membros", "Publicar automaticamente uma apresentação no canal escolhido.", "Ativar apresentações", "Canal de apresentações (ID)", "Mensagem de apresentação", "Modelo de apresentação", "", "Escreve aqui o modelo que os novos membros deverão seguir.", "A carregar canais…", "Seleciona um canal", "Ainda não há canais disponíveis. O NEXUS BOT precisa estar ligado para os sincronizar.", "Informações da comunidade", "Descreve brevemente a comunidade, as regras ou o tema.", "Descrição da comunidade", "Canal em destaque", "Adicionar canal em destaque", "Anúncios", "Escolhe o canal e escreve os comunicados da tua comunidade.", "Ativar anúncios", "Canal de anúncios", "Conteúdo do anúncio", "Publicar anúncio", "Anúncio na fila. O NEXUS BOT irá publicá-lo na próxima sincronização.", "Regras do servidor", "Ativa as regras e escolhe onde as publicar.", "Ativar regras", "Canal das regras", "Conteúdo das regras", "Publicar regras", "Regras na fila. O NEXUS BOT irá publicá-las na próxima sincronização.", "Guia do servidor", "Explica como navegar no servidor e o que os membros encontram nos canais.", "Ativar guia", "Canal da guia", "Conteúdo da guia", "Publicar guia", "Guia na fila. O NEXUS BOT irá publicá-la na próxima sincronização.", "Perguntas diárias", "Publica perguntas para incentivar a participação da comunidade.", "Ativar perguntas diárias", "Canal de perguntas", "Frequência", "Todos os dias", "Todas as semanas", "Hora de publicação", "Perguntas personalizadas (uma por linha)", "Deixa vazio para usar perguntas automáticas.", "Imagem personalizada (opcional)", "URL da imagem personalizada"]
};

const defaults: Config = {
  welcome_enabled: false, welcome_channel_id: null, welcome_message: "¡Bienvenido/a {user} a {server}!", welcome_image_url: null, welcome_embed_title: "👋 ¡Bienvenido/a!", welcome_embed_description: "", welcome_embed_color: "#5865F2", welcome_embed_thumbnail_url: null,
  goodbye_enabled: false, goodbye_channel_id: null, goodbye_message: "¡{username} ha salido de {server}.", goodbye_image_url: null, goodbye_embed_title: "💙 Hasta pronto", goodbye_embed_description: "", goodbye_embed_color: "#5865F2", goodbye_embed_thumbnail_url: null,
  autorole_enabled: false, autorole_role_ids: [],
  presentation_enabled: false, presentation_channel_id: null,
  presentation_prompt: "¡Demos la bienvenida a {username}! Cuando quieras, cuéntanos algo sobre ti.",
  presentation_questions: "¿Cómo te llamas?\n¿Qué juegos o aficiones tienes?\n¿Qué te gustaría encontrar en esta comunidad?",
  announcements_enabled: false, announcements_channel_id: null, announcement_message: "", announcement_publish_requested_at: null, announcement_image_url: null,
  rules_enabled: false, rules_channel_id: null, rules_content: "", rules_publish_requested_at: null, rules_image_url: null,
  guide_enabled: false, guide_channel_id: null, guide_content: "", guide_publish_requested_at: null, guide_image_url: null,
  daily_questions_enabled: false, daily_questions_channel_id: null, daily_questions_frequency: "daily", daily_questions_time: "18:00", daily_questions_custom: "", daily_questions_image_url: null
};

export default function CommunitySettingsForm({ guildId, language, rolePanel }: Props) {
  const t = labels[language] || labels.es;
  const [config, setConfig] = useState<Config>(defaults);
  const [autoroleDraft, setAutoroleDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!guildId) return;
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/community", { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "No se pudo cargar la configuración.");
        return data.config || defaults;
      })
      .then((value) => {
        if (active) {
          const next = { ...defaults, ...value };
          setConfig(next);
          setAutoroleDraft(next.autorole_role_ids.join(", "));
        }
      })
      .catch((error) => { if (active) setMessage(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId]);


  const update = (key: keyof Config, value: boolean | string | string[] | null) => {
    setConfig((current) => ({ ...current, [key]: value }));
    setMessage("");
  };

  const save = async (overrides: Partial<Config> = {}, successMessage?: string) => {
    if (!guildId || saving) return;
    const parsedAutoroleIds = autoroleDraft.split(/[,;\\n]+/).map((id) => id.trim()).filter(Boolean);
    const payload = { ...config, ...overrides, autorole_role_ids: overrides.autorole_role_ids ?? parsedAutoroleIds };
    const ids = payload.autorole_role_ids;
    if (ids.length > 20 || ids.some((id) => !/^\d{17,20}$/.test(id))) {
      setMessage("Revisa los IDs de rol: deben ser IDs de Discord separados por comas (máximo 20).");
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/community", {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "No se pudo guardar la configuración.");

      // Comprueba la persistencia leyendo de nuevo la configuración desde la API.
      const verificationResponse = await fetch("/api/discord/guilds/" + guildId + "/community", {
        credentials: "same-origin",
        cache: "no-store"
      });
      const verification = await verificationResponse.json().catch(() => ({}));
      if (!verificationResponse.ok) {
        throw new Error(verification.error || "Se envió la configuración, pero no se pudo comprobar que quedara guardada.");
      }
      if (!verification.config || JSON.stringify(verification.config) !== JSON.stringify(data.config)) {
        throw new Error("La API recibió la configuración, pero al volver a leerla los datos no coinciden. No se ha podido confirmar el guardado.");
      }
      const verifiedConfig = { ...defaults, ...verification.config };
      setConfig(verifiedConfig);
      setAutoroleDraft(verifiedConfig.autorole_role_ids.join(", "));
      setMessage(successMessage || t[11]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Error al guardar.");
    } finally {
      setSaving(false);
    }
  };

  if (!guildId) return <section className="content-card"><p>{t[12]}</p></section>;

  return <>
    <section className="content-card community-role-card">
      <div className="card-heading"><div><h3>{t[0]}</h3><p>{loading ? t[13] : "Cada servidor mantiene sus propios ajustes."}</p></div></div>
      <div className="community-settings-grid">
        {([[t[1], "welcome_enabled"], [t[2], "goodbye_enabled"]] as const).map(([label, key]) => (
          <div className="community-feature-card" key={key}>
            <div><h3>{label}</h3></div>
            <button type="button" className={"toggle " + (config[key] ? "toggle-on" : "")} onClick={() => update(key, !config[key])} aria-label={label}><span /></button>
          </div>
        ))}
      </div>
      <div className="community-form-grid">
        <label>{t[4]}<DiscordChannelSelect guildId={guildId} language={language} value={config.welcome_channel_id || ""} onChange={(value) => update("welcome_channel_id", value || null)} className="community-input"/></label>
        <label>{t[5]}<textarea className="community-input" value={config.welcome_message} onChange={(e) => update("welcome_message", e.target.value)} maxLength={2000}/></label>
        <label>{t[14]}<input className="community-input" type="url" value={config.welcome_image_url || ""} onChange={(e) => update("welcome_image_url", e.target.value.trim() || null)} placeholder="https://…"/></label>
        <label>Título del embed<input className="community-input" value={config.welcome_embed_title} onChange={(e) => update("welcome_embed_title", e.target.value)} maxLength={256}/></label>
        <label>Descripción del embed<textarea className="community-input" value={config.welcome_embed_description} onChange={(e) => update("welcome_embed_description", e.target.value)} maxLength={4000} placeholder="Vacío = usar el mensaje de bienvenida"/></label>
        <label>Color del embed<input className="community-input" type="color" value={config.welcome_embed_color} onChange={(e) => update("welcome_embed_color", e.target.value)}/></label>
        <label>Miniatura del embed (URL)<input className="community-input" type="url" value={config.welcome_embed_thumbnail_url || ""} onChange={(e) => update("welcome_embed_thumbnail_url", e.target.value.trim() || null)} placeholder="https://…"/></label>
        <label>{t[6]}<DiscordChannelSelect guildId={guildId} language={language} value={config.goodbye_channel_id || ""} onChange={(value) => update("goodbye_channel_id", value || null)} className="community-input"/></label>
        <label>{t[7]}<textarea className="community-input" value={config.goodbye_message} onChange={(e) => update("goodbye_message", e.target.value)} maxLength={2000}/></label>
        <label>{t[15]}<input className="community-input" type="url" value={config.goodbye_image_url || ""} onChange={(e) => update("goodbye_image_url", e.target.value.trim() || null)} placeholder="https://…"/></label>
        <label>Título del embed<input className="community-input" value={config.goodbye_embed_title} onChange={(e) => update("goodbye_embed_title", e.target.value)} maxLength={256}/></label>
        <label>Descripción del embed<textarea className="community-input" value={config.goodbye_embed_description} onChange={(e) => update("goodbye_embed_description", e.target.value)} maxLength={4000} placeholder="Vacío = usar el mensaje de despedida"/></label>
        <label>Color del embed<input className="community-input" type="color" value={config.goodbye_embed_color} onChange={(e) => update("goodbye_embed_color", e.target.value)}/></label>
        <label>Miniatura del embed (URL)<input className="community-input" type="url" value={config.goodbye_embed_thumbnail_url || ""} onChange={(e) => update("goodbye_embed_thumbnail_url", e.target.value.trim() || null)} placeholder="https://…"/></label>
      </div>
    </section>
    <section className="content-card community-role-card">
      <div className="card-heading"><div><h3>{t[3]}</h3><p>{t[16]}</p></div>
        <button type="button" className={"toggle " + (config.autorole_enabled ? "toggle-on" : "")} onClick={() => update("autorole_enabled", !config.autorole_enabled)} aria-label={t[3]}><span /></button>
      </div>
      <div className="community-form-grid">
        <label>{t[8]}<input className="community-input" type="text" inputMode="text" autoComplete="off" spellCheck={false} value={autoroleDraft} onChange={(e) => { setAutoroleDraft(e.target.value); setMessage(""); }} onBlur={() => update("autorole_role_ids", autoroleDraft.split(/[,;\\n]+/).map((id) => id.trim()).filter(Boolean))} placeholder="ID1, ID2, ID3" maxLength={440}/></label>
      </div>
      <div className="community-save-row"><span>{message}</span><button type="button" className="primary-button" onClick={() => void save()} disabled={loading || saving}>{saving ? t[10] : t[9]}</button></div>
    </section>

    {rolePanel}

    <section className="content-card community-presentation-card">
      <div className="card-heading"><div><h3>{t[17]}</h3><p>{t[18]}</p></div>
        <button type="button" className={"toggle " + (config.presentation_enabled ? "toggle-on" : "")} onClick={() => update("presentation_enabled", !config.presentation_enabled)} aria-label={t[19]}><span /></button>
      </div>
      <div className="community-form-grid">
        <label>{t[20]}<DiscordChannelSelect guildId={guildId} language={language} value={config.presentation_channel_id || ""} onChange={(value) => update("presentation_channel_id", value || null)} className="community-input"/></label>
        <label>{t[21]}<textarea className="community-input" value={config.presentation_prompt} onChange={(e) => update("presentation_prompt", e.target.value)} maxLength={1000}/></label>
        <label>{t[22]}<textarea className="community-input" value={config.presentation_questions} onChange={(e) => update("presentation_questions", e.target.value)} maxLength={1000} placeholder={t[24]}/></label>
      </div>
      <div className="community-save-row"><span>{message}</span><button type="button" className="primary-button" onClick={() => void save()} disabled={loading || saving}>{saving ? t[10] : t[9]}</button></div>
    </section>
    <section className="content-card community-role-card">
      <div className="card-heading"><div><h3>{t[33]}</h3><p>{t[34]}</p></div>
        <button type="button" className={"toggle " + (config.announcements_enabled ? "toggle-on" : "")} onClick={() => update("announcements_enabled", !config.announcements_enabled)} aria-label={t[35]}><span /></button>
      </div>
      <div className="community-form-grid">
        <label>{t[36]}<DiscordChannelSelect guildId={guildId} language={language} value={config.announcements_channel_id || ""} onChange={(value) => update("announcements_channel_id", value || null)} className="community-input"/></label>
        <label>{t[37]}<textarea className="community-input" value={config.announcement_message} onChange={(e) => update("announcement_message", e.target.value)} maxLength={2000} placeholder="Escribe aquí el comunicado…"/></label>
      </div>
      <div className="community-save-row"><span>{message}</span><button type="button" className="primary-button" onClick={() => void save()} disabled={loading || saving}>{saving ? t[10] : t[9]}</button></div>
      <div className="community-save-row"><button type="button" className="primary-button" onClick={() => {
        if (!config.announcements_enabled) { setMessage("Activa los anuncios antes de publicar."); return; }
        if (!config.announcements_channel_id || !config.announcement_message.trim()) { setMessage("Selecciona un canal y escribe el anuncio antes de publicarlo."); return; }
        void save({ announcement_publish_requested_at: new Date().toISOString() }, t[39]);
      }} disabled={loading || saving}>{t[38]}</button></div>
    </section>

    <section className="content-card community-role-card">
      <div className="card-heading"><div><h3>{t[40]}</h3><p>{t[41]}</p></div>
        <button type="button" className={"toggle " + (config.rules_enabled ? "toggle-on" : "")} onClick={() => update("rules_enabled", !config.rules_enabled)} aria-label={t[42]}><span /></button>
      </div>
      <div className="community-form-grid">
        <label>{t[43]}<DiscordChannelSelect guildId={guildId} language={language} value={config.rules_channel_id || ""} onChange={(value) => update("rules_channel_id", value || null)} className="community-input"/></label>
        <label>{t[44]}<textarea className="community-input" value={config.rules_content} onChange={(e) => update("rules_content", e.target.value)} maxLength={2000} placeholder="1. Respeta a los demás…"/></label>
      </div>
      <div className="community-save-row"><span>{message}</span><button type="button" className="primary-button" onClick={() => void save()} disabled={loading || saving}>{saving ? t[10] : t[9]}</button></div>
      <div className="community-save-row"><button type="button" className="primary-button" onClick={() => {
        if (!config.rules_enabled) { setMessage("Activa las normas antes de publicarlas."); return; }
        if (!config.rules_channel_id || !config.rules_content.trim()) { setMessage("Selecciona un canal y escribe las normas antes de publicarlas."); return; }
        void save({ rules_publish_requested_at: new Date().toISOString() }, t[46]);
      }} disabled={loading || saving}>{t[45]}</button></div>
    </section>
    <section className="content-card community-role-card">
      <div className="card-heading"><div><h3>{t[48]}</h3><p>{t[49]}</p></div>
        <button type="button" className={"toggle " + (config.guide_enabled ? "toggle-on" : "")} onClick={() => update("guide_enabled", !config.guide_enabled)} aria-label={t[50]}><span /></button>
      </div>
      <div className="community-form-grid">
        <label>{t[51]}<DiscordChannelSelect guildId={guildId} language={language} value={config.guide_channel_id || ""} onChange={(value) => update("guide_channel_id", value || null)} className="community-input"/></label>
        <label>{t[52]}<textarea className="community-input" value={config.guide_content} onChange={(e) => update("guide_content", e.target.value)} maxLength={2000} placeholder="👋 ¡Bienvenido/a! Aquí encontrarás una explicación de los canales y cómo participar…"/></label>
      </div>
      <div className="community-save-row"><span>{message}</span><button type="button" className="primary-button" onClick={() => void save()} disabled={loading || saving}>{saving ? t[10] : t[9]}</button></div>
      <div className="community-save-row"><button type="button" className="primary-button" onClick={() => {
        if (!config.guide_enabled) { setMessage("Activa la guía antes de publicarla."); return; }
        if (!config.guide_channel_id || !config.guide_content.trim()) { setMessage("Selecciona un canal y escribe el contenido de la guía antes de publicarla."); return; }
        void save({ guide_publish_requested_at: new Date().toISOString() }, t[54]);
      }} disabled={loading || saving}>{t[53]}</button></div>
    </section>
    <section className="content-card community-role-card">
      <div className="card-heading"><div><h3>{t[55]} <span className="eyebrow">FREE</span></h3><p>{t[56]}</p></div>
        <button type="button" className={"toggle " + (config.daily_questions_enabled ? "toggle-on" : "")} onClick={() => update("daily_questions_enabled", !config.daily_questions_enabled)} aria-label={t[57]}><span /></button>
      </div>
      <div className="community-form-grid">
        <label>{t[58]}<DiscordChannelSelect guildId={guildId} language={language} value={config.daily_questions_channel_id || ""} onChange={(value) => update("daily_questions_channel_id", value || null)} className="community-input"/></label>
        <label>{t[59]}<select className="community-input" value={config.daily_questions_frequency} onChange={(e) => update("daily_questions_frequency", e.target.value)}><option value="daily">{t[60]}</option><option value="weekly">{t[61]}</option></select></label>
        <label>{t[62]}<input className="community-input" type="time" value={config.daily_questions_time} onChange={(e) => update("daily_questions_time", e.target.value)}/></label>
        <label>{t[63]}<textarea className="community-input" value={config.daily_questions_custom} onChange={(e) => update("daily_questions_custom", e.target.value)} maxLength={2000} placeholder={t[64]}/></label>
      </div>
      <div className="community-save-row"><span>{message}</span><button type="button" className="primary-button" onClick={() => void save()} disabled={loading || saving}>{saving ? t[10] : t[9]}</button></div>
    </section>
  </>;
}
