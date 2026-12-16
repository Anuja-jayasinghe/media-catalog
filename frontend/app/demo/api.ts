// In-browser stand-in for the original catalog API. It answers the same paths the interface calls, using
// the fictional catalog in ./data and localStorage for the demo library. No network request is made.
import { allTitles, episodesFor, findTitle, sectionTitles, seasonsFor, titleAt, type DemoSection, type DemoTitle, type Kind } from "./data";
import { sessionKey } from "./session";

type Status = "planned" | "in_progress" | "completed" | "dropped";
type Entry = { title: DemoTitle; status: Status; completed_on: string | null; date_precision: string; rating_half_steps: number | null; review: string | null; favorite: boolean; platforms: string[]; lists: string[]; updated_at: string };
type Progress = Record<string, Record<string, { marked_at: string; through_episode: number | null }>>;

const libraryKey = "mtgl-demo-library-v1";
const progressKey = "mtgl-demo-progress-v1";
const profileKey = "mtgl-demo-profile-v1";
const pageSize = 12;

function read<T>(key: string, fallback: T): T {
  try { const raw = window.localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; } catch { return fallback; }
}
function write(key: string, value: unknown) { window.localStorage.setItem(key, JSON.stringify(value)); }

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}
function problem(detail: string, status: number): Response { return json({ detail }, status); }
function signedIn(): boolean { return window.localStorage.getItem(sessionKey) === "1"; }

function seed(): Entry[] {
  const now = new Date().toISOString();
  return [
    { title: titleAt("tv", 2), status: "completed", completed_on: "2025-08-01", date_precision: "month", rating_half_steps: 8, review: null, favorite: false, platforms: [], lists: [], updated_at: now },
    { title: titleAt("game", 4), status: "completed", completed_on: null, date_precision: "none", rating_half_steps: 9, review: null, favorite: true, platforms: ["PC"], lists: ["Weekend favorites"], updated_at: now },
    { title: titleAt("movie", 7), status: "planned", completed_on: null, date_precision: "none", rating_half_steps: null, review: null, favorite: false, platforms: [], lists: [], updated_at: now },
  ];
}
function library(): Entry[] {
  const stored = window.localStorage.getItem(libraryKey);
  if (stored === null) { const initial = seed(); write(libraryKey, initial); write(progressKey, { [titleAt("tv", 2).id]: { "1": { marked_at: new Date().toISOString(), through_episode: null } } }); return initial; }
  return read<Entry[]>(libraryKey, []);
}
function today(): string { return new Date().toISOString().slice(0, 10); }

function seasonRows(title: DemoTitle) {
  const progress = read<Progress>(progressKey, {})[title.id] || {};
  return seasonsFor(title).map((season) => ({ ...season, marked_at: progress[season.number]?.marked_at ?? null, through_episode: progress[season.number]?.through_episode ?? null }));
}
function episodeRows(title: DemoTitle, season: number) {
  const mark = (read<Progress>(progressKey, {})[title.id] || {})[season];
  return episodesFor(title, season).map((episode) => ({
    ...episode,
    watched: Boolean(mark) && episode.air_date <= today() && (mark.through_episode === null || episode.number <= mark.through_episode),
  }));
}

function match(path: string, pattern: RegExp): RegExpExecArray | null { return pattern.exec(path); }

export async function demoFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  await new Promise((resolve) => window.setTimeout(resolve, 140));
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, "https://demo.invalid");
  const path = url.pathname; const method = (init.method || "GET").toUpperCase(); const query = url.searchParams;
  const body = typeof init.body === "string" && init.body ? (JSON.parse(init.body) as Record<string, unknown>) : {};

  if (path === "/api/discover") {
    const kind = (query.get("media_type") || "movie") as Kind; const section = (query.get("section") || "popular") as DemoSection;
    const page = Math.max(1, Number(query.get("page") || 1)); const all = sectionTitles(kind, section);
    return json({ results: all.slice((page - 1) * pageSize, page * pageSize), warnings: [], has_more: page * pageSize < all.length });
  }
  if (path === "/api/search") {
    const term = (query.get("q") || "").trim().toLowerCase(); const kind = query.get("media_type") || "all";
    const results = allTitles().filter((item) => (kind === "all" || item.media_type === kind) && (item.name.toLowerCase().includes(term) || item.overview.toLowerCase().includes(term))).slice(0, 48);
    return json({ results, warnings: [], has_more: false });
  }
  let found = match(path, /^\/api\/titles\/([^/]+)$/);
  if (found) { const title = findTitle(decodeURIComponent(found[1])); return title ? json(title) : problem("That title is not in the demo catalog.", 404); }
  found = match(path, /^\/api\/titles\/([^/]+)\/media$/);
  if (found) return json({ trailer_url: null, external_url: "https://github.com/Anuja-jayasinghe/media-catalog", external_label: "the project page" });
  if (path === "/api/missing-titles") return problem("Reports are not available in the archive demo.", 501);

  if (!signedIn()) return problem("Please sign in to use the demo library.", 401);

  if (path === "/api/library" && method === "GET") return json([...library()].sort((a, b) => b.updated_at.localeCompare(a.updated_at)));
  found = match(path, /^\/api\/library\/([^/]+)$/);
  if (found) {
    const id = decodeURIComponent(found[1]); const title = findTitle(id); if (!title) return problem("That title is not in the demo catalog.", 404);
    const rest = library().filter((entry) => entry.title.id !== id);
    if (method === "DELETE") { write(libraryKey, rest); return new Response(null, { status: 204 }); }
    if (method === "PUT") {
      const previous = library().find((entry) => entry.title.id === id);
      const entry: Entry = {
        title, status: body.status as Status, completed_on: (body.completed_on as string | null) ?? previous?.completed_on ?? null, date_precision: (body.date_precision as string) ?? previous?.date_precision ?? "none",
        rating_half_steps: (body.rating_half_steps as number | null) ?? previous?.rating_half_steps ?? null, review: (body.review as string | null) ?? previous?.review ?? null,
        favorite: (body.favorite as boolean) ?? previous?.favorite ?? false, platforms: (body.platforms as string[]) ?? previous?.platforms ?? [], lists: (body.lists as string[]) ?? previous?.lists ?? [], updated_at: new Date().toISOString(),
      };
      write(libraryKey, [entry, ...rest]); return json(entry);
    }
  }
  found = match(path, /^\/api\/library\/([^/]+)\/seasons$/);
  if (found) { const title = findTitle(decodeURIComponent(found[1])); return title ? json(seasonRows(title)) : problem("That title is not in the demo catalog.", 404); }
  found = match(path, /^\/api\/library\/([^/]+)\/seasons\/(\d+)$/);
  if (found) {
    const id = decodeURIComponent(found[1]); const season = Number(found[2]); const title = findTitle(id); if (!title) return problem("That title is not in the demo catalog.", 404);
    if (method === "GET") return json(episodeRows(title, season));
    const progress = read<Progress>(progressKey, {}); const forTitle = { ...(progress[id] || {}) };
    if (method === "DELETE") { delete forTitle[String(season)]; progress[id] = forTitle; write(progressKey, progress); return new Response(null, { status: 204 }); }
    if (method === "PUT") { forTitle[String(season)] = { marked_at: new Date().toISOString(), through_episode: (body.through_episode as number | null) ?? null }; progress[id] = forTitle; write(progressKey, progress); return json(episodeRows(title, season)); }
  }
  if (path === "/api/profile") {
    if (method === "PUT") { const name = String(body.display_name || "Demo user").slice(0, 80); write(profileKey, { display_name: name }); return json({ display_name: name }); }
    return json(read(profileKey, { display_name: "Demo user" }));
  }
  if (path === "/api/shares" && method === "GET") return json([]);
  if (path === "/api/imports" && method === "GET") return json([]);
  if (path === "/api/account" && method === "DELETE") {
    for (const key of [libraryKey, progressKey, profileKey, sessionKey]) window.localStorage.removeItem(key);
    return new Response(null, { status: 204 });
  }
  if (path === "/api/shares" || path.startsWith("/api/export/") || path.startsWith("/api/imports")) return problem("Sharing, export and import are not available in the archive demo.", 501);
  return problem("This request is not available in the archive demo.", 404);
}
