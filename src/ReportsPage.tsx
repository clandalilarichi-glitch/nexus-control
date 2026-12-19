import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";
import DiscordRoleSelect from "./DiscordRoleSelect";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type Config = {
  enabled: boolean;
  report_channel_id: string | null;
  staff_role_ids: string[];
  anonymous_reports: boolean;
  custom_categories: string[];
};

const defaults: Config = {
  enabled: false,
  report_channel_id: null,
  staff_role_ids: [],
  anonymous_reports: false,
  custom_categories: []
};

const labels: Record<string, string[]> = {
  es:["Volver a módulos","SEGURIDAD DEL SERVIDOR","Reportes","Permite que los miembros informen de usuarios o mensajes de forma privada y gestiona los casos desde Discord.","Activar módulo","Canal privado donde recibirá los reportes el equipo","Roles autorizados para gestionar reportes","FREE","Reportar usuarios y mensajes, añadir motivo y evidencia, recibir confirmación privada y gestionar estados del caso.","PREMIUM","Categorías personalizadas y opción para ocultar la identidad del reportante en el canal de gestión. Requiere Premium permanente.","Ocultar la identidad del reportante en el canal de gestión","Categorías personalizadas (una por línea)","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración."],
  en:["Back to modules","SERVER SECURITY","Reports","Let members privately report users or messages and manage cases from Discord.","Enable module","Private channel where the team receives reports","Roles authorized to manage reports","FREE","Report users and messages, add a reason and evidence, receive private confirmation and manage case statuses.","PREMIUM","Custom categories and an option to hide the reporter's identity in the staff channel. Permanent Premium required.","Hide the reporter's identity in the staff channel","Custom categories (one per line)","Save settings","Loading settings…","Saving…","Settings saved. NEXUS BOT will receive changes automatically.","Could not save settings."],
  fr:["Retour aux modules","SÉCURITÉ DU SERVEUR","Signalements","Permettez aux membres de signaler des utilisateurs ou des messages en privé et gérez les dossiers depuis Discord.","Activer le module","Salon privé où l’équipe reçoit les signalements","Rôles autorisés à gérer les signalements","FREE","Signaler des utilisateurs et messages, ajouter un motif et une preuve, recevoir une confirmation privée et gérer les statuts.","PREMIUM","Catégories personnalisées et option pour masquer l’identité du signalant dans le salon de gestion. Premium permanent requis.","Masquer l’identité du signalant dans le salon de gestion","Catégories personnalisées (une par ligne)","Enregistrer","Chargement…","Enregistrement…","Configuration enregistrée. NEXUS BOT recevra les changements.","Impossible d’enregistrer."],
  de:["Zurück zu Modulen","SERVERSICHERHEIT","Meldungen","Mitglieder können Benutzer oder Nachrichten privat melden; das Team verwaltet Fälle direkt in Discord.","Modul aktivieren","Privater Kanal für eingehende Meldungen","Rollen mit Berechtigung zur Meldungsverwaltung","FREE","Benutzer und Nachrichten melden, Grund und Beweise hinzufügen, private Bestätigung erhalten und Fallstatus verwalten.","PREMIUM","Eigene Kategorien und die Möglichkeit, die Identität des Meldenden im Teamkanal auszublenden. Permanentes Premium erforderlich.","Identität des Meldenden im Teamkanal ausblenden","Eigene Kategorien (eine pro Zeile)","Einstellungen speichern","Einstellungen werden geladen…","Wird gespeichert…","Einstellungen gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Einstellungen konnten nicht gespeichert werden."],
  it:["Torna ai moduli","SICUREZZA DEL SERVER","Segnalazioni","Consenti ai membri di segnalare utenti o messaggi in privato e gestisci i casi direttamente da Discord.","Attiva modulo","Canale privato in cui il team riceve le segnalazioni","Ruoli autorizzati a gestire le segnalazioni","FREE","Segnala utenti e messaggi, aggiungi motivazione e prove, ricevi conferma privata e gestisci lo stato dei casi.","PREMIUM","Categorie personalizzate e opzione per nascondere l’identità del segnalante nel canale dello staff. Richiede Premium permanente.","Nascondi l’identità del segnalante nel canale dello staff","Categorie personalizzate (una per riga)","Salva impostazioni","Caricamento configurazione…","Salvataggio…","Configurazione salvata. NEXUS BOT riceverà automaticamente le modifiche.","Impossibile salvare la configurazione."],
  pt:["Voltar aos módulos","SEGURANÇA DO SERVIDOR","Denúncias","Permite que os membros denunciem utilizadores ou mensagens em privado e gere os casos diretamente no Discord.","Ativar módulo","Canal privado onde a equipa recebe as denúncias","Cargos autorizados a gerir denúncias","FREE","Denunciar utilizadores e mensagens, adicionar motivo e provas, receber confirmação privada e gerir o estado dos casos.","PREMIUM","Categorias personalizadas e opção para ocultar a identidade de quem denuncia no canal da equipa. Requer Premium permanente.","Ocultar a identidade de quem denuncia no canal da equipa","Categorias personalizadas (uma por linha)","Guardar configurações","A carregar configuração…","A guardar…","Configuração guardada. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar a configuração."]
};

function parseCategories(value: string) {
  return [...new Set(value.split(/[\n,;]+/).map(item => item.trim().toLowerCase()).filter(Boolean))].slice(0,20);
}

export default function ReportsPage({ onBack, language, guildId }: Props) {
  const t = labels[language] || labels.es;
  const [config, setConfig] = useState<Config>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/reports", { credentials:"same-origin", cache:"no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || t[17]);
        if (active) setConfig({ ...defaults, ...data.config });
      })
      .catch(error => { if (active) setMessage(error instanceof Error ? error.message : t[17]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId, t]);

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/reports", {
        method:"PUT",
        credentials:"same-origin",
        headers:{ "Content-Type":"application/json" },
        body:JSON.stringify(config)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t[17]);
      setConfig({ ...defaults, ...data.config });
      setMessage(t[16]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t[17]);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="module-page">
      <button className="back-button" onClick={onBack}>← {t[0]}</button>
      <div className="module-heading"><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div>
      {loading ? <p>{t[14]}</p> : (
        <>
          <label className="toggle-row"><input type="checkbox" checked={config.enabled} onChange={event => setConfig(current => ({ ...current, enabled:event.target.checked }))}/><span>{t[4]}</span></label>
          <div className="module-card">
            <h3>{t[7]}</h3><p>{t[8]}</p>
            <label>{t[5]}<DiscordChannelSelect guildId={guildId} value={config.report_channel_id || ""} onChange={value => setConfig(current => ({ ...current, report_channel_id:value || null }))} language={language} allowedTypes={[0,5]}/></label>
            <label>{t[6]}<DiscordRoleSelect guildId={guildId} value={config.staff_role_ids} onChange={value => setConfig(current => ({ ...current, staff_role_ids:value }))} language={language}/></label>
          </div>
          <div className="module-card">
            <h3>{t[9]}</h3><p>{t[10]}</p>
            <label className="toggle-row"><input type="checkbox" checked={config.anonymous_reports} onChange={event => setConfig(current => ({ ...current, anonymous_reports:event.target.checked }))}/><span>{t[11]}</span></label>
            <label>{t[12]}<textarea className="community-input" rows={4} value={config.custom_categories.join("\n")} onChange={event => setConfig(current => ({ ...current, custom_categories:parseCategories(event.target.value) }))} placeholder="fraude, acoso grave, suplantación"/></label>
          </div>
          <button className="primary-button" disabled={saving} onClick={save}>{saving ? t[15] : t[13]}</button>
          {message && <p role="status">{message}</p>}
        </>
      )}
    </div>
  );
}
