/* PharmaDuck — الكيمياء الطبية (2): texts for the key parts + the "spot the difference" / "prodrug?" questions (2026-12-02)
   Every explanation comes from the course slides (Pharmaceutical Chemistry 2). Add a part here only if the slides say what it does.

   PD_MED2_FAMS  families shown as tabs in the viewer (ids match "fam" in apps/web/molecules/medchem2/meta.json)
   PD_MED2_FEAT  part id -> { l: label, t: explanation, tap: false = not used in the "tap the part" game, fams: only for these families }
                 (part ids are produced by scripts/pack-molecules.py, which finds them from the bond graph and stores them in medchem2-data.js)
   PD_MED2_OVR   'molecule id:part id' -> { l, t, on } text that replaces the general one for that drug (on: true = allow in the game)
   PD_MED2_PAIRS two molecules side by side. k: 'diff' (what changed?) or 'pro' (which one is the prodrug?).

   STATUS (2026-12-02): the molecules themselves are not packed yet — the SDF files still have to be downloaded from PubChem
   (see apps/web/molecules/medchem2/PUBCHEM.md for the list of CIDs). FEAT/OVR/PAIRS are filled in once the molecules exist,
   because a part id only means something after pack-molecules.py has found it in the bond graph. Until then the 3D section
   is simply hidden (medchem.js shows a section only when MOLS.length), and الشرائح / أسئلة سابقة / تدريب work normally. */
window.PD_MED2_FAMS = [
  ['cat', 'الكاتيكولامينات'],
  ['aag', 'منبّهات α'],
  ['bag', 'منبّهات β'],
  ['ind', 'منبّهات غير مباشرة ومختلطة'],
  ['ablk', 'حاصرات α'],
  ['bblk', 'حاصرات β'],
  ['cag', 'منبّهات كولينية'],
  ['ache', 'مثبطات الكولينستريز'],
  ['anti', 'مضادات الكولين'],
  ['h1', 'مضادات H1'],
  ['h2', 'مضادات H2 والـ PPIs'],
  ['opi', 'الأفيونيات'],
  ['nsaid', 'الـ NSAIDs']
];
window.PD_MED2_FEAT = {};
window.PD_MED2_OVR = {};
window.PD_MED2_PAIRS = [];
