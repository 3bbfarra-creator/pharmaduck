# -*- coding: utf-8 -*-
"""
بيانات تبويب «تدريب» — العضوية (2). نفس الصيغة تبعت org1.py.
الفصول: acids · sn · deriv · carb1 · carb2 · aldol · arom
carb1 = الألدهيدات والكيتونات: التسمية والتحضير · carb2 = الإضافة النيوكليوفيلية على الكربونيل (عناوين organic2-notes.js).
"""

# 2026-12-02: the only stereocentres in العضوية (2) are in two racemic products. The trainer shows each model and its mirror
# image (the compound is a 50:50 mixture), and after the answer a note ties it to the slides.
RS = ['2-bromobutane', 'aldol']
RSN = {
    '2-bromobutane': 'هالمركز هو اللي بيصير عليه الاستبدال. بالـ **SN2** الـ nucleophile بيهاجم من الخلف فبيصير **inversion**: مع OH⁻ الشكل ({R}) بيعطي ({F})-2-butanol (ترتيب الأولويات ما تغيّر، الشكل اللي انقلب). وبالـ **SN1** الـ carbocation مسطّح والهجوم من الجهتين، فالناتج **racemic** (شرائح 60–63).',
    'aldol': 'الكربون اللي عليه الـ OH انخلق بتفاعل الألدول: الـ enolate بيهاجم كربونيل الألدهيد **المسطّح**، والهجوم من فوق ومن تحت بنفس الاحتمال، فـ 3-hydroxybutanal بيطلع **racemic** — نص الجزيئات ({R}) ونصها ({F}) (شرائح 218–223).',
}

NODES = {
    # ── المشتقات
    'acid':      ('حمض كربوكسيلي',   'Carboxylic acid',  '[1*]C(=O)O',              'acids'),
    'acylcl':    ('كلوريد حمض',       'Acid chloride',    '[1*]C(=O)Cl',             'deriv'),
    'anhyd':     ('أنهيدريد',         'Anhydride',        '[1*]C(=O)OC([1*])=O',     'deriv'),
    'ester':     ('إستر',             'Ester',            '[1*]C(=O)O[2*]',          'deriv'),
    'amide':     ('أميد',             'Amide',            '[1*]C(N)=O',              'deriv'),
    'nitrile':   ('نيتريل',           'Nitrile',          '[1*]C#N',                 'deriv'),
    'amine':     ('1° amine',        '1° Amine',         '[1*]CN',                  'deriv'),
    'alc1':      ('كحول أولي',        '1° Alcohol',       '[1*]CO',                  'deriv'),
    # ── الكربونيل
    'aldehyde':  ('ألدهيد',           'Aldehyde',         '[1*]C=O',                 'carb1'),
    'ketone':    ('كيتون',            'Ketone',           '[1*]C([2*])=O',           'carb1'),
    'mketone':   ('ميثيل كيتون',      'Methyl ketone',    '[1*]C(C)=O',              'carb2'),
    'alc3':      ('كحول ثالثي',       '3° Alcohol',       '[1*]C([2*])([3*])O',      'carb2'),
    'imine':     ('إيمين',            'Imine',            '[1*]C([2*])=N[3*]',       'carb2'),
    'cyanoh':    ('سيانوهيدرين',      'Cyanohydrin',      '[1*]C([2*])(O)C#N',       'carb2'),
    'alkene':    ('ألكين',            'Alkene',           '[1*]C([2*])=C',           'carb2'),
    # ── الألدول
    'ethanal':   ('أسيتالدهيد',       'Acetaldehyde',     'CC=O',                    'aldol'),
    'aldol':     ('ناتج الألدول',     '3-Hydroxybutanal', 'CC(O)CC=O',               'aldol'),
    'enal':      ('ألدهيد غير مشبع',  'Crotonaldehyde',   'C/C=C/C=O',               'aldol'),
    # ── العطري
    'benzene':   ('بنزين',            'Benzene',          'c1ccccc1',                'arom'),
    'nitrobz':   ('نيتروبنزين',       'Nitrobenzene',     'O=[N+]([O-])c1ccccc1',    'arom'),
    'mbrno2':    ('m-برومونيتروبنزين', 'm-Bromonitrobenzene', 'O=[N+]([O-])c1cccc(Br)c1', 'arom'),
    'brbz':      ('بروموبنزين',       'Bromobenzene',     'Brc1ccccc1',              'arom'),
    'pbrno2':    ('p-برومونيتروبنزين', 'p-Bromonitrobenzene', 'O=[N+]([O-])c1ccc(Br)cc1', 'arom'),
    'toluene':   ('تولوين',           'Toluene',          'Cc1ccccc1',               'arom'),
    'pno2tol':   ('p-نيتروتولوين',    'p-Nitrotoluene',   'Cc1ccc([N+](=O)[O-])cc1', 'arom'),
    'bzacid':    ('حمض البنزويك',     'Benzoic acid',     'OC(=O)c1ccccc1',          'arom'),
    'acphen':    ('أسيتوفينون',       'Acetophenone',     'CC(=O)c1ccccc1',          'arom'),
}

EDGES = [
    # ── الحمض والمشتقات (الأنشط ← الأقل نشاطاً)
    ('socl2',    'acid',    'acylcl',  'SOCl₂',                    'OH ← Cl (أنشط مشتق)',                 'deriv', None),
    ('fischer',  'acid',    'ester',   'R′OH, H₂SO₄',              'Fischer (توازن)',                     'acids', 'm_fischer'),
    ('lah_acid', 'acid',    'alc1',    '1) LiAlH₄  2) H₃O⁺',       'اختزال كامل لـ 1° alcohol',              'acids', None),
    ('cl_est',   'acylcl',  'ester',   'R′OH, pyridine',           'إضافة–حذف',                           'deriv', 'm_nas'),
    ('cl_amd',   'acylcl',  'amide',   'NH₃ (2 eq)',               'إضافة–حذف',                           'deriv', None),
    ('cl_anh',   'acylcl',  'anhyd',   'RCOO⁻ Na⁺',                'إضافة–حذف',                           'deriv', None),
    ('cl_ald',   'acylcl',  'aldehyde','LiAlH(O-t-Bu)₃, −78°C',    'هيدريد ضعيف ← بيوقف عند الـ aldehyde',    'carb1', None),
    ('anh_est',  'anhyd',   'ester',   'R′OH',                     'إضافة–حذف',                           'deriv', None),
    ('anh_amd',  'anhyd',   'amide',   'NH₃',                      'إضافة–حذف',                           'deriv', None),
    ('est_hyd',  'ester',   'acid',    '1) NaOH  2) H₃O⁺',         'تصبّن (saponification)',               'deriv', None),
    ('est_amd',  'ester',   'amide',   'NH₃, Δ',                'aminolysis',                          'deriv', None),
    ('est_lah',  'ester',   'alc1',    '1) LiAlH₄  2) H₃O⁺',       'اختزال لـ 1° alcohol (+R′OH)',           'deriv', None),
    ('est_dib',  'ester',   'aldehyde','DIBAL-H, −78°C',           'بيوقف عند الـ aldehyde',                  'deriv', None),
    ('amd_hyd',  'amide',   'acid',    'H₃O⁺, Δ',               'الـ amide أصعب مشتق بيتحلل',            'deriv', None),
    ('amd_dehy', 'amide',   'nitrile', 'SOCl₂ (or P₄O₁₀)',          'نزع ماي (dehydration)',              'deriv', None),
    ('amd_lah',  'amide',   'amine',   '1) LiAlH₄  2) H₂O',        'C=O ← CH₂',                           'deriv', None),
    ('cn_hyd',   'nitrile', 'acid',    'H₃O⁺, Δ',               'عبر الـ amide',                          'deriv', None),
    ('cn_dib',   'nitrile', 'aldehyde','1) DIBAL-H  2) H₂O',       'عبر imine ← aldehyde',                  'deriv', None),
    ('cn_lah',   'nitrile', 'amine',   '1) LiAlH₄  2) H₂O',        '1° amine',                           'deriv', None),
    # ── الكربونيل
    ('ald_ox',   'aldehyde','acid',    'Ag₂O, NH₄OH (Tollens)',    'الـ aldehyde بيتأكسد والـ ketone لا',        'carb2', None),
    ('ald_red',  'aldehyde','alc1',    'NaBH₄, CH₃OH',             'اختزال',                              'carb2', None),
    ('k_grig',   'ketone',  'alc3',    '1) R″MgBr  2) H₃O⁺',       'Grignard على ketone ← 3° alcohol',     'carb2', 'm_grig'),
    ('k_imine',  'ketone',  'imine',   'R″NH₂, H⁺ (pH≈5)',          'إضافة ثم نزع ماي',                    'carb2', None),
    ('k_hcn',    'ketone',  'cyanoh',  'HCN, KCN',                 'CN⁻ بيهاجم الكربونيل',                'carb2', None),
    ('k_wittig', 'ketone',  'alkene',  'Ph₃P=CH₂',                 'Wittig: O ← CH₂',                     'carb2', None),
    ('k_bv',     'ketone',  'ester',   'm-CPBA',                   'Baeyer–Villiger: الأكثر استبدالاً بيهاجر', 'carb2', None),
    ('haloform', 'mketone', 'acid',    '1) I₂, NaOH  2) H₃O⁺',     'haloform (+CHI₃ أصفر)',                'carb2', None),
    # ── الألدول
    ('aldol',    'ethanal', 'aldol',   'dilute NaOH, cold',            'enolate بيهاجم aldehyde تاني',          'aldol', 'm_aldol'),
    ('dehyd',    'aldol',   'enal',    'NaOH, Δ',                'نزع ماي (E1cB) ← α,β-unsaturated aldehyde',       'aldol', None),
    # ── العطري
    ('nitr',     'benzene', 'nitrobz', 'HNO₃, H₂SO₄',              'NO₂⁺ (arenium)',                      'arom', 'm_nitr'),
    ('nitr_br',  'nitrobz', 'mbrno2',  'Br₂, FeBr₃',               'NO₂ ساحبة ← meta',                    'arom', None),
    ('brom',     'benzene', 'brbz',    'Br₂, FeBr₃',               'هلجنة',                               'arom', None),
    ('br_nitr',  'brbz',    'pbrno2',  'HNO₃, H₂SO₄',              'Br ← ortho/para (para الرئيسي)',      'arom', None),
    ('fc_alk',   'benzene', 'toluene', 'CH₃Cl, AlCl₃',             'Friedel–Crafts alkylation',          'arom', None),
    ('tol_nitr', 'toluene', 'pno2tol', 'HNO₃, H₂SO₄',              'CH₃ منشّطة ← ortho/para',             'arom', None),
    ('kmno4',    'toluene', 'bzacid',  '1) KMnO₄, Δ  2) H₃O⁺',      'السلسلة الجانبية ← COOH',             'arom', None),
    ('fc_acyl',  'benzene', 'acphen',  'CH₃COCl, AlCl₃',           'Friedel–Crafts acylation',           'arom', None),
    ('acph_hf',  'acphen',  'bzacid',  '1) I₂, NaOH  2) H₃O⁺',     'haloform على methyl ketone',            'carb2', None),
]

PROBLEMS = [
    {'id': 'q_mbr', 'title': 'benzene ← m-bromonitrobenzene (الترتيب مهم)',
     'start': 'benzene', 'target': 'mbrno2', 'steps': ['nitr', 'nitr_br']},
    {'id': 'q_pbr', 'title': 'benzene ← p-bromonitrobenzene',
     'start': 'benzene', 'target': 'pbrno2', 'steps': ['brom', 'br_nitr']},
    {'id': 'q_pnt', 'title': 'benzene ← p-nitrotoluene',
     'start': 'benzene', 'target': 'pno2tol', 'steps': ['fc_alk', 'tol_nitr']},
    {'id': 'q_bz1', 'title': 'benzene ← benzoic acid (طريق 1)',
     'start': 'benzene', 'target': 'bzacid', 'steps': ['fc_alk', 'kmno4']},
    {'id': 'q_bz2', 'title': 'benzene ← benzoic acid (طريق 2)',
     'start': 'benzene', 'target': 'bzacid', 'steps': ['fc_acyl', 'acph_hf']},
    {'id': 'q_acald', 'title': 'carboxylic acid ← aldehyde',
     'start': 'acid', 'target': 'aldehyde', 'steps': ['socl2', 'cl_ald']},
    {'id': 'q_trial', 'title': 'سؤال الـ Trial: ester ← aldehyde عن طريق amide وnitrile',
     'start': 'ester', 'target': 'aldehyde', 'steps': ['est_amd', 'amd_dehy', 'cn_dib']},
    {'id': 'q_amine', 'title': 'carboxylic acid ← amine بنفس عدد الكربونات',
     'start': 'acid', 'target': 'amine', 'steps': ['socl2', 'cl_amd', 'amd_lah']},
    {'id': 'q_anh', 'title': 'carboxylic acid ← anhydride',
     'start': 'acid', 'target': 'anhyd', 'steps': ['socl2', 'cl_anh']},
    {'id': 'q_cl_alc', 'title': 'acid chloride ← 1° alcohol عن طريق ester',
     'start': 'acylcl', 'target': 'alc1', 'steps': ['cl_est', 'est_lah']},
    {'id': 'q_aldol', 'title': 'acetaldehyde ← crotonaldehyde',
     'start': 'ethanal', 'target': 'enal', 'steps': ['aldol', 'dehyd']},
    {'id': 'q_cn_alc', 'title': 'nitrile ← 1° alcohol',
     'start': 'nitrile', 'target': 'alc1', 'steps': ['cn_hyd', 'lah_acid']},
]

MECHS = [
    {'id': 'm_nas', 'title': 'استبدال نيوكليوفيلي على الأسيل (إضافة–حذف)', 'ch': 'deriv', 'steps': [
        {'smi': '[CH3:11][C:1](=[O:2])[Cl:3].[CH3:12][O:4][H:5]', 'arrows': ['4>1', '1-2>2'],
         'note': 'الـ methanol بيهاجم كربون الكربونيل'},
        {'smi': '[CH3:11][C:1]([O-:2])([Cl:3])[O+:4]([H:5])[CH3:12]', 'arrows': ['2>2-1', '1-3>3'],
         'note': 'وسيط رباعي ← الـ C=O بترجع وبيطلع Cl⁻ (أحسن مجموعة مغادرة)'},
        {'smi': '[CH3:11][C:1](=[O:2])[O+:4]([H:5])[CH3:12].[Cl-:3]', 'arrows': ['3>5', '4-5>4'],
         'note': 'نزع بروتون'},
        {'smi': '[CH3:11][C:1](=[O:2])[O:4][CH3:12].[Cl:3][H:5]', 'arrows': [],
         'note': 'methyl acetate + HCl'},
    ]},
    {'id': 'm_fischer', 'title': 'Fischer esterification', 'ch': 'acids', 'steps': [
        {'smi': '[CH3:11][C:1](=[O:2])[OH:3].[H+:4]', 'arrows': ['2>4'],
         'note': 'بروتنة الـ C=O بتخلي الكربون أكثر إلكتروفيلية'},
        {'smi': '[CH3:11][C:1](=[O+:2][H:4])[OH:3].[CH3:12][O:5][H:6]', 'arrows': ['5>1', '1-2>2'],
         'note': 'الـ methanol بيهاجم'},
        {'smi': '[CH3:11][C:1]([O:2][H:4])([OH:3])[O+:5]([H:6])[CH3:12]', 'arrows': ['3>6', '5-6>5'],
         'note': 'نقل بروتون لـ OH ← بيصير H₂O (مجموعة مغادرة)'},
        {'smi': '[CH3:11][C:1]([O:2][H:4])([OH+:3][H:6])[O:5][CH3:12]', 'arrows': ['2>2-1', '1-3>3'],
         'note': 'H₂O بيطلع'},
        {'smi': '[CH3:11][C:1](=[O+:2][H:4])[O:5][CH3:12].[OH:3][H:6]', 'arrows': ['3>4', '2-4>2'],
         'note': 'نزع بروتون ← الحفاز رجع'},
        {'smi': '[CH3:11][C:1](=[O:2])[O:5][CH3:12].[H:4][OH+:3][H:6]', 'arrows': [],
         'note': 'methyl acetate (كل الخطوات توازن)'},
    ]},
    {'id': 'm_aldol', 'title': 'تكاثف الألدول (قاعدي)', 'ch': 'aldol', 'steps': [
        {'smi': '[OH-:1].[H:2][CH2:3][CH:4]=[O:5].[CH3:6][CH:7]=[O:8]', 'arrows': ['1>2', '2-3>3-4', '4-5>5'],
         'note': 'القاعدة بتشيل H من كربون α'},
        {'smi': '[OH:1][H:2].[CH2:3]=[CH:4][O-:5].[CH3:6][CH:7]=[O:8]', 'arrows': ['5>5-4', '4-3>3-7', '7-8>8'],
         'note': 'الـ enolate بيهاجم كربونيل aldehyde تاني'},
        {'smi': '[OH:1][H:2].[CH3:6][CH:7]([O-:8])[CH2:3][CH:4]=[O:5]', 'arrows': ['8>2', '2-1>1'],
         'note': 'الـ alkoxide بياخد H من H₂O'},
        {'smi': '[OH-:1].[CH3:6][CH:7]([O:8][H:2])[CH2:3][CH:4]=[O:5]', 'arrows': [],
         'note': '3-hydroxybutanal (β-hydroxy aldehyde)، والقاعدة رجعت'},
    ]},
    {'id': 'm_nitr', 'title': 'نترتة الـ benzene (arenium ion)', 'ch': 'arom', 'steps': [
        {'smi': '[CH:1]1=[CH:2][CH:11]=[CH:12][CH:13]=[CH:14]1.[O:4]=[N+:3]=[O:7]', 'arrows': ['2-1>1-3', '3-4>4'],
         'note': 'HNO₃ + H₂SO₄ ← NO₂⁺؛ الـ π بتهاجمه'},
        {'smi': '[C:1]1([H:5])([N+:3](=[O:7])[O-:4])[CH+:2][CH:11]=[CH:12][CH:13]=[CH:14]1.[O-:6][S:8](=O)(=O)O', 'arrows': ['6>5', '5-1>1-2'],
         'note': 'arenium (sigma complex) ← خسرنا العطرية مؤقتاً'},
        {'smi': '[C:1]1([N+:3](=[O:7])[O-:4])=[CH:2][CH:11]=[CH:12][CH:13]=[CH:14]1.[H:5][O:6][S:8](=O)(=O)O', 'arrows': [],
         'note': 'نزع H رجّع العطرية ← nitrobenzene'},
    ]},
    {'id': 'm_grig', 'title': 'Grignard على ketone', 'ch': 'carb2', 'steps': [
        {'smi': '[Br:7][Mg:2][CH3:1].[CH3:11][C:3]([CH3:12])=[O:4]', 'arrows': ['2-1>1-3', '3-4>4'],
         'note': 'الكربون (δ⁻) بيهاجم كربون الكربونيل'},
        {'smi': '[CH3:1][C:3]([CH3:11])([CH3:12])[O-:4].[Br:7][Mg+:2].[H:6][OH2+:5]', 'arrows': ['4>6', '6-5>5'],
         'note': 'alkoxide ← H₃O⁺ بالخطوة التانية'},
        {'smi': '[CH3:1][C:3]([CH3:11])([CH3:12])[O:4][H:6].[Br:7][Mg+:2].[OH2:5]', 'arrows': [],
         'note': 'tert-butanol (3° alcohol)'},
    ]},
    {'id': 'm_sn1', 'title': 'SN1: solvolysis بالـ methanol', 'ch': 'sn', 'steps': [
        {'smi': '[CH3:11][C:1]([CH3:12])([CH3:13])[Cl:2]', 'arrows': ['1-2>2'],
         'note': 'الخطوة البطيئة: Cl بيطلع ← rate = k[RX]'},
        {'smi': '[CH3:11][C+:1]([CH3:12])[CH3:13].C[O:3][H:4].[Cl-:2]', 'arrows': ['3>1'],
         'note': 'المذيب نفسه نيوكليوفيل ضعيف'},
        {'smi': '[CH3:11][C:1]([CH3:12])([CH3:13])[O+:3]([H:4])C.C[OH:5].[Cl-:2]', 'arrows': ['5>4', '4-3>3'],
         'note': 'نزع بروتون'},
        {'smi': '[CH3:11][C:1]([CH3:12])([CH3:13])[O:3]C.C[OH+:5][H:4].[Cl-:2]', 'arrows': [],
         'note': 'tert-butyl methyl ether'},
    ]},
]
