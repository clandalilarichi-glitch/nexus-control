import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type Config = { enabled: boolean };
const defaults: Config = { enabled: false };
const copy: Record<string,string[]> = {
  es:["Volver a módulos","CONFIGURACIÓN DEL SERVIDOR","Música","Controla la reproducción musical de tu servidor mediante NEXUS BOT.","Activar Música","Funciones FREE","Búsqueda y reproducción de YouTube, enlaces y playlists compatibles de YouTube y Spotify, cola de hasta 100 pistas, pausa, reanudación, salto, volumen y canción actual.","Funciones PREMIUM","Cola ampliada hasta 500 pistas y filtros Bassboost, Nightcore, Vaporwave y 8D.","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración.","Selecciona un servidor para configurar el módulo."],
  en:["Back to modules","SERVER SETTINGS","Music","Control music playback on your server with NEXUS BOT.","Enable Music","FREE features","YouTube search and playback, supported YouTube and Spotify links/playlists, queue up to 100 tracks, pause, resume, skip, volume and now playing.","PREMIUM features","Expanded queue up to 500 tracks and Bassboost, Nightcore, Vaporwave and 8D filters.","Save settings","Loading settings…","Saving…","Settings saved. NEXUS BOT will receive the changes automatically.","Could not save settings.","Select a server to configure this module."],
  fr:["Retour aux modules","PARAMÈTRES DU SERVEUR","Musique","Contrôlez la lecture musicale de votre serveur avec NEXUS BOT.","Activer Musique","Fonctions FREE","Recherche et lecture YouTube, liens et playlists compatibles YouTube/Spotify, file jusqu'à 100 pistes, pause, reprise, saut, volume et titre en cours.","Fonctions PREMIUM","File étendue jusqu'à 500 pistes et filtres Bassboost, Nightcore, Vaporwave et 8D.","Enregistrer","Chargement…","Enregistrement…","Configuration enregistrée. NEXUS BOT recevra les changements automatiquement.","Échec de l'enregistrement.","Sélectionnez un serveur."],
  de:["Zurück zu Modulen","SERVER-EINSTELLUNGEN","Musik","Steuere die Musikwiedergabe auf deinem Server mit NEXUS BOT.","Musik aktivieren","FREE-Funktionen","YouTube-Suche und Wiedergabe, unterstützte YouTube-/Spotify-Links und Playlists, Warteschlange bis 100 Titel, Pause, Fortsetzen, Überspringen, Lautstärke und aktueller Titel.","PREMIUM-Funktionen","Erweiterte Warteschlange bis 500 Titel und Bassboost-, Nightcore-, Vaporwave- und 8D-Filter.","Einstellungen speichern","Lädt…","Speichert…","Gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Speichern fehlgeschlagen.","Server auswählen."],
  it:["Torna ai moduli","IMPOSTAZIONI SERVER","Musica","Controlla la riproduzione musicale del server con NEXUS BOT.","Attiva Musica","Funzioni FREE","Ricerca e riproduzione YouTube, link e playlist supportati di YouTube/Spotify, coda fino a 100 tracce, pausa, ripresa, salto, volume e brano corrente.","Funzioni PREMIUM","Coda estesa fino a 500 tracce e filtri Bassboost, Nightcore, Vaporwave e 8D.","Salva configurazione","Caricamento…","Salvataggio…","Configurazione salvata. NEXUS BOT riceverà automaticamente le modifiche.","Salvataggio non riuscito.","Seleziona un server."],
  pt:["Voltar aos módulos","DEFINIÇÕES DO SERVIDOR","Música","Controla a reprodução de música no teu servidor com o NEXUS BOT.","Ativar Música","Funcionalidades FREE","Pesquisa e reprodução YouTube, links e playlists compatíveis de YouTube/Spotify, fila até 100 faixas, pausa, retomar, saltar, volume e faixa atual.","Funcionalidades PREMIUM","Fila ampliada até 500 faixas e filtros Bassboost, Nightcore, Vaporwave e 8D.","Guardar configuração","A carregar…","A guardar…","Configuração guardada. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar a configuração.","Seleciona um servidor."]
};
export default function MusicPage({ onBack, language, guildId }: Props) {
  const t = copy[language] || copy.es;
  const [config, setConfig] = useState<Config>(defaults);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!guildId) return;
    let active = true;
    setLoading(true); setMessage("");
    fetch("/api/discord/guilds/" + guildId + "/music", { credentials: "same-origin", cache: "no-store" })
      .then(async response => { const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.error || t[13]); return data.config || defaults; })
      .then(value => { if (active) setConfig({ ...defaults, ...value }); })
      .catch(error => { if (active) setMessage(error instanceof Error ? error.message : t[13]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId]);
  const save = async () => {
    if (!guildId || saving) return;
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/music", { method: "PUT", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(config) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || t[13]);
      setConfig({ ...defaults, ...data.config }); setMessage(t[12]);
    } catch (error) { setMessage(error instanceof Error ? error.message : t[13]); }
    finally { setSaving(false); }
  };
  if (!guildId) return <div className="empty-state">{t[14]}</div>;
  return <div className="levels-page">
    <button className="back-link" onClick={onBack}>‹ {t[0]}</button>
    <div className="page-heading"><div><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div></div>
    {loading ? <section className="content-card"><div className="empty-state">{t[10]}</div></section> : <>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t[4]}</h3></div><button type="button" className={`toggle ${config.enabled ? "toggle-on" : ""}`} role="switch" aria-checked={config.enabled} onClick={() => setConfig(v => ({ ...v, enabled: !v.enabled }))}><span/></button></div>
      </section>
      <section className="content-card community-role-card levels-card"><div className="card-heading"><div><h3>{t[5]}</h3><p>{t[6]}</p></div></div></section>
      <section className="content-card community-role-card levels-card"><div className="card-heading"><div><h3>{t[7]}</h3><p>{t[8]}</p></div></div></section>
      <section className="levels-save-row"><button className="primary-button" onClick={save} disabled={saving}>{saving ? t[11] : t[9]}</button>{message && <span className="soft-status">{message}</span>}</section>
    </>}
  </div>;
}
