
import { useEffect, useState } from "react";
import { Check, Clock3, LoaderCircle, Megaphone, Send, Save } from "lucide-react";

const COPY = {
  es: { title:"Anuncios", intro:"Prepara publicaciones para tu comunidad. Publica al momento o programa una fecha si lo deseas.", enabled:"Activar anuncios", channel:"Canal de anuncios", choose:"Selecciona un canal", noChannels:"No hay canales disponibles para NEXUS BOT.", roles:"Roles autorizados (IDs separados por comas)", rolesHelp:"Si lo dejas vacío, podrán publicar los administradores del servidor que tengan acceso al panel.", scheduling:"Permitir programación", schedulingHelp:"Opcional. Si está desactivada, solo se podrá publicar manualmente.", composer:"Crear anuncio", postTitle:"Título", content:"Contenido", image:"Imagen HTTPS (opcional)", preview:"Vista previa", publish:"Publicar ahora", schedule:"Programar", date:"Fecha y hora", save:"Guardar configuración", saving:"Guardando...", sending:"Enviando...", loading:"Cargando...", saved:"Configuración guardada.", published:"Anuncio publicado.", scheduled:"Anuncio programado.", history:"Historial", empty:"Todavía no hay anuncios.", noGuild:"Selecciona un servidor.", error:"No se pudo completar la operación.", status:{queued:"En cola",scheduled:"Programado",publishing:"Publicando",published:"Publicado",failed:"Error",cancelled:"Cancelado"} },
  en: { title:"Announcements", intro:"Prepare posts for your community. Publish immediately or schedule them if you wish.", enabled:"Enable announcements", channel:"Announcement channel", choose:"Select a channel", noChannels:"No channels are available to NEXUS BOT.", roles:"Allowed roles (comma-separated IDs)", rolesHelp:"If empty, server administrators with panel access can publish.", scheduling:"Allow scheduling", schedulingHelp:"Optional. When disabled, announcements can only be published manually.", composer:"Create announcement", postTitle:"Title", content:"Content", image:"HTTPS image (optional)", preview:"Preview", publish:"Publish now", schedule:"Schedule", date:"Date and time", save:"Save settings", saving:"Saving...", sending:"Sending...", loading:"Loading...", saved:"Settings saved.", published:"Announcement published.", scheduled:"Announcement scheduled.", history:"History", empty:"There are no announcements yet.", noGuild:"Select a server.", error:"The operation could not be completed.", status:{queued:"Queued",scheduled:"Scheduled",publishing:"Publishing",published:"Published",failed:"Failed",cancelled:"Cancelled"} },
  fr: { title:"Annonces", intro:"Préparez des publications pour votre communauté. Publiez immédiatement ou programmez-les si vous le souhaitez.", enabled:"Activer les annonces", channel:"Salon des annonces", choose:"Choisir un salon", noChannels:"Aucun salon disponible pour NEXUS BOT.", roles:"Rôles autorisés (IDs séparés par des virgules)", rolesHelp:"Si vide, les administrateurs du serveur ayant accès au panneau peuvent publier.", scheduling:"Autoriser la programmation", schedulingHelp:"Facultatif. Si désactivée, seules les publications manuelles sont possibles.", composer:"Créer une annonce", postTitle:"Titre", content:"Contenu", image:"Image HTTPS (facultative)", preview:"Aperçu", publish:"Publier maintenant", schedule:"Programmer", date:"Date et heure", save:"Enregistrer", saving:"Enregistrement...", sending:"Envoi...", loading:"Chargement...", saved:"Paramètres enregistrés.", published:"Annonce publiée.", scheduled:"Annonce programmée.", history:"Historique", empty:"Aucune annonce pour le moment.", noGuild:"Sélectionnez un serveur.", error:"Impossible de terminer l'opération.", status:{queued:"En attente",scheduled:"Programmée",publishing:"Publication",published:"Publiée",failed:"Échec",cancelled:"Annulée"} },
  de: { title:"Ankündigungen", intro:"Erstelle Beiträge für deine Community. Veröffentliche sofort oder plane sie optional.", enabled:"Ankündigungen aktivieren", channel:"Ankündigungskanal", choose:"Kanal auswählen", noChannels:"Keine Kanäle für NEXUS BOT verfügbar.", roles:"Erlaubte Rollen (IDs durch Kommas getrennt)", rolesHelp:"Wenn leer, können Serveradministratoren mit Panelzugriff veröffentlichen.", scheduling:"Planung erlauben", schedulingHelp:"Optional. Wenn deaktiviert, sind nur manuelle Veröffentlichungen möglich.", composer:"Ankündigung erstellen", postTitle:"Titel", content:"Inhalt", image:"HTTPS-Bild (optional)", preview:"Vorschau", publish:"Jetzt veröffentlichen", schedule:"Planen", date:"Datum und Uhrzeit", save:"Einstellungen speichern", saving:"Speichern...", sending:"Senden...", loading:"Laden...", saved:"Einstellungen gespeichert.", published:"Ankündigung veröffentlicht.", scheduled:"Ankündigung geplant.", history:"Verlauf", empty:"Noch keine Ankündigungen.", noGuild:"Wähle einen Server aus.", error:"Der Vorgang konnte nicht abgeschlossen werden.", status:{queued:"In Warteschlange",scheduled:"Geplant",publishing:"Wird veröffentlicht",published:"Veröffentlicht",failed:"Fehlgeschlagen",cancelled:"Abgebrochen"} },
  it: { title:"Annunci", intro:"Prepara pubblicazioni per la tua community. Pubblica subito oppure programma quando vuoi.", enabled:"Attiva annunci", channel:"Canale annunci", choose:"Seleziona un canale", noChannels:"Nessun canale disponibile per NEXUS BOT.", roles:"Ruoli autorizzati (ID separati da virgole)", rolesHelp:"Se vuoto, possono pubblicare gli amministratori del server con accesso al pannello.", scheduling:"Consenti programmazione", schedulingHelp:"Facoltativa. Se disattivata, si potrà pubblicare solo manualmente.", composer:"Crea annuncio", postTitle:"Titolo", content:"Contenuto", image:"Immagine HTTPS (facoltativa)", preview:"Anteprima", publish:"Pubblica ora", schedule:"Programma", date:"Data e ora", save:"Salva configurazione", saving:"Salvataggio...", sending:"Invio...", loading:"Caricamento...", saved:"Configurazione salvata.", published:"Annuncio pubblicato.", scheduled:"Annuncio programmato.", history:"Cronologia", empty:"Nessun annuncio ancora.", noGuild:"Seleziona un server.", error:"Impossibile completare l'operazione.", status:{queued:"In coda",scheduled:"Programmato",publishing:"Pubblicazione",published:"Pubblicato",failed:"Errore",cancelled:"Annullato"} },
  pt: { title:"Anúncios", intro:"Prepara publicações para a tua comunidade. Publica imediatamente ou agenda se quiseres.", enabled:"Ativar anúncios", channel:"Canal de anúncios", choose:"Seleciona um canal", noChannels:"Não há canais disponíveis para o NEXUS BOT.", roles:"Cargos autorizados (IDs separados por vírgulas)", rolesHelp:"Se ficar vazio, os administradores do servidor com acesso ao painel podem publicar.", scheduling:"Permitir agendamento", schedulingHelp:"Opcional. Se estiver desativado, só será possível publicar manualmente.", composer:"Criar anúncio", postTitle:"Título", content:"Conteúdo", image:"Imagem HTTPS (opcional)", preview:"Pré-visualização", publish:"Publicar agora", schedule:"Agendar", date:"Data e hora", save:"Guardar configuração", saving:"A guardar...", sending:"A enviar...", loading:"A carregar...", saved:"Configuração guardada.", published:"Anúncio publicado.", scheduled:"Anúncio agendado.", history:"Histórico", empty:"Ainda não há anúncios.", noGuild:"Seleciona um servidor.", error:"Não foi possível concluir a operação.", status:{queued:"Na fila",scheduled:"Agendado",publishing:"A publicar",published:"Publicado",failed:"Falhou",cancelled:"Cancelado"} }
};

function formatDateTimeLocal(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", hourCycle:"h23" }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

function zonedDateTimeToIso(value, timeZone) {
  const [datePart, timePart] = value.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);
  const target = Date.UTC(year, month - 1, day, hour, minute);
  let guess = target;
  for (let i = 0; i < 4; i++) {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit", hourCycle:"h23" }).formatToParts(new Date(guess));
    const values = Object.fromEntries(parts.map(part => [part.type, Number(part.value)]));
    const represented = Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute, values.second);
    guess += target - represented;
  }
  return new Date(guess).toISOString();
}

const field = { width:"100%", boxSizing:"border-box", padding:"11px 12px", borderRadius:9, border:"1px solid rgba(86,140,255,.3)", background:"#111426", color:"#f4f6ff", outline:"none" };

export default function AnnouncementSettings({ guild, language = "es" }) {
  const t = COPY[language] || COPY.es;
  const [settings,setSettings] = useState({enabled:false,channel_id:"",allowed_role_ids:[],scheduling_enabled:false});
  const [channels,setChannels] = useState([]);
  const [items,setItems] = useState([]);
  const [canManageSettings,setCanManageSettings] = useState(true);
  const [timezone,setTimezone] = useState("Europe/Madrid");
  const [title,setTitle] = useState("");
  const [content,setContent] = useState("");
  const [image,setImage] = useState("");
  const [date,setDate] = useState("");
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");

  async function load() {
    if (!guild?.id) { setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const a = await fetch(`/api/guilds/${guild.id}/announcements`,{credentials:"include"});
      const data = await a.json();
      if (!a.ok) throw new Error(data.message || t.error);
      setSettings(current=>({...current,...data.settings,allowed_role_ids:data.settings?.allowed_role_ids || []}));
      setCanManageSettings(data.can_manage_settings !== false);
      setTimezone(data.timezone || "Europe/Madrid");
      setItems(data.announcements || []);
      if (data.can_manage_settings !== false) {
        const channelResponse = await fetch(`/api/guilds/${guild.id}/channels`,{credentials:"include"});
        const channelData = await channelResponse.json();
        setChannels(channelResponse.ok ? (channelData.channels || []) : []);
        if (!channelResponse.ok) setError(channelData.message || t.error);
      } else { setChannels([]); }
    } catch(e) { setError(e.message || t.error); }
    finally { setLoading(false); }
  }
  useEffect(()=>{ load(); },[guild?.id,language]);

  async function saveSettings() {
    setSaving(true); setError(""); setNotice("");
    try {
      const response=await fetch(`/api/guilds/${guild.id}/announcements`,{method:"PATCH",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify(settings)});
      const data=await response.json(); if(!response.ok) throw new Error(data.message || t.error);
      setNotice(data.message || t.saved);
    } catch(e){setError(e.message || t.error);} finally{setSaving(false);}
  }

  async function submit(mode) {
    setBusy(true); setError(""); setNotice("");
    try {
      const response=await fetch(`/api/guilds/${guild.id}/announcements`,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode,title,content,image_url:image,scheduled_at:date ? zonedDateTimeToIso(date,timezone) : null})});
      const data=await response.json(); if(!response.ok) throw new Error(data.message || t.error);
      setNotice(data.message || (mode==="publish"?t.published:t.scheduled));
      setTitle(""); setContent(""); setImage(""); setDate(""); await load();
    } catch(e){setError(e.message || t.error);} finally{setBusy(false);}
  }

  const roleText = settings.allowed_role_ids.join(", ");
  if(loading) return <div style={{padding:30,textAlign:"center",color:"#aab5ce"}}><LoaderCircle size={22}/> {t.loading}</div>;

  return <section style={{width:"100%",maxWidth:1120}}>
    <div style={{marginBottom:14}}>
      <div style={{display:"flex",alignItems:"center",gap:10}}><Megaphone size={20}/><h2 style={{margin:0}}>{t.title}</h2></div>
      <p style={{color:"#9ba9c8",marginTop:6}}>{t.intro}</p>
      {error && <p role="alert" style={{color:"#ff9ba9"}}>{error}</p>}
      {notice && <p role="status" style={{color:"#79ddb5"}}><Check size={15}/> {notice}</p>}
    </div>
    {canManageSettings && <div className="panel-card" style={{padding:"clamp(18px,3vw,28px)",background:"linear-gradient(145deg,rgba(20,27,52,.98),rgba(13,17,34,.98))",border:"1px solid rgba(88,140,255,.2)"}}>
      <label style={{display:"flex",gap:10,alignItems:"center",margin:"18px 0"}}><input type="checkbox" checked={settings.enabled} onChange={e=>setSettings(s=>({...s,enabled:e.target.checked}))}/><strong>{t.enabled}</strong></label>
      <label>{t.channel}</label>
      <select value={settings.channel_id} onChange={e=>setSettings(s=>({...s,channel_id:e.target.value}))} style={field}>
        <option value="">{channels.length?t.choose:t.noChannels}</option>
        {channels.map(c=><option key={c.id} value={c.id}># {c.name}</option>)}
      </select>
      <label style={{display:"block",marginTop:16}}>{t.roles}</label>
      <input value={roleText} onChange={e=>setSettings(s=>({...s,allowed_role_ids:e.target.value.split(",").map(x=>x.trim()).filter(Boolean)}))} style={field} placeholder="123456789012345678, ..."/>
      <p style={{fontSize:12,color:"#8997b8"}}>{t.rolesHelp}</p>
      <label style={{display:"flex",gap:10,alignItems:"center",margin:"16px 0 6px"}}><input type="checkbox" checked={settings.scheduling_enabled} onChange={e=>setSettings(s=>({...s,scheduling_enabled:e.target.checked}))}/><strong>{t.scheduling}</strong></label>
      <p style={{fontSize:12,color:"#8997b8"}}>{t.schedulingHelp}</p>
      <button type="button" onClick={saveSettings} disabled={saving} style={{...field,width:"auto",marginTop:10,cursor:"pointer"}}><Save size={15}/> {saving?t.saving:t.save}</button>
    </div>}

    <div className="panel-card" style={{padding:"clamp(18px,3vw,28px)",marginTop:18,background:"rgba(17,22,40,.9)",border:"1px solid rgba(88,140,255,.18)"}}>
      <h3 style={{marginTop:0}}>{t.composer}</h3>
      <label>{t.postTitle}</label><input value={title} maxLength={256} onChange={e=>setTitle(e.target.value)} style={field}/>
      <label style={{display:"block",marginTop:14}}>{t.content}</label><textarea value={content} maxLength={4000} rows={6} onChange={e=>setContent(e.target.value)} style={{...field,resize:"vertical"}}/>
      <label style={{display:"block",marginTop:14}}>{t.image}</label><input value={image} onChange={e=>setImage(e.target.value)} style={field} placeholder="https://..."/>
      <div style={{marginTop:18,padding:16,borderRadius:12,background:"#111426",border:"1px solid rgba(86,140,255,.2)"}}>
        <strong>{t.preview}</strong><h3 style={{marginBottom:6}}>{title || t.postTitle}</h3><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{content || " "}</p>
        {image && <img src={image} alt="" style={{maxWidth:"100%",maxHeight:220,objectFit:"contain",borderRadius:8}}/>}
      </div>
      {settings.scheduling_enabled && <>
        <label style={{display:"block",marginTop:16}}>{t.date} ({timezone})</label>
        <input type="datetime-local" value={date} min={formatDateTimeLocal(new Date(Date.now()+60000),timezone)} onChange={e=>setDate(e.target.value)} style={field}/>
      </>}
      <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:16}}>
        <button type="button" disabled={busy || !settings.enabled || !settings.channel_id || !title.trim() || !content.trim()} onClick={()=>submit("publish")} style={{...field,width:"auto",cursor:"pointer"}}><Send size={15}/> {busy?t.sending:t.publish}</button>
        {settings.scheduling_enabled && <button type="button" disabled={busy || !settings.enabled || !settings.channel_id || !title.trim() || !content.trim() || !date} onClick={()=>submit("schedule")} style={{...field,width:"auto",cursor:"pointer"}}><Clock3 size={15}/> {t.schedule}</button>}
      </div>
    </div>

    <div className="panel-card" style={{padding:"clamp(18px,3vw,28px)",marginTop:18}}>
      <h3 style={{marginTop:0}}>{t.history}</h3>
      {!items.length ? <p style={{color:"#8997b8"}}>{t.empty}</p> : <div style={{display:"grid",gap:10}}>
        {items.map(item=><div key={item.id} style={{padding:13,borderRadius:10,background:"rgba(17,22,40,.8)",border:"1px solid rgba(86,140,255,.14)"}}>
          <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><strong>{item.title}</strong><span style={{color:"#9ba9c8",fontSize:12}}>{t.status[item.status] || item.status}</span></div>
          <p style={{color:"#aab5ce",fontSize:12,marginBottom:0}}>{(item.scheduled_at || item.created_at) ? new Date(item.scheduled_at || item.created_at).toLocaleString(undefined,{timeZone:timezone}) : ""}</p>
          {item.error_message && <p style={{color:"#ff9ba9",fontSize:12}}>{item.error_message}</p>}
        </div>)}
      </div>}
    </div>
  </section>;
}
