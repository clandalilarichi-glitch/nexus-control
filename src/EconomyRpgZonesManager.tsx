import { useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

export type RpgZone = {
  location_key: string;
  name: string;
  description: string;
  activity_type: "fishing" | "mining" | "exploration" | "woodcutting" | "hunting";
  required_level: number;
  energy_cost: number;
  cooldown_seconds: number;
  active: boolean;
  prerequisite_location_key: string;
  required_tool_key: string;
};

export const defaultRpgZones: RpgZone[] = [
  {location_key:"riverbank",name:"Ribera tranquila",description:"Una zona segura para comenzar a pescar.",activity_type:"fishing",required_level:1,energy_cost:5,cooldown_seconds:300,active:true,prerequisite_location_key:"",required_tool_key:""},
  {location_key:"silver_lake",name:"Lago plateado",description:"Aguas profundas con capturas poco comunes.",activity_type:"fishing",required_level:5,energy_cost:10,cooldown_seconds:420,active:true,prerequisite_location_key:"riverbank",required_tool_key:"tool_wooden_rod"},
  {location_key:"moonlit_coast",name:"Costa iluminada",description:"Una costa misteriosa con hallazgos excepcionales.",activity_type:"fishing",required_level:10,energy_cost:15,cooldown_seconds:600,active:true,prerequisite_location_key:"silver_lake",required_tool_key:"tool_wooden_rod"},
  {location_key:"copper_mine",name:"Mina de cobre",description:"Galerías superficiales con minerales básicos.",activity_type:"mining",required_level:1,energy_cost:5,cooldown_seconds:300,active:true,prerequisite_location_key:"",required_tool_key:""},
  {location_key:"deep_iron_mine",name:"Mina de hierro profunda",description:"Galerías exigentes con vetas de hierro.",activity_type:"mining",required_level:5,energy_cost:10,cooldown_seconds:420,active:true,prerequisite_location_key:"copper_mine",required_tool_key:"tool_wooden_pickaxe"},
  {location_key:"obsidian_depths",name:"Profundidades de obsidiana",description:"Una zona peligrosa con minerales raros.",activity_type:"mining",required_level:10,energy_cost:15,cooldown_seconds:600,active:true,prerequisite_location_key:"deep_iron_mine",required_tool_key:"tool_wooden_pickaxe"},
  {location_key:"whispering_forest",name:"Bosque susurrante",description:"Un bosque para las primeras expediciones.",activity_type:"exploration",required_level:1,energy_cost:5,cooldown_seconds:300,active:true,prerequisite_location_key:"",required_tool_key:""},
  {location_key:"ancient_ruins",name:"Ruinas antiguas",description:"Restos de una civilización olvidada.",activity_type:"exploration",required_level:5,energy_cost:10,cooldown_seconds:420,active:true,prerequisite_location_key:"whispering_forest",required_tool_key:""},
  {location_key:"dragon_vale",name:"Valle del dragón",description:"Un valle remoto con tesoros extraordinarios.",activity_type:"exploration",required_level:10,energy_cost:15,cooldown_seconds:600,active:true,prerequisite_location_key:"ancient_ruins",required_tool_key:""},
  {location_key:"forest_grove",name:"Arboleda",description:"Una zona tranquila para obtener madera.",activity_type:"woodcutting",required_level:1,energy_cost:5,cooldown_seconds:360,active:true,prerequisite_location_key:"",required_tool_key:""},
  {location_key:"redwood_grove",name:"Arboleda de secuoyas",description:"Árboles resistentes que requieren herramientas.",activity_type:"woodcutting",required_level:5,energy_cost:10,cooldown_seconds:480,active:true,prerequisite_location_key:"forest_grove",required_tool_key:"tool_wooden_axe"},
  {location_key:"worldtree_sanctuary",name:"Santuario del árbol mundo",description:"La zona forestal más rara y exigente.",activity_type:"woodcutting",required_level:10,energy_cost:15,cooldown_seconds:660,active:true,prerequisite_location_key:"redwood_grove",required_tool_key:"tool_wooden_axe"},
  {location_key:"starter_hunting_grounds",name:"Pradera de caza",description:"Una pradera segura donde rastrear pequeñas criaturas.",activity_type:"hunting",required_level:1,energy_cost:10,cooldown_seconds:900,active:true,prerequisite_location_key:"",required_tool_key:""}
];

const translations: Record<NexusLanguage, Record<string,string>> = {
  es:{title:"Gestor de zonas RPG",desc:"Edita el catálogo global de zonas compartido por todos los servidores NEXUS BOT. Los desbloqueos y el progreso de cada jugador también son globales.",key:"Clave",name:"Nombre",description:"Descripción",activity:"Actividad",level:"Nivel requerido",energy:"Energía",cooldown:"Cooldown (seg.)",prerequisite:"Zona previa (clave)",tool:"Herramienta obligatoria (clave)",active:"Zona activa",add:"Añadir zona",remove:"Eliminar",fishing:"Pesca",mining:"Minería",exploration:"Exploración",woodcutting:"Tala",hunting:"Cacería",hint:"Las claves deben ser únicas y usar letras minúsculas, números o guion bajo."},
  en:{title:"RPG zone manager",desc:"Edit the global zone catalogue shared by all NEXUS BOT servers. Each player's unlocks and progress are global too.",key:"Key",name:"Name",description:"Description",activity:"Activity",level:"Required level",energy:"Energy",cooldown:"Cooldown (sec.)",prerequisite:"Prerequisite zone key",tool:"Required tool key",active:"Zone active",add:"Add zone",remove:"Remove",fishing:"Fishing",mining:"Mining",exploration:"Exploration",woodcutting:"Woodcutting",hunting:"Hunting",hint:"Keys must be unique and use lowercase letters, numbers or underscores."},
  fr:{title:"Gestionnaire des zones RPG",desc:"Modifiez le catalogue global des zones partagé par tous les serveurs NEXUS BOT. La progression et les déblocages restent globaux.",key:"Clé",name:"Nom",description:"Description",activity:"Activité",level:"Niveau requis",energy:"Énergie",cooldown:"Délai (sec.)",prerequisite:"Clé de la zone précédente",tool:"Clé de l'outil requis",active:"Zone active",add:"Ajouter une zone",remove:"Supprimer",fishing:"Pêche",mining:"Minage",exploration:"Exploration",woodcutting:"Bûcheronnage",hunting:"Chasse",hint:"Les clés doivent être uniques et utiliser des minuscules, chiffres ou tirets bas."},
  de:{title:"RPG-Zonenverwaltung",desc:"Bearbeite den globalen Zonenkatalog für alle NEXUS BOT-Server. Fortschritt und Freischaltungen bleiben global.",key:"Schlüssel",name:"Name",description:"Beschreibung",activity:"Aktivität",level:"Erforderliches Level",energy:"Energie",cooldown:"Cooldown (Sek.)",prerequisite:"Vorausgesetzter Zonenschlüssel",tool:"Erforderlicher Werkzeugschlüssel",active:"Zone aktiv",add:"Zone hinzufügen",remove:"Entfernen",fishing:"Angeln",mining:"Bergbau",exploration:"Erkundung",woodcutting:"Holzfällen",hunting:"Jagd",hint:"Schlüssel müssen eindeutig sein und Kleinbuchstaben, Zahlen oder Unterstriche verwenden."},
  it:{title:"Gestore zone RPG",desc:"Modifica il catalogo globale delle zone condiviso da tutti i server NEXUS BOT. Progressi e sblocchi restano globali.",key:"Chiave",name:"Nome",description:"Descrizione",activity:"Attività",level:"Livello richiesto",energy:"Energia",cooldown:"Cooldown (sec.)",prerequisite:"Chiave zona precedente",tool:"Chiave strumento richiesto",active:"Zona attiva",add:"Aggiungi zona",remove:"Rimuovi",fishing:"Pesca",mining:"Estrazione",exploration:"Esplorazione",woodcutting:"Taglio legna",hunting:"Caccia",hint:"Le chiavi devono essere uniche e usare lettere minuscole, numeri o underscore."},
  pt:{title:"Gestor de zonas RPG",desc:"Edita o catálogo global de zonas partilhado por todos os servidores NEXUS BOT. O progresso e os desbloqueios continuam globais.",key:"Chave",name:"Nome",description:"Descrição",activity:"Atividade",level:"Nível necessário",energy:"Energia",cooldown:"Cooldown (seg.)",prerequisite:"Chave da zona anterior",tool:"Chave da ferramenta obrigatória",active:"Zona ativa",add:"Adicionar zona",remove:"Remover",fishing:"Pesca",mining:"Mineração",exploration:"Exploração",woodcutting:"Corte de madeira",hunting:"Caça",hint:"As chaves devem ser únicas e usar letras minúsculas, números ou underscore."}
};

type Props = { language: NexusLanguage; zones: RpgZone[]; onChange: (zones: RpgZone[]) => void; disabled?: boolean };
export default function EconomyRpgZonesManager({ language, zones, onChange, disabled=false }: Props) {
  const t = translations[language] || translations.es;
  const [draft,setDraft] = useState<RpgZone>({location_key:"",name:"",description:"",activity_type:"fishing",required_level:1,energy_cost:5,cooldown_seconds:300,active:true,prerequisite_location_key:"",required_tool_key:""});
  const update = (key:string,value:unknown) => onChange(zones.map(zone=>zone.location_key===key?{...zone,...value as object}:zone));
  const add = () => {
    const key=draft.location_key.trim().toLowerCase();
    if(!/^[a-z0-9_]{2,80}$/.test(key)||!draft.name.trim()||zones.some(zone=>zone.location_key===key)||!Number.isSafeInteger(draft.required_level)||draft.required_level<1||!Number.isSafeInteger(draft.energy_cost)||draft.energy_cost<0||!Number.isSafeInteger(draft.cooldown_seconds)||draft.cooldown_seconds<0) return;
    onChange([...zones,{...draft,location_key:key,name:draft.name.trim(),description:draft.description.trim(),prerequisite_location_key:draft.prerequisite_location_key.trim(),required_tool_key:draft.required_tool_key.trim()}]);
    setDraft({location_key:"",name:"",description:"",activity_type:"fishing",required_level:1,energy_cost:5,cooldown_seconds:300,active:true,prerequisite_location_key:"",required_tool_key:""});
  };
  return <section className="content-card community-role-card levels-card">
    <div className="card-heading"><div><h3>{t.title}</h3><p>{t.desc}</p></div></div>
    <div className="economy-item-list">
      {zones.map(zone=><div className="economy-item-row" key={zone.location_key}>
        <div className="community-form-grid levels-fields">
          <label className="field-label">{t.key}<input value={zone.location_key} disabled/></label>
          <label className="field-label">{t.name}<input value={zone.name} disabled={disabled} onChange={e=>update(zone.location_key,{name:e.target.value})}/></label>
          <label className="field-label">{t.description}<input value={zone.description} disabled={disabled} onChange={e=>update(zone.location_key,{description:e.target.value})}/></label>
          <label className="field-label">{t.activity}<select value={zone.activity_type} disabled={disabled} onChange={e=>update(zone.location_key,{activity_type:e.target.value as RpgZone["activity_type"]})}>{(["fishing","mining","exploration","woodcutting","hunting"] as const).map(v=><option key={v} value={v}>{t[v]}</option>)}</select></label>
          <label className="field-label">{t.level}<input type="number" min="1" max="10000" value={zone.required_level} disabled={disabled} onChange={e=>update(zone.location_key,{required_level:Number(e.target.value)})}/></label>
          <label className="field-label">{t.energy}<input type="number" min="0" max="1000" value={zone.energy_cost} disabled={disabled} onChange={e=>update(zone.location_key,{energy_cost:Number(e.target.value)})}/></label>
          <label className="field-label">{t.cooldown}<input type="number" min="0" max="86400" value={zone.cooldown_seconds} disabled={disabled} onChange={e=>update(zone.location_key,{cooldown_seconds:Number(e.target.value)})}/></label>
          <label className="field-label">{t.prerequisite}<input value={zone.prerequisite_location_key} disabled={disabled} onChange={e=>update(zone.location_key,{prerequisite_location_key:e.target.value})}/></label>
          <label className="field-label">{t.tool}<input value={zone.required_tool_key} disabled={disabled} onChange={e=>update(zone.location_key,{required_tool_key:e.target.value})}/></label>
          <label className="field-label"><span><input type="checkbox" checked={zone.active} disabled={disabled} onChange={e=>update(zone.location_key,{active:e.target.checked})}/> {t.active}</span></label>
          <button type="button" className="secondary-button" disabled={disabled} onClick={()=>onChange(zones.filter(item=>item.location_key!==zone.location_key))}>{t.remove}</button>
        </div>
      </div>)}
    </div>
    <div className="community-form-grid levels-fields">
      <label className="field-label">{t.key}<input value={draft.location_key} disabled={disabled} onChange={e=>setDraft(v=>({...v,location_key:e.target.value}))}/></label>
      <label className="field-label">{t.name}<input value={draft.name} disabled={disabled} onChange={e=>setDraft(v=>({...v,name:e.target.value}))}/></label>
      <label className="field-label">{t.description}<input value={draft.description} disabled={disabled} onChange={e=>setDraft(v=>({...v,description:e.target.value}))}/></label>
      <label className="field-label">{t.activity}<select value={draft.activity_type} disabled={disabled} onChange={e=>setDraft(v=>({...v,activity_type:e.target.value as RpgZone["activity_type"]}))}>{(["fishing","mining","exploration","woodcutting"] as const).map(v=><option key={v} value={v}>{t[v]}</option>)}</select></label>
      <label className="field-label">{t.level}<input type="number" min="1" value={draft.required_level} disabled={disabled} onChange={e=>setDraft(v=>({...v,required_level:Number(e.target.value)}))}/></label>
      <label className="field-label">{t.energy}<input type="number" min="0" value={draft.energy_cost} disabled={disabled} onChange={e=>setDraft(v=>({...v,energy_cost:Number(e.target.value)}))}/></label>
      <label className="field-label">{t.cooldown}<input type="number" min="0" value={draft.cooldown_seconds} disabled={disabled} onChange={e=>setDraft(v=>({...v,cooldown_seconds:Number(e.target.value)}))}/></label>
      <label className="field-label">{t.prerequisite}<input value={draft.prerequisite_location_key} disabled={disabled} onChange={e=>setDraft(v=>({...v,prerequisite_location_key:e.target.value}))}/></label>
      <label className="field-label">{t.tool}<input value={draft.required_tool_key} disabled={disabled} onChange={e=>setDraft(v=>({...v,required_tool_key:e.target.value}))}/></label>
    </div>
    <p className="soft-status">{t.hint}</p>
    <button type="button" className="secondary-button" disabled={disabled} onClick={add}>{t.add}</button>
  </section>;
}
