// «تجهيز الأجوبة» (owner, 2026-12-22), free, on the test worker's cron (staging.yml, var DUCK_NIGHT = the site's address), once a
// minute. While Quack is not published it works all day («سوي خطة أسرع»); at night (2:00 to 10:00 in Palestine, when Google's day is about to
// end) Flash-Lite's leftovers help too. One request writes a section's questions with their answers; code keeps an answer only when
// every line stands in the notes. One that fails is asked once more the long way, through /duck/ask with the Drive library beside the
// section. A risky question (a dose, a pregnancy…) is never prepared. The chat offers them while a student types.
// A row belongs to its section's hash (duck/vh.json): when the section changes, its rows go and are written again.
import { hashes, riskyOf } from './duckTrust.js';
import { readJson } from './duckProof.js';
import { store } from './duckStore.js';

const PER = 3, SECS = 8, AT_ONCE = 2, TRIES = 1, HOLD = 5 * 60 * 1000;
const LIST = new Request('https://duck.cache/ready-list2'), LAST = new Request('https://duck.cache/ready-last');
const ASK = `إنت مساعد دراسة لطلاب الصيدلة. من المقطع [1] اللي بيجيك، اكتب ${PER} أسئلة ممكن طالب يسألها أو تيجي بالامتحان، وجواب كل واحد.
السؤال:
- بينفهم لحاله: فيه اسم الموضوع أو الدواء، وما بيقول «المقطع» أو «هاد». أقل من 90 حرف.
- جوابه كامل موجود بالمقطع. ما تسأل عن جرعة، ولا عن مريض معيّن.
- مختلف عن الباقي: آلية، سبب، فرق، أو مقارنة.
الجواب:
- من المقطع بس، ولا كلمة من برّا. الأرقام زي ما هي بالضبط.
- من سطرين لـ 6 أسطر، وكل جملة أو نقطة آخرها [1]. ابدأ بالجواب مباشرة، بدون ترحيب وبدون إعادة، وما تكتب كلمة «المقطع».
- بيشرح للطالب ليش، مش بس بينسخ.
السؤال والجواب باللهجة الفلسطينية البسيطة، والمصطلحات العلمية بالإنجليزي زي ما هي بالمقطع. بدون LaTeX.
اكتب JSON بس، وسطر جديد جوّا الجواب بينكتب \\n: {"items":[{"q":"…","a":"… [1]\\n… [1]"}]}`;

let made = false;
async function table(env) {
  if (made) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_ready (k TEXT PRIMARY KEY, h TEXT NOT NULL, q TEXT NOT NULL, v TEXT, bad INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL DEFAULT 0)').run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS duck_ready_todo ON duck_ready (bad, at) WHERE v IS NULL').run();
  made = true;
}

// the prepared questions, for the chat's suggestions: read from the table four times an hour at most
export async function readyList(env, origin) {
  // last: what the night's last minute did, to see from outside that it works
  const [had, l] = await Promise.all([store.match(LIST), store.match(LAST)]), last = l ? await l.json() : null;
  if (had) return { ...(await had.json()), last };
  await table(env);
  const live = new Set(await hashes(origin));
  const r = await env.DB.prepare('SELECT q, h FROM duck_ready WHERE v IS NOT NULL').all();
  const out = { q: (r.results || []).filter((x) => live.has(x.h)).map((x) => x.q) };
  if (out.q.length) await store.put(LIST, new Response(JSON.stringify(out), { headers: { 'Cache-Control': 'max-age=900' } }));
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

const good = (r) => r.chk && r.chk.v === 'site' && !(r.chk.nums || []).length && !r.none;
const keep = ({ a, by, src, chk }) => JSON.stringify({ a, by, src, chk });
// one minute of it. K: { origin, now, keyOf(q), sections(ids), write(prompt, sys, k) → { a, by }, check(q, a, section, by) → reply, ask(q, i) → [status, reply] }
export async function nightStep(env, K) {
  await table(env);
  const hs = await hashes(K.origin);
  if (!hs.length) return null;
  const say = (did) => store.put(LAST, new Response(JSON.stringify(did), { headers: { 'Cache-Control': 'max-age=172800' } }));
  // everything is prepared: looked at again every half hour only, for sections that changed
  const l = await store.match(LAST), last = l ? await l.json() : null;
  if (last && last.done && Math.floor(K.now / 60000) % 30) return last;
  const live = new Set(hs.filter(Boolean));
  const have = ((await env.DB.prepare("SELECT h FROM duck_ready WHERE k >= 'sec:' AND k < 'sec;'").all()).results || []).map((x) => x.h);
  const old = have.filter((h) => !live.has(h)).slice(0, 50);
  if (old.length) await env.DB.batch(old.map((h) => env.DB.prepare('DELETE FROM duck_ready WHERE h = ?').bind(h)));
  // in the order of the hashes, so every subject gets some from the start
  const got = new Set(have), next = Array.from(live).filter((h) => !got.has(h)).sort();
  const did = { at: K.now, left: next.length, made: 0, kept: 0, again: 0, no: [] };
  const secs = await K.sections(next.slice(0, SECS).map((h) => hs.indexOf(h)));
  await Promise.all(secs.map(async (d, n) => {
    const w = await K.write(`المقطع [1]:\n${d.s} · ${d.c || ''} · ${d.h}${d.en ? ` (${d.en})` : ''}\n${d.t}`, ASK, n);
    if (!w) { did.no.push('busy'); return; }   // another minute
    const j = readJson(w.a), h = hs[d.i];
    if (!j) { did.no.push(w.by + ': unread'); return; }
    const qs = (Array.isArray(j.items) ? j.items : []).map((x) => ({ q: String((x && x.q) || '').replace(/\s+/g, ' ').trim(), a: String((x && x.a) || '').trim() }))
      .filter((x) => x.q.length > 11 && x.q.length < 141 && x.a && !riskyOf('', x.q)).slice(0, PER);
    const put = env.DB.prepare('INSERT OR IGNORE INTO duck_ready (k, h, q, v, bad) VALUES (?, ?, ?, ?, ?)');
    const rows = await Promise.all(qs.map(async (x) => {
      const r = await K.check(x.q, x.a, d, w.by), ok = good(r);
      if (ok) did.kept++; else did.no.push(`${w.by}: ${r.chk.v || 'none'}`);
      return put.bind(await K.keyOf(x.q), h, x.q, ok ? keep(r) : null, 0);
    }));
    // the section's own mark, so one that gives no question is not asked again
    await env.DB.batch([put.bind('sec:' + h, h, '', null, 9), ...rows]);
    did.made += qs.length;
  }));
  // the ones that failed, after every section had its turn
  if (next.length <= SECS) {
    const todo = (await env.DB.prepare(`SELECT k, h, q FROM duck_ready WHERE v IS NULL AND bad < ${TRIES} AND at < ? LIMIT 20`).bind(K.now - HOLD).all()).results || [];
    did.again = todo.length;
    did.done = !next.length && !todo.length;
    await Promise.all(todo.filter((x) => live.has(x.h)).slice(0, AT_ONCE).map(async (x) => {
      // held a few minutes, so the next minute does not take it too
      await env.DB.prepare('UPDATE duck_ready SET at = ? WHERE k = ?').bind(K.now, x.k).run();
      const [status, r] = await K.ask(x.q, hs.indexOf(x.h));
      if (status !== 200 || r.by === 'duck') { did.no.push('busy: ' + (r.why || []).join(' · ').slice(0, 300)); return; }   // every model is out
      if (good(r)) { await env.DB.prepare('UPDATE duck_ready SET v = ? WHERE k = ?').bind(keep(r), x.k).run(); did.kept++; } else await env.DB.prepare('UPDATE duck_ready SET bad = bad + 1 WHERE k = ?').bind(x.k).run();
    }));
  }
  await say(did);
  return did;
}
