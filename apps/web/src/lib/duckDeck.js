/* «برزنتيشن» in «Quack» (owner, 2026-12-21: «كيف ممكن نخليها تبني برزنتيشن كامل حسب ما يطلب المستخدم… بحيث انه لو
   الطالب ما بده تفاصيل معينة تبين يقدر يشيلها»). A request for a presentation opens a card in the chat
   (components/DuckDeck.jsx) instead of an answer:
   1. setup: topic, number of slides, language, audience, how much on each slide, the student's name (free, no question);
   2. the plan: one /duck/ask with mode 'deck' answers { title, sub, slides: [{ t, k }] } (JSON), which the student edits;
   3. the slides: /duck/ask with mode 'deckfill', FILL_N slides each, answers { slides: [{ n, t, pts, notes, src }] };
   4. the student hides what they don't want (a point, a slide, or a whole kind: notes, sources, pictures, numbers, the
      title, summary and references slides) and downloads a .pptx made here by pptxgenjs (loaded only then).
   Both worker modes use DECK_SYS (workers/transfer/src/duck.js) instead of the chat's rules. Pictures are only the site's
   own pictures of the sections a slide cites, never made up. */
import { chapters, searchNotes, words } from '@/lib/duck';
import { freshDes } from '@/lib/duckDesigns';

export const FILL_N = 4;
const DECK_IDS = 8;   // the most the worker reads (its DECK_IDS)
export const N_OPTS = [6, 8, 10, 12, 15];
export const LANGS = ['en', 'ar', 'mix'];
export const AUDS = ['doc', 'class', 'grad'];
export const DETAIL = { s: 3, m: 5, l: 7 };
export const THEMES = {
  duck: { bg: '0B1A13', title: '34D399', text: 'E8F5EE', accent: '34D399', muted: '9FB8AA', band: '12291D' },
  light: { bg: 'FFFFFF', title: '0F5132', text: '1F2937', accent: '10B981', muted: '6B7280', band: 'ECFDF5' },
  dusk: { bg: '150C22', title: 'F4D985', text: 'FFFFFF', accent: 'D9A73E', muted: 'B9AEC8', band: '1F1331' },
};
Object.assign(THEMES, {
  sea: { bg: '0A1A30', title: '5CC8FF', text: 'EAF4FF', accent: '38A3F5', muted: '9DB4CC', band: '102A4A' },
  sand: { bg: 'FFFBF4', title: '8A3714', text: '33231A', accent: 'B5532A', muted: '8A7566', band: 'F6ECDC' },
  rose: { bg: 'FFFFFF', title: '9D1D52', text: '34121F', accent: 'A32358', muted: '8C6A77', band: 'FBEFF3' },
});
THEMES.navy = THEMES.dusk;   // decks saved before «غروب» replaced «كحلي»
export const THEME_KEYS = ['duck', 'light', 'dusk', 'sea', 'sand', 'rose'];
// a slide's shape (lib/deckDraw.js draws each one): points, cards, steps in order, two things side by side, a big fact
export const LAYS = ['list', 'cards', 'steps', 'compare', 'key'];
// the icons a slide or a card may name (lib/deckDraw.js ICONS)
export const ICON_NAMES = ['pill', 'flask', 'heart', 'brain', 'bone', 'drop', 'micro', 'steth', 'syringe', 'shield', 'alert', 'pulse', 'dna', 'leaf',
  'baby', 'user', 'users', 'target', 'idea', 'book', 'list', 'search', 'atom', 'temp', 'lungs', 'food', 'factory', 'smoke', 'scale', 'clock',
  'check', 'no', 'up', 'down', 'zap', 'eye', 'spark', 'bug', 'hosp', 'test', 'chart', 'tox', 'hazard', 'gauge', 'layers', 'sun', 'hand'];
// a point: { h: its term or short heading, t: its line, c: its column in a comparison }; older decks kept plain strings
export const pOf = (x) => (x && typeof x === 'object' ? x : { h: '', t: String(x || ''), c: 0 });
export const ptText = (x) => { const p = pOf(x); return p.h && p.t ? `${p.h}: ${p.t}` : p.h || p.t; };
// what the student can hide; all shown at first
export const SHOW = ['cover', 'num', 'notes', 'src', 'pics', 'sum', 'refs'];

/* Is this message a request for a presentation? A presentation word, or «سلايدات» with a verb of making. */
const STRONG = /(برزنتيشن|بريزنتيشن|بريزينتيشن|برزنتاشن|بريزنتاشن|برزينتيشن|برزنتيشين|بريسنتيشن|presentation|عرض تقديمي|باوربوينت|باور بوينت|بوربوينت|بور بوينت|power ?point|\bpptx?\b|\bslides? deck\b)/i;
const SOFT = /(سلايدات|سلايد|شرائح|slides)/i;
const MAKE = /(اعمل|إعمل|اعملي|سوي|سوّي|سويلي|سوّيلي|ابني|إبني|ابنيلي|حضر|حضّر|حضرلي|جهز|جهّز|جهزلي|بدي|ساعدني|اكتب|اكتبلي|make|create|build|prepare|need|want|help|write|generate)/i;
export const deckAsk = (q) => STRONG.test(q) || (SOFT.test(q) && MAKE.test(q));

// the topic: the message without the words of asking, its count, and the little words left at its ends
const ASKW = new RegExp(`(^|\\s)[وبلف]?(${[STRONG.source, SOFT.source, MAKE.source, 'ممكن', 'لو سمحت', 'please', 'pls', 'plz', 'يا ?بط[هة]'].join('|')})(?=\\s|$|[؟?!.,،:])`, 'gi');
const ENDS = new Set(['عن', 'على', 'حول', 'بخصوص', 'موضوع', 'لموضوع', 'عرض', 'ل', 'لي', 'الي', 'إلي', 'فيه', 'في', 'كامل', 'كاملة', 'كامله', 'من', 'تبع',
  'about', 'on', 'for', 'me', 'a', 'an', 'the', 'topic', 'of', 'full', 'complete', 'with']);
export function topicOf(q) {
  const ws = String(q).replace(/[٠-٩\d]{1,2}\s*(سلايدات|سلايد|شرائح|شريحة|slides?)/gi, ' ').replace(ASKW, ' ').replace(ASKW, ' ')
    .replace(/[؟?!.،,:]+/g, ' ').split(/\s+/).filter(Boolean);
  while (ws.length && ENDS.has(ws[0].toLowerCase())) ws.shift();
  while (ws.length && ENDS.has(ws[ws.length - 1].toLowerCase())) ws.pop();
  return ws.join(' ').slice(0, 140);
}
// slides with a number in the message («10 سلايدات», «12 slides»)
export function countOf(q) {
  const m = String(q).replace(/[٠-٩]/g, (x) => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).match(/(\d{1,2})\s*(سلايد|سلايدات|شريح|شرائح|slide|صفح)/i);
  return m ? Math.max(3, Math.min(20, +m[1])) : 0;
}

export function newDeck(q, docName) {
  const n = countOf(q);
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    st: 'setup', topic: topicOf(q), n: n || 10, lang: /(?<!\p{L})(?:بال|ب|ال|لل)?عربي(?:ة|ه)?(?!\p{L})|\b(?:in|to) arabic\b/iu.test(q) ? 'ar' : 'en', aud: 'doc', det: 'm', who: '',
    doc: docName || '', theme: THEME_KEYS[Math.floor(Math.random() * THEME_KEYS.length)], des: freshDes('deck'), show: Object.fromEntries(SHOW.map((k) => [k, true])), hid: [], slides: {},
  };
}
// how many questions of the day it costs: the plan, then a request per FILL_N slides
export const costOf = (n) => 1 + Math.ceil(n / FILL_N);

const LANG_SAY = {
  en: 'English (titles, points and notes all in English)',
  ar: 'العربي الفصيح البسيط؛ المصطلح العلمي بالإنجليزي بيروح بـ h، و t جملة عربية',
  mix: 'العناوين بالإنجليزي؛ h المصطلح بالإنجليزي، و t جملة عربية بسيطة',
};
const AUD_SAY = {
  doc: 'عرض قدام الدكتور بالمحاضرة أو السمينار: علمي ومرتب',
  class: 'ديسكشن مع الطلاب: بسيط وفيه أمثلة وحالات',
  grad: 'مشروع تخرج: أكاديمي، مقدمة وأهداف وخلاصة واضحة',
};
const spec = (d) => [
  `الموضوع: ${d.topic}`,
  `اللغة: ${LANG_SAY[d.lang] || LANG_SAY.en}`,
  `الجمهور: ${AUD_SAY[d.aud] || AUD_SAY.doc}`,
  `عدد النقاط بكل سلايد: حوالي ${DETAIL[d.det] || 5}`,
  d.doc ? `ملف الطالب «${d.doc}» هو الأساس، والعرض عن محتواه.` : '',
  d.note ? `طلب الطالب (مهم): ${d.note}` : '',   // lib/duckEdit.js
].filter(Boolean).join('\n');

// what a deck on drugs has to say (owner, 2026-12-23: one on beta blockers had a slide on AV block and none on their types)
const PARTS = {
  mech: 'آلية العمل', class: 'التصنيف أو الأنواع مع أمثلة أدوية', uses: 'الاستعمالات', ae: 'الأعراض الجانبية', ci: 'موانع الاستعمال والتداخلات',
};
// a drug deck's parts that no slide has: the plan is asked for once more with them
export const lacks = (plan) => (plan && plan.drug && plan.slides.length >= 4 ? Object.keys(PARTS).filter((k) => !plan.slides.some((s) => (s.p || []).includes(k))) : []);
export const lackQ = (l) => `\n\nالخطة السابقة ناقصها: ${l.map((k) => PARTS[k]).join('، ')}. ضيفهم، وادمج أو احذف سلايد أبعد عن الموضوع عشان يضل العدد نفسه.`;
export const outlineQ = (d) => [
  `بدي برزنتيشن فيه ${d.n} سلايدات محتوى (غير سلايد العنوان والمراجع).`,
  spec(d),
  'رتّب السلايدات زي عرض حقيقي: مقدمة أو تعريف، بعدين المحتوى بترتيب منطقي (مثلاً: Pathophysiology, Diagnosis, Treatment…)، وآخر سلايد «Summary» أو «الخلاصة».',
  `drug: true إذا العرض عن دواء أو صنف أدوية كعلاج، غير هيك false (التسمّم فيه، تصنيعه، تاريخه: false، والخطة بتمشي على الموضوع نفسه). لما true الخطة لازم تغطي كل هدول: ${Object.entries(PARTS).map(([k, v]) => `${v} ("${k}")`).join('، ')}. اللي ما بيوسعه العدد ادمجه مع غيره بسلايد واحد وعنوانه بيحكي الاتنين. سلايد كامل عن مرض أو عرَض جانبي واحد بس بعد ما يتغطوا كلهم.`,
  'ما في سلايدين لنفس الفكرة: إذا عنوانين بيجاوبوا نفس السؤال ادمجهم، وحط مكان التاني فكرة جديدة.',
  'p لكل سلايد: قائمة الأجزاء اللي عنوانه بيغطيها من هدول، أو [] إذا ما بيغطي ولا وحدة.',
  'k لكل سلايد: "intro" أو "body" أو "case" أو "sum" (الأخير بس).',
  'الصيغة بالضبط:',
  `ic: أيقونة للعرض كله من هدول بس: ${ICON_NAMES.join(' ')}`,
  '{"title":"عنوان العرض","sub":"سطر تحت العنوان","ic":"pill","drug":true,"slides":[{"t":"عنوان السلايد","k":"body","p":["mech"]}]}',
].join('\n');

export const fillQ = (d, pos) => [
  `البرزنتيشن: «${d.plan.title}»${d.plan.sub ? ' — ' + d.plan.sub : ''}`,
  spec(d),
  'خطة العرض كاملة (للسياق):',
  d.plan.slides.map((s, k) => `${k + 1}. ${s.t}`).join('\n'),
  `اكتب هلأ السلايدات رقم ${pos.map((k) => k + 1).join('، ')} بس (n = رقمها بالخطة)، كل واحد بعنوانه من الخطة ونقاطه كلها عن هالعنوان، وما تكرر معلومة بسلايد تاني من الخطة.`,
  'سلايد «sum» نقاطه أهم الرسائل من العرض كله.',
  'ما تزيد درجة ما بالمصدر: severe أو significant أو always بس إذا المصدر قالها عن نفس الإشي.',
  ...pos.filter((k) => (d.plan.slides[k].p || []).length).map((k) => `سلايد ${k + 1} لازم يغطي: ${d.plan.slides[k].p.map((x) => PARTS[x]).join('، ')}.`),
  ...pos.filter((k) => d.plan.slides[k].note).map((k) => `بسلايد ${k + 1} الطالب طلب: ${d.plan.slides[k].note}`),
  [
    'كل سلايد إله شكل lay، اختاره حسب محتواه ونوّع (ما يكون أكتر من سلايدين ورا بعض بنفس الشكل):',
    '- "cards": 3–6 أفكار متوازية (أنواع، أسباب، مصادر، آثار، أعراض).',
    '- "steps": خطوات أو آلية بترتيب، 3–5 خطوات.',
    '- "compare": مقارنة بين شيئين: cols فيها اسمهم ["A","B"]، وكل نقطة فيها c = 0 للأول أو 1 للتاني، 2–4 نقاط لكل واحد.',
    '- "key": رقم أو حقيقة كبيرة: big (رقم أو كلمتين، ≤ 14 حرف، مثلاً "10–30 years") و bigT (سطر بيشرحها) و 2–3 نقاط.',
    '- "list": نقاط عادية لما ما بيزبط غيرها.',
  ].join('\n'),
  'كل نقطة {"h","t"}: h عنوانها أو مصطلحها (1–4 كلمات، ممكن فاضي بـ list)، و t سطر واحد قصير (≤ 14 كلمة). ما تخلط عربي وإنجليزي بنفس السطر: المصطلح الإنجليزي مكانه h.',
  't بينقرأ بعد h كجملة عنه: فاعله هو h نفسه، وكلامه عن h وعن عنوان السلايد بس. اللي بيخص مرض أو دواء أو مستقبِل تاني مكانه نقطة لحالها بعنوانها أو سلايد تاني.',
  `ic: أيقونة للسلايد من هدول بس: ${ICON_NAMES.join(' ')}. ونقطة بـ cards ممكن يكون إلها ic كمان.`,
  'الصيغة بالضبط:',
  '{"slides":[{"n":1,"t":"عنوان السلايد","lay":"cards","ic":"flask","pts":[{"h":"Metallothionein","t":"بروتين بيخزّن الكادميوم بالكبد والكلى","ic":"drop"}],"notes":"ملاحظات المتكلم","src":[1]},{"n":2,"t":"…","lay":"compare","cols":["Acute","Chronic"],"pts":[{"h":"","t":"…","c":0},{"h":"","t":"…","c":1}],"notes":"…","src":[]}]}',
].join('\n\n');

// the sections a deck reads: its topic, and each slide's own subject. Searched as one line, the slides together found what they
// share and not what each is about: the types of a class were in the notes, and the slide on them came out empty (2026-12-23)
const LOOK = { mech: 'mechanism of action', class: 'classification generations types selective', uses: 'indications', ae: 'adverse effects', ci: 'contraindications interactions' };
// a chapter's own section on what the slide says: «Loop diuretics» shares no word with «الآلية والحركية» of the chapter on diuretics, so the
// slide on the mechanism was written from a page on resistance to them (owner, 2026-12-24)
const TITLE = { mech: /mechanis|mode of action|dynamics/i, class: /class|types|generation|overview/i, uses: /\buses?\b|indication|choice/i, ae: /adverse|side.effect|toxicity/i, ci: /interaction|contraindicat|caution/i };
const PLAIN = new Set(words('drug drugs agent agents inhibitor inhibitors blocker blockers agonist agonists antagonist antagonists treatment therapy disease system the and of in'));
async function matesOf(topic, slides) {
  const tw = words(topic).filter((w) => !PLAIN.has(w)), re = slides.flatMap((s) => (s.p || []).map((x) => TITLE[x]));
  // a disease's slide has no such part: the chapter's section that shares a word of its title («Management…» was written from the
  // section on Zollinger–Ellison alone, 2026-12-25)
  const nw = slides.filter((s) => !(s.p || []).length).flatMap((s) => words(s.t).filter((w) => w.length > 3 && !tw.includes(w) && !PLAIN.has(w)));
  if (!tw.length || !(re.length || nw.length)) return [];
  const l = (await chapters()).map((c) => ({ c, n: tw.filter((w) => words(`${c.c} ${c.ce}`).includes(w)).length })).filter((x) => x.n), top = Math.max(0, ...l.map((x) => x.n));
  // two chapters at most, or the word is everybody's
  const best = l.filter((x) => x.n === top);
  return best.length > 2 ? [] : best.flatMap(({ c }) => c.ids.filter((_, k) => c.en.length === c.ids.length && (re.some((r) => r.test(c.en[k])) || words(c.en[k]).some((w) => nw.includes(w)))));
}
// what the worker looks for in the library: each slide's own subject
export const lookOf = (d, slides) => slides.map((s) => `${d.topic} ${(s.p || []).map((x) => LOOK[x].split(' ').slice(0, 3).join(' ')).join(' ') || s.t}`.slice(0, 120));
// `was`: the second try, deeper and with the sections the first one did not have in front
export async function idsOf(d, slides = [], route = '', was = null) {
  const qs = [d.topic, ...slides.map((s) => `${d.topic} ${s.t} ${(s.p || []).map((x) => LOOK[x]).join(' ')}`)];
  try {
    const l = await Promise.all(qs.map((q, k) => searchNotes(q.slice(0, 400), route, k ? (was ? 8 : 3) : 60))), out = new Set(await matesOf(d.topic, slides));
    // the sections named after the topic first: «β-blockers» itself came 12th, after every section that only mentions them
    const tw = words(d.topic), own = (x) => tw.length > 0 && tw.every((w) => words(`${x.h} ${x.en}`).includes(w));
    // …then the chapter named after it: «paracetamol toxicity» was written from tablets with codeine, not from the chapter on its poisoning (2026-12-24)
    const pw = (t) => words(String(t || '').replace(/poisoning|تسم[ّ]?م|سم[ّ]?ي[ّ]?ة/gi, ' toxicity ').replace(/\bdis(?:ease|order)s?\b|(?<!\p{L})(?:ال)?(?:مرض|امراض|أمراض)(?!\p{L})/giu, ' ')), cw = pw(d.topic), chap = (x) => cw.length > 1 && cw.every((w) => pw(`${x.c} ${x.ce}`).includes(w));
    [...l[0].filter(own).slice(0, 4), ...l.flat().filter(chap).slice(0, 14)].forEach((x) => out.add(x.i));
    for (let k = 0; k < (was ? 8 : 6); k++) l.forEach((x) => x[k] && out.add(x[k].i));
    const all = Array.from(out);
    return (was ? [...all.slice(0, 2), ...all.slice(2).filter((x) => !was.includes(x)).slice(0, DECK_IDS / 2), ...all.slice(2)].filter((x, k, a) => a.indexOf(x) === k) : all).slice(0, DECK_IDS);
  } catch { return []; }
}

// the AI's JSON, even wrapped in ``` or with a word before it, or with a trailing comma
export function jsonOf(a) {
  let t = String(a || '').replace(/```(?:json)?/gi, '').trim();
  const i = t.indexOf('{'), j = t.lastIndexOf('}');
  if (i < 0 || j <= i) return null;
  t = t.slice(i, j + 1);
  try { return JSON.parse(t); } catch { /* try again */ }
  try { return JSON.parse(t.replace(/,\s*([}\]])/g, '$1').replace(/[\u201C\u201D]/g, '"')); } catch { return null; }
}
// a plan's slide keeps its id when it is moved or others are removed, so what was built for it stays with it
export const sid = () => Math.random().toString(36).slice(2, 8);
const str = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);
export function planOf(j, d) {
  if (!j || !Array.isArray(j.slides)) return null;
  const slides = j.slides.map((s) => ({ i: sid(), t: str(s && (s.t || s.title), 120), k: ['intro', 'body', 'case', 'sum'].includes(s && s.k) ? s.k : 'body', p: (Array.isArray(s && s.p) ? s.p : []).filter((x) => PARTS[x]) }))
    .filter((s) => s.t).slice(0, 20);
  if (slides.length < 2) return null;
  return { title: str(j.title, 140) || d.topic, sub: str(j.sub, 160), ic: ICON_NAMES.includes(j.ic) ? j.ic : '', drug: j.drug === true, slides };
}
// the plan's slides still to write, FILL_N at a time: [[position…]…]
export function chunksOf(d) {
  const todo = d.plan.slides.map((p, k) => (d.slides[p.i] ? -1 : k)).filter((k) => k >= 0);
  const out = [];
  for (let k = 0; k < todo.length; k += FILL_N) out.push(todo.slice(k, k + FILL_N));
  return out;
}
// a fill's slides into the deck by the plan's slide ids: by number, else in order; src numbers become the sections they name
export function fillOf(j, pos, plan, src) {
  const got = j && Array.isArray(j.slides) ? j.slides : [];
  const out = {};
  got.forEach((s, k) => {
    if (!s) return;
    let n = Math.floor(+s.n) - 1;
    if (!pos.includes(n)) n = pos[k];
    if (n == null || !plan.slides[n] || out[plan.slides[n].i]) return;
    // another slide's title and points in this one's place: not written («Side Effects» came as a second «Introduction to Penicillins», 2026-12-30)
    const tt = (x) => str(x, 120).toLowerCase(), own = tt(s.t);
    if (own && own !== tt(plan.slides[n].t) && plan.slides.some((x) => tt(x.t) === own)) return;
    const pts = (Array.isArray(s.pts) ? s.pts : Array.isArray(s.points) ? s.points : []).map((x) => {
      const o = x && typeof x === 'object' ? x : { t: x };
      const t = str(o.t || o.text || o.d || '', 260).replace(/^[-•*\d.)\s]+/, '');
      const h = str(o.h || o.term || o.title || '', 70).replace(/[:：]\s*$/, '');
      const c = [1, '1', 'b', 'B'].includes(o.c) ? 1 : 0;
      return { h, t, c, ...(ICON_NAMES.includes(o.ic) ? { ic: o.ic } : {}) };
    }).filter((p) => p.t || p.h).slice(0, 9);
    if (!pts.length) return;
    let lay = LAYS.includes(s.lay) ? s.lay : 'list';
    const cols = Array.isArray(s.cols) ? s.cols.slice(0, 2).map((c) => str(c, 50)) : null;
    if (lay === 'compare' && !(cols && cols.length === 2 && pts.some((p) => p.c === 0) && pts.some((p) => p.c === 1))) lay = 'list';
    if (lay === 'key' && !str(s.big, 20)) lay = 'list';
    if ((lay === 'cards' || lay === 'steps') && pts.length < 2) lay = 'list';
    const shape = { lay, ic: ICON_NAMES.includes(s.ic) ? s.ic : '' };
    if (lay === 'compare') shape.cols = cols;
    if (lay === 'key') { shape.big = str(s.big, 20); shape.bigT = str(s.bigT, 140); }
    const refs = (Array.isArray(s.src) ? s.src : []).map((x) => (src || []).find((y) => y.n === +x)).filter(Boolean)
      .map((y) => ({ h: y.h, s: y.s, c: y.c || '', k: y.k || '', im: (y.im || [])[0] || null }));
    out[plan.slides[n].i] = { t: str(s.t, 120) || plan.slides[n].t, pts, notes: str(s.notes, 900), refs, ...shape };
  });
  return out;
}

/* ===== writing the slides ===== */
const MIN_PTS = 3, ARB = /[\u0621-\u064A]/;
// a slide in the deck's language: its lines are Arabic, or none is
const inLang = (s, lang) => { const n = s.pts.filter((x) => ARB.test(x.t)).length; return lang === 'en' ? n === 0 : n >= s.pts.filter((x) => x.t).length / 2; };
const okSlide = (s, lang) => !!s && s.pts.length >= MIN_PTS && inLang(s, lang);
// two tries of one slide: the one in the right language, and the points of both when neither has enough
function better(a, b, lang) {
  if (!a || !b) return a || b;
  if (inLang(a, lang) !== inLang(b, lang)) return inLang(a, lang) ? a : b;
  const [x, y] = b.pts.length >= a.pts.length ? [b, a] : [a, b];
  if (x.pts.length >= MIN_PTS || x.lay === 'compare') return x;
  const had = new Set(x.pts.map((p) => (p.h || p.t).toLowerCase()));
  return { ...x, pts: [...x.pts, ...y.pts.filter((p) => !had.has((p.h || p.t).toLowerCase()))].slice(0, 5), refs: [...x.refs, ...y.refs.filter((q) => !x.refs.some((z) => z.h === q.h))] };
}
// the last slide, when it sums the deck up; and that slide from the others: the first point of each, then the second while there is room
const isSumUp = (p) => p.k === 'sum' || /^\W*(?:summary|conclusions?|take[- ]?(?:home|away)|key (?:points|messages)|الخلاصة|خلاصة|ملخص|الخاتمة)/i.test(p.t);
export function sumUp(plan, slides) {
  const had = plan.slides.slice(0, -1).map((p) => ({ p, s: slides[p.i] })).filter((x) => x.s && x.s.pts.some((y) => y.t)), out = [];
  const body = had.filter((x) => x.p.k !== 'intro').length >= 3 ? had.filter((x) => x.p.k !== 'intro') : had;
  for (let k = 0; k < 3 && out.length < (body.length > 5 ? 6 : 5); k++) body.forEach((x) => { const y = x.s.pts.filter((z) => z.t)[k]; if (y && out.length < 6) out.push({ at: body.indexOf(x), y, x }); });
  if (out.length < MIN_PTS) return null;
  out.sort((a, b) => a.at - b.at);
  const refs = out.flatMap((o) => o.x.s.refs || []);
  return { t: plan.slides[plan.slides.length - 1].t, pts: out.map((o) => ({ h: o.y.h || '', t: o.y.t, c: 0 })), notes: '', refs: refs.filter((r, k) => refs.findIndex((z) => z.h === r.h && z.s === r.s) === k), lay: 'list', ic: 'check' };
}
const redoQ = (d) => `\n\nمهم: المحاولة السابقة طلعت ناقصة أو نقاطها ما كانت عن عنوان السلايد. كل نقطة بتجاوب عنوان سلايدها نفسه. كل سلايد من هدول ${MIN_PTS} نقاط على الأقل، كل نقطة إلها سطر بالمقاطع المعطاة، ولغة كل النقاط: ${LANG_SAY[d.lang] || LANG_SAY.en}.`;
/* All the slides left, FILL_N at a time. A slide that came out empty, with fewer than three points or in another language is written
   once more by itself with other sections of the notes, free, before it is said to have no source (owner, 2026-12-23: three slides
   «had no source», and one tap on «كمّل الباقي» wrote them from the notes).
   ask(q, { ids, redo }) → the worker's answer · on({ slides, … }) after each part → the deck's new fields */
export async function writeDeck(d, { ask, route = '', on = () => {}, say = () => {}, rest = [20, 40], nap = (ms) => new Promise((ok) => { setTimeout(ok, ms); }) }) {
  const cur = { slides: { ...d.slides }, rev: Object.keys(d.slides || {}).length ? d.rev : undefined, nosrc: [], left: d.left, nums: d.nums || [] };
  const slideAt = (k) => d.plan.slides[k];
  const part = async (pos, ids, redo) => {
    let r;
    // every free model busy: waited for, and asked again by itself
    for (let k = 0; !r; k++) try { r = await ask(fillQ(d, pos) + (redo ? redoQ(d) + '\n\nJSON فقط.' : ''), { ids, redo, pos, look: lookOf(d, pos.map(slideAt)) }); } catch (e) { if (e.code !== 'busy' || k >= rest.length) throw e; await nap(rest[k] * 1000); }
    const rev = (r.chk && r.chk.rev) || null;
    if (rev) cur.rev = { out: ((cur.rev || {}).out || 0) + (rev.out || 0), un: ((cur.rev || {}).un || 0) + (rev.n && (!rev.by || rev.un) ? 1 : 0) };
    if (typeof r.left === 'number') cur.left = r.left;
    // numbers the sources never say (workers/transfer/src/duckTrust.js numCheck): listed on the card to check
    if (r.chk && r.chk.nums) cur.nums = Array.from(new Set([...cur.nums, ...r.chk.nums.map((x) => x.n)])).slice(0, 20);
    return { got: fillOf(jsonOf(r.a), pos, d.plan, r.src), cut: !!(rev && rev.cut) };
  };
  // two chunks at a time (owner, 2026-12-27: six slides took two minutes); what one of them wrote stays when the other fails
  const chunk = async (pos) => {
    say(Object.keys(cur.slides).length + 1);
    const ids = await idsOf(d, pos.map(slideAt), route), one = await part(pos, ids);
    let { got } = one;
    const weak = pos.filter((k) => !okSlide(got[slideAt(k).i], d.lang));
    let cut = one.cut;
    let tried = true;
    if (weak.length) {
      try {
        const two = await part(weak, await idsOf(d, weak.map(slideAt), route, ids), true);
        weak.forEach((k) => { const i = slideAt(k).i, s = better(got[i], two.got[i], d.lang); if (s) got = { ...got, [i]: s }; });
        cut = cut || two.cut;
        // one that is still not written: each alone, once more, before it is said to have no source (owner, 2026-12-24)
        for (const k of weak.filter((x) => !got[slideAt(x).i])) { const three = await part([k], await idsOf(d, [slideAt(k)], route), true); got = { ...three.got, ...got }; cut = cut || three.cut; }
      } catch (e) { if (!Object.keys(got).length) throw e; tried = false; }   // nobody answered, which is not «no source»: «كمّل الباقي» writes it
    }
    if (!Object.keys(got).length && !cut) { const e = new Error('bad'); e.code = 'bad'; throw e; }
    if (cut && tried) cur.nosrc = [...cur.nosrc, ...pos.map((k) => slideAt(k).i).filter((i) => !got[i])];
    Object.assign(cur.slides, got);
    on({ ...cur, slides: { ...cur.slides } });
  };
  // the summary is made of the slides themselves: searched for by its title, one on migraine came as «remove the patient from the source and
  // decontaminate» (owner's trial, 2026-12-30)
  const end = d.plan.slides[d.plan.slides.length - 1], own = d.plan.slides.length > 3 && !end.note && !cur.slides[end.i] && isSumUp(end);
  const left = chunksOf({ ...d, plan: own ? { ...d.plan, slides: d.plan.slides.slice(0, -1) } : d.plan, slides: cur.slides });
  let bad = null;
  const line = async () => { while (left.length && !bad) { try { await chunk(left.shift()); } catch (e) { bad = bad || e; } } };
  await Promise.all([line(), line()]);
  if (bad) throw bad;
  if (own) { const s = sumUp(d.plan, cur.slides); if (s) { cur.slides[end.i] = s; on({ ...cur, slides: { ...cur.slides } }); } else cur.nosrc = [...cur.nosrc, end.i]; }
  return cur;
}
// all of it from outside the notes: only when no slide was proven from them
export const allOut = (d) => !!d.rev && d.rev.out > 0 && !Object.values(d.slides || {}).some((s) => (s.refs || []).length);

/* ===== the .pptx ===== */
export const fileName = (d) => (str(d.plan && d.plan.title, 60) || 'presentation').replace(/[\\/:*?"<>|]+/g, '').trim() + '.pptx';
// the slides the student kept: hidden slides and points left out, the summary slide only when shown
export function keptOf(d) {
  const hid = new Set(d.hid || []);
  const sl = d.slides || {};
  return (d.plan ? d.plan.slides : []).map((p) => ({ t: p.t, kind: p.k, k: p.i, s: sl[p.i] }))
    .filter((x) => x.s && !hid.has(`s${x.k}`) && !(x.kind === 'sum' && !d.show.sum))
    .map((x) => ({ ...x, pts: x.s.pts.filter((_, j) => !hid.has(`p${x.k}.${j}`)) }));
}
export function refsOf(d, kept) {
  const seen = new Map();
  kept.forEach((x) => x.s.refs.forEach((r) => {
    const line = r.k === 'lib' ? `${r.s || r.c} — سلايدات المادة` : `${r.s}${r.c ? ' — ' + r.c : ''} — ${r.h}`;
    if (!seen.has(line)) seen.set(line, 1);
  }));
  return Array.from(seen.keys());
}
// six to a slide, which fit at a size that is read from a seat: ten on one ran off its end
const REF_N = 6;
export const refPages = (l) => { const m = Math.ceil(l.length / REF_N), n = Math.ceil(l.length / (m || 1)); return Array.from({ length: m }, (_, k) => l.slice(k * n, k * n + n)); };
// the editable PowerPoint: lib/deckPptx.js · the drawn one: lib/deckDraw.js
