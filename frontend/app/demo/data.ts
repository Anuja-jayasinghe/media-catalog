// Fictional sample catalog for the static archive edition.
// Every title, description and poster below is invented for this demo. Posters are generated SVG, so
// no image or text from any real catalog provider is used. Any resemblance to a real work is coincidental.

export type Kind = "movie" | "tv" | "game";
export type DemoTitle = {
  id: string;
  media_type: Kind;
  provider: string;
  provider_id: string;
  verified: boolean;
  name: string;
  overview: string;
  poster_url: string;
  release_date: string;
};
export type DemoSection = "popular" | "recent" | "upcoming";
export type DemoSeason = { number: number; name: string; episode_count: number; marked_at: string | null; through_episode: number | null };
export type DemoEpisode = { number: number; name: string; air_date: string; watched: boolean };

const adjectives = ["Quiet", "Amber", "Hollow", "Midnight", "Silver", "Paper", "Distant", "Velvet", "Salt", "Glass", "Northern", "Wandering"];
const nouns = ["Harbor", "Orchard", "Lantern", "Compass", "Meadow", "Cinder", "Archive", "Kite", "Tide", "Garden", "Signal", "Ferry"];
const episodeWords = ["Arrival", "The Long Way", "Embers", "Low Tide", "A Small Fire", "Paper Boats", "Crossing", "The Inventory", "Static", "Homecoming", "Night Shift", "Last Light"];
const motifs = ["circles", "triangles", "stripes", "arcs"] as const;

const palettes: Record<Kind, [string, string][]> = {
  movie: [["#7a2e3a", "#e6a15c"], ["#23395d", "#d89f6c"], ["#4a2c5b", "#e08a8a"], ["#2b4a3f", "#d8c27a"]],
  tv: [["#1f3b57", "#6fb1c8"], ["#33305c", "#9f95e6"], ["#143d3a", "#7fcfb3"], ["#3d2a4f", "#c58bd1"]],
  game: [["#1d4a2f", "#9fe05c"], ["#4a2f1d", "#f0a24b"], ["#1b2f4f", "#59b2f0"], ["#4f1b3a", "#f05a9d"]],
};

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) { h ^= value.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function wrap(name: string, limit: number): string[] {
  const lines: string[] = []; let line = "";
  for (const word of name.split(" ")) {
    if ((line + " " + word).trim().length > limit && line) { lines.push(line); line = word; } else line = (line + " " + word).trim();
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function poster(name: string, kind: Kind, seed: number): string {
  const [from, to] = palettes[kind][seed % palettes[kind].length];
  const motif = motifs[(seed >> 3) % motifs.length];
  const shapes: string[] = [];
  for (let i = 0; i < 7; i += 1) {
    const x = 20 + ((seed >> (i + 2)) % 160); const y = 30 + ((seed >> (i + 5)) % 140); const s = 18 + ((seed >> (i + 1)) % 46);
    const opacity = (0.12 + (i % 4) * 0.06).toFixed(2);
    if (motif === "circles") shapes.push(`<circle cx="${x}" cy="${y}" r="${s}" fill="#fff" opacity="${opacity}"/>`);
    else if (motif === "triangles") shapes.push(`<path d="M${x} ${y - s} L${x + s} ${y + s} L${x - s} ${y + s} Z" fill="#fff" opacity="${opacity}"/>`);
    else if (motif === "stripes") shapes.push(`<rect x="${x - s}" y="${y}" width="${s * 2}" height="${6 + (i % 3) * 4}" fill="#fff" opacity="${opacity}" transform="rotate(${(seed % 40) - 20} ${x} ${y})"/>`);
    else shapes.push(`<path d="M${x - s} ${y} A ${s} ${s} 0 0 1 ${x + s} ${y}" fill="none" stroke="#fff" stroke-width="${3 + (i % 3)}" opacity="${opacity + 0.1}"/>`);
  }
  const lines = wrap(name, 13);
  const text = lines.map((line, i) => `<text x="100" y="${232 - (lines.length - 1 - i) * 24}" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="700" fill="#fff">${escapeXml(line)}</text>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="200" height="300" fill="url(#g)"/>${shapes.join("")}<rect y="170" width="200" height="130" fill="#000" opacity="0.38"/>${text}<text x="100" y="286" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" letter-spacing="3" fill="#fff" opacity="0.7">FICTIONAL SAMPLE</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function nameFor(kind: Kind, index: number): string {
  const adjective = adjectives[index % adjectives.length];
  const noun = nouns[(index * 5 + Math.floor(index / adjectives.length)) % nouns.length];
  if (kind === "movie") return `The ${adjective} ${noun}`;
  if (kind === "tv") return index % 2 ? `${noun} Street` : `${adjective} ${noun} Files`;
  return index % 2 ? `${noun} Keeper` : `${adjective} ${noun}: Reborn`;
}

function overviewFor(kind: Kind, name: string, index: number): string {
  const noun = nouns[(index * 3) % nouns.length].toLowerCase();
  const adjective = adjectives[(index * 7) % adjectives.length].toLowerCase();
  if (kind === "movie") return `${name} follows a ${adjective} stranger who arrives in a small town carrying nothing but a ${noun} and a promise. A fictional story written for this demonstration.`;
  if (kind === "tv") return `Across several seasons, ${name} traces the lives of neighbours bound together by a ${adjective} ${noun}. A fictional series invented for this demonstration.`;
  return `In ${name}, you tend a ${adjective} ${noun} and decide who is welcome at the gate. A fictional game invented for this demonstration.`;
}

function isoDate(base: string, offsetDays: number): string {
  const date = new Date(`${base}T00:00:00Z`); date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

const offsets: Record<DemoSection, { start: number; count: number }> = {
  popular: { start: 0, count: 48 },
  recent: { start: 48, count: 24 },
  upcoming: { start: 72, count: 16 },
};

function build(kind: Kind, index: number): DemoTitle {
  const name = nameFor(kind, index);
  let release: string;
  if (index < 48) release = `${2010 + (hash(name) % 16)}-${String(1 + (hash(name + "m") % 12)).padStart(2, "0")}-${String(1 + (hash(name + "d") % 27)).padStart(2, "0")}`;
  else if (index < 72) release = isoDate("2026-12-10", -(index - 48) * 6);
  else release = isoDate("2027-01-08", (index - 72) * 9);
  return { id: `demo-${kind}-${index}`, media_type: kind, provider: "demo", provider_id: String(index), verified: true, name, overview: overviewFor(kind, name, index), poster_url: poster(name, kind, hash(name)), release_date: release };
}

const cache = new Map<string, DemoTitle>();
export function titleAt(kind: Kind, index: number): DemoTitle {
  const id = `demo-${kind}-${index}`;
  let found = cache.get(id);
  if (!found) { found = build(kind, index); cache.set(id, found); }
  return found;
}

export function sectionTitles(kind: Kind, section: DemoSection): DemoTitle[] {
  const { start, count } = offsets[section];
  return Array.from({ length: count }, (_, i) => titleAt(kind, start + i));
}

export function findTitle(id: string): DemoTitle | null {
  const match = /^demo-(movie|tv|game)-(\d{1,3})$/.exec(id);
  if (!match) return null;
  const index = Number(match[2]);
  return index < 88 ? titleAt(match[1] as Kind, index) : null;
}

export function allTitles(): DemoTitle[] {
  return (["movie", "tv", "game"] as Kind[]).flatMap((kind) => Array.from({ length: 88 }, (_, i) => titleAt(kind, i)));
}

export function seasonsFor(title: DemoTitle): { number: number; name: string; episode_count: number }[] {
  const index = Number(title.provider_id);
  const total = 1 + (index % 3);
  return Array.from({ length: total }, (_, s) => ({ number: s + 1, name: `Season ${s + 1}`, episode_count: 6 + ((index + s) % 5) }));
}

export function episodesFor(title: DemoTitle, season: number): { number: number; name: string; air_date: string }[] {
  const index = Number(title.provider_id);
  const found = seasonsFor(title).find((item) => item.number === season);
  if (!found) return [];
  const seasonStart = index >= 72 ? "2027-01-08" : index >= 48 ? title.release_date : "2024-01-05";
  return Array.from({ length: found.episode_count }, (_, e) => ({
    number: e + 1,
    name: episodeWords[(index + season * 3 + e) % episodeWords.length],
    air_date: isoDate(seasonStart, (season - 1) * 180 + e * 7),
  }));
}
