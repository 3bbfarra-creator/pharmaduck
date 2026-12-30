/* «تداخل ولا آمن؟» data, part 3 (2026-12-27): the well-known pairs that were missing, for the game and Quack; not for rush, whose shop has no
   hospital drugs. Same shape as ddi-data.js; the abstract behind each url was read. Loads after ddi-data-2.js. */
(function () {
  var D = window.PD_DDI, P = 'https://pubmed.ncbi.nlm.nih.gov/', has = {};
  var ar = { Trimethoprim: 'تريميثوبريم', Furosemide: 'فوروسيميد', Gentamicin: 'جنتاميسين', Vancomycin: 'فانكومايسين', Valproate: 'فالبروات', Lamotrigine: 'لاموتريجين', Meropenem: 'ميروبينيم', Colchicine: 'كولشيسين', Tizanidine: 'تيزانيدين', Tacrolimus: 'تاكروليموس', Clonidine: 'كلونيدين', Phenytoin: 'فينيتوين', Pseudoephedrine: 'سودوإيفيدرين', 'Isosorbide dinitrate': 'إيزوسوربيد داينيترات' };
  var g = {
    wami: [2, 'الأميودارون بيثبط CYP2C9 اللي بيكسّر الوارفارين، فبيرتفع INR. لازم مراقبة قريبة وتعديل جرعة الوارفارين', '3621782'],
    wphe: [1, 'الـ INR بيتقلب لما ينعطوا مع بعض، فبدها مراقبة قريبة', '27440955'],
    aibu: [1, 'الإيبوبروفين بيعيق تأثير الأسبرين بجرعة القلب على الصفائح', '17844731'],
    sami: [2, 'الأميودارون بيثبط CYP3A4 فبيرتفع السيمفاستاتين، وانكتبت حالات تكسّر عضلات (rhabdomyolysis)', '15069169'],
    sver: [2, 'الفيراباميل بيرفع السيمفاستاتين كتير لأنه بيثبط CYP3A4. الأحسن نتجنبهم مع بعض، أو جرعة السيمفاستاتين تنزل كتير', '9728898'],
    sdil: [1, 'الديلتيازيم بيرفع السيمفاستاتين، وانكتبت حالة تكسّر عضلات وإصابة كبد بعد إضافته', '11550401'],
    saml: [1, 'الأملوديبين بيرفع مستوى السيمفاستاتين بالدم', '16097365'],
    clbb: [1, 'لو وقف الكلونيدين فجأة وحاصر بيتا لسا شغال، الضغط بيرتد لفوق. حاصر بيتا بينسحب أول بكم يوم', '31038898'],
    thery: [1, 'الإريثرومايسين ممكن يقلل طرح الثيوفيلين عند بعض المرضى فيرتفع مستواه. بدها مراقبة مستوى الثيوفيلين', '3053606'],
    digf: [1, 'مدرّات العروة ممكن تجر لسمّية الديجوكسين مع اضطراب نظم. بدها انتباه ومراقبة', '39015194'],
    genf: [2, 'الاتنين بيأذوا السمع، ومع بعض الخطر بيزيد. انكتبت حالة فقدان سمع شديد بالأذنين بعد 5 جرعات جنتاميسين وجرعة فوروسيميد وحدة', '11895059'],
    vang: [1, 'أذى الكلى أكتر لما ينعطوا مع بعض من كل واحد لحاله. لازم مراقبة الكلى', '2351627'],
    lamv: [2, 'الفالبروات بيثبط طرح اللاموتريجين، وارتبطوا مع بعض بطفح جلدي خطير (Stevens-Johnson syndrome)', '30228819'],
    merv: [2, 'الكاربابينيم بينزّل مستوى الفالبروات تحت المطلوب فبترجع التشنجات. الأحسن مضاد حيوي تاني', '32508355'],
    cbze: [2, 'الإريثرومايسين بيرفع الكاربامازيبين ضعفين لأربع أضعاف، فبتطلع سمّية', '2596129'],
    cbzc: [2, 'الكلاريثرومايسين بيرفع الكاربامازيبين، وانكتبت حالة سمّية شكلها زي الجلطة', '43081174'],
    colc: [2, 'الكلاريثرومايسين بيزيد خطر سمّية الكولشيسين القاتلة، خصوصاً مع ضعف الكلى. ما بينوصفوا مع بعض', '16007523'],
    tizc: [2, 'السيبروفلوكساسين بيثبط CYP1A2 فبيرتفع التيزانيدين: هبوط ضغط ونعاس شديد. ممنوع مع بعض', '33404754'],
    tack: [2, 'الكيتوكونازول بيضاعف كمية التاكروليموس اللي بتوصل الدم. ما بينجمعوا إلا بتنزيل جرعة التاكروليموس ومراقبة مستواه', '9246018'],
    mtxa: [1, 'الأسبرين مع الميثوتريكسات بيأثر على وظيفة الكلى، فلازم مراقبتها. ومع جرعات الميثوتريكسات العالية (زي علاج السرطان) بيصير خطير: أذى لنخاع العظم والكلى والكبد', '8452660'],
    spk: [2, 'الاتنين بيرفعوا البوتاسيوم، وانكتبت حالة ارتفاع بوتاسيوم هددت الحياة. الأحسن ما ينجمعوا، ولو لزم فمع مراقبة البوتاسيوم كتير', '16286062'],
    maop: [2, 'مثبطات MAO مع أدوية الاحتقان بترفع الضغط لدرجة الأزمة (hypertensive crisis)', '17348765'],
    ppia: [0, 'مع بعض عن قصد: مثبط مضخة البروتون بيحمي المعدة عند اللي عليه خطر قرحة من الأسبرين', '28463532']
  };
  var p = [['Warfarin', 'Amiodarone', 'wami'], ['Warfarin', 'Phenytoin', 'wphe'], ['Aspirin', 'Ibuprofen', 'aibu'], ['Simvastatin', 'Amiodarone', 'sami'], ['Simvastatin', 'Verapamil', 'sver'], ['Simvastatin', 'Diltiazem', 'sdil'], ['Simvastatin', 'Amlodipine', 'saml'],
    ['Clonidine', 'Propranolol', 'clbb'], ['Clonidine', 'Atenolol', 'clbb'], ['Theophylline', 'Erythromycin', 'thery'], ['Digoxin', 'Furosemide', 'digf'], ['Gentamicin', 'Furosemide', 'genf'], ['Vancomycin', 'Gentamicin', 'vang'], ['Lamotrigine', 'Valproate', 'lamv'], ['Valproate', 'Meropenem', 'merv'],
    ['Carbamazepine', 'Erythromycin', 'cbze'], ['Carbamazepine', 'Clarithromycin', 'cbzc'], ['Colchicine', 'Clarithromycin', 'colc'], ['Tizanidine', 'Ciprofloxacin', 'tizc'], ['Tacrolimus', 'Ketoconazole', 'tack'], ['Methotrexate', 'Aspirin', 'mtxa'], ['Methotrexate', 'Trimethoprim', 'mtmp'], ['Spironolactone', 'Potassium chloride', 'spk'], ['Phenelzine', 'Pseudoephedrine', 'maop'], ['Omeprazole', 'Aspirin', 'ppia'],
    // the FDA label of isosorbide dinitrate/hydralazine names both (Hosp Pharm 2015, PMC4589852)
    ['Sildenafil', 'Isosorbide dinitrate', 'pde'], ['Tadalafil', 'Isosorbide dinitrate', 'pde']];
  if (!D || !D.p) return;
  D.p.forEach(function (x) { has[[x[0], x[1]].sort().join('+')] = 1; });
  Object.keys(ar).forEach(function (k) { D.ar[k] = ar[k]; });
  Object.keys(g).forEach(function (k) { D.g[k] = [g[k][0], g[k][1], P + g[k][2] + '/']; });
  p.forEach(function (x) { if (!has[[x[0], x[1]].sort().join('+')]) D.p.push(x); });
})();
