/* PharmaDuck — Research Methodology Challenge data (تحدي الأساليب والبحث العلمي) — 2026-11-26
   Source: WHO/WPRO «Health Research Methodology: A guide for training in research methods» (2nd ed., 2001)
   and the course's past exams (final 2025, midterms 2025). Read by public/challenge/research.js.
   PD_RES_CHAPTERS: chapters · PD_RES_QBANK: stage questions {c, ch, l (1–4), sec (lesson section, 1-based), q, o, a, e}
   PD_RES_LESSONS: chapter notes · PD_RES_QUIZ: past-exam questions {g (group), q, o, a, e, tf?} */
(() => {
const Q = (ch, l, sec, q, o, a, e) => ({ c: 'res', ch, l, sec, q, o, a, e });
const Z = (g, q, o, a, e) => ({ g, q, o, a, e });
const TF = (g, q, t, e) => ({ g, q, o: ['True', 'False'], a: t ? 0 : 1, e, tf: 1 });

window.PD_RES_CHAPTERS = [
  { id: 'intro', t: 'Research & Scientific Methods', ar: 'البحث والمنهج العلمي', c: 'res' },
  { id: 'design', t: 'Research Strategies & Study Design', ar: 'استراتيجيات وتصاميم الدراسات', c: 'res' },
  { id: 'descr', t: 'Descriptive Epidemiology: Incidence & Prevalence', ar: 'الدراسات الوصفية: الحدوث والانتشار', c: 'res' },
  { id: 'exper', t: 'Experimental Studies & Clinical Trials', ar: 'الدراسات التجريبية والتجارب السريرية', c: 'res' },
  { id: 'sampling', t: 'Sampling Methods & Sample Size', ar: 'طرق اختيار العيّنة وحجمها', c: 'res' },
  { id: 'bias', t: 'Bias & Confounding', ar: 'التحيّز والعوامل المُربِكة', c: 'res' },
  { id: 'stats', t: 'Risk Measurement & Statistical Tests', ar: 'قياس الخطر والاختبارات الإحصائية', c: 'res' },
  { id: 'cause', t: 'Association & Causation', ar: 'الارتباط والسببية', c: 'res' },
  { id: 'ethics', t: 'Ethical Aspects of Health Research', ar: 'أخلاقيات البحث الصحي', c: 'res' },
  { id: 'proposal', t: 'Research Proposal & Literature Review', ar: 'مقترح البحث ومراجعة الأدبيات', c: 'res' }
];

window.PD_RES_QBANK = [
  /* ---------- 1. Research & scientific methods ---------- */
  Q('intro', 1, 1, 'Research is best defined as:', ['A quest for knowledge through diligent search, investigation or experimentation', 'Copying the findings of other scientists', 'Any personal opinion about a health problem', 'Collecting data without a question'], 0, 'تعريف الكتاب: سعي للمعرفة عبر البحث والتقصّي والتجربة، هدفه اكتشاف معرفة جديدة وتفسيرها.'),
  Q('intro', 1, 1, 'Health research mainly follows which philosophical approach?', ['Empirical', 'Theoretical', 'Deductive only', 'Historical'], 0, 'البحث الصحي empirical: مبني على الملاحظة والتجربة أكثر من النظرية.'),
  Q('intro', 1, 1, 'Research that is problem-oriented and directed towards solving an existing problem is:', ['Basic research', 'Applied research', 'Pure research', 'Theoretical research'], 1, 'Applied = موجّه لحل مشكلة موجودة. الـ Basic (pure) بدون هدف تطبيقي محدد.'),
  Q('intro', 1, 2, 'Reasoning that moves from the general to the specific is:', ['Inductive', 'Deductive', 'Empirical', 'Probabilistic'], 1, 'Deductive = من العام للخاص، والنتيجة لازمة من المقدّمات.'),
  Q('intro', 1, 4, 'Which is the FIRST step in the research process?', ['Survey of related literature', 'Identification of the problem', 'Data collection', 'Writing the hypothesis'], 1, 'أول خطوة دائماً تحديد المشكلة، بعدها مراجعة الأدبيات والأهداف.'),
  Q('intro', 2, 2, 'Health research depends almost entirely on which type of reasoning?', ['Deductive', 'Inductive', 'Syllogism', 'Algebraic'], 1, 'Inductive: من الخاص للعام، والنتيجة ممكن تكون غلط حتى لو المقدّمات صح، لهيك لازم نحسب حساب الصدفة.'),
  Q('intro', 2, 2, 'Deductive inferences are best suited to:', ['Theoretical research', 'Field surveys', 'Clinical trials', 'Case-control studies'], 0, 'الـ deductive ما فيها صدفة، فمناسبة للبحث النظري (theoretical).'),
  Q('intro', 2, 1, "The three linked categories of the 'health research triangle' are:", ['Biomedical, health services and behavioural research', 'Basic, applied and action research', 'Descriptive, analytical and experimental', 'Qualitative, quantitative and mixed'], 0, 'مثلث البحث الصحي: biomedical (الخلية) + health services (البيئة) + behavioural (سلوك الإنسان ومعتقداته).'),
  Q('intro', 2, 1, 'Quantification in empirical research is achieved by all of the following EXCEPT:', ['Measurement of variables', 'Estimation of population parameters', 'Statistical testing of hypotheses', 'Syllogism'], 3, 'الثلاث إجراءات: قياس المتغيرات، تقدير معالم المجتمع، واختبار الفرضيات إحصائياً. الـ syllogism منطق استنتاجي.'),
  Q('intro', 2, 2, "According to the manual, 'the force of advances in research' is:", ['Funding', 'Reasoning (inference)', 'Publication', 'Technology'], 1, 'الكتاب: Reasoning, or inference is the force of advances in research.'),
  Q('intro', 3, 3, "Lung cancer is far more frequent in smokers than in non-smokers, so smoking is suspected as a cause. This uses Mill's:", ['Method of difference', 'Method of agreement', 'Method of analogy', 'Concomitant variation'], 0, 'Method of difference: تكرار المرض مختلف جداً بين ظرفين وفي عامل موجود بواحد بس.'),
  Q('intro', 3, 3, "Goitre becomes more common as dietary iodine decreases. This is Mill's:", ['Method of agreement', 'Method of concomitant variation (dose-response)', 'Method of difference', 'Method of analogy'], 1, 'Concomitant variation = كل ما تغيّر العامل تغيّر المرض معه (dose-response).'),
  Q('intro', 3, 3, "Hepatitis A is linked with crowding, patient contact and poor sanitation, all of which favour virus spread. This is Mill's:", ['Method of analogy', 'Method of difference', 'Method of agreement', 'Concomitant variation'], 2, 'Method of agreement: عامل مشترك بعدة ظروف مختلفة كلها مرتبطة بالمرض.'),
  Q('intro', 3, 2, 'Which design elements protect the integrity of probability and prevent bias?', ['Representative sampling, randomization, control groups and blinding', 'Large posters and media coverage', 'Using only volunteers', 'Choosing cases the researcher knows'], 0, 'أهم عناصر التصميم: عيّنة ممثلة، توزيع عشوائي، مجموعة ضابطة، blinding، وطرق إحصائية.'),
  Q('intro', 4, 4, 'In the usual sequence from hypothesis generation to testing, which step comes right after case series?', ['Randomized trials', 'Cross-sectional surveys', 'Cohort studies', 'Meta-analysis'], 1, 'case series ← cross-sectional (توليد فرضيات) ← analytic (case-control, cohort) ← experiment.'),
  Q('intro', 4, 2, 'Why must chance be fully accounted for in health research?', ['Because inductive conclusions may be false even when the premises are true', 'Because deductive logic is always wrong', 'Because statistics are optional', 'Because samples are always biased'], 0, 'الاستدلال الاستقرائي ما بيضمن النتيجة، فلازم نقيس احتمال إن الصدفة هي السبب.'),
  Q('intro', 4, 3, "The similar distribution of hepatitis B infection and liver cancer suggesting a common cause is Mill's:", ['Method of difference', 'Method of agreement', 'Method of analogy', 'Method of concomitant variation'], 2, 'Analogy: توزيع مرض يشبه توزيع مرض ثاني فبنتوقع سبب مشترك.'),
  Q('intro', 4, 2, 'Which statement about hypotheses is CORRECT?', ['We prove hypotheses absolutely with inductive methods', 'We get closer to the truth by rejecting hypotheses and replacing them with more plausible ones', 'Hypotheses are random guesses', 'Descriptive studies always test hypotheses'], 1, 'ما بنقدر نثبت بشكل قاطع، بس بنقرب من الحقيقة برفض الفرضيات واستبدالها بأقوى منها.'),
  Q('intro', 4, 4, 'Which is NOT a quality of a successful research worker?', ['Perseverance and patience', 'Openness of mind', 'Rejecting criticism', 'Objectivity'], 2, 'الباحث الناجح بيتقبّل النقد المهني (receptivity to criticism).'),

  /* ---------- 2. Research strategies & study design ---------- */
  Q('design', 1, 5, 'To study the incidence of a disease we use:', ['Cohort study', 'Cross-sectional study', 'Case report', 'Ecological study'], 0, 'الـ cohort بتتابع أصحاء للمستقبل، فبتحسب الحالات الجديدة (incidence).'),
  Q('design', 1, 6, 'When you want to study the prevalence of a disease you should use:', ['Cross-sectional study', 'Case-control study', 'Cohort study', 'Case report'], 0, 'الـ cross-sectional لقطة بنقطة زمنية وحدة، فبتعطي prevalence.'),
  Q('design', 1, 4, 'When disease outcomes are rare we use:', ['Cohort study', 'Case-control study', 'Cross-sectional study', 'Field trial'], 1, 'بالـ case-control بنبدأ بالمرضى، فهي الأنسب للأمراض النادرة.'),
  Q('design', 1, 6, 'A study in which exposure and disease are measured at the same point in time is:', ['Cohort', 'Case-control', 'Cross-sectional', 'Randomized trial'], 2, 'Cross-sectional = التعرّض والمرض بنفس الوقت.'),
  Q('design', 1, 1, 'Bias is a:', ['Random error', 'Systematic error', 'Sampling fluctuation', 'Type II error'], 1, 'الـ bias خطأ منتظم بيميّل النتيجة لجهة وحدة.'),
  Q('design', 2, 1, 'The reliability of a sample is improved mainly by:', ['Selecting a larger sample', 'Using only hospital cases', 'Matching on all variables', 'Removing the control group'], 0, 'الـ reliability بتنقاس بالـ random error، وبتتحسن بزيادة حجم العيّنة. الـ validity بتتحسن بتجنّب الـ bias.'),
  Q('design', 2, 4, 'The main measure of association in a case-control study is:', ['Relative risk', 'Odds ratio', 'Incidence density', 'Attributable risk'], 1, 'ما في denominators بالـ case-control، فبنحسب odds ratio.'),
  Q('design', 2, 5, 'Which design can study several outcomes of the same exposure?', ['Case-control', 'Cohort', 'Case series', 'Ecological'], 1, 'الـ cohort بتتابع المعرّضين وبتشوف كل الأمراض اللي بتصير معهم.'),
  Q('design', 2, 2, 'Observational studies are characterised by:', ['The investigator assigns the exposure', 'We cannot control the environment of the study', 'Random allocation of treatment', 'Blinding of the drug'], 1, 'بالدراسات الملاحظة ما بنتدخل وما بنتحكم بالبيئة، بس بنراقب.'),
  Q('design', 2, 3, 'Which descriptive design carries the highest risk of bias and cannot estimate risk?', ['Case report / case series', 'Cohort study', 'Randomized trial', 'Cross-sectional survey'], 0, 'الـ case report/series فيها البسط بس (الحالات) بدون مجموعة ضابطة، فأعلى خطر bias.'),
  Q('design', 3, 5, 'A study builds exposed and unexposed groups of miners from old employment records and follows their mortality through national files. This is a:', ['Historical (retrospective) cohort study', 'Case-control study', 'Cross-sectional study', 'Clinical trial'], 0, 'Historical cohort: بنبني المجموعات من سجلات قديمة وبنكمل كأننا كنا موجودين من البداية.'),
  Q('design', 3, 5, 'Following patients diagnosed with breast cancer to see which factors affect survival is a:', ['Prognostic cohort study', 'Case-control study', 'Ecological study', 'Community trial'], 0, 'Prognostic cohort: مرضى مشخّصين، والنتيجة المهمة نجاة أو شفاء أو انتكاس.'),
  Q('design', 3, 6, 'Correlating per capita cigarette consumption of countries with their lung cancer mortality is an example of:', ['Cohort study', 'Ecological study', 'Case-control study', 'Clinical trial'], 1, 'وحدة الملاحظة دولة (grouped data) = ecological، وخطرها ecological fallacy.'),
  Q('design', 3, 4, 'In a case-control study, which is preferred as cases?', ['Prevalent long-standing cases', 'Incident (newly diagnosed) cases', 'Only fatal cases', 'Cases chosen by the interviewer'], 1, 'الحالات الجديدة أفضل، عشان ما يكون التعرّض صار بعد بداية المرض.'),
  Q('design', 3, 4, 'Pearl (1929) concluded that tuberculosis protects against cancer because his autopsy controls included many TB deaths. The error was in the:', ['Selection of controls', 'Sample size formula', 'Statistical test', 'Hypothesis wording'], 0, 'اختيار الـ controls أهم جزء بالـ case-control؛ مرضى السل كانوا يتشرّحوا أكثر فصاروا ممثلين زيادة.'),
  Q('design', 4, 6, 'Why are cross-sectional studies poor for diseases of short duration or high case fatality?', ['They only detect existing cases at one moment, so these cases are missed', 'They need very long follow-up', 'They cannot use questionnaires', 'They always use matching'], 0, 'لقطة وحدة بالزمن بتفوّت الأمراض القصيرة والقاتلة؛ مناسبة للمزمنة وغير القاتلة.'),
  Q('design', 4, 5, 'Which is a DISADVANTAGE of cohort studies?', ['They cannot show temporality', 'They are inefficient for rare conditions and suffer attrition', 'They cannot measure incidence', 'They cannot study several outcomes'], 1, 'الـ cohort طويلة ومكلفة، غير فعّالة للأمراض النادرة، وفيها انسحاب مشاركين.'),
  Q('design', 4, 4, 'A drawback of matching in a case-control study is that:', ['The matched variable can no longer be studied as a risk factor', 'It always increases precision', 'It removes all bias', 'It makes the study prospective'], 0, 'لو طابقنا على الحالة الاجتماعية مثلاً ما بنقدر ندرس تأثيرها على المرض.'),
  Q('design', 4, 6, "The 'ecological fallacy' means:", ['Attributing the characteristics of a group to the individuals in it', 'Losing participants during follow-up', 'Recalling exposure better among cases', 'Hospital admission differences'], 0, 'نعمّم خاصية المجموعة (مدينة، دولة) على الأفراد غلط.'),
  Q('design', 4, 2, 'Which ranks study designs by evidence for causality from strongest to weakest?', ['Experiment > cohort > case-control > cross-sectional', 'Cross-sectional > cohort > experiment > case-control', 'Case-control > experiment > cohort > cross-sectional', 'Case report > cohort > experiment > case-control'], 0, 'التجربة أقوى دليل، بعدها cohort، بعدها case-control، والـ cross-sectional مجرد إشارة.'),

  /* ---------- 3. Descriptive epidemiology ---------- */
  Q('descr', 1, 1, 'New cases of a disease occurring during a period among people at risk measure:', ['Prevalence', 'Incidence', 'Case fatality', 'Odds'], 1, 'Incidence = الحالات الجديدة فقط.'),
  Q('descr', 1, 2, 'All existing cases of a disease at a specific point in time measure:', ['Point prevalence', 'Cumulative incidence', 'Incidence density', 'Attack rate'], 0, 'Point prevalence = كل الحالات الموجودة (قديمة وجديدة) بنقطة زمنية.'),
  Q('descr', 1, 1, 'Cumulative incidence is:', ['A proportion between 0 and 1', 'A rate per person-time', 'Always larger than 1', 'The number of deaths'], 0, 'نسبة: حالات جديدة ÷ الأصحاء ببداية الفترة، فبين 0 و 1.'),
  Q('descr', 1, 2, 'Prevalence rates are typically obtained from:', ['Cross-sectional surveys', 'Randomized trials', 'Case reports', 'Cohort follow-up only'], 0, 'الانتشار بيطلع من المسوحات المقطعية (مثل national health surveys).'),
  Q('descr', 1, 4, 'Descriptive studies mainly describe:', ['The occurrence of an outcome by person, place and time', 'The causal effect of a randomised treatment', 'The odds of exposure in cases vs controls', 'Only the cost of care'], 0, 'الوصفية بتوصف حدوث المرض حسب الشخص والمكان والزمان، وبتولّد فرضيات.'),
  Q('descr', 2, 1, 'When follow-up time differs between individuals, the better incidence measure is:', ['Cumulative incidence', 'Incidence density (person-time)', 'Point prevalence', 'Crude rate'], 1, 'Incidence density بتحسب مدة متابعة كل شخص (person-years).'),
  Q('descr', 2, 1, 'If 100 people are followed for 6 months and 100 for 1 year, the total observation is:', ['200 person-years', '150 person-years', '100 person-years', '1800 person-years'], 1, '(100 × 0.5) + (100 × 1) = 150 person-years = 1800 person-months.'),
  Q('descr', 2, 2, 'When incidence and duration are stable, prevalence equals:', ['Incidence × duration', 'Incidence ÷ duration', 'Incidence − deaths', 'Duration ÷ incidence'], 0, 'P = I × D.'),
  Q('descr', 2, 2, 'Prevalence is especially valuable for:', ['Administrative planning of workload and services', 'Proving causation', 'Measuring the risk of getting a disease', "Testing a drug's efficacy"], 0, 'الانتشار بيحدد حجم العبء والخدمات المطلوبة و community diagnosis.'),
  Q('descr', 2, 4, 'A KAP survey (knowledge, attitudes, practice) is a type of:', ['Descriptive cross-sectional study', 'Clinical trial', 'Case-control study', 'Cohort study'], 0, 'الـ KAP survey مسح وصفي مقطعي، شائع بتنظيم الأسرة والخدمات.'),
  Q('descr', 3, 1, '1000 women were screened on 1 January and 40 had diabetes; 20 new cases appeared during the year. The cumulative incidence is about:', ['20 per 1000', '20.8 per 1000', '40 per 1000', '60 per 1000'], 1, '20 ÷ 960 (الأصحاء ببداية السنة) = 20.8 لكل 1000.'),
  Q('descr', 3, 2, 'In the same example (1000 women, 40 diabetic on 1 January), the point prevalence on 1 January is:', ['40 per 1000', '20 per 1000', '60 per 1000', '45 per 1000'], 0, '40 ÷ 1000.'),
  Q('descr', 3, 3, 'Incidence of a childhood disease stays stable while its prevalence falls over 10 years. A likely explanation is:', ['Recovery has become faster due to a new effective drug', 'The disease has become more chronic', 'Cases are immigrating into the area', 'Incidence is rising'], 0, 'الانتشار بينزل لما المدة تقصر: شفاء أسرع (أو وفيات أكثر، أو هجرة المرضى).'),
  Q('descr', 3, 3, 'Incidence is stable but prevalence is rising. The most likely explanation is:', ['The disease is becoming more fatal', 'A drug prolongs life without curing, so the disease is more chronic', 'Recovery is faster', 'Cases are leaving the area'], 1, 'مدة المرض صارت أطول (مزمن أكثر أو أقل قتلاً)، فالحالات بتتراكم.'),
  Q('descr', 4, 3, 'Incidence is increasing while prevalence is decreasing. This suggests the disease is:', ['Becoming shorter (more acute) or more fatal', 'Becoming more chronic', 'Disappearing', 'Being misdiagnosed less'], 0, 'حالات أكثر بس مدتها أقصر بكثير.'),
  Q('descr', 4, 3, 'Comparing crude death rates of two towns with different age structures may mislead. The usual remedy is:', ['Age standardization (or age-specific rates)', 'Using a larger font', 'Ignoring age', 'Adding more towns'], 0, 'الـ standardization أو الـ age-specific rates بتشيل تأثير اختلاف الأعمار.'),
  Q('descr', 4, 2, 'Which of these can change the prevalence of a disease?', ['A change in incidence', 'A change in disease duration', 'A change in disease classification', 'All of these'], 3, 'الانتشار بيتغير مع الحدوث، المدة، التدخلات، الهجرة، وتغيّر التصنيف.'),
  Q('descr', 4, 4, 'Case series represent only the numerator of disease occurrence, so they:', ['Should not be used to estimate risks', 'Give exact incidence rates', 'Prove causation', 'Replace cohort studies'], 0, 'ما في denominator (المجتمع المعرّض)، فما بنحسب منها risk؛ بس بتثير الشك وبتولّد فرضيات.'),

  /* ---------- 4. Experimental studies ---------- */
  Q('exper', 1, 1, 'In experimental studies we have:', ['Treatment groups only', 'Comparison groups only', 'Both treatment and comparison groups', 'Neither'], 2, 'التجربة فيها مجموعة علاج ومجموعة مقارنة (placebo أو أفضل علاج موجود).'),
  Q('exper', 1, 1, 'The people in our study whom we did not treat are called:', ['Non-sampling group', 'Comparison (control) group', 'Target population', 'Drop-outs'], 1, 'اللي ما أخذوا التدخّل = comparison/control group.'),
  Q('exper', 1, 1, 'The best epidemiological design to prove causation is:', ['Case series', 'Experiment (randomized trial)', 'Ecological study', 'Cross-sectional survey'], 1, 'التجربة لأن الباحث بيتحكم بالتعرّض ويوزّع عشوائياً.'),
  Q('exper', 1, 3, 'In a double-blind trial:', ['Both the patient and the evaluating investigator do not know the allocation', 'Only the statistician is blinded', 'The patient knows and the doctor does not', 'Nobody records the allocation'], 0, 'Double-blind = المريض والباحث اللي بيقيّم ما بيعرفوا مين أخذ شو.'),
  Q('exper', 1, 2, 'Phase I clinical trials are usually done on:', ['Healthy volunteers', 'Large numbers of patients', 'Whole communities', 'Animals only'], 0, 'Phase I: متطوعين أصحاء بجرعات صغيرة لدراسة الأمان والـ metabolism.'),
  Q('exper', 2, 2, 'The main purpose of Phase II trials is to:', ['Find the effective dose and assess efficacy and safety in selected volunteers', 'Monitor long-term effects after marketing', 'Get the regulatory licence in thousands of patients', 'Test toxicity in animals'], 0, 'Phase II: الفعالية والجرعة المناسبة (dose-response) والأمان.'),
  Q('exper', 2, 2, 'Results used by regulatory agencies to license a new drug come mainly from:', ['Phase I', 'Phase II', 'Phase III', 'Phase IV'], 2, 'Phase III على مرضى بعدد أكبر، ونتائجها أساس الترخيص.'),
  Q('exper', 2, 2, 'Phase IV trials are done:', ['After marketing, under normal field conditions', 'Before any animal testing', 'On healthy volunteers only', 'Only in the laboratory'], 0, 'Phase IV بالواقع بعد الترخيص: أعراض جانبية بعيدة المدى، قبول واستمرار.'),
  Q('exper', 2, 1, 'Random allocation of subjects mainly helps to:', ['Distribute known and unknown confounders evenly between groups', 'Increase the cost', 'Make blinding unnecessary', 'Guarantee that there is no bias at all'], 0, 'الـ randomization بتوزّع العوامل المربكة بالتساوي (بالمعدّل)، بس ما بتضمن غياب كل الـ bias.'),
  Q('exper', 3, 4, 'In a community trial of iron-fortified salt, control villagers buy the fortified salt from the nearby trial village. This problem is:', ['Contamination', 'Co-intervention', 'Attrition', 'Recall bias'], 0, 'Contamination = المجموعة الضابطة توصلها التدخّل.'),
  Q('exper', 3, 4, 'In a community intervention trial, the effective sample size is:', ['The number of communities randomised', 'The number of people in all communities', 'The number of interviewers', 'Always 100'], 0, 'الـ randomization على المجتمعات، فالعدد الفعلي = عدد المجتمعات (clustering effect).'),
  Q('exper', 3, 2, 'A trial testing whether a drug works under ideal, controlled conditions tests its:', ['Effectiveness', 'Efficacy', 'Acceptability', 'Cost'], 1, 'Efficacy = بظروف مثالية. Effectiveness = بالواقع.'),
  Q('exper', 3, 3, 'Why is the planned sample size of a trial often inflated by about 10%?', ['To compensate for attrition (drop-outs)', 'To make the trial longer', 'To include more investigators', 'To avoid ethical review'], 0, 'الانسحاب بيقلل القوة الإحصائية، فبنزيد العيّنة 10%.'),
  Q('exper', 4, 3, 'A trial is analysed repeatedly and stopped as soon as a significant difference appears. This is a:', ['Sequential trial (with an adjusted type I error)', 'Cross-over trial', 'Phase I trial', 'Quasi-experiment'], 0, 'Sequential trial، وتكرار النظر بالبيانات إله ثمن: تعديل الـ type I error.'),
  Q('exper', 4, 3, 'Who should know the treatment allocation during a double-blind trial, so it can be stopped early if needed?', ['An independent monitoring committee', 'The patients', 'The evaluating physician', 'Nobody at all'], 0, 'لجنة مستقلة بتراقب وبتوقف التجربة لو الفائدة واضحة أو الأعراض الجانبية كثيرة.'),
  Q('exper', 4, 4, 'An intervention study without random allocation of groups is a:', ['Quasi-experiment', 'Randomized controlled trial', 'Cohort study', 'Case report'], 0, 'Quasi-experiment = تدخّل بدون randomization كامل.'),
  Q('exper', 4, 1, 'The research that applies the laws at the time of the field study and controls everything about the study is:', ['Action research', 'Experimental research', 'Descriptive research', 'Historical research'], 1, 'السيطرة على كل شي = experimental.'),
  Q('exper', 4, 1, 'Even after randomisation, the groups should be compared at baseline because:', ['Chance imbalance in confounders may still occur', 'Randomisation always fails', 'Phase I rules require it', 'Blinding needs it'], 0, 'خصوصاً بالعيّنات الصغيرة ممكن يصير فرق بالصدفة، ولو صار بنعدّل إحصائياً.'),

  /* ---------- 5. Sampling ---------- */
  Q('sampling', 1, 2, 'Which of the following is a probability sampling method?', ['Judgment sampling', 'Systematic sampling', 'Quota sampling', 'Convenience sampling'], 1, 'Systematic عشوائية (probability)؛ الباقي non-probability.'),
  Q('sampling', 1, 3, 'Which is a non-probability sampling method?', ['Quota sampling', 'Stratified sampling', 'Cluster sampling', 'Simple random sampling'], 0, 'Quota: حصص بدون عشوائية.'),
  Q('sampling', 1, 2, 'Cluster, stratified and systematic sampling are types of:', ['Non-random sampling', 'Random (probability) sampling', 'Indirect sampling', 'Snowball sampling'], 1, 'كلها probability (random) sampling.'),
  Q('sampling', 1, 1, 'The sample population is:', ['The group of individuals asked to participate in the study', 'Everyone in the country', 'The list of all units', 'The control group only'], 0, 'Sample population = اللي بنطلب منهم يشاركوا فعلاً.'),
  Q('sampling', 1, 1, 'A list of all units of the population from which a sample is drawn is the:', ['Sampling frame', 'Sampling error', 'Questionnaire', 'Protocol'], 0, 'Sampling frame = القائمة الكاملة لوحدات المجتمع.'),
  Q('sampling', 2, 2, 'When the research population is heterogeneous, the most suitable method is:', ['Stratified sampling', 'Convenience sampling', 'Snowball sampling', 'Cluster sampling'], 0, 'بنقسمه لطبقات متجانسة ونسحب من كل وحدة.'),
  Q('sampling', 2, 2, 'A method that ensures proportional representation of all sections of the population is:', ['Simple random', 'Stratified', 'Quota', 'Convenience'], 1, 'Stratified بيضمن كل قسم (جنس، عمر...) ممثل بنسبته.'),
  Q('sampling', 2, 2, 'For a population of finite size with a full list, a preferred method is:', ['Systematic sampling', 'Snowball sampling', 'Purposive sampling', 'Quota sampling'], 0, 'Systematic: كل k-th اسم من القائمة.'),
  Q('sampling', 2, 1, 'A scientific definition of population is:', ['All the residents of a country', 'All people with specific characteristics, even if they are only 12', 'Only hospital patients', 'Any group larger than 1000'], 1, 'المجتمع علمياً = كل اللي عندهم الخصائص المحددة مهما كان عددهم.'),
  Q('sampling', 2, 3, 'Convenience sampling:', ['Increases the risk of bias', 'Is a probability method', 'Guarantees representativeness', 'Needs a sampling frame'], 0, 'بنختار الأسهل وصولاً، فالعيّنة غالباً مش ممثلة.'),
  Q('sampling', 3, 2, 'Each cluster in cluster sampling should ideally be:', ['Internally heterogeneous, like a small copy of the population', 'Internally homogeneous', 'Made of one person', "Chosen by the interviewer's judgment"], 0, 'الـ cluster مختلط من جوّا (مجتمع مصغّر)، عكس الـ strata المتجانسة من جوّا.'),
  Q('sampling', 3, 3, 'A researcher studying drug users asks each participant to refer other users. This is:', ['Snowball sampling', 'Stratified sampling', 'Systematic sampling', 'Cluster sampling'], 0, 'Snowball: كل مشارك بيدل على غيره، للفئات المخفية.'),
  Q('sampling', 3, 1, 'Studying the whole population instead of a sample is:', ['Faster and cheaper', 'More accurate, but takes a lot of time and resources', 'Less accurate', 'Never possible'], 1, 'الـ census أدق بس طويل ومكلف، والعيّنة أوفر.'),
  Q('sampling', 3, 2, 'Random sampling is helpful because it is:', ['Free from personal bias, reasonably accurate and economical', 'Always perfectly representative in small samples', 'Easier than every other method', 'Possible without a population list'], 0, 'العشوائية بتشيل التحيّز الشخصي؛ بالعيّنات الصغيرة ممكن ما تكون ممثلة تماماً.'),
  Q('sampling', 4, 4, 'To estimate a prevalence within ±5% with 95% confidence when no guess of p exists, use p =', ['50%', '10%', '95%', '5%'], 0, '50% بتعطي أكبر عيّنة (n = 385)، فهي الأأمن.'),
  Q('sampling', 4, 4, 'Halving the width of the confidence interval requires the sample size to be:', ['Doubled', 'Multiplied by 4', 'Halved', 'Unchanged'], 1, 'n = (z/δ)² p(1−p)، فلو δ صارت النص n بتصير 4 أضعاف.'),
  Q('sampling', 4, 4, 'For an analytical study, the sample size calculation needs:', ['α, β (power) and the minimum clinically important difference', 'Only the budget', 'Only the number of investigators', 'The final result'], 0, 'بنحدد الخطأين α و β والفرق الأدنى المهم سريرياً (δ).'),
  Q('sampling', 4, 1, 'A telephone survey of election opinions in a poor country gives wrong predictions mainly because of:', ['A biased sampling frame', 'Too large a sample', 'Using statistics', 'Blinding'], 0, 'قائمة أصحاب التلفونات بتمثل الأغنياء بس.'),
  Q('sampling', 4, 3, 'Qualitative research usually selects participants by:', ['Purposive (non-random) sampling', 'Simple random sampling of thousands', 'Systematic sampling only', 'Stratified sampling only'], 0, 'البحث النوعي بيختار المشاركين بقصد (purposive) حسب غنى معلوماتهم.'),

  /* ---------- 6. Bias & confounding ---------- */
  Q('bias', 1, 1, 'Bias differs from random error because bias:', ['Is systematic and repeats in the same direction', 'Disappears with a larger sample', 'Is always due to chance', 'Cannot affect odds ratios'], 0, 'الـ bias بيتكرر بنفس الاتجاه، وسببه التصميم.'),
  Q('bias', 1, 1, 'Increasing the sample size reduces:', ['Random error', 'Selection bias', 'Recall bias', 'Confounding'], 0, 'العيّنة الأكبر بتقلل الخطأ العشوائي بس، مش الـ bias.'),
  Q('bias', 1, 3, 'Cases remembering past exposures better than controls is:', ['Recall bias', "Berkson's bias", 'Non-response bias', 'Lead-time bias'], 0, 'Recall bias، وغالباً بيرفع الـ OR.'),
  Q('bias', 1, 4, 'A factor associated with both the exposure and the disease that distorts their relationship is a:', ['Confounder', 'Outcome', 'Sampling frame', 'Placebo'], 0, 'الـ confounder مرتبط بالاثنين ومش على الطريق بينهم.'),
  Q('bias', 2, 2, 'Hospital-based case-control studies are especially prone to:', ["Berkson's (admission rate) bias", 'Ecological fallacy', 'The Hawthorne effect only', 'Contamination'], 0, 'المريض بمرضين احتمال دخوله المستشفى أعلى، فبيطلع ارتباط وهمي.'),
  Q('bias', 2, 2, 'Mailed questionnaires returned by 85% of non-smokers but only 67% of smokers illustrate:', ['Non-response bias', 'Recall bias', 'Diagnostic bias', 'Confounding'], 0, 'اللي ما ردّوا مختلفين عن اللي ردّوا.'),
  Q('bias', 2, 3, 'Searching more intensively for bladder cancer in rubber workers than in other workers causes:', ['Diagnostic bias', 'Non-response bias', "Berkson's bias", 'Random error'], 0, 'معرفة التعرّض بتأثر على شدة البحث عن المرض = diagnostic bias.'),
  Q('bias', 2, 4, 'Which bias can often be corrected statistically if the needed data were collected?', ['Confounding', 'Selection bias', 'Recall bias', 'Non-response bias'], 0, 'الـ confounding الوحيد اللي بنقدر نعدّله بالتحليل.'),
  Q('bias', 3, 2, 'In a case-control study of coronary heart disease, early deaths are missed so only survivors are studied. This is:', ['Prevalence-incidence (Neyman) bias', 'Recall bias', 'Interviewer bias', 'Contamination'], 0, 'الحالات الشديدة اللي ماتت والخفيفة اللي شفيت بتضيع (selective survival).'),
  Q('bias', 3, 4, 'Alcohol appears linked to myocardial infarction (OR 2.26), but within smokers and within non-smokers OR = 1.0. Smoking is a:', ['Confounder', 'Effect of alcohol', 'Outcome', 'Random error'], 0, 'بعد التقسيم حسب التدخين اختفى الارتباط، فالتدخين هو السبب الحقيقي.'),
  Q('bias', 3, 3, 'Participants change their behaviour because they know they are being studied. This is the:', ['Hawthorne effect', 'Berkson effect', 'Placebo effect only', 'Ecological fallacy'], 0, 'Hawthorne effect، خصوصاً مع المقابلات المتكررة.'),
  Q('bias', 3, 4, 'Restricting a study to men aged 40–50 controls confounding by:', ['Restriction (at the design stage)', 'Stratified analysis', 'Blinding', 'Random error'], 0, 'Restriction = تضييق المشاركين لفئة متجانسة.'),
  Q('bias', 4, 4, 'The main disadvantage of controlling confounding by restriction is that:', ['Results generalise only to the narrow group studied', 'It increases recall bias', 'It needs logistic regression', 'It always reduces the sample to zero'], 0, 'النتيجة صالحة للفئة الضيقة بس.'),
  Q('bias', 4, 4, 'Adjusting for many variables that are not true confounders mostly:', ['Loses precision (statistical power) without gaining validity', 'Removes all bias', 'Increases the sample size', 'Turns the study into a trial'], 0, 'لازم نتحقق من شرطي الـ confounding قبل التعديل.'),
  Q('bias', 4, 4, 'Which method controls confounding at the ANALYSIS stage?', ['Stratification (Mantel-Haenszel) or multivariate modelling', 'Matching', 'Restriction', 'Randomization'], 0, 'بالتحليل: stratification أو logistic/multiple regression. الباقي بالتصميم.'),
  Q('bias', 4, 3, 'Recall bias in a case-control study usually affects the odds ratio by:', ['Inflating it', 'Always setting it to 1', 'Making it negative', 'Having no effect'], 0, 'الحالات بتبلّغ عن تعرّض أكثر، فبيرتفع الـ OR.'),
  Q('bias', 4, 3, 'The best way to reduce diagnostic bias is to:', ['Blind the assessors and use the same diagnostic procedures for all groups', 'Use only volunteers', 'Increase the sample size', 'Skip the control group'], 0, 'Blinding وإجراءات تشخيص موحّدة لكل المجموعات.'),

  /* ---------- 7. Risk measurement & statistics ---------- */
  Q('stats', 1, 1, 'In a cohort study, the incidence in the exposed divided by the incidence in the unexposed is the:', ['Relative risk', 'Odds ratio', 'Attributable risk', 'Prevalence'], 0, 'RR = Ie ÷ Io.'),
  Q('stats', 1, 1, 'A relative risk of less than 1 indicates that the factor is:', ['Protective', 'A strong cause', 'A confounder', 'Not measurable'], 0, 'RR < 1 = عامل حماية (مثل التطعيم). RR > 1 = عامل خطر.'),
  Q('stats', 1, 3, 'The null hypothesis usually states that:', ['There is no difference or effect', 'The drug works', 'The sample is biased', 'The alternative is true'], 0, 'H0 = ما في فرق (مثلاً RR = 1).'),
  Q('stats', 1, 3, 'Rejecting a true null hypothesis is a:', ['Type I error (α)', 'Type II error (β)', 'Power', 'Confidence level'], 0, 'Type I = إنذار كاذب: شفنا فرق مش موجود.'),
  Q('stats', 1, 2, 'A variable such as blood pressure that can take any value in a range is:', ['Continuous', 'Discrete', 'Nominal', 'Dichotomous'], 0, 'Continuous = أي قيمة ضمن مدى.'),
  Q('stats', 2, 1, '120 of 400 smokers and 30 of 600 non-smokers developed hypertension. The relative risk is:', ['6.0', '0.25', '3.0', '8.1'], 0, 'Ie = 0.30 و Io = 0.05، فـ RR = 0.30 ÷ 0.05 = 6.'),
  Q('stats', 2, 1, 'In the same data (Ie = 0.30, Io = 0.05), the attributable risk is:', ['0.25', '6.0', '0.83', '0.05'], 0, 'AR = Ie − Io = 0.25.'),
  Q('stats', 2, 1, 'The odds ratio from a 2×2 table with cells a, b (exposed) and c, d (unexposed) equals:', ['ad / bc', 'a / (a+b)', '(a+c) / (b+d)', 'bc / ad'], 0, 'OR = ad/bc.'),
  Q('stats', 2, 3, 'Statistical power equals:', ['1 − β', '1 − α', 'α + β', 'β'], 0, 'Power = احتمال نكتشف فرق موجود فعلاً = 1 − β.'),
  Q('stats', 2, 2, 'Discrete variables with many categories (such as years of schooling) can be treated as:', ['Continuous', 'Nominal only', 'Dichotomous', 'Qualitative'], 0, 'الكتاب: لما الفئات كثيرة بنعاملها continuous بالحسابات.'),
  Q('stats', 3, 4, 'The alternative hypothesis in an ANOVA test is:', ['At least one group mean is different', 'All means are equal', 'All means differ from each other', 'The variances are zero'], 0, 'H0 = كل المتوسطات متساوية، H1 = على الأقل واحد مختلف.'),
  Q('stats', 3, 4, 'To compare two proportions from independent samples you can use:', ['A chi-square (or z) test', 'A paired t-test', 'ANOVA', "McNemar's test"], 0, 'نسبتين مستقلتين = z أو chi-square (حد 3.84 عند 5%).'),
  Q('stats', 3, 4, 'Matched case-control pairs with a yes/no exposure are analysed with:', ["McNemar's chi-square", 'An independent t-test', 'ANOVA', 'Pearson correlation'], 0, 'McNemar بيستخدم الأزواج المختلفة بس.'),
  Q('stats', 3, 4, 'Comparing mean birth weight between two independent ethnic groups uses a:', ['Two-sample t-test', 'Chi-square test', "McNemar's test", 'Fisher exact test'], 0, 'متوسطين لمجموعتين مستقلتين = t-test.'),
  Q('stats', 4, 1, 'The odds ratio is a good approximation of the relative risk when:', ['The disease is rare', 'The disease is common', 'The sample is small', 'The exposure is rare'], 0, 'لما المرض نادر بتصير ac صغيرة جداً، فـ RR ≈ ad/bc.'),
  Q('stats', 4, 3, 'A very large study finds OR = 1.1 with P < 0.05. The correct interpretation is:', ['Statistically significant, but it may not be clinically important', 'Clinically important by definition', 'Wrong, because the OR must be above 2', 'Not significant'], 0, 'العيّنة الضخمة بتخلي الفروق الصغيرة دالة إحصائياً.'),
  Q('stats', 4, 4, 'With an expected cell frequency below 5 in a 2×2 table, the better test is:', ['Fisher exact test', 'Chi-square without correction', 'ANOVA', 't-test'], 0, 'العيّنة الصغيرة بتخرب التقريب الطبيعي، فبنستخدم Fisher.'),
  Q('stats', 4, 2, '42 of 150 sex workers test HIV-positive (28%, SE ≈ 3.7%). The approximate 95% confidence interval of the prevalence is:', ['21% to 35%', '28% to 30%', '0% to 56%', '14% to 42%'], 0, '28 ± 1.96 × 3.67 ≈ 20.8% إلى 35.2%.'),
  Q('stats', 4, 1, 'The etiologic fraction among the exposed when RR = 6 is about:', ['83%', '17%', '60%', '6%'], 0, 'EF = (RR − 1)/RR = 5/6 ≈ 83%.'),

  /* ---------- 8. Association & causation ---------- */
  Q('cause', 1, 1, 'The existence of an association between two variables:', ['Does not necessarily imply causation', 'Always proves causation', 'Means one is a confounder', 'Means the study was experimental'], 0, 'الارتباط مش دليل سببية.'),
  Q('cause', 1, 1, "In the hypothesis 'salt intake causes hypertension', hypertension is the:", ['Dependent variable', 'Independent variable', 'Confounder', 'Background variable'], 0, 'النتيجة = dependent، والسبب = independent.'),
  Q('cause', 1, 4, 'Which criterion is absolutely required for causality?', ['Temporality (cause precedes effect)', 'Specificity', 'Analogy', 'A very large sample'], 0, 'السبب لازم يسبق النتيجة.'),
  Q('cause', 1, 2, 'A correlation coefficient of −0.85 indicates:', ['A strong negative association', 'No association', 'A weak positive association', 'Causation'], 0, '±0.7 إلى ±1 = قوي؛ والإشارة السالبة = عكسي.'),
  Q('cause', 2, 1, "In 'salt → hypertension → coronary heart disease', hypertension is a(n):", ['Intermediate (intervening) variable', 'Confounder', 'Background variable', 'Effect modifier only'], 0, 'متغير وسيط: نتيجة للملح وسبب لأمراض القلب.'),
  Q('cause', 2, 4, 'A dose-response relationship supports causality through the criterion of:', ['Biological gradient', 'Specificity', 'Analogy', 'Consistency'], 0, 'كل ما زاد التعرّض زاد المرض = biological gradient.'),
  Q('cause', 2, 4, 'The smoking–lung cancer association reported by over 25 investigators in ten countries satisfies:', ['Consistency', 'Specificity', 'Temporality', 'Experimental proof'], 0, 'نفس النتيجة بأماكن وباحثين وتصاميم مختلفة = consistency.'),
  Q('cause', 2, 3, 'The tubercle bacillus is a cause of tuberculosis that is:', ['Necessary but not sufficient', 'Sufficient but not necessary', 'Neither necessary nor sufficient', 'Only a confounder'], 0, 'ما في سل بدونه، بس لحاله مش كافي (المضيف والبيئة كمان).'),
  Q('cause', 3, 4, 'Blackwater fever occurs only when falciparum malaria AND quinine treatment are both present. This is a:', ['Conditional causal association', 'Direct causal association', 'Confounding', 'Spurious association'], 0, 'العاملين لازم يجتمعوا = conditional.'),
  Q('cause', 3, 4, 'Measles kills more often in malnourished children; the joint effect is greater than each alone. This is:', ['Synergism (interaction)', 'Confounding', 'Ecological fallacy', 'Temporality'], 0, 'كل عامل إله تأثير، ومع بعض التأثير أكبر = synergism.'),
  Q('cause', 3, 4, 'Iodine deficiency causes goitre, which in turn leads to thyroid adenoma. Iodine deficiency is a(n):', ['Indirect cause of the adenoma', 'Direct cause of the adenoma', 'Confounder', 'Effect modifier'], 0, 'السببية غير المباشرة بتمر بمتغير وسيط.'),
  Q('cause', 3, 3, "Koch's postulates are poorly applicable to:", ['Non-infectious (chronic) diseases', 'Bacterial infections', 'Laboratory cultures', 'Animal experiments'], 0, 'الأمراض غير المعدية متعددة الأسباب وطويلة الكمون.'),
  Q('cause', 4, 4, 'Removing a suspected cause and observing a fall in disease incidence provides:', ['Experimental (cessation) evidence', 'Specificity', 'Ecological fallacy', 'Recall bias'], 0, 'Cessation experiments من أقوى الأدلة.'),
  Q('cause', 4, 3, 'Which association should NOT be used for causal inference?', ['One based only on numerator analysis (percentage of cases)', 'One from a cohort with population-based rates', 'One with a dose-response', 'One confirmed by trials'], 0, 'لازم معدلات على أساس المجتمع (RR أو OR)، مش توزيع نسبي للحالات بس.'),
  Q('cause', 4, 1, 'Heart disease and gastric ulcer occur together because both relate to stress. Stress here is a:', ['Hidden third variable (confounder)', 'Intermediate variable', 'Dependent variable', 'Effect of the ulcer'], 0, 'متغير ثالث مخفي بيعمل ارتباط وهمي بين الاثنين.'),
  Q('cause', 4, 3, 'Which statement is correct?', ['No statistical method can by itself distinguish causal from non-causal associations', 'A significant P-value proves causation', 'A correlation of 1 proves causation', 'Specificity is always required'], 0, 'الإحصاء بيثبت الارتباط بس؛ السببية بتحتاج المعايير.'),
  Q('cause', 4, 2, 'A regression coefficient tells us:', ['The mean change in the dependent variable per unit change in the independent variable', 'The probability of a type I error', 'The prevalence', 'The sample size'], 0, 'معامل الانحدار = متوسط التغيّر بالنتيجة لكل وحدة تغيّر بالسبب.'),

  /* ---------- 9. Ethics ---------- */
  Q('ethics', 1, 2, 'The first important code requiring voluntary consent was the:', ['Nuremberg Code (1947)', 'Declaration of Helsinki', 'Helsinki II (1975)', 'Geneva Convention'], 0, 'Nuremberg 1947: ما في بحث على البشر بدون voluntary consent.'),
  Q('ethics', 1, 2, 'Helsinki II was adopted in 1975 at the 29th World Medical Assembly in:', ['Tokyo', 'Holland', 'Geneva', 'Helsinki'], 0, 'بطوكيو، مش هولندا.'),
  Q('ethics', 1, 3, 'Every potential research subject must be informed that they:', ['Are free to abstain or withdraw at any time', 'Must finish the study once enrolled', 'Will be paid', 'Cannot ask questions'], 0, 'من شروط الموافقة المستنيرة: حرية الانسحاب بأي وقت.'),
  Q('ethics', 1, 4, 'Making up research data that never existed is called:', ['Fabrication', 'Falsification', 'Plagiarism', 'Blinding'], 0, 'Fabrication = اختلاق.'),
  Q('ethics', 1, 1, 'The ethical principle requiring an equal distribution of burden and benefit is:', ['Justice', 'Beneficence', 'Autonomy', 'Confidentiality'], 0, 'Justice = توزيع عادل.'),
  Q('ethics', 2, 4, 'Changing or manipulating real results to fit the hypothesis is:', ['Falsification', 'Fabrication', 'Replication', 'Randomization'], 0, 'Falsification = تلاعب ببيانات حقيقية.'),
  Q('ethics', 2, 3, 'Children may be research subjects only when:', ['The research cannot be done on adults and a parent or guardian consents', 'They volunteer by themselves', 'The school agrees', 'They are paid'], 0, 'بس لأبحاث أمراض الأطفال، وبموافقة الأهل أو الوصي.'),
  Q('ethics', 2, 2, 'Every biomedical research involving humans should:', ["Be preceded by careful assessment of predictable risks AND respect the subjects' privacy", 'Be done without a protocol', 'Be kept secret from ethics committees', 'Be approved only by the investigator'], 0, 'من مبادئ هلسنكي: تقييم المخاطر واحترام الخصوصية.'),
  Q('ethics', 2, 1, 'The principle of beneficence means:', ['Benefits should justify the expected risks and harm should be avoided', 'Everyone gets paid', 'Only the sponsor benefits', 'Subjects choose the dose'], 0, 'Beneficence = الفائدة تبرر الخطر.'),
  Q('ethics', 3, 1, 'Why did ethics of human experiments not apply for most of history?', ['Drugs were naturally occurring and long experience showed them harmless in usual doses', 'There were no doctors', 'Experiments were illegal', 'Side effects were already recorded in databases'], 0, 'الأدوية كانت طبيعية، ومع الأدوية المصنّعة (مثل Salvarsan) صار لازم قواعد.'),
  Q('ethics', 3, 3, 'Research subjects who are students, junior staff or soldiers need special care because:', ['Their consent may be influenced by their dependent position', 'They cannot read', 'They are always ill', 'They are minors'], 0, 'موافقتهم ممكن ما تكون حرة بسبب العلاقة الهرمية.'),
  Q('ethics', 3, 3, 'When research is community-based (e.g. treating water supplies), consent is:', ['Decided by the responsible public health authority while informing the community', 'Not needed at all', 'Obtained from one person only', 'Given by the sponsor'], 0, 'الموافقة الفردية مش ممكنة، فالقرار للسلطة الصحية مع إعلام المجتمع.'),
  Q('ethics', 3, 4, 'A researcher finds a medicine brand unstable. In the publication he should:', ['Not name the manufacturer', 'Name and shame the factory', 'Publish the factory address', 'Contact the press first'], 0, 'من أخلاقيات النشر: ما بنذكر اسم الشركة أو المصنع.'),
  Q('ethics', 4, 3, 'Pregnant women must NOT take part in:', ['Non-therapeutic research carrying any risk to the fetus', 'Research on the problems of pregnancy', 'Therapeutic research that safely improves maternal health', 'Any diet questionnaire'], 0, 'البحث غير العلاجي اللي فيه خطر على الجنين ممنوع.'),
  Q('ethics', 4, 3, 'Mentally ill persons may be research subjects:', ['Only for research on the origin or treatment of mental disease, with family or guardian agreement', 'Whenever convenient', 'Instead of healthy adults', 'Without any review'], 0, 'ما بنستخدمهم لأبحاث ممكن تنعمل على أصحاء.'),
  Q('ethics', 4, 4, 'Which is NOT a duty of an ethical review committee?', ['Verifying the safety of interventions and drugs', 'Checking the consent procedure', 'Ensuring confidentiality of data', 'Guaranteeing the results will be significant'], 3, 'اللجنة بتحمي المشاركين، ما بتضمن النتائج.'),
  Q('ethics', 4, 2, 'According to Helsinki, when the interests of science and of the subject conflict:', ["The subject's interests prevail over science and society", 'Science always comes first', 'The sponsor decides', "Society's interest prevails"], 0, 'مصلحة المشارك أولاً دائماً.'),
  Q('ethics', 4, 4, 'Can a medical student draw blood from patients for a research project?', ['No, it must be done by a qualified person', 'Yes, always', 'Yes, if the patient is asleep', 'Yes, if the supervisor is away'], 0, 'سحب الدم مش من صلاحيات طالب الطب؛ بيعمله شخص مؤهل.'),

  /* ---------- 10. Proposal & literature review ---------- */
  Q('proposal', 1, 1, 'Any proposal should NOT contain:', ['Objectives', 'Conclusions', 'Methodology', 'Budget'], 1, 'لسا ما عملنا البحث، فما في نتائج ولا استنتاجات.'),
  Q('proposal', 1, 1, 'A research proposal is usually:', ['A request for funding or supervisory approval', 'The final published paper', 'A list of results', 'A questionnaire'], 0, 'المقترح طلب تمويل أو موافقة.'),
  Q('proposal', 1, 2, 'A characteristic of an effective title is:', ['Giving a positive impression', 'Using abbreviations', 'Using jargon words', 'Being long and complex'], 0, 'العنوان الجيد قصير وواضح وجذاب، بدون اختصارات ولا jargon.'),
  Q('proposal', 1, 3, 'Why do you review the existing literature?', ['To find out what is already known about your area of interest', 'To copy previous results', 'To avoid writing objectives', 'To increase the word count'], 0, 'عشان تعرف شو معروف أصلاً وتبني عليه.'),
  Q('proposal', 1, 4, 'A method commonly used to collect qualitative data is:', ['Focus groups', 'Large standardized questionnaires with closed answers', 'Randomized trials', 'Laboratory assays only'], 0, 'Focus groups والمقابلات المعمّقة أدوات نوعية.'),
  Q('proposal', 2, 2, 'Objectives of a study should be written with measurable verbs such as:', ['To determine / to compare', 'To study', 'To understand generally', 'To think about'], 0, '«to study» مش قابل للقياس.'),
  Q('proposal', 2, 2, 'Clearly stated objectives help the researcher to:', ['Avoid collecting data that are not strictly needed', 'Skip the literature review', 'Avoid ethical review', 'Remove the budget'], 0, 'الأهداف بتحدد شو البيانات اللي بنحتاجها فعلاً.'),
  Q('proposal', 2, 3, 'From the literature review you can:', ["Change your methodology and modify your title", "Only copy others' work", 'Skip data collection', 'Write the conclusions first'], 0, 'المراجعة ممكن تغيّر المنهجية وتعدّل العنوان.'),
  Q('proposal', 2, 3, 'A literature review is based on:', ['Accumulated knowledge and learning from other works', 'Copying the work of others', 'Personal opinion only', 'The final results of your study'], 0, 'بنتعلم من شغل غيرنا، مش بننسخه.'),
  Q('proposal', 2, 1, 'The approval of a proposal depends mainly on:', ['How well and correctly it is written and how logically it flows', 'Its length', 'The number of references only', 'The colour of the cover'], 0, 'الكتابة الصحيحة والتسلسل المنطقي.'),
  Q('proposal', 3, 1, 'A proposal should be written so that it is comprehensible to:', ['Non-experts as well as experts (with an executive summary)', 'Only experts in the field', 'Only the supervisor', 'Only statisticians'], 0, 'الكتاب: executive summary بلغة بسيطة يفهمها غير المتخصصين.'),
  Q('proposal', 3, 1, 'When creating a research timeline, the schedule should be:', ['Somewhat flexible, because step durations are hard to predict', 'Fixed to the day', 'Left out of the proposal', 'Decided after the study'], 0, 'صعب تتوقع مدة كل خطوة، فخلّيه مرن.'),
  Q('proposal', 3, 4, 'In qualitative research, participants are usually selected:', ['Purposively, not by random sampling', 'By simple random sampling only', 'By stratified random sampling only', 'From census lists only'], 0, 'العيّنة النوعية purposive.'),
  Q('proposal', 3, 4, 'Which graph shows the frequency distribution of a continuous variable with no spaces between bars?', ['Histogram', 'Bar chart', 'Pie chart', 'Scatter diagram'], 0, 'الـ histogram بدون فراغات؛ الـ bar chart فيه فراغات بين الفئات.'),
  Q('proposal', 4, 4, 'A pie chart is best for showing:', ['Parts of a whole', 'Trends over many years', 'The relationship between two continuous variables', 'The frequency of a continuous variable'], 0, 'الدائرة = أجزاء من كل (كل 1% = 3.6°).'),
  Q('proposal', 4, 4, 'Before using a questionnaire in the main study you should:', ['Pretest it on a small comparable group that is not in the sample', 'Send it directly to all participants', 'Remove all instructions', 'Make it last two hours'], 0, 'الـ pretest بيكشف الأسئلة الغامضة قبل المسح.'),
  Q('proposal', 4, 4, 'Which is a leading question that should be avoided?', ["Don't you think the IUD is safer than the pill?", 'Which do you think is safer, the IUD or the pill?', 'How old are you?', 'How many children do you have?'], 0, 'السؤال الموجّه بيدفع المشارك لجواب معيّن.'),
  Q('proposal', 4, 3, 'A bibliography in a research report:', ['Helps those interested in further research', 'Has no relevance to research', 'Only shows off the researcher', 'Replaces the methodology'], 0, 'المراجع بتساعد الباحثين بعدك.'),
  Q('proposal', 4, 1, 'The research problem should be relevant to:', ['National or local health activities', "The researcher's hobbies only", 'Foreign markets only', 'No specific need'], 0, 'الكتاب: relevance to national or local health activities.')
];

window.PD_RES_LESSONS = {
  intro: {
    sum: 'تعريف البحث والمنهج العلمي، أنواع البحث، أسس البحث العلمي (الترتيب، الاستدلال والصدفة، الاحتمال، الفرضية)، قوانين **Mill**، وخطوات البحث وصفات الباحث.',
    sec: [
      { h: 'التعريف والأنواع', en: 'Definition & categories', idea: 'البحث سعي منظّم لمعرفة جديدة، والبحث الصحي غالباً تجريبي وكمّي.',
        blocks: [
          { k: 'terms', i: [
            ['Research', 'سعي للمعرفة عبر بحث أو تقصٍّ أو تجربة؛ هدفه اكتشاف معرفة جديدة وتفسيرها'],
            ['Scientific method', 'مجموعة منظّمة من الإجراءات والتقنيات للحصول على معرفة جديدة']] },
          { k: 'vs', th: ['', 'شو هو'], rows: [
            ['empirical', 'مبني على الملاحظة والتجربة؛ البحث الصحي غالباً هيك'],
            ['theoretical', 'نظري؛ الاثنين بيكمّلوا بعض'],
            ['Basic (pure) research', 'معرفة بدون هدف تطبيقي محدد'],
            ['Applied research', 'موجّه لحل مشكلة موجودة (problem-oriented)']] },
          { k: 'chips', t: 'الـ empirical بيتحقق كمّياً بـ 3 إجراءات', i: ['measurement of variables', 'estimation of population parameters', 'statistical testing of hypotheses'] },
          { k: 'key', b: 'الـ **Statistics** هي الأداة اللي بتخلي البحث الصحي empirical مش مجرد كلام نظري.' },
          { k: 'terms', t: 'Health research triangle', i: [
            ['biomedical', 'مستوى الخلية'],
            ['health services', 'البيئة حول الإنسان'],
            ['behavioural', 'تفاعل الإنسان مع البيئة ومعتقداته وممارساته']] },
          { k: 'pts', i: ['البيانات ممكن تكون **quantitative** أو **qualitative**، والبحث الصحي غالباً كمّي.'] }
        ] },
      { h: 'أسس البحث العلمي', en: 'Scientific foundations', idea: 'الترتيب والاستدلال والاحتمال والفرضية: هدول اللي بيميّزوا العلم عن الـ common sense.',
        blocks: [
          { k: 'terms', i: [
            ['Order', 'ملاحظة منظّمة وتصنيف حسب خصائص مشتركة، وهذا بيسمح بالتنبؤ'],
            ['Reasoning (inference)', 'قوة تقدّم البحث: the force of advances in research']] },
          { k: 'vs', th: ['', 'Deductive', 'Inductive'], rows: [
            ['الاتجاه', 'من العام للخاص', 'من الخاص للعام (it builds)'],
            ['النتيجة', 'لازمة من المقدّمات وما فيها صدفة', 'ممكن تكون غلط'],
            ['مناسب لـ', 'البحث theoretical', 'البحث الصحي تقريباً بالكامل']] },
          { k: 'key', b: 'لأن البحث الصحي inductive، لازم نحسب حساب الـ **chance**.' },
          { k: 'chips', t: 'Evaluation of probability: أهم متطلب بيضمن الـ validity', i: ['representative sampling', 'randomization', 'control groups', 'blinding', 'الطرق الإحصائية'] },
          { k: 'terms', i: [['Hypothesis', 'عبارة مبنية بعناية عن ظاهرة في المجتمع (specific statement of prediction)']] },
          { k: 'pts', i: ['ما بنثبت الفرضية قطعياً؛ بنقرب من الحقيقة برفض الفرضيات واستبدالها بأقوى منها.'] }
        ] },
      { h: 'قوانين Mill للاستدلال', en: "Mill's canons of inductive reasoning", idea: 'أربع طرق لنشك بالسبب من توزيع المرض.',
        blocks: [
          { k: 'vs', th: ['الطريقة', 'الفكرة', 'مثال'], rows: [
            ['Method of difference', 'المرض مختلف جداً بين ظرفين، وعامل موجود بواحد بس', 'سرطان الرئة عند المدخنين وغير المدخنين'],
            ['Method of agreement', 'عامل مشترك بعدة ظروف مختلفة كلها مرتبطة بالمرض', 'hepatitis A مع الازدحام وسوء النظافة'],
            ['Concomitant variation (dose-response)', 'يزيد العامل فيزيد المرض', 'goitre مع نقص اليود، leukaemia مع الإشعاع'],
            ['Analogy', 'توزيع مرض بيشبه توزيع مرض ثاني ← سبب مشترك', 'hepatitis B وسرطان الكبد']] }
        ] },
      { h: 'خطوات البحث والباحث', en: 'The research process & the researcher', idea: 'من وصف الحالات لتوليد الفرضيات لاختبارها، وأول خطوة دايماً تحديد المشكلة.',
        blocks: [
          { k: 'flow', i: ['case series', 'cross-sectional surveys', 'analytic studies', 'experiment (RCT)'] },
          { k: 'pts', i: ['الـ surveys بتولّد فرضيات؛ الـ analytic (case-control, cohort) والـ experiment بيختبروها.'] },
          { k: 'steps', i: [
            ['أول خطوة دايماً', 'identification of the problem'],
            ['مراجعة الأدبيات', 'literature review'],
            ['الأهداف والفرضية', 'objectives · hypothesis'],
            ['المنهجية وخطة العمل', 'methodology · workplan'],
            ['نشر النتائج', 'dissemination']] },
          { k: 'pts', i: ['البحث **process** منظّم و **problem-oriented**.'] },
          { k: 'chips', t: 'صفات الباحث', i: ['روح المغامرة', 'الصبر والمثابرة', 'النزاهة', 'عقل تحليلي', '**تقبّل النقد**', 'انفتاح الذهن', 'الموضوعية'] }
        ] }
    ],
    tip: '**Deductive** = Down: من العام للخاص ونظري. **Inductive** = In-build: من الخاص للعام، وهو طريقة البحث الصحي.'
  },
  design: {
    sum: 'أخطاء الاستدلال (**reliability** و **validity**)، التجريبي مقابل الملاحظة، الدراسات الوصفية، **case-control** و **cohort** و **cross-sectional** و **ecological**، والمقارنة بينها.',
    sec: [
      { h: 'الأخطاء: الثبات والصدق', en: 'Errors: reliability & validity', idea: 'الخطأ العشوائي بيخف بالعيّنة الأكبر، والـ bias لازم نمنعه بالتصميم.',
        blocks: [
          { k: 'vs', th: ['', 'Reliability', 'Validity'], rows: [
            ['المعنى', 'نكرر الملاحظة بنفس الظروف ← نفس النتيجة', 'القياس بيقيس الشي الصح'],
            ['الخطأ', 'random error', 'bias = خطأ منتظم (systematic) بيميّل النتيجة لجهة وحدة'],
            ['الحل', 'زيادة حجم العيّنة', 'التصميم']] },
          { k: 'key', b: 'الـ bias صعب تصحيحه بعد جمع البيانات، لهيك بنتجنبه **بالتصميم**.' }
        ] },
      { h: 'تجريبي أو ملاحظة', en: 'Experimental vs observational', idea: 'بالتجريبي الباحث بيتحكم، وبالملاحظة بيراقب بس.',
        blocks: [
          { k: 'terms', i: [
            ['Experimental', 'الباحث بيتحكم؛ أقوى دليل على السببية'],
            ['Observational', 'ما بنتدخل: we cannot control the environment؛ بنراقب بس']] },
          { k: 'chips', t: 'الباحث بالتجريبي', i: ['بيوزّع التدخّل', 'randomization', 'بيضبط الـ confounding', 'بيضمن temporality', 'قابل للتكرار'] },
          { k: 'chips', t: 'عيوب التجريبي', i: ['lack of reality', 'صعوبة تعميم نتائج الحيوانات', 'مشاكل أخلاقية', 'صعوبة توزيع عوامل مثل التدخين', 'عيّنات غير ممثلة (متطوعين)'] },
          { k: 'flow', t: 'ترتيب قوة الدليل', i: ['experiment', 'cohort', 'case-control', 'cross-sectional'] }
        ] },
      { h: 'الدراسات الوصفية', en: 'Descriptive studies', idea: 'بتوصف المرض حسب الشخص والمكان والزمن، وبتولّد فرضيات.',
        blocks: [
          { k: 'pts', i: ['**Descriptive** = بتوصف حدوث المرض (**occurrence of outcome**) حسب person و place و time.', 'بدون فرضية مسبقة، وبتولّد فرضيات.'] },
          { k: 'chips', t: 'أنواعها', i: ['case report / case series', 'community diagnosis', 'descriptive cross-sectional', 'ecological'] },
          { k: 'key', b: 'الـ **case series**: البسط بس، ما بنحسب منها risk، وفيها **أعلى خطر bias**. وممكن تعتمد على مصدر واحد أو عدة مصادر.' }
        ] },
      { h: 'دراسات الحالات والشواهد', en: 'Case-control studies', scene: 'cohortcc:cc', idea: 'بنبدأ من المرض ونرجع لورا ندوّر على التعرّض.',
        blocks: [
          { k: 'steps', i: [['cases فيهم المرض، و controls بدونه', ''], ['نرجع بالزمن نقارن التعرّض', 'retrospective'], ['المقياس', 'odds ratio']] },
          { k: 'chips', t: 'مزاياها', i: ['الأنسب للأمراض **النادرة**', 'أرخص وأسرع', 'عيّنة أصغر', 'attrition قليل'] },
          { k: 'chips', t: 'عيوبها', i: ['ما في denominators، فما بنحسب incidence', 'مشكلة temporality', 'recall bias', 'selection bias (Berkson)', 'selective survival'] },
          { k: 'key', b: 'اختيار الـ **controls** أهم جزء (قصة Pearl 1929 والسل).' },
          { k: 'pts', i: ['الـ **incident cases** أفضل من prevalent.', 'الـ **matching** على العمر والجنس بيمنعنا ندرس المتغير اللي طابقنا عليه.'] }
        ] },
      { h: 'الدراسات الأترابية', en: 'Cohort studies', scene: 'cohortcc:cohort', idea: 'بنبدأ بناس أصحاء ونلحقهم للمستقبل لنشوف مين بيمرض.',
        blocks: [
          { k: 'steps', i: [['ناس **خاليين من المرض**: exposed و unexposed', ''], ['نتابعهم للمستقبل', 'prospective'], ['بنقيس', 'incidence · relative risk · attributable risk']] },
          { k: 'chips', t: 'مزاياها', i: ['التعرّض قبل المرض (temporality)', 'بتدرس **أكثر من نتيجة لنفس التعرّض**', 'أقل bias'] },
          { k: 'chips', t: 'عيوبها', i: ['طويلة ومكلفة', '**غير فعّالة للأمراض النادرة**', 'attrition', 'Hawthorne effect'] },
          { k: 'terms', i: [
            ['Historical (retrospective) cohort', 'بنبني المجموعات من سجلات قديمة'],
            ['Prognostic cohort', 'مرضى مشخّصين بنتابع نتيجتهم: شفاء، نجاة']] }
        ] },
      { h: 'المقطعية والبيئية', en: 'Cross-sectional & ecological studies', idea: 'المقطعية صورة بلحظة وحدة، والبيئية وحدتها مجموعة مش فرد.',
        blocks: [
          { k: 'terms', i: [
            ['Cross-sectional', 'التعرّض والمرض بنفس النقطة الزمنية (single point in time) ← prevalence'],
            ['Ecological', 'وحدة الملاحظة مجموعة (grouped data: مدينة، دولة)']] },
          { k: 'pts', i: [
            'المقطعية مناسبة للأمراض المزمنة وغير القاتلة، وما بتحدد temporality.',
            'لازم الـ source population تمثّل الـ target population، والـ sample تمثّل الـ source population.'] },
          { k: 'key', b: 'خطر البيئية: **ecological fallacy**، يعني نعمّم خاصية المجموعة على الأفراد.' },
          { k: 'flow', t: 'القاعدة', i: ['incidence → cohort', 'prevalence → cross-sectional', 'مرض نادر → case-control'] },
          { k: 'vs', th: ['Attribute', 'Cohort', 'Case-control', 'Cross-sectional'], rows: [['Start', 'خاليين من المرض', 'مرضى + controls', 'عيّنة من المجتمع'], ['Time', 'prospective', 'retrospective', 'نقطة زمنية وحدة'], ['Measure', 'RR (incidence)', 'OR', 'prevalence'], ['Causality', 'قوي', 'بدها حذر', 'مجرد إشارة'], ['Cost', 'الأغلى', 'الأرخص', 'بالنص']] }
        ] }
    ],
    tip: '**Case-control** للنادر وبيرجع لورا. **Cohort** = Coming (للمستقبل) = incidence. **Cross**-sectional = Current = prevalence.'
  },
  descr: {
    sum: 'مقاييس **incidence** و **prevalence**، الـ person-time، العلاقة P = I × D، قراءة الاتجاهات، وأنواع الدراسات الوصفية.',
    sec: [
      { h: 'الحدوث', en: 'Incidence', idea: 'الحالات الجديدة بس، بين ناس كانوا أصحاء.',
        blocks: [
          { k: 'pts', i: ['**Incidence** = الحالات **الجديدة** خلال فترة، بين ناس كانوا خاليين من المرض (inception cohort).'] },
          { k: 'terms', i: [
            ['Cumulative incidence', 'حالات جديدة ÷ الأصحاء ببداية الفترة؛ proportion بين 0 و 1، وبتقيس الـ risk'],
            ['Incidence density', 'حالات جديدة ÷ person-time؛ لما المتابعة مختلفة']] },
          { k: 'key', b: 'مثال: 100 شخص 6 شهور + 100 شخص سنة = **150 person-years**.' },
          { k: 'steps', t: 'مثال الكتاب', i: [['1000 امرأة', ''], ['40 مصابة بالسكري ببداية السنة ← الأصحاء 960', ''], ['20 حالة جديدة', ''], ['cumulative incidence = 20 ÷ 960', '20.8 لكل 1000']] },
          { k: 'pts', i: ['الـ **attack rate** للأحداث المتكررة أو الأوبئة، وبنستخدم الـ incidence للمراقبة (surveillance).'] }
        ] },
      { h: 'الانتشار', en: 'Prevalence', scene: 'preval', idea: 'كل الحالات الموجودة، قديمة وجديدة.',
        blocks: [
          { k: 'terms', i: [
            ['point prevalence', 'كل الحالات **الموجودة** بنقطة زمنية'],
            ['period prevalence', 'كل الحالات خلال فترة']] },
          { k: 'pts', i: ['مفيدة إدارياً: حجم الشغل والخدمات و community diagnosis، وبتطلع من cross-sectional surveys.'] },
          { k: 'key', b: '**P = I × D**: الانتشار = الحدوث × مدة المرض، لما يكونوا ثابتين.' },
          { k: 'chips', t: 'بتتغير مع', i: ['incidence', 'مدة المرض', 'الشفاء والوفيات', 'برامج التدخّل', 'الهجرة', 'تغيّر التصنيف'] }
        ] },
      { h: 'قراءة الاتجاهات', en: 'Reading trends', idea: 'لما الحدوث والانتشار ما يمشوا مع بعض، المدة هي اللي تغيّرت.',
        blocks: [
          { k: 'vs', th: ['incidence', 'prevalence', 'التفسير'], rows: [
            ['ثابت', '**بينزل**', 'الشفاء أسرع (علاج جديد)، أو المرض أكثر قتلاً، أو المرضى بيهاجروا'],
            ['ثابت', '**بيطلع**', 'مزمن أكثر (علاج بيطوّل الحياة بدون شفاء)، أو أقل قتلاً، أو مرضى بيهاجروا للمنطقة'],
            ['بيطلع', 'بينزل', 'المرض صار أقصر (أكثر حدّة) أو أكثر قتلاً']] },
          { k: 'key', b: 'مقارنة **crude rates** بين أماكن أو سنين ممكن تضلّل؛ بنستخدم age-specific rates أو **standardization**.' }
        ] },
      { h: 'أنواع الدراسات الوصفية', en: 'Types of descriptive studies', idea: 'كلها بتوصف: حالات، مجتمع، شخص ومكان وزمن، أو مسح.',
        blocks: [
          { k: 'terms', i: [
            ['Case series', 'البسط بس (الحالات)؛ ما بنحسب منها risk، بس بتثير الشك، مثل أول حالات الإيدز'],
            ['Community diagnosis / needs assessment', 'المشاكل الصحية والموارد والفئات الأكثر خطراً'],
            ['Epidemiological description', 'حسب person و place و time'],
            ['Descriptive cross-sectional surveys', 'prevalence'],
            ['KAP survey', 'knowledge, attitudes, practice'],
            ['ecological descriptive', 'لما الوحدة مجموعة']] }
        ] }
    ],
    tip: 'تخيّل حوض ماء: الـ **incidence** هي الحنفية اللي بتعبّي، الـ **prevalence** مستوى الماء، والشفاء والموت هم التصريف.'
  },
  exper: {
    sum: 'شو اللي بيخلي الدراسة تجريبية، الـ **RCT** ومراحل التجارب السريرية I–IV، الـ blinding والـ stopping rules، والتجارب المجتمعية (**CIT**).',
    sec: [
      { h: 'شو بيخلي الدراسة تجربة', en: 'What makes an experiment', scene: 'randomize', idea: 'الباحث بيقرّر مين ينعرّض، وهيك بنثبت السببية.',
        blocks: [
          { k: 'pts', i: ['**Experiment** = أفضل تصميم لإثبات السببية؛ الباحث بيتحكم بالمشاركين والتدخّل والقياس وبيقرّر مين ينعرّض.'] },
          { k: 'terms', i: [
            ['treatment (intervention) group', 'اللي بياخدوا التدخّل'],
            ['comparison (control) group', 'placebo أو أفضل علاج موجود؛ اللي ما عالجناهم']] },
          { k: 'flow', i: ['reference (target) population', 'study population', 'inclusion/exclusion', 'informed consent', 'random allocation', 'متابعة', 'مقارنة النتائج'] },
          { k: 'pts', i: [
            'بعد الـ randomization لازم نتأكد إن المجموعتين متشابهتين بالـ confounders، ولو في فرق بنعدّل إحصائياً.',
            'البحث اللي بيطبق القوانين بالميدان وبيتحكم بكل شي = **experimental research**.'] }
        ] },
      { h: 'التجربة العشوائية ومراحل التجارب', en: 'RCT & trial phases', idea: 'أربع مراحل: أمان، جرعة وفعالية، مقارنة وترخيص، وبعدين الواقع.',
        blocks: [
          { k: 'terms', i: [
            ['RCT', 'randomized, controlled, double-blind clinical trial'],
            ['Efficacy', 'بيشتغل بظروف مثالية'],
            ['Effectiveness', 'بيشتغل بالواقع']] },
          { k: 'chips', t: 'أنواع الـ RCT', i: ['prophylactic', 'therapeutic', 'safety', 'risk-factor trials'] },
          { k: 'vs', th: ['المرحلة', 'مين', 'شو بنقيس'], rows: [
            ['Phase I', 'متطوعين أصحاء، جرعات صغيرة', 'الأمان والـ metabolism (شهر أو شهرين)'],
            ['Phase II', 'متطوعين بمعايير صارمة', 'الفعالية والجرعة المناسبة والأمان (dose-response)'],
            ['Phase III', 'مرضى بموافقتهم، عدد أكبر', 'الفعالية والأمان'],
            ['Phase IV', 'بعد التسويق بظروف الواقع', 'أعراض جانبية بعيدة المدى، القبول والاستمرار']] },
          { k: 'key', b: 'نتائج الـ **Phase III** أساس **الترخيص**.' }
        ] },
      { h: 'قضايا التصميم', en: 'Design issues', idea: 'التعمية، قواعد الوقف، والانسحاب: كلها بتحمي الدقة.',
        blocks: [
          { k: 'terms', i: [
            ['Blinding', 'الأشيع double-blind: المريض والمقيّم؛ وأحياناً sham surgery بالجراحة'],
            ['Stopping rule', 'حجم عيّنة ثابت، أو sequential trial مع تعديل الـ type I error'],
            ['Attrition', 'الانسحاب بعد التوزيع؛ بيقلل القوة وبيزيد الـ bias']] },
          { k: 'pts', i: ['لجنة مستقلة بتوقف التجربة لو الفائدة واضحة أو الأعراض الجانبية كثيرة.'] },
          { k: 'key', b: 'بسبب الـ attrition بنزيد العيّنة حوالي **10%**.' },
          { k: 'pts', i: ['ما في تجربة بدون **ethical review** وخطة تحليل وفريق إحصائي.'] },
          { k: 'chips', t: 'تصاميم ثانية', i: ['factorial', 'cross-over', 'Latin square'] }
        ] },
      { h: 'التجارب المجتمعية', en: 'Community intervention trials', idea: 'بنوزّع التدخّل على مجتمعات كاملة مش أفراد.',
        blocks: [
          { k: 'pts', i: ['**CIT**: الـ randomization على **مجتمعات** مش أفراد.'] },
          { k: 'chips', t: 'أمثلة', i: ['لقاح', 'ملح مدعّم بالحديد', 'fluoridation'] },
          { k: 'terms', t: 'مشاكلها', i: [
            ['Contamination', 'المجموعة الضابطة بيوصلها التدخّل: بيشتروا الملح المدعّم من المجتمع الثاني'],
            ['Co-intervention', 'تدخّلات ثانية بنفس الوقت بتخلط النتيجة']] },
          { k: 'key', b: 'حجم العيّنة الفعلي = **عدد المجتمعات** (clustering effect).' },
          { k: 'terms', i: [['Quasi-experiment', 'تدخّل بدون randomization كامل']] }
        ] }
    ],
    tip: 'المراحل: **I** = Is it safe? (أصحاء) · **II** = Is it working, and which dose? · **III** = Is it better? (مرضى، ترخيص) · **IV** = In real life.'
  },
  sampling: {
    sum: 'ليش بناخذ عيّنة، أنواع المجتمع، طرق العيّنة الاحتمالية وغير الاحتمالية، وحساب حجم العيّنة.',
    sec: [
      { h: 'المجتمع وليش بناخذ عيّنة', en: 'Population & why we sample', idea: 'كل مستوى من المجتمع لازم يمثّل اللي قبله، والعيّنة أوفر وأسرع.',
        blocks: [
          { k: 'pts', i: ['**Population** (علمياً) = كل الأفراد اللي عندهم خصائص محددة، حتى لو عددهم 12 بس، مش بالضرورة سكان دولة.'] },
          { k: 'flow', i: ['Target (reference) population', 'source population', 'sample population'] },
          { k: 'pts', i: ['الـ sample population هم اللي بنطلب منهم يشاركوا. كل مستوى لازم يمثّل اللي قبله.'] },
          { k: 'vs', th: ['', 'census', 'العيّنة'], rows: [['الدقة', '**أدق**', 'بتسمح بقياس أدق'], ['الوقت والتكلفة', '**بياخذ وقت كبير** ومكلف', 'أوفر وأسرع']] },
          { k: 'terms', i: [['Sampling frame', 'قائمة كل وحدات المجتمع؛ لو متحيّزة (مثل استطلاع بالتلفون) النتائج غلط']] },
          { k: 'chips', t: 'مصادر بيانات السكان', i: ['census', 'Demographic Health Surveys'] }
        ] },
      { h: 'العيّنة الاحتمالية', en: 'Probability (random) sampling', scene: 'sampling', idea: 'كل فرد إله فرصة معروفة، فبتطلع العيّنة بدون تحيّز شخصي.',
        blocks: [
          { k: 'key', b: 'كل فرد إله فرصة معروفة للاختيار ← **خالية من التحيّز الشخصي، دقيقة نسبياً، واقتصادية**.' },
          { k: 'terms', i: [
            ['Simple random', 'فرصة متساوية للكل: أرقام عشوائية أو برنامج'],
            ['Systematic', 'كل k-th فرد من قائمة؛ مفضّلة للمجتمع محدود الحجم (finite)'],
            ['Stratified', 'نقسم لطبقات (جنس، عمر) ونسحب من كل طبقة'],
            ['Cluster', 'نختار مجموعات كاملة (بيوت، قرى) لتوفير التكلفة'],
            ['Multi-stage', 'أكثر من مرحلة؛ للمسوحات الوطنية الكبيرة']] },
          { k: 'vs', th: ['', 'Stratified', 'Cluster'], rows: [
            ['من جوّا', 'الطبقة **متجانسة**', '**غير متجانس**، زي مجتمع مصغّر'],
            ['ميزته', '**تمثيل نسبي لكل الأقسام**', 'توفير التكلفة'],
            ['الأنسب لـ', 'المجتمع **غير المتجانس** (heterogeneous)', '—']] }
        ] },
      { h: 'العيّنة غير الاحتمالية', en: 'Non-probability sampling', idea: 'ما في فرصة معروفة لكل فرد، فالتحيّز أكبر والتعميم ضعيف.',
        blocks: [
          { k: 'key', b: 'ما في فرصة معروفة لكل فرد ← **أكثر تحيّزاً** وما بنقدر نعمّم بثقة.' },
          { k: 'terms', i: [
            ['Convenience', 'الأسهل وصولاً؛ بتزيد الـ bias'],
            ['Quota', 'حصص محددة من كل فئة بدون عشوائية'],
            ['Purposive (judgment)', 'الباحث بيختار حسب حكمه؛ شائعة بالبحث النوعي'],
            ['Snowball', 'كل مشارك بيدل على غيره؛ للفئات المخفية']] }
        ] },
      { h: 'حجم العيّنة', en: 'Sample size', idea: 'العيّنة الأكبر أدق، والحساب بيعتمد على نوع الدراسة.',
        blocks: [
          { k: 'pts', i: ['العيّنة الأكبر أدق: الـ standard error بيتناسب مع 1/√n.'] },
          { k: 'terms', t: 'Descriptive', i: [
            ['n = (z/δ)² p(1−p)', 'بنحتاج confidence (مثلاً 95%)، width (δ)، وتخمين للنسبة'],
            ['50%', 'لو ما في تخمين؛ بتعطي أكبر عيّنة']] },
          { k: 'vs', t: 'مثال بـ 95% و ±5%', th: ['p', 'n'], rows: [['30%', '≈ 323'], ['50%', '385']] },
          { k: 'chips', t: 'Analytical: بنحدد', i: ['α (type I)', 'β (type II)؛ power = 1 − β', 'الفرق الأدنى المهم سريرياً (δ)'] },
          { k: 'key', b: 'الطريقة الـ **empirical** (تقليد دراسات سابقة) مش مستحسنة.' }
        ] }
    ],
    tip: '**Stratified** = طبقات متجانسة من جوّا وكل الأقسام ممثلة. **Cluster** = مجموعات مختلطة من جوّا = مجتمع مصغّر.'
  },
  bias: {
    sum: 'الفرق بين الـ **bias** والخطأ العشوائي، أنواع الـ selection bias والـ information bias، والـ **confounding** وطرق ضبطه.',
    sec: [
      { h: 'التحيّز والخطأ العشوائي', en: 'Bias vs random error', idea: 'التحيّز ما بيروح بزيادة العيّنة، فلازم نمنعه من الأول.',
        blocks: [
          { k: 'vs', th: ['', 'Bias', 'Random error'], rows: [
            ['شو هو', 'خطأ منتظم بيبعد النتيجة عن الحقيقة بنفس الاتجاه كل مرة', 'تذبذب بالصدفة'],
            ['سببه', 'تصميم غلط', 'الصدفة'],
            ['زيادة العيّنة', 'ما بتشيله', 'بتقلّله']] },
          { k: 'key', b: 'لأنه صعب تصحيحه بعدين، أهم شي **منع** الـ bias بالتصميم.' }
        ] },
      { h: 'تحيّز الاختيار', en: 'Selection bias', idea: 'طريقة اختيار المشاركين ممكن تخلق ارتباط مش موجود، وهو الأشيع.',
        blocks: [
          { k: 'pts', i: ['**Selection bias** = تشويه بسبب طريقة اختيار المشاركين، وهو **الأشيع**.'] },
          { k: 'terms', i: [
            ['Prevalence-incidence (Neyman) bias', 'بالـ case-control بنشوف الناجين بس؛ الشديدة اللي ماتت والخفيفة اللي شفيت بتضيع'],
            ["Admission rate (Berkson's) bias", 'بدراسات المستشفى، المريض بمرضين احتمال دخوله أعلى ← ارتباط وهمي'],
            ['Non-response bias', 'اللي ما بيردّوا مختلفين؛ بنقلله بزيادة نسبة الرد']] },
          { k: 'vs', t: 'أرقام الأمثلة', th: ['النوع', 'الرقم'], rows: [['Berkson', 'OR = 1.06 بالمجتمع مقابل 4.06 بالمستشفى'], ['Non-response', '85% من غير المدخنين ردّوا مقابل 67% من المدخنين']] }
        ] },
      { h: 'تحيّز المعلومات', en: 'Information (measurement) bias', idea: 'طريقة جمع المعلومة نفسها ممكن تميّل النتيجة.',
        blocks: [
          { k: 'terms', i: [
            ['Diagnostic bias', 'فحص الـ exposed أو الـ cases بشكل أدق، مثل عمّال المطاط وسرطان المثانة'],
            ['Recall bias', 'الـ cases بيتذكروا التعرّض أكثر ← بيرفع الـ OR'],
            ['Interviewer bias', 'من طريقة المقابِل'],
            ['Hawthorne effect', 'الناس بيغيّروا سلوكهم لأنهم تحت الدراسة']] },
          { k: 'pts', i: ['مثال الـ recall: أمهات أطفال مشوّهين 28% مقابل 20%.', 'حل الـ diagnostic: blinding وإجراءات تشخيص موحّدة.'] },
          { k: 'chips', t: 'الحل', i: ['بروتوكول صارم', 'blinding', 'استخدام السجلات'] }
        ] },
      { h: 'العامل المربك', en: 'Confounding', scene: 'confound', idea: 'عامل ثالث مرتبط بالتعرّض وبالمرض بيخلط الصورة.',
        blocks: [
          { k: 'pts', i: ['**Confounder** = عامل مرتبط بالتعرّض **و** بالمرض، ومش على الطريق بينهم؛ بيخلط التأثير.'] },
          { k: 'steps', t: 'مثال: الكحول والجلطة', i: [['لما نتجاهل التدخين', 'OR = 2.26'], ['بكل طبقة من التدخين', 'OR = 1.0'], ['يعني الارتباط سببه التدخين', '']] },
          { k: 'pts', i: ['مين الـ confounder بيعتمد على سؤال الدراسة: التدخين confounder بدراسة الأسبستوس، والعكس.'] },
          { k: 'vs', t: 'الضبط', th: ['وين', 'كيف'], rows: [['بالتصميم', 'restriction، matching، randomization'], ['بالتحليل', 'stratification (Mantel-Haenszel)، multivariate modelling (logistic regression)']] },
          { k: 'key', b: 'الـ confounding النوع **الوحيد** من الـ bias اللي بنقدر نصححه إحصائياً.' },
          { k: 'pts', i: ['بس التعديل على متغيرات مش confounders بيضيّع الدقة.'] }
        ] }
    ],
    tip: 'الـ **confounder** صاحب الاثنين: مرتبط بالتعرّض ومرتبط بالمرض.'
  },
  stats: {
    sum: 'الاحتمالات، مقاييس الخطر (**RR** و **OR** و **AR**)، المتغيرات والتوزيعات، اختبار الفرضيات وأنواع الأخطاء، والاختبارات الإحصائية الشائعة.',
    sec: [
      { h: 'الاحتمالات ومقاييس الخطر', en: 'Probability & risk measures', idea: 'الـ RR من الـ cohort، والـ OR من الـ case-control، والـ AR الفرق.',
        blocks: [
          { k: 'terms', t: 'الاحتمال بين 0 و 1', i: [
            ['P(A or B) = P(A) + P(B)', 'للأحداث المنفصلة'],
            ['P(A and B) = P(A) × P(B)', 'للأحداث المستقلة']] },
          { k: 'vs', th: ['المقياس', 'المعادلة', 'ملاحظة'], rows: [
            ['Relative risk (RR)', 'Ie ÷ Io', 'بالـ cohort؛ RR > 1 = عامل خطر، RR < 1 = عامل حماية'],
            ['Odds ratio (OR)', 'ad/bc', 'بالـ case-control'],
            ['Attributable risk (AR)', 'Ie − Io', '= 0.25 بالمثال'],
            ['Etiologic fraction', '(RR − 1)/RR', '= 83% بالمثال'],
            ['population AR%', '(It − Io)/It', '—']] },
          { k: 'steps', t: 'المثال', i: [['مدخنين: 120/400', '0.30'], ['غير مدخنين: 30/600', '0.05'], ['RR = 0.30 ÷ 0.05', 'RR = 6']] },
          { k: 'key', b: 'الـ OR تقريب جيد للـ RR لما يكون المرض **نادر**.' }
        ] },
      { h: 'المتغيرات والتوزيعات', en: 'Variables & distributions', idea: 'نوع المتغير بيحدد التوزيع، والتوزيع بيحدد الحساب.',
        blocks: [
          { k: 'terms', i: [
            ['Discrete', 'قيم قليلة: ذكر/أنثى'],
            ['continuous', 'ضغط، عمر']] },
          { k: 'pts', i: ['المتغيرات المنفصلة بفئات كثيرة (سنين الدراسة) بنعاملها **continuous**.'] },
          { k: 'terms', t: 'التوزيعات', i: [
            ['binomial', 'نسب: مرض نعم/لا'],
            ['Poisson', 'أحداث نادرة'],
            ['normal', 'متغيرات مستمرة؛ mean ± 1.96 SD = 95%']] },
          { k: 'terms', i: [
            ['Standard error', 'تذبذب التقدير بين العيّنات'],
            ['95% CI', '≈ التقدير ± 2 SE']] },
          { k: 'key', b: 'مثال: 42/150 HIV = 28%، والـ CI تقريباً 21–35%.' }
        ] },
      { h: 'اختبار الفرضيات', en: 'Hypothesis testing', scene: 'hypotest', idea: 'بنفترض ما في فرق، وبنشوف إذا البيانات كفاية لنرفض هالافتراض.',
        blocks: [
          { k: 'terms', i: [
            ['Null hypothesis (H0)', 'ما في فرق أو تأثير (RR = 1)'],
            ['Alternative (H1)', 'في فرق']] },
          { k: 'vs', th: ['الخطأ', 'شو هو'], rows: [
            ['Type I error (α)', 'نرفض H0 وهو صح (false positive)'],
            ['Type II (β)', 'نقبل H0 وهو غلط'],
            ['Power', '1 − β']] },
          { k: 'pts', i: ['**P-value** أقل من α (مثلاً 0.05) ← نرفض H0.', '**One-sided أو two-sided** بنقرّره قبل جمع البيانات.'] },
          { k: 'key', b: 'الدلالة الإحصائية مش دايماً دلالة سريرية: OR = 1.1 بعيّنة 100,000.' }
        ] },
      { h: 'الاختبارات الإحصائية الشائعة', en: 'Common statistical tests', idea: 'شو بدك تقارن بيحدد الاختبار: نسب أو متوسطات، ومجموعتين أو أكثر.',
        blocks: [
          { k: 'vs', th: ['المقارنة', 'الاختبار'], rows: [
            ['**نسبتين**', 'z-test أو chi-square'],
            ['عيّنات مطابقة (matched pairs)', 'McNemar chi-square؛ بنستخدم الأزواج المختلفة بس'],
            ['عيّنة صغيرة (expected < 5)', 'Fisher exact test'],
            ['**متوسطين**', 't-test (مستقلة) أو paired t-test'],
            ['أكثر من مجموعتين', 'ANOVA (F-test)']] },
          { k: 'key', b: 'الـ chi-square: x² أكبر من 3.84 بدرجة حرية وحدة ← دال عند 5%.' },
          { k: 'terms', t: 'ANOVA', i: [['H0', 'كل المتوسطات متساوية'], ['H1', 'على الأقل متوسط واحد مختلف']] }
        ] }
    ],
    tip: '**Type I** = إنذار كاذب: شفت فرق مش موجود. **Type II** = عمى: ما شفت فرق موجود. والـ **power** = 1 − β.'
  },
  cause: {
    sum: 'الارتباط مقابل السببية، أنواع المتغيرات، قياس الارتباط (correlation و regression)، مشاكل إثبات السببية، والمعايير المؤكّدة (**Hill**).',
    sec: [
      { h: 'الارتباط وأنواع المتغيرات', en: 'Association & types of variables', idea: 'متغيرين بيتغيّروا مع بعض مش يعني واحد سبب الثاني.',
        blocks: [
          { k: 'terms', i: [
            ['Association', 'تغيّر متغير مع تغيّر الثاني (covariation أو correlation)؛ موجب أو سالب'],
            ['Causal', 'تغيّر الـ independent (exposure) بيسبّب تغيّر الـ dependent (disease)']] },
          { k: 'key', b: 'الارتباط **مش** دليل سببية.' },
          { k: 'terms', t: 'أنواع المتغيرات', i: [
            ['independent', 'التعرّض'], ['dependent', 'المرض'], ['confounding', 'مرتبط بالاثنين'],
            ['intermediate', 'على الطريق: salt ← hypertension ← CHD'],
            ['background', 'عمر، جنس'],
            ['Effect modifier', 'بيغيّر قوة تأثير السبب']] },
          { k: 'pts', i: ['ممكن متغير ثالث مخفي (stress) يعمل ارتباط وهمي بين مرضين.'] }
        ] },
      { h: 'قياس الارتباط', en: 'Measuring association', idea: 'الـ r بيقول قديش العلاقة قوية، والـ regression بيقول قديش بيتغيّر.',
        blocks: [
          { k: 'chips', t: 'المقاييس', i: ['RR', 'OR', 'AR', 'population AR%'] },
          { k: 'vs', t: 'Correlation coefficient (r): بين −1 و +1', th: ['r', 'الارتباط'], rows: [['±0.7 لـ ±1', 'قوي'], ['±0.4–0.7', 'متوسط'], ['±0.2–0.4', 'ضعيف'], ['0', 'ما في']] },
          { k: 'chips', t: 'أنواعه', i: ['Pearson', 'Spearman', 'Kendall'] },
          { k: 'terms', i: [
            ['Regression coefficient', 'متوسط التغيّر بالـ dependent لكل وحدة تغيّر بالـ independent'],
            ['multiple regression', 'لعدة متغيرات']] }
        ] },
      { h: 'مشاكل إثبات السببية وخطواته', en: 'Problems & steps in establishing causality', idea: 'السببية صعبة تنثبت، فبنمشي خطوات وبنحكي «استدلال» مش «إثبات».',
        blocks: [
          { k: 'chips', t: 'المشاكل', i: ['تعدد الأسباب: TB bacillus **ضروري مش كافي**', 'Koch’s postulates ما بتنطبق على غير المعدية', 'فترة كمون طويلة', 'غياب الـ specificity', 'confounders و bias', 'الإحصاء لحاله ما بيفرّق'] },
          { k: 'steps', i: [
            ['(1) الارتباط حقيقي ومش صدفة، على مستوى الأفراد مش ecological، ومش numerator analysis', ''],
            ['(2) مش بسبب bias أو confounding', ''],
            ['(3) المعايير المؤكّدة', '']] },
          { k: 'key', b: 'لهيك بنقول **causal inference** أو likelihood بدل causal conclusion.' }
        ] },
      { h: 'المعايير المؤكّدة ونماذج السببية', en: 'Confirmatory criteria & causal models', idea: 'كل معيار بيقوّي الاستنتاج، بس الـ temporality شرط لازم.',
        blocks: [
          { k: 'terms', i: [
            ['Strength', 'RR كبير'],
            ['Biological gradient', 'dose-response'],
            ['Temporality', 'السبب قبل النتيجة؛ الشرط الإلزامي'],
            ['Plausibility/coherence', 'منطقي بيولوجياً'],
            ['Consistency', 'دراسات بأماكن وباحثين مختلفين'],
            ['Specificity', 'سبب واحد لنتيجة وحدة'],
            ['Experimental proof', 'cessation experiments']] },
          { k: 'vs', t: 'نماذج السببية', th: ['النموذج', 'مثال'], rows: [
            ['Direct', 'lead ← poisoning'],
            ['Indirect', 'iodine deficiency ← goitre ← adenoma'],
            ['Interaction/synergism', 'الحصبة مع سوء التغذية = وفيات أكثر'],
            ['Conditional', 'falciparum malaria + quinine ← blackwater fever، ولا واحد لحاله']] }
        ] }
    ],
    tip: 'الشرط الوحيد اللي لازم 100%: **Temporality**. والباقي (القوة، التدرج، الثبات، المعقولية، التجربة، الخصوصية) بيقوّوا الاستنتاج.'
  },
  ethics: {
    sum: 'ليش صارت الأخلاقيات ضرورية، المبادئ الثلاثة، **Nuremberg** و **Helsinki**، الموافقة المستنيرة والفئات المحمية، سوء السلوك البحثي، ولجان المراجعة.',
    sec: [
      { h: 'التاريخ والمبادئ', en: 'History & principles', idea: 'مع الأدوية المصنّعة والتجارب على البشر صارت الأخلاقيات ضرورية.',
        blocks: [
          { k: 'pts', i: [
            'لمعظم التاريخ كانت الأدوية من **مصادر طبيعية**، والخبرة الطويلة أثبتت إنها ما بتضر بجرعاتها المعتادة.',
            'فما كان في حاجة لقواعد للتجارب؛ مع الأدوية المصنّعة صار لازم. أولها المؤثر: **Salvarsan** للزهري.',
            'التجربة فيها **صدفة** ومجهول، لهيك الأخلاقيات أساسية لما يكون المشاركين بشر.'] },
          { k: 'terms', t: '3 مبادئ', i: [
            ['beneficence', 'الفائدة تبرر الخطر وتجنّب الضرر'],
            ['respect for rights', 'حرية الاختيار وحماية الضعفاء'],
            ['justice', 'توزيع عادل للعبء والفائدة']] }
        ] },
      { h: 'الإعلانات الدولية', en: 'International declarations', idea: 'نورمبرغ فرضت الموافقة، وهلسنكي نظّمت البحث الطبي على البشر.',
        blocks: [
          { k: 'terms', i: [
            ['Nuremberg Code (1947)', 'ما في بحث على البشر بدون voluntary consent'],
            ['Declaration of Helsinki', 'World Medical Association بمساعدة WHO'],
            ['Helsinki II (1975)', 'biomedical research involving human subjects']] },
          { k: 'key', b: 'الـ Helsinki II اعتُمد بالـ 29th World Medical Assembly في **Tokyo** (مش هولندا).' },
          { k: 'chips', t: 'أسبابها', i: ['تجارب ما بتتبع الأسس العلمية', 'كثرة الأبحاث الطبية الحيوية على البشر'] },
          { k: 'chips', t: 'كل بحث لازم', i: ['مبني على تجارب مخبرية وحيوانية وأدبيات', '**protocol** بيراجعه لجنة مستقلة', 'باحثين مؤهلين', '**تقييم دقيق للمخاطر المتوقعة**', '**احترام الخصوصية**', 'دقة النتائج'] },
          { k: 'key', b: '**مصلحة المشارك فوق مصلحة العلم والمجتمع**.' }
        ] },
      { h: 'الموافقة المستنيرة والفئات المحمية', en: 'Informed consent & vulnerable groups', idea: 'المشارك لازم يفهم ويوافق بحرية، وفي فئات بدها حماية زيادة.',
        blocks: [
          { k: 'chips', t: 'المشارك لازم يعرف', i: ['الهدف', 'الطرق', 'الفوائد', 'المخاطر والإزعاج', 'إنه **حر ينسحب بأي وقت**'] },
          { k: 'pts', i: ['بدون ضغط، خصوصاً لو تابع للطبيب.', 'للعاجز قانونياً بنآخذ موافقة الوصي.'] },
          { k: 'vs', th: ['الفئة', 'القاعدة'], rows: [
            ['Children', 'بس لأبحاث ما بتنعمل على الكبار (أمراض الأطفال)، وبموافقة الأهل أو الوصي'],
            ['Pregnant & nursing women', 'ممنوع البحث غير العلاجي اللي فيه أي خطر على الجنين أو الرضيع'],
            ['Mentally ill', 'بس لأبحاث أصل الأمراض النفسية وعلاجها، وبموافقة العائلة (وقيمتها أحياناً مشكوكة)'],
            ['Community-based research', 'القرار للسلطة الصحية مع إعلام المجتمع بالأهداف والفوائد والمخاطر']] },
          { k: 'chips', t: 'Vulnerable groups: موافقتهم ممكن ما تكون حرة', i: ['طلاب طب وتمريض', 'موظفين صغار', 'شركات الأدوية', 'جنود', '**سجناء**'] }
        ] },
      { h: 'سوء السلوك البحثي والمراجعة', en: 'Research misconduct & review', idea: 'اختلاق أو تزوير أو نسخ = سوء سلوك، ولجنة الأخلاقيات بتحمي المشارك.',
        blocks: [
          { k: 'terms', i: [
            ['Fabrication', 'اختلاق بيانات أو نتائج غير موجودة'],
            ['Falsification', 'تغيير أو تلاعب بنتائج حقيقية'],
            ['Plagiarism', 'نسخ شغل غيرك']] },
          { k: 'pts', i: [
            'ما بنذكر اسم مصنع أو شركة بالبحث، حتى لو المنتج طلع غير ثابت.',
            'طالب الطب **ما بيسحب دم** من المرضى؛ بيعمله شخص مؤهل.'] },
          { k: 'chips', t: 'Ethical review committee بتتأكد', i: ['التدخل والدواء آمنين', 'الموافقة سليمة', 'الباحث مؤهل', 'سرية البيانات محمية'] },
          { k: 'pts', i: ['استخدام الحيوانات إله إرشادات (CIOMS)، وما بنستخدم أطفال متطوعين ولا حيوانات برية عشوائياً.'] }
        ] }
    ],
    tip: '**Nuremberg 1947** = Consent. **Helsinki II 1975** = Tokyo. والمبادئ الثلاثة: Benefit · Rights · Justice.'
  },
  proposal: {
    sum: 'مكونات مقترح البحث، العنوان والأهداف والفرضيات، مراجعة الأدبيات ومصادرها، البحث النوعي والاستبيان، وطرق عرض البيانات.',
    sec: [
      { h: 'مقترح البحث', en: 'The research proposal', idea: 'طلب موافقة أو تمويل، وبيعتمد على قديش مكتوب صح وبتسلسل منطقي.',
        blocks: [
          { k: 'pts', i: [
            '**Proposal** = طلب تمويل أو موافقة من المشرف؛ الموافقة بتعتمد على قدّيش مكتوب **صح وبتسلسل منطقي**.',
            'لازم يكون مفهوم لغير المتخصصين كمان (مش للخبراء بس)، وفيه **executive summary** بلغة بسيطة.'] },
          { k: 'flow', t: 'محتواه', i: ['statement of problem', 'relevance', 'literature review', 'objectives', 'variables', 'hypotheses', 'methodology', 'work plan', 'timeline', 'budget', 'references'] },
          { k: 'key', b: 'المقترح **ما فيه conclusions**.' },
          { k: 'pts', i: [
            'المشكلة لازم تكون مرتبطة بـ **national or local health activities**.',
            'من أشهر مصادر التمويل **internal and external grants**.',
            'الـ **timeline** لازم يكون **مرن** شوي، لأنه صعب نتوقع مدة كل خطوة.'] }
        ] },
      { h: 'العنوان والأهداف والفرضيات', en: 'Title, objectives & hypotheses', idea: 'عنوان قصير وواضح، وأهداف قابلة للقياس.',
        blocks: [
          { k: 'chips', t: 'العنوان الجيد', i: ['قصير', '**simple**', 'واضح', 'جذاب', 'بيعطي **positive impression**', '**بدون abbreviations ولا jargon**'] },
          { k: 'terms', i: [
            ['General objective', 'شو بدنا نحقق وليش'],
            ['Specific objectives', 'أجزاء منطقية صغيرة قابلة للقياس'],
            ['Hypothesis', 'تنبؤ محدد عن علاقة متغيرين أو أكثر (independent و dependent)']] },
          { k: 'key', b: 'الأهداف بتنكتب بأفعال قابلة للقياس: to determine, to measure, to compare؛ مش «to study».' },
          { k: 'pts', i: ['الأهداف بتمنعك تجمع بيانات مش مرتبطة بالموضوع.'] }
        ] },
      { h: 'مراجعة الأدبيات', en: 'Literature review', idea: 'تعرف شو معروف أصلاً، وتبني عليه مش تنسخه.',
        blocks: [
          { k: 'chips', t: 'هدفها', i: ['تعرف **شو معروف أصلاً**', 'تصقل المشكلة', 'تحدد المتغيرات (منها الـ independent و risk factors)', 'تصيغ الفرضيات', 'تختار المنهجية'] },
          { k: 'pts', i: ['منها ممكن **تغيّر المنهجية** و**تعدّل العنوان**.', 'مبنية على **تراكم المعرفة والتعلم من شغل الآخرين**، مش نسخ.'] },
          { k: 'chips', t: 'مصادرها', i: ['**scientific journals** والكتب (mode one knowledge)', 'Index Medicus و **MEDLINE**', 'bibliographies', 'الإحصائيات الوطنية', '**الخبراء بالمجال**'] },
          { k: 'key', b: 'الـ **Bibliography** بتساعد المهتمين بأبحاث لاحقة.' }
        ] },
      { h: 'جمع البيانات وعرضها', en: 'Data collection & presentation', idea: 'كمّي أو نوعي أو الاثنين، والرسم المناسب حسب نوع البيانات.',
        blocks: [
          { k: 'terms', i: [
            ['quantitative', 'أرقام وإحصاء'],
            ['qualitative', 'معاني وتجارب؛ البحث ممكن يكون الاثنين']] },
          { k: 'pts', i: ['البحث النوعي: **focus groups** ومقابلات معمّقة، عيّنة **purposive** مش عشوائية، وما بيستخدم أدوات standardized.'] },
          { k: 'chips', t: 'الاستبيان', i: ['أسئلة closed (أسهل تحليل) أو open-ended', 'لغة بسيطة بدون **leading questions**', '**pretest** قبل الاستخدام', 'نص ساعة أو أقل', 'تدريب الـ interviewers و call-backs'] },
          { k: 'vs', t: 'عرض البيانات', th: ['الرسم', 'لشو'], rows: [
            ['histogram', 'توزيع متغير مستمر، بدون فراغات'],
            ['bar chart', 'فئات، بفراغات'],
            ['pie chart', 'أجزاء من كل'],
            ['scatter diagram', 'علاقة متغيرين'],
            ['line graph', 'اتجاهات']] }
        ] }
    ],
    tip: 'العنوان الجيد = قصير + واضح + جذاب، بدون اختصارات ولا jargon. والمقترح ما فيه نتائج ولا استنتاجات.'
  }
};

/* Past exam questions (final 2025, midterms 2025) with the correct key. Where the two exams' students disagreed, the note says so. */
window.PD_RES_QUIZ = [
  /* basics */
  Z('basics', 'Research is:', ['Working in a scientific way to search for the truth of any problem', 'Searching again and again', 'Both', 'Not any'], 0, 'البحث = طريقة علمية منظّمة للوصول للحقيقة، مش مجرد تكرار البحث.'),
  TF('basics', 'A research is any way to get knowledge through working to discover it.', true, 'تعريف الكتاب: سعي للمعرفة عبر البحث والتقصّي والتجربة.'),
  Z('basics', 'Which of the following is NOT a characteristic of research?', ['Research is problem oriented', 'Research is not a process', 'Both', 'Not any'], 1, 'البحث process منظّم و problem-oriented، فالعبارة الغلط «not a process».'),
  Z('basics', 'The main characteristic of scientific research is:', ['Empirical', 'Theoretical', 'Experimental', 'All'], 3, 'سؤال متكرر وجوابه All.'),
  Z('basics', 'Deductive inference is a:', ['Empirical research', 'Applied research', 'Both', 'Not any'], 3, 'الـ deductive مناسب للبحث النظري (theoretical)، مش empirical ولا applied.'),
  Z('basics', 'Health research usually:', ['Moves from specific to general', 'Deductive inference', 'Both', 'Not any'], 0, 'البحث الصحي inductive: من الخاص للعام.'),
  Z('basics', 'The force of advances in research is:', ['Reasoning', 'Inference', 'Both', 'Not any'], 2, 'الكتاب: Reasoning, or inference is the force of advances in research.'),
  Z('basics', 'Empirical research is achieved by:', ['Estimation parameters', 'Measurement of variables', 'Testing of hypothesis', 'All'], 3, 'الثلاث إجراءات مع بعض.'),
  TF('basics', 'Research is empirical in nature, meaning that it uses statistical procedures.', true, 'الإحصاء هي الأداة اللي بتخلي البحث الصحي empirical.'),
  Z('basics', 'Health research in general:', ['Theoretical research', 'Applied research', 'Both', 'Not any'], 2, 'الكتاب: البحث الصحي ممكن يكون empirical أو theoretical، basic أو applied.'),
  Z('basics', 'Which type of research is conducted to help in solving problems?', ['Exploratory research', 'Basic research', 'Applied research', 'All'], 2, 'Applied = موجّه لحل مشكلة.'),
  Z('basics', 'The data of research is:', ['Qualitative', 'Quantitative', 'Both', 'Not any'], 2, 'البيانات كمّية ونوعية.'),
  Z('basics', 'Which of the following is the first step in starting the research process?', ['Identification of problem', 'Survey of related literature', 'Both', 'Not any'], 0, 'أول خطوة تحديد المشكلة، بعدها مراجعة الأدبيات.'),
  Z('basics', 'Formulation of hypothesis may be required in:', ['Health research', 'Historical research', 'Both', 'Not any'], 2, 'صياغة الفرضية ممكن تلزم بالنوعين.'),
  TF('basics', 'An hypothesis is a specific statement of prediction.', true, 'الفرضية = تنبؤ محدد عن علاقة بين متغيرات.'),
  Z('basics', 'In a coordinated plan to prevent and control disease we look to:', ['Identify hypotheses', 'Formally test hypotheses', 'Both', 'Not any'], 2, 'الدراسات الوصفية بتولّد الفرضيات والتحليلية بتختبرها، والخطة المتكاملة بتحتاج الاثنين. (إجابات الطلاب اختلفت بين الامتحانين.)'),
  Z('basics', 'Types of research that try to describe some characteristics of the respondent with no control over variables is:', ['Basic research', 'Applied research', 'Both', 'Not any'], 3, 'هذا البحث الوصفي (descriptive)، مش basic ولا applied.'),
  Z('basics', 'If we want to study a phenomenon in a population we should use:', ['Hypothesis testing', 'Case report study', 'Both', 'Not any'], 0, 'الـ case report بيوصف فرد أو أفراد، أما ظاهرة بمجتمع فبتحتاج دراسة بتختبر فرضية.'),
  Z('basics', 'Survey research studies:', ['Populations', 'Events', 'Both', 'Not any'], 2, 'المسوحات بتدرس مجتمعات وأحداث.'),
  Z('basics', 'If we are working on the whole population, then it is:', ['More accurate', 'Takes a lot of time', 'Both', 'Not any'], 2, 'الـ census أدق بس بياخذ وقت كبير.'),
  /* design */
  Z('design', 'To study the incidence of disease we use:', ['Cohort study', 'Cross-sectional study', 'Both', 'Not any'], 0, 'Incidence ← cohort.'),
  Z('design', 'When you want to study the prevalence of a disease you should use:', ['Cross-sectional study', 'Case control', 'Case report', 'All'], 0, 'Prevalence ← cross-sectional.'),
  Z('design', 'When disease outcomes are rare we use:', ['Cohort study', 'Case control study', 'Both', 'Not any'], 1, 'المرض النادر ← case-control.'),
  Z('design', 'Cross-sectional studies can measure:', ['Prevalence of disease', 'Study non-fatal disease', 'Both', 'Not any'], 2, 'بتقيس الانتشار ومناسبة للأمراض المزمنة غير القاتلة.'),
  Z('design', 'Cross-sectional studies are:', ['Starting study after disease appears', 'Starting study at the same time the disease appears', 'Both', 'Not any'], 1, 'التعرّض والمرض بنفس النقطة الزمنية.'),
  TF('design', 'A cross-sectional study is one that takes place at a single point in time.', true, 'لقطة بنقطة زمنية وحدة.'),
  TF('design', 'In a cross-sectional survey, the source population must be representative of the target population, and the sample population must be representative of the source population.', true, 'كل مستوى لازم يمثّل اللي قبله.'),
  Z('design', 'Cohort studies are:', ['Study several outcomes for each exposure', 'Inefficient for rare diseases', 'Both', 'Not any'], 2, 'العبارتين صح حسب الكتاب: بتدرس أكثر من نتيجة، وغير فعّالة للأمراض النادرة.'),
  Z('design', "It's suitable for collecting data in the future:", ['Cohort study', 'Case control study', 'Both', 'Not any'], 0, 'الـ cohort prospective بتتابع للمستقبل.'),
  Z('design', 'Prospective studies are:', ['Predicting diseases in the future', 'Studying diseases in the past', 'Both', 'Not any'], 0, 'Prospective = للأمام.'),
  Z('design', 'Descriptive studies describe:', ['Occurrence of outcome', 'Association between exposure and outcome', 'Both', 'Not any'], 0, 'الوصفية بتوصف الحدوث، والتحليلية بتدرس الارتباط.'),
  Z('design', 'Descriptive studies:', ['Describe outcomes', 'Describe relationship between variables', 'Both', 'Not any'], 0, 'الوصفية بتوصف النتيجة، مش العلاقة.'),
  Z('design', 'The highest risk of bias happens when we use:', ['Cross-sectional', 'Cohort study', 'Case report', 'Not any'], 2, 'الـ case report بدون مجموعة مقارنة.'),
  Z('design', 'In case series we can depend on:', ['Single source', 'Multiple sources', 'Both', 'Not any'], 2, 'الحالات ممكن تيجي من مصدر واحد أو عدة مصادر.'),
  Z('design', 'Case cross-over studies are:', ['Descriptive analysis', 'Hypothesis testing', 'Both', 'Not any'], 1, 'تصميم تحليلي بيختبر فرضية.'),
  Z('design', 'Observational studies are:', ['We cannot control the environment of the experiment', 'An experimental design', 'Both', 'Not any'], 0, 'بالملاحظة ما بنتحكم بالبيئة.'),
  TF('design', 'Grouped data is a type of observational studies.', true, 'الدراسات بالبيانات المجمّعة (ecological) دراسات ملاحظة.'),
  Z('design', 'In experimental studies (RCTs) we have:', ['Treatment groups', 'Comparison groups', 'Both', 'Not any'], 2, 'مجموعة علاج ومجموعة مقارنة.'),
  Z('design', 'The person in our study we did not treat, we call them:', ['Non sampling group', 'Comparison groups', 'Both', 'Not any'], 1, 'اللي ما عالجناهم = comparison group.'),
  Z('design', 'The research that applies the laws at the time of field study and we control everything about our study is:', ['Experimental research', 'Action research', 'Both', 'Not any'], 0, 'السيطرة على كل شي = experimental.'),
  /* sampling */
  Z('sampling', 'When a research problem is related to a heterogeneous population, the most suitable sampling method is:', ['Stratified sampling', 'Cluster sampling', 'Convenient sampling', 'Snowball sampling'], 0, 'المجتمع غير المتجانس بنقسمه لطبقات.'),
  Z('sampling', 'A method of sampling that ensures proportional representation of all sections of the population is:', ['Simple random sampling', 'Stratified sampling', 'Quota sampling', 'All'], 1, 'Stratified.'),
  Z('sampling', 'Which of the following is NOT a type of non-probability sample?', ['Stratified', 'Quota', 'Both', 'Not any'], 0, 'الـ stratified احتمالية.'),
  Z('sampling', 'Which of the following is a probability sampling:', ['Systematic sampling', 'Judgment sampling', 'Both', 'Not any'], 0, 'الـ judgment غير احتمالية.'),
  Z('sampling', 'Which of the following is non-probability sampling:', ['Convenience sampling', 'Quota sampling', 'Both', 'Not any'], 2, 'الاثنين غير احتمالية.'),
  Z('sampling', 'Which one is called non-probability sampling?', ['Quota sampling', 'Stratified sampling', 'Both', 'Not any'], 0, 'Quota.'),
  Z('sampling', 'Cluster sampling, stratified sampling and systematic sampling are types of:', ['Random sampling', 'Non random sampling', 'Indirect sampling', 'Not any'], 0, 'كلها عشوائية (probability).'),
  Z('sampling', '…… is a preferred sampling method for the population with finite size.', ['Systematic sampling', 'Quota sampling', 'Purpose sampling', 'Cluster sampling'], 0, 'Systematic من قائمة محدودة.'),
  Z('sampling', 'Random sampling is helpful as it is:', ['Free from personal bias', 'Reasonably accurate', 'An economical method of data collection', 'All'], 3, 'كل المزايا مع بعض.'),
  TF('sampling', 'Cluster sampling is an internal homogeneity.', false, 'الـ cluster من جوّا غير متجانس (مجتمع مصغّر). الطبقات (strata) هي المتجانسة من جوّا. (كثير طلاب جاوبوا صح بالنصفي.)'),
  TF('sampling', 'Convenience sampling is increasing of bias.', true, 'العيّنة الملائمة بتزيد التحيّز.'),
  TF('sampling', 'Convenience population is an example of a probability-based sampling.', false, 'الـ convenience غير احتمالية.'),
  Z('sampling', 'A scientific definition of population is:', ['All the people who have specific characters, even if their number is 12', 'All the residents in a country', 'Both', 'Not any'], 0, 'المجتمع = كل اللي عندهم الخصائص المحددة مهما كان عددهم.'),
  TF('sampling', 'The sample population is the group of individuals that are asked to participate in a research study.', true, 'Sample population.'),
  Z('sampling', 'Which one of the following is the source of population data?', ['Census', 'Demographic Health Surveys', 'Both', 'Not any'], 2, 'المصدرين.'),
  Z('sampling', 'Discrete variables can be converted to:', ['Continuous', 'Nominal', 'Numerical', 'Not any'], 0, 'الكتاب: المتغيرات المنفصلة بفئات كثيرة بنعاملها continuous.'),
  Z('sampling', 'The alternative hypothesis in an ANOVA test is:', ['Mean of population 1 ≠ mean of population 2 ≠ population 3', 'At least one sample mean is different', 'Not any', 'Both'], 1, 'H1 بالـ ANOVA: على الأقل متوسط واحد مختلف.'),
  /* ethics */
  TF('ethics', 'The medical student can draw blood from patients.', false, 'سحب الدم بيعمله شخص مؤهل، مش طالب الطب.'),
  TF('ethics', 'You can name the factory of a medical product if you are sure its product is unstable.', false, 'ما بنذكر اسم المصنع أو الشركة بالبحث. (كثير طلاب جاوبوا صح بالنصفي.)'),
  Z('ethics', 'The reasons for the Helsinki declarations may be:', ["The experiments don't follow the scientific issues", 'It is involving biomedical research', 'Both', 'Not any'], 2, 'السببين مع بعض.'),
  Z('ethics', 'Before two centuries the ethics on human experiments did not apply because:', ['Side effects of drugs were unknown', 'Drugs were natural', 'Both', 'Not any'], 1, 'الكتاب: الأدوية كانت من مصادر طبيعية والخبرة الطويلة أثبتت إنها ما بتضر.'),
  Z('ethics', 'Every biomedical research should be:', ['Protected by careful assessment of predicted risks', 'Respecting the privacy of people', 'Both', 'Not any'], 2, 'من مبادئ هلسنكي الاثنين.'),
  TF('ethics', 'Children and pregnant women are groups which are protected by the Helsinki II declaration.', true, 'فئات محمية بشروط خاصة.'),
  TF('ethics', 'Helsinki II was declared in Holland in 1975.', false, 'اعتُمد سنة 1975 في Tokyo.'),
  Z('ethics', 'As to the Helsinki II declaration, we can implement our experiments on:', ['Mental ill persons', 'Prisoners', 'Both', 'Not any'], 3, 'الفئتين محميتين؛ المرضى النفسيين بس لأبحاث أمراضهم وبموافقة الأهل، والسجناء موافقتهم مش حرة.'),
  Z('ethics', 'Related to international ethics we can:', ["Use voluntary child's", 'Use wild animals in our experiment', 'Both', 'Not any'], 3, 'الطفل ما بيقدر يعطي موافقة لحاله، والحيوانات إلها إرشادات.'),
  Z('ethics', 'Fabrication can be characterized by:', ['Fabrication data', 'Changing results', 'Both', 'Not any'], 0, 'Fabrication = اختلاق بيانات؛ تغيير النتائج = falsification.'),
  /* proposal */
  TF('proposal', 'A proposal is usually a request for funding or supervisory approval.', true, 'تعريف المقترح.'),
  TF('proposal', 'An approval depends on how well and correctly the proposal is written and flows logically.', true, 'الكتابة الصحيحة والتسلسل المنطقي.'),
  TF('proposal', 'The proposal is comprehensible to only experts in the field.', false, 'لازم يفهمه غير المتخصصين كمان (executive summary).'),
  Z('proposal', 'Any proposal should not contain:', ['Objectives', 'Conclusions', 'Both', 'Not any'], 1, 'ما في استنتاجات قبل البحث.'),
  TF('proposal', 'One of the most common sources of funding is internal and external grants.', true, 'المنح الداخلية والخارجية.'),
  TF('proposal', 'When creating a research timeline, a researcher must keep the schedule somewhat flexible since predicting how long some steps will take can be difficult.', true, 'الجدول الزمني مرن.'),
  Z('proposal', 'In our health studies the problem should be:', ['National or international health activity', 'Gives an idea about our results', 'Both', 'Not any'], 0, 'المشكلة مرتبطة بالأنشطة الصحية الوطنية أو المحلية.'),
  Z('proposal', 'Characteristics of effective titles should be:', ['Using abbreviation', 'Positive impression', 'Both', 'Not any'], 1, 'بدون اختصارات.'),
  TF('proposal', 'A good title is complex, clear and attractive.', false, 'العنوان الجيد simple مش complex.'),
  TF('proposal', 'A good title contains jargon words.', false, 'بدون jargon.'),
  TF('proposal', 'Objectives help you to avoid collecting data not strictly related.', true, 'الأهداف بتحدد البيانات اللازمة.'),
  TF('proposal', "Objectives of the study should be expressed in measurable terms like 'to study'.", false, '«to study» مش قابلة للقياس؛ بنستخدم to determine أو to compare.'),
  Z('proposal', 'Why do you need to review the existing literature?', ['To help in your general studying', 'To find out what is already known about your area of interest', 'Both', 'Not any'], 1, 'جواب الكتاب: تعرف شو معروف عن موضوعك.'),
  Z('proposal', 'From literature review you can:', ['Change your methodology', 'Modify your title', 'Both', 'Not any'], 2, 'الاثنين.'),
  Z('proposal', 'A literature review is based on:', ['Copy from the work of others', 'Knowledge accumulated and learning from other works', 'Both', 'Not any'], 1, 'تعلّم من شغل الآخرين، مش نسخ.'),
  Z('proposal', 'The sources of your literature review are from:', ['Mode one knowledge (scientific journals)', 'Experts in the field', 'Both', 'Not any'], 2, 'المجلات العلمية والخبراء.'),
  TF('proposal', 'Literature review helps you to choose your independent variables.', true, 'المراجعة بتحدد المتغيرات.'),
  TF('proposal', 'Determining risk factors is an important part of the literature review you should search.', true, 'عوامل الخطر من أهم ما نبحث عنه.'),
  Z('proposal', 'Bibliography given in a research report:', ['Helps those interested in further research', 'Shows vast knowledge of the researcher', 'Has no relevance to research', 'All'], 0, '«All» غلط لأنها بتشمل «no relevance».'),
  Z('proposal', 'The methods which are used to collect data in qualitative studies are from:', ['Questionnaires', 'Focus groups', 'Both', 'Not any'], 1, 'Focus groups أداة نوعية؛ الاستبيان المغلق كمّي.'),
  TF('proposal', 'The researcher uses standardized instruments in qualitative research.', false, 'الأدوات المقننة للبحث الكمّي.'),
  TF('proposal', 'Qualitative data collection is based on a random sample of individuals.', false, 'العيّنة النوعية purposive.')
];
})();
