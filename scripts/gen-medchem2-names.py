#!/usr/bin/env python3
"""Build apps/web/molecules/medchem2/names.json and PUBCHEM.md from the chapter lists in medchem2-notes.js (2026-12-02).

The table M below is the only place the molecule names, families and one-line descriptions live; the chapter each molecule
belongs to and its priority come from medchem2-notes.js (mols) and medchem2-past.js (mol / pic). Re-run after changing either:

    python3 -I scripts/gen-medchem2-names.py

Then scripts/fetch-medchem2.py turns names.json into the CIDs, the SDF files and meta.json."""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HERE, '..', 'apps', 'web')
CH = os.path.join(WEB, 'public', 'challenge')

# id: (English name for the PubChem lookup, Arabic, family, one-line description)
M = {
    # ---------------- الأدوية الأدرينالية ----------------
    'norepinephrine': ('Norepinephrine', 'نورإبينفرين', 'cat', 'كاتيكولامين · الناقل الأدريناليّ الأساسي، catechol + ethylamine، والشكل (R) هو الفعّال'),
    'epinephrine': ('Epinephrine', 'إبينفرين', 'cat', 'كاتيكولامين · أمين ثانوي و3 مجموعات OH، pKa 9.9 و8.7، غير فعّال فموياً'),
    'dopamine': ('Dopamine', 'دوبامين', 'cat', 'كاتيكولامين · ما فيه β-OH ففعاليته على المستقبل الأدرينالي أقل بكثير'),
    'isoproterenol': ('Isoproterenol', 'إيزوبروتيرينول', 'cat', 'منبّه β غير انتقائي (β2/β1 = 1) · النموذج الأصلي، بيتكسر بـ COMT'),
    'dobutamine': ('Dobutamine', 'دوبوتامين', 'cat', 'تشبيه DA بمجموعة ضخمة على النيتروجين · مقوٍّ للانقباض وريدياً، عمر النصف دقيقتان'),
    'phenylephrine': ('Phenylephrine', 'فينيل إفرين', 'aag', 'منبّه α1 انتقائي · زي E بس بدون p-OH، فعّال فموياً ومش ركيزة لـ COMT'),
    'metaraminol': ('Metaraminol', 'ميتارامينول', 'aag', 'phenylethanolamine · منبّه α1 انتقائي مضيّق أوعية'),
    'methoxamine': ('Methoxamine', 'ميثوكسامين', 'aag', 'phenylethanolamine · منبّه α1 انتقائي مضيّق أوعية'),
    'xylometazoline': ('Xylometazoline', 'زايلوميتازولين', 'aag', '2-arylimidazoline · مزيل احتقان أنفي، متأيّن فوصوله للدماغ محدود'),
    'oxymetazoline': ('Oxymetazoline', 'أوكسي ميتازولين', 'aag', '2-arylimidazoline · فينول + t-butyl، مزيل احتقان أنفي وعيني'),
    'tetrahydrozoline': ('Tetrahydrozoline', 'تتراهيدروزولين', 'aag', '2-arylimidazoline · مزيل احتقان عيني'),
    'naphazoline': ('Naphazoline', 'نافازولين', 'aag', '2-arylimidazoline · حلقة naphthalene، مزيل احتقان'),
    'clonidine': ('Clonidine', 'كلونيدين', 'aag', '2-aminoimidazoline · كلور بوضع ortho وجسر NH، انتقائي لـ α2 المركزي، خافض ضغط'),
    'apraclonidine': ('Apraclonidine', 'أبراكلونيدين', 'aag', 'تشبيه clonidine · للتحكم بضغط العين وقت جراحة الليزر'),
    'methyldopa': ('Methyldopa', 'ميثيل دوبا', 'aag', 'زي L-DOPA مع α-methyl · بيشتغل مركزياً زي clonidine'),
    'metaproterenol': ('Metaproterenol', 'ميتابروتيرينول', 'bag', "resorcinol (3',5'-diOH) · منبّه β2، مقاوم لـ COMT وMAO"),
    'terbutaline': ('Terbutaline', 'تيربوتالين', 'bag', "resorcinol (3',5'-diOH) · منبّه β2 فعّال فموياً"),
    'fenoterol': ('Fenoterol', 'فينوتيرول', 'bag', 'resorcinol · 4 متصاوغات، وبينستخدم راسيمي (R,R)+(S,S)'),
    'albuterol': ('Albuterol', 'ألبوتيرول (سالبوتامول)', 'bag', 'الـ meta-OH صار hydroxymethyl · منبّه β2 انتقائي، اقتران sulfate، مدته 3–6 ساعات'),
    'pirbuterol': ('Pirbuterol', 'بيربوتيرول', 'bag', 'زي albuterol بحلقة pyridine · منبّه β2 انتقائي فعّال فموياً'),
    'salmeterol': ('Salmeterol', 'سالميتيرول', 'bag', 'N-phenylbutoxyhexyl + حلقة salicyl · طويل المفعول 12 ساعة ودهنيّ جداً'),
    'formoterol': ('Formoterol', 'فورموتيرول', 'bag', "3'-formylamino · مركزان كايراليان، راسيمي (R,R)+(S,S)، 12 ساعة"),
    'ritodrine': ('Ritodrine', 'ريتودرين', 'bag', 'منبّه β2 انتقائي · انطوّر كمرخٍّ للرحم لإيقاف الولادة المبكرة'),
    'amphetamine': ('Amphetamine', 'أمفيتامين', 'ind', 'النموذج الأصلي للمنبّه غير المباشر · تأثيره الأساسي مركزي'),
    'hydroxyamphetamine': ('Hydroxyamphetamine', 'هيدروكسي أمفيتامين', 'ind', 'amphetamine + p-OH · موسّع حدقة بدون تنبيه مركزي يُذكر'),
    'pseudoephedrine': ('Pseudoephedrine', 'سودوإفدرين', 'ind', 'الـ (S,S) diastereoisomer للـ ephedrine · غير مباشر تقريباً بالكامل'),
    'ephedrine': ('Ephedrine', 'إفدرين', 'ind', '(1R,2S) · آلية مختلطة، ما بيتكسر بـ MAO ولا COMT، بيعبر الحاجز الدماغي'),
    'tolazoline': ('Tolazoline', 'تولازولين', 'ablk', 'imidazoline حاصر تنافسي · ما فيه التعويضات الدهنية المطلوبة للتنبيه'),
    'phentolamine': ('Phentolamine', 'فينتولامين', 'ablk', 'imidazoline حاصر α غير انتقائي · لنوبات ضغط الـ pheochromocytoma'),
    'dibenamine': ('Dibenamine', 'ديبين أمين', 'ablk', 'β-haloalkylamine · النموذج الأصلي للحاصر غير العكوس (ألكلة المستقبل)'),
    'phenoxybenzamine': ('Phenoxybenzamine', 'فينوكسي بنزامين', 'ablk', 'β-haloalkylamine · الحاصر غير العكوس المستخدم اليوم للـ pheochromocytoma'),
    'prazosin': ('Prazosin', 'برازوسين', 'ablk', 'quinazoline + piperazine + acyl · حاصر α1 انتقائي، ظاهرة الجرعة الأولى'),
    'terazosin': ('Terazosin', 'تيرازوسين', 'ablk', 'quinazoline α1-blocker · للضغط وتضخم البروستات'),
    'doxazosin': ('Doxazosin', 'دوكسازوسين', 'ablk', 'quinazoline α1-blocker · للضغط وتضخم البروستات'),
    'alfuzosin': ('Alfuzosin', 'ألفوزوسين', 'ablk', 'حلقة piperazine مفتوحة · حاصر α1A انتقائي للمسالك'),
    'tamsulosin': ('Tamsulosin', 'تامسولوسين', 'ablk', 'benzenesulfonamide **غير** quinazoline · أول حاصر α1A، تأثيره على الضغط قليل'),
    'mirtazapine': ('Mirtazapine', 'ميرتازابين', 'ablk', 'رباعي الحلقات · حاصر α2 انتقائي، وحاصر 5-HT2 و5-HT3 وH1'),
    'dichloroisoproterenol': ('Dichloroisoproterenol', 'ثنائي كلورو إيزوبروتيرينول', 'bblk', "DCI · أول حاصر β: الـ 3',4'-diOH انستبدلت بكلورَين، بس منبّه جزئي"),
    'pronethalol': ('Pronethalol', 'برونيثالول', 'bblk', 'حلقة naphthalene · انسحب لأنه سبّب أوراماً بالغدة الزعترية بالفئران'),
    'propranolol': ('Propranolol', 'بروبرانولول', 'bblk', 'aryloxypropanolamine · حاصر β1/β2 بألفة متساوية، المعيار لكل الحاصرات'),
    'nadolol': ('Nadolol', 'نادولول', 'bblk', 'حاصر β غير انتقائي · للضغط وتدبير الذبحة طويل الأمد'),
    'timolol': ('Timolol', 'تيمولول', 'bblk', 'حاصر β غير انتقائي · للشقيقة وبعد الاحتشاء وموضعياً للزَرَق'),
    'sotalol': ('Sotalol', 'سوتالول', 'bblk', 'حاصر β غير انتقائي · مضاد اضطراب نظم، والوحيد phenylethylamine مش aryloxypropanolamine'),
    'practolol': ('Practolol', 'براكتولول', 'bblk', 'النموذج الأصلي للحاصر β1 الانتقائي · بطل يُستخدم لآثاره السامّة'),
    'acebutolol': ('Acebutolol', 'أسيبوتولول', 'bblk', 'حاصر β1 انتقائي (جيل ثاني) · للضغط'),
    'atenolol': ('Atenolol', 'أتينولول', 'bblk', 'حاصر β1 انتقائي · تعويض para كبير بدون تعويضات meta'),
    'betaxolol': ('Betaxolol', 'بيتاكسولول', 'bblk', 'حاصر β1 انتقائي · للضغط وللزَرَق'),
    'bisoprolol': ('Bisoprolol', 'بيزوبرولول', 'bblk', 'حاصر β1 انتقائي · للضغط'),
    'esmolol': ('Esmolol', 'إزمولول', 'bblk', 'حاصر β1 انتقائي · بداية سريعة ومدة قصيرة جداً، للجراحة والطوارئ'),
    'labetalol': ('Labetalol', 'لابيتالول', 'bblk', 'phenylethylamine · حاصر α1 وβ1 وβ2، 4 متصاوغات، (1R,1′R) هو حاصر β'),
    'carvedilol': ('Carvedilol', 'كارفيديلول', 'bblk', 'جيل ثالث · (S) لحاله حاصر β، والاثنان حاصران لـ α1'),

    # ---------------- الأدوية الكولينية ----------------
    'acetylcholine': ('Acetylcholine', 'أستيل كولين', 'cag', 'الناقل الكوليني · قاعدة الذرات الخمس C-C-O-C-C-N، بيتحلل بسرعة بالإستريز'),
    'choline': ('Choline', 'كولين', 'cag', 'الركيزة المحدِّدة لتصنيع ACh · بينلتقط بنظام عالي الألفة'),
    'methacholine': ('Methacholine', 'ميثاكولين', 'cag', 'acetyl-β-methylcholine · درع فراغي، أثبت 3 مرات من ACh، (S)/(R) = 240:1'),
    'carbachol': ('Carbachol', 'كارباكول', 'cag', 'choline chloride carbamate · تثبيت إلكتروني، إستر carbamyl بيتحلل أبطأ بكثير'),
    'bethanechol': ('Bethanechol', 'بيثانيكول', 'cag', 'carbamyl β-methylcholine · درع فراغي + تثبيت إلكتروني، لاحتباس البول'),
    'pilocarpine': ('Pilocarpine', 'بيلوكاربين', 'cag', 'منبّه غير انتقائي · للزَرَق عبر قناة Schlemm، واستثناء من قاعدة الـ trimethylammonium'),
    'muscarine': ('Muscarine', 'مسكارين', 'cag', 'القلويد اللي سمّيت عليه مستقبلات M'),
    'nicotine': ('Nicotine', 'نيكوتين', 'cag', 'القلويد اللي سمّيت عليه مستقبلات N · واستثناء من قاعدة الـ trimethylammonium'),
    'arecoline': ('Arecoline', 'أريكولين', 'cag', 'قلويد محاكٍ للكولين'),
    'physostigmine': ('Physostigmine', 'فيزوستيغمين', 'ache', 'carbamate · trimethylamine بوضع para لـ methylcarbamate، مثبط عكوس، ترياق تسمم atropine'),
    'neostigmine': ('Neostigmine', 'نيوستيغمين', 'ache', 'dimethylcarbamate وtrimethylamine بوضع meta · لـ MG وكترياق لحاصرات العصب العضلي'),
    'pyridostigmine': ('Pyridostigmine', 'بيريدوستيغمين', 'ache', 'dimethylcarbamate على pyridinium · خُمس سمّية neostigmine، الأفضل فموياً لـ MG'),
    'edrophonium': ('Edrophonium', 'إدروفونيوم', 'ache', 'فينول بأمونيوم رباعي · ما بيعمل carbamylation، مضاد نوعي للـ curare'),
    'rivastigmine': ('Rivastigmine', 'ريفاستيغمين', 'ache', 'carbamate شبه-غير-عكوس وغير تنافسي · للزهايمر وخَرَف باركنسون'),
    'parathion': ('Parathion', 'باراثيون', 'ache', 'فوسفور عضوي · مثبط ضعيف بيتحوّل بالكبد لـ paraoxon الأقوى'),
    'paraoxon': ('Paraoxon', 'باراأوكسون', 'ache', 'الناتج الفعّال للـ parathion · مثبط قوي للكولينستريز'),
    'malathion': ('Malathion', 'مالاثيون', 'ache', 'مبيد فوسفور عضوي قليل السمّية · بيسمّم بس بابتلاع جرعات كبيرة'),
    'echothiophate': ('Echothiophate', 'إيكوثيوفات', 'ache', 'فوسفور عضوي · مثبط غير عكوس'),
    'isoflurophate': ('Isoflurophate', 'إيزوفلوروفوسفات', 'ache', 'فوسفور عضوي · مثبط غير عكوس'),
    'pralidoxime': ('Pralidoxime', 'برالي دوكسيم', 'ache', '2-PAM · oxime بتعيد تنشيط الإنزيم المفسفر، نيتروجين رباعي فما بتعبر الحاجز الدماغي'),
    'atropine': ('Atropine', 'أتروبين', 'anti', 'إستر tropine لحمض tropic الراسيمي · حاصر M على كل الأنواع، ترياق الفوسفور العضوي'),
    'hyoscyamine': ('Hyoscyamine', 'هيوسيامين', 'anti', 'الشكل اليساري (levo) من راسيمي الـ atropine · بيترسمن بسهولة لـ atropine'),
    'scopolamine': ('Scopolamine', 'سكوبولامين', 'anti', 'hyoscine · مثبّط مركزي (عكس atropine)، بيمنع دوار الحركة'),
    'homatropine': ('Homatropine', 'هوماتروبين', 'anti', 'موسّع حدقة موضعي · أضعف وأقل سمّية ومدته أقصر من atropine'),
    'ipratropium': ('Ipratropium', 'إبراتروبيوم', 'anti', 'أمونيوم رباعي من atropine · بالاستنشاق، بدايته بطيئة فما بينستخدم لحاله للنوبة الحادة'),
    'tropine': ('Tropine', 'تروبين', 'anti', '3-hydroxytropane · الـ OH الـ trans لجسر النيتروجين = α والـ cis = β'),
    'tropic-acid': ('Tropic acid', 'حمض التروبيك', 'anti', '3-hydroxy-2-phenylpropanoic acid · نوعي جداً للفعالية المضادة للكولين'),
    'cocaine': ('Cocaine', 'كوكايين', 'anti', 'قلويد باذنجانيات · إستر tropane، مخدّر موضعي'),
    'ecgonine': ('Ecgonine', 'إكغونين', 'anti', 'أمينو كحول من مجموعة الـ tropane'),
    'clidinium': ('Clidinium bromide', 'كليدينيوم', 'anti', 'إستر أمينو كحول · بينباع مع chlordiazepoxide (Librax) للشكاوى الهضمية'),
    'cyclopentolate': ('Cyclopentolate', 'سيكلوبنتولات', 'anti', 'إستر أمينو كحول · شلل مطابقة وتوسيع حدقة سريع موضعياً'),
    'benztropine': ('Benztropine', 'بنزتروبين', 'anti', 'إيثر أمينو كحول · مضاد باركنسون، وإله فعالية مضادة للهستامين ومخدّرة موضعياً'),
    'orphenadrine': ('Orphenadrine', 'أورفينادرين', 'anti', 'قريب من diphenhydramine · فعالية مضادة للهستامين أقل ومضادة للكولين أعلى بكثير'),
    'biperiden': ('Biperiden', 'بيبريدين', 'anti', 'أمينو كحول · فعالية حالّة للنيكوتين، مضاد باركنسون، ممنوع بالصرع'),
    'tridihexethyl': ('Tridihexethyl chloride', 'تراي ديهيكسيثيل', 'anti', 'أمينو كحول مرَبْعَن · مضاد تشنّج ومضاد إفراز، ما بينستخدم لباركنسون'),
    'trihexyphenidyl': ('Trihexyphenidyl', 'تراي هيكسي فينيديل', 'anti', 'أمينو كحول · مضاد باركنسون'),
    'isopropamide': ('Isopropamide iodide', 'إيزوبروباميد', 'anti', 'الأمينو أميد الوحيد المستخدم · مدة تأثير لحد 12 ساعة'),
    'papaverine': ('Papaverine', 'بابافيرين', 'anti', 'قلويد أفيون · مرخٍّ مباشر غير نوعي للعضلات الملساء («مضاد غير نوعي»)'),
    'tubocurarine': ('Tubocurarine', 'توبوكورارين', 'anti', 'بيحصر ACh على العضلات الهيكلية (مستقبلات N1)'),
    'hexamethonium': ('Hexamethonium', 'هيكساميثونيوم', 'anti', 'بيحصر النقل بمستقبلات N2 بالعقد الذاتية'),
    'succinylcholine': ('Succinylcholine', 'سكسينيل كولين', 'anti', 'حاصر عصبي عضلي مزيل للاستقطاب · atropine بيحمي من بطء القلب اللي بيسبّبه'),
    'decamethonium': ('Decamethonium', 'ديكاميثونيوم', 'anti', 'حاصر مزيل للاستقطاب · edrophonium ما بيفيد بإنهاء تأثيره'),

    # ---------------- الهستامين ومضادات الهستامين ----------------
    'histamine': ('Histamine', 'هستامين', 'h1', '4-(2-aminoethyl)imidazole · 96.6% أحادي الكاتيون عند pH 7.4، وtrans-rotamer لـ H1/H2'),
    'histidine': ('L-Histidine', 'هيستيدين', 'h1', 'الحمض الأميني اللي بينتصنّع منه الهستامين بـ HDC أو L-AADC'),
    'phenbenzamine': ('Phenbenzamine', 'فينبنزامين', 'h1', 'ethylenediamine · أول عضو مفيد سريرياً بالصنف (النموذج)'),
    'tripelennamine': ('Tripelennamine', 'تراي بيلين أمين', 'h1', 'الـ phenyl بالـ phenbenzamine صار 2-pyridyl · حاصر أفعل بكثير'),
    'pyrilamine': ('Pyrilamine', 'بيريلامين', 'h1', 'ethylenediamine · تعويض p-methoxy بيزيد الفعالية'),
    'chloropyramine': ('Chloropyramine', 'كلوروبيرامين', 'h1', 'ethylenediamine · تعويض p-chloro'),
    'thonzylamine': ('Thonzylamine', 'ثونزيل أمين', 'h1', 'الـ 2-pyridyl صار pyrimidinyl مع p-methoxy'),
    'diphenhydramine': ('Diphenhydramine', 'ديفينهيدرامين', 'h1', 'aminoalkyl ether (ethanolamine) · النموذج، وإله فعالية مضادة للكولين'),
    'doxylamine': ('Doxylamine', 'دوكسيل أمين', 'h1', 'ethanolamine بـ 2-pyridyl · فعالية فموية أعلى من diphenhydramine'),
    'carbinoxamine': ('Carbinoxamine', 'كاربينوكسامين', 'h1', 'ethanolamine بـ 2-pyridyl · كايرالي، والمتصاوغ (S) ألفته أعلى'),
    'clemastine': ('Clemastine', 'كليماستين', 'h1', 'ethanolamine · النيتروجين جزء من حلقة، و3 كربونات بين O وN'),
    'diphenylpyraline': ('Diphenylpyraline', 'ديفينيل بيرالين', 'h1', 'ethanolamine · النيتروجين جزء من حلقة piperidine'),
    'pheniramine': ('Pheniramine', 'فينيرامين', 'h1', 'propylamine · phenyl + 2-pyridyl + dimethylamino، والمعوّض para = H'),
    'chlorpheniramine': ('Chlorpheniramine', 'كلورفينيرامين', 'h1', 'pheniramine بـ p-Cl · أقوى 20–25 مرة ومدته أطول'),
    'brompheniramine': ('Brompheniramine', 'بروم فينيرامين', 'h1', 'pheniramine بـ p-Br · أقوى 20–25 مرة ومدته أطول'),
    'cyclizine': ('Cyclizine', 'سيكليزين', 'h1', 'piperazine · 1-(diphenylmethyl)-4-methylpiperazine، بداية بطيئة ومدة طويلة'),
    'meclizine': ('Meclizine', 'ميكليزين', 'h1', 'piperazine · p-Cl + m-methylbenzyl على النيتروجين التاني'),
    'buclizine': ('Buclizine', 'بوكليزين', 'h1', 'piperazine · p-Cl + p-tert-butylbenzyl'),
    'hydroxyzine': ('Hydroxyzine', 'هيدروكسيزين', 'h1', 'piperazine جيل أول · cetirizine وlevocetirizine نواتج أكسدته'),
    'cetirizine': ('Cetirizine', 'سيتيريزين', 'h1', 'جيل ثاني · ناتج أكسدة hydroxyzine، إشغال H1 المركزي ~30%'),
    'levocetirizine': ('Levocetirizine', 'ليفوسيتيريزين', 'h1', 'جيل ثاني · المتصاوغ الفعّال من cetirizine'),
    'promethazine': ('Promethazine', 'بروميثازين', 'h1', 'phenothiazine (النموذج) · سلسلة متفرّعة وحلقة غير معوّضة، مهدّئ ومضاد قيء قوي'),
    'cyproheptadine': ('Cyproheptadine', 'سيبروهيبتادين', 'h1', 'dibenzocycloheptene · الكبريت انستبدل بـ vinyl والنيتروجين بكربون'),
    'azatadine': ('Azatadine', 'أزاتادين', 'h1', 'نظير aza (pyridyl) للـ cyproheptadine مع اختزال الرابطة 10,11'),
    'astemizole': ('Astemizole', 'أستيميزول', 'h1', 'جيل ثاني مبكّر · غير مهدّئ بس بسمّية قلبية خطيرة فانسحب'),
    'terfenadine': ('Terfenadine', 'تيرفينادين', 'h1', 'جيل ثاني مبكّر · انسحب لسمّيته القلبية، وfexofenadine ناتجه الأيضي'),
    'fexofenadine': ('Fexofenadine', 'فيكسوفينادين', 'h1', 'ناتج أكسدي للـ terfenadine · إشغال H1 المركزي 0%'),
    'loratadine': ('Loratadine', 'لوراتادين', 'h1', 'جيل ثاني · desloratadine ناتجه الأيضي (أكسدة-حلمهة)'),
    'desloratadine': ('Desloratadine', 'ديسلوراتادين', 'h1', 'descarboethoxy loratadine · ناتج أكسدة-حلمهة فعّال'),
    'cimetidine': ('Cimetidine', 'سيميتيدين', 'h2', 'أول مضاد H2 (تصميم عقلاني من الهستامين) · imidazole، قصير المفعول ومثبط CYP ومضاد أندروجين'),
    'ranitidine': ('Ranitidine', 'رانيتيدين', 'h2', 'aminoalkyl **furan** · أقوى من cimetidine وأضعف من famotidine'),
    'famotidine': ('Famotidine', 'فاموتيدين', 'h2', '**thiazole** bioisostere للـ cimetidine مع guanidine · الأقوى بالصنف'),
    'nizatidine': ('Nizatidine', 'نيزاتيدين', 'h2', 'مشتق **thiazole** للـ ranitidine'),
    'omeprazole': ('Omeprazole', 'أوميبرازول', 'h2', 'PPI · benzimidazole 5-OMe + pyridine 3,5-dimethyl-4-OMe، ناتجه 5-hydroxymethyl'),
    'esomeprazole': ('Esomeprazole', 'إيزوميبرازول', 'h2', 'الأيزومر (S) للـ omeprazole · ناتجه الرئيسي الـ sulfone'),
    'lansoprazole': ('Lansoprazole', 'لانسوبرازول', 'h2', 'PPI · OCH₂CF₃ على الـ pyridine، وما فيه OMe على الـ benzimidazole'),
    'pantoprazole': ('Pantoprazole', 'بانتوبرازول', 'h2', 'PPI · OCHF₂ على الـ benzimidazole'),
    'rabeprazole': ('Rabeprazole', 'رابيبرازول', 'h2', 'PPI · سلسلة OCH₂CH₂CH₂OCH₃ على الـ pyridine'),

    # ---------------- المسكّنات الأفيونية ----------------
    'morphine': ('Morphine', 'مورفين', 'opi', '4,5-epoxymorphinan · 5 حلقات و5 مراكز كايرالية، شكل "T"، النموذج لمستقبل µ'),
    'codeine': ('Codeine', 'كودايين', 'opi', '3-methyl ether للمورفين · ألفته 0.1% منه، طليعة دواء بـ O-demethylation'),
    'heroin': ('Heroin', 'هيروين', 'opi', '3,6-diacetylmorphine · بيعبر الحاجز أسرع، و6-acetylmorphine أقوى من المورفين 2–3 مرات'),
    'hydromorphone': ('Hydromorphone', 'هيدرومورفون', 'opi', 'أكسدة الـ 6-OH + اختزال 7,8 · أقوى من المورفين بـ 5 مرات'),
    'hydrocodone': ('Hydrocodone', 'هيدروكودون', 'opi', 'نسخة 3-methoxy من hydromorphone · أضعف منه 4–5 مرات، نفاذ دماغي أحسن'),
    'oxycodone': ('Oxycodone', 'أوكسي كودون', 'opi', 'نسخة 14β-OH من hydrocodone · أقوى منه 1.5 مرة فموياً'),
    'oxymorphone': ('Oxymorphone', 'أوكسي مورفون', 'opi', 'نسخة 14β-OH من hydromorphone · توافره الفموي 10% بس حقنه أقوى'),
    'normorphine': ('Normorphine', 'نورمورفين', 'opi', 'المورفين بدون N-methyl · وسيط تصنيع نظائر الـ N-alkyl'),
    'levorphanol': ('Levorphanol', 'ليفورفانول', 'opi', 'morphinan (بدون الحلقة D) · أقوى من المورفين 7.5 مرة فموياً'),
    'dextromethorphan': ('Dextromethorphan', 'ديكستروميثورفان', 'opi', 'الشكل اليميني للـ levorphanol مع 3-OMe · مضاد سعال'),
    'pentazocine': ('Pentazocine', 'بنتازوسين', 'opi', 'benzomorphan الوحيد سريرياً · منبّه كامل على k ومنبّه جزئي على µ'),
    'meperidine': ('Meperidine', 'ميبيريدين', 'opi', '4-phenylpiperidine · قوّته 0.2% على المستقبل بس المحصّلة 10% من المورفين'),
    'normeperidine': ('Normeperidine', 'نورميبيريدين', 'opi', 'ناتج أيضي للـ meperidine · سامّ عصبياً'),
    'fentanyl': ('Fentanyl', 'فنتانيل', 'opi', '4-anilidopiperidine · أقوى من meperidine 500 مرة، بداية سريعة ومدة قصيرة'),
    'sufentanil': ('Sufentanil', 'سوفنتانيل', 'opi', 'fentanyl + CH₂OCH₃ على كربون 4 وحلقة thiophene'),
    'alfentanil': ('Alfentanil', 'ألفنتانيل', 'opi', 'fentanyl + CH₂OCH₃ وحلقة tetrazolone بـ N-ethyl'),
    'remifentanil': ('Remifentanil', 'ريميفنتانيل', 'opi', 'fentanyl + COOCH₃ على كربون 4 وسلسلة إستر على النيتروجين'),
    'methadone': ('Methadone', 'ميثادون', 'opi', 'diphenylheptane · منبّه µ، فعّال فموياً، الفعالية بالمتصاوغ R'),
    'loperamide': ('Loperamide', 'لوبيراميد', 'opi', '4-phenylpiperidine + تركيب شبيه methadone (هجين) · بينضخّ خارج الدماغ بـ P-gp'),
    'diphenoxylate': ('Diphenoxylate', 'ديفينوكسيلات', 'opi', 'قريب من loperamide · للإسهال مع atropine'),
    'tramadol': ('Tramadol', 'ترامادول', 'opi', 'يشبه الكوديين بدون الحلقات B وD وE · منبّه µ ضعيف، والناتج بـ CYP2D6 أقوى 200 مرة'),
    'nalbuphine': ('Nalbuphine', 'نالبوفين', 'opi', 'oxymorphone + cyclobutylmethyl · منبّه على k ومضاد على µ'),
    'butorphanol': ('Butorphanol', 'بوتورفانول', 'opi', 'morphinan + cyclobutylmethyl · منبّه على k ومنبّه جزئي على µ'),
    'naloxone': ('Naloxone', 'نالوكسون', 'opi', 'oxymorphone + allyl · مضاد نقي على كل الأنواع، لعكس التثبيط التنفسي'),
    'naltrexone': ('Naltrexone', 'نالتريكسون', 'opi', 'مضاد نقي فموي · أقوى من naloxone 8 مرات ومفعوله 24 ساعة'),
    'nalmefene': ('Nalmefene', 'نالميفين', 'opi', 'نظير 6-methylene للـ naltrexone · أطول مفعولاً من naloxone'),
    'methylnaltrexone': ('Methylnaltrexone', 'ميثيل نالتريكسون', 'opi', 'naltrexone مرَبْعَن · مضاد محيطي فقط، للإمساك المحدَث بالأفيونيات'),

    # ---------------- مضادات الالتهاب غير الستيرويدية ----------------
    'aspirin': ('Aspirin', 'أسبرين', 'nsaid', 'المثبط **غير العكوس** الوحيد · بيأستل OH الـ serine بـ COX-1 وCOX-2'),
    'salicylic-acid': ('Salicylic acid', 'حمض الساليسيليك', 'nsaid', 'الناتج الأيضي الفعّال للأسبرين · مثبط COX ضعيف جداً'),
    'salsalate': ('Salsalate', 'سالسالات', 'nsaid', 'salicylsalicylic acid · إستر بين جزيئَي حمض ساليسيليك، تهيّج معدي أقل'),
    'diflunisal': ('Diflunisal', 'ديفلونيسال', 'nsaid', '2,4-difluorophenyl على الوضع 5 · أطول مفعولاً وأقوى من الأسبرين'),
    'salicylamide': ('Salicylamide', 'ساليسيل أميد', 'nsaid', 'ortho-hydroxybenzamide · ما بيتأيّض لحمض ساليسيليك فقوّته أقل'),
    'sodium-salicylate': ('Sodium salicylate', 'ساليسيلات الصوديوم', 'nsaid', 'الملح المفضّل لتقليل الانزعاج المعدي'),
    'indomethacin': ('Indomethacin', 'إندوميثاسين', 'nsaid', 'indole acetic acid · 90% مرتبط بالبروتين، عمر النصف 5–10 ساعات'),
    'sulindac': ('Sulindac', 'سولينداك', 'nsaid', 'indene isostere · طليعة دواء، والـ sulfide الناتج الفعّال والـ sulfone غير فعّال'),
    'etodolac': ('Etodolac', 'إيتودولاك', 'nsaid', 'pyranocarboxylic acid · مثبط COX-2 انتقائي بين الجيل الأول'),
    'ibuprofen': ('Ibuprofen', 'إيبوبروفين', 'nsaid', 'aryl propionic (profen) · أقوى من الأسبرين وأضعف من indomethacin'),
    'naproxen': ('Naproxen', 'نابروكسين', 'nsaid', 'naphthalene بـ 6-OMe · مرتبط بشدة بالبروتين فبيزيح أدوية تانية'),
    'ketoprofen': ('Ketoprofen', 'كيتوبروفين', 'nsaid', 'aryl propionic · متوفر بدون وصفة'),
    'oxaprozin': ('Oxaprozin', 'أوكسابروزين', 'nsaid', 'حمض بروبيونيك أريلي (مش 2-aryl) · ما فيه كربون كايرالي، جرعة يومية واحدة'),
    'nabumetone': ('Nabumetone', 'نابوميتون', 'nsaid', 'غير حمضي · فعاليته من تفعيله الحيوي لناتج أيضي حمضي'),
    'mefenamic-acid': ('Mefenamic acid', 'حمض الميفيناميك', 'nsaid', 'N-arylanthranilic (fenamate) · ممنوع بالخلل الكلوي'),
    'meclofenamate': ('Meclofenamate', 'ميكلوفيناميك', 'nsaid', 'fenamate · للرثياني والتنكّسي وعسر الطمث'),
    'diclofenac': ('Diclofenac', 'ديكلوفيناك', 'nsaid', 'fenamate · الأكثر سمّية للكبد (benzoquinone imines زي الأسيتامينوفين)'),
    'piroxicam': ('Piroxicam', 'بيروكسيكام', 'nsaid', 'oxicam · بدون COOH حر، إينول حمضي، عمر النصف 50 ساعة'),
    'meloxicam': ('Meloxicam', 'ميلوكسيكام', 'nsaid', 'oxicam · مثبط COX-2 انتقائي، عمر النصف 15–20 ساعة'),
    'celecoxib': ('Celecoxib', 'سيليكوكسيب', 'nsaid', 'أول coxib (1998) · CYP2C9 فبيتداخل مع warfarin، ولسلائل الـ FAP'),
    'paracetamol': ('Acetaminophen', 'باراسيتامول', 'nsaid', 'مسكّن خافض حرارة بدون فعالية مضادة للالتهاب · يُفترض COX-3 المركزي'),
    'acetylcysteine': ('Acetylcysteine', 'أسيتيل سيستئين', 'nsaid', 'ترياق تسمم الأسيتامينوفين، بينعطى حتى قبل تحديد المستويات'),
}

# CIDs already known from part 1 (apps/web/molecules/meta.json) — do not look these up again
KNOWN = {'aspirin': 2244, 'salicylic-acid': 338, 'celecoxib': 2662, 'paracetamol': 1983}

CHAPTERS = [('adren', 'الأدوية الأدرينالية'), ('chol', 'الأدوية الكولينية'), ('hist', 'الهستامين ومضادات الهستامين'),
            ('opioid', 'المسكّنات الأفيونية'), ('nsaid', 'مضادات الالتهاب غير الستيرويدية')]


def notes_mols():
    src = open(os.path.join(CH, 'medchem2-notes.js'), encoding='utf-8').read()
    out = {}
    for cid, _ in CHAPTERS:
        m = re.search(r"id: '" + cid + r"',.*?mols: \[(.*?)\]", src, re.S)
        out[cid] = re.findall(r"'([^']+)'", m.group(1))
    return out


def past_use():
    src = open(os.path.join(CH, 'medchem2-past.js'), encoding='utf-8').read()
    mols = set(re.findall(r"mol: '([^']+)'", src))
    pics = set(re.findall(r"pic: P\('([^']+)'\)", src))
    return mols, pics


def main():
    per = notes_mols()
    used, pics = past_use()
    seen, entries = set(), []
    missing = []
    for cid, _ in CHAPTERS:
        for mid in per[cid]:
            if mid not in M:
                missing.append(mid); continue
            if mid in seen:
                continue
            seen.add(mid)
            en, ar, fam, cls = M[mid]
            e = {'id': mid, 'en': en, 'ar': ar, 'fam': fam, 'cls': cls, 'ch': cid}
            if mid in KNOWN:
                e['cid'] = KNOWN[mid]
            if mid in pics:
                e['pri'] = 2
            elif mid in used:
                e['pri'] = 1
            else:
                e['pri'] = 0
            entries.append(e)
    extra = [k for k in M if k not in seen]
    if missing or extra:
        print('missing from the table:', missing, file=sys.stderr)
        print('in the table but in no chapter:', extra, file=sys.stderr)
        sys.exit(1)

    out = os.path.join(WEB, 'molecules', 'medchem2')
    os.makedirs(out, exist_ok=True)
    np = os.path.join(out, 'names.json')
    # keep what fetch-medchem2.py / the manual lookups already put there (cid, formula, lookup)
    if os.path.exists(np):
        old = {e['id']: e for e in json.load(open(np, encoding='utf-8'))}
        for e in entries:
            o = old.get(e['id'], {})
            for k in ('cid', 'formula', 'lookup'):
                if k in o:
                    e[k] = o[k]
    with open(np, 'w', encoding='utf-8') as f:
        json.dump(entries, f, ensure_ascii=False, indent=1)

    star = {2: '★★', 1: '★', 0: '·'}
    L = []
    L.append('# الكيمياء الطبية (2): المركبات اللي بدها تنزيل من PubChem\n')
    L.append('> اتكتب يوم 2 ديسمبر 2026، من شرائح المادة (275 سلايد) وخمس أوراق امتحانات.\n')
    L.append('**المطلوب لكل مركب ملفّين** من PubChem:\n')
    L.append('- `apps/web/molecules/medchem2/<CID>.sdf` — الـ **3D Conformer** (هاد اللي بينعمل منه النموذج ثلاثي الأبعاد)')
    L.append('- `apps/web/molecules/medchem2/2d/<CID>.sdf` — الـ **2D Structure** (منه بتتعمل الرسمة ثنائية الأبعاد وقيم R/S)\n')
    L.append('لو المركب ما إله 3D conformer بـ PubChem (بيصير مع الجزيئات الكبيرة زي tubocurarine)، نزّل الـ 2D بس')
    L.append('وحطّ `"d2": 1` بمدخله بـ `meta.json` — الرسمة بتصير هي النموذج.\n')
    L.append('**الأرقام (CIDs)**: PubChem محجوب عن بيئة الشغل، فالأرقام انجابت من صندوق معلومات ويكيبيديا')
    L.append('وانتأكّد من **الصيغة الجزيئية** لكل واحد (العمود الأخير). 177 من 180 جاهزين، والتلاتة الباقيين')
    L.append('مكتوبين بآخر `cids.txt` مع سبب وقوفهم.\n')
    L.append('`cids.txt` هو نفس الجدول كنص عادي. و`python3 -I scripts/fetch-medchem2.py` بينزّل الملفّات')
    L.append('وبيكتب `meta.json` جاهز للـ packer (بيستعمل الـ cid الموجود بـ `names.json` وما بيعيد البحث).\n')
    L.append('وبعدها: `python3 -I scripts/pack-molecules.py --med2` ← بيطلّع `medchem2-data.js`.\n')
    L.append('الأولوية: ★★ = طلع **رسمته** بسؤال امتحان (لازم) · ★ = مذكور بحلّ سؤال · · = من الشرائح بس.\n')
    n2 = sum(1 for e in entries if e['pri'] == 2)
    n1 = sum(1 for e in entries if e['pri'] == 1)
    L.append(f'**المجموع: {len(entries)} مركب** — منهم {n2} بأولوية ★★ و{n1} بأولوية ★.\n')
    for cid, name in CHAPTERS:
        rows = [e for e in entries if e['ch'] == cid]
        L.append(f'\n## {name} ({len(rows)})\n')
        L.append('| | CID | id | الاسم بـ PubChem | عربي | العائلة | الصيغة |')
        L.append('|---|---|---|---|---|---|---|')
        for e in rows:
            L.append(f"| {star[e['pri']]} | `{e.get('cid', '؟')}` | `{e['id']}` | {e['en']} | {e['ar']} | `{e['fam']}` | {e.get('formula', '')} |")
    dups = [e['id'] for e in entries if e['ch'] != 'hist' and e['id'] == 'diphenhydramine']
    L.append('\n## ملاحظات\n')
    L.append('- `diphenhydramine` بينحسب مرة وحدة، بس بيظهر بفصل الكولينية كمان (الشرائح بتقارنه بـ orphenadrine).')
    L.append('- الأسماء بالعمود التالت هي اللي بينبحث فيها بـ PubChem؛ لو اسم ما طلع، السكريبت بيطبعه وبتدوّر عليه بالإيد.')
    L.append('- `fam` بيطابق تبويبات العائلات بـ `medchem2-quiz.js` (PD_MED2_FAMS).')
    L.append('- بعد ما تنزل الجزيئات: بدها تعبئة `PD_MED2_FEAT` و`PD_MED2_OVR` و`PD_MED2_PAIRS` بـ `medchem2-quiz.js`')
    L.append('  (أسماء الأجزاء بتطلع من `pack-molecules.py` وبتنحطّ بـ `medchem2-data.js`)، وكمان `medchem2-train.js` لـ «R أو S؟».')
    open(os.path.join(out, 'PUBCHEM.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print(f'{len(entries)} molecules · ★★ {n2} · ★ {n1}')


main()
