/* «مساعد مشروع التخرج»: the rules that read what the student typed and answer back.
   Every check returns { lv: 'ok' | 'tip' | 'warn' | 'bad', t: Arabic text, fix?: { label, apply } } */
import { FRAMEWORKS, REVIEW_TYPES, DESIGNS } from './types.js';

const has = (s, re) => re.test(String(s || ''));
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean);

const VAGUE_OUT = /^(the )?(effects?|impact|outcomes?|efficacy|effectiveness|benefits?|role|results?|use|usage|management|treatment|improvement)$/i;
const VAGUE_POP = /^(the )?(patients?|people|persons?|population|individuals?|humans?|subjects?|adults?|everyone|all)$/i;
const VAGUE_INT = /^(drugs?|medications?|medicines?|therapy|therapies|treatments?|interventions?)$/i;
const SCOPING_WORDS = /\b(what is known|map(ping)?|overview|landscape|extent|range of|types of)\b/i;
const COMPARE_WORDS = /\b(versus|vs\.?|compared|better than|superior|more effective)\b/i;

/* the question parts */
export function checkQuestion(type, fwId, v) {
  const fw = FRAMEWORKS[fwId];
  const out = [];
  if (!fw) return out;
  const filled = fw.parts.filter((p) => String(v[p.k] || '').trim());
  if (!filled.length) return [{ lv: 'tip', t: 'ابدأ بأول خانة. شوف المثال فوق إذا مش عارف شو تكتب.' }];

  fw.parts.forEach((p) => {
    const x = String(v[p.k] || '').trim();
    const name = p.l.split(' (')[0];
    if (!x) { if (p.req) out.push({ lv: 'warn', t: `خانة «${name}» لسا فاضية.` }); return; }
    if (has(x, /[؀-ۿ]/)) out.push({ lv: 'bad', t: `«${name}» مكتوبة بالعربي. اكتبها بالإنجليزي، لأنه السؤال والعنوان والبحث كلهم بالإنجليزي.` });
    if (words(x).length > 14) out.push({ lv: 'warn', t: `«${name}» طويلة (${words(x).length} كلمة). الأحسن عبارة قصيرة واضحة، والتفاصيل بتروح لمعايير الاشتمال.` });
    if (/\b[A-Z]{2,6}\d?\b/.test(x) && !/\(/.test(x)) {
      const ab = x.match(/\b[A-Z]{2,6}\d?\b/)[0];
      if (!['HIV', 'AIDS', 'COVID', 'COPD', 'SGLT2', 'GLP', 'DPP', 'ACE'].includes(ab)) out.push({ lv: 'tip', t: `«${ab}» اختصار. بالعنوان والسؤال اكتبه كامل أول مرة، وبالبحث حط الاثنين (الاختصار والكامل).` });
    }
    if ((p.k === 'O' || p.k === 'E' && fwId === 'spider') && has(x, VAGUE_OUT)) out.push({ lv: 'warn', t: `«${x}» واسعة كثير. شو بالزبط بدك تقيس؟ مثلاً: mortality، hospitalization، HbA1c، blood pressure، adverse events.` });
    if ((p.k === 'P' || p.k === 'S' || p.k === 'Pop') && has(x, VAGUE_POP)) out.push({ lv: 'warn', t: `«${x}» عامة كثير. حدّد: شو المرض؟ أي عمر؟ وين؟ مثلاً «adults with hypertension».` });
    if ((p.k === 'I' || p.k === 'E') && fwId !== 'spider' && has(x, VAGUE_INT)) out.push({ lv: 'warn', t: `«${x}» مش محددة. أي دوا أو صنف بالزبط؟ مثلاً «statins» أو «pharmacist-led counselling».` });
    if (has(x, /\b(and|or)\b/i) && words(x).length >= 4 && p.k !== 'A' && p.k !== 'E') out.push({ lv: 'tip', t: `«${name}» فيها «and/or». إذا هم شيئين مختلفين، ممكن يكون عندك سؤالين. تأكد إنه سؤال واحد.` });
  });

  // type-level checks
  if ((type === 'sr' || type === 'ma' || type === 'rr') && fwId === 'pico' && !String(v.C || '').trim()) {
    out.push({ lv: 'tip', t: 'ما حطيت مقارنة. مش شرط، بس سؤال الفعالية بدون مقارنة أضعف. إذا ما في، اكتب «no comparator» أو «placebo or usual care».' });
  }
  if (type === 'scr') {
    const all = fw.parts.map((p) => v[p.k]).join(' ');
    if (has(all, COMPARE_WORDS)) out.push({ lv: 'warn', t: 'سؤالك فيه مقارنة (versus / more effective). الـ scoping ما بيحكم مين أحسن — إذا هاد هدفك، المراجعة المنهجية أنسب.' });
  }
  if ((type === 'sr' || type === 'ma') && has(Object.values(v).join(' '), SCOPING_WORDS)) {
    out.push({ lv: 'warn', t: 'كلمات متل «what is known / overview / types of» بتناسب الـ scoping أكثر من المراجعة المنهجية.' });
  }
  if (type === 'ma' && fwId === 'pico' && has(v.O, /\b(experience|perception|barrier|satisfaction)/i)) {
    out.push({ lv: 'warn', t: 'التحليل التلوي بيحتاج نتيجة رقمية متكررة بالدراسات. التجارب والآراء ما بتنجمع بأرقام.' });
  }
  if (!out.some((x) => x.lv === 'bad' || x.lv === 'warn') && fw.parts.filter((p) => p.req).every((p) => String(v[p.k] || '').trim())) {
    out.unshift({ lv: 'ok', t: 'سؤالك واضح ومحدد. اقرأه بصوت عالي: إذا بتقدر تحكيه لزميلك بنَفَس واحد، إنت ماشي صح.' });
  }
  return out;
}

/* ---------------- eligibility criteria ----------------
   suggestions built from the type, the framework and what was typed; the student keeps, edits or deletes each line */
export function suggestCriteria(type, fwId, v, kind) {
  const fw = FRAMEWORKS[fwId];
  const inc = [], exc = [];
  if (!fw) return { inc, exc };
  const P = v.P || v.S || v.Pop, I = v.I || v.E, C = fwId === 'pico' ? v.C : '', O = fwId === 'pico' || fwId === 'peo' ? v.O : '';
  if (P) inc.push(`Population: ${P}`);
  if (fwId === 'pico' && I) inc.push(`Intervention: ${I}`);
  if (fwId === 'peo' && I) inc.push(`Exposure: ${I}`);
  if (C && !/^no comparator$/i.test(C)) inc.push(`Comparator: ${C}`);
  if (O && fwId !== 'pcc') inc.push(`Outcomes: ${O}`);
  if (fwId === 'pcc') { if (v.C) inc.push(`Concept: ${v.C}`); if (v.Cx) inc.push(`Context: ${v.Cx}`); }
  if (fwId === 'cocopop') { if (v.Co) inc.push(`Condition: ${v.Co}`); if (v.Cx) inc.push(`Context: ${v.Cx}`); inc.push('Reports a prevalence or the data to calculate it'); }
  if (fwId === 'pird') { if (v.I) inc.push(`Index test: ${v.I}`); if (v.R) inc.push(`Reference standard: ${v.R}`); inc.push('Reports 2×2 data (TP, FP, FN, TN) or sensitivity and specificity'); }
  if (fwId === 'spider' || fwId === 'pico_q') { if (v.PI || v.I) inc.push(`Phenomenon of interest: ${v.PI || v.I}`); }

  const designs = type === 'ur' ? ['sr'] : (fw.designs || ['any']);
  inc.push(`Study design: ${designs.map((d) => DESIGNS[d].en).join('; ')}`);
  inc.push('Published in English');
  inc.push('Full text available');
  if (type !== 'scr' && type !== 'nr') inc.push('Published in a peer-reviewed journal');

  exc.push('Animal or in vitro (laboratory) studies');
  if (type !== 'ur') exc.push('Reviews, editorials, letters and commentaries');
  if (type !== 'scr') exc.push('Conference abstracts without a full report');
  if (designs.includes('rct') || designs.includes('cohort')) exc.push('Case reports and case series');
  if (fwId === 'pico' && kind !== 'qual') exc.push('Studies that do not report the outcome of interest');
  exc.push('Duplicate publications of the same study (keep the most complete report)');
  return { inc, exc };
}

export function checkCriteria(type, crit) {
  const out = [];
  const inc = (crit.inc || []).filter((x) => x.trim()), exc = (crit.exc || []).filter((x) => x.trim());
  const all = inc.concat(exc).join('\n');
  if (!inc.length) return [{ lv: 'warn', t: 'ما في معايير اشتمال. اضغط «اقترح معايير» وعدّل عليهم.' }];
  if (!has(all, /design|trial|cohort|qualitative|cross-sectional|systematic review|any study/i)) out.push({ lv: 'warn', t: 'ما حددت نوع الدراسات المقبولة. هاد أول شي بيسأل عنه المشرف.' });
  const from = Number(crit.from), to = Number(crit.to);
  if (from && to) {
    if (to < from) out.push({ lv: 'bad', t: 'سنة البداية بعد سنة النهاية.' });
    else if (to - from < 5) out.push({ lv: 'warn', t: `فترة ${to - from + 1} سنين قصيرة. إذا في سبب (دوا جديد، إرشادات جديدة) اكتبه، وإلا وسّعها.` });
    if (!String(crit.why || '').trim()) out.push({ lv: 'tip', t: 'اكتب ليش اخترت هاي السنين (مثلاً: from the approval of the first SGLT2 inhibitor in 2013). المناقشة بتسأل عن هاد دايماً.' });
  } else {
    out.push({ lv: 'tip', t: 'ما حددت سنين. إذا بدك كل السنين تمام، بس اكتب «no date restriction» صراحةً.' });
  }
  if (has(all, /english/i)) out.push({ lv: 'tip', t: 'حصر اللغة بالإنجليزي مقبول بمشاريع الطلاب، بس لازم تذكره كـ limitation (language bias).' });
  if (has(exc.join(' '), /qualitative/i) && type === 'qes') out.push({ lv: 'bad', t: 'مستبعد الدراسات النوعية بمراجعة نوعية!' });
  if (type === 'ur' && !has(inc.join(' '), /systematic review|meta-analys/i)) out.push({ lv: 'bad', t: 'الـ Umbrella بتشمل مراجعات منهجية بس — لازم يكون هاد بمعايير الاشتمال.' });
  inc.forEach((x) => { if (exc.some((y) => y.trim().toLowerCase() === x.trim().toLowerCase())) out.push({ lv: 'bad', t: `«${x}» موجودة بالاشتمال والاستبعاد مع بعض.` }); });
  if (!out.some((x) => x.lv === 'bad' || x.lv === 'warn')) out.unshift({ lv: 'ok', t: 'المعايير واضحة. هي اللي رح تحكم بكل دراسة بالفرز، فكل سطر لازم يكون بيتجاوب بـ «آه» أو «لأ».' });
  return out;
}

/* ---------------- PRISMA numbers ---------------- */
export const PRISMA_FIELDS = [
  { k: 'dup', ar: 'المكرر اللي انحذف', en: 'Duplicate records removed' },
  { k: 'auto', ar: 'انحذف بأداة تلقائية (إذا في)', en: 'Records marked as ineligible by automation tools' },
  { k: 'otherRemoved', ar: 'انحذف لأسباب ثانية قبل الفرز', en: 'Records removed for other reasons' },
  { k: 'exTA', ar: 'استبعدتهم من العنوان والملخص', en: 'Records excluded' },
  { k: 'notRetrieved', ar: 'ما قدرت تجيب نصّهم الكامل', en: 'Reports not retrieved' },
  { k: 'other', ar: 'من مصادر ثانية (مراجع الدراسات، Google Scholar)', en: 'Records identified from other methods' },
  { k: 'otherNotRetrieved', ar: 'من المصادر الثانية: ما انجاب نصّها', en: 'Reports not retrieved (other methods)' },
  { k: 'otherExcluded', ar: 'من المصادر الثانية: استبعدتها', en: 'Reports excluded (other methods)' }
];

/* everything derived from the database counts + what was removed; returns the numbers and the checks */
export function prismaMath(p) {
  const n = (x) => Math.max(0, Number(x) || 0);
  const dbs = (p.dbs || []).filter((d) => d.name);
  const identified = dbs.reduce((a, d) => a + n(d.n), 0);
  const removed = n(p.dup) + n(p.auto) + n(p.otherRemoved);
  const screened = identified - removed;
  const sought = screened - n(p.exTA);
  const assessed = sought - n(p.notRetrieved);
  const reasons = (p.reasons || []).filter((r) => r.why && n(r.n));
  const exFT = reasons.reduce((a, r) => a + n(r.n), 0);
  const fromDb = assessed - exFT;
  const otherAssessed = n(p.other) - n(p.otherNotRetrieved);
  const fromOther = Math.max(0, otherAssessed - n(p.otherExcluded));
  const included = fromDb + fromOther;
  const out = [];
  if (!identified) out.push({ lv: 'tip', t: 'ارجع لخطوة البحث وسجّل كم نتيجة طلعت من كل قاعدة بيانات — الأرقام هون بتتعبّى من هناك.' });
  if (removed > identified) out.push({ lv: 'bad', t: 'المحذوف أكثر من اللي لقيته. راجع رقم المكرر.' });
  if (identified && n(p.dup) === 0 && dbs.length > 1) out.push({ lv: 'warn', t: 'بحثت بأكثر من قاعدة وما في ولا مكرر؟ غالباً في. استعمل Zotero أو Rayyan يلقطوهم.' });
  if (identified && n(p.dup) > identified * 0.6) out.push({ lv: 'warn', t: 'أكثر من ٦٠٪ مكرر — غريب. تأكد إنك ما عدّيت نفس النتائج مرتين.' });
  if (sought < 0) out.push({ lv: 'bad', t: 'المستبعد من العناوين أكثر من اللي فرزته.' });
  if (assessed < 0) out.push({ lv: 'bad', t: 'اللي ما انجاب نصه أكثر من اللي طلبته.' });
  if (fromDb < 0) out.push({ lv: 'bad', t: `أسباب الاستبعاد مجموعها ${exFT}، وهاد أكثر من اللي قريت نصه الكامل (${assessed}).` });
  if (n(p.exTA) && sought > 0 && sought > screened * 0.5 && screened > 100) out.push({ lv: 'warn', t: 'أكثر من نص النتائج عبرت للنص الكامل — هاد كثير. فرز العناوين لازم يكون أشد.' });
  (p.reasons || []).forEach((r) => {
    if (r.why && /^(irrelevant|not relevant|other|others|no)$/i.test(r.why.trim())) out.push({ lv: 'warn', t: `سبب «${r.why}» عام. PRISMA بيطلب أسباب واضحة: wrong population، wrong study design، wrong outcome، no full text…` });
  });
  if (assessed > 0 && exFT === 0 && fromDb > 0 && fromDb === assessed && assessed > 5) out.push({ lv: 'tip', t: 'ما استبعدت ولا دراسة بعد قراءة النص الكامل؟ نادراً بيصير. إذا استبعدت، سجّل الأسباب.' });
  if (identified && included >= 0 && included < 3 && assessed >= 0 && p.done) out.push({ lv: 'warn', t: `${included} دراسة بس بالآخر. قليل لمراجعة — احكي مع المشرف: وسّع السؤال أو السنين أو قواعد البيانات.` });
  if (!out.some((x) => x.lv === 'bad') && identified && fromDb >= 0) out.push({ lv: 'ok', t: `الأرقام متسقة: ${identified} لقيتهم ← ${screened} فرزتهم ← ${assessed} قريتهم كاملين ← ${included} اشتملتهم.` });
  return { identified, removed, screened, sought, assessed, exFT, fromDb, otherAssessed, fromOther, included, reasons, dbs, checks: out };
}

/* ---------------- timeline ----------------
   phases with weights; the plan is spread from today to the deadline */
export const PHASES = [
  { k: 'question', ar: 'السؤال والمعايير والبروتوكول', w: 1.2 },
  { k: 'search', ar: 'البحث بقواعد البيانات', w: 0.8 },
  { k: 'screen', ar: 'الفرز (العناوين ثم النص الكامل)', w: 2 },
  { k: 'extract', ar: 'استخراج البيانات وتقييم الجودة', w: 2 },
  { k: 'synth', ar: 'التحليل والتجميع', w: 1.4 },
  { k: 'write', ar: 'الكتابة والمراجعة مع المشرف', w: 2 },
  { k: 'defense', ar: 'التحضير للمناقشة', w: 0.6 }
];

/* lab and animal projects (2026-12-05): no screening; the bench work and the statistics instead */
export const PHASES_EXP = [
  { k: 'question', ar: 'السؤال والأهداف والتصميم', w: 1 },
  { k: 'prep', ar: 'تجهيز المواد والموافقات', w: 1 },
  { k: 'search', ar: 'قراءة الأدبيات (Literature review)', w: 1.4 },
  { k: 'bench', ar: 'التجارب وجمع البيانات', w: 2.6 },
  { k: 'stats', ar: 'التحليل الإحصائي', w: 0.8 },
  { k: 'write', ar: 'الكتابة والمراجعة مع المشرف', w: 2 },
  { k: 'defense', ar: 'التحضير للمناقشة', w: 0.6 }
];

export function makePlan(deadline, type, protocolOnly = false) {
  const end = new Date(deadline);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  if (isNaN(end)) return null;
  const days = Math.round((end - start) / 86400000);
  const exp = REVIEW_TYPES[type] && REVIEW_TYPES[type].kind === 'exp';
  const skip = type === 'nr' ? ['screen'] : exp && protocolOnly ? ['bench', 'stats'] : [];
  const ph = (exp ? PHASES_EXP : PHASES).filter((p) => !skip.includes(p.k)).map((p) => ({ ...p, w: type === 'scr' && p.k === 'extract' ? 1.4 : p.w }));
  const total = ph.reduce((a, p) => a + p.w, 0);
  let at = start.getTime();
  const rows = ph.map((p) => {
    const len = Math.max(1, Math.round((days * p.w) / total));
    const s = new Date(at), e = new Date(at + (len - 1) * 86400000);
    at += len * 86400000;
    return { ...p, s, e, len };
  });
  const need = { sr: 120, ma: 150, scr: 90, nr: 45, ir: 120, rr: 60, ur: 90, qes: 120, lab: 120, animal: 150 }[type] || 90;
  let lv = 'ok', msg = `${days} يوم — كافيين إذا التزمت بالخطة.`;
  if (days < 0) { lv = 'bad'; msg = 'التاريخ اللي حطيته فات.'; }
  else if (days < need * 0.5) { lv = 'bad'; msg = `${days} يوم قليل كثير لـ ${REVIEW_TYPES[type] ? REVIEW_TYPES[type].ar : 'هالنوع'}. ${exp ? 'قلّلوا الفحوصات، أو احكوا مع المشرف عن بروتوكول بس.' : 'فكّر بمراجعة سريعة أو ضيّق السؤال.'}`; }
  else if (days < need) { lv = 'warn'; msg = exp ? `${days} يوم — ضيقة شوي. قسّموا الفريق: ناس للمختبر وناس للـ Literature review بنفس الوقت.` : `${days} يوم — ضيقة شوي. اشتغل على الفرز والاستخراج بالتوازي مع زميلك.`; }
  return { days, rows, check: { lv, t: msg } };
}

/* how a team of N splits the work (projects here are 4–6 students) */
/* how many students: the rows of the group board (2026-12-04: no size to pick any more; the board grows as students
   join with the invite link or are added by hand). Old projects that only picked a size (1, «2 أو 3», «4 لـ 6»,
   «أكثر») keep it until they have rows.
   2026-12-05 (owner): the group is gone; «كم واحد بالفريق؟» in «بحثك» sets st.size (1–6, 6 = six or more). */
export function teamOf(st) {
  if (st && st.size) return Number(st.size) || 0;
  const rows = ((st && st.members) || []).length;
  return rows || ({ 1: 1, 3: 3, 5: 5, 7: 6 }[st && st.team] || 0);
}

export function teamTip(team, type, where) {
  const T = REVIEW_TYPES[type] || REVIEW_TYPES.sr;
  const n = Number(team) || 0;
  if (!n) return null;
  if (T.kind === 'exp') return n >= 4 ? { lv: 'ok', t: `فريق من ${n}: قسّموا الشغل — ناس للمختبر والقياسات، وناس للـ Literature review والكتابة، وواحد للإحصاء والمراجع.` } : null;
  if (n === 1) return T.reviewers > 1 ? { lv: 'warn', t: `${T.ar} بتحتاج شخص تاني يفرز معك بشكل مستقل. اطلب من زميل أو المشرف يراجع جزء من الدراسات، واذكر هاد بالـ methods.` } : null;
  if (where === 'screen') {
    if (n >= 4) return { lv: 'tip', t: `فريقكم ${n} طلاب: قسّموا النتائج على أزواج — كل زوج بيفرز جزء، وكل سجل بيقرأه اثنين لحالهم (Rayyan بيخفي القرارات)، وواحد من الفريق بيحسم الخلافات. هيك الفرز بيخلص أسرع بكثير.` };
    return { lv: 'tip', t: 'اثنين بيفرزوا كل سجل لحالهم، والتالت (أو المشرف) بيحسم الخلاف.' };
  }
  if (where === 'extract') {
    if (n >= 4) return { lv: 'tip', t: 'وزّعوا الدراسات: كل واحد بيستخرج وبيقيّم مجموعة، وزميله بيراجعها. جرّبوا النموذج سوا على دراستين أول، عشان الكل يعبّي بنفس الطريقة.' };
    return { lv: 'tip', t: 'واحد بيستخرج والتاني بيراجع، أو الاثنين لحالهم وبتقارنوا.' };
  }
  if (n >= 4) return { lv: 'ok', t: 'فريق كبير ممتاز للمراجعات: في ناس كفاية للفرز المزدوج، وواحد يحسم الخلافات، ونقدر نوزّع الكتابة على الفصول.' };
  return null;
}
