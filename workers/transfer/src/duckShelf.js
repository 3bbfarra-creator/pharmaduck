// The Drive library by subject and lecture (owner, 2026-12-31: «بس بيشرح المواد اللي الها تحديات… كواك قرأ كل سلايدات الدرايف يعني اكيد عنده
// شرح كل المواد»): the tools that take a chapter («اشرح شابتر»، «شو المهم»، البطاقات، الخطة…) knew only the chapters of the challenges' notes.
// Here a file of slides is a chapter, a file with the whole course is cut into its own chapters, and a topic is the run of slides about it.
//   chapter = { s: subject as Drive has it, r: the file's link, c: name, at: [[first piece, last], …], n: pieces }
// POST /duck/shelf {}            → { subs: [[s, chapters' files, pieces], …] }
//                  { s }         → { list }                                      a subject's chapters
//                  { at }        → { ids, hs, ls } or { list } for a whole course's file
//                  { ws, t, q, n } → { pick } | { list, all } | {}               ws: the topic's folded words · t: as written · q: the message · n: its chapter number
import { words, fold } from './duckText.js';
import { searchIndex, PER_FILE } from './duckLib.js';

const BIG = 45;        // more pieces than this is a course, not a chapter
const PART = 14;       // a course with no chapter titles is cut into parts of about this many
const RUN = 24;
const LISTED = 40;
const L_ID = /^l:(\d{1,8})$/;
export const libId = (x) => typeof x === 'string' && L_ID.test(x);

const digits = (s) => String(s).replace(/[٠-٩]/g, (x) => '٠١٢٣٤٥٦٧٨٩'.indexOf(x));
const ORD = Object.entries({ 1: 'اول|اولى|first|one|i', 2: 'ثاني|تاني|ثانيه|تانيه|second|two|ii', 3: 'ثالث|تالت|ثالثه|تالته|third|three|iii', 4: 'رابع|رابعه|fourth|four|iv', 5: 'خامس|خامسه|fifth|five|v', 6: 'سادس|سادسه|sixth|six|vi', 7: 'سابع|سابعه|seventh|seven|vii', 8: 'ثامن|تامن|ثامنه|eighth|eight|viii', 9: 'تاسع|تاسعه|ninth|nine|ix', 10: 'عاشر|عاشره|tenth|ten|x' })
  .reduce((m, [n, l]) => { l.split('|').forEach((w) => m.set(w, +n)); return m; }, new Map());
const HEAD = /(?<![\p{L}])(chapter|chap|ch|lecture|lec|unit|(?:ال)?(?:شابتر|تشابتر|فصل|محاضر[ةه]|وحد[ةه]|باب))\s*(?:رقم)?\s*[-–_.:#(]*\s*(\d{1,2}(?:\s*[,،&]\s*\d{1,2})*(?!\d)|[\p{L}]+)/iu;
// the chapter's number in a file's name or a slide's title: [3], or [4, 5, 6] for «lecture 4,5,6»
export function numsOf(name) {
  const m = digits(name).match(HEAD);
  if (!m) { const k = digits(name).match(/^\s*(?:copy of\s+)?(?:c|file|exp(?:eriment)?)\s*[-_.]?(\d{1,2})(?!\d)/i); return k ? [+k[1]] : []; }
  if (/^\d/.test(m[2])) return m[2].split(/\D+/).filter(Boolean).map(Number).filter((x) => x > 0);
  const n = ORD.get(m[2].toLowerCase().replace(/[أإآ]/g, 'ا').replace(/^ال/, '').replace(/ة$/, 'ه').replace(/ى$/, 'ي')) || ORD.get(m[2].toLowerCase().replace(/[أإآ]/g, 'ا').replace(/^ال/, '')); return n ? [n] : [];
}
export const subjName = (s) => String(s).split(' · ').pop().trim();
export const fileName = (c) => String(c).replace(/[\u200e\u200f\u2066-\u2069]/g, '').replace(/\.(pdf|pptx?|docx?|ppsx?)(?=\s|$|[\u0600-\u06FF])/gi, ' ').replace(/^\s*(?:copy of\s+)+/i, '').replace(/\belaine\b|𝓔𝓵𝓪𝓲𝓷𝓮/gi, ' ').replace(/\bsearchable\b/gi, ' ')
  .replace(/\(\d\)|\[\d\]/g, ' ').replace(/[-–\s]*(?<!\d)\d{1,2}[-/]\d{1,2}[-/]\d{4}(?!\d)/g, ' ').replace(/[\p{Extended_Pictographic}\ufe0e\ufe0f♡♥☻]/gu, ' ').replace(/_+/g, ' ').replace(/\s+/g, ' ').replace(/^[\s.\-–,:]+|[\s.\-–,:]+$/g, '').trim();
const LABEL = new Set(words('chapter chap ch lecture lec unit file part شابتر الشابتر فصل الفصل محاضرة وحدة جزء slides سلايدات copy').concat([...ORD.keys()].map(fold)));
const says = (name) => words(digits(name)).filter((w) => !LABEL.has(w) && !/^\d+$/.test(w) && w.length > 2);
// A book's page in Arabic starts in the middle of a sentence: its title is the first heading on it («أولاً: …», «المبحث الثاني: …», «2. …»)
const AR_HEAD = /^(?:(?:[أا]ولا?|ثانيا?|ثالثا?|رابعا?|خامسا?|سادسا?|سابعا?|ثامنا?|تاسعا?|عاشرا?)[ًَ]?[اً]*\s*[:.\-–]|(?:ال)?(?:مبحث|مطلب|درس|محور|فرع)\s|(?:\d{1,2}|[أ-ي])\s?[.\-–)]\s*[\u0621-\u064A]{2})/;
const arHead = (t) => { const l = String(t || '').split('\n').map((x) => x.replace(/\s+/g, ' ').trim()), i = l.findIndex((x) => x.length > 7 && x.length < 64 && AR_HEAD.test(x) && !/[.،؛»]$/.test(x)); if (i < 0) return ''; const x = l[i].replace(/^(?:\d{1,2}|[أ-ي])\s?[.\-–)]\s*/, ''); return (/^المبحث\s+\S+$/.test(x) && l[i + 1] && l[i + 1].length < 60 ? `${x}: ${l[i + 1]}` : x).replace(/[\s:]+$/, ''); };
// a slide's title: its first line that says something
export function titleOf(t) {
  const x = lineOf(t), long = /[\u0621-\u064A]/.test(x) && (x.endsWith('…') || x.length > 50 || /[.،؛»]$/.test(x));
  return (long && arHead(t)) || x;
}
function lineOf(t) {
  for (const l of String(t || '').split('\n').slice(0, 6)) {
    const x = l.replace(/^[\s•▪◦●\-–*.\d)("”؟،»]+/, '').replace(/\s+/g, ' ').trim().replace(/^([^()]+)\)$/, '$1');
    if (/^[^a-z\u0600-\u06FF]+$/.test(x)) { const w = x.split(' '); if (w.length > 1 && w.filter((y) => y.length <= 3).length / w.length >= 0.3) continue; }   // what OCR made of a logo: «PILAIR MLA CIE OTIC AIL»
    // «EEE)», «Oxidation:»: a bracket with no partner is a line cut off, and the title ends before its colon
    if (/^([A-Za-z])\1+\W*$/.test(x) || (x.includes(')') && !x.includes('('))) continue;
    if (x.length < 4 || (x.match(/\p{L}/gu) || []).length < x.length * 0.55 || /^(?:dr|prof|د|أ\.?د|by|page|slide)\b\.?|^د\.|www\.|https?:|\b(?:MD|MPH|PhD|MSc|BSc|Pharm\.?D)\b|university|جامعة|كلية|faculty|copyright|©/i.test(x)) continue;
    if (/[:：]$/.test(x) && x.length > 5) return x.replace(/[\s:：]+$/, '');
    return x.length > 64 ? x.slice(0, 62).replace(/\s+\S*$/, '') + '…' : x;
  }
  return '';
}
// a whole heading before a sentence of an Arabic page cut short
const nameOf = (ts) => ts.find((x) => x && !/[\u0600-\u06FF].*…$/.test(x)) || ts.find(Boolean);
const spanOf = (hs) => { const m = hs.map((h) => String(h).match(/^(\S+)\s+(\d+)(?:–(\d+))?$/)).filter(Boolean); if (!m.length) return ''; const a = Math.min(...m.map((x) => +x[2])), z = Math.max(...m.map((x) => +(x[3] || x[2]))); return a === z ? `${m[0][1]} ${a}` : `${m[0][1]} ${a}–${z}`; };

const JUNK = /assignment|\breports?\b|homework|تقرير|واجب|بحث|作业|project|بروبوزال|proposal/i, SUM = /elaine|𝓔𝓵|تلخيص|ملخص|summary|انترو/i;
// the rows of one subject, or of all → its chapters: files, those that are parts of one chapter together
export function filesOf(rows) {
  const out = [], at = new Map();
  for (const f of rows) {
    if (f.n < 2 && f.len < 400) continue;   // a list of videos
    const name = fileName(f.c), nums = numsOf(name), own = says(name), k = nums.length === 1 && !own.length ? `${f.s}|${nums[0]}` : '';
    if (k && at.has(k)) { const x = at.get(k); x.at.push([f.a, f.b]); x.n += f.n; x.len += f.len; continue; }
    const x = { s: f.s, r: f.r, c: name || subjName(f.s), at: [[f.a, f.b]], n: f.n, len: f.len, nums, bare: !own.length, last: JUNK.test(f.c) ? 2 : SUM.test(f.c) ? 1 : 0 };
    if (k) { x.c = x.c.replace(/\s+\d$/, (m) => (nums[0] === +m && !/\d.*\d$/.test(x.c) ? m : '')); at.set(k, x); }
    out.push(x);
  }
  return out;
}
const inOrder = (l) => l.sort((a, z) => a.last - z.last || (a.nums[0] || 99) - (z.nums[0] || 99) || a.at[0][0] - z.at[0][0]);
export const chapterOf = (x) => ({ s: x.s, r: x.r, c: x.c, at: x.at, n: x.n });

// what comes after «الفصل الثالث»; a page's number or the scraps of a drawn title on the same line are left out
const afterMark = (t) => { const [a, ...l] = t.slice(0, 700).split('\n'); return /^\s*[\d٠-٩]+\s|[[\]|]/.test(a) && /[\u0621-\u064A]/.test(t) ? l.join('\n') : [a, ...l].join('\n'); };
// a whole course's file → its chapters, by the titles on its slides; one with none is cut into parts named by their first slide
export function splitCourse(f, rows) {
  const marks = [];
  rows.forEach((p, i) => {
    const top = String(p.t).slice(0, 200), m = digits(top).match(HEAD), ns = m && m.index < 90 ? numsOf(top) : [];
    const last = marks.at(-1);
    if (ns.length && ns[0] <= 30 && (!last || (ns[0] > last.n && ns[0] <= last.n + 3)) && (last || ns[0] <= 2)) marks.push({ n: ns[0], i, t: titleOf(afterMark(String(p.t).slice(m.index + m[0].length))) || titleOf(top) });
  });
  const cut = marks.length >= 3 && marks[0].i <= rows.length / 3 ? marks.map((m, k) => ({ i: k ? m.i : 0, c: `${/[\u0600-\u06FF]/.test(m.t) ? 'شابتر' : 'Ch'} ${m.n}${m.t && !/[\u0600-\u06FF].*…$/.test(m.t) ? ': ' + m.t : ''}`, nums: [m.n] })) : null;
  const n = Math.max(2, Math.round(rows.length / PART)), size = rows.length / n;
  const starts = cut || Array.from({ length: n }, (_, k) => { const i = Math.round(k * size); return { i, c: '', nums: [] }; });
  return starts.map((x, k) => {
    const l = rows.slice(x.i, k + 1 < starts.length ? starts[k + 1].i : rows.length), sp = spanOf(l.map((p) => p.h));
    const name = x.c || nameOf(l.slice(0, 4).map((p) => titleOf(p.t))) || `${f.c} ${k + 1}`;
    return l.length ? { s: f.s, r: f.r, c: name + (sp ? ` (${sp})` : ''), at: [[l[0].id, l.at(-1).id]], n: l.length, nums: x.nums, last: f.last || 0, of: f.c } : null;
  }).filter(Boolean);
}

// the subjects a message names. «النبات» is enough for «علم النبات», and a lab only when it says so
const WEAK = new Set(words('علم مقدمة في مساق مادة مختبر معمل لاب صيدلانية صيدلاني صيدلة دوائي علاج الصيدلة العلوم وظائف كيمياء مهارات دراسات ادوية قديم منهج دكتور science').concat(['1', '2', '3']));
const LAB = /مختبر|معمل|لاب(?![\p{L}])|\blab\b/iu;
const EN = { botany: 'نبات', pharmacognosy: 'عقاقير', biochemistry: 'كيمياء حيوية', cosmetic: 'مستحضرات تجميل', biostatistic: 'احصاء', statistic: 'احصاء', microbiology: 'احياء دقيقة', nutrition: 'تغذية', marketing: 'تسويق', management: 'إدارة', psychology: 'نفس', pharmacology: 'أدوية', toxicology: 'سموم', anatomy: 'تشريح', physic: 'فيزياء', biology: 'أحياء عامة', pathology: 'أمراض أنسجة', computer: 'حاسوب', biotechnology: 'تكنولوجيا حيوية', biopharmaceutic: 'صيدلة حيوية', فارما: 'أدوية', مايكرو: 'احياء دقيقة', عضوية: 'عضوية', بيولوجي: 'أحياء عامة', بيوكيمستري: 'كيمياء حيوية', اناتومي: 'تشريح' };
const enOf = new Map(Object.entries(EN).map(([k, v]) => [fold(k), words(v)]));
export function subjectsIn(subs, ws, said) {
  const has = new Set(ws.flatMap((w) => [w, ...(enOf.get(w) || [])])), dig = new Set((digits(said).match(/(?<!\d)[123](?!\d)/g) || [])), lab = LAB.test(said), out = [];
  const of = subs.map((s) => {
    const name = subjName(s), all = Array.from(new Set(words(name.replace(/\(\s*(?:د\.|منهج)[^)]*\)/g, ' ')).map((w) => fold(/^و/.test(w) && w.length > 4 ? w.slice(1) : w)))), own = all.filter((w) => !WEAK.has(w));
    return { s, name, all, key: own.length ? own : all.filter((w) => w !== fold('علم')) };
  });
  const df = (w) => of.filter((x) => x.key.includes(w)).length;
  for (const { s, name, all, key } of of) {
    if (LAB.test(name) !== lab) continue;
    const hit = key.filter((w) => has.has(w)), weak = all.filter((w) => has.has(w) && !key.includes(w));
    // half of its name, or a word few others have («السموم» is enough for «علم السموم وكيمياء الطب الشرعي»)
    if (!hit.length || (hit.length * 2 < key.length && !hit.some((w) => df(w) <= 3))) continue;
    out.push({ s, key: [...hit, ...weak], n: (digits(name).match(/\(\s*(\d)\s*\)/) || [])[1] || '', w: hit.length + weak.length * 0.5 + (hit.length / key.length) * 0.4 });
  }
  const top = Math.max(0, ...out.map((x) => x.w)), l = out.filter((x) => x.w >= top - 0.01), num = l.filter((x) => x.n && dig.has(x.n));
  return num.length && num.length < l.length ? num : l;
}

/* ---------- the reads ---------- */
let shelf = null, shelfAt = 0;
const HOUR = 3600 * 1000;
// one row for each file, kept in duck_meta so a new worker reads one row, not 15,000
async function files(env, now) {
  if (shelf && now - shelfAt < HOUR) return shelf;
  const m = new Map(((await env.DB.prepare("SELECT k, v FROM duck_meta WHERE k IN ('lib', 'shelf')").all()).results || []).map((x) => [x.k, x.v])), lib = m.get('lib') || '';
  let kept = null;
  try { kept = JSON.parse(m.get('shelf') || 'null'); } catch (e) { /* again */ }
  if (!kept || kept.lib !== lib) {
    const rows = (await env.DB.prepare(`SELECT s, c, r, MIN(id) AS a, MAX(id) AS b, COUNT(*) AS n, SUM(LENGTH(t)) AS len FROM duck_piece GROUP BY id / ${PER_FILE} ORDER BY a`).all()).results || [];
    kept = { lib, f: rows };
    if (rows.length) await env.DB.prepare('INSERT OR REPLACE INTO duck_meta (k, v) VALUES (?, ?)').bind('shelf', JSON.stringify(kept)).run().catch(() => {});
  }
  shelf = kept.f; shelfAt = now;
  return shelf;
}
const at = (l) => (Array.isArray(l) ? l : []).slice(0, 45).map((x) => (Array.isArray(x) ? x.map((y) => Math.floor(+y)) : [])).filter(([a, b]) => a >= 0 && b >= a && Math.floor(a / PER_FILE) === Math.floor(b / PER_FILE));
async function piecesIn(env, l, cut = 700) {
  const out = [];
  for (const [a, b] of l) out.push(...((await env.DB.prepare('SELECT id, h, SUBSTR(t, 1, ?) AS t, LENGTH(t) AS n FROM duck_piece WHERE id BETWEEN ? AND ? ORDER BY id').bind(cut, a, b).all()).results || []));
  return out;
}
// a file whose name says nothing («Lec3», «File1») takes the title of its slides too
async function named(env, l) {
  const bare = l.filter((x) => x.bare).slice(0, 45);
  if (!bare.length) return l;
  const ids = bare.flatMap((x) => [x.at[0][0], x.at[0][0] + 1]), t = new Map(((await env.DB.prepare(`SELECT id, SUBSTR(t, 1, 260) AS t FROM duck_piece WHERE id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all()).results || []).map((x) => [x.id, x.t]));
  bare.forEach((x) => { const h = [0, 1].map((k) => titleOf(t.get(x.at[0][0] + k))).find((y) => y && says(y).length); if (h) x.c = `${x.c}: ${h}`; });
  return l;
}
async function subject(env, all, s) {
  const l = inOrder(filesOf(all.filter((f) => f.s === s))), good = l.filter((x) => x.last < 2);
  const big = l.filter((x) => x.n > BIG), few = good.filter((x) => x.n <= BIG && !x.last).length < 3;
  // a course in one file: its chapters are the list
  const cut = few && big.length ? splitCourse(big[0], await piecesIn(env, big[0].at)) : [];
  return (await named(env, [...cut, ...l.filter((x) => !(cut.length && x === big[0]))])).slice(0, LISTED);
}

// the runs of slides about a topic, best first
export function runsOf(got, files, heads, ws) {
  const by = new Map(), info = new Map(files.map((f) => [Math.floor(f.a / PER_FILE), f])), out = [];
  got.forEach((x) => { const no = Math.floor(x.id / PER_FILE); if (info.has(no)) (by.get(no) || by.set(no, []).get(no)).push(x); });
  const inHead = (id) => { const h = new Set(words(heads.get(id) || '')); return ws.filter((w) => h.has(w)).length / ws.length; };
  for (const [no, l] of by) {
    l.sort((a, z) => a.id - z.id);
    let run = [];
    const end = () => { if (run.length) { while (run.length > 1 && run.at(-1).id - run[0].id >= RUN) (run[0].s < run.at(-1).s ? run.shift() : run.pop()); out.push({ f: info.get(no), a: run[0].id, b: run.at(-1).id, hits: run.length, head: Math.max(...run.map((x) => inHead(x.id))), s: run.reduce((n, x) => n + x.s * (1 + inHead(x.id)), 0) }); } run = []; };
    for (const x of l) { if (run.length && x.id - run.at(-1).id > 2) end(); run.push(x); }
    end();
  }
  const best = new Map();
  out.sort((a, z) => z.s - a.s).forEach((x) => { if (!best.has(x.f.a)) best.set(x.f.a, x); });
  return Array.from(best.values()).filter((x) => x.hits > 2 || x.head >= 0.5);
}

export async function shelfOf(env, body, now, { en, rowsOf }) {
  const all = await files(env, now);
  if (!all.length) return {};
  if (Array.isArray(body.at)) {
    const l = at(body.at), rows = await piecesIn(env, l);
    if (!rows.length) return {};
    const f = all.find((x) => x.a <= rows[0].id && x.b >= rows[0].id);
    if (rows.length > BIG && f && !body.all && l.length === 1) return { list: splitCourse({ ...f, c: fileName(f.c) }, rows).map(chapterOf) };
    return { ids: rows.map((x) => 'l:' + x.id), hs: rows.map((x) => titleOf(x.t)), ps: rows.map((x) => x.h), ls: rows.map((x) => x.n) };
  }
  if (body.s) return { list: (await subject(env, all, String(body.s).slice(0, 200))).map((x) => ({ ...chapterOf(x), len: x.len || x.n * 1000 })) };
  const subs = Array.from(new Set(all.map((f) => f.s)));
  if (!Array.isArray(body.ws)) return { subs: subs.map((s) => { const l = filesOf(all.filter((f) => f.s === s)); return [s, l.length, l.reduce((a, x) => a + x.n, 0)]; }).filter((x) => x[2] > 0) };

  const ws0 = Array.from(new Set(body.ws.map((w) => fold(String(w).slice(0, 40))).filter(Boolean))).slice(0, 14), topic = String(body.t || '').replace(/\s+/g, ' ').trim().slice(0, 60), said = digits(String(body.q || body.t || '').slice(0, 200)).replace(HEAD, ' '), num = Math.floor(+body.n) || Array.from(digits(String(body.q || '')).matchAll(new RegExp(HEAD.source, 'giu')), (m) => numsOf(m[0])[0]).find(Boolean) || Array.from(digits(String(body.q || '')).matchAll(/(?:فصل|شابتر|محاضر[ةه]|وحد[ةه])\s+(\S+)/gu), (m) => numsOf('فصل ' + m[1])[0]).find(Boolean) || 0;
  const inS = subjectsIn(subs, ws0, said), pool = inS.length ? all.filter((f) => inS.some((x) => x.s === f.s)) : all;
  const taken = new Set(inS.flatMap((x) => x.key)); enOf.forEach((v, k) => { if (v.some((w) => taken.has(w))) taken.add(k); });
  const ws = ws0.filter((w) => !(inS.length && (taken.has(w) || WEAK.has(w))) && !/^\d+$/.test(w));
  const give = (l) => (l.length === 1 ? { pick: chapterOf(l[0]) } : l.length ? { list: l.slice(0, 10).map(chapterOf) } : {});
  // «شابتر 3 مهارات الحاسوب»
  if (inS.length && !ws.length) {
    const lists = []; for (const x of inS.slice(0, 3)) lists.push(await subject(env, all, x.s));
    const l = lists.flat(), hit = num ? l.filter((x) => (x.nums || []).includes(num)) : [];
    if (hit.length) { const main = hit.filter((x) => x.last === Math.min(...hit.map((y) => y.last))); return give(main); }
    if (!l.length) return {};
    // all: the whole subject, for a tool that is asked about it: its lectures, or the course's file
    const of = inOrder(filesOf(pool.filter((f) => f.s === inS[0].s))).filter((x) => x.last === 0), small = of.filter((x) => x.n <= BIG), take = small.length >= 3 ? small : of;
    return { list: l.slice(0, LISTED).map(chapterOf), ...(take.length && !num ? { all: { s: inS[0].s, r: take[0].r, c: subjName(inS[0].s), at: take.flatMap((x) => x.at).slice(0, 45) } } : {}) };
  }
  if (!ws.length) return {};
  // by a file's name
  const cand = filesOf(pool).filter((x) => x.n <= BIG && x.last < 2).map((x) => { const w = words(x.c); return { x, k: ws.filter((y) => w.some((z) => z === y || (y.length > 5 && z.length > 5 && (z.startsWith(y.slice(0, -2)) || y.startsWith(z.slice(0, -2)))))).length / ws.length }; }).filter((x) => x.k >= 0.99);
  const main = cand.filter((x) => x.x.last === Math.min(...cand.map((y) => y.x.last))).map((x) => x.x);
  if (main.length === 1 || (main.length && new Set(main.map((x) => x.s)).size === 1 && main.length <= 6)) return give(main);
  // by what the slides say
  const get = (bs) => rowsOf(env, 'SELECT b, v FROM duck_word WHERE b IN (?)', bs), look = (l) => (l.length ? searchIndex(get, l, Math.max(1, Math.ceil(l.length * 0.6)), inS.length ? 4000 : 160) : []);
  const wsE = /^[a-z0-9]/.test(ws.join('')) ? [] : (await en(ws)).slice(0, 8), hold = new Set(pool.map((f) => Math.floor(f.a / PER_FILE)));
  const found = new Map();
  for (const l of [await look(ws), await look(wsE)]) l.filter((x) => hold.has(Math.floor(x.id / PER_FILE))).slice(0, 80).forEach((x) => { if (!(found.has(x.id) && found.get(x.id).s >= x.s)) found.set(x.id, x); });
  const got = Array.from(found.values()).sort((a, z) => z.s - a.s).slice(0, 90);
  const heads = new Map((await rowsOf(env, 'SELECT id, SUBSTR(t, 1, 130) AS t FROM duck_piece WHERE id IN (?)', got.map((x) => x.id))).map((x) => [x.id, x.t]));
  const runs = runsOf(got, pool, heads, [...ws, ...wsE]).slice(0, 5);
  if (!runs.length) return main.length ? give(main) : {};
  const lab = new Map((await rowsOf(env, 'SELECT id, h FROM duck_piece WHERE id IN (?)', runs.flatMap((x) => [x.a, x.b]))).map((x) => [x.id, x.h]));
  const l = runs.map((x) => {
    const whole = x.f.n <= BIG && (x.f.n <= 6 || x.hits >= x.f.n * 0.4), [a, b] = whole ? [x.f.a, x.f.b] : [x.a, Math.min(x.f.b, x.b + (x.b - x.a < 3 ? 1 : 0))];
    const sp = spanOf([lab.get(x.a), lab.get(x.b)].filter(Boolean)), name = fileName(x.f.c);
    return { s: x.f.s, r: x.f.r, c: whole ? name : `${topic}: ${name}${sp ? ` (${sp})` : ''}`, at: [[a, b]], n: b - a + 1, v: x.s };
  });
  const named2 = [...main, ...l.filter((x) => !main.some((y) => y.at[0][0] === x.at[0][0]))];
  if (!main.length && (l.length === 1 || l[0].v >= l[1].v * 1.6)) return { pick: chapterOf(l[0]) };
  return { list: named2.slice(0, 8).map(chapterOf) };
}
