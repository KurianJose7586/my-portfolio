// Kurian's public GitHub activity: the contributions graph (for the widget) and live notes for KurianGPT.
import { siteConfig } from "./data";

const user = siteConfig.github.split("/").pop();

// The last 5 calendar weeks of contributions, oldest first, or null if GitHub's markup changed.
// ponytail: scrapes the public contributions page (no token). If GitHub changes its markup
// this returns null; switch to the GraphQL contributionsCollection API then.
export async function contributionDays() {
  const res = await fetch(`https://github.com/users/${user}/contributions`, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) return null;
  const html = await res.text();

  // Exact counts live in tooltips keyed by cell id: "18 contributions on …" / "No contributions on …"
  const counts = new Map<string, number>();
  for (const [, id, n] of html.matchAll(/for="contribution-day-component-([\d-]+)"[^>]*>(No|\d+) contribution/g)) {
    counts.set(id, n === "No" ? 0 : Number(n));
  }

  // Cell ids are "<weekday>-<week>"
  const cells = [...html.matchAll(/data-date="([\d-]+)" id="contribution-day-component-((\d)-(\d+))"/g)];
  const lastWeek = Math.max(...cells.map((m) => Number(m[4])));
  const days = cells
    .filter((m) => Number(m[4]) > lastWeek - 5)
    .map(([, date, id]) => ({ date, count: counts.get(id) ?? 0 }))
    .sort((a, b) => a.date.localeCompare(b.date));
  return days.length ? days : null;
}

type Repo = { name: string; full_name: string; description: string | null; language: string | null; pushed_at: string; html_url: string; fork: boolean };
type Commit = { commit: { message: string; author: { date: string } } };

async function api<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
    },
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${path}`);
  return res.json();
}

// What KurianGPT knows about right now: repos by last push, the latest commits on the three newest,
// and this month's contributions. JSON text for the prompt, or "unavailable".
// ponytail: an in-memory cache per server instance and no token (60 GitHub API calls an hour per IP,
// this spends 4 every 15 minutes). Set GITHUB_TOKEN in Vercel if it starts coming back unavailable.
const FRESH_MS = 15 * 60_000;
let cached: { at: number; text: string } | undefined;

export async function githubActivity() {
  if (cached && Date.now() - cached.at < FRESH_MS) return cached.text;
  try {
    const [repos, days] = await Promise.all([
      api<Repo[]>(`/users/${user}/repos?sort=pushed&per_page=8`).then((r) => r.filter((x) => !x.fork)),
      contributionDays().catch(() => null),
    ]);
    const newest = repos.slice(0, 3);
    const commits = await Promise.all(newest.map((r) => api<Commit[]>(`/repos/${r.full_name}/commits?per_page=4`).catch(() => [])));
    const text = JSON.stringify({
      checkedOn: new Date().toISOString().slice(0, 10),
      contributionsLast5Weeks: days?.reduce((n, d) => n + d.count, 0),
      reposByLastPush: repos.map((r) => ({ name: r.name, description: r.description, language: r.language, lastPush: r.pushed_at.slice(0, 10), url: r.html_url })),
      latestCommits: Object.fromEntries(
        newest.map((r, i) => [r.name, commits[i].map((c) => ({ date: c.commit.author.date.slice(0, 10), message: c.commit.message.split("\n")[0].slice(0, 120) }))]),
      ),
    });
    cached = { at: Date.now(), text };
  } catch (err) {
    console.warn("GitHub activity unavailable:", err);
    cached = { at: Date.now() - FRESH_MS + 60_000, text: "unavailable" }; // try again in a minute
  }
  return cached.text;
}
