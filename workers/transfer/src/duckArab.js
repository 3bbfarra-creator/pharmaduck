// A drug written in Arabic letters, read by its sound (owner, 2026-12-31: «بنفع فانكومايسن؟»). The code knew some forty Arabic spellings, one by one,
// so to every check «الفانكومايسن» was no drug: his question on it with a penicillin allergy became «no alternative was found».
// latin('جرعة الفانكومايسن') → 'جرعة الـ vancomycin'. Names only, no facts. No DOM and no Node here.
const NAMES = `vancomycin teicoplanin linezolid daptomycin clindamycin metronidazole tinidazole gentamicin amikacin tobramycin streptomycin neomycin doxycycline tetracycline minocycline tigecycline imipenem meropenem ertapenem aztreonam cefazolin cefadroxil cefaclor cefixime cefdinir cefotaxime ceftazidime cefepime cefpodoxime cefprozil
oxacillin nafcillin cloxacillin dicloxacillin flucloxacillin piperacillin norfloxacin ofloxacin levofloxacin moxifloxacin ciprofloxacin didanosine piperazine gemifloxacin rifampicin isoniazid pyrazinamide ethambutol colistin chloramphenicol nitrofurantoin fluconazole itraconazole voriconazole ketoconazole clotrimazole miconazole nystatin terbinafine griseofulvin amphotericin caspofungin acyclovir valacyclovir ganciclovir oseltamivir ribavirin lamivudine tenofovir sofosbuvir zidovudine efavirenz ivermectin albendazole mebendazole praziquantel chloroquine hydroxychloroquine artemether quinine permethrin
metformin gliclazide glimepiride glibenclamide glipizide sitagliptin vildagliptin linagliptin saxagliptin empagliflozin dapagliflozin canagliflozin liraglutide semaglutide dulaglutide exenatide pioglitazone acarbose repaglinide insulin glargine glucagon levothyroxine carbimazole methimazole propylthiouracil
warfarin heparin enoxaparin rivaroxaban apixaban dabigatran edoxaban fondaparinux clopidogrel ticagrelor prasugrel alteplase tranexamic protamine
amlodipine nifedipine felodipine verapamil diltiazem captopril enalapril lisinopril ramipril perindopril losartan valsartan candesartan irbesartan telmisartan olmesartan sacubitril atenolol metoprolol bisoprolol propranolol carvedilol labetalol nebivolol esmolol timolol methyldopa hydralazine clonidine minoxidil prazosin doxazosin terazosin tamsulosin furosemide bumetanide torsemide hydrochlorothiazide chlorthalidone indapamide spironolactone eplerenone amiloride triamterene acetazolamide mannitol digoxin amiodarone dronedarone lidocaine flecainide propafenone sotalol adenosine procainamide quinidine nitroglycerin isosorbide ranolazine ivabradine atorvastatin rosuvastatin simvastatin pravastatin fluvastatin ezetimibe fenofibrate gemfibrozil dopamine dobutamine milrinone norepinephrine epinephrine phenylephrine vasopressin atropine
omeprazole esomeprazole lansoprazole pantoprazole rabeprazole ranitidine famotidine cimetidine sucralfate misoprostol metoclopramide domperidone ondansetron granisetron loperamide bisacodyl lactulose mesalamine sulfasalazine hyoscine mebeverine simethicone
paracetamol acetaminophen naproxen indomethacin meloxicam piroxicam celecoxib etoricoxib ketorolac ketoprofen mefenamic morphine codeine tramadol fentanyl oxycodone methadone pethidine buprenorphine naloxone naltrexone allopurinol febuxostat colchicine probenecid sumatriptan ergotamine
prednisolone prednisone dexamethasone hydrocortisone methylprednisolone betamethasone budesonide beclomethasone fluticasone mometasone triamcinolone salbutamol salmeterol formoterol terbutaline ipratropium tiotropium montelukast theophylline aminophylline omalizumab acetylcysteine bromhexine ambroxol guaifenesin dextromethorphan pseudoephedrine
loratadine desloratadine cetirizine levocetirizine fexofenadine chlorpheniramine diphenhydramine promethazine hydroxyzine
phenytoin carbamazepine oxcarbazepine valproate lamotrigine levetiracetam topiramate gabapentin pregabalin phenobarbital ethosuximide vigabatrin diazepam lorazepam clonazepam alprazolam midazolam zolpidem flumazenil fluoxetine sertraline paroxetine citalopram escitalopram fluvoxamine venlafaxine duloxetine desvenlafaxine mirtazapine bupropion trazodone amitriptyline nortriptyline imipramine clomipramine lithium haloperidol chlorpromazine risperidone olanzapine quetiapine clozapine aripiprazole ziprasidone paliperidone buspirone atomoxetine methylphenidate levodopa carbidopa bromocriptine cabergoline pramipexole ropinirole selegiline rasagiline entacapone amantadine donepezil rivastigmine galantamine memantine baclofen tizanidine
methotrexate cyclophosphamide cisplatin carboplatin oxaliplatin doxorubicin vincristine paclitaxel docetaxel fluorouracil capecitabine imatinib tamoxifen letrozole anastrozole bicalutamide trastuzumab rituximab azathioprine mercaptopurine mycophenolate tacrolimus sirolimus cyclosporine leflunomide infliximab adalimumab etanercept leucovorin ifosfamide bleomycin
estradiol progesterone levonorgestrel ethinylestradiol norethisterone medroxyprogesterone clomiphene oxytocin finasteride dutasteride sildenafil tadalafil vardenafil testosterone alendronate risedronate zoledronate denosumab raloxifene teriparatide calcitonin
propofol ketamine thiopental etomidate succinylcholine rocuronium vecuronium neostigmine pyridostigmine physostigmine edrophonium pilocarpine latanoprost isotretinoin tretinoin adapalene deferoxamine pralidoxime dimercaprol fomepizole sugammadex octreotide desmopressin`.split(/\s+/);

const MORE = { panadol: 'paracetamol', acamol: 'paracetamol', adrenaline: 'epinephrine', noradrenaline: 'norepinephrine', thyroxine: 'levothyroxine', nitroglycerine: 'nitroglycerin', augmentin: 'amoxiclav', lasix: 'furosemide', voltaren: 'diclofenac', concor: 'bisoprolol', plavix: 'clopidogrel' };

// the sound of a word: its consonants, the same for what is written «ث» or «ت», «ز» or «س»
const EN = (w) => w.toLowerCase().replace(/^x/, 's').replace(/^ps/, 's').replace(/ph/g, 'f').replace(/sch|ch|ck/g, 'k').replace(/th/g, 't').replace(/qu/g, 'k').replace(/x/g, 'ks').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/v/g, 'f').replace(/p/g, 'b').replace(/z/g, 's').replace(/j/g, 'g').replace(/[aeiouyhw]/g, '').replace(/(.)\1+/g, '$1');
const LET = { ب: 'b', پ: 'b', ت: 't', ث: 't', ط: 't', ج: 'g', غ: 'g', چ: 'g', د: 'd', ذ: 'd', ض: 'd', ر: 'r', ز: 's', س: 's', ص: 's', ظ: 's', ف: 'f', ڤ: 'f', ق: 'k', ك: 'k', ک: 'k', گ: 'g', ل: 'l', م: 'm', ن: 'n' };
const AR = (w) => Array.from(w).map((c) => LET[c] || (/[شحعخ]/.test(c) ? '#' : '')).join('').replace(/(.)\1+/g, '$1');
const BY = new Map();
NAMES.concat(Object.keys(MORE)).forEach((n) => { const k = EN(n); if (!BY.has(k)) BY.set(k, []); BY.get(k).push(n); });
// two drugs with one sound: told apart by their long vowels, or left as they are
const VOW = (w) => (w.match(/[اوي]/g) || []).map((c) => ({ ا: 'a', و: 'o', ي: 'i' })[c]).join(''), VEN = (w) => w.toLowerCase().replace(/[^aeiouy]/g, '').replace(/[ey]/g, 'i').replace(/u/g, 'o');
// how much of the vowels written is in the name, in order
const near = (a, b) => { let row = Array(b.length + 1).fill(0); for (const x of a) { const r = [0]; for (let j = 0; j < b.length; j++) r.push(x === b[j] ? row[j] + 1 : Math.max(row[j + 1], r[j])); row = r; } return a.length ? row[b.length] / a.length : 0; };
const plain = (w) => w.replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/[ةه]$/, '');
// words of the language and of the subject that sound like a drug
const NOT = new Set('سكرين فلورين بنسلين متوازن متوازين متوازيين متساوين متساويين ممتازين تيروزين تريازين قطبيين قطبين كاتبين انيسون يانسون توربين مدارين براسين ميزاني ميزانيات ادينوزيني تروبونين تايروسين جلايكوجين غلايكوجين جليكوجين غليكوجين هيروين رينين بطالة'.split(' '));
export function drugOf(word) {
  const w = plain(word);
  // written from another alphabet: long vowels, and no letter that only Arabic has
  // an article is no part of a name, unless the name itself starts so: «السرطان» is not losartan, and «فالسارتان» is valsartan
  const art = (w.match(/^(?:و|ف|ب|ك){0,2}ال|^لل/) || [''])[0], own = { ال: /^[ae]l/, بال: /^pal/, فال: /^val/ }[art];
  if (art && !(own && own.test((BY.get(AR(w)) || [''])[0]))) return '';
  if (w.length < 5 || /[عحخشئءؤ]/.test(w) || (w.slice(1).match(/[اوي]/g) || []).length < 2 || NOT.has(w) || NOT.has(w.replace(/^[وبفل]/, ''))) return '';
  const k = AR(w), l = k.length > 3 ? BY.get(k) : k.length === 3 ? (BY.get(k) || []).filter(() => w.length > 5) : null;
  if (!l || !l.length) return '';
  const v = VOW(w), s = l.map((n) => [near(v, VEN(n)), MORE[n] || n]).filter((x, i, a) => a.findIndex((y) => y[1] === x[1] && y[0] >= x[0]) === i).filter(([x]) => x >= 0.6).sort((a, z) => z[0] - a[0]);
  return s.length && (s.length === 1 || s[0][0] > s[1][0]) ? s[0][1] : '';
}
// skip(word): the code reads it already
export function latin(text, skip = () => false) {
  return String(text || '').replace(/[\u0621-\u0652\u067E\u0686\u06A4\u06A9\u06AF]{5,}/g, (w) => {
    if (skip(w)) return w;
    for (const [re, to] of [[/^/, ''], [/^وال/, 'والـ '], [/^بال/, 'بالـ '], [/^فال/, 'فالـ '], [/^ال/, 'الـ '], [/^لل/, 'للـ '], [/^و/, 'و'], [/^ل/, 'لـ '], [/^ب/, 'بـ ']]) {
      if (!re.test(w)) continue;
      const d = drugOf(w.replace(re, ''));
      if (d) return to === 'و' ? `و ${d}` : to + d;
    }
    return w;
  });
}
