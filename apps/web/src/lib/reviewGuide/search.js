/* «مساعد مشروع التخرج»: everything about the search step.
   - word-form rules that work offline (plural -> truncation, UK/US spelling, hyphen forms, phrases in quotes)
   - live help from PubMed (NCBI E-utilities, free, CORS-enabled): how many records a search returns, how PubMed maps the
     words (the MeSH heading), the MeSH entry terms as synonyms, and a spelling check. Every call fails quietly offline.
   - the search string in the syntax of each database, and checks on it. */

const EUTILS = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
const TOOL = '&tool=pharmaduck&email=PharmaDuck7%40hotmail.com';

/* E-utilities allow 3 requests a second without a key: one at a time, 350 ms apart */
let last = 0;
let chain = Promise.resolve();
function get(url, as = 'json') {
  const run = async () => {
    const wait = Math.max(0, last + 350 - Date.now());
    if (wait) await new Promise((r) => setTimeout(r, wait));
    last = Date.now();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const res = await fetch(url + TOOL, { signal: ctrl.signal });
      if (!res.ok) throw new Error('http ' + res.status);
      return as === 'json' ? res.json() : res.text();
    } finally { clearTimeout(timer); }
  };
  const p = chain.then(run, run);
  chain = p.catch(() => {});
  return p;
}

/* how many PubMed records, and how PubMed read the query */
export async function pubmedCount(query) {
  const j = await get(`${EUTILS}esearch.fcgi?db=pubmed&retmode=json&retmax=0&term=${encodeURIComponent(query)}`);
  const r = j.esearchresult || {};
  return { count: Number(r.count || 0), translation: r.querytranslation || '', errors: (r.errorlist && r.errorlist.phrasesnotfound) || [] };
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
export async function spellCheck(text) {
  const x = await get(`${EUTILS}espell.fcgi?db=pubmed&term=${encodeURIComponent(text)}`, 'text');
  const m = /<CorrectedQuery>([^<]*)<\/CorrectedQuery>/.exec(x);
  let fixed = m ? m[1].trim() : '';
  if (!fixed || fixed.toLowerCase() === String(text).trim().toLowerCase()) return '';
  // PubMed answers in lower case: keep the student's capitals on the words it did not change («SGLT2»)
  const orig = String(text).trim().split(/\s+/);
  fixed = fixed.split(/\s+/).map((w, i) => (orig[i] && orig[i].toLowerCase() === w ? orig[i] : w)).join(' ');
  return fixed;
}

/* what goes into the search from a question part: «adults with type 2 diabetes» is searched as «type 2 diabetes»,
   because abstracts rarely say the whole phrase; the population detail is checked at screening */
export function searchSeed(text) {
  let t = String(text || '').trim();
  t = t.replace(/^(the\s+)?(adult|patient|people|person|individual|child|children|women|men|older adult|elderly|pregnant women|participant)s?\s+(with|who have|having|on|receiving|taking)\s+/i, '');
  t = t.replace(/^(the\s+)?(use|effect|effects|impact|role) of\s+/i, '');
  t = t.replace(/^(long-term|short-term|chronic)\s+/i, (m) => m);   // kept: it changes the meaning
  return t.trim();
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
export const DATABASES = {
  pubmed: { name: 'PubMed / MEDLINE', free: true },
  scopus: { name: 'Scopus', free: false },
  wos: { name: 'Web of Science', free: false },
  cochrane: { name: 'Cochrane Library', free: true },
  scholar: { name: 'Google Scholar', free: true }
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
    if (db === 'scopus') return `TITLE-ABS-KEY(${terms.join(' OR ')})`;
    if (db === 'wos') return `TS=(${terms.join(' OR ')})`;
    if (db === 'cochrane') return `(${terms.join(' OR ')}):ti,ab,kw`;
    if (db === 'scholar') return terms.length > 1 ? `(${terms.slice(0, 4).join(' OR ')})` : terms[0];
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
  } else if (db === 'scopus') {
    if (from) q = `${q} AND PUBYEAR > ${from - 1}`;
    if (to) q = `${q} AND PUBYEAR < ${to + 1}`;
    if (filters.english) q = `${q} AND LIMIT-TO(LANGUAGE, "English")`;
  } else if (db === 'wos') {
    if (from || to) q = `${q} AND PY=(${from || 1900}-${to || new Date().getFullYear()})`;
    if (filters.english) q = `${q} AND LA=(English)`;
  }
  return q;
}

export function pubmedLink(query) { return 'https://pubmed.ncbi.nlm.nih.gov/?term=' + encodeURIComponent(query); }
export function scholarLink(query) { return 'https://scholar.google.com/scholar?q=' + encodeURIComponent(query); }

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
      if (/^\w{1,3}\*$/.test(x.trim())) out.push({ lv: 'warn', t: `«${x}» قصيرة كثير قبل النجمة، رح تجيب كلمات ما إلها علاقة. خلّي ٤ أحرف على الأقل.` });
      if (x.trim().split(/\s+/).length > 4 && !/^".*"$/.test(x.trim())) out.push({ lv: 'warn', t: `«${x}» عبارة طويلة — نادراً بتنكتب حرفياً بالملخص، فرح تخسر دراسات. خلّي الجزء الأساسي بس (مثلاً «type 2 diabetes» بدل «adults with type 2 diabetes»).` });
      if (/\b(AND|OR|NOT)\b/.test(x)) out.push({ lv: 'warn', t: `«${x}» فيها AND/OR. كل مرادف بخانة لحاله، والأداة بتربطهم صح.` });
    });
  });
  return out;
}
