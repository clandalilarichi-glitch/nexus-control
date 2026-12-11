import { useState } from "react";
import { Users, UserRoundPlus, DoorOpen, Megaphone, Activity } from "lucide-react";
import AnnouncementSettings from "./AnnouncementSettings.jsx";
import MemberMessageSettings from "./MemberMessageSettings.jsx";
import PresentationSettings from "./PresentationSettings.jsx";
import ParticipationSettings from "./ParticipationSettings.jsx";

const COPY = {
  es: { title: "Comunidad", intro: "Gestiona bienvenidas, despedidas, presentaciones, anuncios y participación de tu comunidad.", welcome: "Bienvenidas", goodbye: "Despedidas", presentations: "Presentaciones", announcements: "Anuncios", participation: "Participación" },
  en: { title: "Community", intro: "Manage welcome messages, goodbyes, introductions, announcements and participation.", welcome: "Welcome", goodbye: "Goodbye", presentations: "Introductions", announcements: "Announcements", participation: "Participation" },
  fr: { title: "Communauté", intro: "Gérez les accueils, départs, présentations, annonces et la participation de votre communauté.", welcome: "Bienvenue", goodbye: "Départs", presentations: "Présentations", announcements: "Annonces", participation: "Participation" },
  de: { title: "Community", intro: "Verwalte Begrüßungen, Abschiede, Vorstellungen, Ankündigungen und die Teilnahme deiner Community.", welcome: "Willkommen", goodbye: "Abschied", presentations: "Vorstellungen", announcements: "Ankündigungen", participation: "Teilnahme" },
  it: { title: "Community", intro: "Gestisci benvenuti, saluti, presentazioni, annunci e partecipazione della tua community.", welcome: "Benvenuto", goodbye: "Uscita", presentations: "Presentazioni", announcements: "Annunci", participation: "Partecipazione" },
  pt: { title: "Comunidade", intro: "Gere boas-vindas, despedidas, apresentações, anúncios e participação da tua comunidade.", welcome: "Boas-vindas", goodbye: "Despedidas", presentations: "Apresentações", announcements: "Anúncios", participation: "Participação" }
};

export default function CommunitySettings({ guild, language = "es" }) {
  const [activeTab, setActiveTab] = useState("welcome");
  const copy = COPY[language] || COPY.es;

  const tabStyle = (selected) => ({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    minHeight: 44,
    padding: "11px 17px",
    borderRadius: 10,
    border: selected ? "1px solid rgba(104,157,255,.55)" : "1px solid rgba(137,151,184,.2)",
    background: selected ? "linear-gradient(110deg, rgba(36,107,214,.32), rgba(89,70,184,.28))" : "rgba(17,22,38,.72)",
    color: selected ? "#f5f7ff" : "#aab5ce",
    fontWeight: 700,
    cursor: "pointer"
  });

  return (
    <div style={{ width: "100%" }}>
      <div className="welcome" style={{ marginBottom: 20 }}>
        <div>
          <span className="eyebrow"><Users size={14} /> NEXUS CONTROL · FREE</span>
          <h1>{copy.title}</h1>
          <p>{copy.intro}</p>
        </div>
        <div className="status-pill"><i />{guild?.name || "—"}</div>
      </div>

      <div role="tablist" aria-label={copy.title} style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
        <button type="button" role="tab" aria-selected={activeTab === "welcome"} onClick={() => setActiveTab("welcome")} style={tabStyle(activeTab === "welcome")}>
          <UserRoundPlus size={16} /> {copy.welcome}
        </button>
        <button type="button" role="tab" aria-selected={activeTab === "goodbye"} onClick={() => setActiveTab("goodbye")} style={tabStyle(activeTab === "goodbye")}>
          <DoorOpen size={16} /> {copy.goodbye}
        </button>
        <button type="button" role="tab" aria-selected={activeTab === "presentations"} onClick={() => setActiveTab("presentations")} style={tabStyle(activeTab === "presentations")}>
          <Users size={16} /> {copy.presentations}
        </button>
        <button type="button" role="tab" aria-selected={activeTab === "announcements"} onClick={() => setActiveTab("announcements")} style={tabStyle(activeTab === "announcements")}>
          <Megaphone size={16} /> {copy.announcements}
        </button>
        <button type="button" role="tab" aria-selected={activeTab === "participation"} onClick={() => setActiveTab("participation")} style={tabStyle(activeTab === "participation")}>
          <Activity size={16} /> {copy.participation}
        </button>
      </div>

      <div role="tabpanel">
        {activeTab === "presentations" ? <PresentationSettings guild={guild} language={language} /> : activeTab === "announcements" ? <AnnouncementSettings guild={guild} language={language} /> : activeTab === "participation" ? <ParticipationSettings guild={guild} language={language} /> : <MemberMessageSettings kind={activeTab} guild={guild} language={language} embedded />}
      </div>
    </div>
  );
}
