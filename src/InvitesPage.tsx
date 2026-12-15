import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

type Props={onBack:()=>void;language:NexusLanguage;guildId:string};
type Level={level:number;requiredUses:number;roleId:string|null;rewardText:string};
type Config={invites_enabled:boolean;vanity_enabled:boolean;welcome_channel_id:string|null;log_channel_id:string|null;welcome_message:string;welcome_image_url:string;vanity_levels:Level[]};
const defaults:Config={invites_enabled:false,vanity_enabled:false,welcome_channel_id:null,log_channel_id:null,welcome_message:"¡Bienvenido/a {user}! Invitado por {inviter}.",welcome_image_url:"",vanity_levels:[
{level:1,requiredUses:25,roleId:null,rewardText:"Rol exclusivo + insignia Bronce"},
{level:2,requiredUses:100,roleId:null,rewardText:"Rol exclusivo + recompensa Plata"},
{level:3,requiredUses:250,roleId:null,rewardText:"Rol exclusivo + recompensa Oro"}
]};
const words:Record<string,string[]> = {
es:["Volver a módulos","CONFIGURACIÓN DEL SERVIDOR","Invitaciones y Vanity","Controla quién invita, personaliza las bienvenidas y recompensa el crecimiento de tu Vanity.","Invitaciones","Activar seguimiento de invitaciones","Canal de bienvenida (ID de canal de texto)","Canal de registros (ID de canal de texto)","Mensaje de bienvenida","Imagen personalizada · URL HTTPS","Vanity","Activar progresión Vanity","Niveles y recompensas","Usos necesarios","ID del rol (opcional)","Descripción de recompensa","Bronce","Plata","Oro","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada. NEXUS BOT la recibirá automáticamente.","No se pudo guardar la configuración.","Selecciona un servidor para configurar el módulo."],
en:["Back to modules","SERVER SETTINGS","Invites and Vanity","Track who invites members, customize welcome messages and reward Vanity growth.","Invitations","Enable invite tracking","Welcome channel (text channel ID)","Log channel (text channel ID)","Welcome message","Custom image · HTTPS URL","Vanity","Enable Vanity progression","Levels and rewards","Required uses","Role ID (optional)","Reward description","Bronze","Silver","Gold","Save settings","Loading settings…","Saving…","Settings saved. NEXUS BOT will receive them automatically.","Could not save settings.","Select a server to configure this module."],
fr:["Retour aux modules","PARAMÈTRES DU SERVEUR","Invitations et Vanity","Suivez les invitations, personnalisez les accueils et récompensez la progression Vanity.","Invitations","Activer le suivi des invitations","Salon de bienvenue (ID texte)","Salon des journaux (ID texte)","Message de bienvenue","Image personnalisée · URL HTTPS","Vanity","Activer la progression Vanity","Niveaux et récompenses","Utilisations requises","ID du rôle (facultatif)","Description de la récompense","Bronze","Argent","Or","Enregistrer","Chargement…","Enregistrement…","Paramètres enregistrés. NEXUS BOT les recevra automatiquement.","Échec de l’enregistrement.","Sélectionnez un serveur."],
de:["Zurück zu Modulen","SERVER-EINSTELLUNGEN","Einladungen und Vanity","Verfolge Einladungen, passe Begrüßungen an und belohne Vanity-Fortschritt.","Einladungen","Einladungsverfolgung aktivieren","Begrüßungskanal (Textkanal-ID)","Protokollkanal (Textkanal-ID)","Begrüßungsnachricht","Eigenes Bild · HTTPS-URL","Vanity","Vanity-Fortschritt aktivieren","Stufen und Belohnungen","Erforderliche Nutzungen","Rollen-ID (optional)","Belohnungsbeschreibung","Bronze","Silber","Gold","Speichern","Lädt…","Speichert…","Gespeichert. NEXUS BOT erhält die Einstellungen automatisch.","Speichern fehlgeschlagen.","Server auswählen."],
it:["Torna ai moduli","IMPOSTAZIONI SERVER","Inviti e Vanity","Monitora gli inviti, personalizza i benvenuti e premia la crescita Vanity.","Inviti","Attiva monitoraggio inviti","Canale di benvenuto (ID testo)","Canale log (ID testo)","Messaggio di benvenuto","Immagine personalizzata · URL HTTPS","Vanity","Attiva progressione Vanity","Livelli e ricompense","Utilizzi richiesti","ID ruolo (facoltativo)","Descrizione ricompensa","Bronzo","Argento","Oro","Salva configurazione","Caricamento…","Salvataggio…","Configurazione salvata. NEXUS BOT la riceverà automaticamente.","Salvataggio non riuscito.","Seleziona un server."],
pt:["Voltar aos módulos","DEFINIÇÕES DO SERVIDOR","Convites e Vanity","Acompanha convites, personaliza boas-vindas e recompensa o progresso Vanity.","Convites","Ativar acompanhamento de convites","Canal de boas-vindas (ID de texto)","Canal de registos (ID de texto)","Mensagem de boas-vindas","Imagem personalizada · URL HTTPS","Vanity","Ativar progressão Vanity","Níveis e recompensas","Utilizações necessárias","ID do cargo (opcional)","Descrição da recompensa","Bronze","Prata","Ouro","Guardar configuração","A carregar…","A guardar…","Configuração guardada. O NEXUS BOT irá recebê-la automaticamente.","Não foi possível guardar.","Seleciona um servidor."]
};
export default function InvitesPage({onBack,language,guildId}:Props){
 const t=words[language]||words.es;
 const [config,setConfig]=useState<Config>(defaults);
 const [loading,setLoading]=useState(false);
 const [saving,setSaving]=useState(false);
 const [message,setMessage]=useState("");
 useEffect(()=>{
  if(!guildId)return;
  let active=true;setLoading(true);
  fetch("/api/discord/guilds/"+guildId+"/invites",{credentials:"same-origin",cache:"no-store"})
   .then(async r=>{const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||t[22]);return d.config||defaults;})
   .then(v=>{if(active)setConfig({...defaults,...v,vanity_levels:Array.isArray(v.vanity_levels)&&v.vanity_levels.length===3?v.vanity_levels:defaults.vanity_levels});})
   .catch(e=>{if(active)setMessage(e.message);})
   .finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[guildId]);
 const patchLevel=(index:number,patch:Partial<Level>)=>setConfig(v=>({...v,vanity_levels:v.vanity_levels.map((level,i)=>i===index?{...level,...patch}:level)}));
 const save=async()=>{
  if(!guildId||saving)return;
  setSaving(true);setMessage("");
  try{
   const response=await fetch("/api/discord/guilds/"+guildId+"/invites",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)});
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(data.error||t[22]);
   setConfig({...defaults,...data.config});setMessage(t[21]);
  }catch(error){setMessage(error instanceof Error?error.message:t[22]);}
  finally{setSaving(false);}
 };
 if(!guildId)return <div className="empty-state">{t[23]}</div>;
 return <div className="levels-page">
  <button className="back-link" onClick={onBack}>‹ {t[0]}</button>
  <div className="page-heading"><div><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div></div>
  {loading?<section className="content-card community-role-card"><div className="empty-state">{t[20]}</div></section>:<>
   <section className="content-card community-role-card levels-card">
    <div className="card-heading"><div><h3>{t[4]}</h3><p>{t[5]}</p></div><button type="button" className={`toggle ${config.invites_enabled?"toggle-on":""}`} role="switch" aria-checked={config.invites_enabled} onClick={()=>setConfig(v=>({...v,invites_enabled:!v.invites_enabled}))}><span/></button></div>
    <div className="community-form-grid levels-fields">
     <label className="field-label">{t[6]}<input value={config.welcome_channel_id||""} onChange={e=>setConfig(v=>({...v,welcome_channel_id:e.target.value||null}))} placeholder="123456789012345678"/></label>
     <label className="field-label">{t[7]}<input value={config.log_channel_id||""} onChange={e=>setConfig(v=>({...v,log_channel_id:e.target.value||null}))} placeholder="123456789012345678"/></label>
     <label className="field-label">{t[8]}<input maxLength={1000} value={config.welcome_message} onChange={e=>setConfig(v=>({...v,welcome_message:e.target.value}))}/></label>
     <label className="field-label">{t[9]}<input type="url" maxLength={2048} value={config.welcome_image_url} onChange={e=>setConfig(v=>({...v,welcome_image_url:e.target.value}))} placeholder="https://ejemplo.com/imagen.png"/></label>
    </div>
   </section>
   <section className="content-card community-role-card levels-card">
    <div className="card-heading"><div><h3>{t[10]}</h3><p>{t[11]}</p></div><button type="button" className={`toggle ${config.vanity_enabled?"toggle-on":""}`} role="switch" aria-checked={config.vanity_enabled} onClick={()=>setConfig(v=>({...v,vanity_enabled:!v.vanity_enabled}))}><span/></button></div>
    <div className="card-heading"><div><h3>{t[12]}</h3></div></div>
    {config.vanity_levels.map((level,index)=><div className="community-form-grid levels-fields" key={level.level}>
     <label className="field-label">{t[15+index]} · {t[13]}<input type="number" min="1" max="1000000" value={level.requiredUses} onChange={e=>patchLevel(index,{requiredUses:Number(e.target.value)})}/></label>
     <label className="field-label">{t[14]}<input value={level.roleId||""} onChange={e=>patchLevel(index,{roleId:e.target.value||null})} placeholder="123456789012345678"/></label>
     <label className="field-label">{t[15]}<input maxLength={500} value={level.rewardText} onChange={e=>patchLevel(index,{rewardText:e.target.value})}/></label>
    </div>)}
   </section>
   <section className="levels-save-row"><button className="primary-button" onClick={save} disabled={saving}>{saving?t[20]:t[19]}</button>{message&&<span className="soft-status">{message}</span>}</section>
  </>}
 </div>;
}
