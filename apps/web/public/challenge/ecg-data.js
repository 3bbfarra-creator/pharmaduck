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
    digoxin: { twins: ['nstemi', 'hypok', 'angina'], params: { hr: 66, pr: 200, qt: 340, dig: -0.2, t: 0.1, tw: 140, p: 0.12 }, lim: { hr: [55, 85], pr: [180, 215], qtc: [320, 385], ST: [-0.35, -0.1], T: [-0.2, 0.18] } },
    longqt: { twins: ['hypok', 'hypoca', 'normal'], params: { hr: 63, qt: 540, tw: 230, t: 0.3 }, lim: { hr: [55, 75], qtc: [505, 600], TW: [200, 270], T: [0.18, 0.5], U: [-0.05, 0.05] } },
    torsades: { twins: ['vt', 'svt'], params: { rhythm: 'torsades', hr: 220, base: 54, qt: 560, tw: 230, qrs: 130, t: 0.35 }, lim: { hr: [190, 250], RV: [0.12, 2] } },
    tca: { twins: ['sinustachy', 'hyperk', 'svt'], params: { hr: 120, pr: 170, qrs: 130, qt: 360, tw: 130, t: 0.2, p: 0.1, s: -0.45, r: 0.85, leads: { I: { s: -0.6, r2: -0.12, r: 0.6 }, II: { r2: -0.22 }, V1: { r2: 0.2 } } }, lim: { hr: [105, 140], qrs: [121, 150] } },
    bbccb: { twins: ['sinusbrady', 'avb1', 'avb3'], params: { hr: 40, pr: 240, qt: 460, p: 0.11 }, lim: { hr: [32, 48], pr: [215, 290] } },
    sinustachy: { twins: ['svt', 'af', 'angina'], params: { hr: 120, pr: 140, qt: 310, tw: 130, pw: 90 }, lim: { hr: [105, 140], pr: [120, 170], qrs: [70, 110], P: [0.08, 0.25], ST: [-0.05, 0.05] } },
    sinusbrady: { twins: ['bbccb', 'normal', 'avb3'], params: { hr: 45, pr: 170, qt: 440 }, lim: { hr: [36, 56], pr: [130, 199], qrs: [70, 110] } },
    af: { twins: ['flutter', 'sinustachy', 'mobitz1'], params: { rhythm: 'af', hr: 110, p: 0, qt: 330, tw: 130, t: 0.2 }, lim: { hr: [85, 140], qrs: [70, 110], rrv: [0.1, 0.5] } },
    flutter: { twins: ['af', 'svt', 'normal'], params: { rhythm: 'flutter', frate: 300, ratio: 4, hr: 75, p: 0, t: 0.1, qt: 360, tw: 130 }, lim: { hr: [74, 76], qrs: [70, 110], rrv: [0, 0.03] } },
    svt: { twins: ['sinustachy', 'flutter', 'vt'], params: { hr: 180, p: 0, fixed: 1, qrs: 84, qt: 250, tw: 110, t: 0.22 }, lim: { hr: [155, 220], qrs: [70, 110], P: null, rrv: [0, 0.03] } },
    vt: { twins: ['torsades', 'svt', 'tca'], params: { rhythm: 'vt', hr: 170, p: 0, qrs: 160, qt: 330, tw: 150, q: 0, r: 1.15, s: -0.35, rw: 0.2, t: -0.4 }, lim: { hr: [145, 200], qrs: [140, 180], RV: [0, 0.08] } },
    vf: { twins: ['torsades', 'vt', 'af'], params: { rhythm: 'vf' }, lim: {} },
    avb1: { twins: ['mobitz1', 'normal', 'bbccb'], params: { hr: 68, pr: 280 }, lim: { hr: [55, 90], pr: [225, 330], drops: [0, 0] } },
    mobitz1: { twins: ['mobitz2', 'avb1', 'af'], params: { rhythm: 'avblock', kind: 'mobitz1', prs: [200, 260, 320], prate: 78, hr: 58, qt: 370 }, lim: { drops: [1, 9], prv: [60, 200] } },
    mobitz2: { twins: ['mobitz1', 'avb3', 'bbccb'], params: { rhythm: 'avblock', kind: 'mobitz2', keep: 2, pr: 170, prate: 84, hr: 56, qrs: 126, qt: 400 }, lim: { drops: [1, 9], prv: [0, 15], qrs: [115, 145] } },
    avb3: { twins: ['mobitz2', 'bbccb', 'sinusbrady'], params: { rhythm: 'avblock', kind: 'third', prate: 88, hr: 38, qrs: 140, qt: 470, q: 0, r: 0.8, s: -0.4, rw: 0.15, t: 0.25 }, lim: { hr: [30, 44], qrs: [125, 160] } },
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

  window.PD_ECG = { P, SITES, SLIDERS };
})();
