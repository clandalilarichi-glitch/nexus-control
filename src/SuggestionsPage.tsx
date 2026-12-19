import { useEffect,useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";
import DiscordRoleSelect from "./DiscordRoleSelect";

type Config={enabled:boolean;channel_id:string|null;staff_role_ids:string[];premium_options:{anonymous_suggestions:boolean;custom_categories:string[];auto_close_negative_votes:boolean;negative_vote_threshold:number}};
type Props={onBack:()=>void;language:NexusLanguage;guildId:string};
const defaults:Config={enabled:false,channel_id:null,staff_role_ids:[],premium_options:{anonymous_suggestions:false,custom_categories:[],auto_close_negative_votes:false,negative_vote_threshold:10}};

const labels:Record<string,string[]> = {
es:["Volver a módulos","PARTICIPACIÓN DE LA COMUNIDAD","Sugerencias","Recoge propuestas de los miembros, permite votar a favor o en contra y gestiona su estado desde Discord.","Activar módulo","Canal público donde se publicarán las sugerencias","Roles autorizados para gestionar sugerencias","FREE","Envío de propuestas, categorías básicas, votación positiva/negativa, historial y estados: pendiente, en revisión, aceptada, rechazada e implementada.","PREMIUM","Sugerencias anónimas, categorías personalizadas, cierre automático por votos negativos y estadísticas avanzadas.","Ocultar autor en las publicaciones (PREMIUM)","Categorías personalizadas (una por línea)","Cerrar automáticamente al alcanzar votos negativos (PREMIUM)","Umbral de votos negativos","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración."],
en:["Back to modules","COMMUNITY PARTICIPATION","Suggestions","Collect member ideas, allow upvotes and downvotes, and manage their status directly in Discord.","Enable module","Public channel where suggestions will be posted","Roles authorized to manage suggestions","FREE","Submit ideas, basic categories, upvote/downvote, history and statuses: pending, under review, accepted, rejected and implemented.","PREMIUM","Anonymous suggestions, custom categories, automatic closure after negative votes and advanced statistics.","Hide the author in public posts (PREMIUM)","Custom categories (one per line)","Automatically close after reaching negative votes (PREMIUM)","Negative vote threshold","Save settings","Loading settings…","Saving…","Settings saved. NEXUS BOT will receive changes automatically.","Could not save settings."],
fr:["Retour aux modules","PARTICIPATION DE LA COMMUNAUTÉ","Suggestions","Recueillez les idées des membres, autorisez les votes positifs et négatifs et gérez leur statut depuis Discord.","Activer le module","Salon public où publier les suggestions","Rôles autorisés à gérer les suggestions","FREE","Envoi d’idées, catégories de base, votes positifs/négatifs, historique et statuts : en attente, en examen, acceptée, refusée et mise en œuvre.","PREMIUM","Suggestions anonymes, catégories personnalisées, fermeture automatique après votes négatifs et statistiques avancées.","Masquer l’auteur dans les publications (PREMIUM)","Catégories personnalisées (une par ligne)","Fermer automatiquement après le seuil de votes négatifs (PREMIUM)","Seuil de votes négatifs","Enregistrer","Chargement…","Enregistrement…","Configuration enregistrée. NEXUS BOT recevra les changements.","Impossible d’enregistrer."],
de:["Zurück zu Modulen","COMMUNITY-BETEILIGUNG","Vorschläge","Sammle Ideen der Mitglieder, ermögliche positive und negative Stimmen und verwalte den Status direkt in Discord.","Modul aktivieren","Öffentlicher Kanal für Vorschläge","Rollen mit Berechtigung zur Vorschlagsverwaltung","FREE","Vorschläge einreichen, Basiskategorien, positive/negative Stimmen, Verlauf und Status: offen, in Prüfung, angenommen, abgelehnt und umgesetzt.","PREMIUM","Anonyme Vorschläge, eigene Kategorien, automatische Schließung nach negativen Stimmen und erweiterte Statistiken.","Autor in öffentlichen Beiträgen verbergen (PREMIUM)","Eigene Kategorien (eine pro Zeile)","Nach Erreichen negativer Stimmen automatisch schließen (PREMIUM)","Schwellenwert negativer Stimmen","Einstellungen speichern","Einstellungen werden geladen…","Wird gespeichert…","Einstellungen gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Einstellungen konnten nicht gespeichert werden."],
it:["Torna ai moduli","PARTECIPAZIONE DELLA COMMUNITY","Suggerimenti","Raccogli idee dai membri, consenti voti positivi e negativi e gestisci lo stato direttamente da Discord.","Attiva modulo","Canale pubblico in cui pubblicare i suggerimenti","Ruoli autorizzati a gestire i suggerimenti","FREE","Invio di idee, categorie base, voti positivi/negativi, cronologia e stati: in attesa, in revisione, accettata, rifiutata e implementata.","PREMIUM","Suggerimenti anonimi, categorie personalizzate, chiusura automatica dopo voti negativi e statistiche avanzate.","Nascondi l’autore nei post pubblici (PREMIUM)","Categorie personalizzate (una per riga)","Chiudi automaticamente al raggiungimento dei voti negativi (PREMIUM)","Soglia di voti negativi","Salva impostazioni","Caricamento configurazione…","Salvataggio…","Configurazione salvata. NEXUS BOT riceverà automaticamente le modifiche.","Impossibile salvare la configurazione."],
pt:["Voltar aos módulos","PARTICIPAÇÃO DA COMUNIDADE","Sugestões","Recolhe ideias dos membros, permite votos positivos e negativos e gere o estado diretamente no Discord.","Ativar módulo","Canal público onde serão publicadas as sugestões","Cargos autorizados a gerir sugestões","FREE","Envio de ideias, categorias básicas, votos positivos/negativos, histórico e estados: pendente, em análise, aceite, rejeitado e implementado.","PREMIUM","Sugestões anónimas, categorias personalizadas, fecho automático após votos negativos e estatísticas avançadas.","Ocultar o autor nas publicações (PREMIUM)","Categorias personalizadas (uma por linha)","Fechar automaticamente ao atingir votos negativos (PREMIUM)","Limite de votos negativos","Guardar configurações","A carregar configuração…","A guardar…","Configuração guardada. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar a configuração."]
};

function parseCategories(value:string) {
  return [...new Set(value.split("\n").map(item=>item.trim().toLowerCase()).filter(Boolean))].slice(0,30);
}

export default function SuggestionsPage({onBack,language,guildId}:Props) {
  const t=labels[language]||labels.es;
  const [config,setConfig]=useState<Config>(defaults);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");

  useEffect(()=>{
    let active=true;
    setLoading(true);
    fetch("/api/discord/guilds/"+guildId+"/suggestions",{credentials:"same-origin",cache:"no-store"})
      .then(async response=>{
        const data=await response.json();
        if(!response.ok) throw new Error(data.error||t[19]);
        if(active) setConfig({...defaults,...data.config,premium_options:{...defaults.premium_options,...data.config?.premium_options}});
      })
      .catch(error=>{if(active)setMessage(error instanceof Error?error.message:t[19]);})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[guildId,t]);

  async function save() {
    setSaving(true);setMessage("");
    try {
      const response=await fetch("/api/discord/guilds/"+guildId+"/suggestions",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||t[19]);
      setConfig({...defaults,...data.config,premium_options:{...defaults.premium_options,...data.config?.premium_options}});
      setMessage(t[18]);
    } catch(error) {
      setMessage(error instanceof Error?error.message:t[19]);
    } finally {setSaving(false);}
  }

  return (
    <div className="module-page">
      <button className="back-button" onClick={onBack}>← {t[0]}</button>
      <div className="module-heading"><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div>
      {loading?<p>{t[16]}</p>:(
        <>
          <label className="toggle-row"><input type="checkbox" checked={config.enabled} onChange={event=>setConfig(current=>({...current,enabled:event.target.checked}))}/><span>{t[4]}</span></label>
          <div className="module-card">
            <label>{t[5]}<DiscordChannelSelect guildId={guildId} value={config.channel_id||""} onChange={value=>setConfig(current=>({...current,channel_id:value||null}))} language={language} allowedTypes={[0,5]}/></label>
            <label>{t[6]}<DiscordRoleSelect guildId={guildId} value={config.staff_role_ids} onChange={value=>setConfig(current=>({...current,staff_role_ids:value}))} language={language}/></label>
          </div>
          <div className="module-card">
            <h3>{t[7]}</h3><p>{t[8]}</p>
            <h3>{t[9]}</h3><p>{t[10]}</p>
            <label className="toggle-row"><input type="checkbox" checked={config.premium_options.anonymous_suggestions} onChange={event=>setConfig(current=>({...current,premium_options:{...current.premium_options,anonymous_suggestions:event.target.checked}}))}/><span>{t[11]}</span></label>
            <label>{t[12]}<textarea className="community-input" rows={4} value={config.premium_options.custom_categories.join("\n")} onChange={event=>setConfig(current=>({...current,premium_options:{...current.premium_options,custom_categories:parseCategories(event.target.value)}}))} placeholder="tecnología, comunidad, eventos"/></label>
            <label className="toggle-row"><input type="checkbox" checked={config.premium_options.auto_close_negative_votes} onChange={event=>setConfig(current=>({...current,premium_options:{...current.premium_options,auto_close_negative_votes:event.target.checked}}))}/><span>{t[13]}</span></label>
            <label>{t[14]}<input className="community-input" type="number" min="3" max="1000" value={config.premium_options.negative_vote_threshold} onChange={event=>setConfig(current=>({...current,premium_options:{...current.premium_options,negative_vote_threshold:Math.max(3,Math.min(1000,Number(event.target.value)||3))}}))}/></label>
          </div>
          <button className="primary-button" disabled={saving} onClick={save}>{saving?t[17]:t[15]}</button>
          {message&&<p role="status">{message}</p>}
        </>
      )}
    </div>
  );
}
