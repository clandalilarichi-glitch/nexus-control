import { useEffect,useState } from "react";
import { Activity,ShieldCheck,RefreshCw,Save } from "lucide-react";

export default function DiagnosticsPage({guildId,language}:{guildId:string;language:string}){
  const [enabled,setEnabled]=useState(false);
  const [premium,setPremium]=useState(false);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState("");
  const copy:Record<string,Record<string,string>>={
    es:{eyebrow:"ESTADO DEL SERVIDOR",title:"Diagnóstico",desc:"Comprueba la conexión, los permisos del bot, los intents y los canales configurados.",enabled:"Activar módulo",free:"FREE permite ejecutar comprobaciones manuales desde Discord con /diagnostico ejecutar.",premium:"PREMIUM incluye historial de los últimos 50 diagnósticos y consulta con /diagnostico historial.",safety:"El diagnóstico es informativo: no cambia permisos, roles ni configuración automáticamente.",save:"Guardar configuración",saving:"Guardando…",saved:"Configuración guardada.",load:"No se pudo cargar la configuración.",error:"No se pudo guardar la configuración.",reload:"Recargar",disabled:"Selecciona un servidor."},
    en:{eyebrow:"SERVER STATUS",title:"Diagnostics",desc:"Check the bot connection, permissions, intents and configured channels.",enabled:"Enable module",free:"FREE allows manual checks in Discord with /diagnostico ejecutar.",premium:"PREMIUM includes a history of the latest 50 reports and /diagnostico historial.",safety:"Diagnostics are informational: permissions, roles and settings are never changed automatically.",save:"Save configuration",saving:"Saving…",saved:"Configuration saved.",load:"Could not load configuration.",error:"Could not save configuration.",reload:"Reload",disabled:"Select a server."},
    fr:{eyebrow:"ÉTAT DU SERVEUR",title:"Diagnostic",desc:"Vérifiez la connexion, les permissions du bot, les intents et les salons configurés.",enabled:"Activer le module",free:"FREE permet d’exécuter des vérifications manuelles avec /diagnostico ejecutar.",premium:"PREMIUM inclut l’historique des 50 derniers rapports et /diagnostico historial.",safety:"Le diagnostic est informatif : aucune permission, aucun rôle ni paramètre n’est modifié automatiquement.",save:"Enregistrer",saving:"Enregistrement…",saved:"Configuration enregistrée.",load:"Impossible de charger la configuration.",error:"Impossible d’enregistrer la configuration.",reload:"Actualiser",disabled:"Sélectionnez un serveur."},
    de:{eyebrow:"SERVERSTATUS",title:"Diagnose",desc:"Prüfe Bot-Verbindung, Berechtigungen, Intents und konfigurierte Kanäle.",enabled:"Modul aktivieren",free:"FREE ermöglicht manuelle Prüfungen mit /diagnostico ejecutar.",premium:"PREMIUM enthält einen Verlauf der letzten 50 Berichte und /diagnostico historial.",safety:"Die Diagnose ist informativ: Berechtigungen, Rollen und Einstellungen werden nicht automatisch geändert.",save:"Einstellungen speichern",saving:"Speichern…",saved:"Einstellungen gespeichert.",load:"Einstellungen konnten nicht geladen werden.",error:"Einstellungen konnten nicht gespeichert werden.",reload:"Neu laden",disabled:"Wähle einen Server."},
    it:{eyebrow:"STATO DEL SERVER",title:"Diagnostica",desc:"Controlla connessione, permessi del bot, intents e canali configurati.",enabled:"Attiva modulo",free:"FREE consente controlli manuali su Discord con /diagnostico ejecutar.",premium:"PREMIUM include la cronologia degli ultimi 50 rapporti e /diagnostico historial.",safety:"La diagnostica è informativa: permessi, ruoli e configurazioni non vengono modificati automaticamente.",save:"Salva configurazione",saving:"Salvataggio…",saved:"Configurazione salvata.",load:"Impossibile caricare la configurazione.",error:"Impossibile salvare la configurazione.",reload:"Ricarica",disabled:"Seleziona un server."},
    pt:{eyebrow:"ESTADO DO SERVIDOR",title:"Diagnóstico",desc:"Verifica a ligação, permissões do bot, intents e canais configurados.",enabled:"Ativar módulo",free:"FREE permite verificações manuais no Discord com /diagnostico ejecutar.",premium:"PREMIUM inclui histórico dos últimos 50 relatórios e /diagnostico historial.",safety:"O diagnóstico é informativo: permissões, cargos e configurações não são alterados automaticamente.",save:"Guardar configuração",saving:"A guardar…",saved:"Configuração guardada.",load:"Não foi possível carregar a configuração.",error:"Não foi possível guardar a configuração.",reload:"Recarregar",disabled:"Seleciona um servidor."}
  };
  const c=copy[language]??copy.es;
  const load=async()=>{
    if(!guildId){setLoading(false);return;}
    setLoading(true);setError("");
    try{
      const response=await fetch("/api/discord/guilds/"+guildId+"/diagnostics",{credentials:"same-origin",cache:"no-store"});
      const data=await response.json();
      if(!response.ok)throw new Error(data?.error||c.load);
      setEnabled(data.config?.enabled===true);setPremium(data.isPremium===true);
    }catch(e){setError(e instanceof Error?e.message:c.load);}
    finally{setLoading(false);}
  };
  useEffect(()=>{void load();},[guildId]);
  const save=async()=>{
    setSaving(true);setError("");setSuccess("");
    try{
      const response=await fetch("/api/discord/guilds/"+guildId+"/diagnostics",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({enabled})});
      const data=await response.json();
      if(!response.ok||!data?.success)throw new Error(data?.error||c.error);
      setSuccess(c.saved);
    }catch(e){setError(e instanceof Error?e.message:c.error);}
    finally{setSaving(false);}
  };
  if(!guildId)return <section className="content-card">{c.disabled}</section>;
  return <div className="page-section">
    <div className="page-heading"><div><span className="eyebrow">{c.eyebrow}</span><h1>{c.title}</h1><p>{c.desc}</p></div></div>
    {loading?<section className="content-card">Cargando…</section>:<section className="content-card">
      <div className="module-card-top"><div className="module-symbol"><Activity size={22}/></div><span className="premium-tag">{premium?"PREMIUM":"FREE"}</span></div>
      <label className="settings-toggle"><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/><span><b>{c.enabled}</b></span></label>
      <p className="form-hint"><ShieldCheck size={15}/> {c.safety}</p>
      <p className="form-hint">{premium?c.premium:c.free}</p>
      <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:20}}><button className="secondary-button" onClick={()=>void load()}><RefreshCw size={15}/>{c.reload}</button><button className="primary-button" disabled={saving} onClick={()=>void save()}><Save size={15}/>{saving?c.saving:c.save}</button></div>
      {success&&<p role="status" style={{color:"#22c55e"}}>{success}</p>}{error&&<p role="alert" style={{color:"#f87171"}}>{error}</p>}
    </section>}
  </div>;
}
