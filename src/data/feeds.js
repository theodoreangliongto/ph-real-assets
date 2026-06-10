// RSS sources for the Daily News page.
// rss2json (no API key needed for low-volume free use) handles CORS + XML->JSON.
export const RSS2JSON = "https://api.rss2json.com/v1/api.json?rss_url=";

// Most PH news/gov sites either block direct RSS access or don't expose a
// reliable feed, so each source is pulled via a site-scoped Google News RSS
// query (a free, no-auth feed) routed through the rss2json proxy for CORS.
function googleNewsFeed(site, days = 3) {
  const q = encodeURIComponent(`site:${site}+when:${days}d`);
  return `https://news.google.com/rss/search?q=${q}&hl=en-PH&gl=PH&ceid=PH:en`;
}

export const FEEDS = [
  { name: "BusinessWorld", url: googleNewsFeed("bworldonline.com"), cat: "Finance" },
  { name: "Philippine Star", url: googleNewsFeed("philstar.com"), cat: "Finance" },
  { name: "Inquirer", url: googleNewsFeed("inquirer.net"), cat: "Finance" },
  { name: "Manila Bulletin", url: googleNewsFeed("mb.com.ph"), cat: "Finance" },
  { name: "DOE", url: googleNewsFeed("doe.gov.ph", 14), cat: "Power" },
  { name: "DPWH", url: googleNewsFeed("dpwh.gov.ph", 14), cat: "Infrastructure" },
  { name: "DOTR", url: googleNewsFeed("dotr.gov.ph", 30), cat: "Transport" },
];

// Keyword -> tag map used to enrich each story with relevant sector tags.
const TAG_KEYWORDS = {
  "Real Estate": ["real estate", "condo", "residential", "township", "estate", "mall", "property", "land"],
  "Power": ["power", "energy", "solar", "wind", "renewable", "grid", "electricity", "geothermal"],
  "Infrastructure": ["infrastructure", "bridge", "expressway", "highway", "flood control", "construction"],
  "Finance": ["investment", "financing", "fund", "loan", "ifc", "revenue", "earnings", "deal", "bank"],
  "Transport": ["railway", "subway", "airport", "transport", "mrt", "lrt", "port", "expressway"],
  "Industrial": ["industrial", "ecozone", "peza", "factory", "manufacturing", "logistics"],
};

export function tagsFor(text, fallbackCat) {
  const lower = text.toLowerCase();
  const tags = Object.entries(TAG_KEYWORDS)
    .filter(([, words]) => words.some((w) => lower.includes(w)))
    .map(([tag]) => tag);
  if (tags.length === 0) tags.push(fallbackCat);
  return [...new Set(tags)];
}

export function timeAgo(dateStr) {
  const then = new Date(dateStr).getTime();
  if (Number.isNaN(then)) return "";
  const diffMs = Date.now() - then;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function stripHtml(html) {
  if (!html) return "";
  const text = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return text;
}
