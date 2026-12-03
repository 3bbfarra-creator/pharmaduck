/* PharmaDuck — الكيمياء الطبية (3): عائلات الأدوية وأسئلة المقارنة (2026-12-03)
   Same shape as medchem2-quiz.js:
   PD_MED3_FAMS  families shown as tabs in the 3D viewer, a list of [id, Arabic name] (ids match "fam" in
                 apps/web/molecules/medchem3/names.json, so pack-molecules.py writes the same id into every molecule)
   PD_MED3_FEAT  part id -> { l, t, tap, fams } · PD_MED3_OVR  'molecule:part' -> { l, t, on } ·
   PD_MED3_PAIRS two molecules side by side. These three are filled once the SDF files are packed; they are
   declared here so the engine always finds them. */
window.PD_MED3_FAMS = [
  ['bzd', 'البنزوديازيبينات'],
  ['gmod', 'معدّلات GABAA الأخرى'],
  ['barb', 'الباربيتيورات'],
  ['mel', 'الميلاتونين وناهضاته'],
  ['sedx', 'مهدّئات أخرى'],
  ['phe', 'الفينوثيازينات'],
  ['thx', 'الثيوكسانثينات'],
  ['but', 'البيوتيروفينونات والديفينيل بيوتيل بيبريدينات'],
  ['atyp', 'مضادات الذهان اللانمطية'],
  ['vgsc', 'مضادات التشنّج: قنوات الصوديوم'],
  ['gaed', 'مضادات التشنّج: مسار GABA'],
  ['aedx', 'مضادات تشنّج أخرى'],
  ['anal', 'الأنالبتيك والميثيل زانثينات'],
  ['symp', 'المنبّهات السمبثاوية المركزية'],
  ['tca', 'مضادات الاكتئاب ثلاثية الحلقات وMAOIs'],
  ['ssri', 'SSRIs وما بعدها'],
  ['flu', 'الأدامانتانات'],
  ['pol', 'مثبطات DNA بوليميراز'],
  ['rti', 'مثبطات النسخ العكسي'],
  ['pi', 'مثبطات البروتياز'],
  ['must', 'خردل النيتروجين'],
  ['alk', 'مؤلكلات أخرى والبلاتين'],
];
window.PD_MED3_FEAT = {};
window.PD_MED3_OVR = {};
window.PD_MED3_PAIRS = [];
