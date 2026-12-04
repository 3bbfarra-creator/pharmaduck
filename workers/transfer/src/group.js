// «مشروع المجموعة» (2026-12-04): the graduation-project helper (/grad-project) shared by a group of students.
// One student shares the project from their account and gets a code; the others, signed in, join with it. Everyone
// then edits the same project. Each save has a version number, like the account's progress: a save on top of an old
// version is refused (409) and the page merges and tries again.
//
//   POST /grp/create {token, data}            → {id, code, ver, members}
//   POST /grp/join   {token, code}            → {id, code, ver, data, by, at, members}
//   POST /grp/get    {token, id, ver}         → {ver, members, by, at} + {data} when ver is not the latest
//   POST /grp/save   {token, id, data, base}  → {ver, at}               409 {error:'newer', ver} when base is old
//   POST /grp/leave  {token, id}              → {ok}                    the last one out deletes the project
//
// data is the page's own JSON (the project, never anything about the account). Only members can read or write it.

import { accountOf, allow } from './account.js';

const MAX_DATA = 300000;
const MAX_MEMBERS = 30;   // a ceiling against abuse only: the group grows as students join (2026-12-04)
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => { const b = crypto.getRandomValues(new Uint8Array(8)); let s = ''; b.forEach((x) => { s += ABC[x % ABC.length]; }); return s; };
const newId = () => crypto.randomUUID();
const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
const okData = (d) => typeof d === 'string' && d.length > 1 && d.length <= MAX_DATA && (() => { try { const o = JSON.parse(d); return o && typeof o === 'object' && !Array.isArray(o); } catch (e) { return false; } })();

async function members(env, id) {
  const r = await env.DB.prepare('SELECT a.display AS name, m.joined FROM rg_member m JOIN accounts a ON a.id = m.account WHERE m.grp = ? ORDER BY m.joined').bind(id).all();
  return (r.results || []).map((x) => x.name);
}
const isMember = (env, id, accountId) => env.DB.prepare('SELECT 1 FROM rg_member WHERE grp = ? AND account = ?').bind(id, accountId).first();

export async function group(path, body, env, now, ip) {
  const b = body || {};
  const a = await accountOf(env, b.token, now);
  if (!a) return [401, { error: 'auth' }];

  if (path === '/grp/create') {
    if (!okData(b.data)) return [400, { error: 'data' }];
    if (!(await allow(env, `grp:new:${a.id}`, 10, 864e5, now))) return [429, { error: 'slow' }];
    const id = newId();
    let code = newCode();
    for (let i = 0; i < 3 && await env.DB.prepare('SELECT 1 FROM rg_group WHERE code = ?').bind(code).first(); i++) code = newCode();
    await env.DB.prepare('INSERT INTO rg_group (id, code, owner, data, ver, at, by) VALUES (?, ?, ?, ?, 1, ?, ?)').bind(id, code, a.id, b.data, now, a.display).run();
    await env.DB.prepare('INSERT INTO rg_member (grp, account, joined) VALUES (?, ?, ?)').bind(id, a.id, now).run();
    return [200, { id, code, ver: 1, at: now, by: a.display, members: [a.display] }];
  }

  if (path === '/grp/join') {
    // codes are 8 letters from 31; wrong guesses are still counted per account and per network
    if (!(await allow(env, `grp:join:${a.id}`, 20, 3600e3, now)) || !(await allow(env, `grp:joinip:${ip}`, 60, 3600e3, now))) return [429, { error: 'slow' }];
    const g = await env.DB.prepare('SELECT * FROM rg_group WHERE code = ?').bind(cleanCode(b.code)).first();
    if (!g) return [404, { error: 'code' }];
    if (!(await isMember(env, g.id, a.id))) {
      const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM rg_member WHERE grp = ?').bind(g.id).first();
      if (n && n.n >= MAX_MEMBERS) return [409, { error: 'full' }];
      await env.DB.prepare('INSERT INTO rg_member (grp, account, joined) VALUES (?, ?, ?)').bind(g.id, a.id, now).run();
    }
    return [200, { id: g.id, code: g.code, ver: g.ver, data: g.data, by: g.by, at: g.at, members: await members(env, g.id) }];
  }

  const id = String(b.id || '');
  if (!id || id.length > 40) return [400, { error: 'id' }];
  if (!(await isMember(env, id, a.id))) return [403, { error: 'member' }];

  if (path === '/grp/get') {
    const g = await env.DB.prepare('SELECT code, ver, data, by, at FROM rg_group WHERE id = ?').bind(id).first();
    if (!g) return [404, { error: 'gone' }];
    const out = { code: g.code, ver: g.ver, by: g.by, at: g.at, members: await members(env, id) };
    if (Number(b.ver) !== g.ver) out.data = g.data;
    return [200, out];
  }

  if (path === '/grp/save') {
    if (!okData(b.data)) return [400, { error: 'data' }];
    const r = await env.DB.prepare('UPDATE rg_group SET data = ?, ver = ver + 1, at = ?, by = ? WHERE id = ? AND ver = ? RETURNING ver')
      .bind(b.data, now, a.display, id, Number(b.base) || 0).first();
    if (!r) {
      const cur = await env.DB.prepare('SELECT ver FROM rg_group WHERE id = ?').bind(id).first();
      return cur ? [409, { error: 'newer', ver: cur.ver }] : [404, { error: 'gone' }];
    }
    return [200, { ver: r.ver, at: now }];
  }

  if (path === '/grp/leave') {
    await env.DB.prepare('DELETE FROM rg_member WHERE grp = ? AND account = ?').bind(id, a.id).run();
    const left = await env.DB.prepare('SELECT COUNT(*) AS n FROM rg_member WHERE grp = ?').bind(id).first();
    if (!left || !left.n) await env.DB.prepare('DELETE FROM rg_group WHERE id = ?').bind(id).run();
    return [200, { ok: true }];
  }

  return null;
}

// an account being deleted leaves its groups (a group left empty goes with it)
export async function groupForget(env, accountId) {
  const r = await env.DB.prepare('SELECT grp FROM rg_member WHERE account = ?').bind(accountId).all();
  await env.DB.prepare('DELETE FROM rg_member WHERE account = ?').bind(accountId).run();
  for (const x of r.results || []) {
    const left = await env.DB.prepare('SELECT COUNT(*) AS n FROM rg_member WHERE grp = ?').bind(x.grp).first();
    if (!left || !left.n) await env.DB.prepare('DELETE FROM rg_group WHERE id = ?').bind(x.grp).run();
  }
}
