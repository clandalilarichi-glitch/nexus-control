import { useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

export type RpgBossReward = { item_key: string; quantity: number };
export type RpgBoss = {
  boss_key: string;
  name: string;
  description: string;
  required_level: number;
  max_hp: number;
  attack_min: number;
  attack_max: number;
  energy_cost: number;
  cooldown_seconds: number;
  reward_coins: number;
  reward_xp: number;
  reward_items: RpgBossReward[];
  active: boolean;
};

export const defaultRpgBosses: RpgBoss[] = [
  {boss_key:"alpha_wolf",name:"Lobo alfa",description:"Un depredador que protege la pradera de caza.",required_level:3,max_hp:140,attack_min:8,attack_max:16,energy_cost:20,cooldown_seconds:21600,reward_coins:180,reward_xp:65,reward_items:[{item_key:"hunt_wolf_pelt",quantity:2}],active:true},
  {boss_key:"iron_boar",name:"Jabalí acorazado",description:"Una bestia resistente que habita en los claros profundos.",required_level:8,max_hp:320,attack_min:15,attack_max:28,energy_cost:30,cooldown_seconds:43200,reward_coins:420,reward_xp:140,reward_items:[{item_key:"hunt_boar_tusk",quantity:2}],active:true},
  {boss_key:"shadow_stalker",name:"Acechador sombrío",description:"Una criatura legendaria que aparece en las zonas más peligrosas.",required_level:15,max_hp:650,attack_min:25,attack_max:42,energy_cost:45,cooldown_seconds:86400,reward_coins:900,reward_xp:320,reward_items:[{item_key:"hunt_shadow_fang",quantity:1}],active:true}
];

const tr: Record<NexusLanguage,Record<string,string>> = {
  es:{title:"Jefes y cacerías especiales · catálogo global",desc:"Configura enemigos, dificultad, coste de energía, cooldown y recompensas globales. Los combates se realizan en Discord.",key:"Clave",name:"Nombre",description:"Descripción",level:"Nivel",hp:"Vida del jefe",attackMin:"Ataque mínimo",attackMax:"Ataque máximo",energy:"Coste de energía",cooldown:"Cooldown (seg.)",coins:"Monedas",xp:"XP",items:"Botín (clave:cantidad, separado por comas)",active:"Activo",add:"Añadir jefe",remove:"Eliminar",hint:"Los objetos de recompensa deben existir y estar activos en el catálogo global."},
  en:{title:"Bosses and special hunts · global catalogue",desc:"Configure enemies, difficulty, energy cost, cooldown and global rewards. Battles take place in Discord.",key:"Key",name:"Name",description:"Description",level:"Level",hp:"Boss HP",attackMin:"Min attack",attackMax:"Max attack",energy:"Energy cost",cooldown:"Cooldown (sec.)",coins:"Coins",xp:"XP",items:"Loot (key:quantity, comma-separated)",active:"Active",add:"Add boss",remove:"Remove",hint:"Reward items must exist and be active in the global catalogue."},
  fr:{title:"Boss et chasses spéciales · catalogue global",desc:"Configurez les ennemis, la difficulté, l'énergie, le délai et les récompenses. Les combats ont lieu sur Discord.",key:"Clé",name:"Nom",description:"Description",level:"Niveau",hp:"PV du boss",attackMin:"Attaque min.",attackMax:"Attaque max.",energy:"Coût énergie",cooldown:"Délai (sec.)",coins:"Pièces",xp:"XP",items:"Butin (clé:quantité, séparées par virgules)",active:"Actif",add:"Ajouter un boss",remove:"Supprimer",hint:"Les objets de récompense doivent être actifs dans le catalogue global."},
  de:{title:"Bosse und Spezialjagden · globaler Katalog",desc:"Konfiguriere Gegner, Schwierigkeit, Energie, Abklingzeit und globale Belohnungen. Kämpfe finden auf Discord statt.",key:"Schlüssel",name:"Name",description:"Beschreibung",level:"Level",hp:"Boss-LP",attackMin:"Mindestangriff",attackMax:"Maximalangriff",energy:"Energiekosten",cooldown:"Cooldown (Sek.)",coins:"Münzen",xp:"XP",items:"Beute (Schlüssel:Menge, kommagetrennt)",active:"Aktiv",add:"Boss hinzufügen",remove:"Entfernen",hint:"Belohnungsgegenstände müssen im globalen Katalog aktiv sein."},
  it:{title:"Boss e cacce speciali · catalogo globale",desc:"Configura nemici, difficoltà, energia, cooldown e ricompense globali. I combattimenti si svolgono su Discord.",key:"Chiave",name:"Nome",description:"Descrizione",level:"Livello",hp:"PV boss",attackMin:"Attacco minimo",attackMax:"Attacco massimo",energy:"Costo energia",cooldown:"Cooldown (sec.)",coins:"Monete",xp:"XP",items:"Bottino (chiave:quantità, separato da virgole)",active:"Attivo",add:"Aggiungi boss",remove:"Rimuovi",hint:"Gli oggetti premio devono essere attivi nel catalogo globale."},
  pt:{title:"Chefes e caçadas especiais · catálogo global",desc:"Configura inimigos, dificuldade, energia, cooldown e recompensas globais. As batalhas decorrem no Discord.",key:"Chave",name:"Nome",description:"Descrição",level:"Nível",hp:"Vida do chefe",attackMin:"Ataque mínimo",attackMax:"Ataque máximo",energy:"Custo de energia",cooldown:"Cooldown (seg.)",coins:"Moedas",xp:"XP",items:"Espólio (chave:quantidade, separado por vírgulas)",active:"Ativo",add:"Adicionar chefe",remove:"Remover",hint:"Os itens de recompensa têm de estar ativos no catálogo global."}
};

type Props = { language:NexusLanguage; bosses:RpgBoss[]; onChange:(bosses:RpgBoss[])=>void; items:{item_key:string;active:boolean}[]; disabled?:boolean };
const blank = ():RpgBoss => ({boss_key:"",name:"",description:"",required_level:1,max_hp:100,attack_min:5,attack_max:12,energy_cost:15,cooldown_seconds:21600,reward_coins:100,reward_xp:40,reward_items:[],active:true});
function parseLoot(value:string):RpgBossReward[] {
  return value.split(",").map(part=>part.trim()).filter(Boolean).map(part=>{
    const [item_key,quantity] = part.split(":").map(x=>x.trim());
    return {item_key,quantity:Number(quantity)};
  });
}
function lootText(items:RpgBossReward[]) { return items.map(x=>x.item_key+":"+x.quantity).join(", "); }

export default function EconomyRpgBossesManager({language,bosses,onChange,items,disabled=false}:Props) {
  const t=tr[language]||tr.es;
  const [draft,setDraft]=useState<RpgBoss>(blank());
  const patch=(key:string,values:Partial<RpgBoss>)=>onChange(bosses.map(b=>b.boss_key===key?{...b,...values}:b));
  const add=()=>{
    const key=draft.boss_key.trim().toLowerCase();
    const lootValid=draft.reward_items.every(x=>items.some(i=>i.item_key===x.item_key&&i.active)&&Number.isSafeInteger(x.quantity)&&x.quantity>0);
    if(!/^[a-z0-9_]{2,80}$/.test(key)||!draft.name.trim()||bosses.some(b=>b.boss_key===key)||!Number.isSafeInteger(draft.required_level)||draft.required_level<1||!Number.isSafeInteger(draft.max_hp)||draft.max_hp<1||!Number.isSafeInteger(draft.attack_min)||draft.attack_min<0||!Number.isSafeInteger(draft.attack_max)||draft.attack_max<draft.attack_min||!Number.isSafeInteger(draft.energy_cost)||draft.energy_cost<0||!Number.isSafeInteger(draft.cooldown_seconds)||draft.cooldown_seconds<0||!Number.isSafeInteger(draft.reward_coins)||draft.reward_coins<0||!Number.isSafeInteger(draft.reward_xp)||draft.reward_xp<0||!lootValid)return;
    onChange([...bosses,{...draft,boss_key:key,name:draft.name.trim(),description:draft.description.trim()}]);
    setDraft(blank());
  };
  const numeric=(boss:RpgBoss,key:keyof RpgBoss,label:string,min:number,max:number)=> <label className="field-label">{label}<input type="number" min={min} max={max} value={Number(boss[key])} disabled={disabled} onChange={e=>patch(boss.boss_key,{[key]:Number(e.target.value)} as Partial<RpgBoss>)}/></label>;
  return <section className="content-card community-role-card levels-card">
    <div className="card-heading"><div><h3>{t.title}</h3><p>{t.desc}</p></div></div>
    <div className="economy-item-list">
      {bosses.map(b=><div className="economy-item-row" key={b.boss_key}>
        <div className="community-form-grid levels-fields">
          <label className="field-label">{t.key}<input value={b.boss_key} disabled/></label>
          <label className="field-label">{t.name}<input value={b.name} disabled={disabled} onChange={e=>patch(b.boss_key,{name:e.target.value})}/></label>
          <label className="field-label">{t.description}<input value={b.description} disabled={disabled} onChange={e=>patch(b.boss_key,{description:e.target.value})}/></label>
          {numeric(b,"required_level",t.level,1,10000)}
          {numeric(b,"max_hp",t.hp,1,10000000)}
          {numeric(b,"attack_min",t.attackMin,0,1000000)}
          {numeric(b,"attack_max",t.attackMax,0,1000000)}
          {numeric(b,"energy_cost",t.energy,0,1000)}
          {numeric(b,"cooldown_seconds",t.cooldown,0,604800)}
          {numeric(b,"reward_coins",t.coins,0,1000000000)}
          {numeric(b,"reward_xp",t.xp,0,1000000000)}
          <label className="field-label">{t.items}<input value={lootText(b.reward_items)} disabled={disabled} onChange={e=>patch(b.boss_key,{reward_items:parseLoot(e.target.value)})}/></label>
          <label className="field-label"><span><input type="checkbox" checked={b.active} disabled={disabled} onChange={e=>patch(b.boss_key,{active:e.target.checked})}/> {t.active}</span></label>
          <button type="button" className="secondary-button" disabled={disabled} onClick={()=>onChange(bosses.filter(x=>x.boss_key!==b.boss_key))}>{t.remove}</button>
        </div>
      </div>)}
    </div>
    <div className="community-form-grid levels-fields">
      <label className="field-label">{t.key}<input value={draft.boss_key} disabled={disabled} onChange={e=>setDraft(v=>({...v,boss_key:e.target.value}))}/></label>
      <label className="field-label">{t.name}<input value={draft.name} disabled={disabled} onChange={e=>setDraft(v=>({...v,name:e.target.value}))}/></label>
      <label className="field-label">{t.description}<input value={draft.description} disabled={disabled} onChange={e=>setDraft(v=>({...v,description:e.target.value}))}/></label>
      <label className="field-label">{t.level}<input type="number" min="1" value={draft.required_level} disabled={disabled} onChange={e=>setDraft(v=>({...v,required_level:Number(e.target.value)}))}/></label>
      <label className="field-label">{t.hp}<input type="number" min="1" value={draft.max_hp} disabled={disabled} onChange={e=>setDraft(v=>({...v,max_hp:Number(e.target.value)}))}/></label>
      <label className="field-label">{t.attackMin}<input type="number" min="0" value={draft.attack_min} disabled={disabled} onChange={e=>setDraft(v=>({...v,attack_min:Number(e.target.value)}))}/></label>
      <label className="field-label">{t.attackMax}<input type="number" min="0" value={draft.attack_max} disabled={disabled} onChange={e=>setDraft(v=>({...v,attack_max:Number(e.target.value)}))}/></label>
      <label className="field-label">{t.energy}<input type="number" min="0" value={draft.energy_cost} disabled={disabled} onChange={e=>setDraft(v=>({...v,energy_cost:Number(e.target.value)}))}/></label>
      <label className="field-label">{t.cooldown}<input type="number" min="0" value={draft.cooldown_seconds} disabled={disabled} onChange={e=>setDraft(v=>({...v,cooldown_seconds:Number(e.target.value)}))}/></label>
      <label className="field-label">{t.coins}<input type="number" min="0" value={draft.reward_coins} disabled={disabled} onChange={e=>setDraft(v=>({...v,reward_coins:Number(e.target.value)}))}/></label>
      <label className="field-label">{t.xp}<input type="number" min="0" value={draft.reward_xp} disabled={disabled} onChange={e=>setDraft(v=>({...v,reward_xp:Number(e.target.value)}))}/></label>
      <label className="field-label">{t.items}<input value={lootText(draft.reward_items)} disabled={disabled} onChange={e=>setDraft(v=>({...v,reward_items:parseLoot(e.target.value)}))}/></label>
    </div>
    <p className="soft-status">{t.hint}</p>
    <button type="button" className="secondary-button" disabled={disabled} onClick={add}>{t.add}</button>
  </section>;
}
