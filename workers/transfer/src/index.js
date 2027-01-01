// «نقل تقدمي» short codes for pharmaduck.com (Cloudflare Worker + D1).
// Same behaviour as the old PocketBase hook (apps/pocketbase/pb_hooks/pd-transfer.pb.js):
//   POST /transfer        {data: "PD1.…"} → {code: "K7M2QX", minutes: 30}   keeps the progress for 30 minutes
//   POST /transfer/redeem {code: "K7M2QX"} → {data: "PD1.…"}               gives it back once, then deletes it
// D1 is used (not KV) because KV can take up to a minute to show a new code on another network.
// Also the leaderboard (2026-11-26): POST /lb/submit and /lb/top, see src/leaderboard.js.
// And one-time secret codes (2026-11-27): POST /code/redeem {code, id, name} → {clicks} for the first device, then {error:'used'}.
// And notifications (2026-11-28): /push/key, /push/subscribe, /push/unsubscribe from the site, /push/send from the notify workflow — see src/push.js.
// And «حسابي» accounts (2026-11-29): /acct/* — see src/account.js. Graduation-project groups: /grp/* — src/group.js. Profile photos: GET /acct/pic/<id> (2026-11-30).
// And the graduation helper's unanswered questions (2026-12-05): /rg/ask from the site, /rg/asks for the owner — src/asks.js.
// And «لوحة الأدمن» (2026-12-05): /admin/* for the owner's «حسابي» session only — src/admin.js.
// And «أعضاء الموقع» (2026-12-13): /mem/hi and /mem/list for the members page — src/members.js.
// And «تعديلات المطورين» (2026-12-13): /tw/* card icons, names and hiding — src/tweaks.js.
// And «ابني تحدي» (2026-12-13): /dc/* challenges built by developers on the site — src/devchal.js.
// And «اسأل البطة» (2026-12-20): /duck/ask, the study duck answering from the site's notes — src/duck.js.
// And «فريق التشخيص» (2026-12-08): /hx/* rooms of up to 3 students for the diagnosis ward of «مستشفى البطة» — src/hxteam.js.
import { lbSubmit, lbTop } from './leaderboard.js';
import { pushPublic, pushSend, pushCron } from './push.js';
import { TIPS } from './tips.js';
import { account, accountPic, photoOff } from './account.js';
import { group } from './group.js';
import { hxTeam } from './hxteam.js';
import { rgAsk, rgAsks } from './asks.js';
import { admin } from './admin.js';
import { visitHit } from './visits.js';
import { megaStats } from './megastats.js';
import { members } from './members.js';
import { tweaks } from './tweaks.js';
import { devChal, sharePage } from './devchal.js';
import { duck, duckNight } from './duck.js';
import { streamed } from './duckDraft.js';
import { route, think } from './duckRoute.js';
import { vercelOff, vercelCredits, vgModel } from './duckVercel.js';

const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // no 0/O, 1/I/L: easy to read and type
const TTL = 30 * 60 * 1000;
const MAX = 1900000;                             // D1 keeps up to 2 MB in one row

export default {
  // every minute (wrangler.toml): the twice-a-day pharmacy tip, see pushCron in src/push.js
  async scheduled(event, env0, ctx) {
    const env = vercelOff(env0);
    if (env.DUCK_NIGHT) { ctx.waitUntil(duckNight(env, event.scheduledTime).then((r) => console.log('duck night', JSON.stringify(r)), (e) => console.log('duck night', String(e)))); return; }   // the test site only (staging.yml)
    ctx.waitUntil(pushCron(env, event.scheduledTime, TIPS).catch(() => null));
  },
  async fetch(req, env0, ctx) {
    const env = vercelOff(env0);
    const origin = req.headers.get('Origin') || '';
    const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
    const ok = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin : (allowed[0] || ''),
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };
    const json = (status, obj) => new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method === 'GET') {   // profile photos, shown with <img> on the leaderboard and in «حسابي»
      const m = new URL(req.url).pathname.match(/^\/acct\/pic\/([A-Za-z0-9_-]{8,40})$/);
      if (m) { try { return await accountPic(m[1], env); } catch (e) { return new Response('', { status: 404 }); } }
      const u = new URL(req.url);
      if (u.pathname.startsWith('/og/')) {   // link previews of the developers' pages (src/devchal.js, 2026-12-23)
        try { return (await sharePage(u.pathname, env, allowed[0] || '', u.origin)) || new Response('', { status: 404 }); } catch (e) { return new Response('', { status: 503 }); }
      }
    }
    if (req.method !== 'POST') return json(405, { error: 'method' });
    // sending comes from the GitHub workflow (no Origin), so it is checked by its token instead
    if (new URL(req.url).pathname.replace(/\/+$/, '') === '/push/send') {
      try { const [status, out] = await pushSend(req, env); return json(status, out); } catch (e) { return json(503, { error: 'push' }); }
    }
    if (new URL(req.url).pathname.replace(/\/+$/, '') === '/acct/admin/photo-off') {   // the owner, from a GitHub workflow
      try { const [status, out] = await photoOff(req, env); return json(status, out); } catch (e) { return json(503, { error: 'acct' }); }
    }
    // Vercel AI Gateway as Cloudflare's stand-in (src/duckVercel.js): the test site's workflow asks the router once as if Cloudflare's
    // day were over, and reads the credit. Kept 6 hours, so a day of pushes costs a few requests of the $5
    if (new URL(req.url).pathname.replace(/\/+$/, '') === '/duck/admin/vercel') {
      const auth = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
      if (!env.PUSH_ADMIN_TOKEN || auth !== env.PUSH_ADMIN_TOKEN) return json(401, { error: 'auth' });
      // «امتحان الفهم» at Vercel (test/vercel-exam.mjs): one message read by the small model alone, as if Cloudflare were out, with `model` if given
      const ex = req.method === 'POST' ? await req.json().catch(() => null) : null;
      if (ex && ex.exam) {
        const e2 = Object.assign(Object.create(env), { CF_OFF: 1, U: {}, ...(/^[a-z0-9-]+\/[\w.:-]{2,60}$/.test(String(ex.model || '')) ? { AI_GATEWAY_MODEL: ex.model } : {}) }), t0 = Date.now();
        const [, r] = await route({ ...ex.exam, id: 'exam' }, e2, Date.now(), async () => 1, null, null, { exam: 1, why: [] });
        return json(200, { ...r, ms: Date.now() - t0, by: (e2.U.by || {}).route || null, model: vgModel(e2) });
      }
      const key = new Request('https://duck.cache/admin/vercel/' + vgModel(env)), fresh = new URL(req.url).searchParams.has('fresh');
      const hit = fresh ? null : await caches.default.match(key);
      if (hit) return json(200, { ...(await hit.json()), kept: 1 });
      const t0 = Date.now(), credits = await vercelCredits(env), out = { key: !!env.AI_GATEWAY_API_KEY, model: vgModel(env), credits };
      if (out.key) {
        try { const r = await think(Object.assign(Object.create(env), { CF_OFF: 1 }), 'New message: اعملي كويز 10 اسئلة عن beta blockers'); Object.assign(out, { by: r.model, ms: Date.now() - t0, read: r.out }); } catch (e) { Object.assign(out, { by: null, ms: Date.now() - t0, error: String((e && e.message) || e).slice(0, 200) }); }
      }
      if (out.by === 'vercel') ctx.waitUntil(caches.default.put(key, new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=21600' } })));
      return json(200, out);
    }
    if (new URL(req.url).pathname.replace(/\/+$/, '') === '/rg/asks') {   // the owner, from a GitHub workflow
      try { const [status, out] = await rgAsks(req, env); return json(status, out); } catch (e) { return json(503, { error: 'rg' }); }
    }
    if (!ok) return json(403, { error: 'origin' });

    let body;
    try { body = await req.json(); } catch (e) { return json(400, { error: 'bad' }); }
    const path = new URL(req.url).pathname.replace(/\/+$/, '');
    const now = Date.now();

    if (path === '/transfer') {
      const data = String((body && body.data) || '');
      if (data.length > MAX || !/^PD[01]\.[A-Za-z0-9_-]+$/.test(data)) return json(400, { error: 'bad' });
      await env.DB.prepare('DELETE FROM transfers WHERE created < ?').bind(now - TTL).run();   // clear old codes
      for (let tries = 0; tries < 8; tries++) {
        const code = makeCode();
        try {
          await env.DB.prepare('INSERT INTO transfers (code, data, created) VALUES (?, ?, ?)').bind(code, data, now).run();
          return json(200, { code, minutes: 30 });
        } catch (e) { /* code taken, try another */ }
      }
      return json(500, { error: 'busy' });
    }

    if (path === '/transfer/redeem') {
      const code = String((body && body.code) || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length !== 6) return json(400, { error: 'bad' });
      const row = await env.DB.prepare('DELETE FROM transfers WHERE code = ? RETURNING data, created').bind(code).first();
      if (!row) return json(404, { error: 'none' });
      if (now - row.created > TTL) return json(404, { error: 'old' });
      return json(200, { data: row.data });
    }

    if (path === '/code/redeem') {
      const code = String((body && body.code) || '').toUpperCase().replace(/\s+/g, ' ').trim().slice(0, 40);
      const id = String((body && body.id) || '').replace(/[^a-z0-9]/g, '').slice(0, 40);
      const name = String((body && body.name) || '').trim().slice(0, 24);
      if (!code || !id) return json(400, { error: 'bad' });
      try {
        // one UPDATE that only matches an unused code: if two students send it at the same moment, only one row change wins
        const won = await env.DB.prepare('UPDATE secret_codes SET used_by = ?, used_name = ?, used_at = ? WHERE code = ? AND used_by IS NULL RETURNING clicks')
          .bind(id, name, now, code).first();
        if (won) return json(200, { clicks: won.clicks });
        const row = await env.DB.prepare('SELECT used_by FROM secret_codes WHERE code = ?').bind(code).first();
        if (!row) return json(404, { error: 'none' });
        return json(409, { error: row.used_by === id ? 'mine' : 'used' });
      } catch (e) {
        return json(503, { error: 'busy' });
      }
    }

    if (path.startsWith('/push/')) {
      try {
        const r = await pushPublic(path, body, env, now);
        if (r) return json(r[0], r[1]);
      } catch (e) {
        return json(503, { error: 'push' });   // table not created yet (schema.sql) or D1 busy
      }
    }

    if (path === '/rg/ask') {
      try { const [status, out] = await rgAsk(req, env, body, now); return json(status, out); } catch (e) { return json(503, { error: 'rg' }); }
    }

    if (path.startsWith('/grp/')) {   // the graduation-project helper shared by a group (src/group.js, 2026-12-04)
      try {
        const r = await group(path, body, env, now, req.headers.get('CF-Connecting-IP') || 'x');
        if (r) return json(r[0], r[1]);
      } catch (e) {
        return json(503, { error: 'grp' });   // tables not created yet (schema.sql) or D1 busy
      }
    }

    if (path.startsWith('/hx/')) {   // «فريق التشخيص» of the «مستشفى البطة» game (src/hxteam.js, 2026-12-08)
      try {
        const r = await hxTeam(path, body, env, now, req.headers.get('CF-Connecting-IP') || 'x');
        if (r) return json(r[0], r[1]);
      } catch (e) {
        return json(503, { error: 'hx' });   // tables not created yet (schema.sql) or D1 busy
      }
    }

    if (path.startsWith('/acct/')) {
      try {
        const r = await account(path, body, env, now, req.headers.get('CF-Connecting-IP') || 'x');
        if (r) return json(r[0], r[1]);
      } catch (e) {
        return json(503, { error: 'acct' });   // tables not created yet (schema.sql) or D1 busy
      }
    }

    if (path.startsWith('/dc/')) {   // «ابني تحدي» (2026-12-13) — src/devchal.js
      try {
        const r = await devChal(path, body, env, now);
        if (r) return json(r[0], r[1]);
      } catch (e) {
        return json(503, { error: 'dc' });
      }
    }

    if (path.startsWith('/tw/')) {   // «تعديلات المطورين» (2026-12-13) — src/tweaks.js
      try {
        const r = await tweaks(path, body, env, now);
        if (r) return json(r[0], r[1]);
      } catch (e) {
        return json(503, { error: 'tw' });
      }
    }

    if (path.startsWith('/mem/')) {   // «أعضاء الموقع» (2026-12-13) — src/members.js
      try {
        const r = await members(path, body, env, now);
        if (r) return json(r[0], r[1]);
      } catch (e) {
        return json(503, { error: 'mem' });
      }
    }

    if (path.startsWith('/duck/')) {   // «اسأل البطة» (2026-12-20) — src/duck.js
      const ip = req.headers.get('CF-Connecting-IP') || 'x', LATER = (p) => ctx.waitUntil(p);
      const envOf = (more) => Object.assign(Object.create(env), { LATER, ...more });
      // the answer as it is written (src/duckDraft.js, 2026-12-24)
      if (path === '/duck/ask' && body && body.live) return streamed(ctx, cors, (LIVE) => duck(path, body, envOf({ LIVE }), now, ip, origin), body.hb);
      try { const r = await duck(path, body, envOf(), now, ip, origin); if (r) return json(r[0], r[1]); } catch (e) { return json(503, { error: 'duck' }); }
    }

    if (path.startsWith('/md/')) {   // Mega Duck difficulty: where students lose, per stage (src/megastats.js, 2026-12-19)
      try { const r = await megaStats(path, body, env, now); if (r) return json(r[0], r[1]); } catch (e) { return json(503, { error: 'md' }); }
    }
    if (path === '/v/hit') {   // site visits for «لوحة الأدمن» (2026-12-06) — src/visits.js
      try { const [status, out] = await visitHit(body, env, now); return json(status, out); } catch (e) { return json(503, { error: 'visits' }); }
    }

    if (path.startsWith('/admin/')) {
      try { const [status, out] = await admin(path, body, env, now); return json(status, out); } catch (e) { return json(503, { error: 'admin' }); }
    }

    if (path === '/lb/submit' || path === '/lb/top') {
      try {
        const [status, out] = await (path === '/lb/submit' ? lbSubmit : lbTop)(body, env, now);
        return json(status, out);
      } catch (e) {
        return json(503, { error: 'lb' });   // table not created yet (schema.sql) or D1 busy
      }
    }

    return json(404, { error: 'route' });
  },
};

function makeCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  let code = '';
  for (const b of bytes) code += ABC[b % ABC.length];
  return code;
}
