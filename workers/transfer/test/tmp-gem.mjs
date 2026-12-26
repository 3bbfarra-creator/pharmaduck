// TEMPORARY: Gemma against Flash-Lite writing easy answers, through the whole of /duck/ask; the answers in the log are encrypted (library text)
import fs from 'node:fs';
import crypto from 'node:crypto';
import { aiProxy } from './ai.mjs';
const S = (f) => new URL('../src/' + f, import.meta.url), W = ['gemini', 'gemma', 'gemma4'];
const src0 = fs.readFileSync(S('duck.js'), 'utf8'), at = ': orderOf(opt.strong);';
if (src0.split(at).length !== 2) throw new Error('order');
for (const w of W) fs.writeFileSync(S(`tmp-${w}.js`), src0.replace(at, `: opt.strong || opt.skip || opt.not ? orderOf(opt.strong) : CHAIN.filter((m) => m.id === '${w}');`));
const D = Object.fromEntries(await Promise.all(W.map(async (w) => [w, await import(S(`tmp-${w}.js`))])));
import { thinkSmart, sureOf } from '../src/duckRoute.js';
import { riskyOf, caseOf } from '../src/duckTrust.js';
const Q = [
  ['Which branch of toxicology decides whether a drug can be marketed based on safety data?', 'Regulatory toxicology'], ['Which bond type between a toxicant and its binding site produces long-lasting or irreversible effects?', 'Covalent bonds'], ['What causes itai-itai disease?', 'Cadmium'],
  ['Which antibiotic is used in GERD for its prokinetic side effect?', 'Erythromycin'], ['What is changing the central core of a molecule while keeping its binding called?', 'Scaffold hopping'], ['Which known drug was diazepam developed from?', 'Chlordiazepoxide'],
  ['What is the most common mechanism of postural hypotension?', 'Hypovolemia'], ['Which subunit rRNA does an antibiotic that targets the 30S subunit act on?', '16S rRNA'], ['How does histamine stimulate gastric acid secretion?', 'H2 receptors, increased cAMP'], ['What is the preferred method for collecting an uncontaminated urine sample?', 'Midstream clean catch'],
  ['How does aspirin inhibit platelet aggregation?'], ['Why does warfarin take several days to work?'], ['How do ACE inhibitors lower blood pressure?'], ['Compare competitive and noncompetitive antagonists.'], ['What is the difference between potency and efficacy?'], ['Why are beta-lactam antibiotics inactive against Mycoplasma?'],
  ['How do loop diuretics cause hypokalemia?'], ['Explain the difference between hyperplasia and hypertrophy.'], ['How does nephrotic syndrome cause edema?'], ['What is the difference between phase I and phase II metabolism?'], ['Why are prodrugs made? Give examples.'], ['How does N-acetylcysteine work as an antidote for paracetamol?'],
  ['Compare emphysema and chronic bronchitis.'], ['How does heparin differ from low molecular weight heparin?'], ['What is the role of bioisosteres in drug design?'], ['How do proton pump inhibitors work, and why are they taken before meals?'], ['What is the difference between DNA polymerase and RNA polymerase?'], ['Why does metformin not cause hypoglycemia?'],
  ['شو الفرق بين الـ zero-order والـ first-order kinetics؟'], ['ليش الـ statins بتنأخد بالليل؟'], ['كيف بيشتغل الـ digoxin على القلب؟'], ['شو الفرق بين الـ agonist والـ partial agonist؟'], ['ليش الـ levodopa بينعطى مع carbidopa؟'], ['شو يعني first-pass effect؟'],
  ['ما الفرق بين الالتهاب الحاد والالتهاب المزمن؟'], ['ليش مريض الفشل الكلوي بيصير معه فقر دم؟'], ['شو بيصير بالجسم وقت الصدمة التحسسية؟'], ['ما هي آلية تكوّن الجلطة الدموية؟'], ['كيف بيشتغل الفحم النشط بحالات التسمم؟'], ['شو الفرق بين قرحة المعدة وقرحة الاثني عشر؟'],
].map(([q, key], k) => ({ k, q, key: key || '', lang: /[\u0600-\u06FF]/.test(q) ? 'ar' : 'en' })).filter((x) => [0, 1, 2, 3, 5, 6, 7, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 37].includes(x.k));
Q.forEach((x) => { if (riskyOf('', x.q) || caseOf(x.q)) console.log('NOT EASY', x.k); x.sure = !!sureOf(x.q); });
const PUB = crypto.createPublicKey({ key: Buffer.from('MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEArR2jU85PH2kRlVUIWvaeIztcskXiV1toJ4f7zfja/RDGjiE0Fa7W3e1r4GKF+wrSPsoC0hKipP6CxB7TeS8DlKpXNIqb9JrAgLZRsq9gS9Z52rns6Ft1XXiIYZi3fSS4FqLMC9TbvN2cRMrLboP+PKwir65Z7nDU5u7n2kZoT9wvungCrv2KH7QcFBGLFtGYIPb11t4SDvA9HPO6M0DUctzOJA53yQkFoFeI9iA8gPePAIr9Kgixh5CUUhKj4tfyc1SSjloOsx/CCAFLbi8fPnCPT2i4oY+V1IlwMYcpPv74PVFIVpRX7uB9LL1k+8TYxxPbSjy20+Yzkc/oZh6HMwIDAQAB', 'base64'), format: 'der', type: 'spki' });
const enc = (o) => { const k = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', k, iv), d = Buffer.concat([c.update(JSON.stringify(o), 'utf8'), c.final()]); console.log('ENC ' + [crypto.publicEncrypt(PUB, k), iv, c.getAuthTag(), d].map((b) => b.toString('base64')).join('.')); };

const A = process.env.CLOUDFLARE_ACCOUNT_ID, H = { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' }, API = `https://api.cloudflare.com/client/v4/accounts/${A}`;
const DBID = (fs.readFileSync(new URL('../wrangler.test.toml', import.meta.url), 'utf8').match(/database_id = "([^"]+)"/) || [])[1], IDX = new URL('../../../apps/web/public/duck/', import.meta.url), net = globalThis.fetch;
globalThis.fetch = (u, o) => (String(u).startsWith('https://x/duck/') ? Promise.resolve(new Response(fs.readFileSync(new URL(String(u).slice(15).split('?')[0], IDX)))) : net(u, o));
const post = async (p, b) => { const r = await net(API + p, { method: 'POST', headers: H, body: JSON.stringify(b) }), j = await r.json().catch(() => ({})); if (!j.success) throw new Error(`${r.status}`); return j.result; };
const { run: runAi, stop } = await aiProxy();
const READ = /^\s*SELECT[\s\S]*FROM duck_(vec|piece|word|near)\b/i;
const DB = { prepare: (sql) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, all: async () => (READ.test(sql) ? (await post(`/d1/database/${DBID}/query`, { sql, params: a }))[0] : { results: [] }), run: async () => ({}), first: async () => (/duck_use/.test(sql) ? { n: 1 } : null) }; return o; }, batch: async () => [] };
let spent = 0; const memo = new Map();
const AI = { run: (m, b) => { const k = JSON.stringify([m, b]); if (!memo.has(k)) memo.set(k, (async () => { if (spent > 200) throw new Error('cap'); const r = await runAi(m, b); spent += (r.usage || {}).neurons ?? (r.meta || {}).neurons ?? 0; return r; })()); return memo.get(k); } };
const env = { ...process.env, AI, DB, DUCK_OPEN: 'all' }, day = new Date().toISOString().slice(0, 10), nap = (ms) => new Promise((ok) => setTimeout(ok, ms));
const src = fs.readFileSync(new URL('../../../apps/web/src/lib/duck.js', import.meta.url), 'utf8');
const { words } = await import('data:text/javascript,' + encodeURIComponent(src.slice(src.indexOf('const STOP'), src.indexOf('let idx = null'))));
const docs = JSON.parse(fs.readFileSync(new URL('search.json', IDX), 'utf8')), df = new Map();
const toks = docs.map((d) => { const l = [...words(`${d.h} ${d.en} ${d.c}`), ...words(`${d.h} ${d.en}`), ...words(d.t)], tf = new Map(); l.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1)); tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)); return { tf, len: l.length }; });
const avg = toks.reduce((n, x) => n + x.len, 0) / toks.length;
const search = (q, n) => toks.map(({ tf, len }, i) => [[...new Set(words(q))].reduce((s, w) => { const f = tf.get(w); return f ? s + Math.log(1 + (docs.length - df.get(w) + 0.5) / (df.get(w) + 0.5)) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * len / avg)) : s; }, 0), i]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => docs[x[1]].i);

// what the router and the browser would have sent: the same for the three
const prep = new Map(), ready = (x) => { if (!prep.has(x.k)) prep.set(x.k, (async () => {
  let st = {};
  if (!x.sure) for (let k = 0; k < 4; k++) { const rt = await thinkSmart((s, t) => D.gemini.evalOne({ ...env, U: { kind: 'dev' } }, day, 'gemini31', t, null, s).then((r) => r.a || null), `New message: ${x.q}`).catch(() => null); if (rt && rt.steps) { st = rt.steps[0] || {}; break; } await nap(5000); }
  const parts = st.find || [], ls = [search(x.q, 8), ...parts.map((p) => search(p, 4))];
  return { parts, mean: st.mean, ids: [...new Set(Array.from({ length: 8 }, (_, k) => ls.map((l) => l[k])).flat().filter((i) => i != null))].slice(0, 16), hard: st.hard };
})()); return prep.get(x.k); };
const out = {}; Q.forEach((x) => { out[x.k] = { k: x.k, q: x.q, lang: x.lang, key: x.key, r: {} }; });
const judge = async (x) => {
  const ks = W.filter((w) => x.r[w].a).sort(() => Math.random() - 0.5); if (ks.length < 2) return;
  const sys = 'You are a strict pharmacology professor marking students\' tutors. Several tutors answered the same question. Mark each one alone: "ok" 2 = correct and answers the question, 1 = correct but leaves out something the question needs, or is unclear, 0 = has a wrong statement that matters or does not answer; "wrong" = the wrong sentence copied, or ""; "clear" 1-5 how easy a student understands it. Length is no merit. Reply with JSON only: {"A":{"ok":2,"wrong":"","clear":4},…}';
  const p = `Question: ${x.q}\n${x.key ? `The right answer: ${x.key}\n` : ''}\n${ks.map((w, i) => `=== Tutor ${'ABC'[i]}\n${x.r[w].a}`).join('\n\n')}`;
  for (let k = 0; k < 4; k++) { const r = await D.gemini.evalOne({ ...env, U: { kind: 'dev' } }, day, 'zai', p, null, sys); try { const j = JSON.parse(String(r.a).match(/\{[\s\S]*\}/)[0]); ks.forEach((w, i) => { x.r[w].j = j['ABC'[i]]; }); return; } catch (e) { await nap(Math.min(r.wait || 8000, 40000)); } }
};
const END = Date.now() + 22 * 60000; let fresh = 0;
const lane = async (w) => {
  for (const x of Q) {
    const p = await ready(x), t = Date.now(), o = out[x.k]; let r = {}, tries = 0; const fails = [];
    for (; tries < 4 && Date.now() < END; tries++) {
      // a fresh copy each time: what an earlier failure put to rest is asked again
      const M = await import(S(`tmp-${w}.js`) + '?' + ++fresh), t1 = Date.now();
      [, r] = await M.duck('/duck/ask', { id: `gn${x.k}${w}${tries}`, q: x.q, ...p, hard: 0, study: 1, fresh: 1, tk: 1 }, env, Date.now(), '1.1.1.1', 'https://x').catch((e) => [0, { error: String(e) }]);
      r = { ...r, all: Date.now() - t1 }; if (r.by === w) break;
      fails.push((String(JSON.stringify(r.why)).match(/503|timeout|\d+ a min/) || ['other'])[0]); r = {}; await nap(30000);
    }
    o.r[w] = { a: r.a || '', by: r.by, ms: r.ms, all: r.all, chk: r.chk, tries, fails, src: (r.src || []).length, tk: r.tk };
    console.log(`${x.k} ${w} by ${r.by} ${r.all} ms failed first ${fails.join(',') || 0} tk ${JSON.stringify(r.tk)}`);
    if (W.every((v) => o.r[v])) judging.push(judge(o).then(() => enc(o)));
    await nap(Math.max(0, (w === 'gemini' ? 12000 : 21000) - (Date.now() - t)));
  }
};
const judging = [];
await Promise.all(W.map(lane)); await Promise.all(judging);
console.log('DONE SPENT', spent.toFixed(1));
stop(); process.exit(0);
