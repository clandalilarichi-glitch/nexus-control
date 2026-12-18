import { useEffect, useState } from "react";
import type { NexusLanguage } from "./data/moduleTranslations";

type Role = { id: string; name: string; position: number };
type Props = { guildId: string; value: string[]; onChange: (value: string[]) => void; language: NexusLanguage; disabled?: boolean };
const text: Record<string, { loading: string; empty: string; hint: string; error: string }> = {
  es: { loading: "Cargando roles…", empty: "No hay roles disponibles. Comprueba que NEXUS BOT esté conectado y sincronizado.", hint: "Puedes seleccionar varios roles.", error: "No se pudieron cargar los roles." },
  en: { loading: "Loading roles…", empty: "No roles available. Check that NEXUS BOT is online and synced.", hint: "You can select multiple roles.", error: "Could not load roles." },
  fr: { loading: "Chargement des rôles…", empty: "Aucun rôle disponible. Vérifiez que NEXUS BOT est connecté et synchronisé.", hint: "Vous pouvez sélectionner plusieurs rôles.", error: "Impossible de charger les rôles." },
  de: { loading: "Rollen werden geladen…", empty: "Keine Rollen verfügbar. Prüfe, ob NEXUS BOT verbunden und synchronisiert ist.", hint: "Du kannst mehrere Rollen auswählen.", error: "Rollen konnten nicht geladen werden." },
  it: { loading: "Caricamento ruoli…", empty: "Nessun ruolo disponibile. Verifica che NEXUS BOT sia connesso e sincronizzato.", hint: "Puoi selezionare più ruoli.", error: "Impossibile caricare i ruoli." },
  pt: { loading: "A carregar cargos…", empty: "Não há cargos disponíveis. Verifica se o NEXUS BOT está ligado e sincronizado.", hint: "Podes selecionar vários cargos.", error: "Não foi possível carregar os cargos." }
};

export default function DiscordRoleSelect({ guildId, value, onChange, language, disabled = false }: Props) {
  const t = text[language] || text.es;
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!guildId) { setRoles([]); return; }
    let active = true;
    setLoading(true);
    setError("");
    fetch("/api/discord/guilds/" + guildId + "/roles", { credentials: "same-origin", cache: "no-store" })
      .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || t.error);
        return Array.isArray(data.roles) ? data.roles as Role[] : [];
      })
      .then(items => { if (active) setRoles(items); })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : t.error); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [guildId, language]);
  const selectedMissing = value.filter(id => !roles.some(role => role.id === id));
  return (
    <>
      <select className="community-input" multiple size={Math.min(7, Math.max(4, roles.length))} value={value} disabled={disabled || loading}
        onChange={event => onChange(Array.from(event.currentTarget.selectedOptions, option => option.value))}>
        {selectedMissing.map(id => <option key={id} value={id}>{id} · Rol guardado</option>)}
        {roles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}
      </select>
      <span className="field-hint">{loading ? t.loading : error || (roles.length ? t.hint : t.empty)}</span>
    </>
  );
}
