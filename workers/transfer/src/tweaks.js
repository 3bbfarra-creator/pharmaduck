// «وضع التعديل» (owner, 2026-12-13): developers change the site from the site itself, with no new build — the icon,
// name, line or visibility of any card, menu item or button, the order of lists, page texts, corrections to questions
// and explanations, the announcement bar and whole sections. Only the developers (DEVS in src/devs.js) and the owner
// («لوحة الأدمن» emails) can change things; every visitor's site reads the published changes on load
// (apps/web/src/lib/tweaks.js).
// «تجربة قبل النشر» (owner, same day): every change is saved as a draft first, seen only by developers (their site
// shows drafts on top of the published changes). The owner publishes the drafts with «انشر» (or drops them). Every
// change is logged with what was there before, so it can be undone.
//   POST /tw/all      {token?}                    → {tw}  + for a developer {draft, admin}
//   POST /tw/me       {token}                     → {dev, admin}
//   POST /tw/set      {token, target, icon?, title?, sub?, hidden?, data?, reset?} → {ok, draft}
//   POST /tw/discard  {token, target?}            → {ok, draft}          a developer drops a draft (or all of them)
//   POST /tw/publish  {token}                     → {ok, tw, n}          the owner only
//   POST /tw/log      {token}                     → {log}
//   POST /tw/code     {code, game, id, token?}    → {acts, msg} | {error: none|used|mine|game}
// «أكواد المطورين» (owner, 2026-12-13): a developer makes a code for «أن تكون صيدلياً» (game 'fun') or Mega Duck
// ('mega') and says what it gives. Stored as the tweak code:<sha-256 of the code> (title = the code word, data =
// {game, acts, msg, max}), so it has drafts, «انشر», the log and «رجّع» like every other change. code: targets are
// never sent to visitors (the words stay secret); a visitor's game asks /tw/code. Each device takes a code once;
// `max` > 0 = only the first that many devices. A developer can try drafts and live codes without using them up.
// target: "<kind>:<key>…", e.g. ch:tox, game:dod, menu:lb, nav:games, home:members, part:anatomy.ap1, txt:home_dua,
// q:<hash>, ord:ch, grp:ch, flag:hosp, banner:main. icon/title/sub/hidden are the common fields; `data` holds anything
// else as JSON (an order, a question's corrected fields, the banner's link and end date). An empty field = the site's own.
import { accountOf, nameKey } from './account.js';
import { allDevs } from './devs.js';

const TARGET = /^[a-z]{2,8}(:[A-Za-z0-9_.-]{1,64}){1,3}$/;
const ICON = /^[\p{Extended_Pictographic}‍️]{1,8}$/u;
const txt = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f<>]/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, max);
const COLS = 'target, icon, title, sub, hidden, data, gone';

let ready = false;
async function ensure(env) {
  if (ready) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS tw_items (target TEXT NOT NULL, stage TEXT NOT NULL, icon TEXT NOT NULL DEFAULT '',
    title TEXT NOT NULL DEFAULT '', sub TEXT NOT NULL DEFAULT '', hidden INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL DEFAULT '',
    gone INTEGER NOT NULL DEFAULT 0, by TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL, PRIMARY KEY (target, stage))`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS code_uses (h TEXT NOT NULL, dev TEXT NOT NULL, name TEXT NOT NULL DEFAULT '',
    at INTEGER NOT NULL, PRIMARY KEY (h, dev))`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS tweak_log (id INTEGER PRIMARY KEY AUTOINCREMENT, target TEXT NOT NULL,
    what TEXT NOT NULL, by TEXT NOT NULL, at INTEGER NOT NULL)`).run();
  // the first version (published the same morning) kept live changes in site_tweaks: moved here once
  try {
    await env.DB.prepare(`INSERT OR IGNORE INTO tw_items (target, stage, icon, title, sub, hidden, by, at)
      SELECT target, 'live', icon, title, sub, hidden, by, at FROM site_tweaks`).run();
    await env.DB.prepare('DELETE FROM site_tweaks').run();
  } catch (e) { /* no old table */ }
  ready = true;
}

export const isAdminAcct = (env, a) => !!(a && a.email && a.email_ok && String(env.ADMIN_EMAILS || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean).includes(String(a.email).toLowerCase()));

export async function devOf(env, token, now) {
  if (!token) return null;
  const a = await accountOf(env, token, now);
  if (!a) return null;
  a.isAdmin = isAdminAcct(env, a);
  if (a.isAdmin) return a;
  return (await allDevs(env)).map(nameKey).includes(a.uname) ? a : null;
}

const parse = (s) => { if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } };
const shape = (x) => ({ icon: x.icon || '', title: x.title || '', sub: x.sub || '', hidden: !!x.hidden, data: parse(x.data), ...(x.gone ? { gone: true } : {}) });
async function map(env, stage, priv) {
  const r = await env.DB.prepare(`SELECT ${COLS} FROM tw_items WHERE stage = ?`).bind(stage).all();
  const out = {};
  for (const x of r.results || []) if (priv || !x.target.startsWith('code:')) out[x.target] = shape(x);
  return out;
}
// the key of a code: what the player types, in capitals with single spaces → sha-256, 40 hex characters
export const codeNorm = (c) => String(c || '').toUpperCase().replace(/\s+/g, ' ').trim().slice(0, 40);
export async function codeKey(c) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeNorm(c)));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
}
const row = (env, target, stage) => env.DB.prepare(`SELECT ${COLS} FROM tw_items WHERE target = ? AND stage = ?`).bind(target, stage).first();
const log = (env, target, what, by, now) => env.DB.prepare('INSERT INTO tweak_log (target, what, by, at) VALUES (?, ?, ?, ?)').bind(target, JSON.stringify(what), by, now).run();

export async function tweaks(path, body, env, now) {
  await ensure(env);
  const b = body || {};
  const a = await devOf(env, b.token, now);
  if (path === '/tw/all') {
    const out = { tw: await map(env, 'live', !!a) };
    if (a) { out.draft = await map(env, 'draft', true); out.admin = a.isAdmin; }
    return [200, out];
  }
  if (path === '/tw/code') {
    const word = codeNorm(b.code), id = String(b.id || '').replace(/[^a-z0-9]/g, '').slice(0, 40);
    if (!word || !id) return [400, { error: 'bad' }];
    const h = await codeKey(word), target = 'code:' + h;
    let x = a ? await row(env, target, 'draft') : null;
    if (!x || x.gone) x = await row(env, target, 'live');
    const d = x && !x.gone && !x.hidden ? parse(x.data) : null;
    if (!d || !Array.isArray(d.acts)) return [404, { error: 'none' }];
    if (d.game !== String(b.game || '')) return [409, { error: 'game', game: d.game }];
    const out = { acts: d.acts, msg: d.msg || '', ...(a ? { dev: true } : {}) };
    if (a) return [200, out];   // a developer trying it: not counted
    const mine = await env.DB.prepare('SELECT 1 FROM code_uses WHERE h = ? AND dev = ?').bind(h, id).first();
    if (mine) return [409, { error: 'mine' }];
    const max = Math.max(0, Math.floor(Number(d.max) || 0));
    const name = txt(b.name, 24);
    // one INSERT that only goes in while there is room: two students at the same moment can't both take the last one
    const won = await env.DB.prepare(`INSERT INTO code_uses (h, dev, name, at) SELECT ?, ?, ?, ?
      WHERE ? = 0 OR (SELECT COUNT(*) FROM code_uses WHERE h = ?) < ? RETURNING dev`).bind(h, id, name, now, max, h, max).first();
    if (!won) return [409, { error: 'used' }];
    return [200, out];
  }
  if (path === '/tw/me') return [200, { dev: !!a, admin: !!(a && a.isAdmin) }];
  if (!a) return [403, { error: 'dev' }];

  if (path === '/tw/set') {
    const target = String(b.target || '');
    if (!TARGET.test(target)) return [400, { error: 'bad' }];
    const live = await row(env, target, 'live'), draft = await row(env, target, 'draft');
    const base = draft || live;
    if (target.startsWith('code:') && !b.reset) {   // the key is always the code word's own hash
      const word = b.title !== undefined ? codeNorm(b.title) : (base && !base.gone ? base.title : '');
      if (!word || target !== 'code:' + await codeKey(word)) return [400, { error: 'bad' }];
    }
    if (b.reset) {
      if (live) {
        await env.DB.prepare(`INSERT INTO tw_items (target, stage, gone, by, at) VALUES (?, 'draft', 1, ?, ?)
          ON CONFLICT(target, stage) DO UPDATE SET icon = '', title = '', sub = '', hidden = 0, data = '', gone = 1, by = excluded.by, at = excluded.at`).bind(target, a.display, now).run();
      } else await env.DB.prepare("DELETE FROM tw_items WHERE target = ? AND stage = 'draft'").bind(target).run();
      await log(env, target, { reset: true, before: base ? shape(base) : null }, a.display, now);
      return [200, { ok: true, draft: await map(env, 'draft', true) }];
    }
    const long = /^(txt|banner|q|note|dom)$/.test(target.split(':')[0]);
    const v = { icon: base && !base.gone ? base.icon : '', title: base && !base.gone ? base.title : '', sub: base && !base.gone ? base.sub : '',
      hidden: base && !base.gone ? base.hidden : 0, data: base && !base.gone ? base.data : '' };
    if (b.icon !== undefined) { const i = String(b.icon || ''); if (i && !ICON.test(i)) return [400, { error: 'icon' }]; v.icon = i; }
    if (b.title !== undefined) v.title = txt(b.title, long ? 1500 : 60);
    if (b.sub !== undefined) v.sub = txt(b.sub, long ? 1500 : 160);
    if (b.hidden !== undefined) v.hidden = b.hidden ? 1 : 0;
    if (b.data !== undefined) {
      const d = b.data == null ? '' : JSON.stringify(b.data);
      if (d.length > 20000) return [400, { error: 'big' }];
      v.data = d;
    }
    await env.DB.prepare(`INSERT INTO tw_items (target, stage, icon, title, sub, hidden, data, gone, by, at) VALUES (?, 'draft', ?, ?, ?, ?, ?, 0, ?, ?)
      ON CONFLICT(target, stage) DO UPDATE SET icon = excluded.icon, title = excluded.title, sub = excluded.sub, hidden = excluded.hidden,
      data = excluded.data, gone = 0, by = excluded.by, at = excluded.at`).bind(target, v.icon, v.title, v.sub, v.hidden, v.data, a.display, now).run();
    await log(env, target, { ...shape(v), before: base ? shape(base) : null }, a.display, now);
    return [200, { ok: true, draft: await map(env, 'draft', true) }];
  }

  if (path === '/tw/discard') {
    const target = b.target ? String(b.target) : '';
    if (target && !TARGET.test(target)) return [400, { error: 'bad' }];
    if (target) await env.DB.prepare("DELETE FROM tw_items WHERE target = ? AND stage = 'draft'").bind(target).run();
    else await env.DB.prepare("DELETE FROM tw_items WHERE stage = 'draft'").run();
    await log(env, target || '*', { discard: true }, a.display, now);
    return [200, { ok: true, draft: await map(env, 'draft', true) }];
  }

  if (path === '/tw/publish') {
    if (!a.isAdmin) return [403, { error: 'admin' }];
    const d = (await env.DB.prepare(`SELECT ${COLS}, by FROM tw_items WHERE stage = 'draft'`).all()).results || [];
    for (const x of d) {
      if (x.gone) await env.DB.prepare("DELETE FROM tw_items WHERE target = ? AND stage = 'live'").bind(x.target).run();
      else {
        await env.DB.prepare(`INSERT INTO tw_items (target, stage, icon, title, sub, hidden, data, gone, by, at) VALUES (?, 'live', ?, ?, ?, ?, ?, 0, ?, ?)
          ON CONFLICT(target, stage) DO UPDATE SET icon = excluded.icon, title = excluded.title, sub = excluded.sub, hidden = excluded.hidden,
          data = excluded.data, by = excluded.by, at = excluded.at`).bind(x.target, x.icon, x.title, x.sub, x.hidden, x.data, x.by, now).run();
      }
    }
    await env.DB.prepare("DELETE FROM tw_items WHERE stage = 'draft'").run();
    if (d.length) await log(env, '*', { publish: d.length }, a.display, now);
    return [200, { ok: true, tw: await map(env, 'live', true), n: d.length }];
  }

  if (path === '/tw/codeuses') {   // how many devices took each live code, and who first
    const r = await env.DB.prepare('SELECT h, COUNT(*) AS n, MIN(at) AS first FROM code_uses GROUP BY h').all();
    const out = {};
    for (const x of r.results || []) out['code:' + x.h] = { n: x.n, first: x.first };
    return [200, { uses: out }];
  }

  if (path === '/tw/log') {
    const r = await env.DB.prepare('SELECT id, target, what, by, at FROM tweak_log ORDER BY id DESC LIMIT 80').all();
    return [200, { log: (r.results || []).map((x) => ({ id: x.id, target: x.target, what: parse(x.what) || {}, by: x.by, at: x.at })) }];
  }
  return null;
}
