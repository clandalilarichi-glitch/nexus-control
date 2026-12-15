import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

type Channel = { id: string; name: string; type: number; position: number };
type Props = {
  guildId: string;
  value: string;
  onChange: (value: string) => void;
  language: NexusLanguage;
  className?: string;
  disabled?: boolean;
  includeAnnouncements?: boolean;
  allowedTypes?: number[];
};

const channelRequests = new Map<string, { expiresAt: number; promise: Promise<Channel[]> }>();

async function loadGuildChannels(guildId: string): Promise<Channel[]> {
  const cached = channelRequests.get(guildId);
  if (cached && cached.expiresAt > Date.now()) return cached.promise;
  const promise = fetch("/api/discord/guilds/" + guildId + "/channels", { credentials: "same-origin", cache: "no-store" })
    .then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "No se pudieron cargar los canales.");
      return Array.isArray(data.channels) ? data.channels as Channel[] : [];
    });
  channelRequests.set(guildId, { expiresAt: Date.now() + 30000, promise });
  try {
    return await promise;
  } catch (error) {
    channelRequests.delete(guildId);
    throw error;
  }
}

const words: Record<string, { loading: string; choose: string; empty: string; error: string; unavailable: string }> = {
  es: { loading: "Cargando canales…", choose: "Selecciona un canal", empty: "No hay canales disponibles. Comprueba que NEXUS BOT esté conectado y sincronizado.", error: "No se pudieron cargar los canales.", unavailable: "Canal guardado (no disponible actualmente)" },
  en: { loading: "Loading channels…", choose: "Select a channel", empty: "No channels available. Check that NEXUS BOT is online and synced.", error: "Could not load channels.", unavailable: "Saved channel (currently unavailable)" },
  fr: { loading: "Chargement des salons…", choose: "Sélectionner un salon", empty: "Aucun salon disponible. Vérifiez que NEXUS BOT est connecté et synchronisé.", error: "Impossible de charger les salons.", unavailable: "Salon enregistré (actuellement indisponible)" },
  de: { loading: "Kanäle werden geladen…", choose: "Kanal auswählen", empty: "Keine Kanäle verfügbar. Prüfe, ob NEXUS BOT verbunden und synchronisiert ist.", error: "Kanäle konnten nicht geladen werden.", unavailable: "Gespeicherter Kanal (derzeit nicht verfügbar)" },
  it: { loading: "Caricamento canali…", choose: "Seleziona un canale", empty: "Nessun canale disponibile. Verifica che NEXUS BOT sia connesso e sincronizzato.", error: "Impossibile caricare i canali.", unavailable: "Canale salvato (attualmente non disponibile)" },
  pt: { loading: "A carregar canais…", choose: "Seleciona um canal", empty: "Não há canais disponíveis. Verifica se o NEXUS BOT está ligado e sincronizado.", error: "Não foi possível carregar os canais.", unavailable: "Canal guardado (indisponível atualmente)" }
};

export default function DiscordChannelSelect({ guildId, value, onChange, language, className = "community-input", disabled = false, includeAnnouncements = true, allowedTypes }: Props) {
  const t = words[language] || words.es;
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!guildId) { setChannels([]); return; }
    let active = true;
    setLoading(true);
    setError("");
    loadGuildChannels(guildId)
      .then((items) => { if (active) setChannels(items); })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : t.error); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId, includeAnnouncements, language]);

  const visibleChannels = channels.filter(channel => allowedTypes ? allowedTypes.includes(channel.type) : (includeAnnouncements || channel.type === 0));
  const selectedMissing = value && !visibleChannels.some((channel) => channel.id === value);
  return (
    <>
      <select className={className} value={value} disabled={disabled || loading} onChange={(event) => onChange(event.target.value)}>
        <option value="">{loading ? t.loading : t.choose}</option>
        {selectedMissing && <option value={value}># {value} · {t.unavailable}</option>}
        {visibleChannels.map((channel) => <option key={channel.id} value={channel.id}>{channel.type === 4 ? "▰ " : "# "}{channel.name}</option>)}
      </select>
      {error && <span className="field-hint">{error}</span>}
      {!loading && !error && visibleChannels.length === 0 && <span className="field-hint">{t.empty}</span>}
    </>
  );
}
