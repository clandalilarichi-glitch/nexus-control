import { useEffect, useMemo, useState } from "react";
import { Bot, CheckCircle2, Clock3, Filter, Monitor, Newspaper, Wrench, GitCommit } from "lucide-react";

type NewsProject = "control" | "bot";
type NewsStatus = "published" | "progress" | "recorded";
type NewsItem = {
  id: string;
  project: NewsProject;
  status: NewsStatus;
  date: string;
  title: Record<string,string> | string;
  description: Record<string,string> | string;
  url?: string;
};
type FeedResponse = { items: NewsItem[]; sources: { project: NewsProject; available: boolean; reason?: string }[] };

const manualItems: NewsItem[] = [
  { id:"control-activity", project:"control", status:"published", date:"2026-12-12", title:{es:"Actividad reciente en el Dashboard",en:"Recent activity on the dashboard",fr:"Activité récente sur le tableau de bord",de:"Letzte Aktivitäten im Dashboard",it:"Attività recenti nella dashboard",pt:"Atividade recente no painel"}, description:{es:"El panel registra acciones reales, como abrir secciones y seleccionar servidores, y las muestra en el Dashboard.",en:"The panel records real actions, such as opening sections and selecting servers, and displays them on the dashboard.",fr:"Le panneau enregistre les actions réelles, comme l’ouverture de sections et la sélection de serveurs, et les affiche sur le tableau de bord.",de:"Das Panel erfasst tatsächliche Aktionen, etwa das Öffnen von Bereichen und die Serverauswahl, und zeigt sie im Dashboard an.",it:"Il pannello registra azioni reali, come l’apertura delle sezioni e la selezione dei server, e le mostra nella dashboard.",pt:"O painel regista ações reais, como abrir secções e selecionar servidores, e apresenta-as no painel inicial."}},
  { id:"control-api", project:"control", status:"published", date:"2026-12-12", title:{es:"Estado de la API en tiempo real",en:"Live API status",fr:"État de l’API en temps réel",de:"API-Status in Echtzeit",it:"Stato API in tempo reale",pt:"Estado da API em tempo real"}, description:{es:"El Dashboard consulta el endpoint de salud de NEXUS CONTROL y muestra si la API responde correctamente.",en:"The dashboard checks the NEXUS CONTROL health endpoint and shows whether the API is responding.",fr:"Le tableau de bord vérifie le point de contrôle de santé de NEXUS CONTROL et indique si l’API répond correctement.",de:"Das Dashboard prüft den Health-Endpunkt von NEXUS CONTROL und zeigt an, ob die API korrekt antwortet.",it:"La dashboard controlla l’endpoint di stato di NEXUS CONTROL e mostra se l’API risponde correttamente.",pt:"O painel verifica o endpoint de saúde do NEXUS CONTROL e indica se a API está a responder corretamente."}},
  { id:"control-dashboard-data", project:"control", status:"published", date:"2026-12-12", title:{es:"Estados claros para las estadísticas globales",en:"Clear status labels for global statistics",fr:"Statuts clairs pour les statistiques globales",de:"Klare Statusangaben für globale Statistiken",it:"Stati chiari per le statistiche globali",pt:"Estados claros para as estatísticas globais"}, description:{es:"Las tarjetas distinguen los datos reales, los datos pendientes de conexión y los valores que pertenecen al catálogo.",en:"Cards distinguish live data, data awaiting connection, and catalogue values.",fr:"Les cartes distinguent les données réelles, celles en attente de connexion et les valeurs du catalogue.",de:"Die Karten unterscheiden Live-Daten, ausstehende Verbindungsdaten und Katalogwerte.",it:"Le schede distinguono i dati reali, quelli in attesa di connessione e i valori del catalogo.",pt:"Os cartões distinguem dados reais, dados à espera de ligação e valores do catálogo."}},
  { id:"control-notifications", project:"control", status:"published", date:"2026-12-12", title:{es:"Centro de notificaciones mejorado",en:"Improved notification center",fr:"Centre de notifications amélioré",de:"Verbessertes Benachrichtigungszentrum",it:"Centro notifiche migliorato",pt:"Centro de notificações melhorado"}, description:{es:"Ahora se pueden marcar individualmente las notificaciones como leídas, además de marcar todas como leídas.",en:"Notifications can now be marked as read individually, as well as all at once.",fr:"Les notifications peuvent désormais être marquées comme lues individuellement ou toutes à la fois.",de:"Benachrichtigungen können jetzt einzeln oder alle auf einmal als gelesen markiert werden.",it:"Ora è possibile contrassegnare le notifiche come lette singolarmente o tutte insieme.",pt:"Agora é possível marcar notificações como lidas individualmente ou todas de uma vez."}},
  { id:"bot-global-stats", project:"bot", status:"progress", date:"2026-12-12", title:{es:"Integración de estadísticas globales",en:"Global statistics integration",fr:"Intégration des statistiques globales",de:"Integration globaler Statistiken",it:"Integrazione delle statistiche globali",pt:"Integração de estatísticas globais"}, description:{es:"Estamos preparando la conexión segura para que NEXUS BOT pueda comunicar al panel el número global de servidores y usuarios estimados. Todavía no está activa.",en:"We are preparing the secure connection for NEXUS BOT to send the global server count and estimated users to the panel. It is not active yet.",fr:"Nous préparons la connexion sécurisée afin que NEXUS BOT transmette au panneau le nombre global de serveurs et d’utilisateurs estimés. Elle n’est pas encore active.",de:"Die sichere Verbindung wird vorbereitet, damit NEXUS BOT die globale Serverzahl und geschätzte Nutzerzahl an das Panel übermitteln kann. Sie ist noch nicht aktiv.",it:"Stiamo preparando la connessione sicura affinché NEXUS BOT possa inviare al pannello il numero globale di server e utenti stimati. Non è ancora attiva.",pt:"Estamos a preparar a ligação segura para que o NEXUS BOT envie ao painel o número global de servidores e utilizadores estimados. Ainda não está ativa."}}
];

const copy: Record<string, Record<string,string>> = {
 es:{eyebrow:"CENTRO DE ACTUALIZACIONES",title:"Novedades",desc:"Mejoras y avances de NEXUS CONTROL y NEXUS BOT, en un solo lugar.",all:"Todos",control:"NEXUS CONTROL",bot:"NEXUS BOT",published:"Publicado",progress:"En desarrollo",recorded:"Registrado en GitHub",empty:"No hay novedades en esta categoría.",controlTag:"Panel web",botTag:"Bot de Discord",automatic:"Actualizaciones automáticas desde GitHub.",controlPrivate:"La lectura automática de NEXUS CONTROL aún necesita autorización porque su repositorio es privado.",feedError:"No se pudo consultar GitHub. Se muestran las novedades guardadas.",commit:"Ver cambio en GitHub"},
 en:{eyebrow:"UPDATE CENTER",title:"What's new",desc:"Improvements and progress from NEXUS CONTROL and NEXUS BOT in one place.",all:"All",control:"NEXUS CONTROL",bot:"NEXUS BOT",published:"Published",progress:"In progress",recorded:"Recorded on GitHub",empty:"There are no updates in this category.",controlTag:"Web panel",botTag:"Discord bot",automatic:"Automatic updates from GitHub.",controlPrivate:"Automatic access to NEXUS CONTROL still needs authorization because its repository is private.",feedError:"GitHub could not be reached. Saved updates are shown.",commit:"View change on GitHub"},
 fr:{eyebrow:"CENTRE DES MISES À JOUR",title:"Nouveautés",desc:"Améliorations et avancées de NEXUS CONTROL et NEXUS BOT au même endroit.",all:"Tout",control:"NEXUS CONTROL",bot:"NEXUS BOT",published:"Publié",progress:"En cours",recorded:"Enregistré sur GitHub",empty:"Aucune nouveauté dans cette catégorie.",controlTag:"Panneau web",botTag:"Bot Discord",automatic:"Mises à jour automatiques depuis GitHub.",controlPrivate:"L’accès automatique à NEXUS CONTROL nécessite encore une autorisation, car le dépôt est privé.",feedError:"GitHub est inaccessible. Les mises à jour enregistrées sont affichées.",commit:"Voir le changement sur GitHub"},
 de:{eyebrow:"UPDATE-CENTER",title:"Neuigkeiten",desc:"Verbesserungen und Fortschritte von NEXUS CONTROL und NEXUS BOT an einem Ort.",all:"Alle",control:"NEXUS CONTROL",bot:"NEXUS BOT",published:"Veröffentlicht",progress:"In Arbeit",recorded:"Auf GitHub registriert",empty:"Keine Neuigkeiten in dieser Kategorie.",controlTag:"Webpanel",botTag:"Discord-Bot",automatic:"Automatische Aktualisierungen von GitHub.",controlPrivate:"Der automatische Zugriff auf NEXUS CONTROL benötigt noch eine Freigabe, da das Repository privat ist.",feedError:"GitHub ist nicht erreichbar. Gespeicherte Updates werden angezeigt.",commit:"Änderung auf GitHub ansehen"},
 it:{eyebrow:"CENTRO AGGIORNAMENTI",title:"Novità",desc:"Miglioramenti e progressi di NEXUS CONTROL e NEXUS BOT in un unico posto.",all:"Tutte",control:"NEXUS CONTROL",bot:"NEXUS BOT",published:"Pubblicato",progress:"In sviluppo",recorded:"Registrato su GitHub",empty:"Nessuna novità in questa categoria.",controlTag:"Pannello web",botTag:"Bot Discord",automatic:"Aggiornamenti automatici da GitHub.",controlPrivate:"L’accesso automatico a NEXUS CONTROL richiede ancora l’autorizzazione perché il repository è privato.",feedError:"GitHub non è raggiungibile. Sono mostrate le novità salvate.",commit:"Vedi la modifica su GitHub"},
 pt:{eyebrow:"CENTRO DE ATUALIZAÇÕES",title:"Novidades",desc:"Melhorias e avanços do NEXUS CONTROL e do NEXUS BOT num só lugar.",all:"Todas",control:"NEXUS CONTROL",bot:"NEXUS BOT",published:"Publicado",progress:"Em desenvolvimento",recorded:"Registado no GitHub",empty:"Não há novidades nesta categoria.",controlTag:"Painel web",botTag:"Bot Discord",automatic:"Atualizações automáticas do GitHub.",controlPrivate:"O acesso automático ao NEXUS CONTROL ainda precisa de autorização porque o repositório é privado.",feedError:"Não foi possível contactar o GitHub. São apresentadas as novidades guardadas.",commit:"Ver alteração no GitHub"}
};

function localized(value: NewsItem["title"], language: string) {
  return typeof value === "string" ? value : value[language] ?? value.es;
}

export default function NewsPage({language}:{language:string}) {
  const [filter,setFilter] = useState<"all"|NewsProject>("all");
  const [feed,setFeed] = useState<FeedResponse | null>(null);
  const [feedError,setFeedError] = useState(false);
  const c=copy[language] ?? copy.es;

  useEffect(() => {
    let active = true;
    fetch("/api/public/updates", { cache: "no-store" })
      .then(response => { if (!response.ok) throw new Error("Updates unavailable"); return response.json(); })
      .then((data: FeedResponse) => { if (active) setFeed(data); })
      .catch(() => { if (active) setFeedError(true); });
    return () => { active = false; };
  }, []);

  const automaticItems = feed?.items ?? [];
  const visible=useMemo(()=>{
    const combined = [...automaticItems, ...manualItems.filter(item => !automaticItems.some(auto => auto.id === item.id))];
    return combined.filter(item=>filter==="all"||item.project===filter);
  },[filter,automaticItems]);
  const controlUnavailable = feed?.sources?.some(source => source.project==="control" && !source.available);

  return <div className="news-page">
    <div className="page-heading"><div><div className="eyebrow">{c.eyebrow}</div><h1>{c.title}</h1><p>{c.desc}</p></div></div>
    <div className="news-toolbar" role="group" aria-label={c.title}>
      <span className="news-filter-label"><Filter size={15}/>{c.all}</span>
      <div className="news-filter-buttons">
        {(["all","control","bot"] as const).map(key=><button key={key} className={filter===key?"active":""} onClick={()=>setFilter(key)}>{key==="all"?c.all:key==="control"?c.control:c.bot}</button>)}
      </div>
    </div>
    <div className="news-feed-note" role="status"><GitCommit size={15}/>{c.automatic}</div>
    {controlUnavailable&&<div className="news-feed-note" role="status">{c.controlPrivate}</div>}
    {feedError&&<div className="news-feed-note" role="status">{c.feedError}</div>}
    <div className="news-list">
      {visible.map(item=><article className="content-card news-card" key={item.id}>
        <div className="news-card-top">
          <span className={`news-project-tag ${item.project}`}>{item.project==="control"?<Monitor size={13}/>:<Bot size={13}/>} {item.project==="control"?c.controlTag:c.botTag}</span>
          <span className={`news-status ${item.status}`}>{item.status==="published"?<CheckCircle2 size={13}/>:item.status==="recorded"?<GitCommit size={13}/>:<Clock3 size={13}/>} {item.status==="published"?c.published:item.status==="recorded"?c.recorded:c.progress}</span>
        </div>
        <h2>{localized(item.title,language)}</h2>
        <p>{item.status==="recorded"?item.description:localized(item.description,language)}</p>
        <div className="news-card-footer"><span><Newspaper size={13}/>{item.date?new Date(item.date).toLocaleDateString(language==="es"?"es-ES":language):"—"}</span><span>{item.project==="control"?"NEXUS CONTROL":"NEXUS BOT"}</span></div>
        {item.url&&<a className="news-commit-link" href={item.url} target="_blank" rel="noreferrer">{c.commit}</a>}
      </article>)}
      {!visible.length&&<div className="content-card news-empty"><Wrench size={24}/><b>{c.empty}</b></div>}
    </div>
  </div>;
}
