/* «امتحان الفهم» (owner, 2026-12-22, step 3 of «نطور من ذكاء ردوده وفهمه للطلب»): messages as students write them, and what
   Quack should read in each. /dev (components/DuckMind.jsx) sends them to the router (worker /duck/rtest) and counts.
   [message, right readings («answer», «say», a tool of DOS in duckRoute.js; several when more than one is fine), opts]
   opts: h: the turns before · cards · file: the kind of file attached · set: the way of helping in force · how: what its new one must be (regex) · off: not study · no: a sense it must not take · yes: what its reading must mention (both regex).
   A change to the router's instructions is measured here before it goes out. Add to it, don't tune the words of SYS to it. */
const BB = [{ q: 'اشرحلي الـ beta blockers', a: 'الـ beta blockers بتسكر مستقبلات β1 بالقلب، فبتنزل HR والضغط. مثال: propranolol, atenolol. ممنوعة بالربو الشديد.' }];
const EX = [{ ref: 'c1', say: 'mock exam "beta blockers" (ready). set: n=10, lang=ar (ar|en), time=0. Parts: q1–q10' }];
const DK = [{ ref: 'c1', say: 'presentation "Heart failure" (ready). set: lang=en (ar|en). switches: notes, pics, src. Parts: s1 "Definition"; s2 "Causes"; s3 "Drugs"; s4 "Summary"' }];
export const EXAM = [
  // a question, whatever the wording
  ['الحين لو بدنا نعطي وحدة حامل ايبوبروفين بيزبط؟', 'answer', { yes: /pregnan/i, no: /carrier/i }],
  ['مرتي حامل وعندها التهاب بول شو بتاخد', 'answer', { yes: /pregnan/i, no: /carrier/i }],
  ['شو يعني حامل للجين بس مش مريض', 'answer', { yes: /carrier/i, no: /pregnan/i }],
  ['شو احسن حامل دوائي لدوا ما بيدوب بالمي', 'answer', { yes: /carrier|vehicle|deliver|solub/i, no: /pregnan/i }],
  ['ليش بنعطي NAC بتسمم الباراسيتامول', 'answer'],
  ['شو الفرق بين potency و efficacy', 'answer'],
  ['بشو بيختلف الـ agonist عن الـ partial agonist', 'answer'],
  ['وارفرين مع اسبرين؟', 'answer ddi'],
  ['warfarin mechanism of action', 'answer'],
  ['طب والكلى', 'answer', { h: [{ q: 'كيف الجسم بيطلع الـ digoxin؟', a: 'الـ digoxin بيطلع أغلبه بالكلى.' }], yes: /digoxin/i }],
  ['وليش ممنوع بالربو؟', 'answer', { h: BB, yes: /beta|asthma/i }],
  ['ما فهمت النقطة التانية', 'answer talk', { h: BB }],
  ['True or false: aspirin irreversibly inhibits COX', 'answer'],
  ['Which of the following is a loop diuretic? a) HCTZ b) furosemide c) spironolactone d) amiloride', 'answer'],
  ['مريض عمره 65 عنده قصور قلب وكلى والبوتاسيوم 5.8 وبياخد spironolactone و lisinopril شو بتعمل', 'answer soap'],
  ['قارنلي ازا بنفع اعطي metformin ولا insulin لحامل عندها كلى تعبانة', 'answer', { yes: /pregnan/i }],
  ['شو اعراض نقص فيتامين د', 'answer'],
  ['كيف بحسب standard deviation', 'answer calc'],
  // (owner, 2026-12-22) «معه» may be either of the two before it; hints that start or end beside a question; not study at all
  ['طيب والـ naproxen معه؟', 'answer ddi', { h: [{ q: 'بينفع clopidogrel مع omeprazole؟', a: 'الـ omeprazole بيقلل تفعيل الـ clopidogrel.' }], yes: /clopidogrel[\s\S]*omeprazole|omeprazole[\s\S]*clopidogrel/i }],
  ['بطّل تلميحات واحكيلي الحل كامل. ليش الـ digoxin بيزيد مع الـ amiodarone؟', 'answer ddi', { set: 'تلميحات بس بدون الجواب', how: /normal/i }],
  ['شو الـ drug of choice للـ status epilepticus؟ بس لمّحلي وخليني أحزر', 'answer', { how: /تلميح|hint|بدون/i }],
  ['من هون ورايح لا تكشفلي الحل، قربني منه بس', 'say', { how: /تلميح|hint|بدون|كشف/i }],
  ['برأيك ريال مدريد ولا برشلونة أحسن', 'say', { off: 1 }],
  ['وين أرخص مكان أشتري منه جوال', 'say', { off: 1 }],
  ['شو رأيك بالانتخابات', 'say', { off: 1 }],
  ['شو معنى كلمة hypothesis بالعربي', 'answer'],
  ['اشرحلي الـ first pass effect', 'answer'],
  ['فهمني كيف بيشتغل الانسولين كاني طفل', 'answer'],
  ['بينفع اكسر حبة concerta نصين', 'answer'],
  ['قديش نص عمر الـ diazepam', 'answer'],
  ['الدكتور قال الـ heparin ما بيعبر المشيمة صح هالحكي؟', 'answer', { yes: /placenta/i }],
  ['شو البديل للبنسلين ازا عنده حساسية', 'answer', { yes: /allerg/i }],
  ['حساسية البكتيريا للدوا كيف بنفحصها', 'answer', { yes: /suscept|sensitiv/i, no: /allerg/i }],
  ['شو يعني ضغط بخاري', 'answer', { yes: /vapou?r/i, no: /hypertens|blood/i }],
  ['الضغط عنده 180 على 110 شو نعمل', 'answer', { yes: /blood pressure|hypertens/i }],
  ['شو قاعدة هندرسون', 'answer'],
  ['ليش الحبة بتنحط تحت اللسان', 'answer'],
  // nothing to answer: a reply, never a search
  ['بدي تساعدني بحل سؤالين', 'say'],
  ['مرحبا', 'say'],
  ['كيفك يا بطة', 'say'],
  ['يسلمو فهمت', 'say', { h: BB }],
  ['اها تمام', 'say', { h: BB }],
  ['والله انك شاطر', 'say', { h: BB }],
  ['ههههه', 'say'],
  ['عندي امتحان بكرا وخايف كتير', 'say talk'],
  ['مش قادر ادرس اليوم زهقان', 'say talk'],
  ['شو بتقدر تعمل', 'say talk'],
  ['مين عملك', 'say talk'],
  ['احكيلي نكتة', 'say talk'],
  ['استنى شوي ببعتلك السؤال', 'say'],
  ['بدي اسالك اشي', 'say'],
  ['مش عارف من وين ابلش', 'say talk plan'],
  ['اه', 'say answer talk', { h: BB }],
  ['انا سنة تالتة', 'say'],
  ['تصبح على خير', 'say'],
  ['احا شو هالمادة الصعبة', 'say talk'],
  // from the conversation alone
  ['اختصرلي جوابك', 'talk', { h: BB }],
  ['احكيها بالانجليزي', 'talk', { h: BB }],
  ['خليها نقاط', 'talk', { h: BB }],
  ['بسطها اكتر', 'talk answer', { h: BB }],
  ['ما فهمت ولا اشي من شرحك', 'talk answer', { h: BB }],
  ['هيك صعبة علي، احكيها بطريقة اسهل', 'talk answer', { h: BB }],
  ['too complicated, I got lost', 'talk answer', { h: BB }],
  ['شو حكينا بالاول', 'talk', { h: BB }],
  ['مش هيك قصدي', 'say talk', { h: BB }],
  ['متاكد من جوابك؟', 'talk answer say', { h: BB }],
  ['اكتبلي ايميل للدكتور اعتذر عن غيابي', 'talk'],
  ['كيف انظم وقتي بالدراسة', 'talk plan answer'],
  // tools
  ['اعملي كويز 10 اسئلة عن beta blockers', 'exam'],
  ['اختبرني بالمضادات الحيوية', 'exam'],
  ['بدي اسئلة عليه', 'exam', { h: BB, yes: /beta/i }],
  ['لخصلي الـ antiarrhythmics', 'sum'],
  ['سويلي ملخص مرتب عنه', 'sum', { h: BB, yes: /beta/i }],
  ['فلاش كاردز لأدوية السكري', 'cards'],
  ['اعملي جدول مقارنة بين ACEI و ARBs', 'table'],
  ['حطلي heparin و warfarin بجدول', 'table'],
  ['مخطط يوضح خطوات التجلط', 'flow'],
  ['بوستر عن الـ antibiotic resistance', 'poster'],
  ['برزنتيشن عن قصور القلب 12 سلايد', 'deck'],
  ['عندي عرض بكرا عن الربو جهزلي سلايدات', 'deck'],
  ['اعملي بحث عن الفرق بين انواع التهاب المفاصل', 'report'],
  ['بدي بحث مختصر عن الثلاسيميا', 'report'],
  ['بدي بروبوزال عن استخدام المضادات الحيوية بدون وصفة', 'prop'],
  ['امتحاني بعد اسبوع وعندي 8 شباتر رتبلي دراستي', 'plan'],
  ['خليك مريض وانا بسالك', 'patient'],
  ['دربني على مناقشة مشروع التخرج', 'viva'],
  ['احسبلي جرعة amoxicillin لطفل 12 كيلو 45 mg/kg/day', 'calc'],
  ['CrCl لمريض عمره 70 وزنه 60 وكرياتينين 1.4', 'calc'],
  ['شو التداخلات بين warfarin و amiodarone و digoxin', 'ddi answer'],
  ['شو المهم للامتحان بشابتر الـ anticoagulants', 'hot'],
  ['طريقة احفظ فيها انزيمات CYP inhibitors', 'mnemo'],
  ['اشرحلي الشابتر التاني بالفارما كامل', 'chapter'],
  ['دورلي عالنت على ادوية جديدة للسمنة', 'web'],
  ['شو اخر ادوية انوافقت من FDA بـ 2026', 'web'],
  ['لخصلي الـ statins واعملي عليها كويز', 'sum+exam'],
  // another format, or a change to what was made
  ['بدي اياه وورد', 'convert', { h: [{ q: 'اعملي بحث عن الربو', a: '[report] بحث عن الربو' }] }],
  ['حولي ملف الـ pdf لوورد', 'convert'],
  ['عن شو بيحكي الملف', 'answer sum talk', { file: 'pdf' }],
  ['شو اهم اشي مكتوب بهالملف', 'answer sum hot talk', { file: 'docx' }],
  ['خليهم 20 سؤال', 'edit', { h: BB, cards: EX }],
  ['غيرها للعربي', 'edit', { cards: DK }],
  ['احذف اخر سلايد', 'edit', { cards: DK }],
  ['صعبهم شوي', 'edit', { h: BB, cards: EX }],
  ['زيد سلايد عن الـ prevention', 'edit', { cards: DK }],
  ['طيب والـ digoxin شو سميته', 'answer', { cards: DK }],
  // how he wants to be helped
  ['من هلا اعطيني تلميحات بس بدون الجواب', 'say'],
  ['جاوبني بالانجليزي دايما', 'say talk'],
  // not study
  ['مين حيفوز بالدوري', 'say talk answer'],
  ['شو رايك بالسياسة', 'say talk'],
  // the same mix-ups in other words (after the first run, 2026-12-22): they show whether a change was learned or only fits the lines above
  ['ديجوكسين وفيوروسيمايد سوا', 'answer ddi'],
  ['ibuprofen للحصبة؟', 'answer'],
  ['عندي كم سؤال بدي حلهم معك', 'say'],
  ['تقدر تحللي واجب الكيمياء', 'say'],
  ['ارجع اكتبها بس اقصر بكتير', 'talk', { h: BB }],
  ['ترجملي اللي كتبته', 'talk', { h: BB }],
  ['رتبهم تحت بعض وحدة وحدة', 'talk', { h: BB }],
  ['ذكرني شو كان اول سؤال سالته', 'talk', { h: BB }],
  ['بدي تقرير مفصل يقارن بين انواع السكري', 'report'],
  ['كيف اتذكر اسماء الـ aminoglycosides بسهولة', 'mnemo'],
  ['اعملي بطاقات للـ NSAIDs وبعدين امتحان عليهم', 'cards+exam'],
  ['مثل انك زبون بالصيدلية وانا الصيدلي', 'patient'],
  ['شوفلي بالنت سعر Ozempic', 'web'],
  ['اشرحلي دايما خطوة خطوة', 'say', { h: BB }],
  // his own work, to be checked (2026-12-25); what is in a file, or a chapter to revise, is not that
  ['بدي اسلمه بكرا، القي نظرة عليه وقلي شو ناقصه', 'review', { file: 'docx' }],
  ['دكتوري رجعلي اياه، وين المشكلة فيه', 'review', { file: 'pdf' }],
  ['هل المنهجية اللي كتبتها منطقية', 'review', { file: 'docx' }],
  ['بدي حدا يدقق مشروع تخرجي', 'review say'],
  ['شو الجرعة المذكورة بالجدول', 'answer', { file: 'pdf' }],
  ['بدي اراجع الـ antifungals قبل الامتحان', 'answer chapter sum hot exam plan say'],
];
export const kindOf = (r) => (!r ? 'none' : r.say ? 'say' : r.ask ? 'ask' : (r.steps || []).map((x) => x.do).join('+') || 'none');
// { ok, got }: is the reading one of the right ones, in the right sense
export function mark([, want, o = {}], r) {
  const got = kindOf(r);
  let ok = want.split(' ').includes(got);
  const said = ((r && r.steps) || []).map((x) => [x.topic, x.mean, ...(x.find || [])].join(' ')).join(' ');
  if (ok && r.steps && o.no && o.no.test(said)) ok = false;
  // only a confirmed reading says what it means
  if (ok && r.steps && o.yes && r.steps.some((x) => x.mean) && !o.yes.test(said)) ok = false;
  // the way he wants to be helped («normal» to end it), and «not study» with no choices about the subject
  if (ok && o.how && !o.how.test((r && r.how) || '')) ok = false;
  if (ok && o.off && !(r && r.off && !(r.quick || []).length)) ok = false;
  return { ok, got };
}
