/* «الصيدلية مزحومة» data (2026-11-19): extra shelf items (skin care included), the note rules (allergy, pregnancy, children) and safe baskets.
   Prescriptions are built from these and from the pairs of «تداخل ولا آمن؟» (PD_DDI), so they never contradict each other. Each rule checked against its source. */
window.PD_RUSH = {"ar":{"Paracetamol":"باراسيتامول","Torsemide":"تورسيميد","Penicillin V":"بنسلين V","Amoxicillin-clavulanate":"أموكسيسيلين-كلافيولانات","Tretinoin cream":"كريم تريتينوين","Adapalene gel":"جل أدابالين","Azelaic acid":"حمض الأزيليك","Sunscreen SPF 50":"واقي شمس SPF 50","Moisturizer":"مرطب","Cephalexin":"سيفاليكسين","Erythromycin":"إريثرومايسين","Azithromycin":"أزيثرومايسين","Amoxicillin":"أموكسيسيلين","Doxycycline":"دوكسيسيكلين","Minocycline":"مينوسيكلين","Tetracycline":"تتراسيكلين","Aspirin":"أسبرين","Isotretinoin":"إيزوتريتينوين","Warfarin":"وارفارين","Lisinopril":"ليزينوبريل","Enalapril":"إنالابريل","Losartan":"لوسارتان","Valsartan":"فالسارتان","Ibuprofen":"إيبوبروفين","Naproxen":"نابروكسين","Diclofenac":"ديكلوفيناك","Ampicillin":"أمبيسيلين","Benzoyl peroxide":"بنزويل بيروكسايد","Clindamycin":"كليندامايسين","Omeprazole":"أوميبرازول","Clarithromycin":"كلاريثرومايسين","Metronidazole":"ميترونيدازول","Lansoprazole":"لانسوبرازول","Salbutamol inhaler":"بخاخ سالبوتامول","Metformin":"ميتفورمين","Atorvastatin":"أتورفاستاتين","Amlodipine":"أملوديبين","Cetirizine":"سيتريزين"},"skin":["Sunscreen SPF 50","Moisturizer"],"rules":[{"note":"عندي حساسية من البنسلين","bad":["Amoxicillin","Ampicillin","Penicillin V","Amoxicillin-clavulanate"],"why":"الدواء من عيلة البنسلين، وممنوع لمريض عنده حساسية شديدة من البنسلين","src":"https://www.ncbi.nlm.nih.gov/books/NBK554560/"},{"note":"عندي حساسية من السلفا","bad":["Torsemide"],"why":"التورسيميد من موانع استعماله حساسية السلفا","src":"https://www.ncbi.nlm.nih.gov/books/NBK559175/"},{"note":"أنا حامل","bad":["Isotretinoin"],"why":"الإيزوتريتينوين ممنوع بالحمل، بيسبب تشوهات خطيرة للجنين","src":"https://www.ncbi.nlm.nih.gov/books/NBK525949/"},{"note":"أنا حامل","bad":["Tretinoin cream","Adapalene gel"],"why":"الريتينويدات الموضعية والفموية ممنوعة بالحمل","src":"https://pmc.ncbi.nlm.nih.gov/articles/PMC8686441/"},{"note":"أنا حامل","bad":["Doxycycline","Tetracycline","Minocycline"],"why":"التتراسيكلينات ممنوعة بالحمل لأنها بتأثر على عظام وأسنان الجنين","src":"https://www.ncbi.nlm.nih.gov/books/NBK553086/"},{"note":"أنا حامل","bad":["Warfarin","Lisinopril","Enalapril"],"why":"الوارفارين ومثبطات ACE من الأدوية المسببة لتشوهات الجنين","src":"https://pubmed.ncbi.nlm.nih.gov/38222129/"},{"note":"أنا حامل","bad":["Losartan","Valsartan"],"why":"حاصرات مستقبلات الأنجيوتنسين (ARBs) ممنوعة بالحمل","src":"https://www.ncbi.nlm.nih.gov/books/NBK537027/"},{"note":"أنا حامل بالشهر السابع","bad":["Ibuprofen","Naproxen","Diclofenac"],"why":"الـ FDA حذّرت من مضادات الالتهاب بعد الأسبوع 20 من الحمل، لأنها بتأذي كلى الجنين","src":"https://www.ncbi.nlm.nih.gov/books/NBK542299/"},{"note":"الدوا لبنتي، عمرها 7 سنين وعندها إنفلونزا","bad":["Aspirin"],"why":"الأسبرين للأطفال مع عدوى فيروسية ممكن يسبب متلازمة راي","src":"https://www.ncbi.nlm.nih.gov/books/NBK526101/"},{"note":"الدوا لابني، عمره 6 سنين","bad":["Doxycycline","Tetracycline","Minocycline"],"why":"التتراسيكلينات بتلوّن الأسنان وبتأثر على نمو العظم عند الأطفال","src":"https://www.ncbi.nlm.nih.gov/books/NBK549905/"}],"ok":{"أنا حامل":[["Paracetamol","Cephalexin","Erythromycin","Benzoyl peroxide","Azelaic acid"],"الباراسيتامول آمن بكل مراحل الحمل، وبنزويل بيروكسايد وحمض الأزيليك موضعياً، والإريثرومايسين والسيفاليكسين بالفم بيعتبروا آمنين","https://pubmed.ncbi.nlm.nih.gov/26957383/"],"الدوا لابني، عمره 6 سنين":[["Amoxicillin","Azithromycin"],"مضادات حيوية بتستعمل كتير عند الأطفال، مثلاً لالتهاب الأذن","https://www.ncbi.nlm.nih.gov/books/NBK551495/"]},"triple":[[["Omeprazole","Amoxicillin","Clarithromycin"],"العلاج الثلاثي لجرثومة المعدة H. pylori","https://pmc.ncbi.nlm.nih.gov/articles/PMC4635158/"],[["Lansoprazole","Amoxicillin","Clarithromycin"],"العلاج الثلاثي لجرثومة المعدة H. pylori","https://pmc.ncbi.nlm.nih.gov/articles/PMC4635158/"],[["Omeprazole","Clarithromycin","Metronidazole"],"علاج جرثومة المعدة لمريض عنده حساسية بنسلين","https://pmc.ncbi.nlm.nih.gov/articles/PMC10134769/"],[["Benzoyl peroxide","Clindamycin","Sunscreen SPF 50"],"علاج موصى فيه لحب الشباب الالتهابي، وواقي الشمس ما إله تداخل","https://pubmed.ncbi.nlm.nih.gov/26957383/"]],"names":["أبو محمد","أم أحمد","سارة","خالد","ليلى","يوسف","منى","حسن","أبو سامي","رهف","أم علي","نور","عمر","جدّة فاطمة","تامر","دينا","أبو يزن","هبة","كريم","أم خليل"],"faces":["👨","👩","🧔","👵","👴","🧕","👱","👨‍🦳","👩‍🦱","🧑"]};

/* Customers (2026-11-28): 50 people instead of 20, and the face fits what they say. Before, «أنا حامل» could come
   from «أبو محمد» 👨. R.who(o) is called on every new patient (rush.js and rush-pro.js) and picks from:
   m/f = men/women · old = older people · mom/dad = a parent who came for a child · preg = a pregnant woman */
(function () {
  var R = window.PD_RUSH; if (!R) return;
  var P = {
    m: [['خالد', '👨'], ['يوسف', '👨'], ['عمر', '🧔'], ['تامر', '👨'], ['كريم', '👱'], ['سامر', '👨'], ['إياد', '🧔'], ['محمود', '👨'], ['رامي', '👨'],
      ['أنس', '👱'], ['باسل', '🧔'], ['طارق', '👨'], ['فادي', '👨'], ['مجد', '🧑'], ['زياد', '🧔'], ['معاذ', '🧑'], ['حمزة', '👨'], ['عبد الله', '🧔']],
    f: [['سارة', '👩'], ['ليلى', '👩‍🦱'], ['رهف', '👩'], ['نور', '👩‍🦱'], ['دينا', '👩‍🦱'], ['هبة', '🧕'], ['منى', '🧕'], ['آية', '🧕'], ['رنا', '👩'],
      ['لمى', '👩‍🦱'], ['سلمى', '🧕'], ['حنين', '👩'], ['إسراء', '🧕'], ['مريم', '🧕'], ['ياسمين', '👩‍🦱'], ['تالا', '👩'], ['ريم', '🧕']],
    old: [['جدّة فاطمة', '👵'], ['ستّي عائشة', '👵'], ['الحجّة أمينة', '👵'], ['أبو العبد', '👴'], ['الحاج إبراهيم', '👴'], ['أبو خليل', '👴'], ['حسن', '👨‍🦳'], ['أم سليم', '👵']],
    mom: [['أم أحمد', '👩‍👦'], ['أم علي', '👩‍👦'], ['أم خليل', '👩‍👧'], ['أم يزن', '👩‍👦'], ['أم ليان', '👩‍👧'], ['أم كرم', '👩‍👦']],
    dad: [['أبو محمد', '👨‍👦'], ['أبو سامي', '👨‍👦'], ['أبو يزن', '👨‍👧'], ['أبو جود', '👨‍👧']],
  };
  var all = [].concat(P.m, P.f, P.old, P.mom, P.dad);
  R.names = all.map(function (x) { return x[0]; });   // the old lists stay for anything that still reads them
  R.faces = all.map(function (x) { return x[1]; });
  var rnd = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  R.who = function (o) {
    var t = (o.note || '') + ' ' + (o.say || ''), x;
    if (/حامل|بالشهر/.test(t)) x = [rnd(P.f)[0], '🤰'];
    else if (/رضيع/.test(t)) x = rnd(P.mom);
    else if (/ابني|بنتي|لابني|لبنتي|ابنتي|طفل/.test(t)) x = rnd(Math.random() < 0.65 ? P.mom : P.dad);
    else if (/متزوجة|مهبل|دورة|حمل|منع الحمل/.test(t)) x = rnd(P.f);
    else if (/أنا (6|7|8)\d سنة/.test(t)) x = rnd(P.old);
    else if (/أنا (1|2|3|4|5)\d سنة/.test(t)) x = rnd(Math.random() < 0.5 ? P.m : P.f);
    else x = rnd(all);
    o.name = x[0]; o.face = x[1];
    // a child's parent: the face shows a boy or a girl to match «ابني» / «بنتي»
    if (/بنتي|لبنتي|ابنتي/.test(t)) o.face = o.face.replace('👦', '👧');
    else if (/ابني|لابني/.test(t)) o.face = o.face.replace('👧', '👦');
  };
})();
