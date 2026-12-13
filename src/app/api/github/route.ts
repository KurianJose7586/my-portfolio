import { contributionDays } from "@/lib/github";

export const revalidate = 3600;

// GET /api/github: the last 5 calendar weeks of contributions, oldest first.
export async function GET() {
  const days = await contributionDays().catch(() => null);
  if (!days) return Response.json({ error: "GitHub unavailable" }, { status: 502 });

  // Levels 1-4 by quartile of this month's active days. GitHub's data-level buckets
  // against the whole year, which flattens a single month into one shade.
  const active = days.map((d) => d.count).filter(Boolean).sort((a, b) => a - b);
  const quartiles = [0.25, 0.5, 0.75].map((q) => active[Math.floor(q * active.length)]);
  return Response.json({
    days: days.map((d) => ({ ...d, level: d.count && 1 + quartiles.filter((t) => d.count > t).length })),
  });
}
