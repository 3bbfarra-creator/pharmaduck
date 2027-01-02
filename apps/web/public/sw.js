/* PharmaDuck service worker — makes the site installable and lets the games open without internet.
   Pages: network first (always the latest site when online), cached copy when offline.
   Built files (/assets/), game files, fonts, emoji and three.js: served from the cache.
   PDFs, Google Sheets/Drive and /hcgi/ (API) are never touched.

   KILL SWITCH: set KILL = true and save. Every visitor's service worker then deletes its caches,
   unregisters itself and reloads the page, so the site behaves as if this file never existed.
   (One visitor can also open https://pharmaduck.com/?nosw to remove it from their own browser.) */
const KILL = false;
const VERSION = 'v104x';   // v104x (2027-01-02): أيقونة الأنستا جنب الكتكوت · v104w: رحلة حبّة: دواء لكل رحلة، سحب واحد بكل المراحل وقرارات جوّا اللعب · رحلة حبّة: كل الصور (المعدة، الأمعاء، الكلية، القصبات، الإنزيمات، أبو سامي، الجسم) ورسم الكبد · الرحلة الكاملة · رحلة حبّة: التوازن والوقت الإضافي · رحلة حبّة: التجهيز · رحلة حبّة: الكلية · v104m (2027-01-02): رحلة حبّة: الدم والمستقبل · v104l: تصليح فتحها · v104k (2027-01-02): رحلة حبّة: المعدة والأمعاء · v104j (2027-01-02): رحلة حبّة: «+ حبة جديدة» · v104i: رحلة حبّة، زر كواك ونصوص · v104h (2027-01-02): رحلة حبّة: مرحلة الكبد (موقع التجربة) · v104g (2027-01-02): مقطع شرح متحرك (عيّنة بموقع التجربة) · v104f (2027-01-02): Quack — بطاقة المريض عالموقعين، ومريضين بنفس الوصف بينسأل عنهم · v104e (2027-01-02): Quack — خطوة الشابتر بتنشرح دايماً، مش «اطلب سؤالك» · v104d (2027-01-02): جرعة oseltamivir مع ضعف الكلى: رقم السلايد ورقم النشرة · v104c (2027-01-02): Quack — كل مريض بالمحادثة إله بطاقته وبيرجعله كواك لما تسأل عنه، وسؤال عام بنص محادثة مريض ما بيحمل تحذيراته · v104b (2027-01-02): Quack — ملفات الـ PDF العربية اللي حروفها مخربطة بتنقرا كصورة · v104a (2027-01-01): Quack — «لكل مريض محادثة جديدة» فوق خانة السؤال، والأدوية بأسمائها التجارية، وأجوبة الطوارئ، والدوا الممنوع ما بينعرض · v104 (2027-01-01, عالتجريبي): Quack — بطاقة المريض، وكل حالة إلها بطاقتها، والأدوية بأسمائها التجارية، وأجوبة طوارئ من مصادرها · v103c (2027-01-01): Quack — زر الإرفاق عالجوال بيفتح كاميرا وصور وملفات · v103 (2027-01-01): Quack — الصفحة بتضل عند السؤال وكواك بينزل مع الجواب، و«جاوب عاللي قبل» بتجاوب على سؤال ما انجاوب · v102zz (2027-01-01): كواك ما بيضل يستنى عالنت البطيء، والتنقل بين المحادثات شغّال وهو بيجاوب · v102zy (2027-01-01): Quack — بطاقة المريض فوق خانة الكتابة، وبتضل معه طول المحادثة، والدوا الممنوع عليه ما بينعرض · v102zx (2027-01-01): كواك على الموقع، ظاهر للمطورين بس، وزر «إظهار للكل» بـ /dev/quack، والبيضة بتفقس عليه لما يظهر · v102zw/zv (2026-12-31): البيضة وعدّادها بالرئيسية، بتفقس 1/1 الساعة 6 المسا · v102zu (2026-12-31): Quack — جرعة زايدة بدون اسم الدوا بترجع لدوا المحادثة · v102zt (2026-12-31): Quack — «طيب وعلاجه؟» بترجع لدوا المحادثة، وحساسية السلفا ما بيطلعلها thiazide · v102zq (2026-12-31): Quack — «كم قطرة» بلا جرعة لكل كيلو بتتجاوب من المصادر، مش بطاقة حساب فاضية · v102zp (2026-12-31): Quack — عنوان البروبوزال الإنجليزي بالإنجليزي · v102zo (2026-12-31): Quack — «وين بلاقي شرح … بالموقع؟» بتدلّه على الفصل · v102zn (2026-12-31): Quack — تجربة موديلات Kilo من متصفح الطالب، على موقع التجربة بس · v102zm (2026-12-31): Quack — «اشرحلي … باختصار» بتتجاوب شرح، مش «الأداة موقوفة» · v102zl (2026-12-30): تزيين رأس السنة: طاقية للطير ولكواك، وزينة كبسولات 2027 تحت تابات الرئيسية، وكونفيتي مرة وحدة، وبيختفي لحاله أول 4/1 · v102zk (2026-12-30): Quack — أجوبة الجرعات انفحصت مقابل مصدر تاني: atropine من دليل 2025، وتحذيرات ناقصة انضافت · v102zf (2026-12-30): Quack — بعد تجربة كل الأدوات: «طب لو وزنه 80؟» بتعيد نفس الحساب، ملخص البرزنتيشن من سلايداته، البوستر مش سطر واحد، سؤال البروبوزال حسب عنوانه · v102ze (2026-12-30): Quack — بطاقة الحساب ما بتقول «ناقص الجنس» وهو مكتوب · v102zd (2026-12-30): Quack — «شو بتاخد؟» و«كيف نعالجها؟» لمريضة برقم أسبوع سؤال دوا كمان · v102zc (2026-12-30): Quack — «شو المضاد؟» لمريضة برقم أسبوع سؤال دوا مش مسألة حساب · v102zb (2026-12-30): Quack — المعادلات والأرقام مع وحداتها بترتيبها داخل السطر العربي، بالمحادثة والـ PDF والوورد · v102za (2026-12-30): Quack — سلايد ما بيتكرر مكان سلايد · v102z (2026-12-29): Quack — «اربط مفتاحك» بأول شاشة وفوق خانة الكتابة · v102y (2026-12-29): Quack — أشكال الجرعات بصورها ومجسمها 3D تحت الجواب · v102x (2026-12-29): Quack — الجواب المحفوظ بيرجع ومعه تركيب المركّب · v102w (2026-12-29): Quack — الشاشة الفاضية بعد الجواب عند المطورين · v102v (2026-12-29): Quack — الامتحان والملخص والجدول وتحليل الحالة موقوفين مؤقتاً · v102u (2026-12-29): Quack — بطاقة تركيب المركّب تحت أجوبة الكيمياء · v102t (2026-12-29): «تداخل ولا آمن؟» — Methotrexate مع Trimethoprim، وQuack: مصادر للأخطاء المتوسطة بامتحان الـ100 · v102q (2026-12-28): Quack — أغلاط امتحان الـ100: مصادر سلامة، وأسئلة البنك من نفس الشابتر، والجدول بلغة الطلب · v102p (2026-12-28): الرئيسية بدون «ملفات جديدة»، و«دواء اليوم» جنب الإشعارات · v102o (2026-12-28): Quack — رد المريض بلا أرقام مصادر · v102n (2026-12-27): «دواء اليوم» منشور · v102m (2026-12-27): «دواء اليوم» — الدواير بتعد أيام كل طالب من 1 · v102l (2026-12-27): «دواء اليوم» صار 300 دواء، و«شاشة كاملة» انشالت من مزايا التطبيق · v102k (2026-12-27): «ثبّت التطبيق» أيقونة بالشريط فوق جنب الكتكوت، ومعها شو مزايا التطبيق، و«دواء اليوم» صار 250 دواء · v102j (2026-12-27): «دواء اليوم» صار 200 دواء · v102i (2026-12-27): «دواء اليوم» صفحة جديدة (بطاقة وسؤال كل يوم)، واللعبة صار اسمها «خمّن الدواء» · v102h (2026-12-27): بطاقة «مختبر تخطيط القلب» جنب «كمّل من وين وقفت» · v102g (2026-12-27): «تداخل ولا آمن؟» — 3 أزواج صاروا خطير وجملة الميثوتريكسات العالي · v102f (2026-12-27): Quack — أمر «/بحث عن …» ما بيكرر «عن» · v102e (2026-12-27): اللي خلّص مرحلة 20 قبل المراحل الجديدة بتنفتحله 21، ونقاط صاحب الموقع من 21 · v102d (2026-12-27): مراحل Mega Duck المفتوحة بكود ما بتنحسب بلوحة المتصدرين · v102c (2026-12-27): لوحة المتصدرين بتحسب مراحل Mega Duck من 21 إلى 70 · v101z (2026-12-27): Quack — زر «وقّف» بيرجّع السؤال، ومراحل البحث، والامتحان بيبيّن أول بأول، والملخص والعرض جزئين مع بعض · v101y (2026-12-27): Quack — المخطط بترتيبه، وخطة للشابتر المطلوب، وجدول بمصدر لكل صف، وسرعة المحلول، وخيارات البنك مخلوطة · v101x (2026-12-26): «استهلاك Quack» بيعرض عدد الأسئلة المحلولة · v101w (2026-12-26): Quack — Vercel بيكتب وبيراجع لما تخلص حصة Groq أو يتأخر Google، بسقف باليوم · v101v (2026-12-26): حلول جاهزة لأسئلة أكثر (الجرعات والمرضى والمتروكة)، ومقالات أدوية مراجعة على مراجع · v101u (2026-12-26): Quack — بروبوزال: الرقم الأساسي بالملخص بيوصل كامل، وكل جامعات المكان بدل القرعة · v101t (2026-12-26): Quack — Vercel بيقرأ الرسالة وبينتقي المقاطع لما تخلص حصة Cloudflare، ولوحة المطورين بتعرض مين قرأ · v101s (2026-12-26): أسئلة الرسمات والمقالي والخيارات الناقصة بالحلول الجاهزة، وأربع أسئلة مصحّحة حسب المرجع · v101r (2026-12-26): Quack — سطر الأوقات بيعرض وقت فهم الرسالة · v101k (2026-12-25): Quack — «راجعلي ملفي»: أغلاط الملف وشو يسوي وجاهز ولا لأ · v101i (2026-12-25): Quack — سؤال مقروء بغلطة حرف بينلقى بالحلول الجاهزة، والصفحة بتاخد المحلول منها عطول · v101f (2026-12-25): Quack — سلايد المرض من فصله · عرض انطلب بالعربي بيطلع بالعربي · v101d (2026-12-24): سؤالين مصحّحين بالكيمياء الدوائية 2 · v101c (2026-12-24): «افحص الموديلات» بيعرض وين بتروح حصة Workers AI · v101a (2026-12-24): حركات الواجهة وMega Duck و62 مشهد جديد بالشرح · v100l (2026-12-24): Quack — نص ملصوق بالرسالة بيتلخص من حاله · v100k: طلبات أقل للسيرفر — قائمة التحديات مرة وحدة، والمزامنة بتسأل كل 5 دقايق لما ما في جديد

const PAGES = `pd-pages-${VERSION}`;
const ASSETS = `pd-assets-${VERSION}`;
const STATIC = `pd-static-${VERSION}`;
const CDN = `pd-cdn-${VERSION}`;
const IMG = 'pd-img';   // pictures of the pathology notes: no version in the name, so a new version doesn't download them again
const KEEP = [PAGES, ASSETS, STATIC, CDN, IMG];

const ROUTES = ['/', '/challenges', '/genetics', '/pharmacotherapy', '/toxicology', '/drug-design', '/ecg', '/biochem', '/biochem/1', '/biochem/2', '/anatomy', '/botany', '/research', '/micro', '/pathology', '/pharmaceutics', '/pharmaceutics/1', '/pharmaceutics/2', '/pharmaceutics/3', '/medchem', '/medchem/1', '/medchem/2', '/medchem/3', '/organic', '/organic/1', '/organic/2', '/organic/iupac', '/fun', '/mega-duck', '/dashboard', '/games', '/drug-of-the-day', '/daily-drug', '/interaction-or-safe', '/busy-pharmacy', '/duck-hospital', '/pill-journey', '/drugs', '/leaderboard', '/grad-project', '/pregnancy-safe', '/account', '/members', '/pdf-search'];
const STATIC_WARM = [
  '/challenge/clip.js', '/challenge/clips/cns.js', '/challenge/clips/sfx/whoosh.mp3', '/challenge/clips/sfx/pop.mp3', '/challenge/clips/sfx/tick.mp3', '/challenge/clips/sfx/warn.mp3', '/challenge/clips/sfx/done.mp3',
  '/challenge/scenes.js', '/challenge/scenes/toxdamage.js', '/challenge/scenes/venom.js', '/challenge/scenes/iontrap.js', '/challenge/scenes/ros.js', '/challenge/scenes/celldeath.js', '/challenge/scenes/cellinjury.js', '/challenge/scenes/charcoal.js', '/challenge/scenes/steps.js', '/challenge/scenes/napqi.js', '/challenge/scenes/salicylate.js', '/challenge/scenes/leadbone.js', '/challenge/scenes/ocaxon.js', '/challenge/scenes/gcms.js', '/challenge/scenes/cyanide.js', '/challenge/scenes/methanol.js', '/challenge/scenes/figure/body-base.png', '/challenge/scenes/figure/body-brain.png', '/challenge/scenes/figure/body-heart.png', '/challenge/scenes/figure/body-kidney.png', '/challenge/scenes/figure/body-liver.png', '/challenge/scenes/figure/body-lung.png', '/challenge/scenes/figure/body-gut.png', '/challenge/scenes/figure/body-nerve.png', '/challenge/scenes/figure/body-bone.png', '/challenge/scenes/adapt.js', '/challenge/scenes/iupac.js', '/challenge/scenes/alcohol.js', '/challenge/scenes/asthma.js', '/challenge/scenes/betalactam.js', '/challenge/scenes/betaox.js', '/challenge/scenes/bilirubin.js', '/challenge/scenes/body.png', '/challenge/scenes/chromatin.js', '/challenge/scenes/coag.js', '/challenge/scenes/cox.js', '/challenge/scenes/death.js', '/challenge/scenes/disease.js', '/challenge/scenes/diuretics.js', '/challenge/scenes/dopamine.js', '/challenge/scenes/dvt.js', '/challenge/scenes/e1e2.js', '/challenge/scenes/edema.js', '/challenge/scenes/emulsion.js', '/challenge/scenes/enzyme.js', '/challenge/scenes/extract.js', '/challenge/scenes/feedback.js', '/challenge/scenes/gaba.js', '/challenge/scenes/gall.js', '/challenge/scenes/genether.js', '/challenge/scenes/glycogen.js', '/challenge/scenes/glycolysis.js', '/challenge/scenes/gram.js', '/challenge/scenes/griffith.js', '/challenge/scenes/growth.js', '/challenge/scenes/gyrase.js', '/challenge/scenes/hemoglobin.js', '/challenge/scenes/inflam.js', '/challenge/scenes/inhaler.js', '/challenge/scenes/insulin.js', '/challenge/scenes/kinase.js', '/challenge/scenes/lacop.js', '/challenge/scenes/leuko.js', '/challenge/scenes/lipo.js', '/challenge/scenes/markov.js', '/challenge/scenes/mhc.js', '/challenge/scenes/muscle.js', '/challenge/scenes/nachan.js', '/challenge/scenes/nephron.js', '/challenge/scenes/nerve.js', '/challenge/scenes/nondisj.js', '/challenge/scenes/p53.js', '/challenge/scenes/parietal.js', '/challenge/scenes/pk.js', '/challenge/scenes/plaque.js', '/challenge/scenes/pointmut.js', '/challenge/scenes/polymer.js', '/challenge/scenes/portal.js', '/challenge/scenes/protein.js', '/challenge/scenes/radical.js', '/challenge/scenes/repair.js', '/challenge/scenes/replfork.js', '/challenge/scenes/resist.js', '/challenge/scenes/ribo.js', '/challenge/scenes/rnai.js', '/challenge/scenes/rs.js', '/challenge/scenes/shock.js', '/challenge/scenes/sn.js', '/challenge/scenes/spore.js', '/challenge/scenes/steril.js', '/challenge/scenes/stomach.js', '/challenge/scenes/sulfa.js', '/challenge/scenes/suspension.js', '/challenge/scenes/synapse.js', '/challenge/scenes/tablet.js', '/challenge/scenes/transcribe.js', '/challenge/scenes/translate.js', '/challenge/scenes/transport.js', '/challenge/scenes/vascular.js', '/challenge/scenes/virus.js', '/challenge/scenes/vitd.js', '/challenge/scenes/pneumonia.js', '/challenge/scenes/flu.js', '/challenge/scenes/sinus.js', '/challenge/scenes/meningitis.js', '/challenge/scenes/uti.js', '/challenge/scenes/mastcell.js', '/challenge/scenes/icspk.js', '/challenge/scenes/raas.js', '/challenge/scenes/angina.js', '/challenge/scenes/hpylori.js', '/challenge/scenes/reflux.js', '/challenge/scenes/arf.js',
  '/challenge/ecg-core.js', '/challenge/ecg-data.js', '/challenge/ecg-lab.js', '/challenge/ecg.js',
  '/challenge/dd-data.js', '/challenge/dd-qbank.js', '/challenge/dd-past.js', '/challenge/dd-games.js', '/challenge/dd-lab.js', '/challenge/dd.js',
  '/challenge/scenes/ddcomp.js', '/challenge/scenes/ddfrag.js', '/challenge/scenes/ddhit.js', '/challenge/scenes/ddhts.js', '/challenge/scenes/ddlead.js', '/challenge/scenes/ddlip.js', '/challenge/scenes/ddmod.js', '/challenge/scenes/ddpipe.js', '/challenge/scenes/ddpro.js',
  '/challenge/scenes/acetal.js', '/challenge/scenes/acylsub.js', '/challenge/scenes/airmill.js', '/challenge/scenes/alcoholox.js', '/challenge/scenes/aldol.js', '/challenge/scenes/antifungal.js', '/challenge/scenes/cholsyn.js', '/challenge/scenes/cisplatin.js', '/challenge/scenes/cohortcc.js', '/challenge/scenes/condense.js',
  '/challenge/scenes/confound.js', '/challenge/scenes/cortisol.js', '/challenge/scenes/digoxin.js', '/challenge/scenes/dosepop.js', '/challenge/scenes/eas.js', '/challenge/scenes/epoxide.js', '/challenge/scenes/eyedrop.js', '/challenge/scenes/fischer.js', '/challenge/scenes/flower.js', '/challenge/scenes/gnrh.js',
  '/challenge/scenes/granuloma.js', '/challenge/scenes/gsh.js', '/challenge/scenes/heart.js', '/challenge/scenes/hemolysis.js', '/challenge/scenes/histo.js', '/challenge/scenes/hypotest.js', '/challenge/scenes/infcourse.js', '/challenge/scenes/injroutes.js', '/challenge/scenes/ketoenol.js', '/challenge/scenes/leaktest.js',
  '/challenge/scenes/levodopa.js', '/challenge/scenes/localan.js', '/challenge/scenes/lymph.js', '/challenge/scenes/macconkey.js', '/challenge/scenes/metastasis.js', '/challenge/scenes/mucilage.js', '/challenge/scenes/mutarot.js', '/challenge/scenes/nasal.js', '/challenge/scenes/ointbase.js', '/challenge/scenes/opioidmu.js',
  '/challenge/scenes/phdissolve.js', '/challenge/scenes/phototrop.js', '/challenge/scenes/preval.js', '/challenge/scenes/qtlong.js', '/challenge/scenes/radhal.js', '/challenge/scenes/randomize.js', '/challenge/scenes/ringstrain.js', '/challenge/scenes/rotary.js', '/challenge/scenes/sampling.js', '/challenge/scenes/segregate.js',
  '/challenge/scenes/softgel.js', '/challenge/scenes/sorption.js', '/challenge/scenes/spraydry.js', '/challenge/scenes/starch.js', '/challenge/scenes/steroidgene.js', '/challenge/scenes/supposit.js', '/challenge/scenes/surfactant.js', '/challenge/scenes/symbiosis.js', '/challenge/scenes/tannin.js', '/challenge/scenes/tbwall.js',
  '/challenge/scenes/tubulin.js', '/challenge/scenes/zwitter.js',
  '/challenge/tox-data.js', '/challenge/tox-qbank.js', '/challenge/tox-past.js', '/challenge/tox-games.js', '/challenge/tox-lab.js', '/challenge/tox.js',
  '/challenge/pharmacotherapy-data.js', '/challenge/pharmacotherapy-qbank.js', '/challenge/pharmacotherapy-past.js', '/challenge/pharmacotherapy-games.js', '/challenge/pharmacotherapy-lab.js', '/challenge/pharmacotherapy.js',
  '/challenge/genetics-data.js', '/challenge/genetics-qbank.js', '/challenge/genetics-past.js', '/challenge/genetics-games.js', '/challenge/genetics-lab.js', '/challenge/genetics.js',
  '/challenge/biochem-data.js', '/challenge/biochem-figs.js', '/challenge/biochem-lab.js', '/challenge/biochem.js',
  '/challenge/biochem2-data.js', '/challenge/biochem2-lab.js', '/challenge/biochem2.js',
  '/challenge/cheer.js', '/challenge/qbank.js', '/challenge/lessons.js', '/challenge/game.js', '/challenge/anatomy.js', '/challenge/botany.js', '/challenge/botany-data.js', '/challenge/botany-dard.js', '/challenge/research.js', '/challenge/research-data.js', '/challenge/micro.js', '/challenge/micro-data.js', '/challenge/patho.js', '/challenge/patho-data.js', '/challenge/ceutics.js', '/challenge/ceutics-data.js', '/challenge/ceutics-lab.js', '/challenge/ceutics-forms.js', '/challenge/ceutics2.js', '/challenge/ceutics2-data.js', '/challenge/ceutics2-lab.js', '/challenge/ceutics3.js', '/challenge/ceutics3-data.js', '/challenge/ceutics3-lab.js', '/challenge/notes-blocks.js', '/challenge/pathophys.js', '/challenge/pathophys-data.js', '/challenge/pathophys-qbank.js', '/challenge/pathophys-games.js', '/challenge/pathophys-lab.js', '/challenge/subject.js', '/challenge/subject-lab.js', '/challenge/pathophys-figs.js', '/challenge/mol2d.js', '/challenge/medchem.js', '/challenge/medchem-data.js', '/challenge/medchem-quiz.js', '/challenge/medchem-notes.js', '/challenge/medchem-past.js', '/challenge/organic-notes.js', '/challenge/organic-past.js', '/challenge/organic-data.js', '/challenge/organic-quiz.js', '/challenge/organic2-notes.js', '/challenge/organic2-past.js', '/challenge/organic2-data.js', '/challenge/organic2-quiz.js', '/challenge/chem-train.js', '/challenge/chem-bridge.js', '/challenge/medchem-train.js', '/challenge/medchem2-data.js', '/challenge/medchem2-notes.js', '/challenge/medchem2-past.js', '/challenge/medchem2-quiz.js', '/challenge/medchem2-train.js', '/challenge/medchem3-data.js', '/challenge/medchem3-notes.js', '/challenge/medchem3-past.js', '/challenge/medchem3-quiz.js', '/challenge/medchem3-train.js', '/challenge/organic-train.js', '/challenge/organic2-train.js', '/challenge/organic3-data.js', '/challenge/organic3-quiz.js', '/challenge/organic3-notes.js', '/challenge/organic3-past.js', '/challenge/organic3-train.js', '/challenge/chem-names.js', '/challenge/iupac-extra.js',
  '/games/dod.js', '/games/dod-data.js', '/games/dod-data-1b.js', '/games/dod-data-2.js',
  '/games/ddi.js', '/games/ddi-data.js', '/games/ddi-data-2.js', '/games/ddi-data-3.js', '/games/ddi-cyp-data.js', '/games/rush.js', '/games/rush-data.js', '/games/rush-style.js', '/games/rush-shop.js', '/games/rush-sci-data.js', '/games/rush-pro-data.js', '/games/rush-pro-data-2.js', '/games/rush-guide-data.js', '/games/rush-dose-data.js', '/games/rush-pro.js', '/games/rush-intro.js', '/games/rush-extra-style.js', '/games/rush-extra.js',
  '/games/trip.js', '/games/trip-data.js', '/games/trip-gut.js', '/games/trip-blood.js', '/games/trip-kidney.js', '/games/trip-pill.js', '/games/trip-swim.js', '/games/trip-journey.js', '/games/trip-liver.webp', '/games/trip-enz.webp', '/games/trip-sami.webp', '/games/trip-organs.webp', '/games/trip-body.webp',
  '/games/hospital.js', '/games/hospital-data.js', '/games/hospital-data-2.js', '/games/hospital-er-data.js', '/games/hospital-dx-data.js', '/games/hospital-tox-data.js', '/games/hospital-tox.js', '/games/hospital-y5.js', '/games/hospital-y5-cp.js', '/games/hospital-y5-abx.js', '/games/hospital-y5-psy.js', '/games/hospital-y5-im2.js', '/games/hospital-y5-cs1.js', '/games/hospital-y5-cs2.js', '/games/hospital-y5-derm.js', '/games/hospital-y5-onc.js', '/games/hospital-y5-peds.js',
  '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable-192.png', '/icons/badge-96.png', '/icons/duck-walk.png',
];
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
// stages 1–10: PNG artwork; stages 11–20 (2026-11-26): small WebP
const MEGA_DUCK_BG = Array.from({ length: 20 }, (_, i) => `/game/bg/stage${i + 1}.${i < 10 ? 'png' : 'webp'}`);
MEGA_DUCK_BG.push(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `/game/bg/world${n}.webp`));   // world artwork for stages 21–70
MEGA_DUCK_BG.push(...[26, 32, 38, 44, 50, 56, 62, 68, 69, 70].map(n => `/game/boss/b${n}.webp`));   // boss artwork
const CDN_HOSTS = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com', 'horizons-cdn.hostinger.com'];
const NAV_TIMEOUT = 4000;
// servers often send `Vary: Origin`; a module <script crossorigin> sends Origin and a warm-up fetch does not,
// so matches must ignore Vary or the saved files are never found
const MO = { ignoreVary: true };
const LOOSE = { ignoreVary: true, ignoreSearch: true };
const MAX_ASSETS = 400;   // must stay above the number of built files (120 on 2026-12-22): trimming drops the oldest first, which is the entry bundle, and then nothing opens offline
const MAX_CDN = 400;
const MAX_IMG = 80;

/* the page shown when nothing of the site is saved yet (2026-12-17): the theme the student picked (pdx_theme, same
   rule as index.html), the site's font and bird, and what works once the site has been opened online */
const OFFLINE_HTML = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>PharmaDuck</title>
<meta name="theme-color" content="#07120D">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700&display=swap">
<script>try{var t=localStorage.getItem('pdx_theme');if(t==='light'||(!t&&matchMedia('(prefers-color-scheme: light)').matches))document.documentElement.className='l';else if(t==='dusk')document.documentElement.className='s'}catch(e){}</script>
<style>:root{--bg:#07120D;--tx:#E8F5EE;--mu:rgba(255,255,255,.68);--ac:#34D399;--cta:#34D399;--ink:#06110C;--ln:rgba(255,255,255,.12)}
.l{--bg:#F3FAF6;--tx:#0B2A1C;--mu:#4B6B5C;--ac:#059669;--cta:#047857;--ink:#FFFFFF;--ln:rgba(11,42,28,.12)}
.s{--bg:#150C22;--tx:#F5F0FA;--mu:rgba(255,255,255,.68);--ac:#D9A73E;--cta:#C9962B;--ink:#1A0F24;--ln:rgba(255,255,255,.12)}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--tx);
font-family:'Readex Pro',system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box}
.w{max-width:340px}.b{display:grid;place-items:center;width:96px;height:96px;margin:0 auto;border-radius:50%;color:var(--ac);
background:radial-gradient(circle,color-mix(in srgb,var(--ac) 18%,transparent),transparent 70%)}
h2{font-size:21px;margin:14px 0 6px}p{color:var(--mu);font-size:15px;line-height:1.7;margin:0}
.n{display:inline-flex;align-items:center;gap:6px;margin-bottom:6px;padding:4px 12px;border-radius:999px;font-size:13px;font-weight:600;
color:var(--ac);border:1px solid var(--ln)}
button{margin-top:18px;padding:11px 26px;border:0;border-radius:999px;background:var(--cta);color:var(--ink);font:700 16px 'Readex Pro',system-ui,sans-serif;cursor:pointer}</style></head>
<body><div class="w"><span class="n"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/></svg>بدون إنترنت</span>
<div class="b"><svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 7h.01"/><path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20"/><path d="m20 7 2 .5-2 .5"/><path d="M10 18v3"/><path d="M14 17.75V21"/><path d="M7 18a6 6 0 0 0 3.84-10.61"/></svg></div>
<h2>النت فاصل، وهاي الصفحة لسا مش محفوظة</h2>
<p>افتح PharmaDuck مرة وإنت متصل، وبعدها التحديات بشرحها وصورها والألعاب ودليل الأدوية بيشتغلوا معك بدون نت.</p>
<button onclick="location.reload()">حاول مرة ثانية</button></div></body></html>`;

/* ---------- install / activate ---------- */
self.addEventListener('install', (event) => {
  self.skipWaiting();
  if (KILL) return;
  event.waitUntil(warmUp().catch(() => {}));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    if (KILL) {
      for (const k of await caches.keys()) if (k.startsWith('pd-')) await caches.delete(k);
      await self.registration.unregister();
      for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
      return;
    }
    for (const k of await caches.keys()) if ((k.startsWith('pd-') && !KEEP.includes(k)) || k.startsWith('webllm/')) await caches.delete(k);   // webllm/: models a removed trial left on developers' devices
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable().catch(() => {});
    await self.clients.claim();
  })());
});

/* ---------- warm-up: cache the pages, every built file they need, the game files and three.js ---------- */
let lastWarm = 0;
async function warmUp() {
  lastWarm = Date.now();
  const pages = await caches.open(PAGES);
  let shell = '';
  for (const r of ROUTES) {
    try {
      const res = await fetch(r, { cache: 'no-cache', priority: 'low' });   // low: a slow line serves what he is using first (2027-01-01)
      if (res.ok && isHtml(res)) {
        if (r === '/') shell = await res.clone().text();
        await pages.put(r, res);
      }
    } catch { /* offline: keep the old copy */ }
  }
  if (!shell) { const old = await pages.match('/', MO); if (old) shell = await old.text(); }
  if (shell) await crawlAssets(shell);
  const stat = await caches.open(STATIC);
  await pool(STATIC_WARM, 4, (u) => addIfMissing(stat, u, { cache: 'no-cache' }));
  await warmDaily().catch(() => {});
  await addIfMissing(await caches.open(CDN), THREE_URL, { mode: 'cors' });
  await warmPics(PATHO_PICS);   // 2026-12-17: the pathology pictures work offline even before the challenge is opened
}

/* 2026-12-03: at most `n` downloads at a time. A fresh service worker used to ask for all 55 warm-up files at once,
   and the game the player was opening right then had to wait its turn behind them. */
async function pool(items, n, fn) {
  const queue = items.slice();
  await Promise.all(Array.from({ length: Math.min(n, queue.length) }, async () => {
    while (queue.length) await fn(queue.shift());
  }));
}

/* follow /assets/ references from the page into the bundles, so lazy pages (Mega Duck) are cached too */
async function crawlAssets(html) {
  const cache = await caches.open(ASSETS);
  const seen = new Set();
  let queue = refs(html);
  for (let depth = 0; queue.length && depth < 4; depth++) {
    const next = [];
    for (const path of queue) {
      if (seen.has(path)) continue;
      seen.add(path);
      let res = await cache.match(path, MO);
      if (!res) {
        try {
          res = await fetch(path, { priority: 'low' });
          if (!res.ok) continue;
          await cache.put(path, res.clone());
        } catch { continue; }
      }
      if (/\.(js|css)$/.test(path)) next.push(...refs(await res.text(), true));
    }
    queue = next;
  }
  await trim(ASSETS, MAX_ASSETS);
}
const FILE = '[A-Za-z0-9_.-]+\\.(?:js|css|png|jpe?g|webp|gif|svg|woff2?)';
function refs(text, insideAssets) {
  const out = new Set();
  for (const m of text.matchAll(new RegExp(`assets/(${FILE})`, 'g'))) out.add('/assets/' + m[1]);
  // inside a bundle, a chunk with no dependencies is imported as `./Name-hash.js`
  if (insideAssets) for (const m of text.matchAll(new RegExp(`["'\`]\\./(${FILE})["'\`]`, 'g'))) out.add('/assets/' + m[1]);
  return [...out];
}

/* «دواء اليوم» (2026-12-27): the list, and only the cards of today and the next 7 days (50 cards a file: one file or two). Runs again
   while the site is used, so the next file is here before its day comes. */
async function warmDaily() {
  const cache = await caches.open(STATIC);
  const res = await fetch('/daily/index.json', { cache: 'no-cache' });
  if (!res.ok) return;
  const x = await res.clone().json();
  await cache.put('/daily/index.json', res);
  const [y, m, d] = x.start.split('-').map(Number), now = new Date();
  const n = Math.max(0, Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(y, m - 1, d)) / 864e5));
  for (const k of new Set([0, 1, 2, 3, 4, 5, 6, 7].map((i) => Math.floor(((n + i) % x.d.length) / 50)))) {
    const path = `/daily/${k}.json`, q = `?v=${x.v}`, hit = await cache.match(path, MO);
    if (hit && new URL(hit.url).search === q) continue;
    const r = await fetch(path + q);
    if (r.ok) await cache.put(path, r);
  }
}

async function warmMegaDuck() {
  const cache = await caches.open(STATIC);
  for (const u of MEGA_DUCK_BG) await addIfMissing(cache, u);
}

/* ---------- fetch ---------- */
self.addEventListener('fetch', (event) => {
  if (KILL) return;
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith('/hcgi/') || url.pathname.startsWith('/__')) return;   // API: never cached
    if (req.mode === 'navigate') return event.respondWith(page(event, url));
    if (url.pathname.startsWith('/assets/')) return event.respondWith(cacheFirst(req, ASSETS, MAX_ASSETS));
    if (url.pathname.startsWith('/challenge/patho/')) return event.respondWith(picFirst(req));   // pathology note pictures (kept on the site since 2026-12-17)
    if (url.pathname.startsWith('/game/')) {
      event.waitUntil(warmMegaDuck().catch(() => {}));
      return event.respondWith(cacheFirst(req, STATIC));
    }
    if (/^\/(challenge|games|daily|icons|vendor)\//.test(url.pathname) || url.pathname === '/manifest.webmanifest' || url.pathname === '/og-image.png') {
      // 2026-12-03: saved under the plain path, without the ?v= token. The warm-up saves `/games/ddi.js`, while the page
      // asks for `/games/ddi.js?v=20261203`, and a cache match counts the query, so every one of those files used to miss
      // the cache and go to the network — on a slow line the game could sit there loading for a minute. The token still
      // reaches the network request itself, so a new version is still downloaded.
      return event.respondWith(staleWhileRevalidate(event, req, STATIC, url.pathname));
    }
    return;   // anything else on the site: browser default
  }

  if (isPic(url)) return event.respondWith(picFirst(req));   // pathology note pictures (Wikimedia Commons)

  if (CDN_HOSTS.includes(url.hostname)) {
    if (url.hostname === 'fonts.googleapis.com') return event.respondWith(staleWhileRevalidate(event, req, CDN));
    return event.respondWith(cacheFirst(req, CDN, MAX_CDN));
  }
  // Google Sheets / Drive / Apps Script and everything else: not touched
});

async function page(event, url) {
  const cache = await caches.open(PAGES);
  const key = url.pathname.replace(/\/+$/, '') || '/';
  const network = (async () => {
    const res = (await event.preloadResponse) || (await fetch(event.request));
    if (res.ok && isHtml(res)) {
      await cache.put(key, res.clone());
      if (Date.now() - lastWarm > 10 * 60 * 1000) event.waitUntil(res.clone().text().then((h) => { lastWarm = Date.now(); return Promise.all([crawlAssets(h), warmDaily()]); }).catch(() => {}));
      if (key.startsWith('/mega-duck')) event.waitUntil(warmMegaDuck().catch(() => {}));
    }
    return res;
  })();
  event.waitUntil(network.catch(() => {}));

  const cached = async () => (await cache.match(key, MO)) || (await cache.match('/', MO));
  try {
    const timeout = new Promise((resolve) => setTimeout(resolve, NAV_TIMEOUT, null));
    const res = await Promise.race([network, timeout]);
    // 403: the server answers /challenge with its public folder, so serve the app shell instead
    if (res && res.status !== 403) return res;
    const old = await cached();          // very slow network: show the saved copy now
    return old || (await network);
  } catch {
    return (await cached()) || new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

async function cacheFirst(req, name, max) {
  const cache = await caches.open(name);
  const hit = await cache.match(req, MO);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok || res.type === 'opaque') {
      await cache.put(req, res.clone());
      if (max) trim(name, max);
    }
    return res;
  } catch (e) {
    const loose = await cache.match(req, LOOSE);
    if (loose) return loose;
    throw e;
  }
}

async function staleWhileRevalidate(event, req, name, key) {
  const cache = await caches.open(name);
  const k = key || req;
  let hit = await cache.match(k, MO);
  // 2026-12-03: a copy is served at once only when it was saved from the same ?v= the page asks for. A copy from an older
  // ?v=, or one with no query at all (the warm-up saves the plain path, possibly before the file changed), is not trusted:
  // the new file is fetched first (up to 4 s), and the old copy is only the fallback when the line is slow or offline.
  // (Before this a warm-up copy counted as a hit, so /organic could open in last week's design on a phone.)
  const want = new URL(req.url).search, had = hit && hit.url ? new URL(hit.url).search : '';
  const old = hit && want && had !== want ? hit : null;
  if (old) hit = null;
  const update = fetch(req).then(async (res) => {
    if (res.ok || res.type === 'opaque') await cache.put(k, res.clone());
    return res;
  });
  if (hit) { event.waitUntil(update.catch(() => {})); return hit; }
  if (old) event.waitUntil(update.catch(() => {}));   // keeps saving the new file even if the old copy is shown below
  try { return old ? await Promise.race([update, new Promise((resolve, reject) => setTimeout(() => reject(new Error('slow')), 4000))]) : await update; }
  catch (e) {
    const loose = old || (await cache.match(k, LOOSE));   // e.g. qbank.js?v=new while offline
    if (loose) return loose;
    throw e;
  }
}

/* ---------- notifications (2026-11-28) ----------
   Sent only when Abdulrahman runs the "Send notification" workflow (workers/transfer/src/push.js does the sending).
   The message is {title, body, url, tag}; tapping it opens that page of the site, or brings an open tab to it. */
self.addEventListener('push', (event) => {
  let m = {};
  try { m = event.data ? event.data.json() : {}; } catch { m = { body: event.data ? event.data.text() : '' }; }
  // open tabs refresh their 🔔 list
  self.clients.matchAll({ type: 'window' }).then((tabs) => tabs.forEach((c) => c.postMessage({ type: 'pd-push' })));
  event.waitUntil(self.registration.showNotification(m.title || 'PharmaDuck', {
    body: m.body || '',
    icon: '/icons/icon-maskable-192.png',   // the app icon: the bird on the app's dark colour (2026-12-07)
    badge: '/icons/badge-96.png',     // small icon by the app name: the yellow line bird (owner's choice, 2026-11-29); Android draws it in one colour
    dir: 'rtl',
    lang: 'ar',
    tag: m.tag || 'pd-news',          // a newer notification replaces an older one instead of piling up
    renotify: true,                   // ...and still rings
    data: { url: typeof m.url === 'string' && m.url.startsWith('/') ? m.url : '/' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || '/', self.location.origin).href;
  event.waitUntil((async () => {
    const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const tab = tabs.find((c) => new URL(c.url).origin === self.location.origin);
    if (tab) { await tab.focus(); if ('navigate' in tab) return tab.navigate(url).catch(() => {}); return undefined; }
    return self.clients.openWindow(url);
  })());
});

/* ---------- pictures of the pathology notes (2026-12-01) ----------
   They live on Wikimedia Commons (patho-data.js). The page shows them as plain <img>, so the first time one is
   seen it is saved here; opening the challenge also asks (message below) for all of them at once, so every
   picture works offline even if the student never scrolled to it. */
// 2026-12-17: the pictures were blank in the installed app with no connection (owner's report): the Wikimedia copies
// could only be saved as opaque answers, and Commons now redirects to another host. They are kept on the site now
// (/challenge/patho/<key>.webp), saved here under the plain path. The Wikimedia branch stays for pages still running
// an older patho.js.
const PATHO_PICS = ['lvh', 'barrett', 'coag', 'fatnec', 'amyloid', 'appendix', 'abscess', 'langhans', 'pitting', 'nutmeg', 'petechiae', 'ecchymosis', 'zahn', 'organize', 'scc', 'teratoma', 'cin3', 'livermets', 'metsites'].map((k) => `/challenge/patho/${k}.webp`);
const ownPic = (url) => url.origin === self.location.origin && url.pathname.startsWith('/challenge/patho/');
const picKey = (u) => { const url = new URL(u, self.location.origin); return ownPic(url) ? url.pathname : url.href; };
function isPic(url) {
  if (ownPic(url)) return true;
  return (url.hostname === 'commons.wikimedia.org' && url.pathname.startsWith('/wiki/Special:FilePath/')) || url.hostname === 'upload.wikimedia.org';
}
let picCors = true;   // a CORS copy can be checked (status); if the server refuses CORS we save the opaque copy instead
async function fetchPic(url) {
  if (ownPic(new URL(url, self.location.origin))) return fetch(url);
  if (picCors) {
    try { return await fetch(url, { mode: 'cors' }); }   // any answer (even 404/429) is returned as it is, never saved unless ok
    catch { picCors = false; }
  }
  return fetch(url, { mode: 'no-cors' });
}
async function picFirst(req) {
  const cache = await caches.open(IMG);
  const key = picKey(req.url);
  const hit = await cache.match(key, MO);
  if (hit) return hit;
  try {
    const res = await fetchPic(req.url);
    if (res.ok || res.type === 'opaque') { await cache.put(key, res.clone()); trim(IMG, MAX_IMG); }
    return res;
  } catch (e) {
    return Response.error();   // offline and not saved yet
  }
}
async function warmPics(urls) {
  const cache = await caches.open(IMG);
  for (const u of urls) {
    try {
      const key = picKey(u);
      if (await cache.match(key, MO)) continue;
      const res = await fetchPic(u);
      if (res.ok || res.type === 'opaque') await cache.put(key, res);
    } catch { /* offline or refused: the next visit tries again */ }
  }
  await trim(IMG, MAX_IMG);
}
self.addEventListener('message', (event) => {
  const m = event.data;
  if (!m || m.type !== 'pd-warm-imgs' || !Array.isArray(m.urls)) return;
  const urls = m.urls.filter((u) => { try { return typeof u === 'string' && isPic(new URL(u, self.location.origin)); } catch { return false; } }).slice(0, MAX_IMG);
  if (urls.length) event.waitUntil(warmPics(urls));
});

/* ---------- helpers ---------- */
function isHtml(res) { return (res.headers.get('content-type') || '').includes('text/html'); }

async function addIfMissing(cache, url, init) {
  if (await cache.match(url, MO)) return;
  try {
    const res = await fetch(url, { priority: 'low', ...init });
    if (res.ok) await cache.put(url, res);
  } catch { /* try again next time */ }
}

async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}
