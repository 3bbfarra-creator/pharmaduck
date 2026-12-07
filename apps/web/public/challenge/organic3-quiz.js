/* PharmaDuck — الكيمياء العضوية (3): التسمية IUPAC — texts of the key parts of the 3D section (2026-12-07).
   Same format as organic-quiz.js. The parts come from scripts/pack-iupac.py (organic3-data.js): chain = the parent chain
   or ring, pcg = the group that gives the end of the name, subs = branches, mb = multiple bonds of the chain, chiral = R/S centres.
   PD_ORG3_FAMS = the chapters of organic3-notes.js that have molecules (ids = "fam" in apps/web/molecules/organic3/org3.py). */
window.PD_ORG3_FAMS = [
  ['alkanes', 'الألكانات والهاليدات'], ['rings', 'الحلقات والبنزين'], ['unsat', 'الألكينات والألكاينات'], ['oh', 'الكحولات والإيثرات'],
  ['co', 'الألدهيدات والكيتونات'], ['acid', 'الأحماض ومشتقاتها'], ['poly', 'أكتر من مجموعة'], ['stereo', 'الفراغية']
];

window.PD_ORG3_FEAT = {
  chain: { l: 'السلسلة الأم', t: 'أطول سلسلة كربون فيها المجموعة الرئيسية والروابط المتعددة. منها الجذر: meth، eth، prop، but… والأرقام الصفرا على الرسمة هي ترقيمها.' },
  pcg: { l: 'المجموعة الرئيسية', t: 'الأعلى أولوية بالجزيء: بتعطي آخر الاسم (ol، al، one، oic acid…) وبتاخد أصغر رقم ممكن.' },
  subs: { l: 'الفروع', t: 'كل اشي مش على السلسلة الأم: بينكتب قبل الاسم برقمه، والفروع بالترتيب الأبجدي.' },
  mb: { l: 'الرابطة المتعددة', t: 'المزدوجة بتعطي en والثلاثية yn، وبتاخد أصغر رقم قبل الفروع. إذا تعادلوا، المزدوجة بتاخد الأصغر.' },
  chiral: { l: 'المركز الكيرالي', t: 'كربون عليه 4 مجموعات مختلفة. حرفه R أو S بينكتب بأول الاسم مع رقمه، مثل (2R).' }
};

window.PD_ORG3_OVR = {
  'methyl-butanoate:subs': { l: 'جزء الكحول', t: 'بالإستر جزء الكحول بينكتب أول: methyl. وجزء الحمض (اللي فيه C=O) بيصير butanoate.' },
  'isopentyl-acetate:subs': { l: 'جزء الكحول', t: 'جزء الكحول: isopentyl، بينكتب أول. وجزء الحمض كربونين: acetate.' },
  'diethyl-ether:subs': { l: 'المجموعة التانية', t: 'المجموعتين على الأكسجين ethyl: diethyl ether. وبالاسم النظامي وحدة منهم بتصير فرع ethoxy.' },
  'mtbe:subs': { l: 'المجموعات على الأكسجين', t: 'methyl على الأكسجين، والـ tert-butyl كربونه الثالثي. بالنظامي: 2-methoxy-2-methylpropane.' },
  'dimethyl-sulfide:subs': { l: 'المجموعة التانية', t: 'ميثيلين على الكبريت: dimethyl sulfide.' },
  'dmso:subs': { l: 'المجموعة التانية', t: 'ميثيلين على الـ S=O: dimethyl sulfoxide.' },
  'nn-dimethylacetamide:subs': { l: 'الفروع على النيتروجين', t: 'الفروع على N بياخدوا الرمز N بدل رقم: N,N-dimethyl.' },
  'acetic-anhydride:subs': { l: 'الحمض التاني', t: 'الأنهيدريد = حمضين نقص منهم ماء: acetic anhydride.' },
  'benzyl-chloride:subs': { l: 'الحلقة: phenyl', t: 'الحلقة C₆H₅ مع الـ CH₂ بتصير benzyl.' },
  'acetophenone:subs': { l: 'الفينيل', t: 'الحلقة على كربون الكربونيل: 1-phenylethanone، والاسم الشائع acetophenone.' }
};
