import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordRoleSelect from "./DiscordRoleSelect";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type Config = {
  enabled: boolean;
  staff_role_ids: string[];
  allowed_role_ids: string[];
  excluded_role_ids: string[];
  premium_options: { max_duration_days: number; allow_renewals: boolean };
};

const defaults: Config = {
  enabled: false,
  staff_role_ids: [],
  allowed_role_ids: [],
  excluded_role_ids: [],
  premium_options: { max_duration_days: 365, allow_renewals: false }
};

const labels: Record<string, string[]> = {
  es: ["Volver a módulos","CONFIGURACIÓN DEL SERVIDOR","Roles temporales","Asigna roles durante un periodo y retíralos automáticamente al caducar.","Activar módulo","Roles autorizados para gestionar asignaciones","Roles que se pueden asignar (vacío = todos los roles gestionables)","No asignar roles temporales a miembros con estos roles","Guardar configuración","Cargando…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración.","Selecciona un servidor para configurar Roles temporales.","FREE","Asignaciones manuales de hasta 7 días, listado de asignaciones activas y retirada manual.","PREMIUM","Programación de asignaciones y renovaciones opcionales. Duración ampliada configurable hasta 365 días. Requiere Premium permanente.","Duración máxima PREMIUM (días)","Configura los roles autorizados, permitidos y excluidos para este servidor.","Permitir renovaciones de asignaciones activas (solo PREMIUM)","Usa /roltemporal asignar, renovar, listar y retirar. La programación y renovación requieren PREMIUM. El motivo es obligatorio."],
  en: ["Back to modules","SERVER SETTINGS","Temporary roles","Assign roles for a limited period and remove them automatically when they expire.","Enable module","Roles authorized to manage assignments","Roles that can be assigned (empty = all manageable roles)","Do not assign temporary roles to members with these roles","Save settings","Loading…","Saving…","Settings saved. NEXUS BOT will receive changes automatically.","Could not save settings.","Select a server to configure Temporary roles.","FREE","Manual assignments up to 7 days, active assignment list and manual removal.","PREMIUM","Optional scheduled assignments and renewals. Configurable duration up to 365 days. Permanent Premium required.","PREMIUM maximum duration (days)","Configure authorized, allowed and excluded roles for this server.","Allow renewals of active assignments (PREMIUM only)","Use /roltemporal assign, renew, list and remove. Scheduling and renewals require PREMIUM. A reason is required."],
  fr: ["Retour aux modules","PARAMÈTRES DU SERVEUR","Rôles temporaires","Attribuez des rôles pour une durée limitée et retirez-les automatiquement à expiration.","Activer le module","Rôles autorisés à gérer les attributions","Rôles attribuables (vide = tous les rôles gérables)","Ne pas attribuer de rôles temporaires aux membres ayant ces rôles","Enregistrer","Chargement…","Enregistrement…","Paramètres enregistrés. NEXUS BOT recevra les changements.","Impossible d’enregistrer.","Sélectionnez un serveur.","FREE","Attributions manuelles jusqu’à 7 jours, liste et retrait manuel.","PREMIUM","Programmation facultative et renouvellements. Durée configurable jusqu’à 365 jours. Premium permanent requis.","Durée maximale PREMIUM (jours)","Configurez les rôles autorisés, permis et exclus pour ce serveur.","Autoriser le renouvellement des attributions actives (PREMIUM uniquement)","Utilisez /roltemporal asignar, renovar, listar et retirar. La programmation et le renouvellement nécessitent PREMIUM."],
  de: ["Zurück zu Modulen","SERVER-EINSTELLUNGEN","Temporäre Rollen","Weise Rollen für einen begrenzten Zeitraum zu und entferne sie automatisch nach Ablauf.","Modul aktivieren","Rollen mit Verwaltungsberechtigung","Zuweisbare Rollen (leer = alle verwaltbaren Rollen)","Temporäre Rollen nicht an Mitglieder mit diesen Rollen vergeben","Einstellungen speichern","Wird geladen…","Wird gespeichert…","Einstellungen gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Speichern fehlgeschlagen.","Wähle einen Server.","FREE","Manuelle Zuweisungen bis zu 7 Tagen, aktive Liste und manuelles Entfernen.","PREMIUM","Optionale geplante Zuweisungen und Verlängerungen. Konfigurierbare Dauer bis zu 365 Tagen. Permanentes Premium erforderlich.","PREMIUM-Höchstdauer (Tage)","Lege autorisierte, erlaubte und ausgeschlossene Rollen für diesen Server fest.","Verlängerungen aktiver Zuweisungen erlauben (nur PREMIUM)","Nutze /roltemporal asignar, renovar, listar und retirar. Planung und Verlängerung erfordern PREMIUM."],
  it: ["Torna ai moduli","IMPOSTAZIONI DEL SERVER","Ruoli temporanei","Assegna ruoli per un periodo limitato e rimuovili automaticamente alla scadenza.","Attiva modulo","Ruoli autorizzati a gestire le assegnazioni","Ruoli assegnabili (vuoto = tutti i ruoli gestibili)","Non assegnare ruoli temporanei ai membri con questi ruoli","Salva impostazioni","Caricamento…","Salvataggio…","Impostazioni salvate. NEXUS BOT riceverà automaticamente le modifiche.","Impossibile salvare.","Seleziona un server.","FREE","Assegnazioni manuali fino a 7 giorni, elenco attivi e rimozione manuale.","PREMIUM","Programmazione facoltativa e rinnovi. Durata configurabile fino a 365 giorni. Premium permanente richiesto.","Durata massima PREMIUM (giorni)","Configura i ruoli autorizzati, consentiti ed esclusi per questo server.","Consenti rinnovi delle assegnazioni attive (solo PREMIUM)","Usa /roltemporal asignar, renovar, listar e retirar. Programmazione e rinnovi richiedono PREMIUM."],
  pt: ["Voltar aos módulos","CONFIGURAÇÕES DO SERVIDOR","Cargos temporários","Atribui cargos por um período limitado e remove-os automaticamente quando expirarem.","Ativar módulo","Cargos autorizados a gerir atribuições","Cargos permitidos (vazio = todos os cargos geríveis)","Não atribuir cargos temporários a membros com estes cargos","Guardar configurações","A carregar…","A guardar…","Configurações guardadas. O NEXUS BOT receberá as alterações.","Não foi possível guardar.","Seleciona um servidor.","FREE","Atribuições manuais até 7 dias, lista de ativos e remoção manual.","PREMIUM","Agendamentos opcionais e renovações. Duração configurável até 365 dias. Premium permanente necessário.","Duração máxima PREMIUM (dias)","Configura os cargos autorizados, permitidos e excluídos para este servidor.","Permitir renovações de atribuições ativas (apenas PREMIUM)","Usa /roltemporal asignar, renovar, listar e retirar. O agendamento e a renovação exigem PREMIUM."]
};

export default function TemporaryRolesPage({ onBack, language, guildId }: Props) {
  const t = labels[language] || labels.es;
  const [config, setConfig] = useState<Config>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/temporary-roles", {
      credentials: "same-origin",
      cache: "no-store"
    })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || t[12]);
        if (active) {
          setConfig({
            ...defaults,
            ...data.config,
            premium_options: { ...defaults.premium_options, ...data.config?.premium_options }
          });
        }
      })
      .catch(error => {
        if (active) setMessage(error instanceof Error ? error.message : t[12]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [guildId, t]);

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/temporary-roles", {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t[12]);
      setConfig({
        ...defaults,
        ...data.config,
        premium_options: { ...defaults.premium_options, ...data.config?.premium_options }
      });
      setMessage(t[11]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t[12]);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="module-page">
      <button className="back-button" onClick={onBack}>← {t[0]}</button>
      <div className="module-heading">
        <span className="eyebrow">{t[1]}</span>
        <h1>{t[2]}</h1>
        <p>{t[3]}</p>
      </div>
      {loading ? <p>{t[9]}</p> : (
        <>
          <label className="toggle-row">
            <input type="checkbox" checked={config.enabled} onChange={event => setConfig(value => ({ ...value, enabled: event.target.checked }))} />
            <span>{t[4]}</span>
          </label>
          <div className="module-card">
            <h3>{t[5]}</h3>
            <DiscordRoleSelect guildId={guildId} value={config.staff_role_ids} onChange={value => setConfig(current => ({ ...current, staff_role_ids: value }))} language={language} />
            <h3>{t[6]}</h3>
            <DiscordRoleSelect guildId={guildId} value={config.allowed_role_ids} onChange={value => setConfig(current => ({ ...current, allowed_role_ids: value }))} language={language} />
            <h3>{t[7]}</h3>
            <DiscordRoleSelect guildId={guildId} value={config.excluded_role_ids} onChange={value => setConfig(current => ({ ...current, excluded_role_ids: value }))} language={language} />
          </div>
          <div className="module-card">
            <h3>{t[14]}</h3>
            <p>{t[15]}</p>
            <h3>{t[16]}</h3>
            <p>{t[17]}</p>
            <label>
              {t[18]}
              <input
                className="community-input"
                type="number"
                min="7"
                max="365"
                value={config.premium_options.max_duration_days}
                onChange={event => setConfig(current => ({
                  ...current,
                  premium_options: {
                    ...current.premium_options,
                    max_duration_days: Math.max(7, Math.min(365, Number(event.target.value) || 7))
                  }
                }))}
              />
            </label>
            <label className="toggle-row">
              <input
                type="checkbox"
                checked={config.premium_options.allow_renewals}
                onChange={event => setConfig(current => ({
                  ...current,
                  premium_options: { ...current.premium_options, allow_renewals: event.target.checked }
                }))}
              />
              <span>{t[20]}</span>
            </label>
            <p className="field-hint">{t[21]}</p>
          </div>
          <button className="primary-button" disabled={saving} onClick={save}>{saving ? t[10] : t[8]}</button>
          {message && <p role="status">{message}</p>}
        </>
      )}
    </div>
  );
}
