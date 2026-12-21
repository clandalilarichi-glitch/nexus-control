import { useEffect,useState } from "react";
import { BellRing,Plus,Trash2,ShieldCheck,RefreshCw,Save } from "lucide-react";

type Source={id:string;name:string;platform:"youtube"|"twitch"|"tiktok"|"instagram"|"x";creator_id:string|null;feed_url:string;channel_id:string;role_id:string|null;enabled:boolean;message_title:string;message_description:string};
type Choice={id:string;name:string;type?:number;position?:number};
const DEFAULT_TITLE="Nuevo contenido de {creator}";
const DEFAULT_DESCRIPTION="**{creator}** ha publicado contenido nuevo: {title}\n{url}";
const makeSource=():Source=>({id:crypto.randomUUID().replace(/-/g,"").slice(0,24),name:"Nuevo creador",platform:"youtube",creator_id:"",feed_url:"",channel_id:"",role_id:null,enabled:true,message_title:DEFAULT_TITLE,message_description:DEFAULT_DESCRIPTION});

export default function ExternalNotificationsPage({guildId,language}:{guildId:string;language:string}){
  const [enabled,setEnabled]=useState(false);
  const [sources,setSources]=useState<Source[]>([]);
  const [channels,setChannels]=useState<Choice[]>([]);
  const [roles,setRoles]=useState<Choice[]>([]);
  const [premium,setPremium]=useState(false);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState("");
  const copy:Record<string,Record<string,string>>={
    es:{eyebrow:"REDES SOCIALES",title:"Notificaciones externas",desc:"Recibe avisos en Discord cuando tus creadores publiquen contenido nuevo o inicien directos.",module:"Activar módulo",add:"Añadir creador",name:"Nombre del creador",platform:"Plataforma",youtube:"YouTube",twitch:"Twitch",tiktok:"TikTok",instagram:"Instagram",x:"X / Twitter",creatorId:"ID del canal de YouTube (UC…)",feed:"URL del feed RSS/Atom",channel:"Canal de Discord",role:"Rol a mencionar (opcional)",messageTitle:"Título del embed",messageDescription:"Mensaje del embed",active:"Fuente activa",save:"Guardar cambios",saving:"Guardando…",saved:"Configuración guardada.",load:"No se pudo cargar la configuración.",error:"No se pudo guardar la configuración.",free:"FREE: una fuente de YouTube con notificación básica.",premium:"PREMIUM: hasta 20 fuentes, Twitch, TikTok, Instagram y X mediante feeds RSS/Atom compatibles, menciones y embeds personalizados.",note:"YouTube usa su feed público. Para Twitch, TikTok, Instagram y X se necesita un feed RSS/Atom compatible del creador o proveedor; no hacemos scraping ni pedimos contraseñas de redes sociales.",variables:"Variables del mensaje: {creator}, {title}, {url}, {platform}.",safety:"Solo se aceptan feeds HTTPS públicos. El primer sondeo registra el contenido actual sin enviar avisos antiguos.",limit:"Has alcanzado el límite de fuentes de tu plan.",reload:"Recargar",disabled:"Selecciona un servidor."},
    en:{eyebrow:"SOCIAL NETWORKS",title:"External notifications",desc:"Get Discord alerts when your creators publish new content or start streams.",module:"Enable module",add:"Add creator",name:"Creator name",platform:"Platform",youtube:"YouTube",twitch:"Twitch",tiktok:"TikTok",instagram:"Instagram",x:"X / Twitter",creatorId:"YouTube channel ID (UC…)",feed:"RSS/Atom feed URL",channel:"Discord channel",role:"Role to mention (optional)",messageTitle:"Embed title",messageDescription:"Embed message",active:"Source enabled",save:"Save changes",saving:"Saving…",saved:"Configuration saved.",load:"Could not load configuration.",error:"Could not save configuration.",free:"FREE: one YouTube source with basic notifications.",premium:"PREMIUM: up to 20 sources, Twitch, TikTok, Instagram and X through compatible RSS/Atom feeds, role mentions and custom embeds.",note:"YouTube uses its public feed. Twitch, TikTok, Instagram and X require a compatible creator/provider RSS/Atom feed; we do not scrape websites or ask for social account passwords.",variables:"Message variables: {creator}, {title}, {url}, {platform}.",safety:"Only public HTTPS feeds are accepted. The first poll records existing items without sending old alerts.",limit:"You have reached your plan's source limit.",reload:"Reload",disabled:"Select a server."},
    fr:{eyebrow:"RÉSEAUX SOCIAUX",title:"Notifications externes",desc:"Recevez des alertes Discord lorsque vos créateurs publient ou démarrent un direct.",module:"Activer le module",add:"Ajouter un créateur",name:"Nom du créateur",platform:"Plateforme",youtube:"YouTube",twitch:"Twitch",tiktok:"TikTok",instagram:"Instagram",x:"X / Twitter",creatorId:"ID de chaîne YouTube (UC…)",feed:"URL du flux RSS/Atom",channel:"Salon Discord",role:"Rôle à mentionner (facultatif)",messageTitle:"Titre de l’embed",messageDescription:"Message de l’embed",active:"Source active",save:"Enregistrer",saving:"Enregistrement…",saved:"Configuration enregistrée.",load:"Impossible de charger la configuration.",error:"Impossible d’enregistrer la configuration.",free:"FREE : une source YouTube avec notifications de base.",premium:"PREMIUM : jusqu’à 20 sources, Twitch, TikTok, Instagram et X via des flux RSS/Atom compatibles, mentions et embeds personnalisés.",note:"YouTube utilise son flux public. Twitch, TikTok, Instagram et X nécessitent un flux RSS/Atom compatible du créateur ou fournisseur ; aucun scraping ni mot de passe social n’est demandé.",variables:"Variables : {creator}, {title}, {url}, {platform}.",safety:"Seuls les flux HTTPS publics sont acceptés. Le premier contrôle enregistre les éléments existants sans envoyer d’anciennes alertes.",limit:"Vous avez atteint la limite de sources de votre offre.",reload:"Actualiser",disabled:"Sélectionnez un serveur."},
    de:{eyebrow:"SOZIALE NETZWERKE",title:"Externe Benachrichtigungen",desc:"Erhalte Discord-Hinweise, wenn Creator neue Inhalte veröffentlichen oder live gehen.",module:"Modul aktivieren",add:"Creator hinzufügen",name:"Name des Creators",platform:"Plattform",youtube:"YouTube",twitch:"Twitch",tiktok:"TikTok",instagram:"Instagram",x:"X / Twitter",creatorId:"YouTube-Kanal-ID (UC…)",feed:"RSS/Atom-Feed-URL",channel:"Discord-Kanal",role:"Zu erwähnende Rolle (optional)",messageTitle:"Embed-Titel",messageDescription:"Embed-Nachricht",active:"Quelle aktiv",save:"Änderungen speichern",saving:"Speichern…",saved:"Einstellungen gespeichert.",load:"Einstellungen konnten nicht geladen werden.",error:"Einstellungen konnten nicht gespeichert werden.",free:"FREE: eine YouTube-Quelle mit einfachen Benachrichtigungen.",premium:"PREMIUM: bis zu 20 Quellen, Twitch, TikTok, Instagram und X über kompatible RSS/Atom-Feeds, Rollen-Erwähnungen und eigene Embeds.",note:"YouTube verwendet seinen öffentlichen Feed. Twitch, TikTok, Instagram und X benötigen einen kompatiblen RSS/Atom-Feed; kein Scraping und keine Social-Passwörter.",variables:"Variablen: {creator}, {title}, {url}, {platform}.",safety:"Nur öffentliche HTTPS-Feeds sind erlaubt. Beim ersten Abruf werden vorhandene Beiträge erfasst, ohne alte Meldungen zu senden.",limit:"Du hast dein Quellenlimit erreicht.",reload:"Neu laden",disabled:"Wähle einen Server."},
    it:{eyebrow:"SOCIAL NETWORK",title:"Notifiche esterne",desc:"Ricevi avvisi su Discord quando i creator pubblicano nuovi contenuti o avviano una diretta.",module:"Attiva modulo",add:"Aggiungi creator",name:"Nome creator",platform:"Piattaforma",youtube:"YouTube",twitch:"Twitch",tiktok:"TikTok",instagram:"Instagram",x:"X / Twitter",creatorId:"ID canale YouTube (UC…)",feed:"URL feed RSS/Atom",channel:"Canale Discord",role:"Ruolo da menzionare (facoltativo)",messageTitle:"Titolo embed",messageDescription:"Messaggio embed",active:"Fonte attiva",save:"Salva modifiche",saving:"Salvataggio…",saved:"Configurazione salvata.",load:"Impossibile caricare la configurazione.",error:"Impossibile salvare la configurazione.",free:"FREE: una fonte YouTube con notifiche di base.",premium:"PREMIUM: fino a 20 fonti, Twitch, TikTok, Instagram e X tramite feed RSS/Atom compatibili, menzioni e embed personalizzati.",note:"YouTube usa il feed pubblico. Twitch, TikTok, Instagram e X richiedono un feed RSS/Atom compatibile; niente scraping o password social.",variables:"Variabili: {creator}, {title}, {url}, {platform}.",safety:"Sono accettati solo feed HTTPS pubblici. Il primo controllo registra i contenuti esistenti senza inviare avvisi vecchi.",limit:"Hai raggiunto il limite di fonti del tuo piano.",reload:"Ricarica",disabled:"Seleziona un server."},
    pt:{eyebrow:"REDES SOCIAIS",title:"Notificações externas",desc:"Recebe avisos no Discord quando os teus criadores publicarem conteúdo ou iniciarem transmissões.",module:"Ativar módulo",add:"Adicionar criador",name:"Nome do criador",platform:"Plataforma",youtube:"YouTube",twitch:"Twitch",tiktok:"TikTok",instagram:"Instagram",x:"X / Twitter",creatorId:"ID do canal YouTube (UC…)",feed:"URL do feed RSS/Atom",channel:"Canal Discord",role:"Cargo a mencionar (opcional)",messageTitle:"Título do embed",messageDescription:"Mensagem do embed",active:"Fonte ativa",save:"Guardar alterações",saving:"A guardar…",saved:"Configuração guardada.",load:"Não foi possível carregar a configuração.",error:"Não foi possível guardar a configuração.",free:"FREE: uma fonte do YouTube com notificações básicas.",premium:"PREMIUM: até 20 fontes, Twitch, TikTok, Instagram e X através de feeds RSS/Atom compatíveis, menções e embeds personalizados.",note:"O YouTube usa o feed público. Twitch, TikTok, Instagram e X precisam de um feed RSS/Atom compatível; sem scraping nem palavras-passe sociais.",variables:"Variáveis: {creator}, {title}, {url}, {platform}.",safety:"Só são aceites feeds HTTPS públicos. A primeira consulta regista os itens atuais sem enviar avisos antigos.",limit:"Atingiste o limite de fontes do teu plano.",reload:"Recarregar",disabled:"Seleciona um servidor."}
  };
  const c=copy[language]??copy.es;
  const load=async()=>{
    if(!guildId){setLoading(false);return;}
    setLoading(true);setError("");
    try{
      const [configResponse,channelResponse,roleResponse]=await Promise.all([
        fetch("/api/discord/guilds/"+guildId+"/external-notifications",{credentials:"same-origin",cache:"no-store"}),
        fetch("/api/discord/guilds/"+guildId+"/channels",{credentials:"same-origin",cache:"no-store"}),
        fetch("/api/discord/guilds/"+guildId+"/roles",{credentials:"same-origin",cache:"no-store"})
      ]);
      const [data,channelData,roleData]=await Promise.all([configResponse.json(),channelResponse.json(),roleResponse.json()]);
      if(!configResponse.ok)throw new Error(data?.error||c.load);
      setEnabled(data.config?.enabled===true);setSources(Array.isArray(data.config?.sources)?data.config.sources:[]);setPremium(data.isPremium===true);
      setChannels((channelData.channels||[]).filter((item:Choice)=>[0,5].includes(item.type||0)));
      setRoles(Array.isArray(roleData.roles)?roleData.roles:[]);
    }catch(e){setError(e instanceof Error?e.message:c.load);}
    finally{setLoading(false);}
  };
  useEffect(()=>{void load();},[guildId]);
  const update=(id:string,patch:Partial<Source>)=>setSources(items=>items.map(item=>item.id===id?{...item,...patch}:item));
  const save=async()=>{
    setSaving(true);setError("");setSuccess("");
    try{
      const response=await fetch("/api/discord/guilds/"+guildId+"/external-notifications",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled,sources})});
      const data=await response.json();
      if(!response.ok||!data?.success)throw new Error(data?.error||c.error);
      setSources(data.config.sources);setSuccess(c.saved);
    }catch(e){setError(e instanceof Error?e.message:c.error);}
    finally{setSaving(false);}
  };
  if(!guildId)return <section className="content-card">{c.disabled}</section>;
  return <div className="page-section">
    <div className="page-heading"><div><span className="eyebrow">{c.eyebrow}</span><h1>{c.title}</h1><p>{c.desc}</p></div></div>
    {loading?<section className="content-card">Cargando…</section>:<section className="content-card">
      <div className="module-card-top"><div className="module-symbol"><BellRing size={22}/></div><span className="premium-tag">{premium?"PREMIUM":"FREE"}</span></div>
      <label className="settings-toggle"><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/><span><b>{c.module}</b></span></label>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:20,gap:12,flexWrap:"wrap"}}><h3>{sources.length} / {premium?20:1}</h3><button className="secondary-button" disabled={sources.length>=(premium?20:1)} onClick={()=>setSources(items=>[...items,makeSource()])}><Plus size={15}/>{c.add}</button></div>
      <div style={{display:"grid",gap:14,marginTop:14}}>
        {sources.map(source=><article className="module-card" key={source.id}>
          <div className="module-card-top"><b>{source.name||c.name}</b><button className="secondary-button" onClick={()=>setSources(items=>items.filter(item=>item.id!==source.id))}><Trash2 size={14}/></button></div>
          <div className="form-grid">
            <label>{c.name}<input maxLength={80} value={source.name} onChange={e=>update(source.id,{name:e.target.value})}/></label>
            <label>{c.platform}<select value={source.platform} disabled={!premium} onChange={e=>update(source.id,{platform:e.target.value as Source["platform"],feed_url:"",creator_id:""})}><option value="youtube">{c.youtube}</option><option value="twitch">{c.twitch}</option><option value="tiktok">{c.tiktok}</option><option value="instagram">{c.instagram}</option><option value="x">{c.x}</option></select></label>
            {source.platform==="youtube"?<label>{c.creatorId}<input maxLength={24} value={source.creator_id||""} onChange={e=>update(source.id,{creator_id:e.target.value})}/></label>:<label>{c.feed}<input maxLength={1000} placeholder="https://…" value={source.feed_url} onChange={e=>update(source.id,{feed_url:e.target.value})}/></label>}
            <label>{c.channel}<select value={source.channel_id||""} onChange={e=>update(source.id,{channel_id:e.target.value})}><option value="">—</option>{channels.map(item=><option key={item.id} value={item.id}>#{item.name}</option>)}</select></label>
            {premium&&<label>{c.role}<select value={source.role_id||""} onChange={e=>update(source.id,{role_id:e.target.value||null})}><option value="">—</option>{roles.map(item=><option key={item.id} value={item.id}>@{item.name}</option>)}</select></label>}
          </div>
          {premium&&<div style={{marginTop:12}}><label>{c.messageTitle}<input maxLength={256} value={source.message_title} onChange={e=>update(source.id,{message_title:e.target.value})}/></label><label style={{display:"block",marginTop:10}}>{c.messageDescription}<textarea rows={3} maxLength={4000} value={source.message_description} onChange={e=>update(source.id,{message_description:e.target.value})}/></label></div>}
          <label className="settings-toggle" style={{marginTop:12}}><input type="checkbox" checked={source.enabled} onChange={e=>update(source.id,{enabled:e.target.checked})}/><span>{c.active}</span></label>
        </article>)}
      </div>
      <p className="form-hint"><ShieldCheck size={15}/> {c.safety}</p><p className="form-hint">{c.note}</p><p className="form-hint">{c.variables}</p>
      <p className="form-hint">{premium?c.premium:c.free}</p>
      <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:20}}><button className="secondary-button" onClick={()=>void load()}><RefreshCw size={15}/>{c.reload}</button><button className="primary-button" disabled={saving} onClick={()=>void save()}><Save size={15}/>{saving?c.saving:c.save}</button></div>
      {success&&<p role="status" style={{color:"#22c55e"}}>{success}</p>}{error&&<p role="alert" style={{color:"#f87171"}}>{error}</p>}
    </section>}
  </div>;
}
