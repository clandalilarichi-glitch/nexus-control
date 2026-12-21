import { useEffect, useState } from "react";
import { Cake, Gift, ShieldCheck, RefreshCw, Save } from "lucide-react";

type BirthdayConfig = {
  enabled:boolean; channel_id:string|null; role_id:string|null; reward_coins:number;
  role_duration_hours:number; timezone:string; message_title:string; message_description:string;
};
type Choice = {id:string;name:string;type?:number;position?:number};
const DEFAULT:BirthdayConfig={enabled:false,channel_id:null,role_id:null,reward_coins:100,role_duration_hours:24,timezone:"Europe/Madrid",message_title:"¡Feliz cumpleaños!",message_description:"Hoy celebramos el cumpleaños de {user}. ¡Que tengas un día increíble!"};

export default function BirthdaysPage({guildId,language}:{guildId:string;language:string}) {
  const [config,setConfig]=useState<BirthdayConfig>(DEFAULT);
  const [channels,setChannels]=useState<Choice[]>([]);
  const [roles,setRoles]=useState<Choice[]>([]);
  const [premium,setPremium]=useState(false);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState("");
  const copy:Record<string,Record<string,string>>={
    es:{eyebrow:"COMUNIDAD",title:"Cumpleaños",desc:"Celebra a los miembros y configura felicitaciones, recompensas y privacidad.",enabled:"Activar módulo",channel:"Canal de felicitaciones",noChannel:"Selecciona un canal",role:"Rol especial de cumpleaños",noRole:"Sin rol especial",reward:"Recompensa en monedas",duration:"Duración del rol (horas)",timezone:"Zona horaria",messageTitle:"Título del embed",messageDescription:"Mensaje del embed",save:"Guardar configuración",saving:"Guardando…",saved:"Configuración guardada.",load:"No se pudo cargar la configuración.",error:"No se pudo guardar la configuración.",free:"FREE incluye felicitaciones básicas, recompensa de 100 monedas y rol especial durante 24 horas. Los usuarios pueden registrar su fecha y mantenerla privada.",premium:"PREMIUM permite personalizar el mensaje, recompensa, duración y zona horaria.",safe:"Los cumpleaños se registran sin guardar el año de nacimiento. Los anuncios públicos solo se envían si el miembro ha elegido hacer público su cumpleaños.",reload:"Recargar",disabled:"Selecciona un servidor."},
    en:{eyebrow:"COMMUNITY",title:"Birthdays",desc:"Celebrate members with birthday messages, rewards and privacy controls.",enabled:"Enable module",channel:"Birthday announcement channel",noChannel:"Select a channel",role:"Special birthday role",noRole:"No special role",reward:"Coin reward",duration:"Role duration (hours)",timezone:"Time zone",messageTitle:"Embed title",messageDescription:"Embed message",save:"Save configuration",saving:"Saving…",saved:"Configuration saved.",load:"Could not load configuration.",error:"Could not save configuration.",free:"FREE includes basic birthday messages, a 100-coin reward and a special role for 24 hours. Members can register their date privately.",premium:"PREMIUM lets you customize the message, reward, role duration and time zone.",safe:"Birthdays are stored without birth year. Public announcements are only sent when a member has chosen to make their birthday public.",reload:"Reload",disabled:"Select a server."},
    fr:{eyebrow:"COMMUNAUTÉ",title:"Anniversaires",desc:"Célébrez les membres avec des messages, des récompenses et des contrôles de confidentialité.",enabled:"Activer le module",channel:"Salon des annonces",noChannel:"Choisir un salon",role:"Rôle spécial d’anniversaire",noRole:"Aucun rôle spécial",reward:"Récompense en pièces",duration:"Durée du rôle (heures)",timezone:"Fuseau horaire",messageTitle:"Titre de l’embed",messageDescription:"Message de l’embed",save:"Enregistrer",saving:"Enregistrement…",saved:"Configuration enregistrée.",load:"Impossible de charger la configuration.",error:"Impossible d’enregistrer la configuration.",free:"FREE comprend les annonces de base, 100 pièces et un rôle spécial pendant 24 heures. Les membres peuvent garder leur date privée.",premium:"PREMIUM permet de personnaliser le message, la récompense, la durée du rôle et le fuseau horaire.",safe:"L’année de naissance n’est pas enregistrée. Les annonces publiques ne sont envoyées que si le membre a choisi de rendre son anniversaire public.",reload:"Actualiser",disabled:"Sélectionnez un serveur."},
    de:{eyebrow:"COMMUNITY",title:"Geburtstage",desc:"Feiere Mitglieder mit Geburtstagsnachrichten, Belohnungen und Datenschutzoptionen.",enabled:"Modul aktivieren",channel:"Kanal für Geburtstagsgrüße",noChannel:"Kanal auswählen",role:"Besondere Geburtstagsrolle",noRole:"Keine besondere Rolle",reward:"Münzbelohnung",duration:"Rollendauer (Stunden)",timezone:"Zeitzone",messageTitle:"Embed-Titel",messageDescription:"Embed-Nachricht",save:"Einstellungen speichern",saving:"Speichern…",saved:"Einstellungen gespeichert.",load:"Einstellungen konnten nicht geladen werden.",error:"Einstellungen konnten nicht gespeichert werden.",free:"FREE enthält einfache Geburtstagsgrüße, 100 Münzen und eine besondere Rolle für 24 Stunden. Mitglieder können ihr Datum privat registrieren.",premium:"PREMIUM ermöglicht die Anpassung von Nachricht, Belohnung, Rollendauer und Zeitzone.",safe:"Das Geburtsjahr wird nicht gespeichert. Öffentliche Glückwünsche werden nur gesendet, wenn Mitglieder ihren Geburtstag öffentlich gemacht haben.",reload:"Neu laden",disabled:"Wähle einen Server."},
    it:{eyebrow:"COMMUNITY",title:"Compleanni",desc:"Festeggia i membri con messaggi, ricompense e controlli sulla privacy.",enabled:"Attiva modulo",channel:"Canale degli auguri",noChannel:"Seleziona un canale",role:"Ruolo speciale di compleanno",noRole:"Nessun ruolo speciale",reward:"Ricompensa in monete",duration:"Durata del ruolo (ore)",timezone:"Fuso orario",messageTitle:"Titolo embed",messageDescription:"Messaggio embed",save:"Salva configurazione",saving:"Salvataggio…",saved:"Configurazione salvata.",load:"Impossibile caricare la configurazione.",error:"Impossibile salvare la configurazione.",free:"FREE include auguri di base, 100 monete e un ruolo speciale per 24 ore. I membri possono registrare la data in privato.",premium:"PREMIUM consente di personalizzare messaggio, ricompensa, durata del ruolo e fuso orario.",safe:"L’anno di nascita non viene salvato. Gli annunci pubblici vengono inviati solo se il membro ha scelto di rendere pubblico il compleanno.",reload:"Ricarica",disabled:"Seleziona un server."},
    pt:{eyebrow:"COMUNIDADE",title:"Aniversários",desc:"Celebra os membros com mensagens, recompensas e controlos de privacidade.",enabled:"Ativar módulo",channel:"Canal de felicitações",noChannel:"Selecionar canal",role:"Cargo especial de aniversário",noRole:"Sem cargo especial",reward:"Recompensa em moedas",duration:"Duração do cargo (horas)",timezone:"Fuso horário",messageTitle:"Título do embed",messageDescription:"Mensagem do embed",save:"Guardar configuração",saving:"A guardar…",saved:"Configuração guardada.",load:"Não foi possível carregar a configuração.",error:"Não foi possível guardar a configuração.",free:"FREE inclui felicitações básicas, 100 moedas e um cargo especial durante 24 horas. Os membros podem registar a data em privado.",premium:"PREMIUM permite personalizar a mensagem, recompensa, duração do cargo e fuso horário.",safe:"O ano de nascimento não é guardado. Os anúncios públicos só são enviados se o membro tiver escolhido tornar o aniversário público.",reload:"Recarregar",disabled:"Seleciona um servidor."}
  };
  const c=copy[language]??copy.es;
  const load=async()=>{
    if(!guildId){setLoading(false);return;}
    setLoading(true);setError("");
    try{
      const [configResponse,channelResponse,roleResponse]=await Promise.all([
        fetch("/api/discord/guilds/"+guildId+"/birthdays",{credentials:"same-origin",cache:"no-store"}),
        fetch("/api/discord/guilds/"+guildId+"/channels",{credentials:"same-origin",cache:"no-store"}),
        fetch("/api/discord/guilds/"+guildId+"/roles",{credentials:"same-origin",cache:"no-store"})
      ]);
      const [data,channelData,roleData]=await Promise.all([configResponse.json(),channelResponse.json(),roleResponse.json()]);
      if(!configResponse.ok)throw new Error(data?.error||c.load);
      setConfig({...DEFAULT,...data.config});setPremium(data.isPremium===true);
      setChannels((channelData.channels||[]).filter((item:Choice)=>[0,5].includes(item.type||0)));
      setRoles((roleData.roles||[]).filter((item:Choice)=>item.id));
    }catch(e){setError(e instanceof Error?e.message:c.load);}
    finally{setLoading(false);}
  };
  useEffect(()=>{void load();},[guildId]);
  const save=async()=>{
    setSaving(true);setError("");setSuccess("");
    try{
      const response=await fetch("/api/discord/guilds/"+guildId+"/birthdays",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)});
      const data=await response.json();
      if(!response.ok||!data?.success)throw new Error(data?.error||c.error);
      setConfig({...DEFAULT,...data.config});setSuccess(c.saved);
    }catch(e){setError(e instanceof Error?e.message:c.error);}
    finally{setSaving(false);}
  };
  if(!guildId)return <section className="content-card">{c.disabled}</section>;
  return <div className="page-section">
    <div className="page-heading"><div><span className="eyebrow">{c.eyebrow}</span><h1>{c.title}</h1><p>{c.desc}</p></div></div>
    {loading?<section className="content-card">Cargando…</section>:<section className="content-card">
      <div className="module-card-top"><div className="module-symbol"><Cake size={22}/></div><span className="premium-tag">{premium?"PREMIUM":"FREE"}</span></div>
      <label className="settings-toggle"><input type="checkbox" checked={config.enabled} onChange={e=>setConfig(v=>({...v,enabled:e.target.checked}))}/><span><b>{c.enabled}</b></span></label>
      <div className="form-grid" style={{marginTop:18}}>
        <label>{c.channel}<select value={config.channel_id||""} onChange={e=>setConfig(v=>({...v,channel_id:e.target.value||null}))}><option value="">{c.noChannel}</option>{channels.map(item=><option key={item.id} value={item.id}>#{item.name}</option>)}</select></label>
        <label>{c.role}<select value={config.role_id||""} onChange={e=>setConfig(v=>({...v,role_id:e.target.value||null}))}><option value="">{c.noRole}</option>{roles.map(item=><option key={item.id} value={item.id}>@{item.name}</option>)}</select></label>
      </div>
      {premium&&<div className="form-grid" style={{marginTop:18}}>
        <label>{c.reward}<input type="number" min="0" max="1000000" value={config.reward_coins} onChange={e=>setConfig(v=>({...v,reward_coins:Number(e.target.value)}))}/></label>
        <label>{c.duration}<input type="number" min="1" max="168" value={config.role_duration_hours} onChange={e=>setConfig(v=>({...v,role_duration_hours:Number(e.target.value)}))}/></label>
        <label>{c.timezone}<input value={config.timezone} onChange={e=>setConfig(v=>({...v,timezone:e.target.value}))}/></label>
      </div>}
      {premium&&<div style={{marginTop:18}}><label>{c.messageTitle}<input maxLength={256} value={config.message_title} onChange={e=>setConfig(v=>({...v,message_title:e.target.value}))}/></label><label style={{display:"block",marginTop:12}}>{c.messageDescription}<textarea rows={4} maxLength={4000} value={config.message_description} onChange={e=>setConfig(v=>({...v,message_description:e.target.value}))}/></label><small>{'{user} · {username} · {server}'}</small></div>}
      <p className="form-hint"><ShieldCheck size={15}/> {c.safe}</p>
      <p className="form-hint">{premium?c.premium:c.free}</p>
      <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:20}}><button className="secondary-button" onClick={()=>void load()}><RefreshCw size={15}/> {c.reload}</button><button className="primary-button" disabled={saving} onClick={()=>void save()}><Save size={15}/> {saving?c.saving:c.save}</button></div>
      {success&&<p role="status" style={{color:"#22c55e"}}>{success}</p>}
      {error&&<p role="alert" style={{color:"#f87171"}}>{error}</p>}
    </section>}
  </div>;
}
