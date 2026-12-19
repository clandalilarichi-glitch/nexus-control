import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type Station = { name: string; url: string };
type Config = { enabled: boolean; alwaysOn: boolean; stations: Station[] };
const defaults: Config = { enabled: false, alwaysOn: false, stations: [] };
const copy: Record<string,string[]> = {
  es:["Volver a módulos","CONFIGURACIÓN DEL SERVIDOR","Radio FM","Administra las emisoras de radio de tu servidor de forma independiente a Música.","Activar Radio FM","Catálogo de emisoras","Añadir emisora","Nombre de la emisora","URL del stream HTTP/HTTPS","Eliminar","FREE: hasta 3 emisoras. PREMIUM: hasta 100 emisoras.","Guardar configuración","Cargando configuración…","Guardando…","Configuración guardada. NEXUS BOT recibirá los cambios automáticamente.","No se pudo guardar la configuración.","Selecciona un servidor para configurar el módulo.","No hay emisoras añadidas todavía.","Mantener Radio FM activa 24/7 (PREMIUM)","La emisora seguirá sonando aunque no haya usuarios en el canal y se intentará reconectar si el bot se reinicia o pierde la conexión."],
  en:["Back to modules","SERVER SETTINGS","Radio FM","Manage your server radio stations independently from Music.","Enable Radio FM","Station catalogue","Add station","Station name","HTTP/HTTPS stream URL","Remove","FREE: up to 3 stations. PREMIUM: up to 100 stations.","Save settings","Loading settings…","Saving…","Settings saved. NEXUS BOT will receive the changes automatically.","Could not save settings.","Select a server to configure this module.","No stations added yet.","Keep Radio FM running 24/7 (PREMIUM)","The station will keep playing when the voice channel is empty and will try to reconnect if the bot restarts or loses connection."],
  fr:["Retour aux modules","PARAMÈTRES DU SERVEUR","Radio FM","Gérez les stations radio indépendamment du module Musique.","Activer Radio FM","Catalogue des stations","Ajouter une station","Nom de la station","URL du flux HTTP/HTTPS","Supprimer","FREE : 3 stations maximum. PREMIUM : 100 stations maximum.","Enregistrer","Chargement…","Enregistrement…","Configuration enregistrée. NEXUS BOT recevra les changements automatiquement.","Échec de l'enregistrement.","Sélectionnez un serveur.","Aucune station ajoutée.","Maintenir Radio FM active 24h/24 (PREMIUM)","La station continuera même si le salon vocal est vide et tentera de se reconnecter après un redémarrage ou une perte de connexion."],
  de:["Zurück zu Modulen","SERVER-EINSTELLUNGEN","Radio FM","Verwalte Radiosender unabhängig vom Musikmodul.","Radio FM aktivieren","Senderkatalog","Sender hinzufügen","Sendername","HTTP/HTTPS-Stream-URL","Entfernen","FREE: bis zu 3 Sender. PREMIUM: bis zu 100 Sender.","Einstellungen speichern","Lädt…","Speichert…","Gespeichert. NEXUS BOT erhält die Änderungen automatisch.","Speichern fehlgeschlagen.","Server auswählen.","Noch keine Sender hinzugefügt.","Radio FM rund um die Uhr aktiv halten (PREMIUM)","Der Sender läuft auch bei leerem Sprachkanal weiter und verbindet sich nach einem Neustart oder Verbindungsverlust erneut."],
  it:["Torna ai moduli","IMPOSTAZIONI SERVER","Radio FM","Gestisci le stazioni radio indipendentemente dal modulo Musica.","Attiva Radio FM","Catalogo stazioni","Aggiungi stazione","Nome stazione","URL stream HTTP/HTTPS","Rimuovi","FREE: fino a 3 stazioni. PREMIUM: fino a 100 stazioni.","Salva configurazione","Caricamento…","Salvataggio…","Configurazione salvata. NEXUS BOT riceverà automaticamente le modifiche.","Salvataggio non riuscito.","Seleziona un server.","Nessuna stazione aggiunta.","Mantenere Radio FM attiva 24/7 (PREMIUM)","La stazione continua anche se il canale vocale è vuoto e tenta di riconnettersi dopo un riavvio o una perdita di connessione."],
  pt:["Voltar aos módulos","DEFINIÇÕES DO SERVIDOR","Radio FM","Gere as estações de rádio do servidor independentemente da Música.","Ativar Radio FM","Catálogo de estações","Adicionar estação","Nome da estação","URL do stream HTTP/HTTPS","Remover","FREE: até 3 estações. PREMIUM: até 100 estações.","Guardar configuração","A carregar…","A guardar…","Configuração guardada. O NEXUS BOT receberá as alterações automaticamente.","Não foi possível guardar a configuração.","Seleciona um servidor.","Ainda não foram adicionadas estações.","Manter a Radio FM ativa 24/7 (PREMIUM)","A estação continua a tocar mesmo sem utilizadores no canal e tenta reconectar após reinício ou perda de ligação."]
};
export default function RadioFmPage({ onBack, language, guildId }: Props) {
  const t = copy[language] || copy.es;
  const [config, setConfig] = useState<Config>(defaults);
  const [newStation, setNewStation] = useState<Station>({ name: "", url: "" });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!guildId) return;
    let active = true;
    setLoading(true); setMessage("");
    fetch("/api/discord/guilds/" + guildId + "/radio-fm", { credentials: "same-origin", cache: "no-store" })
      .then(async response => { const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.error || t[15]); return data.config || defaults; })
      .then(value => { if (active) setConfig({ ...defaults, ...value, stations: Array.isArray(value.stations) ? value.stations : [] }); })
      .catch(error => { if (active) setMessage(error instanceof Error ? error.message : t[15]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId]);
  const addStation = () => {
    const name = newStation.name.trim(), url = newStation.url.trim();
    if (!name || !url || config.stations.some(item => item.name.toLowerCase() === name.toLowerCase())) return;
    setConfig(v => ({ ...v, stations: [...v.stations, { name, url }] }));
    setNewStation({ name: "", url: "" });
  };
  const save = async () => {
    if (!guildId || saving) return;
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/radio-fm", { method: "PUT", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(config) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || t[15]);
      setConfig({ ...defaults, ...data.config }); setMessage(t[14]);
    } catch (error) { setMessage(error instanceof Error ? error.message : t[15]); }
    finally { setSaving(false); }
  };
  if (!guildId) return <div className="empty-state">{t[16]}</div>;
  return <div className="levels-page">
    <button className="back-link" onClick={onBack}>‹ {t[0]}</button>
    <div className="page-heading"><div><span className="eyebrow">{t[1]}</span><h1>{t[2]}</h1><p>{t[3]}</p></div></div>
    {loading ? <section className="content-card"><div className="empty-state">{t[12]}</div></section> : <>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t[4]}</h3></div><button type="button" className={`toggle ${config.enabled ? "toggle-on" : ""}`} role="switch" aria-checked={config.enabled} onClick={() => setConfig(v => ({ ...v, enabled: !v.enabled }))}><span/></button></div>
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t[18]}</h3><p>{t[19]}</p></div><button type="button" className={`toggle ${config.alwaysOn ? "toggle-on" : ""}`} role="switch" aria-checked={config.alwaysOn} onClick={() => setConfig(v => ({ ...v, alwaysOn: !v.alwaysOn }))}><span/></button></div>
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t[5]}</h3><p>{t[10]}</p></div></div>
        {config.stations.length === 0 ? <p className="soft-status">{t[17]}</p> : config.stations.map((station, index) => <div className="community-form-grid levels-fields" key={index}>
          <label className="field-label">{t[7]}<input maxLength={80} value={station.name} onChange={e => setConfig(v => ({ ...v, stations: v.stations.map((item, i) => i === index ? { ...item, name: e.target.value } : item) }))}/></label>
          <label className="field-label">{t[8]}<input type="url" maxLength={500} value={station.url} onChange={e => setConfig(v => ({ ...v, stations: v.stations.map((item, i) => i === index ? { ...item, url: e.target.value } : item) }))}/></label>
          <button type="button" className="primary-button" onClick={() => setConfig(v => ({ ...v, stations: v.stations.filter((_, i) => i !== index) }))}>{t[9]}</button>
        </div>)}
        <div className="community-form-grid levels-fields">
          <label className="field-label">{t[7]}<input maxLength={80} value={newStation.name} onChange={e => setNewStation(v => ({ ...v, name: e.target.value }))}/></label>
          <label className="field-label">{t[8]}<input type="url" maxLength={500} value={newStation.url} onChange={e => setNewStation(v => ({ ...v, url: e.target.value }))}/></label>
          <button type="button" className="primary-button" onClick={addStation} disabled={!newStation.name.trim() || !newStation.url.trim() || config.stations.length >= 100}>{t[6]}</button>
        </div>
      </section>
      <section className="levels-save-row"><button className="primary-button" onClick={save} disabled={saving}>{saving ? t[13] : t[11]}</button>{message && <span className="soft-status">{message}</span>}</section>
    </>}
  </div>;
}
