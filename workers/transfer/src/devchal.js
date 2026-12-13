// «ابني تحدي» (owner, 2026-12-13): challenges a developer builds on the site itself (apps/web/src/pages/BuilderPage.jsx,
// rules in apps/web/src/lib/builder/rules.js), with no AI and no new build. Kept here as JSON; the site runs them with
// one shared engine (/c/<slug>, CustomChallenge.jsx) and shows their cards on /challenges.
// Like «وضع التعديل»: a developer saves drafts (seen by developers only), the owner publishes.
//   POST /dc/list     {token?}                       → {live: [meta], draft?: [meta]}      meta = {slug, title, en, grp, icon, by, at}
//   POST /dc/get      {slug, token?, draft?}          → {ch}                                 the published one (or the draft, developers)
//   POST /dc/save     {token, slug, ch}               → {ok}                                 a developer's draft
//   POST /dc/discard  {token, slug}                   → {ok}                                 drop the draft
//   POST /dc/publish  {token, slug}                   → {ok}                                 the owner: the draft goes live
//   POST /dc/unpublish {token, slug}                  → {ok}                                 the owner: off the site (the draft stays)
import { devOf } from './tweaks.js';

const SLUG = /^[a-z][a-z0-9-]{1,40}$/;
const MAX = 1800000;   // D1 keeps up to 2 MB in a row
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);

let ready = false;
async function ensure(env) {
  if (ready) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS dev_chal (slug TEXT NOT NULL, stage TEXT NOT NULL, title TEXT NOT NULL, en TEXT NOT NULL DEFAULT '',
    grp TEXT NOT NULL DEFAULT '', icon TEXT NOT NULL DEFAULT '', data TEXT NOT NULL, by TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL, PRIMARY KEY (slug, stage))`).run();
  ready = true;
}
const metas = async (env, stage) => ((await env.DB.prepare('SELECT slug, title, en, grp, icon, by, at FROM dev_chal WHERE stage = ? ORDER BY at').bind(stage).all()).results || []);

export async function devChal(path, body, env, now) {
  await ensure(env);
  const b = body || {};
  const a = b.token ? await devOf(env, b.token, now) : null;
  const slug = String(b.slug || '');
  if (path === '/dc/list') return [200, { live: await metas(env, 'live'), ...(a ? { draft: await metas(env, 'draft'), admin: !!a.isAdmin } : {}) }];
  if (path === '/dc/get') {
    if (!SLUG.test(slug)) return [400, { error: 'bad' }];
    const want = a && b.draft ? ['draft', 'live'] : ['live'];
    for (const st of want) {
      const r = await env.DB.prepare('SELECT data FROM dev_chal WHERE slug = ? AND stage = ?').bind(slug, st).first();
      if (r) { try { return [200, { ch: JSON.parse(r.data), stage: st }]; } catch (e) { return [500, { error: 'data' }]; } }
    }
    return [404, { error: 'none' }];
  }
  if (!a) return [403, { error: 'dev' }];
  if (!SLUG.test(slug)) return [400, { error: 'bad' }];

  if (path === '/dc/save') {
    const ch = b.ch;
    if (!ch || typeof ch !== 'object' || !ch.title) return [400, { error: 'bad' }];
    const data = JSON.stringify(ch);
    if (data.length > MAX) return [400, { error: 'big' }];
    await env.DB.prepare(`INSERT INTO dev_chal (slug, stage, title, en, grp, icon, data, by, at) VALUES (?, 'draft', ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug, stage) DO UPDATE SET title = excluded.title, en = excluded.en, grp = excluded.grp, icon = excluded.icon, data = excluded.data, by = excluded.by, at = excluded.at`)
      .bind(slug, clean(ch.title, 60), clean(ch.en, 80), clean(ch.grp, 10), clean(ch.icon, 12), data, a.display, now).run();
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
    await env.DB.prepare(`INSERT INTO dev_chal (slug, stage, title, en, grp, icon, data, by, at) VALUES (?, 'live', ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug, stage) DO UPDATE SET title = excluded.title, en = excluded.en, grp = excluded.grp, icon = excluded.icon, data = excluded.data, by = excluded.by, at = excluded.at`)
      .bind(slug, r.title, r.en, r.grp, r.icon, r.data, r.by, now).run();
    await env.DB.prepare("DELETE FROM dev_chal WHERE slug = ? AND stage = 'draft'").bind(slug).run();
    return [200, { ok: true }];
  }
  if (path === '/dc/unpublish') {
    const r = await env.DB.prepare("SELECT * FROM dev_chal WHERE slug = ? AND stage = 'live'").bind(slug).first();
    if (r) {
      await env.DB.prepare(`INSERT OR IGNORE INTO dev_chal (slug, stage, title, en, grp, icon, data, by, at) VALUES (?, 'draft', ?, ?, ?, ?, ?, ?, ?)`)
        .bind(slug, r.title, r.en, r.grp, r.icon, r.data, r.by, now).run();
      await env.DB.prepare("DELETE FROM dev_chal WHERE slug = ? AND stage = 'live'").bind(slug).run();
    }
    return [200, { ok: true }];
  }
  return null;
}
