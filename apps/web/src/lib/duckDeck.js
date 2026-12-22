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
import { searchNotes } from '@/lib/duck';
import { freshDes } from '@/lib/duckDesigns';

export const FILL_N = 4;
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
    st: 'setup', topic: topicOf(q), n: n || 10, lang: 'en', aud: 'doc', det: 'm', who: '',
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

export const outlineQ = (d) => [
  `بدي برزنتيشن فيه ${d.n} سلايدات محتوى (غير سلايد العنوان والمراجع).`,
  spec(d),
  'رتّب السلايدات زي عرض حقيقي: مقدمة أو تعريف، بعدين المحتوى بترتيب منطقي (مثلاً: Pathophysiology, Diagnosis, Treatment…)، وآخر سلايد «Summary» أو «الخلاصة».',
  'k لكل سلايد: "intro" أو "body" أو "case" أو "sum" (الأخير بس).',
  'الصيغة بالضبط:',
  `ic: أيقونة للعرض كله من هدول بس: ${ICON_NAMES.join(' ')}`,
  '{"title":"عنوان العرض","sub":"سطر تحت العنوان","ic":"pill","slides":[{"t":"عنوان السلايد","k":"intro"}]}',
].join('\n');

export const fillQ = (d, pos) => [
  `البرزنتيشن: «${d.plan.title}»${d.plan.sub ? ' — ' + d.plan.sub : ''}`,
  spec(d),
  'خطة العرض كاملة (للسياق):',
  d.plan.slides.map((s, k) => `${k + 1}. ${s.t}`).join('\n'),
  `اكتب هلأ السلايدات رقم ${pos.map((k) => k + 1).join('، ')} بس (n = رقمها بالخطة)، كل واحد بعنوانه من الخطة، وما تكرر معلومة بسلايد تاني من الخطة.`,
  'سلايد «sum» نقاطه أهم الرسائل من العرض كله.',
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
  `ic: أيقونة للسلايد من هدول بس: ${ICON_NAMES.join(' ')}. ونقطة بـ cards ممكن يكون إلها ic كمان.`,
  'الصيغة بالضبط:',
  '{"slides":[{"n":1,"t":"عنوان السلايد","lay":"cards","ic":"flask","pts":[{"h":"Metallothionein","t":"بروتين بيخزّن الكادميوم بالكبد والكلى","ic":"drop"}],"notes":"ملاحظات المتكلم","src":[1]},{"n":2,"t":"…","lay":"compare","cols":["Acute","Chronic"],"pts":[{"h":"","t":"…","c":0},{"h":"","t":"…","c":1}],"notes":"…","src":[]}]}',
].join('\n\n');

// the sections a deck reads: its topic (and the plan's titles), searched like a question
export async function idsOf(d, extra = '', route = '') {
  try { return (await searchNotes(`${d.topic} ${extra}`.slice(0, 400), route, 6)).map((x) => x.i); } catch { return []; }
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
  const slides = j.slides.map((s) => ({ i: sid(), t: str(s && (s.t || s.title), 120), k: ['intro', 'body', 'case', 'sum'].includes(s && s.k) ? s.k : 'body' }))
    .filter((s) => s.t).slice(0, 20);
  if (slides.length < 2) return null;
  return { title: str(j.title, 140) || d.topic, sub: str(j.sub, 160), ic: ICON_NAMES.includes(j.ic) ? j.ic : '', slides };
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

/* ===== the .pptx ===== */
const W = 13.333, H = 7.5;
async function picOf(url) {
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    const b = await r.blob();
    if (!/^image\//.test(b.type)) return null;
    const data = await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); });
    const size = await new Promise((ok) => { const im = new Image(); im.onload = () => ok([im.naturalWidth, im.naturalHeight]); im.onerror = () => ok([4, 3]); im.src = data; });
    return { data: String(data).replace(/^data:/, ''), w: size[0] || 4, h: size[1] || 3 };
  } catch { return null; }
}
const fit = (p, x, y, w, h) => { const k = Math.min(w / p.w, h / p.h); const pw = p.w * k, ph = p.h * k; return { x: x + (w - pw) / 2, y: y + (h - ph) / 2, w: pw, h: ph }; };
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
    const line = r.k === 'lib' ? `${r.c} — ${r.s}` : `${r.s}${r.c ? ' — ' + r.c : ''} — ${r.h}`;
    if (!seen.has(line)) seen.set(line, 1);
  }));
  return Array.from(seen.keys());
}

// the editable PowerPoint (text boxes, the device's own fonts); the drawn one is lib/deckDraw.js
export async function buildPptx(d) {
  const { default: Pptx } = await import('pptxgenjs');
  const T = THEMES[d.theme] || THEMES.duck;
  const rtl = d.lang !== 'en';
  const face = rtl ? 'Arial' : 'Calibri';
  const al = rtl ? 'right' : 'left';
  const p = new Pptx();
  p.layout = 'LAYOUT_WIDE';
  p.rtlMode = rtl;
  p.title = d.plan.title;
  p.author = d.who || 'PharmaDuck';
  p.company = 'PharmaDuck';
  const txt = (o) => ({ fontFace: face, color: T.text, align: al, rtlMode: rtl, lang: rtl ? 'ar-SA' : 'en-US', ...o });
  const kept = keptOf(d);
  const num = (s) => { if (d.show.num) s.slideNumber = { x: rtl ? 0.4 : W - 1.0, y: H - 0.55, w: 0.6, h: 0.35, fontFace: face, fontSize: 11, color: T.muted, align: rtl ? 'left' : 'right' }; };

  if (d.show.cover) {
    const s = p.addSlide();
    s.background = { color: T.bg };
    s.addShape(p.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.18, fill: { color: T.accent }, line: { color: T.accent } });
    s.addText(d.plan.title, txt({ x: 0.8, y: 2.1, w: W - 1.6, h: 1.7, fontSize: 44, bold: true, color: T.title, valign: 'bottom', fit: 'shrink' }));
    if (d.plan.sub) s.addText(d.plan.sub, txt({ x: 0.8, y: 3.9, w: W - 1.6, h: 0.8, fontSize: 22, color: T.text, valign: 'top' }));
    s.addShape(p.ShapeType.rect, { x: rtl ? W - 2.8 : 0.8, y: 4.85, w: 2.0, h: 0.06, fill: { color: T.accent }, line: { color: T.accent } });
    const by = [d.who, new Date().toLocaleDateString(rtl ? 'ar' : 'en-GB', { year: 'numeric', month: 'long' })].filter(Boolean).join(' · ');
    s.addText(by, txt({ x: 0.8, y: 5.1, w: W - 1.6, h: 0.5, fontSize: 16, color: T.muted }));
  }
  const pics = {};
  if (d.show.pics) {
    await Promise.all(kept.map(async (x) => {
      const im = x.s.refs.map((r) => r.im).find(Boolean);
      if (im) { const got = await picOf(im[0]); if (got) pics[x.k] = { ...got, cap: im[rtl ? 1 : 2] || im[1] || '' }; }
    }));
  }
  kept.forEach((x) => {
    const s = p.addSlide();
    s.background = { color: T.bg };
    s.addShape(p.ShapeType.rect, { x: 0, y: 0, w: W, h: 1.25, fill: { color: T.band }, line: { color: T.band } });
    s.addShape(p.ShapeType.rect, { x: rtl ? W - 0.62 : 0.5, y: 0.35, w: 0.12, h: 0.6, fill: { color: T.accent }, line: { color: T.accent } });
    s.addText(x.s.t || x.t, txt({ x: rtl ? 0.5 : 0.8, y: 0.2, w: W - 1.4, h: 0.9, fontSize: 30, bold: true, color: T.title, valign: 'middle', fit: 'shrink' }));
    const pic = pics[x.k];
    const bw = pic ? 7.6 : W - 1.3;
    const bx = pic && rtl ? W - 0.6 - bw : 0.65;
    const big = x.pts.length <= 4 ? 22 : x.pts.length <= 6 ? 19 : 17;
    if (x.pts.length) {
      s.addText(x.pts.map((t) => ({ text: ptText(t), options: { bullet: rtl ? { characterCode: '25CF', indent: 18 } : { indent: 18 }, breakLine: true } })),
        txt({ x: bx, y: 1.55, w: bw, h: H - 2.45, fontSize: big, valign: 'top', paraSpaceAfter: 10, fit: 'shrink' }));
    }
    if (pic) {
      const px = rtl ? 0.6 : W - 0.6 - 4.5;
      s.addImage({ data: pic.data, ...fit(pic, px, 1.65, 4.5, 4.3) });
      if (pic.cap) s.addText(pic.cap, txt({ x: px, y: 6.0, w: 4.5, h: 0.45, fontSize: 11, color: T.muted, align: 'center' }));
    }
    if (d.show.src && x.s.refs.length) {
      const line = (rtl ? 'المصدر: ' : 'Source: ') + Array.from(new Set(x.s.refs.map((r) => (r.k === 'lib' ? r.c : r.s)))).join(' · ');
      s.addText(line, txt({ x: rtl ? 1.2 : 0.65, y: H - 0.6, w: W - 2.0, h: 0.4, fontSize: 10, color: T.muted }));
    }
    if (d.show.notes && x.s.notes) s.addNotes(x.s.notes);
    num(s);
  });
  const refs = refsOf(d, kept);
  if (d.show.refs && refs.length) {
    const s = p.addSlide();
    s.background = { color: T.bg };
    s.addShape(p.ShapeType.rect, { x: 0, y: 0, w: W, h: 1.25, fill: { color: T.band }, line: { color: T.band } });
    s.addText(rtl ? 'المراجع' : 'References', txt({ x: rtl ? 0.5 : 0.8, y: 0.2, w: W - 1.4, h: 0.9, fontSize: 30, bold: true, color: T.title, valign: 'middle' }));
    s.addText(refs.map((t, k) => ({ text: `${k + 1}. ${t}`, options: { breakLine: true } })),
      txt({ x: 0.65, y: 1.55, w: W - 1.3, h: H - 2.3, fontSize: 15, valign: 'top', paraSpaceAfter: 6, fit: 'shrink' }));
    num(s);
  }
  await p.writeFile({ fileName: fileName(d) });
}
