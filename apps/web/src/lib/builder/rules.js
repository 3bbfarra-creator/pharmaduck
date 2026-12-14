/* «قوانين الموقع» for «ابني تحدي» (owner, 2026-12-13: «الإرشادات هي القوانين اللي هيتبعها الموقع بالتعديل … يغني
   المطورين عن استعمال الـ AI»). Everything here is plain rules, no AI: the builder (pages/BuilderPage.jsx) runs them on
   the files a developer gives and on every edit, and the site's engine (components/CustomChallenge.jsx) shows the
   result the same way as the hand-made challenges. RULES below is also the page «قوانين الموقع» in the builder, so
   every rule a developer sees is one the code really applies (keep the two together when you change one).

   A challenge: { slug, title (عربي), en, grp ('y12'|'y34'|'y5'|'more'), icon (line-set emoji), sub,
                  chapters: [{ id, t }], sections: [section], questions: [q], past: [q] }
   section (the shared «شرح» format, public/challenge/notes-blocks.js): { id, ch, h, en, sl, idea, blocks }
   q: { id, sec (section id), l (1–3), q, o: [..], a (index, -1 = no marked answer), e, src: 'auto'|'past'|'dev', kind } */

import { ICON_CHOICES, iconName } from '@/lib/lineIcons.js';
import { GAMES, MOL3D } from '@/lib/builder/games';
import { EXT_RULES } from '@/lib/builder/extgame';

export const RULES = [
  { area: 'الملفات', items: [
    'بيقرا PowerPoint وWord وPDF ونص، على الجهاز نفسه وما بيرفع الملف لأي مكان.',
    'كل شريحة عنوانها بيصير قسم. الشرائح المتتالية بنفس العنوان (مع «cont.» أو رقم) بتنجمع بقسم واحد.',
    'كذا ملف: كل ملف (محاضرة) شابتر، اسمه من غلافه: أول سطر هو موضوع، مش اسم الدكتور ولا الجامعة ولا اسم المادة (سطر بيتكرر على غلافين أو أكثر هو اسم المادة)، وإلا من اسم الملف.',
    'ملف واحد: شريحة فيها عنوان بس (فاصل) بتبلّش شابتر جديد. إذا ما في فواصل، كل 8 أقسام شابتر.',
    'قسم فيه أقل من 3 نقاط بينضم للقسم اللي قبله (وعنوانه بيصير عنوان أول قائمة فيه)، والشابتر فيه 10 أقسام كحد أعلى: الزيادة بتنجمع مع جارتها الأصغر.',
    'صفحة بدون عنوان، أو عنوانها اسم دكتور، بتكمّل القسم اللي قبلها. النجمة والنقطة قبل العنوان بينشالوا.',
    'شريحة الغلاف وشرائح «Thank you» و«Questions?» و«References» و«Outline/Contents» و«Objectives» بتنشال لحالها.',
    'الرؤوس والتذييلات المكررة بكل صفحة وأرقام الصفحات بتنشال من الـ PDF.',
    'صفحة PDF ممسوحة (ما فيها نص حقيقي)، أو صفحة أو شريحة أو صفحة Word فيها صورة كبيرة، أو صورة مرفوعة لحالها، بتنقرا بالـ OCR (إنجليزي وعربي) وبتمشي على نفس القوانين. الكلام المكرر بين النص والصورة بينشال.',
    'خط الإيد وعلامات الصح المرسومة ما بتنقرا: السؤال اللي جوابه معلّم بس بعلامة بيطلع بدون جواب، والنشر بيوقف لحد ما يتعلّم.',
  ] },
  { area: 'الشرح (الشكل الموحّد)', items: [
    'كل قسم: عنوان عربي، تحته الإنجليزي وأرقام الشرائح، سطر «الفكرة» واحد، وبعدين قوالب ثابتة بدل الفقرات.',
    'سطر «مصطلح: تعريف» (أو – أو =) والمصطلح 6 كلمات أو أقل → قالب «مصطلحات».',
    'سطور مرقّمة أو «first / then / finally / step» ورا بعض → قالب «خطوات».',
    'جدول بعمودين أو أكثر → قالب «مقارنة».',
    'سطر فيه سهمين أو أكثر (→ أو ->) → قالب «تسلسل».',
    'سطر فيه important / note / remember / must / never / always / drug of choice / first-line / contraindicated / most common → قالب 🔑.',
    'عنوان فرعي آخره «:» وتحته نقاط قصيرة → شارات، والطويلة → نقاط.',
    'الباقي → نقاط، 8 بالقالب كحد أعلى.',
    'العربي والإنجليزي ما بيتخالطوا بسطر: كلمة إنجليزية بين قوسين جوا جملة عربية بتنتقل لقالب المصطلحات لحالها.',
    'الأرقام بالأرقام الغربية (1، 2، 3) — الأرقام الهندية بتتحوّل لحالها.',
    'سطر عربي ما بيزيد عن 110 حرف، و«الفكرة» سطر واحد إلزامي لكل قسم (بالعربي).',
  ] },
  { area: 'الأسئلة', items: [
    'من كل مصطلح: «أي مصطلح معناه …؟» و«… هو؟»، والخيارات الغلط مصطلحات من نفس الشابتر.',
    'من كل جدول مقارنة: «مين فيهم بيتصف بـ …؟».',
    'من كل خطوات (3 أو أكثر): «شو بيجي بعد …؟».',
    'صح ولا غلط من جمل 🔑 والنقاط: الغلط بيتعمل بقلب كلمة وحدة (increase↔decrease، agonist↔antagonist، always↔never …) أو تغيير رقم.',
    'فراغات: جملة 🔑 أو نقطة فيها مصطلح من الشابتر → المصطلح بينشال، والخيارات الغلط مصطلحات ثانية من نفس الشابتر.',
    '«أي وحدة مش …؟»: قائمة إلها عنوان (شارات أو نقاط قصيرة) → الجواب عنصر من قائمة ثانية أو مصطلح من قسم ثاني.',
    'أرقام: جملة فيها رقم ووحدة (mg، %، ساعات، أيام …) → الرقم الصح وثلاث أرقام غلط بنفس الوحدة.',
    'أسئلة الأدوية: كل اسم دواء بالشرائح بيعرفه RxClass → «لأي صنف بينتمي؟» و«شو آلية عمله؟»، والخيارات الغلط أصناف أدوية ثانية بالتحدي.',
    'حالات من نشرات openFDA: «مريضة حامل»، «مريض عنده …»: الدواء اللي نشرته بتذكر المانع أو التحذير هو الصح، والباقي أدوية التحدي اللي نشراتها ما بتذكره.',
    'كل سؤال مربوط بقسمه (زر «اقرأ الشرح»)، وإله توضيح من نفس السطر اللي انعمل منه.',
    '4 خيارات للاختيار من متعدد، كلها مختلفة، وواحد بس صح. ترتيب الخيارات بيتخلط مرة وحدة وبيضل ثابت.',
    'المستوى: 1 تعريفات، 2 مقارنات وخطوات وفراغات و«مش» وأصناف الأدوية، 3 صح ولا غلط المقلوبة والأرقام والحالات.',
    'أسئلة مكررة (نفس النص) بتنشال.',
  ] },
  { area: 'أسئلة الامتحانات السابقة', items: [
    'سؤال بيبلّش برقم (1. أو 1) أو Q1)، وخياراته بتبلّش بـ a) / A. / (a).',
    'الجواب الصح من: نجمة * جنب الخيار، أو سطر «Answer: B»، أو جدول إجابات بالآخر (1-B أو 1. B أو 1B).',
    'سؤال بدون جواب معلّم بيوقف النشر لحد ما المطوّر يعلّمه.',
    'كل سؤال سابق بينربط بالقسم اللي كلماته أقرب إله.',
  ] },
  { area: 'فحص الأجوبة (افحص الأجوبة)', items: [
    'لكل سؤال سابق وكل سؤال كتبه مطوّر، الموقع بيدوّر على دليل للجواب المعلّم بثلاث أماكن، بدون AI:',
    'الشرائح: السطور اللي فيها كلمات السؤال — إذا بتذكر الجواب المعلّم ✓، وإذا بتذكر خيار ثاني بس ✗.',
    'بنوك أسئلة الموقع المراجَعة (الفارما، السموم، العلاجيات وغيرها): نفس السؤال (تشابه 80٪ أو أكثر) بجواب ثاني ✗، وبنفس الجواب ✓.',
    'RxClass (المكتبة الطبية الأمريكية NIH): صنف الدواء وآلية عمله، لأسئلة «X belongs to / mechanism of X» أو «which drug is a …».',
    'نشرات الأدوية الرسمية openFDA: الاستعمالات وموانع الاستعمال والتداخلات والحمل والأعراض الجانبية والتحذير المؤطّر.',
    'ولا دليل ⚠ (أسئلة الحالات والفهم غالباً هيك). ✗ بيوقف النشر لحد ما المطوّر يعلّم «راجعته، والجواب المعلّم صح» أو يصلّح الجواب.',
  ] },
  { area: 'ابني التحدي كامل (زر وحدة)', items: [
    'بتعطيه الاسم والسنة وملفات المادة والامتحانات، وهو بيعمل كل الخطوات لحاله بالترتيب: الأقسام، العربي، الأسئلة، أسئلة الأدوية، الامتحانات، اقتراح الأجوبة، فحص الأجوبة، المشاهد، والتصليح التلقائي.',
    'العنوان العربي: أول إشي من القاموس — العناوين اللي الموقع بيستعملها بتحدياته ومشاهده (793 عنوان) واللي صحّحه المطورين قبل.',
    'إذا مش بالقاموس وثلث كلماته على الأقل معروفة (فيه كمان 250 كلمة شائعة بعناوين المحاضرات: factors، rate، administration، reactions…) → بيترجمه كلمة كلمة بترتيب العربي («Hepatic metabolism of drugs» → «الأيض الكبدي للأدوية»، «Factors affecting dissolution rate» → «العوامل المؤثرة على معدّل الذوبان»، «Phase II reactions» → «تفاعلات المرحلة الثانية»)، والكلمة المش معروفة بتنكتب بالحروف العربية. الرموز اللي قبل العنوان (* • -) بتنشال.',
    'غير هيك → المصطلح كله بينكتب بالحروف العربية («Hepatotoxicity» → «هيباتوتوكسيسيتي»).',
    'أي عنوان بيغيّره المطوّر وبيحفظ، القاموس بيتعلّمه لكل التحديات الجاية.',
    '«الفكرة» من قالب حسب محتوى القسم (مقارنة، خطوات، تسلسل، مصطلحات، 🔑، نقاط).',
    'المشهد: مشهدين لكل شابتر كحد أعلى، ومشهد الموقع ما بيتكرر بنفس التحدي. قسم بيشارك 6 كلمات مميزة أو أكثر مع مشهد من مشاهد الموقع الـ101 بياخده (والتبويب اللي بيذكره). غير هيك بياخد قالب على صورة الجسم، بالعضو اللي كلماته بتذكره: تسلسل (3 لـ 6) كلامه عن دورة أو رجوع للبداية ← «الدورة»، أي تسلسل تاني ← «الخطوات»، جدول مقارنة بعمودين وصفّين أو أكثر ← «المقارنة»، وقسم عن ضرر على عضو (سمّية، تلف، تأثيرات جانبية) فيه قائمة قصيرة ← «العضو المتأثر». القوائم والتعريفات بدون مشهد. لما يكون في أكثر من مشهدين بالشابتر، مشاهد الموقع أولاً (الأكثر كلمات مشتركة)، بعدين القوالب الأطول.',
    'سؤال سابق بدون جواب معلّم: كل خيار بينفحص كأنه الجواب (الشرائح، بنوك الموقع، RxClass وopenFDA). إذا خيار واحد بس إله دليل → «اقتراح جواب» (ثقة عالية من بنك الموقع أو مصدرين، متوسطة من مصدر واحد). ما في تصويت، والاقتراح ما بيتعلّم لحاله: المطوّر بيضغط «اعتمده».',
    'بالآخر قائمة «اللي عليك»: العناوين المكتوبة بالحروف أو المترجمة كلمة كلمة، «الفكرة» من قالب، المشاهد المختارة، الأسئلة السابقة، الأجوبة اللي الدليل بيخالفها، وأسئلة الحالات.',
  ] },
  { area: 'الألعاب (بتنعمل لحالها من البيانات)', items: [
    ...GAMES.map((g) => `${g.name} — ${g.from}. بتبيّن إذا في ${g.min} ${g.sub} أو أكثر.`),
    `${MOL3D.name} — ${MOL3D.from}. وفيها «استكشف» و«اضغط على الجزء».`,
    'الخيارات الغلط من نفس التحدي، والشرح بعد الجواب هو سطر الشريحة نفسه.',
    'المطوّر بيطفي أي لعبة أو بيشيل أي عنصر منها من «الألعاب» باللوحة، والتحدي المنشور بيبيّن اللي خلاه بس.',
    'لعبة ما إلها بيانات كفاية ما بتبيّن.',
  ] },
  { area: 'الشكل والكلمات', items: [
    'الأيقونات من مجموعة الأيقونات الخطية تبعت الموقع بس، والأيقونة بتنختار لحالها من اسم المادة.',
    'أسماء المركّبات والمواد بالإنجليزي، والمصطلحات الطبية بالعربي إذا إلها ترجمة حقيقية.',
    'أدوار الصيدلي: «بتوصي / اقترح على الفريق»، مش «أعطيه / اكتبله».',
  ] },
  { area: 'النشر', items: [
    'لازم: عنوان عربي، 3 أقسام أو أكثر، كل قسم إله عنوان و«فكرة» وقالب واحد على الأقل، و20 سؤال أو أكثر.',
    'كل قسم إله 3 أسئلة على الأقل (تنبيه)، وكل سؤال سابق إله جواب (لازم).',
    'المطوّر بيحفظ مسودة، وصاحب الموقع بينشر. بعد النشر التحدي بيبيّن بالتحديات بالسنة اللي انختارت.',
  ] },
  // «لعبة من برّا الموقع» بصانع الألعاب (2026-12-14): نفس القوانين اللي بيفحصها الموقع (lib/builder/extgame.js)
  { area: 'ألعاب من برّا الموقع (صانع الألعاب)', items: EXT_RULES.map(([, lv, t]) => `${{ must: 'لازم', should: 'يفضّل', info: 'كيف بتشتغل' }[lv]}: ${t}`) },
];

/* ---------- helpers ---------- */
export const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const AR = /[؀-ۿ]/;
const hasAr = (s) => AR.test(String(s || ''));
const words = (s) => norm(s).split(' ').filter(Boolean);
const toWestern = (s) => String(s).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function hash(s) {
  let h = 2166136261;
  const t = norm(s);
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
export const slugOf = (en) => norm(en).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/^(\d)/, 'c$1').slice(0, 40) || '';

/* ---------- icons: from the subject's name ---------- */
const ICON_WORDS = [
  [/cardio|heart|قلب/i, '🫀'], [/neuro|brain|cns|دماغ|أعصاب|عصب/i, '🧠'], [/micro|bacteri|virus|infect|ميكرو|جراثيم/i, '🦠'],
  [/gene|dna|molecular|وراث/i, '🧬'], [/tox|poison|سموم|سم/i, '💀'], [/immun|مناع/i, '🛡'], [/blood|hemat|دم/i, '🩸'],
  [/bone|ortho|عظم/i, '🦴'], [/lung|respir|pulmo|رئ|تنفس/i, '🫁'], [/plant|herb|botan|pharmacogn|نبات|أعشاب/i, '🌿'],
  [/stat|research|بحث|إحصاء/i, '📊'], [/chem|كيمياء/i, '🧪'], [/therap|clinic|علاج|سريري/i, '🩺'], [/pharm|drug|دواء|صيدل/i, '💊'],
  [/anat|physio|تشريح|وظائف/i, '🫀'], [/patho|disease|مرض|باثو/i, '🔬'], [/law|ethic|قانون|أخلاق/i, '⚖'], [/nutri|food|تغذية/i, '🍞'],
];
export function autoIcon(...names) {
  const t = names.join(' ');
  for (const [re, e] of ICON_WORDS) if (re.test(t) && iconName(e)) return e;
  return '📘';
}
export const iconOk = (e) => !!e && ICON_CHOICES.some((x) => iconName(x) === iconName(e));

/* ---------- 1. pages → chapters and sections ---------- */
const SKIP_TITLE = /^(thank(s| you)|any questions\??|questions\??|q\s*&\s*a|references?|bibliography|outline|contents?|agenda|the end|objectives|learning objectives|lecture objectives)$/i;
const baseTitle = (t) => norm(t).replace(/\s*[(\[]?\s*(cont(inued|'?d)?\.?|\d+\s*\/\s*\d+|part\s*\d+|\d+)\s*[)\]]?\s*$/i, '').replace(/[:–—-]\s*$/, '').toLowerCase();
// a bullet or a stray mark before a title («* Addition …», «• Factors …»)
const BULLET = /^[\s*•▪●◦·\-–—>»✓✔■□◆◇○❖➢➤→]+/;
export const cleanTitle = (t) => norm(String(t == null ? '' : t).replace(BULLET, '')).replace(/\s*[:–—-]+$/, '');
// a line that names the lecturer, the place or the course, not a topic (owner, 2026-12-13: a lecturer's name became a chapter)
const META = /^(dr|prof(essor)?|assoc\.?|assist\.?|mr|mrs|ms|miss|eng|pharm|lecturer|instructor|tutor|presented by|prepared by|done by|by|name|id)\b\.?|\b(university|faculty|college|department|dept\.?|school of|semester|academic year|first term|second term|lecture\s*(no\.?)?\s*\d+|week\s*\d+|e-?mail|@)\b|\b20\d\d\s*[/-]\s*(20)?\d\d\b/i;
const COURSE = /\b(sciences?|pharmaceutics|pharmacology|pharmacy|pharmacognosy|toxicology|chemistry|therapeutics|biochemistry|physiology|anatomy|microbiology)\s+(\d{1,2}|i{1,3}|iv|v)\s*$/i;
const topicOk = (t) => !!t && t.length >= 3 && /[A-Za-z؀-ۿ]{3}/.test(t) && words(t).length <= 10 && !META.test(t) && !COURSE.test(t) && !SKIP_TITLE.test(t);
const fileTopic = (name) => cleanTitle(String(name || '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_]+/g, ' ')
  .replace(/^(lec(ture)?|ch(apter)?|unit|part|session|week)\s*[-_.#]?\s*\d*\s*[-_.:]*\s*/i, '').replace(/^\d+\s*[-_.)]\s*/, '').replace(/\s*\(\d+\)\s*$/, ''));
// how much a section holds (its blocks' items)
export const weightOf = (s) => s.blocks.reduce((n, b) => n + (b.k === 'vs' ? b.rows.length + 1 : b.k === 'key' ? 1 : b.k === 'flow' ? 2 : (b.i || []).length), 0);
const MIN_W = 3, MAX_SECS = 10;

/* pages carry `file` (its index) and `fname` when they come from more than one file.
   Several files: one chapter per file (a lecture), named from its cover — the first line that is a topic, not the lecturer,
   the university or the course (a line on two or more covers is the course) — else from the file's name.
   One file: its divider slides start chapters; none → every 8 sections a chapter.
   Then a section with little in it joins the one before it, and a chapter keeps 10 sections at most. */
export function buildSections(pages, opt = {}) {
  seed = 7;
  const fileOf = (p) => (p.file == null ? 0 : p.file);
  const files = [...new Set(pages.map(fileOf))];
  const multi = files.length > 1;
  const course = new Set((opt.course || []).map((x) => norm(x).toLowerCase()).filter(Boolean));
  const first = {};
  pages.forEach((p) => { if (!(fileOf(p) in first)) first[fileOf(p)] = p; });
  const coverLines = (p) => [p.title, ...p.lines.slice(0, 5).map((l) => l.t)].map(cleanTitle).filter(Boolean);
  const onCovers = {};
  Object.values(first).forEach((p) => new Set(coverLines(p).map((x) => x.toLowerCase())).forEach((k) => { onCovers[k] = (onCovers[k] || 0) + 1; }));
  const topic = (t) => topicOk(t) && !course.has(t.toLowerCase()) && !(multi && onCovers[t.toLowerCase()] >= 2);
  const isCover = (p) => { const c = p.lines.length + p.tables.length; return c <= 3 || p.lines.every((l) => !topicOk(cleanTitle(l.t)) || words(l.t).length <= 5); };

  const chapters = [], sections = [];
  let ch = null;
  const newCh = (t, en) => {
    const k = norm(t).toLowerCase();
    const same = k && chapters.find((c) => norm(c.t).toLowerCase() === k);   // the same name twice → one chapter
    if (same) { ch = same; return; }
    ch = { id: 'c' + (chapters.length + 1), t: norm(t) || `الشابتر ${chapters.length + 1}`, ...(en ? { en } : {}) };
    chapters.push(ch);
  };
  files.forEach((f, fi) => {
    const P = pages.filter((p) => fileOf(p) === f);
    const cover = P[0] && isCover(P[0]) ? P[0] : null;
    if (multi) {
      const name = (cover && coverLines(cover).find(topic)) || (topic(fileTopic(P[0] && P[0].fname)) ? fileTopic(P[0].fname) : '')
        || (P.map((p) => cleanTitle(p.title)).find(topic)) || `المحاضرة ${fi + 1}`;
      newCh(name);
    } else {
      ch = null;
      if (cover) { const name = coverLines(cover).find(topic); if (name) newCh(name); }
    }
    P.forEach((p) => {
      if (p === cover) return;
      const title = cleanTitle(p.title);
      const content = p.lines.length + p.tables.length;
      if (!title && !content) return;
      if (SKIP_TITLE.test(title)) return;
      const metaTitle = title && !topicOk(title);
      if (title && content <= 1 && !p.tables.length) {   // a divider slide
        if (!multi && topic(title)) newCh(title);
        return;
      }
      if (!ch) newCh('');
      const last = sections[sections.length - 1];
      // no title (or the lecturer's name as one): the page goes on the section before it
      if (last && last.ch === ch.id && (!title || metaTitle || baseTitle(last.en || last.h) === baseTitle(title))) {
        last.raw.push(p); last.sl = `${last.sl.split('–')[0]}–${p.n}`;
        return;
      }
      const t = metaTitle ? '' : title;
      sections.push({ id: 's' + (sections.length + 1), ch: ch.id, h: hasAr(t) ? t : '', en: hasAr(t) ? '' : (t || `Slide ${p.n}`), sl: String(p.n), idea: '', raw: [p] });
    });
  });
  sections.forEach((s) => { s.blocks = blocksOf(s.raw); delete s.raw; });
  let secs = sections.filter((s) => s.blocks.length);
  // a section with little in it joins the one before it (or after it, when it is a chapter's first); its title heads its first list
  const join = (a, b) => {
    const bl = b.blocks.map((x, i) => (i === 0 && (x.k === 'pts' || x.k === 'chips') && !x.t && !/^Slide \d+$/.test(b.h || b.en) ? { ...x, t: b.h || b.en } : x));
    a.blocks = a.blocks.concat(bl);
    const lo = (x) => +String(x.sl).split('–')[0], hi = (x) => +String(x.sl).split('–').pop();
    const from = Math.min(lo(a), lo(b)), to = Math.max(hi(a), hi(b));
    a.sl = from === to ? String(from) : `${from}–${to}`;
  };
  const mergeSmall = (list) => {
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      if (list.length <= 1 || weightOf(s) >= MIN_W) continue;
      const prev = list[i - 1], next = list[i + 1];
      if (prev && prev.ch === s.ch) { join(prev, s); list.splice(i, 1); i--; }
      else if (next && next.ch === s.ch) { join(s, next); list.splice(i + 1, 1); i--; }
    }
    return list;
  };
  secs = mergeSmall(secs);
  // a chapter keeps MAX_SECS sections: the two next to each other that hold the least become one
  chapters.forEach((c) => {
    for (;;) {
      const mine = secs.filter((s) => s.ch === c.id);
      if (mine.length <= MAX_SECS) break;
      let best = 0, bw = Infinity;
      for (let i = 0; i < mine.length - 1; i++) { const w = weightOf(mine[i]) + weightOf(mine[i + 1]); if (w < bw) { bw = w; best = i; } }
      join(mine[best], mine[best + 1]);
      secs = secs.filter((s) => s !== mine[best + 1]);
    }
  });
  // one file with no dividers: one chapter per 8 sections
  let chs = chapters.filter((c) => secs.some((s) => s.ch === c.id));
  if (!multi && chs.length <= 1 && secs.length > 10) {
    const named = chs[0] && !/^الشابتر/.test(chs[0].t) ? chs[0].t : '';
    chs = [];
    secs.forEach((s, i) => {
      if (i % 8 === 0) chs.push({ id: 'c' + (chs.length + 1), t: named && !chs.length ? named : `الشابتر ${chs.length + 1}` });
      s.ch = chs[chs.length - 1].id;
    });
  }
  secs.forEach((s, i) => { s.id = 's' + (i + 1); });
  return { chapters: chs, sections: secs };
}

/* ---------- 2. lines → blocks ---------- */
const TERM = /^([A-Za-z0-9α-ωΑ-Ω][^:=–—]{1,60}?)\s*(?::|=|\s[–—-]\s)\s*(.{3,})$/;
const KEY = /\b(important|note|remember|key point|must|never|always|drug of choice|first[- ]line|contraindicat\w*|most common|hallmark|characteristic)\b/i;
const STEPW = /^(step\s*\d+|first(ly)?|second(ly)?|third(ly)?|then|next|after that|finally|lastly)\b/i;
const ARROW = /\s*(?:→|->|⟶|=>|➔)\s*/;

function blocksOf(pages) {
  const terms = [], keys = [], out = [];
  let pts = [], steps = [];
  const flushPts = () => { for (let i = 0; i < pts.length; i += 8) out.push({ k: 'pts', i: pts.slice(i, i + 8) }); pts = []; };
  const flushSteps = () => {
    if (steps.length >= 2) out.push({ k: 'steps', i: steps.map((t) => [t.replace(/^\(?\d{1,2}[.)]\s*/, '').replace(STEPW, '').replace(/^[,:\s]+/, '') || t, '']) });
    else steps.forEach((t) => pts.push(t));
    steps = [];
  };
  pages.forEach((p) => {
    p.tables.forEach((rows) => {
      const w = Math.max(...rows.map((r) => r.length));
      const fit = rows.map((r) => Array.from({ length: w }, (_, i) => r[i] || ''));
      out.push({ k: 'vs', th: fit[0], rows: fit.slice(1).filter((r) => r.some(Boolean)) });
    });
    const L = p.lines;
    for (let i = 0; i < L.length; i++) {
      const l = L[i];
      const t = toWestern(l.t);
      const kids = [];
      while (L[i + 1] && L[i + 1].lvl > l.lvl) kids.push(toWestern(L[++i].t));
      if (l.num || STEPW.test(t)) { steps.push(t); kids.forEach((k) => steps.push(k)); continue; }
      flushSteps();
      if (t.split(ARROW).length >= 3) { flushPts(); out.push({ k: 'flow', i: t.split(ARROW).map(norm).filter(Boolean) }); continue; }
      const m = t.match(TERM);
      if (m && /^(important|note|n\.?b\.?|remember|key( point)?|tip|caution|warning)$/i.test(norm(m[1]))) { keys.push(norm(m[2])); kids.forEach((k) => pts.push(k)); continue; }
      if (m && words(m[1]).length <= 6 && !/[.?!]$/.test(m[1])) { terms.push([norm(m[1]), norm(m[2])]); kids.forEach((k) => pts.push(k)); continue; }
      if (/:$/.test(t) && kids.length) {
        flushPts();
        if (kids.every((k) => words(k).length <= 6)) out.push({ k: 'chips', t: t.replace(/:$/, ''), i: kids });
        else out.push({ k: 'pts', t: t.replace(/:$/, ''), i: kids.slice(0, 8) });
        continue;
      }
      if (KEY.test(t)) { keys.push(t); kids.forEach((k) => pts.push(k)); continue; }
      pts.push(kids.length ? `${t}: ${kids.join('; ')}` : t);
    }
    flushSteps();
  });
  flushPts();
  const blocks = [];
  if (terms.length) blocks.push({ k: 'terms', i: terms });
  blocks.push(...out);
  keys.forEach((b) => blocks.push({ k: 'key', b }));
  return blocks;
}

/* ---------- 3. questions from the blocks ---------- */
const FLIP = [['increase', 'decrease'], ['increases', 'decreases'], ['increased', 'decreased'], ['high', 'low'], ['higher', 'lower'],
  ['always', 'never'], ['most', 'least'], ['inhibits', 'stimulates'], ['inhibit', 'stimulate'], ['agonist', 'antagonist'],
  ['positive', 'negative'], ['acidic', 'basic'], ['acute', 'chronic'], ['benign', 'malignant'], ['decrease', 'increase'],
  ['hypo', 'hyper'], ['before', 'after'], ['first', 'last'], ['major', 'minor'], ['more', 'less'], ['excitatory', 'inhibitory'],
  ['sympathetic', 'parasympathetic'], ['vasodilation', 'vasoconstriction'], ['active', 'inactive'], ['soluble', 'insoluble'],
  ['gram-positive', 'gram-negative'], ['oral', 'parenteral'], ['reversible', 'irreversible'], ['competitive', 'non-competitive']];
export function falsify(s) {
  const t = norm(s);
  for (const [a, b] of FLIP) {
    for (const [x, y] of [[a, b], [b, a]]) {
      const re = new RegExp(`\\b${x}\\b`, 'i');
      if (re.test(t)) return t.replace(re, (m) => (m[0] === m[0].toUpperCase() ? y[0].toUpperCase() + y.slice(1) : y));
    }
  }
  const num = t.match(/\b(\d+(?:\.\d+)?)\s*(%|mg|g|ml|mmol|hours?|days?|years?|weeks?|minutes?)\b/i);
  if (num) { const v = Number(num[1]); const w = v >= 10 ? Math.round(v * 2) : v + 2; return t.replace(num[0], `${w}${num[2].length > 1 ? ' ' : ''}${num[2]}`); }
  return null;
}

const pick = (pool, not, n) => shuffle(pool.filter((x) => norm(x).toLowerCase() !== norm(not).toLowerCase() && norm(x))).filter((x, i, a) => a.findIndex((y) => norm(y).toLowerCase() === norm(x).toLowerCase()) === i).slice(0, n);
const mcq = (sec, l, q, right, wrong, e, kind) => {
  if (wrong.length < 2) return null;   // at least 3 options
  const o = shuffle([right, ...wrong.slice(0, 3)]);
  return { id: 'a' + hash(q + right), sec, l, q, o, a: o.indexOf(right), e, src: 'auto', kind };
};

export function genQuestions(ch) {
  seed = 11;
  const qs = [];
  const byCh = {};
  ch.sections.forEach((s) => { (byCh[s.ch] = byCh[s.ch] || []).push(s); });
  for (const s of ch.sections) {
    const mates = byCh[s.ch] || [s];
    const chTerms = mates.flatMap((x) => x.blocks.filter((b) => b.k === 'terms').flatMap((b) => b.i));
    const allTerms = ch.sections.flatMap((x) => x.blocks.filter((b) => b.k === 'terms').flatMap((b) => b.i));
    const pool = chTerms.length >= 4 ? chTerms : allTerms;
    const mine = [];
    for (const b of s.blocks) {
      if (b.k === 'terms') {
        for (const [t, d] of b.i) {
          if (!d || d.length > 220) continue;
          mine.push(mcq(s.id, 1, `Which term means: “${d}”?`, t, pick(pool.map((x) => x[0]), t, 3), `${t}: ${d}`, 'term'));
          if (d.length <= 140) mine.push(mcq(s.id, 1, `${t} is:`, d, pick(pool.map((x) => x[1]).filter((x) => x.length <= 140), d, 3), `${t}: ${d}`, 'def'));
        }
      }
      if (b.k === 'vs' && b.th.length >= 3) {
        const opts = b.th.slice(1).filter(Boolean);
        for (const r of b.rows) {
          r.slice(1).forEach((cell, c) => {
            if (!cell || cell.length > 120 || r.slice(1).filter((x) => norm(x) === norm(cell)).length > 1) return;
            const q = `${r[0] ? r[0] + ': ' : ''}which one has “${cell}”?`;
            const right = opts[c];
            const o = shuffle(opts.slice(0, 4));
            if (o.length >= 2 && right) mine.push({ id: 'a' + hash(q + right), sec: s.id, l: 2, q, o, a: o.indexOf(right), e: `${right} — ${r[0] || ''}: ${cell}`, src: 'auto', kind: 'vs' });
          });
        }
      }
      if (b.k === 'steps' && b.i.length >= 4) {
        const st = b.i.map((x) => x[0]);
        for (let i = 0; i < st.length - 1; i++) mine.push(mcq(s.id, 2, `What comes right after: “${st[i]}”?`, st[i + 1], pick(st.filter((_, j) => j !== i + 1 && j !== i), st[i + 1], 3), `${i + 1}. ${st[i]} → ${i + 2}. ${st[i + 1]}`, 'step'));
      }
      // «أي وحدة مش …» (2026-12-13): a list with a title (chips, or points of a few words) and an item from elsewhere
      if ((b.k === 'chips' || b.k === 'pts') && b.t && b.i.length >= 3 && b.i.every((x) => words(x).length <= 6) && !hasAr(b.t)) {
        const outside = [...ch.sections.filter((x) => x.id !== s.id).flatMap((x) => x.blocks.filter((y) => (y.k === 'chips' || y.k === 'pts') && y !== b).flatMap((y) => y.i)), ...pool.map((x) => x[0])]
          .filter((x) => words(x).length <= 6 && !b.i.some((y) => norm(y).toLowerCase() === norm(x).toLowerCase()));
        const right = pick(outside, '', 1)[0];
        if (right) mine.push(mcq(s.id, 2, `Which of these is NOT one of “${b.t}”?`, right, pick(b.i, right, 3), `${b.t}: ${b.i.join('، ')}`, 'not'));
      }
      const lines = b.k === 'key' ? [b.b] : b.k === 'pts' ? b.i : [];
      for (const line of lines) {
        if (hasAr(line) || line.length < 30 || line.length > 200) continue;
        // a blank (2026-12-13): a term of the chapter written in the line, the other terms as wrong options
        const hit = pool.map((x) => x[0]).filter((x) => x.length >= 4 && words(x).length <= 4).sort((a, z) => z.length - a.length)
          .find((x) => new RegExp(`\\b${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(line));
        if (hit) {
          const blank = line.replace(new RegExp(`\\b${hit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'), '_____');
          mine.push(mcq(s.id, 2, `Fill in the blank: “${blank}”`, hit, pick(pool.map((x) => x[0]).filter((x) => words(x).length <= 4), hit, 3), line, 'cloze'));
        }
        // a number (2026-12-13): the value the slide gives, and three wrong values of the same unit
        const num = line.match(/\b(\d+(?:\.\d+)?)\s*(%|mg\/kg|mg|mcg|µg|g|ml|mL|mmol\/L|mmol|mEq|units?|hours?|hrs?|days?|years?|weeks?|minutes?|min)\b/i);
        if (num) {
          const v = Number(num[1]), u = num[2];
          const fmt = (x) => `${Number.isInteger(x) ? x : Number(x.toFixed(2))}${u.length > 1 ? ' ' : ''}${u}`;
          const wrong = [...new Set([v * 2, v / 2, v + (v >= 10 ? 10 : 1), v * 10].filter((x) => x > 0 && x !== v).map(fmt))].slice(0, 3);
          if (wrong.length >= 2) mine.push(mcq(s.id, 3, `Complete: “${line.replace(num[0], '_____')}”`, fmt(v), wrong, line, 'num'));
        }
      }
      const tfFrom = lines;
      for (const line of tfFrom) {
        if (hasAr(line) || line.length < 25 || line.length > 200) continue;
        const f = falsify(line);
        if (!f) continue;
        const useFalse = rnd() < 0.5;
        mine.push({ id: 'a' + hash(line), sec: s.id, l: 3, q: `True or false: ${useFalse ? f : line}`, o: ['True', 'False'], a: useFalse ? 1 : 0, e: line, src: 'auto', kind: 'tf' });
      }
    }
    const seen = new Set();
    mine.filter(Boolean).filter((q) => { const k = norm(q.q).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
      .slice(0, 18).forEach((q) => qs.push(q));
  }
  return qs;
}

/* ---------- 4. past exams ---------- */
const QSTART = /^\s*(?:Q(?:uestion)?\s*)?(\d{1,3})\s*[.)\-:]\s+(.+)$/i;
const OPT = /^\s*\(?([A-Ea-e])\s*[.)\-]\s+(.+)$/;
export function parsePast(text, sections = []) {
  const lines = String(text).split(/\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const qs = [];
  let cur = null;
  const key = {};
  for (const l of lines) {
    // an answer table: "1-B 2-C", "1. B", "1) b"
    const pairs = [...l.matchAll(/\b(\d{1,3})\s*[-.):]?\s*([A-Ea-e])\b(?![a-z])/g)];
    if (pairs.length && /^\s*(answers?|answer key|key)\b/i.test(l)) { pairs.forEach((m) => { key[Number(m[1])] = m[2].toUpperCase().charCodeAt(0) - 65; }); continue; }
    if (pairs.length >= 2 && pairs.map((m) => m[0]).join(' ').length >= l.replace(/answers?\s*(key)?:?/i, '').trim().length * 0.6) { pairs.forEach((m) => { key[Number(m[1])] = m[2].toUpperCase().charCodeAt(0) - 65; }); continue; }
    const ans = l.match(/^\s*(?:correct\s+)?answers?\s*[:\-]?\s*\(?([A-Ea-e])\)?\b/i);
    if (ans && cur) { cur.a = ans[1].toUpperCase().charCodeAt(0) - 65; continue; }
    const om = l.match(OPT);
    if (om && cur) {
      // several options on one line: "a) x b) y c) z"
      const parts = l.split(/\s(?=\(?[A-Ea-e][.)]\s)/);
      for (const part of parts) {
        const m = part.match(OPT);
        if (!m) continue;
        let t = m[2].trim();
        const star = /\*|✓|✔|\(correct\)/i.test(t);
        t = t.replace(/\s*(\*+|✓|✔|\(correct\))\s*/gi, ' ').trim();
        if (star) cur.a = cur.o.length;
        cur.o.push(t);
      }
      continue;
    }
    const qm = l.match(QSTART);
    if (qm) { cur = { n: Number(qm[1]), q: qm[2], o: [], a: -1 }; qs.push(cur); continue; }
    if (cur && !cur.o.length) cur.q += ' ' + l;   // the question goes on, on the next line
  }
  return qs.filter((q) => q.o.length >= 2).map((q) => {
    const a = q.a >= 0 ? q.a : key[q.n] != null ? key[q.n] : -1;
    return { id: 'p' + hash(q.q + q.o.join('|')), sec: bestSection(q.q + ' ' + q.o.join(' '), sections), l: 0, q: norm(q.q), o: q.o.map(norm), a: a < q.o.length ? a : -1, e: '', src: 'past', kind: 'past' };
  });
}
const toks = (s) => new Set(norm(s).toLowerCase().split(/[^a-z0-9؀-ۿ]+/).filter((w) => w.length > 3));
export function bestSection(text, sections) {
  const want = toks(text);
  let best = sections[0] ? sections[0].id : '', score = 0;
  for (const s of sections) {
    const have = toks([s.h, s.en, JSON.stringify(s.blocks)].join(' '));
    let n = 0; want.forEach((w) => { if (have.has(w)) n++; });
    if (n > score) { score = n; best = s.id; }
  }
  return best;
}

/* ---------- 5. checks (and the fixes the site does by itself) ---------- */
const BAD_ROLE = /(أعطيه|اعطيه|أعطيها|اعطيها|اكتبله|اكتبلها)/;
const BR_EN = /[(（]\s*([A-Za-z][A-Za-z0-9 \-/.,']{1,60})\s*[)）]/g;
export function checkChallenge(ch) {
  const out = [];
  const add = (lv, where, msg, fix) => out.push({ lv, where, msg, fix });
  if (!hasAr(ch.title)) add('err', 'المعلومات', 'التحدي بدّه اسم عربي.');
  if (!ch.slug) add('err', 'المعلومات', 'التحدي بدّه اسم إنجليزي (منه بينعمل الرابط).');
  if (!iconOk(ch.icon)) add('err', 'المعلومات', 'الأيقونة مش من مجموعة الموقع.', 'icon');
  if (ch.sections.length < 3) add('err', 'الأقسام', `في ${ch.sections.length} أقسام بس، لازم 3 أو أكثر.`);
  const all = [...ch.questions, ...ch.past];
  if (ch.questions.length + ch.past.length < 20) add('err', 'الأسئلة', `في ${all.length} سؤال بس، لازم 20 أو أكثر.`);
  ch.sections.forEach((s, i) => {
    const w = `قسم ${i + 1}: ${s.h || s.en}`;
    if (!hasAr(s.h)) add('err', w, 'القسم بدّه عنوان عربي.');
    if (!norm(s.idea)) add('err', w, 'القسم بدّه سطر «الفكرة» بالعربي.');
    else if (!hasAr(s.idea)) add('warn', w, '«الفكرة» مكتوبة إنجليزي، الأحسن تكون عربي.');
    if (s.idea && norm(s.idea).length > 110) add('warn', w, '«الفكرة» أطول من 110 حرف، خليها سطر واحد قصير.');
    if (!s.blocks.length) add('err', w, 'القسم فاضي، بدّه قالب واحد على الأقل.');
    const n = all.filter((q) => q.sec === s.id).length;
    if (n < 3) add('warn', w, `إله ${n} أسئلة بس (المفروض 3 أو أكثر).`);
    const txt = JSON.stringify([s.h, s.idea, s.blocks]);
    if (/[٠-٩۰-۹]/.test(txt)) add('fix', w, 'أرقام هندية → بتتحوّل لأرقام غربية.', 'digits');
    if (hasAr(txt) && /[؀-ۿ][^"]*[(（]\s*[A-Za-z]/.test(txt)) add('fix', w, 'كلمة إنجليزية بين قوسين جوا جملة عربية → بتنتقل لقالب المصطلحات.', 'brackets');
    if (BAD_ROLE.test(txt)) add('fix', w, '«أعطيه/اكتبله» → «اقترح إله» (دور الصيدلي).', 'roles');
  });
  all.forEach((q, i) => {
    const w = `${q.src === 'past' ? 'سؤال سابق' : 'سؤال'} ${i + 1}`;
    if (q.o.length < 2) add('err', w, 'أقل من خيارين.');
    if (new Set(q.o.map((o) => norm(o).toLowerCase())).size !== q.o.length) add('err', w, 'في خيارين متشابهين.');
    if (q.a < 0 || q.a >= q.o.length) add('err', w, `ما في جواب صح معلّم: «${q.q.slice(0, 60)}»`);
    if (!q.sec || !ch.sections.some((s) => s.id === q.sec)) add('fix', w, 'مش مربوط بقسم → بينربط بأقرب قسم.', 'sec');
    if (q.ev && q.ev.st === 'bad' && !q.sure) add('err', w, `الدليل بيقول غير هيك (${q.ev.src}): ${q.ev.note}`);
  });
  const seen = new Set();
  if (all.some((q) => { const k = norm(q.q).toLowerCase() + '|' + q.o.map(norm).join('|'); if (seen.has(k)) return true; seen.add(k); return false; })) add('fix', 'الأسئلة', 'في أسئلة مكررة → بتنشال.', 'dups');
  return out;
}

export function autoFix(ch) {
  const c = JSON.parse(JSON.stringify(ch));
  if (!iconOk(c.icon)) c.icon = autoIcon(c.title, c.en);
  const walk = (v, fn) => (typeof v === 'string' ? fn(v) : Array.isArray(v) ? v.map((x) => walk(x, fn)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, fn)])) : v);
  c.sections = c.sections.map((s) => {
    let x = walk(s, toWestern);
    x = walk(x, (t) => t.replace(BAD_ROLE, 'اقترح إله'));
    const moved = [];
    x = walk(x, (t) => (hasAr(t) ? t.replace(BR_EN, (m, en) => { moved.push(norm(en)); return ''; }).replace(/\s{2,}/g, ' ').trim() : t));
    if (moved.length) {
      const tb = x.blocks.find((b) => b.k === 'terms');
      const add = moved.filter((m) => !(tb && tb.i.some((r) => norm(r[0]).toLowerCase() === m.toLowerCase()))).map((m) => [m, '']);
      if (add.length) { if (tb) tb.i.push(...add); else x.blocks.unshift({ k: 'terms', i: add }); }
    }
    return x;
  });
  const fixSec = (q) => (q.sec && c.sections.some((s) => s.id === q.sec) ? q : { ...q, sec: bestSection(q.q + ' ' + q.o.join(' '), c.sections) });
  const seen = new Set();
  const uniq = (q) => { const k = norm(q.q).toLowerCase() + '|' + q.o.map(norm).join('|'); if (seen.has(k)) return false; seen.add(k); return true; };
  c.questions = c.questions.map(fixSec).filter(uniq);
  c.past = c.past.map(fixSec).filter(uniq);
  return c;
}

export const canPublish = (issues) => !issues.some((x) => x.lv === 'err');
export const GROUPS = [['y12', 'السنة الأولى والثانية'], ['y34', 'السنة الثالثة والرابعة'], ['y5', 'السنة الخامسة'], ['more', 'مواد ثانية']];

// the games: lib/builder/games.js (recipes, gamesOf) and components/BuiltGames.jsx (players)
