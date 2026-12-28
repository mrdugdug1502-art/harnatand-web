// harnatand.com Worker
// - www.harnatand.com -> harnatand.com (301)
// - /api/hit      : Call/WhatsApp/Map click ginti (dukaandaar report ke liye)
// - /api/reviews  : approved review list + average
// - /api/review   : naya review (pending, Ravi approve karega)
// - /api/admin/*  : Ravi ka panel (ADMIN_KEY secret chahiye, Cloudflare dashboard me set)
// Baaki sab: static site.

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS hits (slug TEXT, action TEXT, day TEXT, n INTEGER DEFAULT 0, PRIMARY KEY (slug, action, day))`,
  `CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT, name TEXT, stars INTEGER, body TEXT, device TEXT, status TEXT DEFAULT 'pending', created TEXT)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS one_review ON reviews (slug, device)`,
];
let ready = false;
async function init(db) {
  if (ready) return;
  for (const q of SCHEMA) await db.prepare(q).run();
  ready = true;
}
const json = (o, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const SLUG = /^[a-z0-9-]{2,80}$/;
const ACTIONS = new Set(["view", "call", "wa", "map", "route", "share"]);
const istDay = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

async function api(request, env, url) {
  const db = env.DB;
  if (!db) return json({ error: "db not bound" }, 503);
  await init(db);
  const p = url.pathname;

  if (p === "/api/hit" && request.method === "POST") {
    const b = await request.json().catch(() => ({}));
    if (!SLUG.test(b.s || "") || !ACTIONS.has(b.a)) return json({ ok: false }, 400);
    await db.prepare(`INSERT INTO hits (slug, action, day, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT(slug, action, day) DO UPDATE SET n = n + 1`)
      .bind(b.s, b.a, istDay()).run();
    return json({ ok: true });
  }

  if (p === "/api/reviews" && request.method === "GET") {
    const s = url.searchParams.get("s") || "";
    if (!SLUG.test(s)) return json({ error: "bad slug" }, 400);
    const { results } = await db.prepare(`SELECT name, stars, body, created FROM reviews WHERE slug = ?1 AND status = 'ok' ORDER BY id DESC LIMIT 50`).bind(s).all();
    const agg = await db.prepare(`SELECT COUNT(*) c, AVG(stars) a FROM reviews WHERE slug = ?1 AND status = 'ok'`).bind(s).first();
    return json({ count: agg.c || 0, avg: agg.a ? Math.round(agg.a * 10) / 10 : 0, reviews: results });
  }

  if (p === "/api/review" && request.method === "POST") {
    const b = await request.json().catch(() => ({}));
    const name = String(b.name || "").trim().slice(0, 40);
    const body = String(b.body || "").trim().slice(0, 500);
    const stars = parseInt(b.stars, 10);
    const device = String(b.device || "").slice(0, 64);
    if (!SLUG.test(b.s || "") || !name || !(stars >= 1 && stars <= 5) || device.length < 8) return json({ ok: false, msg: "नाम और स्टार ज़रूरी हैं" }, 400);
    if (/https?:|www\.|\.com|\d{10}/i.test(body + name)) return json({ ok: false, msg: "कमेंट में लिंक या फोन नंबर नहीं डाल सकते" }, 400);
    try {
      await db.prepare(`INSERT INTO reviews (slug, name, stars, body, device, created) VALUES (?1, ?2, ?3, ?4, ?5, ?6)`)
        .bind(b.s, name, stars, body, device, new Date().toISOString()).run();
    } catch (e) {
      return json({ ok: false, msg: "आप इस दुकान पर पहले ही रिव्यू दे चुके हैं" }, 409);
    }
    return json({ ok: true, msg: "धन्यवाद! आपका रिव्यू जाँच के बाद दिखेगा।" });
  }

  if (p.startsWith("/api/admin/")) {
    const key = request.headers.get("x-admin-key") || "";
    if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) return json({ error: "unauthorized" }, 401);
    if (p === "/api/admin/reviews") {
      const st = url.searchParams.get("status") || "pending";
      const { results } = await db.prepare(`SELECT id, slug, name, stars, body, status, created FROM reviews WHERE status = ?1 ORDER BY id DESC LIMIT 200`).bind(st).all();
      return json({ reviews: results });
    }
    if (p === "/api/admin/review" && request.method === "POST") {
      const b = await request.json().catch(() => ({}));
      if (b.do === "ok") await db.prepare(`UPDATE reviews SET status = 'ok' WHERE id = ?1`).bind(b.id).run();
      else if (b.do === "delete") await db.prepare(`DELETE FROM reviews WHERE id = ?1`).bind(b.id).run();
      return json({ ok: true });
    }
    if (p === "/api/admin/stats") {
      const month = url.searchParams.get("m") || istDay().slice(0, 7);
      const { results } = await db.prepare(`SELECT slug, action, SUM(n) n FROM hits WHERE substr(day,1,7) = ?1 GROUP BY slug, action ORDER BY slug`).bind(month).all();
      return json({ month, rows: results });
    }
  }
  return json({ error: "not found" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.harnatand.com") {
      url.hostname = "harnatand.com";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname.startsWith("/api/")) {
      try { return await api(request, env, url); }
      catch (e) { return json({ error: "server" }, 500); }
    }
    return env.ASSETS.fetch(request);
  },
};
