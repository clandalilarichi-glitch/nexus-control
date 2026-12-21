import { useEffect,useState } from "react";
import { Terminal, Plus, Trash2, ShieldCheck, RefreshCw, Save } from "lucide-react";

type CustomCommand={key:string;name:string;description:string;enabled:boolean;embed_title:string;embed_description:string;allowed_role_ids:string[];cooldown_seconds:number};
type RoleChoice={id:string;name:string;position?:number};
const makeCommand=():CustomCommand=>({key:crypto.randomUUID().replace(/-/g,"").slice(0,24),name:"nuevo_comando",description:"Descripción del comando",enabled:true,embed_title:"Respuesta personalizada",embed_description:"Hola {user}, bienvenido/a a {server}.",allowed_role_ids:[],cooldown_seconds:30});
const DEFAULT={enabled:false,commands:[] as CustomCommand[]};

export default function CustomCommandsPage({guildId,language}:{guildId:string;language:string}){
  const [enabled,setEnabled]=useState(false);
  const [commands,setCommands]=useState<CustomCommand[]>([]);
  const [roles,setRoles]=useState<RoleChoice[]>([]);
  const [premium,setPremium]=useState(false);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState("");
  const copy:Record<string,Record<string,string>>={
    es:{eyebrow:"PERSONALIZACIÓN",title:"Comandos personalizados",desc:"Crea respuestas propias con variables, permisos por rol y tiempos de espera.",module:"Activar módulo",add:"Crear comando",name:"Nombre (sin /)",description:"Descripción",titleField:"Título del embed",response:"Respuesta del embed",roles:"Roles permitidos (vacío = todos)",cooldown:"Enfriamiento en segundos",active:"Comando activo",save:"Guardar cambios",saving:"Guardando…",saved:"Configuración guardada.",load:"No se pudo cargar la configuración.",error:"No se pudo guardar la configuración.",free:"FREE: hasta 5 comandos, enfriamiento fijo de 30 segundos y variables básicas.",premium:"PREMIUM: hasta 25 comandos y enfriamiento configurable de 0 a 86400 segundos.",variables:"Variables: {user}, {username}, {server}, {channel}, {member_count}, {date}, {time}.",safety:"Las respuestas siempre se envían como embeds. No se ejecuta código ni comandos del sistema.",empty:"Todavía no has creado comandos.",limit:"Has alcanzado el límite de tu plan.",reload:"Recargar",disabled:"Selecciona un servidor."},
    en:{eyebrow:"CUSTOMIZATION",title:"Custom commands",desc:"Create your own responses with variables, role permissions and cooldowns.",module:"Enable module",add:"Create command",name:"Name (without /)",description:"Description",titleField:"Embed title",response:"Embed response",roles:"Allowed roles (empty = everyone)",cooldown:"Cooldown in seconds",active:"Command enabled",save:"Save changes",saving:"Saving…",saved:"Configuration saved.",load:"Could not load configuration.",error:"Could not save configuration.",free:"FREE: up to 5 commands and a fixed 30-second cooldown.",premium:"PREMIUM: up to 25 commands and configurable cooldowns from 0 to 86400 seconds.",variables:"Variables: {user}, {username}, {server}, {channel}, {member_count}, {date}, {time}.",safety:"Responses are always sent as embeds. No code or system commands are executed.",empty:"You have not created any commands yet.",limit:"You have reached your plan limit.",reload:"Reload",disabled:"Select a server."},
    fr:{eyebrow:"PERSONNALISATION",title:"Commandes personnalisées",desc:"Créez des réponses avec variables, permissions par rôle et délais.",module:"Activer le module",add:"Créer une commande",name:"Nom (sans /)",description:"Description",titleField:"Titre de l’embed",response:"Réponse de l’embed",roles:"Rôles autorisés (vide = tous)",cooldown:"Délai en secondes",active:"Commande active",save:"Enregistrer",saving:"Enregistrement…",saved:"Configuration enregistrée.",load:"Impossible de charger la configuration.",error:"Impossible d’enregistrer la configuration.",free:"FREE : jusqu’à 5 commandes et un délai fixe de 30 secondes.",premium:"PREMIUM : jusqu’à 25 commandes et délai configurable de 0 à 86400 secondes.",variables:"Variables : {user}, {username}, {server}, {channel}, {member_count}, {date}, {time}.",safety:"Les réponses sont toujours envoyées sous forme d’embed. Aucun code ni commande système n’est exécuté.",empty:"Aucune commande créée pour le moment.",limit:"Vous avez atteint la limite de votre offre.",reload:"Actualiser",disabled:"Sélectionnez un serveur."},
    de:{eyebrow:"ANPASSUNG",title:"Benutzerdefinierte Befehle",desc:"Erstelle eigene Antworten mit Variablen, Rollenrechten und Abklingzeiten.",module:"Modul aktivieren",add:"Befehl erstellen",name:"Name (ohne /)",description:"Beschreibung",titleField:"Embed-Titel",response:"Embed-Antwort",roles:"Erlaubte Rollen (leer = alle)",cooldown:"Abklingzeit in Sekunden",active:"Befehl aktiv",save:"Änderungen speichern",saving:"Speichern…",saved:"Einstellungen gespeichert.",load:"Einstellungen konnten nicht geladen werden.",error:"Einstellungen konnten nicht gespeichert werden.",free:"FREE: bis zu 5 Befehle und feste 30 Sekunden Abklingzeit.",premium:"PREMIUM: bis zu 25 Befehle und einstellbare Abklingzeit von 0 bis 86400 Sekunden.",variables:"Variablen: {user}, {username}, {server}, {channel}, {member_count}, {date}, {time}.",safety:"Antworten werden immer als Embeds gesendet. Es wird kein Code oder Systembefehl ausgeführt.",empty:"Du hast noch keine Befehle erstellt.",limit:"Du hast dein Tariflimit erreicht.",reload:"Neu laden",disabled:"Wähle einen Server."},
    it:{eyebrow:"PERSONALIZZAZIONE",title:"Comandi personalizzati",desc:"Crea risposte con variabili, permessi per ruolo e tempi di attesa.",module:"Attiva modulo",add:"Crea comando",name:"Nome (senza /)",description:"Descrizione",titleField:"Titolo embed",response:"Risposta embed",roles:"Ruoli consentiti (vuoto = tutti)",cooldown:"Attesa in secondi",active:"Comando attivo",save:"Salva modifiche",saving:"Salvataggio…",saved:"Configurazione salvata.",load:"Impossibile caricare la configurazione.",error:"Impossibile salvare la configurazione.",free:"FREE: fino a 5 comandi e attesa fissa di 30 secondi.",premium:"PREMIUM: fino a 25 comandi e attesa configurabile da 0 a 86400 secondi.",variables:"Variabili: {user}, {username}, {server}, {channel}, {member_count}, {date}, {time}.",safety:"Le risposte vengono sempre inviate come embed. Non viene eseguito codice o comando di sistema.",empty:"Non hai ancora creato comandi.",limit:"Hai raggiunto il limite del tuo piano.",reload:"Ricarica",disabled:"Seleziona un server."},
    pt:{eyebrow:"PERSONALIZAÇÃO",title:"Comandos personalizados",desc:"Cria respostas com variáveis, permissões por cargo e tempos de espera.",module:"Ativar módulo",add:"Criar comando",name:"Nome (sem /)",description:"Descrição",titleField:"Título do embed",response:"Resposta do embed",roles:"Cargos permitidos (vazio = todos)",cooldown:"Espera em segundos",active:"Comando ativo",save:"Guardar alterações",saving:"A guardar…",saved:"Configuração guardada.",load:"Não foi possível carregar a configuração.",error:"Não foi possível guardar a configuração.",free:"FREE: até 5 comandos e espera fixa de 30 segundos.",premium:"PREMIUM: até 25 comandos e espera configurável de 0 a 86400 segundos.",variables:"Variáveis: {user}, {username}, {server}, {channel}, {member_count}, {date}, {time}.",safety:"As respostas são sempre enviadas como embeds. Não é executado código nem comandos do sistema.",empty:"Ainda não criaste comandos.",limit:"Atingiste o limite do teu plano.",reload:"Recarregar",disabled:"Seleciona um servidor."}
  };
  const c=copy[language]??copy.es;
  const load=async()=>{
    if(!guildId){setLoading(false);return;}
    setLoading(true);setError("");
    try{
      const [configResponse,roleResponse]=await Promise.all([
        fetch("/api/discord/guilds/"+guildId+"/custom-commands",{credentials:"same-origin",cache:"no-store"}),
        fetch("/api/discord/guilds/"+guildId+"/roles",{credentials:"same-origin",cache:"no-store"})
      ]);
      const [data,roleData]=await Promise.all([configResponse.json(),roleResponse.json()]);
      if(!configResponse.ok)throw new Error(data?.error||c.load);
      setEnabled(data.config?.enabled===true);setCommands(Array.isArray(data.config?.commands)?data.config.commands:[]);setPremium(data.isPremium===true);
      setRoles(Array.isArray(roleData.roles)?roleData.roles:[]);
    }catch(e){setError(e instanceof Error?e.message:c.load);}
    finally{setLoading(false);}
  };
  useEffect(()=>{void load();},[guildId]);
  const update=(key:string,patch:Partial<CustomCommand>)=>setCommands(items=>items.map(item=>item.key===key?{...item,...patch}:item));
  const save=async()=>{
    setSaving(true);setError("");setSuccess("");
    try{
      const response=await fetch("/api/discord/guilds/"+guildId+"/custom-commands",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled,commands})});
      const data=await response.json();
      if(!response.ok||!data?.success)throw new Error(data?.error||c.error);
      setSuccess(c.saved);
    }catch(e){setError(e instanceof Error?e.message:c.error);}
    finally{setSaving(false);}
  };
  if(!guildId)return <section className="content-card">{c.disabled}</section>;
  return <div className="page-section">
    <div className="page-heading"><div><span className="eyebrow">{c.eyebrow}</span><h1>{c.title}</h1><p>{c.desc}</p></div></div>
    {loading?<section className="content-card">Cargando…</section>:<section className="content-card">
      <div className="module-card-top"><div className="module-symbol"><Terminal size={22}/></div><span className="premium-tag">{premium?"PREMIUM":"FREE"}</span></div>
      <label className="settings-toggle"><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/><span><b>{c.module}</b></span></label>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:20,gap:12,flexWrap:"wrap"}}><h3>{commands.length} / {premium?25:5}</h3><button className="secondary-button" disabled={commands.length>=(premium?25:5)} onClick={()=>setCommands(items=>[...items,makeCommand()])}><Plus size={15}/>{c.add}</button></div>
      {!commands.length&&<p>{c.empty}</p>}
      <div style={{display:"grid",gap:14,marginTop:14}}>
        {commands.map(item=><article className="module-card" key={item.key}>
          <div className="module-card-top"><b>/{item.name}</b><button className="secondary-button" onClick={()=>setCommands(items=>items.filter(command=>command.key!==item.key))}><Trash2 size={14}/></button></div>
          <div className="form-grid">
            <label>{c.name}<input maxLength={32} value={item.name} onChange={e=>update(item.key,{name:e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g,"_")})}/></label>
            <label>{c.description}<input maxLength={100} value={item.description} onChange={e=>update(item.key,{description:e.target.value})}/></label>
            <label>{c.titleField}<input maxLength={256} value={item.embed_title} onChange={e=>update(item.key,{embed_title:e.target.value})}/></label>
            <label>{c.cooldown}<input type="number" min="0" max="86400" disabled={!premium} value={premium?item.cooldown_seconds:30} onChange={e=>update(item.key,{cooldown_seconds:Number(e.target.value)})}/></label>
          </div>
          <label style={{display:"block",marginTop:12}}>{c.response}<textarea rows={3} maxLength={4000} value={item.embed_description} onChange={e=>update(item.key,{embed_description:e.target.value})}/></label>
          <label style={{display:"block",marginTop:12}}>{c.roles}<select multiple value={item.allowed_role_ids} onChange={e=>update(item.key,{allowed_role_ids:Array.from(e.target.selectedOptions).map(option=>option.value)})}>{roles.map(role=><option key={role.id} value={role.id}>@{role.name}</option>)}</select></label>
          <label className="settings-toggle" style={{marginTop:12}}><input type="checkbox" checked={item.enabled} onChange={e=>update(item.key,{enabled:e.target.checked})}/><span>{c.active}</span></label>
        </article>)}
      </div>
      <p className="form-hint"><ShieldCheck size={15}/> {c.variables}</p><p className="form-hint">{c.safety}</p>
      <p className="form-hint">{premium?c.premium:c.free}</p>
      <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:20}}><button className="secondary-button" onClick={()=>void load()}><RefreshCw size={15}/>{c.reload}</button><button className="primary-button" disabled={saving} onClick={()=>void save()}><Save size={15}/>{saving?c.saving:c.save}</button></div>
      {success&&<p role="status" style={{color:"#22c55e"}}>{success}</p>}{error&&<p role="alert" style={{color:"#f87171"}}>{error}</p>}
    </section>}
  </div>;
}
