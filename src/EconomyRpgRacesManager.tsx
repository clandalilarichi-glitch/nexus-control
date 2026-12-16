import { useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

export type RpgRaceReward = { item_key: string; quantity: number };
export type RpgRace = {
  race_key: string; name: string; description: string; required_level: number;
  energy_cost: number; cooldown_seconds: number; entry_fee: number;
  reward_coins: number; reward_xp: number; reward_items: RpgRaceReward[];
  pet_bonus_percent: number; active: boolean;
};
export const defaultRpgRaces: RpgRace[] = [
  {race_key:"forest_sprint",name:"Carrera del bosque",description:"Un circuito entre árboles y senderos.",required_level:1,energy_cost:10,cooldown_seconds:1800,entry_fee:25,reward_coins:100,reward_xp:25,reward_items:[],pet_bonus_percent:5,active:true},
  {race_key:"river_rally",name:"Rally del río",description:"Una ruta rápida junto a la ribera.",required_level:5,energy_cost:18,cooldown_seconds:3600,entry_fee:75,reward_coins:300,reward_xp:65,reward_items:[],pet_bonus_percent:10,active:true}
];
const tr:Record<NexusLanguage,Record<string,string>> = {
 es:{title:"Carreras RPG · catálogo global",desc:"Configura circuitos, nivel, energía, cooldown, inscripción y recompensas. Las carreras se disputan en Discord.",key:"Clave",name:"Nombre",description:"Descripción",level:"Nivel mínimo",energy:"Energía",cooldown:"Cooldown (seg.)",fee:"Inscripción",coins:"Monedas",xp:"XP",items:"Premios de objeto (clave:cantidad)",pet:"Bonus de mascota (%)",active:"Activo",add:"Añadir circuito",remove:"Eliminar",hint:"Los objetos premiados deben existir y estar activos en el catálogo global."},
 en:{title:"RPG races · global catalogue",desc:"Configure tracks, level, energy, cooldown, entry fee and rewards. Races take place in Discord.",key:"Key",name:"Name",description:"Description",level:"Required level",energy:"Energy",cooldown:"Cooldown (sec.)",fee:"Entry fee",coins:"Coins",xp:"XP",items:"Item prizes (key:quantity)",pet:"Pet bonus (%)",active:"Active",add:"Add track",remove:"Remove",hint:"Prize items must exist and be active in the global catalogue."},
 fr:{title:"Courses RPG · catalogue global",desc:"Configurez les circuits, le niveau, l'énergie, le délai, l'inscription et les récompenses. Courses sur Discord.",key:"Clé",name:"Nom",description:"Description",level:"Niveau requis",energy:"Énergie",cooldown:"Délai (sec.)",fee:"Inscription",coins:"Pièces",xp:"XP",items:"Objets (clé:quantité)",pet:"Bonus animal (%)",active:"Actif",add:"Ajouter un circuit",remove:"Supprimer",hint:"Les objets doivent être actifs dans le catalogue global."},
 de:{title:"RPG-Rennen · globaler Katalog",desc:"Strecken, Level, Energie, Abklingzeit, Startgeld und Belohnungen konfigurieren. Rennen finden auf Discord statt.",key:"Schlüssel",name:"Name",description:"Beschreibung",level:"Mindestlevel",energy:"Energie",cooldown:"Cooldown (Sek.)",fee:"Startgeld",coins:"Münzen",xp:"XP",items:"Gegenstände (Schlüssel:Menge)",pet:"Haustierbonus (%)",active:"Aktiv",add:"Strecke hinzufügen",remove:"Entfernen",hint:"Preise müssen im globalen Katalog aktiv sein."},
 it:{title:"Gare RPG · catalogo globale",desc:"Configura percorsi, livello, energia, cooldown, iscrizione e ricompense. Le gare si svolgono su Discord.",key:"Chiave",name:"Nome",description:"Descrizione",level:"Livello richiesto",energy:"Energia",cooldown:"Cooldown (sec.)",fee:"Iscrizione",coins:"Monete",xp:"XP",items:"Premi (chiave:quantità)",pet:"Bonus animale (%)",active:"Attivo",add:"Aggiungi percorso",remove:"Rimuovi",hint:"Gli oggetti premio devono essere attivi nel catalogo globale."},
 pt:{title:"Corridas RPG · catálogo global",desc:"Configure percursos, nível, energia, cooldown, inscrição e recompensas. As corridas decorrem no Discord.",key:"Chave",name:"Nome",description:"Descrição",level:"Nível necessário",energy:"Energia",cooldown:"Cooldown (seg.)",fee:"Inscrição",coins:"Moedas",xp:"XP",items:"Prémios (chave:quantidade)",pet:"Bónus do animal (%)",active:"Ativo",add:"Adicionar percurso",remove:"Remover",hint:"Os objetos premiados têm de estar ativos no catálogo global."}
};
type Props={language:NexusLanguage;races:RpgRace[];items:{item_key:string;active:boolean}[];onChange:(races:RpgRace[])=>void;disabled?:boolean};
const blank=():RpgRace=>({race_key:"",name:"",description:"",required_level:1,energy_cost:10,cooldown_seconds:1800,entry_fee:0,reward_coins:100,reward_xp:25,reward_items:[],pet_bonus_percent:5,active:true});
function parseRewards(value:string):RpgRaceReward[]{return value.split(",").map(x=>x.trim()).filter(Boolean).map(x=>{const [item_key,quantity]=x.split(":").map(v=>v.trim());return {item_key,quantity:Number(quantity)};});}
const rewardText=(items:RpgRaceReward[])=>items.map(x=>x.item_key+":"+x.quantity).join(", ");
export default function EconomyRpgRacesManager({language,races,items,onChange,disabled=false}:Props){
 const t=tr[language]||tr.es; const [draft,setDraft]=useState<RpgRace>(blank());
 const patch=(key:string,v:Partial<RpgRace>)=>onChange(races.map(x=>x.race_key===key?{...x,...v}:x));
 const add=()=>{const key=draft.race_key.trim().toLowerCase();const loot=draft.reward_items.every(x=>items.some(i=>i.item_key===x.item_key&&i.active)&&Number.isSafeInteger(x.quantity)&&x.quantity>0);
 if(!/^[a-z0-9_]{2,80}$/.test(key)||!draft.name.trim()||races.some(x=>x.race_key===key)||!loot||![draft.required_level,draft.energy_cost,draft.cooldown_seconds,draft.entry_fee,draft.reward_coins,draft.reward_xp,draft.pet_bonus_percent].every(Number.isSafeInteger)||draft.required_level<1||draft.energy_cost<0||draft.cooldown_seconds<0||draft.entry_fee<0||draft.reward_coins<0||draft.reward_xp<0||draft.pet_bonus_percent<0||draft.pet_bonus_percent>100)return;
 onChange([...races,{...draft,race_key:key,name:draft.name.trim(),description:draft.description.trim()}]);setDraft(blank());};
 const numeric=(race:RpgRace,key:keyof RpgRace,label:string,min:number,max:number)=><label className="field-label">{label}<input type="number" min={min} max={max} value={Number(race[key])} disabled={disabled} onChange={e=>patch(race.race_key,{[key]:Number(e.target.value)} as Partial<RpgRace>)}/></label>;
 return <section className="content-card community-role-card levels-card">
 <div className="card-heading"><div><h3>{t.title}</h3><p>{t.desc}</p></div></div>
 <div className="economy-item-list">{races.map(r=><div className="economy-item-row" key={r.race_key}><div className="community-form-grid levels-fields">
 <label className="field-label">{t.key}<input value={r.race_key} disabled/></label>
 <label className="field-label">{t.name}<input value={r.name} disabled={disabled} onChange={e=>patch(r.race_key,{name:e.target.value})}/></label>
 <label className="field-label">{t.description}<input value={r.description} disabled={disabled} onChange={e=>patch(r.race_key,{description:e.target.value})}/></label>
 {numeric(r,"required_level",t.level,1,10000)}{numeric(r,"energy_cost",t.energy,0,1000)}{numeric(r,"cooldown_seconds",t.cooldown,0,604800)}{numeric(r,"entry_fee",t.fee,0,1000000000)}{numeric(r,"reward_coins",t.coins,0,1000000000)}{numeric(r,"reward_xp",t.xp,0,1000000000)}{numeric(r,"pet_bonus_percent",t.pet,0,100)}
 <label className="field-label">{t.items}<input value={rewardText(r.reward_items)} disabled={disabled} onChange={e=>patch(r.race_key,{reward_items:parseRewards(e.target.value)})}/></label>
 <label className="field-label"><span><input type="checkbox" checked={r.active} disabled={disabled} onChange={e=>patch(r.race_key,{active:e.target.checked})}/> {t.active}</span></label>
 <button type="button" className="secondary-button" disabled={disabled} onClick={()=>onChange(races.filter(x=>x.race_key!==r.race_key))}>{t.remove}</button>
 </div></div>)}</div>
 <div className="community-form-grid levels-fields">
 <label className="field-label">{t.key}<input value={draft.race_key} disabled={disabled} onChange={e=>setDraft(v=>({...v,race_key:e.target.value}))}/></label>
 <label className="field-label">{t.name}<input value={draft.name} disabled={disabled} onChange={e=>setDraft(v=>({...v,name:e.target.value}))}/></label>
 <label className="field-label">{t.description}<input value={draft.description} disabled={disabled} onChange={e=>setDraft(v=>({...v,description:e.target.value}))}/></label>
 {(["required_level","energy_cost","cooldown_seconds","entry_fee","reward_coins","reward_xp","pet_bonus_percent"] as const).map((key)=><label className="field-label" key={key}>{t[key==="required_level"?"level":key==="energy_cost"?"energy":key==="cooldown_seconds"?"cooldown":key==="entry_fee"?"fee":key==="reward_coins"?"coins":key==="reward_xp"?"xp":"pet"]}<input type="number" min="0" value={draft[key]} disabled={disabled} onChange={e=>setDraft(v=>({...v,[key]:Number(e.target.value)}))}/></label>)}
 <label className="field-label">{t.items}<input value={rewardText(draft.reward_items)} disabled={disabled} onChange={e=>setDraft(v=>({...v,reward_items:parseRewards(e.target.value)}))}/></label>
 </div><p className="soft-status">{t.hint}</p><button type="button" className="secondary-button" disabled={disabled} onClick={add}>{t.add}</button>
 </section>;
}
