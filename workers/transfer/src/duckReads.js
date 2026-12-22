// Quack's own ceiling on D1 reads (owner, 2026-12-22: «اعمل السقف اليومي لقراءات كواك»). The free plan counts every row a query goes
// over, 5 million a day for all the account's databases together, pharmaduck.com's too, and that day Quack used them all up.
// So Quack adds up what D1 says each of its queries read (duck_use, who = '!rows') and stops by itself at DUCK_READS_DAY, in
// this order: the prepared answers at 40% of it, the Drive library search at 80% (answers go on from the site's notes), then all.
// Not counted: the library loads of the GitHub workflows, and up to FLUSH rows an idle worker had not written down yet.
const WHO = '!rows', FLUSH = 1000;
const PART = { night: 0.4, lib: 0.8, all: 1 };
let day = '', total = null, mine = 0;   // total: as D1 last said · mine: read here since then
const add = (r) => { mine += +(r && r.meta && r.meta.rows_read) || 0; return r; };
const wrap = (st) => ({
  st, bind: (...a) => wrap(st.bind(...a)), all: async () => add(await st.all()), run: async () => add(await st.run()),
  // D1 gives no count with first(): every one of Quack's is a lookup by key, one row
  first: async (c) => { mine++; return c === undefined ? st.first() : st.first(c); },
});
export const metered = (env) => {
  if (!env.DB || env.DB.metered) return env;
  const db = env.DB;
  return Object.assign(Object.create(env), { DB: { metered: true, prepare: (q) => wrap(db.prepare(q)), batch: async (l) => { const r = await db.batch(l.map((x) => x.st || x)); (r || []).forEach(add); return r; } } });
};
export const capReads = (env) => +env.DUCK_READS_DAY || 2500000;
export const readsNow = () => (total || 0) + mine;
export const roomFor = (env, what) => readsNow() < capReads(env) * PART[what];
export const outOfReads = (e) => /daily row read limit/i.test(String((e && e.message) || e));   // D1's own limit, whoever used it up
export async function startReads(env, now) {
  const d = new Date(now).toISOString().slice(0, 10);
  if (d !== day) { day = d; total = null; mine = 0; }
  if (total !== null) return;
  const r = await env.DB.prepare('SELECT n FROM duck_use WHERE who = ? AND day = ?').bind(WHO, day).first();
  if (total === null) total = (r && r.n) || 0;
}
export async function saveReads(env) {
  if (mine < FLUSH) return;
  const n = mine, d = day; mine = 0;
  try {
    const r = await env.DB.prepare('INSERT INTO duck_use (who, day, n) VALUES (?, ?, ?) ON CONFLICT (who, day) DO UPDATE SET n = n + excluded.n RETURNING n').bind(WHO, d, n).first();
    if (d === day) total = (r && r.n) || (total || 0) + n;
  } catch (e) { if (d === day) mine += n; }
}
