/* «تداخل ولا آمن؟» data, part 3 (2026-11-28): CYP guide — loads after ddi-data-2.js.
   Only drugs already in the game (names match window.PD_DDI.ar), only the 5 main enzymes.
   Every entry is copied from the FDA table "Examples of Drugs that Interact with CYP Enzymes" (updated 2026-05-29):
   d[drug] = [[enzyme, role, level], ...]
     role: "i" inhibitor · "n" inducer · "s" substrate
     level for i/n: 3 strong · 2 moderate · 1 weak — for s: 3 sensitive · 2 moderately sensitive
   A drug missing here is not "safe" — the FDA list is examples, not every drug. */
window.PD_DDI.cyp = {
  src: 'https://www.fda.gov/drugs/drug-interactions-labeling/healthcare-professionals-fdas-examples-drugs-interact-cyp-enzymes-and-transporter-systems',
  e: ['3A', '2D6', '2C9', '2C19', '1A2'],
  d: {
    // inhibitors
    'Clarithromycin': [['3A', 'i', 3]],
    'Itraconazole': [['3A', 'i', 3]],
    'Ketoconazole': [['3A', 'i', 3]],
    'Erythromycin': [['3A', 'i', 2]],
    'Verapamil': [['3A', 'i', 2]],
    'Diltiazem': [['3A', 'i', 2]],
    'Fluconazole': [['2C19', 'i', 3], ['3A', 'i', 2], ['2C9', 'i', 2]],
    'Ciprofloxacin': [['1A2', 'i', 2], ['3A', 'i', 2]],
    'Amiodarone': [['2C9', 'i', 2], ['2D6', 'i', 1], ['3A', 'i', 1]],
    'Fluoxetine': [['2D6', 'i', 3], ['2C19', 'i', 3]],
    'Paroxetine': [['2D6', 'i', 3]],
    'Sertraline': [['2D6', 'i', 1]],
    'Escitalopram': [['2D6', 'i', 1]],
    'Oral contraceptive': [['1A2', 'i', 2]],
    'Allopurinol': [['1A2', 'i', 1]],
    'Omeprazole': [['2C19', 'i', 1], ['2C19', 's', 3]],
    // inducers
    'Rifampin': [['3A', 'n', 3], ['2C19', 'n', 3], ['1A2', 'n', 2], ['2C9', 'n', 2]],
    'Carbamazepine': [['3A', 'n', 3], ['2C9', 'n', 1]],
    // substrates
    'Simvastatin': [['3A', 's', 3]],
    'Lovastatin': [['3A', 's', 3]],
    'Midazolam': [['3A', 's', 3]],
    'Sildenafil': [['3A', 's', 3]],
    'Budesonide': [['3A', 's', 3]],
    'Atorvastatin': [['3A', 's', 2]],
    'Alprazolam': [['3A', 's', 2]],
    'Tadalafil': [['3A', 's', 2]],
    'Dextromethorphan': [['2D6', 's', 3]],
    'Metoprolol': [['2D6', 's', 2]],
    'Propranolol': [['2D6', 's', 2]],
    'Tramadol': [['2D6', 's', 2]],
    'Warfarin': [['2C9', 's', 2]],
    'Diazepam': [['2C19', 's', 2]],
    'Lansoprazole': [['2C19', 's', 2]],
    'Theophylline': [['1A2', 's', 2]],
  },
  // extra line in the two-drug checker when this drug is the substrate on this enzyme (tramadol label: CYP2D6 makes its active metabolite M1)
  note: {
    'Tramadol': ['2D6', 'بس انتبه: الترامادول بيتحوّل لمادته الفعّالة (M1) عن طريق 2D6، فمع مثبطات 2D6 مفعوله المسكّن ممكن يضعف رغم إن مستواه بيرتفع.'],
  },
};
