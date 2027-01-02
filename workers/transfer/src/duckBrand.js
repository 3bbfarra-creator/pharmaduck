// A drug by the name on its box, here (owner's five talks, 2027-01-01: «وبياخد مميع دم xarelto», and he was told to chew aspirin: the code knew only rivaroxaban).
// Read before all else (named, duckFollow.js), so the card, the gate, the emergencies and the search see the drug itself. Whole words only.
const B = { rivaroxaban: 'xarelto اكزاريلتو زاريلتو زارلتو زاريلتوا', apixaban: 'eliquis اليكويس ايليكويس الكويس', dabigatran: 'pradaxa براداكسا براداكسه برادكسا', warfarin: 'coumadin marevan كومادين كومدين ماريفان', enoxaparin: 'clexane lovenox كلكسان كليكسان',
  clopidogrel: 'plavix بلافيكس بلافكس', ticagrelor: 'brilinta بريلينتا', aspirin: 'aspocid cartia micropirin cardioaspirin اسبوسيد كارتيا ميكروبيرين', amlodipine: 'norvasc amlor نورفاسك', nifedipine: 'adalat ادالات', verapamil: 'isoptin ايزوبتين', bisoprolol: 'concor كونكور', propranolol: 'inderal اندرال انديرال',
  furosemide: 'lasix fusid لازيكس لاسيكس', spironolactone: 'aldactone الداكتون', digoxin: 'lanoxin لانوكسين', losartan: 'cozaar كوزار', tramadol: 'tramal tramadex ترامال ترامادكس', ibuprofen: 'brufen advil nurofen trufen بروفين ادفيل نوروفين تروفين', diclofenac: 'voltaren cataflam فولتارين كتفلام كاتافلام كتافلام',
  celecoxib: 'celebrex سيليبركس سيلبركس سيليبريكس', etoricoxib: 'arcoxia اركوكسيا', ketorolac: 'toradol تورادول', mefenamic: 'ponstan بونستان', metformin: 'glucophage glucomin جلوكوفاج غلوكوفاج جلوكوفاغ', salbutamol: 'ventolin فنتولين', amoxiclav: 'augmentin اوجمنتين اوغمنتين اجمنتين',
  paracetamol: 'panadol acamol tylenol dexamol بنادول بندول اكامول ديكسامول', isotretinoin: 'roaccutane curatane roacutan روكتان رواكتان رواكيوتان رواكوتان روأكوتان', atorvastatin: 'lipitor ليبيتور', rosuvastatin: 'crestor كريستور', esomeprazole: 'nexium نيكسيوم', valproate: 'depakine depalept ديباكين ديباكين ديبالبت',
  carbamazepine: 'tegretol تيجريتول تيغريتول', loperamide: 'imodium ايموديوم', metoclopramide: 'pramin primperan برامين بريمبران', domperidone: 'motilium موتيليوم', pseudoephedrine: 'sudafed سودافيد' };
const OF = new Map(Object.entries(B).flatMap(([d, l]) => l.split(' ').map((w) => [w, d])));
const plain = (w) => w.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا');
export const brands = (s) => String(s || '').replace(/[\p{L}\u064B-\u0652]+/gu, (w) => {
  const x = plain(w);
  if (OF.has(x)) return OF.get(x);
  const m = x.match(/^(و?(?:ال|بال|لل|ل|ب)?)(.{4,})$/u);   // «والبروفين», «لزاريلتو»
  return m && m[1] && OF.has(m[2]) ? `${m[1].startsWith('و') ? 'و' : ''}${/ل$/.test(m[1]) && /ال|لل/.test(m[1]) ? (/لل/.test(m[1]) ? 'للـ ' : /ب/.test(m[1]) ? 'بالـ ' : 'الـ ') : /ب$/.test(m[1]) ? 'بـ ' : /ل$/.test(m[1]) ? 'لـ ' : ' '}${OF.get(m[2])}` : w;
});
