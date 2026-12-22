/* «بروبوزال» in Quack (owner, 2026-12-21: «اذا الطالب طلب بحث بروبوزال كواك يقدر يبنيه حسب ما يطلب الطالب»). The task
   the owner set: a unique title (no search engine may find it), introduction, research problem, 3–5 objectives, a review
   of at least 25 previous studies, a methodology based on them, the sample and data collection, a timeline and the
   references. A card in the chat (components/DuckProp.jsx), kept as { prop }, only for a signed-in student:
   1. setup (free): the problem, the population, the place, the kind of study, the language;
   2. the title: /duck/ask mode 'ptitle' suggests five specific titles, the search words and the research question
      (JSON, one question); /duck/pcheck looks each one up in OpenAlex and Crossref, and a link opens Google Scholar;
   3. the studies: /duck/pfind brings real studies with their abstracts from PubMed and OpenAlex, /duck/pget adds one by
      DOI or PMID; the student picks MIN_STUDIES or more. Their references are written here from that data (vancouver);
   4. (stage two) the writing, section by section, in the proposal's own voice.
   Every proposal gets a voice (owner: «كل بروبوزل ما يتشابه بستايل الكتابة مع التاني»): one choice in each of VOICE's
   lines, drawn once when it is made, so two students asking the same thing get different writing. */
import { freshDes } from '@/lib/duckDesigns';
import { lastInfo } from '@/lib/duckPaper';
import { post } from '@/lib/duck';
import { currentAccount } from '@/lib/account';

export const MIN_STUDIES = 25;
export const DESIGNS = ['survey', 'retro', 'lab', 'review', 'qual', 'trial'];
export const DESIGN_EN = {
  survey: 'cross-sectional questionnaire survey', retro: 'retrospective review of records', lab: 'laboratory experimental study',
  review: 'systematic review', qual: 'qualitative interview study', trial: 'interventional (pre-post or randomized) study',
};

const STRONG = /(بروبوزال|بروبوزل|بروپوزال|بروبوسال|proposal|مقترح (ال)?بحث|مقترح بحثي|خط[ةه] (ال)?بحث|research plan)/i;
export const propAsk = (q) => STRONG.test(String(q));

// the problem area from the message: the words of asking and the proposal words left out
const DROP = /(^|\s)[وبلف]?(بدي|بدنا|اعمل(ي|لي)?|سو[ّ]?ي(لي)?|ابني(لي)?|حضر(لي)?|جهز(لي)?|اكتب(لي)?|ساعدني|ممكن|لو سمحت|please|make|write|create|build|prepare|help|me|i need|i want|a|an|the|my|research|بحث|عن|على|حول|بخصوص|موضوع|ل|لي|في|about|on|for)(?=\s|$)/gi;
export function topicOf(q) {
  let t = String(q).replace(STRONG, ' ').replace(/[؟?!.،,:]+/g, ' ');
  for (let k = 0; k < 3; k++) t = t.replace(DROP, ' ');
  return t.replace(/\s+/g, ' ').trim().slice(0, 200);
}

/* ---- the voice ---- */
export const VOICE = [
  ['Open paragraphs with the broad context, then narrow to the point.', 'Open paragraphs with the strongest fact or figure.', 'Open paragraphs with the gap or the problem, then what is known.', 'Open paragraphs with a short claim, then support it.'],
  ['Mostly short, direct sentences.', 'Medium sentences joined with clear linking words.', 'Longer, layered academic sentences with subordinate clauses.', 'A mix: one long sentence, then a short one that lands the point.'],
  ['Prefer the active voice ("This study will examine").', 'Prefer the passive voice in methods and review ("Data will be collected").', 'Use "we" for the research team.', 'Keep the researcher out of sight; let the study be the subject.'],
  ['Favour: Moreover, Consequently, In contrast.', 'Favour: Notably, Similarly, Nevertheless.', 'Favour: Furthermore, Likewise, Conversely.', 'Favour: In addition, Accordingly, On the other hand.', 'Favour: Importantly, In the same vein, However.'],
  ['Arrange the review by themes.', 'Arrange the review by time, oldest to newest.', 'Arrange the review by study design.', 'Arrange the review from global to regional to local.'],
  ['Report findings with careful hedging ("suggests", "may").', 'Report findings plainly and confidently.', 'Report findings with the numbers first.'],
];
export const newVoice = () => VOICE.map((opts) => Math.floor(Math.random() * opts.length));
export const voiceSay = (v) => VOICE.map((opts, k) => opts[(v && v[k]) || 0]).join(' ');

export function newProp(q) {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    st: 'setup', topic: topicOf(q), pop: '', place: '', design: 'survey', lang: 'en',
    w: { ...lastInfo(), des: freshDes('pro') }, voice: newVoice(), titles: [], title: '', chk: {}, keys: [], rq: '', found: [], pick: [], page: 0,
  };
}

const spec = (p) => [
  `Problem area: ${p.topic}`,
  p.pop ? `Population: ${p.pop}` : '',
  p.place ? `Place: ${p.place}` : '',
  `Design: ${DESIGN_EN[p.design] || DESIGN_EN.survey}`,
].filter(Boolean).join('\n');

export const titleQ = (p) => [
  'A pharmacy student needs a research proposal. Suggest five titles.',
  spec(p),
  'The title must be unique: if it is typed into a search engine, no published study may have the same title. So make each one specific: the problem, the variables, the population, the place, the year (2026 or 2026–2027 when it fits) and the design.',
  'Make the five differ in wording and structure (a colon and a design, a "role of" form, an association form, a question form…), not the same title with one word changed.',
  p.lang === 'ar' ? 'Give each title in Arabic in "t" and in English in "en".' : 'Give each title in English in both "t" and "en".',
  'Also give "keys": 3 or 4 short English search queries for PubMed (2–5 words each, the core concepts, no quotes, no AND/OR), from the broad topic to the specific one, to find previous studies.',
  'And "rq": the main research question in one sentence, in the proposal language.',
  'JSON only, exactly:',
  '{"titles":[{"t":"…","en":"…"}],"keys":["…"],"rq":"…"}',
].join('\n');

// the AI's JSON, even with words or ``` around it
export function jsonOf(a) {
  let t = String(a || '').replace(/```(?:json)?/gi, '').trim();
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  if (i < 0 || j <= i) return null;
  t = t.slice(i, j + 1);
  try { return JSON.parse(t); } catch { /* again */ }
  try { return JSON.parse(t.replace(/,\s*([}\]])/g, '$1').replace(/[\u201C\u201D]/g, '"')); } catch { return null; }
}
const str = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);
export function titlesOf(j) {
  if (!j || !Array.isArray(j.titles)) return null;
  const titles = j.titles.map((x) => (typeof x === 'string' ? { t: str(x, 300), en: str(x, 300) } : { t: str(x && x.t, 300), en: str(x && (x.en || x.t), 300) }))
    .filter((x) => x.t && x.en).slice(0, 6);
  if (!titles.length) return null;
  const keys = (Array.isArray(j.keys) ? j.keys : []).map((x) => str(x, 120)).filter(Boolean).slice(0, 4);
  return { titles, keys, rq: str(j.rq, 400) };
}

/* ---- the worker's database doors (only for a signed-in student) ---- */
const tok = () => (currentAccount() || {}).token;
export const signedIn = () => !!tok();
export const checkTitles = (titles) => post('/duck/pcheck', { titles, token: tok() });
export const findStudies = (keys, page) => post('/duck/pfind', { keys, page, token: tok() });
export const getStudy = (ref) => post('/duck/pget', { ref, token: tok() });
export const scholarUrl = (t) => `https://scholar.google.com/scholar?q=${encodeURIComponent('"' + t + '"')}`;
export const googleUrl = (t) => `https://www.google.com/search?q=${encodeURIComponent('"' + t + '"')}`;
export const studyUrl = (s) => (s.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${s.pmid}/` : s.doi ? `https://doi.org/${s.doi}` : '');

// a study as a Vancouver reference, from its own data (nothing written by the AI)
export function vancouver(s) {
  const au = (s.au || []).slice(0, 6).join(', ') + ((s.au || []).length > 6 ? ', et al' : '');
  const where = [s.y, s.v ? `;${s.v}` : '', s.i ? `(${s.i})` : '', s.pg ? `:${s.pg}` : ''].join('');
  return [au ? au + '.' : '', `${s.t}.`, s.j ? `${s.j}.` : '', where ? `${where}.` : '', s.doi ? `doi:${s.doi}` : ''].filter(Boolean).join(' ');
}
// a short line under a study's title
export const byline = (s) => [(s.au || []).length ? s.au[0] + ((s.au || []).length > 1 ? ' et al.' : '') : '', s.j, s.y || ''].filter(Boolean).join(' · ');

/* ======================= stage two: the writing ======================= */
// the student's choices for the writing: names for the cover, the timeline and the sample size
export function writeSetup(d) {
  return { who: '', sup: '', uni: '', start: '', months: 6, num: '', look: 'pro', ss: { N: '', p: 50, e: 5, c: 95, nr: 10 }, ...d.w };
}
const lng = (d) => (d.lang === 'ar'
  ? 'Write in formal Modern Standard Arabic (فصحى), never dialect; keep scientific terms, drug names and study names in English.'
  : 'Write in formal academic English.');
const studies = (d) => d.pick.map((k) => d.found.find((s) => s.k === k)).filter(Boolean);
const noInvent = 'Cite a study only as [S#] (its number below), right after the claim it supports. Never invent a study, an author, a number or a finding: every fact about a study comes from its abstract below. No markdown headings; plain paragraphs (and a numbered list only where asked).';
const head = (d) => [
  `Proposal title: ${d.titleEn || d.title}`,
  d.rq ? `Research question: ${d.rq}` : '',
  spec(d),
  `Writing voice, keep it in every part: ${voiceSay(d.voice)}`,
  lng(d),
].filter(Boolean).join('\n');
const cut = (s, n) => (String(s).length > n ? String(s).slice(0, n).replace(/\s+\S*$/, '') + '…' : String(s));
const line = (s, n, len) => `[S${n}] ${s.t} (${s.y || 'n.d.'}). ${cut(s.ab, len)}`;

// the requests, in order: the front (introduction, problem, objectives), the review in batches, the methodology
export const REV_N = 5;
export function jobsOf(d) {
  const n = studies(d).length;
  const rev = Array.from({ length: Math.ceil(n / REV_N) }, (_, b) => 'rev' + b);
  return ['front', ...rev, 'meth'];
}
export const writeCost = (d) => jobsOf(d).length;

export function jobQ(d, job, again = 0) {
  const all = studies(d);
  const tail = again ? `\n(Version ${again + 1}: write it afresh, differently from before.)` : '';
  if (job === 'front') {
    const some = all.slice(0, 10);
    return [
      head(d),
      'Write three parts of the proposal.',
      noInvent,
      'Previous studies:', some.map((s, k) => line(s, all.indexOf(s) + 1, 320)).join('\n'),
      '"intro": the introduction, 3–4 paragraphs: the background, the size of the problem, why it matters for pharmacy, and what this study adds.',
      '"problem": the research problem, 2 paragraphs: the gap the studies leave (in this population and place), its consequences, ending with the research question.',
      '"obj": one line "General objective: …", then 3 to 5 specific objectives as a numbered list ("1. To assess …"), each measurable and matching the design.',
      'JSON only: {"intro":"…","problem":"…","obj":"…"}' + tail,
    ].join('\n\n');
  }
  if (job.startsWith('rev')) {
    const b = +job.slice(3), K = Math.ceil(all.length / REV_N);
    const part = all.slice(b * REV_N, b * REV_N + REV_N);
    const prev = d.secs && d.secs['rev' + (b - 1)];
    return [
      head(d),
      `Write part ${b + 1} of ${K} of the review of previous studies. It covers exactly these ${part.length} studies, every one of them, each cited [S#].`,
      noInvent,
      'For each study say what it did (design, sample, place when the abstract says) and what it found; compare it with the others, and note limits or gaps. One paragraph per one or two studies.',
      b === 0 ? 'Start with one sentence that opens the review.' : `The review so far ends with: «${cut(String(prev || '').slice(-300), 300)}». Continue from there without repeating.`,
      b === K - 1 ? 'End with a short paragraph on the gap that this proposal fills.' : 'Do not conclude the review yet.',
      'Studies:', part.map((s) => line(s, all.indexOf(s) + 1, 820)).join('\n'),
      'Also extract from each abstract "ex": its design, sample (size and who), data collection tool and place; write "" for what the abstract does not say.',
      'JSON only: {"md":"…","ex":[{"s":1,"design":"…","sample":"…","tool":"…","place":"…"}]}' + tail,
    ].join('\n\n');
  }
  // the methodology, based on the studies read
  const w = writeSetup(d), ss = sampleOf(d);
  const ex = all.map((s, k) => { const x = (d.ex || {})[s.k]; return x ? `[S${k + 1}] ${[x.design, x.sample, x.tool, x.place].filter(Boolean).join('; ')}` : ''; }).filter(Boolean);
  return [
    head(d),
    'Write the methodology of the proposal, based on the previous studies: justify each choice by the studies that used the same approach ([S#]).',
    noInvent,
    'What the previous studies did:', ex.join('\n') || '(not extracted)',
    ss ? `Sample size (already computed, use these exact numbers and do not recompute): ${ss.say}` : '',
    `Study duration: ${w.months} months.`,
    '"design": the study design and why it fits the objectives.',
    '"setting": the setting and the study population.',
    d.design === 'review' ? '"sample": the search strategy (databases, search terms, years) and the eligibility criteria.'
      : '"sample": the sampling technique, inclusion and exclusion criteria' + (ss ? ', and the sample size above' : ', and the sample size with its basis') + '.',
    '"collect": the data collection tool and procedure, its sections, the pilot study, validity and reliability.',
    '"analysis": the data analysis plan (software, descriptive and inferential tests, significance level).',
    '"ethics": ethical considerations (approval, informed consent, confidentiality).',
    'JSON only: {"design":"…","setting":"…","sample":"…","collect":"…","analysis":"…","ethics":"…"}' + tail,
  ].filter(Boolean).join('\n\n');
}
const str2 = (x) => String(x == null ? '' : x).trim().slice(0, 9000);
// what a job's answer adds to the proposal: { secs, ex }
export function jobOf(job, j, d) {
  if (!j) return null;
  if (job === 'front') { const o = { intro: str2(j.intro), problem: str2(j.problem), obj: str2(j.obj) }; return o.intro && o.obj ? { secs: o } : null; }
  if (job.startsWith('rev')) {
    const md = str2(j.md);
    if (!md) return null;
    const all = studies(d), ex = {};
    (Array.isArray(j.ex) ? j.ex : []).forEach((x) => { const s = all[(+x.s || 0) - 1]; if (s) ex[s.k] = { design: str2(x.design).slice(0, 120), sample: str2(x.sample).slice(0, 120), tool: str2(x.tool).slice(0, 120), place: str2(x.place).slice(0, 80) }; });
    return { secs: { [job]: md }, ex };
  }
  const o = Object.fromEntries(['design', 'setting', 'sample', 'collect', 'analysis', 'ethics'].map((k) => [k, str2(j[k])]));
  return o.design && o.sample ? { secs: o } : null;
}
export const jobDone = (d, job) => !!(d.secs && (job === 'front' ? d.secs.intro : job === 'meth' ? d.secs.design : d.secs[job]));

/* ---- the sample size, computed here (Cochran, with the finite population correction and non-response) ---- */
const Z = { 90: 1.645, 95: 1.96, 99: 2.576 };
export function sampleOf(d) {
  if (!['survey', 'retro'].includes(d.design)) return null;
  const s = writeSetup(d).ss;
  const z = Z[s.c] || 1.96, p = Math.min(99, Math.max(1, +s.p || 50)) / 100, e = Math.min(20, Math.max(1, +s.e || 5)) / 100;
  const N = Math.floor(+s.N) || 0, nr = Math.min(50, Math.max(0, +s.nr || 0));
  const n0 = (z * z * p * (1 - p)) / (e * e);
  const n1 = N > 0 ? n0 / (1 + (n0 - 1) / N) : n0;
  const n = Math.ceil(Math.ceil(n1) / (1 - nr / 100));
  const steps = [
    `n0 = Z² × p × (1 − p) / e² = ${z}² × ${p} × ${(1 - p).toFixed(2)} / ${e}² = ${n0.toFixed(1)}`,
    N > 0 ? `n = n0 / (1 + (n0 − 1) / N) = ${n0.toFixed(1)} / (1 + ${(n0 - 1).toFixed(1)} / ${N}) = ${n1.toFixed(1)} → ${Math.ceil(n1)}` : '',
    nr ? `With ${nr}% non-response: ${Math.ceil(n1)} / (1 − ${nr / 100}) = ${n}` : '',
  ].filter(Boolean);
  const say = `Cochran's formula, ${s.c}% confidence (Z = ${z}), expected proportion p = ${p}, margin of error e = ${e}${N > 0 ? `, population N = ${N} (finite population correction)` : ''}${nr ? `, plus ${nr}% for non-response` : ''}: minimum sample n = ${n}.`;
  const sayAr = `معادلة Cochran، بمستوى ثقة ${s.c}% (Z = ${z})، ونسبة متوقعة p = ${p}، وهامش خطأ e = ${e}${N > 0 ? `، وحجم مجتمع N = ${N} (مع تصحيح المجتمع المحدود)` : ''}${nr ? `، مع إضافة ${nr}% لعدم الاستجابة` : ''}: الحد الأدنى لحجم العينة n = ${n}.`;
  return { n, steps, say, sayAr };
}

/* ---- the timeline, made here: the usual phases over the student's months ---- */
const PHASES = [
  ['Proposal and ethical approval', 'المقترح والموافقة الأخلاقية', 0, 0.17],
  ['Literature review', 'مراجعة الدراسات السابقة', 0, 0.5],
  ['Tool preparation and pilot study', 'تجهيز الأداة والدراسة التجريبية', 0.17, 0.34],
  ['Data collection', 'جمع البيانات', 0.34, 0.67],
  ['Data analysis', 'تحليل البيانات', 0.6, 0.84],
  ['Writing and submission', 'الكتابة والتسليم', 0.75, 1],
];
export function timelineOf(d) {
  const w = writeSetup(d), M = Math.min(12, Math.max(3, Math.floor(+w.months) || 6));
  const ar = d.lang === 'ar';
  let cols = Array.from({ length: M }, (_, k) => (ar ? `ش${k + 1}` : `M${k + 1}`));
  const m = String(w.start || '').match(/^(\d{4})-(\d{2})$/);
  if (m) cols = cols.map((_, k) => new Date(+m[1], +m[2] - 1 + k, 1).toLocaleDateString(ar ? 'ar' : 'en-GB', { month: 'short', year: '2-digit' }));
  const rows = (d.design === 'review' ? PHASES.filter((x) => !/pilot/i.test(x[0])) : PHASES).map(([en, a, f0, f1]) => {
    const s = Math.floor(f0 * M), e = Math.max(s, Math.ceil(f1 * M) - 1);
    return [ar ? a : en, ...cols.map((_, k) => (k >= s && k <= e ? '■' : ''))];
  });
  return [`| ${ar ? 'النشاط' : 'Activity'} | ${cols.join(' | ')} |`, `|${' --- |'.repeat(M + 1)}`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
}

/* ---- the whole proposal as markdown, the [S#] made into numbered references in order of first citation ---- */
const H = {
  en: { intro: 'Introduction', problem: 'Research Problem', obj: 'Research Objectives', rev: 'Review of Previous Studies', meth: 'Methodology', design: 'Study Design', setting: 'Setting and Population', sample: 'Sample and Sampling', sampleR: 'Search Strategy and Eligibility', size: 'Sample Size', collect: 'Data Collection', analysis: 'Data Analysis', ethics: 'Ethical Considerations', time: 'Timeline', refs: 'References' },
  ar: { intro: 'المقدمة', problem: 'مشكلة البحث', obj: 'أهداف البحث', rev: 'الدراسات السابقة', meth: 'المنهجية', design: 'تصميم الدراسة', setting: 'مكان الدراسة ومجتمعها', sample: 'العينة وطريقة اختيارها', sampleR: 'استراتيجية البحث ومعايير الاختيار', size: 'حجم العينة', collect: 'جمع البيانات', analysis: 'تحليل البيانات', ethics: 'الاعتبارات الأخلاقية', time: 'الجدول الزمني', refs: 'المراجع' },
};
export const headsOf = (d) => H[d.lang === 'ar' ? 'ar' : 'en'];
export function assemble(d) {
  const h = headsOf(d), s = d.secs || {}, all = studies(d), hid = new Set(d.hid || []);
  const rev = jobsOf(d).filter((j) => j.startsWith('rev')).map((j) => s[j]).filter(Boolean).join('\n\n');
  const ss = sampleOf(d);
  const part = (k, md, lvl = '##') => (md && !hid.has(k) ? `${lvl} ${h[k]}\n\n${md}` : '');
  let body = [
    part('intro', s.intro), part('problem', s.problem), part('obj', s.obj), part('rev', rev),
    s.design && !hid.has('meth') ? [`## ${h.meth}`, part('design', s.design, '###'), part('setting', s.setting, '###'),
      d.design === 'review' ? `### ${h.sampleR}\n\n${s.sample}` : part('sample', s.sample, '###'),
      ss ? `### ${h.size}\n\n${d.lang === 'ar' ? ss.sayAr : ss.say}\n\n${ss.steps.map((x) => '- ' + x).join('\n')}` : '',
      part('collect', s.collect, '###'), part('analysis', s.analysis, '###'), part('ethics', s.ethics, '###')].filter(Boolean).join('\n\n') : '',
    hid.has('time') ? '' : `## ${h.time}\n\n${timelineOf(d)}`,
  ].filter(Boolean).join('\n\n');
  // [S3], [S3, S7], [S3–S5] → [1], [1, 2]: numbered by first appearance
  const order = [];
  body = body.replace(/\[\s*S\d+(?:\s*[,،;–-]\s*S?\d+)*\s*\]/g, (m) => {
    const ns = [];
    m.replace(/S?(\d+)\s*[–-]\s*S?(\d+)|S?(\d+)/g, (_, a, b, c) => {
      if (c) ns.push(+c); else for (let k = +a; k <= +b && k - a < 20; k++) ns.push(k);
      return '';
    });
    const out = ns.map((n) => all[n - 1]).filter(Boolean).map((st) => { if (!order.includes(st)) order.push(st); return order.indexOf(st) + 1; });
    return out.length ? `[${Array.from(new Set(out)).sort((x, y) => x - y).join(', ')}]` : '';
  });
  const refs = order.map((st, k) => `${k + 1}. ${vancouver(st)}`).join('\n');
  return { title: d.title, body: body + (refs ? `\n\n## ${h.refs}\n\n${refs}` : ''), cited: order.length };
}
// the cover lines under the title
export const coverOf = (d) => { const w = writeSetup(d), ar = d.lang === 'ar'; return [w.who && `${ar ? 'إعداد' : 'Prepared by'}: ${w.who}`, w.num && `${ar ? 'الرقم الجامعي' : 'Student ID'}: ${w.num}`, w.sup && `${ar ? 'إشراف' : 'Supervised by'}: ${w.sup}`, w.uni].filter(Boolean); };
