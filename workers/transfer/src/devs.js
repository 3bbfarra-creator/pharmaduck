// The site's developers (owner, 2026-12-13): «حسابي» usernames as typed at sign-up (compared with nameKey, so case,
// spaces and - _ . don't matter). They are listed under «المطورين» on /members in this order (the first one wears the
// gold crown, MembersPage.jsx) and can use «وضع التعديل» (src/tweaks.js) — drafts only; publishing and «لوحة الأدمن»
// stay the owner's (ADMIN_EMAILS), whatever this list says.
export const DEVS = ['AqeelNj', 'Abdulrahman Al-Farra', 'FARAJ', 'ALAAELDDIN'];

// «أضف مطوّر» (owner, 2026-12-13): the owner adds developers from /members without a code change. They are kept in
// dev_extra and come after the names above (only the names above are fixed; an added one can be taken off again).
let extraReady = false;
async function ensureExtra(env) {
  if (extraReady) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS dev_extra (k TEXT PRIMARY KEY, name TEXT NOT NULL, added INTEGER NOT NULL)').run();
  extraReady = true;
}
export async function extraDevs(env) {
  try {
    await ensureExtra(env);
    const r = await env.DB.prepare('SELECT k, name FROM dev_extra ORDER BY added ASC').all();
    return (r.results || []).map((x) => ({ k: x.k, name: x.name }));
  } catch (e) { return []; }
}
// every developer's name, the fixed ones first
export async function allDevs(env) { return [...DEVS, ...(await extraDevs(env)).map((x) => x.name)]; }
export async function addDev(env, k, name, now) {
  await ensureExtra(env);
  await env.DB.prepare('INSERT OR IGNORE INTO dev_extra (k, name, added) VALUES (?, ?, ?)').bind(k, name, now).run();
}
export async function delDev(env, k) {
  await ensureExtra(env);
  await env.DB.prepare('DELETE FROM dev_extra WHERE k = ?').bind(k).run();
}
