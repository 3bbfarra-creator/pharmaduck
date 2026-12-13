// «تعديلات المطورين» (owner, 2026-12-13): quick changes to the site's cards without a new build — a card's icon,
// name and line, or hiding it. Only the developers (DEVS in src/members.js) and the owner («لوحة الأدمن» emails) can
// change them; everybody's site reads them on load (apps/web/src/lib/tweaks.js). Every change is logged and can be undone.
//   POST /tw/all  {}                                                   → {tw: {target: {icon, title, sub, hidden}}}
//   POST /tw/me   {token}                                              → {dev: true|false}
//   POST /tw/set  {token, target, icon?, title?, sub?, hidden?, reset?} → {ok, tw}
//   POST /tw/log  {token}                                              → {log: [{id, target, what, by, at}]}
// target = "ch:<key>" (a challenge card in /challenges) or "game:<key>" (a card in /games). An empty field = the
// card's own value from the code; reset removes every change of that card.
import { accountOf, nameKey } from './account.js';
import { DEVS } from './members.js';

const TARGET = /^(ch|game):[a-z0-9]{1,20}$/;
const ICON = /^[\p{Extended_Pictographic}‍️]{1,8}$/u;
const txt = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);

let ready = false;
async function ensure(env) {
  if (ready) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS site_tweaks (target TEXT PRIMARY KEY, icon TEXT NOT NULL DEFAULT '',
    title TEXT NOT NULL DEFAULT '', sub TEXT NOT NULL DEFAULT '', hidden INTEGER NOT NULL DEFAULT 0, by TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS tweak_log (id INTEGER PRIMARY KEY AUTOINCREMENT, target TEXT NOT NULL,
    what TEXT NOT NULL, by TEXT NOT NULL, at INTEGER NOT NULL)`).run();
  ready = true;
}

export async function devOf(env, token, now) {
  if (!token) return null;
  const a = await accountOf(env, token, now);
  if (!a) return null;
  if (DEVS.map(nameKey).includes(a.uname)) return a;
  const admins = String(env.ADMIN_EMAILS || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
  return a.email && a.email_ok && admins.includes(String(a.email).toLowerCase()) ? a : null;
}

async function all(env) {
  const r = await env.DB.prepare('SELECT target, icon, title, sub, hidden FROM site_tweaks').all();
  const tw = {};
  for (const x of r.results || []) tw[x.target] = { icon: x.icon || '', title: x.title || '', sub: x.sub || '', hidden: !!x.hidden };
  return tw;
}

export async function tweaks(path, body, env, now) {
  await ensure(env);
  const b = body || {};
  if (path === '/tw/all') return [200, { tw: await all(env) }];
  const a = await devOf(env, b.token, now);
  if (path === '/tw/me') return [200, { dev: !!a }];
  if (!a) return [403, { error: 'dev' }];

  if (path === '/tw/set') {
    const target = String(b.target || '');
    if (!TARGET.test(target)) return [400, { error: 'bad' }];
    const old = await env.DB.prepare('SELECT icon, title, sub, hidden FROM site_tweaks WHERE target = ?').bind(target).first();
    let what;
    if (b.reset) {
      await env.DB.prepare('DELETE FROM site_tweaks WHERE target = ?').bind(target).run();
      what = { reset: true, before: old || null };
    } else {
      const v = { icon: old ? old.icon : '', title: old ? old.title : '', sub: old ? old.sub : '', hidden: old ? old.hidden : 0 };
      if (b.icon !== undefined) { const i = String(b.icon || ''); if (i && !ICON.test(i)) return [400, { error: 'icon' }]; v.icon = i; }
      if (b.title !== undefined) v.title = txt(b.title, 40);
      if (b.sub !== undefined) v.sub = txt(b.sub, 120);
      if (b.hidden !== undefined) v.hidden = b.hidden ? 1 : 0;
      await env.DB.prepare(`INSERT INTO site_tweaks (target, icon, title, sub, hidden, by, at) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(target) DO UPDATE SET icon = excluded.icon, title = excluded.title, sub = excluded.sub, hidden = excluded.hidden, by = excluded.by, at = excluded.at`)
        .bind(target, v.icon, v.title, v.sub, v.hidden, a.display, now).run();
      what = { ...v, hidden: !!v.hidden, before: old || null };
    }
    await env.DB.prepare('INSERT INTO tweak_log (target, what, by, at) VALUES (?, ?, ?, ?)').bind(target, JSON.stringify(what), a.display, now).run();
    return [200, { ok: true, tw: await all(env) }];
  }

  if (path === '/tw/log') {
    const r = await env.DB.prepare('SELECT id, target, what, by, at FROM tweak_log ORDER BY id DESC LIMIT 50').all();
    return [200, { log: (r.results || []).map((x) => { let w = {}; try { w = JSON.parse(x.what); } catch (e) { /* old row */ } return { id: x.id, target: x.target, what: w, by: x.by, at: x.at }; }) }];
  }
  return null;
}
