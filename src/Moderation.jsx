
import { useState } from "react";
import {
  ShieldCheck, AlertTriangle, Clock, Ban, UserX,
  MessageSquareWarning, History, Settings, Lock,
  FileText, Hash, ChevronRight
} from "lucide-react";

const translations = {
  es: {
    title: "Centro de moderación",
    subtitle: "Herramientas para proteger y gestionar tu comunidad.",
    pending: "Pendiente de conexión",
    pendingText: "La conexión con el backend de moderación todavía está en desarrollo. Las acciones no se ejecutan.",
    stats: ["Sanciones registradas", "Avisos", "Timeouts", "Usuarios expulsados"],
    actionTitle: "Aplicar una sanción",
    actionDesc: "Prepara una acción de moderación para un miembro.",
    member: "ID o nombre del usuario",
    memberPlaceholder: "Introduce el usuario de Discord",
    type: "Tipo de sanción",
    warn: "Aviso",
    timeout: "Timeout",
    kick: "Expulsión",
    ban: "Baneo",
    duration: "Duración del timeout",
    durationPlaceholder: "Selecciona una duración",
    reason: "Motivo",
    reasonPlaceholder: "Describe el motivo de la sanción...",
    execute: "Aplicar sanción",
    unavailable: "Disponible cuando se conecte el backend",
    history: "Historial de sanciones",
    historyDesc: "Registro de las acciones de moderación del servidor.",
    empty: "Todavía no hay datos disponibles.",
    emptyDesc: "El historial aparecerá aquí cuando se conecte el sistema de moderación.",
    progressive: "Sanciones progresivas",
    progressiveDesc: "Reglas para aplicar sanciones según los avisos acumulados.",
    level: "Nivel",
    warnings: "Avisos acumulados",
    sanction: "Sanción",
    configuration: "Configuración de registros",
    configurationDesc: "Canal donde se enviarán los registros de moderación.",
    channel: "Canal de registros",
    channelPlaceholder: "Ejemplo: #mod-logs",
    save: "Guardar configuración",
    notConfigured: "Sin configurar",
    minutes: "Minutos",
    hours: "Horas",
    days: "Días",
    preview: "Vista previa",
    previewDesc: "Estas opciones todavía no están guardadas ni conectadas al servidor."
  },
  en: {
    title: "Moderation center",
    subtitle: "Tools to protect and manage your community.",
    pending: "Connection pending",
    pendingText: "The moderation backend is still under development. Actions are not executed.",
    stats: ["Recorded sanctions", "Warnings", "Timeouts", "Kicked users"],
    actionTitle: "Apply a sanction",
    actionDesc: "Prepare a moderation action for a member.",
    member: "User ID or username",
    memberPlaceholder: "Enter the Discord user",
    type: "Sanction type",
    warn: "Warning",
    timeout: "Timeout",
    kick: "Kick",
    ban: "Ban",
    duration: "Timeout duration",
    durationPlaceholder: "Select a duration",
    reason: "Reason",
    reasonPlaceholder: "Describe the reason...",
    execute: "Apply sanction",
    unavailable: "Available when the backend is connected",
    history: "Sanction history",
    historyDesc: "Record of server moderation actions.",
    empty: "No data available yet.",
    emptyDesc: "History will appear here once moderation is connected.",
    progressive: "Progressive sanctions",
    progressiveDesc: "Rules for sanctions based on accumulated warnings.",
    level: "Level",
    warnings: "Accumulated warnings",
    sanction: "Sanction",
    configuration: "Log configuration",
    configurationDesc: "Channel where moderation logs will be sent.",
    channel: "Log channel",
    channelPlaceholder: "Example: #mod-logs",
    save: "Save configuration",
    notConfigured: "Not configured",
    minutes: "Minutes",
    hours: "Hours",
    days: "Days",
    preview: "Preview",
    previewDesc: "These options are not saved or connected to the server yet."
  },
  fr: {
    title: "Centre de modération",
    subtitle: "Outils pour protéger et gérer votre communauté.",
    pending: "Connexion en attente",
    pendingText: "Le backend de modération est encore en développement. Les actions ne sont pas exécutées.",
    stats: ["Sanctions enregistrées", "Avertissements", "Timeouts", "Utilisateurs expulsés"],
    actionTitle: "Appliquer une sanction",
    actionDesc: "Préparez une action de modération pour un membre.",
    member: "ID ou nom d'utilisateur",
    memberPlaceholder: "Saisissez l'utilisateur Discord",
    type: "Type de sanction",
    warn: "Avertissement",
    timeout: "Timeout",
    kick: "Expulsion",
    ban: "Bannissement",
    duration: "Durée du timeout",
    durationPlaceholder: "Choisir une durée",
    reason: "Motif",
    reasonPlaceholder: "Décrivez le motif...",
    execute: "Appliquer la sanction",
    unavailable: "Disponible après connexion du backend",
    history: "Historique des sanctions",
    historyDesc: "Historique des actions de modération du serveur.",
    empty: "Aucune donnée disponible.",
    emptyDesc: "L'historique apparaîtra lorsque la modération sera connectée.",
    progressive: "Sanctions progressives",
    progressiveDesc: "Règles de sanction selon les avertissements accumulés.",
    level: "Niveau",
    warnings: "Avertissements accumulés",
    sanction: "Sanction",
    configuration: "Configuration des journaux",
    configurationDesc: "Salon où seront envoyés les journaux de modération.",
    channel: "Salon des journaux",
    channelPlaceholder: "Exemple : #mod-logs",
    save: "Enregistrer",
    notConfigured: "Non configuré",
    minutes: "Minutes",
    hours: "Heures",
    days: "Jours",
    preview: "Aperçu",
    previewDesc: "Ces options ne sont pas encore enregistrées ni connectées au serveur."
  },
  de: {
    title: "Moderationszentrum",
    subtitle: "Werkzeuge zum Schutz und zur Verwaltung deiner Community.",
    pending: "Verbindung ausstehend",
    pendingText: "Das Moderations-Backend befindet sich noch in Entwicklung. Aktionen werden nicht ausgeführt.",
    stats: ["Erfasste Sanktionen", "Verwarnungen", "Timeouts", "Entfernte Benutzer"],
    actionTitle: "Sanktion anwenden",
    actionDesc: "Bereite eine Moderationsaktion für ein Mitglied vor.",
    member: "Benutzer-ID oder Name",
    memberPlaceholder: "Discord-Benutzer eingeben",
    type: "Sanktionstyp",
    warn: "Verwarnung",
    timeout: "Timeout",
    kick: "Kick",
    ban: "Ban",
    duration: "Timeout-Dauer",
    durationPlaceholder: "Dauer auswählen",
    reason: "Grund",
    reasonPlaceholder: "Grund beschreiben...",
    execute: "Sanktion anwenden",
    unavailable: "Verfügbar nach Verbindung des Backends",
    history: "Sanktionsverlauf",
    historyDesc: "Aufzeichnung der Moderationsaktionen des Servers.",
    empty: "Noch keine Daten verfügbar.",
    emptyDesc: "Der Verlauf erscheint nach der Verbindung der Moderation.",
    progressive: "Progressive Sanktionen",
    progressiveDesc: "Sanktionsregeln basierend auf gesammelten Verwarnungen.",
    level: "Stufe",
    warnings: "Gesammelte Verwarnungen",
    sanction: "Sanktion",
    configuration: "Protokollkonfiguration",
    configurationDesc: "Kanal für Moderationsprotokolle.",
    channel: "Protokollkanal",
    channelPlaceholder: "Beispiel: #mod-logs",
    save: "Konfiguration speichern",
    notConfigured: "Nicht konfiguriert",
    minutes: "Minuten",
    hours: "Stunden",
    days: "Tage",
    preview: "Vorschau",
    previewDesc: "Diese Optionen sind noch nicht gespeichert oder mit dem Server verbunden."
  },
  it: {
    title: "Centro di moderazione",
    subtitle: "Strumenti per proteggere e gestire la tua community.",
    pending: "Connessione in attesa",
    pendingText: "Il backend di moderazione è ancora in sviluppo. Le azioni non vengono eseguite.",
    stats: ["Sanzioni registrate", "Avvisi", "Timeout", "Utenti espulsi"],
    actionTitle: "Applica una sanzione",
    actionDesc: "Prepara un'azione di moderazione per un membro.",
    member: "ID o nome utente",
    memberPlaceholder: "Inserisci l'utente Discord",
    type: "Tipo di sanzione",
    warn: "Avviso",
    timeout: "Timeout",
    kick: "Espulsione",
    ban: "Ban",
    duration: "Durata del timeout",
    durationPlaceholder: "Seleziona una durata",
    reason: "Motivo",
    reasonPlaceholder: "Descrivi il motivo...",
    execute: "Applica sanzione",
    unavailable: "Disponibile quando il backend sarà collegato",
    history: "Cronologia sanzioni",
    historyDesc: "Registro delle azioni di moderazione del server.",
    empty: "Nessun dato disponibile.",
    emptyDesc: "La cronologia apparirà quando la moderazione sarà collegata.",
    progressive: "Sanzioni progressive",
    progressiveDesc: "Regole di sanzione basate sugli avvisi accumulati.",
    level: "Livello",
    warnings: "Avvisi accumulati",
    sanction: "Sanzione",
    configuration: "Configurazione dei registri",
    configurationDesc: "Canale in cui inviare i registri di moderazione.",
    channel: "Canale dei registri",
    channelPlaceholder: "Esempio: #mod-logs",
    save: "Salva configurazione",
    notConfigured: "Non configurato",
    minutes: "Minuti",
    hours: "Ore",
    days: "Giorni",
    preview: "Anteprima",
    previewDesc: "Queste opzioni non sono ancora salvate né collegate al server."
  },
  pt: {
    title: "Centro de moderação",
    subtitle: "Ferramentas para proteger e gerir a tua comunidade.",
    pending: "Ligação pendente",
    pendingText: "O backend de moderação ainda está em desenvolvimento. As ações não são executadas.",
    stats: ["Sanções registadas", "Avisos", "Timeouts", "Utilizadores expulsos"],
    actionTitle: "Aplicar uma sanção",
    actionDesc: "Prepara uma ação de moderação para um membro.",
    member: "ID ou nome de utilizador",
    memberPlaceholder: "Introduz o utilizador do Discord",
    type: "Tipo de sanção",
    warn: "Aviso",
    timeout: "Timeout",
    kick: "Expulsão",
    ban: "Banimento",
    duration: "Duração do timeout",
    durationPlaceholder: "Seleciona uma duração",
    reason: "Motivo",
    reasonPlaceholder: "Descreve o motivo...",
    execute: "Aplicar sanção",
    unavailable: "Disponível quando o backend estiver ligado",
    history: "Histórico de sanções",
    historyDesc: "Registo das ações de moderação do servidor.",
    empty: "Ainda não existem dados.",
    emptyDesc: "O histórico aparecerá quando a moderação estiver ligada.",
    progressive: "Sanções progressivas",
    progressiveDesc: "Regras de sanção com base nos avisos acumulados.",
    level: "Nível",
    warnings: "Avisos acumulados",
    sanction: "Sanção",
    configuration: "Configuração de registos",
    configurationDesc: "Canal onde serão enviados os registos de moderação.",
    channel: "Canal de registos",
    channelPlaceholder: "Exemplo: #mod-logs",
    save: "Guardar configuração",
    notConfigured: "Não configurado",
    minutes: "Minutos",
    hours: "Horas",
    days: "Dias",
    preview: "Pré-visualização",
    previewDesc: "Estas opções ainda não estão guardadas nem ligadas ao servidor."
  }
};

const cardStyle = {
  background: "rgba(17, 22, 38, 0.82)",
  border: "1px solid rgba(135, 151, 207, 0.16)",
  borderRadius: "15px",
  padding: "22px",
  minWidth: 0
};

const labelStyle = {
  display: "block",
  marginBottom: "8px",
  color: "#aeb9d5",
  fontSize: "12px"
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "12px 13px",
  borderRadius: "9px",
  border: "1px solid rgba(86, 140, 255, 0.28)",
  background: "#111426",
  color: "#f4f6ff",
  outline: "none",
  fontSize: "13px"
};

export default function Moderation({ language = "es", guildName }) {
  const t = translations[language] || translations.es;

  const [sanctionType, setSanctionType] = useState("warn");
  const [member, setMember] = useState("");
  const [duration, setDuration] = useState("10");
  const [reason, setReason] = useState("");
  const [channel, setChannel] = useState("");

  const types = [
    { id: "warn", label: t.warn, icon: MessageSquareWarning },
    { id: "timeout", label: t.timeout, icon: Clock },
    { id: "kick", label: t.kick, icon: UserX },
    { id: "ban", label: t.ban, icon: Ban }
  ];

  const stats = [
    { label: t.stats[0], icon: History, color: "blue" },
    { label: t.stats[1], icon: MessageSquareWarning, color: "purple" },
    { label: t.stats[2], icon: Clock, color: "cyan" },
    { label: t.stats[3], icon: UserX, color: "gold" }
  ];

  return (
    <>
      <div className="welcome">
        <div>
          <span className="eyebrow">
            <ShieldCheck size={14} /> NEXUS CONTROL
          </span>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>

        <div className="status-pill">
          <i />
          {guildName || "Sin servidor"}
        </div>
      </div>

      <div style={{
        ...cardStyle,
        marginTop: "22px",
        display: "flex",
        alignItems: "flex-start",
        gap: "14px",
        borderColor: "rgba(255, 190, 65, 0.32)",
        background: "rgba(255, 190, 65, 0.055)"
      }}>
        <AlertTriangle size={21} color="#ffd27b" style={{ flexShrink: 0 }} />
        <div>
          <strong style={{ color: "#ffd27b", fontSize: "13px" }}>
            {t.pending}
          </strong>
          <p style={{ color: "#b9bfd2", fontSize: "12px", margin: "6px 0 0", lineHeight: 1.6 }}>
            {t.pendingText}
          </p>
        </div>
      </div>

      <div className="stats-grid" style={{ marginTop: "20px" }}>
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={item.label}>
              <div className="stat-top">
                <span>{item.label}</span>
                <div className={`stat-icon ${item.color}`}>
                  <Icon />
                </div>
              </div>
              <strong>—</strong>
              <small>{t.notConfigured}</small>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid" style={{ marginTop: "22px" }}>
        <div style={cardStyle}>
          <div className="panel-heading">
            <div>
              <h3><ShieldCheck size={18} style={{ verticalAlign: "middle", marginRight: "8px" }} />{t.actionTitle}</h3>
              <p>{t.actionDesc}</p>
            </div>
          </div>

          <form onSubmit={(event) => event.preventDefault()}>
            <div style={{ marginTop: "22px" }}>
              <label style={labelStyle}>{t.member}</label>
              <input
                style={inputStyle}
                value={member}
                onChange={(event) => setMember(event.target.value)}
                placeholder={t.memberPlaceholder}
              />
            </div>

            <div style={{ marginTop: "18px" }}>
              <label style={labelStyle}>{t.type}</label>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: "9px"
              }}>
                {types.map((type) => {
                  const Icon = type.icon;
                  const selected = sanctionType === type.id;

                  return (
                    <button
                      type="button"
                      key={type.id}
                      onClick={() => setSanctionType(type.id)}
                      aria-pressed={selected}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "9px",
                        padding: "12px",
                        borderRadius: "9px",
                        border: selected
                          ? "1px solid rgba(86, 140, 255, 0.7)"
                          : "1px solid rgba(135, 151, 207, 0.16)",
                        background: selected
                          ? "rgba(56, 139, 255, 0.15)"
                          : "rgba(255,255,255,0.025)",
                        color: selected ? "#a9ceff" : "#b5bfd8",
                        cursor: "pointer",
                        fontSize: "12px"
                      }}
                    >
                      <Icon size={16} />
                      {type.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {sanctionType === "timeout" && (
              <div style={{ marginTop: "18px" }}>
                <label style={labelStyle}>{t.duration}</label>
                <select
                  style={inputStyle}
                  value={duration}
                  onChange={(event) => setDuration(event.target.value)}
                >
                  <option value="10">10 {t.minutes}</option>
                  <option value="30">30 {t.minutes}</option>
                  <option value="60">1 {t.hours}</option>
                  <option value="360">6 {t.hours}</option>
                  <option value="1440">24 {t.hours}</option>
                  <option value="10080">7 {t.days}</option>
                </select>
              </div>
            )}

            <div style={{ marginTop: "18px" }}>
              <label style={labelStyle}>{t.reason}</label>
              <textarea
                style={{ ...inputStyle, minHeight: "95px", resize: "vertical" }}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder={t.reasonPlaceholder}
              />
            </div>

            <button
              type="button"
              disabled
              title={t.unavailable}
              style={{
                width: "100%",
                marginTop: "18px",
                padding: "13px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "9px",
                borderRadius: "9px",
                border: "1px solid rgba(86, 140, 255, 0.2)",
                background: "rgba(46, 90, 177, 0.18)",
                color: "#8faed9",
                cursor: "not-allowed",
                opacity: 0.65
              }}
            >
              <Lock size={15} />
              {t.execute}
            </button>
            <p style={{ color: "#8997b8", fontSize: "10px", textAlign: "center", margin: "10px 0 0" }}>
              {t.unavailable}
            </p>
          </form>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={cardStyle}>
            <div className="panel-heading">
              <div>
                <h3><History size={18} style={{ verticalAlign: "middle", marginRight: "8px" }} />{t.history}</h3>
                <p>{t.historyDesc}</p>
              </div>
            </div>

            <div style={{
              textAlign: "center",
              padding: "30px 12px",
              border: "1px dashed rgba(135,151,207,0.2)",
              borderRadius: "11px",
              marginTop: "18px"
            }}>
              <History size={27} color="#7183aa" />
              <p style={{ color: "#c0c9df", fontSize: "13px", margin: "12px 0 5px" }}>{t.empty}</p>
              <p style={{ color: "#8997b8", fontSize: "11px", margin: 0, lineHeight: 1.5 }}>{t.emptyDesc}</p>
            </div>
          </div>

          <div style={cardStyle}>
            <div className="panel-heading">
              <div>
                <h3><Settings size={18} style={{ verticalAlign: "middle", marginRight: "8px" }} />{t.progressive}</h3>
                <p>{t.progressiveDesc}</p>
              </div>
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "0.65fr 1fr 1fr",
              gap: "8px",
              marginTop: "20px",
              paddingBottom: "10px",
              borderBottom: "1px solid rgba(135,151,207,0.16)"
            }}>
              {[t.level, t.warnings, t.sanction].map((heading) => (
                <strong key={heading} style={{ fontSize: "10px", color: "#8997b8" }}>
                  {heading}
                </strong>
              ))}
            </div>

            {[1, 2, 3].map((level) => (
              <div key={level} style={{
                display: "grid",
                gridTemplateColumns: "0.65fr 1fr 1fr",
                gap: "8px",
                alignItems: "center",
                padding: "13px 0",
                borderBottom: level !== 3 ? "1px solid rgba(135,151,207,0.1)" : "none",
                fontSize: "11px"
              }}>
                <span style={{ color: "#a9ceff" }}>#{level}</span>
                <span style={{ color: "#c0c9df" }}>—</span>
                <span style={{ color: "#c0c9df" }}>—</span>
              </div>
            ))}

            <p style={{ color: "#8997b8", fontSize: "10px", margin: "8px 0 0" }}>
              {t.previewDesc}
            </p>
          </div>
        </div>
      </div>

      <div style={{ ...cardStyle, marginTop: "22px" }}>
        <div className="panel-heading">
          <div>
            <h3><FileText size={18} style={{ verticalAlign: "middle", marginRight: "8px" }} />{t.configuration}</h3>
            <p>{t.configurationDesc}</p>
          </div>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "15px",
          marginTop: "20px",
          alignItems: "end"
        }}>
          <div>
            <label style={labelStyle}>{t.channel}</label>
            <div style={{ position: "relative" }}>
              <Hash size={16} color="#8997b8" style={{ position: "absolute", left: "12px", top: "13px" }} />
              <input
                style={{ ...inputStyle, paddingLeft: "36px" }}
                value={channel}
                onChange={(event) => setChannel(event.target.value)}
                placeholder={t.channelPlaceholder}
              />
            </div>
          </div>

          <button
            type="button"
            disabled
            title={t.unavailable}
            style={{
              padding: "12px 16px",
              borderRadius: "9px",
              border: "1px solid rgba(86, 140, 255, 0.2)",
              background: "rgba(46, 90, 177, 0.18)",
              color: "#8faed9",
              cursor: "not-allowed",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "8px",
              opacity: 0.65
            }}
          >
            <Lock size={14} />
            {t.save}
            <ChevronRight size={14} />
          </button>
        </div>

        <div style={{
          marginTop: "16px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          color: "#8997b8",
          fontSize: "11px"
        }}>
          <Lock size={13} />
          {t.preview}
        </div>
      </div>
    </>
  );
}
