import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import CommunitySettingsForm from "./CommunitySettingsForm";
import DiscordChannelSelect from "./DiscordChannelSelect";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type RoleOption = { name: string; id: string; emoji: string; removeOnReactionRemove: boolean };
type RolePanel = { id: string; enabled: boolean; channel_id: string; image_url: string | null; title: string; type: "buttons" | "menu" | "reactions"; selection_mode: "single" | "multiple"; role_options: { name: string; roleId: string; emoji?: string; removeOnReactionRemove?: boolean; remove_on_reaction_remove?: boolean }[] };

const words: Record<string, string[]> = {
  es:["Volver a módulos","CONFIGURACIÓN DEL SERVIDOR","Comunidad","Gestiona la entrada, los canales y la participación de los miembros.","CONFIGURACIÓN CONECTADA","Los ajustes de bienvenida, despedida y autoroles se guardan en NEXUS CONTROL. Los paneles de roles se guardan aquí y NEXUS BOT los publica en Discord.","Bienvenidas","Enviar un mensaje personalizado al entrar.","Despedidas","Enviar un mensaje al abandonar el servidor.","Autoroles","Asignar roles automáticamente al entrar.","Paneles de roles","Crea paneles para que los miembros elijan sus roles.","Tipo de panel","Botones","Menú desplegable","Selección","Un solo rol","Varios roles","Título del panel","Nombre del rol","ID del rol de Discord","Añadir rol","Todavía no has añadido roles.","Roles configurados","Vista previa del panel","Guardar configuración","Pendiente de conexión","Cada servidor tendrá su propia configuración independiente.","Canal donde publicar el panel (ID)","Panel guardado. NEXUS BOT lo publicará o actualizará en Discord.","Publicar panel","Desactivar panel","Panel desactivado. NEXUS BOT dejará de aceptar selecciones y retirará los controles del mensaje.", "Imagen personalizada (opcional)","Nuevo panel","Activo","Desactivado","Puedes crear hasta 20 paneles por servidor.","Activar panel","Configuración guardada. Activa el panel cuando esté listo."],
  en:["Back to modules","SERVER CONFIGURATION","Community","Manage onboarding, channels and member participation.","CONNECTED SETTINGS","Welcome, goodbye and auto-role settings are saved in NEXUS CONTROL. Role panels are saved here and NEXUS BOT publishes them in Discord.","Welcome messages","Send a custom message when a member joins.","Goodbye messages","Send a message when a member leaves.","Auto roles","Assign roles automatically on join.","Role panels","Create panels where members choose their roles.","Panel type","Buttons","Dropdown menu","Selection","Single role","Multiple roles","Panel title","Role name","Discord role ID","Add role","No roles added yet.","Configured roles","Panel preview","Save configuration","Connection pending","Each server will have its own independent configuration.","Channel to publish the panel (ID)","Panel saved. NEXUS BOT will publish or update it in Discord.","Publish panel","Disable panel","Panel disabled. NEXUS BOT will stop accepting selections and remove the message controls.", "Custom image (optional)","New panel","Active","Disabled","You can create up to 20 panels per server.","Activate panel","Configuration saved. Activate the panel when it is ready."],
  fr:["Retour aux modules","CONFIGURATION DU SERVEUR","Communauté","Gérez l’arrivée, les salons et la participation des membres.","PARAMÈTRES CONNECTÉS","Les paramètres de bienvenue, de départ et de rôles sont enregistrés dans NEXUS CONTROL. Les panneaux de rôles sont enregistrés ici et publiés sur Discord par NEXUS BOT.","Messages de bienvenue","Envoyer un message personnalisé à l’arrivée.","Messages de départ","Envoyer un message lorsqu’un membre quitte le serveur.","Rôles automatiques","Attribuer des rôles à l’arrivée.","Panneaux de rôles","Créez des panneaux pour choisir les rôles.","Type de panneau","Boutons","Menu déroulant","Sélection","Un seul rôle","Plusieurs rôles","Titre du panneau","Nom du rôle","ID du rôle Discord","Ajouter un rôle","Aucun rôle ajouté.","Rôles configurés","Aperçu du panneau","Enregistrer","Connexion en attente","Chaque serveur aura sa propre configuration.","Salon de publication du panneau (ID)","Panneau enregistré. NEXUS BOT le publiera ou le mettra à jour sur Discord.","Publier le panneau","Désactiver le panneau","Panneau désactivé. NEXUS BOT cessera d’accepter les sélections et retirera les commandes du message.", "Image personnalisée (facultatif)","Nouveau panneau","Actif","Désactivé","Vous pouvez créer jusqu’à 20 panneaux par serveur.","Activer le panneau","Configuration enregistrée. Activez le panneau lorsqu’il est prêt."],
  de:["Zurück zu Modulen","SERVERKONFIGURATION","Community","Verwalte Beitritt, Kanäle und Mitgliederbeteiligung.","VERBUNDENE EINSTELLUNGEN","Willkommens-, Abschieds- und automatische Rolleneinstellungen werden in NEXUS CONTROL gespeichert. Rollen-Panels werden hier gespeichert und von NEXUS BOT in Discord veröffentlicht.","Willkommensnachrichten","Persönliche Nachricht beim Beitritt senden.","Abschiedsnachrichten","Nachricht beim Verlassen senden.","Automatische Rollen","Rollen beim Beitritt automatisch zuweisen.","Rollen-Panels","Panels zur Selbstauswahl von Rollen erstellen.","Paneltyp","Schaltflächen","Dropdown-Menü","Auswahl","Eine Rolle","Mehrere Rollen","Paneltitel","Rollenname","Discord-Rollen-ID","Rolle hinzufügen","Noch keine Rollen hinzugefügt.","Konfigurierte Rollen","Panelvorschau","Konfiguration speichern","Verbindung ausstehend","Jeder Server erhält eine eigene Konfiguration.","Kanal zum Veröffentlichen des Panels (ID)","Panel gespeichert. NEXUS BOT veröffentlicht oder aktualisiert es in Discord.","Panel veröffentlichen","Panel deaktivieren","Panel deaktiviert. NEXUS BOT akzeptiert keine Auswahlen mehr und entfernt die Nachrichtenschaltflächen.", "Eigenes Panel-Bild (URL, optional)","Neues Panel","Aktiv","Deaktiviert","Du kannst bis zu 20 Panels pro Server erstellen.","Panel aktivieren","Konfiguration gespeichert. Aktiviere das Panel, wenn es bereit ist."],
  it:["Torna ai moduli","CONFIGURAZIONE DEL SERVER","Community","Gestisci ingresso, canali e partecipazione dei membri.","IMPOSTAZIONI COLLEGATE","Le impostazioni di benvenuto, uscita e ruoli automatici vengono salvate in NEXUS CONTROL. I pannelli dei ruoli vengono salvati qui e pubblicati su Discord da NEXUS BOT.","Messaggi di benvenuto","Invia un messaggio personalizzato all’ingresso.","Messaggi di uscita","Invia un messaggio quando un membro esce.","Ruoli automatici","Assegna ruoli automaticamente all’ingresso.","Pannelli dei ruoli","Crea pannelli per scegliere i ruoli.","Tipo di pannello","Pulsanti","Menu a discesa","Selezione","Un solo ruolo","Più ruoli","Titolo del pannello","Nome del ruolo","ID ruolo Discord","Aggiungi ruolo","Nessun ruolo aggiunto.","Ruoli configurati","Anteprima pannello","Salva configurazione","Connessione in attesa","Ogni server avrà una configurazione indipendente.","Canale in cui pubblicare il pannello (ID)","Pannello salvato. NEXUS BOT lo pubblicherà o aggiornerà su Discord.","Pubblica pannello","Disattiva pannello","Pannello disattivato. NEXUS BOT non accetterà più selezioni e rimuoverà i controlli dal messaggio.", "Immagine personalizzata (facoltativa)","Nuovo pannello","Attivo","Disattivato","Puoi creare fino a 20 pannelli per server.","Attiva pannello","Configurazione salvata. Attiva il pannello quando è pronto."],
  pt:["Voltar aos módulos","CONFIGURAÇÃO DO SERVIDOR","Comunidade","Gere a entrada, os canais e a participação dos membros.","DEFINIÇÕES LIGADAS","As definições de boas-vindas, saída e cargos automáticos são guardadas no NEXUS CONTROL. Os painéis de cargos são guardados aqui e publicados no Discord pelo NEXUS BOT.","Mensagens de boas-vindas","Enviar mensagem personalizada quando alguém entra.","Mensagens de saída","Enviar mensagem quando alguém sai.","Cargos automáticos","Atribuir cargos automaticamente à entrada.","Painéis de cargos","Cria painéis para os membros escolherem cargos.","Tipo de painel","Botões","Menu suspenso","Seleção","Um cargo","Vários cargos","Título do painel","Nome do cargo","ID do cargo Discord","Adicionar cargo","Ainda não adicionaste cargos.","Cargos configurados","Pré-visualização do painel","Guardar configuração","Ligação pendente","Cada servidor terá uma configuração independente.","Canal para publicar o painel (ID)","Painel guardado. O NEXUS BOT irá publicá-lo ou atualizá-lo no Discord.","Publicar painel","Desativar painel","Painel desativado. O NEXUS BOT deixará de aceitar seleções e removerá os controlos da mensagem.", "Imagem personalizada (opcional)","Novo painel","Ativo","Desativado","Podes criar até 20 painéis por servidor.","Ativar painel","Configuração guardada. Ativa o painel quando estiver pronto."]
};

export default function CommunityPage({ onBack, language, guildId }: Props) {
  const c = words[language] ?? words.es;
  const reactionLabel = ({es:"Emoji de reacción",en:"Reaction emoji",fr:"Emoji de réaction",de:"Reaktions-Emoji",it:"Emoji di reazione",pt:"Emoji de reação"} as Record<string,string>)[language] || "Emoji de reacción";
  const removeLabel = ({es:"Retirar el rol al quitar la reacción",en:"Remove the role when the reaction is removed",fr:"Retirer le rôle lorsque la réaction est supprimée",de:"Rolle beim Entfernen der Reaktion entfernen",it:"Rimuovi il ruolo quando viene rimossa la reazione",pt:"Remover o cargo ao retirar a reação"} as Record<string,string>)[language] || "Retirar el rol al quitar la reacción";
  const reactionsLabel = ({es:"Reacciones",en:"Reactions",fr:"Réactions",de:"Reaktionen",it:"Reazioni",pt:"Reações"} as Record<string,string>)[language] || "Reacciones";
  const [type, setType] = useState<"buttons" | "menu" | "reactions">("buttons");
  const [panels, setPanels] = useState<RolePanel[]>([]);
  const [selectedPanelId, setSelectedPanelId] = useState("default");
  const [selection, setSelection] = useState<"single" | "multiple">("single");
  const [title, setTitle] = useState("Elige tus roles");
  const [name, setName] = useState("");
  const [roleId, setRoleId] = useState("");
  const [roleEmoji, setRoleEmoji] = useState("");
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [channelId, setChannelId] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [panelSaving, setPanelSaving] = useState(false);
  const [panelEnabled, setPanelEnabled] = useState(false);
  const [panelMessage, setPanelMessage] = useState("");
  useEffect(() => {
    if (!guildId) return;
    let active = true;
    fetch("/api/discord/guilds/" + guildId + "/community", { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "No se pudo cargar el panel.");
        const savedPanels = Array.isArray(data.config?.role_panels)
          ? data.config.role_panels
          : data.config?.role_panel
            ? [{ id: "default", ...data.config.role_panel }]
            : [];
        return savedPanels;
      })
      .then((savedPanels: RolePanel[]) => {
        if (!active) return;
        setPanels(savedPanels);
        const panel = savedPanels[0];
        if (!panel) return;
        setSelectedPanelId(panel.id);
        setPanelEnabled(panel.enabled === true);
        setChannelId(panel.channel_id || "");
        setImageUrl(panel.image_url || "");
        setTitle(panel.title || "Elige tus roles");
        setType(panel.type === "menu" || panel.type === "reactions" ? panel.type : "buttons");
        setSelection(panel.type === "reactions" || panel.selection_mode === "multiple" ? "multiple" : "single");
        setRoles(Array.isArray(panel.role_options) ? panel.role_options.map((role) => ({ name: role.name, id: role.roleId, emoji: role.emoji || "", removeOnReactionRemove: role.removeOnReactionRemove === true || role.remove_on_reaction_remove === true })) : []);
      })
      .catch((error) => { if (active) setPanelMessage(error.message); });
    return () => { active = false; };
  }, [guildId]);
  const addRole = () => {
    if (!name.trim() || !roleId.trim() || roles.length >= 25 || roles.some(r => r.id === roleId.trim())) return;
    if (type === "reactions" && !roleEmoji.trim()) {
      setPanelMessage(reactionLabel + ": " + (language === "es" ? "indica un emoji para este rol." : "add an emoji for this role."));
      return;
    }
    setRoles(current => [...current, { name: name.trim(), id: roleId.trim(), emoji: roleEmoji.trim(), removeOnReactionRemove: false }]);
    setName(""); setRoleId(""); setRoleEmoji("");
  };
  const createPanel = () => {
    if (panels.length >= 20) {
      setPanelMessage(c[39]);
      return;
    }
    const id = "panel-" + crypto.randomUUID().replace(/-/g, "").slice(0, 20);
    const next: RolePanel = { id, enabled: false, channel_id: "", image_url: null, title: "Elige tus roles", type: "buttons", selection_mode: "single", role_options: [] };
    setPanels(current => [...current, next]);
    setSelectedPanelId(id);
    setPanelEnabled(false); setChannelId(""); setImageUrl(""); setTitle(next.title);
    setType("buttons"); setSelection("single"); setRoles([]); setRoleEmoji(""); setPanelMessage("");
  };
  const savePanel = async (targetEnabled = panelEnabled) => {
    if (!/^\d{17,20}$/.test(channelId.trim()) || roles.length === 0 || panelSaving || (type === "reactions" && (roles.some(role => !role.emoji.trim()) || new Set(roles.map(role => role.emoji.trim())).size !== roles.length))) {
      setPanelMessage("Indica un canal válido y añade al menos un rol.");
      return;
    }
    setPanelSaving(true); setPanelMessage("");
    const currentPanel: RolePanel = {
      id: selectedPanelId, enabled: targetEnabled, channel_id: channelId.trim(), image_url: imageUrl.trim() || null,
      title: title.trim() || "Elige tus roles", type, selection_mode: type === "reactions" ? "multiple" : selection,
      role_options: roles.map(role => ({ name: role.name, roleId: role.id, ...(type === "reactions" ? { emoji: role.emoji, removeOnReactionRemove: role.removeOnReactionRemove } : {}) }))
    };
    const next = [...panels.filter(panel => panel.id !== selectedPanelId), currentPanel];
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/community", {
        method: "PUT", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role_panels: next })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "No se pudo guardar el panel.");
      const verificationResponse = await fetch("/api/discord/guilds/" + guildId + "/community", { credentials: "same-origin", cache: "no-store" });
      const verification = await verificationResponse.json().catch(() => ({}));
      if (!verificationResponse.ok) throw new Error(verification.error || "No se pudo comprobar el guardado del panel.");
      const verifiedPanels = Array.isArray(verification.config?.role_panels) ? verification.config.role_panels : [];
      const verifiedPanel = verifiedPanels.find((panel: RolePanel) => panel.id === selectedPanelId);
      if (!verifiedPanel || JSON.stringify(verifiedPanel) !== JSON.stringify(currentPanel)) {
        throw new Error("El panel se envió, pero la lectura posterior no coincide. No se ha podido confirmar el guardado.");
      }
      setPanels(verifiedPanels); setPanelEnabled(targetEnabled); setPanelMessage(targetEnabled ? c[31] : c[41]);
    } catch (error) {
      setPanelMessage(error instanceof Error ? error.message : "Error al guardar el panel.");
    } finally { setPanelSaving(false); }
  };
  const disablePanel = async () => {
    if (!guildId || panelSaving || !panelEnabled) return;
    setPanelSaving(true); setPanelMessage("");
    const next = panels.map(panel => panel.id === selectedPanelId ? { ...panel, enabled: false } : panel);
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/community", {
        method: "PUT", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role_panels: next })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "No se pudo desactivar el panel.");
      const verificationResponse = await fetch("/api/discord/guilds/" + guildId + "/community", { credentials: "same-origin", cache: "no-store" });
      const verification = await verificationResponse.json().catch(() => ({}));
      if (!verificationResponse.ok) throw new Error(verification.error || "No se pudo comprobar la desactivación del panel.");
      const verifiedPanels = Array.isArray(verification.config?.role_panels) ? verification.config.role_panels : [];
      const verifiedPanel = verifiedPanels.find((panel: RolePanel) => panel.id === selectedPanelId);
      if (!verifiedPanel || verifiedPanel.enabled !== false) throw new Error("La desactivación se envió, pero no se ha podido confirmar al volver a leer el panel.");
      setPanels(verifiedPanels); setPanelEnabled(false); setPanelMessage(c[34]);
    } catch (error) {
      setPanelMessage(error instanceof Error ? error.message : "Error al desactivar el panel.");
    } finally { setPanelSaving(false); }
  };
  const selectPanel = (id: string) => {
    setSelectedPanelId(id);
    const panel = panels.find(item => item.id === id);
    if (!panel) return;
    setPanelEnabled(panel.enabled); setChannelId(panel.channel_id || ""); setImageUrl(panel.image_url || "");
    setTitle(panel.title); setType(panel.type); setSelection(panel.selection_mode);
    setRoles(panel.role_options.map(role => ({ name: role.name, id: role.roleId, emoji: role.emoji || "", removeOnReactionRemove: role.removeOnReactionRemove === true || role.remove_on_reaction_remove === true })));
    setPanelMessage("");
  };
  const rolePanel = (
    <section className="content-card community-role-card">
      <div className="card-heading"><div><h3>{c[12]}</h3><p>{c[13]}</p></div><span className="step-count">{roles.length}/25</span></div>
      <div className="community-choice-row">
        <select className="community-input" value={selectedPanelId} onChange={e=>selectPanel(e.target.value)}>
          {panels.map(panel=><option key={panel.id} value={panel.id}>{panel.title || "Panel"} · {panel.enabled ? c[37] : c[38]}</option>)}
          {!panels.length && <option value="default">Nuevo panel</option>}
        </select>
        <button className="primary-button" onClick={createPanel} disabled={panels.length>=20 || panelSaving}>＋ {c[36]}</button>
      </div>
      <div className="community-form-grid">
        <label>{c[14]}<div className="community-choice-row"><button className={"filter-chip "+(type==="buttons"?"selected":"")} onClick={()=>setType("buttons")}>{c[15]}</button><button className={"filter-chip "+(type==="menu"?"selected":"")} onClick={()=>setType("menu")}>{c[16]} <span className="eyebrow">PREMIUM</span></button><button className={"filter-chip "+(type==="reactions"?"selected":"")} onClick={()=>{setType("reactions");setSelection("multiple");}}>{reactionsLabel}</button></div></label>
        {type==="menu" && <label>{c[17]}<div className="community-choice-row"><button className={"filter-chip "+(selection==="single"?"selected":"")} onClick={()=>setSelection("single")}>{c[18]}</button><button className={"filter-chip "+(selection==="multiple"?"selected":"")} onClick={()=>setSelection("multiple")}>{c[19]} <span className="eyebrow">PREMIUM</span></button></div></label>}
        <label>{c[20]}<input className="community-input" value={title} onChange={e=>setTitle(e.target.value)} maxLength={80}/></label>
        <label>{c[21]}<input className="community-input" value={name} onChange={e=>setName(e.target.value)} placeholder="Gamer"/></label>{type==="reactions" && <label>{reactionLabel}<input className="community-input" value={roleEmoji} onChange={e=>setRoleEmoji(e.target.value)} placeholder="🎮 o <:emoji:id>" maxLength={100}/></label>}
        <label>{c[22]}<input className="community-input" value={roleId} onChange={e=>setRoleId(e.target.value)} placeholder="123456789012345678"/></label>
        <button className="primary-button community-add-button" onClick={addRole} disabled={!name.trim()||!roleId.trim()||(type==="reactions"&&!roleEmoji.trim())||roles.length>=25}>＋ {c[23]}</button>
      </div>
      <div className="community-role-list"><h3>{c[25]}</h3>{roles.length===0?<p>{c[24]}</p>:roles.map(role=><div className="community-role-item" key={role.id}><span>{role.name}</span><code>{role.id}</code>{type==="reactions" && <><input className="community-input" aria-label={reactionLabel} value={role.emoji} onChange={e=>setRoles(current=>current.map(item=>item.id===role.id?{...item,emoji:e.target.value}:item))} placeholder="🎮"/><label><input type="checkbox" checked={role.removeOnReactionRemove} onChange={e=>setRoles(current=>current.map(item=>item.id===role.id?{...item,removeOnReactionRemove:e.target.checked}:item))}/> {removeLabel}</label></>}<button onClick={()=>setRoles(current=>current.filter(r=>r.id!==role.id))} aria-label="Remove role">×</button></div>)}</div>
      <div className="community-panel-preview"><span className="eyebrow">{c[26]}</span><h3>{title||c[20]}</h3>{roles.map(role=><span className="community-preview-role" key={role.id}>{type==="reactions" ? role.emoji+" " : ""}{role.name}</span>)}{roles.length===0&&<p>{c[24]}</p>}</div>
      <label>{c[30]}<DiscordChannelSelect guildId={guildId} language={language} value={channelId} onChange={setChannelId} className="community-input"/></label>
      <label>{c[35]}<input className="community-input" type="url" value={imageUrl} onChange={e=>setImageUrl(e.target.value.trim())} placeholder="https://…"/></label>
      <div className="community-save-row"><span>{panelMessage}</span><div className="community-choice-row"><button className="primary-button" onClick={() => void savePanel()} disabled={panelSaving || !channelId.trim() || roles.length===0}>{panelSaving ? "Guardando…" : c[27]}</button>{panelEnabled ? <button className="filter-chip" onClick={disablePanel} disabled={panelSaving}>{c[33]}</button> : <button className="primary-button" onClick={() => void savePanel(true)} disabled={panelSaving || !channelId.trim() || roles.length===0}>{panelSaving ? "Activando…" : c[40]}</button>}</div></div><p className="community-independent">{c[29]} · {panels.length}/20 paneles</p>
    </section>
  );
  return <>
    <button className="back-link" onClick={onBack}>‹ {c[0]}</button>
    <div className="page-heading"><div><div className="eyebrow">{c[1]}</div><h1>{c[2]}</h1><p>{c[3]}</p></div></div>
    <div className="community-preview-note"><span className="preview-pill"><i/> {c[4]}</span><p>{c[5]}</p></div>
    <CommunitySettingsForm guildId={guildId} language={language} rolePanel={rolePanel}/>
    </>;
}