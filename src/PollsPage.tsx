import { useEffect,useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";
import DiscordRoleSelect from "./DiscordRoleSelect";

type Config={enabled:boolean;channel_id:string|null;staff_role_ids:string[];premium_options:{multi_select:boolean;anonymous_voting:boolean}};
type Props={onBack:()=>void;language:NexusLanguage;guildId:string};
const defaults:Config={enabled:false,channel_id:null,staff_role_ids:[],premium_options:{multi_select:false,anonymous_voting:false}};
const labels:Record<string,string[]> = {
es:["Volver a módulos","PARTICIPACIÓN DE LA COMUNIDAD","Encuestas","Crea encuestas con duración, opciones de voto y resultados actualizados automáticamente.","Activar módulo","Canal donde se publicarán las encuestas","Roles autorizados para crear y cerrar encuestas","FREE","Encuestas de una sola opción, hasta 5 respuestas, 1 encuesta activa y duración máxima de 7 días. Resultados y cierre automático al terminar.","PREMIUM","Hasta 25 respuestas, 10 encuestas activas, duración de hasta 30 días, selección múltiple y votación anónima.","Permitir selección múltiple (PREMIUM)","Activar votación anónima (PREMIUM)","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración."],
en:["Back to modules","COMMUNITY PARTICIPATION","Polls","Create polls with a duration, voting options and automatically updated results.","Enable module","Channel where polls will be published","Roles authorized to create and close polls","FREE","Single-choice polls, up to 5 options, 1 active poll and a maximum duration of 7 days. Results and automatic closing when time expires.","PREMIUM","Up to 25 options, 10 active polls, up to 30 days, multiple selection and anonymous voting.","Allow multiple selection (PREMIUM)","Enable anonymous voting (PREMIUM)","Save settings","Loading settings…","Saving…","Settings saved. NEXUS BOT will receive changes automatically.","Could not save settings."],
fr:["Retour aux modules","PARTICIPATION DE LA COMMUNAUTÉ","Sondages","Créez des sondages avec durée, choix de vote et résultats mis à jour automatiquement.","Activer le module","Salon où publier les sondages","Rôles autorisés à créer et fermer les sondages","FREE","Sondages à choix unique, jusqu’à 5 options, 1 sondage actif et durée maximale de 7 jours. Résultats et fermeture automatique à l’expiration.","PREMIUM","Jusqu’à 25 options, 10 sondages actifs, jusqu’à 30 jours, choix multiples et vote anonyme.","Autoriser le choix multiple (PREMIUM)","Activer le vote anonyme (PREMIUM)","Enregistrer","Chargement…","Enregistrement…","Configuration enregistrée. NEXUS BOT recevra les changements.","Impossible d’enregistrer."],
de:["Zurück zu Modulen","COMMUNITY-BETEILIGUNG","Umfragen","Erstelle Umfragen mit Laufzeit, Antwortoptionen und automatisch aktualisierten Ergebnissen.","Modul aktivieren","Kanal für Umfragen","Rollen mit Berechtigung zum Erstellen und Schließen von Umfragen","FREE","Umfragen mit Einzelauswahl, bis zu 5 Optionen, 1 aktive Umfrage und maximal 7 Tage Laufzeit. Ergebnisse und automatisches Schließen nach Ablauf.","PREMIUM","Bis zu 25 Optionen, 10 aktive Umfragen, bis zu 30 Tage, Mehrfachauswahl und anonyme Abstimmung.","Mehrfachauswahl erlauben (PREMIUM)","Anonyme Abstimmung aktivieren (PREMIUM)","Einstellungen speichern","Einstellungen werden geladen…","Wird gespeichert…","Einstellungen gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Einstellungen konnten nicht gespeichert werden."],
it:["Torna ai moduli","PARTECIPAZIONE DELLA COMMUNITY","Sondaggi","Crea sondaggi con durata, opzioni di voto e risultati aggiornati automaticamente.","Attiva modulo","Canale in cui pubblicare i sondaggi","Ruoli autorizzati a creare e chiudere i sondaggi","FREE","Sondaggi a scelta singola, fino a 5 opzioni, 1 sondaggio attivo e durata massima di 7 giorni. Risultati e chiusura automatica alla scadenza.","PREMIUM","Fino a 25 opzioni, 10 sondaggi attivi, fino a 30 giorni, selezione multipla e voto anonimo.","Consenti selezione multipla (PREMIUM)","Attiva voto anonimo (PREMIUM)","Salva impostazioni","Caricamento configurazione…","Salvataggio…","Configurazione salvata. NEXUS BOT riceverà automaticamente le modifiche.","Impossibile salvare la configurazione."],
pt:["Voltar aos módulos","PARTICIPAÇÃO DA COMUNIDADE","Inquéritos","Cria inquéritos com duração, opções de voto e resultados atualizados automaticamente.","Ativar módulo","Canal onde serão publicados os inquéritos","Cargos autorizados a criar e fechar inquéritos","FREE","Inquéritos de escolha única, até 5 opções, 1 inquérito ativo e duração máxima de 7 dias. Resultados e fecho automático no fim.","PREMIUM","Até 25 opções, 10 inquéritos ativos, até 30 dias, seleção múltipla e votação anónima.","Permitir seleção múltipla (PREMIUM)","Ativar votação anónima (PREMIUM)","Guardar configurações","A carregar configuração…","A guardar…","Configuração guardada. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar a configuração."]
};
export default function PollsPage({onBack,language,guildId}:Props){
  const t=labels[language]||labels.es;
  const [config,setConfig]=useState<Config>(defaults);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");
  useEffect(()=>{
    let active=true;setLoading(true);
    fetch("/api/discord/guilds/"+guildId+"/polls",{credentials:"same-origin",cache:"no-store"})
      .then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error||t[17]);if(active)setConfig({...defaults,...data.config,premium_options:{...defaults.premium_options,...data.config?.premium_options}});})
      .catch(error=>{if(active)setMessage(error instanceof Error?error.message:t[17]);})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[guildId,t]);
  async function save(){
    setSaving(true);setMessage("");
    try{
      const response=await fetch("/api/discord/guilds/"+guildId+"/polls",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)});
      const data=await response.json();if(!response.ok)throw new Error(data.error||t[17]);
      setConfig({...defaults,...data.config,premium_options:{...defaults.premium_options,...data.config?.premium_options}});
      setMessage(t[16]);
    }catch(error){setMessage(error instanceof Error?error.message:t[17]);}
    finally{setSaving(false);}
  }
  return(
    <div className="module-page">
      <button className="back-button" onClick={onBack}>← {t[0]}</button>
      <div className="module-heading"><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div>
      {loading?<p>{t[14]}</p>:(
        <>
          <label className="toggle-row"><input type="checkbox" checked={config.enabled} onChange={event=>setConfig(current=>({...current,enabled:event.target.checked}))}/><span>{t[4]}</span></label>
          <div className="module-card">
            <label>{t[5]}<DiscordChannelSelect guildId={guildId} value={config.channel_id||""} onChange={value=>setConfig(current=>({...current,channel_id:value||null}))} language={language} allowedTypes={[0,5]}/></label>
            <label>{t[6]}<DiscordRoleSelect guildId={guildId} value={config.staff_role_ids} onChange={value=>setConfig(current=>({...current,staff_role_ids:value}))} language={language}/></label>
          </div>
          <div className="module-card">
            <h3>{t[7]}</h3><p>{t[8]}</p><h3>{t[9]}</h3><p>{t[10]}</p>
            <label className="toggle-row"><input type="checkbox" checked={config.premium_options.multi_select} onChange={event=>setConfig(current=>({...current,premium_options:{...current.premium_options,multi_select:event.target.checked}}))}/><span>{t[11]}</span></label>
            <label className="toggle-row"><input type="checkbox" checked={config.premium_options.anonymous_voting} onChange={event=>setConfig(current=>({...current,premium_options:{...current.premium_options,anonymous_voting:event.target.checked}}))}/><span>{t[12]}</span></label>
          </div>
          <button className="primary-button" disabled={saving} onClick={save}>{saving?t[15]:t[13]}</button>
          {message&&<p role="status">{message}</p>}
        </>
      )}
    </div>
  );
}
