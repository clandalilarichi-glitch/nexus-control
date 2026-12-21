import { controlKv } from "../../../../_lib/control-kv.js";
import { discordFetch,getSession,json } from "../../../../_lib/auth.js";

const PREFIX="external-notifications:config:";
const ADMINISTRATOR=0x8n;
const MANAGE_GUILD=0x20n;
const PERMANENT_PREMIUM_GUILD_IDS=new Set(["1557156491130175500","1580645905869054167","1575161563474694184"]);
const SNOWFLAKE=/^[0-9]{17,20}$/;
const PLATFORMS=new Set(["youtube","twitch","tiktok","instagram","x"]);
const DEFAULT_TITLE="Nuevo contenido de {creator}";
const DEFAULT_DESCRIPTION="**{creator}** ha publicado contenido nuevo: {title}\n{url}";

async function authorize(request,env,guildId){
  const session=await getSession(request,env);
  if(!session)return {error:json({error:"Inicia sesión con Discord."},401)};
  const key="external-notifications:permission:"+session.sessionId+":"+guildId;
  let guild=null;
  const cached=await controlKv(env,"AUTH_SESSIONS").get(key);
  if(cached){try{guild=JSON.parse(cached);}catch{}}
  if(!guild){
    const list=await discordFetch("/users/@me/guilds",session.accessToken);
    const found=list.find(item=>item.id===guildId);
    if(!found)return {error:json({error:"No tienes acceso a este servidor."},403)};
    guild={id:found.id,owner:!!found.owner,permissions:found.permissions||"0"};
    await controlKv(env,"AUTH_SESSIONS").put(key,JSON.stringify(guild),{expirationTtl:120});
  }
  const permissions=BigInt(guild.permissions||"0");
  if(!guild.owner&&(permissions&ADMINISTRATOR)!==ADMINISTRATOR&&(permissions&MANAGE_GUILD)!==MANAGE_GUILD)return {error:json({error:"Necesitas permisos para gestionar el servidor."},403)};
  return {session};
}

async function hasPremium(env,guildId){
  if(PERMANENT_PREMIUM_GUILD_IDS.has(guildId))return true;
  const raw=await controlKv(env,"AUTH_SESSIONS").get("premium:override:"+guildId);
  if(!raw)return false;
  try{return JSON.parse(raw)?.status==="premium_permanent";}catch{return false;}
}

function validFeedUrl(value){
  if(typeof value!=="string"||value.length>1000)return false;
  try{
    const url=new URL(value);
    const sensitiveParameter=[...url.searchParams.keys()].some(key=>/(?:token|api[_-]?key|secret|auth|signature|access[_-]?token)/i.test(key));
    return url.protocol==="https:"&&!url.username&&!url.password&&(!url.port||url.port==="443")&&!sensitiveParameter&&!/^(localhost|127\\.|10\\.|192\\.168\\.|172\\.(1[6-9]|2[0-9]|3[01])\\.)/i.test(url.hostname);
  }catch{return false;}
}

function normalize(body,premium){
  if(!body||typeof body!=="object"||Array.isArray(body)||Object.keys(body).some(key=>!["enabled","sources"].includes(key)))return {error:"Configuración no válida."};
  if(typeof body.enabled!=="boolean"||!Array.isArray(body.sources))return {error:"Indica el estado y las fuentes de notificación."};
  if(body.sources.length>(premium?20:1))return {error:premium?"PREMIUM permite hasta 20 fuentes.":"FREE permite una fuente de YouTube."};
  const ids=new Set();
  const sources=[];
  for(const item of body.sources){
    if(!item||typeof item!=="object"||Array.isArray(item))return {error:"Hay una fuente con formato incorrecto."};
    if(!/^[a-zA-Z0-9_-]{6,40}$/.test(item.id||"")||ids.has(item.id))return {error:"El identificador de una fuente no es válido."};
    ids.add(item.id);
    if(typeof item.name!=="string"||!item.name.trim()||item.name.length>80)return {error:"Cada fuente necesita un nombre de hasta 80 caracteres."};
    if(!PLATFORMS.has(item.platform))return {error:"Plataforma no admitida."};
    if(!premium&&item.platform!=="youtube")return {error:"FREE solo permite fuentes de YouTube."};
    if(typeof item.enabled!=="boolean"||!SNOWFLAKE.test(item.channel_id||""))return {error:"Selecciona un canal de Discord válido."};
    if(item.platform==="youtube"){
      if(typeof item.creator_id!=="string"||!/^UC[a-zA-Z0-9_-]{22}$/.test(item.creator_id))return {error:"Introduce un ID de canal de YouTube válido (empieza por UC)."};
    }else if(!validFeedUrl(item.feed_url)){
      return {error:"Esta plataforma necesita una URL RSS/Atom pública con HTTPS."};
    }
    if(item.role_id!==null&&item.role_id!==undefined&&!SNOWFLAKE.test(item.role_id))return {error:"El rol de mención no es válido."};
    if(!premium&&item.role_id)return {error:"La mención de roles requiere PREMIUM."};
    const messageTitle=premium?(typeof item.message_title==="string"?item.message_title.trim():DEFAULT_TITLE):DEFAULT_TITLE;
    const messageDescription=premium?(typeof item.message_description==="string"?item.message_description.trim():DEFAULT_DESCRIPTION):DEFAULT_DESCRIPTION;
    if(!messageTitle||messageTitle.length>256||!messageDescription||messageDescription.length>4000)return {error:"El formato del embed no es válido."};
    sources.push({
      id:item.id,name:item.name.trim(),platform:item.platform,creator_id:item.platform==="youtube"?item.creator_id:null,
      feed_url:item.platform==="youtube"?"https://www.youtube.com/feeds/videos.xml?channel_id="+encodeURIComponent(item.creator_id):item.feed_url,
      channel_id:item.channel_id,role_id:premium?(item.role_id||null):null,enabled:item.enabled,
      message_title:messageTitle,message_description:messageDescription
    });
  }
  return {config:{enabled:body.enabled,sources}};
}

export async function onRequestGet({request,env,params}){
  const guildId=params.guildId;
  if(!SNOWFLAKE.test(guildId||""))return json({error:"ID de servidor no válido."},400);
  const auth=await authorize(request,env,guildId);
  if(auth.error)return auth.error;
  const premium=await hasPremium(env,guildId);
  const raw=await controlKv(env,"AUTH_SESSIONS").get(PREFIX+guildId);
  if(!raw)return json({guildId,config:{enabled:false,sources:[]},updatedAt:null,isPremium:premium,limits:{sources:premium?20:1}});
  try{
    const saved=JSON.parse(raw);
    let sources=Array.isArray(saved.config?.sources)?saved.config.sources:[];
    if(!premium)sources=sources.filter(item=>item.platform==="youtube").slice(0,1).map(item=>({...item,role_id:null,message_title:DEFAULT_TITLE,message_description:DEFAULT_DESCRIPTION}));
    return json({guildId,config:{enabled:saved.config?.enabled===true,sources},updatedAt:saved.updatedAt||null,isPremium:premium,limits:{sources:premium?20:1}});
  }catch{return json({error:"La configuración guardada no es válida."},500);}
}

export async function onRequestPut({request,env,params}){
  const guildId=params.guildId;
  if(!SNOWFLAKE.test(guildId||""))return json({error:"ID de servidor no válido."},400);
  const auth=await authorize(request,env,guildId);
  if(auth.error)return auth.error;
  if(!env.BOT_STATS_SECRET)return json({error:"La integración segura con NEXUS BOT no está configurada."},503);
  const premium=await hasPremium(env,guildId);
  let body;try{body=await request.json();}catch{return json({error:"JSON no válido."},400);}
  const normalized=normalize(body,premium);
  if(normalized.error)return json({error:normalized.error},400);
  const saved={guildId,config:normalized.config,updatedAt:new Date().toISOString()};
  await controlKv(env,"AUTH_SESSIONS").put(PREFIX+guildId,JSON.stringify(saved));
  return json({success:true,...saved,isPremium:premium,limits:{sources:premium?20:1}});
}
