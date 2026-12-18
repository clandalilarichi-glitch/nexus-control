import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type Config = { enabled: boolean; vote_channel_id: string | null; image_url: string; show_public_notice: boolean };
const defaults: Config = { enabled: false, vote_channel_id: null, image_url: "", show_public_notice: true };
const copy: Record<string,string[]> = {
  es:["Volver a módulos","CONFIGURACIÓN DEL SERVIDOR","Votos","Agradece los votos que recibe NEXUS BOT en Top.gg y recompensa automáticamente a la comunidad.","Activar avisos de votos","Canal para avisos de votos","ID del canal","URL de imagen personalizada","Vista previa de imagen","Mostrar aviso público en el canal","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración.","Selecciona un servidor.","Las recompensas base son 500 monedas y 100 XP por voto. Cada 3 votos consecutivos añade 250 monedas. Al llegar a 7 votos en una semana se entregan 1.500 monedas y 300 XP adicionales.","La imagen se utilizará en los avisos de voto de este servidor. Déjala vacía para usar el diseño predeterminado.","Webhook de Top.gg","Copia la URL completa mostrada y configúrala en Top.gg. El secreto debe coincidir con TOPGG_WEBHOOK_SECRET en las variables de entorno de Cloudflare Pages."],
  en:["Back to modules","SERVER SETTINGS","Votes","Thank users who vote for NEXUS BOT on Top.gg and automatically reward the community.","Enable vote notices","Vote announcement channel","Channel ID","Custom image URL","Image preview","Show public notice in the channel","Save settings","Loading settings…","Saving…","Settings saved. NEXUS BOT will receive the changes automatically.","Could not save settings.","Select a server.","Base rewards are 500 coins and 100 XP per vote. Every 3 consecutive votes adds 250 coins. Reach 7 votes in a week for 1,500 extra coins and 300 XP.","This image will be used in vote notices for this server. Leave it empty to use the default design.","Top.gg webhook","Copy the full URL shown here into Top.gg. Its secret must match TOPGG_WEBHOOK_SECRET in your Cloudflare Pages environment variables."],
  fr:["Retour aux modules","PARAMÈTRES DU SERVEUR","Votes","Remerciez les utilisateurs qui votent pour NEXUS BOT sur Top.gg et récompensez automatiquement la communauté.","Activer les annonces de vote","Salon des annonces","ID du salon","URL de l’image personnalisée","Aperçu de l’image","Afficher une annonce publique","Enregistrer","Chargement…","Enregistrement…","Configuration enregistrée. NEXUS BOT recevra automatiquement les changements.","Échec de l’enregistrement.","Sélectionnez un serveur.","Récompenses : 500 pièces et 100 XP par vote. Tous les 3 votes consécutifs : 250 pièces supplémentaires. 7 votes par semaine : 1 500 pièces et 300 XP supplémentaires.","Cette image sera utilisée pour les annonces de vote de ce serveur. Laissez vide pour utiliser le design par défaut.","Webhook Top.gg","Copiez l’URL complète affichée ici dans Top.gg. Le secret doit correspondre à TOPGG_WEBHOOK_SECRET dans les variables d’environnement Cloudflare Pages."],
  de:["Zurück zu Modulen","SERVER-EINSTELLUNGEN","Abstimmungen","Bedanke dich bei Nutzern, die auf Top.gg für NEXUS BOT stimmen, und belohne die Community automatisch.","Abstimmungsnachrichten aktivieren","Kanal für Abstimmungsnachrichten","Kanal-ID","Benutzerdefinierte Bild-URL","Bildvorschau","Öffentliche Nachricht im Kanal anzeigen","Einstellungen speichern","Lädt…","Speichert…","Gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Speichern fehlgeschlagen.","Server auswählen.","Basisbelohnung: 500 Münzen und 100 XP pro Stimme. Alle 3 aufeinanderfolgenden Stimmen: 250 Münzen extra. 7 Stimmen pro Woche: 1.500 Münzen und 300 XP extra.","Dieses Bild wird für Abstimmungsnachrichten dieses Servers verwendet. Leer lassen für das Standarddesign.","Top.gg-Webhook","Kopiere die vollständige URL in Top.gg. Das Secret muss mit TOPGG_WEBHOOK_SECRET in den Cloudflare-Pages-Umgebungsvariablen übereinstimmen."],
  it:["Torna ai moduli","IMPOSTAZIONI SERVER","Voti","Ringrazia chi vota per NEXUS BOT su Top.gg e premia automaticamente la community.","Attiva gli avvisi di voto","Canale degli avvisi","ID canale","URL immagine personalizzata","Anteprima immagine","Mostra avviso pubblico nel canale","Salva configurazione","Caricamento…","Salvataggio…","Configurazione salvata. NEXUS BOT riceverà automaticamente le modifiche.","Salvataggio non riuscito.","Seleziona un server.","Ricompense base: 500 monete e 100 XP per voto. Ogni 3 voti consecutivi: 250 monete extra. 7 voti a settimana: 1.500 monete e 300 XP extra.","L’immagine sarà usata negli avvisi di voto di questo server. Lascia vuoto per il design predefinito.","Webhook Top.gg","Copia l’URL completo mostrato qui in Top.gg. Il segreto deve corrispondere a TOPGG_WEBHOOK_SECRET nelle variabili d’ambiente di Cloudflare Pages."],
  pt:["Voltar aos módulos","DEFINIÇÕES DO SERVIDOR","Votos","Agradece a quem vota no NEXUS BOT no Top.gg e recompensa automaticamente a comunidade.","Ativar avisos de votos","Canal dos avisos","ID do canal","URL de imagem personalizada","Pré-visualização da imagem","Mostrar aviso público no canal","Guardar configuração","A carregar…","A guardar…","Configuração guardada. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar.","Seleciona um servidor.","Recompensas base: 500 moedas e 100 XP por voto. A cada 3 votos consecutivos: mais 250 moedas. 7 votos por semana: mais 1.500 moedas e 300 XP.","Esta imagem será usada nos avisos de voto deste servidor. Deixa vazio para usar o design predefinido.","Webhook Top.gg","Copia o URL completo apresentado aqui para o Top.gg. O segredo tem de corresponder a TOPGG_WEBHOOK_SECRET nas variáveis de ambiente do Cloudflare Pages."]
};

export default function VotesPage({onBack,language,guildId}:Props) {
  const t=copy[language]||copy.es;
  const webhookUrl = typeof window !== "undefined" ? window.location.origin + "/api/webhooks/topgg" : "/api/webhooks/topgg";
  const [config,setConfig]=useState<Config>(defaults);
  const [loading,setLoading]=useState(false);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");
  useEffect(()=>{
    if(!guildId)return;
    let active=true;
    setLoading(true);
    fetch("/api/discord/guilds/"+guildId+"/votes",{credentials:"same-origin",cache:"no-store"})
      .then(async response=>{const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||t[14]);return data.config||defaults;})
      .then(value=>{if(active)setConfig({...defaults,...value});})
      .catch(error=>{if(active)setMessage(error instanceof Error?error.message:t[14]);})
      .finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  },[guildId]);
  const save=async()=>{
    if(!guildId||saving)return;
    setSaving(true);setMessage("");
    try{
      const response=await fetch("/api/discord/guilds/"+guildId+"/votes",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||t[14]);
      setConfig({...defaults,...data.config});setMessage(t[13]);
    }catch(error){setMessage(error instanceof Error?error.message:t[14]);}
    finally{setSaving(false);}
  };
  if(!guildId)return <div className="empty-state">{t[15]}</div>;
  return <div className="levels-page">
    <button className="back-link" onClick={onBack}>‹ {t[0]}</button>
    <div className="page-heading"><div><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div></div>
    {loading?<section className="content-card community-role-card"><div className="empty-state">{t[11]}</div></section>:<>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t[4]}</h3><p>{t[9]}</p></div><button type="button" className={"toggle "+(config.enabled?"toggle-on":"")} role="switch" aria-checked={config.enabled} onClick={()=>setConfig(v=>({...v,enabled:!v.enabled}))}><span/></button></div>
        <div className="community-form-grid levels-fields">
          <label className="field-label">{t[6]}<input value={config.vote_channel_id||""} onChange={e=>setConfig(v=>({...v,vote_channel_id:e.target.value||null}))} placeholder="123456789012345678"/></label>
          <label className="field-label">{t[7]}<input type="url" maxLength={2048} value={config.image_url} onChange={e=>setConfig(v=>({...v,image_url:e.target.value}))} placeholder="https://..."/></label>
        </div>
        <p className="soft-status">{t[17]}</p>
        <label className="field-label"><span>{t[8]}</span>{config.image_url?<img src={config.image_url} alt="Preview" style={{display:"block",maxWidth:"100%",maxHeight:220,objectFit:"contain",borderRadius:12,marginTop:8}}/>:<span className="soft-status">{t[17]}</span>}</label>
        <div className="card-heading"><div><h3>{t[9]}</h3></div><button type="button" className={"toggle "+(config.show_public_notice?"toggle-on":"")} role="switch" aria-checked={config.show_public_notice} onClick={()=>setConfig(v=>({...v,show_public_notice:!v.show_public_notice}))}><span/></button></div>
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{({en:"Recommended rewards",fr:"Récompenses recommandées",de:"Empfohlene Belohnungen",it:"Ricompense consigliate",pt:"Recompensas recomendadas"} as Record<string,string>)[language] || "Recompensas recomendadas"}</h3><p>{t[16]}</p></div></div>
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t[18]}</h3><p>{t[19]}</p></div></div>
        <div className="soft-status">{webhookUrl}</div>
      </section>
      <section className="levels-save-row"><button className="primary-button" onClick={save} disabled={saving}>{saving?t[12]:t[10]}</button>{message&&<span className="soft-status">{message}</span>}</section>
    </>}
  </div>;
}
