# PH Real Assets Intelligence Platform

Vite + React dashboard with two pages:

- **Daily News** — live headlines pulled at page load from BusinessWorld, Philippine Star,
  Inquirer, Manila Bulletin, DOE, DPWH, and DOTR (via site-scoped Google News RSS feeds,
  routed through [rss2json](https://rss2json.com/) to handle CORS).
- **Development Projects** — static tracker with a Leaflet/OpenStreetMap map, sourced from
  [`src/data/projects.json`](src/data/projects.json).

## Local development

```bash
npm install
npm run dev
```

## RSS API key (recommended)

Anonymous rss2json requests are heavily rate-limited. For reliable news loading:

1. Sign up for a free API key at https://rss2json.com/ (free tier: 10,000 requests/day).
2. Copy `.env.example` to `.env.local` and set `VITE_RSS2JSON_API_KEY`.
3. In Vercel, add the same `VITE_RSS2JSON_API_KEY` env var under
   Project Settings -> Environment Variables.

The app works without a key, but news requests may fail with 429s under load.

## Updating projects

Edit [`src/data/projects.json`](src/data/projects.json). Each entry:

```json
{
  "id": 1, "nm": "Project name", "tp": "airport|transport|industrial|estate|power|infrastructure",
  "loc": "Location", "st": "Pre-Development|Development|Operational",
  "pc": 0, "s0": "start year", "s1": "target year",
  "dv": "Developer", "cx": "CapEx", "su": "official source URL",
  "lat": 0, "lng": 0
}
```

## Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Or connect this repo at https://vercel.com/new — Vercel auto-detects the Vite build
(`npm run build`, output dir `dist`).
