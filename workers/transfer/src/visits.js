// Site visits (2026-12-06, owner, for «لوحة الأدمن»): the site sends one hit per browser session (sessionStorage) with
// its random leaderboard device id. Per Palestine day: visits, and which devices came (kept 8 days, for "visitors").
//   POST /v/hit {id} → {ok}
const dayOf = (now) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hebron' }).format(new Date(now));   // 2026-12-06

let ready = false;
async function ensure(env) {
  if (ready) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS visit_day (day TEXT PRIMARY KEY, visits INTEGER NOT NULL DEFAULT 0, uniq INTEGER NOT NULL DEFAULT 0)').run();
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS visit_dev (day TEXT NOT NULL, dev TEXT NOT NULL, PRIMARY KEY (day, dev))').run();
  // «الزيارات الكلي» (owner, 2026-12-12): its own one-row counter that is never cleaned, so the total can't be lost even
  // if old days are deleted later. Seeded once with every visit already counted (visit_day since 2026-12-06), then +1 per hit.
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS visit_total (k INTEGER PRIMARY KEY, visits INTEGER NOT NULL DEFAULT 0, since TEXT NOT NULL)').run();
  await env.DB.prepare(`INSERT OR IGNORE INTO visit_total (k, visits, since)
    SELECT 1, COALESCE(SUM(visits), 0), COALESCE(MIN(day), ?) FROM visit_day`).bind(dayOf(Date.now())).run();
  // visitors in «الزيارات الكلي» (owner, 2026-12-12): every device ever seen, never cleaned. Filled from visit_dev (which still
  // holds every device since counting began on 2026-12-06); INSERT OR IGNORE makes refilling harmless.
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS visit_seen (dev TEXT PRIMARY KEY, first TEXT NOT NULL)').run();
  await env.DB.prepare('INSERT OR IGNORE INTO visit_seen (dev, first) SELECT dev, MIN(day) FROM visit_dev GROUP BY dev').run();
  ready = true;
}

export async function visitHit(body, env, now) {
  const dev = String((body && body.id) || '');
  if (!/^[a-z0-9]{16,40}$/.test(dev)) return [400, { error: 'bad' }];
  await ensure(env);
  const day = dayOf(now);
  const fresh = await env.DB.prepare('INSERT OR IGNORE INTO visit_dev (day, dev) VALUES (?, ?)').bind(day, dev).run();
  const isNew = fresh && fresh.meta ? fresh.meta.changes > 0 : (fresh && fresh.changes > 0);
  await env.DB.prepare(`INSERT INTO visit_day (day, visits, uniq) VALUES (?, 1, ?)
    ON CONFLICT(day) DO UPDATE SET visits = visits + 1, uniq = uniq + excluded.uniq`).bind(day, isNew ? 1 : 0).run();
  await env.DB.prepare('UPDATE visit_total SET visits = visits + 1 WHERE k = 1').run();
  if (isNew) await env.DB.prepare('INSERT OR IGNORE INTO visit_seen (dev, first) VALUES (?, ?)').bind(dev, day).run();
  if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM visit_dev WHERE day < ?').bind(dayOf(now - 8 * 864e5)).run();
  return [200, { ok: true }];
}

// for /admin/stats: today, the last 7 days (today included), the last 14 days for the chart, and every visit since
// counting began (visit_total, owner, 2026-12-12)
export async function visitStats(env, now) {
  await ensure(env);
  const today = dayOf(now), from7 = dayOf(now - 6 * 864e5), from14 = dayOf(now - 13 * 864e5);
  const t = await env.DB.prepare('SELECT visits, uniq FROM visit_day WHERE day = ?').bind(today).first();
  const w = await env.DB.prepare('SELECT SUM(visits) AS v FROM visit_day WHERE day >= ?').bind(from7).first();
  const u = await env.DB.prepare('SELECT COUNT(DISTINCT dev) AS n FROM visit_dev WHERE day >= ?').bind(from7).first();
  const all = await env.DB.prepare('SELECT visits AS v, since FROM visit_total WHERE k = 1').first();
  const seen = await env.DB.prepare('SELECT COUNT(*) AS n FROM visit_seen').first();
  const days = await env.DB.prepare('SELECT day, visits, uniq FROM visit_day WHERE day >= ? ORDER BY day').bind(from14).all();
  return {
    visitsToday: (t && t.visits) || 0, visitorsToday: (t && t.uniq) || 0,
    visitsWeek: (w && w.v) || 0, visitorsWeek: (u && u.n) || 0,
    visitsTotal: (all && all.v) || 0, visitorsTotal: (seen && seen.n) || 0, visitsSince: (all && all.since) || '',
    days: (days.results || []).map((d) => ({ day: d.day, v: d.visits, u: d.uniq })),
  };
}
