import { useEffect, useState } from "react";
import DiscordChannelSelect from "./DiscordChannelSelect";
import type { NexusLanguage } from "./data/moduleTranslations";

type Config = {
  enabled: boolean;
  verification_channel_id: string | null;
  verified_role_id: string;
  unverified_role_id: string;
  log_channel_id: string | null;
  method: "buttons" | "captcha" | "questions";
  question_prompt: string;
  question_answer: string;
  max_attempts: number;
  timeout_minutes: number;
  auto_kick: boolean;
  block_suspicious_accounts: boolean;
  min_account_age_days: number;
};
const defaults: Config = {
  enabled: false, verification_channel_id: null, verified_role_id: "",
  log_channel_id: null, method: "buttons",
  question_prompt: "¿Cuánto es 3 + 4?", question_answer: "", max_attempts: 3, timeout_minutes: 10,
  auto_kick: false, block_suspicious_accounts: false, min_account_age_days: 7
};
const copy: Record<string, string[]> = {
 es: ["Volver a módulos","CONFIGURACIÓN DEL SERVIDOR","Verificación","Controla el acceso de nuevos miembros y asigna un rol cuando completen la verificación.","Activar verificación","Canal de verificación","Rol de miembro verificado (ID del rol)","Canal de registros","Método de verificación","Botón de verificación","CAPTCHA","Preguntas de seguridad","Intentos permitidos","Tiempo para completar (minutos)","Expulsar automáticamente al agotar intentos","Protección de cuentas sospechosas","Edad mínima de la cuenta (días)","Pregunta de seguridad","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada en NEXUS CONTROL.","No se pudo guardar la configuración.","Selecciona un servidor para configurar el módulo.","FREE","PREMIUM","El botón básico estará disponible en FREE. CAPTCHA, preguntas y controles avanzados se preparan como opciones PREMIUM.","NEXUS BOT sincronizará estos ajustes al actualizarse. Asigna el rol sin verificar al entrar y configura los permisos de canales para que solo el rol verificado acceda. El botón es FREE; CAPTCHA, preguntas y controles avanzados requieren PREMIUM.", "Respuesta correcta (solo para el método de preguntas)", "Rol sin verificar (ID del rol)"],
 en: ["Back to modules","SERVER SETTINGS","Verification","Control access for new members and assign a role after successful verification.","Enable verification","Verification channel","Verified member role (role ID)","Log channel","Verification method","Verification button","CAPTCHA","Security questions","Allowed attempts","Time to complete (minutes)","Automatically kick after failed attempts","Suspicious account protection","Minimum account age (days)","Security question","Save settings","Loading settings…","Saving…","Settings saved in NEXUS CONTROL.","Could not save settings.","Select a server to configure this module.","FREE","PREMIUM","Basic button verification will be FREE. CAPTCHA, questions and advanced controls are planned as PREMIUM options.","NEXUS BOT will sync these settings after its update. Assign the unverified role on join and set channel permissions so only the verified role can access them. Button verification is FREE; CAPTCHA, questions and advanced controls require PREMIUM.", "Correct answer (questions method only)", "Unverified member role (role ID)"],
 fr: ["Retour aux modules","PARAMÈTRES DU SERVEUR","Vérification","Contrôlez l’accès des nouveaux membres et attribuez un rôle après validation.","Activer la vérification","Salon de vérification","Rôle membre vérifié (ID)","Salon des journaux","Méthode de vérification","Bouton de vérification","CAPTCHA","Questions de sécurité","Tentatives autorisées","Délai (minutes)","Expulser après échec des tentatives","Protection des comptes suspects","Âge minimum du compte (jours)","Question de sécurité","Enregistrer","Chargement…","Enregistrement…","Paramètres enregistrés dans NEXUS CONTROL.","Échec de l’enregistrement.","Sélectionnez un serveur.","FREE","PREMIUM","La vérification par bouton sera FREE. CAPTCHA, questions et contrôles avancés sont prévus en PREMIUM.","NEXUS BOT synchronisera ces paramètres après sa mise à jour. Attribuez le rôle non vérifié à l’arrivée et réglez les permissions des salons pour que seul le rôle vérifié y accède. Le bouton est FREE ; CAPTCHA, questions et contrôles avancés nécessitent PREMIUM.", "Réponse correcte (méthode par questions uniquement)", "Rôle membre non vérifié (ID)"],
 de: ["Zurück zu Modulen","SERVER-EINSTELLUNGEN","Verifizierung","Kontrolliere den Zugang neuer Mitglieder und weise nach erfolgreicher Prüfung eine Rolle zu.","Verifizierung aktivieren","Verifizierungskanal","Rolle für verifizierte Mitglieder (Rollen-ID)","Protokollkanal","Verifizierungsmethode","Verifizierungsbutton","CAPTCHA","Sicherheitsfragen","Erlaubte Versuche","Zeitlimit (Minuten)","Nach Fehlversuchen automatisch kicken","Schutz verdächtiger Konten","Mindestalter des Kontos (Tage)","Sicherheitsfrage","Speichern","Lädt…","Speichert…","Einstellungen in NEXUS CONTROL gespeichert.","Speichern fehlgeschlagen.","Server auswählen.","FREE","PREMIUM","Die einfache Button-Verifizierung ist FREE. CAPTCHA, Fragen und erweiterte Kontrollen sind als PREMIUM geplant.","NEXUS BOT synchronisiert diese Einstellungen nach dem Update. Weise beim Beitritt die nicht verifizierte Rolle zu und beschränke Kanäle auf die verifizierte Rolle. Der Button ist FREE; CAPTCHA, Fragen und erweiterte Kontrollen benötigen PREMIUM.", "Richtige Antwort (nur für Fragenmethode)", "Rolle für nicht verifizierte Mitglieder (ID)"],
 it: ["Torna ai moduli","IMPOSTAZIONI SERVER","Verifica","Controlla l’accesso dei nuovi membri e assegna un ruolo dopo la verifica.","Attiva verifica","Canale di verifica","Ruolo membro verificato (ID ruolo)","Canale log","Metodo di verifica","Pulsante di verifica","CAPTCHA","Domande di sicurezza","Tentativi consentiti","Tempo disponibile (minuti)","Espelli automaticamente dopo i tentativi falliti","Protezione account sospetti","Età minima account (giorni)","Domanda di sicurezza","Salva configurazione","Caricamento…","Salvataggio…","Impostazioni salvate in NEXUS CONTROL.","Impossibile salvare.","Seleziona un server.","FREE","PREMIUM","La verifica con pulsante sarà FREE. CAPTCHA, domande e controlli avanzati sono previsti come PREMIUM.","NEXUS BOT sincronizzerà queste impostazioni dopo l’aggiornamento. Assegna il ruolo non verificato all’ingresso e limita i canali al ruolo verificato. Il pulsante è FREE; CAPTCHA, domande e controlli avanzati richiedono PREMIUM.", "Risposta corretta (solo metodo domande)", "Ruolo membro non verificato (ID)"],
 pt: ["Voltar aos módulos","DEFINIÇÕES DO SERVIDOR","Verificação","Controla o acesso de novos membros e atribui um cargo após a verificação.","Ativar verificação","Canal de verificação","Cargo de membro verificado (ID)","Canal de registos","Método de verificação","Botão de verificação","CAPTCHA","Perguntas de segurança","Tentativas permitidas","Tempo para concluir (minutos)","Expulsar automaticamente após falhas","Proteção de contas suspeitas","Idade mínima da conta (dias)","Pergunta de segurança","Guardar configuração","A carregar…","A guardar…","Configuração guardada no NEXUS CONTROL.","Não foi possível guardar.","Seleciona um servidor.","FREE","PREMIUM","A verificação básica por botão será FREE. CAPTCHA, perguntas e controlos avançados estão planeados como PREMIUM.","O NEXUS BOT sincronizará estas definições após a atualização. Atribui o cargo não verificado à entrada e restringe os canais ao cargo verificado. O botão é FREE; CAPTCHA, perguntas e controlos avançados exigem PREMIUM.", "Resposta correta (apenas método de perguntas)", "Cargo de membro não verificado (ID)"]
};
export default function VerificationPage({ onBack, language, guildId }: { onBack: () => void; language: NexusLanguage; guildId: string }) {
 const t = copy[language] || copy.es;
 const [config,setConfig] = useState<Config>(defaults);
 const [loading,setLoading] = useState(false);
 const [saving,setSaving] = useState(false);
 const [message,setMessage] = useState("");
 useEffect(() => {
  if (!guildId) return;
  let active = true;
  setLoading(true); setMessage("");
  fetch("/api/discord/guilds/"+guildId+"/verification",{credentials:"same-origin",cache:"no-store"})
   .then(async r => { const d=await r.json().catch(()=>({})); if(!r.ok) throw new Error(d.error||t[22]); return d.config||defaults; })
   .then(v => { if(active) setConfig({...defaults,...v}); })
   .catch(e => { if(active) setMessage(e instanceof Error?e.message:t[22]); })
   .finally(() => { if(active) setLoading(false); });
  return () => { active=false; };
 },[guildId]);
 const patch=(value:Partial<Config>)=>setConfig(v=>({...v,...value}));
 const save=async()=>{
  if(!guildId||saving)return;
  setSaving(true);setMessage("");
  try{
   const r=await fetch("/api/discord/guilds/"+guildId+"/verification",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)});
   const d=await r.json().catch(()=>({}));
   if(!r.ok)throw new Error(d.error||t[22]);
   setConfig({...defaults,...d.config});setMessage(t[21]);
  }catch(e){setMessage(e instanceof Error?e.message:t[22]);}
  finally{setSaving(false);}
 };
 if(!guildId)return <div className="empty-state">{t[23]}</div>;
 return <div className="levels-page verification-page">
  <button className="back-link" onClick={onBack}>‹ {t[0]}</button>
  <div className="page-heading"><div><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div></div>
  {loading?<section className="content-card"><div className="empty-state">{t[19]}</div></section>:<>
   <section className="content-card community-role-card levels-card">
    <div className="card-heading"><div><h3>{t[4]}</h3><p>{t[3]}</p></div><button type="button" className={`toggle ${config.enabled?"toggle-on":""}`} role="switch" aria-checked={config.enabled} onClick={()=>patch({enabled:!config.enabled})}><span/></button></div>
    <div className="community-form-grid levels-fields">
     <label className="field-label">{t[5]}<DiscordChannelSelect guildId={guildId} value={config.verification_channel_id||""} onChange={v=>patch({verification_channel_id:v||null})} language={language}/></label>
     <label className="field-label">{t[6]}<input className="community-input" value={config.verified_role_id} onChange={e=>patch({verified_role_id:e.target.value})} placeholder="123456789012345678"/></label>
     <label className="field-label">{t[29]}<input className="community-input" value={config.unverified_role_id} onChange={e=>patch({unverified_role_id:e.target.value})} placeholder="123456789012345678"/></label>
     <label className="field-label">{t[7]}<DiscordChannelSelect guildId={guildId} value={config.log_channel_id||""} onChange={v=>patch({log_channel_id:v||null})} language={language}/></label>
    </div>
   </section>
   <section className="content-card community-role-card levels-card">
    <div className="card-heading"><div><h3>{t[8]}</h3><p>{t[26]}</p></div></div>
    <div className="community-form-grid levels-fields">
     <label className="field-label">{t[8]}<select className="community-input" value={config.method} onChange={e=>patch({method:e.target.value as Config["method"]})}><option value="buttons">{t[9]} · {t[24]}</option><option value="captcha">{t[10]} · {t[25]}</option><option value="questions">{t[11]} · {t[25]}</option></select></label>
     <label className="field-label">{t[12]}<input className="community-input" type="number" min="1" max="10" value={config.max_attempts} onChange={e=>patch({max_attempts:Number(e.target.value)})}/></label>
     <label className="field-label">{t[13]}<input className="community-input" type="number" min="1" max="1440" value={config.timeout_minutes} onChange={e=>patch({timeout_minutes:Number(e.target.value)})}/></label>
     {config.method==="questions"&&<><label className="field-label">{t[17]}<input className="community-input" maxLength={300} value={config.question_prompt} onChange={e=>patch({question_prompt:e.target.value})}/></label><label className="field-label">{t[28]}<input className="community-input" type="password" maxLength={100} value={config.question_answer} onChange={e=>patch({question_answer:e.target.value})}/></label></>}
    </div>
    <label className="check-row"><input type="checkbox" checked={config.auto_kick} onChange={e=>patch({auto_kick:e.target.checked})}/><span>{t[14]}</span></label>
   </section>
   <section className="content-card community-role-card levels-card">
    <div className="card-heading"><div><h3>{t[15]}</h3><p>{t[26]}</p></div></div>
    <div className="community-form-grid levels-fields">
     <label className="field-label">{t[16]}<input className="community-input" type="number" min="0" max="365" value={config.min_account_age_days} onChange={e=>patch({min_account_age_days:Number(e.target.value)})}/></label>
    </div>
    <label className="check-row"><input type="checkbox" checked={config.block_suspicious_accounts} onChange={e=>patch({block_suspicious_accounts:e.target.checked})}/><span>{t[15]}</span></label>
   </section>
   <div className="notice-box"><p>{t[27]}</p></div>
   <div className="form-actions"><button className="primary-button" type="button" disabled={saving} onClick={save}>{saving?t[20]:t[18]}</button>{message&&<span className="soft-status">{message}</span>}</div>
  </>}
 </div>;
}, "Resposta correta (apenas método de perguntas)"
