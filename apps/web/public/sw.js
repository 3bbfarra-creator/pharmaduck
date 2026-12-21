/* PharmaDuck service worker — makes the site installable and lets the games open without internet.
   Pages: network first (always the latest site when online), cached copy when offline.
   Built files (/assets/), game files, fonts, emoji and three.js: served from the cache.
   PDFs, Google Sheets/Drive and /hcgi/ (API) are never touched.

   KILL SWITCH: set KILL = true and save. Every visitor's service worker then deletes its caches,
   unregisters itself and reloads the page, so the site behaves as if this file never existed.
   (One visitor can also open https://pharmaduck.com/?nosw to remove it from their own browser.) */
const KILL = false;
const VERSION = 'v95p';   // v95p (2026-12-21): Quack — البحث بيطلع ملف بس (زر تحميل بدل الكلام)، الطالب بيختار بحث رسمي أو سؤال وجواب، المراجع بس بالبحث الرسمي وبس اللي من برّا الموقع كاملة، وشلنا «Quack» من الملفات · v95o (2026-12-21): Quack — «بدي بحث عن…»، «بحث عن…»، «research on…» كمان بيفتحوا خيارات البحث · v95n (2026-12-21): Quack — قبل البحث الطالب بيختار لغته (عربي/English) وشكله (بستايل الموقع أو بحث بروفشينال: صفحات بيضا بخط Amiri، Abstract، أقسام مرقّمة، جدول أكاديمي ومراجع) · v95m (2026-12-21): Mega Duck — DEVDUCK68/70 للمطورين كلهم، بيفتح كل شي ما عدا المراحل · v95l (2026-12-21): Quack — «اعملي بحث عن…» بيكتب البحث نفسه عن الموضوع (أقسام، جدول مقارنة، مراجع Vancouver)، مش هيكل فاضي، والعنوان بدون «هاد» · v95k (2026-12-21): صفحة من برّا — خلفية «قلم التظليل» تحت العنوان ما عادت تصير زر لامع · v95j (2026-12-21): Quack — «امتحن Quack» بيقرأ حرف الجواب صح (الجواب الصحيح هو…، ب، صح/غلط)، وموديل مزحوم بيبين «مزحوم» مش «مش متوفر» · v95i (2026-12-21): Quack — Gemma 4 بدل Gemma 3، شلنا Gemini 2.5 Flash-Lite، وZ.ai بيطلب GLM Flash بالاسم · v95h (2026-12-21): Quack — مراجعة الموديل التاني ما بتبين للطالب: الجواب المصحّح بس، والجملة المش أكيدة بتنشال · v95g (2026-12-21): Quack — جواب واحد: التصحيح بيدخل بس إذا مثبت بنص من الشرح، وغيره «مش أكيدة» · v95f (2026-12-21): Quack — موديلات Gemini/Gemma المجانية الإضافية + Z.ai GLM Flash · v95e (2026-12-21): Quack أدق — مصدر لكل جملة، فحص الأرقام، حاسبة بالكود، بحث بالمعنى، موديل أقوى للجرعات، مراجعة من موديل تاني، «بلّغ عن غلط»، وامتحان للموديلات · v95d (2026-12-21): Quack — Mistral Saba وCerebras وOllama طلعوا من السلسلة · v95c (2026-12-21): Quack — Ollama بيدوّر على موديل من الخطة المجانية، وOpenRouter بيفضّل DeepSeek وQwen · v95b (2026-12-21): Quack — Ollama Cloud بسلسلة الموديلات · v95a (2026-12-21): Quack — الـ PDF والـ PowerPoint بينسخ منهم الكلام وبيدوّر فيهم (طبقة نص مخفية بخط Readex Pro) · v94z (2026-12-21): Quack — الملخص والبوستر وأجوبة التقرير بينرسموا PDF بشكل الموقع، مع معاينة · v94y (2026-12-21): Quack — البرزنتيشن بينرسم بشكل الموقع وخطّه (كروت، خطوات، مقارنة، رقم كبير، أيقونات)، ومعاينة، وPDF وPowerPoint · v94x (2026-12-21): Quack — امتحان تجريبي، ملخص PDF، بطاقات، شو المهم، خطة دراسة، طرق حفظ، جدول مقارنة، مخطط، مريض افتراضي وSOAP، حساب جرعات، تداخلات، تقرير، مناقشة، بوستر · v94w (2026-12-21): Quack بتبني برزنتيشن (خطة، سلايدات، شيل اللي ما بدك ياه، وتحميل PowerPoint) · v94v (2026-12-21): «اسأل البطة» صار اسمها Quack · v94u (2026-12-21): «اسأل البطة» — الشات بيعبّي الشاشة لتحت وأعرض · v94t (2026-12-21): «اسأل البطة» بتقرأ الملف كله، والملف الطويل بياخد الصفحات الأقرب للسؤال · v94s (2026-12-21): «اسأل البطة» — خانة الكتابة زي Claude (بطاقة وحدة، + والإرسال تحت)، وزر المطورين فوقها · v94r (2026-12-21): «اسأل البطة» — بدائل SambaNova/OpenRouter/Cloudflare لما يختفي الموديل · v94q (2026-12-21): «اسأل البطة» — Gemini بيعيد مرة لما ينضغط، 3 موديلات Cloudflare، وOpenRouter وSambaNova بالسلسلة · v94p (2026-12-20): «اسأل البطة» — محادثات محفوظة، «اشرحلي شابتر» خطوة خطوة، صور وملفات مع السؤال، ومشاهد وصور الموقع تحت الجواب · v94o (2026-12-20): «اسأل البطة» — Gemma، وGroq بموديلات بديلة · v94n (2026-12-20): «اسأل البطة» — كل مزوّد بيختار موديل متوفر لحاله، وفحص الموديلات أوضح · v94m (2026-12-20): «اسأل البطة» — 4 موديلات كمان (DeepSeek V3، Qwen 3، Llama 4، GPT-4.1-mini) · v94l (2026-12-20): لوحة المطورين — «موديلات اسأل البطة» (مين شغّال وكم انستخدم) · v94k (2026-12-20): «اسأل البطة» صارت صفحة شات (/ask-duck) · v94j (2026-12-20): «اسأل البطة» على الموقع التجريبي — مساعد دراسة من شرح الموقع ومكتبة Drive · v94i (2026-12-19): «صفحة من برّا» — «سطر تحت الاسم» بيبين تحت اسمها بالقائمة · v94h (2026-12-19): «صفحة من برّا» — دمج صفحتين (pd.saves بيجيب حفظ الصفحة القديمة)، والتبويب اللي انشال اختياره ما بيضل لامع · v94g (2026-12-19): «صفحة من برّا» — شاشة المادة ما بتتمرر لحالها، الصفحة كلها بتنزل طبقة وحدة · v94f (2026-12-19): أدوات الرفع — زر «حمّل الملف» بيحمّل ملف الصفحة أو اللعبة المرفوعة · v94e (2026-12-19): «صفحة من برّا» — الشاشة اللي بتفتح فوق (عرض المادة) صارت شفافة على خلفية الموقع واللي تحتها بيختفي، وبلا أشرطة تمرير جوّا الصفحة · v94d (2026-12-19): «لعبة من برّا» — بتظهر لابسة شكل الموقع من أول لحظة، وبتتبع الثيم لما يتغيّر وهي شغّالة؛ والأزرار ما بتفقد لونها لما يتغيّر الثيم (صفحة ولعبة) · v94c (2026-12-19): «صفحة من برّا» — ما بيبين شكلها الأصلي أول ما تفتح، بتظهر لابسة شكل الموقع من أول لحظة · v94b (2026-12-19): «صفحة من برّا» — شلنا عدّاد الإنجازات اللي فوق العنوان · v94a (2026-12-19): «صفحة من برّا» — لما تفتح شاشة فوق الصفحة (عرض المادة) طولها بيصير طول الشاشة، بلا فراغ تحت · v93z (2026-12-19): «لبّسها شكل الموقع» صار تلقائي لكل صفحة ولعبة من برّا · v93y (2026-12-19): «صفحة من برّا» — رجع قص الطول يشتغل لما تفتح المادة · v93x (2026-12-19): «صفحة من برّا» — الشاشة اللي بتفتح فوق التانية (عرض المادة) رجعت تغطّي · v93w (2026-12-19): «صفحة من برّا» — خلفيتها شفافة وبتتبع الثيم، وبتبدأ تحت الشريط عطول بلا فراغ · v93v (2026-12-19): «صفحة من برّا» — شكل الموقع (خطه، لمعة الأزرار، بدون إطار)، طولها بيصغر، والفيديو بيشتغل · v93u (2026-12-19): المطورين بيعدّلوا بدون رفع ملف: «المحتوى» للتحدي المرفوع، «صحّح سؤال» عليه، «عدّل النصوص بالكبس»، و«نسخ سابقة» · v93t (2026-12-19): «احفظ مسودة» بتحدّث التجريب لحالها · v93s (2026-12-19): لوحة المطورين — «جرّب على الموقع» للمطورين بس، برومبت التحدي، أضف مطوّر · v93r (2026-12-19): فتحة التطبيق (العصفور) بترجع تبين بالتطبيقات اللي انثبّتت وهو شاشة كاملة (16–18 ديسمبر) · v93q (2026-12-19): Mega Duck — كود DEVDUCK70 لصاحب الموقع بس (مسجّل دخول)، عالتجريبي والأساسي · v93o (2026-12-19): Mega Duck — الشاشة الرئيسية للعبة بالوضع الفاتح صارت فاتحة ومقروءة · v93n (2026-12-19): Mega Duck — كل المراحل ظاهرة (اللي ما وصلتها مقفلة)، وكرت «كمّل من وين وصلت» فوق · v93m (2026-12-19): نشر Mega Duck للأساسي — المراحل 21–70 بعوالمها وصورها وزعمائها، 13 سلاح و13 شخصية، الكودين بعد 40 و60، الإنجازات، تحدي اليوم وبلا نهاية، التركيبات، «شو تعلمت»، ×1.5، وصفحة «صعوبة Mega Duck» للمطورين · v93l (2026-12-19): Mega Duck — صور الزعماء العشرة بدل الإيموجي (26، 32، 38، 44، 50، 56، 62، 68، 69، 70) (على التجريبي) · v93k (2026-12-19): Mega Duck — تحسينات: البطة بتضرب الوحوش قبل البراميل، مراحل 21–70 سبع موجات، زر ×1.5، زر ❓ للقانون، «تحدي اليوم» و«بلا نهاية»، تركيبات شخصية وسلاح، «شو تعلمت» بعد كل مرحلة، وصفحة «صعوبة Mega Duck» للمطورين (على التجريبي) · v93j (2026-12-19): Mega Duck — صور خلفية لكل العوالم: الترياق، الصيدلانيات، الكيمياء الدوائية والعقاقير، الحرائك، السريرية، والحياة المهنية (على التجريبي) · v93i (2026-12-19): Mega Duck — مرحلتين جديدتين 69 و70 («الحياة المهنية»)، آخر زعيم Dr. Google (على التجريبي) · v93h (2026-12-19): Mega Duck — صور خلفية للعوالم 1 و2 و3 (الأعصاب، القلب والدم، المضادات الحيوية) (على التجريبي) · v93g (2026-12-19): Mega Duck — كود المطورين DEVDUCK68 بيفتح كل شي، عالتجريبي بس · v93f (2026-12-19): Mega Duck — 48 مرحلة جديدة (21–68) بثمان عوالم، كل مرحلة إلها قانونها، 13 سلاح و13 شخصية، كودين سريين بعد 40 و60، و25 إنجاز (على التجريبي) · v93e (2026-12-18): «احذفها من الموقع» inside the page, challenge and game editors; «صفحة من برّا» can show on the home page (بالرئيسية) · v93d (2026-12-18): شريط الحالة وكل اللي حواليه رجع زي ما كان قبل 16 ديسمبر: التطبيق المثبّت بدون شاشة كاملة، شريط الموقع عالجوال زجاجي زي قبل، وشاشة البداية زي قبل؛ زر الكتكوت بالشريط ضل (على التجريبي) · v93c (2026-12-18): التطبيق المثبّت عالأندرويد بيدخل الشاشة الكاملة الحقيقية مع أول لمسة، فالصفحة بتطلع لفوق مكان الكاميرا وما بيضل الشريط الأسود (على التجريبي) · v93b (2026-12-18): see-through tinted cards stay see-through in everything from outside · v93a (2026-12-18): font-size rule in the outside page, game and challenge prompts · v92z (2026-12-18): «صفحة من برّا»: أحجام الخط جوّاها بتصير زي أحجام الموقع (نص 15، عناوين 17 و20، عنوان الصفحة 26) · v92y (2026-12-18): «صفحة من برّا» و«لعبة من برّا»: الخط جوّاهم بحجمه الحقيقي (كروم عالأندرويد كان يكبّره لحاله) (على التجريبي) · v92x (2026-12-17): «صفحة من برّا» و«لعبة من برّا»: الموقع بيلبّس ألوانهم الثابتة بكودهم ثيمه فعلاً بكل الثيمات الثلاثة (أي صيغة لون، ومتغيرات ألوان الصفحة، والكلام بيضل مقروء) · v92w (2026-12-17): زر «احذفها» لصاحب الموقع جنب كل لعبة أو صفحة أو تحدي منشور بصفحة أداته (بتختفي عن الموقع والمسودة كمان) · v92v (2026-12-17): «صفحة من برّا» و«لعبة من برّا»: الشاشة اللي بتنفتح فوق الصفحة (مثل «عرض المادة») بتضل صلبة بلون الموقع بدل ما تصير شفافة وتبين الصفحة من تحتها · v92u (2026-12-17): «لعبة من برّا» و«صفحة من برّا»: مسوداتهم بتبين بـ«المسودات» بلوحة المطورين وبتنفتح منها، قائمة المسودات بتتحدّث بعد الحفظ، والموقع بيلبّسهم ألوانه وأيقوناته بدل الإيموجي (على التجريبي) · v92t (2026-12-17): شاشة الأوفلاين الجديدة: كرت واحد للتحديات وكرت «كمّل من وين وقفت»، ألوانها حسب الثيم، الطير بدل البطة، والألعاب أول تبويب؛ وصفحة «النت فاصل» صارت حسب الثيم وبخط الموقع · v92s (2026-12-17): نفس نسخة pharmaduck.com بعد نشر صور الباثو وتبويبات النبات · v92r (2026-12-17): صور الباثو صارت محفوظة بالموقع نفسه فبتبين بدون نت، وتبويبات النبات عالجوال ما بتنقص (على التجريبي) · v92q (2026-12-17): مستشفى البطة: ملفات أصوات الطوارئ صار حجمها تقريباً ثلث القديم وبتنزل صوت المريض الأول قبل غيره، فما بتتأخر عالنت الضعيف؛ الأسئلة عن المريض نفسه لما اللي بيشتري لغيره (وردودهم بصوت جديد)؛ كل الأقسام بشبكة وحدة وبدون «سنة خامسة؟» على كل قسم (على التجريبي) · v92p (2026-12-16): شاشة البداية: الشريط فوق (مكان النوتش) صار بلونها فعلاً · v92o (2026-12-16): شاشة البداية: شريط الحالة فوق صار بلونها (بدون خط فاتح) · v92n (2026-12-16): نشر تحدي تصميم الدواء على pharmaduck.com (SHOW_DD = true) وصورة معاينته · v92m (2026-12-16): زر الكتكوت فوق صار صورة الكتكوت الطالع من البيضة (متل الكتكوت العايم) · v92l (2026-12-16): تحدي تصميم الدواء (/drug-design) وملفاته ومشاهده · v92k (2026-12-16): التطبيق المثبّت بيفتح شاشة كاملة (بدون شريط الحالة عالأندرويد) · v92j (2026-12-16): شريط الموقع عالجوال فعلاً بلون شريط الحالة بكل ثيم، وزر الكتكوت بدون إطار · v92i (2026-12-16): عالجوال شريط الموقع فوق صار بلون شريط الحالة (ما في فاصل)، وزر الكتكوت بالشريط مقابل الاسم · v92h (2026-12-16): ملفات الألعاب برقم جديد (20261216a)، فالجوال بينزّل hospital.js الجديد بدل اللي محفوظ عنده أسبوع · v92g (2026-12-16): مستشفى البطة: أصوات مناوبة الطوارئ كلها (8 مرضى) بتنزل أول ما تبلّش المناوبة وبتنحفظ بالمتصفح، والمريض الأول بيستنى أصواته (5 ث بالأكثر)، فما بتتأخر على الأساسي · v92f (2026-12-15): مستشفى البطة: أصوات مرضى الطوارئ بتتحمّل أول ما يوصل المريض (والمريض اللي بعده)، فما بتتأخر على الأساسي، والـ mp3 بينحفظ بالمتصفح أسبوع · v92e (2026-12-15): مستشفى البطة: «اقرأ الشرح» بيلاقي شرح لكل مريض (والناقص من السلايدات انكتب من المراجع) (على التجريبي) · v92d (2026-12-15): مستشفى البطة: كل سؤال للمريض بصيدلية الطوارئ بياخد ثانية وحدة من الوقت بدل ثانيتين (على التجريبي) · v92c (2026-12-15): مستشفى البطة: مرضى صيدلية الطوارئ بيردّوا على أسئلة الصيدلي بصوتهم (239 رد محفوظ بالموقع) (على التجريبي) · v92b (2026-12-15): مستشفى البطة: مرضى صيدلية الطوارئ بيحكوا جملتهم بالعامية الفلسطينية وبصوت (44 صوت محفوظ بالموقع، زر 🔊) (على التجريبي) · v92a (2026-12-15): إعلان المطورين بشريط الإعلانات القديم تحت الآية بالرئيسية · v91z (2026-12-15): شلنا «برومبت التحدي» من كرت «لعبة من برّا الموقع» · v91y (2026-12-15): مستشفى البطة: تصليحات بالطوارئ والسموم، والبدائل الصح ما بتنحسب غلط · v91x (2026-12-15): مستشفى البطة: تصليحات دقة بالحالات · v91w (2026-12-14): أزرار تنويه المستشفى بنفس أزرار الموقع · v91v (2026-12-14): زر «كمّل للعبة» بالتنويه أوضح · v91u (2026-12-14): مستشفى البطة: تنويه عند «ابدأ» إنها للسنة الخامسة فما فوق · v91t (2026-12-14): مستشفى البطة: الأقسام حسب التخصص وأسماء أوضح · v91s (2026-12-14): مستشفى البطة: قسم لكل مادة بالسنة الخامسة · v91r (2026-12-14): «صفحة من برّا» جزء من الموقع: أسئلة، تقدّم، لوحة صدارة، تذكيرات، دواء اليوم، المفضلة، جوائز MegaDuck، الثيم واللغة؛ مكانها بالقائمة؛ «أضف شي جديد» انشال · v91q (2026-12-14): لوحة المطورين بتعرض المسودات بس · v91p (2026-12-14): المؤقت بس بصفحات الـ Study Tracker · v91o (2026-12-14): صفحة من برّا + مؤقت دراسة بكل الموقع · v91n (2026-12-14): برومبت التحدي: كل الأسئلة السابقة بتبويب واحد · v91m (2026-12-14): «الصق أجزاء» بياخد صفحة التحدي كاملة مع ملف الألعاب، وبيحكي إذا لازم ترفع التحدي أول · v91l (2026-12-14): «الصق أجزاء» بياخد ألعاب «طبّق معلوماتك» لحالها وبيزيدها على التحدي المقروء · v91k (2026-12-14): «ارفع تحدي من برّا»: بيانات التحدي بكود الصفحة (const DATA) بتنقرا كاملة، والبرومبت بيمنع بناء تطبيق · v91j (2026-12-14): شيل «قيد التطوير» عن المطورين بصانع الألعاب و«ارفع تحدي/لعبة من برّا» · v91i (2026-12-14): زر «لعبة من برّا الموقع» صار أول كرت بصانع الألعاب · v91h (2026-12-14): «الصق أجزاء» بصفحة رفع التحدي (الموقع بيجمع ردود الذكاء الاصطناعي لملف واحد)، و«برومبت التحدي» بيطلّع التحدي الكبير على أجزاء · v91g (2026-12-14): «خلّي الـ PDF بيبحث» بيلقط الكلام العربي بالصفحات اللي أغلبها إنجليزي (بيقراها كمان مرة مع العربي إذا الإنجليزي لحاله مش واضح)، فصار العربي ينبحث · v91f (2026-12-14): تحذير «خلّي الـ PDF بيبحث» بدون «الجوال على الشاحن» · v91e (2026-12-14): «خلّي الـ PDF بيبحث» لحد 100 MB، وقبل ما يبلّش بيحكي كم صفحة بدها قراءة وكم بدها وقت (مع تحذير للملفات الطويلة)، وبيبيّن الوقت الضايل وفيه زر «وقّف» · v91d (2026-12-14): «خلّي الـ PDF بيبحث» للكل (/pdf-search بالقائمة): ملف PDF ممسوح بيرجع نفس الملف وفيه بحث ونسخ (الكلام بالصور بينقرا على الجهاز، إنجليزي وعربي) · v91c (2026-12-14): «استخرج النصوص» للمطورين (/dev/extract): السلايدات والامتحانات (PDF، PowerPoint، Word، صور) لنص مع رقم كل شريحة، وزر «البرومبت مع النصوص» بملف واحد · v91b (2026-12-14): «برومبت التحدي» بدون ملاحظة المطوّر بأوله، لأنه بيروح للذكاء الاصطناعي · v91a (2026-12-14): «برومبت التحدي» بعد المراجعة: حجم الملف، نفس id المحاضرة بكل مكان، الاقتباس بـ«»، بدون صور، شكل الأسئلة السابقة، وقوانين أكثر للألعاب · v90z (2026-12-14): ألعاب «طبّق معلوماتك» بالتحدي المرفوع صار الذكاء الاصطناعي يصمّمها للمادة (كل لعبة بلوك template، بتنفحص وبتشتغل معزولة)، مش السبعة تبع فسيولوجية الأمراض · v90y (2026-12-14): «برومبت التحدي» بيوضّح إنه أمثلة «فسيولوجية الأمراض» للشكل بس وما بتنّسخ · v90x (2026-12-14): «ارفع تحدي من برّا الموقع» بصيغة «فسيولوجية الأمراض»: التحدي المرفوع بيشتغل على نفس محرّكها (الشرح، الأسئلة بأربع مراحل والقلوب والزعيم، امتحان تجريبي، أسئلة سابقة، طبّق معلوماتك بسبع ألعاب)، و«برومبت التحدي» صار بصيغتها وتسمياتها · v90w (2026-12-14): «برومبت التحدي» ما بيعرّب المصطلحات الإنجليزية (خصوصاً بالعناوين)، وبيسمّي صفحات التحدي: الشرح، المراحل، الأسئلة السابقة، ألعاب · v90v (2026-12-14): «برومبت التحدي» بدل «قالب التحدي» — برومبت كامل للذكاء الاصطناعي بيبني التحدي من السلايدات بنظام الموقع (الشرح الموحّد، المشاهد، المراحل الثلاث، الامتحانات السابقة)، بزر «انسخ» و«حمّل» · v90u (2026-12-14): «ارفع تحدي من برّا الموقع» بيقرا المشاهد المتحركة «شوف كيف بيصير» (مشهد من مشاهد الموقع أو قالب من الأربعة)، وقالب «المقارنة» عناوين أعمدته ما عادت تنقص من فوق · v90t (2026-12-14): «ارفع تحدي من برّا الموقع» بيبني التحدي بنظام التحديات وشكلها (الشرح الموحّد، المراحل والنجوم، الامتحانات السابقة، ألعاب من الشرح) من بيانات الملف، مش كلعبة · v90s (2026-12-14): صفحة «ارفع تحدي من برّا الموقع» كلها عن التحدي (الخانات، القوانين، الفحص، الأيقونة، «جرّب» قبل الرفع، وزر الرجوع للتحديات) · v90r (2026-12-14): شريط التبويبات بصفحات المطورين بيضل فوق مكانه وما بينزل مع الصفحة، وصفحة «ارفع تحدي من برّا الموقع» كلامها عن التحدي مش اللعبة · v90q (2026-12-14): «ارفع تحدي من برّا الموقع» و«لعبة جوّا تحدي» صار كل واحد صفحة لحاله بلوحة المطورين، وشريط «احفظ مسودة / انشر» ما عاد يتداخل مع آخر الصفحة · v90p (2026-12-14): «ابني تحدي» القديمة انشالت — التحديات الجديدة بتنرفع من صانع الألعاب («تحدي كامل» من برّا)، والتحديات اللي انبنت فيها قبل بتضل شغّالة · v90o (2026-12-14): ألعاب من برّا للتحديات — «لعبة جوّا تحدي» (زر «ألعاب +» بتبويبات التحدي، أو زر عايم إذا ما في تبويبات)، و«تحدي كامل» من برّا بكرت بالسنة بصفحة التحديات، و«قالب التحدي» · v90n (2026-12-14): صفحات المطورين — شريط التبويبات صار صلب (ما بيبين النص من تحته)، وشريط «احفظ مسودة / انشر» بينزل مع القائمة السفلية لما تصغر · v90m (2026-12-14): لعبة من برّا الموقع — «الربط التلقائي»: إذا اللعبة ما بتنادي pd، الموقع بيلاقي متغير النتيجة ونهاية اللعبة بكودها لحاله وبيربطهم (والمطور بيقدر يغيّرهم)، والقالب بيشتغل برّا الموقع كمان · v90l (2026-12-14): صانع الألعاب — «لعبة من برّا الموقع»: المطور بيرفع HTML أو zip، الموقع بيجمّعها وبيفحصها على قوانين ثابتة، وبتشتغل معزولة بإطار الموقع (نتيجة، أحسن نتيجة، متصدرين)، وصفحة القوانين للمطورين · v90k (2026-12-14): صانع الألعاب — «الشكل» (ثيمات، لون من عندك، صورة خلفية، شخصية، شكل الأزرار، حجم الخط، حركة وأصوات، وكل النصوص) و«الإضافات» (شرح، تلميحات، صورة بالسؤال، مستويات، جولة الزعيم، بونص السلسلة، لوحة المتصدرين) · v90j (2026-12-13): تصليح ترتيب النص المخلوط عربي/إنجليزي بألعاب صانع الألعاب · v90i (2026-12-13): «صانع الألعاب» بـ6 محرّكات للوحة المطورين، والألعاب المنشورة كروت بقسم الألعاب · v90h (2026-12-13): «ابني تحدي» بيفتح للمطورين صفحة «قيد التطوير»، وإلك مفتوح · v90g (2026-12-13): «الجزيئات 3D» بالتحدي المبني مطفية لحد ما المطوّر يشغّلها · v90f (2026-12-13): «ابني التحدي كامل» أذكى: شابتر لكل محاضرة باسم موضوعها، أقسام أقل، عناوين عربية بدل الترجمة الحرفية، مشهدين لكل شابتر كحد أعلى، وأزرار المراجعة ما بتغطي النص · v90e (2026-12-13): أعضاء الموقع: الأسماء الطويلة بتبين كاملة (بتنزل سطر تاني بدل «...») · v90d (2026-12-13): ابني التحدي كامل: قارئ الـ PDF صار يشتغل (worker بملف .js، النسخة legacy للمتصفحات الأقدم، .htaccess بيعرّف .mjs)، والخطأ بيقول السبب الحقيقي · v90c (2026-12-13): القائمة بدون الإشعارات ودليل الأدوية وحساب الجرعات ومشروع التخرج، لوحة المطورين ولوحة الأدمن تحت «حسابي»، و«أضف مطوّر» لصاحب الموقع بأعضاء الموقع · v90b (2026-12-13): v90b (2026-12-13): «ابني التحدي كامل» بيبيّن وهو شغّال — كل ملف وحالته وصفحة كم من كم، وشريط للبناء كله · v90a (2026-12-13): «ابني تحدي» — ملف ما بينقرا بيتخطّى بسببه وبيكمّل الباقي، الخطأ بيقول السبب الحقيقي بدل «تأكد من النت»، الـ OCR بيتخطّى اللوغوهات وبيصغّر الصفحات الكبيرة · v89z (2026-12-13): «الأكواد والنصوص» للمطورين (/dev/codes) — أكواد لـ«أن تكون صيدلياً» وMega Duck بيحددوا شو بتعطي، ونصوص جديدة لـ«أن تكون صيدلياً» · v89y (2026-12-13): AqeelNj بالمطورين مكان CrabMeal (بالتاج) · v89x (2026-12-13): نشر «أضف شي جديد» على pharmaduck.com · v89w (2026-12-13): «أضف شي جديد» بلوحة المطورين (/dev/new) — صفحة جديدة من قالب جاهز (درس، مصطلحات، مقارنة، آلية، حالة مريض، بنك أسئلة، لعبة، جزيئات 3D) أو فاضية، من بلوكات (شرح ومشهد متحرك، أسئلة، لعبة بجولات بإيدك، جزيئات 3D، صورة، زر)، وبتبين بالتحديات أو بصفحة الألعاب حسب اختيار المطوّر · v89v (2026-12-13): نشر «ابني التحدي كامل» (4 حلول، بدون تصويت)، قوالب المشاهد «الدورة» و«المقارنة» و«العضو المتأثر»، ونظام الألعاب و«الجزيئات 3D» على pharmaduck.com · v89u (2026-12-13): نظام ألعاب التحديات المبنية — 9 ألعاب بتنعمل من الشرائح (رتّب + كرت دخيل، فرّق بينهم، فوق ولا تحت، عيادة قرينة قرينة، ليش بيصير هيك، خريطة الجسم، شو صنفه، والقديمة)، تبويب «الجزيئات 3D» من PubChem، والمطوّر بيطفي أي لعبة من «الألعاب» · v89t (2026-12-13): قوالب مشاهد جديدة لـ«ابني التحدي كامل» — «الدورة» و«المقارنة» و«العضو المتأثر» جنب «الخطوات» (scenes/steps.js) · v89s (2026-12-13): «ابني التحدي كامل» بزر واحد بلوحة المطورين — عناوين عربية من القاموس أو كلمة كلمة، أسئلة أدوية وحالات (RxClass، openFDA)، اقتراح جواب للأسئلة السابقة بدون تصويت، مشهد من مشاهد الموقع أو قالب «الخطوات» (scenes/steps.js)، وقائمة «اللي عليك» · v89r (2026-12-13): نشر «لوحة المطورين» (/dev) بالقائمة الجانبية على pharmaduck.com · v89q (2026-12-13): «لوحة المطورين» صفحة لحالها (/dev) بالقائمة الجانبية للمطورين، والزر العايم ضل مكانه · v89o (2026-12-13): وضع التعديل «عدّل أي إشي» (نص، أيقونة، إخفاء، إضافة جنبه بأي صفحة) و«افحص الأجوبة» بابني تحدي (الشرائح، بنوك الموقع، RxClass، openFDA) · v89n (2026-12-13): «ابني تحدي» بيقرا الصفحات الممسوحة والصور اللي فيها كلام بالـ OCR (Tesseract.js، إنجليزي وعربي) · v89m (2026-12-13): «ابني تحدي» للمطورين — الموقع بيبني تحدي من السلايدات والامتحانات السابقة على قوانينه (/dev/build)، ومحرّك /c/:slug · v89l (2026-12-13): أعضاء الموقع — «إجمالي الزائرين» و«بدك تصير عضو؟ اكتب اسمك أو سوي حساب» تحت العدد · v89k (2026-12-13): أعضاء الموقع — سطر «وفي كمان X زائر لسا ما كتبوا اسمهم» · v89j (2026-12-13): نشر «أعضاء الموقع» — زره بالرئيسية مكان «المفضلة» وانشال «؟» · v89i (2026-12-13): المطورين CrabMeal وAbdulrahman Al-Farra وFARAJ وALAAELDDIN (تاج ذهبي على الأول)، و«لوحة الأدمن» برا وضع التعديل · v89g (2026-12-13): «أعضاء الموقع» بيتبع مفتاح «الأقسام» (على الأساسي مطفي لحد ما ينشغّل؛ وهو مطفي الرئيسية بتضل فيها «؟» و«المفضلة») · v89f (2026-12-13): «وضع التعديل» أوسع — أدوات عائمة للمطورين، مسودات وزر «انشر» لصاحب الموقع، القائمة والشريط السفلي وأزرار الرئيسية وأجزاء التحديات والنصوص، الترتيب بالسحب ونقل التحديات بين السنوات، «صحّح سؤال أو شرح»، شريط إعلان، وأقسام بتنطفي وبتشتغل · v89d (2026-12-13): رقم «إجمالي النقرات» رجع يبين، والكبسولة تحت زر الرئيسية ما عادت تضل لحالها لما تنفتح القائمة · v89c (2026-12-13): «وضع التعديل» للمطورين بالتحديات والألعاب — أيقونة واسم وإخفاء البطاقة، وسجل بـ«رجّع» · v89a (2026-12-13): «حسابي» — غيّر اسم المستخدم (بكلمة السر الحالية، الاسم الجديد لازم يكون فاضي) · v89 (2026-12-13): زر «أعضاء الموقع» بالرئيسية مكان «المفضلة»، وانشال زر «؟» وعنصر الأعضاء من القائمة · v88z (2026-12-13): صفحة «أعضاء الموقع» /members — المطورين، الصيادلة الجامدين، باقي الأعضاء · v88y (2026-12-12): اللمعة صارت بالثيم الفاتح والداكن كمان، بأخضر كل ثيم · v88x (2026-12-12): ثيم الغروب صار ذهبي غامق، والأزرار الذهبية وكلمة العنوان الملوّنة بتلمع · v88w (2026-12-12): «الزيارات الكلي» بلوحة الأدمن فيه عدد الزوار الكلي كمان · v88v (2026-12-12): لوحة الأدمن «الزيارات الكلي» — كل الزيارات من أول العدّ وبتزيد مع كل زيارة جديدة · v88u (2026-12-12): كلمة «ابدأ» على زر شاشة الترحيب رجعت تبيّن (كانت غامقة على غامق) · v88t (2026-12-12): أزرار «بلّغ عن سؤال غلط» بتبعت على team@pharmaduck.com · v88s (2026-12-12): رابط التواصل صار team@pharmaduck.com · v88r (2026-12-12): اسم واحد وعلامة العصفور، زوايا أقل، الموقع أريح عالجوال، وتصليحات صفحة الألعاب · v88q (2026-12-12): زرّي «فعّل الإشعارات» و«ثبّت التطبيق» بلون صافي كمان · v88p (2026-12-12): لوحة الأدمن «آخر نشاط بالموقع»، والصيدلية المزحومة بتبعت تقدّمها لما تسكّر · v88o (2026-12-12): شكل أهدى — لون تمييز واحد، أزرار وكروت بلون صافي، بلا توهّج وبلا حركات دخول · v88n (2026-12-12): أزرار «تداخل ولا آمن؟» صارت بنفس جهة السحب · v88m (2026-12-12): أيقونات خطّية بدل الإيموجي بدوا اليوم وتداخل ولا آمن، والصيدلية المزحومة بتضل 3D · v88l (2026-12-12): أيقونات خطّية بدل الإيموجي جوّا مستشفى البطة · v88k (2026-12-12): قسم السموم بيسأل «سنة خامسة؟»، «🚨 تسمّم جماعي»، وكل ايموجيات المستشفى fluent 3D · v88j (2026-12-12): «☠️ قسم السموم» بمستشفى البطة · v88i (2026-12-12): خط مركز السموم ما بيسأل عن إشي المتصل حكاه بأول جملة · v88h (2026-12-12): لعبة «📞 خط مركز السموم» بتحدي علم السموم · v88g (2026-12-12): نشر علم السموم على pharmaduck.com (SHOW_TOX = true) · v88f (2026-12-12): مركز السموم صار 6 ألعاب — انشالت «رتّب الآلية والخطوات» و«توأم» و«↑ = ↓» · v88e (2026-12-12): أعداد الأقسام والأسئلة والألعاب بصيغة عربية صح (9 أقسام، 14 قسم) · v88d (2026-12-12): علم السموم — أدوار الصيدلي بمركز السموم، ترتيب خيارات أسئلة الامتحانات ثابت، أيقونات ناقصة، وزيادات علمية (hydroxocobalamin، G6PD، الفوسفور العضوي) · v88c (2026-12-11): سهم الرجوع بصفحة التحديات بيروح عالرئيسية · v88b (2026-12-11): «مستشفى البطة» بأدوار الصيدلي الحقيقية. v88a (2026-12-11): علم السموم — أسئلة الامتحانات ببطاقة وحدة، والمصطلحات المنقولة صوتياً صارت إنجليزي · v88 (2026-12-11): تحدي «علم السموم» (/toxicology، tox*.js و14 مشهد جديد) على التجريبي، وصورة صاحب الموقع بطبقات الرئة والأمعاء والأعصاب والعظم · v87f (2026-12-09): نشر الثيم الثالث «غروب» والزر بثلاث حالات على pharmaduck.com · v87b (2026-12-09): ثيم ثالث «غروب» وزر بثلاث حالات ☀️ 🌅 🌙 · v87a (2026-12-08): لعبة «مستشفى البطة» رجعت للتجريبي بس (SHOW_HOSP)، وبطاقة الطوارئ انشالت من تحدي العلاجيات · v87 (2026-12-08): نشر العلاجيات الدوائية على pharmaduck.com (SHOW_RX = true) · v86z (2026-12-08): مستشفى البطة: مرضى أكتر وجولات بتتنوّع، وقسم التشخيص (لحالك أو فريق لحد 3) · v86y (2026-12-08): لعبة «مستشفى البطة» (/duck-hospital، games/hospital*.js) على التجريبي، و«الطوارئ مزحومة» انتقلت لها من تحدي العلاجيات · v86x (2026-12-08): العلاجيات الدوائية «مستشفى البطة»: ملفاتها ومشاهدها الجديدة للأوفلاين · v86w (2026-12-08): الرسايل الصغيرة (toast) بتروح بوقتها حتى لو انلمست أو طلعت من التطبيق · v86v (2026-12-08): العصفور بيستنى الموقع يفتح وبعدين بينرسم من أول خط · v86u (2026-12-07): الإيموجيات بدون المربعات (شفافة لحالها) · v86t (2026-12-07): فتحة التطبيق بالثيم الفاتح كمان (?boot=light) · v86s (2026-12-07): أيقونة التطبيق صارت العصفور، وفتحة التطبيق بعصفور بينرسم ويزقزق · v86r (2026-12-07): «عليه العوض ومنه العوض» رجع لنسبة «مميز» العادية 2.5% · v86q (2026-12-07): النص صار «عليه العوض ومنه العوض» بندرة «مميز» · v86p (2026-12-07): نص نادر جديد باللعبة، بيطلع أول مرة لكل لاعب · v86o (2026-12-07): زر الرجوع عالجوال بيرجع خطوة جوّا التحدي بدل ما يطلّع منه · v86n (2026-12-07): نشر تسمية IUPAC، الأناتومي ببطاقة وحدة، وتبويب الشرح بالتحديات القديمة على pharmaduck.com · v86m (2026-12-07): ورشة التسمية بدون أزرار الأجزاء و«اضغط على الجزء» · v86l (2026-12-07): قواعد تسمية IUPAC بنفس كلام شرائح العضوية (أقرب فرع، وبعدين أقل مجموع) · v86k (2026-12-07): تسمية IUPAC صارت تبويب بالعضوية (/organic/iupac) مش جزء 3: الورشة بالخطوات، المجموعات الوظيفية، الحركات، و8 ألعاب · v86j (2026-12-07): تبويب «📖 الشرح» أول شي بكل التحديات القديمة، والأناتومي ببطاقة وحدة · v86i (2026-12-07): العضوية (3): التسمية IUPAC (organic3-*.js، chem-names.js، scenes/iupac.js) · v86h (2026-12-07): السيفين للتحديات بس، الألعاب بآثار البطة، وبطّلت البطاقة تكبر لشاشة · v86g (2026-12-06): ريش الاحتفال، آثار البطة، البحث عالجوال على الأساسي · v86f (2026-12-06): مساعد مشروع التخرج والجولة التعريفية على الأساسي · v86e (2026-12-06): تحدي الكيمياء الحيوية (جزئين) وعلم الوراثة الجزيئي على الأساسي · v86d (2026-12-06): المشاهد المتحركة بالشرح على الأساسي · v86c (2026-12-06): مقدّمات التحديات وبنوك الأسئلة صارت جملة أو جملتين · v86b (2026-12-05): فتح التحدي — البطاقة بتكبر وشاشة السيفين · v86 (2026-12-05): «ناهض» صارت «محفّز» بالطبية (3) · v85 (2026-12-05): الموقع أسرع (أصغر بالثلث) والواجهة عالجوال 85% · v84 (2026-12-05): المجسمات 3D — السائل بيتحرك بالعلبة (هزّ، تدوير، ميلان الجوال) · v83 (2026-12-04): نشر الصيدلانيات على pharmaduck.com (SHOW_CEU = true) · v82 (2026-12-04): الصيدلانيات (1) و(2) — «المجسمات 3D» (ceutics-forms.js)؛ /vendor/three/ بينحفظ أول ما ينفتح · v81   // v81 (2026-12-04): تحدي الصيدلانيات — الجزء 3 (/pharmaceutics/3؛ ceutics3.js, ceutics3-data.js, ceutics3-lab.js): 7 شابترات، 112 سؤال مراحل، 123 سؤال سابق + 3 أسئلة مقالية، و8 ألعاب · v80 (2026-12-04): فسيولوجية الأمراض: الأسماء والمصطلحات بالعربي وتحتها الإنجليزي · v79 (2026-12-04): رسومات لشرح فسيولوجية الأمراض (pathophys-figs.js) · v78 (2026-12-04): «فسيولوجية الأمراض» بدل «الفيزيولوجيا المرضية»، و14 سؤال و12 جولة ألعاب للأقسام الناقصة · v77 (2026-12-04): «حيلة حفظ» — الكلمة الغامقة ما عادت تنقص لسطر لحالها، وسلسلة الأسهم بتنقرأ وحدة · v76 (2026-12-04): الصيدلانيات 2 بالشكل الموحّد للشرح · v75 (2026-12-04): الصيدلانيات 1 بالشكل الموحّد للشرح · v74 (2026-12-04): تحدي الفارما 1 و2 و3 بالشكل الموحّد للشرح · v73 (2026-12-04): الأناتومي 1 و2 بالشكل الموحّد للشرح · v72 (2026-12-04): الفيزيولوجيا المرضية — مصطلحات بلغة الطلاب بدل الترجمة القاموسية · v71 (2026-12-04): النبات الطبي بالشكل الموحّد للشرح · v70 (2026-12-04): الأحياء الدقيقة والباثولوجي والأساليب والبحث العلمي بالشكل الموحّد للشرح · v69 (2026-12-04): الموقع أصغر شوي عالجوال (index.html، ?ui=) · v68 (2026-12-04): الكيمياء الطبية 3 بالشكل الموحّد — اكتمل الشرح بكل المواد · v67 (2026-12-04): الكيمياء الطبية 2 بالشكل الموحّد، وجداول أعرض بتنكسر صح · v66 (2026-12-04): الكيمياء الطبية 1 بالشكل الموحّد · v65 (2026-12-04): العضوية 1 و2 بالشكل الموحّد للشرح · v64 (2026-12-04): الشرح بالشكل الموحّد (notes-blocks.js) — الفيزيولوجيا المرضية أولاً · v63 (2026-12-03): «مساعد مشروع التخرج» /grad-project (التجربة) · v62 (2026-12-03): الفيزيولوجيا المرضية على محرّك التحديات — الشرح، 224 سؤال، و«طبّق معلوماتك» (pathophys-qbank/games/lab.js) · v61 (2026-12-03): تصحيحات لغوية بالكيمياء الطبية (ذراع الخردل ← مجموعة الكلورو إيثيل، الحاجز الدموي الدماغي) · v60 (2026-12-03): الفيزيولوجيا المرضية — شرح الشرائح (pathophys-notes.js) وخريطة الجسم المصحّحة · v59 (2026-12-03): نسخة محفوظة بدون ?v= (من التحميل المسبق) ما عادت تنعرض كأنها الجديدة — صفحة العضوية كانت تنفتح بالشكل القديم · v58 (2026-12-03): تحدي الصيدلانيات — الجزء 2 (/pharmaceutics/1 و /2؛ ceutics2.js, ceutics2-data.js, ceutics2-lab.js)

const PAGES = `pd-pages-${VERSION}`;
const ASSETS = `pd-assets-${VERSION}`;
const STATIC = `pd-static-${VERSION}`;
const CDN = `pd-cdn-${VERSION}`;
const IMG = 'pd-img';   // pictures of the pathology notes: no version in the name, so a new version doesn't download them again
const KEEP = [PAGES, ASSETS, STATIC, CDN, IMG];

const ROUTES = ['/', '/challenges', '/genetics', '/pharmacotherapy', '/toxicology', '/drug-design', '/biochem', '/biochem/1', '/biochem/2', '/anatomy', '/botany', '/research', '/micro', '/pathology', '/pharmaceutics', '/pharmaceutics/1', '/pharmaceutics/2', '/pharmaceutics/3', '/medchem', '/medchem/1', '/medchem/2', '/medchem/3', '/organic', '/organic/1', '/organic/2', '/organic/iupac', '/fun', '/mega-duck', '/dashboard', '/games', '/drug-of-the-day', '/interaction-or-safe', '/busy-pharmacy', '/duck-hospital', '/drugs', '/leaderboard', '/grad-project', '/pregnancy-safe', '/account', '/members', '/pdf-search'];
const STATIC_WARM = [
  '/challenge/scenes.js', '/challenge/scenes/toxdamage.js', '/challenge/scenes/venom.js', '/challenge/scenes/iontrap.js', '/challenge/scenes/ros.js', '/challenge/scenes/celldeath.js', '/challenge/scenes/cellinjury.js', '/challenge/scenes/charcoal.js', '/challenge/scenes/steps.js', '/challenge/scenes/napqi.js', '/challenge/scenes/salicylate.js', '/challenge/scenes/leadbone.js', '/challenge/scenes/ocaxon.js', '/challenge/scenes/gcms.js', '/challenge/scenes/cyanide.js', '/challenge/scenes/methanol.js', '/challenge/scenes/figure/body-base.png', '/challenge/scenes/figure/body-brain.png', '/challenge/scenes/figure/body-heart.png', '/challenge/scenes/figure/body-kidney.png', '/challenge/scenes/figure/body-liver.png', '/challenge/scenes/figure/body-lung.png', '/challenge/scenes/figure/body-gut.png', '/challenge/scenes/figure/body-nerve.png', '/challenge/scenes/figure/body-bone.png', '/challenge/scenes/adapt.js', '/challenge/scenes/iupac.js', '/challenge/scenes/alcohol.js', '/challenge/scenes/asthma.js', '/challenge/scenes/betalactam.js', '/challenge/scenes/betaox.js', '/challenge/scenes/bilirubin.js', '/challenge/scenes/body.png', '/challenge/scenes/chromatin.js', '/challenge/scenes/coag.js', '/challenge/scenes/cox.js', '/challenge/scenes/death.js', '/challenge/scenes/disease.js', '/challenge/scenes/diuretics.js', '/challenge/scenes/dopamine.js', '/challenge/scenes/dvt.js', '/challenge/scenes/e1e2.js', '/challenge/scenes/edema.js', '/challenge/scenes/emulsion.js', '/challenge/scenes/enzyme.js', '/challenge/scenes/extract.js', '/challenge/scenes/feedback.js', '/challenge/scenes/gaba.js', '/challenge/scenes/gall.js', '/challenge/scenes/genether.js', '/challenge/scenes/glycogen.js', '/challenge/scenes/glycolysis.js', '/challenge/scenes/gram.js', '/challenge/scenes/griffith.js', '/challenge/scenes/growth.js', '/challenge/scenes/gyrase.js', '/challenge/scenes/hemoglobin.js', '/challenge/scenes/inflam.js', '/challenge/scenes/inhaler.js', '/challenge/scenes/insulin.js', '/challenge/scenes/kinase.js', '/challenge/scenes/lacop.js', '/challenge/scenes/leuko.js', '/challenge/scenes/lipo.js', '/challenge/scenes/markov.js', '/challenge/scenes/mhc.js', '/challenge/scenes/muscle.js', '/challenge/scenes/nachan.js', '/challenge/scenes/nephron.js', '/challenge/scenes/nerve.js', '/challenge/scenes/nondisj.js', '/challenge/scenes/p53.js', '/challenge/scenes/parietal.js', '/challenge/scenes/pk.js', '/challenge/scenes/plaque.js', '/challenge/scenes/pointmut.js', '/challenge/scenes/polymer.js', '/challenge/scenes/portal.js', '/challenge/scenes/protein.js', '/challenge/scenes/radical.js', '/challenge/scenes/repair.js', '/challenge/scenes/replfork.js', '/challenge/scenes/resist.js', '/challenge/scenes/ribo.js', '/challenge/scenes/rnai.js', '/challenge/scenes/rs.js', '/challenge/scenes/shock.js', '/challenge/scenes/sn.js', '/challenge/scenes/spore.js', '/challenge/scenes/steril.js', '/challenge/scenes/stomach.js', '/challenge/scenes/sulfa.js', '/challenge/scenes/suspension.js', '/challenge/scenes/synapse.js', '/challenge/scenes/tablet.js', '/challenge/scenes/transcribe.js', '/challenge/scenes/translate.js', '/challenge/scenes/transport.js', '/challenge/scenes/vascular.js', '/challenge/scenes/virus.js', '/challenge/scenes/vitd.js', '/challenge/scenes/pneumonia.js', '/challenge/scenes/flu.js', '/challenge/scenes/sinus.js', '/challenge/scenes/meningitis.js', '/challenge/scenes/uti.js', '/challenge/scenes/mastcell.js', '/challenge/scenes/icspk.js', '/challenge/scenes/raas.js', '/challenge/scenes/angina.js', '/challenge/scenes/hpylori.js', '/challenge/scenes/reflux.js', '/challenge/scenes/arf.js',
  '/challenge/dd-data.js', '/challenge/dd-qbank.js', '/challenge/dd-past.js', '/challenge/dd-games.js', '/challenge/dd-lab.js', '/challenge/dd.js',
  '/challenge/scenes/ddcomp.js', '/challenge/scenes/ddfrag.js', '/challenge/scenes/ddhit.js', '/challenge/scenes/ddhts.js', '/challenge/scenes/ddlead.js', '/challenge/scenes/ddlip.js', '/challenge/scenes/ddmod.js', '/challenge/scenes/ddpipe.js', '/challenge/scenes/ddpro.js',
  '/challenge/tox-data.js', '/challenge/tox-qbank.js', '/challenge/tox-past.js', '/challenge/tox-games.js', '/challenge/tox-lab.js', '/challenge/tox.js',
  '/challenge/pharmacotherapy-data.js', '/challenge/pharmacotherapy-qbank.js', '/challenge/pharmacotherapy-past.js', '/challenge/pharmacotherapy-games.js', '/challenge/pharmacotherapy-lab.js', '/challenge/pharmacotherapy.js',
  '/challenge/genetics-data.js', '/challenge/genetics-qbank.js', '/challenge/genetics-past.js', '/challenge/genetics-games.js', '/challenge/genetics-lab.js', '/challenge/genetics.js',
  '/challenge/biochem-data.js', '/challenge/biochem-figs.js', '/challenge/biochem-lab.js', '/challenge/biochem.js',
  '/challenge/biochem2-data.js', '/challenge/biochem2-lab.js', '/challenge/biochem2.js',
  '/challenge/cheer.js', '/challenge/qbank.js', '/challenge/lessons.js', '/challenge/game.js', '/challenge/anatomy.js', '/challenge/botany.js', '/challenge/botany-data.js', '/challenge/botany-dard.js', '/challenge/research.js', '/challenge/research-data.js', '/challenge/micro.js', '/challenge/micro-data.js', '/challenge/patho.js', '/challenge/patho-data.js', '/challenge/ceutics.js', '/challenge/ceutics-data.js', '/challenge/ceutics-lab.js', '/challenge/ceutics-forms.js', '/challenge/ceutics2.js', '/challenge/ceutics2-data.js', '/challenge/ceutics2-lab.js', '/challenge/ceutics3.js', '/challenge/ceutics3-data.js', '/challenge/ceutics3-lab.js', '/challenge/notes-blocks.js', '/challenge/pathophys.js', '/challenge/pathophys-data.js', '/challenge/pathophys-qbank.js', '/challenge/pathophys-games.js', '/challenge/pathophys-lab.js', '/challenge/subject.js', '/challenge/subject-lab.js', '/challenge/pathophys-figs.js', '/challenge/medchem.js', '/challenge/medchem-data.js', '/challenge/medchem-quiz.js', '/challenge/medchem-notes.js', '/challenge/medchem-past.js', '/challenge/organic-notes.js', '/challenge/organic-past.js', '/challenge/organic-data.js', '/challenge/organic-quiz.js', '/challenge/organic2-notes.js', '/challenge/organic2-past.js', '/challenge/organic2-data.js', '/challenge/organic2-quiz.js', '/challenge/chem-train.js', '/challenge/chem-bridge.js', '/challenge/medchem-train.js', '/challenge/medchem2-data.js', '/challenge/medchem2-notes.js', '/challenge/medchem2-past.js', '/challenge/medchem2-quiz.js', '/challenge/medchem2-train.js', '/challenge/medchem3-data.js', '/challenge/medchem3-notes.js', '/challenge/medchem3-past.js', '/challenge/medchem3-quiz.js', '/challenge/medchem3-train.js', '/challenge/organic-train.js', '/challenge/organic2-train.js', '/challenge/organic3-data.js', '/challenge/organic3-quiz.js', '/challenge/organic3-notes.js', '/challenge/organic3-past.js', '/challenge/organic3-train.js', '/challenge/chem-names.js', '/challenge/iupac-extra.js',
  '/games/dod.js', '/games/dod-data.js', '/games/dod-data-1b.js', '/games/dod-data-2.js',
  '/games/ddi.js', '/games/ddi-data.js', '/games/ddi-data-2.js', '/games/ddi-cyp-data.js', '/games/rush.js', '/games/rush-data.js', '/games/rush-style.js', '/games/rush-shop.js', '/games/rush-sci-data.js', '/games/rush-pro-data.js', '/games/rush-pro-data-2.js', '/games/rush-guide-data.js', '/games/rush-dose-data.js', '/games/rush-pro.js', '/games/rush-intro.js', '/games/rush-extra-style.js', '/games/rush-extra.js',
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
const MAX_ASSETS = 80;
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
    for (const k of await caches.keys()) if (k.startsWith('pd-') && !KEEP.includes(k)) await caches.delete(k);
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
      const res = await fetch(r, { cache: 'no-cache' });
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
          res = await fetch(path);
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
    if (/^\/(challenge|games|icons|vendor)\//.test(url.pathname) || url.pathname === '/manifest.webmanifest' || url.pathname === '/og-image.png') {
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
      if (Date.now() - lastWarm > 10 * 60 * 1000) event.waitUntil(res.clone().text().then((h) => { lastWarm = Date.now(); return crawlAssets(h); }).catch(() => {}));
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
    const res = await fetch(url, init);
    if (res.ok) await cache.put(url, res);
  } catch { /* try again next time */ }
}

async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}
