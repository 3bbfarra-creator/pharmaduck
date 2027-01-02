/* عيّنة المقطع المتحرك: الـ synapse والـ benzodiazepines. كل معلومة من شرح الفارما (lessons.js: sedhyp) ومشاهد synapse وgaba. */
window.pdClip.def('cns', {
  title: 'أدوية الجهاز العصبي',
  beats: [
    { k: 'open', tab: 'المقدمة', lines: [[3.6, 'كيف الدوا بيهدّي الدماغ؟']],
      el: [[0, 'big', 'كيف الدوا بيهدّي الدماغ؟'], [0.35, 'violet', 'SYNAPSE'], [0.5, 'navy', 'GABA'], [0.65, 'red', 'BENZODIAZEPINES']] },
    { k: 'scene', t: 'The synapse', tab: 'الـ Synapse', scene: 'synapse:serN',
      lines: [[4.2, 'العصبون بيطلق الـ neurotransmitter بالـ synapse.'], [4, 'بيرتبط بالـ receptor، فبتطلع إشارة.'], [4, 'والدوا بيقوّي هالإشارة، أو بيخفّفها.']],
      el: [[0.4, 'navy', 'NEUROTRANSMITTER'], [1.3, 'violet', 'RECEPTOR'], [2.2, 'red', '↑ SIGNAL'], [2.6, 'navy', '↓ SIGNAL']] },
    { k: 'scene', n: '01', t: 'Benzodiazepines', tab: 'الـ GABA', scene: 'gaba:gaba',
      lines: [[4, 'أول مجموعة: الـ benzodiazepines.'], [4.4, 'الـ GABA بيفتح قناة الـ chloride لحظة.']],
      el: [[0.5, 'navy', 'GABA-A RECEPTOR'], [1.3, 'violet', 'GABA'], [1.7, 'up', 'Cl⁻ INFLUX']] },
    { k: 'scene', n: '01', t: 'Benzodiazepines', tab: 'مع diazepam', scene: 'gaba:bzd',
      lines: [[4.4, 'مع الـ diazepam، القناة بتنفتح مرات أكثر.'], [4.2, 'بيدخل chloride أكثر، فالخلية بتهدى.']],
      el: [[0.2, 'red', 'diazepam'], [0.7, 'up', 'FREQUENCY'], [1.2, 'up', 'Cl⁻ INFLUX'], [1.6, 'navy', 'HYPERPOLARIZATION']] },
    { k: 'cards', n: '01', t: 'Benzodiazepines', tab: 'الاستخدام والتحذير',
      lines: [[5, 'بنستعملها للـ anxiety، والـ seizures، والـ alcohol withdrawal.'], [4.8, 'وانتبه: مع الـ alcohol أو الـ opioids، بيقوى تثبيط التنفّس.'], [3.8, 'والـ antidote هو flumazenil، بحذر.']],
      el: [[0.2, 'ok', 'Anxiety'], [0.45, 'ok', 'Seizures'], [0.7, 'ok', 'Alcohol withdrawal'], [1.2, 'warn', '+ alcohol / opioids → respiratory depression'], [2.2, 'row', 'Antidote', 'flumazenil']] },
    { k: 'sum', t: 'Summary', tab: 'الخلاصة',
      lines: [[4.6, 'الخلاصة: الـ benzodiazepines بتزيد تكرار فتح القناة.'], [4, 'أما الـ barbiturates، فبتزيد مدة الفتح.']],
      el: [[0.4, 'row', 'Benzodiazepines', '↑ frequency'], [1.3, 'row', 'Barbiturates', '↑ duration']] },
  ],
});
