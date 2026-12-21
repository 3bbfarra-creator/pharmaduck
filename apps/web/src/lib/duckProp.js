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
    voice: newVoice(), titles: [], title: '', chk: {}, keys: [], rq: '', found: [], pick: [], page: 0,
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
