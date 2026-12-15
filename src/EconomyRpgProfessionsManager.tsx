import { useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

export type RpgProfession = {
  profession_key: string;
  name: string;
  description: string;
  emoji: string;
  required_level: number;
  max_level: number;
  base_reward: number;
  xp_per_shift: number;
  cooldown_seconds: number;
  shift_duration_minutes: number;
  streak_bonus_percent: number;
  promotion_every_levels: number;
  tasks: string[];
  minigame_type: "precision" | "memory" | "math";
  difficulty: number;
  active: boolean;
};

export const defaultRpgProfessions: RpgProfession[] = [
  { profession_key:"fisher",name:"Pescador",description:"Trabaja en ríos y costas consiguiendo capturas.",emoji:"🎣",required_level:1,max_level:50,base_reward:90,xp_per_shift:18,cooldown_seconds:1800,shift_duration_minutes:10,streak_bonus_percent:5,promotion_every_levels:5,tasks:["Preparar el equipo","Completar una jornada de pesca"],minigame_type:"precision",difficulty:1,active:true },
  { profession_key:"miner",name:"Minero",description:"Extrae minerales y descubre vetas valiosas.",emoji:"⛏️",required_level:2,max_level:50,base_reward:110,xp_per_shift:22,cooldown_seconds:2400,shift_duration_minutes:15,streak_bonus_percent:5,promotion_every_levels:5,tasks:["Revisar las herramientas","Extraer minerales"],minigame_type:"math",difficulty:2,active:true },
  { profession_key:"woodcutter",name:"Leñador",description:"Recolecta madera para el taller y el mercado.",emoji:"🪓",required_level:1,max_level:50,base_reward:85,xp_per_shift:17,cooldown_seconds:1800,shift_duration_minutes:10,streak_bonus_percent:5,promotion_every_levels:5,tasks:["Preparar el hacha","Recolectar madera"],minigame_type:"precision",difficulty:1,active:true },
  { profession_key:"explorer",name:"Explorador",description:"Investiga rutas, ruinas y lugares desconocidos.",emoji:"🧭",required_level:3,max_level:50,base_reward:125,xp_per_shift:25,cooldown_seconds:2700,shift_duration_minutes:20,streak_bonus_percent:7,promotion_every_levels:5,tasks:["Consultar el mapa","Completar la expedición"],minigame_type:"memory",difficulty:3,active:true },
  { profession_key:"craftsman",name:"Artesano",description:"Fabrica herramientas y objetos para otros aventureros.",emoji:"🛠️",required_level:2,max_level:50,base_reward:100,xp_per_shift:20,cooldown_seconds:2400,shift_duration_minutes:15,streak_bonus_percent:5,promotion_every_levels:5,tasks:["Preparar materiales","Fabricar un objeto"],minigame_type:"math",difficulty:1,active:true }
];

type Props = { language: NexusLanguage; professions: RpgProfession[]; onChange: (items:RpgProfession[]) => void; disabled?: boolean };
const words: Record<string,Record<string,string>> = {
 es:{title:"Profesiones RPG · catálogo global",desc:"Define empleos, requisitos, turnos, salarios, experiencia, rachas, ascensos y tareas. El progreso personal se comparte entre servidores.",add:"Añadir profesión",key:"Clave",name:"Nombre",descField:"Descripción",emoji:"Emoji",required:"Nivel requerido",max:"Nivel máximo",reward:"Pago base por turno",xp:"XP por turno",cooldown:"Cooldown (seg.)",duration:"Duración del turno (min.)",streak:"Bonus por racha (%)",promotion:"Ascenso cada niveles",tasks:"Tareas (una por línea)",game:"Minijuego",precision:"Precisión",memory:"Memoria",math:"Cálculo",difficulty:"Dificultad (1-3)",active:"Disponible",remove:"Eliminar",empty:"No hay profesiones configuradas."},
 en:{title:"RPG professions · global catalogue",desc:"Configure jobs, requirements, shifts, pay, XP, streaks, promotions and tasks. Personal progress is shared across servers.",add:"Add profession",key:"Key",name:"Name",descField:"Description",emoji:"Emoji",required:"Required level",max:"Maximum level",reward:"Base shift pay",xp:"XP per shift",cooldown:"Cooldown (sec.)",duration:"Shift duration (min.)",streak:"Streak bonus (%)",promotion:"Promotion every levels",tasks:"Tasks (one per line)",game:"Minigame",precision:"Precision",memory:"Memory",math:"Math",difficulty:"Difficulty (1-3)",active:"Available",remove:"Remove",empty:"No professions configured."},
 fr:{title:"Professions RPG · catalogue global",desc:"Configurez emplois, conditions, salaires, XP, séries, promotions et tâches.",add:"Ajouter",key:"Clé",name:"Nom",descField:"Description",emoji:"Emoji",required:"Niveau requis",max:"Niveau maximum",reward:"Salaire de base",xp:"XP par service",cooldown:"Délai (sec.)",duration:"Durée (min.)",streak:"Bonus de série (%)",promotion:"Promotion tous les niveaux",tasks:"Tâches (une par ligne)",game:"Mini-jeu",precision:"Précision",memory:"Mémoire",math:"Calcul",difficulty:"Difficulté (1-3)",active:"Disponible",remove:"Supprimer",empty:"Aucune profession."},
 de:{title:"RPG-Berufe · globaler Katalog",desc:"Jobs, Anforderungen, Schichten, Lohn, XP, Serien, Beförderungen und Aufgaben.",add:"Beruf hinzufügen",key:"Schlüssel",name:"Name",descField:"Beschreibung",emoji:"Emoji",required:"Erforderliches Level",max:"Maximallevel",reward:"Grundlohn",xp:"XP pro Schicht",cooldown:"Abklingzeit (Sek.)",duration:"Schichtdauer (Min.)",streak:"Serienbonus (%)",promotion:"Beförderung alle Level",tasks:"Aufgaben (eine pro Zeile)",game:"Minispiel",precision:"Präzision",memory:"Gedächtnis",math:"Mathe",difficulty:"Schwierigkeit (1-3)",active:"Verfügbar",remove:"Entfernen",empty:"Keine Berufe konfiguriert."},
 it:{title:"Professioni RPG · catalogo globale",desc:"Configura lavori, requisiti, turni, paga, XP, serie, promozioni e attività.",add:"Aggiungi professione",key:"Chiave",name:"Nome",descField:"Descrizione",emoji:"Emoji",required:"Livello richiesto",max:"Livello massimo",reward:"Paga base turno",xp:"XP per turno",cooldown:"Cooldown (sec.)",duration:"Durata turno (min.)",streak:"Bonus serie (%)",promotion:"Promozione ogni livelli",tasks:"Attività (una per riga)",game:"Minigioco",precision:"Precisione",memory:"Memoria",math:"Calcolo",difficulty:"Difficoltà (1-3)",active:"Disponibile",remove:"Rimuovi",empty:"Nessuna professione."},
 pt:{title:"Profissões RPG · catálogo global",desc:"Configura empregos, requisitos, turnos, salário, XP, sequências, promoções e tarefas.",add:"Adicionar profissão",key:"Chave",name:"Nome",descField:"Descrição",emoji:"Emoji",required:"Nível necessário",max:"Nível máximo",reward:"Pagamento base",xp:"XP por turno",cooldown:"Cooldown (seg.)",duration:"Duração (min.)",streak:"Bónus de sequência (%)",promotion:"Promoção a cada níveis",tasks:"Tarefas (uma por linha)",game:"Minijogo",precision:"Precisão",memory:"Memória",math:"Cálculo",difficulty:"Dificuldade (1-3)",active:"Disponível",remove:"Remover",empty:"Sem profissões."}
};
const blank = ():RpgProfession => ({profession_key:"",name:"",description:"",emoji:"💼",required_level:1,max_level:50,base_reward:100,xp_per_shift:20,cooldown_seconds:1800,shift_duration_minutes:10,streak_bonus_percent:5,promotion_every_levels:5,tasks:[],minigame_type:"precision",difficulty:1,active:true});
export default function EconomyRpgProfessionsManager({language,professions,onChange,disabled=false}:Props) {
 const t=words[language]||words.es;
 const [draft,setDraft]=useState<RpgProfession>(blank());
 const update=(key:string,value:unknown)=>setDraft(v=>({...v,[key]:value}));
 const add=()=>{const key=draft.profession_key.trim().toLowerCase();if(!/^[a-z0-9_]{2,80}$/.test(key)||!draft.name.trim()||professions.some(p=>p.profession_key===key)||!draft.tasks.length){return;}onChange([...professions,{...draft,profession_key:key,name:draft.name.trim(),description:draft.description.trim()}]);setDraft(blank());};
 const field=(label:string,key:keyof RpgProfession,min=0,max=1000000)=><label className="field-label">{label}<input type="number" min={min} max={max} value={Number(draft[key])} disabled={disabled} onChange={e=>update(key,Number(e.target.value))}/></label>;
 return <section className="content-card community-role-card levels-card">
  <div className="card-heading"><div><h3>{t.title}</h3><p>{t.desc}</p></div></div>
  {professions.length===0?<div className="empty-state">{t.empty}</div>:<div className="economy-item-list">{professions.map(p=><div className="economy-item-row" key={p.profession_key}>
   <div><strong>{p.emoji} {p.name}</strong><small>{p.profession_key} · Nivel {p.required_level} · {p.base_reward.toLocaleString("es-ES")} monedas · {p.xp_per_shift} XP/turno</small><p>{p.description}</p></div>
   <div className="economy-item-actions"><label><input type="checkbox" checked={p.active} disabled={disabled} onChange={e=>onChange(professions.map(x=>x.profession_key===p.profession_key?{...x,active:e.target.checked}:x))}/> {t.active}</label><button type="button" className="secondary-button" disabled={disabled} onClick={()=>onChange(professions.filter(x=>x.profession_key!==p.profession_key))}>{t.remove}</button></div>
   <div className="community-form-grid levels-fields">
    {(["name","description","emoji"] as const).map(k=><label className="field-label" key={k}>{t[k==="description"?"descField":k]}<input value={p[k]} disabled={disabled} onChange={e=>onChange(professions.map(x=>x.profession_key===p.profession_key?{...x,[k]:e.target.value}:x))}/></label>)}
    {(["required_level","max_level","base_reward","xp_per_shift","cooldown_seconds","shift_duration_minutes","streak_bonus_percent","promotion_every_levels"] as const).map(k=><label className="field-label" key={k}>{t[({required_level:"required",max_level:"max",base_reward:"reward",xp_per_shift:"xp",cooldown_seconds:"cooldown",shift_duration_minutes:"duration",streak_bonus_percent:"streak",promotion_every_levels:"promotion"} as const)[k]]}<input type="number" min="0" value={p[k]} disabled={disabled} onChange={e=>onChange(professions.map(x=>x.profession_key===p.profession_key?{...x,[k]:Number(e.target.value)}:x))}/></label>)}
    <label className="field-label">{t.tasks}<textarea rows={3} value={p.tasks.join("\n")} disabled={disabled} onChange={e=>onChange(professions.map(x=>x.profession_key===p.profession_key?{...x,tasks:e.target.value.split("\n").map(v=>v.trim()).filter(Boolean).slice(0,20)}:x))}/></label>
    <label className="field-label">{t.game}<select value={p.minigame_type||"precision"} disabled={disabled} onChange={e=>onChange(professions.map(x=>x.profession_key===p.profession_key?{...x,minigame_type:e.target.value as RpgProfession["minigame_type"]}:x))}><option value="precision">{t.precision}</option><option value="memory">{t.memory}</option><option value="math">{t.math}</option></select></label>
    <label className="field-label">{t.difficulty}<input type="number" min="1" max="3" value={p.difficulty||1} disabled={disabled} onChange={e=>onChange(professions.map(x=>x.profession_key===p.profession_key?{...x,difficulty:Math.max(1,Math.min(3,Number(e.target.value)||1))}:x))}/></label>
   </div>
  </div>)}</div>}
  <div className="community-form-grid levels-fields">
   <label className="field-label">{t.key}<input value={draft.profession_key} disabled={disabled} onChange={e=>update("profession_key",e.target.value)}/></label>
   <label className="field-label">{t.name}<input value={draft.name} disabled={disabled} onChange={e=>update("name",e.target.value)}/></label>
   <label className="field-label">{t.descField}<input value={draft.description} disabled={disabled} onChange={e=>update("description",e.target.value)}/></label>
   <label className="field-label">{t.emoji}<input value={draft.emoji} disabled={disabled} onChange={e=>update("emoji",e.target.value)}/></label>
   {field(t.required,"required_level",1,10000)}{field(t.max,"max_level",1,10000)}{field(t.reward,"base_reward",0,100000000)}{field(t.xp,"xp_per_shift",0,1000000)}{field(t.cooldown,"cooldown_seconds",0,604800)}{field(t.duration,"shift_duration_minutes",1,1440)}{field(t.streak,"streak_bonus_percent",0,100)}{field(t.promotion,"promotion_every_levels",1,10000)}
   <label className="field-label">{t.tasks}<textarea rows={3} value={draft.tasks.join("\n")} disabled={disabled} onChange={e=>update("tasks",e.target.value.split("\n").map(v=>v.trim()).filter(Boolean).slice(0,20))}/></label>
   <label className="field-label">{t.game}<select value={draft.minigame_type} disabled={disabled} onChange={e=>update("minigame_type",e.target.value)}><option value="precision">{t.precision}</option><option value="memory">{t.memory}</option><option value="math">{t.math}</option></select></label>
   {field(t.difficulty,"difficulty",1,3)}
  </div>
  <button type="button" className="secondary-button" disabled={disabled} onClick={add}>{t.add}</button>
 </section>;
}
