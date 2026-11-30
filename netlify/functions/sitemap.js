// Dynamic sitemap for CineZora - generated live from Supabase on each request.
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;
const BASE = "https://cinezora-movies.netlify.app";

async function query(path) {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` },
    });
    if (!r.ok) return [];
    return await r.json();
  } catch (e) { return []; }
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export const handler = async () => {
  const [movies, posts, cats] = await Promise.all([
    query("movies?select=slug,updated_at&status=eq.published&order=created_at.desc&limit=1000"),
    query("posts?select=slug,updated_at&status=eq.published&order=created_at.desc&limit=1000"),
    query("categories?select=slug&limit=200"),
  ]);
  const urls = [];
  const add = (path, priority, freq, lastmod) =>
    urls.push({ loc: BASE + path, priority, freq, lastmod });
  add("/", "1.0", "daily");
  add("/movies", "0.9", "daily");
  add("/blog", "0.9", "daily");
  add("/about", "0.5", "monthly");
  add("/contact", "0.5", "monthly");
  add("/privacy", "0.3", "yearly");
  add("/dmca", "0.3", "yearly");
  for (const c of cats) if (c.slug) add(`/category/${encodeURIComponent(c.slug)}`, "0.7", "weekly");
  for (const m of movies) if (m.slug) add(`/movie/${encodeURIComponent(m.slug)}`, "0.8", "weekly", m.updated_at);
  for (const p of posts) if (p.slug) add(`/blog/${encodeURIComponent(p.slug)}`, "0.8", "weekly", p.updated_at);
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (u) =>
          `  <url><loc>${esc(u.loc)}</loc>${
            u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString().slice(0, 10)}</lastmod>` : ""
          }<changefreq>${u.freq}</changefreq><priority>${u.priority}</priority></url>`
      )
      .join("\n") +
    `\n</urlset>`;
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
    body,
  };
};
