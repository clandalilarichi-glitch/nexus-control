import { useEffect,useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";
import DiscordRoleSelect from "./DiscordRoleSelect";

type Props={onBack:()=>void;language:NexusLanguage;guildId:string};
type Config={enabled:boolean;registration_channel_id:string|null;announcement_channel_id:string|null;staff_role_ids:string[];premium_options:{round_robin:boolean;expanded_capacity:boolean;automatic_reminders:boolean;advanced_statistics:boolean}};
const defaults:Config={enabled:false,registration_channel_id:null,announcement_channel_id:null,staff_role_ids:[],premium_options:{round_robin:false,expanded_capacity:false,automatic_reminders:false,advanced_statistics:false}};
const labels:Record<string,string[]> = {
 es:["Volver a módulos","CONFIGURACIÓN DEL SERVIDOR","Torneos","Organiza competiciones, gestiona inscripciones, cuadros, resultados y clasificaciones.","Activar módulo","Canal para publicar inscripciones","Canal para anunciar resultados y ganadores","Roles autorizados para gestionar torneos","Guardar configuración","Cargando…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración.","Selecciona un servidor para configurar Torneos.","FREE","Eliminación directa con hasta 16 participantes, inscripciones y cuadro automático.","PREMIUM","Todos contra todos, hasta 64 participantes, recordatorios automáticos y estadísticas ampliadas."],
 en:["Back to modules","SERVER SETTINGS","Tournaments","Organize competitions and manage registrations, brackets, results and standings.","Enable module","Registration announcement channel","Results and winners announcement channel","Roles authorized to manage tournaments","Save settings","Loading…","Saving…","Settings saved. NEXUS BOT will receive changes automatically.","Could not save settings.","Select a server to configure Tournaments.","FREE","Single elimination with up to 16 participants, registration and automatic brackets.","PREMIUM","Round robin, up to 64 participants, automatic reminders and expanded statistics."],
 fr:["Retour aux modules","PARAMÈTRES DU SERVEUR","Tournois","Organisez des compétitions et gérez les inscriptions, tableaux, résultats et classements.","Activer le module","Salon des inscriptions","Salon des annonces de résultats et gagnants","Rôles autorisés à gérer les tournois","Enregistrer","Chargement…","Enregistrement…","Paramètres enregistrés. NEXUS BOT recevra les changements.","Impossible d’enregistrer les paramètres.","Sélectionnez un serveur pour configurer les tournois.","FREE","Élimination directe jusqu’à 16 participants, inscriptions et tableau automatique.","PREMIUM","Toutes rondes, jusqu’à 64 participants, rappels automatiques et statistiques avancées."],
 de:["Zurück zu Modulen","SERVER-EINSTELLUNGEN","Turniere","Organisiere Wettbewerbe und verwalte Anmeldungen, Turnierbäume, Ergebnisse und Tabellen.","Modul aktivieren","Kanal für Anmeldungen","Kanal für Ergebnisse und Gewinner","Rollen zur Turnierverwaltung","Einstellungen speichern","Wird geladen…","Wird gespeichert…","Einstellungen gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Einstellungen konnten nicht gespeichert werden.","Wähle einen Server für die Turniereinstellungen.","FREE","Einfaches K.-o.-System mit bis zu 16 Teilnehmern, Anmeldung und automatischem Turnierbaum.","PREMIUM","Jeder gegen jeden, bis zu 64 Teilnehmer, automatische Erinnerungen und erweiterte Statistiken."],
 it:["Torna ai moduli","IMPOSTAZIONI DEL SERVER","Tornei","Organizza competizioni e gestisci iscrizioni, tabelloni, risultati e classifiche.","Attiva modulo","Canale per le iscrizioni","Canale per annunci di risultati e vincitori","Ruoli autorizzati a gestire i tornei","Salva impostazioni","Caricamento…","Salvataggio…","Impostazioni salvate. NEXUS BOT riceverà automaticamente le modifiche.","Impossibile salvare le impostazioni.","Seleziona un server per configurare i tornei.","FREE","Eliminazione diretta fino a 16 partecipanti, iscrizioni e tabellone automatico.","PREMIUM","Girone all’italiana, fino a 64 partecipanti, promemoria automatici e statistiche avanzate."],
 pt:["Voltar aos módulos","CONFIGURAÇÕES DO SERVIDOR","Torneios","Organiza competições e gere inscrições, quadros, resultados e classificações.","Ativar módulo","Canal para inscrições","Canal para anunciar resultados e vencedores","Cargos autorizados a gerir torneios","Guardar configurações","A carregar…","A guardar…","Configurações guardadas. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar as configurações.","Seleciona um servidor para configurar os torneios.","FREE","Eliminação direta até 16 participantes, inscrições e quadro automático.","PREMIUM","Todos contra todos, até 64 participantes, lembretes automáticos e estatísticas alargadas."]
};
export default function TournamentsPage({onBack,language,guildId}:Props){
 const t=labels[language]||labels.es;
 const [config,setConfig]=useState<Config>(defaults);
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[message,setMessage]=useState("");
 useEffect(()=>{let active=true;setLoading(true);fetch("/api/discord/guilds/"+guildId+"/tournaments",{credentials:"same-origin",cache:"no-store"}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||t[12]);if(active)setConfig({...defaults,...(d.config||{}),premium_options:{...defaults.premium_options,...(d.config?.premium_options||{})}})}).catch(e=>{if(active)setMessage(e instanceof Error?e.message:t[12])}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[guildId]);
 async function save(){setSaving(true);setMessage("");try{const r=await fetch("/api/discord/guilds/"+guildId+"/tournaments",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)});const d=await r.json();if(!r.ok)throw new Error(d.error||t[12]);setConfig({...defaults,...d.config,premium_options:{...defaults.premium_options,...(d.config?.premium_options||{})}});setMessage(t[11])}catch(e){setMessage(e instanceof Error?e.message:t[12])}finally{setSaving(false)}}
 function toggle(key:keyof Config["premium_options"]){setConfig(v=>({...v,premium_options:{...v.premium_options,[key]:!v.premium_options[key]}}))}
 return <div className="module-page">
  <button className="back-button" onClick={onBack}>← {t[0]}</button>
  <div className="page-heading"><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div>
  {loading?<p>{t[9]}</p>:<>
   <section className="content-card community-role-card">
    <div className="card-heading"><div><h3>{t[4]}</h3></div><button type="button" className={"toggle "+(config.enabled?"toggle-on":"")} role="switch" aria-checked={config.enabled} onClick={()=>setConfig(v=>({...v,enabled:!v.enabled}))}><span/></button></div>
    <label className="field-label">{t[5]}<DiscordChannelSelect guildId={guildId} value={config.registration_channel_id||""} onChange={v=>setConfig(x=>({...x,registration_channel_id:v||null}))} language={language}/></label>
    <label className="field-label">{t[6]}<DiscordChannelSelect guildId={guildId} value={config.announcement_channel_id||""} onChange={v=>setConfig(x=>({...x,announcement_channel_id:v||null}))} language={language}/></label>
   </section>
   <section className="content-card community-role-card"><h3>{t[7]}</h3><DiscordRoleSelect guildId={guildId} value={config.staff_role_ids} onChange={v=>setConfig(x=>({...x,staff_role_ids:v}))} language={language}/></section>
   <section className="content-card community-role-card"><h3>{t[14]}</h3><p>{t[15]}</p><h3>{t[16]}</h3><p>{t[17]}</p>
    <label className="field-label"><span><input type="checkbox" checked={config.premium_options.round_robin} onChange={()=>toggle("round_robin")}/> Formato todos contra todos</span></label>
    <label className="field-label"><span><input type="checkbox" checked={config.premium_options.expanded_capacity} onChange={()=>toggle("expanded_capacity")}/> Ampliar límite hasta 64 participantes</span></label>
    <label className="field-label"><span><input type="checkbox" checked={config.premium_options.automatic_reminders} onChange={()=>toggle("automatic_reminders")}/> Recordatorios automáticos</span></label>
    <label className="field-label"><span><input type="checkbox" checked={config.premium_options.advanced_statistics} onChange={()=>toggle("advanced_statistics")}/> Estadísticas avanzadas</span></label>
   </section>
   <div className="form-actions"><button className="primary-button" type="button" disabled={saving} onClick={save}>{saving?t[10]:t[8]}</button></div>
   {message&&<p className="soft-status" role="status">{message}</p>}
  </>}
 </div>;
}
