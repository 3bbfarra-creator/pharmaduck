// Quack's kept answers, searches and router readings, in D1 (table duck_cache). The Cache API (caches.default) keeps nothing on a
// workers.dev address: seven questions asked again minutes later were all written again (2026-12-22). Same two calls as the
// Cache API: match(Request) → Response or undefined, put(Request, Response) for as long as its max-age. A failure is a miss.
let env = null, ready = false;
async function db() {
  if (!ready) { await env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_cache (k TEXT PRIMARY KEY, v TEXT NOT NULL, till INTEGER NOT NULL)').run(); ready = true; }
  return env.DB;
}
export const store = {
  use(e) { env = e; },
  async match(req) {
    try {
      const r = await (await db()).prepare('SELECT v FROM duck_cache WHERE k = ? AND till > ?').bind(req.url, Date.now()).first();
      return r ? new Response(r.v) : undefined;
    } catch (e) { return undefined; }
  },
  async put(req, res) {
    try {
      const v = await res.text(), age = +((res.headers.get('Cache-Control') || '').match(/max-age=(\d+)/) || [])[1] || 86400;
      if (v.length > 900000) return;   // a D1 row holds 2 MB, and an Arabic letter is two bytes
      const d = await db();
      await d.prepare('INSERT OR REPLACE INTO duck_cache (k, v, till) VALUES (?, ?, ?)').bind(req.url, v, Date.now() + age * 1000).run();
      if (Math.random() < 0.02) await d.prepare('DELETE FROM duck_cache WHERE till < ?').bind(Date.now()).run();
    } catch (e) { /* not kept */ }
  },
  async drop(req) { try { await (await db()).prepare('DELETE FROM duck_cache WHERE k = ?').bind(req.url).run(); } catch (e) { /* it ends by itself */ } },
};
