import { useEffect, useState } from "react";
import { FEEDS, RSS2JSON, tagsFor, timeAgo, stripHtml } from "../data/feeds";

let cache = null; // module-level cache so re-mounts don't refetch

export function useNews() {
  const [news, setNews] = useState(cache || []);
  const [loading, setLoading] = useState(!cache);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (cache) return;
    let cancelled = false;

    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    async function loadAll() {
      const results = await Promise.allSettled(
        FEEDS.map(async (feed, i) => {
          await wait(i * 250); // stagger requests to avoid tripping rss2json's rate limit
          const apiKey = import.meta.env.VITE_RSS2JSON_API_KEY;
          const keyParam = apiKey ? `&api_key=${apiKey}` : "";
          const res = await fetch(`${RSS2JSON}${encodeURIComponent(feed.url)}${keyParam}`);
          if (!res.ok) throw new Error(`${feed.name}: ${res.status}`);
          const data = await res.json();
          if (data.status !== "ok") throw new Error(`${feed.name}: ${data.message || "feed error"}`);
          return (data.items || []).slice(0, 6).map((item, i) => {
            const summary = stripHtml(item.description || item.content || "");
            // Google News titles are formatted as "Headline - Source Name"
            const title = item.title.replace(/ - [^-]+$/, "");
            return {
              id: `${feed.name}-${i}-${item.guid || item.link}`,
              src: feed.name,
              url: item.link,
              ago: timeAgo(item.pubDate),
              pubDate: item.pubDate,
              ttl: title,
              sum: summary.length > 220 ? summary.slice(0, 220) + "…" : summary,
              tags: tagsFor(`${title} ${summary}`, feed.cat),
            };
          });
        })
      );

      if (cancelled) return;

      const items = results
        .filter((r) => r.status === "fulfilled")
        .flatMap((r) => r.value);

      const failed = results.filter((r) => r.status === "rejected");

      items.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));

      cache = items;
      setNews(items);
      setLoading(false);
      if (failed.length > 0 && items.length === 0) {
        setError("Unable to load any news feeds right now. Please try again later.");
      }
    }

    loadAll().catch((err) => {
      if (!cancelled) {
        setError(err.message || "Failed to load news.");
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return { news, loading, error };
}
