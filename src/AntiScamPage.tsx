import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";
import DiscordRoleSelect from "./DiscordRoleSelect";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type Config = {
  enabled: boolean;
  log_channel_id: string | null;
  delete_suspicious_links: boolean;
  warn_member: boolean;
  block_shorteners: boolean;
  block_punycode: boolean;
  block_ip_hosts: boolean;
  detect_impersonation: boolean;
  blocked_domains: string[];
  allowed_domains: string[];
  excluded_role_ids: string[];
  excluded_channel_ids: string[];
  automatic_timeout: boolean;
  timeout_minutes: number;
};

const defaults: Config = {
  enabled: false,
  log_channel_id: null,
  delete_suspicious_links: true,
  warn_member: true,
  block_shorteners: true,
  block_punycode: true,
  block_ip_hosts: true,
  detect_impersonation: true,
  blocked_domains: [],
  allowed_domains: [],
  excluded_role_ids: [],
  excluded_channel_ids: [],
  automatic_timeout: false,
  timeout_minutes: 10
};

const labels: Record<string, string[]> = {
  es: ["Volver a módulos","SEGURIDAD DEL SERVIDOR","Anti-estafas y phishing","Detecta enlaces sospechosos, suplantaciones y patrones habituales de estafa sin enviar los enlaces a servicios externos.","Activar protección","Canal para alertas de seguridad","Eliminar mensajes con enlaces sospechosos","Enviar aviso privado al miembro","Detectar acortadores de enlaces","Detectar dominios Punycode","Detectar enlaces dirigidos a direcciones IP","Detectar posibles suplantaciones de Discord y Steam","FREE","Detección local de patrones de phishing y regalos falsos, eliminación de enlaces y avisos en embeds.","PREMIUM","Listas personalizadas, exclusiones por rol/canal y timeout automático configurable. Requiere Premium permanente.","Dominios bloqueados (uno por línea)","Dominios permitidos (uno por línea)","Roles excluidos de la protección avanzada","Canal excluido de la protección avanzada","Aplicar timeout automático ante una detección (PREMIUM)","Duración del timeout (minutos)","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración."],
  en: ["Back to modules","SERVER SECURITY","Anti-scam & phishing","Detect suspicious links, impersonation and common scam patterns locally without sending links to external services.","Enable protection","Security alert channel","Delete messages containing suspicious links","Send a private warning to the member","Detect URL shorteners","Detect Punycode domains","Detect links pointing to IP addresses","Detect possible Discord and Steam impersonation","FREE","Local detection of phishing patterns and fake gifts, message deletion and embed warnings.","PREMIUM","Custom lists, role/channel exclusions and configurable automatic timeouts. Permanent Premium required.","Blocked domains (one per line)","Allowed domains (one per line)","Roles excluded from advanced protection","Excluded channel for advanced protection","Apply automatic timeout after a detection (PREMIUM)","Timeout duration (minutes)","Save settings","Loading settings…","Saving…","Settings saved. NEXUS BOT will receive changes automatically.","Could not save settings."],
  fr: ["Retour aux modules","SÉCURITÉ DU SERVEUR","Anti-arnaque et phishing","Détectez les liens suspects, l’usurpation d’identité et les arnaques courantes localement, sans transmettre les liens à des services externes.","Activer la protection","Canal des alertes de sécurité","Supprimer les messages contenant des liens suspects","Envoyer un avertissement privé au membre","Détecter les raccourcisseurs d’URL","Détecter les domaines Punycode","Détecter les liens vers des adresses IP","Détecter les imitations possibles de Discord et Steam","FREE","Détection locale des modèles de phishing et faux cadeaux, suppression des messages et avertissements en embeds.","PREMIUM","Listes personnalisées, exclusions par rôle/canal et timeouts automatiques configurables. Premium permanent requis.","Domaines bloqués (un par ligne)","Domaines autorisés (un par ligne)","Rôles exclus de la protection avancée","Salon exclu de la protection avancée","Appliquer un timeout automatique après détection (PREMIUM)","Durée du timeout (minutes)","Enregistrer","Chargement…","Enregistrement…","Configuration enregistrée. NEXUS BOT recevra les changements.","Impossible d’enregistrer."],
  de: ["Zurück zu Modulen","SERVERSICHERHEIT","Anti-Betrug und Phishing","Erkenne verdächtige Links, Identitätsbetrug und gängige Betrugsmuster lokal, ohne Links an externe Dienste zu senden.","Schutz aktivieren","Kanal für Sicherheitsmeldungen","Nachrichten mit verdächtigen Links löschen","Mitglied privat warnen","URL-Kürzer erkennen","Punycode-Domains erkennen","Links zu IP-Adressen erkennen","Mögliche Discord- und Steam-Imitation erkennen","FREE","Lokale Erkennung von Phishing-Mustern und falschen Geschenken, Löschen von Nachrichten und Embed-Warnungen.","PREMIUM","Eigene Listen, Rollen-/Kanalausnahmen und konfigurierbare automatische Timeouts. Permanentes Premium erforderlich.","Gesperrte Domains (eine pro Zeile)","Erlaubte Domains (eine pro Zeile)","Von erweitertem Schutz ausgeschlossene Rollen","Vom erweiterten Schutz ausgeschlossener Kanal","Automatischen Timeout bei Erkennung anwenden (PREMIUM)","Timeout-Dauer (Minuten)","Einstellungen speichern","Einstellungen werden geladen…","Wird gespeichert…","Einstellungen gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Einstellungen konnten nicht gespeichert werden."],
  it: ["Torna ai moduli","SICUREZZA DEL SERVER","Anti-truffe e phishing","Rileva localmente link sospetti, impersonificazioni e schemi comuni di truffa senza inviare i link a servizi esterni.","Attiva protezione","Canale degli avvisi di sicurezza","Elimina i messaggi con link sospetti","Invia un avviso privato al membro","Rileva gli URL shortener","Rileva i domini Punycode","Rileva i link diretti a indirizzi IP","Rileva possibili imitazioni di Discord e Steam","FREE","Rilevamento locale di schemi di phishing e falsi regali, eliminazione dei messaggi e avvisi in embed.","PREMIUM","Elenchi personalizzati, esclusioni per ruolo/canale e timeout automatici configurabili. Richiede Premium permanente.","Domini bloccati (uno per riga)","Domini consentiti (uno per riga)","Ruoli esclusi dalla protezione avanzata","Canale escluso dalla protezione avanzata","Applica timeout automatico dopo una rilevazione (PREMIUM)","Durata del timeout (minuti)","Salva impostazioni","Caricamento configurazione…","Salvataggio…","Configurazione salvata. NEXUS BOT riceverà automaticamente le modifiche.","Impossibile salvare la configurazione."],
  pt: ["Voltar aos módulos","SEGURANÇA DO SERVIDOR","Anti-fraudes e phishing","Deteta localmente links suspeitos, falsificação de identidade e padrões comuns de fraude sem enviar links para serviços externos.","Ativar proteção","Canal de alertas de segurança","Eliminar mensagens com links suspeitos","Enviar um aviso privado ao membro","Detetar encurtadores de links","Detetar domínios Punycode","Detetar links para endereços IP","Detetar possíveis imitações do Discord e Steam","FREE","Deteção local de padrões de phishing e brindes falsos, eliminação de mensagens e avisos em embeds.","PREMIUM","Listas personalizadas, exclusões por cargo/canal e timeouts automáticos configuráveis. Requer Premium permanente.","Domínios bloqueados (um por linha)","Domínios permitidos (um por linha)","Cargos excluídos da proteção avançada","Canal excluído da proteção avançada","Aplicar timeout automático após uma deteção (PREMIUM)","Duração do timeout (minutos)","Guardar configurações","A carregar configuração…","A guardar…","Configuração guardada. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar a configuração."]
};

function parseDomains(value: string) {
  return [...new Set(value.split(/[\n,;]+/).map(item => item.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0]).filter(Boolean))].slice(0, 100);
}

export default function AntiScamPage({ onBack, language, guildId }: Props) {
  const t = labels[language] || labels.es;
  const [config, setConfig] = useState<Config>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/anti-scam", { credentials: "same-origin", cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || t[26]);
        if (active) setConfig({ ...defaults, ...data.config });
      })
      .catch(error => { if (active) setMessage(error instanceof Error ? error.message : t[26]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId, t]);

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/anti-scam", {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t[26]);
      setConfig({ ...defaults, ...data.config });
      setMessage(t[25]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t[26]);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="module-page">
      <button className="back-button" onClick={onBack}>← {t[0]}</button>
      <div className="module-heading"><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div>
      {loading ? <p>{t[23]}</p> : (
        <>
          <label className="toggle-row"><input type="checkbox" checked={config.enabled} onChange={event => setConfig(current => ({ ...current, enabled: event.target.checked }))}/><span>{t[4]}</span></label>
          <div className="module-card">
            <h3>{t[12]}</h3><p>{t[13]}</p>
            <label>{t[5]}<DiscordChannelSelect guildId={guildId} value={config.log_channel_id || ""} onChange={value => setConfig(current => ({ ...current, log_channel_id: value || null }))} language={language} allowedTypes={[0,5]}/></label>
            {([["delete_suspicious_links",6],["warn_member",7],["block_shorteners",8],["block_punycode",9],["block_ip_hosts",10],["detect_impersonation",11]] as const).map(([key,index]) => (
              <label className="toggle-row" key={key}><input type="checkbox" checked={config[key]} onChange={event => setConfig(current => ({ ...current, [key]: event.target.checked }))}/><span>{t[index]}</span></label>
            ))}
          </div>
          <div className="module-card">
            <h3>{t[14]}</h3><p>{t[15]}</p>
            <label>{t[16]}<textarea className="community-input" rows={4} value={config.blocked_domains.join("\n")} onChange={event => setConfig(current => ({ ...current, blocked_domains: parseDomains(event.target.value) }))} placeholder="example-scam.com"/></label>
            <label>{t[17]}<textarea className="community-input" rows={4} value={config.allowed_domains.join("\n")} onChange={event => setConfig(current => ({ ...current, allowed_domains: parseDomains(event.target.value) }))} placeholder="example.com"/></label>
            <label>{t[18]}<DiscordRoleSelect guildId={guildId} value={config.excluded_role_ids} onChange={value => setConfig(current => ({ ...current, excluded_role_ids: value }))} language={language}/></label>
            <label>{t[19]}<DiscordChannelSelect guildId={guildId} value={config.excluded_channel_ids[0] || ""} onChange={value => setConfig(current => ({ ...current, excluded_channel_ids: value ? [value] : [] }))} language={language} allowedTypes={[0,5]}/></label>
            <label className="toggle-row"><input type="checkbox" checked={config.automatic_timeout} onChange={event => setConfig(current => ({ ...current, automatic_timeout: event.target.checked }))}/><span>{t[20]}</span></label>
            <label>{t[21]}<input className="community-input" type="number" min="1" max="40320" value={config.timeout_minutes} onChange={event => setConfig(current => ({ ...current, timeout_minutes: Math.max(1, Math.min(40320, Number(event.target.value) || 1)) }))}/></label>
          </div>
          <button className="primary-button" disabled={saving} onClick={save}>{saving ? t[24] : t[22]}</button>
          {message && <p role="status">{message}</p>}
        </>
      )}
    </div>
  );
}
