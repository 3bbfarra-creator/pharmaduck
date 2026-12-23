// «ابني تحدي» (owner, 2026-12-13): challenges a developer builds on the site itself (apps/web/src/pages/BuilderPage.jsx,
// rules in apps/web/src/lib/builder/rules.js), with no AI and no new build. Kept here as JSON; the site runs them with
// one shared engine (/c/<slug>, CustomChallenge.jsx) and shows their cards on /challenges.
// Like «وضع التعديل»: a developer saves drafts (seen by developers only), the owner publishes.
//   POST /dc/list     {token?}                       → {live: [meta], draft?: [meta]}      meta = {slug, title, en, grp, icon, by, at, for, sub}
//   (2026-12-14) `for`: the challenge a game sits inside (grp 'pgx', «لعبة جوّا تحدي»), column tgt
//   POST /dc/get      {slug, token?, draft?}          → {ch}                                 the published one (or the draft, developers)
//   POST /dc/save     {token, slug, ch}               → {ok}                                 a developer's draft
//   POST /dc/discard  {token, slug}                   → {ok}                                 drop the draft
//   POST /dc/publish  {token, slug}                   → {ok}                                 the owner: the draft goes live
//   POST /dc/unpublish {token, slug}                  → {ok}                                 the owner: off the site (the draft stays)
//   (2026-12-19, owner: «ينشر هالصفحة للتجريب بس… بتظهر بس للمطورين») a third stage 'trial': any developer copies his draft
//   there and sees it in its real place on the site; /dc/list gives developers `trial`, /dc/get serves it to developers
//   before the live one. Publishing or deleting the challenge drops its trial copy.
//   POST /dc/trial    {token, slug}                   → {ok}                                 the draft, for developers only
//   POST /dc/untrial  {token, slug}                   → {ok}                                 off the trial
//   /dc/save of a slug on trial updates the trial copy too (answers {ok, trial: true})
// «نسخ سابقة» (owner, 2026-12-19): every save keeps the version it replaces in dev_chal_hist (the last HIST_KEEP per slug)
// «الرابط» و«صورة الغلاف» (owner, 2026-12-23): ch.link is the address students see (/c/library); the slug stays the item's id, so
// saves, boards and old links keep working. /dc/get answers to either. ch.cover is its link-preview picture (a data: JPEG, or
// a picture of the site, «/og/….jpg»), served to chat apps by sharePage() below:
//   GET  /og/c/<link or slug>   the preview tags (asked by apps/web/public/share.php and the test site's function)
//   GET  /og/pic/<slug>.jpg     the picture
//   POST /dc/hist     {token, slug}                   → {rows: [{id, at, by, title, size}]}  newest first
//   POST /dc/histget  {token, slug, id}               → {ch}                                 that version, to load in the tool (saved only when the developer saves)
//   POST /dc/dict     {token}                          → {dict: {en: ar}}                     «ابني التحدي كامل»: Arabic titles developers wrote
//   POST /dc/learn    {token, pairs: [[en, ar]]}       → {ok}                                 learned at once for every challenge after it
// The learned dictionary is one row (slug '_dict', stage 'dict'), so /dc/list (live/draft only) never shows it.
// «لوحة المتصدرين» of a game made in «صانع الألعاب» (2026-12-14), open to every visitor of a published game:
//   POST /dc/score    {slug, id, name?, token?, score}   → {ok}            keeps the best score of this device (or account)
//   POST /dc/top      {slug, id, token?}                 → {rows: [{name, score, me?}], me?: {rank, score}}   the top 10
// One row per account when signed in (its name with ✓), else per device with the typed name. Table ge_board.
import { devOf } from './tweaks.js';
import { accountOf } from './account.js';

const SLUG = /^[a-z][a-z0-9-]{1,40}$/;
const MAX = 1800000;   // D1 keeps up to 2 MB in a row
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);

let ready = false;
async function ensure(env) {
  if (ready) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS dev_chal (slug TEXT NOT NULL, stage TEXT NOT NULL, title TEXT NOT NULL, en TEXT NOT NULL DEFAULT '',
    grp TEXT NOT NULL DEFAULT '', icon TEXT NOT NULL DEFAULT '', data TEXT NOT NULL, by TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL, tgt TEXT NOT NULL DEFAULT '', PRIMARY KEY (slug, stage))`).run();
  try { await env.DB.prepare("ALTER TABLE dev_chal ADD COLUMN tgt TEXT NOT NULL DEFAULT ''").run(); } catch (e) { /* already there */ }
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS ge_board (slug TEXT NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL DEFAULT '', score INTEGER NOT NULL,
    at INTEGER NOT NULL, PRIMARY KEY (slug, id))`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS dev_chal_hist (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL, title TEXT NOT NULL DEFAULT '',
    data TEXT NOT NULL, by TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL)`).run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS dev_chal_hist_slug ON dev_chal_hist (slug, id)').run();
  ready = true;
}
const HIST_KEEP = 15;
// the version a save replaces: the draft, else the published one (its first edit after publishing)
async function keepOld(env, slug) {
  const old = (await env.DB.prepare("SELECT title, data, by, at FROM dev_chal WHERE slug = ? AND stage = 'draft'").bind(slug).first())
    || (await env.DB.prepare("SELECT title, data, by, at FROM dev_chal WHERE slug = ? AND stage = 'live'").bind(slug).first());
  if (!old) return;
  const last = await env.DB.prepare('SELECT data FROM dev_chal_hist WHERE slug = ? ORDER BY id DESC LIMIT 1').bind(slug).first();
  if (last && last.data === old.data) return;
  await env.DB.prepare('INSERT INTO dev_chal_hist (slug, title, data, by, at) VALUES (?, ?, ?, ?, ?)').bind(slug, old.title, old.data, old.by, old.at).run();
  await env.DB.prepare('DELETE FROM dev_chal_hist WHERE slug = ? AND id NOT IN (SELECT id FROM dev_chal_hist WHERE slug = ? ORDER BY id DESC LIMIT ?)').bind(slug, slug, HIST_KEEP).run();
}
const ID = /^[a-z0-9]{8,40}$/;
const boardName = (v) => clean(v, 18).replace(/https?:\/\/\S+|www\.\S+/gi, '').replace(/[✓✔☑✅]/g, '').trim();
// the row a score belongs to: the account's when signed in (a.id), else the device's
async function boardRow(env, b, now) {
  let a = null;
  if (b.token) { try { a = await accountOf(env, b.token, now); } catch (e) { a = null; } }
  if (a) return { id: 'a' + String(a.id).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30), name: `${clean(a.display, 18)} ✓` };
  const id = String(b.id || '');
  return ID.test(id) ? { id: 'd' + id, name: boardName(b.name) || 'زائر' } : null;
}
async function gameBoard(path, b, env, now) {
  const slug = String(b.slug || '');
  if (!/^g-[a-z0-9-]{1,40}$/.test(slug)) return [400, { error: 'bad' }];
  if (!(await env.DB.prepare("SELECT 1 FROM dev_chal WHERE slug = ? AND stage = 'live'").bind(slug).first())) return [404, { error: 'none' }];
  const me = await boardRow(env, b, now);
  if (path === '/dc/score') {
    const score = Math.floor(Number(b.score) || 0);
    if (!me || score <= 0 || score > 1e6) return [400, { error: 'bad' }];
    await env.DB.prepare(`INSERT INTO ge_board (slug, id, name, score, at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(slug, id) DO UPDATE SET name = excluded.name, score = MAX(ge_board.score, excluded.score), at = CASE WHEN excluded.score > ge_board.score THEN excluded.at ELSE ge_board.at END`)
      .bind(slug, me.id, me.name, score, now).run();
    return [200, { ok: true }];
  }
  const rows = ((await env.DB.prepare('SELECT id, name, score FROM ge_board WHERE slug = ? ORDER BY score DESC, at ASC LIMIT 10').bind(slug).all()).results || [])
    .map((r) => ({ name: r.name, score: r.score, ...(me && r.id === me.id ? { me: true } : {}) }));
  let mine = null;
  if (me) {
    const r = await env.DB.prepare('SELECT score, at FROM ge_board WHERE slug = ? AND id = ?').bind(slug, me.id).first();
    if (r) {
      const above = await env.DB.prepare('SELECT COUNT(*) AS n FROM ge_board WHERE slug = ? AND (score > ? OR (score = ? AND at < ?))').bind(slug, r.score, r.score, r.at).first();
      mine = { rank: ((above && above.n) || 0) + 1, score: r.score };
    }
  }
  return [200, { rows, ...(mine ? { me: mine } : {}) }];
}
// sub: an outside page's «سطر تحت الاسم», shown under its name in the menu (owner, 2026-12-19)
const metas = async (env, stage) => ((await env.DB.prepare("SELECT slug, title, en, grp, icon, by, at, tgt, CASE WHEN json_valid(data) THEN json_extract(data, '$.sub') END AS sub, CASE WHEN json_valid(data) THEN json_extract(data, '$.link') END AS link FROM dev_chal WHERE stage = ? ORDER BY at").bind(stage).all()).results || [])
  .map(({ tgt, sub, link, ...m }) => ({ ...m, ...(link ? { link } : {}), ...(tgt ? { for: tgt } : {}), ...(typeof sub === 'string' && sub.trim() ? { sub: sub.trim().slice(0, 80) } : {}) }));

// the item a /c/ address opens: by its slug, else by its link
async function rowOf(env, key, stage) {
  return (await env.DB.prepare('SELECT * FROM dev_chal WHERE slug = ? AND stage = ?').bind(key, stage).first())
    || env.DB.prepare("SELECT * FROM dev_chal WHERE stage = ? AND CASE WHEN json_valid(data) THEN json_extract(data, '$.link') END = ? LIMIT 1").bind(stage, key).first();
}
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// published items only: a draft's name never reaches a preview. null = no such page
export async function sharePage(path, env, site, self) {
  const m = path.match(/^\/og\/(c|pic)\/([a-z][a-z0-9-]{1,40})(?:\.jpg)?$/);
  if (!m) return null;
  await ensure(env);
  const r = await rowOf(env, m[2], 'live');
  if (!r) return null;
  let ch = {};
  try { ch = JSON.parse(r.data) || {}; } catch (e) { /* the name alone */ }
  const cover = String(ch.cover || '');
  const own = cover.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
  if (m[1] === 'pic') {
    if (!own) return null;
    return new Response(Uint8Array.from(atob(own[1]), (c) => c.charCodeAt(0)), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=604800' } });
  }
  const ready = /^\/og\/[\w-]+\.jpg$/.test(cover) ? cover : /^g-/.test(r.slug) ? '/og/games.jpg' : /^u-/.test(r.slug) ? '/og/challenges.jpg' : '/og-image.png';
  const img = own ? `${self}/og/pic/${r.slug}.jpg?v=${r.at}` : `${site}${ready}?v=${r.at}`;
  const title = `${r.title} | الملخصات الجامدة`, desc = clean(ch.sub, 200) || 'من الملخصات الجامدة لطلاب الصيدلة.';
  const tags = [['og:type', 'website'], ['og:site_name', 'الملخصات الجامدة'], ['og:locale', 'ar_AR'], ['og:title', title], ['og:description', desc], ['og:image', img],
    ['og:image:width', '1200'], ['og:image:height', '630']].map(([k, v]) => `<meta property="${k}" content="${escAttr(v)}">`).join('')
    + [['description', desc], ['twitter:card', 'summary_large_image'], ['twitter:title', title], ['twitter:description', desc], ['twitter:image', img]].map(([k, v]) => `<meta name="${k}" content="${escAttr(v)}">`).join('');
  return new Response(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${escAttr(title)}</title>${tags}</head><body>${escAttr(title)}</body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export async function devChal(path, body, env, now) {
  await ensure(env);
  const b = body || {};
  const a = b.token ? await devOf(env, b.token, now) : null;
  if (path === '/dc/score' || path === '/dc/top') return gameBoard(path, b, env, now);
  const slug = String(b.slug || '');
  if (path === '/dc/list') return [200, { live: await metas(env, 'live'), ...(a ? { draft: await metas(env, 'draft'), trial: await metas(env, 'trial'), admin: !!a.isAdmin } : {}) }];
  if (path === '/dc/get') {
    if (!SLUG.test(slug)) return [400, { error: 'bad' }];
    const want = a ? (b.draft ? ['draft', 'trial', 'live'] : ['trial', 'live']) : ['live'];
    for (const st of want) {
      const r = await rowOf(env, slug, st);
      if (r) { try { const ch = JSON.parse(r.data); if (!a) delete ch.cover; return [200, { ch, slug: r.slug, stage: st }]; } catch (e) { return [500, { error: 'data' }]; } }
    }
    return [404, { error: 'none' }];
  }
  if (!a) return [403, { error: 'dev' }];
  if (path === '/dc/dict' || path === '/dc/learn') {
    const r = await env.DB.prepare("SELECT data FROM dev_chal WHERE slug = '_dict' AND stage = 'dict'").first();
    let dict = {};
    try { dict = r ? JSON.parse(r.data) || {} : {}; } catch (e) { dict = {}; }
    if (path === '/dc/dict') return [200, { dict }];
    const pairs = Array.isArray(b.pairs) ? b.pairs.slice(0, 200) : [];
    let n = 0;
    for (const p of pairs) {
      const en = clean(Array.isArray(p) ? p[0] : '', 120).toLowerCase(), ar = clean(Array.isArray(p) ? p[1] : '', 120);
      if (!en || !/[\u0600-\u06ff]/.test(ar)) continue;
      dict[en] = ar; n++;
    }
    if (n) {
      const data = JSON.stringify(dict);
      if (data.length > MAX) return [400, { error: 'big' }];
      await env.DB.prepare(`INSERT INTO dev_chal (slug, stage, title, en, grp, icon, data, by, at) VALUES ('_dict', 'dict', 'dict', '', '', '', ?, ?, ?)
        ON CONFLICT(slug, stage) DO UPDATE SET data = excluded.data, by = excluded.by, at = excluded.at`).bind(data, a.display, now).run();
    }
    return [200, { ok: true, n }];
  }
  if (!SLUG.test(slug)) return [400, { error: 'bad' }];

  if (path === '/dc/save') {
    const ch = b.ch;
    if (!ch || typeof ch !== 'object' || !ch.title) return [400, { error: 'bad' }];
    const data = JSON.stringify(ch);
    if (data.length > MAX) return [400, { error: 'big' }];
    if (ch.link) {   // one address, one item
      if (!SLUG.test(String(ch.link))) return [400, { error: 'link' }];
      const taken = await env.DB.prepare("SELECT 1 FROM dev_chal WHERE slug != ?1 AND (slug = ?2 OR CASE WHEN json_valid(data) THEN json_extract(data, '$.link') END = ?2) LIMIT 1").bind(slug, ch.link).first();
      if (taken) return [409, { error: 'link' }];
    }
    const same = await env.DB.prepare("SELECT 1 FROM dev_chal WHERE slug = ? AND stage = 'draft' AND data = ?").bind(slug, data).first();
    if (!same) await keepOld(env, slug);
    await env.DB.prepare(`INSERT INTO dev_chal (slug, stage, title, en, grp, icon, data, by, at, tgt) VALUES (?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug, stage) DO UPDATE SET title = excluded.title, en = excluded.en, grp = excluded.grp, icon = excluded.icon, data = excluded.data, by = excluded.by, at = excluded.at, tgt = excluded.tgt`)
      .bind(slug, clean(ch.title, 60), clean(ch.en, 80), clean(ch.grp, 10), clean(ch.icon, 12), data, a.display, now, ch.grp === 'pgx' ? clean(ch.for, 60).replace(/[^a-z0-9-]/g, '') : '').run();
    // (owner, 2026-12-19: «خلي احفظ مسودة تحدّث التجريب لحالها») a draft that is on trial updates its trial copy too
    const t = await env.DB.prepare(`UPDATE dev_chal SET title = (SELECT title FROM dev_chal WHERE slug = ?1 AND stage = 'draft'), en = (SELECT en FROM dev_chal WHERE slug = ?1 AND stage = 'draft'),
      grp = (SELECT grp FROM dev_chal WHERE slug = ?1 AND stage = 'draft'), icon = (SELECT icon FROM dev_chal WHERE slug = ?1 AND stage = 'draft'), data = ?2, by = ?3, at = ?4,
      tgt = (SELECT tgt FROM dev_chal WHERE slug = ?1 AND stage = 'draft') WHERE slug = ?1 AND stage = 'trial'`).bind(slug, data, a.display, now).run();
    return [200, { ok: true, ...(t && t.meta && t.meta.changes ? { trial: true } : {}) }];
  }
  if (path === '/dc/hist') {
    const rows = ((await env.DB.prepare('SELECT id, at, by, title, length(data) AS size FROM dev_chal_hist WHERE slug = ? ORDER BY id DESC LIMIT ?').bind(slug, HIST_KEEP).all()).results || []);
    return [200, { rows }];
  }
  if (path === '/dc/histget') {
    const r = await env.DB.prepare('SELECT data FROM dev_chal_hist WHERE slug = ? AND id = ?').bind(slug, Math.floor(Number(b.id) || 0)).first();
    if (!r) return [404, { error: 'none' }];
    try { return [200, { ch: JSON.parse(r.data) }]; } catch (e) { return [500, { error: 'data' }]; }
  }
  if (path === '/dc/trial') {
    const r = await env.DB.prepare("SELECT * FROM dev_chal WHERE slug = ? AND stage = 'draft'").bind(slug).first();
    if (!r) return [404, { error: 'none' }];
    await env.DB.prepare(`INSERT INTO dev_chal (slug, stage, title, en, grp, icon, data, by, at, tgt) VALUES (?, 'trial', ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug, stage) DO UPDATE SET title = excluded.title, en = excluded.en, grp = excluded.grp, icon = excluded.icon, data = excluded.data, by = excluded.by, at = excluded.at, tgt = excluded.tgt`)
      .bind(slug, r.title, r.en, r.grp, r.icon, r.data, a.display, now, r.tgt || '').run();
    return [200, { ok: true }];
  }
  if (path === '/dc/untrial') {
    await env.DB.prepare("DELETE FROM dev_chal WHERE slug = ? AND stage = 'trial'").bind(slug).run();
    return [200, { ok: true }];
  }
  if (path === '/dc/discard') {
    await env.DB.prepare("DELETE FROM dev_chal WHERE slug = ? AND stage = 'draft'").bind(slug).run();
    return [200, { ok: true }];
  }
  if (!a.isAdmin) return [403, { error: 'admin' }];
  if (path === '/dc/publish') {
    const r = await env.DB.prepare("SELECT * FROM dev_chal WHERE slug = ? AND stage = 'draft'").bind(slug).first();
    if (!r) return [404, { error: 'none' }];
    await env.DB.prepare(`INSERT INTO dev_chal (slug, stage, title, en, grp, icon, data, by, at, tgt) VALUES (?, 'live', ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug, stage) DO UPDATE SET title = excluded.title, en = excluded.en, grp = excluded.grp, icon = excluded.icon, data = excluded.data, by = excluded.by, at = excluded.at, tgt = excluded.tgt`)
      .bind(slug, r.title, r.en, r.grp, r.icon, r.data, r.by, now, r.tgt || '').run();
    await env.DB.prepare("DELETE FROM dev_chal WHERE slug = ? AND stage IN ('draft', 'trial')").bind(slug).run();
    return [200, { ok: true }];
  }
  if (path === '/dc/unpublish') {
    const r = await env.DB.prepare("SELECT * FROM dev_chal WHERE slug = ? AND stage = 'live'").bind(slug).first();
    if (r) {
      await env.DB.prepare(`INSERT OR IGNORE INTO dev_chal (slug, stage, title, en, grp, icon, data, by, at, tgt) VALUES (?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(slug, r.title, r.en, r.grp, r.icon, r.data, r.by, now, r.tgt || '').run();
      await env.DB.prepare("DELETE FROM dev_chal WHERE slug = ? AND stage = 'live'").bind(slug).run();
    }
    return [200, { ok: true }];
  }
  return null;
}
