/* «حساب الجرعات» (2026-11-27): children's syrups and suspensions for the home page dose calculator.
   Checked against the product labels (SmPC / FDA), BNFc, WHO, CDC and GINA/BTS (sources in the project doc
   pharmaduck/update-2026-11-27-dose-calculator.md). Educational tool only: the UI says so on every screen.

   Fields
     n  name shown       k  extra search words       mg/ml  strength (mg in ml)
     m  'kd' = mg/kg per dose · 'ky' = mg/kg per day · 'fx' = fixed dose from fx(age, weight)
     v  the mg/kg number for kd/ky        f  doses per day
     mx max mg per day   mk max mg/kg per day   ms max mg per dose
     ma youngest age in months (below it: not for this age)   wa below this age (months): only with a doctor
     wmin / wmax  weight range in kg the product is meant for
     d  course in days   b  bottle size in ml   prn  "when needed" (fever/pain)
     lv choices that change the dose (indication or severity): each one overrides the fields above
     t  the pharmacist's note (Arabic)    dn  what the mg means when it is one part of a mix
   fx(a, w) gets a = { yr, mo } and the weight used, and returns { mg, f?, rule } or { stop: 'reason' }. */

export const CATS = [
  { key: 'fever', label: 'حرارة وألم', ic: '🌡️' },
  { key: 'abx', label: 'مضادات حيوية', ic: '🦠' },
  { key: 'allergy', label: 'حساسية وربو', ic: '🤧' },
  { key: 'gi', label: 'هضمي وطفيليات', ic: '🪱' },
];

const augNote = 'مع بداية الأكل (بيخفف اضطراب المعدة). بالثلاجة بعد التحضير، وصالح 7–10 أيام حسب النشرة.';
const amoxLv = [
  { n: 'عادي', s: '45 mg/kg/day', v: 45, ms: 875 },
  { n: 'جرعة عالية', s: '90 mg/kg/day · التهاب الأذن الوسطى', v: 90, ms: 2000, mx: 4000, d: 10 },
];

export const DOSE_DRUGS = [
  /* ---------- حرارة وألم ---------- */
  { id: 'p120', c: 'fever', n: 'Paracetamol 120mg/5mL', k: 'panadol acamol adol باراسيتامول بنادول أدول حرارة', m: 'kd', v: 15, f: 4, prn: 1, mg: 120, ml: 5, mx: 4000, mk: 75, ma: 1, wa: 3, d: 3, b: 100,
    t: 'كل 4–6 ساعات عند اللزوم، ولا تزيد عن 4 جرعات باليوم. تحت 3 شهور: بس بتعليمات طبيب.' },
  { id: 'p250', c: 'fever', n: 'Paracetamol 250mg/5mL', k: 'panadol forte باراسيتامول فورت', m: 'kd', v: 15, f: 4, prn: 1, mg: 250, ml: 5, mx: 4000, mk: 75, ma: 1, wa: 3, d: 3, b: 100,
    t: 'تركيز أعلى من شراب 120 — تأكد من التركيز المكتوب على العلبة قبل ما تعطي. كل 4–6 ساعات، وأقصى 4 جرعات باليوم.' },
  { id: 'i100', c: 'fever', n: 'Ibuprofen 100mg/5mL', k: 'brufen nurofen بروفين نوروفين ايبوبروفين حرارة', m: 'kd', v: 10, f: 3, prn: 1, mg: 100, ml: 5, mx: 1200, mk: 30, ma: 3, wa: 6, wmin: 5, d: 3, b: 100,
    t: 'بعد الأكل، كل 6–8 ساعات. من عمر 3 شهور ووزن فوق 5 كغ. تجنّبه مع الجفاف أو الترجيع الكتير أو الجدري المائي.' },
  { id: 'i200', c: 'fever', n: 'Ibuprofen 200mg/5mL', k: 'brufen forte بروفين فورت', m: 'kd', v: 10, f: 3, prn: 1, mg: 200, ml: 5, mx: 1200, mk: 30, ma: 3, wa: 6, wmin: 5, d: 3, b: 100,
    t: 'ضعف تركيز شراب 100 — لا تخلط بينهم. بعد الأكل. تجنّبه مع الجفاف أو الجدري المائي.' },

  /* ---------- مضادات حيوية ---------- */
  { id: 'a250', c: 'abx', n: 'Amoxicillin 250mg/5mL', k: 'moxypen amoxil أموكسيسيلين موكسيبين', m: 'ky', f: 2, mg: 250, ml: 5, ma: 1, d: 7, b: 100, lv: amoxLv,
    t: 'كل 12 ساعة، مع أو بدون أكل. الأفضل بالثلاجة بعد التحضير، ورجّ العلبة قبل كل جرعة.' },
  { id: 'a400', c: 'abx', n: 'Amoxicillin 400mg/5mL', k: 'moxypen amoxil 400 أموكسيسيلين', m: 'ky', f: 2, mg: 400, ml: 5, ma: 3, d: 7, b: 100, lv: amoxLv,
    t: 'كل 12 ساعة. مناسب أكثر للجرعة العالية لأنه بيقلل الحجم.' },
  { id: 'g228', c: 'abx', n: 'Augmentin 228mg/5mL (200/28.5)', dn: 'أموكسيسيلين', k: 'amoxiclav amoxicillin clavulanate أوجمنتين أوغمنتين', m: 'ky', f: 2, mg: 200, ml: 5, mk: 45, ms: 875, cl: 7.0175, ma: 3, d: 7, b: 70,
    lv: [{ n: 'خفيفة–متوسطة', s: '25 mg/kg/day', v: 25 }, { n: 'شديدة', s: '45 mg/kg/day · أذن، جيوب، صدر', v: 45 }],
    t: `الجرعة محسوبة على الأموكسيسيلين. ${augNote} تحت 3 شهور بيُستعمل تركيز 125/31.25.` },
  { id: 'g457', c: 'abx', n: 'Augmentin 457mg/5mL (400/57)', dn: 'أموكسيسيلين', k: 'amoxiclav bd 457 أوجمنتين أوغمنتين', m: 'ky', f: 2, mg: 400, ml: 5, mk: 45, ms: 875, cl: 7.0175, ma: 3, d: 7, b: 70,
    lv: [{ n: 'خفيفة–متوسطة', s: '25 mg/kg/day', v: 25 }, { n: 'شديدة', s: '45 mg/kg/day · أذن، جيوب، صدر', v: 45 }],
    t: `الجرعة محسوبة على الأموكسيسيلين. ${augNote}` },
  { id: 'ges', c: 'abx', n: 'Augmentin ES 642.9mg/5mL (600/42.9)', dn: 'أموكسيسيلين', k: 'amoxiclav es 600 أوجمنتين التهاب أذن', m: 'ky', v: 90, f: 2, mg: 600, ml: 5, mx: 4000, cl: 14, ma: 3, wmax: 40, d: 10, b: 100,
    t: 'للأطفال من 3 شهور ووزنهم أقل من 40 كغ، لالتهاب الأذن الوسطى المتكرر أو المقاوم. 90 mg/kg/day لمدة 10 أيام، مع بداية الأكل.' },
  { id: 'az', c: 'abx', n: 'Azithromycin 200mg/5mL', k: 'zithromax azomycin أزيثرومايسين زيثروماكس', m: 'ky', f: 1, mg: 200, ml: 5, mx: 500, ma: 6, d: 3, b: 15,
    lv: [{ n: 'كورس 3 أيام', s: '10 mg/kg مرة يومياً', v: 10, d: 3 }, { n: 'التهاب اللوز', s: '12 mg/kg × 5 أيام · من عمر سنتين', v: 12, d: 5, ma: 24 }],
    t: 'مرة يومياً، مع أو بدون أكل. يُحفظ بحرارة الغرفة.' },
  { id: 'cl125', c: 'abx', n: 'Clarithromycin 125mg/5mL', k: 'klacid كلاريثرومايسين كلاسيد', m: 'ky', v: 15, f: 2, mg: 125, ml: 5, ms: 500, ma: 6, d: 7, b: 60,
    t: 'كل 12 ساعة، مع أو بدون أكل. لا تحطه بالثلاجة. مثبّط قوي لـ CYP3A4 — راجع التداخلات.' },
  { id: 'cl250', c: 'abx', n: 'Clarithromycin 250mg/5mL', k: 'klacid forte كلاريثرومايسين كلاسيد', m: 'ky', v: 15, f: 2, mg: 250, ml: 5, ms: 500, ma: 6, d: 7, b: 60,
    t: 'ضعف تركيز شراب 125. كل 12 ساعة. لا تحطه بالثلاجة. مثبّط قوي لـ CYP3A4.' },
  { id: 'cfu', c: 'abx', n: 'Cefuroxime 125mg/5mL', k: 'zinnat سيفوروكسيم زينات', m: 'ky', f: 2, mg: 125, ml: 5, ma: 3, d: 10, b: 50,
    lv: [{ n: 'التهاب اللوز', s: '20 mg/kg/day', v: 20, mx: 500 }, { n: 'الأذن والجيوب', s: '30 mg/kg/day', v: 30, mx: 1000 }],
    t: 'مع الأكل (بيزيد الامتصاص). رجّه منيح. بالثلاجة بعد التحضير.' },
  { id: 'cf', c: 'abx', n: 'Cefixime 100mg/5mL', k: 'suprax سيفيكسيم سوبراكس', m: 'ky', v: 8, f: 1, mg: 100, ml: 5, mx: 400, ma: 6, d: 7, b: 60,
    t: 'مرة يومياً (أو مقسومة على جرعتين كل 12 ساعة)، مع أو بدون أكل.' },
  { id: 'cd', c: 'abx', n: 'Cefdinir 125mg/5mL', k: 'omnicef سيفدينير', m: 'ky', v: 14, f: 2, mg: 125, ml: 5, mx: 600, ma: 6, d: 7, b: 60,
    t: 'كل 12 ساعة. افصله ساعتين عن الحديد ومضادات الحموضة. ممكن يلوّن البراز أحمر مع الحديد — مش دم.' },
  { id: 'cx', c: 'abx', n: 'Cephalexin 250mg/5mL', k: 'keflex سيفاليكسين كفلكس', m: 'ky', f: 3, mg: 250, ml: 5, ms: 1000, ma: 1, d: 7, b: 100,
    lv: [{ n: 'عادي', s: '25 mg/kg/day', v: 25 }, { n: 'شديد', s: '50 mg/kg/day', v: 50 }],
    t: 'كل 8 ساعات. بالثلاجة بعد التحضير.' },
  { id: 'smx', c: 'abx', n: 'Co-trimoxazole 240mg/5mL (40/200)', dn: 'ترايميثوبريم', k: 'septrin bactrim sulfamethoxazole trimethoprim سبترين باكتريم', m: 'ky', v: 8, f: 2, mg: 40, ml: 5, mx: 320, ms: 160, ma: 2, d: 7, b: 100,
    t: 'الجرعة محسوبة على الترايميثوبريم (40 mg بكل 5 مل). ممنوع تحت شهرين. خلّي الطفل يشرب مي كتير. تجنّبه مع نقص G6PD.' },
  { id: 'mtz', c: 'abx', n: 'Metronidazole 125mg/5mL', k: 'flagyl فلاجيل مترونيدازول جيارديا أميبا', m: 'ky', f: 3, mg: 125, ml: 5, ma: 1, b: 100,
    lv: [{ n: 'جيارديا', s: '15 mg/kg/day × 5 أيام', v: 15, ms: 250, d: 5 }, { n: 'أميبا', s: '35 mg/kg/day × 7 أيام', v: 35, ms: 750, d: 7 }],
    t: 'المعلّق (بنزوات المترونيدازول) يُعطى قبل الأكل بساعة. طعمه مر، وممكن يغمّق لون البول.' },

  /* ---------- حساسية وربو ---------- */
  { id: 'ce', c: 'allergy', n: 'Cetirizine 5mg/5mL', k: 'zyrtec سيتريزين زيرتك', m: 'fx', f: 1, mg: 5, ml: 5, ma: 6, d: 7, b: 60,
    fx: (a) => (a.mo < 24 ? { mg: 2.5, rule: '6–23 شهر: 2.5 mg' } : a.yr < 6 ? { mg: 2.5, rule: '2–5 سنين: 2.5 mg (ممكن تصير 5 mg باليوم)' } : a.yr < 12 ? { mg: 5, rule: '6–11 سنة: 5 mg (لحد 10 mg)' } : { mg: 10, rule: '12 سنة وفوق: 10 mg' }),
    t: 'مرة يومياً. ممكن يعمل نعاس خفيف، فالمسا أحسن.' },
  { id: 'lo', c: 'allergy', n: 'Loratadine 5mg/5mL', k: 'claritine لوراتادين كلاريتين', m: 'fx', f: 1, mg: 5, ml: 5, ma: 24, needW: 1, d: 7, b: 60,
    fx: (a, w) => (w > 30 ? { mg: 10, rule: 'وزن فوق 30 كغ: 10 mg' } : { mg: 5, rule: 'وزن 30 كغ أو أقل: 5 mg' }),
    t: 'مرة يومياً، من عمر سنتين. الجرعة بتعتمد على الوزن.' },
  { id: 'dl', c: 'allergy', n: 'Desloratadine 2.5mg/5mL', k: 'aerius ديسلوراتادين إيريوس', m: 'fx', f: 1, mg: 2.5, ml: 5, ma: 12, d: 7, b: 60,
    fx: (a) => (a.yr < 6 ? { mg: 1.25, rule: '1–5 سنين: 1.25 mg' } : a.yr < 12 ? { mg: 2.5, rule: '6–11 سنة: 2.5 mg' } : { mg: 5, rule: '12 سنة وفوق: 5 mg' }),
    t: 'مرة يومياً، مع أو بدون أكل. من عمر سنة.' },
  { id: 'cpm', c: 'allergy', n: 'Chlorphenamine 2mg/5mL', k: 'chlorpheniramine piriton كلورفينيرامين', m: 'fx', mg: 2, ml: 5, ma: 12, d: 5, b: 100,
    fx: (a) => (a.mo < 24 ? { mg: 1, f: 2, rule: '1–2 سنة: 1 mg مرتين باليوم (أقصى 2 mg)' } : a.yr < 6 ? { mg: 1, f: 4, prn: 1, rule: '2–5 سنين: 1 mg كل 4–6 ساعات (أقصى 6 mg باليوم)' } : a.yr < 12 ? { mg: 2, f: 4, prn: 1, rule: '6–11 سنة: 2 mg كل 4–6 ساعات (أقصى 12 mg باليوم)' } : { mg: 4, f: 4, prn: 1, rule: '12 سنة وفوق: 4 mg كل 4–6 ساعات (أقصى 24 mg باليوم)' }),
    t: 'مضاد هستامين قديم وبيعمل نعاس. ممنوع تحت سنة، وما بيُنصح فيه لأدوية الرشح تحت 6 سنين.' },
  { id: 'pr', c: 'allergy', n: 'Prednisolone 15mg/5mL', k: 'predo بريدنيزولون بريدو ربو', m: 'ky', f: 1, mg: 15, ml: 5, mx: 40, ma: 1, d: 3, b: 60,
    lv: [{ n: '1 mg/kg', s: 'الأشيع للربو', v: 1 }, { n: '2 mg/kg', s: 'النوبة الأشد', v: 2 }],
    t: 'مرة الصبح بعد الفطور، 3–5 أيام، وما بيحتاج تنزيل تدريجي بالكورس القصير. أقصى 40 mg باليوم للربو.' },
  { id: 'sa', c: 'allergy', n: 'Salbutamol 2mg/5mL', k: 'ventolin سالبيوتامول فنتولين ربو', m: 'fx', f: 3, mg: 2, ml: 5, ma: 24, d: 5, b: 100,
    fx: (a, w) => (a.yr < 6 ? { mg: Math.min(0.1 * w, 2), rule: `2–5 سنين: 0.1 mg/kg للجرعة (أقصى 2 mg) = ${(Math.min(0.1 * w, 2)).toFixed(1)} mg`, w: 1 } : a.yr < 12 ? { mg: 2, rule: '6–11 سنة: 2 mg' } : { mg: 2, rule: '12 سنة وفوق: 2 mg (لحد 4 mg)' }),
    t: 'الشراب مش مفضّل للربو: البخاخ مع الفاصل (Spacer) أسرع وأقوى وأعراضه أقل. ممكن يعمل رجفة وخفقان.', warnAlways: 'الشراب مش العلاج المفضّل للربو — البخاخ مع الفاصل أحسن.' },

  /* ---------- هضمي وطفيليات ---------- */
  { id: 'ond', c: 'gi', n: 'Ondansetron 4mg/5mL', k: 'zofran أوندانسيترون زوفران ترجيع استفراغ', m: 'fx', f: 1, mg: 4, ml: 5, ma: 6, needW: 1, d: 1, b: 50, once: 1,
    fx: (a, w) => (w < 8 ? { stop: 'أقل من 8 كغ: ما في دراسات كافية — بس بقرار طبيب.' } : w <= 15 ? { mg: 2, rule: '8–15 كغ: 2 mg' } : w <= 30 ? { mg: 4, rule: '15–30 كغ: 4 mg' } : { mg: 8, rule: 'فوق 30 كغ: 8 mg' }),
    t: 'جرعة وحدة للترجيع مع التهاب المعدة والأمعاء، عشان الطفل يقدر يشرب محلول الإماهة. بوصفة طبيب (ممكن يطوّل QT).' },
  { id: 'ntz', c: 'gi', n: 'Nitazoxanide 100mg/5mL', k: 'nanazoxid alinia نيتازوكسانيد نانازوكسيد جيارديا', m: 'fx', f: 2, mg: 100, ml: 5, ma: 12, d: 3, b: 60,
    fx: (a) => (a.yr < 4 ? { mg: 100, rule: '1–3 سنين: 100 mg' } : a.yr < 12 ? { mg: 200, rule: '4–11 سنة: 200 mg' } : { mg: 500, rule: '12 سنة وفوق: 500 mg' }),
    t: 'كل 12 ساعة مع الأكل، 3 أيام. لإسهال الجيارديا والكريبتوسبوريديوم.' },
  { id: 'alb', c: 'gi', n: 'Albendazole 200mg/5mL', k: 'zentel ألبيندازول زنتل ديدان', m: 'fx', f: 1, mg: 200, ml: 5, ma: 12, d: 1, b: 20, once: 1,
    fx: (a) => (a.mo < 24 ? { mg: 200, rule: '12–23 شهر: 200 mg' } : { mg: 400, rule: 'سنتين وفوق: 400 mg' }),
    t: 'جرعة وحدة للديدان المعوية. دودة الدبوس: تُعاد بعد أسبوعين، والأفضل يتعالج كل أهل البيت.' },
  { id: 'meb', c: 'gi', n: 'Mebendazole 100mg/5mL', k: 'vermox ميبيندازول فيرموكس ديدان', m: 'fx', mg: 100, ml: 5, ma: 12, wa: 24, b: 30,
    lv: [{ n: 'ديدان معوية', s: '100 mg مرتين × 3 أيام', f: 2, d: 3 }, { n: 'دودة الدبوس', s: 'جرعة وحدة، تُعاد بعد أسبوعين', f: 1, d: 1, once: 1 }],
    fx: () => ({ mg: 100, rule: 'جرعة ثابتة: 100 mg' }),
    t: 'نفس الجرعة لكل الأعمار من سنتين. تحت سنتين بس بتعليمات طبيب.' },
  { id: 'zn', c: 'gi', n: 'Zinc 20mg/5mL', k: 'zinc sulfate زنك إسهال', m: 'fx', f: 1, mg: 20, ml: 5, ma: 1, d: 10, b: 100,
    fx: (a) => (a.mo < 6 ? { mg: 10, rule: 'أقل من 6 شهور: 10 mg' } : { mg: 20, rule: '6 شهور وفوق: 20 mg' }),
    t: 'مع محلول الإماهة (ORS) مش بداله، 10–14 يوم حتى لو وقف الإسهال. تركيز الزنك بيختلف بين الشركات — اقرأ العلبة.' },
];
