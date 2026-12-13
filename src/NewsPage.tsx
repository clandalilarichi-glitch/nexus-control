import { useEffect, useState } from "react";
import { Bot, CheckCircle2, ExternalLink, Filter, Monitor, Newspaper, Wrench } from "lucide-react";

type NewsProject = "control" | "bot";
type NewsItem = {
  id: string;
  project: NewsProject;
  status: "recorded";
  date: string | null;
  title: string;
  description: string;
  url?: string;
};
type UpdatesResponse = { items?: NewsItem[]; sources?: { project: NewsProject; available: boolean }[] };

const copy: Record<string, Record<string,string>> = {
 es:{eyebrow:"CENTRO DE ACTUALIZACIONES",title:"Novedades",desc:"Mejoras y avances de NEXUS CONTROL y NEXUS BOT, en un solo lugar.",all:"Todos",control:"NEXUS CONTROL",bot:"NEXUS BOT",published:"Registrado en GitHub",empty:"Todavía no hay novedades en esta categoría.",controlTag:"Panel web",botTag:"Bot de Discord",loading:"Cargando novedades…",error:"No se pudieron cargar las novedades. Inténtalo de nuevo.",retry:"Reintentar",sourceWarning:"No se han podido consultar todos los repositorios.",open:"Ver cambio en GitHub"},
 en:{eyebrow:"UPDATE CENTER",title:"What's new",desc:"Improvements and progress from NEXUS CONTROL and NEXUS BOT in one place.",all:"All",control:"NEXUS CONTROL",bot:"NEXUS BOT",published:"Recorded on GitHub",empty:"There are no updates in this category yet.",controlTag:"Web panel",botTag:"Discord bot",loading:"Loading updates…",error:"Updates could not be loaded. Try again.",retry:"Retry",sourceWarning:"Not all repositories could be reached.",open:"View change on GitHub"},
 fr:{eyebrow:"CENTRE DES MISES À JOUR",title:"Nouveautés",desc:"Améliorations et avancées de NEXUS CONTROL et NEXUS BOT au même endroit.",all:"Tout",control:"NEXUS CONTROL",bot:"NEXUS BOT",published:"Enregistré sur GitHub",empty:"Aucune nouveauté pour le moment.",controlTag:"Panneau web",botTag:"Bot Discord",loading:"Chargement…",error:"Impossible de charger les nouveautés.",retry:"Réessayer",sourceWarning:"Tous les dépôts n'ont pas pu être consultés.",open:"Voir sur GitHub"},
 de:{eyebrow:"UPDATE-CENTER",title:"Neuigkeiten",desc:"Verbesserungen und Fortschritte von NEXUS CONTROL und NEXUS BOT an einem Ort.",all:"Alle",control:"NEXUS CONTROL",bot:"NEXUS BOT",published:"Auf GitHub erfasst",empty:"Noch keine Neuigkeiten in dieser Kategorie.",controlTag:"Webpanel",botTag:"Discord-Bot",loading:"Updates werden geladen…",error:"Updates konnten nicht geladen werden.",retry:"Erneut versuchen",sourceWarning:"Nicht alle Repositorys konnten abgerufen werden.",open:"Auf GitHub ansehen"},
 it:{eyebrow:"CENTRO AGGIORNAMENTI",title:"Novità",desc:"Miglioramenti e progressi di NEXUS CONTROL e NEXUS BOT in un unico posto.",all:"Tutte",control:"NEXUS CONTROL",bot:"NEXUS BOT",published:"Registrato su GitHub",empty:"Nessuna novità in questa categoria.",controlTag:"Pannello web",botTag:"Bot Discord",loading:"Caricamento…",error:"Impossibile caricare le novità.",retry:"Riprova",sourceWarning:"Non è stato possibile consultare tutti i repository.",open:"Visualizza su GitHub"},
 pt:{eyebrow:"CENTRO DE ATUALIZAÇÕES",title:"Novidades",desc:"Melhorias e avanços do NEXUS CONTROL e do NEXUS BOT num só lugar.",all:"Todas",control:"NEXUS CONTROL",bot:"NEXUS BOT",published:"Registado no GitHub",empty:"Ainda não há novidades nesta categoria.",controlTag:"Painel web",botTag:"Bot Discord",loading:"A carregar novidades…",error:"Não foi possível carregar as novidades.",retry:"Tentar novamente",sourceWarning:"Não foi possível consultar todos os repositórios.",open:"Ver alteração no GitHub"}
};

export default function NewsPage({language}:{language:string}) {
  const [filter,setFilter] = useState<"all"|NewsProject>("all");
  const [items,setItems] = useState<NewsItem[]>([]);
  const [loading,setLoading] = useState(true);
  const [failed,setFailed] = useState(false);
  const [partial,setPartial] = useState(false);
  const c=copy[language] ?? copy.es;

  const loadUpdates = () => {
    setLoading(true);
    setFailed(false);
    fetch("/api/public/updates", { credentials:"same-origin", cache:"no-store" })
      .then(async response => {
        if (!response.ok) throw new Error("updates_unavailable");
        return await response.json() as UpdatesResponse;
      })
      .then(data => {
        setItems(Array.isArray(data.items) ? data.items : []);
        setPartial(Array.isArray(data.sources) && data.sources.some(source => !source.available));
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadUpdates(); }, []);

  const visible=items.filter(item=>filter==="all"||item.project===filter);

  return <div className="news-page">
    <div className="page-heading"><div><div className="eyebrow">{c.eyebrow}</div><h1>{c.title}</h1><p>{c.desc}</p></div></div>
    <div className="news-toolbar" role="group" aria-label={c.title}>
      <span className="news-filter-label"><Filter size={15}/>{c.all}</span>
      <div className="news-filter-buttons">
        {(["all","control","bot"] as const).map(key=><button key={key} className={filter===key?"active":""} onClick={()=>setFilter(key)}>{key==="all"?c.all:key==="control"?c.control:c.bot}</button>)}
      </div>
    </div>
    {partial&&<p className="news-source-warning">{c.sourceWarning}</p>}
    {loading&&<div className="content-card news-empty">{c.loading}</div>}
    {failed&&!loading&&<div className="content-card news-empty"><Wrench size={24}/><b>{c.error}</b><button onClick={loadUpdates}>{c.retry}</button></div>}
    {!loading&&!failed&&<div className="news-list">
      {visible.map(item=><article className="content-card news-card" key={item.id}>
        <div className="news-card-top">
          <span className={`news-project-tag ${item.project}`}>{item.project==="control"?<Monitor size={13}/>:<Bot size={13}/>} {item.project==="control"?c.controlTag:c.botTag}</span>
          <span className="news-status published"><CheckCircle2 size={13}/> {c.published}</span>
        </div>
        <h2>{item.title}</h2>
        <p>{item.description}</p>
        <div className="news-card-footer"><span><Newspaper size={13}/>{item.date?new Date(item.date).toLocaleDateString(language==="es"?"es-ES":language):"—"}</span><span>{item.project==="control"?"NEXUS CONTROL":"NEXUS BOT"}</span></div>
        {item.url&&<a className="news-commit-link" href={item.url} target="_blank" rel="noreferrer">{c.open} <ExternalLink size={13}/></a>}
      </article>)}
      {!visible.length&&<div className="content-card news-empty"><Wrench size={24}/><b>{c.empty}</b></div>}
    </div>}
  </div>;
}
