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
      unit: 'mcg/mL', lo: 10, hi: 20, k: 0.25,                // THEO 12.2: bronchodilation over 5 to 20 mcg/mL, adverse reactions rise above 20, a peak of 10 to 15 keeps the risk smallest. 10 to 20 is the game's strip
      n0: 58, dose: 22, chew: 0.5,
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=b0d5d1cd-c79b-4229-929c-2eb3e4f43298',
      ph: [
        { e: 0.85, inh: 0, prop: 'cig', t: 'أبو سامي بيدخّن', s: 'باكيت كل يوم، ومن سنين',
          why: 'الدخان inducer لـ CYP1A2: إنزيمات أكتر، فالدوا كان يخلص أسرع بحوالي 50%.' },   // FDA: smoking = 1A2 inducer · THEO: clearance up about 50% in young adult smokers
        { e: 0.6, er: 0.045, inh: 0, prop: 'nocig', t: 'ترك الدخان!', s: 'أسبوع كامل بدون ولا سيجارة',
          why: 'لما ترك الدخان قلّت الإنزيمات شوي شوي: بعد أسبوع الـ clearance بينزل حوالي 40%، فالمستوى بيطلع على نفس الجرعة.' },   // THEO: one week without tobacco lowers clearance about 40%
        { e: 0.6, inh: 0.47, drug: 'Ciprofloxacin', prop: 'pill', t: 'بلّش Ciprofloxacin', s: 'انكتبله عشان التهاب',
          why: 'Ciprofloxacin هو inhibitor لـ CYP1A2: قعد بفم الإنزيم وسكّره، فالمستوى بيزيد حوالي 40%.' }   // FDA: moderate 1A2 inhibitor · THEO table II: 40% increase
      ],
      low: { t: 'ضاق نفَس أبو سامي', s: 'الدوا ضل قليل بدمه، فرجعت أزمة الربو.' },
      high: { t: 'أبو سامي تسمّم', s: 'فوق 20 mcg/mL بييجي استفراغ، ودقات قلب مش منتظمة، وممكن تشنّجات.' },   // THEO: persistent vomiting, cardiac arrhythmias, intractable seizures above 20
      win: { t: 'أبو سامي بيتنفّس مرتاح', s: 'ضلّيت جوّا النافذة مع إنه الكبد تغيّر عليك مرتين.' },
      real: 'بالحقيقة الحبة ما بتهرب. الصيدلي بيسأل عن الدخان، وبيوصّي الفريق يقيسوا المستوى ويعدّلوا الجرعة معه. والنشرة بتفضّل أعلى مستوى (peak) يكون بين 10 و15، مش لحد 20.'   // THEO 12.2
    },
    {
      id: 'tac', drug: 'Tacrolimus', iso: '3A4',              // FDA: sensitive CYP3A substrate · TAC 12.3: CYP3A4 and CYP3A5
      who: 'سلمى', age: 34, job: 'زارعة كلية من 6 شهور', organ: 'kidney', look: 'salma',
      unit: 'ng/mL', lo: 5, hi: 15, k: 0.25,                  // TAC table 1: kidney transplant with azathioprine, months 4 to 12: 5 to 15 ng/mL
      n0: 40, dose: 19, chew: 0.5,
      src: 'https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=7f667de1-9dfa-4bd6-8ba0-15ee2d78873b',
      ph: [
        { e: 0.5, inh: 0, prop: 'pill', t: 'سلمى ماشية عالعلاج', s: 'بيحمي الكلية الجديدة من مناعتها',
          why: 'Tacrolimus بيتكسّر بإنزيمات CYP3A، وهون كانت على عددها العادي.' },
        { e: 1, er: 0.1, inh: 0, prop: 'herb', t: "بلّشت St. John's wort", s: 'عشبة أخدتها لحالها عشان مزاجها',
          why: "St. John's wort هي strong inducer لـ CYP3A: طلعت إنزيمات جديدة، فالمستوى نزل وخطر رفض الكلية زاد." },   // FDA: strong 3A inducer · TAC 7.2: lower troughs, higher risk of rejection
        { e: 0.5, er: 0.14, inh: 0.46, drug: 'Clarithromycin', prop: 'pill', t: 'وقّفت العشبة، وبلّشت Clarithromycin', s: 'انكتبلها عشان التهاب بالصدر',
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
      n0: 50, dose: 13, chew: 2.1, sick: true,                // PHE: hydroxylation is saturable at high levels; impaired liver function = early toxicity
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=db8c69b0-4697-433e-98c7-b0b2d2c52a83',
      ph: [
        { e: 0.95, inh: 0, prop: 'pill', t: 'خالد ماشي عالعلاج', s: 'بس كبده تعبان، وإنزيماته بطيئة',
          why: 'CYP2C9 هو الأساسي بتكسير Phenytoin، وعند مريض الكبد السمّية بتبيّن أبكر.' },
        { e: 0.95, inh: 0, dose: 18, prop: 'dose', t: 'الجرعة زادت شوي', s: 'زيادة صغيرة بس',
          why: 'الإنزيم بيشبع: لما يكون كل فم مليان، زيادة صغيرة بالجرعة بتعمل طلعة كبيرة بالمستوى.' },   // PHE: small incremental doses may produce substantial increases
        { e: 0.95, inh: 0.28, drug: 'Fluconazole', prop: 'pill', t: 'بلّش Fluconazole', s: 'انكتبله عشان التهاب فطري',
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
      id: 'lev', drug: 'Levothyroxine', who: 'رنا', age: 41, job: 'معها hypothyroidism', look: 'salma', col: { hijab: '#4F8F6B', gown: '#B8739A' },
      src: 'https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=a55e735f-a5b0-4b85-9fd7-3a4b6723a81b',
      ph: [
        { prop: 'pill', t: 'رنا أخدتها عالريق', s: 'قبل الفطور بساعة',
          why: 'Levothyroxine بينمص أغلبه بالـ jejunum وأول الـ ileum، وعالريق قبل الفطور بنص ساعة لساعة بيكون أحسن.' },   // LEV: majority absorbed from the jejunum and upper ileum; empty stomach, one-half to one hour before breakfast
        { ca: true, prop: 'ca', t: 'أخدت معها حبة كالسيوم', s: 'Calcium carbonate بنفس الوقت',
          why: 'Calcium carbonate بيمسك Levothyroxine بالأمعاء، فبيقل اللي بينمص. لازم بينهم 4 ساعات عالأقل.' }   // LEV: calcium carbonate may bind levothyroxine; at least 4 hours apart
      ],
      low: { t: 'رنا ضلّت تعبانة وبردانة', s: 'الكالسيوم مسك الدوا قبل ما يوصل للدم.' },
      win: { t: 'رنا رجعتلها طاقتها', s: 'مرقت من بين الكالسيوم ووصلت للزغابات.' },
      real: 'بالحقيقة ما في تصويب. الصيدلي بيفصل بين الدوائين 4 ساعات عالأقل.'
    }
  ],

  /* Stage 4, the blood and the receptor (engine /games/trip-blood.js). Two halves (ph):
     stock = molecules to spend, kid = how many a second the kidney takes, off = how fast the receptors let go, every / v = how often and
     how fast receptors pass, rival = share of receptors already taken by the other molecule, b2 = share of β2 among them, alb = seconds between
     albumins, sway = receptors turn. NAL / MET / LOS = the US labels on DailyMed (`src`). The 50% mark and the speeds are the game's own. */
  blood: [
    {
      id: 'nal', drug: 'Naloxone', who: 'وائل', age: 37, job: 'جرعة Morphine زيادة، ونفسه بيوقف', organ: 'lung', look: 'khaled', col: { gown: '#5F8F9E' }, rival: 'Morphine', rc: '#3FA88A', start: 0, sick0: 0.3,
      src: 'https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=c7fa8d4f-28a7-4ef5-aef8-cbd4328ce599',
      ph: [
        { stock: 14, kid: 0.1, off: 3.6, every: 1.7, v: 135, rival: 0.85, gain: 17, prop: 'pill', t: 'وائل وصل الطوارئ', s: 'Morphine ماسك مستقبلاته',
          why: 'Naloxone هو opioid antagonist: بينافس Morphine على نفس المستقبلات (أهمها mu) وبيطرده، فبيرجع التنفّس.' },   // NAL: competes for the mu, kappa and sigma receptor sites; reverses respiratory depression
        { stock: 14, kid: 0.3, off: 5.6, every: 1.6, v: 145, rival: 1, gain: 16, sway: 0.5, prop: 'dose', t: 'المفعول بيخلص، وهاي جرعة تانية', s: 'وMorphine لسا بالدم',
          why: 'مفعول الـ opioid ممكن يطوّل أكتر من Naloxone، فبيضل المريض تحت المراقبة وبيتكرر إعطاؤه حسب الحاجة.' }   // NAL: duration of some opioids may exceed naloxone's; continued surveillance, repeated doses
      ],
      low: { t: 'رجع نفَس وائل يوقف', s: 'Morphine رجع مسك المستقبلات قبلك.' },
      high: { t: 'وائل تعب', s: '' },
      win: { t: 'وائل فتّح عينيه وبيتنفّس', s: 'طردت Morphine وضلّيت ماسك محلّه.' },
      real: 'بالحقيقة ما بيكفي إنه يصحى. الفريق بيراقبه، لأنه Naloxone بيخلص وMorphine ممكن يرجع يمسك.'
    },
    {
      id: 'mto', drug: 'Metoprolol', who: 'منى', age: 61, job: 'بعد احتشاء قلب (MI)', organ: 'lung', look: 'salma', col: { hijab: '#7A6A58', gown: '#6E8FB5' }, b: true, start: 55,
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d62a972a-bc45-4582-9701-bed27a1a9e4d',
      ph: [
        { stock: 14, kid: 0.1, off: 3.6, every: 1.55, v: 140, b2: 0.3, gain: 16, prop: 'pill', t: 'منى ماشية على Metoprolol', s: 'بيهدّي قلبها من مستقبلات β1',
          why: 'Metoprolol بيفضّل β1 بالقلب (cardioselective)، فبيبطّئ النبض.' },   // MET 12.1: beta1-selective; slows the sinus rate
        { stock: 20, kid: 0.1, off: 4, every: 1.25, v: 165, b2: 0.5, gain: 17, sway: 0.4, prop: 'pill', t: 'بلّشت Paroxetine', s: 'فصار Metoprolol بدمها ضعف تقريباً',
          why: 'Paroxetine هو CYP2D6 inhibitor، فمستوى Metoprolol بيتضاعف تقريباً، ومع العالي بتقل الانتقائية وبيمسك β2 اللي بالقصبات.' }   // MET 7.3: strong CYP2D6 inhibitors such as paroxetine about double levels, less cardioselectivity; 12.1: also inhibits beta2, chiefly bronchial and vascular
      ],
      low: { t: 'قلب منى رجع يسرّع', s: 'ما مسكت β1 كفاية.' },
      high: { t: 'ضاق نفَس منى', s: 'مسكت β2 كتير، فالقصبات ما قدرت ترتخي.' },
      win: { t: 'قلب منى هادي ونفَسها مرتاح', s: 'مسكت β1 وتركت β2.' },
      real: 'بالحقيقة الانتقائية مش مطلقة. عشان هيك بيتجنّبوا الـ beta-blockers بشكل عام مع أمراض تشنّج القصبات، وبينتبهوا لـ CYP2D6 inhibitors.'   // MET 5.3
    },
    {
      id: 'los', drug: 'Losartan', who: 'أبو خالد', age: 55, job: 'ضغطه عالي', organ: 'kidney', look: 'sami', col: { hair: '#6B6560', gown: '#A5785A' }, rival: 'Angiotensin II', rc: '#5E8FE0', start: 50,
      src: 'https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=d6ba182e-b768-4913-8688-7f29676b05c9',
      ph: [
        { stock: 14, kid: 0.1, off: 3.4, every: 1.7, v: 130, rival: 0.3, alb: 7, gain: 16, prop: 'pill', t: 'أبو خالد أخد Losartan', s: 'لازم يسكّر AT1 قبل Angiotensin II',
          why: 'Losartan بيمسك مستقبل AT1، فما بيقدر Angiotensin II يضيّق الأوعية ولا يطلّع aldosterone.' },   // LOS 12.1
        { stock: 15, kid: 0.14, off: 3.9, every: 1.6, v: 140, rival: 0.6, alb: 3.4, gain: 17, sway: 0.4, prop: 'alb', t: 'الألبومين حواليك من كل جهة', s: 'بس 1.3% من Losartan بيضل حر',
          why: 'Losartan مرتبط كتير ببروتينات الدم وأهمها الألبومين، والحر حوالي 1.3% بس. والحر لحاله هو اللي بيوصل المستقبل.' }   // LOS 12.3: highly bound, primarily albumin; free fraction 1.3%
      ],
      low: { t: 'ضغط أبو خالد رجع طلع', s: 'Angiotensin II سبقك على المستقبلات.' },
      high: { t: 'أبو خالد تعب', s: '' },
      win: { t: 'ضغط أبو خالد نزل', s: 'فلتّ من الألبومين ومسكت AT1.' },
      real: 'بالحقيقة الارتباط بيفك وبيرجع كل الوقت: كل ما طلع جزيء حر من الدم، الألبومين بيترك غيره.'
    }
  ],

  /* Stage 5, the kidney (engine /games/trip-kidney.js). Two halves (ph): f = share of the blood's molecules filtered each second,
     pull = how hard the doors take molecules back, ion = the urine is alkaline and the drug is charged. n0, dose in molecules, k as in the liver.
     LIT / DIG / SAL = the US labels on DailyMed (`src`). */
  kidney: [
    {
      id: 'lit', drug: 'Lithium', who: 'ريم', age: 32, job: 'معها bipolar disorder', organ: 'brain', look: 'salma', col: { hijab: '#55709A', gown: '#B98F5A' }, unit: 'mEq/L', dp: 2, lo: 0.6, hi: 1.2, k: 0.02, n0: 44, dose: 13,   // LIT: maintenance 0.6 to 1.2 mEq/L
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5e18d105-662d-4729-aa81-00be7472adde',
      ph: [
        { f: 0.19, pull: 0.55, prop: 'pill', t: 'ريم ماشية على Lithium', s: 'كله تقريباً بيطلع من الكلية',
          why: 'Lithium ما بيتكسّر بالكبد، وطريقه للخروج هو البول، فالكلية هي اللي بتحدد مستواه.' },   // LIT: primarily excreted in urine
        { f: 0.12, pull: 1.35, prop: 'pill', t: 'بلّشت diuretic للضغط', s: 'فخسر جسمها صوديوم',
          why: 'الـ diuretic بيخسّر الجسم صوديوم، فبيقل الـ clearance تبع Lithium وبيرجع منه أكتر للدم.' }   // LIT: diuretic-induced sodium loss may reduce the renal clearance of lithium
      ],
      low: { t: 'مزاج ريم رجع يتقلّب', s: 'المستوى ضل تحت 0.6 mEq/L.' },
      high: { t: 'ريم تسمّمت', s: 'من 1.5 mEq/L بتبلّش السمّية: رجفة، إسهال، استفراغ، ونعس.' },   // LIT: toxic at or above 1.5 mEq/L; diarrhea, vomiting, drowsiness, lack of coordination
      win: { t: 'ريم مستقرة', s: 'مسكت المستوى حتى مع الـ diuretic.' },
      real: 'بالحقيقة المسافة بين العلاج والسمّ قصيرة. الصيدلي بيوصّي يقيسوا المستوى أول ما يبلّش diuretic أو NSAID.'   // LIT: toxic close to therapeutic; monitor with diuretics, NSAIDs
    },
    {
      id: 'dig', drug: 'Digoxin', who: 'أبو ماهر', age: 74, job: 'معه ضعف بعضلة القلب', organ: 'kidney', look: 'sami', col: { gown: '#6C9A7B' }, unit: 'ng/mL', dp: 2, lo: 0.5, hi: 0.9, k: 0.0125, n0: 54, dose: 21,   // the HFrEF target, 0.5 to 0.9 ng/mL (`src2`) · DIG: below 0.5 diminished efficacy, above 2 ng/mL toxicity
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=9f5f6254-2b3a-46ce-9b55-e5826caeed91',
      src2: ['https://www.ccjm.org/content/91/8/489', 'مراجعة عن هدف Digoxin بضعف القلب'],   // Cleve Clin J Med 2024;91(8):489, table 1: 0.5 to 0.9 ng/mL in HFrEF (from the AHA/ACC guidelines); PMC8971068 says the same
      ph: [
        { f: 0.2, pull: 0.5, prop: 'pill', t: 'أبو ماهر ماشي على Digoxin', s: 'وكليته شغّالة منيح',
          why: '50 لـ 70% من Digoxin بيطلع زي ما هو بالبول، والـ clearance تبعه بيمشي مع الـ creatinine clearance.' },   // DIG: 50 to 70% excreted unchanged; renal clearance proportional to creatinine clearance
        { f: 0.07, pull: 0.5, prop: 'kid', t: 'كليته ضعفت', s: 'نص الفلاتر وقفت، والجرعة نفسها',
          why: 'لما الفلترة تقل، Digoxin بيضل بالدم وبيتراكم مع كل حبة، عشان هيك جرعته بتكون أقل مع ضعف الكلى.' }   // DIG: impaired renal function requires smaller than usual maintenance doses
      ],
      low: { t: 'قلب أبو ماهر ضعف', s: 'تحت 0.5 ng/mL مفعول Digoxin بيقل.' },
      high: { t: 'المستوى ضل فوق هدف أبو ماهر', s: 'فوق 0.9 ng/mL بيزيد الخطر مع ضعف القلب. والسمّية الواضحة أكتر فوق 2: استفراغ، تغيّر بالنظر، وعدم انتظام بالقلب.' },   // DIG: anorexia, nausea, vomiting, visual changes, cardiac arrhythmias
      win: { t: 'قلب أبو ماهر ماشي منيح', s: 'طلّعت Digoxin حتى والفلتر تعبان.' },
      real: 'بالحقيقة ما في مين يرسم حيطان. الصيدلي بيحسب الـ creatinine clearance وبيوصّي بجرعة أقل.'
    },
    {
      id: 'sal', drug: 'Aspirin (salicylate)', who: 'تامر', age: 24, job: 'أخد جرعة Aspirin كبيرة', organ: 'brain', look: 'khaled', col: { gown: '#C07A5A' }, unit: 'mcg/mL', lo: 0, hi: 300, k: 6, n0: 76, dose: 0, tox0: 0.1,   // SAL: above 300 mcg/mL clearly toxic
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=e85a2ba8-9d8a-4921-8a6d-5c04a0604926',
      ph: [
        { f: 0.075, pull: 1.3, prop: 'dose', t: 'تامر وصل متسمّم', s: 'المستوى فوق 300، وبوله حامضي',
          why: 'بالبول الحامضي الـ salicylate بيضل بدون شحنة، فبيرجع للدم: أقل من 5% من الـ clearance بيكون عن طريق الكلية.' },   // SAL: renal clearance of free salicylate <5% at low pH
        { f: 0.075, pull: 0, ion: true, prop: 'bic', t: 'أعطوه Sodium bicarbonate', s: 'فصار البول قلوي',
          why: 'لما pH البول يطلع فوق 6.5 الـ salicylate بيصير مشحون وما بيقدر يرجع (ion trapping)، فالـ clearance بيطلع من أقل من 5% لأكتر من 80%.' }   // SAL: above pH 6.5, from <5% to >80%; alkalinization is a key concept in overdose
      ],
      low: { t: 'تامر تعب', s: '' },
      high: { t: 'تامر دخل بخطر', s: 'المستوى ضل فوق 300 mcg/mL، وفوق 400 السمّية بتكون شديدة.' },   // SAL: severe toxic effects above 400
      win: { t: 'تامر طلع من الخطر', s: 'الـ salicylate انحبس بالبول وطلع.' },
      real: 'بالحقيقة هاد شغل الطوارئ: alkalinization of the urine من أهم خطوات علاج تسمّم الـ salicylate.'
    }
  ],

  /* Stage 1, making the tablet (engine /games/trip-pill.js). band = [time, lowest, highest] share of the drug released; best = what the auto-player makes.
     OND / MET / PAN = the US labels on DailyMed (`src`). */
  pill: [
    {
      id: 'ond', drug: 'Ondansetron', who: 'هبة', age: 41, job: 'بتاخد chemotherapy وغثيانها قوي', organ: 'stomach', look: 'salma', col: { hijab: '#B7657C', gown: '#7C8FB8' }, env: 'tongue', best: { d: 1, F: 0.4, c: 0 },
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=52dc6871-47d3-11dc-99cc-f742b487c00e',
      band: [[0, 0, 0.5], [0.12, 0.5, 1.03], [0.3, 0.88, 1.03], [1, 0.93, 1.03]],
      ph: [
        { prop: 'pill', t: 'هبة مش قادرة تبلع', s: 'بدها حبة تذوب عاللسان فوراً', why: 'حبة ODT فيها disintegrant وبتذوب عاللسان بثواني، وما بدها مي.' },   // OND: croscarmellose sodium; dissolve in seconds; does not require water
        { prop: 'pill', t: 'الحبة صارت عاللسان', s: 'لازم تفتّت بسرعة', why: 'الكبس القاسي أو الـ gel بيبطّئوا التفتّت، والكبس الخفيف كتير بيكسرها قبل ما توصل. عشان هيك بتنشال بلطف: بتفتح الغلاف وما بتكبسها منه.' }   // OND: do not push through the foil; gently remove
      ],
      low: { t: 'هبة ضلّت غثيانة', s: 'الحبة ما طلّعت الدوا بالسرعة اللي بدها إياها.' }, high: { t: 'الحبة طلعت غير المطلوب', s: 'شوف الخلطة والكبس.' }, win: { t: 'هبة ارتاحت', s: 'ذابت عاللسان بدون مي.' },
      real: 'بالحقيقة الصيدلي بيقول للمريض: إيدك ناشفة، قشّر الغلاف ولا تكبس الحبة منه.'
    },
    {
      id: 'met', drug: 'Metformin ER', who: 'أبو رامي', age: 58, job: 'معه Type 2 diabetes', organ: 'blood', look: 'sami', col: { gown: '#5F87B5' }, best: { d: 0, F: 0.55, c: 0 },
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4b163d1c-0bd6-4002-a954-b1b2cc8325bc',
      band: [[0, 0, 0.14], [0.25, 0.14, 0.44], [0.5, 0.33, 0.66], [1, 0.58, 0.9]],
      ph: [
        { prop: 'pill', t: 'أبو رامي بده حبة وحدة باليوم', s: 'فلازم تطلّع الدوا شوي شوي', why: 'بالـ extended-release الـ hydrophilic polymer بيشرب مي وبيصير gel، والدوا بيطلع منه ببطء بالـ diffusion.' },   // MET: dual hydrophilic polymer matrix; released slowly by diffusion through the gel matrix
        { prop: 'pill', t: 'نزلت الحبة عالمعدة', s: 'خلّيها ماسكة حالها', why: 'لو انكسرت أو انطحنت بيروح الـ matrix وبيطلع الدوا كله مرة وحدة، عشان هيك بتنبلع كاملة.' }   // MET: swallowed whole and never crushed or chewed
      ],
      low: { t: 'الدوا ضل محبوس', s: 'الحبة طلّعت أقل من اللي بده إياه أبو رامي.' }, high: { t: 'طلعت الجرعة كلها بسرعة', s: 'جرعة يوم كامل طلعت مرة وحدة.' }, win: { t: 'سكر أبو رامي ماشي منيح', s: 'الـ gel طلّع الدوا على مهله.' },
      real: 'بالحقيقة ممكن يشوف المريض كتلة طرية بالبراز تشبه الحبة. هاد الـ gel الفاضي، والدوا طلع منه.'   // MET: eliminated in the feces as a soft, hydrated mass
    },
    {
      id: 'pan', drug: 'Pantoprazole', who: 'لينا', age: 29, job: 'معها ارتجاع بالمريء', organ: 'stomach', look: 'salma', col: { hijab: '#6A8F7A', gown: '#C98AA0' }, labile: true, best: { d: 0.85, F: 0.5, c: 1 },
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=08098cb2-c048-4640-f387-6beec4a38936',
      band: [[0, 0, 0.08], [0.5, 0, 0.12], [0.58, 0, 0.75], [0.76, 0.55, 1.03], [1, 0.8, 1.03]],
      ph: [
        { prop: 'pill', t: 'Pantoprazole بيخاف من الحمض', s: 'لازم يوصل الأمعاء سليم', why: 'كل ما نزل الـ pH بيتكسّر Pantoprazole أسرع: نصه بيروح بحوالي 2.8 ساعة على pH 5، و220 ساعة على pH 7.8.' },   // PAN: degradation half-life 2.8 h at pH 5, 220 h at pH 7.8
        { prop: 'pill', t: 'نزلت الحبة بالحمض', s: 'هلأ بيبيّن شغل الغلاف', why: 'الـ enteric coat بيصمد بالمعدة وبيذوب بالأمعاء، فالامتصاص بيبلّش بس بعد ما الحبة تطلع من المعدة.' }   // PAN: absorption begins only after the tablet leaves the stomach
      ],
      low: { t: 'لينا ضل معها الحرقان', s: 'ما طلع دوا كفاية بالأمعاء.' }, high: { t: 'الحمض وصل للدوا', s: 'الغلاف ناقص، فطلع الدوا بالمعدة وتكسّر.' }, win: { t: 'لينا ارتاحت من الحرقان', s: 'الغلاف وصّل الدوا للأمعاء سليم.' },
      real: 'بالحقيقة حبة الـ delayed-release ما بتنقسم ولا بتنمضغ ولا بتنطحن، عشان الغلاف يضل كامل.'   // PAN: do not split, chew, or crush
    }
  ],

  /* «الرحلة الكاملة» (engine /games/trip-journey.js): one patient and one drug through the five stages. To add another journey, add an entry here
     (and its colour to COL / CAPS / MOLC of the five engines). Each stage is a patient entry of that stage's own kind; the liver's is `like` one of `list`.
     ask = the pharmacist's question, by part of the round: o[0] is the right one (the screen shuffles them), ok / bad change the round at once.
     Every n0, dose, stock, speed and villus here is a number of the game, never of the label, and no dose is ever shown to the student.
     THEO = the same US label as above, each row opened and read 2027-01-02. */
  journey: [
    {
      id: 'theo', drug: 'Theophylline', who: 'أبو سامي', age: 58, job: 'معه ربو، ومدخّن', look: 'sami', mins: 'حوالي 4 دقايق',
      src: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=b0d5d1cd-c79b-4229-929c-2eb3e4f43298',
      pill: {
        organ: 'lung', best: { d: 0, F: 0.55, c: 0 }, band: [[0, 0, 0.14], [0.25, 0.14, 0.44], [0.5, 0.33, 0.66], [1, 0.58, 0.9]],
        ph: [
          { prop: 'pill', t: 'أبو سامي بده extended-release', s: 'حبة تطلّع الدوا على مهلها' },   // THEO: matrix tablet, hypromellose among its inactive ingredients
          { prop: 'pill', t: 'نزلت الحبة عالمعدة', s: 'خلّيها ماسكة حالها',
            ask: { s: 'الحبة كبيرة على أبو سامي، وبيسأل: «بطحنها؟»', q: 'شو بتقترح عليه؟',
              o: ['ما تنطحن ولا تنمضغ، وممكن تنقسم عالخط', 'تنطحن عادي، بس لازم يشربها فوراً مع مي', 'يمضغها منيح، وبعدها يشرب كاسة مي كبيرة'],
              why: 'الطحن أو المضغ ممكن يطلّع Theophylline بسرعة ويعمل تسمّم. والحبة اللي عليها خط ممكن تنقسم.',   // THEO: not to be chewed or crushed, rapid release with the potential for toxicity; the scored tablet may be split
              bad: function (G) { G.k *= 1.55; G.fast = 1; } } }
        ],
        low: { t: 'الدوا ضل محبوس بالحبة', s: 'طلع أقل من اللي بده إياه أبو سامي.' }, high: { t: 'الحبة طلّعت الدوا بسرعة', s: 'المفروض يطلع شوي شوي على مدار اليوم.' }
      },
      gut: {
        ph: [
          { prop: 'pill', t: 'الحبة بمعدة أبو سامي', s: 'ولازم توصل الأمعاء',
            ask: { s: 'يوم بياخد الحبة عالريق، ويوم بعد الأكل.', q: 'شو بتقترح عليه؟',
              o: ['يثبت على طريقة وحدة، والأحسن مع الأكل', 'يبدّل بينهم عادي، المهم ما ينسى ولا حبة', 'ياخدها عالريق بس باليوم اللي نفَسه ضايق'],
              why: 'النشرة بتوصّي تنأخذ مع الأكل، والأهم تكون كل مرة بنفس الطريقة: يا دايماً مع الأكل، يا دايماً عالريق.',   // THEO: recommended with meals; consistently with food or consistently fasted
              ok: function (G, q) { q.vil = 47; }, bad: function (G, q) { q.vil = 68; } } }
        ],
        low: { t: 'ما وصل دوا كفاية للدم', s: 'أغلب الجزيئات مرقت عن الزغابات.' }
      },
      liver: {
        like: 'theo', ph: [{ e: 1.5 }, { e: 0.9 }, { e: 0.9, inh: 0.62 }],   // the label's own share: a week without tobacco, 40% less. Higher than the liver stage's, so a weak dose from the gut is felt here
        ask: {
          1: { s: 'أبو سامي صارله أسبوع بدون ولا سيجارة.', q: 'شو بتوصّي الفريق؟',
            o: ['يقيسوا المستوى، وممكن الجرعة لازم تنزل', 'يزيدوا الجرعة، لأن رئته صارت أنضف', 'يضلّوا على نفس الجرعة وبدون أي قياس'],
            why: 'أسبوع بدون دخان بينزّل الـ clearance حوالي 40%، فالمستوى بيطلع. النشرة بتطلب ننتبه لتنزيل الجرعة ونقيس المستوى كتير.',   // THEO: one week of abstinence, about 40% less clearance; careful attention to dose reduction and frequent monitoring
            ok: function (G) { if (G.C > 12) G.dose = Math.round(G.dose * 0.77); } },   // the team measured first: a level that is already low keeps its dose
          2: { s: 'انكتبله Ciprofloxacin عشان التهاب.', q: 'شو بتوصّي الفريق؟',
            o: ['نبلّغ الطبيب، ونقيس المستوى، وتتعدّل الجرعة', 'ياخد الدوائين، بس يكون بينهم ساعتين عالأقل', 'تزيد جرعة Theophylline طول فترة الالتهاب'],
            why: 'Ciprofloxacin بيسكّر CYP1A2، فالمستوى بيزيد حوالي 40%. والنشرة بتطلب قياس المستوى لما ينضاف دوا بيغيّر الـ clearance.',   // THEO table II: 40% increase; measure when a drug of table II is added
            ok: function (G) { if (G.C > 12) G.dose = Math.round(G.dose * 0.8); } }
        }
      },
      blood: {
        organ: 'lung', T: 32, start: 54, enz: true, b: true, rc: '#E59A4B', lb: ['PDE III', 'Adenosine'], pass: 'هاد مستقبل Adenosine، خليه يمرق',
        ph: [
          { kid: 0.06, off: 3.7, every: 1.5, v: 138, b2: 0.22, gain: 17, prop: 'pill', t: 'الهدف: إنزيم PDE III', s: 'بعضلات القصبات',   // THEO: studies in animals suggest bronchodilation through PDE III and, less, PDE IV
            ask: { s: 'أبو سامي بيستفرغ من الصبح، وكذا مرة.', q: 'شو بتوصّي الفريق؟',
              o: ['تتوقّف الجرعة الجاي، وينقاس المستوى فوراً', 'تنعاد الجرعة اللي استفرغها، ونكمّل عادي', 'ياخد دوا للغثيان، ويضل على نفس الجرعة'],
              why: 'الاستفراغ المتكرر ممكن يكون علامة تسمّم، حتى لو شاكّين بسبب تاني. عشان هيك بتتوقّف الجرعات وبينقاس المستوى فوراً.',   // THEO: repetitive vomiting, even if another cause may be suspected: withhold additional doses, measure the level immediately
              ok: function (G, q) { q.b2 = 0.18; }, bad: function (G, q) { q.b2 = 0.45; } } }   // THEO: some adverse effects go with PDE III inhibition and adenosine antagonism
        ],
        low: { t: 'ضاق نفَس أبو سامي', s: 'ما مسكت PDE III كفاية، فالقصبات ما توسّعت.' },
        high: { t: 'أبو سامي تعب', s: 'مسكت مستقبلات Adenosine كتير، وهي مربوطة بأعراض جانبية.' }
      },
      kidney: {
        organ: 'lung', calm: true, T: 30, n0: 40,
        ph: [
          { f: 2.3, pull: 0.45, prop: 'kid', t: 'آخر محطة: الكلية', s: 'أغلبهم نواتج الكبد الرمادية',   // THEO: about 10% excreted unchanged, the remainder mainly as metabolites
            ask: { s: 'الـ creatinine عند أبو سامي طلع عالي شوي.', q: 'شو بتوصّي الفريق؟',
              o: ['ما في تعديل لهالسبب لحاله عند الكبار', 'تنزل جرعة Theophylline للنص من اليوم', 'يتوقّف Theophylline لحد ما ينزل الرقم'],
              why: 'حوالي 10% بس من Theophylline بيطلع زي ما هو بالبول، فالنشرة ما بتطلب تعديل الجرعة لضعف الكلى عند الكبار.',   // THEO: no dosage adjustment for renal insufficiency in adults and children over 3 months
              bad: function (G, q) { q.pull = 1; } } }
        ]
      }
    }
  ]
};
