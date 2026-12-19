/**
 * Mega Duck — stages 21–68 (2026-12-19, from the owner's doc «مراحل جديدة مقترحة لـ Mega Duck»).
 * Eight worlds of six stages, then «الحياة المهنية» with stages 69–70 (70 is the final boss), one per pharmacy subject; the sixth stage of each world is its boss stage.
 * Every stage has its own rule (`twist`), run by `../stageRules.js`; monsters use the 23 existing behaviours and
 * bosses the six existing skills, so only the rules are new engine code.
 * Monster stats come from a template per behaviour, scaled by the stage (hp +2.5% a stage after 20).
 * `tag` marks monsters a rule treats differently (dopamine side, metal, oil/water, plant class, acid/base).
 */

// [hp, speed, dmg, r, xp] per behaviour
const T = {
  melee: [34, 90, 10, 17, 6], ranged: [34, 62, 9, 17, 6], charge: [54, 80, 14, 19, 9], split: [36, 84, 10, 17, 6],
  heal: [44, 60, 6, 18, 7], explode: [32, 100, 20, 16, 6], sniper: [36, 70, 17, 16, 8], spread: [38, 68, 10, 18, 7],
  shield: [88, 50, 13, 22, 10], web: [38, 66, 9, 18, 7], clone: [56, 62, 12, 20, 9], zigzag: [32, 138, 9, 15, 5],
  orbit: [40, 72, 10, 18, 7], teleport: [40, 116, 11, 18, 7], summon: [54, 62, 10, 19, 9], tank: [120, 46, 16, 24, 12],
  leech: [46, 82, 11, 18, 7], phase: [38, 90, 11, 17, 7], burrow: [44, 86, 12, 18, 7], stomp: [90, 58, 16, 23, 11],
  pull: [50, 58, 10, 19, 8], laser: [40, 55, 12, 18, 8], mimic: [60, 70, 14, 20, 9],
};
const SHOOTERS = new Set(['ranged', 'sniper', 'spread', 'orbit', 'laser']);

// stage, world colour, then [id, emoji, name, behaviour, tag?, projEmoji?]
const W = [
  // ===== World 1: the nervous system (21–26) =====
  [21, '#a78bfa', [
    ['ach_drop', '💧', 'Acetylcholine', 'zigzag'], ['neostigmine', '💊', 'Neostigmine', 'ranged', null, '💊'], ['muscarine', '🍄', 'Muscarine', 'split'],
    ['nicotinic', '🔌', 'Nicotinic Receptor', 'shield'], ['synaptic_vesicle', '🫧', 'حويصلة مشبكية', 'summon'], ['choline', '⚪', 'Choline', 'melee'], ['curare', '🏹', 'Curare', 'sniper', null, '🏹']]],
  [22, '#22c55e', [
    ['atropine', '🫐', 'Atropine', 'ranged', null, '🫐'], ['scopolamine', '🩹', 'Scopolamine', 'phase'], ['mandrake', '🥕', 'Mandrake', 'burrow'],
    ['dry_mouth', '👄', 'جفاف الفم', 'leech'], ['dilated_pupil', '👁️', 'بؤبؤ متوسّع', 'laser', null, '⟶'], ['nightshade', '🍇', 'Nightshade', 'split'], ['hot_flush', '🥵', 'احمرار وحرارة', 'charge']]],
  [23, '#ef4444', [
    ['epinephrine_m', '⚡', 'Epinephrine', 'zigzag'], ['salbutamol', '🌬️', 'Salbutamol', 'spread', null, '💨'], ['norepinephrine', '🔥', 'Norepinephrine', 'charge'],
    ['beta_blocker', '🛑', 'Propranolol', 'shield'], ['tachycardia', '💓', 'Tachycardia', 'teleport'], ['adrenal_gland', '🍢', 'غدة الكظر', 'summon'], ['cortisol', '⏰', 'Cortisol', 'melee']]],
  [24, '#38bdf8', [
    ['propofol', '🥛', 'Propofol', 'web'], ['ketamine', '🐴', 'Ketamine', 'teleport'], ['midazolam', '😪', 'Midazolam', 'pull'],
    ['n2o', '🎈', 'Nitrous Oxide', 'orbit', null, '🎈'], ['succinylcholine', '💉', 'Succinylcholine', 'sniper', null, '💉'], ['laryngoscope', '🔦', 'Laryngoscope', 'charge'], ['ventilator', '🫁', 'جهاز التنفس', 'tank']]],
  [25, '#facc15', [
    ['phenytoin', '💊', 'Phenytoin', 'ranged', null, '💊'], ['valproate', '🟠', 'Valproate', 'split'], ['carbamazepine', '🔶', 'Carbamazepine', 'shield'],
    ['aura', '🌈', 'Aura', 'phase'], ['spike_wave', '〰️', 'Spike-wave', 'zigzag'], ['eeg', '📈', 'EEG', 'laser', null, '⟶'], ['lamotrigine', '🦋', 'Lamotrigine', 'clone']]],
  [26, '#c084fc', [
    ['levodopa', '🟣', 'Levodopa', 'melee', 'da+'], ['bromocriptine', '🍇', 'Bromocriptine', 'ranged', 'da+', '🟣'], ['amphetamine', '🌀', 'Amphetamine', 'zigzag', 'da+'],
    ['haloperidol', '🔵', 'Haloperidol', 'melee', 'da-'], ['risperidone', '💙', 'Risperidone', 'spread', 'da-', '🔵'], ['metoclopramide', '🧊', 'Metoclopramide', 'shield', 'da-'], ['substantia_nigra', '🖤', 'Substantia Nigra', 'summon']]],

  // ===== World 2: heart and blood (27–32) =====
  [27, '#f43f5e', [
    ['amlodipine', '💊', 'Amlodipine', 'ranged', null, '💊'], ['losartan', '🧿', 'Losartan', 'shield'], ['angiotensin', '🗜️', 'Angiotensin II', 'charge'],
    ['salt_shaker', '🧂', 'ملح زيادة', 'split'], ['renin', '🫘', 'Renin', 'summon'], ['aldosterone', '💦', 'Aldosterone', 'leech'], ['bp_cuff', '🩺', 'جهاز الضغط', 'pull']]],
  [28, '#dc2626', [
    ['warfarin', '🐀', 'Warfarin', 'zigzag'], ['heparin', '💉', 'Heparin', 'sniper', null, '💉'], ['platelet', '🍘', 'Platelet', 'split'],
    ['fibrin', '🕸️', 'Fibrin', 'web'], ['rbc', '🔴', 'كرية حمرا', 'melee'], ['clot', '🟤', 'جلطة', 'tank'], ['vitamin_k', '🥬', 'Vitamin K', 'heal']]],
  [29, '#eab308', [
    ['digoxin', '🌸', 'Digoxin', 'ranged', null, '🌸'], ['hypokalemia', '🍌', 'Hypokalemia', 'phase'], ['foxglove', '🪻', 'Foxglove', 'summon'],
    ['na_k_pump', '⚙️', 'Na⁺/K⁺ ATPase', 'shield'], ['yellow_vision', '🟡', 'رؤية صفرا', 'orbit', null, '🟡'], ['bradycardia', '🐢', 'Bradycardia', 'stomp'], ['digifab', '🧬', 'Digoxin Fab', 'heal']]],
  [30, '#fb7185', [
    ['amiodarone', '🫀', 'Amiodarone', 'ranged', null, '💊'], ['adenosine', '⏸️', 'Adenosine', 'teleport'], ['af_wave', '〰️', 'AF', 'zigzag'],
    ['qt_long', '📏', 'QT Prolongation', 'laser', null, '⟶'], ['pacemaker', '🔋', 'Pacemaker', 'orbit', null, '⚡'], ['vfib', '🌩️', 'VFib', 'charge'], ['sa_node', '⏱️', 'SA Node', 'summon']]],
  [31, '#fbbf24', [
    ['ldl', '🧈', 'LDL', 'melee'], ['hdl', '🫧', 'HDL', 'heal'], ['statin', '💊', 'Atorvastatin', 'ranged', null, '💊'],
    ['triglyceride', '🍟', 'Triglycerides', 'split'], ['foam_cell', '🧽', 'Foam Cell', 'tank'], ['hmg_coa', '🏭', 'HMG-CoA Reductase', 'summon'], ['ezetimibe', '🚧', 'Ezetimibe', 'shield']]],
  [32, '#60a5fa', [
    ['spironolactone', '🌀', 'Spironolactone', 'ranged', null, '💧'], ['furosemide', '🚿', 'Furosemide', 'charge'], ['edema_blob', '💧', 'Edema', 'split'],
    ['bnp', '📢', 'BNP', 'orbit', null, '📢'], ['enalapril', '🛡️', 'Enalapril', 'shield'], ['carvedilol', '🐌', 'Carvedilol', 'stomp'], ['congestion', '🌫️', 'احتقان', 'web']]],

  // ===== World 3: antibiotics (33–38) =====
  [33, '#22c55e', [
    ['penicillin', '🍞', 'Penicillin', 'ranged', null, '💊'], ['beta_lactamase', '✂️', 'Beta-lactamase', 'charge'], ['staph', '🍇', 'Staphylococcus', 'split'],
    ['peptidoglycan', '🧱', 'Peptidoglycan', 'shield'], ['pbp', '🔩', 'PBP', 'melee'], ['amoxicillin', '💊', 'Amoxicillin', 'spread', null, '💊'], ['strep', '⛓️', 'Streptococcus', 'zigzag']]],
  [34, '#14b8a6', [
    ['doxycycline', '🟨', 'Doxycycline', 'ranged', null, '🟨'], ['gentamicin', '💉', 'Gentamicin', 'sniper', null, '💉'], ['mrna_strand', '🧵', 'mRNA', 'zigzag'],
    ['trna', '🎫', 'tRNA', 'teleport'], ['azithro', '🔷', 'Azithromycin', 'orbit', null, '🔷'], ['peptide_chain', '📿', 'Peptide', 'split'], ['linezolid', '🔒', 'Linezolid', 'shield']]],
  [35, '#84cc16', [
    ['plasmid', '⭕', 'Plasmid', 'clone'], ['efflux_pump', '🚰', 'Efflux Pump', 'spread', null, '💨'], ['biofilm', '🟢', 'Biofilm', 'web'],
    ['resist_mutant', '🧬', 'Mutant', 'split'], ['phage', '🕷️', 'Bacteriophage', 'teleport'], ['conjugation', '🔗', 'Conjugation', 'summon'], ['persister', '😴', 'Persister Cell', 'tank']]],
  [36, '#f97316', [
    ['mycobacterium', '🦠', 'Mycobacterium', 'melee'], ['granuloma', '🪨', 'Granuloma', 'tank'], ['cough', '😷', 'كحة', 'spread', null, '💨'],
    ['caseous', '🧀', 'Caseous Necrosis', 'split'], ['acid_fast', '🟥', 'Acid-fast Bacilli', 'zigzag'], ['macrophage_tb', '🫃', 'Macrophage', 'leech'], ['night_sweat', '🌙', 'تعرّق ليلي', 'phase']]],
  [37, '#ef4444', [
    ['mosquito', '🦟', 'Mosquito', 'zigzag'], ['plasmodium', '🪱', 'Plasmodium', 'phase'], ['sporozoite', '✴️', 'Sporozoite', 'teleport'],
    ['merozoite', '🔸', 'Merozoite', 'split'], ['chloroquine', '💊', 'Chloroquine', 'ranged', null, '💊'], ['artemisinin', '🌿', 'Artemisinin', 'heal'], ['fever', '🌡️', 'حمّى', 'charge']]],
  [38, '#f43f5e', [
    ['vancomycin', '💉', 'Vancomycin', 'sniper', null, '💉'], ['meropenem', '💠', 'Meropenem', 'spread', null, '💠'], ['lactate', '🧪', 'Lactate', 'leech'],
    ['cytokine_storm', '🌪️', 'Cytokine Storm', 'orbit', null, '🌪️'], ['hypotension', '📉', 'Hypotension', 'pull'], ['gram_neg', '🦠', 'Gram-negative', 'split'], ['endotoxin', '☣️', 'LPS', 'explode']]],

  // ===== World 4: antidotes (39–44) =====
  [39, '#94a3b8', [
    ['paracetamol', '💊', 'Paracetamol', 'melee'], ['glutathione', '🛡️', 'Glutathione', 'heal'], ['cyp2e1', '⚙️', 'CYP2E1', 'summon'],
    ['hepatocyte', '🟫', 'Hepatocyte', 'tank'], ['alt_enzyme', '📈', 'ALT', 'zigzag'], ['overdose_bottle', '🍾', 'علبة كاملة', 'explode'], ['nac', '🧴', 'NAC', 'ranged', null, '🧴']]],
  [40, '#65a30d', [
    ['organophosphate', '☠️', 'Organophosphate', 'spread', null, '☠️'], ['pralidoxime', '🗝️', 'Pralidoxime', 'teleport'], ['sludge', '🤢', 'SLUDGE', 'web'],
    ['crop_duster', '🛩️', 'رشاش مبيدات', 'charge'], ['locust', '🦗', 'جراد', 'zigzag'], ['atropine_ampoule', '💉', 'Atropine', 'sniper', null, '💉'], ['farmer', '👨‍🌾', 'مزارع متسمّم', 'melee']]],
  [41, '#7c3aed', [
    ['morphine', '💤', 'Morphine', 'pull'], ['fentanyl', '🩹', 'Fentanyl', 'phase'], ['heroin', '💉', 'Heroin', 'charge'],
    ['pinpoint', '⚫', 'Pinpoint Pupils', 'laser', null, '⟶'], ['naloxone', '👃', 'Naloxone', 'heal'], ['tramadol', '🟡', 'Tramadol', 'ranged', null, '🟡'], ['resp_depression', '😶', 'تثبيط تنفس', 'web']]],
  [42, '#9ca3af', [
    ['lead', '🔩', 'Lead', 'tank', 'metal'], ['mercury', '🌡️', 'Mercury', 'zigzag', 'metal'], ['arsenic', '⚗️', 'Arsenic', 'ranged', 'metal', '⚗️'],
    ['iron_pill', '🔴', 'Iron', 'melee', 'metal'], ['ore', '🪨', 'خام', 'split'], ['dimercaprol', '🛢️', 'Dimercaprol', 'heal'], ['pickaxe', '⛏️', 'معول', 'charge']]],
  [43, '#16a34a', [
    ['viper', '🐍', 'Viper', 'charge'], ['scorpion', '🦂', 'Scorpion', 'zigzag'], ['spider_b', '🕷️', 'Black Widow', 'web'],
    ['cobra_hood', '🪶', 'Cobra', 'sniper', null, '💧'], ['venom_gland', '🧪', 'غدة السم', 'summon'], ['desert_lizard', '🦎', 'سحلية', 'burrow'], ['fang', '🦷', 'ناب', 'melee']]],
  [44, '#0ea5e9', [
    ['methanol', '🥃', 'Methanol', 'zigzag'], ['cyanide', '🍑', 'Cyanide', 'explode'], ['benzo', '😴', 'Benzodiazepine', 'pull'],
    ['iron_tox', '🔩', 'Iron', 'tank'], ['co_gas', '🌫️', 'Carbon Monoxide', 'web'], ['warfarin_tox', '🩸', 'Warfarin', 'leech'], ['tca', '💊', 'TCA', 'ranged', null, '💊']]],

  // ===== World 5: pharmaceutics (45–50) =====
  [45, '#a3a3a3', [
    ['tablet', '⚪', 'Tablet', 'melee'], ['binder', '🧴', 'Binder', 'web'], ['punch', '🔨', 'Punch', 'stomp'],
    ['disintegrant', '💥', 'Disintegrant', 'explode'], ['lubricant', '🛢️', 'Magnesium Stearate', 'zigzag'], ['capping', '🎩', 'Capping', 'split'], ['hopper', '🔻', 'Hopper', 'summon']]],
  [46, '#f472b6', [
    ['hard_capsule', '💊', 'Hard Capsule', 'ranged', null, '💊'], ['gelatin', '🍮', 'Gelatin', 'leech'], ['soft_gel', '🟡', 'Softgel', 'split'],
    ['shell', '🥚', 'Capsule Shell', 'shield'], ['fill_powder', '🌫️', 'Fill Powder', 'web'], ['banding', '🎀', 'Banding', 'orbit', null, '🎀'], ['dosator', '🔧', 'Dosator', 'charge']]],
  [47, '#67e8f9', [
    ['pyrogen', '🔥', 'Pyrogen', 'charge'], ['endotoxin_s', '☣️', 'Endotoxin', 'explode'], ['spore', '🍄', 'Spore', 'split'],
    ['autoclave', '♨️', 'Autoclave', 'stomp'], ['hepa_filter', '🧱', 'HEPA Filter', 'shield'], ['glove_tear', '🧤', 'قفاز مشقوق', 'zigzag'], ['particle', '✨', 'Particulate', 'orbit', null, '✨']]],
  [48, '#fde047', [
    ['oil_droplet', '🟡', 'Oil Droplet', 'melee', 'oil'], ['caking', '🧱', 'Caking', 'tank', 'water'], ['creaming', '🍦', 'Creaming', 'split', 'oil'],
    ['suspension', '🫗', 'Suspension', 'web', 'water'], ['ostwald', '🔵', 'Ostwald Ripening', 'clone', 'oil'], ['flocculate', '☁️', 'Floccule', 'summon', 'water'], ['zeta', '⚡', 'Zeta Potential', 'zigzag', 'water']]],
  [49, '#fb923c', [
    ['ointment_base', '🧈', 'Ointment Base', 'leech'], ['suppository', '🚀', 'Suppository', 'charge'], ['paraffin', '🕯️', 'Paraffin', 'tank'],
    ['lanolin', '🐑', 'Lanolin', 'heal'], ['spatula', '🥄', 'Spatula', 'zigzag'], ['tube_crimp', '🪥', 'أنبوب مرهم', 'spread', null, '🫧'], ['peg', '🧊', 'PEG Base', 'split']]],
  [50, '#facc15', [
    ['batch_record', '📋', 'Batch Record', 'ranged', null, '📄'], ['deviation', '⚠️', 'Deviation', 'zigzag'], ['oos', '❌', 'OOS Result', 'explode'],
    ['capa', '🔧', 'CAPA', 'heal'], ['auditor', '🕵️', 'Auditor', 'sniper', null, '🔍'], ['sop', '📚', 'SOP', 'shield'], ['recall', '📦', 'Recall', 'summon']]],

  // ===== World 6: medicinal chemistry and pharmacognosy (51–56) =====
  [51, '#a855f7', [
    ['alkaloid', '🌿', 'Alkaloid', 'melee', 'alk'], ['glycoside', '🍬', 'Glycoside', 'ranged', 'gly', '🍬'], ['senna', '🍂', 'Senna', 'split', 'anth'],
    ['caffeine', '☕', 'Caffeine', 'zigzag', 'alk'], ['ouabain', '🏹', 'Ouabain', 'sniper', 'gly', '🏹'], ['aloe', '🌵', 'Aloe', 'leech', 'anth'], ['quinine', '🌳', 'Quinine', 'shield', 'alk']]],
  [52, '#16a34a', [
    ['morphine_p', '🌺', 'Morphine', 'pull'], ['codeine', '🟢', 'Codeine', 'ranged', null, '🟢'], ['papaverine', '🌼', 'Papaverine', 'split'],
    ['latex', '🥛', 'Latex', 'web'], ['poppy_seed', '⚫', 'بذرة', 'zigzag'], ['thebaine', '🍃', 'Thebaine', 'clone'], ['soxhlet', '⚗️', 'Soxhlet', 'tank']]],
  [53, '#2dd4bf', [
    ['menthol', '🌱', 'Menthol', 'zigzag'], ['eugenol', '🌰', 'Eugenol', 'ranged', null, '🌰'], ['thymol', '🌿', 'Thymol', 'split'],
    ['camphor', '🧊', 'Camphor', 'spread', null, '❄️'], ['citral', '🍋', 'Citral', 'orbit', null, '🍋'], ['steam_still', '♨️', 'تقطير بالبخار', 'summon'], ['lavender', '🪻', 'Lavender', 'heal']]],
  [54, '#818cf8', [
    ['prodrug', '🎁', 'Prodrug', 'mimic'], ['enantiomer', '🪞', 'Enantiomer', 'clone'], ['bioisostere', '🔁', 'Bioisostere', 'teleport'],
    ['logp', '🧭', 'LogP', 'zigzag'], ['h_donor', '🖐️', 'H-bond Donor', 'ranged', null, '🔹'], ['pharmacophore', '🔺', 'Pharmacophore', 'shield'], ['metabolite', '🧪', 'Metabolite', 'split']]],
  [55, '#38bdf8', [
    ['agonist', '🔑', 'Agonist', 'melee'], ['antagonist', '🚫', 'Antagonist', 'shield'], ['partial_agonist', '🗝️', 'Partial Agonist', 'zigzag'],
    ['inverse_agonist', '🔄', 'Inverse Agonist', 'teleport'], ['second_messenger', '📨', 'cAMP', 'orbit', null, '📨'], ['allosteric', '🧷', 'Allosteric Modulator', 'leech'], ['g_protein', '🟩', 'G Protein', 'summon']]],
  [56, '#f97316', [
    ['grignard', '🧲', 'Grignard Reagent', 'charge'], ['catalyst', '⚙️', 'Catalyst', 'heal'], ['aldehyde', '🔷', 'Aldehyde', 'ranged', null, '🔷'],
    ['ester', '🍐', 'Ester', 'split'], ['benzene', '⬡', 'Benzene', 'shield'], ['free_radical', '💥', 'Free Radical', 'zigzag'], ['condenser', '🌡️', 'Condenser', 'tank']]],

  // ===== World 7: pharmacokinetics (57–62) =====
  [57, '#84cc16', [
    ['h_pylori', '🦠', 'H. pylori', 'zigzag', 'base'], ['ppi', '💊', 'Omeprazole', 'ranged', 'base', '💊'], ['hcl_drop', '💧', 'HCl', 'split', 'acid'],
    ['pepsin', '✂️', 'Pepsin', 'charge', 'acid'], ['antacid', '🥛', 'Antacid', 'heal', 'base'], ['ulcer', '🕳️', 'Ulcer', 'burrow', 'acid'], ['parietal', '🏭', 'Parietal Cell', 'summon', 'acid']]],
  [58, '#b45309', [
    ['cyp3a4', '🔥', 'CYP3A4', 'charge'], ['grapefruit', '🍊', 'Grapefruit Juice', 'ranged', null, '🍊'], ['portal_vein', '🚇', 'Portal Vein', 'pull'],
    ['glucuronide', '🍬', 'Glucuronide', 'split'], ['bile', '🟢', 'Bile', 'web'], ['pgp', '🚪', 'P-gp', 'shield'], ['kupffer', '🫃', 'Kupffer Cell', 'leech']]],
  [59, '#fde68a', [
    ['albumin', '🥚', 'Albumin', 'tank'], ['free_drug', '🔓', 'Free Drug', 'zigzag'], ['bound_drug', '🔗', 'Bound Drug', 'melee'],
    ['warfarin_b', '💊', 'Warfarin', 'ranged', null, '💊'], ['bilirubin', '🟡', 'Bilirubin', 'split'], ['agp', '🍯', 'α1-acid Glycoprotein', 'heal'], ['displacer', '🧲', 'Displacer', 'charge']]],
  [60, '#0ea5e9', [
    ['creatinine', '🟦', 'Creatinine', 'melee'], ['probenecid', '🛑', 'Probenecid', 'shield'], ['urea', '💛', 'Urea', 'split'],
    ['glomerulus', '🧶', 'Glomerulus', 'summon'], ['oat', '🚌', 'OAT Transporter', 'teleport'], ['urine', '💧', 'Urine', 'zigzag'], ['gfr', '📉', 'Low GFR', 'pull']]],
  [61, '#e879f9', [
    ['cmax', '⛰️', 'Cmax', 'charge'], ['trough', '🕳️', 'Trough', 'burrow'], ['loading_dose', '🔋', 'Loading Dose', 'stomp'],
    ['auc', '📐', 'AUC', 'shield'], ['tmax', '⏱️', 'Tmax', 'zigzag'], ['infusion', '💧', 'Infusion', 'ranged', null, '💧'], ['missed_dose', '📆', 'جرعة ناسيها', 'phase']]],
  [62, '#f43f5e', [
    ['clarithromycin', '🔷', 'Clarithromycin', 'ranged', null, '🔷'], ['simvastatin', '💊', 'Simvastatin', 'melee'], ['ketoconazole', '🍄', 'Ketoconazole', 'split'],
    ['rifampicin_i', '🟠', 'Rifampicin', 'charge'], ['st_johns', '🌼', "St John's Wort", 'heal'], ['rhabdo', '💪', 'Rhabdomyolysis', 'tank'], ['inducer', '📈', 'Inducer', 'summon']]],

  // ===== World 8: clinical pharmacy (63–68) =====
  [63, '#22c55e', [
    ['wrong_dose', '📝', 'Wrong Dose', 'zigzag'], ['allergy', '🤧', 'Allergy', 'explode'], ['duplicate', '📑', 'Duplication', 'clone'],
    ['illegible', '✍️', 'خط الدكتور', 'phase'], ['missing_route', '❓', 'Missing Route', 'teleport'], ['rx_pad', '🗒️', 'Rx', 'ranged', null, '📄'], ['resident', '🧑‍⚕️', 'Resident', 'melee']]],
  [64, '#f9a8d4', [
    ['syrup', '🍯', 'Syrup', 'web'], ['aspirin_kid', '💊', 'Aspirin', 'ranged', null, '💊'], ['teething', '🦷', 'تسنين', 'zigzag'],
    ['fever_kid', '🌡️', 'حرارة', 'charge'], ['dropper', '💧', 'قطّارة', 'sniper', null, '💧'], ['rattle', '🪇', 'خشخيشة', 'orbit', null, '🎵'], ['diaper', '🧷', 'حفاض', 'tank']]],
  [65, '#fda4af', [
    ['isotretinoin', '🧴', 'Isotretinoin', 'ranged', null, '💊'], ['valproate_p', '🟠', 'Valproate', 'split'], ['ace_inhibitor', '🛑', 'ACE Inhibitor', 'shield'],
    ['tetracycline_p', '🟨', 'Tetracycline', 'zigzag'], ['warfarin_p', '🩸', 'Warfarin', 'leech'], ['methotrexate', '☠️', 'Methotrexate', 'sniper', null, '☠️'], ['alcohol_p', '🍷', 'Alcohol', 'charge']]],
  [66, '#a8a29e', [
    ['benzo_old', '😴', 'Benzodiazepine', 'pull'], ['nsaid', '💊', 'NSAID', 'ranged', null, '💊'], ['anticholinergic', '🌵', 'Anticholinergic', 'web'],
    ['polypharmacy_box', '🗃️', 'علبة أدوية الأسبوع', 'tank'], ['orthostatic', '🌀', 'Orthostatic Hypotension', 'charge'], ['wet_floor', '🧽', 'أرض مبلولة', 'zigzag'], ['sleeping_pill', '🌙', 'Zolpidem', 'phase']]],
  [67, '#f59e0b', [
    ['insulin_pen', '🖊️', 'Insulin', 'sniper', null, '💉'], ['metformin', '💊', 'Metformin', 'ranged', null, '💊'], ['glucose', '🍬', 'Glucose', 'split'],
    ['donut', '🍩', 'Donut', 'melee'], ['sulfonylurea', '🔻', 'Sulfonylurea', 'charge'], ['ketone', '🧪', 'Ketones', 'explode'], ['glucometer', '📟', 'Glucometer', 'orbit', null, '🩸']]],
  [68, '#fde68a', [
    ['exam_q', '❓', 'سؤال', 'zigzag'], ['negative_mark', '➖', 'علامة سالبة', 'sniper', null, '➖'], ['case_study', '📋', 'Case Study', 'shield'],
    ['calc_q', '🧮', 'سؤال حسابي', 'split'], ['trick_q', '🃏', 'سؤال خدعة', 'mimic'], ['proctor2', '👀', 'مراقب', 'laser', null, '⟶'], ['time_bar', '⏳', 'آخر 5 دقايق', 'charge']]],
  // ===== World 9: the working life (69–70, owner 2026-12-19: «كمان مرحلتين وتوصلهم ل 70») =====
  [69, '#0ea5e9', [
    ['lasa_scrawl', '✍️', 'وصفة مش مقروءة', 'zigzag'], ['lasa_twin', '👯', 'دوا شبيه', 'clone'], ['lasa_phone', '📞', 'الدكتور عالتلفون', 'ranged', null, '📞'],
    ['lasa_rush', '⏰', 'ساعة الذروة', 'charge'], ['lasa_insure', '🧾', 'التأمين رفض', 'shield'], ['lasa_out', '📦', 'مقطوع من السوق', 'tank'], ['lasa_generic', '💊', 'بديل جنريك', 'split']]],
  [70, '#f59e0b', [
    ['shop_hurry', '😤', 'زبون مستعجل', 'charge'], ['shop_google', '📱', 'قريت عالنت', 'ranged', null, '📱'], ['shop_norx', '🚫', 'بدون وصفة', 'zigzag'],
    ['shop_haggle', '💸', 'بدو خصم', 'leech'], ['shop_expired', '📅', 'دوا منتهي', 'explode'], ['shop_rep', '🧑‍💼', 'مندوب شركة', 'orbit', null, '🎁'], ['shop_inspect', '🕵️', 'تفتيش الوزارة', 'sniper', null, '🔍']]],
];

const hpScale = (stage) => 1 + 0.025 * (stage - 20);

export const NEW_MONSTERS = [];
for (const [stage, color, list] of W) {
  for (const [id, emoji, name, behavior, tag, projEmoji] of list) {
    const [hp, speed, dmg, r, xp] = T[behavior];
    const m = { id, emoji, name, behavior, color, hp: Math.round(hp * hpScale(stage)), speed, dmg, r, xp: Math.round(xp * (1 + (stage - 20) * 0.01)) };
    if (tag) m.tag = tag;
    if (SHOOTERS.has(behavior)) { m.projColor = color; m.projEmoji = projEmoji || '•'; }
    NEW_MONSTERS.push(m);
  }
}
// a reaction's side product (stage 56), and the hallucinations of stage 26 — made by the rules, not spawned by waves
NEW_MONSTERS.push({ id: 'side_product', emoji: '🧫', name: 'منتج جانبي', behavior: 'melee', color: '#a3a3a3', hp: 60, speed: 96, dmg: 12, r: 17, xp: 4 });

// [stage, emoji, name, ability, behavior, skill, skillName, color, projEmoji?]
const B = [
  [21, '✂️', 'Acetylcholinesterase', 'spawn', 'summon', 'queue', 'تكسير!'],
  [22, '🍒', 'Belladonna', 'ranged', 'spread', 'enrage', 'Mad as a hatter!', '#22c55e', '🫐'],
  [23, '🏃', 'Fight or Flight', 'charge', 'charge', 'enrage', 'اهرب!'],
  [24, '😶‍🌫️', 'Sevoflurane', 'silence', 'orbit', 'silence', 'نام...', '#38bdf8', '💨'],
  [25, '⚡', 'Status Epilepticus', 'teleport', 'teleport', 'all', 'نوبة ما بتوقف!'],
  [26, '👑', 'ملك الدوبامين', 'all', 'summon', 'all', 'D2!'],
  [27, '🫀', 'Renin-Angiotensin', 'spawn', 'tank', 'gang', 'RAAS!'],
  [28, '🩸', 'Thrombus', 'spawn', 'tank', 'queue', 'تخثّر!'],
  [29, '🌸', 'Digoxin Toxicity', 'ranged', 'spread', 'enrage', 'كل شي أصفر!', '#eab308', '🟡'],
  [30, '💔', 'Torsades de Pointes', 'teleport', 'zigzag', 'enrage', 'Twisting!'],
  [31, '🧈', 'عملاق الـ Plaque', 'stomp', 'stomp', 'queue', 'ترسّب!'],
  [32, '🫀', 'Heart Failure', 'all', 'tank', 'all', 'Decompensation!'],
  [33, '🦠', 'MRSA', 'spawn', 'clone', 'gang', 'مقاوم!'],
  [34, '🧬', 'Ribosome 70S', 'spawn', 'summon', 'queue', 'ترجمة!'],
  [35, '👾', 'Superbug NDM-1', 'spawn', 'clone', 'enrage', 'Carbapenemase!'],
  [36, '🫁', 'M. tuberculosis', 'tank', 'tank', 'queue', 'Granuloma!'],
  [37, '🦟', 'ملكة الـ Anopheles', 'teleport', 'zigzag', 'gang', 'لسعة!'],
  [38, '🔥', 'Sepsis', 'all', 'charge', 'all', 'Septic Shock!'],
  [39, '☠️', 'NAPQI', 'spawn', 'leech', 'queue', 'Glutathione خلص!'],
  [40, '🌾', 'ملك الـ Organophosphates', 'ranged', 'spread', 'silence', 'SLUDGE!', '#65a30d', '☠️'],
  [41, '🩹', 'Fentanyl', 'silence', 'pull', 'silence', 'تثبيط!'],
  [42, '🗿', 'غولم الحديد', 'stomp', 'stomp', 'enrage', 'Fe³⁺!'],
  [43, '🐍', 'ملكة الكوبرا', 'charge', 'charge', 'kick', 'عضّة!'],
  [44, '☎️', 'مركز السموم', 'all', 'summon', 'all', 'خط ساخن!'],
  [45, '🏭', 'Rotary Press', 'stomp', 'stomp', 'queue', 'كبس!'],
  [46, '🛡️', 'Enteric Coating', 'tank', 'shield', 'enrage', 'pH > 5.5'],
  [47, '🌬️', 'Laminar Flow Breach', 'spawn', 'orbit', 'gang', 'تلوّث!', '#67e8f9', '✨'],
  [48, '🔄', 'Phase Inversion', 'teleport', 'teleport', 'kick', 'W/O ↔ O/W'],
  [49, '🍫', 'Cocoa Butter Giant', 'stomp', 'tank', 'queue', 'ذاب!'],
  [50, '🕵️', 'GMP Inspector', 'all', 'sniper', 'all', 'Warning Letter!', '#facc15', '🔍'],
  [51, '🌸', 'Digitalis', 'ranged', 'spread', 'silence', 'Keller-Kiliani!', '#a855f7', '🍬'],
  [52, '🌺', 'Papaver somniferum', 'spawn', 'summon', 'queue', 'حصاد!'],
  [53, '🌳', 'Terpene Tree', 'ranged', 'spread', 'enrage', 'تبخّر!', '#2dd4bf', '🍃'],
  [54, '👯', 'Racemic Twin', 'spawn', 'clone', 'gang', 'R و S!'],
  [55, '🧩', 'GPCR', 'silence', 'shield', 'silence', 'Desensitization!'],
  [56, '💣', 'Runaway Reaction', 'all', 'charge', 'all', 'Exothermic!'],
  [57, '🌋', 'Gastric Acid', 'ranged', 'spread', 'enrage', 'pH 1.5!', '#84cc16', '💧'],
  [58, '🏯', 'CYP450', 'spawn', 'tank', 'queue', 'First pass!'],
  [59, '🥚', 'Albumin Giant', 'tank', 'tank', 'gang', 'Bound!'],
  [60, '🫘', 'Renal Failure', 'pull', 'pull', 'silence', 'Anuria!'],
  [61, '📊', 'Steady State', 'stomp', 'stomp', 'queue', '4–5 half-lives!'],
  [62, '💊', 'Polypharmacy', 'all', 'summon', 'all', '15 دوا!'],
  [63, '👨‍⚕️', 'الاستشاري', 'kick', 'charge', 'kick', 'مين كتب هاي؟'],
  [64, '👶', 'Grey Baby Syndrome', 'spawn', 'summon', 'queue', 'Chloramphenicol!'],
  [65, '⚠️', 'Thalidomide', 'ranged', 'spread', 'enrage', 'Category X!', '#fda4af', '💊'],
  [66, '📜', 'Beers List', 'kick', 'tank', 'kick', 'Potentially Inappropriate!'],
  [67, '🩸', 'HbA1c', 'spawn', 'tank', 'gang', '9%!'],
  [68, '🎓', 'مزاولة المهنة', 'all', 'charge', 'all', 'الامتحان الحقيقي!'],
  [69, '✍️', 'خط الدكتور', 'teleport', 'zigzag', 'kick', 'مين بيقدر يقرأ هاد؟'],
  [70, '🔎', 'Dr. Google', 'all', 'summon', 'all', 'قريت عالنت إنه...!', '#f59e0b', '📱'],
];
const FINAL = 70;   // the last boss of the game: tougher than a world boss
// boss artwork (owner, 2026-12-19): drawn in place of the emoji in the arena, /game/boss/b<stage>.webp, trimmed, 360px tall, transparent
export const BOSS_ART = [26, 32, 38, 44, 50, 56, 62, 68, 69, 70];

export const NEW_BOSSES = B.map(([stage, emoji, name, ability, behavior, skill, skillName, color, projEmoji]) => {
  const worldBoss = (stage - 20) % 6 === 0 || stage === FINAL;
  const k = stage - 21;
  const b = {
    id: 'b' + stage, emoji, name, ability, behavior, skill, skillName, img: BOSS_ART.includes(stage) ? `/game/boss/b${stage}.webp` : undefined,
    hp: Math.round((8600 + k * 450) * (stage === FINAL ? 1.6 : worldBoss ? 1.25 : 1)), speed: 44 + (k % 4) * 3, dmg: 55 + Math.floor(k / 2),
    r: stage === FINAL ? 62 : worldBoss ? 56 : 50, xp: 620 + k * 15, color: color || W.find(w => w[0] === stage)[1],
  };
  if (projEmoji) { b.projEmoji = projEmoji; b.projColor = b.color; }
  return b;
});

// [stage, name, theme, twist, desc]
const S = [
  [21, 'المشبك الكوليني', 'neuro', 'synapse', 'كل وحش بيموت بيترك بقعة Acetylcholine بتسرّع الوحوش حواليها. امشي عليها تكسّرها.'],
  [22, 'غابة البيلادونا', 'neuro', 'dry', 'جفاف: ما في شفاء ذاتي ولا علب. الشفا بس من قطرات المي.'],
  [23, 'ممر الأدرينالين', 'neuro', 'adrenaline', 'قتال أو هروب: كل ما ركضت بتطلق أسرع، ولما توقف بتبرد.'],
  [24, 'قاعة التخدير', 'neuro', 'anesthesia', 'سحابة تخدير بتكبر وبتبطّئ كل اللي جواها. فتحات التهوية بتصفّيها.'],
  [25, 'جناح الصرع', 'neuro', 'seizure', 'كل فترة نوبة: الشاشة بترجف وحركتك بتنعكس ثانيتين.'],
  [26, 'عرش الدوبامين', 'neuro', 'dopamine', 'ميزان الدوبامين: 🟣 بيروح للذهان و🔵 لـ Parkinson. خليه بالنص.'],
  [27, 'غرفة الضغط', 'cardio', 'pressure', 'كل ما تجمّعوا حواليك بيعلى ضغطك وبتبطّأ. Captopril بينزّله.'],
  [28, 'نهر الدم', 'cardio', 'stream', 'تيار الدم بيسحبك لاتجاه واحد، والوحوش بتيجي معه أسرع.'],
  [29, 'مختبر الديجوكسين', 'cardio', 'digoxin', 'النافذة العلاجية: كل قتلة بتقوّيك، بس فوق الحد بتتسمم.'],
  [30, 'إيقاع القلب', 'cardio', 'beat', 'الضربة اللي بتوصل مع النبضة ضررها ×2.'],
  [31, 'مصنع الكوليسترول', 'cardio', 'plaque', 'الوحوش بتترك Plaque بيصير جدران، اكسرها قبل ما تضيق الخريطة.'],
  [32, 'قلب الفشل', 'cardio', 'edema', 'المي بتعلى كل موجة وبتبطّئك. Furosemide بيشيلها بس بياخد من صحتك.'],
  [33, 'جدار البنسلين', 'abx', 'cellwall', 'كل الوحوش عليها جدار خلوي. اجمع Clavulanate تكشفه.'],
  [34, 'الريبوسوم', 'abx', 'ribosome', 'الوحوش بتطلع من ريبوسوم. اكسره والموجة بتخلص بدري.'],
  [35, 'مستعمرة المقاومة', 'abx', 'resistance', 'إذا ضليت على نفس المضاد كل موجة الوحوش بتقاوم. بدّل الصنف.'],
  [36, 'رئة السل', 'abx', 'ripe', 'اجمع R و I و P و E بنفس الموجة عشان ضررك يشتغل كامل.'],
  [37, 'عيادة الملاريا', 'abx', 'malaria', 'الوحوش بتختبي بكريات الدم وبتطلع مع بعض بنوبة الحمّى.'],
  [38, 'العناية المركزة', 'abx', 'sepsis', 'صحتك القصوى بتنقص لحد ما تكسر مصدر العدوى.'],
  [39, 'طوارئ الباراسيتامول', 'antidote', 'napqi', 'شريط NAPQI بيعبى. NAC بيفرّغه، وإذا عبي بتخسر من صحتك القصوى.'],
  [40, 'مزرعة المبيدات', 'antidote', 'slippery', 'الأرض زلقة: حركتك بتنزلق وما بتوقف فجأة.'],
  [41, 'غرفة الجرعة الزايدة', 'antidote', 'breath', 'شريط التنفس بينقص. وقّف ثانيتين أو خد Naloxone.'],
  [42, 'منجم المعادن', 'antidote', 'chelation', 'وحوش المعادن ما بتموت إلا بمحطة EDTA. اضربها واسحبها وراك.'],
  [43, 'بيت الأفاعي والعقارب', 'antidote', 'venom', 'كل عضة بتزيد السم. الـ Antivenom بغرفة الإسعاف البعيدة.'],
  [44, 'مركز السموم', 'antidote', 'antidote', 'كل موجة إلها سم: خد الترياق الصح من الأرض.'],
  [45, 'مكبس الأقراص', 'pharmaceutics', 'press', 'اجمع 10 حبيبات وبتنكبس لقرص بيعطيك ضربة خاصة.'],
  [46, 'معمل الكبسولات', 'pharmaceutics', 'delayed', 'إطلاق مؤجل: طلقاتك ما بتشتغل إلا بعد مسافة.'],
  [47, 'غرفة التعقيم', 'pharmaceutics', 'cleanzone', 'جوّا المنطقة النظيفة بتقوى، وبرّاها التلوث بيأذيك.'],
  [48, 'مختبر المعلّقات والمستحلبات', 'pharmaceutics', 'layers', 'نص الخريطة زيت ونصها مي، وكل وحش أقوى بطبقته.'],
  [49, 'مصنع المراهم واللاصقات', 'pharmaceutics', 'patches', 'بتلزق Transdermal Patches عالأرض بتضرب اللي بيمر.'],
  [50, 'خط إنتاج GMP', 'pharmaceutics', 'gmp', 'المفتش بيعلّمك، وإذا انضربت وإنت معلّم بتخسر قوة.'],
  [51, 'مختبر الكشوفات', 'pharmacog', 'reagent', 'في وحوش مخفية. رش الكاشف الصح عليها تبين.'],
  [52, 'حقل القلويدات', 'pharmacog', 'extract', 'الوحوش بتسقط أوراق، وصّلها لجهاز الاستخلاص بالنص.'],
  [53, 'غابة الزيوت الطيارة', 'pharmacog', 'volatile', 'العملات والخبرة بتتبخّر بعد 5 ثواني.'],
  [54, 'مختبر SAR', 'pharmacog', 'sar', 'بين الموجات عدّل الجزيء: أسرع، أقوى، أبعد. خمس تعديلات بس.'],
  [55, 'قاعة المستقبلات', 'pharmacog', 'receptor', 'مفتاح وقفل: ضربتك بتأثر بس إذا رمز سلاحك بيطابق.'],
  [56, 'مفاعل التصنيع', 'pharmacog', 'reaction', 'اقتل A ثم B ثم C. الترتيب الغلط بيطلّع منتج جانبي.'],
  [57, 'المعدة الحامضية', 'pk', 'ph', 'مناطق حامضية وقلوية بتتنقّل وبتغيّر مين أقوى.'],
  [58, 'بوابة الكبد', 'pk', 'firstpass', 'المرور الأول: نص اللي بتجمعه بيضيع، إلا مع حبة «تحت اللسان».'],
  [59, 'بلازما الألبومين', 'pk', 'albumin', 'معظم الوحوش مرتبطة. كل ما قتلت الحرة بتنفك غيرها.'],
  [60, 'نيفرون الطرد', 'pk', 'halflife', 'نصف العمر: القوة اللي بتجمعها بتنزل للنص كل 30 ثانية.'],
  [61, 'منحنى التركيز', 'pk', 'steady', 'اضرب بإيقاع ثابت وضررك بيعلى. وقفت كثير؟ بينزل.'],
  [62, 'تداخلات CYP', 'pk', 'interaction', 'وحشين قريبين بيقوّوا بعض. فرّقهم قبل ما تقتلهم.'],
  [63, 'جولة الأطباء', 'clinical', 'rounds', 'اقتل الوصفات الغلط ❌ واترك الصح ✅.'],
  [64, 'صيدلية الأطفال', 'clinical', 'weight', 'كل ما جمعت حليب بتكبر وبتقوى، بس بتصير أبطأ.'],
  [65, 'عيادة الحوامل', 'clinical', 'baby', 'احمِ الصغير: بطة صغيرة بتمشي وراك.'],
  [66, 'جناح كبار السن', 'clinical', 'fall', 'إذا انضربت من ورا بتوقع. العكازة بتحميك.'],
  [67, 'عيادة السكري', 'clinical', 'sugar', 'خلّي السكر بالنص: القتل بيرفعه والـ Insulin بينزّله.'],
  [68, 'امتحان المزاولة', 'clinical', 'exam', 'قبل كل موجة سؤال: الصح بيقوّيك والغلط بيقوّي الوحوش.'],
  [69, 'صيدلية الامتياز', 'career', 'lasa', 'أسماء شبيهة: اصرف الدوا اللي بالوصفة بس. الاسم الشبيه خطأ صرف بيوجعك.'],
  [70, 'صيدليتك الأولى', 'career', 'pharmacy', 'الزباين ماشيين عالكاونتر 🏪. وصّلهم سالمين، سمعتك هي قوتك.'],
];

const BG = {
  neuro: ['#0c0718', '#120a22', '#080512'], cardio: ['#170608', '#1f080b', '#100405'], abx: ['#061409', '#081a0c', '#040e06'],
  antidote: ['#0a0f14', '#0d141b', '#06090d'], pharmaceutics: ['#12100c', '#181510', '#0c0a07'], pharmacog: ['#0a1208', '#0e170b', '#070c05'],
  pk: ['#081218', '#0b1820', '#050c10'], clinical: ['#0c1110', '#101715', '#080c0b'], career: ['#0d0f14', '#13161d', '#08090d'],
};

// world artwork (ElevenLabs, 2026-12-19): one picture per world, /game/bg/worldN.webp, 1344×768.
// Worlds not listed here keep the drawn background from BG until their picture is added.
export const WORLD_BG_READY = [1, 2, 3, 4, 5, 6, 7, 8, 9];   // 1–3 ElevenLabs (Claude), 4–9 made by the owner from the same prompts (2026-12-19)

export const NEW_STAGES = S.map(([id, name, theme, twist, desc]) => {
  const w = W.find(x => x[0] === id);
  const world = Math.floor((id - 21) / 6) + 1;
  const bgImage = WORLD_BG_READY.includes(world) ? `/game/bg/world${world}.webp` : undefined;
  return { id, name, theme, twist, bossId: 'b' + id, monsters: w[2].map(m => m[0]), bg: BG[theme], bgImage, accent: w[1], desc, world };
});

export const WORLD_NAMES = ['الأعصاب', 'القلب والدم', 'المضادات الحيوية', 'الترياق', 'الصيدلانيات', 'الكيمياء الدوائية والعقاقير', 'الحرائك الدوائية', 'الصيدلة السريرية', 'الحياة المهنية'];
