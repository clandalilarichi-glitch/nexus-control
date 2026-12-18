import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordRoleSelect from "./DiscordRoleSelect";

type Props={onBack:()=>void;language:NexusLanguage;guildId:string};
type Level={level:number;requiredUses:number;roleId:string|null;rewardText:string;badgeName:string;badgeEmoji:string};
type InviteReward={requiredInvites:number;roleId:string;rewardText:string};
type Milestone={threshold:number;coins:number;xp:number;enabled:boolean};
type Config={invites_enabled:boolean;vanity_enabled:boolean;welcome_channel_id:string|null;log_channel_id:string|null;welcome_message:string;welcome_image_url:string;invite_rewards:InviteReward[];invite_milestones:Milestone[];vanity_levels:Level[]};
const defaults:Config={invites_enabled:false,vanity_enabled:false,welcome_channel_id:null,log_channel_id:null,welcome_message:"¡Bienvenido/a {user}! Invitado por {inviter}.",welcome_image_url:"",invite_rewards:[],invite_milestones:[
{threshold:3,coins:300,xp:150,enabled:true},
{threshold:5,coins:600,xp:300,enabled:true},
{threshold:10,coins:1500,xp:750,enabled:true},
{threshold:25,coins:4000,xp:2000,enabled:true},
{threshold:50,coins:9000,xp:4500,enabled:true},
{threshold:100,coins:20000,xp:10000,enabled:true}
,"Nombre de insignia","Emoji de insignia"],vanity_levels:[
{level:1,requiredUses:25,roleId:null,rewardText:"Rol exclusivo + insignia Bronce",badgeName:"Bronce",badgeEmoji:"🥉"},
{level:2,requiredUses:100,roleId:null,rewardText:"Rol exclusivo + recompensa Plata",badgeName:"Plata",badgeEmoji:"🥈"},
{level:3,requiredUses:250,roleId:null,rewardText:"Rol exclusivo + recompensa Oro",badgeName:"Oro",badgeEmoji:"🥇"}
]};
const words:Record<string,string[]> = {
es:["Volver a módulos","CONFIGURACIÓN DEL SERVIDOR","Invitaciones y Vanity","Controla quién invita, personaliza las bienvenidas y recompensa el crecimiento de tu Vanity.","Invitaciones","Activar seguimiento de invitaciones","Canal de bienvenida (ID de canal de texto)","Canal de registros (ID de canal de texto)","Mensaje de bienvenida","Imagen personalizada · URL HTTPS","Vanity","Activar progresión Vanity","Niveles y recompensas","Usos necesarios","ID del rol (opcional)","Descripción de recompensa","Bronce","Plata","Oro","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada. NEXUS BOT la recibirá automáticamente.","No se pudo guardar la configuración.","Selecciona un servidor para configurar el módulo.","Recompensas PREMIUM","Configura objetivos de invitaciones válidas y el rol que recibirá cada invitador.","Solo cuentan invitaciones normales identificadas de miembros que siguen dentro. Si baja del objetivo, se retira el rol automáticamente. Vanity y desconocidas no cuentan.","Invitaciones válidas necesarias","ID del rol recompensa","Descripción de la recompensa","Añadir recompensa","Eliminar","Hasta 10 objetivos. Requiere NEXUS PREMIUM.","Hitos de monedas y XP","Solo cuentan invitaciones identificadas de cuentas con 7 días de antigüedad y miembros que permanezcan 7 días. Cada hito se paga una sola vez.","Invitaciones válidas","Monedas","XP","Activar"],
en:["Back to modules","SERVER SETTINGS","Invites and Vanity","Track who invites members, customize welcome messages and reward Vanity growth.","Invitations","Enable invite tracking","Welcome channel (text channel ID)","Log channel (text channel ID)","Welcome message","Custom image · HTTPS URL","Vanity","Enable Vanity progression","Levels and rewards","Required uses","Role ID (optional)","Reward description","Bronze","Silver","Gold","Save settings","Loading settings…","Saving…","Settings saved. NEXUS BOT will receive them automatically.","Could not save settings.","Select a server to configure this module.","PREMIUM rewards","Set valid invite goals and the role each inviter will receive.","Only identified regular invites from members still in the server count. If the inviter falls below a goal, the role is removed automatically. Vanity and unknown invites do not count.","Required valid invites","Reward role ID","Reward description","Add reward","Remove","Up to 10 goals. Requires NEXUS PREMIUM.","Coin and XP milestones","Only identified invites from accounts at least 7 days old that remain for 7 days count. Each milestone is paid once.","Valid invites","Coins","XP","Enable","Badge name","Badge emoji"],
fr:["Retour aux modules","PARAMÈTRES DU SERVEUR","Invitations et Vanity","Suivez les invitations, personnalisez les accueils et récompensez la progression Vanity.","Invitations","Activer le suivi des invitations","Salon de bienvenue (ID texte)","Salon des journaux (ID texte)","Message de bienvenue","Image personnalisée · URL HTTPS","Vanity","Activer la progression Vanity","Niveaux et récompenses","Utilisations requises","ID du rôle (facultatif)","Description de la récompense","Bronze","Argent","Or","Enregistrer","Chargement…","Enregistrement…","Paramètres enregistrés. NEXUS BOT les recevra automatiquement.","Échec de l’enregistrement.","Sélectionnez un serveur.","Récompenses PREMIUM","Définissez les objectifs d’invitations valides et le rôle attribué à chaque invitant.","Seules les invitations normales identifiées de membres toujours présents comptent. Si l’objectif n’est plus atteint, le rôle est retiré automatiquement. Vanity et inconnues ne comptent pas.","Invitations valides requises","ID du rôle de récompense","Description de la récompense","Ajouter une récompense","Supprimer","Jusqu’à 10 objectifs. NEXUS PREMIUM requis.","Jalons de pièces et XP","Seules les invitations identifiées de comptes âgés d'au moins 7 jours et de membres présents pendant 7 jours comptent. Chaque palier est payé une fois.","Invitations valides","Pièces","XP","Activer","Nom du badge","Emoji du badge"],
de:["Zurück zu Modulen","SERVER-EINSTELLUNGEN","Einladungen und Vanity","Verfolge Einladungen, passe Begrüßungen an und belohne Vanity-Fortschritt.","Einladungen","Einladungsverfolgung aktivieren","Begrüßungskanal (Textkanal-ID)","Protokollkanal (Textkanal-ID)","Begrüßungsnachricht","Eigenes Bild · HTTPS-URL","Vanity","Vanity-Fortschritt aktivieren","Stufen und Belohnungen","Erforderliche Nutzungen","Rollen-ID (optional)","Belohnungsbeschreibung","Bronze","Silber","Gold","Speichern","Lädt…","Speichert…","Gespeichert. NEXUS BOT erhält die Einstellungen automatisch.","Speichern fehlgeschlagen.","Server auswählen.","PREMIUM-Belohnungen","Lege gültige Einladungsziele und die Rolle für jeden Einladenden fest.","Es zählen nur erkannte normale Einladungen von Mitgliedern, die noch im Server sind. Wird das Ziel unterschritten, wird die Rolle automatisch entfernt. Vanity und unbekannte Einladungen zählen nicht.","Erforderliche gültige Einladungen","Belohnungsrollen-ID","Belohnungsbeschreibung","Belohnung hinzufügen","Entfernen","Bis zu 10 Ziele. NEXUS PREMIUM erforderlich.","Münz- und XP-Meilensteine","Nur erkannte Einladungen von mindestens 7 Tage alten Konten, die 7 Tage bleiben, zählen. Jeder Meilenstein wird einmal ausgezahlt.","Gültige Einladungen","Münzen","XP","Aktivieren","Abzeichenname","Abzeichen-Emoji"],
it:["Torna ai moduli","IMPOSTAZIONI SERVER","Inviti e Vanity","Monitora gli inviti, personalizza i benvenuti e premia la crescita Vanity.","Inviti","Attiva monitoraggio inviti","Canale di benvenuto (ID testo)","Canale log (ID testo)","Messaggio di benvenuto","Immagine personalizzata · URL HTTPS","Vanity","Attiva progressione Vanity","Livelli e ricompense","Utilizzi richiesti","ID ruolo (facoltativo)","Descrizione ricompensa","Bronzo","Argento","Oro","Salva configurazione","Caricamento…","Salvataggio…","Configurazione salvata. NEXUS BOT la riceverà automaticamente.","Salvataggio non riuscito.","Seleziona un server.","Ricompense PREMIUM","Imposta gli obiettivi degli inviti validi e il ruolo assegnato a ogni invitante.","Contano solo gli inviti normali identificati di membri ancora presenti. Se l’obiettivo non viene più raggiunto, il ruolo viene rimosso automaticamente. Vanity e inviti sconosciuti non contano.","Inviti validi richiesti","ID ruolo ricompensa","Descrizione ricompensa","Aggiungi ricompensa","Rimuovi","Fino a 10 obiettivi. Richiede NEXUS PREMIUM.","Traguardi monete e XP","Contano solo inviti identificati da account di almeno 7 giorni che restano per 7 giorni. Ogni traguardo viene pagato una sola volta.","Inviti validi","Monete","XP","Attiva","Nome distintivo","Emoji distintivo"],
pt:["Voltar aos módulos","DEFINIÇÕES DO SERVIDOR","Convites e Vanity","Acompanha convites, personaliza boas-vindas e recompensa o progresso Vanity.","Convites","Ativar acompanhamento de convites","Canal de boas-vindas (ID de texto)","Canal de registos (ID de texto)","Mensagem de boas-vindas","Imagem personalizada · URL HTTPS","Vanity","Ativar progressão Vanity","Níveis e recompensas","Utilizações necessárias","ID do cargo (opcional)","Descrição da recompensa","Bronze","Prata","Ouro","Guardar configuração","A carregar…","A guardar…","Configuração guardada. O NEXUS BOT irá recebê-la automaticamente.","Não foi possível guardar.","Seleciona um servidor.","Recompensas PREMIUM","Define objetivos de convites válidos e o cargo que cada convidador irá receber.","Só contam convites normais identificados de membros que continuam no servidor. Se ficar abaixo do objetivo, o cargo é removido automaticamente. Vanity e desconhecidos não contam.","Convites válidos necessários","ID do cargo de recompensa","Descrição da recompensa","Adicionar recompensa","Remover","Até 10 objetivos. Requer NEXUS PREMIUM.","Marcos de moedas e XP","Só contam convites identificados de contas com pelo menos 7 dias que permaneçam durante 7 dias. Cada marco é pago uma vez.","Convites válidos","Moedas","XP","Ativar","Nome do emblema","Emoji do emblema"]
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
   .then(v=>{if(active)setConfig({...defaults,...v,invite_rewards:Array.isArray(v.invite_rewards)?v.invite_rewards:[],vanity_levels:Array.isArray(v.vanity_levels)&&v.vanity_levels.length===3?v.vanity_levels.map((level:Level,index:number)=>({...defaults.vanity_levels[index],...level})):defaults.vanity_levels});})
   .catch(e=>{if(active)setMessage(e.message);})
   .finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[guildId]);
 const patchLevel=(index:number,patch:Partial<Level>)=>setConfig(v=>({...v,vanity_levels:v.vanity_levels.map((level,i)=>i===index?{...level,...patch}:level)}));
 const patchInviteReward=(index:number,patch:Partial<InviteReward>)=>setConfig(v=>({...v,invite_rewards:v.invite_rewards.map((reward,i)=>i===index?{...reward,...patch}:reward)}));
 const addInviteReward=()=>setConfig(v=>({...v,invite_rewards:[...v.invite_rewards,{requiredInvites:(v.invite_rewards.at(-1)?.requiredInvites||0)+5,roleId:"",rewardText:""}]}));
 const save=async()=>{
  if(!guildId||saving)return;
  setSaving(true);setMessage("");
  try{
   const response=await fetch("/api/discord/guilds/"+guildId+"/invites",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)});
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(data.error||t[22]);
   setConfig({...defaults,...data.config,invite_rewards:Array.isArray(data.config?.invite_rewards)?data.config.invite_rewards:[]});setMessage(t[21]);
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
    <div className="card-heading"><div><h3>{t[24]}</h3><p>{t[25]}</p></div></div>
    <p className="soft-status">{t[26]}</p>
    {config.invite_rewards.map((reward,index)=><div className="community-form-grid levels-fields" key={index}>
     <label className="field-label">{t[27]}<input type="number" min="1" max="1000000" value={reward.requiredInvites} onChange={e=>patchInviteReward(index,{requiredInvites:Number(e.target.value)})}/></label>
     <label className="field-label">{t[28]}<DiscordRoleSelect guildId={guildId} language={language} value={reward.roleId?[reward.roleId]:[]} onChange={ids=>patchInviteReward(index,{roleId:ids[0]||""})}/></label>
     <label className="field-label">{t[29]}<input maxLength={500} value={reward.rewardText} onChange={e=>patchInviteReward(index,{rewardText:e.target.value})}/></label>
     <button type="button" className="secondary-button" onClick={()=>setConfig(v=>({...v,invite_rewards:v.invite_rewards.filter((_,i)=>i!==index)}))}>{t[31]}</button>
    </div>)}
    {config.invite_rewards.length<10&&<button type="button" className="secondary-button" onClick={addInviteReward}>{t[30]}</button>}
    <p className="soft-status">{t[32]}</p>
   </section>
   <section className="content-card community-role-card levels-card">
    <div className="card-heading"><div><h3>{t[33]}</h3><p>{t[34]}</p></div></div>
    {config.invite_milestones.map((milestone,index)=><div className="community-form-grid levels-fields" key={milestone.threshold}>
     <label className="field-label">{t[35]}<input type="number" min="1" max="1000000" value={milestone.threshold} onChange={e=>setConfig(v=>({...v,invite_milestones:v.invite_milestones.map((item,i)=>i===index?{...item,threshold:Math.max(1,Number(e.target.value)||1)}:item)}))}/></label>
     <label className="field-label">{t[36]}<input type="number" min="0" max="1000000000" value={milestone.coins} onChange={e=>setConfig(v=>({...v,invite_milestones:v.invite_milestones.map((item,i)=>i===index?{...item,coins:Math.max(0,Number(e.target.value)||0)}:item)}))}/></label>
     <label className="field-label">{t[37]}<input type="number" min="0" max="1000000000" value={milestone.xp} onChange={e=>setConfig(v=>({...v,invite_milestones:v.invite_milestones.map((item,i)=>i===index?{...item,xp:Math.max(0,Number(e.target.value)||0)}:item)}))}/></label>
     <label className="field-label">{t[38]}<input type="checkbox" checked={milestone.enabled} onChange={e=>setConfig(v=>({...v,invite_milestones:v.invite_milestones.map((item,i)=>i===index?{...item,enabled:e.target.checked}:item)}))}/></label>
    </div>)}
   </section>
   <section className="content-card community-role-card levels-card">
    <div className="card-heading"><div><h3>{t[10]}</h3><p>{t[11]}</p></div><button type="button" className={`toggle ${config.vanity_enabled?"toggle-on":""}`} role="switch" aria-checked={config.vanity_enabled} onClick={()=>setConfig(v=>({...v,vanity_enabled:!v.vanity_enabled}))}><span/></button></div>
    <div className="card-heading"><div><h3>{t[12]}</h3></div></div>
    {config.vanity_levels.map((level,index)=><div className="community-form-grid levels-fields" key={level.level}>
     <label className="field-label">{t[16+index]} · {t[13]}<input type="number" min="1" max="1000000" value={level.requiredUses} onChange={e=>patchLevel(index,{requiredUses:Number(e.target.value)})}/></label>
     <label className="field-label">{t[14]}<DiscordRoleSelect guildId={guildId} language={language} value={level.roleId?[level.roleId]:[]} onChange={ids=>patchLevel(index,{roleId:ids[0]||null})}/></label>
     <label className="field-label">{t[15]}<input maxLength={500} value={level.rewardText} onChange={e=>patchLevel(index,{rewardText:e.target.value})}/></label>
     <label className="field-label">{t[39]}<input maxLength={40} value={level.badgeName||""} onChange={e=>patchLevel(index,{badgeName:e.target.value})}/></label>
     <label className="field-label">{t[40]}<input maxLength={8} value={level.badgeEmoji||""} onChange={e=>patchLevel(index,{badgeEmoji:e.target.value})} placeholder="🥉"/></label>
    </div>)}
   </section>
   <section className="levels-save-row"><button className="primary-button" onClick={save} disabled={saving}>{saving?t[20]:t[19]}</button>{message&&<span className="soft-status">{message}</span>}</section>
  </>}
 </div>;
}