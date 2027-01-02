// A blood thinner with a painkiller, aspirin or another antiplatelet, told by code (owner, 2027-01-02): the site's table has warfarin only, a label names
// the class and not the drug, so «بنفع نعطي ايبوبروفين لحد بياخد مميع؟» was written by a model from pages on aspirin and warfarin: pairs he had not asked
// about, «لا، يوجد تداخل», «الشدة: مش متأكد». One line from the official label of the thinner, then why and what to do.
//   toldThin(q, about) → { l: the sections, t } or null · thinPairs(miss) → the same as a pair of the table, for a question on several drugs
//   asked(q, a) → an interaction answer with no more than he asked
import { ar, found, inFam } from './duckFamily.js';
import { groupsOf, yesOf } from './duckGroup.js';
import { secOf } from './duckKeep.js';
import { optionsOf } from './duckParts.js';

const LAB = { apixaban: 'w-apx', rivaroxaban: 'w-rvx', dabigatran: 'w-dbg', edoxaban: 'w-edx', warfarin: 'w-wbl' }, PLATE = /^(?:clopidogrel|ticagrelor|prasugrel)/i, ASP = /^(?:aspirin|acetylsalicylic)/i;
const thinOf = (w) => Object.keys(LAB).find((k) => String(w).toLowerCase().startsWith(k)) || '';
const kindOf = (w) => (ASP.test(w) ? 'asa' : PLATE.test(w) ? 'plate' : inFam('nsaid', w) ? 'nsaid' : '');
export const GEN = /(?<!\p{L})(?:ب?ال)?(?:مميع\S*|مسيل\S*|سيوله)(?:\s+(?:ال|لل)?دم)?(?!\p{L})(?!\s+(?:ال|لل)?بلغم)|\b(?:blood[- ]?thinners?|(?:oral )?anticoagulants?|doacs?|noacs?)\b/iu;
const TOGETHER = /(?<!\p{L})(?:و?مع(?:ه|ها|هم)?|سوا|بنفس الوقت|و?ال?تداخل\S*|[بي]*تداخل\S*|[بي]*تعارض\S*)(?!\p{L})|\b(?:with|together|interact\w*)\b|\+/iu;
// anything more than «may they be given together, do they interact»: the model's, with the same labels beside it
const MORE = /(?<!\p{L})و?(?:صدر\S*|ذبحه|جلط\S*|ليش|ليه|لماذا|كيف|اشرح|قارن|متي|قديش|كم|جرع\S*|بديل\S*|بدال\S*|الفرق|وقف\S*|[بيت]*وقف\S*|قبل|بعد|عمليه\S*|خلع|ساع\S*|نزيف|ينزف|بنزف|جل|كريم|مرهم|قطره|شو (?:نعمل|اعمل|نعطي|اعطي|ياخد|ناخد|العمل)|اذا صار|بالغلط|اخدت|اخد(?= ))(?!\p{L})|\b(?:chest|stroke|heart attack|why|how|explain|mechanism|compare|difference|dose|mg|alternative|instead|stop|before|after|surgery|hours?|bleeding|gel|cream|topical|drops|overdose|accident\w*|mcq)\b/iu;
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export function toldThin(q, about = '') {
  const x = about ? `${about} ${q}` : String(q), s1 = ar(q), s = ar(x), en = !/[\u0600-\u06FF]/.test(q);
  if (q.length > 200 || x.length > 420 || optionsOf(q).length || MORE.test(s1)) return null;
  const may = yesOf(q) || /(?<!\p{L})(?:ب?[يتن]?نفع(?:وا?|ش)?|امن\S*|ممنوع|مسموح|بصير|ممكن|عادي|يجوز|[بيتن]*قدر\S*)(?!\p{L})|\b(?:can|safe|may|okay|allowed)\b/iu.test(s1);
  if (!may && !TOGETHER.test(s1)) return null;
  const mine = found(q), all = found(x).filter((d) => !d.cls), ps = [], ts = new Set();
  mine.forEach((d) => { const k = d.cls ? '' : kindOf(d.w); if (k && !thinOf(d.w)) ps.push({ k, w: d.w }); });
  if (!ps.length && /(?<!\p{L})(?:ال)?مضادات? (?:ال)?التهاب|\bnsaids?\b/iu.test(s1)) ps.push({ k: 'nsaid', w: 'NSAIDs' });
  all.forEach((d) => { const t = thinOf(d.w); if (t) ts.add(t); });
  const kinds = new Set(ps.map((p) => p.k)), gen = !ts.size && GEN.test(s);
  if (kinds.size !== 1 || ts.size > 1 || (!ts.size && !gen)) return null;
  if (all.some((d) => !thinOf(d.w) && !ps.some((p) => p.w === d.w)) || groupsOf(x).length || /(?<!\p{L})(?:طفل|طفله|رضيع|حامل)(?!\p{L})|\b(?:child|infant|pregnan\w*)\b/iu.test(s)) return null;
  const [kind] = kinds, t = [...ts][0] || '';
  // «do they interact?» of warfarin is the table's own answer, with its page on the site; a stent's pair of drugs is a doctor's case
  if (t === 'warfarin' && (!may || kind === 'plate')) return null;
  const wf = kind === 'asa' ? 'w-wba' : LAB.warfarin, ids = t ? [t === 'warfarin' ? wf : LAB[t]] : ['w-apx', 'w-rvx', 'w-dbg', 'w-edx', wf], l = ids.map(secOf).filter(Boolean);
  if (l.length !== ids.length) return null;
  const ws = [...new Set(ps.map((p) => p.w))], two = ws.length > 1, n = l.map((_, i) => `[${i + 1}]`).join(''), P = ws.map((w) => (w === 'NSAIDs' && !en ? 'مضادات الالتهاب (NSAIDs)' : en ? w : `الـ ${w}`)).join(en ? ' and ' : ' و'), T = t ? (en ? t : `الـ ${t}`) : '';
  const list = en ? 'warfarin, apixaban, rivaroxaban, dabigatran and edoxaban' : 'warfarin و apixaban و rivaroxaban و dabigatran و edoxaban';
  const many = two || ws[0] === 'NSAIDs', cox = ws.some((w) => /coxib/i.test(w));   // a COX-2 inhibitor leaves the platelets alone
  const risk = en ? `${two || ws[0] === 'NSAIDs' ? 'raise' : 'raises'} the risk of bleeding` : `${two || ws[0] === 'NSAIDs' ? 'بيزيدوا' : 'بيزيد'} خطر النزيف`;
  const who = kind === 'nsaid' ? (en ? 'the doctor' : 'الطبيب') : (en ? 'the heart doctor' : 'طبيب القلب');
  const head = en ? (may ? `**No, not without ${who}: ${P} ${risk} with ${t || 'any blood thinner'}** ${n}.` : `**Yes, ${t ? `${t} interacts` : 'blood thinners interact'} with ${P}: together they raise the risk of bleeding** ${n}.`)
    : may ? `**لأ، مش بدون ${who}: ${P} ${risk} مع ${T || 'أي مميّع دم'}** ${n}.` : `**نعم، في تداخل بين ${T || 'مميّعات الدم'} و${P}: سوا بيزيدوا خطر النزيف** ${n}.`;
  const why = en ? `- **Why:** the blood thinner slows clotting, and ${P} ${cox ? 'may hurt' : `${many ? 'stop' : 'stops'} the platelets from sticking together${kind === 'plate' ? '' : ' and may hurt'}`}${kind === 'plate' ? '' : ' the stomach lining'}.`
    : `- **ليش:** المميّع بيبطّئ التجلط، و${P} ${cox ? '' : `${many ? 'بيمنعوا' : 'بيمنع'} الصفائح تلزق ببعض${kind === 'plate' ? '' : '، و'}`}${kind === 'plate' ? '' : `ممكن ${many ? 'يأذوا' : 'يأذي'} بطانة المعدة`}.`;
  const todo = kind === 'nsaid' ? (en ? '- **What to do:** for pain or fever, paracetamol is the usual choice. If the doctor still wants an NSAID, bleeding is watched closely.' : '- **شو نعمل:** للوجع أو الحرارة، الـ paracetamol هو الخيار المعتاد. وإذا الطبيب ضل بده NSAID، بنراقب النزيف عن قرب.')
    : kind === 'asa' ? (en ? '- **What to do:** for pain or fever, paracetamol and not aspirin. Low-dose aspirin for the heart beside a blood thinner is the heart doctor\'s decision: if it is already prescribed, neither is stopped without asking.' : '- **شو نعمل:** للوجع أو الحرارة paracetamol مش aspirin. والـ aspirin بجرعة القلب مع المميّع قرار طبيب القلب: إذا موصوفين سوا، ما بيوقف ولا واحد فيهم من حاله.')
      : (en ? '- **What to do:** the two are given together only when the heart doctor decides, for example after a stent. If they are already prescribed, neither is stopped without asking.' : '- **شو نعمل:** بينعطوا سوا بس إذا طبيب القلب قرر، مثلاً بعد شبكية. وإذا موصوفين سوا، ما بيوقف ولا واحد فيهم من حاله.');
  const sign = en ? '- Black stools, blood in the urine, or bleeding that does not stop: to the emergency department at once.' : '- براز أسود، أو دم بالبول، أو نزيف ما بيوقف: عالطوارئ فوراً.';
  const name = gen ? (en ? `- This holds for ${list}. Ask for the name of his medicine: many people call aspirin or clopidogrel a blood thinner too.` : `- هاد بينطبق على ${list}. واسألوه شو اسم دواه: كتير ناس بتحكي «مميّع» عن الـ aspirin والـ clopidogrel كمان.`) : '';
  return { l, t: [head, why, todo, sign, name].filter(Boolean).join('\n') };
}
// «apixaban, ibuprofen and omeprazole»: the pair the table does not have, as one of its own
export const thinPair = (p) => {
  const t = [thinOf(p.a), thinOf(p.b)], i = t[0] ? 0 : t[1] ? 1 : -1, other = i ? p.a : p.b, k = i < 0 || t[1 - i] ? '' : kindOf(other), sec = k && t[i] !== 'warfarin' ? secOf(LAB[t[i]]) : null;
  return sec ? { ...p, sev: 2, why: /[\u0600-\u06FF]/.test(p.q || '') || !p.q ? `الاتنين بيزيدوا خطر النزيف، حسب نشرة الـ ${t[i]}` : `Both raise the risk of bleeding, by the label of ${t[i]}`, url: sec.url, lab: 1 } : null;
};
// «do A and B interact?», written by a model from the passages: a block on a pair he did not ask about, «لا، يوجد تداخل», and a line that only says
// «not sure» under an answer that is (live, 2027-01-01)
const YESIN = /^(\s*(?:[-•*]\s+)?\**)\s*(?:لا|لأ|no)\s*[،,:.]\s*(?=\**\s*(?:يوجد|في|هناك|there (?:is|are)|they (?:do )?interact)(?!\p{L}))/iu, UNSURE = /^\s*(?:[-•*]\s+)?\**(?:ال)?(?:شده|اليه|شو نعمل|severity|mechanism|what to do)\**\s*[:：]\**\s*(?:مش متاكد|غير (?:معروف|محدد|مذكور)\S*|not (?:sure|stated|known)|unknown|unclear)[^\p{L}]*(?:\[\d+\]|[.\s])*$/iu;
const HEAD = /(?<!\p{L})(?:نعم|لأ|لا|مش متأكد|yes|no|not sure)\s*[،,:]?\s*[^\n]{0,20}(?:تداخل|interact)/iu;
export function asked(q, a) {
  const his = new Set(found(q).map((d) => d.id)), may = yesOf(q), ls = String(a).split('\n');
  if (!his.size) return a;
  let skip = false; const out = [];
  ls.forEach((l, i) => {
    const ds = found(l).filter((d) => !d.cls);
    if (HEAD.test(l)) skip = i > 0 && out.some((x) => x.trim()) && ds.length > 1 && ds.filter((d) => his.has(d.id)).length < 2;
    if (skip) return;
    if (UNSURE.test(ar(l)) && ls.length > 1) return;
    out.push(may ? l : l.replace(YESIN, (_, p) => `${p}${/[\u0600-\u06FF]/.test(l) ? 'نعم، ' : 'Yes, '}`));
  });
  const b = out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return b || a;
}
