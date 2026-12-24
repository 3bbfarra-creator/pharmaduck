/* فحص «مختبر تخطيط القلب»: node scripts/check-ecg.mjs  (2026-12-22)
   بيقيس من الإشارة نفسها (القمم والعرض)، مش بس من العلامات، عشان الرسم والأرقام ما يختلفوا. */
import fs from 'node:fs';
const DIR = new URL('../apps/web/public/challenge/', import.meta.url);
const win = {};
for (const f of ['ecg-core.js', 'ecg-data.js', 'ecg-lab.js']) new Function('window', fs.readFileSync(new URL(f, DIR), 'utf8'))(win);   // أسرع من vm بكثير
const E = win.pdEcg, D = win.PD_ECG, fails = [];
const bad = (id, m) => fails.push(`${id}: ${m}`);
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const cv = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))) / Math.abs(m); };
const ext = (a) => a.reduce((m, v) => (Math.abs(v) > Math.abs(m) ? v : m), 0);

/* صفات الشريط زي ما بيشوفها الطالب */
function features(p, seed, lead) {
  const m = E.measure(p, seed), { samples: s, marks } = E.wave(p, 12, seed, lead), f = { ...m };
  const cut = ([a, b], x = 0, y = 1) => s.slice(Math.round((a + (b - a) * x) * E.FS), Math.round((a + (b - a) * y) * E.FS));
  const avg = (key, fn) => { const v = marks.beats.filter((b) => b[key]).map((b) => fn(cut(b[key]), b)); return v.length ? mean(v) : null; };
  const rr = marks.beats.slice(1).map((b, i) => b.r - marks.beats[i].r);
  f.rrv = rr.length > 1 ? cv(rr) : null;
  f.drops = marks.drops.length;
  const prs = marks.beats.filter((b) => b.pr).map((b) => (b.pr[1] - b.pr[0]) * 1000); f.prv = prs.length ? Math.max(...prs) - Math.min(...prs) : null;
  f.P = avg('p', ext); f.T = avg('t', (c) => c[Math.floor(c.length * 0.6)]); f.TW = avg('t', (c) => c.length * 2); f.U = marks.beats.some((b) => b.qt) ? avg('u', ext) || 0 : null;
  f.ST = avg('st', (c) => ext(c.slice(Math.floor(c.length * 0.25), Math.ceil(c.length * 0.75))));
  f.Q = avg('qrs', (c) => Math.min(...c.slice(0, Math.floor(c.length * 0.35))));
  f.END = avg('qrs', (c) => ext(c.slice(Math.floor(c.length * 0.7), Math.floor(c.length * 0.95))));
  f.PRD = marks.beats.some((b) => b.pr) ? mean(marks.beats.filter((b) => b.pr).map((b) => s[Math.round((b.pr[1] - 0.016) * E.FS)])) : null;
  const R = marks.beats.filter((b) => !p.rhythm || p.rhythm !== 'torsades' || b.run).map((b) => Math.abs(ext(cut(b.qrs)))); f.RV = R.length ? cv(R) : null;
  return f;
}
const inside = (lim, f) => Object.entries(lim).filter(([k, r]) => (r === null ? f[k] != null : f[k] == null || f[k] < r[0] || f[k] > r[1])).map(([k]) => k);

/* عرض الـ QRS والنبض من الإشارة: وين الميل عالي */
function fromSignal(p, lead) {
  const { samples: s, marks } = E.wave(p, 20, 5, lead), out = [];
  for (const b of marks.beats.slice(1, -1)) {
    const at = Math.round(b.qrs[0] * E.FS), n = Math.round(p.qrs ? p.qrs / 2 : 45); let a = -1, z = -1;
    for (let i = -10; i < n + 15; i++) { const d = Math.abs(s[at + i + 1] - s[at + i]); if (d > 0.012) { if (a < 0) a = i; z = i; } }
    out.push(((z - a) * 1000) / E.FS);
  }
  return mean(out);
}

const SEEDS = 200;
for (const [id, c] of Object.entries(D.P)) {
  const want = { ...E.NORMAL, ...c.params }, m = E.measure(c.params, 1), kind = c.params.rhythm;
  if (m.hr != null && Math.abs(m.hr - want.hr) > 2) bad(id, `النبض ${m.hr} والمطلوب ${want.hr}`);
  for (const k of ['pr', 'qrs', 'qt']) if (m[k] != null && Math.abs(m[k] - want[k]) > 10) bad(id, `${k} ${m[k]} والمطلوب ${want[k]}`);
  if (kind !== 'vf' && kind !== 'torsades') {
    const w = fromSignal(c.params, c.lead);
    if (w > want.qrs + 14 || w < want.qrs * 0.6) bad(id, `عرض الـ QRS بالإشارة ${Math.round(w)} والمطلوب ${want.qrs}`);
  }
  let out = {}, over = {};
  for (let seed = 1; seed <= SEEDS; seed++) {
    const f = features(E.vary(c.params, seed, c.lim), seed, c.lead);
    inside(c.lim, f).forEach((k) => { out[k] = (out[k] || 0) + 1; out[k + '='] = f[k]; });
    for (const t of c.twins || []) if (D.P[t] && Object.keys(D.P[t].lim).length && !inside(D.P[t].lim, f).length) over[t] = (over[t] || 0) + 1;
  }
  if (Object.keys(out).length) bad(id, `برّا حدوده: ${JSON.stringify(out)}`);
  if (Object.keys(over).length) bad(id, `دخل بحدود: ${JSON.stringify(over)}`);
}

/* علاقات الـ leads */
for (const [id, p] of [...['normal', 'nstemi', 'tca', 'hyperk', 'lbbb', 'rbbb', 'wpw', 'pericarditis', 'oldmi'].map((k) => [k, D.P[k].params]), ...Object.entries(D.SITES).map(([k, s]) => ['stemi ' + k, { ...D.P.stemi.params, leads: s.leads }])]) {
  const L = Object.fromEntries(E.LEADS.map((l) => [l, E.wave(p, 4, 9, l).samples]));
  let e = 0; for (let i = 0; i < L.I.length; i++) e = Math.max(e, Math.abs(L.III[i] - (L.II[i] - L.I[i])), Math.abs(L.aVF[i] - (L.II[i] + L.III[i]) / 2), Math.abs(L.aVR[i] + (L.I[i] + L.II[i]) / 2), Math.abs(L.aVL[i] - (L.I[i] - L.III[i]) / 2));
  if (e > 1e-4) bad(id, `علاقات الـ leads مش مضبوطة (${e})`);
  if (id.startsWith('stemi')) {
    const on = D.SITES[id.slice(6)].on, up = E.LEADS.filter((l) => l !== 'aVR' && E.ampOf(p, 'st', l) >= 0.1), down = E.LEADS.filter((l) => l !== 'aVR' && E.ampOf(p, 'st', l) <= -0.05);
    if (up.join() !== E.LEADS.filter((l) => on.includes(l)).join()) bad(id, `ST مرتفعة بـ ${up} والمطلوب ${on}`);
    if (!down.length) bad(id, 'ما في reciprocal changes');
  }
}
/* الأشكال بالألعاب: كل lead زيادة شكله صح، وولا lead بيطلع مع حالة وحدة بس */
for (const [id, V] of Object.entries(D.VIEWS)) for (const [lead, v] of Object.entries(V)) {
  const out = {};
  for (let seed = 1; seed <= SEEDS; seed++) { const f = features(E.vary(D.P[id].params, seed, D.P[id].lim), seed, lead); inside(v.lim, f).forEach((k) => { out[k] = +f[k].toFixed(3); }); }
  if (Object.keys(out).length) bad(`${id} ${lead}`, `برّا حدوده: ${JSON.stringify(out)}`);
  if (!v.look) bad(`${id} ${lead}`, 'بلا وصف');
}
for (const [game, pool] of [['شو الحالة', D.cases.map((c) => c.id)], ['المناوبة', D.cases.filter((c) => c.tri).map((c) => c.id)]]) {
  const by = {}; pool.forEach((id) => D.gameLeads(id, pool).forEach((l) => { (by[l] = by[l] || []).push(id); }));
  Object.entries(by).forEach(([l, ids]) => { if (ids.length < 2) bad(`${game} ${l}`, `بيطلع بس مع ${ids}`); });
  if (game === 'المناوبة') Object.entries(by).forEach(([l, ids]) => { if (new Set(ids.map((id) => D.cases.find((c) => c.id === id).tri)).size < 2) bad(`${game} ${l}`, 'كل حالاته نفس القرار'); });
}
/* عرض 12 lead: مقياس واحد للكل، فموجة أنزل من -2 mV بتصغّر الباقي. deep: السبب إذا لازم */
for (const c of D.cases.filter((x) => x.leads12)) for (const s of c.sites ? Object.values(D.SITES) : [{}]) for (const l of E.LEADS) {
  const lo = E.wave({ ...D.P[c.id].params, ...s }, 4, 1, l).samples.reduce((a, v) => Math.min(a, v), 0);
  if (lo < -2 && !D.P[c.id].deep) bad(`${c.id} ${l}`, `نازلة لـ ${lo.toFixed(2)} mV بدون سبب مكتوب (deep)`);
}
for (const c of D.cases.filter((x) => x.tri)) {
  const L = D.SHIFT[c.id] || [];
  if (L.length < 2) bad(c.id, 'أقل من سطرين بالمناوبة');
  L.forEach((s) => { if (/[A-Za-z]/.test(s) || s.includes(c.ar)) bad(c.id, `سطر المناوبة فيه اسم: ${s}`); });
}
const R = ['V1', 'V2', 'V3', 'V4', 'V5'].map((l) => E.ampOf({}, 'r', l));
if (!R.every((v, i) => !i || v > R[i - 1])) bad('normal', 'R ما بتكبر من V1 لـ V5');
if (E.ampOf({}, 'r', 'aVR') >= 0) bad('normal', 'aVR مش مقلوبة');
if (JSON.stringify([...E.wave(D.P.af.params, 3, 7).samples]) !== JSON.stringify([...E.wave(D.P.af.params, 3, 7).samples])) bad('af', 'نفس الـ seed طلّع شكلين');

/* النصوص (لما تكون الحالات مكتوبة) */
if (D.cases) {
  const ids = new Set(D.cases.map((c) => c.id));
  for (const c of D.cases) {
    if (!D.P[c.id]) bad(c.id, 'بلا أرقام رسم');
    if (!Array.isArray(c.src) || !c.src.length) bad(c.id, 'بلا مرجع');
    for (const k of ['group', 'en', 'ar', 'what', 'why', 'look']) if (!c[k]) bad(c.id, `ناقص ${k}`);
    for (const k of ['causes', 'monitor', 'first']) if (!c.rx || !c.rx[k]) bad(c.id, `ناقص rx.${k}`);
    if (!D.groups.some((g) => g[0] === c.group)) bad(c.id, `مجموعة ${c.group} مش موجودة`);
    const tw = (D.P[c.id] || {}).twins || [];
    if (!tw.length) bad(c.id, 'بلا twins');
    tw.forEach((t) => { if (!ids.has(t)) bad(c.id, `twin ${t} مش موجود`); });
    const marks = E.wave(D.P[c.id].params, 10, 1, D.P[c.id].lead).marks;
    if (c.id !== 'normal' && !(c.focus || []).length) bad(c.id, 'بلا focus');
    (c.focus || []).forEach((f) => { if (!E.bands(marks, f.key).length) bad(c.id, `focus ${f.key} ما إله مكان عالشريط`); });
    (c.forms || []).forEach((x) => { if (!D.P[x.p]) return bad(c.id, `شكل ${x.p} مش موجود`); const mk = E.wave(D.P[x.p].params, 10, 1).marks; (x.focus || []).forEach((f) => { if (!E.bands(mk, f.key).length) bad(c.id, `focus ${f.key} بشكل ${x.ar} ما إله مكان`); }); });
    (c.src || []).forEach((s) => { if (!D.SRC[s]) bad(c.id, `مرجع ${s} مش معرّف`); });
  }
  (D.lessons || []).forEach((l) => { if (!l.sec || !l.qs || l.qs.length !== 2) bad('درس ' + l.id, 'ناقص شرح أو سؤالين'); (l.src || []).forEach((s) => { if (!D.SRC[s]) bad('درس ' + l.id, `مرجع ${s}`); }); });
  (D.culprits || []).forEach((q) => { if (!ids.has(q.id) || q.o.filter((x) => x === q.a).length !== 1 || new Set(q.o).size !== 4) bad('مين السبب ' + q.id, 'خيارات غلط'); });
  [...D.pairs.flatMap((q) => [q.a, q.b]), ...D.rulers.map((r) => r[0])].forEach((id) => { if (!ids.has(id)) bad(id, 'مستعملة بلعبة ومش موجودة'); });
  const dose = /\d+(\.\d+)?\s?(mg|mcg|g|units?|mL)\b(?!\/dL)/i; D.cases.forEach((c) => { if (dose.test(JSON.stringify([c.what, c.why, c.rx, c.triWhy, c.sites, c.forms]))) bad(c.id, 'فيها جرعة'); });
  const used = new Set([...D.cases, ...D.lessons].flatMap((x) => x.src)); Object.keys(D.SRC).forEach((k) => { if (!used.has(k)) bad(k, 'مرجع مش مستعمل'); });
}
/* «ابدأ هون»: المسار، ومستوى البداية (200 جولة)، وأسئلة المحطات */
{
  const { START, startIds, leadsOf } = D, A = { E, D, st: { acc: {} } }, by = {};
  START.forEach((s) => { s.lessons.forEach((id) => { if (!D.lessons.some((l) => l.id === id)) bad('START', `درس ${id} مش موجود`); }); s.cases.forEach((id) => { if (!D.cases.some((c) => c.id === id)) bad('START', `حالة ${id} مش موجودة`); }); });
  if (new Set(startIds).size !== 8) bad('START', `الحالات ${startIds.length} مش 8`);
  const opts = (where, q, pool, n) => { if (q.o.length !== n || new Set(q.o).size !== n || !q.o.includes(q.t.id)) bad(where, `خيارات ${q.t.id}: ${q.o}`); if (q.o.some((x) => !pool.includes(x))) bad(where, `خيار من برّا: ${q.o}`); };
  const st = (q) => { if (q.t.id !== 'stemi') return; const f = features(q.t.params, q.t.seed, q.t.lead); if (inside(D.P.stemi.lim, f).includes('ST')) bad(`stemi ${q.t.lead}`, `ST مش مرفوعة: ${f.ST}`); };
  for (let i = 0; i < SEEDS; i++) {
    const L = win.pdEcgLab.rounds(A);
    if (new Set(L.map((q) => q.t.id)).size !== 8) bad('البداية', 'مش شريط من كل حالة');
    L.forEach((q) => { opts('البداية', q, startIds, 4); st(q); (by[q.t.lead] = by[q.t.lead] || new Set()).add(q.t.id); if (!q.o.some((x) => x !== q.t.id && leadsOf(x).includes(q.t.lead))) bad('البداية', `${q.t.lead} ما بتطلع مع أي خيار ثاني غير ${q.t.id}`); });
    START.forEach((s, n) => { const seen = START.slice(0, n + 1).flatMap((x) => x.cases); win.pdEcgLab.rounds(A, n).forEach((q) => { opts(`محطة ${n + 1}`, q, seen, n ? 4 : 2); st(q); if (q.t.lead !== 'II') bad(`محطة ${n + 1}`, `lead ${q.t.lead}`); }); });
  }
  Object.entries(by).forEach(([l, ids]) => { if (ids.size < 2) bad(`البداية ${l}`, `بيطلع بس مع ${[...ids]}`); });
}
/* الشرائط الحقيقية: مصدر ورقم وترخيص، 10 ثواني، قيم منطقية، وولا وحدة من الحالات اللي ما إلها رمز بالقاعدتين.
   ECG_TRY=<مجلد build-ecg-real --try> بيفحص نسخة التجربة بدل اللي بالريبو */
{
  const at = process.env.ECG_TRY, w = at ? {} : win, read = (f) => fs.readFileSync(at ? `${at}/${f}` : new URL(f, DIR), 'utf8');
  for (const f of at ? ['ecg-data.js', 'ecg-real.js'] : ['ecg-real.js']) new Function('window', read(f))(w);
  const { REAL, REAL_DB } = w.PD_ECG, X = w.PD_ECG_REAL, DRAWN = ['hyperk', 'hypok', 'hypoca', 'hyperca', 'hypomg', 'digtox', 'tca', 'torsades'];
  if (Object.keys(REAL).sort().join() !== Object.keys(X).sort().join()) bad('حقيقي', 'REAL و ecg-real.js مش نفس الحالات');
  for (const [id, r, n] of Object.entries(REAL).flatMap(([k, a]) => a.map((x, i) => [k, x, i]))) {
    const b = REAL_DB[r.db], say = (m) => bad(`حقيقي ${id}`, m);
    if (!b || !b.n || !b.lic || !/^https:/.test(b.lic[1]) || !b.cut || !b.cite.length || !(r.rec > 0)) say('ناقص مصدر أو رقم أو ترخيص');
    if (!D.P[id] || DRAWN.includes(id)) say('هالحالة لازم تضل مرسومة');
    if (!r.look || Object.keys(r).some((k) => !['db', 'rec', 'leads', 'look', 'r', 'on', 'site', 'not', 'note'].includes(k))) say('ناقص look أو فيها إشي زيادة');
    r.leads.forEach((l) => { const s = X[id] && X[id][n] && X[id][n][l]; if (!s) return say(`ما في ${l}`); const v = E.unpack(s); if (v.length !== 10 * E.FS) say(`${l}: ${v.length / E.FS} ثانية`); if (v.some((x) => !(Math.abs(x) <= 5))) say(`${l}: قيمة برّا ±5 mV`); if (Math.max(...v) - Math.min(...v) < 0.2) say(`${l}: خط مستوي`); });
  }
  if (Object.keys(REAL).length >= 6) for (let i = 0; i < SEEDS; i++) win.pdEcgLab.realRounds({ E, D, REAL }).forEach((q) => {
    const of = (x) => REAL[x].flatMap((r) => r.on || r.leads);
    if (new Set(q.o).size !== 4 || !q.o.includes(q.id) || q.o.some((x) => !REAL[x]) || !q.o.some((x) => x !== q.id && of(x).includes(q.lead)) || q.o.some((x) => (REAL[q.id][q.n].not || []).includes(x))) bad('لعبة الحقيقي', `${q.id} ${q.lead}: ${q.o}`);
  });
  if (read('ecg-real.js').length > 300 * 1024) bad('ecg-real.js', 'أكبر من 300 KB');
}
console.log(fails.length ? fails.join('\n') : `✓ ${Object.keys(D.P).length} حالة × ${SEEDS} seed، علاقات الـ leads، والنصوص`);
process.exit(fails.length ? 1 : 0);
