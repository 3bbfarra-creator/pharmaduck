// «أعضاء الموقع» (owner, 2026-12-13): the members page /members, in three groups.
//   المطورين          = the accounts whose usernames are in DEVS below (the owner names them)
//   الصيادلة الجامدين = every other «حسابي» account
//   باقي الأعضاء      = students without an account who typed a name on the site (pdx_name)
// A device without an account sends its name once per browser session and whenever it changes:
//   POST /mem/hi   {id, name}  → {ok}      (name '' = signed in or no name: its guest row is removed)
//   POST /mem/list {}          → {devs:[{name, avatar}], accts:[{name, avatar}], guests:[name], n:{devs, accts, guests}}
// Guests also come from the leaderboard rows that carry a typed name (devices that played before this page existed).
// A device the owner banned from the board, or one that hid its progress, is left out of «باقي الأعضاء».
import { nameKey } from './account.js';

import { DEVS, allDevs } from './devs.js';   // the developers' usernames (fixed ones + the ones the owner added)

const GUEST_MAX = 600;
const txt = (v, max) => String(v || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
const cleanGuest = (v) => txt(v, 24).replace(/https?:\/\/\S+|www\.\S+/gi, '').replace(/[✓✔☑✅]/g, '').trim();

let ready = false;
async function ensure(env) {
  if (ready) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS guest_names (dev TEXT PRIMARY KEY, name TEXT NOT NULL, seen INTEGER NOT NULL)').run();
  ready = true;
}

export async function members(path, body, env, now) {
  await ensure(env);
  if (path === '/mem/hi') {
    const dev = String((body && body.id) || '');
    if (!/^[a-z0-9]{16,40}$/.test(dev)) return [400, { error: 'bad' }];
    const name = cleanGuest(body.name);
    if (!name) await env.DB.prepare('DELETE FROM guest_names WHERE dev = ?').bind(dev).run();
    else await env.DB.prepare('INSERT INTO guest_names (dev, name, seen) VALUES (?, ?, ?) ON CONFLICT(dev) DO UPDATE SET name = excluded.name, seen = excluded.seen').bind(dev, name, now).run();
    return [200, { ok: true }];
  }
  if (path === '/mem/list') {
    const devNames = await allDevs(env);
    const fixed = new Set(DEVS.map(nameKey));
    const devKeys = new Set(devNames.map(nameKey));
    const acc = await env.DB.prepare(`SELECT a.uname, a.display, COALESCE(p.avatar, '') AS avatar FROM accounts a
      LEFT JOIN acct_profile p ON p.account = a.id ORDER BY a.created ASC`).all();
    const devs = [], accts = [];
    for (const r of acc.results || []) (devKeys.has(r.uname) ? devs : accts).push({ name: r.display, avatar: r.avatar || '', k: r.uname });
    // the developers in the owner's order; the first one wears the crown (owner, 2026-12-13)
    const order = devNames.map(nameKey);
    // (owner, 2026-12-13) a developer with no account yet is still listed, under the name the owner gave
    devNames.forEach((n, i) => { if (!devs.some((d) => d.k === order[i])) devs.push({ name: n, avatar: '', k: order[i] }); });
    devs.sort((x, y) => order.indexOf(x.k) - order.indexOf(y.k));
    // added = one the owner added from /members (it can be taken off there); its key is what «شيل» sends back
    devs.forEach((d) => { d.crown = d.k === order[0]; if (!fixed.has(d.k)) d.added = d.k; delete d.k; });
    accts.forEach((d) => { delete d.k; });
    // guests: newest first, one entry per name; devices that belong to an account (lb_names) are not guests
    let lbCols = [];
    try { lbCols = ((await env.DB.prepare('PRAGMA table_info(lb_players)').all()).results || []).map((c) => c.name); } catch (e) { /* no board yet */ }
    const flags = lbCols.includes('banned') && lbCols.includes('hidden');
    const g = await env.DB.prepare(`SELECT name, seen FROM (
        SELECT g.dev, g.name, g.seen FROM guest_names g
        ${lbCols.length ? `LEFT JOIN lb_players l ON l.id = g.dev WHERE ${flags ? 'COALESCE(l.banned, 0) = 0 AND COALESCE(l.hidden, 0) = 0 AND' : ''} g.dev NOT IN (SELECT id FROM lb_names)` : ''}
        ${lbCols.length ? `UNION ALL SELECT l.id, l.name, l.updated FROM lb_players l WHERE l.name != '' ${flags ? 'AND l.banned = 0 AND l.hidden = 0' : ''}
          AND l.id NOT IN (SELECT id FROM lb_names) AND l.id NOT IN (SELECT dev FROM guest_names)` : ''}
      ) ORDER BY seen DESC LIMIT 3000`).all();
    const seen = new Set(), guests = [];
    for (const r of g.results || []) {
      const k = nameKey(r.name);
      if (!k || seen.has(k)) continue;
      seen.add(k); guests.push(r.name);
      if (guests.length >= GUEST_MAX) break;
    }
    // (owner, 2026-12-13) visitors whose device never gave a name: every device counted in «الزيارات الكلي» (visit_seen)
    // minus the devices that did (typed a name, or a leaderboard row with a name or an account)
    let anon = 0, visitors = 0;
    try { const v = await env.DB.prepare('SELECT COUNT(*) AS n FROM visit_seen').first(); visitors = (v && v.n) || 0; } catch (e) { /* not yet */ }
    try {
      const r = await env.DB.prepare(`SELECT
          (SELECT COUNT(*) FROM visit_seen) -
          (SELECT COUNT(*) FROM visit_seen v WHERE v.dev IN (SELECT dev FROM guest_names)
             ${lbCols.length ? "OR v.dev IN (SELECT id FROM lb_players WHERE name != '') OR v.dev IN (SELECT id FROM lb_names)" : ''}) AS n`).first();
      anon = Math.max(0, (r && r.n) || 0);
    } catch (e) { /* visits not counted yet */ }
    return [200, { devs, accts, guests, anon, visitors, n: { devs: devs.length, accts: accts.length, guests: guests.length } }];
  }
  return null;
}
