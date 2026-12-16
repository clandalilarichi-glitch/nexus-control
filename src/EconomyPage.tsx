import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import EconomyRpgZonesManager, { defaultRpgZones, type RpgZone } from "./EconomyRpgZonesManager";
import EconomyRpgItemsManager, { defaultRpgItems, type RpgItem } from "./EconomyRpgItemsManager";
import EconomyRpgRecipesManager, { defaultRpgRecipes, type RpgRecipe } from "./EconomyRpgRecipesManager";
import EconomyRpgPetsManager, { defaultRpgPets, defaultRpgPetSettings, type RpgPetSpecies, type RpgPetSettings } from "./EconomyRpgPetsManager";
import EconomyRpgProfessionsManager, { defaultRpgProfessions, type RpgProfession } from "./EconomyRpgProfessionsManager";
import EconomyRpgMissionsManager, { defaultRpgMissions, type RpgMission } from "./EconomyRpgMissionsManager";
import EconomyRpgMarketManager, { defaultRpgMarketSettings, type RpgMarketSettings } from "./EconomyRpgMarketManager";
import EconomyRpgCommunityManager, { defaultRpgClubsSettings, defaultRpgGolemsSettings, type RpgClubsSettings, type RpgGolemsSettings } from "./EconomyRpgCommunityManager";
import EconomyRpgBossesManager, { defaultRpgBosses, type RpgBoss } from "./EconomyRpgBossesManager";
import EconomyRpgRacesManager, { defaultRpgRaces, type RpgRace } from "./EconomyRpgRacesManager";

type Props = { onBack: () => void; language: NexusLanguage; guildId: string };
type RobberySettings = { success_chance_percent:number; cooldown_minutes:number; max_amount:number; fine_percent:number };
type ActivityMessages = { work:{success:string[];failure:string[]}; crime:{success:string[];failure:string[]}; slut:{success:string[];failure:string[]} };
type SalarySetting = { role_id:string; amount:number; enabled:boolean };
type ActivityRewards = { chat:{enabled:boolean;reward:number;cooldown_seconds:number;daily_limit:number}; voice:{enabled:boolean;reward:number;interval_minutes:number;daily_limit:number} };
const defaultActivities: ActivityMessages = {
  work:{success:["{user}, has terminado tu jornada y ganado {amount} monedas. Saldo: {balance}.","¡Buen trabajo, {user}! Recibes {amount} monedas. Ahora tienes {balance}.","{user}, turno completado: +{amount} monedas.","Nómina lista, {user}: {amount} monedas para tu monedero."],failure:["{user}, hoy no ha salido bien tu jornada.","Mala jornada, {user}. Esta vez te vas sin cobrar.","{user}, el turno ha sido complicado y no has conseguido recompensa.","Hoy no era tu día, {user}. No has ganado monedas."]},
  crime:{success:["{user}, el golpe ha salido bien: {amount} monedas.","¡Botín conseguido, {user}! Ganas {amount} monedas.","{user}, has conseguido escapar con {amount} monedas.","Operación exitosa: {user} consigue {amount} monedas."],failure:["{user}, te han descubierto y has pagado {fine} monedas.","¡Te han pillado, {user}! La multa es de {fine} monedas.","{user}, la operación ha fallado. Pierdes {fine} monedas.","Mala suerte, {user}: la multa asciende a {fine} monedas."]},
  slut:{success:["{user}, has tenido un día de suerte y has ganado {amount} monedas.","¡Premio para {user}! Has conseguido {amount} monedas.","{user}, tu aventura ha salido genial: +{amount} monedas.","La suerte está de tu lado, {user}. Te llevas {amount} monedas."],failure:["{user}, hoy no has tenido suerte.","Esta vez la suerte no te ha acompañado, {user}.","{user}, esta aventura no ha dado recompensa.","Vaya, {user}... hoy te quedas sin premio."]}
};
type RpgActivityKey = "fishing"|"mining"|"exploration"|"woodcutting"|"hunting"|"crafting"|"pets"|"professions"|"market"|"clubs"|"golems"|"races";
type RpgSettings = { enabled:boolean; activities:Record<RpgActivityKey,{enabled:boolean;cooldown_seconds:number;reward_xp:number}>; zones:RpgZone[]; items:RpgItem[]; recipes:RpgRecipe[]; pets:RpgPetSpecies[]; pet_settings:RpgPetSettings; professions:RpgProfession[]; missions:RpgMission[]; market_settings:RpgMarketSettings; clubs_settings:RpgClubsSettings; golems_settings:RpgGolemsSettings; bosses:RpgBoss[]; races:RpgRace[] };
const rpgKeys: RpgActivityKey[] = ["fishing","mining","exploration","woodcutting","hunting","crafting","pets","professions","market","clubs","golems","races"];
const rpgNames: Record<RpgActivityKey,string> = {fishing:"Pesca",mining:"Minería",exploration:"Exploración",woodcutting:"Tala",hunting:"Cacería",crafting:"Fabricación",pets:"Mascotas",professions:"Profesiones",market:"Mercado",clubs:"Clubs",golems:"Gólems",races:"Carreras"};
const defaultRpg: RpgSettings = {enabled:true,activities:Object.fromEntries(rpgKeys.map(key=>[key,{enabled:true,cooldown_seconds:300,reward_xp:10}])) as RpgSettings["activities"],zones:defaultRpgZones,items:defaultRpgItems,recipes:defaultRpgRecipes,pets:defaultRpgPets,pet_settings:defaultRpgPetSettings,professions:defaultRpgProfessions,missions:defaultRpgMissions,market_settings:defaultRpgMarketSettings,clubs_settings:defaultRpgClubsSettings,golems_settings:defaultRpgGolemsSettings,bosses:defaultRpgBosses,races:defaultRpgRaces};
type ShopItem = {
  item_key: string; name: string; description: string; category: string;
  price: number; stock: number | null; weekly_only: boolean; active: boolean;
  metadata?: Record<string, unknown>;
};
const categories = ["roles","objects","experience","customization","packs","weekly"];
const labels: Record<string, Record<string,string>> = {
  es:{back:"Volver a módulos",eyebrow:"CONFIGURACIÓN DEL SERVIDOR",title:"Economía",desc:"Administra el catálogo de la tienda y los artículos que los miembros pueden comprar con sus monedas.",catalog:"Catálogo de la tienda",key:"Clave",name:"Nombre del artículo",description:"Descripción",category:"Categoría",price:"Precio en monedas",stock:"Existencias (vacío = ilimitadas)",weekly:"Artículo semanal",active:"Disponible en la tienda",add:"Añadir artículo",save:"Guardar catálogo",loading:"Cargando catálogo…",saving:"Guardando…",saved:"Catálogo guardado. NEXUS BOT lo recibirá automáticamente.",error:"No se pudo guardar el catálogo.",remove:"Eliminar",empty:"Todavía no hay artículos. Añade el primero para que aparezca en /shop.",roles:"Roles",objects:"Objetos",experience:"Experiencia",customization:"Personalización",packs:"Packs",weekly_label:"Misiones semanales",hint:"Los miembros podrán consultar /shop, comprar con /buy y revisar sus artículos con /inventory.",roleId:"ID del rol de Discord",durationHours:"Duración en horas (vacío = permanente)",xpAmount:"Experiencia que se entregará",permanent:"Permanente"},
  en:{back:"Back to modules",eyebrow:"SERVER SETTINGS",title:"Economy",desc:"Manage the shop catalogue and the items members can buy with their coins.",catalog:"Shop catalogue",key:"Key",name:"Item name",description:"Description",category:"Category",price:"Price in coins",stock:"Stock (blank = unlimited)",weekly:"Weekly item",active:"Available in shop",add:"Add item",save:"Save catalogue",loading:"Loading catalogue…",saving:"Saving…",saved:"Catalogue saved. NEXUS BOT will receive it automatically.",error:"Could not save catalogue.",remove:"Remove",empty:"No items yet. Add the first one to make it appear in /shop.",roles:"Roles",objects:"Objects",experience:"Experience",customization:"Customization",packs:"Packs",weekly_label:"Weekly missions",hint:"Members can use /shop, purchase with /buy and view items with /inventory.",roleId:"Discord role ID",durationHours:"Duration in hours (blank = permanent)",xpAmount:"Experience to grant",permanent:"Permanent"},
  fr:{back:"Retour aux modules",eyebrow:"PARAMÈTRES DU SERVEUR",title:"Économie",desc:"Gérez le catalogue de la boutique et les articles achetables avec les pièces.",catalog:"Catalogue de la boutique",key:"Clé",name:"Nom de l'article",description:"Description",category:"Catégorie",price:"Prix en pièces",stock:"Stock (vide = illimité)",weekly:"Article hebdomadaire",active:"Disponible en boutique",add:"Ajouter",save:"Enregistrer",loading:"Chargement…",saving:"Enregistrement…",saved:"Catalogue enregistré. NEXUS BOT le recevra automatiquement.",error:"Impossible d'enregistrer.",remove:"Supprimer",empty:"Aucun article. Ajoutez-en un pour l'afficher dans /shop.",roles:"Rôles",objects:"Objets",experience:"Expérience",customization:"Personnalisation",packs:"Packs",weekly_label:"Missions hebdomadaires",hint:"Les membres peuvent consulter /shop, acheter avec /buy et voir /inventory.",roleId:"ID du rôle Discord",durationHours:"Durée en heures (vide = permanent)",xpAmount:"Expérience à attribuer",permanent:"Permanent"},
  de:{back:"Zurück zu Modulen",eyebrow:"SERVER-EINSTELLUNGEN",title:"Wirtschaft",desc:"Verwalte den Shop-Katalog und Artikel, die Mitglieder mit Münzen kaufen können.",catalog:"Shop-Katalog",key:"Schlüssel",name:"Artikelname",description:"Beschreibung",category:"Kategorie",price:"Preis in Münzen",stock:"Bestand (leer = unbegrenzt)",weekly:"Wöchentlicher Artikel",active:"Im Shop verfügbar",add:"Artikel hinzufügen",save:"Katalog speichern",loading:"Lädt…",saving:"Speichern…",saved:"Katalog gespeichert. NEXUS BOT erhält ihn automatisch.",error:"Katalog konnte nicht gespeichert werden.",remove:"Entfernen",empty:"Noch keine Artikel. Füge den ersten hinzu, damit er in /shop erscheint.",roles:"Rollen",objects:"Objekte",experience:"Erfahrung",customization:"Anpassung",packs:"Pakete",weekly_label:"Wöchentliche Missionen",hint:"Mitglieder nutzen /shop, /buy und /inventory.",roleId:"Discord-Rollen-ID",durationHours:"Dauer in Stunden (leer = dauerhaft)",xpAmount:"Zu vergebende Erfahrung",permanent:"Dauerhaft"},
  it:{back:"Torna ai moduli",eyebrow:"IMPOSTAZIONI SERVER",title:"Economia",desc:"Gestisci il catalogo del negozio e gli articoli acquistabili con le monete.",catalog:"Catalogo del negozio",key:"Chiave",name:"Nome articolo",description:"Descrizione",category:"Categoria",price:"Prezzo in monete",stock:"Scorte (vuoto = illimitate)",weekly:"Articolo settimanale",active:"Disponibile nel negozio",add:"Aggiungi articolo",save:"Salva catalogo",loading:"Caricamento…",saving:"Salvataggio…",saved:"Catalogo salvato. NEXUS BOT lo riceverà automaticamente.",error:"Impossibile salvare.",remove:"Rimuovi",empty:"Nessun articolo. Aggiungine uno per mostrarlo in /shop.",roles:"Ruoli",objects:"Oggetti",experience:"Esperienza",customization:"Personalizzazione",packs:"Pacchetti",weekly_label:"Missioni settimanali",hint:"I membri possono usare /shop, /buy e /inventory.",roleId:"ID del ruolo Discord",durationHours:"Durata in ore (vuoto = permanente)",xpAmount:"Esperienza da assegnare",permanent:"Permanente"},
  pt:{back:"Voltar aos módulos",eyebrow:"DEFINIÇÕES DO SERVIDOR",title:"Economia",desc:"Gere o catálogo da loja e os artigos que os membros podem comprar com moedas.",catalog:"Catálogo da loja",key:"Chave",name:"Nome do artigo",description:"Descrição",category:"Categoria",price:"Preço em moedas",stock:"Stock (vazio = ilimitado)",weekly:"Artigo semanal",active:"Disponível na loja",add:"Adicionar artigo",save:"Guardar catálogo",loading:"A carregar…",saving:"A guardar…",saved:"Catálogo guardado. O NEXUS BOT irá recebê-lo automaticamente.",error:"Não foi possível guardar.",remove:"Remover",empty:"Ainda não há artigos. Adiciona o primeiro para aparecer em /shop.",roles:"Cargos",objects:"Objetos",experience:"Experiência",customization:"Personalização",packs:"Pacotes",weekly_label:"Missões semanais",hint:"Os membros podem usar /shop, /buy e /inventory.",roleId:"ID do cargo do Discord",durationHours:"Duração em horas (vazio = permanente)",xpAmount:"Experiência a conceder",permanent:"Permanente"}
};
const defaultRobbery: RobberySettings = { success_chance_percent:50, cooldown_minutes:60, max_amount:5000, fine_percent:25 };
const robberyLabels: Record<string, Record<string,string>> = {
  es:{title:"Robos · configuración FREE",desc:"Configura los límites del comando /rob para este servidor.",chance:"Probabilidad de éxito (%)",cooldown:"Cooldown (minutos)",max:"Máximo de monedas por robo",fine:"Multa si falla (%)"},
  en:{title:"Robbery · FREE settings",desc:"Configure the /rob limits for this server.",chance:"Success chance (%)",cooldown:"Cooldown (minutes)",max:"Maximum coins per robbery",fine:"Failure fine (%)"},
  fr:{title:"Vol · paramètres FREE",desc:"Configurez les limites de /rob pour ce serveur.",chance:"Probabilité de réussite (%)",cooldown:"Délai (minutes)",max:"Montant maximum par vol",fine:"Amende en cas d'échec (%)"},
  de:{title:"Raub · FREE-Einstellungen",desc:"Konfiguriere die /rob-Grenzen für diesen Server.",chance:"Erfolgswahrscheinlichkeit (%)",cooldown:"Abklingzeit (Minuten)",max:"Maximale Münzen pro Raub",fine:"Strafe bei Fehlschlag (%)"},
  it:{title:"Furti · impostazioni FREE",desc:"Configura i limiti di /rob per questo server.",chance:"Probabilità di successo (%)",cooldown:"Cooldown (minuti)",max:"Monete massime per furto",fine:"Multa in caso di fallimento (%)"},
  pt:{title:"Roubos · configuração FREE",desc:"Configura os limites do comando /rob para este servidor.",chance:"Probabilidade de sucesso (%)",cooldown:"Cooldown (minutos)",max:"Máximo de moedas por roubo",fine:"Multa em caso de falha (%)"}
};
const defaultActivityRewards: ActivityRewards = { chat:{enabled:true,reward:5,cooldown_seconds:60,daily_limit:300}, voice:{enabled:true,reward:10,interval_minutes:10,daily_limit:300} };
const blank = (): ShopItem => ({ item_key:"", name:"", description:"", category:"objects", price:100, stock:null, weekly_only:false, active:true, metadata:{} });

export default function EconomyPage({ onBack, language, guildId }: Props) {
  const t = labels[language] || labels.es;
  const rt = robberyLabels[language] || robberyLabels.es;
  const [items,setItems] = useState<ShopItem[]>([]);
  const [rpg,setRpg] = useState<RpgSettings>(defaultRpg);
  const [draft,setDraft] = useState<ShopItem>(blank());
  const [robbery,setRobbery] = useState<RobberySettings>(defaultRobbery);
  const [activities,setActivities] = useState<ActivityMessages>(defaultActivities);
  const [activityRewards,setActivityRewards] = useState<ActivityRewards>(defaultActivityRewards);
  const [roleSalaries,setRoleSalaries] = useState<SalarySetting[]>([]);
  const [salaryDraft,setSalaryDraft] = useState<SalarySetting>({role_id:"",amount:100,enabled:true});
  const [loading,setLoading] = useState(false);
  const [saving,setSaving] = useState(false);
  const [canManageGlobalRpgCatalogs,setCanManageGlobalRpgCatalogs] = useState(false);
  const [message,setMessage] = useState("");
  useEffect(() => {
    if (!guildId) return;
    let active = true;
    setLoading(true);
    fetch("/api/discord/guilds/" + guildId + "/economy",{credentials:"same-origin",cache:"no-store"})
      .then(async response => { const data=await response.json().catch(()=>({})); if(!response.ok) throw new Error(data.error||t.error); return data; })
      .then(data => { if(active) { setItems(data.items||[]); setCanManageGlobalRpgCatalogs(Boolean(data.can_manage_global_rpg_catalogs)); setRpg({...defaultRpg,...(data.rpg||{}),activities:{...defaultRpg.activities,...(data.rpg?.activities||{})},zones:Array.isArray(data.rpg?.zones)?data.rpg.zones:defaultRpgZones,items:Array.isArray(data.rpg?.items)?data.rpg.items:defaultRpgItems,recipes:Array.isArray(data.rpg?.recipes)?data.rpg.recipes:defaultRpgRecipes,pets:Array.isArray(data.rpg?.pets)?data.rpg.pets:defaultRpgPets,pet_settings:{...defaultRpgPetSettings,...(data.rpg?.pet_settings||{})},professions:Array.isArray(data.rpg?.professions)?data.rpg.professions.map((p:RpgProfession)=>({...p,minigame_type:p.minigame_type||"precision",difficulty:Number(p.difficulty||1)})):defaultRpgProfessions,missions:Array.isArray(data.rpg?.missions)?data.rpg.missions:defaultRpgMissions,market_settings:{...defaultRpgMarketSettings,...(data.rpg?.market_settings||{})},clubs_settings:{...defaultRpgClubsSettings,...(data.rpg?.clubs_settings||{})},golems_settings:{...defaultRpgGolemsSettings,...(data.rpg?.golems_settings||{})},bosses:Array.isArray(data.rpg?.bosses)?data.rpg.bosses:defaultRpgBosses,races:Array.isArray(data.rpg?.races)?data.rpg.races:defaultRpgRaces}); setRoleSalaries(Array.isArray(data.role_salaries)?data.role_salaries:[]); setRobbery({...defaultRobbery,...(data.robbery||{})}); setActivityRewards({chat:{...defaultActivityRewards.chat,...(data.activity_rewards?.chat||{})},voice:{...defaultActivityRewards.voice,...(data.activity_rewards?.voice||{})}}); setActivities(Object.fromEntries((["work","crime","slut"] as const).map(command=>[command,Object.fromEntries((["success","failure"] as const).map(result=>{const value=data.activities?.[command]?.[result];return [result,Array.isArray(value)?value:typeof value==="string"?[value]:defaultActivities[command][result]];}))])) as ActivityMessages); } })
      .catch(error => { if(active) setMessage(error.message); })
      .finally(() => { if(active) setLoading(false); });
    return () => { active=false; };
  },[guildId]);
  const addItem = () => {
    const key=draft.item_key.trim().toLowerCase();
    if(!/^[a-z0-9_-]{2,60}$/.test(key) || !draft.name.trim() || !Number.isSafeInteger(draft.price) || draft.price<1 || (draft.category==="roles"&&!/^\d{17,20}$/.test(String(draft.metadata?.role_id||""))) || (draft.category==="experience"&&(!Number.isSafeInteger(Number(draft.metadata?.xp_amount))||Number(draft.metadata?.xp_amount)<1))) {
      setMessage("Usa una clave de 2–60 caracteres (letras, números, guion o guion bajo), un nombre y un precio válido.");
      return;
    }
    if(items.some(item=>item.item_key===key)) { setMessage("Ya existe un artículo con esa clave."); return; }
    setItems(current=>[...current,{...draft,item_key:key,name:draft.name.trim(),description:draft.description.trim()}]);
    setDraft(blank()); setMessage("");
  };
  const save = async () => {
    if(!guildId||saving) return;
    setSaving(true); setMessage("");
    try {
      const response=await fetch("/api/discord/guilds/"+guildId+"/economy",{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({items,robbery,activities,rpg,activity_rewards:activityRewards,role_salaries:roleSalaries})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(data.error||t.error);
      setItems(data.items||items); setMessage(t.saved);
    } catch(error) { setMessage(error instanceof Error?error.message:t.error); }
    finally { setSaving(false); }
  };
  if(!guildId) return <div className="empty-state">{t.desc}</div>;
  return <div className="levels-page">
    <button className="back-link" onClick={onBack}>‹ {t.back}</button>
    <div className="page-heading"><div><span className="eyebrow">{t.eyebrow}</span><h1>{t.title}</h1><p>{t.desc}</p></div></div>
    {loading ? <section className="content-card community-role-card"><div className="empty-state">{t.loading}</div></section> : <>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>Economía RPG · configuración del servidor</h3><p>Activa o pausa los sistemas RPG en esta comunidad. Monedas, inventario y progreso personal siguen siendo globales.</p></div></div>
        <label className="field-label"><span><input type="checkbox" checked={rpg.enabled} onChange={e=>setRpg(v=>({...v,enabled:e.target.checked}))}/> Activar Economía RPG en este servidor</span></label>
        <div className="economy-item-list">{rpgKeys.map(key=><div className="economy-item-row" key={key}>
          <div><strong>{rpgNames[key]}</strong><small>Configura el tiempo de espera y la experiencia por acción.</small></div>
          <div className="economy-item-actions">
            <label><input type="checkbox" checked={rpg.activities[key].enabled} disabled={!rpg.enabled} onChange={e=>setRpg(v=>({...v,activities:{...v.activities,[key]:{...v.activities[key],enabled:e.target.checked}}}))}/> Activo</label>
            <label>Cooldown (seg.)<input type="number" min="0" max="86400" value={rpg.activities[key].cooldown_seconds} disabled={!rpg.enabled} onChange={e=>setRpg(v=>({...v,activities:{...v.activities,[key]:{...v.activities[key],cooldown_seconds:Number(e.target.value)}}}))}/></label>
            <label>XP por acción<input type="number" min="0" max="1000000" value={rpg.activities[key].reward_xp} disabled={!rpg.enabled} onChange={e=>setRpg(v=>({...v,activities:{...v.activities,[key]:{...v.activities[key],reward_xp:Number(e.target.value)}}}))}/></label>
          </div>
        </div>)}</div>
      </section>
      {!canManageGlobalRpgCatalogs&&<div className="empty-state">Los catálogos globales RPG son de solo lectura. Solo la cuenta propietaria de NEXUS puede modificarlos; la configuración propia de este servidor sigue disponible.</div>}
      <EconomyRpgZonesManager language={language} zones={rpg.zones} onChange={zones=>setRpg(v=>({...v,zones}))} disabled={!rpg.enabled||!canManageGlobalRpgCatalogs}/>
      <EconomyRpgItemsManager language={language} items={rpg.items} onChange={items=>setRpg(v=>({...v,items}))} disabled={!rpg.enabled||!canManageGlobalRpgCatalogs}/>
      <EconomyRpgRecipesManager language={language} recipes={rpg.recipes} items={rpg.items} onChange={recipes=>setRpg(v=>({...v,recipes}))} disabled={!rpg.enabled||!canManageGlobalRpgCatalogs}/>
      <EconomyRpgPetsManager language={language} species={rpg.pets} onChange={pets=>setRpg(v=>({...v,pets}))} settings={rpg.pet_settings} onSettingsChange={pet_settings=>setRpg(v=>({...v,pet_settings}))} disabled={!rpg.enabled||!canManageGlobalRpgCatalogs}/>
      <EconomyRpgProfessionsManager language={language} professions={rpg.professions} onChange={professions=>setRpg(v=>({...v,professions}))} disabled={!rpg.enabled||!canManageGlobalRpgCatalogs}/>
       <EconomyRpgMissionsManager language={language} missions={rpg.missions} items={rpg.items} onChange={missions=>setRpg(v=>({...v,missions}))} disabled={!rpg.enabled||!canManageGlobalRpgCatalogs}/>
       <EconomyRpgMarketManager language={language} settings={rpg.market_settings} onChange={market_settings=>setRpg(v=>({...v,market_settings}))} disabled={!rpg.enabled}/>
       <EconomyRpgCommunityManager language={language} clubs={rpg.clubs_settings} onClubsChange={clubs_settings=>setRpg(v=>({...v,clubs_settings}))} golems={rpg.golems_settings} onGolemsChange={golems_settings=>setRpg(v=>({...v,golems_settings}))} disabled={!rpg.enabled}/>
       <EconomyRpgBossesManager language={language} bosses={rpg.bosses} items={rpg.items} onChange={bosses=>setRpg(v=>({...v,bosses}))} disabled={!rpg.enabled||!canManageGlobalRpgCatalogs}/>
       <EconomyRpgRacesManager language={language} races={rpg.races} items={rpg.items} onChange={races=>setRpg(v=>({...v,races}))} disabled={!rpg.enabled||!canManageGlobalRpgCatalogs}/>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>Recompensas por actividad · FREE</h3><p>Premia la participación real en chat y voz. Los límites diarios y los intervalos reducen el farmeo.</p></div></div>
        <div className="community-form-grid levels-fields">
          <label className="field-label"><span><input type="checkbox" checked={activityRewards.chat.enabled} onChange={e=>setActivityRewards(v=>({...v,chat:{...v.chat,enabled:e.target.checked}}))}/> Activar recompensas por mensajes</span></label>
          <label className="field-label">Monedas por mensaje válido<input type="number" min="1" max="10000" value={activityRewards.chat.reward} onChange={e=>setActivityRewards(v=>({...v,chat:{...v.chat,reward:Number(e.target.value)}}))}/></label>
          <label className="field-label">Intervalo entre recompensas de chat (segundos)<input type="number" min="15" max="3600" value={activityRewards.chat.cooldown_seconds} onChange={e=>setActivityRewards(v=>({...v,chat:{...v.chat,cooldown_seconds:Number(e.target.value)}}))}/></label>
          <label className="field-label">Límite diario de monedas por chat<input type="number" min="1" max="1000000" value={activityRewards.chat.daily_limit} onChange={e=>setActivityRewards(v=>({...v,chat:{...v.chat,daily_limit:Number(e.target.value)}}))}/></label>
          <label className="field-label"><span><input type="checkbox" checked={activityRewards.voice.enabled} onChange={e=>setActivityRewards(v=>({...v,voice:{...v.voice,enabled:e.target.checked}}))}/> Activar recompensas por voz</span></label>
          <label className="field-label">Monedas por intervalo de voz<input type="number" min="1" max="10000" value={activityRewards.voice.reward} onChange={e=>setActivityRewards(v=>({...v,voice:{...v.voice,reward:Number(e.target.value)}}))}/></label>
          <label className="field-label">Intervalo activo en voz (minutos)<input type="number" min="5" max="120" value={activityRewards.voice.interval_minutes} onChange={e=>setActivityRewards(v=>({...v,voice:{...v.voice,interval_minutes:Number(e.target.value)}}))}/></label>
          <label className="field-label">Límite diario de monedas por voz<input type="number" min="1" max="1000000" value={activityRewards.voice.daily_limit} onChange={e=>setActivityRewards(v=>({...v,voice:{...v.voice,daily_limit:Number(e.target.value)}}))}/></label>
        </div>
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>Salarios por roles · FREE</h3><p>Los miembros cobran automáticamente una vez al día. Si tienen varios roles salariales, reciben únicamente el salario más alto.</p></div></div>
        <div className="community-form-grid levels-fields">
          <label className="field-label">ID del rol<input value={salaryDraft.role_id} maxLength={20} placeholder="ID del rol de Discord" onChange={e=>setSalaryDraft(v=>({...v,role_id:e.target.value.trim()}))}/></label>
          <label className="field-label">Salario diario en monedas<input type="number" min="1" max="10000000" value={salaryDraft.amount} onChange={e=>setSalaryDraft(v=>({...v,amount:Number(e.target.value)}))}/></label>
          <label className="field-label"><span><input type="checkbox" checked={salaryDraft.enabled} onChange={e=>setSalaryDraft(v=>({...v,enabled:e.target.checked}))}/> Salario activo</span></label>
          <button type="button" className="secondary-button" onClick={()=>{if(!/^\d{17,20}$/.test(salaryDraft.role_id)||!Number.isSafeInteger(salaryDraft.amount)||salaryDraft.amount<1||salaryDraft.amount>10000000||roleSalaries.some(item=>item.role_id===salaryDraft.role_id)){setMessage("Comprueba el ID del rol, el salario y que no esté repetido.");return;}setRoleSalaries(v=>[...v,{...salaryDraft}]);setSalaryDraft({role_id:"",amount:100,enabled:true});setMessage("");}}>Añadir salario</button>
        </div>
        {roleSalaries.length===0 ? <div className="empty-state">Todavía no hay salarios configurados.</div> : <div className="economy-item-list">{roleSalaries.map(item=><div className="economy-item-row" key={item.role_id}><div><strong>Rol {item.role_id}</strong><small>{item.amount.toLocaleString("es-ES")} monedas al día</small></div><div className="economy-item-actions"><label><input type="checkbox" checked={item.enabled} onChange={e=>setRoleSalaries(v=>v.map(x=>x.role_id===item.role_id?{...x,enabled:e.target.checked}:x))}/> Activo</label><button type="button" className="secondary-button" onClick={()=>setRoleSalaries(v=>v.filter(x=>x.role_id!==item.role_id))}>Eliminar</button></div></div>)}</div>}
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>Mensajes personalizados · FREE</h3><p>El propietario y los administradores pueden configurar hasta 20 respuestas para cada resultado. Escribe una respuesta por línea; NEXUS BOT elegirá una al azar. Variables: {"{user}"}, {"{amount}"}, {"{balance}"}, {"{fine}"}.</p></div></div>
        <div className="community-form-grid levels-fields">
          {(["work","crime","slut"] as const).flatMap(command=>(["success","failure"] as const).map(result=><label className="field-label" key={command+"-"+result}>/{command} · {result==="success"?"Éxito":"Fallo"}<textarea rows={6} maxLength={30000} placeholder="Una respuesta por línea (máximo 20)" value={activities[command][result].join("\n")} onChange={e=>setActivities(v=>({...v,[command]:{...v[command],[result]:e.target.value.split("\n").slice(0,20).map(line=>line.slice(0,1500))}}))}/><small>{activities[command][result].filter(line=>line.trim()).length}/20 respuestas</small></label>))}
        </div>
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t.catalog}</h3><p>{t.hint}</p></div></div>
        {items.length===0 ? <div className="empty-state">{t.empty}</div> : <div className="economy-item-list">{items.map(item=><div className="economy-item-row" key={item.item_key}>
          <div><strong>{item.name}</strong><small>{item.item_key} · {t[item.category]||item.category} · {item.price.toLocaleString("es-ES")} 🪙 · {item.stock===null?"∞":item.stock}</small><p>{item.description}</p></div>
          <div className="economy-item-actions"><label><input type="checkbox" checked={item.active} onChange={e=>setItems(v=>v.map(x=>x.item_key===item.item_key?{...x,active:e.target.checked}:x))}/> {t.active}</label><button type="button" className="secondary-button" onClick={()=>setItems(v=>v.filter(x=>x.item_key!==item.item_key))}>{t.remove}</button></div>
        </div>)}</div>}
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{rt.title}</h3><p>{rt.desc}</p></div></div>
        <div className="community-form-grid levels-fields">
          <label className="field-label">{rt.chance}<input type="number" min="1" max="100" value={robbery.success_chance_percent} onChange={e=>setRobbery(v=>({...v,success_chance_percent:Number(e.target.value)}))}/></label>
          <label className="field-label">{rt.cooldown}<input type="number" min="1" max="10080" value={robbery.cooldown_minutes} onChange={e=>setRobbery(v=>({...v,cooldown_minutes:Number(e.target.value)}))}/></label>
          <label className="field-label">{rt.max}<input type="number" min="1" max="1000000000" value={robbery.max_amount} onChange={e=>setRobbery(v=>({...v,max_amount:Number(e.target.value)}))}/></label>
          <label className="field-label">{rt.fine}<input type="number" min="1" max="100" value={robbery.fine_percent} onChange={e=>setRobbery(v=>({...v,fine_percent:Number(e.target.value)}))}/></label>
        </div>
      </section>
      <section className="content-card community-role-card levels-card">
        <div className="card-heading"><div><h3>{t.add}</h3></div></div>
        <div className="community-form-grid levels-fields">
          <label className="field-label">{t.key}<input value={draft.item_key} maxLength={60} onChange={e=>setDraft(v=>({...v,item_key:e.target.value}))} placeholder="rol-vip"/></label>
          <label className="field-label">{t.name}<input value={draft.name} maxLength={100} onChange={e=>setDraft(v=>({...v,name:e.target.value}))}/></label>
          <label className="field-label">{t.description}<input value={draft.description} maxLength={240} onChange={e=>setDraft(v=>({...v,description:e.target.value}))}/></label>
          <label className="field-label">{t.category}<select value={draft.category} onChange={e=>setDraft(v=>({...v,category:e.target.value}))}>{categories.map(value=><option key={value} value={value}>{t[value]||value}</option>)}</select></label>
          <label className="field-label">{t.price}<input type="number" min="1" max="1000000000" value={draft.price} onChange={e=>setDraft(v=>({...v,price:Number(e.target.value)}))}/></label>
          <label className="field-label">{t.stock}<input type="number" min="0" max="1000000000" value={draft.stock??""} onChange={e=>setDraft(v=>({...v,stock:e.target.value===""?null:Number(e.target.value)}))}/></label>
          {draft.category==="roles"&&<><label className="field-label">{t.roleId}<input value={String(draft.metadata?.role_id||"")} onChange={e=>setDraft(v=>({...v,metadata:{...v.metadata,role_id:e.target.value.trim()}}))} placeholder="ID del rol"/></label><label className="field-label">{t.durationHours}<input type="number" min="1" max="87600" value={String(draft.metadata?.duration_hours||"")} onChange={e=>setDraft(v=>({...v,metadata:{...v.metadata,duration_hours:e.target.value===""?null:Number(e.target.value)}}))}/></label></>}
          {draft.category==="experience"&&<label className="field-label">{t.xpAmount}<input type="number" min="1" max="1000000000" value={Number(draft.metadata?.xp_amount||0)} onChange={e=>setDraft(v=>({...v,metadata:{...v.metadata,xp_amount:Number(e.target.value)}}))}/></label>}
        </div>
        <div className="community-form-grid levels-fields">
          <label className="field-label"><span><input type="checkbox" checked={draft.weekly_only} onChange={e=>setDraft(v=>({...v,weekly_only:e.target.checked}))}/> {t.weekly}</span></label>
          <label className="field-label"><span><input type="checkbox" checked={draft.active} onChange={e=>setDraft(v=>({...v,active:e.target.checked}))}/> {t.active}</span></label>
        </div>
        <button type="button" className="secondary-button" onClick={addItem}>{t.add}</button>
      </section>
      <section className="levels-save-row"><button className="primary-button" onClick={save} disabled={saving}>{saving?t.saving:t.save}</button>{message&&<span className="soft-status">{message}</span>}</section>
    </>}
  </div>;
}
