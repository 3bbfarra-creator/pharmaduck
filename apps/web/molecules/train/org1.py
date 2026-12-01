# -*- coding: utf-8 -*-
"""
بيانات تبويب «تدريب» — العضوية (1).
بتنقرا من scripts/pack-train.py (--org) وبتطلع organic-train.js.

SMILES:
  [1*]=R  [2*]=R′  [3*]=R″  [9*]=Ar
  ترقيم الذرات بالـ atom maps، و[H:n] الصريحة بتنرسم عشان السهم يوصلها.
  الحلقات العطرية بصيغة Kekulé عشان الأسهم تمسك روابط محددة.

الأسهم (كل خطوة آلية):
  'a>b'      زوج إلكترونات حر من a بيهاجم b (رابطة جديدة a–b)
  'a-b>b'    إلكترونات الرابطة a–b بتروح على b (الرابطة بتنكسر)
  'a-b>b-c'  إلكترونات الرابطة a–b بتعمل رابطة جديدة b–c
  'a>a-b'    زوج حر على a بيعمل π جديدة a–b
  '~' بالآخر بتقلب جهة القوس.
"""

# جزيئات مدرّب «R أو S؟» (من organic-data.js، الحقل rs)
RS = ['l-alanine', 'd-alanine', 'l-lactic-acid', 'd-lactic-acid', 'l-tartaric-acid', 'meso-tartaric-acid', 's-carvone', 'r-carvone',
      'epinephrine', 's-ibuprofen', 'tryptophan', 'glucose', 'cocaine', 'thc', 'cholesterol']

NODES = {
    # id: (الاسم بالعربي, English, SMILES, الفصل)
    'alkane':      ('ألكان',               'Alkane',                 '[1*]CC',            'alkanes'),
    'alkene':      ('ألكين طرفي',          'Terminal alkene',        '[1*]C=C',           'alkenes'),
    'bromide2':    ('هاليد ثانوي',          '2° Alkyl bromide',       '[1*]C(Br)C',        'halides'),
    'bromide1':    ('هاليد أولي',           '1° Alkyl bromide',       '[1*]CCBr',          'halides'),
    'alcohol2':    ('كحول ثانوي',           '2° Alcohol',             '[1*]C(O)C',         'alcohols'),
    'alcohol1':    ('كحول أولي',            '1° Alcohol',             '[1*]CCO',           'alcohols'),
    'dibromide':   ('ثنائي بروميد مجاور',    'vic-Dibromide',          '[1*]C(Br)CBr',      'alkenes'),
    'diol':        ('ثنائي كحول (ديول)',     '1,2-Diol',               '[1*]C(O)CO',        'alkenes'),
    'epoxide':     ('إيبوكسيد',             'Epoxide',                '[1*]C1CO1',         'ethers'),
    'cyclopropane':('سيكلوبروبان',          'Cyclopropane',           '[1*]C1CC1',         'cyclo'),
    'aldehydeC1':  ('ألدهيد (أقصر بكربون)',  'Aldehyde (C−1)',         '[1*]C=O',           'alkenes'),
    'acidC1':      ('حمض (أقصر بكربون)',     'Carboxylic acid (C−1)',  '[1*]C(=O)O',        'alkenes'),
    'alkyneT':     ('ألكاين طرفي',          'Terminal alkyne',        '[1*]C#C',           'alkynes'),
    'acetylide':   ('أسيتيليد',             'Acetylide anion',        '[1*]C#[C-].[Na+]',  'alkynes'),
    'alkyneI':     ('ألكاين داخلي',         'Internal alkyne',        '[1*]C#C[2*]',       'alkynes'),
    'cis':         ('cis-ألكين',            'cis-Alkene',             '[1*]/C=C\\[2*]',    'alkynes'),
    'trans':       ('trans-ألكين',          'trans-Alkene',           '[1*]/C=C/[2*]',     'alkynes'),
    'ketone':      ('ميثيل كيتون',          'Methyl ketone',          '[1*]C(C)=O',        'alcohols'),
    'aldehyde':    ('ألدهيد',               'Aldehyde',               '[1*]CC=O',          'alcohols'),
    'acid':        ('حمض كربوكسيلي',        'Carboxylic acid',        '[1*]CC(=O)O',       'alcohols'),
    'ether':       ('إيثر',                 'Ether',                  '[1*]CCO[2*]',       'ethers'),
    'grignard':    ('كاشف جرينيارد',        'Grignard reagent',       '[1*]CC[Mg]Br',      'halides'),
}

# (id, من, إلى, الكاشف, ملاحظة قصيرة, الفصل, الآلية أو None)
EDGES = [
    # ── الألكينات
    ('hbr',      'alkene',   'bromide2',    'HBr',                       'ماركوفنيكوف: H على الكربون اللي فيه H أكثر',  'alkenes', 'm_hbr'),
    ('hydr',     'alkene',   'alcohol2',    'H₂O, H₂SO₄',                'ماركوفنيكوف عبر carbocation',                     'alkenes', None),
    ('hb',       'alkene',   'alcohol1',    '1) BH₃·THF  2) H₂O₂, NaOH', 'ضد ماركوفنيكوف، إضافة syn',                 'alkenes', None),
    ('br2',      'alkene',   'dibromide',   'Br₂, CH₂Cl₂',               'bromonium ثم هجوم anti',                    'alkenes', 'm_br2'),
    ('oso4',     'alkene',   'diol',        '1) OsO₄  2) NaHSO₃',        'syn-diol',                                  'alkenes', None),
    ('mcpba',    'alkene',   'epoxide',     'm-CPBA',                    'epoxide بخطوة وحدة (syn)',                 'alkenes', None),
    ('o3',       'alkene',   'aldehydeC1',  '1) O₃  2) (CH₃)₂S',         'بيكسر C=C (و HCHO من الطرف)',              'alkenes', None),
    ('kmno4',    'alkene',   'acidC1',      'KMnO₄, H₃O⁺, Δ',         'كسر مؤكسد (الطرف بيطلع CO₂)',              'alkenes', None),
    ('ss',       'alkene',   'cyclopropane','CH₂I₂, Zn(Cu)',             'Simmons–Smith، الستيريو بيضل نفسه',         'cyclo',   None),
    ('h2ene',    'alkene',   'alkane',      'H₂, Pd/C',                  'هدرجة syn',                                 'alkenes', None),
    ('epox_h',   'epoxide',  'diol',        'H₃O⁺',                      'فتح الحلقة anti',                           'ethers',  None),
    # ── الألكاينات
    ('lindT',    'alkyneT',  'alkene',      'H₂, Lindlar',               'بيوقف عند الـ alkene',                          'alkynes', None),
    ('hgso4',    'alkyneT',  'ketone',      'H₂O, H₂SO₄, HgSO₄',         'ماركوفنيكوف ← enol ← ketone',               'alkynes', None),
    ('sia2bh',   'alkyneT',  'aldehyde',    '1) Sia₂BH  2) H₂O₂, NaOH',  'ضد ماركوفنيكوف ← enol ← aldehyde',          'alkynes', None),
    ('nanh2',    'alkyneT',  'acetylide',   'NaNH₂',                     'H الطرفي حمضي (pKa≈25)',                  'alkynes', None),
    ('alkyl',    'acetylide','alkyneI',     'R′–Br (1°)',               'SN2 بيطوّل السلسلة',                         'alkynes', None),
    ('lindI',    'alkyneI',  'cis',         'H₂, Lindlar',               'إضافة syn ← cis',                           'alkynes', None),
    ('nanh3',    'alkyneI',  'trans',       'Na, NH₃(l)',                'اختزال معدني ← trans',                      'alkynes', None),
    ('h2yne',    'alkyneT',  'alkane',      'H₂ (2 eq), Pt',             'هدرجة كاملة',                               'alkynes', None),
    # ── الكحولات
    ('pcc2',     'alcohol2', 'ketone',      'PCC',                       '2° alcohol ← ketone',                             'alcohols', None),
    ('pcc1',     'alcohol1', 'aldehyde',    'PCC, CH₂Cl₂',               '1° alcohol ← aldehyde ويوقف',                       'alcohols', None),
    ('jones',    'alcohol1', 'acid',        'Na₂Cr₂O₇, H₂SO₄',           '1° alcohol ← carboxylic acid (أكسدة كاملة)',                   'alcohols', None),
    ('pbr3_1',   'alcohol1', 'bromide1',    'PBr₃',                      'SN2، بدون إعادة ترتيب',                     'alcohols', None),
    ('pbr3_2',   'alcohol2', 'bromide2',    'PBr₃',                      'SN2 (inversion)',                           'alcohols', None),
    # ── الهاليدات
    ('naoh',     'bromide1', 'alcohol1',    'NaOH',                      'SN2 على 1° halide',                              'halides', 'm_sn2'),
    ('will',     'bromide1', 'ether',       'R′O⁻ Na⁺',                  'Williamson ether synthesis (SN2)',                     'ethers',  None),
    ('tbuok',    'bromide2', 'alkene',      't-BuOK',                    'E2 بقاعدة ضخمة ← Hofmann product (الأقل استبدالاً)', 'halides', 'm_e2'),
    ('solv',     'bromide2', 'alcohol2',    'H₂O, Δ',                 'SN1 عبر carbocation',                            'halides', 'm_sn1'),
    ('mg',       'bromide1', 'grignard',    'Mg, dry ether',              'الكربون صار نيوكليوفيل',                     'halides', None),
    ('grig_h2o', 'grignard', 'alkane',      'H₂O',                       'Grignard قاعدة قوية ← alkane',               'halides', None),
    # ── الكربونيل
    ('nabh4k',   'ketone',   'alcohol2',    'NaBH₄, CH₃OH',              'اختزال ← 2° alcohol',                       'alcohols', None),
    ('wk',       'ketone',   'alkane',      'H₂NNH₂, KOH, Δ',         'Wolff–Kishner (قاعدي)',                     'alcohols', None),
    ('clem',     'ketone',   'alkane',      'Zn(Hg), HCl',               'Clemmensen (حمضي)',                         'alcohols', None),
    ('nabh4a',   'aldehyde', 'alcohol1',    'NaBH₄, CH₃OH',              'اختزال ← 1° alcohol',                        'alcohols', None),
    ('ox_ald',   'aldehyde', 'acid',        'Na₂Cr₂O₇, H₂SO₄',           'الـ aldehyde بيتأكسد بسهولة لـ carboxylic acid',                 'alcohols', None),
]

# «حوّل الجزيء»: كل خطوة لازم تكون سهم موجود بالخريطة
PROBLEMS = [
    {'id': 'p_slides', 'title': 'تمرين الشرائح: terminal alkyne ← trans-alkene',
     'start': 'alkyneT', 'target': 'trans', 'steps': ['nanh2', 'alkyl', 'nanh3']},
    {'id': 'p_cis', 'title': 'terminal alkyne ← cis-alkene',
     'start': 'alkyneT', 'target': 'cis', 'steps': ['nanh2', 'alkyl', 'lindI']},
    {'id': 'p_ketone', 'title': 'alkene ← methyl ketone',
     'start': 'alkene', 'target': 'ketone', 'steps': ['hydr', 'pcc2']},
    {'id': 'p_ald', 'title': 'alkene ← aldehyde بنفس عدد الكربونات',
     'start': 'alkene', 'target': 'aldehyde', 'steps': ['hb', 'pcc1']},
    {'id': 'p_acid', 'title': 'alkene ← carboxylic acid بنفس عدد الكربونات',
     'start': 'alkene', 'target': 'acid', 'steps': ['hb', 'jones']},
    {'id': 'p_ether', 'title': 'alkene ← ether',
     'start': 'alkene', 'target': 'ether', 'steps': ['hb', 'pbr3_1', 'will']},
    {'id': 'p_hofmann', 'title': 'methyl ketone ← terminal alkene',
     'start': 'ketone', 'target': 'alkene', 'steps': ['nabh4k', 'pbr3_2', 'tbuok']},
    {'id': 'p_grig', 'title': 'alkene ← alkane عن طريق Grignard',
     'start': 'alkene', 'target': 'alkane', 'steps': ['hb', 'pbr3_1', 'mg', 'grig_h2o']},
    {'id': 'p_yne_alc', 'title': 'terminal alkyne ← 1° alcohol',
     'start': 'alkyneT', 'target': 'alcohol1', 'steps': ['sia2bh', 'nabh4a']},
    {'id': 'p_yne_alk', 'title': 'terminal alkyne ← alkane (بدون H₂)',
     'start': 'alkyneT', 'target': 'alkane', 'steps': ['hgso4', 'wk']},
    {'id': 'p_diol', 'title': 'alkene ← anti-diol (مش syn)',
     'start': 'alkene', 'target': 'diol', 'steps': ['mcpba', 'epox_h']},
]

MECHS = [
    {'id': 'm_hbr', 'title': 'إضافة HBr على الـ alkene (ماركوفنيكوف)', 'ch': 'alkenes', 'steps': [
        {'smi': '[1*:9][CH:1]=[CH2:2].[H:3][Br:4]', 'arrows': ['1-2>2-3', '3-4>4'],
         'note': 'الـ π بتهاجم الـ H، والـ H بيروح على الكربون الطرفي'},
        {'smi': '[1*:9][CH+:1][CH2:2][H:3].[Br-:4]', 'arrows': ['4>1'],
         'note': '2° carbocation (أثبت من 1°) ← Br⁻ بيهاجمه'},
        {'smi': '[1*:9][CH:1]([Br:4])[CH2:2][H:3]', 'arrows': [],
         'note': 'الناتج: Br على الكربون الأكثر استبدالاً'},
    ]},
    {'id': 'm_br2', 'title': 'إضافة Br₂ (bromonium وهجوم anti)', 'ch': 'alkenes', 'steps': [
        {'smi': '[CH:1]1=[CH:2][CH2:11][CH2:12][CH2:13][CH2:14]1.[Br:3][Br:4]', 'arrows': ['2-1>1-3', '3>3-2', '3-4>4'],
         'note': 'الـ π بتهاجم Br، والـ Br بيرجع زوج على الكربون التاني'},
        {'smi': '[CH:1]12[CH:2]([Br+:3]1)[CH2:11][CH2:12][CH2:13][CH2:14]2.[Br-:4]', 'arrows': ['4>2', '2-3>3'],
         'note': 'Br⁻ بيهاجم من الخلف (عكس جسر الـ bromonium)'},
        {'smi': '[Br:3][C@@H:1]1[CH2:14][CH2:13][CH2:12][CH2:11][C@H:2]1[Br:4]', 'arrows': [],
         'note': 'trans-1,2-dibromocyclohexane (إضافة anti)'},
    ]},
    {'id': 'm_sn2', 'title': 'SN2 (inversion)', 'ch': 'halides', 'steps': [
        {'smi': '[OH-:1].[Br:3][C@@H:2]([CH3:4])[CH2:5][CH3:6]', 'arrows': ['1>2', '2-3>3'],
         'note': '(S)-2-bromobutane: هجوم من الخلف 180° عن الـ Br، بخطوة وحدة'},
        {'smi': '[OH:1][C@H:2]([CH3:4])[CH2:5][CH3:6].[Br-:3]', 'arrows': [],
         'note': '(R)-2-butanol: الشكل انقلب (Walden inversion)'},
    ]},
    {'id': 'm_sn1', 'title': 'SN1 (3° carbocation)', 'ch': 'halides', 'steps': [
        {'smi': '[CH3:11][C:1]([CH3:12])([CH3:13])[Br:2]', 'arrows': ['1-2>2'],
         'note': 'الخطوة البطيئة: Br بيطلع لحاله'},
        {'smi': '[CH3:11][C+:1]([CH3:12])[CH3:13].[OH2:3].[Br-:2]', 'arrows': ['3>1'],
         'note': 'carbocation مستوي ← H₂O بيهاجم من أي جهة (racemic)'},
        {'smi': '[CH3:11][C:1]([CH3:12])([CH3:13])[OH+:3][H:4].[OH2:5].[Br-:2]', 'arrows': ['5>4', '4-3>3'],
         'note': 'نزع بروتون'},
        {'smi': '[CH3:11][C:1]([CH3:12])([CH3:13])[OH:3].[H:4][OH2+:5].[Br-:2]', 'arrows': [],
         'note': 'tert-butanol'},
    ]},
    {'id': 'm_e2', 'title': 'E2 (anti-periplanar)', 'ch': 'halides', 'steps': [
        {'smi': '[CH3:11][CH2:12][O-:1].[H:2][CH2:3][CH:4]([Br:5])[CH3:13]', 'arrows': ['1>2', '2-3>3-4', '4-5>5'],
         'note': 'خطوة وحدة: القاعدة بتشيل H، والـ H والـ Br anti'},
        {'smi': '[CH3:11][CH2:12][O:1][H:2].[CH2:3]=[CH:4][CH3:13].[Br-:5]', 'arrows': [],
         'note': 'propene'},
    ]},
]
