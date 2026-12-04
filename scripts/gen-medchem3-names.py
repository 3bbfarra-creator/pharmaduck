#!/usr/bin/env python3
"""Single source for the medicinal-chemistry-3 drug table (2026-12-03).

Writes apps/web/molecules/medchem3/meta.json (keyed by CID, the shape pack-molecules.py reads) and keeps
names.json in step. Family ids come from medchem3-quiz.js, the chapter from medchem3-notes.js, and the CID
and formula from names.json (which was filled from PubChem, each one checked against the molecular formula).
Every `cls` line is a one-line fact from the course slides — run it again after editing the table below:

    python3 scripts/gen-medchem3-names.py
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOL = os.path.join(ROOT, 'apps', 'web', 'molecules', 'medchem3')
CH = os.path.join(ROOT, 'apps', 'web', 'public', 'challenge')

# id: (English name, Arabic name, one-line class/fact from the slides)
T = {
    # ---- المهدّئات والمنوّمات ----
    'chlordiazepoxide': ('Chlordiazepoxide', 'كلورديازيبوكسيد', '2-amino benzodiazepine · أول البنزوديازيبينات، بيتأيّض لـ demoxepam ثم nordazepam ثم oxazepam، طويل وذاتي التدريج'),
    'diazepam': ('Diazepam', 'ديازيبام', 'benzodiazepine-2-one · النموذج الأصلي، عمر نصفي ~46 ساعة، بينزع ميثيل لـ nordazepam'),
    'flurazepam': ('Flurazepam', 'فلورازيبام', 'بنزوديازيبين للأرق · ناتجه N1-desalkyl عمره طويل جداً فبيتراكم'),
    'clorazepate': ('Clorazepate', 'كلورازيبات', 'طليعة دوا · بينزع CO2 بحموضة المعدة لـ nordazepam غير القطبي، بداية سريعة ومدة طويلة'),
    'nordazepam': ('Nordazepam', 'نورديازيبام', 'الناتج الفعّال المشترك لـ chlordiazepoxide وdiazepam وclorazepate، عمره النصفي طويل'),
    'oxazepam': ('Oxazepam', 'أوكسازيبام', '3-hydroxy benzodiazepine · قطبي، بينعطّل بالاقتران، عمر نصفي 4–8 ساعات'),
    'lorazepam': ('Lorazepam', 'لورازيبام', 'مشتق 2′-chloro من oxazepam · 3-OH فأيضه سريع، عمر نصفي 2–6 ساعات'),
    'temazepam': ('Temazepam', 'تيمازيبام', 'N-methyl oxazepam · متوسط الأمد، أثره المتبقّي بسيط أو معدوم'),
    'alprazolam': ('Alprazolam', 'ألبرازولام', 'triazolobenzodiazepine · ارتباطه بالبروتين ~70%، α-hydroxylation للميثيل فمدته قصيرة'),
    'triazolam': ('Triazolam', 'ترايازولام', 'منوّم فائق القصر · α-hydroxylation سريعة فتهدئة نهارية أقل'),
    'midazolam': ('Midazolam', 'ميدازولام', 'بنزوديازيبين وريدي قصير الأمد · مهدّئ ومخدّر استهلالي'),
    'clobazam': ('Clobazam', 'كلوبازام', '1,5-benzodiazepine · مضاد قلق وعلاج مساعد بالصرع المعنّد'),
    'flumazenil': ('Flumazenil', 'فلومازينيل', 'معدّل صفري (مضاد) على موقع البنزوديازيبين · بيعكس تأثيرها وجرعاتها الزائدة'),
    'norharmane': ('Norharmane', 'نورهارمان', 'β-carboline · معدّل سالب (ناهض عكسي) لـ GABAA: بيزيد القلق وبيحسّن الذاكرة'),
    'zolpidem': ('Zolpidem', 'زولبيديم', 'imidazopyridine · توافر حيوي 72%، نواتجه غير فعّالة، بيرتبط بموقع البنزوديازيبين'),
    'zaleplon': ('Zaleplon', 'زاليبلون', 'pyrazolopyrimidine · توافر 30%، عمر نصفي ~ساعة، كويّس لبدء النوم مش للمحافظة عليه'),
    'eszopiclone': ('Eszopiclone', 'إزوبيكلون', 'cyclopyrrolone · الأيزومر S الفعّال من zopiclone، متوسط الأمد'),
    'barbituric-acid': ('Barbituric acid', 'حمض الباربيتيوريك', 'النواة بدون تعويض · ما إله فعالية، لازم يتعوّض كلا الهيدروجينين على الموضع 5'),
    'mephobarbital': ('Mephobarbital', 'ميفوباربيتال', 'باربيتيورات طويل · 5-ethyl-1-methyl-5-phenyl، بينزع ميثيل لـ phenobarbital'),
    'phenobarbital': ('Phenobarbital', 'فينوباربيتال', 'باربيتيورات طويل · فينيل على C5 فمضاد تشنّج أكتر منه منوّم'),
    'amobarbital': ('Amobarbital', 'أموباربيتال', 'باربيتيورات متوسط (3–6 ساعات) · 5-ethyl-5-isopentyl'),
    'butabarbital': ('Butabarbital', 'بيوتاباربيتال', 'باربيتيورات متوسط · 5-sec-butyl-5-ethyl'),
    'pentobarbital': ('Pentobarbital', 'بنتوباربيتال', 'باربيتيورات قصير (أقل من 3 ساعات) · 5-ethyl-5-(1-methylbutyl)'),
    'secobarbital': ('Secobarbital', 'سيكوباربيتال', 'باربيتيورات قصير · 5-allyl-5-(1-methylbutyl)، 7 كربونات على الموضع 5'),
    'thiopental': ('Thiopental sodium', 'ثيوبنتال', '2-thiobarbiturate فائق القصر · ذوبانه العالي بالدهن بيعمل depotization، الوعي بيرجع بعد 15 دقيقة'),
    'melatonin': ('Melatonin', 'ميلاتونين', 'N-acetyl-5-methoxy tryptamine · ناتج N-acetylation وO-methylation للسيروتونين، منوّم ضعيف'),
    'ramelteon': ('Ramelteon', 'راميلتيون', 'ناهض MT1 (أعلى بتمان مرات من MT2) · حلقة إندان + فوران، وما إله قابلية إدمان'),
    'gaba': ('GABA', 'غابا', 'الناقل المثبّط الرئيسي بالدماغ · بينتج من حمض الغلوتاميك بنزع الكربوكسيل بـ GAD'),
    'serotonin': ('Serotonin', 'سيروتونين', '5-HT · سلف الميلاتونين، وهدف الـ SSRIs عبر ناقل SERT'),
    'trazodone': ('Trazodone', 'ترازودون', 'مضاد اكتئاب مهدّئ · بينستعمل للأرق المصاحب للاكتئاب'),
    'doxepin': ('Doxepin', 'دوكسيبين', 'نظير أوكسا لـ amitriptyline · حاصر NET وSERT، مهدّئ ومضاد كولين'),
    'diphenhydramine': ('Diphenhydramine', 'ديفينهيدرامين', 'مضاد هستامين H1 مهدّئ · بينستعمل كحبوب نوم خصوصاً للأطفال'),
    'propranolol': ('Propranolol', 'بروبرانولول', 'حاصر بيتا · بينستعمل لتقليل أعراض رهبة المسرح'),
    'buspirone': ('Buspirone', 'بوسبيرون', 'azaspirodecanedione · مضاد قلق لانمطي'),
    # ---- مضادات الذهان ----
    'chlorpromazine': ('Chlorpromazine', 'كلوربرومازين', 'فينوثيازين ألكيل أميني منخفض الفعالية · EPS أقل، تهدئة وحجب α1 أكتر، مضاد قيء قوي'),
    'promazine': ('Promazine', 'برومازين', 'فينوثيازين بدون تعويض على الموضع 2 · أضعف من chlorpromazine'),
    'triflupromazine': ('Triflupromazine', 'تريفلوبرومازين', 'فينوثيازين ألكيل أميني · CF3 على الموضع 2 فقوّته بالميليغرام أكبر'),
    'thioridazine': ('Thioridazine', 'ثيوريدازين', 'فينوثيازين بيبريديني · EPS منخفض (فعالية مضادة للكولين عالية)، واعتلال شبكية صباغي بالجرعات العالية'),
    'mesoridazine': ('Mesoridazine', 'ميزوريدازين', 'الناتج الفعّال المؤكسَد على الكبريت من thioridazine · بدون اعتلال الشبكية'),
    'prochlorperazine': ('Prochlorperazine', 'بروكلوربيرازين', 'فينوثيازين بيبرازيني · EPS عالي وتهدئة منخفضة، فبينستعمل كمضاد قيء'),
    'fluphenazine': ('Fluphenazine', 'فلوفينازين', 'فينوثيازين بيبرازيني · أقوى فينوثيازين مضاد للذهان، وإستراته enanthate وdecanoate مديدة'),
    'trifluoperazine': ('Trifluoperazine', 'تريفلوبيرازين', 'فينوثيازين بيبرازيني · CF3 على الموضع 2، عالي الفعالية'),
    'perphenazine': ('Perphenazine', 'بيرفينازين', 'فينوثيازين بيبرازيني · كلور على الموضع 2'),
    'thiothixene': ('Thiothixene', 'ثيوثيكسين', 'ثيوكسانثين · الأيزومر Z الأفعل لأنه بينطبق على الفينوثيازين والدوبامين'),
    'chlorprothixene': ('Chlorprothixene', 'كلوربروثيكسين', 'ثيوكسانثين · نيتروجين الموضع 10 مستبدَل بكربون ورابطة مزدوجة'),
    'haloperidol': ('Haloperidol', 'هالوبيريدول', 'بيوتيروفينون عالي الفعالية · EPS أكتر وتهدئة أقل، p-fluoro ومجموعة كيتو'),
    'haloperidol-decanoate': ('Haloperidol decanoate', 'هالوبيريدول ديكانوات', 'طليعة دوا · إستر ديكانوات للعلاج المديد كل 4–6 أسابيع، بينحلمه بالإستيرازات · النموذج 3D محسوب بـ RDKit من رسمة PubChem لأن PubChem ما عنده conformer جاهز إله'),
    'droperidol': ('Droperidol', 'دروبيريدول', 'بيوتيروفينون قصير الأمد وعالي التهدئة · مع fentanyl قبل التخدير وكمضاد قيء'),
    'pimozide': ('Pimozide', 'بيموزايد', 'diphenylbutylpiperidine · ما بيمتلك تأثيراً مهدّئاً نفسي-حركي، ولمتلازمة توريت'),
    'clozapine': ('Clozapine', 'كلوزابين', 'dibenzodiazepine لانمطي · D4 بالأساس، فعّال ضد الأعراض السلبية، EPS منخفض وندرة محبّبات'),
    'loxapine': ('Loxapine', 'لوكسابين', 'dibenzoxazepine · مجموعة ساحبة على الموضع 2، بينزع منه ميثيل لـ amoxapine'),
    'amoxapine': ('Amoxapine', 'أموكسابين', 'الناتج منزوع الميثيل من loxapine · مضاد اكتئاب بيحجب إعادة قبط NE'),
    'olanzapine': ('Olanzapine', 'أولانزابين', 'thienobenzodiazepine · أقوى من clozapine على D2 و5-HT2A، وخطر عُسر شحميات وسكري أكبر'),
    'quetiapine': ('Quetiapine', 'كيتيابين', 'dibenzothiazepine · هبوط ضغط انتصابي ونعاس بحجب α وH1، وCBZ بيقلّل مستوياته'),
    'risperidone': ('Risperidone', 'ريسبيريدون', 'benzisoxazole لانمطي · 5-HT2A و5-HT7 وD2 وα1 وα2 وH1، وناتجه الفعّال paliperidone'),
    'paliperidone': ('Paliperidone', 'باليبيريدون', '9-hydroxyrisperidone · الناتج الفعّال من risperidone'),
    'ziprasidone': ('Ziprasidone', 'زيبراسيدون', 'لانمطي بيحجب D2 و5-HT2A'),
    'aripiprazole': ('Aripiprazole', 'أريبيبرازول', 'لانمطي بيحجب D2 و5-HT2A'),
    'dopamine': ('Dopamine', 'دوبامين', 'الناقل اللي بتحجب مستقبلاته (D2) كل مضادات الذهان'),
    # ---- مضادات التشنّج ----
    'valproic-acid': ('Valproic acid', 'حمض الفالبرويك', 'بيرفع GABA بتثبيط GABA-T وSSA dehydrogenase · مثبّط CYP2C9، سمّية كبدية ومسخية'),
    'phenytoin': ('Phenytoin', 'فينيتوين', '5,5-diphenylhydantoin · حاصر VGSC، فعّال لكل النوبات إلا الغياب، ذوبانه بالماء ضعيف'),
    'fosphenytoin': ('Fosphenytoin', 'فوسفينيتوين', 'طليعة دوا ذوّابة بالماء · بتتحوّل لفينيتوين بالفوسفاتاز خلال 8–15 دقيقة'),
    'primidone': ('Primidone', 'بريميدون', '2-deoxy phenobarbital · بيتأيّض لـ PEMA (الرئيسي) وphenobarbital (الثانوي وهو الفعّال)'),
    'carbamazepine': ('Carbamazepine', 'كاربامازيبين', 'iminostilbene حاصر VGSC · بيتأيّض لإيبوكسيد مشتبه فيه بفقر الدم اللاتنسّجي'),
    'oxcarbazepine': ('Oxcarbazepine', 'أوكسكاربازيبين', 'بينرد ولا بيعمل إيبوكسيد · مش محفّز إنزيمي، تأثيرات كبدية وتفاردية أقل'),
    'eslicarbazepine': ('Eslicarbazepine acetate', 'إسليكاربازيبين', 'طليعة دوا بتتحوّل لـ S-licarbazepine الفعّال'),
    'gabapentin': ('Gabapentin', 'غابابنتين', 'GABA معوّض بالموضع 3 · قنوات L-type عالية العتبة، ما بيتأيّض و95% بينطرح بدون تغيير'),
    'pregabalin': ('Pregabalin', 'بريغابالين', '(S)-3-isobutyl-GABA · نفس آلية gabapentin، ومحفّز ضعيف لـ GAD'),
    'felbamate': ('Felbamate', 'فيلبامات', 'biscarbamate مستقر أمام الإستيرازات · بيرتبط بموقع الغلايسين على NMDA، وفقر دم لاتنسّجي'),
    'lamotrigine': ('Lamotrigine', 'لاموتريجين', 'phenyltriazine · حاصر قنوات صوديوم وكالسيوم عالية العتبة، بيتأيّض بالـ glucuronidation'),
    'topiramate': ('Topiramate', 'توبيرامات', 'monosaccharide معوّض بسلفاميت · بيحجب إطلاق الغلوتامات، AMPA، وGABAA بموقع مختلف'),
    'tiagabine': ('Tiagabine', 'تياغابين', 'مثبّط انتقائي لـ GAT-1 · الحلقتان الذوّابتان بالدهن بتخلّياه يعبر الحاجز الدماغي'),
    'nipecotic-acid': ('Nipecotic acid', 'حمض النيبيكوتيك', 'مثبّط قوي لإعادة قبط GABA بس بيفشل بعبور الحاجز الدماغي لتأيّنه العالي'),
    'ethosuximide': ('Ethosuximide', 'إيثوسكسيميد', 'النموذج الأصلي لنوبات الغياب · بيحجب قنوات الكالسيوم T-type منخفضة العتبة'),
    'methsuximide': ('Methsuximide', 'ميثسكسيميد', 'سكسينيميد · ناتجه الفعّال منزوع الألكيل بيحجب قنوات T-type'),
    'vigabatrin': ('Vigabatrin', 'فيغاباترين', 'γ-vinyl-GABA · مثبّط غير عكوس لـ GABA-T، وعيب بالمجال البصري عكوس'),
    'zonisamide': ('Zonisamide', 'زونيساميد', 'حاصر VGSC وقنوات الكالسيوم T-type'),
    'levetiracetam': ('Levetiracetam', 'ليفيتيراسيتام', 'مضاد صرع حديث · بيشتغل على تيارات البوتاسيوم من النمط A وبيزيد إعادة الاستقطاب'),
    'brivaracetam': ('Brivaracetam', 'بريفاراسيتام', 'نظير 4-n-propyl من levetiracetam · نفس الآلية، فموي ووريدي'),
    'carisbamate': ('Carisbamate', 'كاريسبامات', 'monocarbamate من felbamate · مضاد على مستقبلات الغلوتامات، ما انطرح بالسوق'),
    'glutamic-acid': ('Glutamic acid', 'حمض الغلوتاميك', 'الناقل المثير الرئيسي وسلف GABA · GAD بينزع منه الكربوكسيل'),
    # ---- منبّهات الجهاز العصبي ----
    'pentylenetetrazole': ('Pentylenetetrazole', 'بنتيلين تترازول', 'أنالبتيك ومشنّج · معدّل سالب على موقع ألوستيري من GABAA'),
    'picrotoxinin': ('Picrotoxinin', 'بيكروتوكسينين', 'أنالبتيك · بيتداخل مع ناقلية الكلوريد بقناة GABAA'),
    'modafinil': ('Modafinil', 'مودافينيل', 'منبّه α1-نورإبينفريني لانمطي · للنعاس النهاري بالنوم القهري'),
    'doxapram': ('Doxapram', 'دوكسابرام', 'أنالبتيك · بيحفّز التنفس عبر مستقبلات الكيمياء السباتية المحيطية، بالـ COPD وانقطاع النفس'),
    'caffeine': ('Caffeine', 'كافيين', 'ميثيل زانثين · مثبّط PDE ومضاد أدينوزين، ناتجه 1-methyluric acid فمش مضاد استطباب بالنقرس'),
    'theophylline': ('Theophylline', 'ثيوفيلين', 'ميثيل زانثين · ناتجه 1,3-dimethyluric acid، مثبّط PDE غير انتقائي'),
    'theobromine': ('Theobromine', 'ثيوبرومين', 'ميثيل زانثين طبيعي'),
    'amphetamine': ('Amphetamine', 'أمفيتامين', '(±)-1-phenyl-2-aminopropane · بيحرّر NE، والراسيمي تأثيره القلبي أعلى'),
    'dextroamphetamine': ('Dextroamphetamine', 'ديكستروأمفيتامين', 'الأيزومر (S) · أقوى بـ 10 مرات بالتنبيه، بينزع ألكيل لـ phenylacetone'),
    'methamphetamine': ('Methamphetamine', 'ميثامفيتامين', 'نظير N-methyl · تأثيره المركزي أوضح والمحيطي أقل، إساءة استخدام عالية'),
    'phentermine': ('Phentermine', 'فينترمين', 'α,α-dimethylphenethylamine · مثبّط شهية، وراتنج التبادل الأيوني بطيء التحرّر'),
    'benzphetamine': ('Benzphetamine', 'بنزفيتامين', 'N-benzyl methamphetamine · التعويض الكبير بيقلّل التنبيه ويحتفظ بتثبيط الشهية'),
    'diethylpropion': ('Diethylpropion', 'ديإيثيل بروبيون', 'تعويضان N-alkyl كبيران · تأثيرات سمبثاوية وقلبية ومنبّهة أقل من الأمفيتامين'),
    'fenfluramine': ('Fenfluramine', 'فنفلورامين', 'مثبّط شهية فريد · بيعطي تهدئة بدل الإثارة بتوسّط سيروتونيني'),
    'tranylcypromine': ('Tranylcypromine', 'ترانيل سيبرومين', 'مثبّط MAO غير عكوس · نظير الأمفيتامين، تأثير منبّه مركزي فوري'),
    'phenelzine': ('Phenelzine', 'فينيلزين', 'مثبّط MAO من مشتقات الهيدرازين'),
    'imipramine': ('Imipramine', 'إيميبرامين', 'TCA ثنائي الميثيل أميني · مهدّئ ومضاد كولين، تعطيله بهدركة الموضع 2'),
    'desipramine': ('Desipramine', 'ديزيبرامين', 'الناتج أحادي الميثيل من imipramine · حاصر NET انتقائي ومنبّه'),
    'clomipramine': ('Clomipramine', 'كلوميبرامين', 'TCA بكلور · تعطيله بالموضع البنزيلي 10، بينستعمل بالوسواس القهري'),
    'amitriptyline': ('Amitriptyline', 'أميتريبتيلين', 'TCA · من أكثرها مضادة للكولين ومهدّئة لأنه بيفتقر لنيتروجين الحلقة'),
    'nortriptyline': ('Nortriptyline', 'نورتريبتيلين', 'الناتج أحادي الميثيل من amitriptyline'),
    'fluoxetine': ('Fluoxetine', 'فلوكسيتين', 'SSRI · الأيزومر S أكثر انتقائية، وناتجه منزوع الميثيل بنفس القوة وأكثر انتقائية'),
    'paroxetine': ('Paroxetine', 'باروكسيتين', 'SSRI عالي الانتقائية جداً لـ SERT'),
    'sertraline': ('Sertraline', 'سيرترالين', 'SSRI · الشكل (1S,4S) بيكشف الفارماكوفور، وتعويضات الكلور بتميل لنظام 5-HT'),
    'fluvoxamine': ('Fluvoxamine', 'فلوفوكسامين', 'SSRI · الأيزومر E هو اللي بينطوي للتجمّع الشبيه بـ β-arylamine'),
    'citalopram': ('Citalopram', 'سيتالوبرام', 'SSRI راسيمي وانتقائي جداً لـ SERT'),
    'escitalopram': ('Escitalopram', 'إسيتالوبرام', 'الأيزومر S من citalopram'),
    'nisoxetine': ('Nisoxetine', 'نيزوكسيتين', 'SNERI · تعويض أورثو بدل البارا بيحوّل الانتقائية من SERT لـ NET'),
    'venlafaxine': ('Venlafaxine', 'فينلافاكسين', 'SNRI · الوحيد المستعمل سريرياً كمضاد اكتئاب بهاد الصنف'),
    'mirtazapine': ('Mirtazapine', 'ميرتازابين', 'مضاد α2 · بيحرّر NE، وبيزيد 5-HT بتضاد مستقبلات α2 المغايرة'),
    # ---- مضادات الفيروسات ----
    'amantadine': ('Amantadine', 'أمانتادين', '1-adamantanamine · بيحجب نزع الغلاف والتجميع بإنفلونزا A، وبينستعمل بالباركنسون'),
    'rimantadine': ('Rimantadine', 'ريمانتادين', 'مشتق α-methyl من amantadine · أفعل بـ 4–10 مرات'),
    'idoxuridine': ('Idoxuridine', 'إيدوكسيوريدين', '5-iodo-2′-deoxyuridine · مثبّط DNA polymerase، يفتقر للانتقائية'),
    'cytarabine': ('Cytarabine', 'سيتارابين', 'نظير سيتيديني · مضاد سرطان بالأساس، واستعماله الفيروسي موضعي'),
    'trifluridine': ('Trifluridine', 'تريفلوريدين', 'نيوكليوزيد بيريميديني مفلور · CF3 بدل اليود على الموضع 5'),
    'vidarabine': ('Vidarabine', 'فيدارابين', 'نظير أدينوزيني · مثبّط DNA polymerase'),
    'adefovir': ('Adefovir', 'أديفوفير', 'الشكل الفعّال · بيتفسفر بـ adenylate kinase ليثبّط DNA polymerase الخاص بـ HBV'),
    'adefovir-dipivoxil': ('Adefovir dipivoxil', 'أديفوفير ديبيفوكسيل', 'طليعة دوا فموية لالتهاب الكبد B المزمن · الإستيرازات بتحرّر adefovir، والتوافر ~60%'),
    'acyclovir': ('Acyclovir', 'أسيكلوفير', 'نيوكليوزيد لاحلقي · أفعل ضد HSV-1، والخلايا غير المصابة ما بتتأثر'),
    'valacyclovir': ('Valacyclovir', 'فالاسيكلوفير', 'إستر L-valyl من acyclovir · طليعة دوا بترفع التوافر الحيوي، للهربس النطاقي'),
    'ganciclovir': ('Ganciclovir', 'غانسيكلوفير', 'نظير acyclovir بمجموعة hydroxymethyl إضافية · فعّال ضد CMV بس بيكبت نقي العظم'),
    'zidovudine': ('Zidovudine (AZT)', 'زيدوفودين', 'نظير thymidine · مثبّط RT، وسمّياته فقر الدم وقلة المحبّبات'),
    'didanosine': ('Didanosine (ddI)', 'ديدانوزين', 'نظير بيوريني · أضعف من AZT بـ 10–100 مرة، وسمّيته اعتلال أعصاب والتهاب بنكرياس'),
    'zalcitabine': ('Zalcitabine', 'زالسيتابين', 'نظير السيتوزين · بيثبّط DNA الميتوكوندري، والتهاب بنكرياس محتمل'),
    'stavudine': ('Stavudine', 'ستافودين', 'نيوكليوزيد بيريميديني غير مشبع · مستقر بالحموضة، واعتلال أعصاب محيطية محدّد للجرعة'),
    'lamivudine': ('Lamivudine', 'لاميفودين', 'نظير السيتوزين مع كبريت بالحلقة · مثبّط RT'),
    'nevirapine': ('Nevirapine', 'نيفيرابين', 'NNRTI · امتصاص فموي أكتر من 90%، وأقل من 3% بينطرح بدون تغيير'),
    'etravirine': ('Etravirine', 'إيترافيرين', 'NNRTI من الجيل الجديد · للمرضى اللي عندهم مقاومة لـ NNRTI وغيره'),
    'delavirdine': ('Delavirdine', 'ديلافيردين', 'NNRTI · تثبيط غير تنافسي بموقع ألوستيري'),
    'efavirenz': ('Efavirenz', 'إيفافيرينز', 'NNRTI · بيثبّط RT الخاص بـ HIV-1 انتقائياً'),
    'saquinavir': ('Saquinavir', 'ساكينافير', 'مثبّط بروتياز · امتصاصه ضعيف وبيزيد مع وجبة دسمة، ارتباطه ~98% · النموذج 3D محسوب بـ RDKit من رسمة PubChem لأن PubChem ما عنده conformer جاهز إله'),
    'indinavir': ('Indinavir', 'إندينافير', 'مثبّط بروتياز · بيتأيّض بـ CYP3A4، وبيسبّب عُسر شحميات'),
    'ritonavir': ('Ritonavir', 'ريتونافير', 'مثبّط بروتياز ومثبّط CYP3A4 قوي · النموذج 3D محسوب بـ RDKit من رسمة PubChem لأن PubChem ما عنده conformer جاهز إله'),
    'amprenavir': ('Amprenavir', 'أمبرينافير', 'مثبّط بروتياز'),
    'nelfinavir': ('Nelfinavir', 'نلفينافير', 'مثبّط بروتياز'),
    # ---- مضادات الأورام ----
    'mechlorethamine': ('Mechlorethamine', 'ميكلوريثامين', 'خردل نيتروجين ثنائي الألكلة · كاتيون aziridinium شديد الفعالية، حقن مباشر بالورم، ترياقه ثيوسلفات الصوديوم'),
    'chlorambucil': ('Chlorambucil', 'كلورامبيوسيل', 'خردل نيتروجين فموي (75%) · حلقة فينيل بتقلّل الفعالية، بيتأيّض لـ phenylacetic mustard'),
    'melphalan': ('Melphalan', 'ميلفالان', 'خردل نيتروجين · فينيل ألانين، للميلوما المتعدّدة، امتصاصه الفموي ضعيف'),
    'cyclophosphamide': ('Cyclophosphamide', 'سيكلوفوسفاميد', 'بينتشّط بـ CYP2B6 وCYP3A4/5 · بيعطي acrolein المسبّب لسمّية المثانة'),
    'ifosfamide': ('Ifosfamide', 'إيفوسفاميد', 'نظير cyclophosphamide · نفس التنشيط وسمّية المثانة'),
    'mesna': ('Mesna', 'ميسنا', 'سلفهيدريل + حمض سلفونيك · بيتركّز بالبول وبيبطّل acrolein بالإضافة المترافقة'),
    'acrolein': ('Acrolein', 'أكرولين', 'الناتج المحبّ للإلكترون من cyclophosphamide · المسؤول عن التهاب المثانة النزفي'),
    'thiotepa': ('Thiotepa', 'ثيوتيبا', 'thiophosphoramide · أكثر استقراراً من TEPA، بينزع منه الكبريت بـ CYP2B1/2C11'),
    'busulfan': ('Busulfan', 'بوسلفان', 'سلفونيتان على سلسلة 4 كربونات · تشابك داخل الطاق، وتليّف رئوي متأخر'),
    'cisplatin': ('Cisplatin', 'سيسبلاتين', 'Pt(II) · الأماهة بتحبسه داخل الخلية، وسمّيته الكلوية والعصبية محدّدة للجرعة · النموذج 3D محسوب بـ RDKit من رسمة PubChem لأن PubChem ما عنده conformer جاهز إله'),
    'carboplatin': ('Carboplatin', 'كاربوبلاتين', 'مخلّب 1,1-cyclobutane-dicarboxylate بيبطّئ الأماهة 100 مرة · كبت النقي محدّد للجرعة · النموذج 3D محسوب بـ RDKit من رسمة PubChem لأن PubChem ما عنده conformer جاهز إله'),
    'oxaliplatin': ('Oxaliplatin', 'أوكساليبلاتين', 'Pt مع DACH · بيرتبط غير عكوس بالكريات الحمر، وسمّيته العصبية محدّدة للجرعة · النموذج 3D محسوب بـ RDKit من رسمة PubChem لأن PubChem ما عنده conformer جاهز إله'),
    'carmustine': ('Carmustine', 'كارموستين', 'نيتروزويوريا · الكاتيون الكربوني بيؤلكل DNA والـ isocyanate بيكربمل البروتينات، بيعبر الحاجز الدماغي'),
    'lomustine': ('Lomustine', 'لوموستين', 'نيتروزويوريا فموية · بيتأيّض بـ CYP3A4 لنواتج أفعل من الأصل، ولا مقاومة متصالبة'),
    'guanine': ('Guanine', 'غوانين', 'الموضع N-7 منه هو الهدف الرئيسي للعوامل المؤلكلة'),
    'glutathione': ('Glutathione', 'غلوتاثيون', 'ثيول محب للنواة · بيبطّل المؤلكلات، وزيادته من آليات المقاومة'),
}


def main():
    names = json.load(open(os.path.join(MOL, 'names.json'), encoding='utf-8'))
    meta, missing, out = {}, [], []
    for e in names:
        i = e['id']
        if i not in T:
            missing.append(i)
            continue
        en, ar, cls = T[i]
        e['en'], e['ar'], e['cls'] = en, ar, cls
        out.append(e)
        if 'cid' in e:
            meta[str(e['cid'])] = {'id': i, 'en': en, 'ar': ar, 'fam': e.get('fam', 'other'), 'cls': cls}
    json.dump(out, open(os.path.join(MOL, 'names.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(meta, open(os.path.join(MOL, 'meta.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'{len(out)} molecules, {len(meta)} with a CID -> meta.json')
    if missing:
        print('NO TABLE ENTRY (add to T above):', missing, file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    main()
