/* «مساعد مشروع التخرج»: quality / risk-of-bias tools. Each tool: what it is for, its domains or items (English, as in
   the published tool, with a short Arabic hint), the answers allowed, and how the overall judgement is reached.
   The names and structure follow the published tools; students cite the tool itself in their methods. */
export const TOOLS = {
  rob2: {
    name: 'RoB 2', full: 'Cochrane Risk of Bias tool for randomised trials (version 2)', for: 'التجارب العشوائية (RCTs)',
    ans: ['Low', 'Some concerns', 'High'],
    items: [
      { en: 'Bias arising from the randomisation process', ar: 'هل التوزيع عشوائي فعلاً ومخفي؟ والمجموعتين متشابهات بالبداية؟' },
      { en: 'Bias due to deviations from intended interventions', ar: 'هل المشاركين أخدوا العلاج المخصص إلهم؟ وهل التحليل intention-to-treat؟' },
      { en: 'Bias due to missing outcome data', ar: 'قديش انسحب ناس؟ وهل الانسحاب مرتبط بالنتيجة؟' },
      { en: 'Bias in measurement of the outcome', ar: 'هل اللي قاس النتيجة كان عارف مين أخد شو (blinding)؟' },
      { en: 'Bias in selection of the reported result', ar: 'هل النتائج المنشورة هي نفسها المخطط إلها بالبروتوكول؟' }
    ],
    overall: (a) => (a.includes('High') ? 'High' : a.every((x) => x === 'Low') ? 'Low' : 'Some concerns'),
    rule: 'وحدة High ← الكل High. الكل Low ← Low. غير هيك Some concerns.'
  },
  robinsi: {
    name: 'ROBINS-I', full: 'Risk Of Bias In Non-randomised Studies of Interventions', for: 'دراسات التدخّل غير العشوائية',
    ans: ['Low', 'Moderate', 'Serious', 'Critical'],
    items: [
      { en: 'Bias due to confounding', ar: 'في عوامل ثانية ممكن تفسّر النتيجة؟ وهل انضبطت؟' },
      { en: 'Bias in selection of participants', ar: 'هل طريقة اختيار المشاركين مرتبطة بالتدخّل والنتيجة؟' },
      { en: 'Bias in classification of interventions', ar: 'هل واضح مين أخد التدخّل ومين لأ؟' },
      { en: 'Bias due to deviations from intended interventions', ar: 'هل صار تغيير بالعلاج عن المخطط؟' },
      { en: 'Bias due to missing data', ar: 'في بيانات ناقصة كثير؟' },
      { en: 'Bias in measurement of outcomes', ar: 'هل قياس النتيجة موضوعي ومتساوي بين المجموعات؟' },
      { en: 'Bias in selection of the reported result', ar: 'هل اختاروا ينشروا النتائج الحلوة بس؟' }
    ],
    overall: (a) => ['Critical', 'Serious', 'Moderate', 'Low'].find((x) => a.includes(x)) || 'Low',
    rule: 'الحكم العام = أسوأ مجال.'
  },
  nos_cohort: {
    name: 'NOS (cohort)', full: 'Newcastle–Ottawa Scale for cohort studies', for: 'الدراسات الأترابية (Cohort)',
    ans: ['★', '★★', '—'], stars: true,
    items: [
      { en: 'Representativeness of the exposed cohort', ar: 'هل المعرّضين بيمثلوا المجتمع؟', max: 1, g: 'S' },
      { en: 'Selection of the non-exposed cohort', ar: 'هل غير المعرّضين من نفس المجتمع؟', max: 1, g: 'S' },
      { en: 'Ascertainment of exposure', ar: 'هل التعرّض موثّق بسجلات أو مقابلة منظمة؟', max: 1, g: 'S' },
      { en: 'Outcome not present at start of study', ar: 'هل النتيجة ما كانت موجودة بالبداية؟', max: 1, g: 'S' },
      { en: 'Comparability of cohorts (design or analysis)', ar: 'هل ضبطوا أهم العوامل المربكة؟ (لحد نجمتين)', max: 2, g: 'C' },
      { en: 'Assessment of outcome', ar: 'هل النتيجة اتقاست بشكل مستقل أو من سجلات؟', max: 1, g: 'O' },
      { en: 'Follow-up long enough for outcomes to occur', ar: 'هل المتابعة كانت كافية؟', max: 1, g: 'O' },
      { en: 'Adequacy of follow-up of cohorts', ar: 'هل الفاقد بالمتابعة قليل أو مشروح؟', max: 1, g: 'O' }
    ],
    overall: nosOverall,
    rule: 'مجموع النجوم من ٩. Good: ٣–٤ اختيار + ١–٢ مقارنة + ٢–٣ نتيجة. Poor: ٠–١ اختيار أو ٠ مقارنة أو ٠–١ نتيجة. غير هيك Fair.'
  },
  nos_cc: {
    name: 'NOS (case-control)', full: 'Newcastle–Ottawa Scale for case-control studies', for: 'دراسات الحالة والشاهد',
    ans: ['★', '★★', '—'], stars: true,
    items: [
      { en: 'Is the case definition adequate?', ar: 'تعريف الحالات واضح وموثّق؟', max: 1, g: 'S' },
      { en: 'Representativeness of the cases', ar: 'الحالات بتمثل المجتمع؟', max: 1, g: 'S' },
      { en: 'Selection of controls', ar: 'الشواهد من المجتمع نفسه؟', max: 1, g: 'S' },
      { en: 'Definition of controls', ar: 'الشواهد ما عندهم المرض؟', max: 1, g: 'S' },
      { en: 'Comparability of cases and controls', ar: 'ضبطوا أهم العوامل المربكة؟ (لحد نجمتين)', max: 2, g: 'C' },
      { en: 'Ascertainment of exposure', ar: 'التعرّض موثّق بسجلات أو بشكل أعمى؟', max: 1, g: 'O' },
      { en: 'Same method of ascertainment for cases and controls', ar: 'نفس الطريقة للمجموعتين؟', max: 1, g: 'O' },
      { en: 'Non-response rate', ar: 'نسبة عدم الاستجابة متقاربة؟', max: 1, g: 'O' }
    ],
    overall: nosOverall,
    rule: 'نفس قاعدة النجوم تبعت الـ cohort.'
  },
  jbi_prev: {
    name: 'JBI (prevalence)', full: 'JBI Critical Appraisal Checklist for Studies Reporting Prevalence Data', for: 'دراسات الانتشار والمقطعية',
    ans: ['Yes', 'No', 'Unclear', 'N/A'],
    items: [
      { en: 'Was the sample frame appropriate to address the target population?', ar: 'إطار العينة مناسب للمجتمع؟' },
      { en: 'Were study participants sampled in an appropriate way?', ar: 'طريقة أخذ العينة مناسبة؟' },
      { en: 'Was the sample size adequate?', ar: 'حجم العينة كافي؟' },
      { en: 'Were the study subjects and the setting described in detail?', ar: 'المشاركين والمكان موصوفين بالتفصيل؟' },
      { en: 'Was the data analysis conducted with sufficient coverage of the identified sample?', ar: 'التحليل غطى العينة كلها؟' },
      { en: 'Were valid methods used for the identification of the condition?', ar: 'طريقة تحديد الحالة صحيحة؟' },
      { en: 'Was the condition measured in a standard, reliable way for all participants?', ar: 'انقاست بنفس الطريقة للكل؟' },
      { en: 'Was there appropriate statistical analysis?', ar: 'التحليل الإحصائي مناسب؟' },
      { en: 'Was the response rate adequate, and if not, was the low response rate managed appropriately?', ar: 'نسبة الاستجابة كافية؟' }
    ],
    overall: yesShare,
    rule: 'نسبة «Yes»: ٧٠٪ وأكثر High quality، ٥٠–٦٩٪ Moderate، أقل Low (حدود شائعة بالأبحاث — اذكر اللي اعتمدته).'
  },
  quadas2: {
    name: 'QUADAS-2', full: 'Quality Assessment of Diagnostic Accuracy Studies 2', for: 'دراسات دقة التشخيص',
    ans: ['Low', 'Unclear', 'High'],
    items: [
      { en: 'Patient selection', ar: 'المرضى انختاروا بشكل متتالي أو عشوائي؟ وتجنّبوا case-control؟' },
      { en: 'Index test', ar: 'الفحص انقرأ بدون ما يعرفوا نتيجة الفحص المرجعي؟' },
      { en: 'Reference standard', ar: 'الفحص المرجعي بيصنّف الحالة صح؟' },
      { en: 'Flow and timing', ar: 'الكل أخد نفس الفحص المرجعي؟ والوقت بين الفحصين مناسب؟' }
    ],
    overall: (a) => (a.includes('High') ? 'High' : a.includes('Unclear') ? 'Unclear' : 'Low'),
    rule: 'وحدة High ← High. وإلا وحدة Unclear ← Unclear. الكل Low ← Low.'
  },
  casp_qual: {
    name: 'CASP (qualitative)', full: 'CASP Qualitative Studies Checklist', for: 'الدراسات النوعية',
    ans: ['Yes', 'No', "Can't tell"],
    items: [
      { en: 'Was there a clear statement of the aims of the research?', ar: 'الأهداف واضحة؟' },
      { en: 'Is a qualitative methodology appropriate?', ar: 'المنهج النوعي مناسب للسؤال؟' },
      { en: 'Was the research design appropriate to address the aims?', ar: 'التصميم مناسب؟' },
      { en: 'Was the recruitment strategy appropriate to the aims?', ar: 'اختيار المشاركين مناسب؟' },
      { en: 'Was the data collected in a way that addressed the research issue?', ar: 'جمع البيانات مناسب؟' },
      { en: 'Has the relationship between researcher and participants been adequately considered?', ar: 'تأثير الباحث على المشاركين انذكر؟' },
      { en: 'Have ethical issues been taken into consideration?', ar: 'الأخلاقيات انذكرت؟' },
      { en: 'Was the data analysis sufficiently rigorous?', ar: 'التحليل دقيق؟' },
      { en: 'Is there a clear statement of findings?', ar: 'النتائج واضحة؟' },
      { en: 'How valuable is the research?', ar: 'قيمة البحث (ناقشها بالكلام).' }
    ],
    overall: yesShare,
    rule: 'CASP ما إلها مجموع رسمي — كثير أبحاث بتستعمل نسبة «Yes» (٨ أو أكثر من ١٠ = جودة عالية). اذكر القاعدة اللي اعتمدتها.'
  },
  mmat: {
    name: 'MMAT', full: 'Mixed Methods Appraisal Tool (2018)', for: 'المراجعات اللي فيها أنواع دراسات مختلفة',
    ans: ['Yes', 'No', "Can't tell"],
    items: [
      { en: 'S1. Are there clear research questions?', ar: 'أسئلة البحث واضحة؟ (سؤال فرز)' },
      { en: 'S2. Do the collected data allow to address the research questions?', ar: 'البيانات بتجاوب الأسئلة؟ (سؤال فرز)' },
      { en: 'Criterion 1 for the study category', ar: 'المعيار ١ حسب نوع الدراسة (نوعية، RCT، غير عشوائية، وصفية، مختلطة)' },
      { en: 'Criterion 2 for the study category', ar: 'المعيار ٢' },
      { en: 'Criterion 3 for the study category', ar: 'المعيار ٣' },
      { en: 'Criterion 4 for the study category', ar: 'المعيار ٤' },
      { en: 'Criterion 5 for the study category', ar: 'المعيار ٥' }
    ],
    overall: yesShare,
    rule: 'MMAT ما بتشجّع على مجموع — اعرض الإجابات لكل معيار، وإذا لازم تلخّص استعمل عدد الـ Yes.'
  },
  amstar2: {
    name: 'AMSTAR 2', full: 'A MeaSurement Tool to Assess systematic Reviews 2', for: 'المراجعات المنهجية (للـ Umbrella)',
    ans: ['Yes', 'Partial yes', 'No'],
    items: [
      { en: '1. PICO components in research questions and inclusion criteria', ar: 'السؤال والمعايير فيهم PICO؟' },
      { en: '2. Protocol registered before the review (critical)', ar: 'في بروتوكول مسجّل؟', crit: true },
      { en: '3. Explanation of study designs included', ar: 'شرحوا ليش هاي التصاميم؟' },
      { en: '4. Comprehensive literature search (critical)', ar: 'البحث شامل؟', crit: true },
      { en: '5. Study selection in duplicate', ar: 'الفرز بشخصين؟' },
      { en: '6. Data extraction in duplicate', ar: 'الاستخراج بشخصين؟' },
      { en: '7. List of excluded studies with reasons (critical)', ar: 'قائمة المستبعدين مع الأسباب؟', crit: true },
      { en: '8. Included studies described in adequate detail', ar: 'وصفوا الدراسات كفاية؟' },
      { en: '9. Satisfactory technique for assessing risk of bias (critical)', ar: 'قيّموا الانحياز بأداة مناسبة؟', crit: true },
      { en: '10. Sources of funding for included studies reported', ar: 'ذكروا تمويل الدراسات؟' },
      { en: '11. Appropriate methods for statistical combination (critical)', ar: 'طرق التحليل التلوي مناسبة؟', crit: true },
      { en: '12. Impact of risk of bias on meta-analysis assessed', ar: 'درسوا أثر الانحياز على النتائج؟' },
      { en: '13. Risk of bias accounted for when interpreting results (critical)', ar: 'أخدوا الانحياز بعين الاعتبار بالتفسير؟', crit: true },
      { en: '14. Heterogeneity explained', ar: 'فسّروا التباين؟' },
      { en: '15. Publication bias investigated (critical)', ar: 'فحصوا انحياز النشر؟', crit: true },
      { en: '16. Conflicts of interest reported', ar: 'ذكروا تضارب المصالح؟' }
    ],
    overall: (a, items) => {
      const crit = items.map((it, i) => (it.crit && a[i] === 'No' ? 1 : 0)).reduce((x, y) => x + y, 0);
      const weak = items.map((it, i) => (!it.crit && a[i] === 'No' ? 1 : 0)).reduce((x, y) => x + y, 0);
      if (crit > 1) return 'Critically low';
      if (crit === 1) return 'Low';
      return weak > 1 ? 'Moderate' : 'High';
    },
    rule: 'أكثر من خلل حرج ← Critically low. خلل حرج واحد ← Low. بدون حرج وأكثر من ضعف واحد ← Moderate. غير هيك High.'
  }
};

function nosOverall(a, items) {
  let S = 0, C = 0, O = 0;
  items.forEach((it, i) => {
    const s = a[i] === '★★' ? Math.min(2, it.max) : a[i] === '★' ? 1 : 0;
    if (it.g === 'S') S += s; else if (it.g === 'C') C += s; else O += s;
  });
  const total = S + C + O;
  const q = S >= 3 && C >= 1 && O >= 2 ? 'Good' : (S <= 1 || C === 0 || O <= 1) ? 'Poor' : 'Fair';
  return `${q} (${total}/9)`;
}
function yesShare(a) {
  const used = a.filter((x) => x && x !== 'N/A');
  if (!used.length) return '—';
  const y = used.filter((x) => x === 'Yes').length;
  const p = Math.round((y / used.length) * 100);
  return `${p >= 70 ? 'High' : p >= 50 ? 'Moderate' : 'Low'} (${y}/${used.length} Yes)`;
}

/* colour of a judgement in the summary table: g good · y middle · r bad · n none.
   «High» means opposite things: high risk of bias (RoB 2, ROBINS-I, QUADAS-2) is bad, high quality/confidence is good. */
const RISK_TOOLS = ['rob2', 'robinsi', 'quadas2'];
export function tone(j, tool) {
  const s = String(j || '').trim();
  if (!s || s === '—') return 'n';
  if (RISK_TOOLS.includes(tool)) {
    if (s === 'Low') return 'g';
    if (/^(Some concerns|Moderate|Unclear)/.test(s)) return 'y';
    return 'r';
  }
  if (/^(Good|High)/.test(s) || s === 'Yes') return 'g';
  if (/^(Fair|Moderate|Partial|Unclear|Can)/.test(s)) return 'y';
  return 'r';
}
