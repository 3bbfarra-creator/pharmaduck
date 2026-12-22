/* «بروبوزال» in Quack (owner, 2026-12-21: «اذا الطالب طلب بحث بروبوزال كواك يقدر يبنيه حسب ما يطلب الطالب»). The task
   the owner set: a unique title (no search engine may find it), introduction, research problem, 3–5 objectives, a review
   of at least 25 previous studies, a methodology based on them, the sample and data collection, a timeline and the
   references. A card in the chat (components/DuckProp.jsx), kept as { prop }, only for a signed-in student:
   1. setup (free): the problem, the population, the place, the kind of study, the language;
   2. the title: /duck/ask mode 'ptitle' suggests five specific titles, the search words and the research question
      (JSON, one question); /duck/pcheck looks each one up in OpenAlex and Crossref, and a link opens Google Scholar;
   3. the studies: /duck/pfind brings real studies with their abstracts from PubMed and OpenAlex, /duck/pget adds one by
      DOI or PMID; the student picks MIN_STUDIES or more. Their references are written here from that data (vancouver);
      Each comes graded against this proposal (g: 2 direct, 1 near, 0 far): a far one is thrown away (sortFound), the
      best of the rest are ticked, and only ticked ones reach the file;
   4. (stage two) the writing, section by section, in the proposal's own voice, by the rules of the worker's humanize.js
      and checked against the abstracts there. What the student did not decide is written [to be set by the researcher].
   Every proposal gets a voice (owner: «كل بروبوزل ما يتشابه بستايل الكتابة مع التاني»): one choice in each of VOICE's
   lines, drawn once when it is made, so two students asking the same thing get different writing. */
import { freshDes } from '@/lib/duckDesigns';
import { lastInfo, coverLines } from '@/lib/duckPaper';
import { post } from '@/lib/duck';
import { currentAccount } from '@/lib/account';

export const MIN_STUDIES = 25;
export const DESIGNS = ['survey', 'retro', 'lab', 'review', 'qual', 'trial'];
export const DESIGN_EN = {
  survey: 'cross-sectional questionnaire survey', retro: 'retrospective review of records', lab: 'laboratory experimental study',
  review: 'systematic review', qual: 'qualitative interview study', trial: 'randomized controlled trial with two parallel groups (intervention and control)',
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
// saved as numbers, so a line keeps its place and its length. Habits, never words to copy («What is known is that» in every part)
export const VOICE = [
  ['Tend to begin a paragraph with the broad context and narrow down.', 'Tend to begin a paragraph with its strongest fact or figure.', 'In some paragraphs, put the gap before the evidence.', 'Tend to begin a paragraph with a short claim and support it.'],
  ['Mostly short, direct sentences.', 'Mostly medium-length sentences.', 'Longer academic sentences with subordinate clauses, each still clear at first reading.', 'A mix of long and short sentences.'],
  ['Prefer the active voice, with this study as the subject.', 'Prefer the passive voice in the methods.', 'Say "we" for the team of this proposal and what it plans, never for the authors of a cited study.', 'Keep the researcher out of sight; let the study be the subject.'],
  ['Where the logic needs a linking word: moreover, consequently, in contrast.', 'Where the logic needs a linking word: similarly, nevertheless.', 'Where the logic needs a linking word: furthermore, likewise, conversely.', 'Where the logic needs a linking word: in addition, accordingly, on the other hand.', 'Where the logic needs a linking word: in the same way, however.'],
  ['Arrange the review by themes.', 'Arrange the review by time, oldest to newest.', 'Arrange the review by study design.', 'Arrange the review from global to regional to local.'],
  ['Keep hedging words where the source hedges.', 'Report findings plainly, as sure as the source is.', 'Put the numbers of a finding early in its sentence.'],
];
export const newVoice = () => VOICE.map((opts) => Math.floor(Math.random() * opts.length));
// the linking words of line 4 are English: an Arabic proposal goes without them
export const voiceSay = (v, ar) => VOICE.map((opts, k) => (ar && k === 3 ? '' : opts[(v && v[k]) || 0])).filter(Boolean).join(' ');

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
  'And "rq": the main research question in one sentence, the same question in English and in Arabic.',
  'And "core": the topic as 3 groups of lower-case English word stems, to tell a related study from an unrelated one: first the main disease or drug, then the thing studied, then the intervention or measure, each with its synonyms. Example for storing insulin: [["type 2 diabet","type 1 diabet","diabetes mellitus","insulin"],["storage","storing","refrigerat"],["education","counsel","knowledge","practice"]].',
  'And "wide": 6 more PubMed queries around the topic for when the first ones find too little: the neighbouring problems, the same intervention in this disease, the outcome in trials. Example: "insulin storage", "medication storage at home", "pharmacist education diabetes", "HbA1c randomized trial education".',
  'JSON only, exactly:',
  '{"titles":[{"t":"…","en":"…"}],"keys":["…"],"wide":["…"],"core":[["…"],["…"],["…"]],"rq":{"en":"…","ar":"…"}}',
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
  const list = (x, n) => (Array.isArray(x) ? x : []).map((y) => str(y, 120)).filter(Boolean).slice(0, n);
  const q = j.rq && typeof j.rq === 'object' ? j.rq : null;
  return { titles, keys: list(j.keys, 4), wide: list(j.wide, 8), core: (Array.isArray(j.core) ? j.core : []).map((g) => list(g, 10)).filter((g) => g.length).slice(0, 4), rq: q ? '' : str(j.rq, 400), rqs: q ? { en: str(q.en, 400), ar: str(q.ar, 400) } : null };
}
// the question in the proposal's language, whatever language it was in before
export const rqOf = (d) => (d.rqs && d.rqs[d.lang === 'ar' ? 'ar' : 'en']) || d.rq || '';

/* ---- the worker's database doors (only for a signed-in student) ---- */
const tok = () => (currentAccount() || {}).token;
export const signedIn = () => !!tok();
export const checkTitles = (titles) => post('/duck/pcheck', { titles, token: tok() });
// what a study is graded against
const about = (d) => ({ topic: d.topic, title: d.titleEn || d.title, rq: (d.rqs && d.rqs.en) || d.rq, pop: d.pop, design: d.design, core: d.core });
export const findStudies = (d, keys, page) => post('/duck/pfind', { keys, page, about: about(d), token: tok() });
export const getStudy = (d, ref) => post('/duck/pget', { ref, about: about(d), token: tok() });
// 2 direct · 1 near · 0 far; one saved before the grades counts as near
export const gradeOf = (s) => (s.g ?? 1);
export const byGrade = (l) => l.map((s, k) => [s, k]).sort((a, b) => gradeOf(b[0]) - gradeOf(a[0]) || a[1] - b[1]).map((x) => x[0]);
export const picksOk = (d) => d.pick.filter((k) => { const s = d.found.find((x) => x.k === k); return s && gradeOf(s) > 0; }).length;
// what a search brought: the far ones are thrown away (only their keys stay, to count each once), and the best of the rest are
// ticked until there are enough. One the student took off is not ticked again.
export function sortFound(d, list) {
  const have = new Set(d.found.map((s) => s.k)), fresh = list.filter((s, i) => !have.has(s.k) && list.findIndex((x) => x.k === s.k) === i);
  const found = byGrade([...d.found, ...fresh].filter((s) => gradeOf(s) > 0));
  const kept = d.pick.filter((k) => found.some((s) => s.k === k)), can = byGrade(kept.length ? fresh : found).filter((s) => gradeOf(s) > 0 && !kept.includes(s.k));
  return { found, pick: [...kept, ...can.slice(0, Math.max(0, MIN_STUDIES - kept.length)).map((s) => s.k)], out: Array.from(new Set([...(d.out || []), ...[...d.found, ...fresh].filter((s) => gradeOf(s) === 0).map((s) => s.k)])) };
}
// more words for when the first ones find too little, 4 to a request
export function wideOf(d) {
  const c = d.core || [], w0 = (g) => g && g[0];
  const l = (d.wide && d.wide.length ? d.wide : [[w0(c[1]), w0(c[0])], [w0(c[2]), w0(c[0])], [w0(c[1]), w0(c[2])], ...(d.keys || []).map((k) => k.split(' ').slice(0, 2))].map((x) => x.filter(Boolean).join(' '))).filter((x) => x && !(d.keys || []).includes(x));
  return [l.slice(0, 4), l.slice(4, 8)].filter((x) => x.length);
}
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
  return { who: '', sup: '', uni: '', start: '', months: 6, num: '', look: 'pro', ss: { N: '', p: 50, e: 5, c: 95, nr: 10 }, ...d.w,
    // a trial's sample size and its plan: empty until the student says, never filled in for him
    tt: { kind: 'mean', a: 0.05, pw: 80, sd: '', dl: '', p1: '', p2: '', dr: '', src: '', ...((d.w || {}).tt || {}) }, tr: { ...((d.w || {}).tr || {}) } };
}
export const HOLD = { en: '[to be set by the researcher]', ar: '[يحدده الباحث]' };
const hold = (d) => HOLD[d.lang === 'ar' ? 'ar' : 'en'];
// a trial's plan: [key, the section it opens, its name in the file] (the form asks for them in this order)
export const TRIAL = [
  ['content', 'interv', 'Content', 'المحتوى'], ['sess', 'interv', 'Sessions', 'الجلسات'], ['weeks', 'interv', 'Duration (weeks)', 'المدة (أسابيع)'], ['by', 'interv', 'Provided by', 'مقدّم التدخل'],
  ['ctrl', 'control', 'Control group receives', 'ما تتلقاه المجموعة الضابطة'], ['rand', 'random', 'Randomization method', 'طريقة العشوائية'], ['conc', 'random', 'Allocation concealment', 'إخفاء التوزيع'],
  ['prim', 'outcomes', 'Primary outcome', 'المقياس الأساسي'], ['sec', 'outcomes', 'Secondary outcomes', 'المقاييس الثانوية'],
  ['times', 'schedule', 'Measurement times', 'مواعيد القياس'], ['fu', 'schedule', 'Follow-up after the intervention (weeks)', 'المتابعة بعد التدخل (أسابيع)'], ['tool', 'collect', 'Measurement tool', 'أداة القياس'],
];
export const trialGaps = (d) => (d.design === 'trial' ? TRIAL.filter(([k]) => !String(writeSetup(d).tr[k] ?? '').trim()).map((x) => x[0]) : []);
const lng = (d) => (d.lang === 'ar'
  ? 'Write in formal Modern Standard Arabic (فصحى), never dialect. Only drug and substance names, abbreviations, and the names of tools, places and organizations with no usual Arabic name stay in English; everything else is Arabic: study designs, populations, linking words, whole phrases from the abstracts.'
  : 'Write in formal academic English.');
const studies = (d) => d.pick.map((k) => d.found.find((s) => s.k === k)).filter(Boolean);
const noInvent = 'Cite a study only as [S#] (its number below), right after the claim it supports. Never invent a study, an author, a number or a finding: every fact about a study comes from its abstract below, with its drugs and substances named as the abstract names them. The authors of a study are "the authors", never "we". This proposal is a plan: say what the study will do, not that it was done. No markdown headings; plain paragraphs (and a numbered list only where asked).';
const head = (d) => [
  `Proposal title: ${d.titleEn || d.title}`,
  rqOf(d) ? `Research question (put it in the proposal's language if it is not): ${rqOf(d)}` : '',
  spec(d),
  `Writing voice (habits of style, never words to copy; vary them, and any style rule you were given comes first): ${voiceSay(d.voice, d.lang === 'ar')}`,
  lng(d),
].filter(Boolean).join('\n');
const cut = (s, n) => (String(s).length > n ? String(s).slice(0, n).replace(/\s+\S*$/, '') + '…' : String(s));
// an abstract too long for its place loses its middle, never its result at the end
const mid = (s, n) => (String(s || '').length > n ? `${cut(s, Math.floor(n * 0.35))} ${String(s).slice(-Math.floor(n * 0.65)).replace(/^\S*\s+/, '')}` : String(s || ''));
const line = (s, n, len) => `[S${n}] ${s.t} (${s.y || 'n.d.'}). ${mid(s.ab, len)}`;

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
      'Previous studies:', some.map((s, k) => line(s, all.indexOf(s) + 1, 1000)).join('\n'),
      '"intro": the introduction, 3–4 paragraphs: the background, the size of the problem, why it matters for pharmacy, and what this study adds.',
      '"problem": the research problem, 2 paragraphs: the gap the studies leave (in this population and place), its consequences, ending with the research question.',
      `"obj": one line "${d.lang === 'ar' ? 'الهدف العام: …' : 'General objective: …'}", then 3 to 5 specific objectives as a numbered list ("${d.lang === 'ar' ? '1. تقييم …' : '1. To assess …'}"), each on its own line, in the proposal's language, measurable, matching the design and answerable by an outcome (carrying out the programme is not an objective).`,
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
      'For each study say what it did (design, sample, place when the abstract says) and what it found: the result itself, with its main number when the abstract gives one, never only its aim or its method. When an abstract gives no result, say only what the study did; never write that a study "did not report" something. Write numbers as plain text, never LaTeX or $ signs. Compare it with the others, and note limits or gaps. One paragraph per one or two studies.',
      b === 0 ? 'Start with one sentence that opens the review.' : `The review so far ends with: «${cut(String(prev || '').slice(-300), 300)}». Continue from there without repeating.`,
      b === K - 1 ? 'End with a short paragraph on the gap that this proposal fills.' : 'Do not conclude the review yet.',
      'Studies:', part.map((s) => line(s, all.indexOf(s) + 1, 2000)).join('\n'),
      'Also extract from each abstract "ex": its design, sample (size and who), data collection tool and place; write "" for what the abstract does not say.',
      'JSON only: {"md":"…","ex":[{"s":1,"design":"…","sample":"…","tool":"…","place":"…"}]}' + tail,
    ].join('\n\n');
  }
  // the methodology, based on the studies read
  const w = writeSetup(d), ss = sampleOf(d), trial = d.design === 'trial';
  const ex = all.map((s, k) => { const x = (d.ex || {})[s.k]; return x ? `[S${k + 1}] ${[x.design, x.sample, x.tool, x.place].filter(Boolean).join('; ')}` : ''; }).filter(Boolean);
  return [
    head(d),
    objs(d).length ? `Specific objectives:\n${objs(d).map((x, k) => `${k + 1}. ${x}`).join('\n')}` : '',
    'Write the methodology of the proposal, based on the previous studies: justify each choice by the studies that used the same approach ([S#]).',
    noInvent,
    'What the previous studies did:', ex.join('\n') || '(not extracted)',
    ss && !trial ? `Sample size (already computed, use these exact numbers and do not recompute): ${ss.say}` : '',
    trial ? 'The sample size is computed and printed under its own heading: write no sample size and no number of participants.' : !ss ? `The number of ${d.design === 'review' ? 'studies' : 'participants or samples'} is not decided: where it belongs write exactly ${hold(d)}. Never write that it "will follow established standards" or be "appropriate".` : '',
    `Study duration: ${monthsOf(d)} months.`,
    trial ? `Decided by the researcher:\n${TRIAL.filter(([k]) => said(w, k)).map(([k, , n]) => `- ${k} (${n}): ${said(w, k)}`).join('\n') || '(nothing yet)'}\nNot decided (never choose or suggest a value for these; they are printed as ${hold(d)}): ${TRIAL.filter(([k]) => !said(w, k)).map((x) => x[2]).join('; ') || 'none'}.` : '',
    '"design": the study design and why it fits the objectives.',
    '"setting": the setting and the study population.',
    d.design === 'review' ? '"sample": the search strategy (databases, search terms, years) and the eligibility criteria.'
      : '"sample": the sampling technique, inclusion and exclusion criteria' + (ss && !trial ? ', and the sample size above' : '') + '.',
    ...(trial ? ['The next five open with the researcher\'s decisions as a printed list, so do not repeat the list: 2–4 sentences each that explain and justify them by the cited studies, with no session number, duration, method or time that is not decided above.',
      '"interv": the intervention.', '"control": the control group.', '"random": randomization and allocation concealment.', '"outcomes": the primary and the secondary outcomes.', '"schedule": when the outcomes are measured.',
      '"said": each decided item above by its key, in the proposal\'s language and formal words, the same meaning and numbers.',
      `"tests": exactly ${objs(d).length || 'as many'} entries, one for each specific objective by its number: the outcome variable and the statistical test that answers it in two parallel groups, with its alternative when the assumptions fail (two groups: never a test for three or more).`] : []),
    '"collect": the data collection tool and procedure, its sections, the pilot study, validity and reliability.',
    '"analysis": the data analysis plan (software, descriptive and inferential tests, significance level).',
    '"ethics": ethical considerations (approval, informed consent, confidentiality).',
    `JSON only: {"design":"…","setting":"…","sample":"…",${trial ? '"interv":"…","control":"…","random":"…","outcomes":"…","schedule":"…",' : ''}"collect":"…","analysis":"…","ethics":"…"${trial ? ',"said":{"content":"…"},"tests":[{"o":1,"v":"…","t":"…"}]' : ''}}` + tail,
  ].filter(Boolean).join('\n\n');
}
const said = (w, k) => String(w.tr[k] ?? '').trim();
// what the worker is told of a part: its language for the style rules, and which part it is for the checks against the abstracts
export const jobOpt = (d, job) => ({ lang: d.lang === 'ar' ? 'ar' : 'en', job });
// the specific objectives, as the first part numbered them
const objs = (d) => ((d.secs && d.secs.obj) || '').split(/\n|(?<=[.؟])\s+(?=\d\.\s)/).map((x) => x.match(/^\s*[\d٠-٩]+[.)-]\s*(.+)/)).filter(Boolean).map((m) => m[1].trim()).slice(0, 6);
const sents = (t) => String(t).split(/(?<=[.؟?!])\s+/);
const CITED = /\[\s*S\d/;
// «the sample size will follow established standards»: no number and no basis, so it says plainly who sets it
const VAGUE = /(sample size|number of (?:participants|patients|samples)|حجم العين[ةه]|عدد المشاركين)/i, EMPTY = /(standard|established|appropriate|adequate|sufficient|suitable|accepted|statistical(?:ly)? (?:method|formula|principle|basis|power)|will be (?:determined|calculated|estimated)|المعايير|المتعارف|مناسب|كاف|ملائم|س[يت]تم تحديد|س[يت]حدد|س[يت]حسب)/i;
export function noVague(md, d, has) {
  let put = false;
  return String(md).split('\n').map((l) => sents(l).map((s) => {
    if (!VAGUE.test(s) || !EMPTY.test(s) || /\d/.test(s.replace(/\[[^\]]*\]/g, '')) || s.includes(hold(d))) return s;
    if (has || put) return '';
    put = true;
    return d.lang === 'ar' ? `حجم العينة: ${hold(d)}.` : `Sample size: ${hold(d)}.`;
  }).filter(Boolean).join(' ')).join('\n');
}
// a session, a length or a method the student did not decide and no study is cited for: left out of the trial's text
const NW = 'one|two|three|four|five|six|seven|eight|nine|ten|twelve|single|weekly|fortnightly|monthly|جلسة واحدة|جلستين|جلستان|أسبوعين|أسبوعان|شهرين|شهران|أسبوعي|شهري|ثلاث|أربع|خمس|ست|سبع|ثماني|تسع|عشر';
const QTY = new RegExp(`(?:\\d+|(?<!\\p{L})(?:${NW})\\p{L}*)[\\s-]*(?:\\p{L}+[\\s-]+){0,2}(?:sessions?|weeks?|months?|minutes?|hours?|days?|جلس\\p{L}*|[أا]سبوع\\p{L}*|[أا]سابيع|شهر\\p{L}*|[أا]شهر|دقيقة|دقائق|ساع\\p{L}*|يوم\\p{L}*|أيام)|(?<!\\p{L})(?:جلستين|جلستان|أسبوعين|أسبوعان|شهرين|شهران)`, 'iu');
const HOW = /computer|software|envelope|block|coin|sequence generat|حاسوب|برنامج إحصائي|مظاريف|مغلفات|ظروف مغلقة|كتل/i;
// a choice that belongs to one field, written as if it were made
const CHOICE = [['ctrl', /(?:usual|standard|routine|conventional) (?:care|counsel\p{L}*|treatment)|waiting list|no intervention|الرعاية (?:المعتادة|الروتينية|القياسية|الاعتيادية)|قائمة انتظار/iu], ['tool', /questionnaire|checklist|\bscale\b|interview|استبيان|استبان[ةه]|قائمة (?:تحقق|ملاحظة)|مقابل[ةه]/iu]];
// «by the established procedures» says nothing
const BLANK = /(?:آليات|معايير|إجراءات|طرق|أساليب|بروتوكولات) (?:ال)?(?:معتمدة|متبعة|متعارف|قياسية)|(?:established|standard|accepted) (?:standards?|procedures?|practices?|methods?|protocols?|mechanisms?)/i;
function onlySaid(md, w) {
  const mine = Object.values(w.tr).join(' ') + ' ' + w.months;
  return String(md).split('\n').map((l) => sents(l).filter((s) => {
    if (BLANK.test(s)) return false;
    if (CITED.test(s)) return true;
    const q = s.match(QTY);
    if (q && !((q[0].match(/\d+/) || [])[0] && new RegExp(`(?<!\\d)${q[0].match(/\d+/)[0]}(?!\\d)`).test(mine))) return false;
    if (CHOICE.some(([k, re]) => !said(w, k) && re.test(s))) return false;
    return !(HOW.test(s) && !(said(w, 'rand') && said(w, 'conc')));
  }).join(' ')).filter((l) => l.trim()).join('\n\n');
}
const nums = (s) => (String(s).replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632).match(/\d+(?:\.\d+)?/g) || []).sort().join('|');
const str2 = (x) => String(x == null ? '' : x).trim().slice(0, 9000);
// what a job's answer adds to the proposal: { secs, ex }
export function jobOf(job, j, d, chk) {
  const got = readJob(job, j, d);
  return got && { ...got, warn: { [job]: (chk && chk.warn) || null } };
}
function readJob(job, j, d) {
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
  if (!o.design || !o.sample) return null;
  ['design', 'sample', 'analysis'].forEach((k) => { o[k] = noVague(o[k], d, !!sampleOf(d)); });
  if (d.design === 'trial') {
    const w = writeSetup(d);
    ['interv', 'control', 'random', 'outcomes', 'schedule', 'collect'].forEach((k) => { o[k] = onlySaid(str2(j[k]), w); });
    // the student's own decisions in the proposal's language; other numbers than his and his own words stand
    o.said = Object.fromEntries(TRIAL.filter(([k]) => said(w, k)).map(([k]) => { const x = str((j.said || {})[k], 400); return [k, x && nums(x) === nums(said(w, k)) ? { of: said(w, k), t: x } : null]; }).filter((x) => x[1]));
    o.tests = (Array.isArray(j.tests) ? j.tests : []).map((x) => ({ o: Math.floor(+((x || {}).o)) || 0, v: str(x && x.v, 160), t: str(x && x.t, 200) })).filter((x) => x.o && x.t);
  }
  return { secs: o };
}
// a trial section: the student's decisions (or who decides them), then the text
function trialPart(d, sec, md) {
  const w = writeSetup(d), ar = d.lang === 'ar', s = (d.secs || {}).said || {};
  const list = TRIAL.filter((x) => x[1] === sec).map(([k, , en, a]) => `- ${ar ? a : en}: ${said(w, k) ? (s[k] && s[k].of === said(w, k) ? s[k].t : said(w, k)) : hold(d)}`);
  return [list.join('\n'), md].filter(Boolean).join('\n\n');
}
// one test for every objective, or who sets it
function testsOf(d) {
  const ar = d.lang === 'ar', tests = (d.secs || {}).tests || [], cell = (x) => String(x).replace(/\|/g, '/');
  const rows = objs(d).map((o, k) => { const x = tests.find((y) => y.o === k + 1); return `| ${k + 1}. ${cell(o)} | ${x && x.v ? cell(x.v) : hold(d)} | ${x ? cell(x.t) : hold(d)} |`; });
  return rows.length ? [ar ? '| الهدف | المتغير | الاختبار الإحصائي |' : '| Objective | Outcome | Statistical test |', '| --- | --- | --- |', ...rows].join('\n') : '';
}
export const jobDone = (d, job) => !!(d.secs && (job === 'front' ? d.secs.intro : job === 'meth' ? d.secs.design : d.secs[job]));

/* ---- the sample size, computed here (Cochran, with the finite population correction and non-response) ---- */
const Z = { 90: 1.645, 95: 1.96, 99: 2.576 };
export function sampleOf(d) {
  if (d.design === 'trial') return trialSample(d);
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

/* two groups, two means or two proportions. The values are the student's, or a chosen study's he names (cited); with one missing
   there is no number, only what is missing. n per group = 2 (Zα/2 + Zβ)² SD² / Δ²  ·  (Zα/2 + Zβ)² (p1 q1 + p2 q2) / (p1 − p2)² */
const ZA = { 0.05: 1.96, 0.01: 2.576 }, ZB = { 80: 0.842, 85: 1.036, 90: 1.282, 95: 1.645 };
export function trialSample(d) {
  const x = writeSetup(d).tt, H0 = HOLD, mean = x.kind !== 'prop', v = (k) => (String(x[k]).trim() === '' || !Number.isFinite(+x[k]) ? null : +x[k]);
  const za = ZA[x.a] || 1.96, zb = ZB[x.pw] || 0.842, k = (za + zb) ** 2, sd = v('sd'), dl = v('dl'), p1 = v('p1'), p2 = v('p2'), dr = v('dr');
  const ok = mean ? sd > 0 && !!dl : p1 > 0 && p1 < 100 && p2 > 0 && p2 < 100 && p1 !== p2;
  const at = x.src ? d.pick.indexOf(x.src) : -1, cite = at >= 0 ? ` [S${at + 1}]` : '';
  const g = (n, h) => (n == null ? h : String(n));
  const vals = (h, ar) => (mean ? `SD = ${sd > 0 ? sd : h}${sd > 0 ? cite : ''}${ar ? '، والفرق المتوقع بين المتوسطين' : ', expected difference between the means'} Δ = ${dl ? Math.abs(dl) : h}` : `p1 = ${p1 > 0 ? p1 + '%' : h}${ar ? '، و' : ', '}p2 = ${p2 > 0 ? p2 + '%' : h}${p1 > 0 || p2 > 0 ? cite : ''}`);
  const raw = !ok ? 0 : mean ? (2 * k * sd * sd) / (dl * dl) : (k * (p1 * (100 - p1) + p2 * (100 - p2))) / ((p1 - p2) ** 2);
  const n0 = Math.ceil(raw - 1e-9), drOk = dr != null && dr >= 0 && dr < 60, n1 = ok ? (drOk ? Math.ceil(n0 / (1 - dr / 100) - 1e-9) : n0) : 0;
  const steps = !ok ? [] : [
    mean ? `n = 2 × (${za} + ${zb})² × ${sd}² / ${Math.abs(dl)}² = ${raw.toFixed(1)} → ${n0}` : `n = (${za} + ${zb})² × (${p1 / 100} × ${(1 - p1 / 100).toFixed(2)} + ${p2 / 100} × ${(1 - p2 / 100).toFixed(2)}) / (${p1 / 100} − ${p2 / 100})² = ${raw.toFixed(1)} → ${n0}`,
    drOk && dr > 0 ? `${n0} / (1 − ${dr / 100}) = ${n1}` : '', `2 × ${n1} = ${2 * n1}`,
  ].filter(Boolean);
  const say = `Comparison of two ${mean ? 'means' : 'proportions'} in two equal groups, two-sided α = ${x.a} (Z = ${za}), power ${x.pw}% (Z = ${zb}), ${vals(H0.en)}, dropout ${drOk ? dr + '%' : H0.en}. ${ok ? `${drOk ? 'Required sample' : 'Required sample before dropout'}: ${n1} participants per group, ${2 * n1} in total.` : `Sample size per group: ${H0.en}.`}`;
  const sayAr = `مقارنة ${mean ? 'متوسطين' : 'نسبتين'} بين مجموعتين متساويتين، بمستوى دلالة ثنائي الطرف α = ${x.a} (Z = ${za})، وقوة ${x.pw}% (Z = ${zb})، و${vals(H0.ar, 1)}، ونسبة انسحاب ${g(drOk ? dr + '%' : null, H0.ar)}. ${ok ? `${drOk ? 'العينة المطلوبة' : 'العينة المطلوبة قبل إضافة الانسحاب'}: ${n1} مشاركاً في كل مجموعة، والمجموع ${2 * n1}.` : `حجم العينة في كل مجموعة: ${H0.ar}.`}`;
  return { n: 2 * n1, per: n1, need: !ok, steps, say, sayAr };
}
// «7.8 ± 1.2» in the chosen abstracts: real values the student may take, with their study
export const sdHints = (d) => studies(d).flatMap((s) => Array.from(String(s.ab).matchAll(/([^.;]{0,60}?)(\d+(?:\.\d+)?)\s*(?:±|\(SD[ =:]*|\+\/-)\s*(\d+(?:\.\d+)?)/g)).slice(0, 2).map((m) => ({ k: s.k, sd: m[3], t: `${m[1].trim().split(/\s+/).slice(-6).join(' ')} ${m[2]} ± ${m[3]}` }))).slice(0, 6);

/* ---- the timeline, made here: the usual phases over the student's months ---- */
const PHASES = [
  ['Proposal and ethical approval', 'المقترح والموافقة الأخلاقية', 0, 0.17],
  ['Literature review', 'مراجعة الدراسات السابقة', 0, 0.5],
  ['Tool preparation and pilot study', 'تجهيز الأداة والدراسة التجريبية', 0.17, 0.34],
  ['Data collection', 'جمع البيانات', 0.34, 0.67],
  ['Data analysis', 'تحليل البيانات', 0.6, 0.84],
  ['Writing and submission', 'الكتابة والتسليم', 0.75, 1],
];
// a trial's own: from the weeks of the intervention and the follow-up → { need, rows: [[en, ar, from month, to month]] }
const WK = 4.35;
function trialPlan(d) {
  const w = writeSetup(d), M0 = Math.min(24, Math.max(3, Math.floor(+w.months) || 6));
  const int = Math.max(0, +w.tr.weeks || 0), fu = Math.max(0, +w.tr.fu || 0), run = int ? Math.max(1, Math.ceil((int + fu) / WK - 0.05)) : Math.max(1, Math.round(M0 * 0.35));
  const need = 2 + run + 1, M = Math.min(24, Math.max(M0, need)), more = Math.max(0, M - need);
  const prep = 1 + Math.min(2, Math.floor(more * 0.4)), enrol = 1 + Math.min(3, Math.floor(more * 0.3)), a = prep + enrol, mid0 = int ? a + int / WK : a + run * 0.7, end = Math.min(M, a + run);
  return { need, M, int, fu, rows: [
    ['Proposal and ethical approval', 'المقترح والموافقة الأخلاقية', 0, prep], ['Literature review', 'مراجعة الدراسات السابقة', 0, prep],
    ['Tool and programme preparation, pilot', 'تجهيز الأداة والبرنامج والدراسة التجريبية', 0, prep], ['Enrolment, randomization and baseline measurement', 'التسجيل والتوزيع العشوائي والقياس الأول', prep, a],
    ['Intervention', 'التدخل', a, mid0], [int && !fu ? 'Final measurement' : 'Follow-up and final measurement', int && !fu ? 'القياس النهائي' : 'المتابعة والقياس النهائي', fu || !int ? mid0 : end - 1, end],
    ['Data analysis', 'تحليل البيانات', end, Math.max(end + 1, M - 1)], ['Writing and submission', 'الكتابة والتسليم', M - 1, M],
  ] };
}
export const monthsOf = (d) => (d.design === 'trial' ? trialPlan(d).M : Math.min(12, Math.max(3, Math.floor(+writeSetup(d).months) || 6)));
// what does not fit in the student's time: { short: months needed } · { a1c: weeks there are }
export function timeWarn(d) {
  if (d.design !== 'trial') return {};
  const w = writeSetup(d), p = trialPlan(d), wk = p.int + p.fu;
  return { ...(p.int && p.need > (+w.months || 0) ? { short: p.need } : {}), ...(/hb\s*a1c|\ba1c\b|glycated|تراكمي/i.test([w.tr.prim, w.tr.sec, w.tr.times, d.title, d.titleEn].join(' ')) && wk < 12 ? { a1c: wk || '?' } : {}) };
}
export function timelineOf(d) {
  const w = writeSetup(d), trial = d.design === 'trial' ? trialPlan(d) : null, M = monthsOf(d);
  const ar = d.lang === 'ar';
  let cols = Array.from({ length: M }, (_, k) => (ar ? `ش${k + 1}` : `M${k + 1}`));
  const m = String(w.start || '').match(/^(\d{4})-(\d{2})$/);
  if (m) cols = cols.map((_, k) => new Date(+m[1], +m[2] - 1 + k, 1).toLocaleDateString(ar ? 'ar' : 'en-GB', { month: 'short', year: '2-digit' }));
  // over a year: two months to a column
  if (trial) {
    const by = M > 12 ? 2 : 1, C = Math.ceil(M / by);
    cols = Array.from({ length: C }, (_, k) => (by === 1 ? cols[k] : m ? cols[k * 2] : `${ar ? 'ش' : 'M'}${k * 2 + 1}–${Math.min(M, k * 2 + 2)}`));
    const rs = trial.rows.map(([en, a, f, t]) => [ar ? a : en, ...cols.map((_, k) => (k * by < Math.max(t, f + 0.1) - 0.01 && (k + 1) * by > f + 0.01 ? '■' : ''))]);
    return [`| ${ar ? 'النشاط' : 'Activity'} | ${cols.join(' | ')} |`, `|${' --- |'.repeat(C + 1)}`, ...rs.map((r) => `| ${r.join(' | ')} |`)].join('\n');
  }
  const rows = (d.design === 'review' ? PHASES.filter((x) => !/pilot/i.test(x[0])) : PHASES).map(([en, a, f0, f1]) => {
    const s = Math.floor(f0 * M), e = Math.max(s, Math.ceil(f1 * M) - 1);
    return [ar ? a : en, ...cols.map((_, k) => (k >= s && k <= e ? '■' : ''))];
  });
  return [`| ${ar ? 'النشاط' : 'Activity'} | ${cols.join(' | ')} |`, `|${' --- |'.repeat(M + 1)}`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
}

/* ---- the whole proposal as markdown, the [S#] made into numbered references in order of first citation ---- */
const H = {
  en: { intro: 'Introduction', problem: 'Research Problem', obj: 'Research Objectives', rev: 'Review of Previous Studies', meth: 'Methodology', design: 'Study Design', setting: 'Setting and Population', sample: 'Sample and Sampling', sampleR: 'Search Strategy and Eligibility', size: 'Sample Size', interv: 'The Intervention', control: 'Control Group', random: 'Randomization and Allocation Concealment', outcomes: 'Outcomes', schedule: 'Measurement Schedule', tests: 'Statistical Test for Each Objective', collect: 'Data Collection', analysis: 'Data Analysis', ethics: 'Ethical Considerations', time: 'Timeline', refs: 'References' },
  ar: { intro: 'المقدمة', problem: 'مشكلة البحث', obj: 'أهداف البحث', rev: 'الدراسات السابقة', meth: 'المنهجية', design: 'تصميم الدراسة', setting: 'مكان الدراسة ومجتمعها', sample: 'العينة وطريقة اختيارها', sampleR: 'استراتيجية البحث ومعايير الاختيار', size: 'حجم العينة', interv: 'وصف التدخل', control: 'المجموعة الضابطة', random: 'العشوائية وإخفاء التوزيع', outcomes: 'المقاييس الأساسية والثانوية', schedule: 'مواعيد القياس', tests: 'الاختبار الإحصائي لكل هدف', collect: 'جمع البيانات', analysis: 'تحليل البيانات', ethics: 'الاعتبارات الأخلاقية', time: 'الجدول الزمني', refs: 'المراجع' },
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
      ...(d.design === 'trial' ? ['interv', 'control', 'random', 'outcomes', 'schedule'].map((k) => part(k, trialPart(d, k, s[k]), '###')) : []),
      part('collect', d.design === 'trial' ? trialPart(d, 'collect', s.collect) : s.collect, '###'), part('analysis', s.analysis, '###'), d.design === 'trial' ? part('tests', testsOf(d), '###') : '', part('ethics', s.ethics, '###')].filter(Boolean).join('\n\n') : '',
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
export const coverOf = (d) => coverLines(writeSetup(d), d.lang === 'ar');
