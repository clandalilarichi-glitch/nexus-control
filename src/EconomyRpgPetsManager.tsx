import { useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
export type RpgPetSpecies={species_key:string;name:string;rarity:string;hatch_seconds:number;weight:number;emoji:string;active:boolean};
const species=(species_key:string,name:string,rarity:string,weight:number,emoji:string):RpgPetSpecies=>({species_key,name,rarity,hatch_seconds:1800,weight,emoji,active:true});
export const defaultRpgPets:RpgPetSpecies[]=[
 species("pet_fox","Zorrito","common",55,"🦊"),
 species("pet_owl","Búho","uncommon",27,"🦉"),
 species("pet_wolf","Lobo lunar","rare",13,"🐺"),
 species("pet_dragon","Dragón celestial","epic",4,"🐉"),
 species("pet_phoenix","Fénix","legendary",1,"🔥")
];
const rarities=["common","uncommon","rare","epic","legendary","mythic"];
const tr:Record<NexusLanguage,Record<string,string>>={
es:{title:"Mascotas, huevos e incubación",desc:"Catálogo global de especies. Define rareza, probabilidad relativa, tiempo de incubación y disponibilidad. Las colecciones y mascotas de cada jugador siguen siendo globales.",key:"Clave",name:"Nombre",rarity:"Rareza",weight:"Peso de aparición",hatch:"Incubación (seg.)",emoji:"Emoji",active:"Disponible",add:"Añadir especie",remove:"Eliminar",hint:"Los pesos son relativos: cuanto mayor sea el peso, más probable será la especie. El catálogo debe conservar al menos una especie activa.",invalid:"Revisa la clave, nombre, rareza, peso e incubación."},
en:{title:"Pets, eggs and hatching",desc:"Global species catalogue. Set rarity, relative drop weight, incubation time and availability. Player collections and pets remain global.",key:"Key",name:"Name",rarity:"Rarity",weight:"Spawn weight",hatch:"Hatching (sec.)",emoji:"Emoji",active:"Available",add:"Add species",remove:"Delete",hint:"Weights are relative: higher weight means a higher chance. Keep at least one species active.",invalid:"Check the key, name, rarity, weight and hatch time."},
fr:{title:"Animaux, œufs et incubation",desc:"Catalogue mondial des espèces : rareté, poids relatif, durée d'incubation et disponibilité. Les collections des joueurs restent globales.",key:"Clé",name:"Nom",rarity:"Rareté",weight:"Poids d'apparition",hatch:"Incubation (sec.)",emoji:"Emoji",active:"Disponible",add:"Ajouter",remove:"Supprimer",hint:"Les poids sont relatifs. Gardez au moins une espèce active.",invalid:"Vérifiez la clé, le nom, la rareté, le poids et la durée."},
de:{title:"Haustiere, Eier und Brutzeit",desc:"Globaler Artenkatalog mit Seltenheit, relativem Gewicht, Brutzeit und Verfügbarkeit. Spielersammlungen bleiben global.",key:"Schlüssel",name:"Name",rarity:"Seltenheit",weight:"Erscheinungsgewicht",hatch:"Brutzeit (Sek.)",emoji:"Emoji",active:"Verfügbar",add:"Art hinzufügen",remove:"Löschen",hint:"Gewichte sind relativ. Mindestens eine Art muss aktiv bleiben.",invalid:"Schlüssel, Name, Seltenheit, Gewicht und Brutzeit prüfen."},
it:{title:"Animali, uova e incubazione",desc:"Catalogo globale delle specie con rarità, peso relativo, tempo di incubazione e disponibilità. Le collezioni restano globali.",key:"Chiave",name:"Nome",rarity:"Rarità",weight:"Peso di comparsa",hatch:"Incubazione (sec.)",emoji:"Emoji",active:"Disponibile",add:"Aggiungi specie",remove:"Elimina",hint:"I pesi sono relativi. Mantieni almeno una specie attiva.",invalid:"Controlla chiave, nome, rarità, peso e incubazione."},
pt:{title:"Mascotes, ovos e incubação",desc:"Catálogo global de espécies com raridade, peso relativo, tempo de incubação e disponibilidade. As coleções permanecem globais.",key:"Chave",name:"Nome",rarity:"Raridade",weight:"Peso de aparição",hatch:"Incubação (seg.)",emoji:"Emoji",active:"Disponível",add:"Adicionar espécie",remove:"Eliminar",hint:"Os pesos são relativos. Mantém pelo menos uma espécie ativa.",invalid:"Verifica chave, nome, raridade, peso e incubação."}
};
type Props={language:NexusLanguage;species:RpgPetSpecies[];onChange:(species:RpgPetSpecies[])=>void;disabled?:boolean};
const blank=():RpgPetSpecies=>species("","","common",1,"🐾");
export default function EconomyRpgPetsManager({language,species:rows,onChange,disabled=false}:Props){
 const t=tr[language]||tr.es;const [draft,setDraft]=useState<RpgPetSpecies>(blank());
 const update=(key:string,patch:Partial<RpgPetSpecies>)=>onChange(rows.map(x=>x.species_key===key?{...x,...patch}:x));
 const editor=(x:RpgPetSpecies,isNew=false)=><div className="community-form-grid levels-fields">
  <label className="field-label">{t.key}<input value={x.species_key} disabled={!isNew||disabled} onChange={e=>setDraft(v=>({...v,species_key:e.target.value.toLowerCase()}))}/></label>
  <label className="field-label">{t.name}<input value={x.name} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,name:e.target.value})):update(x.species_key,{name:e.target.value})}/></label>
  <label className="field-label">{t.rarity}<select value={x.rarity} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,rarity:e.target.value})):update(x.species_key,{rarity:e.target.value})}>{rarities.map(v=><option key={v} value={v}>{v}</option>)}</select></label>
  <label className="field-label">{t.weight}<input type="number" min="0" max="1000000" value={x.weight} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,weight:Number(e.target.value)})):update(x.species_key,{weight:Number(e.target.value)})}/></label>
  <label className="field-label">{t.hatch}<input type="number" min="0" max="2592000" value={x.hatch_seconds} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,hatch_seconds:Number(e.target.value)})):update(x.species_key,{hatch_seconds:Number(e.target.value)})}/></label>
  <label className="field-label">{t.emoji}<input value={x.emoji} disabled={disabled} maxLength={12} onChange={e=>isNew?setDraft(v=>({...v,emoji:e.target.value})):update(x.species_key,{emoji:e.target.value})}/></label>
  <label className="field-label"><span><input type="checkbox" checked={x.active} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,active:e.target.checked})):update(x.species_key,{active:e.target.checked})}/> {t.active}</span></label>
 </div>;
 const add=()=>{const key=draft.species_key.trim();if(!/^[a-z0-9_]{2,80}$/.test(key)||rows.some(x=>x.species_key===key)||!draft.name.trim()||draft.name.length>120||!rarities.includes(draft.rarity)||!Number.isSafeInteger(draft.weight)||draft.weight<0||draft.weight>1000000||!Number.isSafeInteger(draft.hatch_seconds)||draft.hatch_seconds<0||draft.hatch_seconds>2592000||!draft.emoji.trim()||draft.emoji.length>12)return;onChange([...rows,{...draft,species_key:key,name:draft.name.trim()}]);setDraft(blank());};
 return <section className="content-card community-role-card levels-card"><div className="card-heading"><div><h3>{t.title}</h3><p>{t.desc}</p></div></div>
 {rows.map(x=><div className="economy-item-row" key={x.species_key}><div><strong>{x.emoji} {x.name}</strong><small>{x.species_key} · {x.rarity} · peso {x.weight}</small></div>{editor(x)}<button type="button" className="secondary-button" disabled={disabled||rows.filter(v=>v.active).length<=1&&x.active} onClick={()=>onChange(rows.filter(v=>v.species_key!==x.species_key))}>{t.remove}</button></div>)}
 {editor(draft,true)}<p className="soft-status">{t.hint}</p><button type="button" className="secondary-button" disabled={disabled} onClick={add}>{t.add}</button>
 </section>;
}
