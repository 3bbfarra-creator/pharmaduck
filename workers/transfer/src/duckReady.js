// «تجهيز الأجوبة بالليل» (owner, 2026-12-22): free, from what is left of Google's day. It turns at midnight Pacific (10:00 in
// Palestine), so from 2:00 to 9:00 the test site's cron (staging.yml, var DUCK_NIGHT = the site's address) writes questions from
// each section of the notes, then answers them the usual way, pinned to that section (the Drive library is read too). Only an answer whose every line stands in the
// notes is kept; a risky question (a dose, a pregnancy…) is never prepared. The chat offers them while a student types.
// A row belongs to its section's hash (duck/vh.json): when the section changes, its rows go and are written again.
import { hashes, riskyOf } from './duckTrust.js';
import { readJson } from './duckProof.js';
import { store } from './duckStore.js';

const PER = 3, SECS = 5, AT_ONCE = 2, TRIES = 2, HOLD = 5 * 60 * 1000;
const LIST = new Request('https://duck.cache/ready-list2'), LAST = new Request('https://duck.cache/ready-last');
const ASK = `إنت طالب صيدلة بتذاكر. من المقطع اللي بيجيك، اكتب ${PER} أسئلة ممكن طالب يسألها لمساعد دراسة أو تيجي بالامتحان.
- كل سؤال بينفهم لحاله: فيه اسم الموضوع أو الدواء، وما بيقول «المقطع» أو «هاد».
- جوابه كامل موجود بالمقطع. ما تسأل عن جرعة، ولا عن مريض معيّن.
- لهجة فلسطينية بسيطة وقصيرة (أقل من 90 حرف)، والمصطلحات العلمية بالإنجليزي زي ما هي بالمقطع.
- الأسئلة مختلفة عن بعض: آلية، سبب، فرق، أو مقارنة.
اكتب JSON بس: {"q":["…","…","…"]}`;

let made = false;
async function table(env) {
  if (made) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_ready (k TEXT PRIMARY KEY, h TEXT NOT NULL, q TEXT NOT NULL, v TEXT, bad INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL DEFAULT 0)').run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS duck_ready_todo ON duck_ready (bad, at) WHERE v IS NULL').run();
  made = true;
}

// the prepared questions, for the chat's suggestions: read from the table once an hour at most
export async function readyList(env, origin) {
  // last: what the night's last minute did, to see from outside that it works
  const [had, l] = await Promise.all([store.match(LIST), store.match(LAST)]), last = l ? await l.json() : null;
  if (had) return { ...(await had.json()), last };
  await table(env);
  const live = new Set(await hashes(origin));
  const r = await env.DB.prepare('SELECT q, h FROM duck_ready WHERE v IS NOT NULL').all();
  const out = { q: (r.results || []).filter((x) => live.has(x.h)).map((x) => x.q) };
  if (out.q.length) await store.put(LIST, new Response(JSON.stringify(out), { headers: { 'Cache-Control': 'max-age=3600' } }));
  return { ...out, last };
}
export async function readyFor(env, origin, k) {
  try {
    const r = await env.DB.prepare('SELECT h, v FROM duck_ready WHERE k = ? AND v IS NOT NULL').bind(k).first();
    const i = r ? (await hashes(origin)).indexOf(r.h) : -1;
    if (i < 0) return null;
    const out = JSON.parse(r.v);
    // a section's number moves when the notes grow; its hash does not
    return { ...out, src: out.src.map((s) => (typeof s.i === 'number' ? { ...s, i } : s)) };
  } catch (e) { return null; }   // no table yet
}
// a reported answer is not offered again
export async function readyDrop(env, k) { try { await env.DB.prepare('UPDATE duck_ready SET v = NULL, bad = 9 WHERE k = ?').bind(k).run(); } catch (e) { /* no table yet */ } }

// one minute of the night. K: { origin, now, keyOf(q), sections(ids), write(prompt, sys), ask(q, i) → [status, reply] }
export async function nightStep(env, K) {
  await table(env);
  const hs = await hashes(K.origin);
  if (!hs.length) return null;
  const todo = (await env.DB.prepare(`SELECT k, h, q FROM duck_ready WHERE v IS NULL AND bad < ${TRIES} AND at < ? LIMIT 20`).bind(K.now - HOLD).all()).results || [];
  const did = { at: K.now, waiting: todo.length, asked: 0, kept: 0, made: 0, no: [] };
  // new questions every fifth minute, when few are waiting: it reads the whole table
  if (todo.length < 10 && Math.floor(K.now / 60000) % 5 === 0) {
    const live = new Set(hs.filter(Boolean));
    const have = ((await env.DB.prepare('SELECT DISTINCT h FROM duck_ready').all()).results || []).map((x) => x.h);
    const old = have.filter((h) => !live.has(h)).slice(0, 50);
    if (old.length) await env.DB.batch(old.map((h) => env.DB.prepare('DELETE FROM duck_ready WHERE h = ?').bind(h)));
    // in the order of the hashes, so every subject gets some from the first night
    const done = new Set(have), next = Array.from(live).filter((h) => !done.has(h)).sort().slice(0, SECS);
    const secs = await K.sections(next.map((h) => hs.indexOf(h)));
    await Promise.all(secs.map(async (d) => {
      const a = await K.write(`${d.s} · ${d.c || ''} · ${d.h}${d.en ? ` (${d.en})` : ''}\n${d.t}`, ASK);
      if (!a) { did.no.push('questions: busy'); return; }   // another night
      const j = readJson(a), h = hs[d.i];
      const qs = (Array.isArray(j && j.q) ? j.q : []).map((x) => String(x).replace(/\s+/g, ' ').trim()).filter((x) => x.length > 11 && x.length < 141 && !riskyOf('', x)).slice(0, PER);
      const put = env.DB.prepare('INSERT OR IGNORE INTO duck_ready (k, h, q, bad) VALUES (?, ?, ?, ?)');
      // the section's own mark, so one that gives no question is not asked again
      await env.DB.batch([put.bind('sec:' + h, h, '', 9), ...(await Promise.all(qs.map(async (x) => put.bind(await K.keyOf(x), h, x, 0))))]);
      did.made += qs.length;
    }));
  }
  await Promise.all(todo.filter((x) => hs.includes(x.h)).slice(0, AT_ONCE).map(async (x) => {
    // held a few minutes, so the next minute does not take it too
    await env.DB.prepare('UPDATE duck_ready SET at = ? WHERE k = ?').bind(K.now, x.k).run();
    did.asked++;
    const [status, r] = await K.ask(x.q, hs.indexOf(x.h));
    if (status !== 200 || r.by === 'duck') { did.no.push('busy: ' + (r.why || []).join(' · ').slice(0, 300)); return; }   // every model is out
    const c = r.chk;
    if (c && c.v === 'site' && !(c.nums || []).length && !r.none) {
      const { a, by, src, chk } = r;
      await env.DB.prepare('UPDATE duck_ready SET v = ? WHERE k = ?').bind(JSON.stringify({ a, by, src, chk }), x.k).run();
      did.kept++;
    } else { did.no.push(`${r.by}: ${c ? c.v || 'plain' : 'no check'}${c && (c.nums || []).length ? ', numbers' : ''}`); await env.DB.prepare('UPDATE duck_ready SET bad = bad + 1 WHERE k = ?').bind(x.k).run(); }
  }));
  await store.put(LAST, new Response(JSON.stringify(did), { headers: { 'Cache-Control': 'max-age=172800' } }));
  return did;
}
