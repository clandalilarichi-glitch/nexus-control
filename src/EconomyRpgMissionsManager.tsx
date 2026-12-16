import { useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

export type RpgMission = {
  mission_key: string;
  title: string;
  description: string;
  mission_type: "daily" | "weekly" | "event" | "story";
  objective_type: string;
  target: number;
  reward_coins: number;
  reward_xp: number;
  reward_items: { item_key: string; quantity: number }[];
  starts_at: string | null;
  ends_at: string | null;
  active: boolean;
};

export const missionObjectives = [
  "fishing","mining","exploration","woodcutting","hunting","crafting",
  "pet_adventure","profession_work","trading","club_contribution","golem_collect"
] as const;

export const defaultRpgMissions: RpgMission[] = [
  {mission_key:"daily_fishing_5",title:"Pescador diario",description:"Consigue 5 capturas pescando.",mission_type:"daily",objective_type:"fishing",target:5,reward_coins:120,reward_xp:25,reward_items:[],starts_at:null,ends_at:null,active:true},
  {mission_key:"daily_mining_5",title:"A pico y pala",description:"Extrae 5 minerales.",mission_type:"daily",objective_type:"mining",target:5,reward_coins:140,reward_xp:30,reward_items:[],starts_at:null,ends_at:null,active:true},
  {mission_key:"daily_hunt_3",title:"Rastreador de la pradera",description:"Completa 3 cacerías y consigue trofeos.",mission_type:"daily",objective_type:"hunting",target:3,reward_coins:180,reward_xp:45,reward_items:[],starts_at:null,ends_at:null,active:true},
  {mission_key:"weekly_explore_10",title:"Explorador incansable",description:"Completa 10 expediciones.",mission_type:"weekly",objective_type:"exploration",target:10,reward_coins:550,reward_xp:100,reward_items:[],starts_at:null,ends_at:null,active:true},
  {mission_key:"weekly_craft_5",title:"Artesano",description:"Fabrica 5 objetos en el taller.",mission_type:"weekly",objective_type:"crafting",target:5,reward_coins:600,reward_xp:120,reward_items:[],starts_at:null,ends_at:null,active:true},
  {mission_key:"weekly_pet_adventure_5",title:"Aventuras con tu mascota",description:"Completa 5 aventuras con tu mascota.",mission_type:"weekly",objective_type:"pet_adventure",target:5,reward_coins:650,reward_xp:130,reward_items:[],starts_at:null,ends_at:null,active:true},
  {mission_key:"weekly_profession_5",title:"Profesional",description:"Completa 5 turnos profesionales.",mission_type:"weekly",objective_type:"profession_work",target:5,reward_coins:500,reward_xp:100,reward_items:[],starts_at:null,ends_at:null,active:true},
  {mission_key:"weekly_trade_3",title:"Comerciante del mercado",description:"Completa 3 operaciones en el mercado RPG.",mission_type:"weekly",objective_type:"trading",target:3,reward_coins:500,reward_xp:100,reward_items:[],starts_at:null,ends_at:null,active:true},
  {mission_key:"weekly_club_3",title:"Espíritu de equipo",description:"Realiza 3 aportaciones al banco o almacén de tu club.",mission_type:"weekly",objective_type:"club_contribution",target:3,reward_coins:450,reward_xp:90,reward_items:[],starts_at:null,ends_at:null,active:true},
  {mission_key:"weekly_golem_5",title:"Supervisor de autómatas",description:"Recoge recursos de tus gólems 5 veces.",mission_type:"weekly",objective_type:"golem_collect",target:5,reward_coins:550,reward_xp:110,reward_items:[],starts_at:null,ends_at:null,active:true}
];

type Props={language:NexusLanguage;missions:RpgMission[];onChange:(missions:RpgMission[])=>void;items:{item_key:string;name:string;active:boolean}[];disabled?:boolean};
const translations:Record<string,Record<string,string>>={
 es:{title:"Misiones y desafíos RPG · catálogo global",desc:"Crea objetivos diarios, semanales, eventos y misiones de historia. El progreso y las recompensas se comparten entre servidores.",key:"Clave única",name:"Título",description:"Descripción",type:"Tipo",objective:"Actividad que cuenta",target:"Objetivo",coins:"Recompensa en monedas",xp:"Recompensa XP",items:"Objetos (clave:cantidad, uno por línea)",start:"Inicio del evento",end:"Fin del evento",active:"Activa",add:"Añadir misión",remove:"Eliminar",empty:"No hay misiones configuradas.",daily:"Diaria",weekly:"Semanal",event:"Evento",story:"Historia",hint:"Las misiones diarias y semanales se reinician por ciclo. Las de historia se pueden completar una vez. Los eventos respetan sus fechas."},
 en:{title:"RPG missions and challenges · global catalogue",desc:"Create daily, weekly, event and story objectives. Progress and rewards are shared across servers.",key:"Unique key",name:"Title",description:"Description",type:"Type",objective:"Tracked activity",target:"Target",coins:"Coin reward",xp:"XP reward",items:"Items (key:quantity, one per line)",start:"Event start",end:"Event end",active:"Active",add:"Add mission",remove:"Remove",empty:"No missions configured.",daily:"Daily",weekly:"Weekly",event:"Event",story:"Story",hint:"Daily and weekly missions reset by cycle. Story missions can be completed once. Events respect their dates."},
 fr:{title:"Missions et défis RPG · catalogue global",desc:"Créez des objectifs quotidiens, hebdomadaires, événements et histoire.",key:"Clé unique",name:"Titre",description:"Description",type:"Type",objective:"Activité suivie",target:"Objectif",coins:"Récompense pièces",xp:"Récompense XP",items:"Objets (clé:quantité)",start:"Début",end:"Fin",active:"Active",add:"Ajouter",remove:"Supprimer",empty:"Aucune mission.",daily:"Quotidienne",weekly:"Hebdomadaire",event:"Événement",story:"Histoire",hint:"Les missions quotidiennes et hebdomadaires se réinitialisent par cycle."},
 de:{title:"RPG-Missionen und Herausforderungen · global",desc:"Erstelle tägliche, wöchentliche, Event- und Story-Ziele.",key:"Eindeutiger Schlüssel",name:"Titel",description:"Beschreibung",type:"Typ",objective:"Gezählte Aktivität",target:"Ziel",coins:"Münzbelohnung",xp:"XP-Belohnung",items:"Gegenstände (Schlüssel:Menge)",start:"Beginn",end:"Ende",active:"Aktiv",add:"Mission hinzufügen",remove:"Entfernen",empty:"Keine Missionen.",daily:"Täglich",weekly:"Wöchentlich",event:"Event",story:"Story",hint:"Tägliche und wöchentliche Missionen werden pro Zyklus zurückgesetzt."},
 it:{title:"Missioni e sfide RPG · catalogo globale",desc:"Crea obiettivi giornalieri, settimanali, eventi e storia.",key:"Chiave univoca",name:"Titolo",description:"Descrizione",type:"Tipo",objective:"Attività conteggiata",target:"Obiettivo",coins:"Ricompensa monete",xp:"Ricompensa XP",items:"Oggetti (chiave:quantità)",start:"Inizio evento",end:"Fine evento",active:"Attiva",add:"Aggiungi missione",remove:"Rimuovi",empty:"Nessuna missione.",daily:"Giornaliera",weekly:"Settimanale",event:"Evento",story:"Storia",hint:"Le missioni giornaliere e settimanali si azzerano per ciclo."},
 pt:{title:"Missões e desafios RPG · catálogo global",desc:"Cria objetivos diários, semanais, eventos e história.",key:"Chave única",name:"Título",description:"Descrição",type:"Tipo",objective:"Atividade contabilizada",target:"Objetivo",coins:"Recompensa moedas",xp:"Recompensa XP",items:"Itens (chave:quantidade)",start:"Início do evento",end:"Fim do evento",active:"Ativa",add:"Adicionar missão",remove:"Remover",empty:"Sem missões.",daily:"Diária",weekly:"Semanal",event:"Evento",story:"História",hint:"Missões diárias e semanais reiniciam por ciclo."}
};
const blank=():RpgMission=>({mission_key:"",title:"",description:"",mission_type:"daily",objective_type:"fishing",target:5,reward_coins:100,reward_xp:20,reward_items:[],starts_at:null,ends_at:null,active:true});
const objectiveLabels:Record<string,Record<string,string>>={
 es:{fishing:"Pesca",mining:"Minería",exploration:"Exploración",woodcutting:"Tala",hunting:"Cacería",crafting:"Fabricación",pet_adventure:"Aventuras de mascotas",profession_work:"Turnos profesionales",trading:"Comercio en el mercado",club_contribution:"Aportaciones al club",golem_collect:"Recolecciones de gólems"},
 en:{fishing:"Fishing",mining:"Mining",exploration:"Exploration",woodcutting:"Woodcutting",hunting:"Hunting",crafting:"Crafting",pet_adventure:"Pet adventures",profession_work:"Profession shifts",trading:"Market trades",club_contribution:"Club contributions",golem_collect:"Golem collections"},
 fr:{fishing:"Pêche",mining:"Minage",exploration:"Exploration",woodcutting:"Bûcheronnage",hunting:"Chasse",crafting:"Fabrication",pet_adventure:"Aventures des animaux",profession_work:"Services professionnels",trading:"Échanges au marché",club_contribution:"Contributions au club",golem_collect:"Collectes des golems"},
 de:{fishing:"Angeln",mining:"Bergbau",exploration:"Erkundung",woodcutting:"Holzfällen",hunting:"Jagd",crafting:"Herstellung",pet_adventure:"Haustier-Abenteuer",profession_work:"Berufsschichten",trading:"Markthandel",club_contribution:"Clubbeiträge",golem_collect:"Golem-Sammlungen"},
 it:{fishing:"Pesca",mining:"Estrazione",exploration:"Esplorazione",woodcutting:"Taglio legna",hunting:"Caccia",crafting:"Creazione",pet_adventure:"Avventure mascotte",profession_work:"Turni professionali",trading:"Scambi al mercato",club_contribution:"Contributi al club",golem_collect:"Raccolte dei golem"},
 pt:{fishing:"Pesca",mining:"Mineração",exploration:"Exploração",woodcutting:"Corte de madeira",hunting:"Caça",crafting:"Criação",pet_adventure:"Aventuras de mascotes",profession_work:"Turnos profissionais",trading:"Trocas no mercado",club_contribution:"Contribuições para o clube",golem_collect:"Recolhas dos gólems"}
};
function toDateInput(value:string|null){if(!value)return "";const date=new Date(value);return Number.isNaN(date.getTime())?"":new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);}
function fromDateInput(value:string){return value?new Date(value).toISOString():null;}
export default function EconomyRpgMissionsManager({language,missions,onChange,items,disabled=false}:Props){
 const t=translations[language]||translations.es;const objectiveNames=objectiveLabels[language]||objectiveLabels.es;const [draft,setDraft]=useState<RpgMission>(blank());
 const patch=(key:string,values:Partial<RpgMission>)=>onChange(missions.map(m=>m.mission_key===key?{...m,...values}:m));
 const parseItems=(value:string)=>value.split("\n").map(line=>{const [item_key,qty]=line.trim().split(":");return {item_key:(item_key||"").trim(),quantity:Number(qty)};}).filter(x=>x.item_key);
 const itemText=(rows:RpgMission["reward_items"])=>rows.map(x=>x.item_key+":"+x.quantity).join("\n");
 const editor=(m:RpgMission,isNew=false)=>{
  const change=(values:Partial<RpgMission>)=>isNew?setDraft(v=>({...v,...values})):patch(m.mission_key,values);
  return <div className="community-form-grid levels-fields">
   <label className="field-label">{t.key}<input value={m.mission_key} disabled={disabled||!isNew} onChange={e=>change({mission_key:e.target.value.toLowerCase().replace(/\s+/g,"_")})}/></label>
   <label className="field-label">{t.name}<input maxLength={160} value={m.title} disabled={disabled} onChange={e=>change({title:e.target.value})}/></label>
   <label className="field-label">{t.description}<input maxLength={500} value={m.description} disabled={disabled} onChange={e=>change({description:e.target.value})}/></label>
   <label className="field-label">{t.type}<select value={m.mission_type} disabled={disabled} onChange={e=>change({mission_type:e.target.value as RpgMission["mission_type"]})}><option value="daily">{t.daily}</option><option value="weekly">{t.weekly}</option><option value="event">{t.event}</option><option value="story">{t.story}</option></select></label>
   <label className="field-label">{t.objective}<select value={m.objective_type} disabled={disabled} onChange={e=>change({objective_type:e.target.value})}>{missionObjectives.map(k=><option key={k} value={k}>{objectiveNames[k]||k}</option>)}</select></label>
   {(["target","reward_coins","reward_xp"] as const).map(k=><label className="field-label" key={k}>{t[k==="target"?"target":k==="reward_coins"?"coins":"xp"]}<input type="number" min={k==="target"?1:0} max="1000000000" value={m[k]} disabled={disabled} onChange={e=>change({[k]:Number(e.target.value)} as Partial<RpgMission>)}/></label>)}
   <label className="field-label">{t.items}<textarea rows={2} placeholder="ore_copper:2" value={itemText(m.reward_items)} disabled={disabled} onChange={e=>change({reward_items:parseItems(e.target.value)})}/><small>{items.filter(i=>i.active).length} objetos activos disponibles</small></label>
   {m.mission_type==="event"&&<><label className="field-label">{t.start}<input type="datetime-local" value={toDateInput(m.starts_at)} disabled={disabled} onChange={e=>change({starts_at:fromDateInput(e.target.value)})}/></label><label className="field-label">{t.end}<input type="datetime-local" value={toDateInput(m.ends_at)} disabled={disabled} onChange={e=>change({ends_at:fromDateInput(e.target.value)})}/></label></>}
   {!isNew&&<label className="field-label"><span><input type="checkbox" checked={m.active} disabled={disabled} onChange={e=>change({active:e.target.checked})}/> {t.active}</span></label>}
  </div>;
 };
 const add=()=>{const key=draft.mission_key.trim();const validItems=draft.reward_items.every(x=>items.some(i=>i.item_key===x.item_key&&i.active)&&Number.isSafeInteger(x.quantity)&&x.quantity>0);if(!/^[a-z0-9_]{2,100}$/.test(key)||missions.some(m=>m.mission_key===key)||!draft.title.trim()||!draft.description.trim()||!Number.isSafeInteger(draft.target)||draft.target<1||!Number.isSafeInteger(draft.reward_coins)||draft.reward_coins<0||!Number.isSafeInteger(draft.reward_xp)||draft.reward_xp<0||!validItems||(draft.mission_type==="event"&&(!draft.starts_at||!draft.ends_at||new Date(draft.ends_at)<=new Date(draft.starts_at))))return;onChange([...missions,{...draft,mission_key:key,title:draft.title.trim()}]);setDraft(blank());};
 return <section className="content-card community-role-card levels-card"><div className="card-heading"><div><h3>{t.title}</h3><p>{t.desc}</p></div></div>
 {missions.length===0?<div className="empty-state">{t.empty}</div>:<div className="economy-item-list">{missions.map(m=><div className="economy-item-row" key={m.mission_key}><div><strong>{m.title}</strong><small>{m.mission_key} · {t[m.mission_type]} · {objectiveNames[m.objective_type]||m.objective_type} · {m.target} · {m.reward_coins} 🪙 · {m.reward_xp} XP</small></div><div className="economy-item-actions"><label><input type="checkbox" checked={m.active} disabled={disabled} onChange={e=>patch(m.mission_key,{active:e.target.checked})}/> {t.active}</label><button type="button" className="secondary-button" disabled={disabled} onClick={()=>onChange(missions.filter(x=>x.mission_key!==m.mission_key))}>{t.remove}</button></div>{editor(m)}</div>)}</div>}
 <p className="soft-status">{t.hint}</p>{editor(draft,true)}<button type="button" className="secondary-button" disabled={disabled} onClick={add}>{t.add}</button>
 </section>;
}
