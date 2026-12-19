import { useEffect,useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import DiscordChannelSelect from "./DiscordChannelSelect";

type Rewards={win_coins:number;win_xp:number;draw_coins:number;draw_xp:number};
type Config={enabled:boolean;channel_id:string|null;free_rewards:Rewards;premium_options:{cooldown_seconds:number;daily_limit:number;win_coins:number;win_xp:number;draw_coins:number;draw_xp:number}};
type Props={onBack:()=>void;language:NexusLanguage;guildId:string};
const defaults:Config={enabled:false,channel_id:null,free_rewards:{win_coins:20,win_xp:10,draw_coins:5,draw_xp:2},premium_options:{cooldown_seconds:20,daily_limit:30,win_coins:35,win_xp:15,draw_coins:10,draw_xp:5}};
const labels:Record<string,string[]> = {
es:["Volver a módulos","DIVERSIÓN Y RECOMPENSAS","Minijuegos","Juegos rápidos con recompensas de monedas y XP, límites antiabuso y ranking del servidor.","Activar módulo","Canal donde se podrán iniciar partidas","FREE · JUEGOS Y RECOMPENSAS · Dados, Piedra/Papel/Tijera y Adivina el número.","Monedas por victoria FREE","XP por victoria FREE","Monedas por empate FREE","XP por empate FREE","PREMIUM · JUEGOS Y LÍMITES · Trivia y Cálculo rápido.","Cooldown PREMIUM (segundos)","Partidas máximas al día PREMIUM","Monedas por victoria PREMIUM","XP por victoria PREMIUM","Monedas por empate PREMIUM","XP por empate PREMIUM","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración."],
en:["Back to modules","FUN AND REWARDS","Minigames","Quick games with coin and XP rewards, anti-abuse limits and server leaderboard.","Enable module","Channel where games can be started","FREE · GAMES AND REWARDS · Dice, Rock-Paper-Scissors and Number Guess.","Coins per FREE win","XP per FREE win","Coins per FREE draw","XP per FREE draw","PREMIUM · GAMES AND LIMITS · Trivia and Quick Maths.","PREMIUM cooldown (seconds)","Maximum PREMIUM games per day","Coins per PREMIUM win","XP per PREMIUM win","Coins per PREMIUM draw","XP per PREMIUM draw","Save settings","Loading settings…","Saving…","Settings saved. NEXUS BOT will receive changes automatically.","Could not save settings."],
fr:["Retour aux modules","DIVERTISSEMENT ET RÉCOMPENSES","Mini-jeux","Jeux rapides avec récompenses en pièces et XP, limites anti-abus et classement du serveur.","Activer le module","Salon où les parties peuvent être lancées","FREE · JEUX ET RÉCOMPENSES · Dés, pierre-feuille-ciseaux et devinette numérique.","Pièces par victoire FREE","XP par victoire FREE","Pièces par match nul FREE","XP par match nul FREE","PREMIUM · JEUX ET LIMITES · Quiz et calcul rapide.","Délai PREMIUM (secondes)","Nombre maximal de parties PREMIUM par jour","Pièces par victoire PREMIUM","XP par victoire PREMIUM","Pièces par match nul PREMIUM","XP par match nul PREMIUM","Enregistrer","Chargement…","Enregistrement…","Configuration enregistrée. NEXUS BOT recevra les changements.","Impossible d’enregistrer."],
de:["Zurück zu Modulen","SPASS UND BELOHNUNGEN","Minispiele","Kurze Spiele mit Münz- und XP-Belohnungen, Anti-Missbrauchs-Limits und Server-Rangliste.","Modul aktivieren","Kanal, in dem Spiele gestartet werden können","FREE · SPIELE UND BELOHNUNGEN · Würfel, Schere-Stein-Papier und Zahlenraten.","Münzen pro FREE-Sieg","XP pro FREE-Sieg","Münzen pro FREE-Unentschieden","XP pro FREE-Unentschieden","PREMIUM · SPIELE UND LIMITS · Quiz und Kopfrechnen.","PREMIUM-Abklingzeit (Sekunden)","Maximale PREMIUM-Spiele pro Tag","Münzen pro PREMIUM-Sieg","XP pro PREMIUM-Sieg","Münzen pro PREMIUM-Unentschieden","XP pro PREMIUM-Unentschieden","Einstellungen speichern","Einstellungen werden geladen…","Wird gespeichert…","Einstellungen gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Einstellungen konnten nicht gespeichert werden."],
it:["Torna ai moduli","DIVERTIMENTO E RICOMPENSE","Minigiochi","Giochi rapidi con ricompense in monete e XP, limiti antiabuso e classifica del server.","Attiva modulo","Canale in cui avviare le partite","FREE · GIOCHI E RICOMPENSE · Dadi, sasso-carta-forbici e indovina il numero.","Monete per vittoria FREE","XP per vittoria FREE","Monete per pareggio FREE","XP per pareggio FREE","PREMIUM · GIOCHI E LIMITI · Trivia e calcolo rapido.","Cooldown PREMIUM (secondi)","Numero massimo di partite PREMIUM al giorno","Monete per vittoria PREMIUM","XP per vittoria PREMIUM","Monete per pareggio PREMIUM","XP per pareggio PREMIUM","Salva impostazioni","Caricamento configurazione…","Salvataggio…","Configurazione salvata. NEXUS BOT riceverà automaticamente le modifiche.","Impossibile salvare la configurazione."],
pt:["Voltar aos módulos","DIVERSÃO E RECOMPENSAS","Minijogos","Jogos rápidos com recompensas de moedas e XP, limites antiabuso e classificação do servidor.","Ativar módulo","Canal onde podem começar as partidas","FREE · JOGOS E RECOMPENSAS · Dados, pedra-papel-tesoura e adivinha o número.","Moedas por vitória FREE","XP por vitória FREE","Moedas por empate FREE","XP por empate FREE","PREMIUM · JOGOS E LIMITES · Trivia e cálculo rápido.","Cooldown PREMIUM (segundos)","Máximo de partidas PREMIUM por dia","Moedas por vitória PREMIUM","XP por vitória PREMIUM","Moedas por empate PREMIUM","XP por empate PREMIUM","Guardar configurações","A carregar configuração…","A guardar…","Configuração guardada. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar a configuração."]
};
function numberValue(value:string,min:number,max:number){return Math.max(min,Math.min(max,Number(value)||min));}
export default function MinigamesPage({onBack,language,guildId}:Props){
  const t=labels[language]||labels.es;
  const [config,setConfig]=useState<Config>(defaults);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");
  useEffect(()=>{
    let active=true;setLoading(true);
    fetch("/api/discord/guilds/"+guildId+"/minigames",{credentials:"same-origin",cache:"no-store"})
      .then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error||t[22]);if(active)setConfig({...defaults,...data.config,free_rewards:{...defaults.free_rewards,...data.config?.free_rewards},premium_options:{...defaults.premium_options,...data.config?.premium_options}});})
      .catch(error=>{if(active)setMessage(error instanceof Error?error.message:t[22]);})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[guildId,t]);
  async function save(){
    setSaving(true);setMessage("");
    try{
      const response=await fetch("/api/discord/guilds/"+guildId+"/minigames",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)});
      const data=await response.json();if(!response.ok)throw new Error(data.error||t[22]);
      setConfig({...defaults,...data.config,free_rewards:{...defaults.free_rewards,...data.config?.free_rewards},premium_options:{...defaults.premium_options,...data.config?.premium_options}});
      setMessage(t[21]);
    }catch(error){setMessage(error instanceof Error?error.message:t[22]);}
    finally{setSaving(false);}
  }
  return(
    <div className="module-page">
      <button className="back-button" onClick={onBack}>← {t[0]}</button>
      <div className="module-heading"><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div>
      {loading?<p>{t[19]}</p>:(
        <>
          <label className="toggle-row"><input type="checkbox" checked={config.enabled} onChange={event=>setConfig(current=>({...current,enabled:event.target.checked}))}/><span>{t[4]}</span></label>
          <div className="module-card">
            <label>{t[5]}<DiscordChannelSelect guildId={guildId} value={config.channel_id||""} onChange={value=>setConfig(current=>({...current,channel_id:value||null}))} language={language} allowedTypes={[0,5]}/></label>
          </div>
          <div className="module-card">
            <h3>{t[6]}</h3>
            {([["win_coins",7,0,200],["win_xp",8,0,100],["draw_coins",9,0,50],["draw_xp",10,0,25]] as const).map(([key,label,min,max])=>(
              <label key={key}>{t[label]}<input className="community-input" type="number" min={min} max={max} value={config.free_rewards[key]} onChange={event=>setConfig(current=>({...current,free_rewards:{...current.free_rewards,[key]:numberValue(event.target.value,min,max)}}))}/></label>
            ))}
          </div>
          <div className="module-card">
            <h3>{t[11]}</h3>
            <label>{t[12]}<input className="community-input" type="number" min="10" max="120" value={config.premium_options.cooldown_seconds} onChange={event=>setConfig(current=>({...current,premium_options:{...current.premium_options,cooldown_seconds:numberValue(event.target.value,10,120)}}))}/></label>
            <label>{t[13]}<input className="community-input" type="number" min="10" max="100" value={config.premium_options.daily_limit} onChange={event=>setConfig(current=>({...current,premium_options:{...current.premium_options,daily_limit:numberValue(event.target.value,10,100)}}))}/></label>
            {([["win_coins",14,0,500],["win_xp",15,0,200],["draw_coins",16,0,100],["draw_xp",17,0,50]] as const).map(([key,label,min,max])=>(
              <label key={key}>{t[label]}<input className="community-input" type="number" min={min} max={max} value={config.premium_options[key]} onChange={event=>setConfig(current=>({...current,premium_options:{...current.premium_options,[key]:numberValue(event.target.value,min,max)}}))}/></label>
            ))}
          </div>
          <button className="primary-button" disabled={saving} onClick={save}>{saving?t[20]:t[18]}</button>
          {message&&<p role="status">{message}</p>}
        </>
      )}
    </div>
  );
}
