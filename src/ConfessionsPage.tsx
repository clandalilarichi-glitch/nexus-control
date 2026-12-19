import { useEffect,useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";
import DiscordRoleSelect from "./DiscordRoleSelect";

type Config={enabled:boolean;review_channel_id:string|null;publish_channel_id:string|null;staff_role_ids:string[];premium_options:{blocked_terms:string[];cooldown_minutes:number}};
type Props={onBack:()=>void;language:NexusLanguage;guildId:string};
const defaults:Config={enabled:false,review_channel_id:null,publish_channel_id:null,staff_role_ids:[],premium_options:{blocked_terms:[],cooldown_minutes:15}};
const labels:Record<string,string[]> = {
es:["Volver a módulos","PARTICIPACIÓN ANÓNIMA","Confesiones","Los miembros envían confesiones anónimas. El equipo las revisa en privado y solo publica las que aprueba.","Activar módulo","Canal privado de revisión (solo el equipo debe verlo)","Canal público donde se publicarán las confesiones aprobadas","Roles autorizados para revisar y publicar","FREE","Envío anónimo, revisión obligatoria, publicación controlada, filtros básicos contra menciones/enlaces y un envío por hora.","PREMIUM","Hasta 2000 caracteres, tiempo de espera configurable y lista personalizada de términos bloqueados. Estadísticas ampliadas.","Términos bloqueados (uno por línea)","Minutos entre envíos por miembro (5–1440)","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración."],
en:["Back to modules","ANONYMOUS PARTICIPATION","Confessions","Members submit anonymous confessions. Staff review them privately and only publish approved submissions.","Enable module","Private review channel (visible only to staff)","Public channel where approved confessions will be published","Roles authorized to review and publish","FREE","Anonymous submission, mandatory review, controlled publication, basic mention/link filters and one submission per hour.","PREMIUM","Up to 2,000 characters, configurable cooldown and custom blocked-term list. Expanded statistics.","Blocked terms (one per line)","Minutes between submissions per member (5–1440)","Save settings","Loading settings…","Saving…","Settings saved. NEXUS BOT will receive changes automatically.","Could not save settings."],
fr:["Retour aux modules","PARTICIPATION ANONYME","Confessions","Les membres envoient des confessions anonymes. L’équipe les examine en privé et ne publie que celles qu’elle approuve.","Activer le module","Salon privé de modération (réservé à l’équipe)","Salon public où seront publiées les confessions approuvées","Rôles autorisés à examiner et publier","FREE","Envoi anonyme, examen obligatoire, publication contrôlée, filtres de base contre les mentions/liens et un envoi par heure.","PREMIUM","Jusqu’à 2 000 caractères, délai configurable et liste personnalisée de termes bloqués. Statistiques étendues.","Termes bloqués (un par ligne)","Minutes entre les envois par membre (5–1440)","Enregistrer","Chargement…","Enregistrement…","Configuration enregistrée. NEXUS BOT recevra les changements.","Impossible d’enregistrer."],
de:["Zurück zu Modulen","ANONYME TEILNAHME","Geständnisse","Mitglieder senden anonyme Geständnisse. Das Team prüft sie privat und veröffentlicht nur genehmigte Einsendungen.","Modul aktivieren","Privater Prüfungskanal (nur für das Team sichtbar)","Öffentlicher Kanal für genehmigte Geständnisse","Rollen mit Berechtigung zum Prüfen und Veröffentlichen","FREE","Anonyme Einsendung, verpflichtende Prüfung, kontrollierte Veröffentlichung, einfache Erwähnungs-/Linkfilter und eine Einsendung pro Stunde.","PREMIUM","Bis zu 2.000 Zeichen, einstellbare Wartezeit und eigene Liste gesperrter Begriffe. Erweiterte Statistiken.","Gesperrte Begriffe (einer pro Zeile)","Minuten zwischen Einsendungen pro Mitglied (5–1440)","Einstellungen speichern","Einstellungen werden geladen…","Wird gespeichert…","Einstellungen gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Einstellungen konnten nicht gespeichert werden."],
it:["Torna ai moduli","PARTECIPAZIONE ANONIMA","Confessioni","I membri inviano confessioni anonime. Lo staff le esamina in privato e pubblica solo quelle approvate.","Attiva modulo","Canale privato di revisione (visibile solo allo staff)","Canale pubblico in cui pubblicare le confessioni approvate","Ruoli autorizzati a esaminare e pubblicare","FREE","Invio anonimo, revisione obbligatoria, pubblicazione controllata, filtri base per menzioni/link e un invio all’ora.","PREMIUM","Fino a 2.000 caratteri, intervallo configurabile ed elenco personalizzato di termini bloccati. Statistiche avanzate.","Termini bloccati (uno per riga)","Minuti tra gli invii per membro (5–1440)","Salva impostazioni","Caricamento configurazione…","Salvataggio…","Configurazione salvata. NEXUS BOT riceverà automaticamente le modifiche.","Impossibile salvare la configurazione."],
pt:["Voltar aos módulos","PARTICIPAÇÃO ANÓNIMA","Confissões","Os membros enviam confissões anónimas. A equipa analisa-as em privado e só publica as que aprova.","Ativar módulo","Canal privado de revisão (visível apenas para a equipa)","Canal público onde serão publicadas as confissões aprovadas","Cargos autorizados a analisar e publicar","FREE","Envio anónimo, revisão obrigatória, publicação controlada, filtros básicos contra menções/links e um envio por hora.","PREMIUM","Até 2.000 caracteres, intervalo configurável e lista personalizada de termos bloqueados. Estatísticas avançadas.","Termos bloqueados (um por linha)","Minutos entre envios por membro (5–1440)","Guardar configurações","A carregar configuração…","A guardar…","Configuração guardada. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar a configuração."]
};
function parseTerms(value:string){return [...new Set(value.split("\n").map(item=>item.trim().toLowerCase()).filter(Boolean))].slice(0,100);}
export default function ConfessionsPage({onBack,language,guildId}:Props){
  const t=labels[language]||labels.es;
  const [config,setConfig]=useState<Config>(defaults);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");
  useEffect(()=>{
    let active=true;setLoading(true);
    fetch("/api/discord/guilds/"+guildId+"/confessions",{credentials:"same-origin",cache:"no-store"})
      .then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error||t[18]);if(active)setConfig({...defaults,...data.config,premium_options:{...defaults.premium_options,...data.config?.premium_options}});})
      .catch(error=>{if(active)setMessage(error instanceof Error?error.message:t[18]);})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[guildId,t]);
  async function save(){
    setSaving(true);setMessage("");
    try{
      const response=await fetch("/api/discord/guilds/"+guildId+"/confessions",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)});
      const data=await response.json();if(!response.ok)throw new Error(data.error||t[18]);
      setConfig({...defaults,...data.config,premium_options:{...defaults.premium_options,...data.config?.premium_options}});
      setMessage(t[17]);
    }catch(error){setMessage(error instanceof Error?error.message:t[18]);}
    finally{setSaving(false);}
  }
  return(
    <div className="module-page">
      <button className="back-button" onClick={onBack}>← {t[0]}</button>
      <div className="module-heading"><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div>
      {loading?<p>{t[15]}</p>:(
        <>
          <label className="toggle-row"><input type="checkbox" checked={config.enabled} onChange={event=>setConfig(current=>({...current,enabled:event.target.checked}))}/><span>{t[4]}</span></label>
          <div className="module-card">
            <label>{t[5]}<DiscordChannelSelect guildId={guildId} value={config.review_channel_id||""} onChange={value=>setConfig(current=>({...current,review_channel_id:value||null}))} language={language} allowedTypes={[0,5]}/></label>
            <label>{t[6]}<DiscordChannelSelect guildId={guildId} value={config.publish_channel_id||""} onChange={value=>setConfig(current=>({...current,publish_channel_id:value||null}))} language={language} allowedTypes={[0,5]}/></label>
            <label>{t[7]}<DiscordRoleSelect guildId={guildId} value={config.staff_role_ids} onChange={value=>setConfig(current=>({...current,staff_role_ids:value}))} language={language}/></label>
          </div>
          <div className="module-card">
            <h3>{t[8]}</h3><p>{t[9]}</p><h3>{t[10]}</h3><p>{t[11]}</p>
            <label>{t[12]}<textarea className="community-input" rows={4} value={config.premium_options.blocked_terms.join("\n")} onChange={event=>setConfig(current=>({...current,premium_options:{...current.premium_options,blocked_terms:parseTerms(event.target.value)}}))} placeholder={"término1\\ntérmino2"}/></label>
            <label>{t[13]}<input className="community-input" type="number" min="5" max="1440" value={config.premium_options.cooldown_minutes} onChange={event=>setConfig(current=>({...current,premium_options:{...current.premium_options,cooldown_minutes:Math.max(5,Math.min(1440,Number(event.target.value)||5))}}))}/></label>
          </div>
          <button className="primary-button" disabled={saving} onClick={save}>{saving?t[16]:t[14]}</button>
          {message&&<p role="status">{message}</p>}
        </>
      )}
    </div>
  );
}
