// Dynamic sitemap for CineZora on Cloudflare Pages - generated live from
// Supabase on each request. Ported from the Netlify Function version.
const BASE = "https://cinezora.pages.dev";

async function query(env, path) {
  try {
    const r = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/${path}`, {
      headers: { apikey: env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY}` },
    });
    if (!r.ok) return [];
    return await r.json();
  } catch (e) { return []; }
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function onRequest(context) {
  const env = context.env;
  const [movies, posts, cats] = await Promise.all([
    query(env, "movies?select=slug,updated_at&status=eq.published&order=created_at.desc&limit=1000"),
    query(env, "posts?select=slug,updated_at&status=eq.published&order=created_at.desc&limit=1000"),
    query(env, "categories?select=slug&limit=200"),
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
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
