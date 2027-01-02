/* «رحلة حبّة» data (2027-01-02): one entry per patient of the liver stage. Engine: /games/trip.js.
   Every enzyme, inducer, inhibitor and range comes from an official source that was opened; it is written beside the fact:
     FDA  = FDA table «Examples of Drugs that Interact with CYP Enzymes and Transporter Systems»
     THEO / TAC / PHE = the US labels on DailyMed (addresses in `src` below)
   What the game simplifies: one molecule on screen = `k` units of concentration, days are seconds, and the drug can steer
   (at the end of each round `real` says what a pharmacist does instead). The direction of every change is the label's.

   lo/hi   therapeutic range · k concentration per molecule · n0 molecules at the start · dose molecules per dose
   chew    seconds an enzyme is busy with one molecule (long = it saturates)
   ph[]    the three parts of a round: e = share of the enzyme's places that are filled (expression), er = how fast e moves,
           inh = share of the enzymes plugged by the inhibitor, dose = new dose size, prop = the little drawing on the card */
window.PD_TRIP = {
  fda: 'https://www.fda.gov/drugs/drug-interactions-labeling/healthcare-professionals-fdas-examples-drugs-interact-cyp-enzymes-and-transporter-systems',
  list: [
    {
      id: 'theo', drug: 'Theophylline', iso: '1A2',          // FDA: CYP1A2 substrate (moderate sensitive) · THEO: demethylation by P450 1A2
      who: 'أبو سامي', age: 58, job: 'معه ربو، ومدخّن', organ: 'lung', look: 'sami',
      unit: 'mcg/mL', lo: 10, hi: 20, k: 0.25,                // THEO: therapeutic range 10 to 20 mcg/mL
      n0: 58, dose: 15, chew: 0.75,
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=b0d5d1cd-c79b-4229-929c-2eb3e4f43298',
      ph: [
        { e: 0.85, inh: 0, prop: 'cig', t: 'أبو سامي بيدخّن', s: 'باكيت كل يوم، ومن سنين',
          why: 'الدخان inducer لـ CYP1A2: إنزيمات أكتر، فالدوا كان يخلص أسرع بحوالي 50%.' },   // FDA: smoking = 1A2 inducer · THEO: clearance up about 50% in young adult smokers
        { e: 0.4, er: 0.045, inh: 0, prop: 'nocig', t: 'ترك الدخان!', s: 'أسبوع كامل بدون ولا سيجارة',
          why: 'لما ترك الدخان قلّت الإنزيمات شوي شوي: بعد أسبوع الـ clearance بينزل حوالي 40%، فالمستوى بيطلع على نفس الجرعة.' },   // THEO: one week without tobacco lowers clearance about 40%
        { e: 0.4, inh: 0.5, drug: 'Ciprofloxacin', prop: 'pill', t: 'بلّش Ciprofloxacin', s: 'انكتبله عشان التهاب',
          why: 'Ciprofloxacin هو inhibitor لـ CYP1A2: قعد بفم الإنزيم وسكّره، فالمستوى بيزيد حوالي 40%.' }   // FDA: moderate 1A2 inhibitor · THEO table II: 40% increase
      ],
      low: { t: 'ضاق نفَس أبو سامي', s: 'الدوا ضل قليل بدمه، فرجعت أزمة الربو.' },
      high: { t: 'أبو سامي تسمّم', s: 'فوق 20 mcg/mL بييجي استفراغ، ودقات قلب مش منتظمة، وممكن تشنّجات.' },   // THEO: persistent vomiting, cardiac arrhythmias, intractable seizures above 20
      win: { t: 'أبو سامي بيتنفّس مرتاح', s: 'ضلّيت جوّا النافذة مع إنه الكبد تغيّر عليك مرتين.' },
      real: 'بالحقيقة الحبة ما بتهرب. الصيدلي بيسأل عن الدخان، وبيوصّي الفريق يقيسوا المستوى ويعدّلوا الجرعة معه.'
    },
    {
      id: 'tac', drug: 'Tacrolimus', iso: '3A4',              // FDA: sensitive CYP3A substrate · TAC 12.3: CYP3A4 and CYP3A5
      who: 'سلمى', age: 34, job: 'زارعة كلية من 6 شهور', organ: 'kidney', look: 'salma',
      unit: 'ng/mL', lo: 5, hi: 15, k: 0.25,                  // TAC table 1: kidney transplant with azathioprine, months 4 to 12: 5 to 15 ng/mL
      n0: 40, dose: 18, chew: 0.75,
      src: 'https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=7f667de1-9dfa-4bd6-8ba0-15ee2d78873b',
      ph: [
        { e: 0.45, inh: 0, prop: 'pill', t: 'سلمى ماشية عالعلاج', s: 'بيحمي الكلية الجديدة من مناعتها',
          why: 'Tacrolimus بيتكسّر بإنزيمات CYP3A، وهون كانت على عددها العادي.' },
        { e: 1, er: 0.1, inh: 0, prop: 'herb', t: "بلّشت St. John's wort", s: 'عشبة أخدتها لحالها عشان مزاجها',
          why: "St. John's wort هي strong inducer لـ CYP3A: طلعت إنزيمات جديدة، فالمستوى نزل وخطر رفض الكلية زاد." },   // FDA: strong 3A inducer · TAC 7.2: lower troughs, higher risk of rejection
        { e: 0.45, er: 0.14, inh: 0.72, drug: 'Clarithromycin', prop: 'pill', t: 'وقّفت العشبة، وبلّشت Clarithromycin', s: 'انكتبلها عشان التهاب بالصدر',
          why: 'Clarithromycin هو strong inhibitor لـ CYP3A: طلعة سريعة وحادّة بالمستوى.' }   // FDA: strong 3A inhibitor · TAC 5.11: rapid, sharp rise
      ],
      low: { t: 'جسم سلمى بلّش يرفض الكلية', s: 'المستوى ضل تحت 5 ng/mL، والمناعة رجعت تهاجم.' },
      high: { t: 'سلمى تسمّمت', s: 'المستوى العالي بيعمل رجفة وصداع، وبيأذي الكلية نفسها.' },   // TAC 5.5, 5.6, 10: tremors, headache, abnormal renal function
      win: { t: 'كلية سلمى بأمان', s: 'مرقت من inducer وبعده inhibitor، وضلّيت جوّا النافذة.' },
      real: 'بالحقيقة الحبة ما بتهرب. الصيدلي بيوصّي تبعد عن العشبة، ويقيسوا المستوى بدري وكتير مع أي inhibitor قوي.'
    },
    {
      id: 'phe', drug: 'Phenytoin', iso: '2C9',               // FDA: CYP2C9 substrate · PHE: mainly CYP2C9, less by CYP2C19
      who: 'خالد', age: 45, job: 'معه epilepsy، وكبده تعبان', organ: 'brain', look: 'khaled',
      unit: 'mcg/mL', lo: 10, hi: 20, k: 0.25,                // PHE: clinically effective total level 10 to 20 mcg/mL
      n0: 50, dose: 10, chew: 2.1, sick: true,                // PHE: hydroxylation is saturable at high levels; impaired liver function = early toxicity
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=db8c69b0-4697-433e-98c7-b0b2d2c52a83',
      ph: [
        { e: 0.62, inh: 0, prop: 'pill', t: 'خالد ماشي عالعلاج', s: 'بس كبده تعبان، وإنزيماته بطيئة',
          why: 'CYP2C9 هو الأساسي بتكسير Phenytoin، وعند مريض الكبد السمّية بتبيّن أبكر.' },
        { e: 0.62, inh: 0, dose: 15, prop: 'dose', t: 'الجرعة زادت شوي', s: 'زيادة صغيرة بس',
          why: 'الإنزيم بيشبع: لما يكون كل فم مليان، زيادة صغيرة بالجرعة بتعمل طلعة كبيرة بالمستوى.' },   // PHE: small incremental doses may produce substantial increases
        { e: 0.62, inh: 0.48, drug: 'Fluconazole', prop: 'pill', t: 'بلّش Fluconazole', s: 'انكتبله عشان التهاب فطري',
          why: 'Fluconazole هو inhibitor لـ CYP2C9 وCYP2C19: سكّر الأفواه اللي ضلّت فاضية.' }   // FDA: moderate 2C9, strong 2C19 inhibitor · PHE: raises levels
      ],
      low: { t: 'إجت خالد نوبة', s: 'المستوى ضل تحت 10 mcg/mL، فرجعت التشنّجات.' },
      high: { t: 'خالد تسمّم', s: 'عينيه بترجف (nystagmus) حوالي 20 mcg/mL، ومشيته بتختل (ataxia) حوالي 30.' },   // PHE: nystagmus about 20, ataxia about 30
      win: { t: 'خالد بدون ولا نوبة', s: 'مسكت دوا إنزيماته بتشبع بسرعة، وهاد أصعب واحد.' },
      real: 'بالحقيقة الجرعة بتزيد خطوات صغيرة مع قياس المستوى، وعند مريض الكبد بيقيسوا الـ free phenytoin.'   // PHE: monitor unbound levels in hepatic disease
    }
  ],

  /* Stage 2, the stomach and the gut (engine /games/trip-gut.js). Two doses a round (ph), the second with a mistake.
     acidLabile: acid eats it · needAcid: it only dissolves in acid · coat 1 = an intact enteric coat · broken = chewed granules ·
     acid = how strong the patient's acid is (1 = normal) · cola = a glass of non-diet cola comes · ca = calcium in the gut.
     OME / ITR / LEV = the US labels on DailyMed (`src`). The 50% that «reach the blood» is the game's own mark, not a label's number. */
  gut: [
    {
      id: 'ome', drug: 'Omeprazole', who: 'نور', age: 29, job: 'معها حرقة وGERD', look: 'salma', col: { hijab: '#3F6FA8', gown: '#C98A5B' }, acidLabile: true,
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=b43f6b44-9de3-4efb-a467-487aee28f6a0',
      ph: [
        { coat: 1, prop: 'pill', t: 'نور بلعت الكبسولة كاملة', s: 'حبيباتها عليها غلاف',
          why: 'Omeprazole بيخرب بالحمض، عشان هيك حبيباته مغلّفة (enteric-coated)، والامتصاص ببلّش بس تطلع من المعدة.' },   // OME: acid-labile; absorption begins only after the granules leave the stomach
        { coat: 0, broken: true, prop: 'chew', t: 'هالمرة مضغتها!', s: 'الغلاف انكسر، والحبيبات مكشوفة',
          why: 'لما مضغت الحبيبات راح الغلاف، فصار الحمض ياكل الدوا قبل ما يوصل الأمعاء.' }   // OME: swallowed whole; the pellets should not be chewed or crushed
      ],
      low: { t: 'رجعت الحرقة لنور', s: 'ما وصل دوا كفاية للدم.' },
      win: { t: 'نور ارتاحت من الحرقة', s: 'وصّلت الدوا حتى وهو بدون غلاف.' },
      real: 'بالحقيقة الحبيبات ما بتنط. الصيدلي بيقول للمريض يبلعها كاملة، وإذا ما بيقدر بيفتحها على ملعقة applesauce بدون مضغ.'   // OME: applesauce, no chewing
    },
    {
      id: 'itr', drug: 'Itraconazole', who: 'أبو العبد', age: 63, job: 'معه التهاب فطري', look: 'sami', col: { gown: '#8A6FB0', hair: '#E8E8E6' }, needAcid: true,
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=68165d90-953c-e2f5-e053-2a91aa0ada25',
      ph: [
        { prop: 'pill', t: 'أبو العبد أخدها بعد الغدا', s: 'معدته مليانة أكل وحمض',
          why: 'كبسولات Itraconazole بدها حمض لتذوب، وأحسن امتصاص إلها بعد وجبة كاملة مباشرة.' },   // ITR: bioavailability maximal immediately after a full meal; reduced with reduced gastric acidity
        { acid: 0.12, cola: true, prop: 'noacid', t: 'صار ياخد دوا للحموضة', s: 'PPI نشّف الحمض من معدته',
          why: 'الـ PPI وH2 blockers بيقلّلوا الحمض فبيقل امتصاصه، ومشروب حامض زي كولا عادية (مش دايت) بيساعد.' }   // ITR: absorption reduced with PPIs / H2 antagonists; increased with an acidic beverage such as non-diet cola
      ],
      low: { t: 'الفطريات ضلّت عند أبو العبد', s: 'الكبسولة ما ذابت كفاية، فما انمصّت.' },
      win: { t: 'أبو العبد بلّش يتحسّن', s: 'عرفت إيمتى الحمض عدو وإيمتى صاحب.' },
      real: 'بالحقيقة الصيدلي بيسأل عن أدوية الحموضة قبل Itraconazole capsules، وبيوصّي تنبلع كاملة بعد وجبة.'
    },
    {
      id: 'lev', drug: 'Levothyroxine', who: 'هبة', age: 41, job: 'معها hypothyroidism', look: 'salma', col: { hijab: '#4F8F6B', gown: '#B8739A' },
      src: 'https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=a55e735f-a5b0-4b85-9fd7-3a4b6723a81b',
      ph: [
        { prop: 'pill', t: 'هبة أخدتها عالريق', s: 'قبل الفطور بساعة',
          why: 'Levothyroxine بينمص أغلبه بالـ jejunum وأول الـ ileum، وعالريق قبل الفطور بنص ساعة لساعة بيكون أحسن.' },   // LEV: majority absorbed from the jejunum and upper ileum; empty stomach, one-half to one hour before breakfast
        { ca: true, prop: 'ca', t: 'أخدت معها حبة كالسيوم', s: 'Calcium carbonate بنفس الوقت',
          why: 'Calcium carbonate بيمسك Levothyroxine بالأمعاء، فبيقل اللي بينمص. لازم بينهم 4 ساعات عالأقل.' }   // LEV: calcium carbonate may bind levothyroxine; at least 4 hours apart
      ],
      low: { t: 'هبة ضلّت تعبانة وبردانة', s: 'الكالسيوم مسك الدوا قبل ما يوصل للدم.' },
      win: { t: 'هبة رجعتلها طاقتها', s: 'مرقت من بين الكالسيوم ووصلت للزغابات.' },
      real: 'بالحقيقة ما في تصويب. الصيدلي بيفصل بين الدوائين 4 ساعات عالأقل.'
    }
  ]
};
