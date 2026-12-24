import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type Config = {
  enabled: boolean; xp_min: number; xp_max: number; message_cooldown_seconds: number;
  level_up_channel_id: string | null; level_up_message: string; level_up_image_url: string;
  role_rewards: { level: number; roleId: string }[];
};
const defaults: Config = { enabled: false, xp_min: 15, xp_max: 25, message_cooldown_seconds: 60, level_up_channel_id: null, level_up_message: "¡{user} ha alcanzado el nivel {level}!", level_up_image_url: "", role_rewards: [] };
const labels: Record<string, Record<string,string>> = {
  es:{memberLookup:"Buscar miembro",memberLookupHelp:"Busca por nombre de usuario o nombre visible y selecciona a la persona para consultar sus datos.",searchMember:"Nombre del miembro",searchPlaceholder:"Escribe al menos 2 caracteres",search:"Buscar",searching:"Buscando…",currentXp:"XP actual",currentLevel:"Nivel actual",xpHistory:"Historial de XP",noHistory:"Este miembro todavía no tiene operaciones manuales registradas.",admin:"Administrador",back:"Volver a módulos",eyebrow:"CONFIGURACIÓN DEL SERVIDOR",title:"Niveles, XP y rachas",desc:"Configura la experiencia, la progresión y las recompensas de los miembros.",enabled:"Activar módulo",enabledDesc:"Permitir que los miembros ganen XP por mensajes.",xp:"Experiencia por mensaje",min:"XP mínima",max:"XP máxima",cooldown:"Cooldown (segundos)",notice:"Avisos de subida de nivel",channel:"ID del canal de avisos (opcional)",message:"Mensaje · usa {user}, {server} y {level}",image:"URL de imagen personalizada (opcional)",roles:"Roles por nivel",rolesDesc:"Una recompensa por línea con el formato nivel:ID_DEL_ROL",save:"Guardar configuración",loading:"Cargando configuración…",saving:"Guardando…",saved:"Configuración guardada. NEXUS BOT la recibirá automáticamente.",error:"No se pudo guardar la configuración.",manageXp:"Administrar XP manualmente",targetUser:"ID del usuario de Discord",targetUserHelp:"Pega el ID del miembro del servidor al que quieres modificar la experiencia.",amountXp:"Cantidad de XP",addXp:"Añadir XP",removeXp:"Retirar XP",resetXp:"Reiniciar XP y nivel",resetConfirm:"¿Seguro que quieres reiniciar la XP y el nivel de este miembro? Esta acción no se puede deshacer.",queued:"Solicitud enviada a NEXUS BOT. Se procesará automáticamente.",manualError:"No se pudo enviar la operación de XP."},
  en:{memberLookup:"Find a member",memberLookupHelp:"Search by username or display name and select a member to view their data.",searchMember:"Member name",searchPlaceholder:"Enter at least 2 characters",search:"Search",searching:"Searching…",currentXp:"Current XP",currentLevel:"Current level",xpHistory:"XP history",noHistory:"No manual XP operations are recorded for this member yet.",admin:"Administrator",back:"Back to modules",eyebrow:"SERVER SETTINGS",title:"Levels, XP and streaks",desc:"Configure member experience, progression and rewards.",enabled:"Enable module",enabledDesc:"Allow members to earn XP from messages.",xp:"XP per message",min:"Minimum XP",max:"Maximum XP",cooldown:"Cooldown (seconds)",notice:"Level-up announcements",channel:"Announcement channel ID (optional)",message:"Message · use {user}, {server} and {level}",image:"Custom image URL (optional)",roles:"Level roles",rolesDesc:"One reward per line in level:ROLE_ID format",save:"Save settings",loading:"Loading settings…",saving:"Saving…",saved:"Settings saved. NEXUS BOT will receive them automatically.",error:"Could not save settings.",manageXp:"Manage XP manually",targetUser:"Discord user ID",targetUserHelp:"Paste the ID of the server member whose experience you want to change.",amountXp:"XP amount",addXp:"Add XP",removeXp:"Remove XP",resetXp:"Reset XP and level",resetConfirm:"Are you sure you want to reset this member’s XP and level? This cannot be undone.",queued:"Request sent to NEXUS BOT. It will be processed automatically.",manualError:"Could not send the XP operation."},
  fr:{memberLookup:"Rechercher un membre",memberLookupHelp:"Recherchez par nom d’utilisateur ou nom affiché, puis sélectionnez un membre.",searchMember:"Nom du membre",searchPlaceholder:"Saisissez au moins 2 caractères",search:"Rechercher",searching:"Recherche…",currentXp:"XP actuelle",currentLevel:"Niveau actuel",xpHistory:"Historique XP",noHistory:"Aucune opération XP manuelle enregistrée.",admin:"Administrateur",back:"Retour aux modules",eyebrow:"PARAMÈTRES DU SERVEUR",title:"Niveaux, XP et séries",desc:"Configurez l’expérience, la progression et les récompenses.",enabled:"Activer le module",enabledDesc:"Permettre aux membres de gagner de l’XP avec leurs messages.",xp:"XP par message",min:"XP minimale",max:"XP maximale",cooldown:"Délai (secondes)",notice:"Annonces de niveau",channel:"ID du salon d’annonces (facultatif)",message:"Message · utilisez {user}, {server} et {level}",image:"URL d’image personnalisée (facultative)",roles:"Rôles par niveau",rolesDesc:"Une récompense par ligne au format niveau:ID_DU_RÔLE",save:"Enregistrer",loading:"Chargement…",saving:"Enregistrement…",saved:"Paramètres enregistrés. NEXUS BOT les recevra automatiquement.",error:"Impossible d’enregistrer.",manageXp:"Gérer l’XP manuellement",targetUser:"ID utilisateur Discord",targetUserHelp:"Collez l’ID du membre du serveur à modifier.",amountXp:"Quantité d’XP",addXp:"Ajouter XP",removeXp:"Retirer XP",resetXp:"Réinitialiser XP et niveau",resetConfirm:"Réinitialiser l’XP et le niveau de ce membre ? Cette action est irréversible.",queued:"Demande envoyée à NEXUS BOT. Elle sera traitée automatiquement.",manualError:"Impossible d’envoyer l’opération XP."},
  de:{memberLookup:"Mitglied suchen",memberLookupHelp:"Suche nach Benutzername oder Anzeigename und wähle ein Mitglied aus.",searchMember:"Mitgliedsname",searchPlaceholder:"Mindestens 2 Zeichen eingeben",search:"Suchen",searching:"Suche…",currentXp:"Aktuelle XP",currentLevel:"Aktuelles Level",xpHistory:"XP-Verlauf",noHistory:"Noch keine manuellen XP-Aktionen vorhanden.",admin:"Administrator",back:"Zurück zu Modulen",eyebrow:"SERVER-EINSTELLUNGEN",title:"Level, XP und Serien",desc:"Konfiguriere Erfahrung, Fortschritt und Belohnungen.",enabled:"Modul aktivieren",enabledDesc:"Mitglieder können durch Nachrichten XP sammeln.",xp:"XP pro Nachricht",min:"Minimale XP",max:"Maximale XP",cooldown:"Cooldown (Sekunden)",notice:"Level-Aufstiegsnachrichten",channel:"Kanal-ID (optional)",message:"Nachricht · {user}, {server} und {level} verwenden",image:"Eigene Bild-URL (optional)",roles:"Rollen pro Level",rolesDesc:"Eine Belohnung pro Zeile im Format Level:ROLLEN_ID",save:"Einstellungen speichern",loading:"Einstellungen werden geladen…",saving:"Speichern…",saved:"Gespeichert. NEXUS BOT erhält die Einstellungen automatisch.",error:"Speichern fehlgeschlagen.",manageXp:"XP manuell verwalten",targetUser:"Discord-Benutzer-ID",targetUserHelp:"Füge die ID des Servermitglieds ein, dessen XP geändert werden sollen.",amountXp:"XP-Menge",addXp:"XP hinzufügen",removeXp:"XP abziehen",resetXp:"XP und Level zurücksetzen",resetConfirm:"XP und Level dieses Mitglieds wirklich zurücksetzen? Dies kann nicht rückgängig gemacht werden.",queued:"Anfrage an NEXUS BOT gesendet. Sie wird automatisch verarbeitet.",manualError:"XP-Vorgang konnte nicht gesendet werden."},
  it:{memberLookup:"Cerca membro",memberLookupHelp:"Cerca per nome utente o nome visualizzato e seleziona un membro.",searchMember:"Nome membro",searchPlaceholder:"Inserisci almeno 2 caratteri",search:"Cerca",searching:"Ricerca…",currentXp:"XP attuali",currentLevel:"Livello attuale",xpHistory:"Cronologia XP",noHistory:"Nessuna operazione XP manuale registrata.",admin:"Amministratore",back:"Torna ai moduli",eyebrow:"IMPOSTAZIONI SERVER",title:"Livelli, XP e serie",desc:"Configura esperienza, progressione e ricompense.",enabled:"Attiva modulo",enabledDesc:"Consenti ai membri di ottenere XP dai messaggi.",xp:"XP per messaggio",min:"XP minima",max:"XP massima",cooldown:"Cooldown (secondi)",notice:"Avvisi di aumento livello",channel:"ID canale avvisi (facoltativo)",message:"Messaggio · usa {user}, {server} e {level}",image:"URL immagine personalizzata (facoltativo)",roles:"Ruoli per livello",rolesDesc:"Una ricompensa per riga nel formato livello:ID_RUOLO",save:"Salva configurazione",loading:"Caricamento…",saving:"Salvataggio…",saved:"Configurazione salvata. NEXUS BOT la riceverà automaticamente.",error:"Impossibile salvare.",manageXp:"Gestisci XP manualmente",targetUser:"ID utente Discord",targetUserHelp:"Incolla l’ID del membro del server di cui vuoi modificare l’esperienza.",amountXp:"Quantità di XP",addXp:"Aggiungi XP",removeXp:"Rimuovi XP",resetXp:"Azzera XP e livello",resetConfirm:"Vuoi davvero azzerare XP e livello di questo membro? L’azione è irreversibile.",queued:"Richiesta inviata a NEXUS BOT. Verrà elaborata automaticamente.",manualError:"Impossibile inviare l’operazione XP."},
  pt:{memberLookup:"Pesquisar membro",memberLookupHelp:"Pesquisa pelo nome de utilizador ou nome apresentado e seleciona um membro.",searchMember:"Nome do membro",searchPlaceholder:"Escreve pelo menos 2 caracteres",search:"Pesquisar",searching:"A pesquisar…",currentXp:"XP atual",currentLevel:"Nível atual",xpHistory:"Histórico de XP",noHistory:"Ainda não existem operações manuais de XP registadas.",admin:"Administrador",back:"Voltar aos módulos",eyebrow:"DEFINIÇÕES DO SERVIDOR",title:"Níveis, XP e sequências",desc:"Configura a experiência, a progressão e as recompensas.",enabled:"Ativar módulo",enabledDesc:"Permitir que os membros ganhem XP com mensagens.",xp:"XP por mensagem",min:"XP mínima",max:"XP máxima",cooldown:"Cooldown (segundos)",notice:"Avisos de subida de nível",channel:"ID do canal de avisos (opcional)",message:"Mensagem · usa {user}, {server} e {level}",image:"URL de imagem personalizada (opcional)",roles:"Cargos por nível",rolesDesc:"Uma recompensa por linha no formato nível:ID_DO_CARGO",save:"Guardar configuração",loading:"A carregar…",saving:"A guardar…",saved:"Configuração guardada. O NEXUS BOT irá recebê-la automaticamente.",error:"Não foi possível guardar.",manageXp:"Gerir XP manualmente",targetUser:"ID do utilizador Discord",targetUserHelp:"Cola o ID do membro do servidor cuja experiência queres alterar.",amountXp:"Quantidade de XP",addXp:"Adicionar XP",removeXp:"Remover XP",resetXp:"Repor XP e nível",resetConfirm:"Tens a certeza de que queres repor a XP e o nível deste membro? Esta ação não pode ser desfeita.",queued:"Pedido enviado ao NEXUS BOT. Será processado automaticamente.",manualError:"Não foi possível enviar a operação de XP."}
};

export default function LevelsPage({ onBack, language, guildId }: Props) {
  const t = labels[language] || labels.es;
  const [config, setConfig] = useState<Config>(defaults);
  const [rolesText, setRolesText] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [targetUserId, setTargetUserId] = useState("");
  const [manualAmount, setManualAmount] = useState(100);
  const [xpActionBusy, setXpActionBusy] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberResults, setMemberResults] = useState<Array<{id:string;username:string;displayName:string;avatar:string}>>([]);
  const [selectedMember, setSelectedMember] = useState<{id:string;username:string;displayName:string;avatar:string;totalXp:number;level:number} | null>(null);
  const [xpHistory, setXpHistory] = useState<Array<{actionId:string;actorUserId:string;operation:string;amount:number;xpBefore:number;xpAfter:number;createdAt:string}>>([]);
  const [dataBusy, setDataBusy] = useState(false);

  useEffect(() => {
    if (!guildId) return;
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/levels", { credentials:"same-origin", cache:"no-store" })
      .then(async response => { const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.error || t.error); return data.config || defaults; })
      .then(value => { if (!active) return; setConfig({ ...defaults, ...value }); setRolesText((value.role_rewards || []).map((r: {level:number;roleId:string}) => r.level + ":" + r.roleId).join("\n")); })
      .catch(error => { if (active) setMessage(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId]);

  const requestLevelsData = async (kind: "members" | "member" | "history", values: { query?: string; userId?: string }) => {
    const response = await fetch("/api/discord/guilds/" + guildId + "/levels-data", {
      method:"POST", credentials:"same-origin", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({ kind, ...values })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || t.manualError);
    const requestId = data.requestId as string;
    for (let attempt=0; attempt<25; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const statusResponse = await fetch("/api/discord/guilds/" + guildId + "/levels-data?requestId=" + encodeURIComponent(requestId), { credentials:"same-origin", cache:"no-store" });
      const status = await statusResponse.json().catch(() => ({}));
      if (!statusResponse.ok) throw new Error(status.error || t.manualError);
      if (status.status === "completed") return status.result;
      if (status.status === "failed") throw new Error(status.error || t.manualError);
    }
    throw new Error("NEXUS BOT aún no ha respondido. Inténtalo de nuevo en unos segundos.");
  };

  const searchMembers = async () => {
    if (memberSearch.trim().length < 2 || dataBusy) return;
    setDataBusy(true); setMessage(""); setMemberResults([]);
    try {
      const result = await requestLevelsData("members", { query:memberSearch.trim() });
      setMemberResults(Array.isArray(result) ? result : []);
    } catch (error) { setMessage(error instanceof Error ? error.message : t.manualError); }
    finally { setDataBusy(false); }
  };

  const selectMember = async (member: {id:string;username:string;displayName:string;avatar:string}) => {
    if (dataBusy) return;
    setDataBusy(true); setTargetUserId(member.id); setXpHistory([]); setSelectedMember(null); setMessage("");
    try {
      const [profile, history] = await Promise.all([
        requestLevelsData("member", { userId:member.id }),
        requestLevelsData("history", { userId:member.id })
      ]);
      setSelectedMember(profile);
      setXpHistory(Array.isArray(history) ? history : []);
    } catch (error) { setMessage(error instanceof Error ? error.message : t.manualError); }
    finally { setDataBusy(false); }
  };

  const sendManualXp = async (operation: "add" | "remove" | "reset") => {
    if (!guildId || xpActionBusy) return;
    if (!/^\d{17,20}$/.test(targetUserId.trim())) { setMessage(t.manualError + " · " + t.targetUser); return; }
    if (operation !== "reset" && (!Number.isSafeInteger(manualAmount) || manualAmount < 1 || manualAmount > 1000000000)) {
      setMessage(t.manualError + " · " + t.amountXp); return;
    }
    if (operation === "reset" && !window.confirm(t.resetConfirm)) return;
    setXpActionBusy(true); setMessage("");
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/levels", {
        method:"POST", credentials:"same-origin", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ targetUserId:targetUserId.trim(), operation, amount:operation === "reset" ? 0 : manualAmount })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || t.manualError);
      setMessage(t.queued);
    } catch (error) { setMessage(error instanceof Error ? error.message : t.manualError); }
    finally { setXpActionBusy(false); }
  };

  const save = async () => {
    if (!guildId || saving) return;
    const roleRewards = rolesText.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
      const [level, roleId, ...extra] = line.split(":");
      return { level:Number(level), roleId, extra };
    });
    if (roleRewards.some(item => !Number.isInteger(item.level) || item.level < 1 || !/^\d{17,20}$/.test(item.roleId) || item.extra.length) || new Set(roleRewards.map(item => item.roleId)).size !== roleRewards.length) {
      setMessage("Revisa las recompensas: utiliza nivel:ID_DEL_ROL, una por línea, sin repetir roles.");
      return;
    }
    setSaving(true); setMessage("");
    try {
      const payload = { ...config, level_up_channel_id: config.level_up_channel_id || null, role_rewards: roleRewards.map(({level,roleId}) => ({level,roleId})) };
      const response = await fetch("/api/discord/guilds/" + guildId + "/levels", { method:"PUT", credentials:"same-origin", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || t.error);
      setConfig({ ...defaults, ...data.config }); setMessage(t.saved);
    } catch (error) { setMessage(error instanceof Error ? error.message : t.error); }
    finally { setSaving(false); }
  };
  if (!guildId) return <div className="empty-state">{t.desc}</div>;
  return <div className="levels-page">
    <button className="back-link" onClick={onBack}>‹ {t.back}</button>
    <div className="page-heading"><div><span className="eyebrow">{t.eyebrow}</span><h1>{t.title}</h1><p>{t.desc}</p></div></div>
    {loading ? <section className="content-card community-role-card"><div className="empty-state">{t.loading}</div></section> : <>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t.enabled}</h3><p>{t.enabledDesc}</p></div><button type="button" className={`toggle ${config.enabled ? "toggle-on" : ""}`} role="switch" aria-checked={config.enabled} onClick={() => setConfig(v => ({...v,enabled:!v.enabled}))}><span/></button></div>
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t.xp}</h3></div></div>
        <div className="community-form-grid levels-fields">
          <label className="field-label">{t.min}<input type="number" min="1" max="1000" value={config.xp_min} onChange={e=>setConfig(v=>({...v,xp_min:Number(e.target.value)}))}/></label>
          <label className="field-label">{t.max}<input type="number" min="1" max="1000" value={config.xp_max} onChange={e=>setConfig(v=>({...v,xp_max:Number(e.target.value)}))}/></label>
          <label className="field-label">{t.cooldown}<input type="number" min="10" max="3600" value={config.message_cooldown_seconds} onChange={e=>setConfig(v=>({...v,message_cooldown_seconds:Number(e.target.value)}))}/></label>
        </div>
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t.notice}</h3></div></div>
        <div className="community-form-grid levels-fields">
          <label className="field-label">{t.channel}<input value={config.level_up_channel_id || ""} onChange={e=>setConfig(v=>({...v,level_up_channel_id:e.target.value || null}))} placeholder="123456789012345678"/></label>
          <label className="field-label">{t.message}<input value={config.level_up_message} maxLength={500} onChange={e=>setConfig(v=>({...v,level_up_message:e.target.value}))}/></label>
          <label className="field-label">{t.image}<input type="url" value={config.level_up_image_url || ""} maxLength={2048} onChange={e=>setConfig(v=>({...v,level_up_image_url:e.target.value}))} placeholder="https://ejemplo.com/imagen.png"/></label>
        </div>
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t.roles}</h3><p>{t.rolesDesc}</p></div></div>
        <label className="field-label levels-roles-field"><textarea rows={5} value={rolesText} onChange={e=>setRolesText(e.target.value)} placeholder={"5:123456789012345678\n10:234567890123456789"}/></label>
      </section>

      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t.memberLookup}</h3><p>{t.memberLookupHelp}</p></div></div>
        <div className="community-form-grid levels-fields">
          <label className="field-label">{t.searchMember}<input value={memberSearch} onChange={e=>setMemberSearch(e.target.value)} onKeyDown={e=>{if(e.key==="Enter") void searchMembers();}} placeholder={t.searchPlaceholder}/></label>
          <div className="levels-save-row"><button className="primary-button" onClick={()=>void searchMembers()} disabled={dataBusy || memberSearch.trim().length<2}>{dataBusy ? t.searching : t.search}</button></div>
        </div>
        {memberResults.length>0 && <div className="levels-member-results">{memberResults.map(member=><button type="button" className="levels-member-result" key={member.id} onClick={()=>void selectMember(member)} disabled={dataBusy}><img src={member.avatar} alt="" width="36" height="36"/><span><strong>{member.displayName}</strong><small>@{member.username}</small></span></button>)}</div>}
        {selectedMember && <div className="levels-member-profile">
          <div className="card-heading"><div><h3>{selectedMember.displayName}</h3><p>@{selectedMember.username} · {selectedMember.id}</p></div><img src={selectedMember.avatar} alt="" width="56" height="56"/></div>
          <div className="community-form-grid levels-fields"><div><strong>{t.currentXp}</strong><p>{selectedMember.totalXp.toLocaleString()} XP</p></div><div><strong>{t.currentLevel}</strong><p>{selectedMember.level}</p></div></div>
        </div>}
        {selectedMember && <div className="levels-history"><h4>{t.xpHistory}</h4>
          {xpHistory.length===0 ? <p>{t.noHistory}</p> : <div className="levels-history-list">{xpHistory.map(item=><div className="levels-history-row" key={item.actionId}><span><strong>{item.operation==="add"?t.addXp:item.operation==="remove"?t.removeXp:t.resetXp}</strong><small>{new Date(item.createdAt).toLocaleString()} · {t.admin}: {item.actorUserId}</small></span><span>{item.xpBefore.toLocaleString()} → {item.xpAfter.toLocaleString()} XP</span></div>)}</div>}
        </div>}
      </section>

      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t.manageXp}</h3><p>{t.targetUserHelp}</p></div></div>
        <div className="community-form-grid levels-fields">
          <label className="field-label">{t.targetUser}<input inputMode="numeric" value={targetUserId} onChange={e=>setTargetUserId(e.target.value.trim())} placeholder="123456789012345678"/></label>
          <label className="field-label">{t.amountXp}<input type="number" min="1" max="1000000000" value={manualAmount} onChange={e=>setManualAmount(Number(e.target.value))}/></label>
        </div>
        <div className="levels-save-row">
          <button className="primary-button" onClick={()=>void sendManualXp("add")} disabled={xpActionBusy}>{t.addXp}</button>
          <button className="primary-button" onClick={()=>void sendManualXp("remove")} disabled={xpActionBusy}>{t.removeXp}</button>
          <button className="soft-button" onClick={()=>void sendManualXp("reset")} disabled={xpActionBusy}>{t.resetXp}</button>
        </div>
      </section>
      <section className="levels-save-row">
        <button className="primary-button" onClick={save} disabled={saving}>{saving ? t.saving : t.save}</button>
        {message && <span className="soft-status">{message}</span>}
      </section>
    </>}
  </div>;
}
