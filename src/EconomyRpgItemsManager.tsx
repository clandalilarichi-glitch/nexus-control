import { useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

export type RpgItem = { item_key:string; name:string; description:string; item_type:string; rarity:string; stackable:boolean; max_stack:number; base_value:number; sellable:boolean; tradable:boolean; active:boolean; metadata:Record<string,unknown> };
const types=["material","fish","ore","wood","tool","bait","consumable","egg","pet","recipe","treasure","furniture","collectible","other"];
const rarities=["common","uncommon","rare","epic","legendary","mythic"];
const item=(item_key:string,name:string,description:string,item_type:string,rarity:string,base_value:number,extra:Partial<RpgItem>={}):RpgItem=>({item_key,name,description,item_type,rarity,base_value,stackable:true,max_stack:999,sellable:true,tradable:true,active:true,metadata:{},...extra});
export const defaultRpgItems:RpgItem[]=[
item("fish_sardine","Sardina","Un pez pequeño y común del río.","fish","common",8),
item("fish_trout","Trucha","Una captura ágil y apreciada.","fish","uncommon",22),
item("fish_golden","Pez dorado","Una captura brillante y poco frecuente.","fish","rare",90),
item("bait_worm","Gusano","Cebo sencillo para pescar.","bait","common",2),
item("ore_copper","Mineral de cobre","Un mineral común extraído de las vetas superficiales.","ore","common",12),
item("ore_iron","Mineral de hierro","Metal resistente encontrado en galerías profundas.","ore","uncommon",28),
item("ore_crystal","Cristal azul","Un cristal poco frecuente con brillo propio.","ore","rare",100),
item("explore_herb","Hierba silvestre","Una planta útil encontrada durante expediciones.","material","common",7),
item("explore_relic","Fragmento de reliquia","Un fragmento antiguo de origen desconocido.","treasure","uncommon",45),
item("explore_amulet","Amuleto antiguo","Un hallazgo excepcional de una expedición.","treasure","epic",180),
item("wood_oak","Madera de roble","Madera resistente obtenida de robles de la arboleda.","wood","common",14),
item("wood_pine","Madera de pino","Madera ligera y aromática.","wood","uncommon",24),
item("wood_ancient","Madera ancestral","Una madera muy rara de árboles centenarios.","wood","rare",110),
item("fish_silver_carp","Carpa plateada","Un pez resistente de aguas profundas.","fish","uncommon",38),
item("fish_moon_eel","Anguila lunar","Una captura extraña que brilla bajo la luna.","fish","epic",165),
item("fish_abyssal","Pez abisal","Una especie extraordinariamente difícil de encontrar.","fish","legendary",420),
item("ore_silver","Mineral de plata","Una veta de plata hallada en galerías profundas.","ore","uncommon",52),
item("ore_gold","Pepita de oro","Un metal valioso poco frecuente.","ore","rare",145),
item("ore_obsidian","Obsidiana","Una roca volcánica muy resistente.","ore","epic",210),
item("ore_mithril","Fragmento de mitril","Un metal legendario de enorme pureza.","ore","legendary",520),
item("explore_fossil","Fósil antiguo","Un fósil parcialmente conservado.","treasure","uncommon",58),
item("explore_compass","Brújula olvidada","Una brújula antigua que aún conserva su magia.","collectible","rare",155),
item("explore_dragon_scale","Escama de dragón","Una escama extraordinaria de una criatura misteriosa.","treasure","legendary",560),
item("wood_ebony","Madera de ébano","Una madera oscura, densa y muy resistente.","wood","uncommon",48),
item("wood_redwood","Madera roja","Madera de árboles gigantes de gran calidad.","wood","rare",135),
item("wood_worldtree","Madera del árbol mundo","Una madera mítica casi imposible de obtener.","wood","legendary",500),
item("tool_wooden_rod","Caña de pesca sencilla","Una caña básica fabricada en el taller.","tool","common",45,{stackable:false,max_stack:1,metadata:{max_durability:30,tool_category:"fishing"}}),
item("tool_wooden_pickaxe","Pico de madera reforzado","Un pico artesanal para trabajos mineros básicos.","tool","common",65,{stackable:false,max_stack:1,metadata:{max_durability:35,tool_category:"mining"}}),
item("tool_wooden_axe","Hacha de madera reforzada","Un hacha artesanal para trabajos de tala.","tool","common",55,{stackable:false,max_stack:1,metadata:{max_durability:35,tool_category:"woodcutting"}}),
item("egg_mysterious","Huevo misterioso","Un huevo que puede incubar una mascota de distintas rarezas.","egg","rare",500,{stackable:false,max_stack:1,sellable:false,tradable:false,metadata:{hatch_minutes:30}}),
item("pet_food","Comida para mascotas","Alimento nutritivo para cuidar a tus compañeros.","consumable","common",15,{max_stack:99,metadata:{pet_food:true}})
];

const tr:Record<NexusLanguage,Record<string,string>>={
es:{title:"Objetos e inventario RPG",desc:"Catálogo global de materiales, capturas, minerales, maderas, herramientas, consumibles, huevos y tesoros. No es la tienda /shop: define los objetos reales del inventario compartido.",key:"Clave",name:"Nombre",description:"Descripción",type:"Tipo",rarity:"Rareza",value:"Valor base",stack:"Apilable",max:"Máximo por pila",sell:"Vendible",trade:"Intercambiable",active:"Activo",add:"Añadir objeto",remove:"Eliminar",hint:"Las claves son únicas. Las herramientas no apilables crean instancias con durabilidad.",invalid:"Revisa la clave, nombre y valores numéricos; la clave debe ser única.",common:"Común",uncommon:"Poco común",rare:"Raro",epic:"Épico",legendary:"Legendario",mythic:"Mítico"},
en:{title:"RPG items and inventory",desc:"Global catalogue of materials, catches, ores, woods, tools, consumables, eggs and treasures. This is not the /shop: it defines actual items in the shared inventory.",key:"Key",name:"Name",description:"Description",type:"Type",rarity:"Rarity",value:"Base value",stack:"Stackable",max:"Max stack",sell:"Sellable",trade:"Tradable",active:"Active",add:"Add item",remove:"Remove",hint:"Keys must be unique. Non-stackable tools create durability-tracked instances.",invalid:"Check the key, name and numeric values; the key must be unique.",common:"Common",uncommon:"Uncommon",rare:"Rare",epic:"Epic",legendary:"Legendary",mythic:"Mythic"},
fr:{title:"Objets et inventaire RPG",desc:"Catalogue global des matériaux, prises, minerais, bois, outils, consommables, œufs et trésors. Ce n'est pas la boutique /shop : il définit les vrais objets de l'inventaire partagé.",key:"Clé",name:"Nom",description:"Description",type:"Type",rarity:"Rareté",value:"Valeur de base",stack:"Empilable",max:"Pile maximale",sell:"Vendable",trade:"Échangeable",active:"Actif",add:"Ajouter",remove:"Supprimer",hint:"Les clés sont uniques. Les outils non empilables créent des instances avec durabilité.",invalid:"Vérifiez la clé, le nom et les nombres ; la clé doit être unique.",common:"Commun",uncommon:"Peu commun",rare:"Rare",epic:"Épique",legendary:"Légendaire",mythic:"Mythique"},
de:{title:"RPG-Gegenstände und Inventar",desc:"Globaler Katalog für Materialien, Fänge, Erze, Holz, Werkzeuge, Verbrauchsgüter, Eier und Schätze. Nicht der /shop: Hier werden echte Gegenstände des gemeinsamen Inventars definiert.",key:"Schlüssel",name:"Name",description:"Beschreibung",type:"Typ",rarity:"Seltenheit",value:"Grundwert",stack:"Stapelbar",max:"Maximaler Stapel",sell:"Verkäuflich",trade:"Handelbar",active:"Aktiv",add:"Hinzufügen",remove:"Entfernen",hint:"Schlüssel müssen eindeutig sein. Nicht stapelbare Werkzeuge erhalten Haltbarkeits-Instanzen.",invalid:"Schlüssel, Name und Zahlen prüfen; der Schlüssel muss eindeutig sein.",common:"Gewöhnlich",uncommon:"Ungewöhnlich",rare:"Selten",epic:"Episch",legendary:"Legendär",mythic:"Mythisch"},
it:{title:"Oggetti e inventario RPG",desc:"Catalogo globale di materiali, catture, minerali, legni, strumenti, consumabili, uova e tesori. Non è il negozio /shop: definisce gli oggetti reali dell'inventario condiviso.",key:"Chiave",name:"Nome",description:"Descrizione",type:"Tipo",rarity:"Rarità",value:"Valore base",stack:"Impilabile",max:"Pila massima",sell:"Vendibile",trade:"Scambiabile",active:"Attivo",add:"Aggiungi oggetto",remove:"Rimuovi",hint:"Le chiavi devono essere uniche. Gli strumenti non impilabili creano istanze con durabilità.",invalid:"Controlla chiave, nome e numeri; la chiave deve essere unica.",common:"Comune",uncommon:"Non comune",rare:"Raro",epic:"Epico",legendary:"Leggendario",mythic:"Mitico"},
pt:{title:"Objetos e inventário RPG",desc:"Catálogo global de materiais, capturas, minérios, madeiras, ferramentas, consumíveis, ovos e tesouros. Não é a loja /shop: define os objetos reais do inventário partilhado.",key:"Chave",name:"Nome",description:"Descrição",type:"Tipo",rarity:"Raridade",value:"Valor base",stack:"Empilhável",max:"Pilha máxima",sell:"Vendável",trade:"Trocável",active:"Ativo",add:"Adicionar objeto",remove:"Remover",hint:"As chaves são únicas. Ferramentas não empilháveis criam instâncias com durabilidade.",invalid:"Verifica a chave, o nome e os números; a chave deve ser única.",common:"Comum",uncommon:"Incomum",rare:"Raro",epic:"Épico",legendary:"Lendário",mythic:"Mítico"}
};
type Props={language:NexusLanguage;items:RpgItem[];onChange:(items:RpgItem[])=>void;disabled?:boolean};
const blank=():RpgItem=>item("","","","material","common",0);
export default function EconomyRpgItemsManager({language,items,onChange,disabled=false}:Props){
 const t=tr[language]||tr.es; const [draft,setDraft]=useState<RpgItem>(blank());
 const update=(key:string,patch:Partial<RpgItem>)=>onChange(items.map(x=>x.item_key===key?{...x,...patch}:x));
 const add=()=>{const key=draft.item_key.trim().toLowerCase();if(!/^[a-z0-9_]{2,80}$/.test(key)||!draft.name.trim()||items.some(x=>x.item_key===key)||!Number.isSafeInteger(draft.base_value)||draft.base_value<0||!Number.isSafeInteger(draft.max_stack)||draft.max_stack<1)return;onChange([...items,{...draft,item_key:key,name:draft.name.trim(),description:draft.description.trim()}]);setDraft(blank());};
 const editor=(x:RpgItem,isNew=false)=><div className="community-form-grid levels-fields">
  <label className="field-label">{t.key}<input value={x.item_key} disabled={!isNew||disabled} onChange={e=>setDraft(v=>({...v,item_key:e.target.value}))}/></label>
  <label className="field-label">{t.name}<input value={x.name} disabled={!isNew&&disabled} onChange={e=>isNew?setDraft(v=>({...v,name:e.target.value})):update(x.item_key,{name:e.target.value})}/></label>
  <label className="field-label">{t.description}<input value={x.description} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,description:e.target.value})):update(x.item_key,{description:e.target.value})}/></label>
  <label className="field-label">{t.type}<select value={x.item_type} disabled={disabled} onChange={e=>{const value=e.target.value;if(isNew)setDraft(v=>({...v,item_type:value,metadata:value==="tool"?{...v.metadata,max_durability:Number(v.metadata.max_durability||30),tool_category:String(v.metadata.tool_category||"fishing")}:v.metadata}));else update(x.item_key,{item_type:value,metadata:value==="tool"?{...x.metadata,max_durability:Number(x.metadata.max_durability||30),tool_category:String(x.metadata.tool_category||"fishing")}:x.metadata});}}>{types.map(v=><option key={v}>{v}</option>)}</select></label>
  <label className="field-label">{t.rarity}<select value={x.rarity} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,rarity:e.target.value})):update(x.item_key,{rarity:e.target.value})}>{rarities.map(v=><option key={v} value={v}>{t[v]||v}</option>)}</select></label>
  <label className="field-label">{t.value}<input type="number" min="0" max="1000000000" value={x.base_value} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,base_value:Number(e.target.value)})):update(x.item_key,{base_value:Number(e.target.value)})}/></label>
  <label className="field-label"><span><input type="checkbox" checked={x.stackable} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,stackable:e.target.checked,max_stack:e.target.checked?999:1})):update(x.item_key,{stackable:e.target.checked,max_stack:e.target.checked?999:1})}/> {t.stack}</span></label>
  <label className="field-label">{t.max}<input type="number" min="1" max="1000000" value={x.max_stack} disabled={disabled||!x.stackable} onChange={e=>isNew?setDraft(v=>({...v,max_stack:Number(e.target.value)})):update(x.item_key,{max_stack:Number(e.target.value)})}/></label>
  {x.item_type==="tool"&&<><label className="field-label">Durabilidad máxima<input type="number" min="1" max="10000" value={Number(x.metadata.max_durability||30)} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,metadata:{...v.metadata,max_durability:Number(e.target.value)}})):update(x.item_key,{metadata:{...x.metadata,max_durability:Number(e.target.value)}})}/></label><label className="field-label">Tipo de herramienta<select value={String(x.metadata.tool_category||"fishing")} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,metadata:{...v.metadata,tool_category:e.target.value}})):update(x.item_key,{metadata:{...x.metadata,tool_category:e.target.value}})}><option value="fishing">Pesca</option><option value="mining">Minería</option><option value="woodcutting">Tala</option></select></label></>}
  <label className="field-label"><span><input type="checkbox" checked={x.sellable} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,sellable:e.target.checked})):update(x.item_key,{sellable:e.target.checked})}/> {t.sell}</span></label>
  <label className="field-label"><span><input type="checkbox" checked={x.tradable} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,tradable:e.target.checked})):update(x.item_key,{tradable:e.target.checked})}/> {t.trade}</span></label>
  <label className="field-label"><span><input type="checkbox" checked={x.active} disabled={disabled} onChange={e=>isNew?setDraft(v=>({...v,active:e.target.checked})):update(x.item_key,{active:e.target.checked})}/> {t.active}</span></label>
 </div>;
 return <section className="content-card community-role-card levels-card"><div className="card-heading"><div><h3>{t.title}</h3><p>{t.desc}</p></div></div>
 <div className="economy-item-list">{items.map(x=><div className="economy-item-row" key={x.item_key}><div><strong>{x.name}</strong><small>{x.item_key} · {x.item_type} · {x.rarity} · {x.base_value} 🪙</small></div>{editor(x)}<button type="button" className="secondary-button" disabled={disabled} onClick={()=>onChange(items.filter(v=>v.item_key!==x.item_key))}>{t.remove}</button></div>)}</div>
 {editor(draft,true)}<p className="soft-status">{t.hint}</p><button type="button" className="secondary-button" disabled={disabled} onClick={add}>{t.add}</button>
 </section>;
}
