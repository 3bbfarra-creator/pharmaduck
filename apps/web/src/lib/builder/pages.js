/* «أضف شي جديد» (owner, 2026-12-13: «زر بالموقع انه يضيف حاجات جديدة مش موجودة… جواه يبدا المطور يبني شغلات معينة
   بباله + قسم الألعاب كيف هيتم شمله مع خيار المطور»، وجوابه «الاثنين»: قوالب جاهزة وصفحات حرّة).
   A developer makes a page of their own at /dev/new: from a ready template, or an empty page, out of blocks:
     sec   «قسم شرح»       the shared notes format (points, terms, comparison, steps, key line) and, if chosen, a moving
                            scene from the four templates of public/challenge/scenes/steps.js (steps, cycle, compare, organ)
     quiz  «أسئلة»          multiple choice, with the right answer and a line on why
     game  «لعبة»           one of the challenge games (components/BuiltGames.jsx), its rounds written by hand
     mol   «جزيئات 3D»      molecules from PubChem by name (lib/builder/mols.js)
     img   «صورة»           an https picture with a caption
     link  «زر لصفحة»       a button to a page of the site
   The page is saved like a built challenge (workers/transfer/src/devchal.js, ch.kind = 'page'): a developer's draft, the
   owner publishes. Its grp says where it shows: 'pgy12' / 'pgy34' / 'pgy5' a card in that year on /challenges, 'pgg' a card
   on /games, 'pgl' only its link (/c/<slug>). The games: the hand-made game blocks, plus the same recipes as a built
   challenge run on the page's notes (lib/builder/games.js), with the same developer choice (page.games: off, drop). */
import { hash } from './rules';
import { allGames, gamesOf, ORGS } from './games';
import { parseSdf, partsOf, sdfOf } from './mols';

export const PG_GROUPS = [['pgy12', 'التحديات: سنة 1 و2'], ['pgy34', 'التحديات: سنة 3 و4'], ['pgy5', 'التحديات: سنة 5'], ['pgg', 'صفحة الألعاب'], ['pgl', 'رابط بس']];
export const isPage = (m) => !!m && /^pg/.test(m.grp || '') && !/^g-/.test(m.slug || '');   // «g-…» are games of «صانع الألعاب»
export const pageYear = (grp) => (/^pgy/.test(grp || '') ? grp.slice(2) : null);   // 'pgy34' → 'y34'

let seq = 0;
export const newId = () => `b${Date.now().toString(36)}${(seq++).toString(36)}`;

/* ---------- the blocks a page is made of ---------- */
export const NOTE_KINDS = [
  ['pts', 'نقاط', () => ({ k: 'pts', t: '', i: ['', '', ''] })],
  ['terms', 'مصطلحات', () => ({ k: 'terms', i: [['', ''], ['', ''], ['', '']] })],
  ['vs', 'جدول مقارنة', () => ({ k: 'vs', th: ['', '', ''], rows: [['', '', ''], ['', '', '']] })],
  ['steps', 'خطوات', () => ({ k: 'steps', i: [['', ''], ['', ''], ['', '']] })],
  ['key', 'معلومة مهمة', () => ({ k: 'key', b: '' })],
];
export const SCENES = [['', 'بدون'], ['steps', 'الخطوات'], ['cycle', 'الدورة'], ['compare', 'المقارنة'], ['organ', 'العضو المتأثر']];
export const SCENE_ORGANS = [['brain', 'الدماغ'], ['heart', 'القلب'], ['lung', 'الرئة'], ['liver', 'الكبد'], ['kidney', 'الكلية'], ['gut', 'الأمعاء'], ['nerve', 'الأعصاب'], ['bone', 'العظم']];

/* a hand-made game: its rows and how they become the player's items (the same shapes the recipes make) */
const T = (x) => String(x == null ? '' : x).trim();
const lines = (x) => T(x).split(/\n+/).map(T).filter(Boolean);
export const GAME_FORMS = {
  match: { name: 'وصّل المصطلح بمعناه', min: 3, cols: [['a', 'المصطلح'], ['b', 'معناه']],
    items: (rows) => rows.filter((r) => T(r.a) && T(r.b)).map((r) => ({ key: hash(r.a + r.b), a: T(r.a), b: T(r.b) })) },
  class: { name: 'شو صنفه؟', min: 3, cols: [['a', 'الدواء'], ['b', 'صنفه']],
    items: (rows) => rows.filter((r) => T(r.a) && T(r.b)).map((r) => ({ key: hash(r.a + r.b), a: T(r.a), b: T(r.b) })) },
  tf: { name: 'صح ولا غلط؟', min: 4, cols: [['q', 'الجملة'], ['a', 'صح ولا غلط', ['صح', 'غلط']], ['e', 'ليش (اختياري)']],
    items: (rows) => rows.filter((r) => T(r.q)).map((r) => ({ key: hash(r.q), q: T(r.q), a: r.a === 'غلط' ? 1 : 0, e: T(r.e) })) },
  chain: { name: 'رتّب + كرت دخيل', min: 1, cols: [['t', 'العنوان'], ['i', 'الخطوات بالترتيب (كل خطوة بسطر)', 'area'], ['decoy', 'الكرت الدخيل (اختياري)']],
    items: (rows) => rows.map((r) => ({ key: hash(r.t + r.i), t: T(r.t), i: lines(r.i).slice(0, 8), decoy: T(r.decoy) || null })).filter((x) => x.t && x.i.length >= 3) },
  twin: { name: 'فرّق بينهم', min: 1, cols: [['t', 'العنوان'], ['a', 'الأول'], ['b', 'التاني'], ['ia', 'خانات الأول (كل وحدة بسطر)', 'area'], ['ib', 'خانات التاني (كل وحدة بسطر)', 'area']],
    items: (rows) => rows.map((r) => ({ key: hash(r.t + r.a + r.b), t: T(r.t), a: T(r.a), b: T(r.b), items: [...lines(r.ia).map((x) => [x, 0]), ...lines(r.ib).map((x) => [x, 1])] }))
      .filter((x) => x.a && x.b && x.items.length >= 4) },
  arrow: { name: 'فوق ولا تحت؟', min: 4, cols: [['line', 'الجملة'], ['w', 'الكلمة اللي بتنشال (من الجملة)'], ['a', 'بيزيد ولا بيقل', ['بيزيد', 'بيقل']]],
    items: (rows) => rows.filter((r) => T(r.line) && T(r.w) && T(r.line).includes(T(r.w)))
      .map((r) => ({ key: hash(r.line), t: T(r.line).replace(T(r.w), '____'), w: T(r.w), a: r.a === 'بيقل' ? -1 : 1, line: T(r.line) })) },
  clinic: { name: 'عيادة: قرينة قرينة', min: 1, cols: [['ans', 'الجواب'], ['clues', 'القرائن (كل وحدة بسطر، من الأصعب للأسهل)', 'area'], ['wrong', 'خيارات غلط (كل وحدة بسطر)', 'area']],
    items: (rows) => rows.map((r) => {
      const wrong = lines(r.wrong).slice(0, 3), o = [T(r.ans), ...wrong].sort((x, y) => hash(x).localeCompare(hash(y)));
      return { key: hash(r.ans + r.clues), clues: lines(r.clues).slice(0, 6), o, a: o.indexOf(T(r.ans)) };
    }).filter((x) => x.a >= 0 && x.o[x.a] && x.clues.length >= 2 && x.o.length >= 3) },
  why: { name: 'ليش بيصير هيك؟', min: 3, cols: [['q', 'الشي اللي بيصير'], ['ans', 'السبب الصح'], ['wrong', 'أسباب غلط (كل وحدة بسطر)', 'area']],
    items: (rows) => rows.map((r) => {
      const o = [T(r.ans), ...lines(r.wrong).slice(0, 3)].sort((x, y) => hash(x).localeCompare(hash(y)));
      return { key: hash(r.q), k: 'why', q: T(r.q), o, a: o.indexOf(T(r.ans)), line: `${T(r.q)}: ${T(r.ans)}` };
    }).filter((x) => x.q && x.a >= 0 && x.o[x.a] && x.o.length >= 3) },
  body: { name: 'خريطة الجسم', min: 1, cols: [['t', 'الشي اللي بيأذي (دواء أو سم)'], ['yes', 'الأعضاء', ORGS.map((o) => o[1]), 'multi'], ['why', 'ليش (اختياري)']],
    items: (rows) => rows.map((r) => {
      const yes = ORGS.filter((o) => (r.yes || []).includes(o[1])).map((o) => o[0]);
      return { key: hash(r.t + yes.join()), t: T(r.t), yes, why: Object.fromEntries(yes.map((id) => [id, T(r.why)])) };
    }).filter((x) => x.t && x.yes.length >= 1) },
};
export const emptyRow = (g) => Object.fromEntries(GAME_FORMS[g].cols.map(([k, , opt, type]) => [k, type === 'multi' ? [] : Array.isArray(opt) ? opt[0] : '']));
export const gameItems = (b) => { try { return GAME_FORMS[b.g] ? GAME_FORMS[b.g].items(b.rows || []) : []; } catch { return []; } };

export const BLOCKS = [
  ['sec', 'قسم شرح', 'نقاط، مصطلحات، جدول، خطوات، ومشهد متحرك', () => ({ k: 'sec', id: newId(), h: '', en: '', blocks: [NOTE_KINDS[0][2]()], scene: '', organ: 'liver' })],
  ['quiz', 'أسئلة', 'اختيار من متعدد مع الجواب والشرح', () => ({ k: 'quiz', id: newId(), t: '', qs: [emptyQ(), emptyQ(), emptyQ()] })],
  ['game', 'لعبة', 'وحدة من ألعاب التحديات، إنت بتكتب جولاتها', () => ({ k: 'game', id: newId(), g: 'match', t: '', rows: [emptyRow('match'), emptyRow('match'), emptyRow('match')] })],
  ['mol', 'جزيئات 3D', 'أسماء أدوية، والجزيئات بتيجي من PubChem', () => ({ k: 'mol', id: newId(), names: '', mols: [] })],
  ['img', 'صورة', 'رابط صورة (https) وسطر تحتها', () => ({ k: 'img', id: newId(), u: '', cap: '' })],
  ['link', 'زر لصفحة', 'زر بيفتح صفحة بالموقع', () => ({ k: 'link', id: newId(), t: '', to: '/' })],
];
export function emptyQ() { return { q: '', o: ['', '', '', ''], a: 0, e: '' }; }
export const blockOf = (k) => BLOCKS.find((b) => b[0] === k)[3]();
const noteOf = (k) => NOTE_KINDS.find((n) => n[0] === k)[2]();

/* ---------- the ready templates ---------- */
const sec = (h, kinds, scene) => ({ ...blockOf('sec'), h, blocks: kinds.map(noteOf), scene: scene || '' });
const game = (g, n, t = '') => ({ ...blockOf('game'), g, t, rows: Array.from({ length: n }, () => emptyRow(g)) });
export const TEMPLATES = [
  { id: 'lesson', name: 'درس قصير', sub: 'قسم شرح، وبعده أسئلة', grp: 'pgy34', make: () => [sec('', ['pts', 'terms', 'key']), { ...blockOf('quiz'), t: 'اختبر حالك' }] },
  { id: 'terms', name: 'بطاقات مصطلحات', sub: 'مصطلحات ولعبة «وصّل» بتنعمل منها لحالها', grp: 'pgy34', make: () => [{ ...sec('', ['terms']), blocks: [{ k: 'terms', i: Array.from({ length: 6 }, () => ['', '']) }] }] },
  { id: 'compare', name: 'مقارنة بين شغلتين', sub: 'جدول ومشهد «المقارنة» ولعبة «فرّق بينهم»', grp: 'pgy34', make: () => [sec('', ['vs'], 'compare'), game('twin', 1)] },
  { id: 'steps', name: 'آلية أو تسلسل', sub: 'خطوات ومشهد «الخطوات» ولعبة «رتّب»', grp: 'pgy34', make: () => [{ ...sec('', ['steps'], 'steps'), blocks: [{ k: 'steps', i: Array.from({ length: 4 }, () => ['', '']) }] }, game('chain', 1)] },
  { id: 'case', name: 'حالة مريض', sub: 'لعبة «قرينة قرينة» وأسئلة على الحالة', grp: 'pgy5', make: () => [game('clinic', 2), { ...blockOf('quiz'), t: 'أسئلة على الحالة' }] },
  { id: 'quiz', name: 'بنك أسئلة', sub: 'أسئلة اختيار من متعدد بس', grp: 'pgy34', make: () => [{ ...blockOf('quiz'), qs: Array.from({ length: 5 }, emptyQ) }] },
  { id: 'game', name: 'لعبة جديدة', sub: 'لعبة لحالها بتبين بصفحة الألعاب', grp: 'pgg', make: () => [game('match', 5)] },
  { id: 'mol', name: 'جزيئات 3D', sub: 'أدوية بتلفّها وبتعرف أجزاءها', grp: 'pgg', make: () => [blockOf('mol')] },
];
export const emptyPage = (grp = 'pgy34') => ({ kind: 'page', slug: '', title: '', en: '', icon: '📘', grp, sub: '', blocks: [], games: { off: {}, drop: {} } });
export const fromTemplate = (id) => { const t = TEMPLATES.find((x) => x.id === id); return { ...emptyPage(t.grp), tpl: id, blocks: t.make() }; };

/* ---------- the page as a challenge, for the notes, the scenes and the games' recipes ---------- */
const NAMES = { steps: ['الخطوات', 'The steps'], cycle: ['الدورة', 'The cycle'], compare: ['المقارنة', 'Side by side'], organ: ['العضو المتأثر', 'The organ'] };
const clean = (b) => {
  if (b.k === 'pts') return { k: 'pts', ...(T(b.t) ? { t: T(b.t) } : {}), i: b.i.map(T).filter(Boolean) };
  if (b.k === 'terms') return { k: 'terms', i: b.i.filter(([x, y]) => T(x) && T(y)).map(([x, y]) => [T(x), T(y)]) };
  if (b.k === 'steps') return { k: 'steps', i: b.i.filter(([x, y]) => T(x) || T(y)).map(([x, y]) => [T(x) || T(y), T(x) ? T(y) : '']) };
  if (b.k === 'vs') return { k: 'vs', th: b.th.map(T), rows: b.rows.filter((r) => T(r[0])).map((r) => r.map(T)) };
  if (b.k === 'key') return { k: 'key', b: T(b.b) };
  return b;
};
const filled = (b) => (b.k === 'key' ? !!b.b : b.k === 'vs' ? b.rows.length > 0 : b.i.length > 0);
/* the scene template's data, from the section's own blocks; null when there is not enough */
export function sceneOf(s, slug) {
  if (!s.scene) return null;
  const inner = s.blocks.map(clean);
  const base = { kind: s.scene, title: T(s.h) || T(s.en), titleEn: T(s.en), organ: s.organ || 'liver', tab: NAMES[s.scene] };
  let tpl = null;
  if (s.scene === 'steps' || s.scene === 'cycle') { const b = inner.find((x) => x.k === 'steps' && x.i.length >= 3); if (b) tpl = { ...base, steps: b.i.slice(0, 6) }; }
  if (s.scene === 'compare') {
    const b = inner.find((x) => x.k === 'vs' && x.th.length >= 3 && x.rows.length >= 2);
    if (b) tpl = { ...base, cols: [[b.th[1], ''], [b.th[2], '']], rows: b.rows.slice(0, 4).map((r) => [r[0], r[1] || '—', r[2] || '—']) };
  }
  if (s.scene === 'organ') { const b = inner.find((x) => x.k === 'pts' && x.i.length >= 3); if (b) tpl = { ...base, fx: b.i.slice(0, 5).map((x) => [x, '']) }; }
  return tpl ? { scene: `tpl-${hash(`${slug || 'page'}|${s.id}`)}`, tpl } : null;
}
export function asChallenge(p) {
  const sections = p.blocks.filter((b) => b.k === 'sec').map((s) => {
    const sc = sceneOf(s, p.slug);
    return { id: s.id, ch: 'p', h: T(s.h), en: T(s.en), blocks: s.blocks.map(clean).filter(filled), ...(sc ? { scene: sc.scene, tpl: sc.tpl } : {}) };
  });
  return { slug: p.slug, title: p.title, en: p.en, chapters: [{ id: 'p', t: p.title }], sections, questions: [], past: [], games: p.games };
}
export const autoGames = (p) => allGames(asChallenge(p));
export const autoPlayable = (p) => gamesOf(asChallenge(p));

/* molecules by name, from PubChem (the same parser and parts as the challenges' «الجزيئات 3D») */
export async function molsByName(names, say) {
  const list = [...new Set(String(names || '').split(/[,،\n]+/).map((x) => T(x).toLowerCase()).filter(Boolean))].slice(0, 12);
  const out = [];
  for (const [k, d] of list.entries()) {
    if (say) say(`عم بجيب ${d}… (${k + 1} من ${list.length})`);
    const x = parseSdf(await sdfOf(d).catch(() => ''));
    if (!x || x.a.length < 3 || x.a.length > 90) continue;
    out.push({ d, cid: x.cid, a: x.a, b: x.b, p: partsOf(x) });
  }
  return out;
}

/* ---------- checks before saving and publishing ---------- */
export function problemsOf(p) {
  const out = [];
  if (!T(p.title)) out.push('اكتب عنوان للصفحة.');
  if (!p.blocks.length) out.push('الصفحة فاضية: زيد قسم أو لعبة.');
  p.blocks.forEach((b, i) => {
    const n = `البلوك ${i + 1}`;
    if (b.k === 'sec') {
      if (!T(b.h) && !T(b.en)) out.push(`${n}: القسم بدو عنوان.`);
      if (!b.blocks.map(clean).some(filled)) out.push(`${n}: القسم فاضي.`);
      if (b.scene && !sceneOf(b, p.slug)) out.push(`${n}: مشهد «${(SCENES.find((s) => s[0] === b.scene) || [])[1]}» بدو ${b.scene === 'compare' ? 'جدول مقارنة بعمودين وصفّين على الأقل' : b.scene === 'organ' ? 'نقاط (3 على الأقل)' : 'خطوات (3 على الأقل)'}.`);
    }
    if (b.k === 'quiz') {
      const ok = b.qs.filter((q) => T(q.q) && q.o.filter(T).length >= 2 && T(q.o[q.a]));
      if (!ok.length) out.push(`${n}: ما في ولا سؤال كامل (السؤال، خيارين على الأقل، والجواب الصح مش فاضي).`);
    }
    if (b.k === 'game') { const f = GAME_FORMS[b.g], c = gameItems(b).length; if (c < f.min) out.push(`${n}: لعبة «${f.name}» فيها ${c} جاهز، وبدها ${f.min} على الأقل.`); }
    if (b.k === 'mol' && !(b.mols || []).length) out.push(`${n}: اكبس «جيب من PubChem» عشان تيجي الجزيئات.`);
    if (b.k === 'img' && !/^https:\/\/[^\s"'<>]+$/.test(T(b.u))) out.push(`${n}: رابط الصورة لازم يبدأ بـ https://`);
    if (b.k === 'link' && (!T(b.t) || !/^\/[a-z0-9/_?=&.-]*$/i.test(T(b.to)))) out.push(`${n}: الزر بدو كلمة ورابط بالموقع بيبدأ بـ /`);
  });
  return out;
}
export const quizQs = (b) => b.qs.filter((q) => T(q.q) && q.o.filter(T).length >= 2 && T(q.o[q.a]))
  .map((q) => { const o = q.o.map(T); const keep = o.map((x, i) => [x, i]).filter(([x]) => x); return { q: T(q.q), o: keep.map(([x]) => x), a: keep.findIndex(([, i]) => i === q.a), e: T(q.e) }; });
