import { useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";
import { ShieldCheck, AlertTriangle, Gavel, ListChecks, History, ScrollText, MessageSquareWarning, UsersRound, LockKeyhole } from "lucide-react";

type Props = { guildId: string; language: NexusLanguage };
type Section = { id: string; title: string; description: string; free: string[]; premium: string[]; icon: typeof ShieldCheck };

const copy: Record<string, { eyebrow: string; title: string; description: string; select: string; noServer: string; free: string; premium: string; pending: string; sections: Section[] }> = {
  es: { eyebrow: "SEGURIDAD DEL SERVIDOR", title: "Moderación y seguridad", description: "Configura las herramientas de moderación y protección de cada servidor.", select: "Selecciona un servidor para configurar Moderación y seguridad.", noServer: "Selecciona un servidor desde el menú lateral.", free: "FREE", premium: "PREMIUM", pending: "Configuración y conexión con NEXUS BOT: siguiente fase", sections: [
    { id:"general", title:"Moderación general", description:"Control principal del módulo y del equipo de moderación.", icon:ShieldCheck, free:["Activar o desactivar el módulo","Configuración general","Permisos básicos del equipo","Activar o desactivar funciones","Seleccionar el canal general de registros"], premium:["Permisos avanzados por función","Configuraciones detalladas","Automatizaciones avanzadas"] },
    { id:"warnings", title:"Avisos", description:"Gestiona advertencias y consulta los avisos de cada miembro.", icon:AlertTriangle, free:["Emitir avisos con motivo","Consultar y retirar avisos","Registrar al moderador responsable","Notificar al miembro por mensaje privado"], premium:["Límites personalizados de avisos","Avisos automáticos","Estadísticas avanzadas"] },
    { id:"sanctions", title:"Sanciones", description:"Administra las medidas disciplinarias de los miembros.", icon:Gavel, free:["Timeout","Expulsiones (Kick)","Baneos permanentes","Retirar baneos (Unban)","Motivos y notificaciones privadas"], premium:["Baneos temporales programados","Programación de sanciones","Plantillas personalizadas","Gestión avanzada de sanciones activas"] },
    { id:"progressive", title:"Sanciones progresivas", description:"Define consecuencias según el número de avisos acumulados.", icon:ListChecks, free:["Tres niveles predefinidos","Consultar el contador de avisos"], premium:["Niveles ilimitados y personalizados","Duraciones configurables","Reiniciar o conservar el contador","Exclusiones avanzadas por roles"] },
    { id:"history", title:"Historial", description:"Consulta el historial disciplinario de cada miembro.", icon:History, free:["Historial individual","Avisos y sanciones","Fechas, motivos y moderadores responsables"], premium:["Filtros avanzados","Búsquedas personalizadas","Historial detallado de modificaciones","Estadísticas por miembro"] },
    { id:"logs", title:"Registros", description:"Controla los eventos y las acciones del servidor.", icon:ScrollText, free:["Avisos, expulsiones, baneos y Timeouts","Entradas y salidas de miembros","Un canal configurable"], premium:["Canales independientes por categoría","Mensajes editados y eliminados","Cambios de roles y permisos","Acciones automáticas de seguridad"] },
    { id:"antispam", title:"Anti-spam", description:"Detecta y reduce el spam de mensajes y menciones.", icon:MessageSquareWarning, free:["Mensajes repetidos","Exceso de mensajes","Menciones masivas","Eliminar mensajes y emitir avisos automáticos"], premium:["Detección avanzada de enlaces sospechosos","Exceso de emojis y caracteres","Límites personalizados","Excepciones por roles y canales","Sanciones automáticas configurables"] },
    { id:"antiraid", title:"Anti-raid", description:"Protege el servidor frente a oleadas de incorporaciones.", icon:UsersRound, free:["Detección de entradas masivas","Límite básico de incorporaciones","Alertas al equipo de moderación"], premium:["Niveles avanzados de protección","Verificaciones adicionales","Bloqueo temporal de nuevas incorporaciones","Exclusiones personalizadas","Medidas automáticas configurables"] }
  ] },
  en: { eyebrow:"SERVER SECURITY", title:"Moderation & Security", description:"Configure moderation and protection tools for each server.", select:"Select a server to configure Moderation & Security.", noServer:"Select a server from the sidebar.", free:"FREE", premium:"PREMIUM", pending:"Configuration and NEXUS BOT connection: next phase", sections:[] },
  fr: { eyebrow:"SÉCURITÉ DU SERVEUR", title:"Modération et sécurité", description:"Configurez les outils de modération et de protection de chaque serveur.", select:"Sélectionnez un serveur pour configurer la modération et la sécurité.", noServer:"Sélectionnez un serveur dans la barre latérale.", free:"FREE", premium:"PREMIUM", pending:"Configuration et connexion à NEXUS BOT : prochaine étape", sections:[] },
  de: { eyebrow:"SERVERSICHERHEIT", title:"Moderation und Sicherheit", description:"Konfiguriere Moderations- und Schutztools für jeden Server.", select:"Wähle einen Server, um Moderation und Sicherheit einzurichten.", noServer:"Wähle einen Server in der Seitenleiste.", free:"FREE", premium:"PREMIUM", pending:"Konfiguration und NEXUS-BOT-Verbindung: nächste Phase", sections:[] },
  it: { eyebrow:"SICUREZZA DEL SERVER", title:"Moderazione e sicurezza", description:"Configura gli strumenti di moderazione e protezione per ogni server.", select:"Seleziona un server per configurare Moderazione e sicurezza.", noServer:"Seleziona un server dalla barra laterale.", free:"FREE", premium:"PREMIUM", pending:"Configurazione e connessione a NEXUS BOT: fase successiva", sections:[] },
  pt: { eyebrow:"SEGURANÇA DO SERVIDOR", title:"Moderação e segurança", description:"Configura as ferramentas de moderação e proteção de cada servidor.", select:"Seleciona um servidor para configurar a Moderação e segurança.", noServer:"Seleciona um servidor no menu lateral.", free:"FREE", premium:"PREMIUM", pending:"Configuração e ligação ao NEXUS BOT: próxima fase", sections:[] }
};

export default function ModerationPage({ guildId, language }: Props) {
  const [active, setActive] = useState("general");
  const es = copy.es;
  const t = copy[language] || copy.es;
  const sections = es.sections;
  const activeSection = sections.find((section) => section.id === active) || sections[0];
  return <div className="moderation-page">
    <header className="page-heading"><div className="eyebrow">{t.eyebrow}</div><h1>{t.title}</h1><p>{t.description}</p></header>
    {!guildId ? <section className="content-card moderation-select-prompt"><ShieldCheck size={24}/><b>{t.select}</b><span>{t.noServer}</span></section> : <>
      <div className="moderation-workspace">
        <nav className="moderation-section-nav" aria-label="Moderation sections">
          {sections.map((section) => { const Icon = section.icon; return <button key={section.id} className={active === section.id ? "moderation-section-tab active" : "moderation-section-tab"} onClick={() => setActive(section.id)}><Icon size={17}/><span>{section.title}</span></button>; })}
        </nav>
        <section className="content-card moderation-section-content">
          <div className="moderation-section-heading"><div><span className="eyebrow">NEXUS BOT · {String(sections.findIndex((section) => section.id === active) + 1).padStart(2,"0")} / 08</span><h2>{activeSection.title}</h2><p>{activeSection.description}</p></div><ShieldCheck size={23}/></div>
          <div className="moderation-plan-columns">
            <div className="moderation-plan free"><div className="moderation-plan-title"><span>{t.free}</span></div><ul>{activeSection.free.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <div className="moderation-plan premium"><div className="moderation-plan-title"><span>{t.premium}</span><LockKeyhole size={14}/></div><ul>{activeSection.premium.map((item) => <li key={item}>{item}</li>)}</ul></div>
          </div>
          <div className="moderation-phase-note"><LockKeyhole size={14}/><span>{t.pending}</span></div>
        </section>
      </div>
      <div className="moderation-mobile-section-list">{sections.map((section) => { const Icon = section.icon; return <button key={section.id} className={active === section.id ? "moderation-mobile-section active" : "moderation-mobile-section"} onClick={() => setActive(section.id)}><Icon size={17}/>{section.title}</button>; })}</div>
    </>}
  </div>;
}
