// «فريق التشخيص» (2026-12-08): the diagnosis ward of the «مستشفى البطة» game (/duck-hospital, apps/web/public/games/hospital.js),
// played like House by a team of up to three signed-in students. One opens a room and gets a short code; the others,
// signed in, join with it. The room holds the shared case: the tests each one ordered, the crossed-out diagnoses, the
// votes. Same versioning as «مشروع المجموعة» (src/group.js): a save on top of an old version is refused (409) and the
// game takes the newer state, applies its move again and saves.
//
//   POST /hx/create {token, data}            → {id, code, ver, members}
//   POST /hx/join   {token, code}            → {id, code, ver, data, members}       409 {error:'full'} with 3 in it
//   POST /hx/get    {token, id, ver}         → {ver, members} + {data} when ver is not the latest
//   POST /hx/save   {token, id, data, base}  → {ver}                                 409 {error:'newer', ver} when base is old
//   POST /hx/leave  {token, id}              → {ok}                                  the last one out deletes the room
//
// data is the game's own JSON (the case and the moves, never anything about the account). Only members can read or
// write it. Rooms nobody touched for a day are deleted when a new one is opened.

import { accountOf, allow } from './account.js';

const MAX_DATA = 20000;
const MAX_MEMBERS = 3;
const DAY = 864e5;
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => { const b = crypto.getRandomValues(new Uint8Array(6)); let s = ''; b.forEach((x) => { s += ABC[x % ABC.length]; }); return s; };
const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
const okData = (d) => typeof d === 'string' && d.length > 1 && d.length <= MAX_DATA && (() => { try { const o = JSON.parse(d); return o && typeof o === 'object' && !Array.isArray(o); } catch (e) { return false; } })();

async function members(env, id) {
  const r = await env.DB.prepare('SELECT a.display AS name, p.avatar AS av FROM hx_member m JOIN accounts a ON a.id = m.account LEFT JOIN acct_profile p ON p.account = m.account WHERE m.room = ? ORDER BY m.joined').bind(id).all();
  // the picture only when it is one of the emoji (a photo stays on «حسابي»)
  return (r.results || []).map((x) => ({ name: x.name, av: x.av && x.av.length <= 8 && !/^(https?:|photo)/.test(x.av) ? x.av : '' }));
}
const isMember = (env, id, accountId) => env.DB.prepare('SELECT 1 FROM hx_member WHERE room = ? AND account = ?').bind(id, accountId).first();

export async function hxTeam(path, body, env, now, ip) {
  const b = body || {};
  const a = await accountOf(env, b.token, now);
  if (!a) return [401, { error: 'auth' }];

  if (path === '/hx/create') {
    if (!okData(b.data)) return [400, { error: 'data' }];
    if (!(await allow(env, `hx:new:${a.id}`, 30, DAY, now))) return [429, { error: 'slow' }];
    // old rooms go first (no one played in them for a day)
    await env.DB.prepare('DELETE FROM hx_member WHERE room IN (SELECT id FROM hx_room WHERE at < ?)').bind(now - DAY).run();
    await env.DB.prepare('DELETE FROM hx_room WHERE at < ?').bind(now - DAY).run();
    const id = crypto.randomUUID();
    let code = newCode();
    for (let i = 0; i < 3 && await env.DB.prepare('SELECT 1 FROM hx_room WHERE code = ?').bind(code).first(); i++) code = newCode();
    await env.DB.prepare('INSERT INTO hx_room (id, code, owner, data, ver, at) VALUES (?, ?, ?, ?, 1, ?)').bind(id, code, a.id, b.data, now).run();
    await env.DB.prepare('INSERT INTO hx_member (room, account, joined) VALUES (?, ?, ?)').bind(id, a.id, now).run();
    return [200, { id, code, ver: 1, members: await members(env, id) }];
  }

  if (path === '/hx/join') {
    if (!(await allow(env, `hx:join:${a.id}`, 30, 3600e3, now)) || !(await allow(env, `hx:joinip:${ip}`, 90, 3600e3, now))) return [429, { error: 'slow' }];
    const r = await env.DB.prepare('SELECT * FROM hx_room WHERE code = ?').bind(cleanCode(b.code)).first();
    if (!r) return [404, { error: 'code' }];
    if (!(await isMember(env, r.id, a.id))) {
      const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM hx_member WHERE room = ?').bind(r.id).first();
      if (n && n.n >= MAX_MEMBERS) return [409, { error: 'full' }];
      await env.DB.prepare('INSERT INTO hx_member (room, account, joined) VALUES (?, ?, ?)').bind(r.id, a.id, now).run();
      await env.DB.prepare('UPDATE hx_room SET at = ? WHERE id = ?').bind(now, r.id).run();
    }
    return [200, { id: r.id, code: r.code, ver: r.ver, data: r.data, members: await members(env, r.id) }];
  }

  const id = String(b.id || '');
  if (!id || id.length > 40) return [400, { error: 'id' }];
  if (!(await isMember(env, id, a.id))) return [403, { error: 'member' }];

  if (path === '/hx/get') {
    const r = await env.DB.prepare('SELECT ver, data FROM hx_room WHERE id = ?').bind(id).first();
    if (!r) return [404, { error: 'gone' }];
    const out = { ver: r.ver, members: await members(env, id) };
    if (Number(b.ver) !== r.ver) out.data = r.data;
    return [200, out];
  }

  if (path === '/hx/save') {
    if (!okData(b.data)) return [400, { error: 'data' }];
    const r = await env.DB.prepare('UPDATE hx_room SET data = ?, ver = ver + 1, at = ? WHERE id = ? AND ver = ? RETURNING ver')
      .bind(b.data, now, id, Number(b.base) || 0).first();
    if (!r) {
      const cur = await env.DB.prepare('SELECT ver FROM hx_room WHERE id = ?').bind(id).first();
      return cur ? [409, { error: 'newer', ver: cur.ver }] : [404, { error: 'gone' }];
    }
    return [200, { ver: r.ver }];
  }

  if (path === '/hx/leave') {
    await env.DB.prepare('DELETE FROM hx_member WHERE room = ? AND account = ?').bind(id, a.id).run();
    const left = await env.DB.prepare('SELECT COUNT(*) AS n FROM hx_member WHERE room = ?').bind(id).first();
    if (!left || !left.n) await env.DB.prepare('DELETE FROM hx_room WHERE id = ?').bind(id).run();
    return [200, { ok: true }];
  }

  return null;
}

// an account being deleted leaves its diagnosis rooms (a room left empty goes with it)
export async function hxForget(env, accountId) {
  const r = await env.DB.prepare('SELECT room FROM hx_member WHERE account = ?').bind(accountId).all();
  await env.DB.prepare('DELETE FROM hx_member WHERE account = ?').bind(accountId).run();
  for (const x of r.results || []) {
    const left = await env.DB.prepare('SELECT COUNT(*) AS n FROM hx_member WHERE room = ?').bind(x.room).first();
    if (!left || !left.n) await env.DB.prepare('DELETE FROM hx_room WHERE id = ?').bind(x.room).run();
  }
}
