import { getSession, json } from "../../_lib/auth.js";

const OWNER = "clandalilarichi-glitch";
const REPOSITORIES = [
  { key: "control", name: "NEXUS CONTROL", repo: "nexus-control" },
  { key: "bot", name: "NEXUS BOT", repo: "nexus-bot" }
];

export async function onRequestGet({ request, env }) {
  const session = await getSession(request, env);
  if (!session) return json({ error: "unauthorized" }, 401);

  const token = env.GITHUB_READ_TOKEN;
  const results = await Promise.all(REPOSITORIES.map(async (project) => {
    const headers = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "NEXUS-CONTROL-Updates"
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    try {
      const response = await fetch(
        `https://api.github.com/repos/${OWNER}/${project.repo}/commits?sha=main&per_page=12`,
        { headers, cf: { cacheTtl: 120, cacheEverything: true } }
      );

      if (!response.ok) {
        return {
          project: project.key,
          available: false,
          reason: response.status === 404 ? "private_or_not_found" : `github_${response.status}`,
          items: []
        };
      }

      const commits = await response.json();
      return {
        project: project.key,
        available: true,
        items: commits.map((commit) => ({
          id: `${project.key}-${commit.sha}`,
          project: project.key,
          status: "recorded",
          date: commit.commit?.author?.date || commit.commit?.committer?.date || null,
          title: (commit.commit?.message || "Actualización sin descripción").split("\n")[0].slice(0, 180),
          description: commit.commit?.message || "Cambio registrado en la rama principal.",
          sha: commit.sha,
          url: commit.html_url
        }))
      };
    } catch {
      return { project: project.key, available: false, reason: "connection_error", items: [] };
    }
  }));

  const items = results.flatMap((result) => result.items)
    .sort((a, b) => Date.parse(b.date || 0) - Date.parse(a.date || 0));

  return json({
    items,
    sources: results.map(({ project, available, reason }) => ({ project, available, reason })),
    updatedAt: new Date().toISOString()
  }, 200, { "Cache-Control": "private, no-store" });
}
