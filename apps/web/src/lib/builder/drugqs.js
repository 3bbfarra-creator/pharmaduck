/* «ابني التحدي كامل» (owner, 2026-12-13): questions about the drugs in the slides, from official references, with no AI.
   - RxClass (NIH/NLM): every word of the slides that RxClass knows as a drug → «Which class?» (EPC) and «Mechanism?» (MOA),
     the wrong options being the classes / mechanisms of the challenge's other drugs.
   - openFDA drug labels: cases. A condition (pregnancy, asthma, kidney or liver disease, heart block, bleeding) that one
     drug's label lists under contraindications or its boxed warning, and the others' labels don't → «A pregnant woman…
     which drug?». One question per condition, the right drug being one of the challenge's.
   Every question carries its source (q.ev), like a question «افحص الأجوبة» found evidence for.
   The rules find words, they don't understand: a case that needs reasoning stays for the developer. */
import { getJ, label, labelLink } from '@/lib/builder/evidence';

const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
let seed = 5;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function hash(s) { let h = 2166136261; const t = norm(s); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);

/* the words of each section that could be a drug's generic name: one word, letters only, 5–22 long */
const NOT_DRUG = /^(which|their|there|these|those|about|after|before|patient|patients|disease|effect|effects|blood|cells?|tissue|receptor|receptors|enzyme|enzymes|protein|proteins|treatment|therapy|dose|doses|drug|drugs|agent|agents|acute|chronic|common|severe|normal|increase|decrease|inhibit\w*|cause\w*|level\w*|function|system|action|activity|response|syndrome|infection\w*|example|between|during|within|without|through|following|important|including|reduce\w*|produce\w*|result\w*|clinical|first|second|third|major|minor)$/i;
function candidates(ch) {
  const where = new Map();   // drug → section id (the first one it appears in)
  const add = (text, sec) => {
    for (const w of String(text || '').match(/\b[A-Za-z][a-z]{4,21}\b/g) || []) {
      const d = w.toLowerCase();
      if (NOT_DRUG.test(d) || where.has(d)) continue;
      where.set(d, sec);
    }
  };
  for (const s of ch.sections) {
    for (const b of s.blocks) {
      if (b.k === 'terms') b.i.forEach(([t, d]) => { add(t, s.id); add(d, s.id); });
      else if (b.k === 'vs') [b.th, ...b.rows].forEach((r) => r.forEach((c) => add(c, s.id)));
      else if (b.k === 'steps') b.i.forEach(([t]) => add(t, s.id));
      else if (b.k === 'key') add(b.b, s.id);
      else (b.i || []).forEach((x) => add(x, s.id));
    }
  }
  // the usual endings of generic names first, so the 60 lookups go to likely drugs
  const SUF = /(olol|pril|sartan|dipine|statin|azole|mycin|cillin|cycline|floxacin|prazole|tidine|zepam|zolam|triptan|parin|xaban|gatran|mab|nib|vir|caine|done|pam|lam|ine|ide|one|ate|ium|in|il|ol)$/;
  return [...where.entries()].sort((a, b) => (SUF.test(b[0]) ? 1 : 0) - (SUF.test(a[0]) ? 1 : 0)).slice(0, 60);
}

async function classes(drug) {
  const j = await getJ(`https://rxnav.nlm.nih.gov/REST/rxclass/class/byDrugName.json?drugName=${encodeURIComponent(drug)}&relaSources=FDASPL+MEDRT`);
  const list = j && j.rxclassDrugInfoList && j.rxclassDrugInfoList.rxclassDrugInfo;
  if (!list || !list.length) return null;
  const of = (type) => [...new Set(list.filter((x) => x.rxclassMinConceptItem.classType === type).map((x) => norm(x.rxclassMinConceptItem.className)))];
  const epc = of('EPC'), moa = of('MOA');
  return epc.length || moa.length ? { epc, moa } : null;
}

const CONDS = [
  [/pregnan|fetal toxicity|fetus/i, 'A pregnant woman asks about her medicines.', 'pregnancy'],
  [/\basthma|bronchospas/i, 'A patient has asthma.', 'asthma'],
  [/renal (impairment|failure|disease)|kidney (disease|failure)|anuria/i, 'A patient has severe kidney disease.', 'kidney disease'],
  [/hepatic (impairment|disease|failure)|liver disease|active liver/i, 'A patient has liver disease.', 'liver disease'],
  [/heart block|sick sinus|bradycardia/i, 'A patient has heart block or a slow heart rate.', 'heart block / bradycardia'],
  [/active bleeding|bleeding disorder|hemorrhag/i, 'A patient has active bleeding.', 'bleeding'],
];
const pullCI = (lab) => (lab ? [...(lab.contraindications || []), ...(lab.boxed_warning || [])].join(' ') : '');

export async function drugQuestions(ch, say) {
  seed = 5;
  const out = [];
  const cands = candidates(ch);
  const drugs = [];   // { d, sec, epc, moa }
  let k = 0;
  for (const [d, sec] of cands) {
    k++;
    if (say && k % 5 === 1) say(`عم بدوّر على الأدوية بـ RxClass… (${k} من ${cands.length})`);
    const c = await classes(d).catch(() => null);
    if (c) drugs.push({ d, sec, ...c });
  }
  if (drugs.length < 3) return out;
  const rx = (d) => `https://mor.nlm.nih.gov/RxClass/search?query=${encodeURIComponent(d)}&searchBy=drug`;
  const push = (sec, l, q, right, wrong, e, kind, ev) => {
    const w = [...new Set(wrong.filter((x) => x && norm(x).toLowerCase() !== norm(right).toLowerCase()))].slice(0, 3);
    if (w.length < 2) return;
    const o = shuffle([right, ...w]);
    out.push({ id: 'g' + hash(q + right), sec, l, q, o, a: o.indexOf(right), e, src: 'auto', kind, ev: { ...ev, at: Date.now() } });
  };
  // 1. class and mechanism
  for (const g of drugs) {
    const others = drugs.filter((x) => x !== g);
    if (g.epc.length) {
      const right = g.epc[0];
      push(g.sec, 2, `${cap(g.d)} belongs to which pharmacologic class?`, right, shuffle(others.flatMap((x) => x.epc).filter((x) => !g.epc.includes(x))),
        `${cap(g.d)}: ${g.epc.join('، ')} (RxClass, NIH)`, 'drug', { st: 'ok', src: 'RxClass (NIH)', note: `${g.d}: ${g.epc.join('، ')}`, link: rx(g.d) });
    }
    if (g.moa.length) {
      const right = g.moa[0];
      push(g.sec, 2, `What is the mechanism of action of ${cap(g.d)}?`, right, shuffle(others.flatMap((x) => x.moa).filter((x) => !g.moa.includes(x))),
        `${cap(g.d)}: ${g.moa.join('، ')} (RxClass, NIH)`, 'drug', { st: 'ok', src: 'RxClass (NIH)', note: `${g.d}: ${g.moa.join('، ')}`, link: rx(g.d) });
    }
  }
  // 2. cases from the labels
  const some = drugs.slice(0, 16);
  if (say) say('عم بقرا نشرات الأدوية من openFDA…');
  const labs = await Promise.all(some.map((g) => label(g.d).catch(() => null)));
  const ci = some.map((g, i) => ({ g, t: pullCI(labs[i]), ok: !!labs[i] })).filter((x) => x.ok);
  for (const [re, story, what] of CONDS) {
    const yes = ci.filter((x) => re.test(x.t)), no = ci.filter((x) => !re.test(x.t));
    if (!yes.length || no.length < 2) continue;
    const r = yes[Math.floor(rnd() * yes.length)];
    const m = r.t.match(new RegExp(`[^.]{0,90}(${re.source})[^.]{0,90}`, 'i'));
    push(r.g.sec, 3, `${story} Which of these drugs does its FDA label list as contraindicated (or warn against) in ${what}?`, cap(r.g.d),
      shuffle(no.map((x) => cap(x.g.d))), `${cap(r.g.d)} (openFDA): «${norm(m ? m[0] : '').slice(0, 170)}»`, 'case',
      { st: 'ok', src: 'openFDA', note: `نشرة ${r.g.d} بتذكر ${what}.`, link: labelLink(r.g.d) });
  }
  return out;
}
