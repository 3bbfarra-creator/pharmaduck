/* «افحص الأجوبة» in «ابني تحدي» (owner, 2026-12-13: «ما بيقدر يتأكد من صحة الاجابات حسب مراجع عالمية؟»). Plain rules,
   no AI: for every past exam question and every question a developer wrote, the site looks for evidence of the marked
   answer in three places, and marks the question ✓ (supported), ✗ (the evidence points to another option) or ⚠ (no
   evidence either way). ✗ stops publishing until a developer confirms the answer (q.sure).
     1. the challenge's own slides (its sections): the lines that share the question's words — which options do they name?
     2. the site's reviewed question banks (window.PD_* of the published challenges): the same question, another answer?
     3. drug references: RxClass (NIH/NLM: a drug's class and mechanism) and openFDA drug labels (indications,
        contraindications, interactions, pregnancy, adverse reactions, boxed warning). Only questions that name a drug and
        ask about one of those can be checked there.
   A question about reasoning (a patient case) usually comes out ⚠: the rules find words, they don't understand. */
import { asQuestion } from '@/lib/fixes';

const n = (s) => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9؀-ۿ\s-]/g, ' ').replace(/\s+/g, ' ').trim();
const STOP = new Set('which what when where most following true false correct incorrect statement about with from that this these those their there have been into than then them they used does following except least best first only also other many more such each both between under over after before while because cause caused patient patients drug drugs following answer option options type types following called known'.split(' '));
const kw = (s) => [...new Set(n(s).split(' ').filter((w) => w.length >= 4 && !STOP.has(w)))];
const has = (text, opt) => {
  const o = n(opt);
  if (!o || o.length < 2) return false;
  if (o.length <= 4) return new RegExp(`(^|\\s)${o.replace(/[-]/g, '\\-')}(\\s|$)`).test(text);
  return text.includes(o) || kw(opt).length > 0 && kw(opt).every((w) => text.includes(w));
};
const isTF = (q) => q.o.length === 2 && /^(true|false|صح|غلط|خطأ)$/i.test(n(q.o[0]));

/* ---------- 1. the slides ---------- */
function corpus(ch) {
  const L = [];
  const add = (t, s) => { if (t && typeof t === 'string') L.push({ t: n(t), raw: t, where: s.sl ? `شريحة ${s.sl}` : (s.h || s.en) }); };
  for (const s of ch.sections) {
    add(s.idea, s);
    for (const b of s.blocks) {
      if (b.k === 'terms') b.i.forEach(([a, d]) => add(`${a}: ${d}`, s));
      else if (b.k === 'steps') b.i.forEach(([a]) => add(a, s));
      else if (b.k === 'vs') b.rows.forEach((r) => add(r.map((c, i) => `${b.th[i] || ''} ${c}`).join(' | '), s));
      else if (b.k === 'key') add(b.b, s);
      else (b.i || []).forEach((x) => add(x, s));
    }
  }
  return L;
}
function fromSlides(q, lines) {
  if (isTF(q)) return null;
  const words = kw(q.q).filter((w) => !q.o.some((o) => n(o).includes(w)));
  if (words.length < 2) return null;
  const need = Math.max(2, Math.ceil(words.length * 0.35));
  const near = lines.map((l) => ({ l, s: words.filter((w) => l.t.includes(w)).length })).filter((x) => x.s >= need).sort((a, b) => b.s - a.s).slice(0, 6);
  if (!near.length) return null;
  const hits = q.o.map((o) => near.filter((x) => has(x.l.t, o)).length);
  const right = hits[q.a] || 0, other = Math.max(0, ...hits.filter((_, i) => i !== q.a));
  const line = (i) => near.find((x) => has(x.l.t, q.o[i]));
  if (right > 0 && right >= other) return { st: 'ok', src: 'الشرائح', note: `${line(q.a).l.where}: «${line(q.a).l.raw.slice(0, 140)}»` };
  if (other > 0 && right === 0) { const i = hits.indexOf(other); return { st: 'bad', src: 'الشرائح', note: `${line(i).l.where} بتذكر «${q.o[i]}»: «${line(i).l.raw.slice(0, 140)}»` }; }
  return null;
}

/* ---------- 2. the site's own question banks ---------- */
const BANKS = ['qbank', 'tox-qbank', 'tox-past', 'pharmacotherapy-qbank', 'pharmacotherapy-past', 'pathophys-qbank', 'genetics-qbank', 'genetics-past',
  'patho-data', 'micro-data', 'research-data', 'botany-data', 'ceutics-data', 'ceutics2-data', 'ceutics3-data', 'biochem-data', 'biochem2-data',
  'medchem-past', 'medchem2-past', 'medchem3-past', 'organic-past', 'organic2-past', 'organic3-past'];
let bankIndex = null;
const load = (src) => new Promise((ok) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ok; document.head.appendChild(s); });
async function banks(say) {
  if (bankIndex) return bankIndex;
  if (say) say('عم بحمّل بنوك أسئلة الموقع…');
  await Promise.all(BANKS.map((b) => load(`/challenge/${b}.js?ev=1`)));
  const idx = [];
  const seen = new WeakSet();
  const walk = (v, where, d) => {
    if (!v || typeof v !== 'object' || seen.has(v) || d > 7) return;
    seen.add(v);
    const Q = asQuestion(v);
    if (Q) idx.push({ q: n(Q.q), words: new Set(kw(Q.q)), right: n(Q.opts[Q.ans]), opts: Q.opts.map(n), where });
    (Array.isArray(v) ? v : Object.values(v)).forEach((x) => walk(x, where, d + 1));
  };
  Object.keys(window).filter((k) => /^PD_/.test(k)).forEach((k) => { try { walk(window[k], k, 0); } catch { /* skip */ } });
  bankIndex = idx;
  return idx;
}
const NAMES = [['PD_QBANK', 'بنك الفارما'], ['PD_TOX', 'علم السموم'], ['PD_RX', 'العلاجيات'], ['PD_PHYS', 'فسيولوجية الأمراض'], ['PD_GEN', 'الوراثة'],
  ['PD_PAT', 'الباثو'], ['PD_MIC', 'المايكرو'], ['PD_RES', 'البحث العلمي'], ['PD_BOT', 'الصيدلة النباتية'], ['PD_CEU', 'الصيدلانيات'], ['PD_BC', 'الكيمياء الحيوية'],
  ['PD_MED', 'الكيمياء الطبية'], ['PD_ORG', 'الكيمياء العضوية']];
const BANK_NAME = (k) => (NAMES.find(([p]) => k.startsWith(p)) || [0, k])[1];
function fromBanks(q, idx) {
  const me = n(q.q), words = new Set(kw(q.q));
  let best = null, score = 0;
  for (const b of idx) {
    let s;
    if (b.q === me) s = 1;
    else {
      if (!words.size || !b.words.size) continue;
      let inter = 0; words.forEach((w) => { if (b.words.has(w)) inter++; });
      s = inter / (words.size + b.words.size - inter);
    }
    if (s > score) { score = s; best = b; }
  }
  if (!best || score < 0.8) return null;
  const mine = n(q.o[q.a]);
  if (best.right === mine) return { st: 'ok', src: 'بنوك الموقع', note: `نفس السؤال بـ${BANK_NAME(best.where)}، ونفس الجواب.` };
  const theirs = q.o.findIndex((o) => n(o) === best.right);
  if (theirs >= 0) return { st: 'bad', src: 'بنوك الموقع', note: `نفس السؤال بـ${BANK_NAME(best.where)} جوابه «${q.o[theirs]}».` };
  return null;
}

/* ---------- 3. drug references: RxClass and openFDA ---------- */
const cache = new Map();
export const getJ = async (url) => {
  if (cache.has(url)) return cache.get(url);
  const p = fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  cache.set(url, p);
  return p;
};
async function classesOf(drug) {
  const d = n(drug);
  if (!/^[a-z][a-z-]{3,30}$/.test(d)) return null;
  const j = await getJ(`https://rxnav.nlm.nih.gov/REST/rxclass/class/byDrugName.json?drugName=${encodeURIComponent(d)}&relaSources=ATC+MEDRT+FDASPL`);
  const list = j && j.rxclassDrugInfoList && j.rxclassDrugInfoList.rxclassDrugInfo;
  if (!list || !list.length) return null;
  // the drug's classes and mechanisms only (not its diseases, chemistry or the VA's mixed groups)
  return [...new Set(list.filter((x) => /^(ATC1-4|EPC|MOA|PE)$/.test(x.rxclassMinConceptItem.classType)).map((x) => n(x.rxclassMinConceptItem.className)))];
}
// words of a class name or an option, so «Beta blockers» meets «Beta blocking agents» and «HMG-CoA» meets «HMG CoA»
const ABBR = { ace: 'angiotensin converting enzyme', arb: 'angiotensin receptor blocker', arbs: 'angiotensin receptor blocker', ppi: 'proton pump inhibitor',
  ppis: 'proton pump inhibitor', ssri: 'serotonin reuptake inhibitor', ssris: 'serotonin reuptake inhibitor', nsaid: 'anti inflammatory', nsaids: 'anti inflammatory',
  ccb: 'calcium channel blocker', ccbs: 'calcium channel blocker', maoi: 'monoamine oxidase inhibitor', tca: 'tricyclic', tcas: 'tricyclic' };
const stem = (w) => (w.length > 4 ? w.replace(/(ing|ers|er|es|s)$/, '') : w);
const toksOf = (s) => n(s).split(/[\s-]+/).flatMap((w) => (ABBR[w] ? ABBR[w].split(' ') : [w])).filter((w) => w.length >= 2 && !/^(of|the|and|agents?|drugs?|other|class|group|containing|product)$/.test(w)).map(stem);
const inClass = (opt, classes) => { const o = toksOf(opt); return o.length > 0 && classes.some((c) => { const t = new Set(toksOf(c)); return o.every((w) => t.has(w)); }); };
const SECTION = [
  [/contraindicat/i, ['contraindications'], 'موانع الاستعمال'],
  [/boxed|black box/i, ['boxed_warning'], 'التحذير المؤطّر'],
  [/interact/i, ['drug_interactions'], 'التداخلات'],
  [/pregnan|teratogen|lactat|breast/i, ['pregnancy', 'use_in_specific_populations', 'pregnancy_or_breast_feeding'], 'الحمل'],
  [/adverse|side effect|toxicit/i, ['adverse_reactions', 'warnings_and_cautions', 'warnings'], 'الأعراض الجانبية'],
  [/indicat|used (to|for|in)|treat|drug of choice|management of/i, ['indications_and_usage'], 'الاستعمالات'],
  [/mechanism|acts by|works by|inhibit/i, ['mechanism_of_action', 'clinical_pharmacology'], 'آلية العمل'],
];
export async function label(drug) {
  const d = n(drug);
  if (!/^[a-z][a-z -]{3,40}$/.test(d)) return null;
  const j = await getJ(`https://api.fda.gov/drug/label.json?search=openfda.generic_name:%22${encodeURIComponent(d)}%22&limit=1`);
  return j && j.results && j.results[0] ? j.results[0] : null;
}
export const labelLink = (drug) => `https://api.fda.gov/drug/label.json?search=openfda.generic_name:%22${encodeURIComponent(n(drug))}%22&limit=1`;
async function fromDrugs(q) {
  if (isTF(q)) return null;
  const qWords = kw(q.q);
  const optsShort = q.o.every((o) => n(o).split(' ').length <= 4);
  // a drug named in the question (one of its words that RxClass knows)
  let qDrug = null, qClasses = null;
  for (const w of qWords.slice(0, 6)) { const c = await classesOf(w); if (c && c.length) { qDrug = w; qClasses = c; break; } }
  const sec = SECTION.find(([re]) => re.test(q.q));
  // A. the question names a drug and asks its class or mechanism: which option is one of its classes?
  if (qDrug && /class|belong|category|mechanism|acts by|works by|is an?\b|is classified/i.test(q.q) && optsShort) {
    const score = q.o.map((o) => (inClass(o, qClasses) ? 1 : 0));
    if (score[q.a] && score.filter(Boolean).length === 1) return { st: 'ok', src: 'RxClass (NIH)', note: `${qDrug}: ${qClasses.slice(0, 3).join('، ')}`, link: `https://mor.nlm.nih.gov/RxClass/search?query=${encodeURIComponent(qDrug)}&searchBy=drug` };
    const i = score.indexOf(1);
    if (!score[q.a] && score.filter(Boolean).length === 1) return { st: 'bad', src: 'RxClass (NIH)', note: `RxClass بيصنّف ${qDrug} كـ«${q.o[i]}».`, link: `https://mor.nlm.nih.gov/RxClass/search?query=${encodeURIComponent(qDrug)}&searchBy=drug` };
  }
  // B. the options are drugs and the question asks a class: which drug is in it?
  if (!qDrug && optsShort && /class|belong|is an?\b|which (of the following )?(drug|agent|medication)/i.test(q.q)) {
    const cls = await Promise.all(q.o.map((o) => classesOf(o)));
    if (cls.filter(Boolean).length >= 2) {
      const qt = toksOf(q.q.replace(/which (of the following )?(drug|agent|medication)s?|is an?|belongs? to/gi, ' '));
      const fit = cls.map((c) => (c ? qt.filter((w) => c.some((x) => new Set(toksOf(x)).has(w))).length : 0));
      const top = Math.max(...fit);
      if (top > 0 && fit.filter((x) => x === top).length === 1) {
        const i = fit.indexOf(top);
        const link = `https://mor.nlm.nih.gov/RxClass/search?query=${encodeURIComponent(q.o[i])}&searchBy=drug`;
        return i === q.a ? { st: 'ok', src: 'RxClass (NIH)', note: `${q.o[i]}: ${cls[i].slice(0, 3).join('، ')}`, link } : { st: 'bad', src: 'RxClass (NIH)', note: `حسب RxClass الأقرب «${q.o[i]}» (${cls[i].slice(0, 2).join('، ')}).`, link };
      }
    }
  }
  if (!sec) return null;
  const pull = (lab) => (lab ? n(sec[1].map((k) => (lab[k] || []).join(' ')).join(' ')) : '');
  // C. the question names a drug and asks a label section: which option does that section of its label mention?
  if (qDrug) {
    const text = pull(await label(qDrug));
    if (text) {
      const hits = q.o.map((o) => has(text, o));
      if (hits[q.a] && hits.filter(Boolean).length === 1) return { st: 'ok', src: 'openFDA', note: `نشرة ${qDrug} (${sec[2]}) بتذكر «${q.o[q.a]}».`, link: labelLink(qDrug) };
      if (!hits[q.a] && hits.filter(Boolean).length === 1) { const i = hits.indexOf(true); return { st: 'bad', src: 'openFDA', note: `نشرة ${qDrug} (${sec[2]}) بتذكر «${q.o[i]}» مش «${q.o[q.a]}».`, link: labelLink(qDrug) }; }
    }
  }
  // D. the options are drugs: whose label (that section) mentions the question's condition?
  if (!qDrug && optsShort) {
    const cond = qWords.filter((w) => !sec[0].test(w)).slice(0, 4);
    if (cond.length) {
      const texts = await Promise.all(q.o.map(async (o) => pull(await label(o))));
      if (texts.filter(Boolean).length >= 2) {
        const fit = texts.map((t) => (t ? cond.filter((w) => t.includes(w)).length : 0));
        const top = Math.max(...fit);
        if (top >= Math.min(2, cond.length) && fit.filter((x) => x === top).length === 1) {
          const i = fit.indexOf(top);
          return i === q.a ? { st: 'ok', src: 'openFDA', note: `نشرة ${q.o[i]} (${sec[2]}) بتذكر ${cond.filter((w) => texts[i].includes(w)).join('، ')}.`, link: labelLink(q.o[i]) }
            : { st: 'bad', src: 'openFDA', note: `نشرة «${q.o[i]}» (${sec[2]}) هي اللي بتذكر ${cond.filter((w) => texts[i].includes(w)).join('، ')}.`, link: labelLink(q.o[i]) };
        }
      }
    }
  }
  return null;
}

/* ---------- all three, for every question that needs it ---------- */
export async function checkAnswers(ch, say) {
  const lines = corpus(ch);
  const idx = await banks(say);
  const out = {};
  const list = [...ch.past, ...ch.questions.filter((q) => q.src !== 'auto')].filter((q) => q.a >= 0 && q.o.length >= 2);
  let k = 0;
  for (const q of list) {
    k++;
    if (say) say(`عم بفحص ${k} من ${list.length}…`);
    const found = [fromBanks(q, idx), fromSlides(q, lines)];
    if (!found.some((x) => x && x.st === 'bad')) found.push(await fromDrugs(q).catch(() => null));
    const got = found.filter(Boolean);
    out[q.id] = got.find((x) => x.st === 'bad') || got.find((x) => x.st === 'ok') || { st: 'none', note: 'ما لقيت دليل بالشرائح ولا ببنوك الموقع ولا بمراجع الأدوية.' };
    out[q.id].at = Date.now();
  }
  return out;
}

/* ---------- a suggestion for an old exam question with no marked answer (owner, 2026-12-13: no member voting) ----------
   Each option is tried as if it were the answer, against the same three sources. The option that comes out «ok» and no other
   is the suggestion. It is never marked by itself: the developer presses «اعتمده» on it. A site bank, or two sources agreeing,
   makes it «عالي»; one source «متوسط». */
export async function suggestAnswers(ch, say) {
  const lines = corpus(ch);
  const idx = await banks(say);
  const out = {};
  const list = ch.past.filter((q) => q.a < 0 && q.o.length >= 2);
  let k = 0;
  for (const q of list) {
    k++;
    if (say) say(`عم بدوّر على جواب السؤال ${k} من ${list.length}…`);
    const per = [];
    for (let i = 0; i < q.o.length; i++) {
      const t = { ...q, a: i };
      const got = [fromBanks(t, idx), fromSlides(t, lines)];
      if (!got.some(Boolean)) got.push(await fromDrugs(t).catch(() => null));
      per.push(got.filter((x) => x && x.st === 'ok'));
    }
    const ok = per.map((x, i) => [i, x]).filter(([, x]) => x.length);
    if (ok.length !== 1) continue;
    const [i, ev] = ok[0];
    const srcs = [...new Set(ev.map((x) => x.src))];
    out[q.id] = { i, src: srcs.join(' + '), conf: srcs.includes('بنوك الموقع') || srcs.length > 1 ? 'عالي' : 'متوسط', note: ev[0].note, link: ev[0].link || '', at: Date.now() };
  }
  return out;
}
