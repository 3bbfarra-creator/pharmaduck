/* PharmaDuck — الكيمياء الدوائية (Medicinal & Pharmaceutical Chemistry) — window.pdMed (2026-12-01)
   3D molecules drawn on a plain <canvas> (no three.js, no CDN: ~40 atoms per drug, so it stays smooth on weak phones and works offline).
   Drag = rotate, pinch / wheel = zoom, tap an atom = what it is and what it is bonded to.
   Three sections (2026-12-01): الشرائح (chapter notes, medchem-notes.js) · 3D · أسئلة سابقة (an old exam, medchem-past.js).
   The 3D section has four modes:  استكشف (viewer + key parts that light up) · اضغط على الجزء (tap the named part on the molecule) ·
                فرق بالذرة (two molecules side by side: what changed and what it does) · Prodrug؟ (which of the two is the prodrug).
   Data: medchem-data.js (window.PD_MED_MOLS, made by scripts/pack-molecules.py from PubChem 3D conformer SDF files, including the key
   parts "p" found from the bond graph) and medchem-quiz.js (labels, explanations and the pair questions, all from the course slides).
   pdMed.open({ sec: 'notes' | '3d' | 'past', mol: 'fluoxetine' }) (a mol opens the 3D section), pdMed.close(); host hook window.pdMedOnClose.
   localStorage: one new key, pdmc_best = {tap, diff, pro, past} best scores (nothing else is saved). */
(() => {
  if (window.pdChem) return;
  /* 2026-12-01: one engine, several subjects. SUBJ describes each one; pdChem.get(id) builds its page the first time, from the
     data globals loaded by then (PD_MED_* for الكيمياء الدوائية, PD_ORG_* for الكيمياء العضوية). Links between subjects
     («ارجع لشرحها بالعضوية») call window.pdChemGo(subject, chapter), which the host page provides. */
  const SUBJ = {
    med: { title: 'الكيمياء الطبية (1)', P: 'PD_MED_', hash: '#med', id: 'pdmed', best: 'pdmc_best', hook: 'pdMedOnClose', api: 'pdMed', extraCh: [] },
    /* 2026-12-02: medicinal chemistry part 2, a separate page (/medchem/2): adrenergic, cholinergic, histamine, opioids, NSAIDs */
    med2: { title: 'الكيمياء الطبية (2)', P: 'PD_MED2_', hash: '#med2', id: 'pdmed2', best: 'pdmed2_best', hook: 'pdMed2OnClose', api: 'pdMed2', extraCh: [] },
    /* 2026-12-03: medicinal chemistry part 3 (CNS depressants, antipsychotics, anticonvulsants, CNS stimulants,
       antivirals, antineoplastics), a separate page (/medchem/3) on the same engine. */
    med3: { title: 'الكيمياء الطبية (3)', P: 'PD_MED3_', hash: '#med3', id: 'pdmed3', best: 'pdmed3_best', hook: 'pdMed3OnClose', api: 'pdMed3', extraCh: [] },
    org: { title: 'الكيمياء العضوية (1)', P: 'PD_ORG_', hash: '#org', id: 'pdorg', best: 'pdorg_best', hook: 'pdOrgOnClose', api: 'pdOrg', extraCh: [['basics', 'أساسيات (مش بالشرائح)']] },
    /* 2026-12-01: organic chemistry part 2, a separate page (/organic/2) with its own notes, past questions and best scores */
    org2: { title: 'الكيمياء العضوية (2)', P: 'PD_ORG2_', hash: '#org2', id: 'pdorg2', best: 'pdorg2_best', hook: 'pdOrg2OnClose', api: 'pdOrg2', extraCh: [['basics', 'أساسيات (مش بالشرائح)']] },
    /* 2026-12-07: «تسمية IUPAC», a tab of the organic card (not a third part), from the owner's «IUPAC MASTER» file, corrected and
       cut to what the organic courses teach. Its own sections (secs): القواعد (one rules card; the chapters stay in العضوية 1 و2) ·
       الورشة (the 3D section + the six naming steps of each molecule) · المجموعات الوظيفية and الحركات (iupac-extra.js) ·
       الألعاب (the eight naming games of chem-names.js instead of the usual training cards). famCh: questions are filed by family.
       noParts (owner, 2026-12-07): no part buttons under the molecule and no «اضغط على الجزء» mode, since the naming steps light the parts. */
    org3: { title: 'تسمية IUPAC', P: 'PD_ORG3_', hash: '#iupac', id: 'pdorg3', best: 'pdorg3_best', hook: 'pdOrg3OnClose', api: 'pdOrg3', extraCh: [], famCh: true, ext: true, noParts: true,
      secs: ['notes', '3d', 'lib', 'anim', 'train'], games: true,
      txt: { notes: 'القواعد', d3: 'الورشة', train: 'الألعاب', lib: 'المجموعات الوظيفية', anim: 'الحركات',
        notesInfo: 'الخطوات والأولوية والترقيم بصفحة وحدة', d3Info: 'اختار مركّب وشوف تسميته خطوة خطوة', trainInfo: 'ألعاب تسمية وامتحان',
        d3Lead: 'اختار مركّب، وامشي على خطوات تسميته تحت: كل خطوة بتضوّي جزءها على الرسمة. وبتقدر تلفّ الجزيء بالـ 3D.',
        qWord: 'سؤال', slNone: 'القاعدة بالقواعد، والأسماء انفحصت إنها بتطابق التركيب.' } }
  };
  const OTHER_NAME = { med: 'الطبية (1)', med2: 'الطبية (2)', med3: 'الطبية (3)', org: 'العضوية (1)', org2: 'العضوية (2)', org3: 'تسمية IUPAC' };
  const made = {};
  window.pdChem = { get: (id) => made[id] || (SUBJ[id] ? (made[id] = make(id, SUBJ[id])) : null) };
  let cssDone = false;

  function make(SID, C) {
  const G = (k, d) => window[C.P + k] || d;
  const TX = C.txt || {};   // 2026-12-07: a subject's own texts (تسمية IUPAC)
  const MOLS = G('MOLS', []);
  const FEAT = G('FEAT', {}), OVR = G('OVR', {}), PAIRS = G('PAIRS', []), FAMS = G('FAMS', []);
  const NOTES = G('NOTES', []), PAST = G('PAST', []), SRC = G('PAST_SRC', {});
  if (C.famCh) C.extraCh = FAMS.map(([k, l]) => [k, l]);   // questions filed by family (تسمية IUPAC has one rules card)
  const srcName = (q) => SRC[q.src || 'a'] || '';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byId = (id) => MOLS.find((x) => x.id === id);
  const nm = (m) => `<bdi dir="ltr">${esc(m.en)}</bdi>`;   // 2026-12-01: compound names are shown in English
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* element: [colour, van der Waals radius in Å, Arabic name] */
  const EL = {
    H: ['#f1f5f3', 1.2, 'هيدروجين'], C: ['#8fa39a', 1.7, 'كربون'], N: ['#5b8cff', 1.55, 'نيتروجين'], O: ['#ff5d5d', 1.52, 'أكسجين'],
    F: ['#9be8a8', 1.47, 'فلورين'], P: ['#ff9f40', 1.8, 'فوسفور'], S: ['#f2d04a', 1.8, 'كبريت'], Cl: ['#2fcf5f', 1.75, 'كلور'],
    Br: ['#c4513a', 1.85, 'بروم'], I: ['#9a62dd', 1.98, 'يود'],
    /* 2026-12-01: drawings of the «تدريب» tab (reaction map, mechanisms): R groups, aryl and the metals of the reagents */
    R: ['#e8f5ee', 1.7, 'R (سلسلة كربونية)'], 'R′': ['#e8f5ee', 1.7, 'R′'], 'R″': ['#e8f5ee', 1.7, 'R″'], Ar: ['#e8f5ee', 1.7, 'Ar (حلقة أروماتية)'],
    Na: ['#ab5cf2', 2.27, 'صوديوم'], K: ['#8f40d4', 2.75, 'بوتاسيوم'], Li: ['#cc80ff', 1.82, 'ليثيوم'], Mg: ['#8aff00', 1.73, 'مغنيسيوم'],
    Al: ['#bfa6a6', 1.84, 'ألمنيوم'], B: ['#ffb5b5', 1.92, 'بورون'], Cu: ['#c88033', 1.4, 'نحاس'], Fe: ['#e06633', 1.94, 'حديد'], Hg: ['#b8b8d0', 1.55, 'زئبق'],
    /* 2026-12-03: platinum, for cisplatin and its relatives in الطبية (3) */
    Pt: ['#d0d0e0', 1.75, 'بلاتين']
  };
  const elOf = (s) => EL[s] || ['#cccccc', 1.7, s];
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixc = (c, t, k) => [Math.round(c[0] + (t[0] - c[0]) * k), Math.round(c[1] + (t[1] - c[1]) * k), Math.round(c[2] + (t[2] - c[2]) * k)];
  const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
  const BG = [6, 17, 12], BG_L = [236, 246, 241];   // depth fog: dark page / light page (html.pd-light, 2026-12-01)
  const lightUI = () => document.documentElement.classList.contains('pd-light');
  const PAL = {};   // symbol -> { c: base, hi: light, lo: dark } as rgb arrays
  const pal = (s) => PAL[s] || (PAL[s] = (() => { const c = hex(elOf(s)[0]); return { c, hi: mixc(c, [255, 255, 255], 0.55), lo: mixc(c, [0, 0, 0], 0.5) }; })());

  /* ---------- 3x3 rotation matrices (row-major arrays of 9) ---------- */
  const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const mul = (A, B) => { const C = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return C; };
  const ortho = (R) => {   // keeps the matrix a pure rotation after many small turns (Gram–Schmidt on the rows)
    let [a0, a1, a2, b0, b1, b2] = R;
    let l = Math.hypot(a0, a1, a2); a0 /= l; a1 /= l; a2 /= l;
    const d = a0 * b0 + a1 * b1 + a2 * b2; b0 -= d * a0; b1 -= d * a1; b2 -= d * a2;
    l = Math.hypot(b0, b1, b2); b0 /= l; b1 /= l; b2 /= l;
    return [a0, a1, a2, b0, b1, b2, a1 * b2 - a2 * b1, a2 * b0 - a0 * b2, a0 * b1 - a1 * b0];
  };
  const START = mul(rotX(-0.4), rotY(0.7));
  const FLAT = [1, 0, 0, 0, 1, 0, 0, 0, 1];   // a 2D drawing (d2: PubChem has no 3D conformer) starts face-on

  const STYLES = [['ball', 'كرات وعصي'], ['stick', 'عصي'], ['space', 'حجم الذرات']];
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('pd-lowpower');

  /* ---------- shared state ---------- */
  const P = { style: 'ball', showH: false, auto: true };   // display settings shared by every viewer on screen
  let isOpen = false, closeT = 0, lastFocus = null;
  let sec = 'notes', noteCh = '', pq = null, pastCh = '';   // section, open chapter, the past-questions run, its chapter filter
  let mode = 'explore', fam = '', activePart = '', wantMol = '';
  let game = null;                                         // the round being played (tap / diff / pro)
  const viewers = new Set();
  const prepCache = new Map();

  function prep(m) {
    if (prepCache.has(m.id)) return prepCache.get(m.id);
    const sym = m.el.split(' ');
    const n = sym.length;
    const nbr = Array.from({ length: n }, () => []);
    const bonds = [];
    for (let i = 0; i < m.b.length; i += 3) { const a = m.b[i], b = m.b[i + 1]; bonds.push([a, b, m.b[i + 2]]); nbr[a].push(b); nbr[b].push(a); }
    const counts = {};
    sym.forEach((s) => { counts[s] = (counts[s] || 0) + 1; });
    let rh = 0;   // farthest non-hydrogen atom: the frame fits what is visible while the hydrogens are hidden
    for (let i = 0; i < n; i++) if (sym[i] !== 'H') rh = Math.max(rh, Math.hypot(m.xyz[i * 3], m.xyz[i * 3 + 1], m.xyz[i * 3 + 2]));
    const M = { m, sym, n, bonds, nbr, counts, flat: !!m.d2, R: m.r || 6, Rh: rh || m.r || 6, D: 4.5 * ((m.r || 6) + 1.2), isH: sym.map((s) => s === 'H') };
    prepCache.set(m.id, M);
    return M;
  }

  /* ---------- key parts ---------- */
  function featFor(m, pid) {
    const f = FEAT[pid]; if (!f) return null;
    const ov = OVR[m.id + ':' + pid];
    const r = { l: f.l, t: f.t, tap: f.tap !== false };
    if (ov) { if (ov.l) r.l = ov.l; if (ov.t) r.t = ov.t; if (ov.on) r.tap = true; }
    if (f.fams && f.fams.indexOf(m.fam) < 0 && !ov) return null;   // the general text is about another family
    return r;
  }
  function partAtoms(m, pids) {
    const s = new Set();
    (Array.isArray(pids) ? pids : [pids]).forEach((pid) => (m.p && m.p[pid] || []).forEach((g) => g.forEach((i) => s.add(i))));
    return s;
  }
  const partIds = (m) => Object.keys(FEAT).filter((pid) => m.p && m.p[pid] && m.p[pid].length);

  /* ---------- the viewer: one canvas inside a stage element ---------- */
  function createViewer(stage, o) {
    o = o || {};
    const V = { M: null, rot: START, zoom: 1, hl: null, sel: -1, bad: false, dead: false, noH: !!o.noH };
    const canvas = document.createElement('canvas');
    canvas.tabIndex = 0; canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', o.label || 'نموذج ثلاثي الأبعاد للجزيء. الأسهم للتدوير، زائد وناقص للتكبير.');
    stage.prepend(canvas);
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1, raf = 0, last = 0, lastTouch = 0, tap = null, pinch0 = 0, ro = null;
    let px, py, pz, sx, sy, sr, pf;
    const ptrs = new Map();
    const showH = () => P.showH && !V.noH;

    function size() {
      const r = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(120, Math.round(r.width)); H = Math.max(120, Math.round(r.height));
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    }
    const atomR = (s) => (P.style === 'space' ? elOf(s)[1] : P.style === 'stick' ? 0.17 : Math.max(0.3, elOf(s)[1] * 0.3));
    const bondW = () => (P.style === 'stick' ? 0.34 : 0.2);   // diameter in Å

    function draw() {
      const M = V.M;
      if (V.dead || !M) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const { n, sym, bonds, isH, R, D } = M, xyz = M.m.xyz;
      const sh = showH();
      const full = sh || P.style === 'space';
      const fit = Math.max(full ? R : M.Rh, o.fit ? o.fit(full) : 0);   // side by side: both molecules share one scale
      const base = (Math.min(W, H) * 0.5) / (fit + 1.2) * V.zoom;
      const r = V.rot, cx = W / 2, cy = H / 2;
      const hl = V.hl && V.hl.size ? V.hl : null;
      const vis = (i) => sh || !isH[i] || (V.keepH && V.keepH.has(i));   // keepH: hydrogens shown even when H is off (the R/S trainer)
      for (let i = 0; i < n; i++) {
        const x = xyz[i * 3], y = xyz[i * 3 + 1], z = xyz[i * 3 + 2];
        px[i] = r[0] * x + r[1] * y + r[2] * z; py[i] = r[3] * x + r[4] * y + r[5] * z; pz[i] = r[6] * x + r[7] * y + r[8] * z;
        const k = D / (D - pz[i]); pf[i] = k;
        sx[i] = cx + px[i] * base * k; sy[i] = cy - py[i] * base * k; sr[i] = atomR(sym[i]) * base * k;
      }
      const LT = lightUI(), bg = LT ? BG_L : BG;
      const shade = (c, z, dim) => { const t = Math.min(1, Math.max(0, (z + R) / (2 * R))); const c2 = mixc(c, bg, (1 - t) * (LT ? 0.35 : 0.55)); return dim ? mixc(c2, bg, 0.62) : c2; };
      const items = [];
      for (let i = 0; i < n; i++) if (vis(i)) items.push({ z: pz[i], a: i });
      if (P.style !== 'space') {
        for (let k = 0; k < bonds.length; k++) {
          const [a, b] = bonds[k];
          if (!vis(a) || !vis(b)) continue;
          const zm = (pz[a] + pz[b]) / 2;
          items.push({ z: (pz[a] + zm) / 2, k, from: a, to: b }, { z: (pz[b] + zm) / 2, k, from: b, to: a });
        }
      }
      items.sort((p, q) => p.z - q.z);
      ctx.lineCap = 'round';
      const bw = bondW();
      for (const it of items) {
        if (it.a !== undefined) {
          const i = it.a, p = pal(sym[i]), rad = Math.max(2, sr[i]), dim = hl && !hl.has(i);
          const g = ctx.createRadialGradient(sx[i] - rad * 0.35, sy[i] - rad * 0.38, rad * 0.08, sx[i], sy[i], rad);
          g.addColorStop(0, rgb(shade(p.hi, pz[i], dim))); g.addColorStop(0.5, rgb(shade(p.c, pz[i], dim))); g.addColorStop(1, rgb(shade(p.lo, pz[i], dim)));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx[i], sy[i], rad, 0, 6.2832); ctx.fill();
          if (hl && !dim) { ctx.lineWidth = 2.4; ctx.strokeStyle = LT ? '#ca8a04' : '#facc15'; ctx.beginPath(); ctx.arc(sx[i], sy[i], rad + 2.5, 0, 6.2832); ctx.stroke(); }
          continue;
        }
        const [, , order] = bonds[it.k];
        const a = it.from, b = it.to;
        const mx = (sx[a] + sx[b]) / 2, my = (sy[a] + sy[b]) / 2;
        const kf = (pf[a] + pf[b]) / 2, w = bw * base * kf;
        const dx = mx - sx[a], dy = my - sy[a], len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const offs = order === 1 ? [0] : order === 2 ? [-0.5, 0.5] : [-0.85, 0, 0.85];
        const dim = hl && !(hl.has(a) && hl.has(b));
        ctx.strokeStyle = rgb(shade(pal(sym[a]).c, it.z, dim));
        ctx.lineWidth = Math.max(1.2, order === 1 ? w : w * (order === 2 ? 0.55 : 0.42));
        for (const off of offs) {
          const ox = nx * off * w, oy = ny * off * w;
          ctx.beginPath(); ctx.moveTo(sx[a] + ox, sy[a] + oy); ctx.lineTo(mx + ox, my + oy); ctx.stroke();
        }
      }
      const sel = V.sel;
      if (sel >= 0 && vis(sel)) {
        const rad = Math.max(2, sr[sel]) + 5;
        ctx.lineWidth = 2.4; ctx.strokeStyle = V.bad ? (LT ? '#e11d48' : '#fb7185') : (LT ? '#059669' : '#6ee7b7');
        ctx.beginPath(); ctx.arc(sx[sel], sy[sel], rad, 0, 6.2832); ctx.stroke();
        const label = sym[sel] + (sel + 1);
        ctx.font = '600 13px system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
        const tw = ctx.measureText(label).width + 12, ly = Math.max(14, sy[sel] - rad - 13);
        ctx.fillStyle = 'rgba(6,17,12,.88)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(sx[sel] - tw / 2, ly - 11, tw, 22, 11) : ctx.rect(sx[sel] - tw / 2, ly - 11, tw, 22); ctx.fill();
        ctx.fillStyle = '#e8f5ee'; ctx.fillText(label, sx[sel], ly);
      }
      if (V.labels) {   // small numbered tags next to atoms (the CIP priorities in the R/S trainer)
        ctx.font = '700 13px system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
        for (const k of Object.keys(V.labels)) {
          const i = +k; if (!vis(i)) continue;
          const rad = Math.max(2, sr[i]), lx = sx[i] + rad * 0.75 + 9, ly = sy[i] - rad * 0.75 - 9;
          ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(lx, ly, 10, 0, 6.2832); ctx.fill();
          ctx.fillStyle = '#06110c'; ctx.fillText(V.labels[k], lx, ly + 0.5);
        }
      }
    }

    function frame(ts) {
      raf = 0;
      if (V.dead || !isOpen || document.hidden) return;
      const dt = Math.min(0.05, ((ts - last) / 1000) || 0); last = ts;
      const idle = !ptrs.size && ts - lastTouch > 1200;
      if (P.auto && idle) V.rot = ortho(mul(rotY(dt * 0.55), V.rot));
      draw();
      if (P.auto) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && isOpen && !V.dead) { last = performance.now(); raf = requestAnimationFrame(frame); } }

    const moved = () => { if (o.onMove) o.onMove(V); };
    function turn(dx, dy) { V.rot = ortho(mul(mul(rotX(dy), rotY(dx)), V.rot)); moved(); }
    function setZoom(z) { V.zoom = Math.min(3.2, Math.max(0.45, z)); moved(); }
    function pickAt(clientX, clientY) {
      const M = V.M; if (!M) return -1;
      const rc = canvas.getBoundingClientRect(), x = clientX - rc.left, y = clientY - rc.top;
      let best = -1, bd = 1e9;
      for (let i = 0; i < M.n; i++) {
        if (!showH() && M.isH[i] && !(V.keepH && V.keepH.has(i))) continue;
        const d = Math.hypot(sx[i] - x, sy[i] - y), lim = Math.max(sr[i], 16);
        if (d <= lim && (d - pz[i] * 2 < bd)) { bd = d - pz[i] * 2; best = i; }
      }
      return best;
    }
    function dist() { const p = [...ptrs.values()]; return p.length < 2 ? 0 : Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); }

    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      lastTouch = performance.now(); hideHint();
      if (ptrs.size === 1) tap = { x: e.clientX, y: e.clientY, t: lastTouch, moved: 0 };
      else { tap = null; pinch0 = dist(); }
    });
    canvas.addEventListener('pointermove', (e) => {
      const p = ptrs.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      lastTouch = performance.now();
      if (ptrs.size === 1) { if (tap) tap.moved += Math.abs(dx) + Math.abs(dy); turn(dx * 0.009, dy * 0.009); }
      else if (ptrs.size === 2) { const d = dist(); if (pinch0 > 0 && d > 0) setZoom(V.zoom * (d / pinch0)); pinch0 = d; }
      draw(); kick();
    });
    const up = (e) => {
      if (!ptrs.has(e.pointerId)) return;
      if (e.type === 'pointerup' && ptrs.size === 1 && tap && tap.moved < 8 && performance.now() - tap.t < 600) {
        const i = pickAt(e.clientX, e.clientY);
        if (o.onPick) o.onPick(i, V);
        else { V.sel = i === V.sel ? -1 : i; V.bad = false; draw(); if (o.onSel) o.onSel(V.sel); }
      }
      ptrs.delete(e.pointerId); tap = null; pinch0 = dist(); lastTouch = performance.now(); kick();
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); hideHint(); setZoom(V.zoom * Math.exp(-e.deltaY * 0.0016)); draw(); }, { passive: false });
    canvas.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'ArrowLeft') turn(-0.12, 0); else if (k === 'ArrowRight') turn(0.12, 0); else if (k === 'ArrowUp') turn(0, -0.12); else if (k === 'ArrowDown') turn(0, 0.12);
      else if (k === '+' || k === '=') setZoom(V.zoom * 1.12); else if (k === '-') setZoom(V.zoom / 1.12); else return;
      e.preventDefault(); lastTouch = performance.now(); draw(); kick();
    });
    function hideHint() { const h = stage.querySelector('.pdmc-hint'); if (h) h.classList.add('gone'); }

    V.setMol = (m) => {
      V.M = prep(m); const n = V.M.n;
      px = new Float32Array(n); py = new Float32Array(n); pz = new Float32Array(n); sx = new Float32Array(n); sy = new Float32Array(n); sr = new Float32Array(n); pf = new Float32Array(n);
      V.sel = -1; V.bad = false; V.hl = null; V.rot = V.M.flat ? FLAT : START; V.zoom = 1;
      draw(); kick();
    };
    V.setHl = (set) => { V.hl = set && set.size ? set : null; draw(); };
    V.setSel = (i, bad) => { V.sel = i; V.bad = !!bad; draw(); };
    V.setRot = (rot, zoom) => { V.rot = rot; V.zoom = zoom; draw(); };
    V.setLabels = (lab) => { V.labels = lab && Object.keys(lab).length ? lab : null; draw(); };
    V.away = (c, a) => {   // turn the model so the bond c→a points straight away from the viewer (Rodrigues rotation)
      const xyz = V.M.m.xyz, u = [0, 1, 2].map((k) => xyz[a * 3 + k] - xyz[c * 3 + k]), r = V.rot;
      let w = [0, 1, 2].map((k) => r[k * 3] * u[0] + r[k * 3 + 1] * u[1] + r[k * 3 + 2] * u[2]);
      const l = Math.hypot(w[0], w[1], w[2]) || 1; w = w.map((v) => v / l);
      const t = [0, 0, -1], ax = [w[1] * t[2] - w[2] * t[1], w[2] * t[0] - w[0] * t[2], w[0] * t[1] - w[1] * t[0]];
      const s = Math.hypot(ax[0], ax[1], ax[2]), cth = w[0] * t[0] + w[1] * t[1] + w[2] * t[2];
      let K;
      if (s < 1e-6) K = cth > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [1, 0, 0, 0, -1, 0, 0, 0, -1];
      else {
        const [x, y, z] = ax.map((v) => v / s), C1 = 1 - cth;
        K = [cth + x * x * C1, x * y * C1 - z * s, x * z * C1 + y * s, y * x * C1 + z * s, cth + y * y * C1, y * z * C1 - x * s, z * x * C1 - y * s, z * y * C1 + x * s, cth + z * z * C1];
      }
      P.auto = false; root.querySelectorAll('[data-act=auto]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      V.rot = ortho(mul(K, r)); draw(); moved();
    };
    V.reset = () => { V.rot = V.M && V.M.flat ? FLAT : START; V.zoom = 1; V.sel = -1; V.bad = false; draw(); moved(); kick(); };
    V.draw = draw; V.kick = kick; V.resize = () => { size(); draw(); };
    V.destroy = () => { V.dead = true; if (raf) cancelAnimationFrame(raf); raf = 0; ptrs.clear(); if (ro) ro.disconnect(); canvas.remove(); viewers.delete(V); };
    size();
    if ('ResizeObserver' in window) { ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(stage); }
    viewers.add(V);
    return V;
  }
  const redrawAll = () => viewers.forEach((v) => { v.draw(); v.kick(); });
  addEventListener('pd:theme', redrawAll);
  const killViewers = () => { [...viewers].forEach((v) => v.destroy()); };

  /* ---------- 2D drawing (skeletal formula) from the PubChem 2D record: same atom numbers as the 3D model ----------
     ea (2026-12-01, mechanisms of the «تدريب» tab): curly electron arrows [from atom, from bond end|-1, to atom, to bond end|-1, flip]:
     a lone pair (b = -1) or a bond (a–b) moving to an atom (d = -1) or to a bond c–d (new or existing). */
  /* opt (2026-12-07, التسمية): { num: atoms in locant order } draws the locant numbers next to the atoms,
     { lab: { atom: 'text' } } any small label (the numbering game) */
  function svg2d(M, hl, ea, opt) {
    const m = M.m, g = m.g;
    if (!g) return '';
    const nh = g.xy.length / 2, X = (i) => g.xy[i * 2], Y = (i) => -g.xy[i * 2 + 1];
    const q = {}; for (let i = 0; i < g.q.length; i += 2) q[g.q[i]] = g.q[i + 1];
    const wedge = {}; for (let i = 0; i < g.w.length; i += 3) wedge[g.w[i] + ',' + g.w[i + 1]] = g.w[i + 2];
    const heavyNb = (i) => M.nbr[i].filter((j) => j < nh);
    const hCount = (i) => M.nbr[i].filter((j) => j >= nh && M.sym[j] === 'H').length;   // drawn hydrogens (an arrow points at them) have their own label
    const lab = {};
    for (let i = 0; i < nh; i++) if (M.sym[i] !== 'C' || q[i]) lab[i] = true;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < nh; i++) { x0 = Math.min(x0, X(i)); x1 = Math.max(x1, X(i)); y0 = Math.min(y0, Y(i)); y1 = Math.max(y1, Y(i)); }
    const f = (v) => v.toFixed(2);
    const arrows = [];
    if (ea && ea.length) {
      let gx = 0, gy = 0; for (let i = 0; i < nh; i++) { gx += X(i) / nh; gy += Y(i) / nh; }
      const P = (i) => [X(i), Y(i)], mid = (a, b) => [(X(a) + X(b)) / 2, (Y(a) + Y(b)) / 2];
      const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
      const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
      for (const [a, b, c, d, flip] of ea) {
        const ref = b >= 0 && d < 0 ? [P(a), P(b)] : [b >= 0 ? mid(a, b) : P(a), d >= 0 ? mid(c, d) : P(c)];
        const u = unit([ref[1][0] - ref[0][0], ref[1][1] - ref[0][1]]);
        let n = [-u[1], u[0]];
        const m0 = [(ref[0][0] + ref[1][0]) / 2, (ref[0][1] + ref[1][1]) / 2];
        if ((m0[0] - gx) * n[0] + (m0[1] - gy) * n[1] < 0) n = [-n[0], -n[1]];   // bulge away from the middle of the drawing
        if (flip) n = [-n[0], -n[1]];
        const off = (i) => (lab[i] ? 0.46 : 0.24);   // keep clear of the atom label
        let S, E;
        if (b >= 0 && d < 0) { S = mid(a, b); E = add(P(c), n, off(c) + 0.06); }                  // a bond breaks onto an atom
        else if (b < 0 && d >= 0 && c === a) { S = add(P(a), n, off(a)); E = mid(a, d); }          // a lone pair makes a π bond
        else {
          S = b >= 0 ? mid(a, b) : add(add(P(a), u, off(a) * 0.75), n, 0.2);
          E = d >= 0 ? mid(c, d) : add(P(c), u, -off(c));
        }
        const L = Math.hypot(E[0] - S[0], E[1] - S[1]), k = Math.max(0.45, L * 0.4);
        const Q = add([(S[0] + E[0]) / 2, (S[1] + E[1]) / 2], n, k);
        const t = unit([E[0] - Q[0], E[1] - Q[1]]), hw = 0.1, hl2 = 0.24;
        const base = add(E, t, -hl2);
        arrows.push(`<path d="M${f(S[0])} ${f(S[1])}Q${f(Q[0])} ${f(Q[1])} ${f(base[0])} ${f(base[1])}"/><polygon points="${f(E[0])},${f(E[1])} ${f(base[0] - t[1] * hw)},${f(base[1] + t[0] * hw)} ${f(base[0] + t[1] * hw)},${f(base[1] - t[0] * hw)}"/>`);
        for (const p of [S, E, Q]) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      }
    }
    const nums = [];
    if (opt && (opt.num || opt.lab)) {
      const L = {}; if (opt.num) opt.num.forEach((a, k) => { L[a] = String(k + 1); }); if (opt.lab) Object.assign(L, opt.lab);
      for (const a of Object.keys(L)) {
        const i = +a; if (!(i < nh)) continue;
        // in the middle of the widest gap between the atom's bonds (outside a ring, clear of its branches)
        const an = heavyNb(i).map((j) => Math.atan2(Y(j) - Y(i), X(j) - X(i))).sort((p, q) => p - q);
        let dir = -Math.PI / 2;
        if (an.length === 1) dir = an[0] + Math.PI;
        else if (an.length > 1) { let best = -1; an.forEach((p, k) => { const q = k + 1 < an.length ? an[k + 1] : an[0] + 2 * Math.PI; if (q - p > best) { best = q - p; dir = (p + q) / 2; } }); }
        const d = lab[i] ? 0.62 : 0.44, px2 = X(i) + Math.cos(dir) * d, py2 = Y(i) + Math.sin(dir) * d;
        nums.push(`<text x="${f(px2)}" y="${f(py2 + 0.12)}" text-anchor="middle">${esc(L[a])}</text>`);
        x0 = Math.min(x0, px2 - 0.2); x1 = Math.max(x1, px2 + 0.2); y0 = Math.min(y0, py2 - 0.2); y1 = Math.max(y1, py2 + 0.2);
      }
    }
    const pad = 0.9;
    const hi = hl && hl.size ? hl : null;
    const under = [], lines = [], texts = [];
    const cut = (a, b, d) => { const dx = X(b) - X(a), dy = Y(b) - Y(a), l = Math.hypot(dx, dy) || 1; return [X(a) + dx / l * d, Y(a) + dy / l * d]; };
    for (const [a, b, order] of M.bonds) {
      if (a >= nh || b >= nh) continue;
      const [ax, ay] = lab[a] ? cut(a, b, 0.3) : [X(a), Y(a)];
      const [bx, by] = lab[b] ? cut(b, a, 0.3) : [X(b), Y(b)];
      if (hi && hi.has(a) && hi.has(b)) under.push(`<line x1="${f(X(a))}" y1="${f(Y(a))}" x2="${f(X(b))}" y2="${f(Y(b))}" class="hb"/>`);
      const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      const st = wedge[a + ',' + b] || 0, stR = wedge[b + ',' + a] || 0;
      if (order === 1 && (st || stR)) {
        const [p, r] = st ? [[ax, ay], [bx, by]] : [[bx, by], [ax, ay]], kind = st || stR, w = 0.16;
        if (kind === 1) lines.push(`<polygon points="${f(p[0])},${f(p[1])} ${f(r[0] + nx * w)},${f(r[1] + ny * w)} ${f(r[0] - nx * w)},${f(r[1] - ny * w)}" class="wd"/>`);
        else for (let k = 1; k <= 6; k++) { const t = k / 6, cx = p[0] + (r[0] - p[0]) * t, cy = p[1] + (r[1] - p[1]) * t, ww = w * t; lines.push(`<line x1="${f(cx + nx * ww)}" y1="${f(cy + ny * ww)}" x2="${f(cx - nx * ww)}" y2="${f(cy - ny * ww)}"/>`); }
        continue;
      }
      if (order === 1) { lines.push(`<line x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}"/>`); continue; }
      if (order === 3) { for (const o of [-0.14, 0, 0.14]) lines.push(`<line x1="${f(ax + nx * o)}" y1="${f(ay + ny * o)}" x2="${f(bx + nx * o)}" y2="${f(by + ny * o)}"/>`); continue; }
      // double bond: inner line on the side where the neighbours are (rings), or centred for C=O and the like
      const others = heavyNb(a).filter((j) => j !== b).concat(heavyNb(b).filter((j) => j !== a));
      let side = 0;
      for (const j of others) side += Math.sign((X(j) - X(a)) * nx + (Y(j) - Y(a)) * ny);
      if (!others.length || heavyNb(a).length === 1 || heavyNb(b).length === 1 || side === 0) {
        for (const o of [-0.09, 0.09]) lines.push(`<line x1="${f(ax + nx * o)}" y1="${f(ay + ny * o)}" x2="${f(bx + nx * o)}" y2="${f(by + ny * o)}"/>`);
      } else {
        const s2 = Math.sign(side) * 0.2, sh = 0.16;
        lines.push(`<line x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}"/>`);
        lines.push(`<line x1="${f(ax + nx * s2 + dx / l * sh)}" y1="${f(ay + ny * s2 + dy / l * sh)}" x2="${f(bx + nx * s2 - dx / l * sh)}" y2="${f(by + ny * s2 - dy / l * sh)}"/>`);
      }
    }
    for (let i = 0; i < nh; i++) {
      if (hi && hi.has(i)) under.push(`<circle cx="${f(X(i))}" cy="${f(Y(i))}" r="0.34" class="ha"/>`);
      if (!lab[i]) continue;
      const s = M.sym[i], h = hCount(i), c = q[i] || 0;
      const sub = h > 1 ? `<tspan class="sb" dy="0.12">${h}</tspan>` : '';
      const chg = c ? `<tspan class="sp" dy="${h > 1 ? -0.3 : -0.18}">${c > 0 ? '+' : '−'}</tspan>` : '';
      // put the H on the side away from the bonds (left when the bonds go right)
      const bx = heavyNb(i).reduce((t, j) => t + X(j) - X(i), 0);
      const txt = h && bx > 0.3 ? `H${sub}${s}` : `${s}${h ? 'H' + sub : ''}`;
      texts.push(`<text x="${f(X(i))}" y="${f(Y(i) + 0.15)}" fill="${elOf(s)[0] === '#8fa39a' ? '#e8f5ee' : elOf(s)[0]}" text-anchor="${h && bx > 0.3 ? 'end' : h ? 'start' : 'middle'}" dx="${h && bx > 0.3 ? 0.2 : h ? -0.2 : 0}">${txt}${chg}</text>`);
    }
    return `<svg direction="ltr" viewBox="${f(x0 - pad)} ${f(y0 - pad)} ${f(x1 - x0 + 2 * pad)} ${f(y1 - y0 + 2 * pad)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g>${under.join('')}</g><g class="bd">${lines.join('')}</g><g class="lb">${texts.join('')}</g>${arrows.length ? `<g class="ea">${arrows.join('')}</g>` : ''}${nums.length ? `<g class="nm">${nums.join('')}</g>` : ''}</svg>`;
  }

  /* ---------- best scores ---------- */
  const BEST_KEY = C.best;
  function getBest() { try { return JSON.parse(localStorage.getItem(BEST_KEY)) || {}; } catch (e) { return {}; } }
  function saveBest(kind, score) { const b = getBest(); if (!(score <= (b[kind] || 0))) { b[kind] = score; try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch (e) { /* storage blocked: the score just isn't kept */ } return true; } return false; }

  /* ---------- page shell ---------- */
  const css = `
  .pdmc{position:fixed;inset:0;z-index:70;overflow:auto;overscroll-behavior:contain;color:#fff;
    background:radial-gradient(1200px 600px at 85% -10%,rgba(52,211,153,.16),transparent 60%),radial-gradient(900px 500px at -10% 110%,rgba(163,230,53,.10),transparent 60%),#06110C;
    opacity:0;transform:scale(.985);transition:opacity .35s var(--pd-ease),transform .35s var(--pd-ease)}
  .pdmc.show{opacity:1;transform:none}
  .pdmc[hidden]{display:none}
  body.pdmc-lock{overflow:hidden}
  .pdmc-top{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:10px;padding:14px clamp(14px,3vw,28px);
    background:linear-gradient(#06110Cee,#06110Cbb);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--pd-line)}
  .pdmc-top h1{font-size:17px;font-weight:600;display:flex;gap:8px;align-items:center;margin-inline-end:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .pdmc-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--pd-line-2);background:var(--pd-glass);color:inherit;font-size:14px;transition:background .2s,border-color .2s}
  .pdmc-btn:hover{background:var(--pd-glass-2);border-color:rgba(52,211,153,.45)}
  .pdmc-btn.main{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C;font-weight:600;border-color:transparent}
  .pdmc-modes{display:flex;flex-wrap:wrap;gap:6px;padding:10px clamp(14px,3vw,28px);max-width:900px;margin:0 auto}
  .pdmc-modes button{flex:1 1 auto;min-height:42px;padding:0 16px;border-radius:999px;border:1px solid var(--pd-line-2);background:var(--pd-glass);color:inherit;font-size:14px;transition:background .2s,border-color .2s}
  .pdmc-modes button[aria-pressed=true]{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C;font-weight:600;border-color:transparent}
  .pdmc-wrap{max-width:900px;margin:0 auto;padding:6px clamp(14px,3vw,28px) 80px;display:flex;flex-direction:column;gap:14px}
  .pdmc-lead{color:var(--pd-muted);font-size:15px;line-height:1.7}
  .pdmc-picker{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px}
  .pdmc-pill{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--pd-line-2);background:var(--pd-glass);color:inherit;font-size:14px;transition:background .2s,border-color .2s}
  .pdmc-pill[aria-pressed=true]{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C;font-weight:600;border-color:transparent}
  .pdmc-pic{margin:12px auto 4px;max-width:680px;text-align:center}
  .pdmc-pic img{display:block;width:100%;height:auto;background:#fff;border-radius:14px;padding:8px;box-sizing:border-box}
  .pdmc-pic small{display:block;margin-top:6px;color:var(--pd-muted);font-size:12px}
  .pdmc-fams{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}
  .pdmc-fams::-webkit-scrollbar{display:none}
  .pdmc-fams button{flex:none;min-height:34px;padding:0 13px;border-radius:999px;border:1px solid var(--pd-line);background:transparent;color:var(--pd-muted);font-size:13px}
  .pdmc-fams button[aria-pressed=true]{border-color:rgba(52,211,153,.6);background:rgba(52,211,153,.16);color:#c9f7e2}
  .pdmc-stage{position:relative;height:clamp(300px,56vh,540px);border-radius:26px;border:1px solid var(--pd-line);overflow:hidden;
    background:radial-gradient(circle at 50% 42%,rgba(52,211,153,.13),rgba(8,20,14,.92) 72%)}
  .pdmc-stage.sm{height:clamp(240px,40vh,380px)}
  .pdmc-stage canvas{position:absolute;inset:0;display:block;touch-action:none;cursor:grab;outline:none}
  .pdmc-stage canvas:active{cursor:grabbing}
  .pdmc-stage canvas:focus-visible{box-shadow:inset 0 0 0 2px rgba(110,231,183,.7)}
  .pdmc-hint{position:absolute;inset-inline:0;bottom:12px;text-align:center;font-size:13px;color:var(--pd-muted);pointer-events:none;transition:opacity .5s}
  .pdmc-hint.gone{opacity:0}
  .pdmc-tag{position:absolute;top:10px;inset-inline-start:10px;z-index:1;padding:5px 12px;border-radius:999px;background:rgba(6,17,12,.8);border:1px solid var(--pd-line-2);font-size:13px;font-weight:600;pointer-events:none}
  .pdmc-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .pdmc-seg{display:inline-flex;padding:3px;gap:2px;border-radius:999px;border:1px solid var(--pd-line-2);background:var(--pd-glass)}
  .pdmc-seg button{height:36px;padding:0 14px;border-radius:999px;color:inherit;font-size:13px;transition:background .2s}
  .pdmc-seg button[aria-pressed=true]{background:rgba(52,211,153,.22);color:#c9f7e2;font-weight:600}
  .pdmc-tg{height:42px;padding:0 14px;border-radius:999px;border:1px solid var(--pd-line-2);background:var(--pd-glass);color:inherit;font-size:13px;display:inline-flex;align-items:center;gap:6px}
  .pdmc-tg[aria-pressed=true]{border-color:rgba(52,211,153,.6);background:rgba(52,211,153,.16);color:#c9f7e2}
  .pdmc-parts{display:flex;flex-direction:column;gap:8px}
  .pdmc-parts h3{font-size:13px;font-weight:500;color:var(--pd-muted)}
  .pdmc-chips{display:flex;flex-wrap:wrap;gap:8px}
  .pdmc-chip{min-height:38px;padding:6px 14px;border-radius:999px;border:1px solid rgba(250,204,21,.35);background:rgba(250,204,21,.06);color:#fde68a;font-size:13px;line-height:1.35;text-align:start;transition:background .2s,border-color .2s}
  .pdmc-chip[aria-pressed=true]{background:rgba(250,204,21,.22);border-color:#facc15;color:#fff;font-weight:600}
  .pdmc-info{padding:18px;border-radius:22px;border:1px solid var(--pd-line);background:var(--pd-glass);display:flex;flex-direction:column;gap:10px}
  .pdmc-info h2{font-size:22px;line-height:1.3}
  .pdmc-info h2 small{display:block;font-size:14px;font-weight:500;color:var(--pd-muted);margin-top:2px}
  .pdmc-cls{color:#c9f7e2;font-size:15px;line-height:1.6}
  .pdmc-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
  .pdmc-facts div{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid var(--pd-line)}
  .pdmc-facts small{display:block;color:var(--pd-faint);font-size:12px}
  .pdmc-facts b{font-size:16px}
  .pdmc-atom{min-height:46px;padding:10px 14px;border-radius:14px;background:rgba(52,211,153,.10);border:1px dashed rgba(52,211,153,.4);font-size:14px;line-height:1.7;color:#d6f5e6}
  .pdmc-atom.part{background:rgba(250,204,21,.08);border-color:rgba(250,204,21,.45);color:#fef3c7}
  .pdmc-2d{border-radius:16px;border:1px solid var(--pd-line);background:rgba(255,255,255,.025);padding:6px 10px}
  .pdmc-2d small{display:block;color:var(--pd-faint);font-size:12px;padding:4px 2px 0}
  .pdmc-2d svg{direction:ltr;unicode-bidi:isolate;display:block;width:100%;height:auto;max-height:clamp(200px,38vh,340px)}
  .pdmc-2d .bd line{stroke:#cfe3d9;stroke-width:.07;stroke-linecap:round}
  .pdmc-2d .bd polygon{fill:#cfe3d9}
  .pdmc-2d .hb{stroke:rgba(250,204,21,.5);stroke-width:.42;stroke-linecap:round}
  .pdmc-2d .ha{fill:rgba(250,204,21,.35)}
  .pdmc-2d text{font:600 .5px system-ui,sans-serif}
  .pdmc-2d .sb,.pdmc-2d .sp{font-size:.34px}
  .pdmc-2d .nm text{font:700 .36px system-ui,sans-serif;fill:#facc15}
  html.pd-light .pdmc-2d .nm text{fill:#b45309}
  .pdmc-2d .ea path{fill:none;stroke:#fb7185;stroke-width:.065;stroke-linecap:round}
  .pdmc-2d .ea polygon{fill:#fb7185}
  /* 2026-12-01: light theme (html.pd-light, the site's theme switch). The --pd-* colours already flip; these are the fixed ones. */
  html.pd-light .pdmc{color:#0b2a1c;background:radial-gradient(1200px 600px at 85% -10%,rgba(52,211,153,.16),transparent 60%),radial-gradient(900px 500px at -10% 110%,rgba(163,230,53,.10),transparent 60%),#ffffff}
  html.pd-light .pdmc-top{background:linear-gradient(rgba(255,255,255,.93),rgba(255,255,255,.73))}
  html.pd-light .pdmc-fams button[aria-pressed=true],html.pd-light .pdmc-tg[aria-pressed=true]{border-color:rgba(5,150,105,.55);background:rgba(5,150,105,.12);color:#065f46}
  html.pd-light .pdmc-seg button[aria-pressed=true]{background:rgba(5,150,105,.16);color:#065f46}
  html.pd-light .pdmc-stage{background:radial-gradient(circle at 50% 42%,rgba(52,211,153,.14),rgba(236,246,241,.96) 72%)}
  html.pd-light .pdmc-tag{background:rgba(255,255,255,.88)}
  html.pd-light .pdmc-chip{border-color:rgba(161,98,7,.35);background:rgba(250,204,21,.12);color:#876802}
  html.pd-light .pdmc-chip[aria-pressed=true]{background:rgba(250,204,21,.32);border-color:#ca8a04;color:#5c4600}
  html.pd-light .pdmc-cls,html.pd-light .pdmc-sec li b{color:#065f46}
  html.pd-light .pdmc-sec li{color:#1c3a2c}
  html.pd-light .pdmc-facts div{background:rgba(11,42,28,.03)}
  html.pd-light .pdmc-atom{background:rgba(5,150,105,.08);border-color:rgba(5,150,105,.45);color:#065f46}
  html.pd-light .pdmc-atom.part{background:rgba(250,204,21,.14);border-color:rgba(202,138,4,.5);color:#713f12}
  html.pd-light .pdmc-hub .ic{background:color-mix(in srgb,var(--c) 14%,#fff)}
  html.pd-light .pdmc-q mark{background:rgba(250,204,21,.3);color:#713f12}
  html.pd-light .pdmc-chk{background:rgba(250,204,21,.14);border-color:rgba(202,138,4,.45);color:#713f12}
  html.pd-light .pdmc-prog .trk{background:rgba(11,42,28,.08)}
  html.pd-light .pdmc-ch .meta span{background:rgba(11,42,28,.06)}
  html.pd-light .pdmc-opt.ok{border-color:#059669;background:rgba(5,150,105,.14)}
  html.pd-light .pdmc-opt.no{border-color:#e11d48;background:rgba(225,29,72,.10)}
  html.pd-light .pdmc-wrong span{background:rgba(225,29,72,.08);border-color:rgba(225,29,72,.4)}
  html.pd-light .pdmc-2d{background:#ffffff}
  html.pd-light .pdmc-2d .bd line{stroke:#1f3b2f}
  html.pd-light .pdmc-2d .bd polygon{fill:#1f3b2f}
  html.pd-light .pdmc-2d .hb{stroke:rgba(234,179,8,.5)}
  html.pd-light .pdmc-2d .ha{fill:rgba(234,179,8,.4)}
  html.pd-light .pdmc-2d .ea path{stroke:#e11d48}
  html.pd-light .pdmc-2d .ea polygon{fill:#e11d48}
  /* atom labels: the dark-page colours are too pale on white (matched on the fill svg2d writes) */
  html.pd-light .pdmc-2d text[fill="#e8f5ee"],html.pd-light .pdmc-2d text[fill="#cccccc"]{fill:#0b2a1c}
  html.pd-light .pdmc-2d text[fill="#f1f5f3"]{fill:#334155}
  html.pd-light .pdmc-2d text[fill="#ff5d5d"]{fill:#dc2626}
  html.pd-light .pdmc-2d text[fill="#5b8cff"]{fill:#1d4ed8}
  html.pd-light .pdmc-2d text[fill="#f2d04a"]{fill:#a16207}
  html.pd-light .pdmc-2d text[fill="#2fcf5f"],html.pd-light .pdmc-2d text[fill="#9be8a8"]{fill:#15803d}
  html.pd-light .pdmc-2d text[fill="#c4513a"],html.pd-light .pdmc-2d text[fill="#c88033"]{fill:#9a3412}
  html.pd-light .pdmc-2d text[fill="#9a62dd"],html.pd-light .pdmc-2d text[fill="#ab5cf2"],html.pd-light .pdmc-2d text[fill="#cc80ff"],html.pd-light .pdmc-2d text[fill="#8f40d4"]{fill:#7e22ce}
  html.pd-light .pdmc-2d text[fill="#ff9f40"],html.pd-light .pdmc-2d text[fill="#e06633"]{fill:#c2410c}
  html.pd-light .pdmc-2d text[fill="#8aff00"]{fill:#4d7c0f}
  html.pd-light .pdmc-2d text[fill="#ffb5b5"]{fill:#be123c}
  html.pd-light .pdmc-2d text[fill="#bfa6a6"],html.pd-light .pdmc-2d text[fill="#b8b8d0"]{fill:#475569}
  .pdmc-legend{display:flex;flex-wrap:wrap;gap:8px}
  .pdmc-leg{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 12px;border-radius:999px;background:var(--pd-glass);border:1px solid var(--pd-line);font-size:13px}
  .pdmc-leg i{width:12px;height:12px;border-radius:50%;display:block}
  .pdmc-credit{color:var(--pd-faint);font-size:12px;line-height:1.6}
  .pdmc-prog{display:flex;align-items:center;gap:12px;font-size:14px}
  .pdmc-prog .trk{flex:1;height:8px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}
  .pdmc-prog .trk i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--pd-accent),var(--pd-accent-2));transition:width .4s var(--pd-ease)}
  .pdmc-q{padding:16px 18px;border-radius:20px;border:1px solid var(--pd-line);background:var(--pd-glass);display:flex;flex-direction:column;gap:6px}
  .pdmc-q h2{font-size:19px;line-height:1.55;font-weight:600}
  .pdmc-q mark{background:rgba(250,204,21,.18);color:#fde68a;border-radius:8px;padding:1px 8px}
  .pdmc-q p{color:var(--pd-muted);font-size:14px}
  .pdmc-pair{display:grid;grid-template-columns:1fr;gap:12px}
  @media (min-width:700px){.pdmc-pair{grid-template-columns:1fr 1fr}}
  .pdmc-opts{display:grid;gap:8px}
  .pdmc-opt{min-height:50px;padding:10px 16px;border-radius:16px;border:1px solid var(--pd-line-2);background:var(--pd-glass);color:inherit;font-size:15px;line-height:1.5;text-align:start;transition:background .2s,border-color .2s}
  .pdmc-opt:not(:disabled):hover{border-color:rgba(52,211,153,.5);background:var(--pd-glass-2)}
  .pdmc-opt.ok{border-color:#34d399;background:rgba(52,211,153,.2)}
  .pdmc-opt.no{border-color:#fb7185;background:rgba(251,113,133,.16)}
  .pdmc-opts.two{grid-template-columns:1fr 1fr}
  .pdmc-fb{padding:16px 18px;border-radius:20px;border:1px solid var(--pd-line);background:var(--pd-glass);display:flex;flex-direction:column;gap:10px;line-height:1.75;font-size:15px}
  .pdmc-fb.ok{border-color:rgba(52,211,153,.6)}
  .pdmc-fb.no{border-color:rgba(251,113,133,.6)}
  .pdmc-fb h3{font-size:17px}
  .pdmc-fb .row{display:flex;gap:8px;flex-wrap:wrap}
  .pdmc-end{padding:26px 18px;border-radius:24px;border:1px solid var(--pd-line);background:var(--pd-glass);display:flex;flex-direction:column;gap:12px;align-items:center;text-align:center}
  .pdmc-end .big{font-size:52px;font-weight:700;line-height:1.1}
  .pdmc-end .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
  /* 2026-12-01: the page opens on the four sections as a 2×2 grid (pdmc-hub); inside a section the bar only has «الأقسام» */
  .pdmc-secs{display:flex;align-items:center;gap:12px;margin:12px auto 0;max-width:calc(900px - 2*clamp(14px,3vw,28px));width:calc(100% - 2*clamp(14px,3vw,28px))}
  .pdmc-secs[hidden]{display:none}
  .pdmc-secs b{font-size:17px}
  /* 2026-12-02: on a phone the four sections are full-width rows (icon tile · name · one line · chevron); from 701px up
     they go back to the 2x2 grid. One colour per section (--c), used for the tile and its icon. */
  .pdmc-hub{display:flex;flex-direction:column;gap:12px}
  .pdmc-hub button{display:flex;align-items:center;gap:14px;min-height:80px;padding:14px 16px;border-radius:20px;border:1px solid var(--pd-line-2);background:var(--pd-glass);color:inherit;text-align:start;transition:background .2s,border-color .2s}
  .pdmc-hub button:hover,.pdmc-hub button:focus-visible{border-color:var(--pd-accent)}
  .pdmc-hub .ic{flex:none;width:52px;height:52px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--c) 18%,transparent);color:var(--c)}
  .pdmc-hub .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
  .pdmc-hub .ln{display:flex;align-items:baseline;gap:6px;min-width:0}
  .pdmc-hub .ln .n{flex:none;white-space:nowrap}
  .pdmc-hub .ln small{min-width:0}
  .pdmc-hub .ln .n::after{content:'·';margin-inline-start:6px;color:var(--pd-faint)}
  .pdmc-hub .ar{flex:none;color:var(--pd-faint)}
  .pdmc-hub[dir=ltr] .ar,.pdmc[dir=ltr] .pdmc-hub .ar{transform:scaleX(-1)}
  .pdmc-hub b{font-size:17px}
  .pdmc-hub small{color:var(--pd-muted);font-size:13px;line-height:1.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .pdmc-hub .n{color:var(--c);font-size:13px;font-weight:600}
  @media (min-width:701px){
    .pdmc-hub{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:10px;min-height:calc(100dvh - 120px)}
    .pdmc-hub button{flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:150px;padding:14px 10px;text-align:center}
    .pdmc-hub button:last-child:nth-child(odd){grid-column:1 / -1}   /* an odd number of sections (تسمية IUPAC has 5): the last one takes the whole row */
    .pdmc-hub .tx{flex:none;align-items:center;text-align:center}
    .pdmc-hub .ln{flex-direction:column-reverse;align-items:center;gap:2px}
    .pdmc-hub .ln .n::after{content:none}
    .pdmc-hub .ln .n{white-space:normal}
    .pdmc-hub .ar{display:none}
    .pdmc-hub b{font-size:20px}
    .pdmc-hub small{font-size:14px;white-space:normal}
    .pdmc-hub .n{font-size:14px}
  }
  .pdmc-chs{display:grid;gap:10px}
  @media (min-width:700px){.pdmc-chs{grid-template-columns:1fr 1fr}}
  .pdmc-ch{display:flex;flex-direction:column;gap:4px;padding:16px 18px;border-radius:20px;border:1px solid var(--pd-line);background:var(--pd-glass);color:inherit;text-align:start;transition:border-color .2s,background .2s}
  .pdmc-ch:hover{border-color:rgba(52,211,153,.5);background:var(--pd-glass-2)}
  .pdmc-ch b{font-size:17px}
  .pdmc-ch small{color:var(--pd-muted);font-size:13px}
  .pdmc-ch .meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
  .pdmc-ch .meta span{font-size:12px;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.06);color:var(--pd-muted)}
  .pdmc-note h2{font-size:22px;line-height:1.35}
  .pdmc-note h2 small{display:block;font-size:14px;font-weight:500;color:var(--pd-muted);margin-top:2px}
  .pdmc-sec{padding:16px 18px;border-radius:20px;border:1px solid var(--pd-line);background:var(--pd-glass);display:flex;flex-direction:column;gap:8px}
  .pdmc-sec h3{font-size:17px;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
  .pdmc-sec h3 small{font-size:12px;font-weight:500;color:var(--pd-faint)}
  .pdmc-sec ul{margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:7px}
  .pdmc-sec li{font-size:15px;line-height:1.8;color:#e3f3ea}
  .pdmc-sec li b{color:#c9f7e2}
  .pdmc-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .pdmc-qen{direction:ltr;text-align:left;font-size:17px;line-height:1.65;font-weight:600}
  .pdmc-opts.en .pdmc-opt{direction:ltr;text-align:left}
  .pdmc-pic{padding:12px 14px;border-radius:14px;border:1px dashed var(--pd-line-2);color:var(--pd-muted);font-size:14px;line-height:1.7}
  .pdmc-chk{padding:10px 14px;border-radius:14px;background:rgba(250,204,21,.08);border:1px solid rgba(250,204,21,.4);color:#fef3c7;font-size:14px;line-height:1.7}
  .pdmc-sl{color:var(--pd-faint);font-size:13px}
  .pdmc-wrong{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
  .pdmc-wrong span{min-width:34px;padding:4px 8px;border-radius:999px;background:rgba(251,113,133,.14);border:1px solid rgba(251,113,133,.45);font-size:13px}
  @media (prefers-reduced-motion:reduce){.pdmc *{transition:none!important}}`;
  if (!cssDone) { cssDone = true; const st = document.createElement('style'); st.textContent = css; document.head.append(st); }

  const root = document.createElement('div');
  root.className = 'pdmc'; root.id = C.id; root.hidden = true; root.dir = 'rtl';
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', C.title);
  document.body.append(root);

  const X_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const FLASK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"/><path d="M6.453 15h11.094"/><path d="M8.5 2h7"/></svg>';
  const formulaHtml = (f) => `<bdi dir="ltr">${esc(f).replace(/(\d+)/g, '<sub>$1</sub>')}</bdi>`;
  const SEC_NAME = { notes: TX.notes || 'الشرائح', '3d': TX.d3 || '3D', past: TX.past || 'أسئلة سابقة', train: TX.train || 'تدريب', lib: TX.lib || '', anim: TX.anim || '' };
  const SECS = (C.secs || ['notes', '3d', 'past', 'train']).map((k) => [k, SEC_NAME[k]]);
  /* 2026-12-02: one icon and one colour per section, for the phone rows on the sections page */
  const SVG = (d, extra) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}${extra || ''}</svg>`;
  const SEC_ICON = {
    notes: SVG('<path d="M3 4h18M4 4v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4M12 15v5M9 20h6"/>'),
    '3d': SVG('<path d="M12 2.8 20 7v10l-8 4.2L4 17V7zM4 7l8 4.2L20 7M12 11.2V21"/>'),
    past: SVG('<path d="M9 3h6a1 1 0 0 1 1 1v1H8V4a1 1 0 0 1 1-1ZM8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 13l2 2 4-4"/>'),
    train: SVG('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.4"/><path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22"/>'),
    lib: SVG('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6M14 17h6"/>'),
    anim: SVG('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>')
  };
  const SEC_COLOR = { notes: '#4f8df7', '3d': '#9b6bf2', past: '#e0a52b', train: '#17b877', lib: '#e0a52b', anim: '#ef6f8f' };
  const CHEV = '<svg class="ar" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  const MODES = [['explore', 'استكشف'], ['tap', 'اضغط على الجزء'], ['diff', 'فرق بالذرة'], ['pro', 'Prodrug؟']];
  const ROUND = { tap: 10, diff: 8, pro: 6 };
  const $ = (s) => root.querySelector(s);
  const body = () => $('#pdmcBody');

  function atomInfo(M, sel) {
    if (sel < 0 || !M) return 'اضغط على أي ذرة لتعرف نوعها وبأي ذرات هي مرتبطة.';
    const s = M.sym[sel], nb = M.nbr[sel].map((j) => M.sym[j]).sort();
    const grp = {}; nb.forEach((x) => { grp[x] = (grp[x] || 0) + 1; });
    const txt = Object.keys(grp).map((x) => `${elOf(x)[2]} (<bdi dir="ltr">${esc(x)}</bdi>)${grp[x] > 1 ? ` ×${grp[x]}` : ''}`).join('، ');
    return `<b>${elOf(s)[2]}</b> (<bdi dir="ltr">${esc(s)}</bdi>) · ذرة رقم <bdi dir="ltr">${sel + 1}</bdi> · مرتبطة بـ ${txt || 'لا شيء'}`;
  }

  function render() {
    if (!MOLS.length && !NOTES.length) { root.innerHTML = `<header class="pdmc-top"><h1>${FLASK} ${C.title}</h1><button type="button" class="pdmc-btn" data-act="close" aria-label="إغلاق">${X_ICON}</button></header><div class="pdmc-wrap"><p class="pdmc-lead">ما قدرنا نحمّل البيانات. جرّب تعمل تحديث للصفحة.</p></div>`; return; }
    root.innerHTML = `<header class="pdmc-top"><h1>${FLASK} ${C.title}</h1><button type="button" class="pdmc-btn" data-act="close" aria-label="إغلاق">${X_ICON}</button></header>
      <nav class="pdmc-secs" id="pdmcSecs" aria-label="الأقسام"></nav>
      <nav class="pdmc-modes" id="pdmcModes" aria-label="أوضاع الـ 3D"></nav>
      <div class="pdmc-wrap" id="pdmcBody"></div>`;
    renderBody();
  }
  function renderBody() {
    killViewers(); ex = null;
    const bar = $('#pdmcSecs'), nav = $('#pdmcModes');
    if (!sec) {   // the four sections, filling the screen
      bar.hidden = true; nav.hidden = true; nav.innerHTML = '';
      const info = { notes: [TX.notesInfo || 'ملخص كل فصل من الشرائح', NOTES.length === 1 ? `${NOTES[0].secs.length} قواعد` : `${NOTES.length} فصول`], '3d': [SID.slice(0, 3) === 'med' ? 'الأدوية بالـ 3D والـ 2D' : 'الجزيئات بالـ 3D والـ 2D', `${MOLS.length} جزيء`],
        past: [TX.pastInfo || 'أسئلة امتحانات سابقة مع الحل', `${PAST.length} سؤال`], train: [TX.trainInfo || 'أخطائي، امتحان تجريبي، وتمارين', T && T.count ? `${T.count()} ${C.games ? 'ألعاب' : 'تمارين'}` : ''] };
      if (TX.d3Info) info['3d'] = [TX.d3Info, `${MOLS.length} مركّب`];
      if (EXT) Object.assign(info, EXT.info());
      body().innerHTML = `<div class="pdmc-hub">${SECS.filter(([k]) => (k !== '3d' || MOLS.length) && (k !== 'train' || (T && T.has())) && ((k !== 'lib' && k !== 'anim') || (EXT && EXT.has(k)))).map(([k, l]) => `<button type="button" data-sec="${k}" style="--c:${SEC_COLOR[k]}"><span class="ic">${SEC_ICON[k]}</span><span class="tx"><b>${l}</b><span class="ln">${info[k][1] ? `<span class="n">${info[k][1]}</span>` : ''}<small>${info[k][0]}</small></span></span>${CHEV}</button>`).join('')}</div>`;
      root.scrollTop = 0;
      return;
    }
    bar.hidden = false;
    bar.innerHTML = `<button type="button" class="pdmc-tg" data-act="hub">الأقسام</button><b>${(SECS.find(([k]) => k === sec) || ['', ''])[1]}</b>`;
    if (sec === '3d') {
      const has = { explore: true, tap: !C.noParts && tapBank().length > 0, diff: PAIRS.some((q) => q.k === 'diff'), pro: PAIRS.some((q) => q.k === 'pro') };
      const modes = MODES.filter(([k]) => has[k]);   // 2026-12-01: only the modes that have questions (organic has no prodrug pairs)
      if (!has[mode]) mode = 'explore';
      nav.hidden = modes.length < 2;   // one mode: no bar
      nav.innerHTML = modes.length < 2 ? '' : modes.map(([k, l]) => `<button type="button" data-mode="${k}" aria-pressed="${k === mode}">${l}</button>`).join('');
      if (mode === 'explore') renderExplore(); else startRound(mode);
    } else {
      nav.hidden = true; nav.innerHTML = '';
      if (sec === 'notes') renderNotes(); else if (sec === 'train' && T) T.render(); else if (EXT && EXT.has(sec)) EXT.render(sec); else renderPast();
    }
    root.scrollTop = 0;
  }
  function setMode(m, mol) {
    sec = '3d'; mode = m; game = null; activePart = ''; wantMol = mol || '';
    renderBody();
  }
  function setSec(k) { sec = k; game = null; renderBody(); }

  /* ---------- mode 1: explore ---------- */
  let ex = null;   // { V, M }
  function renderExplore() {
    if (byId(wantMol)) fam = byId(wantMol).fam; else if (!fam) fam = FAMS.length ? FAMS[0][0] : '';
    const fams = FAMS.length ? FAMS : [['', 'الكل']];
    body().innerHTML = `
      <p class="pdmc-lead">${TX.d3Lead || 'لفّ الجزيء وكبّره، واضغط على أي ذرة. وإذا بدك تشوف جزء مهم، اضغط على اسمه تحت وبيضيء على الجزيء.'}</p>
      <div class="pdmc-fams" role="group" aria-label="العائلة">${fams.map(([k, l]) => `<button type="button" data-fam="${esc(k)}" aria-pressed="${k === fam}">${esc(l)}</button>`).join('')}</div>
      <div class="pdmc-picker" id="pdmcPick" role="group" aria-label="${SID.slice(0, 3) !== 'med' ? 'اختار الجزيء' : 'اختار الدواء'}"></div>
      <div class="pdmc-stage" id="pdmcStage"><div class="pdmc-hint">اسحب للتدوير · اقرص للتكبير · اضغط على ذرة</div></div>
      <div class="pdmc-bar">
        <div class="pdmc-seg" role="group" aria-label="شكل العرض">${STYLES.map(([k, l]) => `<button type="button" data-style="${k}" aria-pressed="${k === P.style}">${l}</button>`).join('')}</div>
        <button type="button" class="pdmc-tg" data-act="h" aria-pressed="${P.showH}">الهيدروجين</button>
        <button type="button" class="pdmc-tg" data-act="auto" aria-pressed="${P.auto}">تدوير تلقائي</button>
        <button type="button" class="pdmc-tg" data-act="reset">إعادة ضبط</button>
      </div>
      <div class="pdmc-parts" id="pdmcParts"></div>
      <section class="pdmc-info" id="pdmcInfo"></section>
      <div class="pdmc-legend" id="pdmcLegend"></div>
      <p class="pdmc-credit" id="pdmcCredit"></p>`;
    const V = createViewer($('#pdmcStage'), { onSel: () => paintAtom() });
    ex = { V };
    const first = byId(wantMol) || MOLS.find((m) => m.fam === fam) || MOLS[0];
    wantMol = '';
    setMol(first.id);
  }
  function paintPick() {
    const list = MOLS.filter((m) => !FAMS.length || m.fam === fam);
    $('#pdmcPick').innerHTML = list.map((m) => `<button type="button" class="pdmc-pill" data-mol="${esc(m.id)}" aria-pressed="${!!(ex.V.M && ex.V.M.m.id === m.id)}">${nm(m)}</button>`).join('');
    root.querySelectorAll('[data-fam]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fam === fam)));
  }
  function paintAtom() { const e = $('#pdmcAtom'); if (e && ex) e.innerHTML = atomInfo(ex.V.M, ex.V.sel); }
  function paintPart() {
    if (!ex) return;
    const m = ex.V.M.m, f = activePart && featFor(m, activePart);
    const hl = activePart ? partAtoms(m, activePart) : null;
    ex.V.setHl(hl);
    const d2 = $('#pdmc2d'); if (d2) d2.innerHTML = svg2d(ex.V.M, hl, null, m.num ? { num: m.num } : null);
    root.querySelectorAll('[data-part]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.part === activePart)));
    const e = $('#pdmcPart'); if (!e) return;
    e.classList.toggle('part', !!f);
    e.innerHTML = f ? `<b>${esc(f.l)}</b><br>${esc(f.t)}` : 'اختار جزء من الأزرار الصفراء لتشوفه مضاء على الجزيء، ويطلع شرحه هون.';
  }
  function setMol(id) {
    if (!ex) return;
    const m = byId(id) || MOLS[0];
    if (!m) return;
    if (FAMS.length && m.fam !== fam) { fam = m.fam; }
    activePart = '';
    const V = ex.V; V.setMol(m);
    const M = V.M;
    paintPick();
    const pids = C.noParts ? [] : partIds(m).filter((pid) => featFor(m, pid));
    $('#pdmcParts').innerHTML = pids.length ? `<h3>${SID.slice(0, 3) !== 'med' ? 'أجزاء مهمة بهالجزيء' : 'أجزاء مهمة بهالدواء'}</h3><div class="pdmc-chips">${pids.map((pid) => `<button type="button" class="pdmc-chip" data-part="${pid}" aria-pressed="false">${esc(featFor(m, pid).l)}</button>`).join('')}</div>` : '';
    $('#pdmcInfo').innerHTML = `<h2>${nm(m)}</h2>
      <p class="pdmc-cls" dir="auto">${esc(m.cls)}</p>
      ${m.g ? `<figure class="pdmc-2d"><div id="pdmc2d"></div><small>التركيب 2D (مثل رسمة الامتحان). ${m.num ? 'الأرقام الصفرا ترقيم السلسلة الأم بالاسم. ' : ''}الجزء اللي بتختاره بيضوى هون كمان.</small></figure>` : ''}
      <div class="pdmc-facts"><div><small>الصيغة الجزيئية</small><b>${formulaHtml(m.f)}</b></div>
        <div><small>الكتلة المولية</small><b dir="ltr">${m.mw} g/mol</b></div>
        <div><small>عدد الذرات</small><b dir="ltr">${M.n}</b></div></div>
      ${EXT && EXT.steps ? EXT.steps(m) : ''}
      ${pids.length ? '<div class="pdmc-atom" id="pdmcPart"></div>' : ''}
      <div class="pdmc-atom" id="pdmcAtom" aria-live="polite"></div>`;
    paintAtom(); paintPart();
    $('#pdmcLegend').innerHTML = Object.keys(M.counts).sort((a, b) => (a === 'C' ? -1 : b === 'C' ? 1 : a.localeCompare(b)))
      .map((s) => `<span class="pdmc-leg"><i style="background:${elOf(s)[0]}"></i>${elOf(s)[2]} <bdi dir="ltr">${esc(s)} × ${M.counts[s]}</bdi></span>`).join('');
    $('#pdmcCredit').innerHTML = m.src === 'rdkit' ? 'البنية ثلاثية الأبعاد محسوبة بالكمبيوتر (RDKit) من التركيب، والاسم انفحص بـ OPSIN إنه بيطابقه. موضع الذرات تقريبي.'
      : m.d2 ? `هاد رسم ثنائي الأبعاد (مسطّح) من قاعدة PubChem، رقم المركب <bdi dir="ltr">CID ${m.cid}</bdi>، لأن PubChem ما عنده بنية 3D للجزيئات الكبيرة هيك.`
      : m.gen ? `البنية ثلاثية الأبعاد محسوبة بالكمبيوتر (RDKit) من رسمة PubChem، رقم المركب <bdi dir="ltr">CID ${m.cid}</bdi>. موضع الذرات تقريبي، والشكل الحقيقي بيتغيّر في الجسم.`
      : `البنية ثلاثية الأبعاد (conformer) من قاعدة PubChem، رقم المركب <bdi dir="ltr">CID ${m.cid}</bdi>. موضع الذرات تقريبي ومحسوب بالكمبيوتر، والشكل الحقيقي بيتغيّر في الجسم.`;
  }

  /* ---------- modes 2-4: rounds ---------- */
  function tapBank() {
    const out = [];
    MOLS.forEach((m) => partIds(m).forEach((pid) => { const f = featFor(m, pid); if (f && f.tap) out.push({ m, pid }); }));
    return out;
  }
  function pickTap(n) {
    const pool = shuffle(tapBank()), out = [], perPart = {}, perMol = {};
    for (const cap of [2, 3, 99]) {   // spread over different parts first, then relax
      for (const q of pool) {
        if (out.length >= n) break;
        if (out.includes(q) || (perPart[q.pid] || 0) >= cap || (perMol[q.m.id] || 0) >= (cap === 99 ? 3 : 1)) continue;
        out.push(q); perPart[q.pid] = (perPart[q.pid] || 0) + 1; perMol[q.m.id] = (perMol[q.m.id] || 0) + 1;
      }
    }
    return shuffle(out);
  }
  function startRound(kind) {
    let qs;
    if (kind === 'tap') qs = pickTap(ROUND.tap);
    else qs = shuffle(PAIRS.filter((q) => q.k === kind && byId(q.a) && byId(q.b))).slice(0, ROUND[kind]);
    game = { kind, qs, i: 0, ok: 0, streak: 0, top: 0, done: false };
    if (!qs.length) { body().innerHTML = '<p class="pdmc-lead">ما في أسئلة جاهزة لهالوضع بعد.</p>'; return; }
    renderQ();
  }
  const progHtml = () => `<div class="pdmc-prog"><span>سؤال ${game.i + 1} من ${game.qs.length}</span><div class="trk"><i style="width:${(game.i / game.qs.length) * 100}%"></i></div>
    <span title="الإجابات الصحيحة">✓ <bdi dir="ltr">${game.ok}</bdi></span><span title="صحيحة ورا بعض">🔥 <bdi dir="ltr">${game.streak}</bdi></span></div>`;
  const roundBar = (skip) => '<div class="pdmc-bar"><button type="button" class="pdmc-tg" data-act="auto" aria-pressed="' + P.auto + '">تدوير تلقائي</button><button type="button" class="pdmc-tg" data-act="reset">إعادة ضبط</button>' + (skip ? '<button type="button" class="pdmc-tg" data-act="skip">ما بعرف</button>' : '') + '</div>';

  function renderQ() {
    killViewers();
    const q = game.qs[game.i];
    if (game.kind === 'tap') {
      const f = featFor(q.m, q.pid);
      body().innerHTML = `${progHtml()}
        <div class="pdmc-q"><p>جزيء <b>${nm(q.m)}</b></p><h2>اضغط على: <mark>${esc(f.l)}</mark></h2><p>لفّ الجزيء إذا كان الجزء مخفي ورا ذرات ثانية.</p></div>
        <div class="pdmc-stage sm" id="pdmcStage"><div class="pdmc-hint">اسحب للتدوير · اضغط على الذرة المطلوبة</div></div>
        ${roundBar(true)}
        <div id="pdmcFb" aria-live="polite"></div>`;
      const V = createViewer($('#pdmcStage'), { noH: true, onPick: (i, v) => answerTap(i, v) });
      V.setMol(q.m); game.V = V; game.set = partAtoms(q.m, q.pid); game.answered = false;
      return;
    }
    const A = byId(q.a), B = byId(q.b);
    const order = game.kind === 'pro' ? q.o.map((_, i) => i) : shuffle(q.o.map((_, i) => i));
    game.order = order;
    body().innerHTML = `${progHtml()}
      <div class="pdmc-q"><h2>${esc(q.q)}</h2><p>لفّ الجزيئين وقارن بينهم. التدوير مربوط ببعض.</p></div>
      <div class="pdmc-pair">
        <div class="pdmc-stage sm" id="pdmcStageA"><span class="pdmc-tag" id="pdmcTagA">الجزيء «أ»</span><div class="pdmc-hint">اسحب للتدوير</div></div>
        <div class="pdmc-stage sm" id="pdmcStageB"><span class="pdmc-tag" id="pdmcTagB">الجزيء «ب»</span></div>
      </div>
      ${roundBar()}
      <div class="pdmc-opts ${game.kind === 'pro' ? 'two' : ''}" id="pdmcOpts">${order.map((oi) => `<button type="button" class="pdmc-opt" data-opt="${oi}">${esc(q.o[oi])}</button>`).join('')}</div>
      <div id="pdmcFb" aria-live="polite"></div>`;
    let VA, VB;
    const fit = (full) => Math.max(...[VA, VB].filter((v) => v && v.M).map((v) => (full ? v.M.R : v.M.Rh)));
    VA = createViewer($('#pdmcStageA'), { noH: true, fit, label: 'الجزيء أ', onMove: (v) => VB && VB.setRot(v.rot, v.zoom) });
    VB = createViewer($('#pdmcStageB'), { noH: true, fit, label: 'الجزيء ب', onMove: (v) => VA && VA.setRot(v.rot, v.zoom) });
    VA.setMol(A); VB.setMol(B); VA.draw(); game.VA = VA; game.VB = VB; game.answered = false;
  }

  function feedback(ok, head, textHtml, extra) {
    const last = game.i >= game.qs.length - 1;
    $('#pdmcFb').innerHTML = `<div class="pdmc-fb ${ok ? 'ok' : 'no'}"><h3>${head}</h3>${textHtml}${extra || ''}
      <div class="row"><button type="button" class="pdmc-btn main" data-act="next">${last ? 'شوف النتيجة' : 'السؤال التالي'}</button></div></div>`;
    const nb = $('[data-act=next]'); nb && nb.focus({ preventScroll: true });
    nb && nb.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  }
  function score(ok) {
    if (ok) { game.ok++; game.streak++; game.top = Math.max(game.top, game.streak); } else game.streak = 0;
    const prog = $('.pdmc-prog'); if (prog) prog.outerHTML = progHtml().replace(/width:[\d.]+%/, `width:${((game.i + 1) / game.qs.length) * 100}%`);
  }

  function answerTap(i, V) {
    if (game.answered || i < 0) return;
    const q = game.qs[game.i], f = featFor(q.m, q.pid), ok = game.set.has(i);
    game.answered = true;
    V.setSel(i, !ok); V.setHl(game.set);
    score(ok);
    feedback(ok, ok ? 'صح! 👏' : 'مش هيك',
      (ok ? '' : `<p>اللي ضغطت عليه: ${atomInfo(V.M, i)}.<br>الجزء المطلوب مضاء بالأصفر.</p>`) + `<p><b>${esc(f.l)}</b>: ${esc(f.t)}</p>`);
  }
  function skipTap() {
    if (!game || game.kind !== 'tap' || game.answered) return;
    const q = game.qs[game.i], f = featFor(q.m, q.pid);
    game.answered = true; game.V.setHl(game.set); score(false);
    feedback(false, 'ما بعرف', `<p>الجزء المطلوب مضاء بالأصفر.</p><p><b>${esc(f.l)}</b>: ${esc(f.t)}</p>`);
  }
  function answerPair(oi) {
    if (game.answered) return;
    const q = game.qs[game.i], ok = oi === q.c;
    game.answered = true;
    root.querySelectorAll('.pdmc-opt').forEach((b) => { const k = +b.dataset.opt; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === oi) b.classList.add('no'); });
    const A = byId(q.a), B = byId(q.b), h = q.hl || {};
    $('#pdmcTagA').innerHTML = `«أ» ${nm(A)}`; $('#pdmcTagB').innerHTML = `«ب» ${nm(B)}`;
    if (h.a) game.VA.setHl(partAtoms(A, h.a)); if (h.b) game.VB.setHl(partAtoms(B, h.b));
    score(ok);
    feedback(ok, ok ? 'صح! 👏' : 'مش هيك', `<p>${esc(q.why)}</p>${h.a || h.b ? '<p>الجزء المهم مضاء بالأصفر.</p>' : ''}`);
  }

  function next() {
    if (!game || !game.answered) return;
    game.i++;
    if (game.i >= game.qs.length) return renderEnd();
    renderQ();
    root.scrollTop = 0;
  }
  function renderEnd() {
    killViewers();
    const g = game, total = g.qs.length, pct = g.ok / total;
    const fresh = saveBest(g.kind, g.ok), best = getBest()[g.kind] || g.ok;
    const msg = pct === 1 ? 'ممتاز! كلها صح 🏆' : pct >= 0.7 ? 'حلو كتير، شوي كمان وبتكمّلها' : pct >= 0.4 ? 'مش بطّال. جرّب جولة ثانية وبتتحسّن' : 'عادي، التركيب بده تكرار. جرّب الاستكشاف وبعدين ارجع';
    body().innerHTML = `<div class="pdmc-end"><div class="big"><bdi dir="ltr">${g.ok} / ${total}</bdi></div><p>${msg}</p>
      <p class="pdmc-lead">أفضل نتيجة: ${best} من ${total}${fresh && g.ok ? ' (نتيجة جديدة!)' : ''} · أطول سلسلة صح: <bdi dir="ltr">${g.top}</bdi></p>
      <div class="row"><button type="button" class="pdmc-btn main" data-act="again">جولة جديدة</button><button type="button" class="pdmc-btn" data-act="explore">رجوع للاستكشاف</button></div></div>`;
    root.scrollTop = 0;
  }

  /* ---------- section 1: الشرائح (chapter notes) ---------- */
  const md = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b><bdi>$1</bdi></b>');   // bdi: an English term at the start of a line keeps the line right-to-left
  // 2026-12-04: notes sections in the shared block format (notes-blocks.js) — idea line + fixed blocks; old {pts} sections still draw as lists
  const slStr = (a) => (!a || !a.length ? '' : a.length === 1 || a[0] === a[a.length - 1] ? String(a[0]) : `${a[0]}–${a[a.length - 1]}`);
  if (window.pdNotes) window.pdNotes.mountCss();
  const slTxt = (a) => (a.length === 1 || a[0] === a[1] ? `شريحة ${a[0]}` : `شرائح ${a[0]}–${a[a.length - 1]}`);
  const pastOf = (ch) => PAST.filter((q) => !ch || q.ch === ch);
  function goBox(go) {   // links to the chapters of the other subject (organic 1 / organic 2 ↔ medicinal chemistry), one box per subject
    if (window.pdChemNoMed) go = (go || []).filter((g) => g.s.slice(0, 3) !== 'med');   // الكيمياء الطبية not published yet (App.jsx SHOW_MED)
    if (window.pdChemNoOrg3) go = (go || []).filter((g) => g.s !== 'org3');   // 2026-12-07: التسمية not published yet (App.jsx SHOW_ORG3)
    if (!go || !go.length || !window.pdChemGo) return '';
    const subs = [...new Set(go.map((g) => g.s))];
    const head = (s) => (s.slice(0, 3) === 'med' ? 'شوف تطبيقها بالكيمياء الطبية ' + (s === 'med2' ? '(2)' : '(1)') : s === 'org3' ? 'تدرّب على تسميتها' : 'ارجع لشرحها بالعضوية ' + (s === 'org2' ? '(2)' : '(1)'));
    return subs.map((s) => `<section class="pdmc-sec pdmc-go"><h3>${head(s)}</h3><div class="pdmc-chips">${go.filter((g) => g.s === s).map((g) => `<button type="button" class="pdmc-chip" data-go="${esc(g.s)}:${esc(g.ch)}">${esc(g.l)} ←</button>`).join('')}</div><p class="pdmc-sl">بيفتح فصل الكيمياء ${esc(OTHER_NAME[s] || s)}</p></section>`).join('');
  }
  function renderNotes() {
    if (NOTES.length === 1) noteCh = NOTES[0].id;   // one rules card (تسمية IUPAC): no list of chapters
    const C = NOTES.find((c) => c.id === noteCh);
    if (!C) {
      body().innerHTML = `<p class="pdmc-lead">${TX.notesLead || 'ملخص لكل فصل من شرائح المادة، بنفس الترتيب. رقم الشريحة جنب كل قسم عشان ترجع للأصل.'}</p>
        <div class="pdmc-chs">${NOTES.map((c, i) => `<button type="button" class="pdmc-ch" data-ch="${esc(c.id)}"><small>الفصل ${i + 1}</small><b>${esc(c.t)}</b><small dir="ltr">${esc(c.en)}</small>
          <span class="meta">${c.sl ? `<span>${slTxt(c.sl)}</span>` : ''}${c.mols.filter(byId).length ? `<span>${c.mols.filter(byId).length} جزيء 3D</span>` : ''}${pastOf(c.id).length ? `<span>${pastOf(c.id).length} ${TX.qWord || 'سؤال سابق'}</span>` : ''}</span></button>`).join('')}</div>`;
      return;
    }
    const i = NOTES.indexOf(C), prev = NOTES[i - 1], nxt = NOTES[i + 1];
    const mols = C.mols.map(byId).filter(Boolean), nq = pastOf(C.id).length;
    body().innerHTML = `${NOTES.length > 1 ? '<div class="pdmc-row"><button type="button" class="pdmc-tg" data-act="chs">كل الفصول</button></div>' : ''}
      <div class="pdmc-note"><h2>${esc(C.t)}<small dir="ltr">${esc(C.en)}${C.sl ? ` · slides ${C.sl[0]}–${C.sl[1]}` : ''}</small></h2></div>
      ${C.secs.map((x, k) => (x.blocks && window.pdNotes
        ? window.pdNotes.section({ h: x.h, en: x.en || '', sl: slStr(x.sl), idea: x.idea, blocks: x.blocks, scene: x.scene }, { n: k + 1, id: `pdmcSec${k + 1}` })
        : `<section class="pdmc-sec"><h3>${esc(x.h)} <small>${slTxt(x.sl)}</small></h3><ul>${x.pts.map((p) => `<li>${md(p)}</li>`).join('')}</ul></section>`)).join('')}
      ${goBox(C.go)}
      ${T && T.mechsFor ? T.mechsFor(C.id) : ''}
      ${mols.length ? `<section class="pdmc-sec"><h3>شوفهم بالـ 3D</h3><div class="pdmc-chips">${mols.map((m) => `<button type="button" class="pdmc-chip" data-go3d="${esc(m.id)}">${nm(m)}</button>`).join('')}</div></section>` : ''}
      <div class="pdmc-row">${nq && SECS.some(([k]) => k === 'past') ? `<button type="button" class="pdmc-btn main" data-pstart="${esc(C.id)}">حلّ أسئلة هالفصل (${nq})</button>` : ''}
        ${nxt ? `<button type="button" class="pdmc-btn" data-ch="${esc(nxt.id)}">الفصل التالي: ${esc(nxt.t)}</button>` : ''}
        ${prev ? `<button type="button" class="pdmc-tg" data-ch="${esc(prev.id)}">السابق</button>` : ''}</div>`;
  }

  /* ---------- section 3: أسئلة سابقة ---------- */
  const okSet = (q) => (Array.isArray(q.c) ? q.c : [q.c]);
  function renderPast() {
    if (pq && !pq.done) return pq.answered ? nextPast() : renderPQ();   // back from the notes after answering: go on
    const best = getBest().past;
    const chs = NOTES.map((c) => [c.id, c.t]).concat(C.extraCh).filter(([id]) => pastOf(id).length);
    body().innerHTML = `<p class="pdmc-lead">${TX.pastLead ? TX.pastLead(PAST.length) : `${PAST.length} سؤال من امتحانات وبنوك أسئلة سابقة، بعد حذف المكرر. ما كان معهم مفتاح، فحلّينا الأسئلة من الشرائح، وكل جواب معه رقم الشريحة${C.extraCh.length ? ' (والأسئلة العامة اللي مش بالشرائح تحت «' + C.extraCh[0][1] + '»)' : ''}. الأسئلة اللي جوابها مش بالشرائح أو اللي فيها مشكلة عليها علامة «بحاجة تأكيد».`}</p>
      <div class="pdmc-fams" role="group" aria-label="الفصل"><button type="button" data-pch="" aria-pressed="${!pastCh}">الكل (${PAST.length})</button>${chs.map(([id, t]) => `<button type="button" data-pch="${esc(id)}" aria-pressed="${pastCh === id}">${esc(t)} (${pastOf(id).length})</button>`).join('')}</div>
      <div class="pdmc-row"><button type="button" class="pdmc-btn main" data-pstart="${esc(pastCh)}" data-order="1">ابدأ بترتيب الامتحان</button><button type="button" class="pdmc-btn" data-pstart="${esc(pastCh)}">ابدأ عشوائي</button></div>
      ${best ? `<p class="pdmc-lead">أفضل نتيجة بكل الأسئلة: ${best} من ${PAST.length}</p>` : ''}`;
  }
  function startPast(ch, ordered) {
    pastCh = ch || '';
    const qs = pastOf(pastCh);
    pq = { ch: pastCh, qs: ordered ? qs : shuffle(qs), i: 0, ok: 0, streak: 0, top: 0, wrong: [], answered: false, done: false };
    sec = 'past'; renderBody();
  }
  function renderPQ() {
    killViewers();
    const q = pq.qs[pq.i];
    const prog = `<div class="pdmc-prog"><span>سؤال ${pq.i + 1} من ${pq.qs.length}</span><div class="trk"><i style="width:${(pq.i / pq.qs.length) * 100}%"></i></div><span>✓ <bdi dir="ltr">${pq.ok}</bdi></span><span>🔥 <bdi dir="ltr">${pq.streak}</bdi></span></div>`;
    const m = q.mol && byId(q.mol);
    body().innerHTML = `${prog}
      <div class="pdmc-q"><p>سؤال ${q.n} · ${esc(srcName(q))}${q.o.length === 2 ? ' · صح أو غلط' : ''}</p><div class="pdmc-qen">${esc(q.q)}</div></div>
      ${q.pic ? `<figure class="pdmc-pic"><img src="${esc(q.pic)}" alt="الرسمة من الامتحان" loading="lazy" decoding="async"><small>الرسمة من الامتحان</small></figure>` : ''}
      ${m && m.g ? `<figure class="pdmc-2d" role="img" aria-label="التركيب">${svg2d(prep(m), null)}<small>${q.img ? 'الرسمة بالامتحان' : q.hide ? 'سمّي هالمركّب' : nm(m)}</small></figure>`
        : m ? `<div class="pdmc-stage sm" id="pdmcStage"><span class="pdmc-tag">${q.img ? 'الرسمة بالامتحان (لفّها)' : nm(m) + ' بالـ 3D'}</span></div>` : ''}
      <div class="pdmc-opts en ${q.o.length === 2 ? 'two' : ''}" id="pdmcOpts">${q.o.map((o, k) => `<button type="button" class="pdmc-opt" data-popt="${k}">${q.o.length > 2 ? String.fromCharCode(97 + k) + '. ' : ''}${esc(o)}</button>`).join('')}</div>
      <div id="pdmcFb" aria-live="polite"></div>`;
    if (m && !m.g) { const V = createViewer($('#pdmcStage'), { noH: true, label: 'الرسمة بالامتحان' }); V.setMol(m); }   // exam questions show the 2D drawing, like the paper; 3D only when there is no drawing
    pq.answered = false;
  }
  function answerPast(k) {
    if (!pq || pq.answered) return;
    const q = pq.qs[pq.i], good = okSet(q), ok = good.includes(k);
    pq.answered = true;
    root.querySelectorAll('.pdmc-opt').forEach((b) => { const j = +b.dataset.popt; b.disabled = true; if (good.includes(j)) b.classList.add('ok'); else if (j === k) b.classList.add('no'); });
    if (ok) { pq.ok++; pq.streak++; pq.top = Math.max(pq.top, pq.streak); } else { pq.streak = 0; pq.wrong.push(q); }
    if (T) T.mark(q, ok);   // a wrong answer goes to «أخطائي» (spaced review)
    const last = pq.i >= pq.qs.length - 1;
    const C = NOTES.find((c) => c.id === q.ch);
    $('#pdmcFb').innerHTML = `<div class="pdmc-fb ${ok ? 'ok' : 'no'}"><h3>${ok ? 'صح! 👏' : 'مش هيك'}</h3><p>${esc(q.why)}</p>
      ${q.chk ? `<div class="pdmc-chk"><b>بحاجة تأكيد:</b> ${esc(q.chk)}</div>` : ''}
      <p class="pdmc-sl">${q.sl.length ? 'من الشرائح: ' + q.sl.map((x) => `<bdi dir="ltr">${x}</bdi>`).join('، ') : TX.slNone || 'هالسؤال مش بالشرائح، والجواب من أساسيات المادة.'}</p>
      <div class="row"><button type="button" class="pdmc-btn main" data-act="pnext">${last ? 'شوف النتيجة' : 'السؤال التالي'}</button>${C ? `<button type="button" class="pdmc-btn" data-ch="${esc(C.id)}">افتح ملخص الفصل</button>` : ''}</div></div>`;
    const nb = $('[data-act=pnext]'); nb && nb.focus({ preventScroll: true });
    nb && nb.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  }
  function nextPast() {
    if (!pq || !pq.answered) return;
    pq.i++;
    if (pq.i < pq.qs.length) { renderPQ(); root.scrollTop = 0; return; }
    pq.done = true;
    const total = pq.qs.length, pct = pq.ok / total;
    const fresh = !pq.ch && saveBest('past', pq.ok);
    const msg = pct === 1 ? 'ممتاز! كلها صح 🏆' : pct >= 0.7 ? 'حلو كتير، راجع الغلطات وبتكمّلها' : pct >= 0.4 ? 'مش بطّال. راجع الملخص وجرّب كمان مرة' : 'اقرأ ملخص الشرائح أول، وبعدين ارجع للأسئلة';
    body().innerHTML = `<div class="pdmc-end"><div class="big"><bdi dir="ltr">${pq.ok} / ${total}</bdi></div><p>${msg}</p>
      ${fresh && pq.ok ? '<p class="pdmc-lead">نتيجة جديدة لكل الأسئلة!</p>' : ''}
      ${pq.wrong.length ? `<p class="pdmc-lead">الأسئلة اللي غلطت فيها:</p><div class="pdmc-wrong">${pq.wrong.map((q) => `<span title="${esc(srcName(q))}">${q.n} · ${esc(srcName(q))}</span>`).join('')}</div>` : ''}
      <div class="row"><button type="button" class="pdmc-btn main" data-pstart="${esc(pq.ch)}">جولة جديدة</button><button type="button" class="pdmc-btn" data-act="pmenu">رجوع</button></div></div>`;
    root.scrollTop = 0;
  }

  /* ---------- section 4: تدريب (chem-train.js: mistakes review, exam, R/S, bridge questions, …) ---------- */
  /* 2026-12-07: extra sections of a subject (تسمية IUPAC: المجموعات الوظيفية, الحركات, and the naming steps in الورشة) */
  const showHl = (hl, opt) => { if (!ex || !ex.V.M) return; activePart = ''; ex.V.setHl(hl); const d2 = $('#pdmc2d'); if (d2) d2.innerHTML = svg2d(ex.V.M, hl, null, opt || null); root.querySelectorAll('[data-part]').forEach((b) => b.setAttribute('aria-pressed', 'false')); };
  const EXT = C.ext && window.pdChemExtra ? window.pdChemExtra({ SID, C, G, MOLS, esc, byId, prep, svg2d, shuffle, partAtoms, root, body, reduced, showHl, curMol: () => (ex && ex.V.M ? ex.V.M.m : null), to3d: (id) => setMode('explore', id), toSec: (k) => setSec(k) }) : null;
  const T = window.pdChemTrain ? window.pdChemTrain({
    SID, C, G, MOLS, NOTES, PAST, esc, md, byId, prep, svg2d, shuffle, srcName, okSet, slTxt, goBox, reduced, createViewer, killViewers,
    root, body, isOpen: () => isOpen, rerender: () => renderBody(), toNotes: (ch) => { noteCh = ch; setSec('notes'); }, toTrain: () => setSec('train'), to3d: (id) => setMode('explore', id)
  }) : null;

  /* ---------- events ---------- */
  root.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    const d = t.dataset;
    if (T && T.click(t, d)) return undefined;
    if (EXT && EXT.click(t, d)) return undefined;
    if (d.sec) { if (d.sec === 'notes') noteCh = ''; if (d.sec === 'past' && pq && pq.done) pq = null; return setSec(d.sec); }
    if (d.ch) { noteCh = d.ch; return setSec('notes'); }
    if (d.go3d) return setMode('explore', d.go3d);
    if (d.go) { const [gs, gch] = d.go.split(':'); try { window.pdChemGo && window.pdChemGo(gs, gch); } catch (err) { /* host hook */ } return undefined; }
    if (d.pstart !== undefined) return startPast(d.pstart, !!d.order);
    if (d.pch !== undefined) { pastCh = d.pch; return renderPast(); }
    if (d.popt !== undefined) return answerPast(+d.popt);
    if (d.mode) return setMode(d.mode);
    if (d.fam !== undefined && t.hasAttribute('data-fam')) { fam = d.fam; paintPick(); const first = MOLS.find((m) => m.fam === fam); if (first && ex) setMol(first.id); return; }
    if (d.mol) return setMol(d.mol);
    if (d.part) { activePart = activePart === d.part ? '' : d.part; return paintPart(); }
    if (d.opt !== undefined) return answerPair(+d.opt);
    if (d.style) {
      P.style = d.style;
      root.querySelectorAll('[data-style]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.style === P.style)));
      return redrawAll();
    }
    const a = d.act;
    if (a === 'close') return close();
    if (a === 'chs') { noteCh = ''; return setSec('notes'); }
    if (a === 'hub') { pq = null; return setSec(''); }
    if (a === 'pnext') return nextPast();
    if (a === 'pmenu') { pq = null; return setSec('past'); }
    if (a === 'next') return next();
    if (a === 'again') return startRound(game.kind);
    if (a === 'explore') return setMode('explore');
    if (a === 'skip') return skipTap();
    if (a === 'h') { P.showH = !P.showH; t.setAttribute('aria-pressed', String(P.showH)); viewers.forEach((v) => { if (v.sel >= 0 && !P.showH && v.M.isH[v.sel]) v.sel = -1; }); paintAtom(); redrawAll(); }
    else if (a === 'auto') { P.auto = !P.auto; root.querySelectorAll('[data-act=auto]').forEach((b) => b.setAttribute('aria-pressed', String(P.auto))); redrawAll(); }
    else if (a === 'reset') { viewers.forEach((v) => v.reset()); paintAtom(); }
    return undefined;
  });
  /* one level up (2026-12-07): Escape and the phone's back button. An exercise → its list, a chapter → the chapters, a round of
     the 3D section → الورشة, a section → the sections page; false = already on the sections page, so close */
  function up() {
    if (!sec) return false;
    if (sec === 'train' && T && T.up && T.up()) return true;
    if (sec === 'notes' && noteCh && NOTES.length > 1) { noteCh = ''; renderNotes(); root.scrollTop = 0; return true; }
    if (sec === 'past' && pq) { pq = null; setSec('past'); return true; }
    if (sec === '3d' && mode !== 'explore') { setMode('explore'); return true; }
    pq = null; setSec(''); return true;
  }
  document.addEventListener('keydown', (e) => { if (isOpen && e.key === 'Escape' && !up()) close(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) viewers.forEach((v) => v.kick()); });

  /* ---------- open / close ---------- */
  function open(opts) {
    opts = opts || {};
    if (isOpen) { if (opts.mol) setMode('explore', opts.mol); else if (opts.ch && FAMS.some(([k]) => k === opts.ch) && !NOTES.some((c) => c.id === opts.ch)) setMode('explore', (MOLS.find((m) => m.fam === opts.ch) || {}).id); else if (opts.ch) { noteCh = opts.ch; setSec('notes'); } else if (opts.sec) setSec(opts.sec); return; }
    isOpen = true; clearTimeout(closeT);
    lastFocus = document.activeElement;
    P.auto = !reduced(); mode = 'explore'; game = null; activePart = ''; pq = null;
    noteCh = NOTES.some((c) => c.id === opts.ch) ? opts.ch : '';
    if (!noteCh && opts.ch && !opts.mol && FAMS.some(([k]) => k === opts.ch)) opts.mol = (MOLS.find((m) => m.fam === opts.ch) || {}).id;   // a family (links from العضوية 1 و2): الورشة on it
    sec = opts.mol && MOLS.length ? '3d' : noteCh ? 'notes' : SECS.some(([k]) => k === opts.sec) && (opts.sec !== '3d' || MOLS.length) && (opts.sec !== 'train' || (T && T.has())) ? opts.sec : '';   // '' = the four sections
    wantMol = opts.mol || ''; fam = '';
    root.hidden = false; document.body.classList.add('pdmc-lock'); window.pdPause = true;
    render();
    requestAnimationFrame(() => root.classList.add('show'));
    if (location.hash !== C.hash) history.pushState(null, '', C.hash);
  }
  function close() {
    if (!isOpen) return;
    isOpen = false; root.classList.remove('show');
    killViewers(); ex = null; game = null; pq = null;
    closeT = setTimeout(() => { root.hidden = true; root.innerHTML = ''; }, 320);
    document.body.classList.remove('pdmc-lock'); window.pdPause = false;
    if (location.hash === C.hash) history.replaceState(null, '', location.pathname + location.search);
    lastFocus && lastFocus.focus && lastFocus.focus();
    try { window[C.hook] && window[C.hook](); } catch (e) { /* host page hook */ }
  }
  addEventListener('popstate', () => {   // the phone's back button (2026-12-07): one level up, close only from the sections page
    if (location.hash === C.hash || !isOpen) return;
    if (up()) history.pushState(null, '', C.hash); else close();
  });
  const api = { open, close, isOpen: () => isOpen };
  window[C.api] = api;
  return api;
  }
})();
