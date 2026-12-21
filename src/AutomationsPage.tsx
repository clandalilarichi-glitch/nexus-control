import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";
import DiscordRoleSelect from "./DiscordRoleSelect";

type Trigger = "member.join" | "member.leave" | "message.contains" | "voice.join" | "voice.leave";
type Action = { type: "send_embed"; channel_id: string; title: string; description: string }
  | { type: "send_dm"; message: string }
  | { type: "add_role" | "remove_role"; role_id: string };
type Rule = { id: string; name: string; enabled: boolean; trigger: Trigger; keyword: string; channel_id: string | null; cooldown_seconds: number; actions: Action[] };
type Config = { enabled: boolean; rules: Rule[] };
const defaults: Config = { enabled: false, rules: [] };
const labels: Record<string, string[]> = {
  es: ["Volver a módulos","CONFIGURACIÓN DEL SERVIDOR","Automatizaciones","Crea reglas del tipo «cuando ocurra esto, haz aquello», sin programar.","Activar módulo","Nueva regla","Guardar configuración","Cargando…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración.","Nombre de la regla","Activada","Desactivada","Cuando ocurra…","Al entrar un miembro","Al salir un miembro","Cuando un mensaje contenga…","Al entrar en voz","Al salir de voz","Palabra o frase","Acción","Publicar embed","Enviar mensaje privado","Asignar rol","Retirar rol","Canal del embed","Título","Descripción","Mensaje privado","Rol","Enfriamiento (segundos)","Eliminar regla","Añadir acción","FREE","Hasta 3 reglas y 1 acción por regla.","PREMIUM","Hasta 20 reglas, 5 acciones encadenadas y enfriamiento configurable.","Las sanciones (warn, timeout y ban) se gestionan exclusivamente desde Moderación.","Selecciona un servidor para configurar Automatizaciones.","Límite alcanzado","No hay reglas configuradas todavía.","Quitar acción"],
  en: ["Back to modules","SERVER SETTINGS","Automations","Create 'when this happens, do that' workflows without coding.","Enable module","New rule","Save settings","Loading…","Saving…","Settings saved. NEXUS BOT will receive the changes automatically.","Could not save settings.","Rule name","Enabled","Disabled","When this happens…","When a member joins","When a member leaves","When a message contains…","When a member joins voice","When a member leaves voice","Word or phrase","Action","Publish embed","Send private message","Add role","Remove role","Embed channel","Title","Description","Private message","Role","Cooldown (seconds)","Delete rule","Add action","FREE","Up to 3 rules and 1 action per rule.","PREMIUM","Up to 20 rules, 5 chained actions and configurable cooldown.","Sanctions (warn, timeout and ban) are managed exclusively in Moderation.","Select a server to configure Automations.","Limit reached","No rules configured yet.","Remove action"],
  fr: ["Retour aux modules","PARAMÈTRES DU SERVEUR","Automatisations","Créez des règles « si ceci arrive, faire cela » sans programmer.","Activer le module","Nouvelle règle","Enregistrer","Chargement…","Enregistrement…","Paramètres enregistrés. NEXUS BOT recevra les changements.","Impossible d’enregistrer.","Nom de la règle","Activée","Désactivée","Quand cela arrive…","Quand un membre rejoint","Quand un membre part","Quand un message contient…","Quand un membre rejoint un vocal","Quand un membre quitte un vocal","Mot ou phrase","Action","Publier un embed","Envoyer un message privé","Ajouter un rôle","Retirer un rôle","Salon de l’embed","Titre","Description","Message privé","Rôle","Délai (secondes)","Supprimer la règle","Ajouter une action","FREE","Jusqu’à 3 règles et 1 action par règle.","PREMIUM","Jusqu’à 20 règles, 5 actions en chaîne et délai configurable.","Les sanctions (warn, timeout, ban) sont gérées uniquement dans Modération.","Sélectionnez un serveur pour configurer les automatisations.","Limite atteinte","Aucune règle configurée.","Retirer l’action"],
  de: ["Zurück zu Modulen","SERVER-EINSTELLUNGEN","Automatisierungen","Erstelle Regeln nach dem Muster „wenn dies passiert, tue das“ – ohne Programmierung.","Modul aktivieren","Neue Regel","Einstellungen speichern","Wird geladen…","Wird gespeichert…","Einstellungen gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Speichern fehlgeschlagen.","Regelname","Aktiviert","Deaktiviert","Wenn Folgendes passiert…","Wenn ein Mitglied beitritt","Wenn ein Mitglied geht","Wenn eine Nachricht enthält…","Wenn ein Mitglied einem Sprachkanal beitritt","Wenn ein Mitglied den Sprachkanal verlässt","Wort oder Satz","Aktion","Embed veröffentlichen","Private Nachricht senden","Rolle hinzufügen","Rolle entfernen","Embed-Kanal","Titel","Beschreibung","Private Nachricht","Rolle","Abklingzeit (Sekunden)","Regel löschen","Aktion hinzufügen","FREE","Bis zu 3 Regeln und 1 Aktion pro Regel.","PREMIUM","Bis zu 20 Regeln, 5 verkettete Aktionen und konfigurierbare Abklingzeit.","Sanktionen (warn, timeout, ban) werden ausschließlich unter Moderation verwaltet.","Wähle einen Server für Automatisierungen.","Limit erreicht","Noch keine Regeln eingerichtet.","Aktion entfernen"],
  it: ["Torna ai moduli","IMPOSTAZIONI DEL SERVER","Automazioni","Crea regole «quando succede questo, fai quello» senza programmare.","Attiva modulo","Nuova regola","Salva impostazioni","Caricamento…","Salvataggio…","Impostazioni salvate. NEXUS BOT riceverà automaticamente le modifiche.","Impossibile salvare.","Nome della regola","Attiva","Disattiva","Quando succede…","Quando entra un membro","Quando esce un membro","Quando un messaggio contiene…","Quando un membro entra in vocale","Quando un membro esce dalla vocale","Parola o frase","Azione","Pubblica embed","Invia messaggio privato","Assegna ruolo","Rimuovi ruolo","Canale embed","Titolo","Descrizione","Messaggio privato","Ruolo","Raffreddamento (secondi)","Elimina regola","Aggiungi azione","FREE","Fino a 3 regole e 1 azione per regola.","PREMIUM","Fino a 20 regole, 5 azioni concatenate e raffreddamento configurabile.","Le sanzioni (warn, timeout, ban) sono gestite esclusivamente in Moderazione.","Seleziona un server per configurare le Automazioni.","Limite raggiunto","Nessuna regola configurata.","Rimuovi azione"],
  pt: ["Voltar aos módulos","CONFIGURAÇÕES DO SERVIDOR","Automações","Cria regras «quando isto acontecer, faz aquilo» sem programar.","Ativar módulo","Nova regra","Guardar configurações","A carregar…","A guardar…","Configurações guardadas. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar.","Nome da regra","Ativada","Desativada","Quando acontecer…","Quando um membro entrar","Quando um membro sair","Quando uma mensagem contiver…","Quando um membro entrar no canal de voz","Quando um membro sair do canal de voz","Palavra ou frase","Ação","Publicar embed","Enviar mensagem privada","Atribuir cargo","Remover cargo","Canal do embed","Título","Descrição","Mensagem privada","Cargo","Intervalo (segundos)","Eliminar regra","Adicionar ação","FREE","Até 3 regras e 1 ação por regra.","PREMIUM","Até 20 regras, 5 ações encadeadas e intervalo configurável.","As sanções (warn, timeout, ban) são geridas exclusivamente em Moderação.","Seleciona um servidor para configurar Automações.","Limite atingido","Ainda não existem regras."]
};
const triggerOptions: Trigger[] = ["member.join","member.leave","message.contains","voice.join","voice.leave"];
const triggerLabels = [15,16,17,18,19];
function newRule(): Rule {
  return { id: crypto.randomUUID().replace(/-/g, ""), name: "Nueva regla", enabled: true, trigger: "member.join", keyword: "", channel_id: null, cooldown_seconds: 60, actions: [{ type: "send_embed", channel_id: "", title: "¡Bienvenido!", description: "¡Hola {user}! Bienvenido/a a {server}." }] };
}
function newAction(): Action { return { type: "send_embed", channel_id: "", title: "", description: "" }; }

export default function AutomationsPage({ onBack, language, guildId }: { onBack: () => void; language: NexusLanguage; guildId: string }) {
  const t = labels[language] || labels.es;
  const [config, setConfig] = useState<Config>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [limits, setLimits] = useState({ rules: 3, actionsPerRule: 1 });

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/automations", { credentials: "same-origin", cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || t[10]);
        if (active) {
          setConfig({ ...defaults, ...(data.config || {}), rules: Array.isArray(data.config?.rules) ? data.config.rules : [] });
          setIsPremium(data.isPremium === true);
          setLimits(data.limits || { rules: 3, actionsPerRule: 1 });
        }
      })
      .catch(error => { if (active) setMessage(error instanceof Error ? error.message : t[10]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId]);

  function updateRule(id: string, patch: Partial<Rule>) {
    setConfig(value => ({ ...value, rules: value.rules.map(rule => rule.id === id ? { ...rule, ...patch } : rule) }));
  }
  function updateAction(ruleId: string, index: number, patch: Partial<Action>) {
    setConfig(value => ({ ...value, rules: value.rules.map(rule => rule.id !== ruleId ? rule : {
      ...rule, actions: rule.actions.map((action, actionIndex) => actionIndex === index ? { ...action, ...patch } as Action : action)
    }) }));
  }
  function changeActionType(ruleId: string, index: number, type: Action["type"]) {
    const action: Action = type === "send_embed" ? { type, channel_id: "", title: "", description: "" }
      : type === "send_dm" ? { type, message: "" } : { type, role_id: "" };
    setConfig(value => ({ ...value, rules: value.rules.map(rule => rule.id !== ruleId ? rule : { ...rule, actions: rule.actions.map((item, i) => i === index ? action : item) }) }));
  }
  async function save() {
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/automations", {
        method: "PUT", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(config)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t[10]);
      setConfig({ ...defaults, ...data.config });
      setIsPremium(data.isPremium === true);
      setLimits(data.limits || limits);
      setMessage(t[9]);
    } catch (error) { setMessage(error instanceof Error ? error.message : t[10]); }
    finally { setSaving(false); }
  }

  return <div className="module-page">
    <button className="back-button" onClick={onBack}>← {t[0]}</button>
    <div className="page-heading"><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div>
    {loading ? <p>{t[7]}</p> : <>
      <section className="content-card community-role-card">
        <div className="card-heading"><div><h3>{t[4]}</h3></div>
          <button type="button" className={"toggle " + (config.enabled ? "toggle-on" : "")} role="switch" aria-checked={config.enabled} onClick={() => setConfig(v => ({ ...v, enabled: !v.enabled }))}><span /></button>
        </div>
        <p>{t[38]}</p>
      </section>
      <section className="content-card community-role-card">
        <div className="card-heading"><div><h3>{t[5]}</h3></div>
          <button type="button" className="primary-button" disabled={config.rules.length >= limits.rules} onClick={() => setConfig(v => ({ ...v, rules: [...v.rules, newRule()] }))}>+ {t[5]}</button>
        </div>
        <p><strong>{t[34]}</strong> — {t[35]}</p><p><strong>{t[36]}</strong> — {t[37]}</p>
        {config.rules.length === 0 && <p>{t[41]}</p>}
        {config.rules.map((rule, ruleIndex) => <div className="content-card" key={rule.id} style={{ marginTop: 16 }}>
          <div className="card-heading">
            <h3>{rule.name || t[11]} #{ruleIndex + 1}</h3>
            <button type="button" className="secondary-button" onClick={() => setConfig(v => ({ ...v, rules: v.rules.filter(item => item.id !== rule.id) }))}>{t[32]}</button>
          </div>
          <label className="field-label">{t[11]}<input value={rule.name} maxLength={60} onChange={e => updateRule(rule.id, { name: e.target.value })}/></label>
          <div className="form-grid">
            <label className="field-label">{t[14]}<select value={rule.trigger} onChange={e => updateRule(rule.id, { trigger: e.target.value as Trigger })}>{triggerOptions.map((value, i) => <option key={value} value={value}>{t[triggerLabels[i]]}</option>)}</select></label>
            <label className="field-label">{t[31]}<input type="number" min={isPremium ? 10 : 60} max={isPremium ? 86400 : 60} value={rule.cooldown_seconds} disabled={!isPremium} onChange={e => updateRule(rule.id, { cooldown_seconds: Number(e.target.value) || 60 })}/></label>
          </div>
          <label className="field-label">{rule.enabled ? t[12] : t[13]}
            <button type="button" className={"toggle " + (rule.enabled ? "toggle-on" : "")} role="switch" aria-checked={rule.enabled} onClick={() => updateRule(rule.id, { enabled: !rule.enabled })}><span /></button>
          </label>
          {rule.trigger === "message.contains" && <label className="field-label">{t[20]}<input value={rule.keyword} maxLength={100} onChange={e => updateRule(rule.id, { keyword: e.target.value })}/></label>}
          <div className="card-heading"><h3>{t[21]}</h3>{isPremium && rule.actions.length < limits.actionsPerRule && <button type="button" className="secondary-button" onClick={() => updateRule(rule.id, { actions: [...rule.actions, newAction()] })}>+ {t[33]}</button>}</div>
          {rule.actions.map((action, actionIndex) => <div key={actionIndex} className="content-card" style={{ marginTop: 10 }}>
            <label className="field-label">{t[21]}<select value={action.type} onChange={e => changeActionType(rule.id, actionIndex, e.target.value as Action["type"])}>
              <option value="send_embed">{t[22]}</option><option value="send_dm">{t[23]}</option><option value="add_role">{t[24]}</option><option value="remove_role">{t[25]}</option>
            </select></label>
            {action.type === "send_embed" && <>
              <label className="field-label">{t[26]}<DiscordChannelSelect guildId={guildId} value={action.channel_id} onChange={value => updateAction(rule.id, actionIndex, { channel_id: value } as Partial<Action>)} language={language} allowedTypes={[0,5]}/></label>
              <label className="field-label">{t[27]}<input value={action.title} maxLength={200} onChange={e => updateAction(rule.id, actionIndex, { title: e.target.value })}/></label>
              <label className="field-label">{t[28]}<textarea value={action.description} maxLength={4000} onChange={e => updateAction(rule.id, actionIndex, { description: e.target.value })}/></label>
            </>}
            {action.type === "send_dm" && <label className="field-label">{t[29]}<textarea value={action.message} maxLength={1500} onChange={e => updateAction(rule.id, actionIndex, { message: e.target.value })}/></label>}
            {(action.type === "add_role" || action.type === "remove_role") && <label className="field-label">{t[30]}<DiscordRoleSelect guildId={guildId} value={action.role_id ? [action.role_id] : []} onChange={value => updateAction(rule.id, actionIndex, { role_id: value[0] || "" } as Partial<Action>)} language={language}/></label>}
            {rule.actions.length > 1 && <button type="button" className="secondary-button" onClick={() => updateRule(rule.id, { actions: rule.actions.filter((_, i) => i !== actionIndex) })}>{t[32]}</button>}
          </div>)}
        </div>)}
      </section>
      <section className="content-card community-role-card"><p>{t[36]}</p></section>
      <button type="button" className="primary-button" onClick={save} disabled={saving}>{saving ? t[8] : t[6]}</button>
      {message && <p role="status">{message}</p>}
    </>}
  </div>;
}
