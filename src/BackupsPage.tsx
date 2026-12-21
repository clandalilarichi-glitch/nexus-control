import { useEffect, useState } from "react";
import { DatabaseBackup, Clock3, ShieldCheck, RefreshCw, Save } from "lucide-react";

type BackupConfig = { enabled:boolean; scheduled_enabled:boolean; interval_hours:number; retention_count:number };
const DEFAULT:BackupConfig={enabled:true,scheduled_enabled:false,interval_hours:24,retention_count:5};

export default function BackupsPage({guildId,language}:{guildId:string;language:string}) {
  const [config,setConfig]=useState<BackupConfig>(DEFAULT);
  const [premium,setPremium]=useState(false);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState("");
  const en=language==="en";
  const copy={
    es:{eyebrow:"PROTECCIÓN DEL SERVIDOR",title:"Copias de seguridad",desc:"Guarda la estructura y configuración de tu comunidad para poder recuperarla.",enabled:"Módulo activado",schedule:"Copias programadas",scheduleDesc:"Crear copias automáticamente cuando llegue la fecha prevista.",interval:"Frecuencia",daily:"Cada 24 horas",weekly:"Cada 7 días",retention:"Historial máximo",five:"5 copias",ten:"10 copias",twenty:"20 copias",free:"FREE incluye copias manuales y un historial de 3 copias. La programación y el historial ampliado requieren PREMIUM.",premium:"PREMIUM",save:"Guardar configuración",saving:"Guardando…",saved:"Configuración guardada.",load:"No se pudo cargar la configuración.",error:"No se pudo guardar la configuración.",disabled:"Selecciona un servidor para configurar el módulo.",manual:"Las copias manuales se crean desde Discord con /backup crear. Usa /backup previsualizar antes de restaurar.",safe:"La restauración no elimina automáticamente roles ni canales existentes.",reload:"Recargar"},
    en:{eyebrow:"SERVER PROTECTION",title:"Backups",desc:"Save your community structure and configuration so it can be recovered.",enabled:"Module enabled",schedule:"Scheduled backups",scheduleDesc:"Automatically create backups when they are due.",interval:"Frequency",daily:"Every 24 hours",weekly:"Every 7 days",retention:"Maximum history",five:"5 backups",ten:"10 backups",twenty:"20 backups",free:"FREE includes manual backups and a 3-backup history. Scheduling and extended history require PREMIUM.",premium:"PREMIUM",save:"Save configuration",saving:"Saving…",saved:"Configuration saved.",load:"Could not load configuration.",error:"Could not save configuration.",disabled:"Select a server to configure this module.",manual:"Create manual backups in Discord with /backup crear. Use /backup previsualizar before restoring.",safe:"Restoration does not automatically delete existing roles or channels.",reload:"Reload"}
  } as Record<string,Record<string,string>>;
  const c=copy[en?"en":"es"];
  const load=async()=>{
    if(!guildId){setLoading(false);return;}
    setLoading(true);setError("");
    try{
      const response=await fetch("/api/discord/guilds/"+guildId+"/backups",{credentials:"same-origin",cache:"no-store"});
      const data=await response.json();
      if(!response.ok)throw new Error(data?.error||c.load);
      setConfig({...DEFAULT,...data.config});setPremium(data.isPremium===true);
    }catch(e){setError(e instanceof Error?e.message:c.load);}
    finally{setLoading(false);}
  };
  useEffect(()=>{void load();},[guildId]);
  const save=async()=>{
    setSaving(true);setError("");setSuccess("");
    try{
      const response=await fetch("/api/discord/guilds/"+guildId+"/backups",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)});
      const data=await response.json();
      if(!response.ok||!data?.success)throw new Error(data?.error||c.error);
      setConfig({...DEFAULT,...data.config});setSuccess(c.saved);
    }catch(e){setError(e instanceof Error?e.message:c.error);}
    finally{setSaving(false);}
  };
  if(!guildId)return <section className="content-card">{c.disabled}</section>;
  return <div className="page-section">
    <div className="page-heading"><div><span className="eyebrow">{c.eyebrow}</span><h1>{c.title}</h1><p>{c.desc}</p></div></div>
    {loading?<section className="content-card">Cargando…</section>:<div className="content-card">
      <div className="module-card-top"><div className="module-symbol"><DatabaseBackup size={22}/></div><span className="premium-tag">{premium?c.premium:"FREE"}</span></div>
      <label className="settings-toggle"><input type="checkbox" checked={config.enabled} onChange={e=>setConfig(v=>({...v,enabled:e.target.checked}))}/><span><b>{c.enabled}</b></span></label>
      <div className="module-settings-section" style={{marginTop:22}}>
        <div className="module-card-top"><div><h3>{c.schedule}</h3><p>{c.scheduleDesc}</p></div><Clock3 size={20}/></div>
        <label className="settings-toggle"><input type="checkbox" checked={config.scheduled_enabled} disabled={!premium||!config.enabled} onChange={e=>setConfig(v=>({...v,scheduled_enabled:e.target.checked}))}/><span>{c.schedule}</span></label>
        <div className="form-grid">
          <label>{c.interval}<select value={config.interval_hours} disabled={!premium||!config.scheduled_enabled} onChange={e=>setConfig(v=>({...v,interval_hours:Number(e.target.value)}))}><option value={24}>{c.daily}</option><option value={168}>{c.weekly}</option></select></label>
          <label>{c.retention}<select value={config.retention_count} disabled={!premium} onChange={e=>setConfig(v=>({...v,retention_count:Number(e.target.value)}))}><option value={5}>{c.five}</option><option value={10}>{c.ten}</option><option value={20}>{c.twenty}</option></select></label>
        </div>
      </div>
      <p className="form-hint"><ShieldCheck size={15}/> {c.safe}</p>
      <p className="form-hint">{c.manual}</p>
      {!premium&&<p className="form-hint">{c.free}</p>}
      <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:20}}><button className="secondary-button" onClick={()=>void load()}><RefreshCw size={15}/> {c.reload}</button><button className="primary-button" disabled={saving} onClick={()=>void save()}><Save size={15}/> {saving?c.saving:c.save}</button></div>
      {success&&<p role="status" style={{color:"#22c55e"}}>{success}</p>}
      {error&&<p role="alert" style={{color:"#f87171"}}>{error}</p>}
    </div>}
  </div>;
}
