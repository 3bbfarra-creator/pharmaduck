/* «مساعد مشروع التخرج»: everything about the search step.
   - word-form rules that work offline (plural -> truncation, UK/US spelling, hyphen forms, phrases in quotes)
   - live help from PubMed (NCBI E-utilities, free, CORS-enabled): how many records a search returns, how PubMed maps the
     words (the MeSH heading), the MeSH entry terms as synonyms, and a spelling check. Every call fails quietly offline.
   - the search string in the syntax of each database, and checks on it. */

const EUTILS = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
const TOOL = '&tool=pharmaduck&email=PharmaDuck7%40hotmail.com';

/* E-utilities allow 3 requests a second without a key: one at a time, 350 ms apart. A call that fails (a phone network
   blip, «too many requests», a busy server) is tried once more after a short wait before it counts as failed. */
let last = 0;
let chain = Promise.resolve();
function get(url, as = 'json') {
  const run = async () => {
    const wait = Math.max(0, last + 350 - Date.now());
    if (wait) await new Promise((r) => setTimeout(r, wait));
    last = Date.now();
    const once = async () => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000);
      try {
        const res = await fetch(url + TOOL, { signal: ctrl.signal });
        if (!res.ok) throw new Error('http ' + res.status);
        return await (as === 'json' ? res.json() : res.text());
      } finally { clearTimeout(timer); }
    };
    try { return await once(); } catch (e) {
      await new Promise((r) => setTimeout(r, 1500));
      last = Date.now();
      return once();
    }
  };
  const p = chain.then(run, run);
  chain = p.catch(() => {});
  return p;
}

/* how many PubMed records, and how PubMed read the query */
export async function pubmedCount(query) {
  const j = await get(`${EUTILS}esearch.fcgi?db=pubmed&retmode=json&retmax=0&term=${encodeURIComponent(query)}`);
  const r = j.esearchresult || {};
  const missing = [].concat((r.errorlist && r.errorlist.phrasesnotfound) || [], (r.warninglist && r.warninglist.quotedphrasesnotfound) || [])
    .map((x) => String(x).replace(/"/g, '').trim()).filter(Boolean);
  return { count: Number(r.count || 0), translation: r.querytranslation || '', errors: [...new Set(missing)] };
}

/* a term -> its MeSH heading and the heading's entry terms (synonyms PubMed itself lists) */
export async function meshFor(term) {
  const s = await get(`${EUTILS}esearch.fcgi?db=mesh&retmode=json&retmax=3&term=${encodeURIComponent(term)}`);
  const ids = ((s.esearchresult || {}).idlist || []).slice(0, 3);
  if (!ids.length) return [];
  const d = await get(`${EUTILS}esummary.fcgi?db=mesh&retmode=json&id=${ids.join(',')}`);
  const out = [];
  ids.forEach((id) => {
    const it = d.result && d.result[id];
    if (!it || !it.ds_meshterms || !it.ds_meshterms.length) return;
    const heading = it.ds_meshterms[0];
    const entry = it.ds_meshterms.slice(1)
      .filter((x) => x && x.length <= 60 && !/,/.test(x))   // inverted forms ("Diabetes, Gestational") read badly in free text
      .slice(0, 12);
    out.push({ heading, entry, note: String(it.ds_scopenote || '').slice(0, 220) });
  });
  return out;
}

/* PubMed's own spelling suggestion ('' when it has none) */
/* PubMed's speller (espell) answers with a "corrected" query even when nothing is misspelled: it drops hyphens and
   dashes («Drug–Drug» → «drug drug»), lower-cases, and swaps word forms («reduce» → «reduced», even for the word alone).
   So a word counts as misspelled only when its letters really change: not punctuation or case, not an ending
   (s/es/d/ed/ing/ly) added or dropped, and never an abbreviation or a word with digits (DDI, SGLT2). The answer is the
   student's own text with only those words replaced, or '' when there is nothing to fix (2026-12-04, owner: the
   suggested question itself came back «with mistakes»). */
const ENDINGS = ['s', 'es', 'd', 'ed', 'ing', 'ly'];
const tokens = (t) => String(t).toLowerCase().split(/[\s\-\u2010-\u2015/]+/).map((w) => w.replace(/[^a-z0-9]/g, '')).filter(Boolean);
const sameWord = (a, b) => {
  if (a === b) return true;
  const [s1, l1] = a.length <= b.length ? [a, b] : [b, a];
  return l1.startsWith(s1) && ENDINGS.includes(l1.slice(s1.length));
};
const skipWord = (w) => /\d/.test(w) || (w.length >= 2 && w === w.toUpperCase() && /[A-Z]/.test(w)) || w.replace(/[^A-Za-z]/g, '').length < 3;
async function espell(text) {
  const x = await get(`${EUTILS}espell.fcgi?db=pubmed&term=${encodeURIComponent(text)}`, 'text');
  const m = /<CorrectedQuery>([^<]*)<\/CorrectedQuery>/.exec(x);
  return m ? m[1].trim() : '';
}
export async function spellCheck(text) {
  const src = String(text || '').trim();
  if (!src) return '';
  const fixed = await espell(src);
  if (!fixed) return '';
  // the student's words, keeping where each one sits in the text
  const words = [...src.matchAll(/[A-Za-z0-9]+/g)].map((m) => ({ w: m[0], at: m.index }));
  const a = words.map((x) => x.w.toLowerCase()), b = tokens(fixed);
  const swaps = [];
  if (a.length === b.length) {
    a.forEach((w, i) => { if (!sameWord(w, b[i]) && !skipWord(words[i].w)) swaps.push([i, b[i]]); });
  } else {
    // PubMed joined or split words: ask about each word that could be a typo on its own
    for (let i = 0; i < words.length; i++) {
      if (skipWord(words[i].w)) continue;
      const one = tokens(await espell(words[i].w))[0];
      if (one && !sameWord(a[i], one)) swaps.push([i, one]);
    }
  }
  if (!swaps.length) return '';
  let out = src;
  for (const [i, w] of swaps.sort((x, y) => y[0] - x[0])) {
    const { w: orig, at } = words[i];
    const cased = orig[0] === orig[0].toUpperCase() ? w[0].toUpperCase() + w.slice(1) : w;
    out = out.slice(0, at) + cased + out.slice(at + orig.length);
  }
  return out;
}

/* abbreviations students write in titles, and how papers spell them out (both go into the search) */
export const ABBR = {
  ddi: ['drug-drug interaction*', 'drug interaction*'], ddis: ['drug-drug interaction*', 'drug interaction*'],
  adr: ['adverse drug reaction*'], adrs: ['adverse drug reaction*'], ade: ['adverse drug event*'], ades: ['adverse drug event*'],
  pim: ['potentially inappropriate medication*'], pims: ['potentially inappropriate medication*'],
  drp: ['drug-related problem*'], drps: ['drug-related problem*'], mrp: ['medication-related problem*'], mrps: ['medication-related problem*'],
  amr: ['antimicrobial resistance', 'antibiotic resistance'], ams: ['antimicrobial stewardship'],
  otc: ['over-the-counter', 'nonprescription'], mtm: ['medication therapy management'],
  ppi: ['proton pump inhibitor*'], ppis: ['proton pump inhibitor*'], nsaid: ['anti-inflammatory agent*', 'NSAID*'], nsaids: ['anti-inflammatory agent*', 'NSAID*'],
  t2dm: ['type 2 diabetes'], t1dm: ['type 1 diabetes'], htn: ['hypertension'], ckd: ['chronic kidney disease'],
  copd: ['chronic obstructive pulmonary disease'], hf: ['heart failure'], af: ['atrial fibrillation'],
  icu: ['intensive care unit*'], ed: ['emergency department*'], cdss: ['clinical decision support'],
  ehr: ['electronic health record*'], cpoe: ['computerized physician order entry', 'computerised provider order entry'],
  lmic: ['low- and middle-income countr*'], lmics: ['low- and middle-income countr*'], qol: ['quality of life'],
  kap: ['knowledge', 'attitude*', 'practice*'], tdm: ['therapeutic drug monitoring']
};
/* the usual ways papers name the same group of people */
export const PEOPLE = [
  [/^(older adult|elderly|aged|geriatric|senior|older people|older person)/i, ['older adult*', 'elderly', 'aged', 'geriatric*', 'older people', 'senior*']],
  [/^(child|children|pediatric|paediatric|kid)/i, ['child*', 'pediatric*', 'paediatric*']],
  [/^(adolescen|teen|youth)/i, ['adolescen*', 'teen*', 'youth']],
  [/^(pregnan)/i, ['pregnan*', 'antenatal', 'prenatal']],
  [/^(university student|college student|undergraduate)/i, ['university student*', 'college student*', 'undergraduate*']],
  [/^(community pharmacist)/i, ['community pharmacist*', 'community pharmacy', 'retail pharmac*']],
  [/^(pharmacist)/i, ['pharmacist*', 'pharmacy staff']],
  [/^(nurse)/i, ['nurse*', 'nursing staff']],
  [/^(physician|doctor)/i, ['physician*', 'doctor*', 'general practitioner*']],
  [/^(healthcare (professional|worker|provider))/i, ['healthcare professional*', 'health care worker*', 'healthcare provider*']]
];

// only a bare «interventions to …»: «pharmacist-led interventions to …» names who delivers them, so it stays
const GENERIC = /^(?:the\s+)?(?:interventions?|strategies|strategy|approaches|approach|programs?|programmes?|methods?|measures?|efforts?|tools?|services?)\s+(?:to|for|that|aimed at|aiming to)\s+(?:reduce|reducing|prevent|preventing|improve|improving|manage|managing|increase|increasing|decrease|decreasing|minimi[sz]e|minimi[sz]ing|optimi[sz]e|optimi[sz]ing|address|addressing|detect|detecting|identify|identifying)\s+/i;

/* what goes into the search from a question part, as a list of terms:
   «adults with type 2 diabetes» -> «type 2 diabetes» (abstracts rarely say the whole phrase; the age is checked at screening)
   «interventions to reduce DDIs» -> «drug-drug interaction*», «drug interaction*», «DDI*» (the generic «interventions to
   reduce» is left to screening, and the abbreviation is spelled out) */
export function searchSeeds(text) {
  let t = String(text || '').trim().replace(/[–—]/g, '-');
  if (!t || /[؀-ۿ]/.test(t)) return [];
  t = t.replace(/^(?:the\s+)?(?:adult|patient|people|person|individual|child|children|women|men|older adult|elderly|pregnant women|participant)s?\s+(?:with|who have|having|on|receiving|taking)\s+/i, '');
  t = t.replace(/^(?:the\s+)?(?:use|effects?|impact|role|efficacy|effectiveness|safety) of\s+/i, '');
  t = t.replace(GENERIC, '');
  const out = [];
  const words = t.split(/\s+/);
  const ab = words.map((w) => w.replace(/[^a-z0-9]/gi, '').toLowerCase()).find((w) => ABBR[w]);
  if (ab) {
    const rest = words.filter((w) => w.replace(/[^a-z0-9]/gi, '').toLowerCase() !== ab).join(' ').trim();
    ABBR[ab].forEach((full) => out.push(rest && words.length <= 3 ? `${rest} ${full}`.trim() : full));
    // the abbreviation itself; plurals («DDIs») become a truncation, singulars stay as written
    out.push(/s$/.test(ab) && ABBR[ab.slice(0, -1)] ? ab.slice(0, -1).toUpperCase() + '*' : ab.toUpperCase());
    // words around it («in nursing homes») are a setting, checked at screening — not a synonym
  } else {
    out.push(t);
  }
  // a plural at the end becomes a truncation (covers both forms), and a spelled-out term brings its siblings and
  // its abbreviation («drug-drug interactions» -> + «drug interaction*», «DDI*»)
  const more = [];
  out.forEach((x, i) => {
    const v = variantsOf(x).find((y) => /\*$/.test(y));
    if (v && !/\*$/.test(x)) out[i] = v;
    const key = out[i].toLowerCase().replace(/\*$/, '').replace(/s$/, '');
    Object.entries(ABBR).forEach(([ab, fulls]) => {
      if (/s$/.test(ab) && ABBR[ab.slice(0, -1)]) return;
      if (fulls.some((f) => f.toLowerCase().replace(/\*$/, '').replace(/s$/, '') === key)) {
        fulls.forEach((f) => more.push(f));
        if (fulls.length < 3) more.push(ABBR[ab + 's'] ? ab.toUpperCase() + '*' : ab.toUpperCase());
      }
    });
  });
  PEOPLE.forEach(([re, names]) => { if (out.length === 1 && re.test(out[0].replace(/\*$/, ''))) names.forEach((n) => more.push(n)); });
  return [...new Set(out.concat(more).map((x) => x.trim()).filter(Boolean))]
    .filter((x, i, a) => a.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);
}
export function searchSeed(text) { return searchSeeds(text)[0] || ''; }

/* «pharmacist-led interventions to improve medication adherence» is two concepts: who/what, and the aim */
export function splitConcepts(term) {
  const m = /^(.+?)\s+(?:to|for|that|aimed at|aiming to)\s+(?:reduce|reducing|prevent|preventing|improve|improving|manage|managing|increase|increasing|decrease|decreasing|minimi[sz]e|optimi[sz]e|address|addressing)\s+(.+)$/i.exec(String(term || '').trim());
  if (!m) return null;
  const a = m[1].trim(), b = searchSeeds(m[2]);
  return a && b.length ? [a, b] : null;
}

/* a long phrase PubMed cannot find as written -> shorter pieces to try instead */
export function splitPhrase(term) {
  const seeds = searchSeeds(term);
  if (seeds.length && !(seeds.length === 1 && seeds[0].toLowerCase() === String(term).toLowerCase())) return seeds;
  const w = String(term).replace(/["*]/g, '').split(/\s+/).filter((x) => !/^(of|the|in|on|for|to|and|with|among|a|an|by)$/i.test(x));
  if (w.length <= 2) return [];
  return [w.slice(-2).join(' ')];
}

/* ---------------- offline word-form rules ---------------- */
const UK_US = [['aemia', 'emia'], ['paediatric', 'pediatric'], ['oedema', 'edema'], ['oestrogen', 'estrogen'], ['haem', 'hem'],
  ['tumour', 'tumor'], ['behaviour', 'behavior'], ['counselling', 'counseling'], ['randomised', 'randomized'],
  ['organisation', 'organization'], ['ise', 'ize'], ['ae', 'e']];

// words that end in -s without being plurals
const NOT_PLURAL = /(diabetes|herpes|rabies|scabies|measles|mumps|series|species|lens|news|aids|tetanus|pertussis|ascites|rickets|statistics|economics|ethics|genetics|kinetics|dynamics|physics|politics|logistics)$/i;

export function variantsOf(term) {
  const t = String(term || '').trim();
  if (!t) return [];
  const out = new Set();
  const low = t.toLowerCase();
  // British / American spelling
  for (const [uk, us] of UK_US.slice(0, 10)) {
    if (low.includes(uk)) out.add(t.replace(new RegExp(uk, 'i'), us));
    else if (low.includes(us) && uk.length > 3) out.add(t.replace(new RegExp(us, 'i'), uk));
  }
  // hyphen <-> space
  if (/-/.test(t)) out.add(t.replace(/-/g, ' '));
  else if (/^\w+ \w+$/.test(t) && /^(self|non|post|pre|anti|co|multi|over)\s/i.test(t)) out.add(t.replace(' ', '-'));
  // last word in the plural -> truncation ("SGLT2 inhibitors" -> "SGLT2 inhibitor*"; PubMed accepts it inside quotes)
  if (/[a-z]{5,}s$/i.test(t) && !/(ss|is|us)$/i.test(t) && !NOT_PLURAL.test(t)) out.add(t.replace(/(ies|s)$/i, '') + '*');
  // "type 2" <-> "type II"
  if (/type 2/i.test(t)) out.add(t.replace(/type 2/i, 'type II'));
  if (/type ii/i.test(t)) out.add(t.replace(/type ii/i, 'type 2'));
  out.delete(t);
  return [...out];
}

/* a term as it goes into a search: phrases in quotes, truncated words bare */
function fmt(term) {
  const t = String(term).trim().replace(/["“”]/g, '');
  if (!t) return '';
  if (/\*$/.test(t) && !/\s/.test(t)) return t;
  return /[\s\-/]/.test(t) ? `"${t}"` : t;
}

/* ---------------- the search string per database ----------------
   concepts: [{ label, terms: [..], mesh: [..] }] · filters: { from, to, english, humans, design } */
// free databases only (owner's request): nothing that needs a university subscription
export const DATABASES = {
  pubmed: { name: 'PubMed / MEDLINE', free: true, what: 'الأساسي للأبحاث الطبية والصيدلانية' },
  europepmc: { name: 'Europe PMC', free: true, what: 'فيه كل PubMed + أبحاث ومصادر أوروبية وpreprints' },
  cochrane: { name: 'Cochrane Library', free: true, what: 'التجارب السريرية (CENTRAL) والمراجعات المنهجية' },
  scholar: { name: 'Google Scholar', free: true, what: 'مصدر إضافي، أول ١٠٠–٢٠٠ نتيجة بس' },
  ctgov: { name: 'ClinicalTrials.gov', free: true, what: 'تجارب مسجلة (أدبيات رمادية)، مفيد للتدخلات والأدوية' }
};

export const DESIGN_FILTERS = {
  rct: { ar: 'تجارب عشوائية بس', pubmed: 'randomized controlled trial[pt] OR randomized[tiab] OR randomised[tiab] OR placebo[tiab]' },
  sr: { ar: 'مراجعات منهجية بس', pubmed: 'systematic review[pt] OR meta-analysis[pt] OR "systematic review"[tiab] OR "meta-analysis"[tiab]' },
  obs: { ar: 'دراسات رصدية', pubmed: 'cohort studies[mh] OR case-control studies[mh] OR cross-sectional studies[mh] OR cohort[tiab] OR "case-control"[tiab] OR "cross-sectional"[tiab]' },
  qual: { ar: 'دراسات نوعية', pubmed: 'qualitative research[mh] OR qualitative[tiab] OR interview*[tiab] OR "focus group*"[tiab]' }
};

export function buildSearch(db, concepts, filters = {}) {
  const used = concepts.filter((c) => (c.terms || []).some((x) => String(x).trim()) || (c.mesh || []).length);
  const block = (c) => {
    const terms = [...new Set((c.terms || []).map(fmt).filter(Boolean))];
    if (db === 'pubmed') {
      const parts = terms.map((t) => `${t}[tiab]`).concat((c.mesh || []).map((m) => `"${m}"[Mesh]`));
      return parts.length > 1 ? `(${parts.join(' OR ')})` : parts[0];
    }
    if (db === 'europepmc') return `(${terms.flatMap((t) => [`TITLE:${t}`, `ABSTRACT:${t}`]).join(' OR ')})`;
    // Google Scholar and ClinicalTrials.gov do not understand «*»: the plain word goes in instead
    const plain = [...new Set((c.terms || []).map((x) => fmt(String(x).replace(/\*/g, ''))).filter(Boolean))];
    if (db === 'scholar') return plain.length > 1 ? `(${plain.slice(0, 4).join(' OR ')})` : plain[0];
    if (db === 'ctgov') return plain.length > 1 ? `(${plain.slice(0, 4).join(' OR ')})` : plain[0];
    if (db === 'cochrane') return `(${terms.join(' OR ')}):ti,ab,kw`;
    return terms.join(' OR ');
  };
  let q = used.map(block).filter(Boolean).join(db === 'scholar' ? ' ' : ' AND ');
  if (!q) return '';
  const from = Number(filters.from) || 0, to = Number(filters.to) || 0;
  if (db === 'pubmed') {
    if (filters.design && DESIGN_FILTERS[filters.design]) q = `${q} AND (${DESIGN_FILTERS[filters.design].pubmed})`;
    if (from || to) q = `${q} AND ("${from || 1900}/01/01"[dp] : "${to || 3000}/12/31"[dp])`;
    if (filters.english) q = `${q} AND english[la]`;
    if (filters.humans) q = `${q} NOT (animals[mh] NOT humans[mh])`;
  } else if (db === 'europepmc') {
    if (from || to) q = `${q} AND (FIRST_PDATE:[${from || 1900}-01-01 TO ${to || new Date().getFullYear()}-12-31])`;
    if (filters.english) q = `${q} AND LANG:"eng"`;
  }
  return q;
}

export function pubmedLink(query) { return 'https://pubmed.ncbi.nlm.nih.gov/?term=' + encodeURIComponent(query); }
export function scholarLink(query) { return 'https://scholar.google.com/scholar?q=' + encodeURIComponent(query); }
export function dbLink(db, query) {
  if (!query) return '';
  if (db === 'pubmed') return pubmedLink(query);
  if (db === 'scholar') return scholarLink(query);
  if (db === 'europepmc') return 'https://europepmc.org/search?query=' + encodeURIComponent(query);
  if (db === 'cochrane') return 'https://www.cochranelibrary.com/advanced-search';
  if (db === 'ctgov') return 'https://clinicaltrials.gov/search?term=' + encodeURIComponent(query);
  return '';
}

/* Europe PMC counts too (free REST API, open to browsers) */
export async function europeCount(query) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 12000);
  try {
    const r = await fetch('https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&pageSize=1&resultType=lite&query=' + encodeURIComponent(query), { signal: ctrl.signal });
    if (!r.ok) throw new Error('http ' + r.status);
    const j = await r.json();
    return Number(j.hitCount || 0);
  } finally { clearTimeout(t); }
}

/* how a PubMed count reads for a student project, depending on the review type */
export function countVerdict(n, type) {
  const wide = type === 'scr' || type === 'nr';
  const hi = wide ? 6000 : type === 'ur' ? 1500 : 3000;
  const lo = type === 'ur' ? 5 : 20;
  if (n === 0) return { lv: 'bad', t: 'صفر نتائج. غالباً في كلمة غلط أو مفاهيم كثير مربوطة بـ AND. جرّب تشيل مفهوم أو تزيد مرادفات.' };
  if (n < lo) return { lv: 'warn', t: `${n} نتيجة بس، قليل لمراجعة. زيد مرادفات لكل مفهوم، أو شيل مفهوم (غالباً النتيجة O)، أو وسّع السنين.` };
  if (n <= hi) return { lv: 'ok', t: `${n.toLocaleString('en')} نتيجة — رقم مناسب لمشروع تخرج. بعد الفرز رح يضل منهم جزء صغير، وهاد طبيعي.` };
  if (n <= hi * 4) return { lv: 'warn', t: `${n.toLocaleString('en')} نتيجة، كثير للفرز. ضيّق: زيد مفهوم (متل نوع الدراسة)، حدّد سنين، أو خلّي الكلمات أدق.` };
  return { lv: 'bad', t: `${n.toLocaleString('en')} نتيجة، كثير جداً. سؤالك غالباً واسع: ارجع لخطوة السؤال وحدّد الفئة أو التدخّل أكثر.` };
}

/* checks on the concepts before searching */
export function checkConcepts(concepts, type) {
  const out = [];
  const used = concepts.filter((c) => (c.terms || []).some((x) => String(x).trim()));
  if (used.length === 0) return [{ lv: 'bad', t: 'لسا ما في ولا كلمة. ابدأ بكلمات المفهوم الأول.' }];
  if (used.length === 1 && type !== 'nr') out.push({ lv: 'warn', t: 'مفهوم واحد بس رح يرجّع آلاف النتائج. الأغلب بدك مفهومين أو تلاتة (متل: الفئة + التدخّل).' });
  if (used.length > 4) out.push({ lv: 'warn', t: `${used.length} مفاهيم مربوطة بـ AND كثير — كل مفهوم زيادة بيقلّل النتائج. شيل الأقل أهمية (غالباً النتيجة أو المقارنة).` });
  used.forEach((c) => {
    const terms = (c.terms || []).filter((x) => String(x).trim());
    if (terms.length === 1 && !(c.mesh || []).length) out.push({ lv: 'warn', t: `«${c.label}» فيه كلمة وحدة بس. الباحثين بيكتبوا نفس الشي بطرق مختلفة، زيد مرادفات أو اضغط «اقترح مرادفات».` });
    terms.forEach((x) => {
      if (/[؀-ۿ]/.test(x)) out.push({ lv: 'bad', t: `«${x}» بالعربي — قواعد البيانات بتبحث بالإنجليزي.` });
      if (/^\w{1,3}\*$/.test(x.trim()) && !/^[A-Z0-9]{2,6}\*$/.test(x.trim())) out.push({ lv: 'warn', t: `«${x}» قصيرة كثير قبل النجمة، رح تجيب كلمات ما إلها علاقة. خلّي ٤ أحرف على الأقل.` });
      // a long phrase PubMed already found in papers (its count is known) is fine
      const known = ((c.auto || {}).counts || {})[x];
      if (x.trim().split(/\s+/).length > 3 && !/^".*"$/.test(x.trim()) && !(known > 0)) out.push({ lv: 'warn', t: `«${x}» عبارة طويلة — PubMed بيدوّر عليها حرفياً، وغالباً ما بتنكتب هيك بالملخص فبترجع صفر. خلّي الجزء الأساسي بس.`, split: { concept: c.k, term: x, into: splitPhrase(x) } });
      if (/\b(AND|OR|NOT)\b/.test(x)) out.push({ lv: 'warn', t: `«${x}» فيها AND/OR. كل مرادف بخانة لحاله، والأداة بتربطهم صح.` });
    });
  });
  return out;
}

/* ---------------- the term finder ----------------
   For one concept: start from the student's words, ask PubMed how it maps them (Automatic Term Mapping gives the right
   MeSH heading), take that heading's entry terms as synonyms, then check every candidate against PubMed: a term only
   stays if papers actually use it in titles/abstracts. Each kept term carries its count, so the student sees why.
   Results are cached on the device (pd_rg_terms) so a second visit is instant. */
const CACHE_KEY = 'pd_rg_terms';
function cacheGet(k) { try { const c = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}'); return c[k] || null; } catch (e) { return null; } }
function cachePut(k, v) {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    c[k] = v;
    const keys = Object.keys(c);
    if (keys.length > 60) keys.slice(0, keys.length - 60).forEach((x) => { delete c[x]; });
    localStorage.setItem(CACHE_KEY, JSON.stringify(c));
  } catch (e) { /* storage full or blocked */ }
}
const tiab = (t) => `${fmt(t)}[tiab]`;
const norm = (t) => String(t).toLowerCase().replace(/\*$/, '').replace(/[-\s]+/g, ' ').replace(/s$/, '').trim();

async function headingDetails(heading) {
  const s = await get(`${EUTILS}esearch.fcgi?db=mesh&retmode=json&retmax=1&term=${encodeURIComponent(`"${heading}"[MeSH Terms]`)}`);
  const id = ((s.esearchresult || {}).idlist || [])[0];
  if (!id) return null;
  const d = await get(`${EUTILS}esummary.fcgi?db=mesh&retmode=json&id=${id}`);
  const it = d.result && d.result[id];
  if (!it || !it.ds_meshterms) return null;
  return { heading: it.ds_meshterms[0], entry: it.ds_meshterms.slice(1).filter((x) => x && x.length <= 50 && !/,/.test(x)) };
}

export async function findTerms(text, onStep = () => {}) {
  const seeds = searchSeeds(text);
  if (!seeds.length) return null;
  const key = seeds.join('|').toLowerCase();
  const hit = cacheGet(key);
  if (hit) return hit;
  onStep('mesh');
  // 1) how PubMed itself reads the main words -> the MeSH heading it maps them to
  const main = seeds[0].replace(/\*$/, '');
  const r = await get(`${EUTILS}esearch.fcgi?db=pubmed&retmode=json&retmax=0&term=${encodeURIComponent(main)}`);
  const tr = (r.esearchresult || {}).querytranslation || '';
  const mapped = [...new Set([...tr.matchAll(/"([^"]+)"\[MeSH Terms\]/g)].map((m) => m[1]))].slice(0, 2);
  const mesh = [];
  const cands = new Map();
  const add = (t, from) => { const k = norm(t); if (k && !cands.has(k)) cands.set(k, { t, from }); };
  seeds.forEach((x) => add(x, 'you'));
  // PubMed mapped the whole phrase (no «… ) AND ( …» split into single words): its first heading is the concept itself,
  // e.g. «older adults» -> Aged. When it split the words, a heading only counts if its name matches the phrase.
  const whole = !/\)\s+AND\s+\(/i.test(tr);
  for (const [hi, h] of mapped.entries()) {
    const det = await headingDetails(h).catch(() => null);
    if (!det) continue;
    const names = [det.heading].concat(det.entry).map(norm);
    const strong = (whole && hi === 0) || names.includes(norm(main)) || norm(det.heading).split(' ').every((w) => norm(main).includes(w));
    if (strong) {
      mesh.push(det.heading);
      det.entry.forEach((x) => add(variantsOf(x).find((y) => /\*$/.test(y)) || x, 'mesh'));
      add(det.heading.toLowerCase(), 'mesh');
    }
  }
  // 2) keep only words papers use: count each candidate in titles/abstracts
  const list = [...cands.values()].slice(0, 12);
  const counted = [];
  for (let i = 0; i < list.length; i++) {
    onStep('count', i + 1, list.length);
    try {
      const c = await pubmedCount(tiab(list[i].t));
      counted.push({ ...list[i], n: c.count, lost: c.errors.length > 0 });
    } catch (e) { counted.push({ ...list[i], n: -1 }); }
  }
  const top = Math.max(0, ...counted.map((x) => x.n));
  // everyday words that would flood a title/abstract search («aged 18–65», «patients») — the MeSH heading covers them
  const AMBIG = /^(aged|adults?|humans?|patients?|people|persons?|individuals?|drugs?|use|therapy|treatment|care|health|risk|males?|females?|women|men|subjects?)$/i;
  const kept = counted
    .filter((x) => x.n > 0 && !x.lost && !AMBIG.test(x.t.replace(/\*$/, '')) && (x.from === 'you' ? true : x.n >= Math.max(20, top * 0.003)))
    .sort((a, b) => b.n - a.n)
    .slice(0, 8);
  const dropped = counted.filter((x) => x.from === 'you' && (x.n === 0 || x.lost)).map((x) => x.t);
  const out = { terms: kept.map((x) => x.t), counts: Object.fromEntries(kept.map((x) => [x.t, x.n])), mesh, dropped, at: Date.now() };
  cachePut(key, out);
  return out;
}


/* how many papers use one term in their title/abstract (for terms the student types by hand) */
export async function termCount(term) {
  const r = await pubmedCount(`${fmt(term)}[tiab]`);
  return { n: r.count, lost: r.errors.length > 0 };
}

/* «اقترح أكثر»: phrases papers actually use for the same idea, read from the titles of the most relevant papers
   (e.g. «potential drug-drug interactions», «pDDIs»). They are suggestions: the student taps the ones that fit. */
const STOPW = new Set(['of', 'the', 'and', 'in', 'on', 'for', 'to', 'a', 'an', 'with', 'among', 'by', 'from', 'at', 'as', 'or', 'is', 'are', 'its', 'their', 'study', 'review', 'systematic', 'scoping', 'analysis', 'cross-sectional', 'retrospective', 'prospective', 'evaluation', 'assessment', 'patients', 'trial', 'randomized', 'randomised', 'effect', 'effects', 'impact', 'role', 'case', 'report']);
export async function moreTerms(text, have = []) {
  const seeds = searchSeeds(text);
  if (!seeds.length) return [];
  const main = seeds[0].replace(/\*$/, '');
  const roots = main.toLowerCase().split(/[\s-]+/).filter((w) => w.length > 3 && !STOPW.has(w)).map((w) => w.replace(/(ies|es|s)$/, ''));
  if (!roots.length) return [];
  const head = roots.length > 1 ? roots[roots.length - 1].slice(0, Math.max(4, roots[roots.length - 1].length - 1)) : '';
  const r = await get(`${EUTILS}esearch.fcgi?db=pubmed&retmode=json&retmax=80&sort=relevance&term=${encodeURIComponent(seeds.map((x) => fmt(x) + '[tiab]').join(' OR '))}`);
  const ids = ((r.esearchresult || {}).idlist || []).slice(0, 80);
  if (!ids.length) return [];
  const d = await get(`${EUTILS}esummary.fcgi?db=pubmed&retmode=json&id=${ids.join(',')}`);
  const titles = ids.map((id) => (d.result && d.result[id] && d.result[id].title) || '').filter(Boolean);
  const freq = new Map();
  const bump = (p) => { const k = p.toLowerCase(); freq.set(k, { t: p, n: ((freq.get(k) || {}).n || 0) + 1 }); };
  titles.forEach((title) => {
    // abbreviations in brackets right after a phrase: «drug-drug interactions (DDIs)»
    for (const m of title.matchAll(/\(([A-Za-z][A-Za-z0-9-]{1,8})\)/g)) if (/[A-Z]{2}/.test(m[1])) bump(m[1]);
    // phrases never cross brackets, colons or commas: «interactions (pDDIs)» is not one phrase
    title.split(/[():;,.?[\]]/).forEach((seg) => {
    const w = seg.replace(/[^A-Za-z0-9\s-]/g, ' ').split(/\s+/).filter(Boolean);
    w.forEach((word, i) => {
      if (!roots.some((rt) => word.toLowerCase().startsWith(rt.slice(0, Math.max(4, rt.length - 1))))) return;
      for (let a = Math.max(0, i - 2); a <= i; a++) {
        for (let b = i; b <= Math.min(w.length - 1, a + 2); b++) {   // three words at most (2026-12-05)
          const ph = w.slice(a, b + 1);
          if (STOPW.has(ph[0].toLowerCase()) || STOPW.has(ph[ph.length - 1].toLowerCase())) continue;
          // «hypertension in CKD» joins two ideas, it is not another name for one; «quality of life» is
          if (ph.slice(1, -1).some((x) => x.toLowerCase() !== 'of' && STOPW.has(x.toLowerCase()))) continue;
          // «Improving …», «Effect of …»: the start of a title, not a term
          if (/^(improv|effect|impact|role|use|assess|evaluat|reduc|increas|prevent|manag|intensive|new|novel|better|poor|good|optimal|adequate|suboptimal|support|promot|enhanc|target|examin|investigat|explor|understand|determin)/i.test(ph[0]) && ph.length > 1) continue;
          // not another age group than the student's («pediatric hypertension» for «adults with hypertension»)
          if (/\b(adult|older|elder|aged)/i.test(text) && ph.some((x) => /^(p(a)?ediatric|neonat|child|infant|adolescen|youth)/i.test(x))) continue;
          if (/\b(child|p(a)?ediatric|infant|neonat|adolescen)/i.test(text) && ph.some((x) => /^(adult|older|elder|geriatric)/i.test(x))) continue;
          // it has to keep the idea's main word, the last one («control» in «blood pressure control»):
          // «home blood pressure» is a piece of «home blood pressure monitoring», not the same idea
          // and end with it: «drug-drug interaction risk» is about the risk, not another name for the interaction
          if (head && ph.length > 1 && !ph[ph.length - 1].toLowerCase().replace(/^.*-/, '').startsWith(head.replace(/^.*-/, ''))) continue;
          if (head && ph.length === 1 && !ph[0].toLowerCase().startsWith(head)) continue;
          if (ph.length === 1 && ph[0].length < 5) continue;
          bump(ph.join(' '));
        }
      }
    });
    });
  });
  const haveN = have.map((x) => norm(x)).filter(Boolean);
  const all = [...freq.values()].filter((x) => x.n >= 2);
  const inside = (small, big) => ` ${big} `.includes(` ${small} `);
  // titles are often in Title Case: suggest «blood pressure control», keep abbreviations as written (CKD, pDDIs)
  const lower = (t) => t.split(' ').map((x) => (/[A-Z].*[A-Z]/.test(x) && !/[a-z]{3}/.test(x) ? x : x.toLowerCase())).join(' ');
  const picked = all
    // drop what the student has, pieces of what they have («interactions» ⊂ «drug interactions»),
    // and a fragment that only ever appears inside a longer suggestion («potential drug-drug»)
    .filter((x) => { const k = norm(x.t); return !haveN.some((h) => h === k || inside(k, h)) && !all.some((y) => y !== x && y.n >= x.n && inside(k, norm(y.t))); })
    .sort((a, b) => b.n - a.n || a.t.length - b.t.length)
    .slice(0, 10)
    .map((x) => lower(x.t));
  // only what PubMed finds as written in titles/abstracts (a phrase can read well and still return nothing)
  const ok = [];
  for (const t of picked) {
    try { const c = await pubmedCount(tiab(t)); if (c.count > 0 && !c.errors.length) ok.push(t); } catch (e) { ok.push(t); }
  }
  return ok;
}
