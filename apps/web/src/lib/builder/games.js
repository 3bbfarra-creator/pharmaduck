/* The games of a built challenge («ابني تحدي», owner 2026-12-13: «افكار الالعاب وكيف هيكون نظامهم»).
   Every game is a recipe: what it takes from the slides' own blocks, and how much it needs before it shows. No AI: the
   wrong answers come from the same challenge, and every explanation is the slide's own line. The developer turns any game
   off, or drops one item from it, in the builder («الألعاب»); that choice is saved in the challenge as
     ch.games = { off: { <game id>: true }, drop: { <game id>: [item key, ...] }, on: { mol3d: true } }  (3D is off until turned on)
   and gamesOf() applies it, so the published challenge shows exactly what the developer kept.
   The players are in components/BuiltGames.jsx; the molecules of the 3D tab come from lib/builder/mols.js.
   GAMES also makes the «الألعاب» part of «قوانين الموقع» (rules.js), so every rule a developer reads is one the code applies. */

const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const words = (s) => norm(s).split(' ').filter(Boolean);
function hash(s) { let h = 2166136261; const t = norm(s); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
const title = (s) => norm(s.h) || norm(s.en);

/* the sentences of a section (points, 🔑 lines, definitions) with the section they came from */
function lines(ch) {
  const out = [];
  ch.sections.forEach((s) => s.blocks.forEach((b) => {
    if (b.k === 'pts') b.i.forEach((t) => out.push([s, norm(t)]));
    else if (b.k === 'key') out.push([s, norm(b.b)]);
    else if (b.k === 'terms') b.i.forEach(([t, d]) => out.push([s, norm(d)], [s, `${norm(t)}: ${norm(d)}`]));
  }));
  return out.filter(([, t]) => t && t.length <= 220);
}

/* ---- the recipes ---- */
const UP = /\b(increases?|increased|increasing|elevates?|elevated|raises?|raised|enhances?|enhanced|stimulates?|stimulated|potentiates?|potentiated|augments?)\b/gi;
const DOWN = /\b(decreases?|decreased|decreasing|reduces?|reduced|reducing|lowers?|lowered|inhibits?|inhibited|suppresses?|suppressed|diminishes?|diminished|blocks?|blocked|antagoni[sz]es?)\b/gi;
const SYMP = /\b(signs?|symptoms?|clinical (features?|picture|presentation|manifestations?)|manifestations?|presentation|presents? with|features)\b/i;
const TOXT = /\b(toxicity|poisoning|overdose|syndrome|intoxication)\b/i;
const HARM = /\b(toxic\w*|damage\w*|injur\w*|adverse|side[- ]effects?|failure|necros\w*|poison\w*|harm\w*|lesions?|impair\w*|dysfunction)\b|toxicity/i;
export const ORGS = [
  ['brain', 'الدماغ', /\b(brain|cerebr\w*|cns|neurotox\w*|seizures?|coma)\b/i],
  ['heart', 'القلب', /\b(heart|cardi\w*|myocard\w*|arrhythm\w*|qt)\b/i],
  ['lung', 'الرئة', /\b(lungs?|pulmonar\w*|respirator\w*|bronch\w*)\b/i],
  ['liver', 'الكبد', /\b(liver|hepat\w*)\b/i],
  ['kidney', 'الكلية', /\b(kidneys?|renal|nephr\w*)\b/i],
  ['gut', 'المعدة والأمعاء', /\b(gastr\w*|stomach|intestin\w*|bowel|gi|peptic)\b/i],
  ['blood', 'الدم ونخاع العظم', /\b(bone marrow|hemato\w*|haemato\w*|anemi\w*|anaemi\w*|thrombocytopeni\w*|agranulocyt\w*|leukopeni\w*|neutropeni\w*|bleeding)\b/i],
  ['bone', 'العظم', /\b(bones?|osteo\w*|skelet\w*)\b/i],
  ['ear', 'الأذن', /\b(ears?|ototox\w*|hearing)\b/i],
  ['eye', 'العين', /\b(eyes?|ocular|retin\w*|vision|visual)\b/i],
  ['skin', 'الجلد', /\b(skin|dermat\w*|cutaneous)\b/i],
  ['nerve', 'الأعصاب الطرفية', /\b(peripheral neuropath\w*|neuropath\w*|neuromuscular)\b/i],
];

function match(ch) {
  const seen = new Set();
  return ch.sections.flatMap((s) => s.blocks.filter((b) => b.k === 'terms').flatMap((b) => b.i))
    .filter(([t, d]) => t && d && d.length <= 140 && !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase()))
    .map(([t, d]) => ({ key: hash(t), a: norm(t), b: norm(d) }));
}

function tf(ch) {
  return ch.questions.filter((q) => q.kind === 'tf').map((q) => ({ key: q.id, q: q.q.replace(/^True or false:\s*/i, ''), a: q.a, e: q.e, sec: q.sec }));
}

function chain(ch) {
  const sets = [];
  ch.sections.forEach((s) => s.blocks.forEach((b) => {
    const i = b.k === 'steps' ? b.i.map(([t]) => norm(t)) : b.k === 'flow' ? b.i.map(norm) : null;
    if (i && i.length >= 3 && i.length <= 8 && new Set(i).size === i.length) sets.push({ key: hash(i.join('|')), sec: s.id, t: title(s), i });
  }));
  // the extra card: a step from another section's sequence, so it sounds right but does not belong
  return sets.map((x, k) => {
    const other = sets.filter((y) => y.sec !== x.sec).flatMap((y) => y.i).filter((t) => !x.i.includes(t));
    return { ...x, decoy: other.length ? other[(k * 7) % other.length] : null };
  });
}

function twin(ch) {
  const out = [];
  ch.sections.forEach((s) => s.blocks.forEach((b) => {
    if (b.k !== 'vs' || b.th.length < 3 || b.rows.length < 2) return;
    const A = norm(b.th[1]), B = norm(b.th[2]);
    if (!A || !B) return;
    const items = [];
    b.rows.forEach((r) => {
      const lab = norm(r[0]), x = norm(r[1]), y = norm(r[2]);
      if (!x || !y || x.toLowerCase() === y.toLowerCase()) return;
      [[x, 0], [y, 1]].forEach(([c, side]) => { if (c.length <= 90) items.push([lab ? `${lab}: ${c}` : c, side]); });
    });
    if (items.length >= 4) out.push({ key: hash(A + B + s.id), sec: s.id, t: title(s), a: A, b: B, items });
  }));
  return out;
}

function arrow(ch) {
  const out = [], seen = new Set();
  lines(ch).forEach(([s, t]) => {
    if (t.length < 25 || t.length > 170 || seen.has(t)) return;
    const up = t.match(UP) || [], down = t.match(DOWN) || [];
    if (up.length + down.length !== 1) return;
    seen.add(t);
    const w = (up[0] || down[0]);
    out.push({ key: hash(t), sec: s.id, t: t.replace(new RegExp(`\\b${w}\\b`, 'i'), '____'), a: up.length ? 1 : -1, w, line: t });
  });
  return out;
}

function clinic(ch) {
  const cases = [];
  ch.sections.forEach((s) => {
    const lists = s.blocks.filter((b) => (b.k === 'pts' || b.k === 'chips') && b.i.length >= 3);
    const b = lists.find((x) => SYMP.test(x.t || '')) || (TOXT.test(s.en || '') ? lists[0] : null);
    if (!b) return;
    const name = words(s.en || '').filter((w) => w.length >= 5).map((w) => w.toLowerCase().replace(/[^a-z]/g, '')).filter(Boolean);
    const clues = b.i.map(norm).filter((c) => c && c.length <= 110 && !name.some((w) => c.toLowerCase().includes(w))).slice(0, 6);
    if (clues.length >= 3) cases.push({ s, clues });
  });
  return cases.map(({ s, clues }) => {
    const pool = [...cases.filter((c) => c.s !== s).map((c) => c.s), ...ch.sections.filter((x) => x !== s && x.ch === s.ch), ...ch.sections.filter((x) => x !== s)];
    const o = [...new Set(pool.map(title))].filter((x) => x && x !== title(s)).slice(0, 3);
    if (o.length < 2) return null;
    const a = hash(s.id).charCodeAt(0) % (o.length + 1);
    o.splice(a, 0, title(s));
    return { key: hash(s.id + clues.join('|')), sec: s.id, clues, o, a, en: s.en };
  }).filter(Boolean);
}

const WHY = /^(.{12,130}?)[,\s]+(?:because(?: of)?|due to|as a result of|owing to|secondary to)\s+(.{5,130}?)[.;]?$/i;
const LEAD = /^(.{6,130}?)\s+(?:leads? to|results? in|causes?|produces?)\s+(.{5,130}?)[.;]?$/i;
function why(ch) {
  const pools = { why: [], lead: [] }, seen = new Set();
  lines(ch).forEach(([s, t]) => {
    if (seen.has(t) || /:\s/.test(t.slice(0, 40))) return;
    let m = t.match(WHY);
    if (m) { seen.add(t); pools.why.push({ sec: s.id, k: 'why', q: norm(m[1]), r: norm(m[2]), line: t }); return; }
    m = t.match(LEAD);
    if (m) { seen.add(t); pools.lead.push({ sec: s.id, k: 'lead', q: norm(m[1]), r: norm(m[2]), line: t }); }
  });
  const out = [];
  Object.values(pools).forEach((p) => {
    if (p.length < 4) return;
    p.forEach((x, i) => {
      const wrong = [...new Set(p.filter((y) => y !== x && y.r.toLowerCase() !== x.r.toLowerCase()).map((y) => y.r))];
      const o = [wrong[i % wrong.length], wrong[(i + 1) % wrong.length], wrong[(i + 2) % wrong.length]].filter((v, j, a) => v && a.indexOf(v) === j);
      const a = (i * 3) % (o.length + 1);
      o.splice(a, 0, x.r);
      out.push({ key: hash(x.line), sec: x.sec, k: x.k, q: x.q, o, a, line: x.line });
    });
  });
  return out;
}

function body(ch) {
  const out = [];
  ch.sections.forEach((s) => {
    const hit = {};
    lines(ch).filter(([x]) => x === s).forEach(([, t]) => {
      if (!HARM.test(t)) return;
      ORGS.forEach(([id, , re]) => { if (re.test(t) && !hit[id]) hit[id] = t; });
    });
    const yes = Object.keys(hit);
    if (yes.length >= 2) out.push({ key: hash(s.id + yes.join()), sec: s.id, t: title(s), en: s.en, yes, why: hit });
  });
  return out;
}

const CLASSQ = /^(.+?) belongs to which pharmacologic class\?$/;
function classes(ch) {
  const seen = new Set();
  return ch.questions.filter((q) => q.kind === 'drug' && CLASSQ.test(q.q) && q.a >= 0)
    .map((q) => ({ key: q.id, a: q.q.match(CLASSQ)[1], b: q.o[q.a], sec: q.sec }))
    .filter((x) => !seen.has(x.b.toLowerCase()) && seen.add(x.b.toLowerCase()));
}

/* id, name, the line under it, where it comes from (for «قوانين الموقع»), the least it needs, the recipe */
export const GAMES = [
  { id: 'match', name: 'وصّل المصطلح بمعناه', sub: 'مصطلح', from: 'من قوالب المصطلحات', min: 4, make: match },
  { id: 'tf', name: 'صح ولا غلط؟', sub: 'جملة على الوقت', from: 'من جمل «صح ولا غلط» المقلوبة', min: 6, make: tf },
  { id: 'chain', name: 'رتّب + كرت دخيل', sub: 'تسلسل', from: 'من الخطوات والتسلسلات (3 لـ 8)، والكرت الدخيل خطوة من تسلسل قسم ثاني', min: 1, make: chain },
  { id: 'twin', name: 'فرّق بينهم', sub: 'مقارنة', from: 'من جداول المقارنة (عمودين وصفّين أو أكثر): كل خانة لأي عمود؟', min: 1, make: twin },
  { id: 'arrow', name: 'فوق ولا تحت؟', sub: 'جملة', from: 'من الجمل اللي فيها كلمة زيادة أو نقصان وحدة بس (increase، reduce، inhibit …): الكلمة بتنشال وبتختار ↑ أو ↓', min: 5, make: arrow },
  { id: 'clinic', name: 'عيادة: قرينة قرينة', sub: 'حالة', from: 'من قوائم الأعراض والعلامات (signs، symptoms، clinical features) أو قائمة بقسم عن تسمم: القرائن بتطلع وحدة وحدة وبتحزر القسم', min: 1, make: clinic },
  { id: 'why', name: 'ليش بيصير هيك؟', sub: 'سؤال', from: 'من جمل «because / due to» و«leads to / causes» (4 أو أكثر من كل نوع): الخيارات الغلط أسباب ونتائج من جمل ثانية', min: 4, make: why },
  { id: 'body', name: 'خريطة الجسم', sub: 'قسم', from: 'من الجمل اللي بتذكر ضرر (toxic، damage، failure …) واسم عضو: قسم بيأذي عضوين أو أكثر', min: 1, make: body },
  { id: 'class', name: 'شو صنفه؟', sub: 'دواء', from: 'من أصناف الأدوية اللي جابها RxClass (NIH)', min: 4, make: classes },
];
export const MOL3D = { id: 'mol3d', name: 'الجزيئات 3D', from: 'مطفية بالأساس لأنها مش لكل المواد، والمطوّر بيشغّلها للتحدي اللي بدها. كل دواء بالشرائح بيعرفه RxClass: بنيته الثلاثية من PubChem، وأجزاؤه المهمة (OH، COOH، أمين، حلقة عطرية …) بتنعرف من الروابط نفسها' };

/* every game with its items, before the developer's choice (for the builder) */
export function allGames(ch) {
  return GAMES.map((g) => { let items = []; try { items = g.make(ch); } catch { items = []; } return { ...g, items }; });
}

/* what the student sees: the games the developer kept, each with enough items after the dropped ones */
export function gamesOf(ch) {
  const pick = ch.games || {}, off = pick.off || {}, drop = pick.drop || {};
  const out = {};
  allGames(ch).forEach((g) => {
    const items = g.items.filter((x) => !(drop[g.id] || []).includes(x.key));
    out[g.id] = !off[g.id] && items.length >= g.min ? items : null;
  });
  return out;
}

// the 3D tab is off until the developer turns it on for this challenge (owner, 2026-12-13: «ال 3D مش لكل المواد»): ch.games.on.mol3d
export const mol3dOn = (ch) => !!(((ch.games || {}).on || {}).mol3d);
export const molsOf = (ch) => !mol3dOn(ch) ? [] : (ch.mols || []).filter((m) => !(((ch.games || {}).drop || {}).mol3d || []).includes(m.d));
