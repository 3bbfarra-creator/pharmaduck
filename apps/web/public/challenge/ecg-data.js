/* PharmaDuck — بيانات «مختبر تخطيط القلب» window.PD_ECG (2026-12-22): الحالات والدروس وأسئلة الألعاب. بيانات بس.
   الرسم: ecg-core.js (window.pdEcg) · الصفحة: ecg.js · الألعاب: ecg-lab.js · الفحص: node scripts/check-ecg.mjs */
(() => {
  /* أرقام الرسم. lim: حدود القياس لكل حالة؛ منها بينغيّر الشريط بالألعاب، و scripts/check-ecg.mjs بيتأكد إنه ما بيدخل بحدود التوائم.
     hr/pr/qrs/qt/qtc بالوحدات العادية · T/U/ST/P أعلى ارتفاع مقاس بالـ mV (بالإشارة) · rrv تغيّر RR (نسبة) · drops نبضات ساقطة */
  const P = {
    normal: { twins: ['sinusbrady', 'sinustachy', 'avb1'], params: {}, lim: { hr: [60, 100], pr: [120, 200], qrs: [70, 110], qtc: [360, 450], T: [0.15, 0.5], U: [-0.05, 0.05], ST: [-0.05, 0.05] } },
    hypok: { twins: ['longqt', 'digoxin', 'angina'], params: { hr: 74, pr: 170, t: 0.05, u: 0.2, st: -0.09, qt: 380 }, lim: { hr: [60, 100], qtc: [380, 470], T: [-0.1, 0.13], U: [0.12, 0.4], ST: [-0.2, -0.04] } },
    hyperk: { twins: ['normal', 'stemi', 'tca'], params: { hr: 72, pr: 195, p: 0.07, qrs: 108, qt: 380, t: 0.85, tw: 130, tsym: 1, s: -0.35, leads: { V1: { s: -0.9 }, V2: { s: -1.2 }, V3: { s: -0.9 }, V4: { s: -0.6 } } }, lim: { hr: [60, 100], qrs: [100, 118], qtc: [360, 470], T: [0.6, 1.3], P: [0.04, 0.1] } },
    hypoca: { twins: ['longqt', 'hypok', 'normal'], params: { hr: 68, qt: 480, tw: 150 }, lim: { hr: [60, 90], qtc: [470, 560], TW: [120, 180], T: [0.15, 0.5], U: [-0.05, 0.05] } },
    hyperca: { twins: ['normal', 'digoxin', 'hypoca'], params: { hr: 74, qt: 300, tw: 160 }, lim: { hr: [60, 100], qtc: [290, 350], T: [0.15, 0.5] } },
    hypomg: { twins: ['longqt', 'normal', 'digoxin'], params: { hr: 78, pr: 175, qrs: 96, t: 0.09, u: 0.15, st: -0.07, qt: 390 }, lim: { hr: [60, 100], qtc: [400, 480], T: [-0.1, 0.15], U: [0.08, 0.3] } },
    digoxin: { twins: ['digtox', 'nstemi', 'hypok', 'angina'], params: { hr: 66, pr: 200, qt: 340, dig: -0.2, t: 0.1, tw: 140, p: 0.12 }, lim: { hr: [55, 85], pr: [180, 215], qtc: [320, 385], ST: [-0.35, -0.1], T: [-0.2, 0.18] } },
    digtox: { twins: ['digoxin', 'avb3', 'flutter'], params: { rhythm: 'atblock', prate: 160, ratio: 4, hr: 40, pr: 180, pw: 90, p: 0.15, qt: 410, dig: -0.1, t: 0.08, tw: 140 }, lim: { hr: [39, 41], pr: [165, 200], qrs: [70, 110], prv: [0, 5] } },
    longqt: { twins: ['hypok', 'hypoca', 'normal'], params: { hr: 63, qt: 540, tw: 230, t: 0.3 }, lim: { hr: [55, 75], qtc: [505, 600], TW: [200, 270], T: [0.18, 0.5], U: [-0.05, 0.05] } },
    torsades: { view: 4.6, twins: ['vt', 'svt'], params: { rhythm: 'torsades', hr: 220, base: 54, qt: 560, tw: 230, qrs: 130, t: 0.35 }, lim: { hr: [190, 250], RV: [0.12, 2] } },
    tca: { twins: ['sinustachy', 'hyperk', 'svt'], params: { hr: 120, pr: 170, qrs: 130, qt: 360, tw: 130, t: 0.2, p: 0.1, s: -0.45, r: 0.85, leads: { I: { s: -0.6, r2: -0.12, r: 0.6 }, II: { r2: -0.22 }, V1: { s: -0.7, r2: 0.2 }, V2: { s: -1.1 }, V3: { s: -0.8 } } }, lim: { hr: [105, 140], qrs: [121, 150] } },
    bbccb: { twins: ['sinusbrady', 'avb1', 'avb3'], params: { hr: 40, pr: 240, qt: 460, p: 0.11 }, lim: { hr: [32, 48], pr: [215, 290] } },
    sinustachy: { twins: ['svt', 'af', 'angina'], params: { hr: 120, pr: 140, qt: 310, tw: 130, pw: 90 }, lim: { hr: [105, 140], pr: [120, 170], qrs: [70, 110], P: [0.08, 0.25], ST: [-0.05, 0.05] } },
    sinusbrady: { twins: ['bbccb', 'normal', 'avb3'], params: { hr: 45, pr: 170, qt: 440 }, lim: { hr: [36, 56], pr: [130, 199], qrs: [70, 110] } },
    af: { twins: ['flutter', 'sinustachy', 'mobitz1'], params: { rhythm: 'af', hr: 110, p: 0, qt: 330, tw: 130, t: 0.2 }, lim: { hr: [85, 140], qrs: [70, 110], rrv: [0.1, 0.5] } },
    flutter: { twins: ['af', 'svt', 'normal', 'digtox'], params: { rhythm: 'flutter', frate: 300, ratio: 4, hr: 75, p: 0, t: 0.1, qt: 360, tw: 130 }, lim: { hr: [74, 76], qrs: [70, 110], rrv: [0, 0.03] } },
    flutter21: { twins: ['svt', 'sinustachy'], params: { rhythm: 'flutter', frate: 300, ratio: 2, hr: 150, p: 0, t: 0.1, qrs: 84, qt: 250, tw: 100 }, lim: { hr: [149, 151], qrs: [70, 110], rrv: [0, 0.03] } },
    svt: { twins: ['sinustachy', 'flutter', 'vt'], params: { hr: 180, p: 0, fixed: 1, qrs: 84, qt: 250, tw: 110, t: 0.22 }, lim: { hr: [155, 220], qrs: [70, 110], P: null, rrv: [0, 0.03] } },
    vt: { twins: ['torsades', 'svt', 'tca'], params: { rhythm: 'vt', hr: 170, p: 0, qrs: 160, qt: 330, tw: 150, q: 0, r: 1.15, s: -0.35, rw: 0.2, t: -0.4 }, lim: { hr: [145, 200], qrs: [140, 180], RV: [0, 0.08] } },
    vf: { twins: ['torsades', 'vt', 'af'], params: { rhythm: 'vf' }, lim: {} },
    avb1: { twins: ['mobitz1', 'normal', 'bbccb'], params: { hr: 68, pr: 280 }, lim: { hr: [55, 90], pr: [225, 330], drops: [0, 0] } },
    mobitz1: { view: 3.6, twins: ['mobitz2', 'avb1', 'af'], params: { rhythm: 'avblock', kind: 'mobitz1', prs: [200, 260, 320], prate: 78, hr: 58, qt: 370 }, lim: { drops: [1, 9], prv: [60, 200] } },
    mobitz2: { twins: ['mobitz1', 'avb3', 'bbccb'], params: { rhythm: 'avblock', kind: 'mobitz2', keep: 2, pr: 170, prate: 84, hr: 56, qrs: 126, qt: 400 }, lim: { drops: [1, 9], prv: [0, 15], qrs: [115, 145] } },
    avb3: { twins: ['mobitz2', 'bbccb', 'sinusbrady', 'digtox'], params: { rhythm: 'avblock', kind: 'third', prate: 88, hr: 38, qrs: 140, qt: 470, q: 0, r: 0.8, s: -0.4, rw: 0.15, t: 0.25 }, lim: { hr: [30, 44], qrs: [125, 160] } },
    stemi: { twins: ['pericarditis', 'hyperk', 'normal'], params: { hr: 84, st: 0.32, t: 0.42, tw: 200, qt: 370, q: -0.22, r: 0.8, s: 0 }, lim: { hr: [60, 110], ST: [0.15, 0.7], PRD: [-0.02, 0.03] } },
    nstemi: { twins: ['angina', 'digoxin', 'hypok'], params: { hr: 88, st: -0.16, t: -0.2, qt: 380 }, lim: { hr: [60, 98], qtc: [400, 500], ST: [-0.35, -0.08], T: [-0.6, -0.15] } },
    angina: { twins: ['nstemi', 'digoxin', 'sinustachy'], params: { hr: 112, pr: 140, qt: 320, tw: 130, st: -0.2, t: 0.12, pw: 90 }, lim: { hr: [100, 130], ST: [-0.4, -0.1], T: [-0.2, 0.2] } },
    lbbb: { twins: ['rbbb', 'vt'], lead: 'V1', params: { hr: 74, qrs: 145, qt: 420, q: 0, r: 0.6, rw: 0.17, rc: 0.38, r2: 0.35, r2c: 0.74, s: 0, t: -0.15, leads: { I: { r: 0.7, r2: 0.55, t: -0.22, st: -0.05 }, V1: { r: -0.9, r2: -0.75, s: 0, t: 0.4, st: 0.12 }, V2: { r: -1.1, r2: -0.9, s: 0, t: 0.5, st: 0.15 }, V3: { r: -0.8, r2: -0.7, s: 0, t: 0.45, st: 0.12 }, V4: { r: 0.4, r2: 0.2, s: -0.2, t: 0.15 }, V5: { r: 1, r2: 0.8, s: 0, t: -0.3, st: -0.06 }, V6: { r: 0.9, r2: 0.75, s: 0, t: -0.3, st: -0.06 } } }, lim: { hr: [60, 100], qrs: [121, 170], END: [-2, -0.3] } },
    rbbb: { twins: ['lbbb', 'normal'], lead: 'V1', params: { hr: 72, qrs: 135, qt: 400, r: 0.9, rw: 0.08, rc: 0.33, s: -0.1, r2: -0.25, leads: { I: { r2: -0.3 }, V1: { r: 0.25, s: -0.35, r2: 0.85, t: -0.25 }, V2: { r: 0.35, s: -0.5, r2: 0.6, t: -0.15 }, V5: { r2: -0.3 }, V6: { r2: -0.35 } } }, lim: { hr: [60, 100], qrs: [121, 160], END: [0.3, 2] } },
    wpw: { twins: ['normal', 'lbbb'], params: { hr: 74, pr: 100, pw: 85, qrs: 125, qt: 390, q: 0, delta: 0.32, rc: 0.56, rw: 0.12, r: 1, s: -0.1, t: 0.15, leads: { V1: { s: -0.7 }, V2: { s: -0.9 }, V3: { s: -0.6 } } }, lim: { hr: [60, 100], pr: [80, 119], qrs: [111, 145] } },
    pericarditis: { twins: ['stemi', 'normal'], params: { hr: 96, pr: 150, qt: 340, tw: 150, st: 0.16, t: 0.25, prd: -0.07, q: -0.04, leads: { V1: { st: -0.03, prd: 0.03 } } }, lim: { hr: [70, 120], ST: [0.08, 0.32], PRD: [-0.12, -0.035] } },
    oldmi: { twins: ['stemi', 'normal'], params: { hr: 70, qrs: 108, qt: 390, q: -0.4, qc: 0.2, qs: 0.08, rc: 0.55, rw: 0.085, r: 0.6, s: 0, t: 0.12, leads: { I: { q: -0.04, r: 0.6, t: 0.2 }, V1: { r: 0.2, s: -0.8 }, V2: { r: 0.4, s: -1.1 }, V3: { r: 0.7, s: -0.7, t: 0.35 }, V4: { r: 1.2, s: -0.4, t: 0.35 }, V5: { q: -0.08 }, V6: { q: -0.08 } } }, lim: { hr: [60, 100], ST: [-0.05, 0.05], Q: [-0.7, -0.25] } }
  };
  /* أماكن الـ STEMI: كل مكان إله lead للشريط، والـ leads المصابة، وارتفاعاتها */
  const SITES = {
    inferior: { lead: 'II', on: ['II', 'III', 'aVF'], leads: { I: { st: -0.12, t: 0.1, q: -0.03 }, V1: { st: 0, s: -0.8, t: 0.05 }, V2: { st: -0.05, s: -1.1, t: 0.3 }, V3: { st: -0.04, s: -0.8, t: 0.35 }, V4: { st: 0, s: -0.4, t: 0.35 }, V5: { st: 0, t: 0.3 }, V6: { st: 0.02 } } },
    anterior: { lead: 'V3', on: ['V1', 'V2', 'V3', 'V4'], leads: { I: { st: 0.05, t: 0.2, q: -0.05 }, II: { st: -0.08, t: 0.2, q: -0.06 }, V1: { st: 0.18, t: 0.25, q: -0.1, r: 0.1, s: -0.6 }, V2: { st: 0.36, t: 0.55, q: -0.2, r: 0.2, s: -0.6 }, V3: { st: 0.42, t: 0.6, q: -0.25, r: 0.4, s: -0.4 }, V4: { st: 0.32, t: 0.5, q: -0.2, r: 0.7, s: -0.2 }, V5: { st: 0.08 }, V6: { st: 0.02 } } },
    lateral: { lead: 'V5', on: ['I', 'aVL', 'V5', 'V6'], leads: { I: { st: 0.2, t: 0.35, q: -0.15 }, II: { st: -0.02, t: 0.2, q: -0.05 }, V1: { st: -0.05, s: -0.8, t: 0.05 }, V2: { st: -0.05, s: -1.1, t: 0.3 }, V3: { st: 0, s: -0.8, t: 0.35 }, V4: { st: 0.06, s: -0.4, t: 0.4 }, V5: { st: 0.25, t: 0.45, q: -0.18 }, V6: { st: 0.24, t: 0.4, q: -0.18 } } }
  };
  /* المؤشرات: params عند كل مستوى، والمحرّك بيمشي بينهم */
  const SLIDERS = {
    k: { min: 2, max: 8, step: 0.1, normal: [3.5, 5], unit: 'mEq/L', label: 'K⁺', keys: [
      { v: 2, hr: 74, pr: 180, t: 0.02, u: 0.28, st: -0.14 }, { v: 2.8, hr: 74, pr: 170, t: 0.05, u: 0.2, st: -0.09 }, { v: 3.4, hr: 72, t: 0.18, u: 0.05, st: -0.02 }, { v: 3.8, hr: 70 }, { v: 5, hr: 70 },
      { v: 5.6, hr: 70, t: 0.55, tw: 145, tsym: 1 }, { v: 6.5, hr: 72, pr: 195, p: 0.07, qrs: 108, t: 0.85, tw: 130, tsym: 1, s: -0.35 },
      { v: 7.2, hr: 66, pr: 240, p: 0.03, qrs: 145, qt: 420, t: 0.85, tw: 165, tsym: 1, s: -0.5, r: 0.85, rw: 0.12 }, { v: 7.6, hr: 60, pr: 250, p: 0, qrs: 180, qt: 460, t: 0.8, tw: 210, tsym: 1, q: 0, r: 0.75, rw: 0.14, s: -0.6 },
      { v: 8, hr: 58, pr: 250, p: 0, qrs: 230, qt: 520, t: 0.75, tw: 280, tsym: 1, q: 0, r: 0.7, rw: 0.17, rc: 0.4, s: -0.6 }] },
    ca: { min: 5.5, max: 15, step: 0.1, normal: [8.5, 10.5], unit: 'mg/dL', label: 'Ca²⁺', keys: [
      { v: 5.5, qt: 520, tw: 150 }, { v: 7, qt: 455, tw: 155 }, { v: 8.6, qt: 390 }, { v: 10.4, qt: 370 }, { v: 12, qt: 325, tw: 160 }, { v: 15, qt: 280, tw: 155 }] }
  };

  /* ---------- المراجع: كلها انفتحت وانقرت قبل ما ينكتب النص (2026-12-22) ---------- */
  const L = (s) => `https://litfl.com/${s}/`, PMC = (n) => `https://pmc.ncbi.nlm.nih.gov/articles/PMC${n}/`, PM = (n) => `https://pubmed.ncbi.nlm.nih.gov/${n}/`;
  const SRC = {
    sArr: ['سلايدات الفارما: لانظميات القلب', ''], sHf: ['سلايدات الفارما: قصور القلب والمدرّات', ''], sChd: ['سلايدات المداواة: الذبحة والاحتشاء 362–422', ''], sTox: ['سلايدات السموم: حاصرات بيتا والـ Digoxin', ''],
    lHypok: ['LITFL: Hypokalaemia', L('hypokalaemia-ecg-library')], lHyperk: ['LITFL: Hyperkalaemia', L('hyperkalaemia-ecg-library')], lHypoca: ['LITFL: Hypocalcaemia', L('hypocalcaemia-ecg-library')], lHypoca2: ['LITFL: Hypocalcaemia (CCC)', L('hypocalcaemia')],
    lHyperca: ['LITFL: Hypercalcaemia', L('hypercalcaemia-ecg-library')], lHyperca2: ['LITFL: Hypercalcaemia (CCC)', L('hypercalcaemia')], lHypomg: ['LITFL: Hypomagnesaemia', L('hypomagnesaemia-ecg-library')], lDig: ['LITFL: Digoxin effect', L('digoxin-effect-ecg-library')],
    lQt: ['LITFL: QT interval', L('qt-interval-ecg-library')], lTdp: ['LITFL: Torsades de pointes', L('polymorphic-vt-and-torsades-de-pointes-tdp')], lTca: ['LITFL: Sodium-channel blocker toxicity', L('tricyclic-overdose-sodium-channel-blocker-toxicity')], lTca2: ['LITFL: TCA toxicity', L('tricyclic-antidepressant-toxicity')],
    lBb: ['LITFL: Beta-blocker and CCB toxicity', L('beta-blocker-and-calcium-channel-blocker-toxicity')], lSt: ['LITFL: Sinus tachycardia', L('sinus-tachycardia-ecg-library')], lSb: ['LITFL: Sinus bradycardia', L('sinus-bradycardia-ecg-library')], lNsr: ['LITFL: Normal sinus rhythm', L('normal-sinus-rhythm-ecg-library')],
    lAf: ['LITFL: Atrial fibrillation', L('atrial-fibrillation-ecg-library')], lFl: ['LITFL: Atrial flutter', L('atrial-flutter-ecg-library')], lSvt: ['LITFL: SVT', L('supraventricular-tachycardia-svt-ecg-library')], lVt: ['LITFL: Monomorphic VT', L('ventricular-tachycardia-monomorphic-ecg-library')], lVf: ['LITFL: Ventricular fibrillation', L('ventricular-fibrillation-vf-ecg-library')],
    lAv1: ['LITFL: First-degree AV block', L('first-degree-heart-block-ecg-library')], lM1: ['LITFL: Mobitz I', L('av-block-2nd-degree-mobitz-i-wenckebach-phenomenon')], lM2: ['LITFL: Mobitz II', L('av-block-2nd-degree-mobitz-ii-hay-block')], lAv3: ['LITFL: Complete heart block', L('av-block-3rd-degree-complete-heart-block')],
    lInf: ['LITFL: Inferior STEMI', L('inferior-stemi-ecg-library')], lRv: ['LITFL: Right ventricular infarction', L('right-ventricular-infarction-ecg-library')], lAnt: ['LITFL: Anterior MI', L('anterior-myocardial-infarction-ecg-library')], lLat: ['LITFL: Lateral STEMI', L('lateral-stemi-ecg-library')], lIsch: ['LITFL: Myocardial ischaemia', L('myocardial-ischaemia-ecg-library')],
    lLb: ['LITFL: LBBB', L('left-bundle-branch-block-lbbb-ecg-library')], lRb: ['LITFL: RBBB', L('right-bundle-branch-block-rbbb-ecg-library')], lWpw: ['LITFL: Pre-excitation syndromes', L('pre-excitation-syndromes-ecg-library')], lPeri: ['LITFL: Pericarditis', L('pericarditis-ecg-library')], lQ: ['LITFL: Q wave', L('q-wave-ecg-library')],
    lPr: ['LITFL: PR interval', L('pr-interval-ecg-library')], lQrs: ['LITFL: QRS interval', L('qrs-interval-ecg-library')], lRate: ['LITFL: Rate', L('ecg-rate-interpretation')], lLead: ['LITFL: Lead positioning', L('ecg-lead-positioning')], lPea: ['LITFL: PEA', L('pulseless-electrical-activity')],
    af23: ['ACC/AHA/ACCP/HRS 2023: Atrial fibrillation', PMC(11095842)], tdp10: ['AHA/ACCF 2010: Prevention of torsade de pointes', PMC(3056123)], acls26: ['Singapore ACLS Guidelines 2026', PMC(13515999)], kals25: ['Korean ALS Guidelines 2025', PMC(13277415)],
    hk21: ['Hyperkalemia expert panel consensus 2021', PMC(8485984)], tmp: ['Trimethoprim and hyperkalaemia, cohort 2015', PM(25581138)], hypok18: ['Hypokalemia: a clinical update 2018', PMC(5881435)], ppi: ['PPI-induced hypomagnesemia 2015', PMC(4434191)], dig23: ['Digoxin toxicity: review and consensus 2023', PMC(10599802)],
    ccb17: ['CCB poisoning: expert consensus 2017', PMC(5312725)], bb20: ['Beta-blocker poisoning: systematic review 2020', PM(32310006)], physo: ['Adverse effects of physostigmine 2019', PM(30747326)], donep: ['Cholinesterase inhibitors and bradycardia 2009', PM(19793162)], caf: ['Caffeine and adenosine in SVT 2010', PM(20003123)], dipy: ['Dipyridamole and SVT 1995', PM(7882485)], aden: ['Adenosine receptors: review 2009', PMC(2861820)],
    vera: ['Misuse of IV verapamil in VT 1987', PM(2887775)], flu25: ['Antithrombotic therapy in atrial flutter 2025', PMC(11885911)], mob24: ['Mobitz type II 2024', PMC(11390567)], acs25: ['Acute coronary syndromes: review 2025', PMC(12787086)], ang10: ['Chronic stable angina: review 2010', PMC(2941787)], lbmi: ['LBBB and acute MI 2009', PM(19857407)], peri25: ['Drug treatment for pericarditis 2025', PMC(12031812)], thz: ['Thiazide-associated hypercalcemia 2016', PMC(4803175)], acsAu: ['Australian ACS guideline 2025', PMC(12907536)], lb21: ['STEMI equivalent in LBBB 2021', PMC(8649538)], af24: ['CHA2DS2-VA in the 2024 ESC guideline', PMC(11574616)], caDig: ['IV calcium in digoxin toxicity 2011', PM(19201134)], qtc13: ['QTc cut-offs: review 2013', PMC(3940069)], lith: ['Lithium-associated hypercalcemia 2018', PMC(5762804)],
    // انفتحوا 2026-12-23
    lDigTox: ['LITFL: Digoxin toxicity', L('digoxin-toxicity-ecg-library')], ehra25: ['EHRA/ESC 2025: Antiarrhythmic drugs', PMC(12367031)], pgp04: ['P-gp inhibitors and digoxin levels 2004', PMC(411066)], clar03: ['Digoxin–clarithromycin interaction 2003', PMC(1884337)]
  };

  const groups = [['normal', 'طبيعي'], ['lytes', 'الأملاح'], ['drugs', 'الأدوية'], ['rate', 'النبض والنظم'], ['block', 'حصار القلب'], ['isch', 'نقص التروية'], ['cond', 'التوصيل والبنية']];
  const f = (...a) => a.map(([key, label]) => ({ key, label }));

  /* ---------- الحالات ----------
     look: وصف الشكل بدون اسم الحالة (للقارئ الآلي وللألعاب). tri: القرار بالمناوبة، بس للي قراره واضح.
     hit: الـ leads اللي عليها إطار بعرض 12 lead. ممنوع جرعات بأي نص هون. */
  const cases = [
    { id: 'normal', group: 'normal', en: 'Normal sinus rhythm', ar: 'تخطيط طبيعي', focus: [], leads12: 1, tri: 'ok',
      look: 'قبل كل QRS في P، والمسافات متساوية، و ST على الخط.',
      what: 'ولا شي. كل P بعدها QRS، والنبض منتظم بين 60 و 100.', why: 'الإشارة طلعت من الـ SA node ومشت بطريقها العادي.',
      rx: { causes: [], monitor: 'هاد مرجعك. قارن فيه كل شريط ثاني.', ft: 'شو نعمل؟', first: 'التخطيط الطبيعي ما بينفي مرض القلب. إذا الأعراض بتخوّف، بنكمّل الفحص.' },
      t12: 'انتبه لـ aVR: كل شي فيها مقلوب، وهاد طبيعي. والـ R بتكبر من V1 لـ V5.', triWhy: 'النبض والمسافات و ST كلهم بحدودهم. بس التخطيط الطبيعي ما بينفي المرض: إذا الأعراض بتخوّف، بنكمّل الفحص.', src: ['lNsr', 'lPr', 'lQrs'] },

    { id: 'hypok', group: 'lytes', en: 'Hypokalemia', ar: 'نقص K⁺', slider: 'k', at: 2.8, focus: f(['u', 'U واضحة'], ['st', 'ST نازلة']),
      look: 'T مسطحة، ST نازلة شوي، وبعد T في موجة ثانية صغيرة.',
      what: 'T بتتسطح، و ST بتنزل شوي، وبتطلع U بعد T. لما T و U يلزقوا ببعض، بيبين QT أطول من الحقيقة.', why: 'K⁺ برّا الخلية قليل، فالبطين بيتأخر لحد ما يرجع لحالة الراحة. وهيك بيصير أسهل يعمل لانظمية.',
      rx: { causes: ['Furosemide', 'Thiazides', 'Salbutamol', 'Insulin', 'Laxatives', 'Corticosteroids'], monitor: 'K⁺ و Mg²⁺ مع بعض. وانتبه إذا المريض على Digoxin، لأنه السمّية بتصير أسهل.', first: 'تعويض K⁺ مع مراقبة. وإذا Mg²⁺ ناقص لازم يتصلح كمان، وإلا K⁺ ما بيرجع منيح.' },
      src: ['sHf', 'lHypok', 'hypok18', 'dig23'] },

    { id: 'hyperk', group: 'lytes', en: 'Hyperkalemia', ar: 'ارتفاع K⁺', urgent: 1, slider: 'k', at: 6.5, leads12: 1, hit: ['V2', 'V3', 'V4'], focus: f(['t', 'T مدببة']),
      look: 'T طويلة وضيقة وراسها مدبب، و P أوطى من العادي.',
      what: 'أول شي T بتصير طويلة ومدببة. بعدها P بتتسطح و PR بيطول، وبعدها QRS بيعرض لحد ما يصير زي الموجة. حرّك المؤشر وشوفها.', why: 'K⁺ برّا الخلية عالي، فقنوات Na⁺ بتتعطل والتوصيل بيبطأ بكل القلب.',
      rx: { causes: ['ACE inhibitors', 'ARBs', 'Spironolactone', 'Trimethoprim', 'NSAIDs', 'K⁺ supplements'], monitor: 'K⁺ ووظيفة الكلية، والتخطيط بعد كل علاج. الخطر أكبر لما أكثر من دواء بيرفع K⁺ مع بعض. ومع Digoxin: المنع القديم لـ Calcium ما دعمته الدراسات، بس دليلها قليل، فالقرار مع الفريق.', first: 'مع تغيّر التخطيط: Calcium وريدي بيحمي القلب، بس ما بينزّل K⁺. بعده Insulin مع Glucose بيدخّل K⁺ عالخلايا.' },
      t12: 'T المدببة أوضح شي بـ V2 و V3 و V4.', tri: 'now', triWhy: 'T مدببة مع P نازلة: ممكن يوصل لتوقف قلب. ما بنستنى.', src: ['sHf', 'lHyperk', 'hk21', 'caDig', 'tmp'] },

    { id: 'hypoca', group: 'lytes', en: 'Hypocalcemia', ar: 'نقص Ca²⁺', slider: 'ca', at: 6.5, focus: f(['st', 'ST طويلة'], ['qt', 'QT']),
      look: 'المسافة بين QRS و T طويلة ومستوية، و T نفسها شكلها عادي.',
      what: 'QT طويل، والسبب إنه ST هي اللي طولت. T شكلها طبيعي.', why: 'الـ Ca²⁺ القليل بيطوّل مرحلة الـ plateau، يعني البطين بيتأخر قبل ما يبلّش يرتاح.',
      rx: { causes: ['Loop diuretics', 'Bisphosphonates', 'Phenytoin', 'نقص Vitamin D'], monitor: 'Ca²⁺ المصحّح حسب الـ albumin، ومعه Mg²⁺ و QTc.', first: 'مع أعراض: Calcium وريدي. وبعدها بنعالج السبب، وبنصلّح Mg²⁺ إذا ناقص.' },
      src: ['sHf', 'lHypoca', 'lHypoca2'] },

    { id: 'hyperca', group: 'lytes', en: 'Hypercalcemia', ar: 'ارتفاع Ca²⁺', slider: 'ca', at: 13, focus: f(['qt', 'QT قصير']),
      look: 'T بتيجي بسرعة بعد QRS، والمسافة بينهم شبه مش موجودة.',
      what: 'QT قصير، لأنه ST قصرت كثير و T قرّبت على QRS.', why: 'الـ Ca²⁺ العالي بيقصّر مرحلة الـ plateau.',
      rx: { causes: ['Thiazides', 'Vitamin D زيادة', 'Lithium', 'Calcium supplements'], monitor: 'Ca²⁺ والكلية. وانتبه مع Digoxin، لأنه Ca²⁺ العالي بيزيد خطر سمّيته.', first: 'سوائل وريدية، ووقف الدواء اللي بيرفعه. وللحالات الشديدة Bisphosphonate أو Calcitonin.' },
      tri: 'drug', triWhy: 'QT قصير: دوّر على Thiazide أو Vitamin D زيادة، وافحص Ca²⁺.', src: ['sHf', 'lHyperca', 'lHyperca2', 'thz', 'lith', 'dig23'] },

    { id: 'hypomg', group: 'lytes', en: 'Hypomagnesemia', ar: 'نقص Mg²⁺', focus: f(['t', 'T واطية'], ['u', 'U']),
      look: 'T واطية، وبعدها موجة صغيرة، و ST نازلة شوي.',
      what: 'شكله قريب من نقص K⁺، وما في علامة بتميّزه لحاله. ممكن PR و QT يطولوا شوي.', why: 'لما Mg²⁺ ينقص، الكلية بتضيّع K⁺ أكثر. فالاثنين غالبًا بينقصوا مع بعض، والتخطيط بيبيّن أثرهم سوا.',
      rx: { causes: ['PPIs لفترة طويلة', 'Loop diuretics', 'Thiazides', 'Aminoglycosides', 'Cisplatin'], monitor: 'Mg²⁺ مع K⁺ و Ca²⁺، خصوصًا اللي على PPI من سنة أو أكثر.', first: 'تعويض Mg²⁺. و K⁺ ما بيتصلح منيح قبل ما يتصلح Mg²⁺.' },
      tri: 'drug', triWhy: 'التغيّر بيشبه نقص الأملاح: افحص K⁺ و Mg²⁺، وراجع PPI والمدرّات.', src: ['lHypomg', 'ppi', 'hypok18'] },

    { id: 'digoxin', group: 'drugs', en: 'Digoxin effect', ar: 'تأثير Digoxin', focus: f(['st', 'ST مقعّرة'], ['t', '']),
      look: 'ST نازلة ومقعّرة زي المغرفة، و T واطية، و QT على القصير.',
      what: 'ST بتنزل بشكل مقعّر زي المغرفة، و QT بيقصر، و PR ممكن يطول شوي.', why: 'Digoxin بيقصّر رجوع البطين للراحة، وبيزيد تأثير العصب الحائر على الـ AV node.',
      rx: { ct: 'الدواء', causes: ['Digoxin'], monitor: 'K⁺ و Mg²⁺ والكلية. وانتبه لما ينضاف Verapamil أو Amiodarone أو Furosemide.', ft: 'شو يعني هالشكل؟', first: 'يعني إنه المريض بياخد Digoxin، ومش دليل تسمم لحاله. التسمم: غثيان، تشوش نظر، أو لانظمية. وللخطير منه Digoxin immune Fab. شوف حالة «تسمم Digoxin» تحت.' },
      src: ['sHf', 'sTox', 'lDig', 'dig23'] },

    { id: 'digtox', group: 'drugs', en: 'Digoxin toxicity', ar: 'تسمم Digoxin', urgent: 1, focus: f(['ps', 'P'], ['qrs', 'QRS']),
      look: 'P كثيرة وسريعة وبمسافات متساوية، وبعد كل أربعة منها QRS واحد بس، فالنبض بطيء.',
      what: 'P سريعة حوالي 160، بس وحدة من كل 4 بيطلع بعدها QRS، فالنبض 40. أذين سريع، و AV node بيوقّف معظم الإشارات: هاد الشكل الكلاسيكي. بس التسمم ممكن يعمل لانظميات كثيرة، وأشهرها PVCs. و ST المقعّرة لحالها تأثير Digoxin، ومش تسمم.', why: 'Digoxin بيزيد Ca²⁺ جوّا الخلية، فالأذين بيصير يطلّع إشارات من حاله. وبنفس الوقت بيزيد تأثير العصب الحائر، فالـ AV node بيوقّف معظمها.',
      rx: { ct: 'بترفع مستوى Digoxin', causes: ['Amiodarone', 'Dronedarone', 'Verapamil', 'Quinidine', 'Clarithromycin'], monitor: 'K⁺ و Mg²⁺ والكلية. نقص K⁺ أو Mg²⁺ بيسهّل التسمم، وارتفاع K⁺ مع التسمم الحاد علامة خطورة. والكلية الضعيفة بتخلّي Digoxin يتجمّع. ومستوى Digoxin لحاله ما بيحسم، لأنه التسمم ممكن يصير والمستوى مقبول.', first: 'وقف Digoxin ومراقبة مستمرة. وللخطير: Digoxin immune Fab، زي لانظمية بطينية، أو حصار شديد مع أعراض، أو K⁺ عالي كثير. وبعد الـ Fab راقب K⁺، لأنه ممكن ينزل.' },
      tri: 'now', triWhy: 'P سريعة و QRS بطيء عند مريض على Digoxin: ممكن تصير لانظمية بطينية. بده مراقبة هلأ، والفريق بيقرر على Digoxin immune Fab.', src: ['lDigTox', 'dig23', 'ehra25', 'pgp04', 'clar03'] },

    { id: 'longqt', group: 'drugs', en: 'Drug-induced long QT', ar: 'QT طويل من الأدوية', focus: f(['qt', 'QT طويل']),
      look: 'T عريضة ومتأخرة، ونهايتها بعد نص المسافة بين نبضتين.',
      what: 'T بتخلص متأخر و QTc فوق 500. قاعدة سريعة: الطبيعي إنه QT أقل من نص المسافة بين نبضتين.', why: 'الدواء بيسد قنوات K⁺ اللي اسمها IKr أو hERG، فالبطين بيتأخر لحد ما يرجع لحالة الراحة.',
      rx: { causes: ['Sotalol', 'Amiodarone', 'Macrolides', 'Fluoroquinolones', 'Haloperidol', 'Methadone', 'Ondansetron'], monitor: 'QTc قبل الدواء وبعده، و K⁺ و Mg²⁺. والخطر بيزيد لما يجتمع دوائين من هالقائمة. Amiodarone بيطوّل QT، بس نادرًا بيعمل Torsades.', first: 'راجع الطبيب لوقف المسبب أو تبديله، وصلّح K⁺ و Mg²⁺.' },
      tri: 'drug', triWhy: 'QTc فوق 500: دوّر على الدواء اللي بيطوّله قبل ما يصير Torsades.', src: ['sArr', 'lQt', 'tdp10'] },

    { id: 'torsades', group: 'drugs', en: 'Torsades de pointes', ar: 'Torsades de pointes', urgent: 1, focus: f(['run', 'QRS بيلف']),
      look: 'نبضات عادية، وفجأة موجات عريضة وسريعة بيكبر ارتفاعها وبيصغر وبتلف حوالين الخط.',
      what: 'QRS عريض وسريع، وارتفاعه بيكبر وبيصغر كأنه بيلف حوالين الخط. وقبله بيكون QT طويل.', why: 'لما رجوع البطين للراحة يطول، ممكن تطلع نبضة مبكرة على T وتبلّش الدوامة.',
      rx: { causes: ['Sotalol', 'Haloperidol', 'Methadone', 'Erythromycin', 'نقص K⁺ أو Mg²⁺'], monitor: 'QTc و K⁺ و Mg²⁺ وسرعة النبض. النبض البطيء بيزيد الخطر.', first: 'Magnesium sulfate وريدي، ووقف المسبب، وتصليح K⁺ و Mg²⁺. وإذا بدون نبض أو مش مستقر: صدمة.' },
      tri: 'now', triWhy: 'ممكن يتحوّل لـ VF بأي لحظة.', src: ['lTdp', 'tdp10', 'acls26'] },

    { id: 'tca', group: 'drugs', en: 'TCA poisoning', ar: 'تسمم TCA', urgent: 1, leads12: 1, hit: ['aVR'], focus: f(['qrs', 'QRS عريض']),
      look: 'نبض سريع و QRS عريض، وآخره في نزلة عريضة.',
      what: 'نبض سريع مع QRS عريض. وبـ aVR بتطلع R طويلة بآخر الـ QRS.', why: 'الدواء بيسد قنوات Na⁺ بالقلب فالتوصيل بيبطأ. والنبض السريع من تأثيره المضاد للـ cholinergic.',
      rx: { causes: ['Amitriptyline', 'Imipramine', 'Clomipramine'], monitor: 'عرض QRS مرة ورا مرة، والضغط، والوعي، و pH الدم.', first: 'Sodium bicarbonate وريدي، والمتابعة على عرض QRS. ممنوع Physostigmine، لأنه انسجل معه توقف قلب.' },
      t12: 'شوف aVR: آخر الـ QRS طالع لفوق. هاي العلامة اللي بدنا إياها.', tri: 'now', triWhy: 'QRS عريض مع نبض سريع وقصة تسمم: خطر تشنج ولانظمية.', src: ['lTca', 'lTca2', 'physo'] },

    { id: 'bbccb', group: 'drugs', en: 'Beta blocker or CCB overdose', ar: 'جرعة زايدة BB أو CCB', urgent: 1, focus: f(['pr', 'PR طويل'], ['rr', 'نبض بطيء']),
      look: 'نبض بطيء كثير، والمسافة بين P و QRS طويلة.',
      what: 'نبض بطيء و PR طويل. و PR الطويل ممكن يكون أول علامة، حتى قبل ما النبض يبطأ كثير.', why: 'الدواء بيهدّي الـ SA node والـ AV node مع بعض.',
      rx: { causes: ['Propranolol', 'Metoprolol', 'Verapamil', 'Diltiazem'], monitor: 'النبض والضغط والسكر. السكر بيعلى مع CCB، وممكن ينزل مع Beta blocker. وخطر الجمع بينهم كبير.', first: 'لتسمم CCB في Calcium وريدي و High-dose insulin ورافعات ضغط. ولتسمم Beta blocker في Glucagon كمان، ودليله محدود.' },
      src: ['sTox', 'lBb', 'ccb17', 'bb20', 'ang10'] },

    { id: 'sinustachy', group: 'rate', en: 'Sinus tachycardia', ar: 'تسارع جيبي', focus: f(['rr', 'المسافة قصيرة'], ['p', 'P']),
      look: 'نبض سريع ومنتظم، وقبل كل QRS في P واضحة.',
      what: 'نبض فوق 100، بس قبل كل QRS في P عادية.', why: 'القلب سليم وبيرد على سبب: حرارة، ألم، نزيف، جفاف، أو دواء.',
      rx: { causes: ['Salbutamol', 'Caffeine', 'Theophylline', 'Levothyroxine زيادة', 'Atropine', 'Pseudoephedrine'], monitor: 'الحرارة والضغط والسوائل، وقائمة الأدوية.', first: 'عالج السبب، مش الرقم.' },
      src: ['lSt'] },

    { id: 'sinusbrady', group: 'rate', en: 'Sinus bradycardia', ar: 'تباطؤ جيبي', focus: f(['rr', 'المسافة طويلة']),
      look: 'نبض بطيء ومنتظم، وقبل كل QRS في P، والمسافة بينهم عادية.',
      what: 'نبض أقل من 60، وكل شي ثاني طبيعي.', why: 'الـ SA node بيطلّع إشارات أبطأ. عند الرياضي أو وقت النوم ممكن يكون طبيعي.',
      rx: { causes: ['Beta blockers', 'Verapamil', 'Diltiazem', 'Digoxin', 'Amiodarone', 'Donepezil', 'Ivabradine'], monitor: 'دوخة، إغماء، ضغط نازل. وانتبه لما أكثر من دواء بيبطّئ مع بعض.', first: 'بدون أعراض: غالبًا ما بده علاج، بس راجع الأدوية. مع أعراض: Atropine.' },
      src: ['sArr', 'lSb', 'donep', 'ang10', 'acls26'] },

    { id: 'af', group: 'rate', en: 'Atrial fibrillation', ar: 'رجفان أذيني', focus: f(['base', 'ما في P'], ['rr', 'مسافات مختلفة']),
      look: 'المسافات بين النبضات كلها مختلفة، والخط بينهم بيرجف بدون P.',
      what: 'ما في P، والخط بيرجف، والمسافة بين النبضات بتختلف كل مرة.', why: 'الأذين بيطلّع إشارات فوضوية كثيرة، والـ AV node بيمرّر منها بشكل عشوائي.',
      rx: { ct: 'بتزيد احتماله', causes: ['Levothyroxine زيادة', 'Theophylline'], monitor: 'سرعة النبض، وخطر الجلطة حسب CHA₂DS₂-VA: الأوروبي 2024 شال نقطة الجنس. الأمريكي 2023 لسا على CHA₂DS₂-VASc. وافحص الكلية قبل مضاد التخثر.', first: 'ضبط السرعة بـ Beta blocker أو Diltiazem أو Verapamil، ومضاد تخثر حسب الخطر. Aspirin مش بديل عن مضاد التخثر.' },
      src: ['sArr', 'lAf', 'af23', 'af24'] },

    { id: 'flutter', group: 'rate', en: 'Atrial flutter', ar: 'رفرفة أذينية', focus: f(['base', 'أسنان منشار']),
      forms: [{ ar: '4:1 · نبض 75', p: 'flutter' }, { ar: '2:1 · نبض 150', p: 'flutter21', focus: f(['fl', 'موجة مخبّاية']),
        look: 'نبض سريع ومنتظم و QRS ضيق، وبين كل نبضتين موجة وحدة باينة بس.',
        what: 'موجات الأذين لسا 300، بس كل ثنتين بيمرق منهم QRS واحد، فالنبض ثابت على 150. هاد أشهر شكل.',
        why: 'بيتلخبط مع SVT لأنه وحدة من كل موجتين بتتخبّى بالـ QRS أو T. فبتشوف نبض سريع ومنتظم و QRS ضيق وبس. Vagal maneuvers أو Adenosine بيبطّئوا الـ AV node شوي، فممكن تبين أسنان المنشار.' }],
      look: 'بين كل QRS والثاني في موجات ورا بعض زي أسنان المنشار، و QRS منتظم.',
      what: 'بدل P في موجات زي أسنان المنشار بسرعة حوالي 300. هون كل 4 منها بيمرق منهم QRS واحد، يعني 4:1 والنبض 75. والأشهر 2:1 والنبض حوالي 150.', why: 'الإشارة بتلف بدائرة جوّا الأذين الأيمن.',
      rx: { ct: 'انتبه', causes: ['Flecainide بدون AV-nodal blocker'], monitor: 'نبض ثابت على 150 بيستاهل تدوّر على flutter. وخطر الجلطة زي AF.', first: 'ضبط السرعة أو رجوع النظم، ومضاد تخثر حسب نفس قواعد AF.' },
      src: ['lFl', 'flu25', 'acls26'] },

    { id: 'svt', group: 'rate', en: 'Supraventricular tachycardia (SVT)', ar: 'SVT', urgent: 1, focus: f(['rr', 'سريع ومنتظم']),
      look: 'نبض سريع كثير ومنتظم تمامًا، و QRS ضيق، وما في P واضحة.',
      what: 'نبض سريع كثير ومنتظم زي الساعة، و QRS ضيق، و P مخبّاية.', why: 'الإشارة بتلف بدائرة، غالبًا جوّا الـ AV node أو حواليه. عشان هيك بيبلّش فجأة وبيوقف فجأة.',
      rx: { ct: 'ممكن تحفّزه', causes: ['Salbutamol', 'Caffeine', 'Amphetamines'], monitor: 'الضغط والوعي. وقبل Adenosine اسأل عن Theophylline و Caffeine لأنهم بيضعفوه، وعن Dipyridamole لأنه بيرفع Adenosine.', first: 'Vagal maneuvers، وإذا ما زبط Adenosine وريدي سريع. ومع مريض مش مستقر: صدمة متزامنة.' },
      src: ['sArr', 'lSvt', 'acls26', 'caf', 'aden', 'dipy'] },

    { id: 'vt', group: 'rate', en: 'Ventricular tachycardia (VT)', ar: 'VT', urgent: 1, focus: f(['qrs', 'QRS عريض']),
      look: 'موجات عريضة وسريعة ومنتظمة، كلها نفس الشكل، بدون P واضحة.',
      what: 'QRS عريض وسريع ومنتظم، وكل النبضات نفس الشكل.', why: 'الإشارة طالعة من البطين نفسه، غالبًا دائرة حوالين ندبة احتشاء قديم.',
      rx: { ct: 'بتزيد الخطر', causes: ['Digoxin toxicity', 'نقص K⁺', 'نقص Mg²⁺'], monitor: 'في نبض ولا لأ؟ هاد أول سؤال. بعدها الضغط والوعي و K⁺ و Mg²⁺.', first: 'بدون نبض: صدمة و CPR. مع نبض ومش مستقر: صدمة متزامنة. مستقر: تخطيط 12 lead ومراقبة لصيقة، و Amiodarone وريدي، أو Lidocaine أو Procainamide. وإذا ما زبط أو ساء وضعه: صدمة متزامنة. تجنّب Verapamil و Diltiazem، لأنه الضغط ممكن ينهار.' },
      tri: 'now', triWhy: 'QRS عريض وسريع: اعتبره VT لحد ما ينثبت غير هيك.', src: ['lVt', 'vera', 'acls26', 'ehra25', 'dig23'] },

    { id: 'vf', group: 'rate', en: 'Ventricular fibrillation (VF)', ar: 'VF', urgent: 1, focus: f(['run', 'فوضى']),
      look: 'خط فوضوي بارتفاعات مختلفة، بدون أي QRS.',
      what: 'فوضى. ما في P ولا QRS ولا T.', why: 'البطين بيرجف وما بيضخ، فما في نبض.',
      rx: { ct: 'أسباب بنقدر نصلّحها', causes: ['نقص K⁺', 'ارتفاع K⁺', 'QT طويل'], monitor: 'المريض قبل الشاشة. إذا صاحي وبيحكي، دوّر على سلك مفكوك.', first: 'CPR وصدمة فورًا. بعدها Epinephrine، وإذا ضل: Amiodarone أو Lidocaine.' },
      tri: 'now', triWhy: 'توقف قلب: CPR وصدمة هلأ.', src: ['lVf', 'kals25', 'acls26'] },

    { id: 'avb1', group: 'block', en: 'First-degree AV block', ar: 'حصار درجة أولى', focus: f(['pr', 'PR طويل وثابت']),
      look: 'المسافة من P لـ QRS طويلة ونفسها كل مرة، وولا QRS ناقص.',
      what: 'PR أطول من 200 وثابت، وكل P بعدها QRS.', why: 'الإشارة بتتأخر بالـ AV node، بس بتوصل دايمًا.',
      rx: { causes: ['Beta blockers', 'Verapamil', 'Diltiazem', 'Digoxin', 'Amiodarone'], monitor: 'PR مع الوقت، خصوصًا إذا رح ينضاف دواء ثاني بيبطّئ الـ AV node.', ft: 'شو نعمل؟', first: 'لحاله ما بده علاج. راجع الأدوية، وفكّر قبل ما تضيف واحد ثاني من القائمة.' },
      tri: 'drug', triWhy: 'PR طويل وثابت بدون نبضات ساقطة: راجع أدوية الـ AV node.', src: ['lAv1', 'lPr'] },

    { id: 'mobitz1', group: 'block', en: 'Second-degree AV block, Mobitz I', ar: 'Mobitz I', focus: f(['pr', 'PR بيطول'], ['drop', 'ساقطة']),
      look: 'المسافة من P لـ QRS بتطول كل نبضة، لحد ما تيجي P بدون QRS.',
      what: 'PR بيطول شوي شوي، بعدها P بتيجي لحالها بدون QRS، وبيرجع من الأول.', why: 'الـ AV node بيتعب أكثر مع كل نبضة لحد ما يفوّت وحدة.',
      rx: { causes: ['Beta blockers', 'Verapamil', 'Diltiazem', 'Digoxin', 'Amiodarone'], monitor: 'أعراض البطء: دوخة أو إغماء.', ft: 'شو نعمل؟', first: 'غالبًا بسيط وما بده علاج إذا ما في أعراض. راجع أدوية الـ AV node. مع أعراض: Atropine عادةً بيفيد.' },
      tri: 'drug', triWhy: 'PR بيطول قبل ما تسقط النبضة: غالبًا من الـ AV node، فابدأ بالأدوية.', src: ['lM1'] },

    { id: 'mobitz2', group: 'block', en: 'Second-degree AV block, Mobitz II', ar: 'Mobitz II', urgent: 1, focus: f(['pr', 'PR ثابت'], ['drop', 'ساقطة فجأة']),
      look: 'المسافة من P لـ QRS ثابتة، وفجأة P بدون QRS.',
      what: 'PR ثابت ما بيتغيّر، وفجأة QRS بيسقط بدون إنذار. و QRS غالبًا عريض.', why: 'المشكلة تحت الـ AV node، بالـ His أو الفروع. يا بتمرق الإشارة يا ما بتمرق.',
      rx: { causes: ['Beta blockers', 'Verapamil', 'Diltiazem', 'Digoxin', 'Amiodarone'], monitor: 'مراقبة مستمرة بالمستشفى، لأنه ممكن يصير حصار كامل فجأة.', first: 'أخطر من Mobitz I، وبده pacemaker عادةً. Atropine ممكن ما يفيد، فما بنأخّر الـ pacing عشانه.' },
      tri: 'now', triWhy: 'PR ثابت و QRS بيسقط فجأة: ممكن يصير حصار كامل بأي لحظة.', src: ['lM2', 'mob24', 'acls26'] },

    { id: 'avb3', group: 'block', en: 'Third-degree (complete) AV block', ar: 'حصار كامل', urgent: 1, focus: f(['ps', 'P'], ['qrs', 'QRS']),
      look: 'P ماشية على سرعة، و QRS أبطأ بكثير على سرعة ثانية، وما في علاقة بينهم.',
      what: 'P بسرعة و QRS بسرعة أبطأ، وكل واحد ماشي لحاله. PR بيختلف كل مرة بدون ترتيب.', why: 'ولا إشارة من الأذين بتوصل. البطين عم يشتغل على منظّم احتياطي بطيء.',
      rx: { causes: ['Beta blockers', 'Verapamil', 'Diltiazem', 'Digoxin'], monitor: 'الضغط والوعي على مراقبة مستمرة.', first: 'Pacing، ووقف الأدوية المبطّئة. و Digoxin ممنوع معه.' },
      tri: 'now', triWhy: 'P و QRS ما إلهم علاقة ببعض والنبض بطيء كثير: بده pacing.', src: ['sHf', 'lAv3', 'acls26'] },

    { id: 'stemi', group: 'isch', en: 'STEMI', ar: 'احتشاء STEMI', urgent: 1, leads12: 1, focus: f(['st', 'ST مرتفعة']),
      look: 'ST طالعة فوق الخط وماسكة بـ T.',
      what: 'ST مرتفعة بأكثر من lead جنب بعض، وبالجهة المقابلة بتنزل. ومع الوقت ممكن تطلع Q.', why: 'شريان تاجي مسدود كامل، والعضلة بكل سماكتها ناقصها دم.',
      rx: { ct: 'ممنوع مع Nitrates', causes: ['Sildenafil', 'Tadalafil', 'Vardenafil'], monitor: 'الضغط والنظم والنزيف. واسأل عن PDE5 inhibitors قبل أي Nitrate. أكسجين بس إذا SpO₂ تحت 90%.', first: 'Aspirin بالمضغ، ومضاد تخثر، وفتح الشريان بسرعة. مع PCI: Ticagrelor أو Prasugrel قبل Clopidogrel. وإذا الـ PCI رح يتأخر: Thrombolytic ومعه Clopidogrel.' },
      sites: {
        inferior: { ar: 'سفلي', txt: 'الإصابة تحت. الشريان غالبًا RCA، والـ ST طالعة بـ II و III و aVF، ونازلة بـ aVL. افحص الجهة اليمين: إذا البطين الأيمن مصاب، Nitrates ممكن تنزّل الضغط كثير.' },
        anterior: { ar: 'أمامي', txt: 'الإصابة قدّام. الشريان غالبًا LAD، والـ ST طالعة من V1 لـ V4. هاد المكان عادةً أكبر وأخطر.' },
        lateral: { ar: 'جانبي', txt: 'الإصابة بالجنب الشمال. الشريان غالبًا LCx أو فرع من LAD، والـ ST طالعة بـ I و aVL و V5 و V6، ونازلة بـ III و aVF.' } },
      tri: 'now', triWhy: 'ST مرتفعة مع ألم صدر: كل دقيقة بتفرق.', src: ['sChd', 'lInf', 'lRv', 'lAnt', 'lLat', 'acs25', 'acsAu', 'ang10'] },

    { id: 'nstemi', group: 'isch', en: 'NSTEMI', ar: 'احتشاء NSTEMI', urgent: 1, leads12: 1, hit: ['I', 'II', 'V4', 'V5', 'V6'], focus: f(['st', 'ST نازلة'], ['t', 'T مقلوبة']),
      look: 'ST نازلة تحت الخط، و T مقلوبة.',
      what: 'ST نازلة أو T مقلوبة. وممكن التخطيط يكون طبيعي.', why: 'الشريان مسدود جزئيًا، والطبقة الداخلية من العضلة هي اللي متأذية.',
      rx: { ct: 'ممنوع هون', causes: ['Alteplase', 'Tenecteplase', 'Streptokinase'], monitor: 'Troponin مرتين. هو اللي بيفرقه عن Unstable angina، مش التخطيط. وأكسجين بس إذا SpO₂ تحت 90%.', first: 'Aspirin، و P2Y12 inhibitor، ومضاد تخثر. إذا رايح على PCI: Ticagrelor أو Prasugrel قبل Clopidogrel. Thrombolytics ما بتنعطى بالـ NSTEMI.' },
      t12: 'النزول منتشر بأكثر من مكان، مش مثل STEMI اللي بيحدد مكان واحد.', tri: 'now', triWhy: 'ST نازلة مع T مقلوبة: احتمال احتشاء، وبده Troponin ومراقبة فورًا.', src: ['sChd', 'lIsch', 'acs25', 'acsAu'] },

    { id: 'angina', group: 'isch', en: 'Stable angina', ar: 'ذبحة مستقرة', forms: [{ ar: 'بالراحة', p: 'normal', focus: [], look: 'كل شي على الخط.' }, { ar: 'مع الجهد', p: 'angina' }], focus: f(['st', 'ST نازلة']),
      look: 'نبض سريع و ST نازلة تحت الخط.',
      what: 'مع الجهد ST بتنزل، ولما يرتاح بترجع طبيعية. اضغط «بالراحة» وشوف.', why: 'الشريان ضيّق. وقت الجهد القلب بده دم أكثر من اللي بيوصله.',
      rx: { ct: 'ممكن تزيدها', causes: ['وقف Beta blocker فجأة', 'Levothyroxine زيادة', 'Sympathomimetics'], monitor: 'عدد النوبات واستعمال Nitroglycerin. إذا صار الألم بالراحة أو طوّل، هاي صارت طوارئ.', first: 'للنوبة: Nitroglycerin تحت اللسان. وللوقاية: Beta blocker أو CCB أو Nitrate طويل. ما بنجمع Verapamil مع Beta blocker.' },
      src: ['sChd', 'lIsch', 'ang10'] },

    { id: 'lbbb', group: 'cond', en: 'Left bundle branch block (LBBB)', ar: 'حصار الفرع الشمال', leads12: 1, hit: ['I', 'aVL', 'V1', 'V6'], focus: f(['qrs', 'QRS عريض']),
      look: 'بـ V1 الـ QRS عريض ونازل لتحت كله تقريبًا.',
      what: 'QRS عريض: من 120 وفوق. بـ V1 نازل وعميق، وبـ V6 طالع وعريض براسين.', why: 'الفرع الشمال مسكّر، فالبطين الأيسر بيستنى الإشارة تيجيه من اليمين.',
      rx: { ct: 'مع الأدوية', causes: ['Digoxin toxicity', 'ارتفاع K⁺'], monitor: 'قارنه بتخطيط قديم إذا موجود. و QT بيبين أطول لأنه QRS عريض.', ft: 'شو نعمل؟', first: 'ندوّر على السبب: ضغط، قصور قلب، أو مرض شرايين. ومع ألم صدر لازم تقييم فوري. LBBB جديد لحاله مش دليل STEMI: بندوّر على Sgarbossa criteria والأعراض.' },
      t12: 'قارن V1 مع V6: وحدة نازلة والثانية طالعة، والاثنين عريضين.', src: ['lLb', 'lbmi', 'lb21', 'acsAu'] },

    { id: 'rbbb', group: 'cond', en: 'Right bundle branch block (RBBB)', ar: 'حصار الفرع اليمين', leads12: 1, hit: ['I', 'V1', 'V2', 'V6'], focus: f(['qrs', 'QRS براسين']),
      look: 'بـ V1 الـ QRS عريض إله راسين، والثاني أطول، و T مقلوبة.',
      what: 'QRS عريض: من 120 وفوق. بـ V1 براسين زي حرف M، وبـ I و V6 في S عريضة.', why: 'الفرع اليمين مسكّر، فالبطين الأيمن بيتأخر عن الأيسر.',
      rx: { causes: [], monitor: 'ممكن يكون عند ناس سليمة. بس إذا جديد مع ضيق نفس أو ألم صدر، بده تقييم.', ft: 'شو نعمل؟', first: 'ما إله علاج لحاله. ندوّر على السبب، زي جلطة رئة أو مرض رئة أو قلب.' },
      t12: 'دوّر على الراسين بـ V1، وعلى S العريضة بـ I و V6.', src: ['lRb'] },

    { id: 'wpw', group: 'cond', en: 'Wolff-Parkinson-White (WPW)', ar: 'WPW', leads12: 1, focus: f(['pr', 'PR قصير'], ['qrs', 'delta']),
      look: 'المسافة بعد P قصيرة كثير، وبداية QRS مايلة وبطيئة بدل ما تكون حادّة.',
      what: 'PR قصير، وبداية QRS مايلة. هالميلان اسمه delta wave، وبيخلّي QRS أعرض.', why: 'في طريق كهربا زيادة بين الأذين والبطين، فجزء من البطين بيبلّش قبل وقته.',
      rx: { ct: 'ممنوعة إذا معه AF', causes: ['Verapamil', 'Diltiazem', 'Beta blockers', 'Digoxin', 'Adenosine', 'Amiodarone IV'], monitor: 'أي خفقان سريع أو إغماء. وعلّم على ملف المريض إنه عنده WPW.', ft: 'مع AF سريع', first: 'مش مستقر: صدمة كهربائية. مستقر: Procainamide أو Ibutilide وريدي. الأدوية اللي بتسد الـ AV node ممكن توصله لـ VF.' },
      t12: 'delta بتبين بأكثر من lead. وممكن تعمل شكل Q كذابة وتتفسّر غلط إنها احتشاء قديم.', src: ['lWpw', 'af23'] },

    { id: 'pericarditis', group: 'cond', en: 'Acute pericarditis', ar: 'التهاب غشاء القلب', leads12: 1, hit: ['I', 'II', 'III', 'aVL', 'aVF', 'V2', 'V3', 'V4', 'V5', 'V6'], focus: f(['pr', 'PR نازلة'], ['st', 'ST مرتفعة']),
      look: 'ST طالعة شوي ومقعّرة، والخط بين P و QRS نازل.',
      what: 'ST مرتفعة شوي ومقعّرة بمعظم الـ leads، ومعها PR نازلة. وبـ aVR بالعكس.', why: 'الالتهاب محاوط القلب كله، مش منطقة شريان واحد.',
      rx: { ct: 'ممكن تعمله', causes: ['Isoniazid', 'Cyclosporine'], monitor: 'ألم بيخف لما ينحني لقدّام. وراقب الكلية والمعدة مع NSAID.', first: 'NSAID أو Aspirin، ومعه Colchicine عشان ما يرجع، وحماية للمعدة. Corticosteroids مش أول خيار.' },
      t12: 'الارتفاع منتشر بكل مكان تقريبًا. بـ STEMI بيكون بمنطقة وحدة، وبالجهة المقابلة نزول.', src: ['lPeri', 'peri25'] },

    { id: 'oldmi', group: 'cond', en: 'Old myocardial infarction', ar: 'احتشاء قديم', leads12: 1, hit: ['II', 'III', 'aVF'], focus: f(['qrs', 'Q عميقة']),
      look: 'QRS بيبلّش بنزلة عريضة وعميقة، و ST على الخط.',
      what: 'Q عريضة وعميقة بـ II و III و aVF، و ST رجعت على الخط.', why: 'هالمنطقة صارت ندبة وما بتوصّل كهربا، فالـ lead بتشوف الكهربا وهي رايحة بعيد عنها.',
      rx: { ct: 'علاج بعد الاحتشاء', causes: ['Aspirin', 'P2Y12 inhibitor', 'High-intensity statin'], monitor: 'هل المريض ملتزم بأدوية الوقاية؟ هون دورك كبير.', ft: 'شو نعمل؟', first: 'الـ Q لحالها ما بدها علاج طارئ. قارن بتخطيط قديم، وراجع أدوية الوقاية. وإذا في ألم هلأ، بنتعامل معه كجديد.' },
      t12: 'Q بنفس الـ leads السفلية مع بعض. وحدة لحالها بـ III ممكن تكون طبيعية.', src: ['sChd', 'lQ', 'acs25'] }
  ];
  const close = { hypok: ['hypomg'], hypomg: ['hypok'], sinusbrady: ['bbccb'], bbccb: ['sinusbrady', 'avb1'], avb1: ['bbccb'], nstemi: ['angina'], angina: ['nstemi'], longqt: ['hypoca'], hypoca: ['longqt'], digtox: ['mobitz2'], mobitz2: ['digtox'] };

  /* ---------- النبضة والقلب ---------- */
  const beat = [
    { id: 'sa', chip: 'SA node', parts: ['sa'], t: 'الشرارة من الـ SA node', b: 'هون بتبلّش كل نبضة. هالجزء صغير كثير، فما بيبين عالورق.' },
    { id: 'p', chip: 'P', parts: ['atria'], t: 'موجة P: الأذينين', b: 'الكهربا بتنتشر بالأذين الأيمن ثم الأيسر، وبعدها بينقبضوا.' },
    { id: 'av', chip: 'PR', parts: ['av'], t: 'وقفة بالـ AV node', b: 'الإشارة بتتأخر هون شوي، عشان الأذين يلحق يفضّي الدم بالبطين.' },
    { id: 'his', chip: 'His', parts: ['his'], t: 'Bundle of His', b: 'الإشارة بتنزل من الـ AV node عالبطينين. الخط لسا مستوي.' },
    { id: 'qrs', chip: 'QRS', parts: ['bundle', 'purk', 'vent'], t: 'QRS: البطينين', b: 'الكهربا بتركض بالفروع و Purkinje، والبطينين بيشتغلوا مع بعض. عشان هيك QRS ضيق وعالي.' },
    { id: 'st', chip: 'ST', parts: ['vent'], t: 'ST: البطين كله شغّال', b: 'كل البطين بنفس الحالة، فالخط مستوي. إذا طلع أو نزل، فكّر بنقص التروية.' },
    { id: 't', chip: 'T', parts: ['vent'], t: 'موجة T: البطين بيرتاح', b: 'البطين بيرجع لحالة الراحة وبيستعد للنبضة الجاي.' },
    { id: 'u', chip: 'U', parts: ['purk'], t: 'موجة U', b: 'موجة صغيرة وغالبًا ما بتبين. لما تكبر، فكّر بنقص K⁺. وسببها الأكيد لسا مش محسوم.' }
  ];
  const spot = (cx, cy, rx, ry, r) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${cx} ${cy})" fill="#ef4444" opacity=".85"/>`;
  const SITE_ART = { inferior: spot(158, 226, 72, 20, 12), anterior: spot(178, 168, 30, 46, -18), lateral: spot(246, 168, 20, 58, 14) };

  /* ---------- الدروس (صيغة pdNotes) ---------- */
  const lessons = [
    { id: 'what', t: 'شو بيقيس التخطيط؟', d: 'كهربا، مش قوة ضخ', strip: { id: 'normal', hl: [], aria: 'شريط طبيعي' }, src: ['lNsr', 'lPea'],
      sec: [{ h: 'شو بيقيس التخطيط؟', en: 'What the ECG records', idea: 'التخطيط بيرسم كهربا القلب من برّا الجسم. ما بيقيس قديش القلب بيضخ.', blocks: [
        { k: 'vs', th: ['بيبيّن', 'ما بيبيّن'], rows: [['سرعة النبض وانتظامه', 'قوة الضخ'], ['طريق الكهربا والتأخير', 'الضغط'], ['أثر الأملاح والأدوية', 'إذا الدم واصل للجسم']] },
        { k: 'key', b: 'ممكن الشاشة تبيّن نبضات مرتبة والمريض بدون نبض. هاد اسمه **PEA**، وهو توقف قلب.' },
        { k: 'pts', i: ['شوف المريض قبل الشاشة.', 'تخطيط طبيعي ما بينفي مرض القلب.'] }] }],
      qs: [{ q: 'الشاشة عليها نبضات مرتبة، والمريض مش واعي وما في نبض. شو هاد؟', o: ['نظم طبيعي', 'PEA', 'سلك مفكوك أكيد'], a: 1, e: 'في كهربا بس ما في ضخ. هاي PEA، وبدها CPR فورًا، ومش صدمة.' }, { q: 'مين من هدول ما بيبين بالتخطيط؟', o: ['سرعة النبض', 'تأخير الـ AV node', 'قوة ضخ البطين'], a: 2, e: 'قوة الضخ بدها echo. التخطيط بيقيس الكهربا بس.' }] },
    { id: 'waves', t: 'الموجات', d: 'P و QRS و ST و T و U', strip: { id: 'normal', hl: [{ key: 'p', label: 'P' }, { key: 'qrs', label: 'QRS' }, { key: 't', label: 'T' }], aria: 'شريط طبيعي مظلل عليه P و QRS و T' }, src: ['lNsr', 'lQrs', 'lQt', 'lQ'],
      sec: [{ h: 'كل موجة وشو معناها', en: 'Waves and segments', idea: 'كل موجة هي خطوة وحدة من رحلة الكهربا.', blocks: [
        { k: 'terms', i: [['P', 'الأذينين بيشتغلوا.'], ['QRS', 'البطينين بيشتغلوا.'], ['ST', 'البطين كله شغّال، والخط مستوي.'], ['T', 'البطين بيرجع للراحة.'], ['U', 'موجة صغيرة بعد T، وغالبًا ما بتبين.']] },
        { k: 'key', b: 'راحة الأذين ما إلها موجة واضحة، لأنها بتيجي وقت الـ **QRS** وبتتخبّى تحته.' },
        { k: 'flow', i: ['P', 'PR', 'QRS', 'ST', 'T'] }] }],
      qs: [{ q: 'أي موجة بتمثل رجوع البطين للراحة؟', o: ['P', 'QRS', 'T'], a: 2, e: 'T هي رجوع البطين للراحة. عشان هيك K⁺ بيغيّر شكلها أول شي.' }, { q: 'شو معنى P؟', o: ['الأذينين بيشتغلوا', 'البطينين بيرتاحوا', 'وقفة الـ AV node'], a: 0, e: 'P من الأذينين. ووقفة الـ AV node بتيجي بعدها، قبل QRS.' }] },
    { id: 'paper', t: 'الورق والمربعات', d: 'كل مربع إله وقت وارتفاع', strip: { id: 'normal', hl: [{ key: 'rr', label: 'RR' }], aria: 'شريط طبيعي مظلل عليه مسافة بين نبضتين' }, src: ['lRate'],
      sec: [{ h: 'الورق', en: 'ECG paper', idea: 'بالعرض وقت، وبالطول ارتفاع. والسرعة العادية 25 mm/s.', blocks: [
        { k: 'vs', th: ['', 'الوقت', 'الارتفاع'], rows: [['مربع صغير', '40 ms', '0.1 mV'], ['مربع كبير', '200 ms', '0.5 mV'], ['5 مربعات كبيرة', '1 s', '—']] },
        { k: 'key', b: 'المربع الكبير فيه **5** صغار. احفظ 40 و 200 وبتقيس أي شي.' },
        { k: 'pts', i: ['قبل ما تقيس، تأكد من السرعة المكتوبة عالورقة.'] }] }],
      qs: [{ q: 'QRS ماخد مربعين صغار. كم طوله؟', o: ['40 ms', '80 ms', '200 ms'], a: 1, e: 'كل مربع صغير 40 ms، فالاثنين 80 ms. وهاد طبيعي.' }, { q: 'كم مربع كبير بالثانية؟', o: ['5', '10', '25'], a: 0, e: 'كل كبير 200 ms، وخمسة منهم ثانية كاملة.' }] },
    { id: 'rate', t: 'حساب النبض', d: 'قاعدة 300 وقاعدة الضرب بستة', strip: { id: 'af', hl: [{ key: 'rr', label: 'مختلفة' }], aria: 'شريط نبضه مش منتظم' }, src: ['lRate'],
      sec: [{ h: 'كيف نحسب النبض؟', en: 'Heart rate', idea: 'اسأل أول: منتظم ولا لأ؟ الجواب بيحدد الطريقة.', blocks: [
        { k: 'steps', i: [['منتظم: اقسم 300 على عدد المربعات الكبيرة بين نبضتين.', '300 ÷ squares'], ['مش منتظم: عد الـ QRS بعشر ثواني واضرب بستة.', 'QRS × 6']] },
        { k: 'chips', t: 'للحفظ', i: ['1 = 300', '2 = 150', '3 = 100', '4 = 75', '5 = 60'] },
        { k: 'key', b: 'أقل من **60** بطيء، وأكثر من **100** سريع، عند البالغ وهو مرتاح.' }] }],
      qs: [{ q: 'بين كل نبضتين 4 مربعات كبيرة، والنبض منتظم. كم النبض؟', o: ['60', '75', '100'], a: 1, e: 'اقسم 300 على 4، بيطلع 75.' }, { q: 'نبض مش منتظم، وبعشر ثواني عدّيت 11 نبضة. كم النبض؟', o: ['66', '110', '27'], a: 0, e: 'اضرب 11 بستة، بيطلع 66. قاعدة 300 ما بتزبط لما المسافات مختلفة.' }] },
    { id: 'intervals', t: 'المسافات', d: 'PR و QRS و QT', strip: { id: 'normal', hl: [{ key: 'pr', label: 'PR' }, { key: 'qrs', label: 'QRS' }, { key: 'qt', label: 'QT' }], aria: 'شريط طبيعي مظلل عليه PR و QRS و QT' }, src: ['lPr', 'lQrs', 'lQt'],
      sec: [{ h: 'المسافات الثلاث', en: 'PR, QRS and QT', idea: 'كل مسافة بتفحص جزء من الطريق.', blocks: [
        { k: 'vs', th: ['المسافة', 'من وين لوين', 'الطبيعي'], rows: [['PR', 'من بداية P لبداية QRS', '120–200 ms'], ['QRS', 'من بدايته لنهايته', 'أقل من 120 ms'], ['QT', 'من بداية QRS لنهاية T', 'حسب النبض']] },
        { k: 'pts', i: ['PR طويل: تأخير بالـ AV node.', 'PR قصير: طريق زيادة، أو الإشارة مش من الـ SA node.', 'QRS عريض: الإشارة ماشية ببطء بالبطين.', 'QT طويل: البطين بيتأخر ليرتاح.'] },
        { k: 'key', b: 'أدوية الـ AV node بتطوّل **PR**. وسد قنوات Na⁺ بيعرّض **QRS**. وسد قنوات K⁺ بيطوّل **QT**.' }] }],
      qs: [{ q: 'PR = 240 ms. شو بنسميه؟', o: ['طبيعي', 'طويل', 'قصير'], a: 1, e: 'فوق 200 ms يعني طويل. راجع أدوية الـ AV node.' }, { q: 'دواء بيسد قنوات Na⁺. أي مسافة بتتأثر أكثر؟', o: ['QRS بيعرض', 'PR بيقصر', 'RR بيختلف'], a: 0, e: 'قنوات Na⁺ هي اللي بتمشّي الكهربا بالبطين، فلما تنسد QRS بيعرض، زي تسمم TCA.' }] },
    { id: 'qt', t: 'QTc', d: 'QT مصحّح حسب النبض، ومعه حاسبة', calc: 1, strip: { id: 'longqt', hl: [{ key: 'qt', label: 'QT طويل' }], aria: 'شريط T فيه متأخرة' }, src: ['lQt', 'tdp10', 'qtc13'],
      sec: [{ h: 'ليش بنصحّح QT؟', en: 'Corrected QT', idea: 'QT بيقصر لما النبض يسرع، فلازم نصحّحه قبل ما نحكم.', blocks: [
        { k: 'terms', i: [['QTcB = QT ÷ √RR', 'Bazett، الأشهر.'], ['QTcF = QT ÷ ∛RR', 'Fridericia، أثبت لما النبض مش عادي.']] },
        { k: 'pts', i: ['Bazett بتبالغ لما النبض سريع.', 'وبتقلّل لما النبض بطيء.', 'RR بالثواني: 60 تقسيم النبض.'] },
        { k: 'vs', t: 'الحدود', th: ['', 'QTc طويل'], rows: [['رجال', '450 ms وفوق'], ['نساء', '460 ms وفوق'], ['خطر واضح', 'فوق 500 ms']] },
        { k: 'pts', i: ['هاي حدود AHA/ACCF/HRS. ممكن تلاقي مراجع بأرقام قريبة، زي 440 للرجال.'] },
        { k: 'key', b: 'فوق **500 ms** خطر Torsades أعلى بوضوح. دوّر على الدواء، وافحص K⁺ و Mg²⁺.' }] }],
      qs: [{ q: 'نبض 120، و Bazett طلّعت QTc طويل. شو أول شي بتعمله؟', o: ['بحكي طويل وخلص', 'بشوف Fridericia', 'بهمله'], a: 1, e: 'مع النبض السريع Bazett بتبالغ، فشوف Fridericia قبل ما تحكم.' }, { q: 'مريض على Clarithromycin، وبدهم يضيفوا Ondansetron. شو بتنتبه؟', o: ['QTc و K⁺ و Mg²⁺', 'عرض QRS بس', 'ولا شي'], a: 0, e: 'الاثنين ممكن يطوّلوا QT، وجمعهم بيزيد الخطر.' }] },
    { id: 'leads', t: 'الـ leads', d: 'ليش 12 وكل وحدة شو بتشوف', strip: { id: 'normal', hl: [], aria: 'شريط طبيعي من lead II' }, src: ['lLead', 'lInf', 'lAnt', 'lLat', 'lNsr'],
      sec: [{ h: 'ليش 12؟', en: 'The 12 leads', idea: 'كل lead كاميرا بتشوف نفس الكهربا من زاوية ثانية.', blocks: [
        { k: 'vs', th: ['المنطقة', 'الـ leads', 'الشريان غالبًا'], rows: [['سفلي|Inferior', 'II, III, aVF', 'RCA'], ['حاجز|Septal', 'V1, V2', 'LAD'], ['أمامي|Anterior', 'V3, V4', 'LAD'], ['جانبي|Lateral', 'I, aVL, V5, V6', 'LCx']] },
        { k: 'key', b: '10 لزقات بتعطي **12 lead**. أربع لزقات على الأطراف، وستة على الصدر.' },
        { k: 'pts', i: ['الكهربا جاي على الكاميرا: الموجة لفوق.', 'رايحة عنها: الموجة لتحت. عشان هيك aVR مقلوبة.', 'التغيّر لازم يكون بـ 2 leads جنب بعض على الأقل.', 'كثير مراجع بتعد V1 لـ V4 كلها أمامي.'] }] }],
      qs: [{ q: 'ST مرتفعة بـ II و III و aVF. وين الإصابة؟', o: ['أمامي', 'سفلي', 'جانبي'], a: 1, e: 'هدول الثلاثة بيشوفوا القلب من تحت. افحص الجهة اليمين كمان.' }, { q: 'كل شي بـ aVR مقلوب، والمريض منيح. شو يعني؟', o: ['احتشاء', 'طبيعي', 'اللزقات غلط أكيد'], a: 1, e: 'aVR بتشوف الكهربا وهي رايحة عنها، فطبيعي تكون مقلوبة.' }] },
    { id: 'five', t: 'القراءة بخمس خطوات', d: 'نفس الترتيب كل مرة', strip: { id: 'normal', hl: [], aria: 'شريط طبيعي' }, src: ['lNsr', 'lPr', 'lQrs', 'lQt', 'lIsch'],
      sec: [{ h: 'نفس الخمس خطوات كل مرة', en: 'Five-step reading', idea: 'الترتيب بيحميك من إنك تشوف شي وتنسى الباقي.', blocks: [
        { k: 'steps', i: [['النبض: بطيء، عادي، ولا سريع؟', 'Rate'], ['الانتظام: المسافات متساوية؟', 'Rhythm'], ['في P قبل كل QRS؟ و PR كم؟', 'P · PR'], ['QRS ضيق ولا عريض؟', 'QRS'], ['ST على الخط؟ T شكلها عادي؟ و QTc كم؟', 'ST · T · QT']] },
        { k: 'key', b: 'خطوة الصيدلي السادسة: **مين من أدوية المريض بيعمل هالشي؟**' },
        { k: 'pts', i: ['قارن بتخطيط قديم إذا موجود.', 'واربط اللي شفته بالأعراض، مش بالورقة لحالها.'] }] }],
      qs: [{ q: 'شو أول خطوة؟', o: ['شكل T', 'النبض', 'عرض QRS'], a: 1, e: 'بنبلّش بالنبض، وبعده الانتظام.' }, { q: 'QRS عريض ونبض سريع ومنتظم. شو أخطر احتمال؟', o: ['تسارع جيبي', 'VT', 'حصار درجة أولى'], a: 1, e: 'العريض والسريع اعتبره VT لحد ما ينثبت غير هيك.' }] }
  ];

  /* ---------- أسئلة الألعاب ---------- */
  const culprits = [
    { id: 'hypok', who: 'مريض ضغط وتورّم رجلين، عنده تشنج عضلات من أسبوع.', o: ['Furosemide', 'Enalapril', 'Atorvastatin', 'Paracetamol'], a: 'Furosemide', why: 'Furosemide بينزّل K⁺. أما Enalapril فبيرفعه.' },
    { id: 'hyperk', who: 'مريض قصور قلب وكليته ضعيفة، عنده ضعف عام.', o: ['Spironolactone', 'Hydrochlorothiazide', 'Amlodipine', 'Atorvastatin'], a: 'Spironolactone', why: 'Spironolactone بيخلّي الكلية تحبس K⁺، والخطر أكبر مع كلية ضعيفة.' },
    { id: 'hyperk', who: 'مريضة على Ramipril من زمان، وأخدت دواء جديد لالتهاب البول.', ask: 'مين من هالمضادات الأقرب يكون السبب؟', o: ['Trimethoprim', 'Cefalexin', 'Amoxicillin', 'Fosfomycin'], a: 'Trimethoprim', why: 'Trimethoprim بيرفع K⁺، ومع Ramipril الخطر بيزيد.' },
    { id: 'longqt', who: 'مريضة عندها التهاب صدر، بلّشت علاج من يومين.', o: ['Clarithromycin', 'Amoxicillin', 'Paracetamol', 'Guaifenesin'], a: 'Clarithromycin', why: 'Clarithromycin من الـ macrolides اللي بتطوّل QT.' },
    { id: 'longqt', who: 'مريض بعلاج الإدمان، أخد أدوية لألم ظهره كمان.', o: ['Methadone', 'Paracetamol', 'Ibuprofen', 'Folic acid'], a: 'Methadone', why: 'Methadone من أعلى الأدوية خطر على QT.' },
    { id: 'torsades', who: 'مريض عنده لانظمية أذينية، أغمي عليه فجأة.', o: ['Sotalol', 'Apixaban', 'Ramipril', 'Metformin'], a: 'Sotalol', why: 'Sotalol بيسد قنوات K⁺ وبيطوّل QT، وبيقدر يعمل Torsades.' },
    { id: 'hypomg', who: 'مريض من 3 سنين على نفس العلاج، و K⁺ عنده ما عم يتصلح.', o: ['Omeprazole', 'Amlodipine', 'Atorvastatin', 'Paracetamol'], a: 'Omeprazole', why: 'PPI لسنة أو أكثر ممكن ينزّل Mg²⁺، و K⁺ ما بيتصلح منيح قبله.' },
    { id: 'hyperca', who: 'مريضة ضغط، عندها عطش وإمساك، و Ca²⁺ عالي.', o: ['Hydrochlorothiazide', 'Furosemide', 'Amlodipine', 'Metformin'], a: 'Hydrochlorothiazide', why: 'Thiazides بتقلّل خروج Ca²⁺ بالبول. و Furosemide بيعمل العكس.' },
    { id: 'hypoca', who: 'مريضة عندها هشاشة عظام و Vitamin D واطي، وصار عندها تنميل حوالين التم.', o: ['Zoledronic acid', 'Hydrochlorothiazide', 'Amlodipine', 'Paracetamol'], a: 'Zoledronic acid', why: 'Bisphosphonates بتمنع خروج Ca²⁺ من العظم. ومع نقص Vitamin D بينزل أكثر.' },
    { id: 'avb1', who: 'مريض ضغط وذبحة، وتخطيطه قبل سنة كان طبيعي.', o: ['Verapamil', 'Amlodipine', 'Ramipril', 'Aspirin'], a: 'Verapamil', why: 'Verapamil بيبطّئ الـ AV node. و Amlodipine شغله على الأوعية أكثر.' },
    { id: 'bbccb', who: 'مريض على Bisoprolol، وانضاف له دواء جديد وصار يدوخ.', ask: 'أي إضافة هي الأقرب تكون السبب؟', o: ['Verapamil', 'Amlodipine', 'Ramipril', 'Atorvastatin'], a: 'Verapamil', why: 'Verapamil مع Beta blocker: الاثنين بيبطّئوا الـ SA node والـ AV node.' },
    { id: 'sinusbrady', who: 'مريضة عمرها 80، بلّشت علاج للـ Alzheimer وصارت تدوخ.', o: ['Donepezil', 'Paracetamol', 'Vitamin D', 'Atorvastatin'], a: 'Donepezil', why: 'Donepezil بيزيد acetylcholine، فالنبض ممكن يبطأ.' },
    { id: 'sinustachy', who: 'مريض أزمة، استعمل بخاخه كثير اليوم.', o: ['Salbutamol', 'Beclomethasone', 'Montelukast', 'Paracetamol'], a: 'Salbutamol', why: 'Salbutamol بيشغّل مستقبلات beta، فالنبض بيسرع.' },
    { id: 'digoxin', who: 'مريض قصور قلب ومرتاح على علاجه، والتخطيط روتيني.', o: ['Digoxin', 'Ramipril', 'Bisoprolol', 'Dapagliflozin'], a: 'Digoxin', why: 'ST المقعّرة زي المغرفة تأثير Digoxin العادي، ومش دليل تسمم لحاله.' },
    { id: 'digtox', who: 'مريض قصور قلب وكليته ضعفت، صار عنده غثيان وشوفته مصفرّة.', o: ['Digoxin', 'Ramipril', 'Bisoprolol', 'Atorvastatin'], a: 'Digoxin', why: 'Digoxin بيطلع من الكلية، فلما تضعف بيتجمّع. و P السريعة مع QRS بطيء شكل كلاسيكي للتسمم.' },
    { id: 'digtox', who: 'مريضة على Digoxin من سنين، بلّشت مضاد حيوي لصدرها وصارت تستفرغ.', ask: 'أي مضاد حيوي هو الأقرب يكون رفع مستوى Digoxin؟', o: ['Clarithromycin', 'Amoxicillin', 'Cefuroxime', 'Cefalexin'], a: 'Clarithromycin', why: 'Clarithromycin بيزيد امتصاص Digoxin وبيقلّل خروجه من الكلية، فمستواه بيرتفع.' },
    { id: 'tca', who: 'شب جابوه نعسان، ولقوا جنبه علب أدوية فاضية.', o: ['Amitriptyline', 'Amoxicillin', 'Paracetamol', 'Omeprazole'], a: 'Amitriptyline', why: 'Amitriptyline بيسد قنوات Na⁺، فـ QRS بيعرض والنبض بيسرع.' },
    { id: 'svt', who: 'مريض أزمة أخد Adenosine بالطوارئ، وما رد عليه.', ask: 'مين من أدويته الأقرب يكون ضعّف Adenosine؟', o: ['Theophylline', 'Montelukast', 'Paracetamol', 'Beclomethasone'], a: 'Theophylline', why: 'Theophylline بيسد مستقبلات Adenosine، زي Caffeine.' }
  ];
  const rulers = [['normal', 'pr'], ['avb1', 'pr'], ['bbccb', 'pr'], ['hypoca', 'qt'], ['longqt', 'qt'], ['hyperca', 'qt'], ['tca', 'qrs'], ['wpw', 'qrs']];
  const pairs = [
    { a: 'af', b: 'flutter', why: 'بالرجفان المسافات كلها مختلفة وما في موجات مرتبة. بالرفرفة في أسنان منشار و QRS منتظم.' },
    { a: 'svt', b: 'sinustachy', why: 'بالتسارع الجيبي بتشوف P قبل كل QRS. بالـ SVT النبض أسرع و P مخبّاية.' },
    { a: 'mobitz1', b: 'mobitz2', why: 'بالـ Mobitz I بيطول PR قبل السقوط. بالـ Mobitz II بيضل PR ثابت والسقوط فجأة.' },
    { a: 'hypok', b: 'longqt', why: 'بنقص K⁺ في T مسطحة وبعدها U. بالـ QT الطويل T وحدة عريضة ومتأخرة.' },
    { a: 'vt', b: 'torsades', why: 'بالـ VT كل النبضات نفس الشكل. بالـ Torsades الارتفاع بيكبر وبيصغر وبيلف.' },
    { a: 'stemi', b: 'pericarditis', why: 'بالـ STEMI الارتفاع أكبر. وبالتهاب الغشاء في PR نازلة قبل QRS.' }
  ];

  /* أشكال ثانية لنفس الحالة بألعاب «شو الحالة؟» و«المناوبة»، عشان اسم الـ lead ما يكشف الجواب.
     look خاص بالـ lead، و lim بيتفحص على الإشارة بنفس الـ lead. الـ STEMI إله أماكنه بـ SITES. */
  const VIEWS = {
    normal: { V1: { look: 'QRS ضيق ومعظمه نازل لتحت، وقبله P صغيرة، و ST على الخط.', lim: { ST: [-0.05, 0.05], END: [-2, -0.2] } }, V3: { look: 'QRS ضيق، نصه لفوق ونصه لتحت، و T طالعة وعادية، و ST على الخط.', lim: { ST: [-0.05, 0.05], T: [0.2, 0.6] } }, V5: { look: 'QRS ضيق وطويل لفوق، وقبله P، و ST على الخط.', lim: { ST: [-0.05, 0.05], T: [0.15, 0.55] } } },
    af: { V1: { look: 'المسافات بين النبضات كلها مختلفة، والخط بينهم بيرجف بدون P، و QRS ضيق ومعظمه لتحت.', lim: { rrv: [0.1, 0.5], END: [-2, -0.2] } } },
    hyperk: { V3: { look: 'T أطول من الـ QRS وضيقة وراسها مدبب، و P أوطى من العادي.', lim: { T: [0.8, 1.7] } } },
    hypok: { V3: { look: 'T مسطحة وبعدها موجة ثانية أوضح منها، و ST نازلة شوي.', lim: { U: [0.15, 0.5], T: [-0.1, 0.18], ST: [-0.2, -0.03] } } },
    pericarditis: { V3: { look: 'ST طالعة شوي ومقعّرة، والخط بين P و QRS نازل.', lim: { ST: [0.08, 0.36], PRD: [-0.13, -0.03] } }, V5: { look: 'ST طالعة شوي ومقعّرة، والخط بين P و QRS نازل، و QRS طويل.', lim: { ST: [0.08, 0.36], PRD: [-0.13, -0.03] } } },
    nstemi: { V5: { look: 'QRS طويل لفوق، بعده ST نازلة تحت الخط و T مقلوبة.', lim: { ST: [-0.4, -0.08], T: [-0.6, -0.12] } } }
  };
  const leadsOf = (id) => (id === 'stemi' ? Object.values(SITES).map((s) => s.lead) : [P[id].lead || 'II', ...Object.keys(VIEWS[id] || {})]);
  // بلعبة فيها هالحالات: الـ lead اللي بيطلع مع حالة وحدة بس ما بينعرض، إلا إذا ما في غيره
  const gameLeads = (id, pool) => { const all = leadsOf(id), ok = all.filter((l) => pool.some((x) => x !== id && leadsOf(x).includes(l))); return ok.length ? ok : all; };

  /* «ابدأ هون»: مسار المبتدئ (2026-12-23). دروس وحالات موجودة فوق، وبآخر كل محطة سؤالين، وبعد الرابعة «اختبار البداية» */
  const START = [
    { t: 'الطبيعي والنبض', lessons: ['waves', 'rate'], cases: ['normal', 'af'] },
    { t: 'البوتاسيوم', lessons: [], cases: ['hypok', 'hyperk'] },
    { t: 'QT والأدوية', lessons: ['intervals', 'qt'], cases: ['longqt', 'torsades'] },
    { t: 'حالات ما بتستنى', lessons: ['leads'], cases: ['digtox', 'stemi'] }
  ];
  const startIds = START.flatMap((s) => s.cases);

  /* المناوبة: سطر عن المريض، بلا اسم الحالة. نفس الشكاوى موزّعة على القرارات الثلاثة عشان السطر لحاله ما يكفي */
  const SHIFT = {
    normal: ['ألم صدر من ساعة، وخايف كثير.', 'دايخ من الصبح، وعلى دواء ضغط.', 'خفقان من مبارح، ونام قليل.', 'غثيان وتعب عام من يومين.', 'ألم بالكتف الشمال بعد ما حمل أغراض.', 'أغمي عليها الصبح، وهلأ صاحية.'],
    hyperk: ['ضعف بالرجلين من يومين، وكليته تعبانة.', 'تعب عام، وغيّروا أدوية ضغطه من أسبوعين.', 'وجع بطن وتعب من مبارح، ومعه سكري.'],
    hyperca: ['عطش وإمساك من أسبوعين، ووضعه ثابت.', 'تعب ونسيان، وبتاخد حبوب لعظامها من حالها.', 'فحص روتيني، وعلى دواء ضغط من سنين.'],
    hypomg: ['تشنج عضلات من أسبوع، ووضعه ثابت.', 'على دواء معدة من 3 سنين، وتعب خفيف.', 'إسهال خفيف من كم يوم، وبياخد مدرّ بول.'],
    digtox: ['غثيان من يومين، وعلى أدوية لقصور القلب.', 'دايخة وعمرها 80، وشوفتها مش واضحة.', 'ما إله نفس للأكل، وكليته ضعفت بآخر شهر.'],
    longqt: ['بلّش مضاد حيوي من يومين، وحاسس حاله منيح.', 'مراجعة عادية، وعلى أدوية نفسية.', 'دايخ شوي، وبياخد دواء للغثيان.'],
    torsades: ['أغمي عليه قبل دقايق، وعلى دواء للنظم.', 'إسهال من أيام، وفجأة دايخة كثير.', 'خفقان قوي فجأة، وضغطه نازل.'],
    tca: ['نعسان من ساعتين، وأهله مش عارفين شو أخد.', 'مشوّش وجلده ناشف، وما حدا بيعرف شو أخد.', 'شب جابوه أصحابه، ومش عم يرد منيح.'],
    vt: ['خفقان من ربع ساعة، ومعه احتشاء قديم.', 'ألم صدر وعرقان، وضغطه نازل.', 'دايخ كثير، وعضلة قلبه ضعيفة من سنين.'],
    vf: ['وقع فجأة قبل دقيقة.', 'أغمي عليه وإحنا عم نحكي معه.', 'أهله لقوه عالأرض.'],
    avb1: ['مراجعة عادية، وعلى أدوية ضغط وذبحة.', 'تعب خفيف من أسبوع، ووضعه ثابت.', 'فحص قبل عملية، وما عنده شكوى.'],
    mobitz1: ['فحص روتيني، وعلى دواء ضغط جديد.', 'مرتاح وما بيشكي من إشي، وعلى دواء لخفقان قديم.', 'مراجعة عادية، وضغطه منيح.'],
    mobitz2: ['دايخ من الصبح، وعلى دواء ضغط.', 'أغمي عليها مرة مبارح، وهلأ صاحية.', 'تعب وضيق نفس لما يطلع الدرج.'],
    avb3: ['أغمي عليه مرتين اليوم.', 'دايخة وعمرها 78، وضغطها نازل.', 'تعب شديد فجأة، وجلده بارد.'],
    stemi: ['ألم صدر من ساعة، ومتعرّق.', 'ضيق نفس وغثيان من الصبح، ومعه سكري.', 'ألم بالفك والإيد الشمال من نص ساعة.'],
    nstemi: ['ألم صدر بيروح وبييجي من مبارح.', 'ضغط على صدره وهو قاعد، ومدخّن.', 'ضيق نفس وتعب من ساعتين، وعمرها 70.']
  };

  /* الشرائط الحقيقية: القاعدتين المسموحين بس، والاستشهاد زي ما كل صفحة بتطلبه */
  const REAL_PN = ['Pollard T, et al. PhysioNet as a global platform for biomedical research. Nature Health (2026)', 'https://doi.org/10.1038/s44360-026-00096-z'];
  const REAL_DB = {
    ptb: { n: 'PTB-XL 1.0.3', lic: ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], cut: 'أخذنا جزء من الـ leads، والقيم مقرّبة لأقرب <bdi dir="ltr">0.005 mV</bdi>. غير هيك زي ما هي', cite: [['Wagner P, Strodthoff N, Bousseljot R, Samek W, Schaeffter T. PTB-XL, a large publicly available electrocardiography dataset (version 1.0.3). PhysioNet (2022). RRID:SCR_007345', 'https://doi.org/10.13026/kfzx-aw45'], ['Wagner P, et al. PTB-XL, a large publicly available electrocardiography dataset. Scientific Data (2020)', 'https://doi.org/10.1038/s41597-020-0495-6'], REAL_PN] },
    mit: { n: 'MIT-BIH Arrhythmia 1.0.0', lic: ['ODC-By 1.0', 'https://opendatacommons.org/licenses/by/1-0/'], cut: 'مقصوص ومعدّل معدل العينات من 360 لـ <bdi dir="ltr">500 Hz</bdi>. الـ lead هي <bdi>MLII</bdi>، قريبة كثير من <bdi>II</bdi>', cite: [['Moody GB, Mark RG. MIT-BIH Arrhythmia Database (version 1.0.0). PhysioNet (2005)', 'https://doi.org/10.13026/C2F305'], ['Moody GB, Mark RG. The impact of the MIT-BIH Arrhythmia Database. IEEE Eng in Med and Biol 20(3):45-50 (2001)', 'https://pubmed.ncbi.nlm.nih.gov/11446209/'], REAL_PN] }
  };
  // بيكتبه build-ecg-real.mjs من اللي وافق عليهم صاحب الموقع بس (ok بـ ecg-real-picks.mjs)
  const REAL = {"normal":[{"db":"ptb","rec":17429,"leads":["II","V4"],"look":"قبل كل QRS في P وحدة، والمسافات متساوية، و QRS ضيق.","r":{"II":[-0.14,0.79],"V4":[-0.42,0.88]}},{"db":"ptb","rec":2007,"leads":["II","V4"],"look":"قبل كل QRS في P وحدة، والمسافات متساوية، و QRS ضيق.","r":{"II":[-0.29,1.62],"V4":[-0.55,1.55]}}],"af":[{"db":"ptb","rec":330,"leads":["II","V1"],"look":"قيس بين كل R و R: ولا مسافة زي الثانية. وما في P قبل الـ QRS.","r":{"II":[-0.19,1.07],"V1":[-1.09,0.26]}}],"longqt":[{"db":"ptb","rec":10109,"leads":["V5","II"],"look":"امشي من بداية الـ QRS لحد ما ترجع T للخط: بتخلص متأخرة كثير، بعد نص المسافة للنبضة الجاي. ما بنعرف السبب عند هالمريض.","r":{"V5":[-0.27,2.17],"II":[-0.31,1.24]}},{"db":"ptb","rec":16687,"leads":["V5","II"],"look":"امشي من بداية الـ QRS لنهاية T وقيس: أطول من العادي بشوي بس. ما بنعرف السبب عند هالمريض.","r":{"V5":[-0.21,1.56],"II":[-0.26,0.63]},"not":["normal"],"note":"رقم «فوق 500» اللي تحت للشريط المرسوم. هون قسناه إحنا: QTc بين 460 و 480 ms ‏(Bazett)."}],"stemi":[{"db":"ptb","rec":19067,"leads":["V3","I","II","III","aVR","aVL","aVF","V1","V2","V4","V5","V6"],"look":"بعد الـ QRS الخط ما بيرجع لمكانه: ST طالعة وعريضة من V1 لـ V5، leads جنب بعض.","r":{"I":[-0.15,0.23],"II":[-0.31,0.22],"III":[-0.38,0.25],"aVR":[-0.14,0.17],"aVL":[-0.17,0.26],"aVF":[-0.3,0.22],"V1":[-0.75,0.17],"V2":[-2.12,0.46],"V3":[-1.96,0.63],"V4":[-1.5,0.63],"V5":[-0.28,0.38],"V6":[-0.12,0.46]},"on":["V1","V2","V3","V4","V5"],"site":"anterior"}],"avb1":[{"db":"ptb","rec":4387,"leads":["II"],"look":"قيس من بداية P لبداية QRS: أكثر من مربع كبير (200 ms)، ونفس الطول بكل نبضة.","r":{"II":[-0.47,1.03]},"not":["sinusbrady"]},{"db":"ptb","rec":5923,"leads":["II"],"look":"قيس من بداية P لبداية QRS: أكثر من مربع كبير (200 ms)، ونفس الطول بكل نبضة.","r":{"II":[-0.26,0.98]}}],"avb3":[{"db":"ptb","rec":959,"leads":["II"],"look":"علّم كل P وكل QRS: الـ P بمسافات ثابتة، والـ QRS بمسافات ثابتة أبطأ، وما في علاقة بينهم.","r":{"II":[-0.19,0.43]},"not":["rbbb"]},{"db":"ptb","rec":8911,"leads":["II"],"look":"الـ QRS صغير، فعلّمه أول إشي. الـ P أسرع منه وماشية لحالها، وما في علاقة ثابتة بينهم.","r":{"II":[-0.1,0.36]}}],"lbbb":[{"db":"ptb","rec":711,"leads":["V1","V6"],"look":"QRS عريض أكثر من 3 مربعات صغيرة: بـ V1 كله نازل لتحت، وبـ V6 كله طالع وراسه مقسوم.","r":{"V1":[-3.37,1.14],"V6":[-0.88,2.02]}},{"db":"ptb","rec":18278,"leads":["V1","V6"],"look":"QRS عريض أكثر من 3 مربعات صغيرة: بـ V1 نازل لتحت، وبـ V6 طالع وفيه كسرة.","r":{"V1":[-1.9,0.55],"V6":[-0.53,1.8]}}],"rbbb":[{"db":"ptb","rec":11614,"leads":["V1","V6"],"look":"بـ V1 في قمتين: صغيرة وبعدها كبيرة. وبـ V6 آخر الـ QRS نازل وعريض.","r":{"V1":[-0.39,0.94],"V6":[-0.4,1.2]}},{"db":"ptb","rec":8758,"leads":["V1","V6"],"look":"بـ V1 في قمتين: صغيرة وبعدها كبيرة. وبـ V6 آخر الـ QRS نازل وعريض.","r":{"V1":[-0.29,0.71],"V6":[-0.35,0.91]},"not":["sinusbrady"]}],"wpw":[{"db":"ptb","rec":10053,"leads":["V4"],"look":"بداية الـ QRS مايلة مش واقفة: طلعة بطيئة صغيرة قبل القمة.","r":{"V4":[-0.34,1.38]},"not":["sinusbrady"]},{"db":"ptb","rec":2145,"leads":["V4"],"look":"بداية الـ QRS مايلة مش واقفة: طلعة بطيئة صغيرة قبل القمة، و P لازقة فيها.","r":{"V4":[-0.25,1.68]}}],"sinustachy":[{"db":"ptb","rec":1970,"leads":["II"],"look":"النبض سريع، بس قبل كل QRS في P واضحة، والمسافات متساوية.","r":{"II":[-0.49,1.05]}},{"db":"ptb","rec":17292,"leads":["II"],"look":"النبض سريع، بس قبل كل QRS في P واضحة، والمسافات متساوية.","r":{"II":[-0.21,0.76]}}],"sinusbrady":[{"db":"ptb","rec":10552,"leads":["II"],"look":"المسافات بين النبضات طويلة ومتساوية تقريباً، وقبل كل QRS في P وحدة.","r":{"II":[-0.49,1.31]}},{"db":"ptb","rec":2248,"leads":["II"],"look":"المسافات بين النبضات طويلة، وقبل كل QRS في P وحدة.","r":{"II":[-0.14,1.06]}}],"flutter":[{"db":"ptb","rec":1773,"leads":["II","V1"],"look":"طلّع بين الـ QRS: موجات ورا بعض زي أسنان المنشار بلا فراغ. المسافات بين الـ QRS بتتغيّر هون.","r":{"II":[-0.28,0.65],"V1":[-0.68,0.33]}}],"vt":[{"db":"mit","rec":205,"leads":["II"],"look":"قارن النبضة الضيقة العادية بالسلسلة اللي بعدها: QRS عريض وسريع وكله نفس الشكل. بتوقف وبترجع.","r":{"II":[-1.86,0.95]}},{"db":"mit","rec":205,"leads":["II"],"look":"أول الشريط نبض عادي، وبعدها QRS عريض وسريع وكله نفس الشكل، وبعدها بيرجع العادي.","r":{"II":[-1.63,1.4]}}]};

  window.PD_ECG = { P, VIEWS, leadsOf, gameLeads, START, startIds, SHIFT, SITES, SLIDERS, SRC, groups, cases, close, beat, SITE_ART, lessons, culprits, rulers, pairs, REAL, REAL_DB };
})();
