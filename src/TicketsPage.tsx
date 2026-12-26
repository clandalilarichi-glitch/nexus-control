import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type Config = {
  enabled: boolean; panel_channel_id: string | null; category_id: string | null; open_channel_id: string | null; closed_channel_id: string | null;
  staff_role_ids: string[]; management_role_ids: string[]; support_role_ids: string[]; reports_role_ids: string[]; questions_role_ids: string[]; partners_role_ids: string[]; log_channel_id: string | null; image_url: string;
  panel_title: string; panel_description: string;
  support_enabled: boolean; reports_enabled: boolean; questions_enabled: boolean; partners_enabled: boolean;
};
const roleKeys = ["management_role_ids","support_role_ids","reports_role_ids","questions_role_ids","partners_role_ids"] as const;
type RoleKey = typeof roleKeys[number];
const roleLabels: Record<RoleKey,string> = { management_role_ids:"Gestión global", support_role_ids:"Soporte", reports_role_ids:"Reportes", questions_role_ids:"Dudas", partners_role_ids:"Renovación de socios" };
const roleTextFromConfig = (value: Config): Record<RoleKey,string> => Object.fromEntries(roleKeys.map(key => [key,(value[key] || []).join(", ")])) as Record<RoleKey,string>;
const parseRoleIds = (value: string) => value.split(/[\s,;]+/).map(id => id.trim()).filter(Boolean);

const defaults: Config = {
  enabled:false,panel_channel_id:null,category_id:null,open_channel_id:null,closed_channel_id:null,staff_role_ids:[],management_role_ids:[],support_role_ids:[],reports_role_ids:[],questions_role_ids:[],partners_role_ids:[],log_channel_id:null,image_url:"",
  panel_title:"Centro de tickets",panel_description:"Selecciona el tipo de solicitud que necesitas abrir.",
  support_enabled:true,reports_enabled:true,questions_enabled:true,partners_enabled:false
};
const labels: Record<string, Record<string,string>> = {
 es:{back:"Volver a módulos",eyebrow:"CONFIGURACIÓN DEL SERVIDOR",title:"Tickets",desc:"Configura el panel de apertura y la gestión privada de solicitudes.",enabled:"Activar módulo",enabledDesc:"Publica el panel de tickets en el canal seleccionado.",openChannel:"Canal de tickets abiertos",closedChannel:"Canal de tickets cerrados",panel:"Panel de apertura",channel:"ID del canal del panel",category:"ID de la categoría de tickets",panelTitle:"Título del panel",panelDesc:"Descripción del panel",image:"URL de imagen personalizada (opcional)",types:"Tipos de tickets",support:"Soporte",reports:"Reportes",questions:"Dudas",partnerRenewal:"Renovación de socios",staff:"Gestión del staff",roles:"Selecciona los roles que gestionarán cada tipo de ticket.",rolesManagement:"Roles autorizados para gestionar, reclamar y cerrar todos los tickets",rolesSupport:"Roles autorizados para Soporte",rolesReports:"Roles autorizados para Reportes",rolesQuestions:"Roles autorizados para Dudas",rolesPartners:"Roles autorizados para Renovación de socios",logs:"ID del canal de registros (opcional)",save:"Guardar configuración",loading:"Cargando configuración…",saving:"Guardando…",saved:"Configuración guardada. NEXUS BOT la recibirá automáticamente.",error:"No se pudo guardar la configuración.",hint:"Pega los IDs de Discord. Puedes copiarlos con el modo desarrollador activado."},
 en:{back:"Back to modules",eyebrow:"SERVER SETTINGS",title:"Tickets",desc:"Configure the opening panel and private request management.",enabled:"Enable module",enabledDesc:"Publish the ticket panel in the selected channel.",openChannel:"Open tickets text channel",closedChannel:"Closed tickets text channel",panel:"Opening panel",channel:"Panel channel ID",category:"Ticket category ID",panelTitle:"Panel title",panelDesc:"Panel description",image:"Custom image URL (optional)",types:"Ticket types",support:"Support",reports:"Reports",questions:"Questions",partnerRenewal:"Partner renewals",staff:"Staff management",roles:"Select the roles allowed to manage each ticket type.",rolesManagement:"Roles with full access to manage, claim and close all tickets",rolesSupport:"Roles allowed for Support",rolesReports:"Roles allowed for Reports",rolesQuestions:"Roles allowed for Questions",rolesPartners:"Roles allowed for Partner renewals",logs:"Log channel ID (optional)",save:"Save settings",loading:"Loading settings…",saving:"Saving…",saved:"Settings saved. NEXUS BOT will receive them automatically.",error:"Could not save settings.",hint:"Paste Discord IDs. Enable Developer Mode to copy them."},
 fr:{back:"Retour aux modules",eyebrow:"PARAMÈTRES DU SERVEUR",title:"Tickets",desc:"Configurez le panneau d'ouverture et la gestion privée des demandes.",enabled:"Activer le module",enabledDesc:"Publier le panneau dans le salon sélectionné.",openChannel:"Salon texte des tickets ouverts",closedChannel:"Salon texte des tickets fermés",panel:"Panneau d'ouverture",channel:"ID du salon du panneau",category:"ID de la catégorie des tickets",panelTitle:"Titre du panneau",panelDesc:"Description du panneau",image:"URL d'image personnalisée (facultative)",types:"Types de tickets",support:"Assistance",reports:"Signalements",questions:"Questions",partnerRenewal:"Partner renewals",staff:"Gestion du staff",roles:"Sélectionnez les rôles autorisés pour chaque type de ticket.",rolesManagement:"Rôles autorisés à gérer, réclamer et fermer tous les tickets",rolesSupport:"Rôles autorisés pour l’assistance",rolesReports:"Rôles autorisés pour les signalements",rolesQuestions:"Rôles autorisés pour les questions",rolesPartners:"Rôles autorisés pour les renouvellements de partenaires",logs:"ID du salon des journaux (facultatif)",save:"Enregistrer",loading:"Chargement…",saving:"Enregistrement…",saved:"Paramètres enregistrés. NEXUS BOT les recevra automatiquement.",error:"Impossible d’enregistrer.",hint:"Collez les IDs Discord. Activez le mode développeur pour les copier."},
 de:{back:"Zurück zu Modulen",eyebrow:"SERVER-EINSTELLUNGEN",title:"Tickets",desc:"Konfiguriere das Eröffnungspanel und die private Bearbeitung.",enabled:"Modul aktivieren",enabledDesc:"Veröffentliche das Ticketpanel im ausgewählten Kanal.",openChannel:"Textkanal für offene Tickets",closedChannel:"Textkanal für geschlossene Tickets",panel:"Eröffnungspanel",channel:"Kanal-ID des Panels",category:"Kategorie-ID der Tickets",panelTitle:"Paneltitel",panelDesc:"Panelbeschreibung",image:"Eigene Bild-URL (optional)",types:"Tickettypen",support:"Support",reports:"Meldungen",questions:"Fragen",partnerRenewal:"Partn erneuerung",staff:"Teamverwaltung",roles:"Wähle die Rollen für jede Ticketkategorie aus.",rolesManagement:"Rollen mit Zugriff zum Verwalten, Übernehmen und Schließen aller Tickets",rolesSupport:"Rollen für Support",rolesReports:"Rollen für Meldungen",rolesQuestions:"Rollen für Fragen",rolesPartners:"Rollen für Partn erneuerungen",logs:"Protokollkanal-ID (optional)",save:"Einstellungen speichern",loading:"Laden…",saving:"Speichern…",saved:"Gespeichert. NEXUS BOT erhält die Einstellungen automatisch.",error:"Speichern fehlgeschlagen.",hint:"Discord-IDs einfügen. Entwicklermodus zum Kopieren aktivieren."},
 it:{back:"Torna ai moduli",eyebrow:"IMPOSTAZIONI SERVER",title:"Ticket",desc:"Configura il pannello di apertura e la gestione privata delle richieste.",enabled:"Attiva modulo",enabledDesc:"Pubblica il pannello ticket nel canale selezionato.",openChannel:"Canale testuale ticket aperti",closedChannel:"Canale testuale ticket chiusi",panel:"Pannello di apertura",channel:"ID canale del pannello",category:"ID categoria dei ticket",panelTitle:"Titolo del pannello",panelDesc:"Descrizione del pannello",image:"URL immagine personalizzata (facoltativo)",types:"Tipi di ticket",support:"Supporto",reports:"Segnalazioni",questions:"Domande",partnerRenewal:"Rinnovo partner",staff:"Gestione staff",roles:"Seleziona i ruoli autorizzati per ogni tipo di ticket.",rolesManagement:"Ruoli autorizzati a gestire, reclamare e chiudere tutti i ticket",rolesSupport:"Ruoli autorizzati per Supporto",rolesReports:"Ruoli autorizzati per Segnalazioni",rolesQuestions:"Ruoli autorizzati per Domande",rolesPartners:"Ruoli autorizzati per rinnovi partner",logs:"ID canale registri (facoltativo)",save:"Salva configurazione",loading:"Caricamento…",saving:"Salvataggio…",saved:"Configurazione salvata. NEXUS BOT la riceverà automaticamente.",error:"Impossibile salvare.",hint:"Incolla gli ID Discord. Attiva la modalità sviluppatore per copiarli."},
 pt:{back:"Voltar aos módulos",eyebrow:"DEFINIÇÕES DO SERVIDOR",title:"Tickets",desc:"Configura o painel de abertura e a gestão privada dos pedidos.",enabled:"Ativar módulo",enabledDesc:"Publicar o painel de tickets no canal selecionado.",openChannel:"Canal de texto de tickets abertos",closedChannel:"Canal de texto de tickets fechados",panel:"Painel de abertura",channel:"ID do canal do painel",category:"ID da categoria dos tickets",panelTitle:"Título do painel",panelDesc:"Descrição do painel",image:"URL de imagem personalizada (opcional)",types:"Tipos de tickets",support:"Suporte",reports:"Denúncias",questions:"Dúvidas",partnerRenewal:"Renovação de parceiros",staff:"Gestão da equipa",roles:"Seleciona os cargos autorizados para cada tipo de ticket.",rolesManagement:"Cargos autorizados a gerir, reclamar e fechar todos os tickets",rolesSupport:"Cargos autorizados para Suporte",rolesReports:"Cargos autorizados para Denúncias",rolesQuestions:"Cargos autorizados para Dúvidas",rolesPartners:"Cargos autorizados para Renovações de parceiros",logs:"ID do canal de registos (opcional)",save:"Guardar configuração",loading:"A carregar…",saving:"A guardar…",saved:"Configuração guardada. O NEXUS BOT irá recebê-la automaticamente.",error:"Não foi possível guardar.",hint:"Cola os IDs do Discord. Ativa o modo de programador para os copiar."}
};

export default function TicketsPage({onBack,language,guildId}:Props) {
 const t=labels[language]||labels.es;
 const [config,setConfig]=useState<Config>(defaults);
 const [roleDrafts,setRoleDrafts]=useState<Record<RoleKey,string>>(roleTextFromConfig(defaults));
 const [loading,setLoading]=useState(false);
 const [saving,setSaving]=useState(false);
 const [message,setMessage]=useState("");
 useEffect(()=>{
  if(!guildId)return;
  let active=true;setLoading(true);
  fetch("/api/discord/guilds/"+guildId+"/tickets",{credentials:"same-origin",cache:"no-store"})
   .then(async response=>{const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||t.error);return data.config||defaults;})
   .then(value=>{if(!active)return;const legacy=value.staff_role_ids||[];const hasCategoryRoles=["support_role_ids","reports_role_ids","questions_role_ids"].some(key=>Array.isArray(value[key]));const next={...defaults,...value,...(!hasCategoryRoles?{support_role_ids:legacy,reports_role_ids:legacy,questions_role_ids:legacy}:{})};setConfig(next);setRoleDrafts(roleTextFromConfig(next));})
   .catch(error=>{if(active)setMessage(error.message);})
   .finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[guildId]);
 const save=async()=>{
  setSaving(true);setMessage("");
  try{
   const parsedRoles=Object.fromEntries(roleKeys.map(key=>[key,parseRoleIds(roleDrafts[key])])) as Record<RoleKey,string[]>;
   for(const key of roleKeys){if(parsedRoles[key].length>20||parsedRoles[key].some(id=>!/^\d{17,20}$/.test(id))||new Set(parsedRoles[key]).size!==parsedRoles[key].length)throw new Error(`Revisa los IDs del apartado «${roleLabels[key]}»: usa IDs de Discord de 17 a 20 cifras, sin duplicados y hasta 20 roles.`);}
   const payload={...config,...parsedRoles,staff_role_ids:[...new Set(roleKeys.flatMap(key=>parsedRoles[key]))]};
   const response=await fetch("/api/discord/guilds/"+guildId+"/tickets",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
   const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||t.error);
   const next={...defaults,...data.config};setConfig(next);setRoleDrafts(roleTextFromConfig(next));setMessage(t.saved);
  }catch(error){setMessage(error instanceof Error?error.message:t.error);}
  finally{setSaving(false);}
 };
 if(!guildId)return <div className="empty-state">{t.desc}</div>;
 const field=(label:string,value:string,onChange:(v:string)=>void,placeholder="",type="text")=><label className="field-label">{label}<input className="community-input" type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>;
 return <div className="levels-page">
  <button className="back-link" onClick={onBack}>‹ {t.back}</button>
  <div className="page-heading"><div><span className="eyebrow">{t.eyebrow}</span><h1>{t.title}</h1><p>{t.desc}</p></div></div>
  {loading?<section className="content-card community-role-card"><div className="empty-state">{t.loading}</div></section>:<>
   <section className="content-card community-role-card levels-card"><div className="card-heading"><div><h3>{t.enabled}</h3><p>{t.enabledDesc}</p></div><button type="button" className={`toggle ${config.enabled?"toggle-on":""}`} role="switch" aria-checked={config.enabled} onClick={()=>setConfig(v=>({...v,enabled:!v.enabled}))}><span/></button></div></section>
   <section className="content-card community-role-card levels-card"><div className="card-heading"><div><h3>{t.panel}</h3><p>{t.hint}</p></div></div><div className="community-form-grid levels-fields">
    <label className="field-label">{t.channel}<DiscordChannelSelect guildId={guildId} value={config.panel_channel_id||""} onChange={v=>setConfig(s=>({...s,panel_channel_id:v||null}))} language={language} allowedTypes={[0,5]}/></label>
    <label className="field-label">{t.category}<DiscordChannelSelect guildId={guildId} value={config.category_id||""} onChange={v=>setConfig(s=>({...s,category_id:v||null}))} language={language} allowedTypes={[4]}/></label>
    {field(t.panelTitle,config.panel_title,v=>setConfig(s=>({...s,panel_title:v})))}
    {field(t.panelDesc,config.panel_description,v=>setConfig(s=>({...s,panel_description:v})))}
    {field(t.image,config.image_url,v=>setConfig(s=>({...s,image_url:v})),"https://ejemplo.com/imagen.png","url")}
   </div></section>
   <section className="content-card community-role-card levels-card"><div className="card-heading"><div><h3>{t.types}</h3></div></div><div className="moderation-settings">
    {(["support_enabled","reports_enabled","questions_enabled","partners_enabled"] as const).map((key,i)=><div className="moderation-settings-row" key={key}><b>{[t.support,t.reports,t.questions,t.partnerRenewal][i]}</b><button type="button" className={`toggle ${config[key]?"toggle-on":""}`} role="switch" aria-checked={config[key]} onClick={()=>setConfig(s=>({...s,[key]:!s[key]}))}><span/></button></div>)}
   </div></section>
   <section className="content-card community-role-card levels-card"><div className="card-heading"><div><h3>{t.staff}</h3></div></div><div className="community-form-grid levels-fields">
    {roleKeys.map(key=><label className="field-label" key={key}>{({management_role_ids:t.rolesManagement,support_role_ids:t.rolesSupport,reports_role_ids:t.rolesReports,questions_role_ids:t.rolesQuestions,partners_role_ids:t.rolesPartners})[key]}<input className="community-input" type="text" inputMode="numeric" autoComplete="off" spellCheck={false} value={roleDrafts[key]} onChange={e=>setRoleDrafts(s=>({...s,[key]:e.target.value}))} placeholder="1569133954311913602, 1569133756575514635"/><span className="field-hint">Escribe uno o varios IDs separados por comas o espacios (máximo 20).</span></label>)}
    {field(t.openChannel,config.open_channel_id||"",v=>setConfig(s=>({...s,open_channel_id:v.trim()||null})),"ID del canal de tickets abiertos")}
    {field(t.closedChannel,config.closed_channel_id||"",v=>setConfig(s=>({...s,closed_channel_id:v.trim()||null})),"ID del canal de tickets cerrados")}
    {field(t.logs,config.log_channel_id||"",v=>setConfig(s=>({...s,log_channel_id:v.trim()||null})),"ID del canal de registros (opcional)")}
   </div></section>
   <section className="levels-save-row"><button className="primary-button" onClick={save} disabled={saving}>{saving?t.saving:t.save}</button>{message&&<span className="soft-status">{message}</span>}</section>
  </>}
 </div>;
}
