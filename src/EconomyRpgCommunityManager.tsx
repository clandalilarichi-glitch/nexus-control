import type { NexusLanguage } from "./data/moduleTranslations";

export type RpgClubsSettings = {
  enabled:boolean; creation_cost:number; max_members:number; xp_per_coin_donated:number;
  level_xp_base:number; bank_deposit_limit:number; allow_member_deposits:boolean;
  allow_member_withdrawals:boolean; upgrades_enabled:boolean; upgrade_cost_multiplier:number;
};
export type RpgGolemsSettings = {
  enabled:boolean; purchase_cost:number; max_per_user:number; collection_interval_minutes:number;
  max_storage_per_golem:number; maintenance_interval_hours:number; maintenance_cost:number;
  upgrade_base_cost:number; max_level:number; allowed_activities:string[];
};
export const defaultRpgClubsSettings:RpgClubsSettings = {
  enabled:true,creation_cost:5000,max_members:25,xp_per_coin_donated:1,level_xp_base:1000,
  bank_deposit_limit:1000000,allow_member_deposits:true,allow_member_withdrawals:false,
  upgrades_enabled:true,upgrade_cost_multiplier:2
};
export const defaultRpgGolemsSettings:RpgGolemsSettings = {
  enabled:true,purchase_cost:10000,max_per_user:3,collection_interval_minutes:60,
  max_storage_per_golem:100,maintenance_interval_hours:24,maintenance_cost:250,
  upgrade_base_cost:2500,max_level:10,allowed_activities:["fishing","mining","exploration","woodcutting"]
};
type Props = {
  language:NexusLanguage;
  clubs:RpgClubsSettings; onClubsChange:(value:RpgClubsSettings)=>void;
  golems:RpgGolemsSettings; onGolemsChange:(value:RpgGolemsSettings)=>void;
  disabled?:boolean;
};
const copy:Record<string,Record<string,string>> = {
  es:{clubs:"Clubs RPG",clubsDesc:"Reglas compartidas para los clubs, su banco, almacén, miembros y progresión.",clubEnabled:"Permitir clubs",creation:"Coste de creación",members:"Máximo de miembros",xpCoin:"XP por moneda donada",levelXp:"XP base por nivel",depositLimit:"Límite de depósito por operación",deposits:"Permitir depósitos a miembros",withdrawals:"Permitir retiradas a miembros",upgrades:"Permitir mejoras",upgradeMultiplier:"Multiplicador del coste de mejoras",golems:"Gólems recolectores",golemsDesc:"Configura compra, límites, producción, almacenamiento y mantenimiento. Cada gólem conserva estos ajustes do servidor onde foi comprado.",golemEnabled:"Permitir gólems",purchase:"Precio de compra",maxGolems:"Máximo por jugador",interval:"Intervalo de recogida (minutos)",storage:"Capacidad de almacenamiento por gólem",maintenanceInterval:"Mantenimiento cada (horas)",maintenanceCost:"Coste de mantenimiento",upgradeCost:"Coste base de mejora",maxLevel:"Nivel máximo",activities:"Actividades permitidas",fishing:"Pesca",mining:"Minería",exploration:"Exploración",woodcutting:"Tala",hint:"Los ajustes se guardan por servidor y se fijan en cada gólem al comprarlo. Los gólems conservan sus costes, intervalos y capacidad aunque se usen desde otro servidor; las actividades permitidas siguen dependiendo del servidor actual."},
  en:{clubs:"RPG Clubs",clubsDesc:"Shared rules for clubs, their bank, storage, members and progression.",clubEnabled:"Enable clubs",creation:"Creation cost",members:"Maximum members",xpCoin:"XP per donated coin",levelXp:"Base XP per level",depositLimit:"Deposit limit per operation",deposits:"Allow member deposits",withdrawals:"Allow member withdrawals",upgrades:"Allow upgrades",upgradeMultiplier:"Upgrade cost multiplier",golems:"Gathering golems",golemsDesc:"Manage purchase, limits, production, storage and maintenance. Each golem keeps the settings of the server where it was purchased.",golemEnabled:"Enable golems",purchase:"Purchase price",maxGolems:"Maximum per player",interval:"Collection interval (minutes)",storage:"Storage capacity per golem",maintenanceInterval:"Maintenance every (hours)",maintenanceCost:"Maintenance cost",upgradeCost:"Base upgrade cost",maxLevel:"Maximum level",activities:"Allowed activities",fishing:"Fishing",mining:"Mining",exploration:"Exploration",woodcutting:"Woodcutting",hint:"Settings are saved per server and locked into each golem when purchased. Golems keep their costs, intervals and capacity across servers; allowed activities still depend on the current server."},
  fr:{clubs:"Clubs RPG",clubsDesc:"Règles des clubs, banque, stockage, membres et progression.",clubEnabled:"Activer les clubs",creation:"Coût de création",members:"Nombre maximal de membres",xpCoin:"XP par pièce déposée",levelXp:"XP de base par niveau",depositLimit:"Limite de dépôt par opération",deposits:"Autoriser les dépôts des membres",withdrawals:"Autoriser les retraits des membres",upgrades:"Autoriser les améliorations",upgradeMultiplier:"Multiplicateur du coût des améliorations",golems:"Golems collecteurs",golemsDesc:"Gérez achat, limites, production, stockage et entretien. Chaque golem conserve les réglages du serveur où il a été acheté.",golemEnabled:"Activer les golems",purchase:"Prix d'achat",maxGolems:"Maximum par joueur",interval:"Intervalle de collecte (minutes)",storage:"Capacité de stockage par golem",maintenanceInterval:"Entretien toutes les (heures)",maintenanceCost:"Coût d'entretien",upgradeCost:"Coût de base d'amélioration",maxLevel:"Niveau maximum",activities:"Activités autorisées",fishing:"Pêche",mining:"Mine",exploration:"Exploration",woodcutting:"Bûcheronnage",hint:"Les réglages sont enregistrés par serveur et fixés sur chaque golem lors de son achat. Les coûts, intervalles et capacités restent identiques entre serveurs ; les activités autorisées dépendent toujours du serveur actuel."},
  de:{clubs:"RPG-Clubs",clubsDesc:"Gemeinsame Regeln für Clubs, Bank, Lager, Mitglieder und Fortschritt.",clubEnabled:"Clubs aktivieren",creation:"Gründungskosten",members:"Maximale Mitglieder",xpCoin:"XP je eingezahlter Münze",levelXp:"Basis-XP pro Level",depositLimit:"Einzahlungslimit pro Vorgang",deposits:"Einzahlungen für Mitglieder erlauben",withdrawals:"Auszahlungen für Mitglieder erlauben",upgrades:"Upgrades erlauben",upgradeMultiplier:"Kostenmultiplikator für Upgrades",golems:"Sammel-Golems",golemsDesc:"Kauf, Limits, Produktion, Lager und Wartung verwalten. Jeder Golem behält die Einstellungen des Kaufservers.",golemEnabled:"Golems aktivieren",purchase:"Kaufpreis",maxGolems:"Maximum pro Spieler",interval:"Sammelintervall (Minuten)",storage:"Lagerkapazität pro Golem",maintenanceInterval:"Wartung alle (Stunden)",maintenanceCost:"Wartungskosten",upgradeCost:"Basis-Upgradekosten",maxLevel:"Maximales Level",activities:"Erlaubte Aktivitäten",fishing:"Angeln",mining:"Bergbau",exploration:"Erkundung",woodcutting:"Holzfällen",hint:"Einstellungen werden pro Server gespeichert und beim Kauf im Golem fixiert. Kosten, Intervalle und Lagerkapazität bleiben serverübergreifend gleich; erlaubte Aktivitäten richten sich weiterhin nach dem aktuellen Server."},
  it:{clubs:"Club RPG",clubsDesc:"Regole condivise per club, banca, deposito, membri e progressione.",clubEnabled:"Attiva i club",creation:"Costo di creazione",members:"Numero massimo di membri",xpCoin:"XP per moneta depositata",levelXp:"XP base per livello",depositLimit:"Limite deposito per operazione",deposits:"Consenti depositi ai membri",withdrawals:"Consenti prelievi ai membri",upgrades:"Consenti miglioramenti",upgradeMultiplier:"Moltiplicatore costo miglioramenti",golems:"Golem raccoglitori",golemsDesc:"Gestisci acquisto, limiti, produzione, deposito e manutenzione. Ogni golem mantiene le impostazioni del server di acquisto.",golemEnabled:"Attiva i golem",purchase:"Prezzo di acquisto",maxGolems:"Massimo per giocatore",interval:"Intervallo raccolta (minuti)",storage:"Capacità deposito per golem",maintenanceInterval:"Manutenzione ogni (ore)",maintenanceCost:"Costo manutenzione",upgradeCost:"Costo base miglioramento",maxLevel:"Livello massimo",activities:"Attività consentite",fishing:"Pesca",mining:"Estrazione",exploration:"Esplorazione",woodcutting:"Taglio legna",hint:"Le impostazioni vengono salvate per server e fissate in ogni golem al momento dell'acquisto. Costi, intervalli e capacità restano invariati tra server; le attività consentite dipendono dal server attuale."},
  pt:{clubs:"Clubes RPG",clubsDesc:"Regras partilhadas para clubes, banco, armazém, membros e progressão.",clubEnabled:"Ativar clubes",creation:"Custo de criação",members:"Máximo de membros",xpCoin:"XP por moeda depositada",levelXp:"XP base por nível",depositLimit:"Limite de depósito por operação",deposits:"Permitir depósitos dos membros",withdrawals:"Permitir levantamentos dos membros",upgrades:"Permitir melhorias",upgradeMultiplier:"Multiplicador do custo das melhorias",golems:"Gólems coletores",golemsDesc:"Gere compra, limites, produção, armazenamento e manutenção. Cada gólem mantém as definições do servidor onde foi comprado.",golemEnabled:"Ativar gólems",purchase:"Preço de compra",maxGolems:"Máximo por jogador",interval:"Intervalo de recolha (minutos)",storage:"Capacidade de armazenamento por gólem",maintenanceInterval:"Manutenção a cada (horas)",maintenanceCost:"Custo de manutenção",upgradeCost:"Custo base de melhoria",maxLevel:"Nível máximo",activities:"Atividades permitidas",fishing:"Pesca",mining:"Mineração",exploration:"Exploração",woodcutting:"Corte de madeira",hint:"As definições são guardadas por servidor e ficam fixas em cada gólem no momento da compra. Custos, intervalos e capacidade mantêm-se entre servidores; as atividades permitidas continuam a depender do servidor atual."}
};
export default function EconomyRpgCommunityManager({language,clubs,onClubsChange,golems,onGolemsChange,disabled=false}:Props){
  const t=copy[language]||copy.es;
  const numberField=(label:string,value:number,min:number,max:number,onChange:(n:number)=>void)=><label className="field-label">{label}<input type="number" min={min} max={max} value={value} disabled={disabled} onChange={e=>onChange(Number(e.target.value))}/></label>;
  const toggle=(label:string,checked:boolean,onChange:(v:boolean)=>void)=><label className="field-label"><span><input type="checkbox" checked={checked} disabled={disabled} onChange={e=>onChange(e.target.checked)}/> {label}</span></label>;
  const activities:[string,string][]=[["fishing",t.fishing],["mining",t.mining],["exploration",t.exploration],["woodcutting",t.woodcutting]];
  return <>
    <section className="content-card community-role-card levels-card">
      <div className="card-heading"><div><h3>{t.clubs}</h3><p>{t.clubsDesc}</p></div></div>
      {toggle(t.clubEnabled,clubs.enabled,v=>onClubsChange({...clubs,enabled:v}))}
      <div className="community-form-grid levels-fields">
        {numberField(t.creation,clubs.creation_cost,0,1000000000,v=>onClubsChange({...clubs,creation_cost:v}))}
        {numberField(t.members,clubs.max_members,2,1000,v=>onClubsChange({...clubs,max_members:v}))}
        {numberField(t.xpCoin,clubs.xp_per_coin_donated,0,1000,v=>onClubsChange({...clubs,xp_per_coin_donated:v}))}
        {numberField(t.levelXp,clubs.level_xp_base,100,100000000,v=>onClubsChange({...clubs,level_xp_base:v}))}
        {numberField(t.depositLimit,clubs.bank_deposit_limit,1,1000000000,v=>onClubsChange({...clubs,bank_deposit_limit:v}))}
        {numberField(t.upgradeMultiplier,clubs.upgrade_cost_multiplier,1,100,v=>onClubsChange({...clubs,upgrade_cost_multiplier:v}))}
        {toggle(t.deposits,clubs.allow_member_deposits,v=>onClubsChange({...clubs,allow_member_deposits:v}))}
        {toggle(t.withdrawals,clubs.allow_member_withdrawals,v=>onClubsChange({...clubs,allow_member_withdrawals:v}))}
        {toggle(t.upgrades,clubs.upgrades_enabled,v=>onClubsChange({...clubs,upgrades_enabled:v}))}
      </div>
    </section>
    <section className="content-card community-role-card levels-card">
      <div className="card-heading"><div><h3>{t.golems}</h3><p>{t.golemsDesc}</p></div></div>
      {toggle(t.golemEnabled,golems.enabled,v=>onGolemsChange({...golems,enabled:v}))}
      <div className="community-form-grid levels-fields">
        {numberField(t.purchase,golems.purchase_cost,1,1000000000,v=>onGolemsChange({...golems,purchase_cost:v}))}
        {numberField(t.maxGolems,golems.max_per_user,1,50,v=>onGolemsChange({...golems,max_per_user:v}))}
        {numberField(t.interval,golems.collection_interval_minutes,5,10080,v=>onGolemsChange({...golems,collection_interval_minutes:v}))}
        {numberField(t.storage,golems.max_storage_per_golem,1,1000000,v=>onGolemsChange({...golems,max_storage_per_golem:v}))}
        {numberField(t.maintenanceInterval,golems.maintenance_interval_hours,1,720,v=>onGolemsChange({...golems,maintenance_interval_hours:v}))}
        {numberField(t.maintenanceCost,golems.maintenance_cost,0,100000000,v=>onGolemsChange({...golems,maintenance_cost:v}))}
        {numberField(t.upgradeCost,golems.upgrade_base_cost,1,100000000,v=>onGolemsChange({...golems,upgrade_base_cost:v}))}
        {numberField(t.maxLevel,golems.max_level,1,100,v=>onGolemsChange({...golems,max_level:v}))}
      </div>
      <div className="field-label">{t.activities}<div className="economy-item-actions">{activities.map(([key,label])=><label key={key}><input type="checkbox" disabled={disabled} checked={golems.allowed_activities.includes(key)} onChange={e=>{const next=e.target.checked?[...golems.allowed_activities,key]:golems.allowed_activities.filter(x=>x!==key);if(next.length)onGolemsChange({...golems,allowed_activities:next});}}/> {label}</label>)}</div></div>
      <p className="field-hint">{t.hint}</p>
    </section>
  </>;
}
