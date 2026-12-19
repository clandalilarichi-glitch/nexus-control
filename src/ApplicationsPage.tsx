import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";
import DiscordRoleSelect from "./DiscordRoleSelect";

type Position = { id:string; name:string; description:string; role_id:string|null; enabled:boolean; questions:string[] };
type Config = {
  enabled:boolean;
  panel_channel_id:string|null;
  ticket_category_id:string|null;
  staff_role_ids:string[];
  positions:Position[];
  premium_options:{ automated_interviews:boolean; reminder_minutes:number };
};
type Props = { onBack:()=>void; language:NexusLanguage; guildId:string };

const DEFAULT_QUESTIONS = ["¿Por qué quieres formar parte del equipo?","¿Qué experiencia tienes relacionada con este puesto?","¿Cuánto tiempo puedes dedicar al servidor?"];
const DEFAULT_POSITIONS:Position[] = [
  {id:"moderador",name:"Moderador",description:"Moderación y convivencia de la comunidad.",role_id:null,enabled:true,questions:DEFAULT_QUESTIONS},
  {id:"soporte",name:"Soporte",description:"Ayuda a los miembros y resuelve dudas.",role_id:null,enabled:true,questions:DEFAULT_QUESTIONS},
  {id:"organizador-eventos",name:"Organizador de eventos",description:"Planificación y organización de actividades.",role_id:null,enabled:true,questions:DEFAULT_QUESTIONS},
  {id:"arbitro",name:"Árbitro",description:"Supervisión de competiciones y torneos.",role_id:null,enabled:true,questions:DEFAULT_QUESTIONS},
  {id:"relaciones-publicas",name:"Relaciones públicas",description:"Relaciones con otras comunidades y alianzas.",role_id:null,enabled:true,questions:DEFAULT_QUESTIONS},
  {id:"administrador",name:"Administrador",description:"Coordinación y gestión general del servidor.",role_id:null,enabled:true,questions:DEFAULT_QUESTIONS}
];
const defaults:Config = {enabled:false,panel_channel_id:null,ticket_category_id:null,staff_role_ids:[],positions:DEFAULT_POSITIONS,premium_options:{automated_interviews:false,reminder_minutes:30}};

const labels:Record<string,string[]> = {
es:["Volver a módulos","GESTIÓN DEL EQUIPO","Postulaciones","Publica puestos, recoge formularios en canales privados y gestiona las candidaturas desde Discord.","Activar módulo","Canal donde se publicará el panel de puestos","Categoría donde se crearán los canales privados de cada candidatura","Roles del equipo que pueden revisar y gestionar postulaciones","FREE","Hasta 6 puestos, formularios básicos de 3 preguntas, canales privados, aceptación/rechazo, entrevistas manuales e historial y estadísticas básicas.","PREMIUM","Hasta 100 puestos, formularios avanzados de 5 preguntas, historial ampliado, estadísticas por puesto y recordatorios automáticos de entrevistas.","Activar recordatorios automáticos de entrevistas (PREMIUM)","Minutos antes de la entrevista para enviar el recordatorio","Añadir puesto","Nombre del puesto","Descripción","Rol que se asignará al aceptar","Preguntas del formulario (una por línea; máximo 3 FREE / 5 PREMIUM)","Puesto activo","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración.","Eliminar puesto"],
en:["Back to modules","TEAM MANAGEMENT","Applications","Publish positions, collect forms in private channels and manage candidates directly from Discord.","Enable module","Channel where the positions panel will be published","Category where each private application channel will be created","Staff roles allowed to review and manage applications","FREE","Up to 6 positions, basic 3-question forms, private channels, accept/reject, manual interviews and basic history/statistics.","PREMIUM","Up to 100 positions, advanced 5-question forms, extended history, per-position statistics and automatic interview reminders.","Enable automatic interview reminders (PREMIUM)","Minutes before the interview to send the reminder","Add position","Position name","Description","Role assigned when accepted","Form questions (one per line; max 3 FREE / 5 PREMIUM)","Position enabled","Save settings","Loading settings…","Saving…","Settings saved. NEXUS BOT will receive changes automatically.","Could not save settings.","Remove position"],
fr:["Retour aux modules","GESTION DE L’ÉQUIPE","Candidatures","Publiez des postes, recueillez les formulaires dans des salons privés et gérez les candidatures depuis Discord.","Activer le module","Salon où publier le panneau des postes","Catégorie où créer les salons privés de candidature","Rôles autorisés à examiner et gérer les candidatures","FREE","Jusqu’à 6 postes, formulaires de 3 questions, salons privés, acceptation/refus, entretiens manuels et historique/statistiques de base.","PREMIUM","Jusqu’à 100 postes, formulaires de 5 questions, historique étendu, statistiques par poste et rappels automatiques d’entretien.","Activer les rappels automatiques d’entretien (PREMIUM)","Minutes avant l’entretien pour envoyer le rappel","Ajouter un poste","Nom du poste","Description","Rôle attribué en cas d’acceptation","Questions du formulaire (une par ligne ; max. 3 FREE / 5 PREMIUM)","Poste actif","Enregistrer","Chargement…","Enregistrement…","Configuration enregistrée. NEXUS BOT recevra les changements.","Impossible d’enregistrer.","Supprimer le poste"],
de:["Zurück zu Modulen","TEAMVERWALTUNG","Bewerbungen","Veröffentliche Stellen, sammle Formulare in privaten Kanälen und verwalte Bewerbungen direkt in Discord.","Modul aktivieren","Kanal für das Stellen-Panel","Kategorie für private Bewerbungskanäle","Rollen, die Bewerbungen prüfen und verwalten dürfen","FREE","Bis zu 6 Stellen, einfache Formulare mit 3 Fragen, private Kanäle, Annahme/Ablehnung, manuelle Gespräche sowie grundlegende Historie und Statistiken.","PREMIUM","Bis zu 100 Stellen, erweiterte Formulare mit 5 Fragen, längere Historie, Statistiken pro Stelle und automatische Gesprächserinnerungen.","Automatische Gesprächserinnerungen aktivieren (PREMIUM)","Minuten vor dem Gespräch für die Erinnerung","Stelle hinzufügen","Stellenname","Beschreibung","Bei Annahme zugewiesene Rolle","Formularfragen (eine pro Zeile; max. 3 FREE / 5 PREMIUM)","Stelle aktiv","Einstellungen speichern","Einstellungen werden geladen…","Wird gespeichert…","Einstellungen gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Einstellungen konnten nicht gespeichert werden.","Stelle entfernen"],
it:["Torna ai moduli","GESTIONE DEL TEAM","Candidature","Pubblica posizioni, raccogli moduli in canali privati e gestisci le candidature direttamente da Discord.","Attiva modulo","Canale in cui pubblicare il pannello delle posizioni","Categoria in cui creare i canali privati delle candidature","Ruoli autorizzati a esaminare e gestire le candidature","FREE","Fino a 6 posizioni, moduli base con 3 domande, canali privati, accettazione/rifiuto, colloqui manuali e cronologia/statistiche di base.","PREMIUM","Fino a 100 posizioni, moduli avanzati con 5 domande, cronologia estesa, statistiche per posizione e promemoria automatici dei colloqui.","Attiva promemoria automatici dei colloqui (PREMIUM)","Minuti prima del colloquio per inviare il promemoria","Aggiungi posizione","Nome posizione","Descrizione","Ruolo assegnato all’accettazione","Domande del modulo (una per riga; max 3 FREE / 5 PREMIUM)","Posizione attiva","Salva impostazioni","Caricamento configurazione…","Salvataggio…","Configurazione salvata. NEXUS BOT riceverà automaticamente le modifiche.","Impossibile salvare la configurazione.","Rimuovi posizione"],
pt:["Voltar aos módulos","GESTÃO DA EQUIPA","Candidaturas","Publica vagas, recolhe formulários em canais privados e gere candidaturas diretamente no Discord.","Ativar módulo","Canal onde será publicado o painel de vagas","Categoria onde serão criados os canais privados de candidatura","Cargos autorizados a analisar e gerir candidaturas","FREE","Até 6 vagas, formulários básicos com 3 perguntas, canais privados, aceitação/rejeição, entrevistas manuais e histórico/estatísticas básicas.","PREMIUM","Até 100 vagas, formulários avançados com 5 perguntas, histórico alargado, estatísticas por vaga e lembretes automáticos de entrevistas.","Ativar lembretes automáticos de entrevistas (PREMIUM)","Minutos antes da entrevista para enviar o lembrete","Adicionar vaga","Nome da vaga","Descrição","Cargo atribuído quando aceite","Perguntas do formulário (uma por linha; máx. 3 FREE / 5 PREMIUM)","Vaga ativa","Guardar configurações","A carregar configuração…","A guardar…","Configuração guardada. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar a configuração.","Remover vaga"]
};

function parseQuestions(value:string) {
  return value.split("\n").map(item=>item.trim()).filter(Boolean).slice(0,5);
}
function normalizeConfig(value:any):Config {
  const positions = Array.isArray(value?.positions) ? value.positions.map((position:any) => ({
    ...position,
    role_id:position.role_id || null,
    enabled:position.enabled !== false,
    questions:Array.isArray(position.questions) ? position.questions : DEFAULT_QUESTIONS
  })) : DEFAULT_POSITIONS;
  return {
    ...defaults,
    ...value,
    positions,
    premium_options:{ ...defaults.premium_options, ...(value?.premium_options || {}) }
  };
}

export default function ApplicationsPage({onBack,language,guildId}:Props) {
  const t=labels[language]||labels.es;
  const [config,setConfig]=useState<Config>(defaults);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");

  useEffect(()=>{
    let active=true;
    setLoading(true);
    fetch("/api/discord/guilds/"+guildId+"/applications",{credentials:"same-origin",cache:"no-store"})
      .then(async response=>{
        const data=await response.json();
        if(!response.ok) throw new Error(data.error||t[24]);
        if(active) setConfig(normalizeConfig(data.config));
      })
      .catch(error=>{if(active)setMessage(error instanceof Error?error.message:t[24]);})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[guildId,t]);

  function updatePosition(id:string,patch:Partial<Position>) {
    setConfig(current=>({...current,positions:current.positions.map(position=>position.id===id?{...position,...patch}:position)}));
  }
  function addPosition() {
    setConfig(current=>{
      const base="puesto-"+Date.now();
      return {...current,positions:[...current.positions,{id:base,name:"Nuevo puesto",description:"",role_id:null,enabled:true,questions:DEFAULT_QUESTIONS}]};
    });
  }
  function removePosition(id:string) {
    setConfig(current=>({...current,positions:current.positions.filter(position=>position.id!==id)}));
  }

  async function save() {
    setSaving(true);setMessage("");
    try {
      const response=await fetch("/api/discord/guilds/"+guildId+"/applications",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||t[24]);
      setConfig(normalizeConfig(data.config));
      setMessage(t[23]);
    } catch(error) {
      setMessage(error instanceof Error?error.message:t[24]);
    } finally {setSaving(false);}
  }

  return (
    <div className="module-page">
      <button className="back-button" onClick={onBack}>← {t[0]}</button>
      <div className="module-heading"><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div>
      {loading?<p>{t[21]}</p>:(
        <>
          <label className="toggle-row"><input type="checkbox" checked={config.enabled} onChange={event=>setConfig(current=>({...current,enabled:event.target.checked}))}/><span>{t[4]}</span></label>
          <div className="module-card">
            <label>{t[5]}<DiscordChannelSelect guildId={guildId} value={config.panel_channel_id||""} onChange={value=>setConfig(current=>({...current,panel_channel_id:value||null}))} language={language} allowedTypes={[0,5]}/></label>
            <label>{t[6]}<DiscordChannelSelect guildId={guildId} value={config.ticket_category_id||""} onChange={value=>setConfig(current=>({...current,ticket_category_id:value||null}))} language={language} allowedTypes={[4]}/></label>
            <label>{t[7]}<DiscordRoleSelect guildId={guildId} value={config.staff_role_ids} onChange={value=>setConfig(current=>({...current,staff_role_ids:value}))} language={language}/></label>
          </div>
          <div className="module-card"><h3>{t[8]}</h3><p>{t[9]}</p><h3>{t[10]}</h3><p>{t[11]}</p>
            <label className="toggle-row"><input type="checkbox" checked={config.premium_options.automated_interviews} onChange={event=>setConfig(current=>({...current,premium_options:{...current.premium_options,automated_interviews:event.target.checked}}))}/><span>{t[12]}</span></label>
            <label>{t[13]}<input className="community-input" type="number" min="5" max="1440" value={config.premium_options.reminder_minutes} onChange={event=>setConfig(current=>({...current,premium_options:{...current.premium_options,reminder_minutes:Math.max(5,Math.min(1440,Number(event.target.value)||5))}}))}/></label>
          </div>
          <div className="module-heading"><h2>{t[14]}</h2><button className="secondary-button" onClick={addPosition} disabled={config.positions.length>=100}>+ {t[14]}</button></div>
          {config.positions.map(position=>(
            <div className="module-card" key={position.id}>
              <div className="row-between"><h3>{position.name||t[15]}</h3><button className="secondary-button" onClick={()=>removePosition(position.id)}>{t[25]}</button></div>
              <label>{t[15]}<input className="community-input" value={position.name} maxLength={80} onChange={event=>updatePosition(position.id,{name:event.target.value,id:position.id})}/></label>
              <label>{t[16]}<textarea className="community-input" rows={2} maxLength={500} value={position.description} onChange={event=>updatePosition(position.id,{description:event.target.value})}/></label>
              <label>{t[17]}<DiscordRoleSelect guildId={guildId} value={position.role_id?[position.role_id]:[]} onChange={value=>updatePosition(position.id,{role_id:value[value.length-1]||null})} language={language}/></label>
              <label>{t[18]}<textarea className="community-input" rows={4} maxLength={1000} value={position.questions.join("\n")} onChange={event=>updatePosition(position.id,{questions:parseQuestions(event.target.value)})}/></label>
              <label className="toggle-row"><input type="checkbox" checked={position.enabled} onChange={event=>updatePosition(position.id,{enabled:event.target.checked})}/><span>{t[19]}</span></label>
            </div>
          ))}
          <button className="primary-button" disabled={saving} onClick={save}>{saving?t[22]:t[20]}</button>
          {message&&<p role="status">{message}</p>}
        </>
      )}
    </div>
  );
}
