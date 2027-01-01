// «تجهيز الأجوبة» (owner, 2026-12-22), free, on the test worker's cron (staging.yml, var DUCK_NIGHT = the site's address), once a
// minute. While Quack is not published it works all day («سوي خطة أسرع»); at night (2:00 to 10:00 in Palestine, when Google's day is about to
// end) Flash-Lite's leftovers help too. One request writes a section's questions with their answers; code keeps an answer only when
// every line stands in the notes; one that fails is let go. The Drive library is not searched here: D1's free plan counts every row it
// goes over, 5 million a day for all the account's databases, the real site's too (used up 2026-12-22). A risky question (a dose, a pregnancy…) is never prepared. The chat offers them while a student types.
// A row belongs to its section's hash (duck/vh.json): when the section changes, its rows go and are written again.
import { hashes, riskyOf } from './duckTrust.js';
import { readJson } from './duckProof.js';
import { store } from './duckStore.js';
import { simAdd } from './duckSame.js';

const PER = 3, SECS = 8;
const LIST = new Request('https://duck.cache/ready-list3'), LAST = new Request('https://duck.cache/ready-last');
const ASK = `إنت مساعد دراسة لطلاب الصيدلة. من المقطع [1] اللي بيجيك، اكتب لحد ${PER} أسئلة ممكن طالب يسألها أو تيجي بالامتحان، وجواب كل واحد. سؤال واحد منيح أحسن من تلاتة ضعاف.
السؤال:
- بينفهم لحاله: فيه اسم الموضوع أو الدواء، وما بيقول «المقطع» أو «هاد». أقل من 90 حرف.
- جوابه كامل موجود بالمقطع: الفكرة الأساسية نفسها، مش بس اسم أو علامة جانبية. إذا المقطع بيذكر الموضوع وما بيشرحه، أو بيقارن شيئين وما بيحكي الفرق الأساسي بينهم، ما تسأل عنه.
- ما تسأل عن جرعة، ولا عن مريض معيّن.
- مختلف عن الباقي: آلية، سبب، فرق، أو مقارنة.
الجواب:
- من المقطع بس، ولا كلمة من برّا. الأرقام زي ما هي بالضبط.
- من سطرين لـ 6 أسطر، وكل جملة أو نقطة آخرها [1]. ابدأ بالجواب مباشرة، بدون ترحيب وبدون إعادة، وما تكتب كلمة «المقطع».
- بيشرح للطالب ليش، مش بس بينسخ.
السؤال والجواب باللهجة الفلسطينية البسيطة، والمصطلحات العلمية بالإنجليزي زي ما هي بالمقطع. بدون LaTeX.
اكتب JSON بس، وسطر جديد جوّا الجواب بينكتب \\n: {"items":[{"q":"…","a":"… [1]\\n… [1]"}]}`;

/* Hard ones (owner, 2026-12-22: «تجهيز أجوبة الأسئلة الصعبة»), once every section has its ordinary questions: a big model answers from a
   chapter's sections together, and it is kept only when every line stands in them and a model of another provider read it and found
   nothing wrong. A row's `x` holds the hashes of all the sections it stands on, so it goes when any of them changes. */
const HARD_PER = 3;
const ASK_HARD = `إنت أستاذ صيدلة بيحضّر الطلاب لأصعب أسئلة الامتحان. من المقاطع اللي بتيجيك (شابتر واحد)، اكتب ${HARD_PER} أسئلة صعبة، وجواب كل واحد.
السؤال:
- بدّه تفكير وربط بين معلومتين أو أكتر من المقاطع: ليش بيصير هيك، شو بيصير لو، قارن بين، أو حالة قصيرة بينعرف منها الدواء أو المرض أو الآلية.
- بينفهم لحاله: فيه اسم الموضوع أو الدواء، وما بيقول «المقطع» أو «الشابتر». أقل من 200 حرف.
- جوابه كله موجود بالمقاطع. ما تسأل عن جرعة، ولا عن حامل أو مرضع أو طفل أو مريض كلى أو كبد.
الجواب:
- من المقاطع بس، ولا كلمة من برّا. الأرقام زي ما هي بالضبط.
- أول سطر فيه الجواب نفسه، وبعده الخطوات اللي بتوصل له: كل سطر فكرة وحدة وآخره رقم مقطعها [1] أو [1][3]. من 3 لـ 8 أسطر، بدون ترحيب، وما تكتب كلمة «المقطع».
السؤال والجواب باللهجة الفلسطينية البسيطة، والمصطلحات العلمية بالإنجليزي زي ما هي بالمقاطع. بدون LaTeX.
اكتب JSON بس، وسطر جديد جوّا الجواب بينكتب \\n: {"items":[{"q":"…","a":"… [1]\\n… [2]"}]}`;

let made = false;
async function table(env) {
  if (made) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS duck_ready (k TEXT PRIMARY KEY, h TEXT NOT NULL, q TEXT NOT NULL, v TEXT, bad INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL DEFAULT 0)').run();
  made = true;
}

// the prepared questions, for the chat's suggestions: read from the table once an hour at most
// fits(q, k): its answer is still the one given
export async function readyList(env, origin, fits = async () => true) {
  // last: what the night's last minute did, to see from outside that it works
  const [had, l] = await Promise.all([store.match(LIST), store.match(LAST)]), last = l ? await l.json() : null;
  if (had) return { ...(await had.json()), last };
  await table(env);
  const at = new Map((await hashes(origin)).map((h, i) => [h, i]));
  const r = await env.DB.prepare('SELECT k, q, h FROM duck_ready WHERE v IS NOT NULL AND bad = 0').all(), out = { q: [], i: [] };   // i: each one's section
  for (const x of r.results || []) if (at.has(x.h) && (await fits(x.q, x.k))) { out.q.push(x.q); out.i.push(at.get(x.h)); }
  if (out.q.length) await store.put(LIST, new Response(JSON.stringify(out), { headers: { 'Cache-Control': 'max-age=3600' } }));
  return { ...out, last };
}
export async function readyFor(env, origin, k) {
  try {
    const r = await env.DB.prepare('SELECT h, v FROM duck_ready WHERE k = ? AND v IS NOT NULL').bind(k).first();
    const hs = r ? await hashes(origin) : [], i = r ? hs.indexOf(r.h) : -1;
    if (i < 0) return null;
    const { x, ...out } = JSON.parse(r.v);
    // a section's number moves when the notes grow; its hash does not
    if (x) { const at = x.map((h) => hs.indexOf(h)); return at.includes(-1) ? null : { ...out, src: out.src.map((s, n) => ({ ...s, i: at[n] })) }; }
    return { ...out, src: out.src.map((s) => (typeof s.i === 'number' ? { ...s, i } : s)) };
  } catch (e) { return null; }   // no table yet
}
// a reported answer is not offered again
export async function readyDrop(env, k) { try { await env.DB.prepare('UPDATE duck_ready SET v = NULL, bad = 9 WHERE k = ?').bind(k).run(); } catch (e) { /* no table yet */ } }

const good = (r) => r.chk && r.chk.v === 'site' && !(r.chk.nums || []).length && !r.none;
const keep = ({ a, by, src, chk }, x) => JSON.stringify({ a, by, src, chk, x });
const itemsOf = (j, max) => (Array.isArray(j.items) ? j.items : []).map((x) => ({ q: String((x && x.q) || '').replace(/\s+/g, ' ').trim(), a: String((x && x.a) || '').trim() }))
  .filter((x) => x.q.length > 11 && x.q.length <= max && x.a && !riskyOf('', x.q));
const passage = (d, n) => `المقطع [${n}]:\n${d.s} · ${d.c || ''} · ${d.h}${d.en ? ` (${d.en})` : ''}\n${d.t}`;
// An ordinary question asked a second time (owner, 2026-12-24): its kept answer, which stood on the notes alone, stays ready past its week, until a section
// under it changes. `bad` 1: a student's own words, answered when asked and never offered to others
export async function readyKeep(env, origin, k, q, r) {
  try {
    const used = (r.src || []).filter((s) => String(r.a).includes(`[${s.n}]`));
    if (!good(r) || r.chk.unrev || !used.length || used.some((s) => typeof s.i !== 'number') || riskyOf('', q)) return false;
    await table(env);
    const hs = await hashes(origin), x = r.src.map((s) => (typeof s.i === 'number' ? hs[s.i] : ''));
    // the sections it cites are the ones it stands on: the others, a slide of the library among them, are not kept with it
    if (r.src.some((s, n) => used.includes(s) && !x[n])) return false;
    const src = used, a = used.reduce((t, s, n) => t.split(`[${s.n}]`).join(`[#${n + 1}]`), String(r.a)).split('[#').join('[');
    await env.DB.prepare('INSERT OR IGNORE INTO duck_ready (k, h, q, v, bad) VALUES (?, ?, ?, ?, 1)').bind(k, hs[used[0].i], q, JSON.stringify({ a, by: r.by, src: src.map((s, n) => ({ ...s, n: n + 1 })), chk: r.chk, x: used.map((s) => hs[s.i]) })).run();
    return true;
  } catch (e) { return false; }   // the kept one answers as before
}
// one minute of it. K: { origin, now, keyOf(q), sections(ids), write(prompt, sys, k) → { a, by }, check(q, a, section, by) → reply }
export async function nightStep(env, K) {
  await table(env);
  const hs = await hashes(K.origin);
  if (!hs.length) return null;
  const say = (did) => store.put(LAST, new Response(JSON.stringify(did), { headers: { 'Cache-Control': 'max-age=172800' } }));
  // everything is prepared: looked at again when a section changed (sig), and every 6 hours for rows somebody dropped, since it
  // reads a row a section (owner, 2026-12-29)
  const l = await store.match(LAST), last = l ? await l.json() : null, sig = hs.join().split('').reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  if (last && last.done && last.sig === sig && K.now - last.at < 6 * 3600000) {
    if (!K.hard || (last.hard && last.hard.till > K.now)) return last;
    const did = { ...last, hard: await hardStep(env, K, hs) };
    await say(did);
    return did;
  }
  const live = new Set(hs.filter(Boolean));
  const have = ((await env.DB.prepare("SELECT h FROM duck_ready WHERE k >= 'sec:' AND k < 'sec;'").all()).results || []).map((x) => x.h);
  const old = have.filter((h) => !live.has(h)).slice(0, 50);
  if (old.length) await env.DB.batch(old.map((h) => env.DB.prepare('DELETE FROM duck_ready WHERE h = ?').bind(h)));
  // in the order of the hashes, so every subject gets some from the start
  const got = new Set(have), next = Array.from(live).filter((h) => !got.has(h)).sort();
  const did = { at: K.now, sig, left: next.length, made: 0, kept: 0, no: [] };
  const secs = await K.sections(next.slice(0, SECS).map((h) => hs.indexOf(h)));
  await Promise.all(secs.map(async (d, n) => {
    const w = await K.write(passage(d, 1), ASK, n);
    if (!w) { did.no.push('busy'); return; }   // another minute
    const j = readJson(w.a), h = hs[d.i];
    if (!j) { did.no.push(w.by + ': unread'); return; }
    const qs = itemsOf(j, 140).slice(0, PER);
    const put = env.DB.prepare('INSERT OR IGNORE INTO duck_ready (k, h, q, v, bad) VALUES (?, ?, ?, ?, ?)');
    const rows = await Promise.all(qs.map(async (x) => {
      const r = await K.check(x.q, x.a, d, w.by), ok = good(r);
      if (ok) did.kept++; else did.no.push(`${w.by}: ${r.chk.v || 'none'}`);
      const k = await K.keyOf(x.q); if (ok) await simAdd(env, k, x.q);
      return put.bind(k, h, x.q, ok ? keep(r) : null, 0);
    }));
    // the section's own mark, so one that gives no question is not asked again
    await env.DB.batch([put.bind('sec:' + h, h, '', null, 9), ...rows]);
    did.made += qs.length;
  }));
  did.done = !next.length;
  if (last && last.hard) did.hard = last.hard;
  await say(did);
  return did;
}
// one part of a chapter a minute. till: nothing to do before then (all done, or the big models are busy)
async function hardStep(env, K, hs) {
  const parts = await K.parts(), hashOf = (l) => 'hard:' + l.map((i) => String(hs[i]).slice(0, 8)).join('');
  const marks = ((await env.DB.prepare("SELECT k FROM duck_ready WHERE k >= 'hard:' AND k < 'hard;'").all()).results || []).map((x) => x.k);
  const live = new Set(parts.map(hashOf)), old = marks.filter((k) => !live.has(k)).slice(0, 50);
  if (parts.length && old.length) await env.DB.batch(old.map((k) => env.DB.prepare('DELETE FROM duck_ready WHERE k = ?').bind(k)));
  const got = new Set(marks), next = parts.filter((l) => !got.has(hashOf(l))), did = { left: next.length, made: 0, kept: 0, no: [], till: 0 };
  if (!next.length) return { ...did, till: K.now + 6 * 3600000 };
  const l = next[Math.floor(K.now / 60000) % next.length], secs = await K.sections(l);   // from all over the subjects
  if (secs.length < l.length) return { ...did, no: ['sections'] };
  const w = await K.hard(secs.map((d, n) => passage(d, n + 1)).join('\n\n'), ASK_HARD);
  if (!w.a) return { ...did, no: w.why.map((x) => x.slice(0, 120)), till: K.now + 5 * 60000 };
  const j = readJson(w.a), put = (...v) => env.DB.prepare('INSERT OR REPLACE INTO duck_ready (k, h, q, v, bad) VALUES (?, ?, ?, ?, ?)').bind(...v), rows = [];
  const x = l.map((i) => hs[i]), tk = hashOf(l).replace('hard:', 'try:');
  // nothing came of it for the answer's own sake: three times, then it is left with the reason (owner, 2026-12-24). A busy model never comes here
  const failed = async () => {
    const t = await env.DB.prepare('SELECT at FROM duck_ready WHERE k = ?').bind(tk).first(), n = ((t && t.at) || 0) + 1, no = did.no.join('، ').slice(0, 200);
    await env.DB.prepare('INSERT OR REPLACE INTO duck_ready (k, h, q, v, bad, at) VALUES (?, ?, ?, NULL, 9, ?)').bind(tk, x[0], no, n).run();
    if (n >= 3) { await env.DB.batch([put(hashOf(l), x[0], no, null, 9)]); did.left--; }
    return did;
  };
  if (!j) { did.no.push(w.by + ': unread'); return failed(); }
  for (const it of itemsOf(j, 240).slice(0, HARD_PER)) {
    did.made++;
    const r = await K.review(it.q, it.a, secs, w);
    if (!r.chk.ver) { did.no.push('no reviewer'); return { ...did, till: K.now + 5 * 60000 }; }
    if (good(r) && !r.chk.ver.n) { did.kept++; const k = await K.keyOf(it.q); await simAdd(env, k, it.q); rows.push(put(k, x[0], it.q, keep(r, x), 0)); } else did.no.push(`${w.by}: ${r.chk.ver.n ? 'reviewer' : r.chk.v}`);
  }
  if (!did.kept) return failed();
  await env.DB.batch([put(hashOf(l), x[0], '', null, 9), ...rows]);
  return { ...did, left: did.left - 1 };
}
