import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import EconomyRpgMissionsManager, { defaultRpgMissions, type RpgMission } from "./EconomyRpgMissionsManager";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type EconomyPayload = {
  items: unknown[];
  robbery: Record<string, unknown>;
  activities: Record<string, unknown>;
  rpg: Record<string, unknown>;
  activity_rewards: Record<string, unknown>;
  role_salaries: unknown[];
  can_manage_global_rpg_catalogs?: boolean;
};

const copy: Record<NexusLanguage, Record<string,string>> = {
  es: {back:"Volver a módulos",eyebrow:"CONFIGURACIÓN DEL MÓDULO",title:"Logros y desafíos",desc:"Administra logros permanentes, desafíos diarios, semanales y eventos. El progreso personal se comparte entre servidores.",loading:"Cargando catálogo…",save:"Guardar logros y desafíos",saving:"Guardando…",saved:"Catálogo guardado. NEXUS BOT recibirá los cambios automáticamente.",error:"No se pudo cargar o guardar el catálogo.",readonly:"El catálogo global solo puede editarlo la cuenta propietaria de NEXUS.",free:"FREE: logros básicos y desafíos diarios/semanales.",premium:"PREMIUM: logros secretos, títulos desbloqueables y desafíos especiales."},
  en: {back:"Back to modules",eyebrow:"MODULE SETTINGS",title:"Achievements and challenges",desc:"Manage permanent achievements, daily and weekly challenges, and events. Personal progress is shared across servers.",loading:"Loading catalogue…",save:"Save achievements and challenges",saving:"Saving…",saved:"Catalogue saved. NEXUS BOT will receive the changes automatically.",error:"Could not load or save the catalogue.",readonly:"Only the NEXUS owner account can edit the global catalogue.",free:"FREE: basic achievements and daily/weekly challenges.",premium:"PREMIUM: secret achievements, unlockable titles and special challenges."},
  fr: {back:"Retour aux modules",eyebrow:"PARAMÈTRES DU MODULE",title:"Succès et défis",desc:"Gérez les succès permanents, les défis quotidiens et hebdomadaires et les événements. La progression est partagée entre les serveurs.",loading:"Chargement…",save:"Enregistrer",saving:"Enregistrement…",saved:"Catalogue enregistré. NEXUS BOT recevra les changements.",error:"Impossible de charger ou d'enregistrer.",readonly:"Seul le propriétaire de NEXUS peut modifier le catalogue global.",free:"FREE : succès de base et défis quotidiens/hebdomadaires.",premium:"PREMIUM : succès secrets, titres à débloquer et défis spéciaux."},
  de: {back:"Zurück zu Modulen",eyebrow:"MODULEINSTELLUNGEN",title:"Erfolge und Herausforderungen",desc:"Verwalte dauerhafte Erfolge, tägliche und wöchentliche Herausforderungen sowie Events. Der Fortschritt wird serverübergreifend geteilt.",loading:"Katalog wird geladen…",save:"Speichern",saving:"Speichern…",saved:"Katalog gespeichert. NEXUS BOT erhält die Änderungen automatisch.",error:"Katalog konnte nicht geladen oder gespeichert werden.",readonly:"Nur das NEXUS-Inhaberkonto kann den globalen Katalog bearbeiten.",free:"FREE: grundlegende Erfolge und tägliche/wöchentliche Herausforderungen.",premium:"PREMIUM: geheime Erfolge, freischaltbare Titel und besondere Herausforderungen."},
  it: {back:"Torna ai moduli",eyebrow:"IMPOSTAZIONI MODULO",title:"Obiettivi e sfide",desc:"Gestisci obiettivi permanenti, sfide giornaliere e settimanali ed eventi. I progressi sono condivisi tra i server.",loading:"Caricamento…",save:"Salva",saving:"Salvataggio…",saved:"Catalogo salvato. NEXUS BOT riceverà automaticamente le modifiche.",error:"Impossibile caricare o salvare il catalogo.",readonly:"Solo il proprietario di NEXUS può modificare il catalogo globale.",free:"FREE: obiettivi base e sfide giornaliere/settimanali.",premium:"PREMIUM: obiettivi segreti, titoli sbloccabili e sfide speciali."},
  pt: {back:"Voltar aos módulos",eyebrow:"CONFIGURAÇÃO DO MÓDULO",title:"Conquistas e desafios",desc:"Gere conquistas permanentes, desafios diários e semanais e eventos. O progresso pessoal é partilhado entre servidores.",loading:"A carregar catálogo…",save:"Guardar",saving:"A guardar…",saved:"Catálogo guardado. O NEXUS BOT receberá as alterações automaticamente.",error:"Não foi possível carregar ou guardar o catálogo.",readonly:"Só a conta proprietária do NEXUS pode editar o catálogo global.",free:"FREE: conquistas básicas e desafios diários/semanais.",premium:"PREMIUM: conquistas secretas, títulos desbloqueáveis e desafios especiais."}
};

export default function AchievementsPage({ onBack, language, guildId }: Props) {
  const t = copy[language] || copy.es;
  const [payload,setPayload] = useState<EconomyPayload | null>(null);
  const [missions,setMissions] = useState<RpgMission[]>(defaultRpgMissions);
  const [rpgItems,setRpgItems] = useState<{item_key:string;name:string;active:boolean}[]>([]);
  const [loading,setLoading] = useState(false);
  const [saving,setSaving] = useState(false);
  const [message,setMessage] = useState("");
  const canEdit = Boolean(payload?.can_manage_global_rpg_catalogs);

  useEffect(() => {
    if (!guildId) return;
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/economy",{credentials:"same-origin",cache:"no-store"})
      .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || t.error);
        return data;
      })
      .then(data => {
        if (!active) return;
        setPayload(data);
        setMissions(Array.isArray(data.rpg?.missions) ? data.rpg.missions : defaultRpgMissions);
        setRpgItems(Array.isArray(data.rpg?.items) ? data.rpg.items : []);
      })
      .catch(error => { if (active) setMessage(error instanceof Error ? error.message : t.error); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  },[guildId,language]);

  const save = async () => {
    if (!payload || !canEdit || saving) return;
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/discord/guilds/" + guildId + "/economy",{
        method:"PUT",
        credentials:"same-origin",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          items:Array.isArray(payload.items)?payload.items:[],
          robbery:payload.robbery || {},
          activities:payload.activities || {},
          rpg:{...payload.rpg,missions},
          activity_rewards:payload.activity_rewards || {},
          role_salaries:Array.isArray(payload.role_salaries)?payload.role_salaries:[]
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || t.error);
      setPayload(current => current ? {...current,...data} : current);
      setMessage(t.saved);
    } catch(error) {
      setMessage(error instanceof Error ? error.message : t.error);
    } finally {
      setSaving(false);
    }
  };

  return <div className="levels-page">
    <button className="back-link" onClick={onBack}>‹ {t.back}</button>
    <div className="page-heading"><div><span className="eyebrow">{t.eyebrow}</span><h1>{t.title}</h1><p>{t.desc}</p></div></div>
    {loading ? <section className="content-card community-role-card"><div className="empty-state">{t.loading}</div></section> : <>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>FREE y PREMIUM</h3><p>{t.free}<br/>{t.premium}</p></div></div>
        {!canEdit && <div className="empty-state">{t.readonly}</div>}
      </section>
      <EconomyRpgMissionsManager language={language} missions={missions} onChange={setMissions} items={rpgItems} disabled={!canEdit}/>
      <div className="form-actions"><button className="primary-button" type="button" disabled={!canEdit || saving} onClick={save}>{saving?t.saving:t.save}</button></div>
      {message && <p className="soft-status" role="status">{message}</p>}
    </>}
  </div>;
}
