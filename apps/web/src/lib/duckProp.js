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
      and checked against the abstracts there. A trial's plan is Quack's own ('plan', planOf), from the title and the
      ticked studies; the student is asked for nothing but the cover (owner, 2026-12-22).
   Every proposal gets a voice (owner: «كل بروبوزل ما يتشابه بستايل الكتابة مع التاني»): one choice in each of VOICE's
   lines, drawn once when it is made, so two students asking the same thing get different writing. */
import { freshDes } from '@/lib/duckDesigns';
import { lastInfo, coverLines } from '@/lib/duckPaper';
import { post } from '@/lib/duck';
import { currentAccount } from '@/lib/account';

export const MIN_STUDIES = 25;
export const LOW_STUDIES = 10;   // with fewer than 25 after every search he may write, warned; under this there is no review to write (owner, 2026-12-27)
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
  ['Where the logic needs a linking word: moreover, consequently, in contrast.', 'Where the logic needs a linking word: similarly, nevertheless.', 'Where the logic needs a linking word: furthermore, likewise, conversely.', 'Where the logic needs a linking word: in addition, accordingly, on the other hand.', 'Where the logic needs a linking word: by comparison, however.'],
  ['Within a theme, begin with what the studies agree on.', 'Within a theme, begin with where the studies part.', 'Within a theme, begin with the largest study.', 'Within a theme, go from the wider setting to the nearer one.'],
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

// a survey whose title is about visits by simulated patients is carried out by visits, not by a questionnaire
const simOf = (d) => d.design === 'survey' && /simulated|mystery|standardi[sz]ed patient|الوهمي|المحاك/i.test(`${d.title} ${d.titleEn || ''}`);
const spec = (p) => [
  `Problem area: ${p.topic}`,
  p.pop ? `Population: ${p.pop}` : '',
  p.place ? `Place: ${p.place}` : '',
  `Design: ${simOf(p) ? 'cross-sectional simulated-patient study (trained visitors make the same request at each site, visited once, and record what happens right after)' : DESIGN_EN[p.design] || DESIGN_EN.survey}`,
].filter(Boolean).join('\n');

// a title of the student's own that promises more than its design shows
export const overClaims = (d) => TELLS_ONLY.has(d.design) && CLAIMS.test(`${d.title} ${d.titleEn || ''}`);
// designs that show how things are, never what works, and the words that promise more
const TELLS_ONLY = new Set(['survey', 'retro', 'qual']);
const CLAIMS = /\b(?:roles?|effects? of|impact|effective\w*|efficacy|preventing|prevention of|reducing|improving)\b|(?<!\p{L})(?:دور|أثر|تأثير|فاعلية|فعالية|الحد من|الوقاية من|تحسين)(?!\p{L})/iu;
const YEARS = /\s*[,،:(-]?\s*(?:\b(?:in|during|for|from)|(?<!\p{L})(?:في|خلال|ل)?\s*(?:ال)?(?:عام(?:ي|ين)?|سنة|سنوات|فترة))?\s*20\d\d(?:\s*(?:[–-]|to|and|و|إلى)\s*20\d\d)?\)?/giu;
export const titleQ = (p) => [
  'A pharmacy student needs a research proposal. Suggest five titles.',
  spec(p),
  'The title must be unique: if it is typed into a search engine, no published study may have the same title. So make each one specific: the problem, the variables, the population, the place and the design.',
  TELLS_ONLY.has(p.design) ? 'This design describes and finds associations; it cannot show that something works. So no title says role, effect, impact, effectiveness, prevention or improvement: it names what the records or answers can show (prevalence, patterns, associated factors, knowledge, appropriateness).' : '',
  p.design === 'retro' ? 'No year in a title: the period of the records is set later.' : 'No year in a title.',
  p.design === 'survey' ? 'Five different ideas, one title each, in this order: how common the problem is; what people know and do about it (knowledge and behaviour); what really happens at the counter or the bedside, seen by simulated patients; the reasons for it; one specific medicine, group or condition inside the topic. Each is another study to carry out, not the same title in other words.'
    : 'Five different ideas, one title each: what is measured differs from one to the next (how common or how well, the factors behind it, another outcome, another group of people, one specific medicine or condition). Each is another study to carry out, not the same title in other words.',
  'People who buy or ask at a pharmacy are customers or clients, never patrons.',
  p.lang === 'ar' ? 'Give each title in Arabic in "t" and in English in "en".' : 'Give each title in English in both "t" and "en".',
  'Also give "keys": 3 or 4 short English search queries for PubMed (2–5 words each, the core concepts, no quotes, no AND/OR), from the broad topic to the specific one, to find previous studies.',
  'Each title has its own "q": the main research question of that very title, in one sentence, in English and in Arabic: about the same people, thing measured and place as the title. And "rq": the same for the first title.',
  'And "core": the topic as 3 groups of lower-case English word stems, to tell a related study from an unrelated one: first the main disease or drug, then the thing studied, then the intervention or measure, each with its synonyms. Example for storing insulin: [["type 2 diabet","type 1 diabet","diabetes mellitus","insulin"],["storage","storing","refrigerat"],["education","counsel","knowledge","practice"]].',
  'And "wide": 6 more PubMed queries for when the first ones find too little: first the same problem under its other names, then the same problem in its setting, then the neighbouring problems. Example for storing insulin: "insulin storage", "medication storage at home", "pharmacist education diabetes", "HbA1c randomized trial education".',
  'And "asp": lower-case English word stems that tell a study of this very problem from one that only shares its medicines, each with its synonyms and spellings: "problem" (what is wrong or asked, never the ordinary act alone: "above recommended temperature", "improper storage"; not "storage" of anything, not the name of the medicine), "setting" (where: "community pharmac", "primary care"), "people" (who, when they are a special group: "older adult", "university student").',
  'And "same": 2 to 6 groups of lower-case English names that papers use for one and the same thing of this topic, each group 2 to 8 names of one to four words: its problem under every name it has in titles, its opposite too when both measure it, the medicines\' class, the people, the setting. Never two different things in one group.',
  p.place ? 'And "area": the place in English word stems, for finding studies done near it: "place" (its own names), "country" (its country, the people\'s adjective, its other parts), "region" (ten or more neighbouring and similar countries, and the names of the region itself: "arab", "middle east"), "ar" (the place, then its country, in Arabic).' : '',
  'JSON only, exactly:',
  `{"titles":[{"t":"…","en":"…","q":{"en":"…","ar":"…"}}],"keys":["…"],"wide":["…"],"core":[["…"],["…"],["…"]],"asp":{"problem":["…"],"setting":["…"],"people":["…"]},"same":[["…","…"]],${p.place ? '"area":{"place":["…"],"country":["…"],"region":["…"],"ar":["…","…"]},' : ''}"rq":{"en":"…","ar":"…"}}`,
].filter(Boolean).join('\n');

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
// the title in the file's own language: an English proposal went out with its title in Arabic (tools trial, 2026-12-31): the model gave the titles in both,
// or he chose the title and then changed the language
const AR = /[\u0600-\u06FF]/;
export const titleIn = (d) => (d.lang !== 'ar' && AR.test(d.title || '') && d.titleEn && !AR.test(d.titleEn) ? d.titleEn : d.title);
export function titlesOf(j, d = {}) {
  if (!j || !Array.isArray(j.titles)) return null;
  const plain = (x) => x.replace(/\b(p)atron(s?)\b/gi, (_, c, e) => (c === 'P' ? 'Customer' : 'customer') + e);
  let titles = j.titles.map((x) => (typeof x === 'string' ? { t: str(x, 300), en: str(x, 300) } : { t: str(x && x.t, 300), en: str(x && (x.en || x.t), 300), ...(x && x.q && typeof x.q === 'object' && x.q.en ? { q: { en: str(x.q.en, 400), ar: str(x.q.ar, 400) } } : {}) }))
    .filter((x) => x.t && x.en).map((x) => (d.lang === 'en' && AR.test(x.t) && !AR.test(x.en) ? { ...x, t: x.en } : x)).map((x) => ({ ...x, t: plain(x.t), en: plain(x.en) })).map((x) => (d.design !== 'retro' && /20\d\d/.test(`${d.topic || ''} ${d.place || ''}`) ? x : { ...x, t: x.t.replace(YEARS, ''), en: x.en.replace(YEARS, '') })).slice(0, 6);
  // the same title in other words is not another choice: what is left of each beside the words all of them have
  const own = titles.map((x) => new Set((x.en.toLowerCase().match(/[a-z][a-z-]{3,}/g) || []).map((w) => w.slice(0, 7)))), shared = titles.length > 2 ? new Set([...own[0]].filter((w) => own.every((o) => o.has(w)))) : new Set();
  const twin = (k) => own.slice(0, k).some((o, i) => { if (i === k) return false; const x = [...own[k]].filter((w) => !shared.has(w)), y = [...o].filter((w) => !shared.has(w)); return x.filter((w) => y.includes(w)).length >= 0.75 * Math.max(1, Math.min(x.length, y.length)); });
  const apart = titles.filter((_, k) => !twin(k));
  if (apart.length > 1) titles = apart;
  // a title that promises what the design cannot show goes, when others stand
  const fit = TELLS_ONLY.has(d.design) ? titles.filter((x) => !CLAIMS.test(x.t) && !CLAIMS.test(x.en)) : titles;
  if (fit.length > 1) titles = fit;
  if (!titles.length) return null;
  const list = (x, n) => (Array.isArray(x) ? x : []).map((y) => str(y, 120)).filter(Boolean).slice(0, n);
  const q = j.rq && typeof j.rq === 'object' ? j.rq : null;
  const each = (o, ks) => Object.fromEntries(ks.map((k) => [k, list((o || {})[k], 14)]));
  return { titles, asp: each(j.asp, ['problem', 'setting', 'people']), area: each(j.area, ['place', 'country', 'region', 'ar']), same: (Array.isArray(j.same) ? j.same : []).map((g) => list(g, 8)).filter((g) => g.length > 1).slice(0, 6), keys: list(j.keys, 4), wide: list(j.wide, 8), core: (Array.isArray(j.core) ? j.core : []).map((g) => list(g, 10)).filter((g) => g.length).slice(0, 4), rq: q ? '' : str(j.rq, 400), rqs: q ? { en: str(q.en, 400), ar: str(q.ar, 400) } : null };
}
// the question in the proposal's language, whatever language it was in before
// the chosen title's own question: one on what clients ask for at the pharmacy got objectives on how many students take antibiotics, the question of
// another title (owner's trial, 2026-12-30). A title he wrote himself is its own question
const qOf = (d, k) => { const x = (d.titles || []).find((y) => y.t === d.title); return x && x.own ? '' : (x && x.q && (x.q[k] || x.q.en)) || (d.rqs && d.rqs[k]) || d.rq || ''; };
export const rqOf = (d) => { const q = qOf(d, d.lang === 'ar' ? 'ar' : 'en'); return d.design === 'retro' ? q.replace(YEARS, '') : q; };

/* ---- the worker's database doors (only for a signed-in student) ---- */
const tok = () => (currentAccount() || {}).token;
export const signedIn = () => !!tok();
export const checkTitles = (titles) => post('/duck/pcheck', { titles, token: tok() });
// what a study is graded against
const about = (d) => ({ topic: d.topic, title: d.titleEn || d.title, rq: qOf(d, 'en'), pop: d.pop, place: d.place, design: d.design, core: d.core, asp: d.asp, area: d.area, same: d.same });
export const findStudies = (d, keys, page) => post('/duck/pfind', { keys, page, about: about(d), token: tok() });
export const getStudy = (d, ref) => post('/duck/pget', { ref, about: about(d), token: tok() });
// 2 direct · 1 near · 0.5 weak (listed, for the student to tick) · 0 far; one saved before the grades counts as near
export const gradeOf = (s) => (s.g ?? 1);
export const byGrade = (l) => l.map((s, k) => [s, k]).sort((a, b) => gradeOf(b[0]) - gradeOf(a[0]) || (b[0].pl > 1) - (a[0].pl > 1) || a[1] - b[1]).map((x) => x[0]);
export const picksOk = (d) => d.pick.filter((k) => { const s = d.found.find((x) => x.k === k); return s && gradeOf(s) > 0; }).length;
// what a search brought: the far ones are thrown away (only their keys stay, to count each once), and the best of the rest are
// ticked until there are enough. One the student took off is not ticked again.
export function sortFound(d, list) {
  const have = new Set(d.found.map((s) => s.k)), fresh = list.filter((s, i) => !have.has(s.k) && list.findIndex((x) => x.k === s.k) === i);
  const found = byGrade([...d.found, ...fresh].filter((s) => gradeOf(s) > 0));
  const kept = d.pick.filter((k) => found.some((s) => s.k === k)), can = byGrade(kept.length ? fresh : found).filter((s) => gradeOf(s) >= 1 && !kept.includes(s.k));
  return { found, pick: [...kept, ...can.slice(0, Math.max(0, MIN_STUDIES - kept.length)).map((s) => s.k)], out: Array.from(new Set([...(d.out || []), ...[...d.found, ...fresh].filter((s) => gradeOf(s) === 0).map((s) => s.k)])) };
}
// more searches, 4 to a request: first the problem in the place itself, its country and its neighbours, then its other names
export function wideOf(d) {
  const a = d.area || {}, key = (d.keys || [])[0], near = [...(a.place || []).slice(0, 1), ...(a.country || []).slice(0, 1), ...(a.region || []).slice(0, 1), ...(a.region || []).slice(-1)];
  const here = key ? Array.from(new Set(near)).map((x) => `${key} ${/^palestin$/i.test(x) ? 'Palestine' : x}`) : [], all = wider(d);
  return [here, all.slice(0, 4), all.slice(4, 8)].filter((x) => x.length);
}
function wider(d) {
  const c = d.core || [], w0 = (g) => g && g[0];
  const l = (d.wide && d.wide.length ? d.wide : [[w0(c[1]), w0(c[0])], [w0(c[2]), w0(c[0])], [w0(c[1]), w0(c[2])], ...(d.keys || []).map((k) => k.split(' ').slice(0, 2))].map((x) => x.filter(Boolean).join(' '))).filter((x) => x && !(d.keys || []).includes(x));
  return l;
}
export const scholarUrl = (t) => `https://scholar.google.com/scholar?q=${encodeURIComponent('"' + t + '"')}`;
export const googleUrl = (t) => `https://www.google.com/search?q=${encodeURIComponent('"' + t + '"')}`;
export const studyUrl = (s) => (s.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${s.pmid}/` : s.doi ? `https://doi.org/${s.doi}` : '');

// a study as a Vancouver reference, from its own data (nothing written by the AI)
export function vancouver(s) {
  const au = (s.au || []).slice(0, 6).join(', ') + ((s.au || []).length > 6 ? ', et al' : '');
  const where = [s.y, s.v ? `;${s.v}` : '', s.i ? `(${s.i})` : '', s.pg ? `:${s.pg}` : ''].join('');
  return [au ? au + '.' : '', `${s.t.replace(/<\/?[a-z]+>/gi, '')}.`, s.j ? `${s.j}.` : '', where ? `${where}.` : '', s.doi ? `doi:${s.doi}` : ''].filter(Boolean).join(' ');
}
// a short line under a study's title
export const byline = (s) => [(s.au || []).length ? s.au[0] + ((s.au || []).length > 1 ? ' et al.' : '') : '', s.j, s.y || ''].filter(Boolean).join(' · ');

/* ======================= stage two: the writing ======================= */
const typed = (d) => Object.fromEntries(Object.entries((d.w || {}).tr || {}).filter(([, v]) => String(v ?? '').trim()));
// the student's choices for the writing: names for the cover, the timeline and the sample size
export function writeSetup(d) {
  return { who: '', sup: '', uni: '', start: '', months: 6, num: '', look: 'pro', ss: { N: '', p: 50, e: 5, c: 95, nr: 10 }, ...d.w,
    // a trial's plan is Quack's (secs.plan); what a student typed when there was a form still comes first
    tt: { kind: 'mean', a: 0.05, pw: 80, sd: '', dl: '', p1: '', p2: '', dr: '', src: '', ...((d.w || {}).tt || {}) },
    tr: { ...Object.fromEntries(Object.entries((d.secs || {}).plan || {}).map(([k, x]) => [k, x.v])), ...typed(d) } };
}
export const HOLD = { en: '[to be set by the researcher]', ar: '[يحدده الباحث]' };
const hold = (d) => HOLD[d.lang === 'ar' ? 'ar' : 'en'];
// a trial's plan: [key, the section it opens, its name in the file]
export const TRIAL = [
  ['content', 'interv', 'Content', 'المحتوى'], ['sess', 'interv', 'Sessions', 'الجلسات'], ['weeks', 'interv', 'Duration (weeks)', 'المدة (أسابيع)'], ['by', 'interv', 'Provided by', 'مقدّم التدخل'],
  ['ctrl', 'control', 'Control group receives', 'ما تتلقاه المجموعة الضابطة'], ['rand', 'random', 'Randomization method', 'طريقة العشوائية'], ['conc', 'random', 'Allocation concealment', 'إخفاء التوزيع'],
  ['prim', 'outcomes', 'Primary outcome', 'المقياس الأساسي'], ['sec', 'outcomes', 'Secondary outcomes', 'المقاييس الثانوية'],
  ['times', 'schedule', 'Measurement times', 'مواعيد القياس'], ['fu', 'schedule', 'Follow-up after the intervention (weeks)', 'المتابعة بعد التدخل (أسابيع)'], ['tool', 'collect', 'Measurement tool', 'أداة القياس'],
];
// what the student has not said himself: Quack plans it
export const trialGaps = (d) => (d.design === 'trial' ? TRIAL.filter(([k]) => !typed(d)[k]).map((x) => x[0]) : []);
const lng = (d) => (d.lang === 'ar'
  ? 'Write in formal Modern Standard Arabic (فصحى), never dialect. Only drug and substance names, abbreviations, and the names of tools, places and organizations with no usual Arabic name stay in English; everything else is Arabic: study designs, populations, linking words, whole phrases from the abstracts.'
  : 'Write in formal academic English.');
const studies = (d) => d.pick.map((k) => d.found.find((s) => s.k === k)).filter(Boolean);
const noInvent = 'Cite a study only as [S#] (its number below), right after the claim it supports. Never invent a study, an author, a number or a finding: every fact about a study comes from its abstract below, with its drugs and substances named as the abstract names them. Name a study by its first author as given below ("Smith et al. [S4] found") or say its finding with no name; never "the authors of [S4]", never "S4 reports" or "[S4] found", never "we". The reader does not see how you were given the studies: never mention abstracts, nor "the five studies" of a part. This proposal is a plan: say what the study will do, not that it was done. Every measurement is in digits with % (89.4%, p < 0.01), never in words. Those who buy at a pharmacy are customers or clients, never patrons. Every sentence is whole: a subject, a verb and what is said of it. No markdown headings; plain paragraphs (and a numbered list only where asked).';
const head = (d) => [
  `Proposal title: ${d.titleEn || d.title}`,
  rqOf(d) ? `Research question (put it in the proposal's language if it is not): ${rqOf(d)}` : '',
  spec(d),
  placeLine(d),
  `Writing voice (habits of style, never words to copy; vary them, and any style rule you were given comes first): ${voiceSay(d.voice, d.lang === 'ar')}`,
  lng(d),
].filter(Boolean).join('\n');
const cut = (s, n) => (String(s).length > n ? String(s).slice(0, n).replace(/\s+\S*$/, '') + '…' : String(s));
// an abstract too long for its place loses its middle, never its result: from «Results:» on when it says so, else its end, in whole
// sentences. Cut inside one, «…modification (58.3%)» was left as «… (58.3%)», without the 76.4% before it, and told as the prevalence
// in four proposals (2026-12-26)
const mid = (ab, n) => {
  const s = String(ab || ''), most = Math.floor(n * 0.65); if (s.length <= n) return s;
  const at = s.search(/\b(?:results?|findings)\s*:/i), end = s.slice(-most);
  const r = at > 0 ? (s.slice(at).length <= most ? s.slice(at) : (s.slice(at, at + most).match(/^[\s\S]*[.!?](?=\s)/) || [cut(s.slice(at), most)])[0]) : end.replace(/^[\s\S]*?[.!?]\s+(?=[A-Z])/, '');
  return `${cut(at > 0 ? s.slice(0, at) : s, n - r.length - 2)} ${r}`;
};
const sur = (a) => String(a || '').replace(/\s+[A-Z][A-Z-]{0,3}$/, '');
const who = (s) => { const a = (s && s.au) || []; return !a.length ? '' : a.length > 2 ? `${sur(a[0])} et al.` : a.map(sur).join(' and '); };
const line = (s, n, len) => `[S${n}] ${s.t} (${[who(s), s.y || 'n.d.'].filter(Boolean).join(', ')}). ${mid(s.ab, len)}`;
// «The authors of [S3]» by their name, and a paragraph that opens with a step from the one before begins at its point
const VERB = /^(?:(?:also|then|further|additionally) )?(?:[a-z]{3,}(?:ed|s)|found|did)\b|^و?(?:كان|وجد|أفاد|قاس|راجع|شمل|أجر|درس|أبلغ|تابع|قارن|حلل|استخدم|استعمل|فحص|قدر|قيم|أظهر|بين|أشار|ذكر|حدد|رصد|سجل|ربط|صنف|حقق|أكد)(?:ت|ا|وا|تا|ى)?(?=\s)/u;
// an Arabic part with English left in it (whole definitions, «whereas older age»): it is asked for once more
const inEnglish = (t) => { const s = String(t || '').replace(/\([^)]*\)|\[[^\]]*\]|"[^"]*"/g, ' '); return /(?<![\w-])(?:whereas|needed|need|which|were|was|(?:and|the|of|with|than|to) [a-z]{3,}|[a-z]{3,} (?:and|the|of|with|than|to))(?![\w-])/.test(s) || (s.match(/[A-Za-z]/g) || []).length > (s.match(/[\u0621-\u064A]/g) || []).length * 1.5; };
const leftEnglish = (o) => Object.entries(o).some(([k, v]) => (typeof v === 'string' ? inEnglish(v) : ['defs', 'ask'].includes(k) && Array.isArray(v) && v.some((x) => inEnglish(x.d || x.q))));
function named(md, d) {
  const all = studies(d);
  const by = (n) => (who(all[n - 1]) ? `${who(all[n - 1])} [S${n}]` : `[S${n}]`);
  // «…بسبب قلة الالتزام. [S1] في غزة…»: a citation written after its sentence's point goes back into it, or the next sentence was given
  // that author (2026-12-23). Not when that sentence has its own, or a verb follows: there it is the subject of the next one
  const back = (l) => l.replace(/([^.؟!\n]*(?:\d\.\d[^.؟!\n]*)*)(?<!\bal)([.؟!])[ \t]+((?:\[S\d+(?:\s*,\s*S\d+)*\][ \t]*)+)(?=$|[^\s.])/gmu, (m, s, p, c, at, z) => (/\[S\d/.test(s) || !s.trim() || VERB.test(z.slice(at + m.length)) ? m : `${s} ${c.trim()}${p} `)).replace(/[ \t]+$/gm, '');
  return back(String(md))
    // a bare «S15», and a sentence whose subject is a number in brackets («[S19] reviewed 71 studies»)
    .replace(/\(\s*\[?S(\d{1,2})\]?\s*\)/g, '[S$1]')
    .replace(/(?<![[\p{L}\d])S(\d{1,2})(?![\]\p{L}\d]|[^[\]\n]*\])/gu, (m, n) => (all[n - 1] ? by(n) : m))
    .replace(/(^|(?<!\bal)[.!?;:]\s+|(?:,|\b(?:and|while|whereas|but))\s+)\[S(\d+)\](?=\s+(?:also |then |further |additionally )?[a-z]{3,}(?:ed|s|found|did)\b)/gmu, (m, b, n) => (all[n - 1] ? b + by(n) : m))
    // in Arabic the verb has no one form: a number that opens its sentence, or follows a conjunction, is its subject
    .replace(/(^|(?<!\bal)[.؟!؛:]\s+|(?:بينما|لكن|أما|حين|أن|ثم)\s+|(?<=\s)و)\[S(\d+)\](?=\s+(?!و)[\u0621-\u064A])/gmu, (m, b, n) => (all[n - 1] ? `${b}${b === 'و' ? ' ' : ''}${by(n)}` : m))
    // the same study after every few words of one sentence: once, at its last place
    .split('\n').map((l) => l.split(/(?<=(?<!\bal)[.؟!])\s+(?=\S)/).map((s) => s.replace(/ ?\[S(\d+)\](?=[^\n[]*\[S\1\])/g, (m, n, at) => (who(all[n - 1]) && s.slice(0, at).endsWith(who(all[n - 1])) ? m : ''))).join(' ')).join('\n')
    // the reader of a proposal sees studies, not their abstracts
    .replace(/\b(these|the|their|those|available) abstracts\b/gi, '$1 studies')
    .replace(/(^|[^\p{L}])(?:(?:the )?(?:authors?|researchers?|investigators?)(?: (?:of|in|from|behind))?(?: (?:the )?study)?|(?:مؤلفو|باحثو|الباحثون في|القائمون على)(?: ال?دراسة)?)\s*(\[\s*S(\d+)\s*\])/giu, (m, b, c, n) => (who(all[n - 1]) ? `${b}${who(all[n - 1])} ${c}` : m))
    .split('\n').map((l) => l.replace(/^(?:in the same (?:way|vein)|similarly|likewise|(?:moving|turning) (?:on |now )*to [^,.]{3,60}),\s*(\p{L})/iu, (_, c) => c.toUpperCase())).join('\n');
}

// the ticked studies done in the same place or its country, for the parts that name the gap (owner, 2026-12-23: «data from Gaza remain
// absent» under a study of 422 people in Gaza). The worker reads the line back (localsIn in duckPropCheck.js)
const localsOf = (d, pl = 3) => studies(d).map((s, k) => [s, k + 1]).filter(([s]) => s.pl === pl).sort((a, b) => gradeOf(b[0]) - gradeOf(a[0])).slice(0, 5);
// the place itself (pl 3) and the rest of its country (pl 2) are two lines: Hebron was written as Gaza (owner, 2026-12-23)
const placeName = (d) => d.place || (d.area && d.area.place[0]) || '';
const landOf = (d) => ((d.area && d.area.country[0]) || 'the same country').replace(/(?<=^|\s)\p{L}/gu, (c, at) => (d.area && d.area.country[0] ? c.toUpperCase() : c));
const localLine = (d) => {
  const n = (l) => l.map(([, k]) => `[S${k}]`).join(', '), here = localsOf(d), near = localsOf(d, 2), at = placeName(d) || 'the same place';
  return [here.length ? `Already studied in ${at}: ${n(here)}` : '', near.length ? `Studied elsewhere in ${landOf(d)}, not in ${at}: ${n(near)}\nEach of these is told with its own real place, as its abstract gives it, and never as a study of ${at}.` : ''].filter(Boolean).join('\n');
};
// the place and its country by all their names, which the worker reads back (placeIn in duckPropCheck.js)
const placeLine = (d) => {
  const a = d.area || {}, at = placeName(d); if (!at) return '';
  const l = (x) => Array.from(new Set(x.filter(Boolean))).join(', '), c = l([...(a.country || []).slice(0, 4), (a.ar || [])[1]]);
  return `Place names: ${l([...(a.place || []), (a.ar || [])[0], at.split(/[,،]/)[0].trim()])}${c ? `; country: ${c}` : ''}\nA study is told of ${at.split(/[,،]/)[0].trim()} or its country only when its own abstract says it was done there; any other is told with its own country, or with no place when its abstract gives none.`;
};
// the gap never blames earlier studies for what this one does itself
const GAPS = {
  survey: ['asks people with a questionnaire', 'relied on what people report, or lacked objective or observed data', 'did not ask, whom, or where'],
  sim: ['sends trained visitors to each site once', 'used simulated patients or single visits, or watched and did not ask', 'did not request, at which sites, or what they left unrecorded'],
  retro: ['reads existing records', 'were retrospective or relied on records', 'did not count, in whom, or where'],
  qual: ['interviews a small number of people', 'were qualitative, had small samples or cannot be generalized', 'did not ask about, whom, or where'],
  trial: ['is a controlled trial', 'were trials, or took place under controlled conditions', 'did not try, in whom, for how long, or which outcome they left unmeasured'],
  lab: ['works in the laboratory', 'were done in vitro or in the laboratory', 'did not test: which substance, organism, concentration or condition'],
  review: ['reads published studies', 'relied on published studies or on what their authors reported', 'did not cover: which years, languages, people, places or outcomes'],
};
const gapRule = (d) => { const g = GAPS[simOf(d) ? 'sim' : d.design]; return g ? `This study itself ${g[0]}, so its gap is never that earlier studies ${g[1]}: it is what they ${g[2]}.` : ''; };
const LOCAL_RULE = 'So the gap is never that studies or data from there are absent, lacking or missing: say what those studies measured, and exactly what they leave open that this title answers (another act, another setting, other people, another time).';

// the requests, in order: the front (introduction, problem, objectives), the review in batches, a trial's plan, the methodology
export const REV_N = 5;
// two parts of the review are written at once, so each is told how to open
const OPENS = ['', 'with the main figure one of these studies found', 'with the people or the setting these studies share', 'with a point on which these studies differ', 'with a method these studies share', 'with what one of these studies could not answer'];
/* the review goes by themes (owner, 2026-12-23: «قائمة ملخصات»): the first part groups the studies, as many themes as there are parts to
   write; code keeps every study in one theme. → [{ t, k: study keys }] */
function themesOf(j, d) {
  const all = studies(d), K = Math.ceil(all.length / REV_N), had = new Set();
  const l = (Array.isArray(j.themes) ? j.themes : []).map((x) => ({ t: str(x && x.t, 90).replace(/[.:\s]+$/, ''), s: (Array.isArray(x && x.s) ? x.s : []).map((y) => +String(y).replace(/^S/i, '')).filter((y) => all[y - 1] && !had.has(y) && had.add(y)) })).filter((x) => x.t && x.s.length);
  if (!l.length) return null;
  const big = () => l.reduce((a, x) => (x.s.length > a.s.length ? x : a)), small = () => l.reduce((a, x) => (x.s.length < a.s.length ? x : a));
  all.forEach((_, i) => { if (!had.has(i + 1)) small().s.push(i + 1); });
  const split = () => { const b = big(); l.splice(l.indexOf(b) + 1, 0, { t: b.t, s: b.s.splice(Math.ceil(b.s.length / 2)) }); };
  const join = () => { const a = small(); l.splice(l.indexOf(a), 1); const b = small(); if (b.t !== a.t) b.t = `${b.t}${/[ء-ي]/.test(a.t) ? '؛' : ';'} ${a.t}`; b.s.push(...a.s); };
  while (l.length > K) join();
  while (l.length < K) split();
  for (let k = 0; k < 3 && K > 2 && big().s.length > 2 * REV_N; k++) { join(); split(); }
  return l.map((x) => ({ t: x.t, k: x.s.map((y) => all[y - 1].k) }));
}
const partsOf = (d) => {
  const all = studies(d), t = (d.secs || {}).themes;
  if (t && t.flatMap((x) => x.k).sort().join() === all.map((s) => s.k).sort().join()) return t.map((x) => ({ t: x.t, l: x.k.map((k) => all.find((s) => s.k === k)) }));
  return Array.from({ length: Math.ceil(all.length / REV_N) }, (_, b) => ({ t: '', l: all.slice(b * REV_N, b * REV_N + REV_N) }));
};
// the jobs in the order they depend on each other; those in one list may run together
export const stagesOf = (jobs) => jobs.reduce((a, j) => { const l = a[a.length - 1]; if (l && /^rev/.test(j) && /^rev/.test(l[0])) l.push(j); else a.push([j]); return a; }, []);
export function jobsOf(d) {
  const rev = partsOf(d).map((_, b) => 'rev' + b);
  return ['front', ...rev, ...(trialGaps(d).length ? ['plan'] : []), 'meth'];
}
export const writeCost = (d) => jobsOf(d).length;

export function jobQ(d, job, again = 0) {
  const all = studies(d);
  const tail = again ? `\n(Version ${again + 1}: write it afresh, differently from before.)` : '';
  if (job === 'front') {
    const near = [...localsOf(d), ...localsOf(d, 2)].map((x) => x[0]).slice(0, 6), some = [...near, ...all.filter((s) => !near.includes(s))].slice(0, 10);
    return [
      head(d),
      'Write the first parts of the proposal.',
      noInvent,
      localLine(d) ? `${localLine(d)}\n${LOCAL_RULE} The introduction tells what each of them found, and the problem says what each leaves open.` : '',
      gapRule(d),
      'Previous studies:', some.map((s, k) => line(s, all.indexOf(s) + 1, 1000)).join('\n'),
      all.length > some.length ? `The other chosen studies, by title (for "themes" only; do not cite them in the text):\n${all.filter((s) => !some.includes(s)).map((s) => line({ ...s, ab: '' }, all.indexOf(s) + 1, 0)).join('\n')}` : '',
      recPeriod(d) ? `The records reviewed are those ${recPeriod(d)}. Wherever a year or a period of this study is named, it is exactly this one.` : '',
      `"intro": the introduction, 4–5 paragraphs, from the wide to the near: the problem and its size in the world; then in the region${d.place ? ` around ${d.place}; then in ${d.place} itself` : ' the title is about'}, with what the studies from there found; then why it matters for pharmacy and what this study adds.`,
      '"problem": the research problem, 2 paragraphs: the gap these studies leave for this title\'s own population, never a gap one of them names for its own city or country, its consequences, ending with the research question.',
      `"obj": one line "${d.lang === 'ar' ? 'الهدف العام: …' : 'General objective: …'}", then 3 to 5 specific objectives as a numbered list ("${d.lang === 'ar' ? '1. تقييم …' : '1. To assess …'}"), each on its own line, in the proposal's language, measurable, matching the design and answerable by an outcome (carrying out the programme is not an objective: none may begin with implement, develop, design, provide or apply). Each measures something no other one does: the factors, characteristics or determinants of the outcome are one objective, never two in other words; another one is for what the title still leaves open (the reasons, what is asked for most, knowledge, how it is done). Together they measure everything the title names, in its own words (overuse is not use). ${TELLS_ONLY.has(d.design) ? 'When the title speaks of a role, an effect or a prevention, one objective compares the outcome between those who had that thing in the records or answers and those who did not, as an association, never as a cause. Say prevalence, not incidence.' : ''}`,
      '"signif": the significance of the study, one short paragraph with no citation: who can use its results and for what decision.',
      `"themes": the review of previous studies as exactly ${Math.ceil(all.length / REV_N)} themes, in the order a reader needs them, each with 3 to 8 of the studies by number, every study in one theme only. A theme is a question the studies answer together (how common it is in the region, how common elsewhere, factors of the pharmacy, factors of the customer, how it was measured), named in a few words in the proposal's language, never a study or a year.`,
      'JSON only: {"intro":"…","problem":"…","obj":"…","signif":"…","themes":[{"t":"…","s":[1,4,7]}]}' + tail,
    ].filter(Boolean).join('\n\n');
  }
  if (job.startsWith('rev')) {
    const b = +job.slice(3), P = partsOf(d), K = P.length, part = P[b].l;
    const prev = d.secs && d.secs['rev' + (b - 1)];
    return [
      head(d),
      `Write part ${b + 1} of ${K} of the review of previous studies${P[b].t ? `, on this theme: ${P[b].t}` : ''}. It covers exactly these ${part.length} studies, every one of them, each cited [S#].`,
      noInvent,
      'For each study say what it did (design, sample, place when the abstract says) and what it found: the result itself, with its main number when the abstract gives one, never only its aim or its method. When an abstract gives no result, say only what the study did; never write that a study "did not report" something. Write numbers as plain text, never LaTeX or $ signs. Compare the studies: each paragraph makes one point that two or more of them speak to (how far their figures range and what explains it, which factor returns, where they disagree, what one measured and another did not), never one study after another. No paragraph opens with a step from the one before ("In the same way", "Moving to", "Another study"). Note limits or gaps. Name a design as the study\'s own title does. Write an abbreviation out at its first use, or leave it out.',
      b === 0 ? 'Start with one sentence that opens the review.' : `${prev ? `The review so far ends with: «${cut(String(prev).slice(-300), 300)}». Continue from there without repeating.` : 'This part follows others: no general opening on the topic.'} Open it ${OPENS[1 + ((b - 1) % (OPENS.length - 1))]}.`,
      b === K - 1 ? ['End with a short paragraph on the gap that this proposal fills.', gapRule(d), localLine(d) && `${localLine(d)}\n${LOCAL_RULE}\n${[...localsOf(d), ...localsOf(d, 2)].filter(([s]) => !part.includes(s)).slice(0, 3).map(([s, n]) => line(s, n, 800)).join('\n')}`].filter(Boolean).join('\n') : ['Do not conclude the review yet, and do not say what is missing about the title\'s own place or that none of these studies was done there: the last part says it once.', localLine(d)].filter(Boolean).join('\n'),
      'Studies:', part.map((s) => line(s, all.indexOf(s) + 1, Math.min(2000, Math.floor(12000 / part.length)))).join('\n'),
      'Also extract from each abstract "ex": its design, sample (size and who), data collection tool and place; write "" for what the abstract does not say.',
      'JSON only: {"md":"…","ex":[{"s":1,"design":"…","sample":"…","tool":"…","place":"…"}]}' + tail,
    ].join('\n\n');
  }
  if (job === 'plan') return planQ(d) + tail;
  // the methodology, based on the studies read
  const w = writeSetup(d), ss = sampleOf(d), trial = d.design === 'trial';
  const ex = all.map((s, k) => { const x = (d.ex || {})[s.k]; return x ? `[S${k + 1}] ${[x.design, x.sample, x.tool, x.place].filter(Boolean).join('; ')}` : ''; }).filter(Boolean);
  return [
    head(d),
    objs(d).length ? `Specific objectives:\n${objs(d).map((x, k) => `${k + 1}. ${x}`).join('\n')}` : '',
    'Write the methodology of the proposal, based on the previous studies: justify each choice by the studies that used the same approach ([S#]).',
    noInvent,
    'What the previous studies did:', ex.join('\n') || '(not extracted)',
    recPeriod(d) ? `The records reviewed are those ${recPeriod(d)}: name exactly this period and no other year.` : '',
    ss ? 'The sample size is computed and printed under its own heading: write no sample size and no number of participants, records or repeats.' : 'Every study that meets the criteria is included: say so, with the PRISMA flow diagram, and give no number of studies.',
    `Study duration: ${monthsOf(d)} months.`,
    trial ? `Decided:\n${TRIAL.filter(([k]) => said(w, k)).map(([k, , n]) => `- ${k} (${n}): ${planned(d, k)}`).join('\n') || '(nothing yet)'}\nNot decided (never choose or suggest a value for these; they are printed as ${hold(d)}): ${TRIAL.filter(([k]) => !said(w, k)).map((x) => x[2]).join('; ') || 'none'}.` : '',
    '"design": the study design and why it fits the objectives.',
    `"setting": the kind of place, concretely (the medical records department of a general hospital, community pharmacies, a university's teaching laboratory), ${d.place ? `in ${d.place}` : 'with no made-up name of a city or an institution'}, and the study population. Never "a clinical setting" alone.`,
    d.design === 'review' ? '"sample": the search strategy (databases, search terms, years) and the eligibility criteria.'
      : '"sample": the sampling technique (systematic random sampling when there is a list to draw from, as with records) and the inclusion and exclusion criteria. When an objective is the prevalence of something, those without it must be able to enter too: never make it an inclusion criterion.',
    ...(trial ? ['The next five open with these decisions as a printed list, so never write its items again (a sentence that repeats one is deleted): 2–3 sentences each on why these choices fit this title and what the cited studies found with something close, with no session number, duration, method or time that is not decided above.',
      '"interv": the intervention.', '"control": the control group.', '"random": randomization and allocation concealment.', '"outcomes": the primary and the secondary outcomes.', '"schedule": when the outcomes are measured.',
      Object.keys(typed(d)).length ? `"said": these decided items by key (${Object.keys(typed(d)).join(', ')}), in the proposal's language and formal words, the same meaning and numbers.` : '',
    ] : []),
    ...(DEFS.has(d.design) ? [`"defs": 2 to 5 operational definitions, first the main thing the title is about, then every other variable the objectives count (each a thing this title, its objectives or its variables name; a term of neither is left out): "t" the variable, "d" one sentence that lets two people reading the same ${d.design === 'retro' ? 'record' : 'answer'} decide the same way. A figure (days, doses, times a week) only when a sentence below gives it, with "s" its study's number; otherwise define it without a figure, by a published criterion by its name or by the maximum in the medicine's approved label (for example: a recorded daily dose above the label's maximum, or two products with the same active ingredient at the same time). Each is decided from what this study itself collects${d.design === 'survey' ? ' (the answers to its questions: never a share of days covered, a refill record or a test it does not do)' : ''}.\nSentences of the studies that may hold a definition:\n${defLines(d) || '(none)'}`] : []),
    ...(TESTED.has(d.design) ? [`"tests": exactly ${objs(d).length || 'as many'} entries, one for each specific objective by its number: "v" the outcome variable, "t" what answers it, by name${trial ? ', in two parallel groups, with its alternative when the assumptions fail (two groups: never a test for three or more)' : ': frequency and percentage with a 95% confidence interval for a prevalence; Chi-square (or Fisher\'s exact) for two categories; independent t-test (or Mann-Whitney U) for a number between two groups; binary logistic regression for several factors and a yes/no outcome'}.`] : []),
    ...(DEFS.has(d.design) ? [`"vars": the variables: "dep" the outcome that the objectives explain (one or two, with its values: yes/no, a score…), "ind" 4 to 9 things it is compared by.`,
      '"ask" has at least one row for every specific objective, with "o" the objective\'s number (an objective on several things, such as the classes asked for and the reasons, has a row for each), and every "v" is one of the variables above, in the same words.',
      d.design === 'retro' ? '"ask": how each outcome is read in the record, one row each: "v" the variable, "who" the part of the record, "q" what is written down from it, "per" "".'
        : simOf(d) ? '"ask": what the visitor records, one row for each outcome: "v" the variable, "who" who is visited, "q" the request made or the thing observed, in full, "per" when it is written down.'
          : '"ask": how each outcome is measured, one row each, the main one first: "v" the variable, "who" who is asked, "q" the question exactly as the person reads it, naming its period, "per" the recall period (the past 3 months, the past 6 months; empty only for knowledge or opinion). What a person cannot tell of himself (whether a technique, a step or a storage is right) is watched: "q" is what the trained observer ticks on a published checklist while it is shown, with "per" "". Nobody is asked what is associated with what: the factors are asked one by one (age, years of illness…). What the pharmacy supplies and what the person uses are two outcomes with two questions: when the title is about both, both are here, and neither stands for the other.'] : []),
    ...(d.design === 'survey' && !simOf(d) ? [`"sites": when the people are met at many places of one kind (community pharmacies, clinics): "kind" those places in the plural, "areas" the official governorates or districts of ${d.place || 'the place'} by name, only those you are sure of (else []), "from" the official list the places are drawn from. Otherwise "kind" is "". How many places and how many people at each are computed and printed: how they are drawn is printed too: write no such number anywhere, leave the drawing of the places out of "sample", and give the reason when the people themselves are not drawn at random.`] : []),
    `"collect": the data collection tool and procedure, its sections, the pilot study, validity and reliability${d.design === 'survey' && !simOf(d) ? ', and only when the people asked are the general public (never pharmacists, health staff or students), how those who cannot read take part (the same questions read to them by a trained interviewer)' : ''}.`,
    '"limits": the limitations of this design and what is done about each, one short paragraph with no citation.',
    d.design === 'review'
      ? '"analysis": how the studies are synthesised: data extraction into evidence tables, a narrative synthesis by outcome, a random-effects meta-analysis with I² for heterogeneity only where the studies allow it (name the software: RevMan or R), and the risk-of-bias tool by its name (Cochrane RoB 2 for trials, ROBINS-I or Newcastle-Ottawa for observational studies). Never SPSS, never a statistical test per objective, and no table.'
      : '"analysis": the data analysis plan (the software by its name: IBM SPSS Statistics; how the data are cleaned and described; the significance level). The test of each objective is printed in a table after it.',
    '"ethics": ethical considerations (approval, informed consent, confidentiality).',
    `JSON only: {"design":"…","setting":"…","sample":"…",${trial ? '"interv":"…","control":"…","random":"…","outcomes":"…","schedule":"…",' : ''}"collect":"…","analysis":"…","ethics":"…","limits":"…"${trial ? ',"said":{"content":"…"}' : ''}${DEFS.has(d.design) ? `,"vars":{"dep":["…"],"ind":["…"]},"ask":[{"o":1,"v":"…","who":"…","q":"…","per":"…"}]${d.design === 'survey' && !simOf(d) ? ',"sites":{"kind":"…","areas":["…"],"from":"…"}' : ''},"defs":[{"t":"…","d":"…","s":1}]` : ''}${TESTED.has(d.design) ? ',"tests":[{"o":1,"v":"…","t":"…"}]' : ''}}` + tail,
  ].filter(Boolean).join('\n\n');
}
/* a records study: the months whose records are read, one answer for every part. The title's own years when it has them, cut where
   the data collection starts (records still to be written cannot be read); otherwise the 12 months before it */
export function recPeriod(d) {
  if (d.design !== 'retro') return '';
  const m = String(writeSetup(d).start || '').match(/^(\d{4})-(\d{2})$/), now = new Date();
  const from0 = m ? +m[1] * 12 + +m[2] - 1 : now.getFullYear() * 12 + now.getMonth() + 1;
  const last = from0 + Math.floor(0.34 * monthsOf(d)) - 1;
  const ys = (`${d.title} ${d.titleEn || ''}`.match(/\b20\d\d\b/g) || []).map(Number);
  let a = Math.min(...ys) * 12, b = Math.min(Math.max(...ys) * 12 + 11, last);
  if (!ys.length || b - a < 2) { a = last - 11; b = last; }
  const say = (x) => new Date(Math.floor(x / 12), x % 12, 1).toLocaleDateString(d.lang === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { month: 'long', year: 'numeric' });
  return d.lang === 'ar' ? `من ${say(a)} إلى ${say(b)}` : `from ${say(a)} to ${say(b)}`;
}
// «in 2026» in a part where another says 2026–2027: every uncited year is the period above
function onePeriod(md, d) {
  const p = recPeriod(d);
  const re = d.lang === 'ar' ? /(?<!\p{L})(?:في|خلال|ل)\s*(?:ال)?(?:فترة|عام(?:ي|ين)?|سنة)?\s*20\d\d(?:\s*(?:[–-]|و|إلى)\s*20\d\d)?/giu : /\b(?:of|in|during|within|for|from|between)\s+(?:the\s+)?20\d\d(?:\s*(?:[–-]|to|and)\s*20\d\d)?(?:\s+period)?/gi;
  return !p ? md : String(md).split('\n').map((l) => sents(l).map((s) => (CITED.test(s) || s.includes(p) ? s : s.replace(re, (m) => (+m.match(/20\d\d/)[0] >= +p.match(/20\d\d/)[0] ? p : m)))).join(' ')).join('\n');
}
// the general objective says the period; each specific one need not
const once = (md, d) => { const p = recPeriod(d); return !p || !md.split(/\n\s*[1١]/)[0].includes(p) ? md : md.split('\n').map((l) => (/^\s*[\d٠-٩]+[.)-]\s/.test(l) ? l.replace(new RegExp(`\\s*(?:(?:في|خلال) (?:الفترة )?|للفترة |(?:in|during) the period )?${p}`, 'g'), '') : l)).join('\n'); };
// an objective that measures what an earlier one does goes: the same first words after its verb
function noTwin(md) {
  const seen = new Set(), nums = (md.match(/^\s*\d+[.)]\s/gm) || []).length; let left = nums, k = 0;
  return md.split('\n').filter((l) => {
    const m = l.match(/^\s*\d+[.)]\s+(?:to\s+)?\S+\s+(.*)/i); if (!m) return true;
    const key = m[1].toLowerCase().split(/[^\p{L}\d-]+/u).map((w) => w.replace(/^(?:و?ال|و(?=\p{L}{4}))/u, '')).filter((w) => w.length > 2 && !/^(?:the|and|for|with|among|من|في|على)$/.test(w)).slice(0, 4).join(' ');
    if (seen.has(key) && left > 3) { left--; return false; }
    seen.add(key); return true;
  }).map((l) => l.replace(/^(\s*)\d+(?=[.)]\s)/, (_, s) => `${s}${++k}`)).join('\n');
}
const said = (w, k) => String(w.tr[k] ?? '').trim();
// a decision as the file prints it: Quack's with the studies it comes from
const planned = (d, k) => { const p = !typed(d)[k] && ((d.secs || {}).plan || {})[k]; return (p && p.p) || said(writeSetup(d), k); };

/* ---- a trial's plan, made by Quack (owner, 2026-12-22: «خلي كواك يسوي من عنده، بس يسوي صح مش أي شي عشوائي»): the AI takes the
   programme from the ticked studies; code checks it, and writes itself what has one right way (randomization, times) ---- */
function planQ(d) {
  const all = studies(d), mine = TRIAL.filter(([k]) => typed(d)[k]);
  return [
    head(d),
    objs(d).length ? `Specific objectives:\n${objs(d).map((x, k) => `${k + 1}. ${x}`).join('\n')}` : '',
    'Plan the intervention of this randomized trial, from its title and these studies, so that a supervisor would accept it and one student team can carry it out. Take the content, sessions, duration, outcomes and tools from the studies that did something close to it; never copy an intervention that is not about this title.',
    'Studies:', all.map((s, k) => line(s, k + 1, Math.min(900, Math.floor(13500 / all.length) - 100))).join('\n'),
    mine.length ? `Already decided, keep to it:\n${mine.map(([k, , n]) => `- ${n}: ${typed(d)[k]}`).join('\n')}` : '',
    '"content": 4 to 6 parts of the programme, each a short phrase on what patients or staff are taught to do for this title ("how to …", "what to do when …"; never a thing to measure, evaluate or identify), with "s": the study that shows it is needed or used it, and "q": 5 to 15 words copied exactly from that study\'s abstract that show it; a part whose words are not found there is thrown away. No number, temperature or dose that is not in those abstracts.',
    '"sess": how many sessions ("n") and the minutes of each ("min"); "weeks": the weeks of the intervention (usually 4 to 12); "fu": the weeks of follow-up after it (4 to 12). Whole numbers, as the closest studies did when they say.',
    '"by": who provides it. "ctrl": what the control group receives: the usual pharmacy care without the programme; the programme is offered to this group after the study.',
    '"prim": the one primary outcome, what the title says the programme changes, as something measured. "sec": 1 to 3 secondary outcomes for the other objectives. An outcome is a thing measured, named in a few words ("knowledge score"), never an objective written again, and never "baseline" or "post-intervention".',
    '"tool": the tool that measures the primary outcome: one a study above used to measure this same outcome, by its name, or else a structured questionnaire or checklist built from the studies, reviewed by experts and piloted.',
    'Every "v" and "t" is in the proposal\'s language, short, with no [S#] inside. "s" and "q" as in the content, both empty when no study is behind it.',
    'JSON only: {"content":[{"t":"…","s":1,"q":"…"}],"sess":{"n":3,"min":30,"s":1},"weeks":8,"fu":4,"by":{"v":"…"},"ctrl":{"v":"…"},"prim":{"v":"…","s":1,"q":"…"},"sec":[{"v":"…","s":2,"q":"…"}],"tool":{"v":"…","s":1,"q":"…"}}',
  ].filter(Boolean).join('\n\n');
}
const FIG = /(?<![\p{L}\d.]|\p{L}-)\d+(?:\.\d+)?/gu, A1C = /hb\s*a1c|\ba1c\b|glycated|تراكمي/i;
// → { key: { v, p: as printed, with its study } }, or null when a part is missing or out of range: it is asked again
export function planOf(j, d) {
  const all = studies(d), ar = d.lang === 'ar', L = (x) => (Array.isArray(x) ? x : x ? [x] : []);
  const own = `${d.title} ${d.titleEn} ${d.topic} ${d.pop}`, whole = (x, a, b) => (Number.isInteger(+x) && +x >= a && +x <= b ? +x : 0);
  const refs = (x) => Array.from(new Set(L((x || {}).s).map((n) => +String(n).replace(/^S/i, '')).filter((n) => all[n - 1]))).slice(0, 4);
  // the study whose abstract really holds the words quoted (a word or two may slip), the one named first
  const wordsOf = (t) => String(t || '').toLowerCase().match(/[\p{L}\d]{3,}/gu) || [];
  const proof = (x) => {
    const q = wordsOf((x || {}).q);
    if (q.length < 3) return [];
    return [...refs(x), ...all.map((_, k) => k + 1)].filter((n) => { const h = new Set(wordsOf(`${all[n - 1].t} ${all[n - 1].ab}`)); return q.filter((w) => h.has(w)).length >= q.length * 0.85; }).slice(0, 1);
  };
  // a phrase with its study; a figure or a named tool none of them gives, or the wrong language, drops it
  const one = (x) => {
    const t = str((x || {}).t || (x || {}).v, 220).replace(/\s*\[[^\]]*S?\d[^\]]*\]/g, '').replace(/[.؛;،,]+$/, ''), s = proof(x);
    const src = `${own} ${s.map((n) => `${all[n - 1].t} ${all[n - 1].ab}`).join(' ')}`, has = new Set(src.match(FIG) || []);
    return t.length > 3 && (!ar || /[\u0621-\u064A]/.test(t) || A1C.test(t)) && (t.match(FIG) || []).every((n) => has.has(n))
      && (t.match(/\b[A-Z][A-Z-]{3,}\b/g) || []).every((n) => src.includes(n)) ? { v: t, s, p: t + (s.length ? ` [S${s[0]}]` : '') } : null;
  };
  const join = (l) => ({ v: l.map((x) => x.v).join(ar ? '؛ ' : '; '), p: l.map((x) => x.p).join(ar ? '؛ ' : '; ') });
  const content = L(j.content).map(one).filter((x) => x && x.s.length).slice(0, 6), sec = L(j.sec).map(one).filter(Boolean).slice(0, 3);
  const n = whole((j.sess || {}).n, 1, 24), min = whole((j.sess || {}).min, 10, 120), weeks = whole(typed(d).weeks || j.weeks, 1, 26);
  const sv = ar ? `عدد الجلسات ${n}، ومدة كل جلسة ${min} دقيقة` : `${n} ${n > 1 ? 'sessions' : 'session'} of ${min} minutes${n > 1 ? ' each' : ''}`;
  // cited only when that abstract says the minutes
  const sc = refs(j.sess).find((k) => new RegExp(`\\b${min}[\\s-]*min`, 'i').test(all[k - 1].ab));
  let fu = whole(typed(d).fu || j.fu, 1, 26) || 4;
  const o = { by: one(j.by), ctrl: one(j.ctrl), prim: one(j.prim), tool: one(j.tool) };
  if (content.length < 3 || !sec.length || !n || !min || !weeks || n > weeks * 3 || (n < 2 && weeks > 1) || Object.values(o).some((x) => !x)) return null;
  // HbA1c shows the last 8–12 weeks: 12 at least from the first measurement to the last
  if (A1C.test([o.prim.v, ...sec.map((x) => x.v), typed(d).prim, typed(d).sec].join(' '))) fu = Math.max(fu, 12 - weeks);
  return {
    content: join(content), ...o, sec: join(sec),
    sess: { v: sv, p: sv + (sc ? ` [S${sc}]` : '') },
    weeks: { v: String(weeks) }, fu: { v: String(fu) },
    rand: { v: ar ? 'تسلسل عشوائي يولّده الحاسوب بنسبة 1:1 ضمن كتل (permuted blocks)' : 'computer-generated random sequence, 1:1, in permuted blocks' },
    conc: { v: ar ? 'مغلفات معتمة مغلقة ومرقّمة بالتسلسل، يجهّزها شخص لا يشارك في تسجيل المشاركين' : 'sequentially numbered, opaque, sealed envelopes prepared by a person who does not enrol participants' },
    times: { v: ar ? `قبل التدخل، وعند نهايته (الأسبوع ${weeks})، وعند المتابعة (الأسبوع ${weeks + fu})` : `at baseline, at the end of the intervention (week ${weeks}) and at follow-up (week ${weeks + fu})` },
  };
}
// what the worker is told of a part: its language for the style rules, and which part it is for the checks against the abstracts
export const jobOpt = (d, job) => ({ lang: d.lang === 'ar' ? 'ar' : 'en', job });
// the specific objectives, as the first part numbered them
const objs = (d) => ((d.secs && d.secs.obj) || '').split(/\n|(?<=[.؟])\s+(?=\d\.\s)/).map((x) => x.match(/^\s*[\d٠-٩]+[.)-]\s*(.+)/)).filter(Boolean).map((m) => m[1].trim()).slice(0, 6);
const sents = (t) => String(t).split(/(?<=[.؟?!])(?<!\bet al\.)\s+/);
const CITED = /\[\s*S\d/;
// «the sample size will follow established standards»: no number and no basis, so it goes; the computed one has its own place
const VAGUE = /(sample size|number of (?:participants|patients|samples)|حجم العين[ةه]|عدد المشاركين)/i, EMPTY = /(standard|established|appropriate|adequate|sufficient|suitable|accepted|statistical(?:ly)? (?:method|formula|principle|basis|power)|will be (?:determined|calculated|estimated)|المعايير|المتعارف|مناسب|كاف|ملائم|س[يت]تم تحديد|س[يت]حدد|س[يت]حسب)/i;
export function noVague(md) {
  return String(md).split('\n').map((l) => sents(l).filter((s) => !VAGUE.test(s) || !EMPTY.test(s) || /\d/.test(s.replace(/\[[^\]]*\]/g, ''))).join(' ')).join('\n');
}
// a session, a length or a method the student did not decide and no study is cited for: left out of the trial's text
const NW = 'one|two|three|four|five|six|seven|eight|nine|ten|twelve|single|weekly|fortnightly|monthly|جلسة واحدة|جلستين|جلستان|أسبوعين|أسبوعان|شهرين|شهران|أسبوعي|شهري|ثلاث|أربع|خمس|ست|سبع|ثماني|تسع|عشر';
const QTY = new RegExp(`(?:\\d+|(?<!\\p{L})(?:${NW})\\p{L}*)[\\s-]*(?:\\p{L}+[\\s-]+){0,2}(?:sessions?|weeks?|months?|minutes?|hours?|days?|جلس\\p{L}*|[أا]سبوع\\p{L}*|[أا]سابيع|شهر\\p{L}*|[أا]شهر|دقيقة|دقائق|ساع\\p{L}*|يوم\\p{L}*|أيام)|(?<!\\p{L})(?:جلستين|جلستان|أسبوعين|أسبوعان|شهرين|شهران)`, 'iu');
const HOW = /computer|software|envelope|block|coin|sequence generat|حاسوب|برنامج إحصائي|مظاريف|مغلفات|ظروف مغلقة|كتل/i;
// a choice that belongs to one field, written as if it were made
const CHOICE = [['ctrl', /(?:usual|standard|routine|conventional) (?:care|counsel\p{L}*|treatment)|waiting list|no intervention|الرعاية (?:المعتادة|الروتينية|القياسية|الاعتيادية)|قائمة انتظار/iu], ['tool', /questionnaire|checklist|\bscale\b|interview|استبيان|استبان[ةه]|قائمة (?:تحقق|ملاحظة)|مقابل[ةه]/iu]];
// «by the established procedures» says nothing
const BLANK = /(?:آليات|معايير|إجراءات|طرق|أساليب|بروتوكولات) (?:ال)?(?:معتمدة|متبعة|متعارف|قياسية)|(?:established|standard|accepted) (?:standards?|procedures?|practices?|methods?|protocols?|mechanisms?)/i;
function onlySaid(md, w, again) {
  const mine = Object.values(w.tr).join(' ') + ' ' + w.months;
  // the list above the text already says these
  const items = Object.values(w.tr).flatMap((v) => String(v).split(/[;؛]\s*/)).filter((v) => v.length > 25).map((v) => v.toLowerCase());
  const label = new RegExp(`^(?:${TRIAL.flatMap((x) => [x[2], x[3]]).map((x) => x.replace(/[()]/g, '\\$&')).join('|')})\\s*:`, 'i');
  return String(md).split('\n').map((l) => sents(l).filter((s) => {
    if (label.test(s) || !again && items.some((v) => s.toLowerCase().includes(v))) return false;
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
// `first`: there is another try, so an Arabic part with English left in it is not taken yet
export function jobOf(job, j, d, chk, first) {
  const got = readJob(job, j, d, first);
  // «في إربد، الأردن [عنوان الدراسة].»: a place left to fill, which is no citation (2026-12-24)
  if (got && got.secs) Object.keys(got.secs).forEach((k) => { if (typeof got.secs[k] === 'string') got.secs[k] = got.secs[k].replace(/\s*\[(?!تأكد)[\p{L}\s'’_-]{4,60}\](?!\()/gu, ''); });
  if (got && first && d.lang === 'ar' && job !== 'plan' && leftEnglish(got.secs)) return null;
  return got && { ...got, warn: { [job]: (chk && chk.warn) || null } };
}
// «To implement the programme» has no outcome to test: out, when three others stand
function measured(md) {
  const l = md.split('\n'), it = (x) => /^\s*[\d٠-٩]+[.)-]\s/.test(x), doing = (x) => it(x) && /^\s*[\d٠-٩]+[.)-]\s*(?:(?:to )?(?:implement|develop|design|provide|deliver|apply)\b|(?:تنفيذ|تطبيق|تصميم|تطوير|إعداد|تقديم)\s)/i.test(x);
  if (l.filter((x) => it(x) && !doing(x)).length < 3) return md;
  let n = 0;
  return l.filter((x) => !doing(x)).map((x) => (it(x) ? x.replace(/^\s*[\d٠-٩]+/, () => String(++n)) : x)).join('\n');
}
const DEFS = new Set(['survey', 'retro']), TESTED = new Set(['survey', 'retro', 'lab', 'trial']);
// what the studies' abstracts say of when a thing counts: «three or more times per week», «defined as», «Beers criteria»
const defLines = (d) => studies(d).flatMap((s, k) => sents(s.ab).filter((x) => /defin|≥|\bor more\b|at least \w+ (?:drug|medic|time|day)|times? (?:a|per) (?:day|week|month)|days? (?:a|per) month|criteria/i.test(x)).slice(0, 2).map((x) => `- (study ${k + 1}) ${cut(x, 260)}`)).slice(0, 14).join('\n');
// figures every reader of the field knows, for a definition no abstract here backs
const KNOWN = [[/older|elder|geriatric|aged|مسن|السن/i, ['60', '65']], [/medication[- ]overuse headache/i, ['10', '15', '3']]];
// a definition is only for a word this proposal uses: in its title, its question, its objectives or its variables (owner, 2026-12-23)
const roots = (t) => (String(t).toLowerCase().match(/\p{L}{4,}/gu) || []).map((w) => w.replace(/^(?:و|ب|ل)?ال/, '').slice(0, 6));
function inUse(t, j, d) {
  const v = j.vars || {}, hay = new Set(roots([d.title, d.titleEn, rqOf(d), ...objs(d), ...[v.dep, v.ind].flat(), ...(Array.isArray(j.tests) ? j.tests : []).map((x) => x && x.v)].filter(Boolean).join(' '))), w = roots(t);
  return !w.length || w.filter((x) => hay.has(x)).length >= w.length * 0.6;
}
function defsOf(j, d) {
  const all = studies(d), own = `${d.title} ${d.titleEn || ''} ${d.pop} ${recPeriod(d)}`;
  return (Array.isArray(j.defs) ? j.defs : []).filter((x) => x && inUse(x.t, j, d)).map((x) => {
    const t = str(x && x.t, 90).replace(/[:.]+$/, '').replace(/^PIMs?$/, 'Potentially inappropriate medication').replace(/^[a-z]/, (c) => c.toUpperCase());
    // polypharmacy is five or more, whatever one paper took
    if (/polypharm|تعدد الأدوية/i.test(t)) return { t, d: d.lang === 'ar' ? 'استعمال خمسة أدوية أو أكثر في الوقت نفسه.' : 'Five or more medicines used at the same time.', s: '' };
    const say = str(x && x.d, 400).replace(/\s*\[[^\]]*\]/g, '').replace(/^[^.]{3,80}? (?:is|are|was|were|will be) defined as (?:an? )?/i, '').replace(/^[a-z]/, (c) => c.toUpperCase()), n = +String((x && x.s) || '').replace(/^S/i, ''), s = all[n - 1];
    const f = say.match(/\d+(?:\.\d+)?/g) || [], has = (src) => f.every((y) => new RegExp(`(?<![\\d.])${y}(?![\\d]|\\.\\d)`).test(src));
    const ab = s ? `${s.t} ${s.ab}` : '';
    if (t.length < 3 || say.length < 20) return null;
    const known = KNOWN.filter(([re]) => re.test(`${t} ${say}`)).flatMap((y) => y[1]).join(' ');
    // «three or more» in the abstract is 3 in the definition
    const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }, abn = ab.replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/gi, (w) => `${w} ${NUM[w.toLowerCase()]}`);
    if (!has(`${abn} ${own} ${known}`)) return null;
    // cited only for a figure that is really that study's
    return { t, d: say.replace(/[,،;\s]+\.?$/, '') + (/[.؟!]$/.test(say) && !/[,،;\s]\.$/.test(say) ? '' : '.'), s: s && ((f.length && !has(`${own} ${known}`)) || /\b(?:two|three|four|five|six|seven|ten) or more\b/i.test(say) && /or more/i.test(ab)) ? s.k : '' };
  }).filter(Boolean).slice(0, 5);
}
// the thing whose prevalence is asked cannot be the ticket in
function openTo(md, d) {
  const x = objs(d).map((o) => o.match(/prevalence[^.]*? of (.+?)(?= among| in | between| based|[.,]|$)/i) || o.match(/(?:انتشار|شيوع) (.+?)(?= لدى| بين| في | عند|[.،]|$)/)).filter(Boolean).map((m) => m[1]);
  // adherence is counted, not the disease or its drug: who takes the drug is still the ticket in
  const ws = x.map((y) => (y.match(/(?:non-?)?(?:adheren|complian|regular)\w*|\S*(?:التزام|امتثال|انتظام)\S*/gi) || [y]).join(' ')).flatMap((y) => y.toLowerCase().split(/\s+/)).map((y) => y.replace(/^(?:ال|و)/, '').slice(0, 7)).filter((y) => y.length > 4 && !/^(?:medicat|medicin|patient|استخدا|أدوية|potenti)/.test(y));
  if (!ws.length) return md;
  let hit = false;
  const out = String(md).split('\n').map((l) => sents(l).filter((s) => { const b = /inclu(?:sion|de)|eligib|معايير (?:الاشتمال|الإدراج|الشمول)|تشمل|يُدرج/i.test(s) && !/exclu|استبعاد/i.test(s) && !/whether or not|with(?: and|\/) ?without|regardless|سواء/i.test(s) && ws.some((y) => s.toLowerCase().includes(y)) || /(?:without|lack\w*|no|not (?:receiv|prescrib|us)\w*|تفتقر|بدون|دون|لا تحتوي|لم (?:يستعمل|يستخدم|يتناول|توصف)\S*)\s/i.test(s) && /exclu|استبعاد|تُ?ستبعد/i.test(s) && ws.some((y) => s.toLowerCase().includes(y)); hit = hit || b; return !b; }).join(' ')).join('\n').trim();
  if (!hit) return md;
  // the other criteria stay: one more sentence, not a second list of them
  if (/inclusion criteria|معايير الاشتمال/i.test(out)) return `${out} ${d.lang === 'ar' ? 'ويدخل الدراسة من وُجد لديه ما تقيس انتشاره ومن لم يوجد.' : 'They enter whether or not they have what the study counts.'}`;
  const what = d.design === 'retro';
  return `${out} ${d.lang === 'ar' ? `معايير الاشتمال: كل ${what ? 'الملفات' : 'أفراد مجتمع الدراسة'}${d.pop ? ` (${d.pop})` : ''}${what ? ` ${recPeriod(d)}` : ''}، سواء وُجد لديهم ما تقيس الدراسة انتشاره أم لا.` : `Inclusion criteria: ${what ? 'all records' : 'all members of the study population'}${d.pop && !/[\u0600-\u06FF]/.test(d.pop) ? ` of ${d.pop}` : ''}${what ? ` ${recPeriod(d)}` : ''}, whether or not they have what the study counts (${x[0]}).`}${what && !/exclu|استبعاد|ستبعد/i.test(out) ? (d.lang === 'ar' ? ' تُستبعد الملفات التي ينقصها العمر أو قائمة الأدوية.' : ' Records missing the age or the list of medicines are excluded.') : ''}`.trim();
}
// one outcome and how it is asked. What a person did is asked about a period; with none written it is the past 3 months
const DOES = /use|using|dispens|suppl|purchas|buy|bought|obtain|practice|استعمال|استخدام|صرف|شراء|ممارس/i, WHEN = /day|week|month|year|يوم|أسبوع|أسابيع|شهر|أشهر|شهور|سنة|عام/i;
const WATCHED = /checklist|observ|watch|يلاحظ|ملاحظة|قائمة (?:ال)?(?:تحقق|مراجعة)|المراقب|(?:^|\s)رصد|استعراض/i;
// who he is comes before the outcome, never as one
const WHO_IS = /demograph|sociodemo|ديم[وغ]+راف/i;
function askOf(x, k, d, ind = [], one = null) {
  const ar = d.lang === 'ar', o = { o: Math.floor(+(x && x.o)) || 0, v: str(x && x.v, 110), who: str(x && x.who, 110), q: str(x && x.q, 300), per: str(x && x.per, 60) };
  if (!o.v || o.q.length < 10) return null;
  // the objective itself is no question to a patient («what factors are associated with your errors?»): the variables are asked one by one
  if (d.design === 'survey' && !simOf(d) && /associat|determinant|predictor|correlat|المرتبطة|المؤثرة|ارتباط/i.test(o.q)) { if (!ind.length) return null; o.q = `${ar ? 'يُسأل كل واحد على حدة' : 'Each asked on its own'}: ${ind.join(ar ? '؛ ' : '; ')}`; o.per = '—'; return o; }
  // nor can he say how his answers compare with the others': that is worked out from what was asked (2026-12-25)
  if (k && d.design === 'survey' && !simOf(d) && /كيف (?:تقارن|تختلف)|(?:بناء[ًا]*|بالنسبة) (?:على|إلى|ل)\s?(?:تخصصك|مستواك|عمرك|جنسك)|how (?:do|does|would) your? .*(?:compar|differ)|(?:based on|according to|depending on) your (?:major|specialty|age|sex|gender|level|year)/i.test(o.q)) { o.q = ar ? 'لا يُسأل عنه المشارك: يُحسب بمقارنة إجابات السؤال الأول بين المجموعات' : 'Not asked: worked out by comparing the answers to the first question between the groups'; o.per = '—'; return o; }
  // «in the past 3 months, what is your age?» (2026-12-26)
  if (d.design === 'survey' && WHO_IS.test(o.q)) o.per = '—';
  else if (d.design === 'survey' && !simOf(d) && !WATCHED.test(o.q) && (k === 0 || DOES.test(o.v))) {
    o.q = o.q.replace(/\s*(?:خلال|في) الفترة (?:الماضية|الأخيرة|السابقة)/, '');
    if (one && o.o && one.o === o.o) o.per = one.per;   // one period for one objective: a 3-year row came beside a 3-month one (2026-12-25)
    if (!/\d/.test(o.per) || !WHEN.test(o.per)) o.per = ((o.q.match(ar ? /(?:آخر|خلال)[^،؟]{0,20}\d+ (?:أيام|أسابيع|أشهر|شهور|شهراً?)/ : /(?:past|last) \d+ \w+/i) || [])[0]) || (ar ? 'آخر 3 أشهر' : 'past 3 months');
    // one period in the question and beside it
    o.q = o.q.replace(ar ? /(?:خلال|في)\s+(?:آخر\s+)?(?:\S+\s+){0,2}?(?:ال)?(?:أيام|أسبوع|أسابيع|شهر|أشهر|شهور|شهراً?|سنة|سنوات|عام)(?:\s+(?!الماضي|السابق|الأخير)[^\s،؟]+)?\s+(?:الماضي|السابق|الأخير)[ةه]?/ : /(?:in|during|over|within) the (?:past|last|previous) (?:[\w-]+ )?(?:days?|weeks?|months?|years?)/i, ar ? `خلال ${o.per}` : `in the ${o.per.replace(/^(?:in |during )?the /i, '')}`);
    if (!WHEN.test(o.q)) o.q = ar ? `خلال ${o.per}: ${o.q}` : `In the ${o.per.replace(/^the /i, '')}: ${o.q[0].toLowerCase()}${o.q.slice(1)}`;
  }
  return o;
}
const DRAWN = /(?:random|systematic|cluster|stratif|stage)[^.]*(?:sampl|drawn|select)|عشوائي|عنقودي|طبقي|منتظم/i;
// who the survey is about can read for a living
const STAFF = /pharmacist|dispenser|physician|doctor|nurse|staff|technician|professional|personnel|صيادل|صيدلي(?!ات|ة)|أطباء|طبيب|ممرض|عاملين|كادر/i;
const READERS = /student|pharmacist|physician|doctor|nurse|teacher|طلب[ةه]|طلاب|صيادل|صيدلي(?!ات|ة)|أطباء|ممرض|معلم/i;
function surveyOf(o, j, d) {
  const ar = d.lang === 'ar', x = j.sites || {}, asked = str(((Array.isArray(j.ask) ? j.ask : [])[0] || {}).who, 110) || d.pop || '', kind = str(x.kind, 120).replace(/\d+/g, '').trim();
  if (kind) {
    // one who works at the site answers for it: a pharmacy has one or two pharmacists, not fifteen
    o.sites = { staff: STAFF.test(asked), kind, areas: Array.from(new Set((Array.isArray(x.areas) ? x.areas : []).map((y) => str(y, 40)).filter((y) => y && !/\d/.test(y)))).slice(0, 16), from: str(x.from, 140).replace(/[.]+$/, '').replace(/^(?!the\s|an?\s)([A-Za-z])(?=([a-z]+))/i, (_, c, w) => (ar ? c : `the ${/(?:ian|ese|ish)$/.test(w) ? c : c.toLowerCase()}`)) };
    if (o.sites.areas.length < 2) o.sites.areas = [];
    else { const g = GOVS.filter(([re]) => re.test(d.place || '')); if (g.length) o.sites.areas = g.flatMap((y) => y[ar ? 2 : 1]); }
    // the numbers of places are the printed ones
    o.sample = o.sample.split('\n').map((l) => sents(l).filter((s) => !/\d+\s+(?:[\w-]+\s+){0,3}(?:pharmac|clinic|cent(?:er|re)|site|facilit|صيدلي|عياد|مرك)/i.test(s)).join(' ')).join('\n').trim() || o.sample;
    // how the places are drawn is printed, and once
    o.sample = o.sample.split('\n').map((l) => sents(l).filter((s) => /criteria|eligib|معايير/i.test(s) || !DRAWN.test(s) && !(o.sites.staff && /convenien|ميسّ?ر|ملائمة/i.test(s)))
      // «منتظمة من السجلات» in the same sentence as the criteria said the opposite of the printed way (2026-12-24)
      .map((s) => { if (!DRAWN.test(s)) return s; const keep = s.split(/(?<=[,،;؛])\s+/).filter((c) => !DRAWN.test(c)).join(' ').replace(/^(?:and\s+|و(?=[يت]))/i, ''); return /criteria|eligib|معايير/i.test(keep) ? keep[0].toUpperCase() + keep.slice(1) : s; }).join(' ')).join('\n').trim() || o.sample;
    if (!o.sites.staff && !/non-probability|convenien|consecutive|غير (?:ال)?احتمالي|ملائم|ميسّ?ر/i.test(o.limits)) o.limits = `${o.limits} ${ar ? 'اختيار المشاركين داخل كل موقع غير احتمالي (عينة ميسّرة)، فقد لا تمثل النتائج كل الفئة المستهدفة هناك.' : 'Within each site the participants are a non-probability (convenience) sample, so the results may not represent everyone there.'}`.trim();
  }
  if (READERS.test(asked)) ['collect', 'limits'].forEach((k) => { o[k] = o[k].split('\n').map((l) => sents(l).filter((s) => !/(?:cannot|can ?not|unable to) read|illitera|لا يستطيع(?:ون)? القراءة|أمي/i.test(s)).join(' ')).join('\n').trim() || o[k]; });
  else if (!READERS.test(d.pop || `${d.title} ${d.titleEn || ''}`) && !/interview|cannot read|read (?:out|aloud)|illitera|مقابل|يقرأ|القراءة/i.test(o.collect)) o.collect = `${o.collect} ${ar ? 'من لا يستطيع القراءة تُجرى معه مقابلة: يقرأ له باحث مدرَّب الأسئلة نفسها بالكلمات نفسها ويكتب إجاباته.' : 'Those who cannot read take part by interview: a trained researcher reads them the same questions in the same words and writes down their answers.'}`.trim();
}
// how the computed sample is shared among the places: about 15 people at each, the same number of places in every area
const PER_SITE = 15, FEW = /universit|colleges?\b|facult|hospital|جامع(?:ة|ات)|كلي(?:ة|ات)(?!\p{L})|مستشف/iu;
const INSIDE = {
  ar: 'داخل كل موقع يُدعى من تنطبق عليه المعايير واحداً بعد الآخر، في أيام وساعات مختلفة، حتى تكتمل حصة الموقع. لا توجد قائمة بهم للاختيار العشوائي منها، ولذلك هذه الخطوة عينة غير احتمالية (ميسّرة)، وهي مذكورة في حدود الدراسة.',
  en: 'At each site, those who meet the criteria are invited one after another, on different days and at different hours, until its share is complete. There is no list of the people who come to draw them from at random, so this step is a non-probability (convenience) one, and it is named among the limitations.',
};
// the governorates here, by name: an Arabic proposal came with «سلفع» and without القدس (2026-12-23)
const GOVS = [
  [/west bank|الضفة/i, ['Jenin', 'Tubas', 'Tulkarm', 'Nablus', 'Qalqilya', 'Salfit', 'Ramallah and Al-Bireh', 'Jericho', 'Jerusalem', 'Bethlehem', 'Hebron'], ['جنين', 'طوباس', 'طولكرم', 'نابلس', 'قلقيلية', 'سلفيت', 'رام الله والبيرة', 'أريحا والأغوار', 'القدس', 'بيت لحم', 'الخليل']],
  [/gaza strip|قطاع غزة/i, ['North Gaza', 'Gaza', 'Deir al-Balah', 'Khan Younis', 'Rafah'], ['شمال غزة', 'غزة', 'دير البلح', 'خان يونس', 'رفح']],
];
function sitesPart(d) {
  const x = (d.secs || {}).sites, ss = sampleOf(d), n = ss && ss.n;
  if (!x || !n || d.design !== 'survey') return '';
  const ar = d.lang === 'ar', A = x.areas.length;
  const areas = (sites) => (A ? `\n\n| ${ar ? 'المنطقة' : 'Area'} | ${ar ? 'المواقع' : 'Sites'} | ${ar ? 'المشاركون' : 'Participants'} |\n| --- | --- | --- |\n${x.areas.map((y, k) => { const c = Math.floor(n / A) + (k < n % A ? 1 : 0); return `| ${y} | ${sites || c} | ${c} |`; }).join('\n')}` : '');
  if (x.staff) return (ar
    ? `تشمل الدراسة ${n} موقعاً (${x.kind})، ومشارك واحد من كل موقع، لأن من يعملون في الموقع نفسه تتشابه إجاباتهم. تُختار المواقع بالقرعة العشوائية البسيطة${A ? ' داخل كل منطقة' : ''} من ${x.from || 'القائمة الرسمية للمواقع المرخّصة'}، ويحل الموقع التالي في القائمة محل المغلق أو المعتذر. وإذا كان عدد المواقع في القائمة أقل من ذلك، تُدعى كلها ويُذكر عددها.${A ? ' وإذا أظهرت القائمة فرقاً كبيراً بين المناطق في عدد المواقع، تُوزّع الأعداد نفسها بنسبة عددها.' : ''}`
    : `The study covers ${n} ${x.kind} and takes one participant from each, since those who work at the same site answer alike. The sites are drawn by simple random sampling${A ? ' within each area' : ''} from ${x.from || 'the official list of licensed sites'}; one that is closed or declines is replaced by the next on the list. If the list holds fewer sites than this, all of them are invited and their number is reported.${A ? ' If the list shows that the areas differ widely in their number of sites, the same numbers are shared in proportion to it.' : ''}`) + areas(0);
  // a city has a few universities or hospitals, not the «29 universities» drawn by lot in Hebron (2026-12-26): all of them are asked
  if (FEW.test(x.kind)) return ar
    ? `تشمل الدراسة كل المواقع (${x.kind}) الواردة في ${x.from || 'القائمة الرسمية'} ضمن مكان الدراسة، ويُذكر عددها وما يعتذر منها. تُوزّع العينة (${n}) عليها بنسبة عدد من تنطبق عليهم المعايير في كل موقع.\n\n${INSIDE.ar}`
    : `The study covers all the ${x.kind} within the study area on ${x.from || 'the official list'}; their number, and any that declines, is reported. The sample of ${n} is shared among them in proportion to the number of eligible people at each.\n\n${INSIDE.en}`;
  const each = A ? Math.ceil(Math.ceil(n / PER_SITE) / A) : 0, m = A ? each * A : Math.ceil(n / PER_SITE), lo = Math.floor(n / m), hi = Math.ceil(n / m), at = lo === hi ? `${lo}` : ar ? `${lo} إلى ${hi}` : `${lo} to ${hi}`;
  const say = ar
    ? `تشمل الدراسة ${m} موقعاً (${x.kind})${A ? `، بواقع ${each} في كل منطقة` : ''}، تُختار بالقرعة العشوائية البسيطة من ${x.from || 'القائمة الرسمية للمواقع المرخّصة'}، ويحل الموقع التالي في القائمة محل المغلق أو المعتذر. تُوزّع العينة (${n}) بالتساوي، أي ${at} مشاركاً في كل موقع. وإذا أظهرت القائمة فرقاً كبيراً بين المناطق في عدد المواقع، تُوزّع الأعداد نفسها بنسبة عددها.\n\n${INSIDE.ar}`
    : `The study covers ${m} ${x.kind}${A ? `, ${each} in each of the ${A} areas` : ''}, drawn by simple random sampling from ${x.from || 'the official list of licensed sites'}; one that is closed or declines is replaced by the next on the list. The sample of ${n} is shared equally, ${at} participants at each. If the list shows that the areas differ widely in their number of sites, the same numbers are shared in proportion to it.\n\n${INSIDE.en}`;
  return say + areas(each);
}
const varsPart = (d) => { const v = (d.secs || {}).vars, ar = d.lang === 'ar', l = (n, one, more) => (n.length ? `- ${n.length > 1 ? more : one}: ${n.join(ar ? '؛ ' : '; ')}` : ''); return v && v.dep.length ? [l(v.dep, ar ? 'المتغير التابع' : 'Dependent variable', ar ? 'المتغيرات التابعة' : 'Dependent variables'), l(v.ind, ar ? 'المتغير المستقل' : 'Independent variable', ar ? 'المتغيرات المستقلة' : 'Independent variables')].filter(Boolean).join('\n') : ''; };
function askPart(d) {
  // one measurement that serves two objectives is one row
  const twin = (x, y) => { const a = roots(x.q), b = roots(y.q); return y.v === x.v && y.who === x.who && a.length && b.length && a.filter((w) => b.includes(w)).length >= Math.min(a.length, b.length) * 0.6; };
  const l = ((d.secs || {}).ask || []).filter((x, k, all) => !all.slice(0, k).some((y) => twin(x, y))), ar = d.lang === 'ar', c = (x) => String(x || '—').replace(/\|/g, '/'), per = l.some((x) => x.per);
  const H4 = ar ? ['المتغير', d.design === 'retro' ? 'موضعه في الملف' : 'من يُسأل', d.design === 'retro' ? 'ما يُسجَّل' : 'السؤال', 'الفترة'] : ['Variable', d.design === 'retro' ? 'Where in the record' : simOf(d) ? 'Who is visited' : 'Who is asked', d.design === 'retro' ? 'What is recorded' : simOf(d) ? 'Request or observation' : 'Question', 'Period'];
  const row = (x) => `| ${(per ? x : x.slice(0, 3)).map(c).join(' | ')} |`;
  return l.length ? [row(H4), row(H4.map(() => '---')), ...l.map((x) => row([x.v, x.who, x.q, x.per]))].join('\n') : '';
}
function readJob(job, j, d, first) {
  if (!j) return null;
  if (job === 'front') { const o = { intro: named(str2(j.intro), d), problem: named(onePeriod(str2(j.problem), d), d), obj: noTwin(once(onePeriod(measured(str2(j.obj)), d), d)), signif: str2(j.signif) }, th = !(d.secs || {}).rev0 && themesOf(j, d); return o.intro && o.obj ? { secs: { ...o, ...(th ? { themes: th } : {}) } } : null; }
  if (job.startsWith('rev')) {
    const md = named(str2(j.md).replace(/(\][.؟!])[a-z]{1,3}(?=\s|$)/g, '$1'), d), n = (re) => (md.match(re) || []).length;
    if (!md || (d.lang === 'ar' && n(/[A-Za-z]/g) > n(/[\u0621-\u064A]/g))) return null;   // a whole part in English: asked again
    const all = studies(d), ex = {};
    // a third of its studies never mentioned (8 of 9 once, 2026-12-24): the part is asked for again
    const mine = (partsOf(d)[+job.slice(3)] || { l: [] }).l, lost = mine.filter((s) => !new RegExp(`S${all.indexOf(s) + 1}(?!\\d)`).test(md));
    if (first && lost.length > 1 && lost.length * 3 >= mine.length) return null;
    (Array.isArray(j.ex) ? j.ex : []).forEach((x) => { const s = all[(+x.s || 0) - 1]; if (s) ex[s.k] = { design: str2(x.design).slice(0, 120), sample: str2(x.sample).slice(0, 120), tool: str2(x.tool).slice(0, 120), place: str2(x.place).slice(0, 80) }; });
    return { secs: { [job]: md }, ex };
  }
  if (job === 'plan') { const plan = planOf(j, d); return plan && { secs: { plan } }; }
  const o = Object.fromEntries(['design', 'setting', 'sample', 'collect', 'analysis', 'ethics', 'limits'].map((k) => [k, named(str2(j[k]), d)]));
  if (!o.design || !o.sample) return null;
  ['design', 'sample', 'analysis'].forEach((k) => { o[k] = noVague(o[k]); });
  ['design', 'setting', 'sample', 'collect'].forEach((k) => { o[k] = onePeriod(o[k], d); });
  // the size has its own heading, computed; here it came with other studies cited for this one's number
  if (sampleOf(d)) o.sample = o.sample.split('\n').map((l) => sents(l).filter((s) => !/cochran|sample size|\bn\s*=\s*\d|حجم العين[ةه]/i.test(s)).join(' ')).join('\n').trim() || o.sample;
  o.sample = openTo(o.sample, d);
  if (TESTED.has(d.design)) {
    o.analysis = o.analysis.replace(/\b(?:an? )?(?:appropriate|suitable|standard|relevant)\s+(?:statistical\s+)?(?:software|packages?)(?:\s+(?:packages?|programs?))?/gi, 'IBM SPSS Statistics').replace(/(?:الحزم|البرامج|الأدوات)\s+الإحصائية\s+(?:المناسبة|الملائمة)|برنامج\s+إحصائي\s+(?:مناسب|ملائم)/g, 'برنامج IBM SPSS Statistics');
    o.tests = (Array.isArray(j.tests) ? j.tests : []).map((x) => ({ o: Math.floor(+((x || {}).o)) || 0, v: str(x && x.v, 160), t: str(x && x.t, 200) })).filter((x) => x.o && x.t);
  }
  if (d.design === 'survey' && !simOf(d)) surveyOf(o, j, d);
  if (DEFS.has(d.design)) {
    const v = j.vars || {}, names = (x, n) => (Array.isArray(x) ? x : x ? [x] : []).map((y) => str(y, 110).replace(/[.;]+$/, '')).filter(Boolean).slice(0, n);
    o.vars = { dep: names(v.dep, 3).filter((x, _, l) => !WHO_IS.test(x) || l.every((y) => WHO_IS.test(y))), ind: names(v.ind, 10) };
    o.ask = [];
    let one = null;
    (Array.isArray(j.ask) ? j.ask : []).forEach((x, k) => { const y = askOf(x, k, d, o.vars.ind, one); if (y) { if (!k && /\d/.test(y.per)) one = y; if (o.ask.length < 10) o.ask.push(y); } });
    // every objective has its question and its variable (owner, 2026-12-23: the classes and the reasons had neither)
    if (first && objs(d).some((_, k) => !o.ask.some((x) => x.o === k + 1))) return null;
    const have = [...o.vars.dep, ...o.vars.ind].map(roots);
    o.ask.forEach((x) => { const w = roots(x.v); if (w.length && !WHO_IS.test(x.v) && !/^factors\b|associated with|^(?:ال)?عوامل|المرتبطة/i.test(x.v) && !have.some((h) => w.filter((y) => h.includes(y)).length >= Math.ceil(w.length / 2))) { o.vars.dep.push(x.v); have.push(w); } });
    o.defs = defsOf(j, d); if (!o.defs.length) return null; }
  if (d.design === 'trial') {
    const w = writeSetup(d);
    ['interv', 'control', 'random', 'outcomes', 'schedule', 'collect'].forEach((k) => { o[k] = onlySaid(str2(j[k]), w, k === 'collect'); });
    // the student's own decisions in the proposal's language; other numbers than his and his own words stand
    o.said = Object.fromEntries(TRIAL.filter(([k]) => typed(d)[k]).map(([k]) => { const x = str((j.said || {})[k], 400); return [k, x && nums(x) === nums(said(w, k)) ? { of: said(w, k), t: x } : null]; }).filter((x) => x[1]));
  }
  return { secs: o };
}
// a trial section: its decisions, then the text
function trialPart(d, sec, md) {
  const w = writeSetup(d), ar = d.lang === 'ar', s = (d.secs || {}).said || {};
  const list = TRIAL.filter((x) => x[1] === sec).map(([k, , en, a]) => `- ${ar ? a : en}: ${said(w, k) ? (s[k] && s[k].of === said(w, k) ? s[k].t : planned(d, k)) : hold(d)}`);
  return [list.join('\n'), md].filter(Boolean).join('\n\n');
}
// the definitions the counting rests on, the period of the records first
function defsPart(d) {
  const ar = d.lang === 'ar', l = (d.secs || {}).defs || [], p = recPeriod(d);
  return l.length ? [p ? `- ${ar ? 'فترة الملفات' : 'Records reviewed'}: ${p}.` : '', ...l.map((x) => { const n = x.s ? d.pick.filter((k) => d.found.some((s) => s.k === k)).indexOf(x.s) + 1 : 0; return `- ${x.t}: ${n ? x.d.replace(/([.؟!])$/, ` [S${n}]$1`) : x.d}`; })].filter(Boolean).join('\n') : '';
}
// one test for every objective: the one written when it is a test by name and fits, else the usual one for that kind of question
const NAMED = /chi|fisher|t[- ]test|mann|wilcoxon|anova|kruskal|regression|spearman|pearson|frequenc|percent|proportion|median|mean|mcnemar|kappa|log-rank|تكرار|نسب|انحدار|كاي|متوسط/i, COUNTS = /frequenc|percent|proportion|mean|median|تكرار|نسب|متوسط/i;
function testFor(d, o, t0) {
  const t = String(t0 || '').replace(/ (?:for|between) (?:a|an|one|two|several)\b.*$/i, '');
  const ar = d.lang === 'ar', link = /associat|relation|correlat|factor|predict|علاق|ارتباط|عوامل/i.test(o), comp = /compar|differ|مقارن|فروق|الفرق/i.test(o);
  const told = TELLS_ONLY.has(d.design) && !link && !comp;
  const rates = /prevalence|proportion|rate|frequency|معدل|نسب|انتشار/i.test(o) && /t[- ]test|mann/i.test(t);
  if (t && NAMED.test(t) && !(told && !COUNTS.test(t)) && !(comp && rates && d.design !== 'trial') && !(ar && told && !/[\u0600-\u06FF]/.test(t))) return t;
  if (d.design === 'lab') return ar ? 'One-way ANOVA مع Tukey (أو Kruskal-Wallis)' : 'One-way ANOVA with Tukey post hoc (or Kruskal-Wallis)';
  if (d.design === 'trial') return ar ? 'Independent samples t-test (أو Mann-Whitney U)' : 'Independent samples t-test (or Mann-Whitney U)';
  if (told) return ar ? 'التكرار والنسبة المئوية مع فترة ثقة 95%' : 'Frequency and percentage with a 95% confidence interval';
  return `${ar ? "Chi-square (أو Fisher's exact)" : "Chi-square (or Fisher's exact)"}${link ? (ar ? '، ثم Binary logistic regression' : ', then binary logistic regression') : ''}`;
}
function testsOf(d) {
  const ar = d.lang === 'ar', tests = (d.secs || {}).tests || [], cell = (x) => String(x).replace(/\|/g, '/');
  const rows = objs(d).map((o, k) => { const x = tests.find((y) => y.o === k + 1); return `| ${k + 1}. ${cell(o)} | ${x && x.v ? cell(x.v) : '—'} | ${cell(testFor(d, o, x && x.t))} |`; });
  return rows.length ? [ar ? '| الهدف | المتغير | الاختبار الإحصائي |' : '| Objective | Outcome | Statistical test |', '| --- | --- | --- |', ...rows].join('\n') : '';
}
export const jobDone = (d, job) => !!(d.secs && (job === 'front' ? d.secs.intro : job === 'meth' ? d.secs.design : d.secs[job]));

/* ---- the sample size, computed here (Cochran, with the finite population correction and non-response) ---- */
const Z = { 90: 1.645, 95: 1.96, 99: 2.576 };
export function sampleOf(d) {
  if (d.design === 'trial') return trialSample(d);
  // no formula here: what each design goes by (a review takes every study that fits)
  if (d.design === 'qual') return { steps: [], say: 'Interviews continue until data saturation, when new interviews add no new themes; 12 to 20 interviews are planned.', sayAr: 'تستمر المقابلات حتى تشبّع البيانات، أي حين لا تضيف المقابلات الجديدة محاور جديدة، والمخطط له من 12 إلى 20 مقابلة.' };
  if (d.design === 'lab') return { steps: [], say: 'Each condition is tested in three independent experiments (n = 3), each measured in triplicate.', sayAr: 'تُختبر كل حالة في ثلاث تجارب مستقلة (n = 3)، ويُكرر كل قياس ثلاث مرات.' };
  if (!['survey', 'retro'].includes(d.design)) return null;
  const s = writeSetup(d).ss;
  const z = Z[s.c] || 1.96, p = Math.min(99, Math.max(1, +s.p || 50)) / 100, e = Math.min(20, Math.max(1, +s.e || 5)) / 100;
  const N = Math.floor(+s.N) || 0, nr = Math.min(50, Math.max(0, +s.nr || 0));
  const n0 = (z * z * p * (1 - p)) / (e * e);
  const n1 = N > 0 ? n0 / (1 + (n0 - 1) / N) : n0;
  const n = Math.ceil(Math.ceil(n1) / (1 - nr / 100)), rec = d.design === 'retro', lost = rec ? 'incomplete records' : 'non-response';   // a file does not answer or refuse
  const steps = [
    `n0 = Z² × p × (1 − p) / e² = ${z}² × ${p} × ${(1 - p).toFixed(2)} / ${e}² = ${n0.toFixed(1)}`,
    N > 0 ? `n = n0 / (1 + (n0 − 1) / N) = ${n0.toFixed(1)} / (1 + ${(n0 - 1).toFixed(1)} / ${N}) = ${n1.toFixed(1)} → ${Math.ceil(n1)}` : '',
    nr ? `${d.lang === 'ar' ? `مع ${nr}% ${rec ? 'ملفات ناقصة' : 'عدم استجابة'}` : `With ${nr}% ${lost}`}: ${Math.ceil(n1)} / (1 − ${nr / 100}) = ${n}` : '',
  ].filter(Boolean);
  const say = `Cochran's formula, ${s.c}% confidence (Z = ${z}), expected proportion p = ${p}, margin of error e = ${e}${N > 0 ? `, population N = ${N} (finite population correction)` : ''}${nr ? `, plus ${nr}% for ${lost}` : ''}: minimum sample n = ${n}.`;
  const sayAr = `معادلة Cochran، بمستوى ثقة ${s.c}% (Z = ${z})، ونسبة متوقعة p = ${p}، وهامش خطأ e = ${e}${N > 0 ? `، وحجم مجتمع N = ${N} (مع تصحيح المجتمع المحدود)` : ''}${nr ? `، مع إضافة ${nr}% ${rec ? 'للملفات الناقصة' : 'لعدم الاستجابة'}` : ''}: الحد الأدنى لحجم العينة n = ${n}.`;
  return { n, steps, say, sayAr };
}

/* two groups, two means or two proportions. The values are the student's when he gave them; otherwise the usual planning ones,
   said as such: a medium standardized effect (Cohen's d = 0.5) and 20% dropout, never an SD or a difference made up. n per group = 2 (Zα/2 + Zβ)² SD² / Δ²  ·  (Zα/2 + Zβ)² (p1 q1 + p2 q2) / (p1 − p2)² */
const ZA = { 0.05: 1.96, 0.01: 2.576 }, ZB = { 80: 0.842, 85: 1.036, 90: 1.282, 95: 1.645 };
export function trialSample(d) {
  const x = writeSetup(d).tt, v = (k) => (String(x[k]).trim() === '' || !Number.isFinite(+x[k]) ? null : +x[k]);
  const za = ZA[x.a] || 1.96, zb = ZB[x.pw] || 0.842, k = (za + zb) ** 2, p1 = v('p1'), p2 = v('p2'), dr = v('dr') >= 0 && v('dr') < 60 ? v('dr') ?? 20 : 20;
  const mean = !(x.kind === 'prop' && p1 > 0 && p1 < 100 && p2 > 0 && p2 < 100 && p1 !== p2), std = mean && !(x.kind !== 'prop' && v('sd') > 0 && v('dl')), sd = std ? 1 : v('sd'), dl = std ? 0.5 : v('dl');
  const at = x.src ? d.pick.indexOf(x.src) : -1, cite = at >= 0 ? ` [S${at + 1}]` : '';
  const vals = (ar) => (std ? (ar ? "حجم أثر معياري متوسط (Cohen's d = 0.5)" : "a medium standardized effect size (Cohen's d = 0.5)")
    : mean ? `SD = ${sd}${cite}${ar ? '، والفرق المتوقع بين المتوسطين' : ', expected difference between the means'} Δ = ${Math.abs(dl)}` : `p1 = ${p1}%${ar ? '، و' : ', '}p2 = ${p2}%${cite}`);
  const raw = mean ? (2 * k * sd * sd) / (dl * dl) : (k * (p1 * (100 - p1) + p2 * (100 - p2))) / ((p1 - p2) ** 2);
  const n0 = Math.ceil(raw - 1e-9), n1 = Math.ceil(n0 / (1 - dr / 100) - 1e-9);
  const steps = [
    std ? `n = 2 × (${za} + ${zb})² / 0.5² = ${raw.toFixed(1)} → ${n0}` : mean ? `n = 2 × (${za} + ${zb})² × ${sd}² / ${Math.abs(dl)}² = ${raw.toFixed(1)} → ${n0}` : `n = (${za} + ${zb})² × (${p1 / 100} × ${(1 - p1 / 100).toFixed(2)} + ${p2 / 100} × ${(1 - p2 / 100).toFixed(2)}) / (${p1 / 100} − ${p2 / 100})² = ${raw.toFixed(1)} → ${n0}`,
    dr > 0 ? `${n0} / (1 − ${dr / 100}) = ${n1}` : '', `2 × ${n1} = ${2 * n1}`,
  ].filter(Boolean);
  const say = `Comparison of two ${mean ? 'means' : 'proportions'} in two equal groups, two-sided α = ${x.a} (Z = ${za}), power ${x.pw}% (Z = ${zb}), ${vals()}, expected dropout ${dr}%. Required sample: ${n1} participants per group, ${2 * n1} in total.`;
  const sayAr = `مقارنة ${mean ? 'متوسطين' : 'نسبتين'} بين مجموعتين متساويتين، بمستوى دلالة ثنائي الطرف α = ${x.a} (Z = ${za})، وقوة ${x.pw}% (Z = ${zb})، و${vals(1)}، ونسبة انسحاب متوقعة ${dr}%. العينة المطلوبة: ${n1} مشاركاً في كل مجموعة، والمجموع ${2 * n1}.`;
  return { n: 2 * n1, per: n1, steps, say, sayAr };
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
  en: { intro: 'Introduction', problem: 'Research Problem', obj: 'Research Objectives', signif: 'Significance of the Study', sites: 'Distribution of the Sample', vars: 'Study Variables', ask: 'Measurement of the Outcomes', limits: 'Limitations', rev: 'Review of Previous Studies', meth: 'Methodology', design: 'Study Design', setting: 'Setting and Population', sample: 'Sample and Sampling', sampleR: 'Search Strategy and Eligibility', size: 'Sample Size', interv: 'The Intervention', control: 'Control Group', random: 'Randomization and Allocation Concealment', outcomes: 'Outcomes', schedule: 'Measurement Schedule', tests: 'Statistical Test for Each Objective', defs: 'Operational Definitions', collect: 'Data Collection', analysis: 'Data Analysis', ethics: 'Ethical Considerations', time: 'Timeline', refs: 'References' },
  ar: { intro: 'المقدمة', problem: 'مشكلة البحث', obj: 'أهداف البحث', signif: 'أهمية الدراسة', sites: 'توزيع العينة', vars: 'متغيرات الدراسة', ask: 'طريقة قياس المتغيرات', limits: 'حدود الدراسة', rev: 'الدراسات السابقة', meth: 'المنهجية', design: 'تصميم الدراسة', setting: 'مكان الدراسة ومجتمعها', sample: 'العينة وطريقة اختيارها', sampleR: 'استراتيجية البحث ومعايير الاختيار', size: 'حجم العينة', interv: 'وصف التدخل', control: 'المجموعة الضابطة', random: 'العشوائية وإخفاء التوزيع', outcomes: 'المقاييس الأساسية والثانوية', schedule: 'مواعيد القياس', tests: 'الاختبار الإحصائي لكل هدف', defs: 'التعريفات الإجرائية', collect: 'جمع البيانات', analysis: 'تحليل البيانات', ethics: 'الاعتبارات الأخلاقية', time: 'الجدول الزمني', refs: 'المراجع' },
};
export const headsOf = (d) => H[d.lang === 'ar' ? 'ar' : 'en'];
export function assemble(d) {
  const h = headsOf(d), s = d.secs || {}, all = studies(d), hid = new Set(d.hid || []);
  const P = partsOf(d), rev = P.map((x, b) => s['rev' + b] && [x.t && x.t !== (P[b - 1] || {}).t ? `### ${x.t}` : '', s['rev' + b]].filter(Boolean).join('\n\n')).filter(Boolean).join('\n\n');
  const ss = sampleOf(d);
  const part = (k, md, lvl = '##') => (md && !hid.has(k) ? `${lvl} ${h[k]}\n\n${md}` : '');
  let body = [
    part('intro', s.intro), part('problem', s.problem), part('obj', s.obj), part('signif', s.signif), part('rev', rev),
    s.design && !hid.has('meth') ? [`## ${h.meth}`, part('design', s.design, '###'), part('setting', s.setting, '###'),
      d.design === 'review' ? `### ${h.sampleR}\n\n${s.sample}` : part('sample', s.sample, '###'),
      ss ? `### ${h.size}\n\n${d.lang === 'ar' ? ss.sayAr : ss.say}\n\n${ss.steps.map((x) => '- ' + x).join('\n')}`.trim() : '',
      part('sites', sitesPart(d), '###'), part('vars', varsPart(d), '###'), part('defs', defsPart(d), '###'), part('ask', askPart(d), '###'),
      ...(d.design === 'trial' ? ['interv', 'control', 'random', 'outcomes', 'schedule'].map((k) => part(k, trialPart(d, k, s[k]), '###')) : []),
      part('collect', d.design === 'trial' ? trialPart(d, 'collect', s.collect) : s.collect, '###'), part('analysis', s.analysis, '###'), TESTED.has(d.design) ? part('tests', testsOf(d), '###') : '', part('ethics', s.ethics, '###'), part('limits', s.limits, '###')].filter(Boolean).join('\n\n') : '',
    hid.has('time') ? '' : `## ${h.time}\n\n${timelineOf(d)}`,
  ].filter(Boolean).join('\n\n');
  // «[S3], [S7]» is written «[S3, S7]», one shape in the whole file
  for (let was = ''; was !== body;) { was = body; body = body.replace(/(\[\s*S\d+[^\][]*)\]\s*(?:[,،;]|and|و)?\s*\[(?=\s*S\d)/g, '$1, '); }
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
  return { title: titleIn(d), body: body + (refs ? `\n\n## ${h.refs}\n\n${refs}` : ''), cited: order.length };
}
// the cover lines under the title
export const coverOf = (d) => coverLines(writeSetup(d), d.lang === 'ar');
// what the check could not put right → [{ w: 'res' | 'name' | 'num', sec, study, x, have }]: which section, which study, which number.
// One saved before 2026-12-23 has the bare name or number
export function warnsOf(d) {
  const h = headsOf(d), all = studies(d), P = partsOf(d);
  return Object.entries(d.warn || {}).flatMap(([job, w]) => (w ? [...(w.un ? [{ w: 'un', sec: job === 'front' ? h.intro : job.startsWith('rev') ? [h.rev, (P[+job.slice(3)] || {}).t].filter(Boolean).join(': ') : h.meth, study: '', x: '', have: '' }] : []), ...['res', 'name', 'num', 'place'].flatMap((k) => (w[k] || []).map((y) => {
    const o = typeof y === 'object' ? y : k === 'res' ? { n: y } : { x: y }, s = all[o.n - 1], t = job.startsWith('rev') ? (P[+job.slice(3)] || {}).t : '';
    return { w: k, sec: job.startsWith('rev') ? [h.rev, t].filter(Boolean).join(': ') : h[job === 'front' ? o.i : job] || h.meth, study: s ? `${who(s) || s.t.slice(0, 60)} (${s.y || 'n.d.'})` : '', x: o.x || '', have: (o.have || []).join(', ') };
  }))] : []));
}
