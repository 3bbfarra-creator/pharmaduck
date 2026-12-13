// «لوحة الأدمن» (2026-12-05, owner's request): the owner's own page on the site (/admin), opened with his «حسابي»
// session. Only accounts whose CONFIRMED email is in ADMIN_EMAILS (wrangler.toml [vars], comma-separated) get in; for anybody else
// every route answers 404, the same as a route that doesn't exist.
//   POST /admin/me     {token}                         → {ok, name}
//   POST /admin/stats  {token}                         → {accounts, accountsWeek, players, playersWeek, subs, codesUsed, codes, asks,
//                                                         visitsToday, visitorsToday, visitsWeek, visitorsWeek, visitsTotal, visitorsTotal, visitsSince, days}
//   POST /admin/asks   {token, all?}                   → {items: [{id, q, step, part, type, at, done}]}
//   POST /admin/ask-done {token, id, done}             → {ok}
//   POST /admin/push   {token, title, body, url, after?, id?} → same as /push/send (40 at a time; call again with `next`)
//   POST /admin/find   {token, q, offset?}             → {accounts: [...], players: [...], total?}  (no q: every player, latest first)
//   POST /admin/photo-off {token, account}             → {ok}
//   POST /admin/lb-ban {token, id, on}                 → {ok}
//   POST /admin/codes  {token}                         → {items: [{code, clicks, used_name, used_at}]}

import { accountOf, removePhoto, nameKey } from './account.js';
import { DEVS, addDev, delDev } from './devs.js';
import { sendBatch } from './push.js';
import { ensureTw } from './leaderboard.js';
import { visitStats } from './visits.js';

const DAY = 864e5;
const NONE = [404, { error: 'route' }];

async function isAdmin(env, token, now) {
  const list = String(env.ADMIN_EMAILS || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
  if (!list.length) return null;
  const a = await accountOf(env, token, now);
  if (!a || !a.email || !a.email_ok || !list.includes(String(a.email).toLowerCase())) return null;
  return a;
}

let askReady = false;
async function ensureAsk(env) {
  if (askReady) return;
  const cols = (await env.DB.prepare('PRAGMA table_info(rg_ask)').all()).results || [];
  if (cols.length && !cols.some((c) => c.name === 'done')) await env.DB.prepare('ALTER TABLE rg_ask ADD COLUMN done INTEGER NOT NULL DEFAULT 0').run();
  askReady = true;
}

const count = async (env, sql, ...args) => {
  try { const r = await env.DB.prepare(sql).bind(...args).first(); return (r && r.n) || 0; } catch (e) { return null; }
};

export async function admin(path, body, env, now) {
  const a = await isAdmin(env, body && body.token, now);
  if (!a) return NONE;

  if (path === '/admin/me') return [200, { ok: true, name: a.display }];

  // «أضف مطوّر» (owner, 2026-12-13, /members): a «حسابي» username or display name becomes a developer. An account that
  // exists keeps its own display name; a name with no account yet is still listed (as with DEVS) and counts once it signs up.
  if (path === '/admin/devs/add') {
    const typed = String((body && body.name) || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
    const k = nameKey(typed);
    if (k.length < 2) return [400, { error: 'bad' }];
    let acc = await env.DB.prepare('SELECT uname, display FROM accounts WHERE uname = ?').bind(k).first();
    if (!acc) {
      const all = await env.DB.prepare('SELECT uname, display FROM accounts').all();
      acc = (all.results || []).find((r) => nameKey(r.display) === k) || null;
    }
    const key = acc ? acc.uname : k;
    if (DEVS.map(nameKey).includes(key)) return [200, { ok: true, already: true, acct: !!acc }];
    await addDev(env, key, acc ? acc.display : typed, now);
    return [200, { ok: true, acct: !!acc, name: acc ? acc.display : typed }];
  }
  if (path === '/admin/devs/del') {
    const k = nameKey((body && body.k) || '');
    if (!k || DEVS.map(nameKey).includes(k)) return [400, { error: 'fixed' }];
    await delDev(env, k);
    return [200, { ok: true }];
  }

  if (path === '/admin/stats') {
    await ensureAsk(env).catch(() => null);
    const [accounts, accountsWeek, players, playersWeek, subs, codesUsed, codes, asks] = await Promise.all([
      count(env, 'SELECT COUNT(*) AS n FROM accounts'),
      count(env, 'SELECT COUNT(*) AS n FROM accounts WHERE created > ?', now - 7 * DAY),
      count(env, 'SELECT COUNT(*) AS n FROM lb_players'),
      count(env, 'SELECT COUNT(*) AS n FROM lb_players WHERE updated > ?', now - 7 * DAY),
      count(env, 'SELECT COUNT(*) AS n FROM push_subs'),
      count(env, 'SELECT COUNT(*) AS n FROM secret_codes WHERE used_by IS NOT NULL'),
      count(env, 'SELECT COUNT(*) AS n FROM secret_codes'),
      count(env, 'SELECT COUNT(*) AS n FROM rg_ask WHERE done = 0'),
    ]);
    const visits = await visitStats(env, now).catch(() => ({}));
    return [200, { accounts, accountsWeek, players, playersWeek, subs, codesUsed, codes, asks, ...visits }];
  }

  if (path === '/admin/asks') {
    // before the graduation tool is on this site there is no rg_ask table yet: an empty list
    try {
      await ensureAsk(env);
      const r = await env.DB.prepare(`SELECT id, q, step, part, type, at, done FROM rg_ask ${body.all ? '' : 'WHERE done = 0'} ORDER BY at DESC LIMIT 200`).all();
      return [200, { items: r.results || [] }];
    } catch (e) { return [200, { items: [] }]; }
  }
  if (path === '/admin/ask-done') {
    await ensureAsk(env);
    await env.DB.prepare('UPDATE rg_ask SET done = ? WHERE id = ?').bind(body.done === false ? 0 : 1, Number(body.id) || 0).run();
    return [200, { ok: true }];
  }

  if (path === '/admin/push') {
    if (!env.VAPID_PRIVATE_KEY || !env.VAPID_PUBLIC_KEY) return [503, { error: 'keys' }];
    return sendBatch({ title: body.title, body: body.body, url: body.url, after: body.after, id: body.id, tag: 'pd-news' }, env);
  }

  if (path === '/admin/find') {
    await ensureTw(env);
    const q = String(body.q || '').trim().slice(0, 40);
    // (2026-12-06, owner) every student's progress, «إخفاء تقدمي» or not: hidden only keeps them off the public board
    const PCOLS = `l.id, COALESCE(n.name, l.name) AS name, l.md_score, l.md_stage, l.ph_texts, l.ph_ach, l.ph_rare, l.rush_day, l.rush_w, l.rush_best, l.rush_notes, l.rush_name, l.md_at, l.ph_at, l.rush_at, l.hosp_stars, l.hosp_rep, l.hosp_n, l.hosp_dx, l.hosp_er, l.hosp_at, l.updated, l.hidden, l.banned,
        n.account IS NOT NULL AS acct`;
    const player = (r) => ({ id: r.id, name: r.name, md: r.md_score, stage: r.md_stage, texts: r.ph_texts, ach: r.ph_ach, rare: r.ph_rare, rush: r.rush_day || r.rush_w ? { day: r.rush_day, w: r.rush_w, best: r.rush_best, notes: r.rush_notes, name: r.rush_name || '', at: r.rush_at } : null,
      hosp: r.hosp_n || r.hosp_rep ? { stars: r.hosp_stars, rep: r.hosp_rep, n: r.hosp_n, dx: r.hosp_dx, er: r.hosp_er, at: r.hosp_at } : null,
      mdAt: r.md_at, phAt: r.ph_at, updated: r.updated, hidden: !!r.hidden, banned: !!r.banned, acct: !!r.acct });
    if (q.length < 1) {
      const offset = Math.max(0, Math.min(100000, Number(body.offset) || 0));
      const pl = await env.DB.prepare(`SELECT ${PCOLS} FROM lb_players l LEFT JOIN lb_names n ON n.id = l.id
        WHERE l.md_score > 0 OR l.ph_texts > 0 OR l.ph_ach > 0 OR l.rush_w > 0 OR l.rush_day > 1 OR l.hosp_n > 0
        ORDER BY MAX(l.md_at, l.ph_at, l.rush_at, l.hosp_at) DESC, l.updated DESC, l.id LIMIT 30 OFFSET ?`).bind(offset).all();
      const total = await count(env, 'SELECT COUNT(*) AS n FROM lb_players WHERE md_score > 0 OR ph_texts > 0 OR ph_ach > 0 OR rush_w > 0 OR rush_day > 1 OR hosp_n > 0');
      return [200, { accounts: [], players: (pl.results || []).map(player), total, offset }];
    }
    const like = `%${q.replace(/[%_\\]/g, (c) => '\\' + c)}%`;
    const acc = await env.DB.prepare(`SELECT a.id, a.display, a.created, a.email_ok, p.avatar,
        (SELECT COUNT(*) FROM acct_photo f WHERE f.account = a.id) AS photo
      FROM accounts a LEFT JOIN acct_profile p ON p.account = a.id
      WHERE a.display LIKE ? ESCAPE '\\' OR a.uname LIKE ? ESCAPE '\\' ORDER BY a.created DESC LIMIT 20`).bind(like, like).all();
    const pl = await env.DB.prepare(`SELECT ${PCOLS}
      FROM lb_players l LEFT JOIN lb_names n ON n.id = l.id
      WHERE COALESCE(n.name, l.name) LIKE ? ESCAPE '\\' OR l.rush_name LIKE ? ESCAPE '\\' ORDER BY l.updated DESC LIMIT 20`).bind(like, like).all();
    return [200, {
      accounts: (acc.results || []).map((r) => ({ id: r.id, name: r.display, created: r.created, avatar: r.avatar || '', photo: !!r.photo })),
      players: (pl.results || []).map(player),
    }];
  }
  if (path === '/admin/photo-off') {
    const id = String(body.account || '').slice(0, 60);
    if (!id) return [400, { error: 'bad' }];
    await removePhoto(env, id);
    return [200, { ok: true }];
  }
  if (path === '/admin/lb-ban') {
    await ensureTw(env);
    const id = String(body.id || '').slice(0, 60);
    if (!id) return [400, { error: 'bad' }];
    await env.DB.prepare('UPDATE lb_players SET banned = ? WHERE id = ?').bind(body.on === false ? 0 : 1, id).run();
    return [200, { ok: true }];
  }

  if (path === '/admin/codes') {
    const r = await env.DB.prepare('SELECT code, clicks, used_name, used_at FROM secret_codes ORDER BY used_at IS NULL, used_at DESC LIMIT 100').all();
    return [200, { items: r.results || [] }];
  }
  return NONE;
}
