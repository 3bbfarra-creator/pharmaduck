/* PharmaDuck — الكيمياء الدوائية (Medicinal & Pharmaceutical Chemistry) — window.pdMed (2026-12-01)
   A 3D molecule viewer drawn on a plain <canvas> (no three.js, no CDN: ~40 atoms per drug, so it stays smooth on weak phones
   and works offline). Drag = rotate, pinch / wheel = zoom, tap an atom = what it is and what it is bonded to.
   Styles: كرات وعصي (ball & stick) · عصي (sticks) · حجم الذرات (space-filling, van der Waals radii).
   Data: medchem-data.js (window.PD_MED_MOLS), made by scripts/pack-molecules.py from PubChem 3D conformer SDF files.
   pdMed.open({ mol: 'fluoxetine' }), pdMed.close(); host hook window.pdMedOnClose.
   Saves nothing in localStorage (account sync packs every key, so a viewer with no progress adds none). */
(() => {
  if (window.pdMed) return;
  const MOLS = window.PD_MED_MOLS || [];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* element: [colour, van der Waals radius in Å, Arabic name] */
  const EL = {
    H: ['#f1f5f3', 1.2, 'هيدروجين'], C: ['#8fa39a', 1.7, 'كربون'], N: ['#5b8cff', 1.55, 'نيتروجين'], O: ['#ff5d5d', 1.52, 'أكسجين'],
    F: ['#9be8a8', 1.47, 'فلورين'], P: ['#ff9f40', 1.8, 'فوسفور'], S: ['#f2d04a', 1.8, 'كبريت'], Cl: ['#2fcf5f', 1.75, 'كلور'],
    Br: ['#c4513a', 1.85, 'بروم'], I: ['#9a62dd', 1.98, 'يود']
  };
  const elOf = (s) => EL[s] || ['#cccccc', 1.7, s];
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixc = (c, t, k) => [Math.round(c[0] + (t[0] - c[0]) * k), Math.round(c[1] + (t[1] - c[1]) * k), Math.round(c[2] + (t[2] - c[2]) * k)];
  const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
  const BG = [6, 17, 12];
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

  const STYLES = [['ball', 'كرات وعصي'], ['stick', 'عصي'], ['space', 'حجم الذرات']];
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('pd-lowpower');

  /* ---------- state ---------- */
  let M = null;                       // the molecule on screen (prepared)
  let rot = START, zoom = 1, style = 'ball', showH = false, auto = true, sel = -1;
  let canvas = null, ctx = null, W = 0, H = 0, dpr = 1, ro = null;
  let raf = 0, last = 0, lastTouch = 0, hinted = true;
  let isOpen = false, closeT = 0, lastFocus = null;
  const ptrs = new Map();
  let tap = null, pinch0 = 0;

  function prep(m) {
    const sym = m.el.split(' ');
    const n = sym.length;
    const nbr = Array.from({ length: n }, () => []);
    const bonds = [];
    for (let i = 0; i < m.b.length; i += 3) { const a = m.b[i], b = m.b[i + 1]; bonds.push([a, b, m.b[i + 2]]); nbr[a].push(b); nbr[b].push(a); }
    const counts = {};
    sym.forEach((s) => { counts[s] = (counts[s] || 0) + 1; });
    let rh = 0;   // farthest non-hydrogen atom: the frame fits what is visible while the hydrogens are hidden
    for (let i = 0; i < n; i++) if (sym[i] !== 'H') rh = Math.max(rh, Math.hypot(m.xyz[i * 3], m.xyz[i * 3 + 1], m.xyz[i * 3 + 2]));
    return { m, sym, n, bonds, nbr, counts, R: m.r || 6, Rh: rh || m.r || 6, D: 4.5 * ((m.r || 6) + 1.2), isH: sym.map((s) => s === 'H'),
      px: new Float32Array(n), py: new Float32Array(n), pz: new Float32Array(n), sx: new Float32Array(n), sy: new Float32Array(n), sr: new Float32Array(n), f: new Float32Array(n) };
  }

  /* ---------- drawing ---------- */
  function atomR(s) { return style === 'space' ? elOf(s)[1] : style === 'stick' ? 0.17 : Math.max(0.3, elOf(s)[1] * 0.3); }
  const bondW = () => (style === 'stick' ? 0.34 : 0.2);   // diameter in Å

  function size() {
    if (!canvas) return;
    const r = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(200, Math.round(r.width)); H = Math.max(200, Math.round(r.height));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  }

  function draw() {
    if (!ctx || !M) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const { n, sym, bonds, px, py, pz, sx, sy, sr, f, isH, R, D } = M;
    const base = (Math.min(W, H) * 0.5) / ((showH || style === 'space' ? R : M.Rh) + 1.2) * zoom;
    const r = rot, cx = W / 2, cy = H / 2;
    const vis = (i) => showH || !isH[i];
    for (let i = 0; i < n; i++) {
      const x = M.m.xyz[i * 3], y = M.m.xyz[i * 3 + 1], z = M.m.xyz[i * 3 + 2];
      px[i] = r[0] * x + r[1] * y + r[2] * z; py[i] = r[3] * x + r[4] * y + r[5] * z; pz[i] = r[6] * x + r[7] * y + r[8] * z;
      const k = D / (D - pz[i]); f[i] = k;
      sx[i] = cx + px[i] * base * k; sy[i] = cy - py[i] * base * k; sr[i] = atomR(sym[i]) * base * k;
    }
    const shade = (c, z) => { const t = Math.min(1, Math.max(0, (z + R) / (2 * R))); return mixc(c, BG, (1 - t) * 0.55); };
    const items = [];
    for (let i = 0; i < n; i++) if (vis(i)) items.push({ z: pz[i], a: i });
    if (style !== 'space') {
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
        const i = it.a, p = pal(sym[i]), rad = Math.max(2, sr[i]);
        const g = ctx.createRadialGradient(sx[i] - rad * 0.35, sy[i] - rad * 0.38, rad * 0.08, sx[i], sy[i], rad);
        g.addColorStop(0, rgb(shade(p.hi, pz[i]))); g.addColorStop(0.5, rgb(shade(p.c, pz[i]))); g.addColorStop(1, rgb(shade(p.lo, pz[i])));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx[i], sy[i], rad, 0, 6.2832); ctx.fill();
        continue;
      }
      const [, , order] = bonds[it.k];
      const a = it.from, b = it.to;
      const mx = (sx[a] + sx[b]) / 2, my = (sy[a] + sy[b]) / 2;
      const kf = (f[a] + f[b]) / 2, w = bw * base * kf;
      const dx = mx - sx[a], dy = my - sy[a], len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const offs = order === 1 ? [0] : order === 2 ? [-0.5, 0.5] : [-0.85, 0, 0.85];
      ctx.strokeStyle = rgb(shade(pal(sym[a]).c, it.z));
      ctx.lineWidth = Math.max(1.2, order === 1 ? w : w * (order === 2 ? 0.55 : 0.42));
      for (const o of offs) {
        const ox = nx * o * w, oy = ny * o * w;
        ctx.beginPath(); ctx.moveTo(sx[a] + ox, sy[a] + oy); ctx.lineTo(mx + ox, my + oy); ctx.stroke();
      }
    }
    if (sel >= 0 && vis(sel)) {
      const rad = Math.max(2, sr[sel]) + 5;
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#6ee7b7';
      ctx.beginPath(); ctx.arc(sx[sel], sy[sel], rad, 0, 6.2832); ctx.stroke();
      const label = sym[sel] + (sel + 1);
      ctx.font = '600 13px system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      const tw = ctx.measureText(label).width + 12, ly = sy[sel] - rad - 13;
      ctx.fillStyle = 'rgba(6,17,12,.88)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(sx[sel] - tw / 2, ly - 11, tw, 22, 11) : ctx.rect(sx[sel] - tw / 2, ly - 11, tw, 22); ctx.fill();
      ctx.fillStyle = '#e8f5ee'; ctx.fillText(label, sx[sel], ly);
    }
  }

  function frame(ts) {
    raf = 0;
    if (!isOpen || document.hidden || !canvas) return;
    const dt = Math.min(0.05, ((ts - last) / 1000) || 0); last = ts;
    const idle = !ptrs.size && ts - lastTouch > 1200;
    if (auto && idle) rot = ortho(mul(rotY(dt * 0.55), rot));
    draw();
    if (auto) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && isOpen) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  /* ---------- interaction ---------- */
  function turn(dx, dy) { rot = ortho(mul(mul(rotX(dy), rotY(dx)), rot)); }
  function setZoom(z) { zoom = Math.min(3.2, Math.max(0.45, z)); }
  function pick(clientX, clientY) {
    const rc = canvas.getBoundingClientRect(), x = clientX - rc.left, y = clientY - rc.top;
    let best = -1, bd = 1e9;
    for (let i = 0; i < M.n; i++) {
      if (!showH && M.isH[i]) continue;
      const d = Math.hypot(M.sx[i] - x, M.sy[i] - y), lim = Math.max(M.sr[i], 16);
      if (d <= lim && (d - M.pz[i] * 2 < bd)) { bd = d - M.pz[i] * 2; best = i; }
    }
    sel = best === sel ? -1 : best;
    paintAtom();
    draw();
  }
  function dist() { const p = [...ptrs.values()]; return p.length < 2 ? 0 : Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); }

  function bindCanvas() {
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
      else if (ptrs.size === 2) { const d = dist(); if (pinch0 > 0 && d > 0) setZoom(zoom * (d / pinch0)); pinch0 = d; }
      draw(); kick();
    });
    const up = (e) => {
      if (!ptrs.has(e.pointerId)) return;
      if (e.type === 'pointerup' && ptrs.size === 1 && tap && tap.moved < 8 && performance.now() - tap.t < 600) pick(e.clientX, e.clientY);
      ptrs.delete(e.pointerId); tap = null; pinch0 = dist(); lastTouch = performance.now(); kick();
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); hideHint(); setZoom(zoom * Math.exp(-e.deltaY * 0.0016)); draw(); }, { passive: false });
    canvas.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'ArrowLeft') turn(-0.12, 0); else if (k === 'ArrowRight') turn(0.12, 0); else if (k === 'ArrowUp') turn(0, -0.12); else if (k === 'ArrowDown') turn(0, 0.12);
      else if (k === '+' || k === '=') setZoom(zoom * 1.12); else if (k === '-') setZoom(zoom / 1.12); else return;
      e.preventDefault(); lastTouch = performance.now(); draw(); kick();
    });
  }
  function hideHint() { if (hinted) { hinted = false; const h = root.querySelector('.pdmc-hint'); h && h.classList.add('gone'); } }

  /* ---------- page ---------- */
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
  .pdmc-wrap{max-width:900px;margin:0 auto;padding:clamp(16px,3vw,30px) clamp(14px,3vw,28px) 80px;display:flex;flex-direction:column;gap:14px}
  .pdmc-lead{color:var(--pd-muted);font-size:15px;line-height:1.7}
  .pdmc-picker{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px}
  .pdmc-pill{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--pd-line-2);background:var(--pd-glass);color:inherit;font-size:14px;transition:background .2s,border-color .2s}
  .pdmc-pill[aria-pressed=true]{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C;font-weight:600;border-color:transparent}
  .pdmc-stage{position:relative;height:clamp(300px,56vh,540px);border-radius:26px;border:1px solid var(--pd-line);overflow:hidden;
    background:radial-gradient(circle at 50% 42%,rgba(52,211,153,.13),rgba(8,20,14,.92) 72%)}
  .pdmc-stage canvas{position:absolute;inset:0;display:block;touch-action:none;cursor:grab;outline:none}
  .pdmc-stage canvas:active{cursor:grabbing}
  .pdmc-stage canvas:focus-visible{box-shadow:inset 0 0 0 2px rgba(110,231,183,.7)}
  .pdmc-hint{position:absolute;inset-inline:0;bottom:12px;text-align:center;font-size:13px;color:var(--pd-muted);pointer-events:none;transition:opacity .5s}
  .pdmc-hint.gone{opacity:0}
  .pdmc-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .pdmc-seg{display:inline-flex;padding:3px;gap:2px;border-radius:999px;border:1px solid var(--pd-line-2);background:var(--pd-glass)}
  .pdmc-seg button{height:36px;padding:0 14px;border-radius:999px;color:inherit;font-size:13px;transition:background .2s}
  .pdmc-seg button[aria-pressed=true]{background:rgba(52,211,153,.22);color:#c9f7e2;font-weight:600}
  .pdmc-tg{height:42px;padding:0 14px;border-radius:999px;border:1px solid var(--pd-line-2);background:var(--pd-glass);color:inherit;font-size:13px;display:inline-flex;align-items:center;gap:6px}
  .pdmc-tg[aria-pressed=true]{border-color:rgba(52,211,153,.6);background:rgba(52,211,153,.16);color:#c9f7e2}
  .pdmc-info{padding:18px;border-radius:22px;border:1px solid var(--pd-line);background:var(--pd-glass);display:flex;flex-direction:column;gap:10px}
  .pdmc-info h2{font-size:22px;line-height:1.3}
  .pdmc-info h2 small{display:block;font-size:14px;font-weight:500;color:var(--pd-muted);margin-top:2px}
  .pdmc-cls{color:#c9f7e2;font-size:15px;line-height:1.6}
  .pdmc-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
  .pdmc-facts div{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid var(--pd-line)}
  .pdmc-facts small{display:block;color:var(--pd-faint);font-size:12px}
  .pdmc-facts b{font-size:16px}
  .pdmc-atom{min-height:46px;padding:10px 14px;border-radius:14px;background:rgba(52,211,153,.10);border:1px dashed rgba(52,211,153,.4);font-size:14px;line-height:1.7;color:#d6f5e6}
  .pdmc-legend{display:flex;flex-wrap:wrap;gap:8px}
  .pdmc-leg{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 12px;border-radius:999px;background:var(--pd-glass);border:1px solid var(--pd-line);font-size:13px}
  .pdmc-leg i{width:12px;height:12px;border-radius:50%;display:block}
  .pdmc-credit{color:var(--pd-faint);font-size:12px;line-height:1.6}
  @media (prefers-reduced-motion:reduce){.pdmc *{transition:none!important}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);

  const root = document.createElement('div');
  root.className = 'pdmc'; root.id = 'pdmed'; root.hidden = true; root.dir = 'rtl';
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'الكيمياء الدوائية');
  document.body.append(root);

  const X_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const FLASK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"/><path d="M6.453 15h11.094"/><path d="M8.5 2h7"/></svg>';
  const formulaHtml = (f) => `<bdi dir="ltr">${esc(f).replace(/(\d+)/g, '<sub>$1</sub>')}</bdi>`;

  function atomInfo() {
    if (sel < 0 || !M) return 'اضغط على أي ذرة لتعرف نوعها وبأي ذرات هي مرتبطة.';
    const s = M.sym[sel], nb = M.nbr[sel].map((j) => M.sym[j]).sort();
    const grp = {}; nb.forEach((x) => { grp[x] = (grp[x] || 0) + 1; });
    const txt = Object.keys(grp).map((x) => `${elOf(x)[2]} (<bdi dir="ltr">${esc(x)}</bdi>)${grp[x] > 1 ? ` ×${grp[x]}` : ''}`).join('، ');
    return `<b>${elOf(s)[2]}</b> (<bdi dir="ltr">${esc(s)}</bdi>) · ذرة رقم <bdi dir="ltr">${sel + 1}</bdi> · مرتبطة بـ ${txt || 'لا شيء'}`;
  }
  function paintAtom() { const e = root.querySelector('#pdmcAtom'); if (e) e.innerHTML = atomInfo(); }

  function paintMol() {
    const m = M.m;
    root.querySelectorAll('[data-mol]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mol === m.id)));
    root.querySelector('#pdmcInfo').innerHTML = `<h2>${esc(m.ar)}<small dir="ltr">${esc(m.en)}</small></h2>
      <p class="pdmc-cls" dir="auto">${esc(m.cls)}</p>
      <div class="pdmc-facts"><div><small>الصيغة الجزيئية</small><b>${formulaHtml(m.f)}</b></div>
        <div><small>الكتلة المولية</small><b dir="ltr">${m.mw} g/mol</b></div>
        <div><small>عدد الذرات</small><b dir="ltr">${M.n}</b></div></div>
      <div class="pdmc-atom" id="pdmcAtom" aria-live="polite">${atomInfo()}</div>`;
    root.querySelector('#pdmcLegend').innerHTML = Object.keys(M.counts).sort((a, b) => (a === 'C' ? -1 : b === 'C' ? 1 : a.localeCompare(b)))
      .map((s) => `<span class="pdmc-leg"><i style="background:${elOf(s)[0]}"></i>${elOf(s)[2]} <bdi dir="ltr">${esc(s)} × ${M.counts[s]}</bdi></span>`).join('');
    root.querySelector('#pdmcCredit').innerHTML = `البنية ثلاثية الأبعاد (conformer) من قاعدة PubChem، رقم المركب <bdi dir="ltr">CID ${m.cid}</bdi>. موضع الذرات تقريبي ومحسوب بالكمبيوتر، والشكل الحقيقي بيتغيّر في الجسم.`;
  }

  function setMol(id) {
    const m = MOLS.find((x) => x.id === id) || MOLS[0];
    if (!m) return;
    M = prep(m); sel = -1; rot = START; zoom = 1;
    paintMol(); draw(); kick();
  }

  function render(opts) {
    if (!MOLS.length) { root.innerHTML = `<header class="pdmc-top"><h1>${FLASK} الكيمياء الدوائية</h1><button type="button" class="pdmc-btn" data-act="close" aria-label="إغلاق">${X_ICON}</button></header><div class="pdmc-wrap"><p class="pdmc-lead">ما قدرنا نحمّل البيانات. جرّب تعمل تحديث للصفحة.</p></div>`; return; }
    hinted = true;
    root.innerHTML = `<header class="pdmc-top"><h1>${FLASK} الكيمياء الدوائية</h1><button type="button" class="pdmc-btn" data-act="close" aria-label="إغلاق">${X_ICON}</button></header>
    <div class="pdmc-wrap">
      <p class="pdmc-lead">شوف تركيب الدواء بالأبعاد الثلاثة: لفّه، كبّره، واضغط على أي ذرة.</p>
      <div class="pdmc-picker" role="group" aria-label="اختار الدواء">${MOLS.map((m) => `<button type="button" class="pdmc-pill" data-mol="${esc(m.id)}" aria-pressed="false">${esc(m.ar)}</button>`).join('')}</div>
      <div class="pdmc-stage"><canvas tabindex="0" role="img" aria-label="نموذج ثلاثي الأبعاد للجزيء. السهم للتدوير، زائد وناقص للتكبير."></canvas>
        <div class="pdmc-hint">اسحب للتدوير · اقرص للتكبير · اضغط على ذرة</div></div>
      <div class="pdmc-bar">
        <div class="pdmc-seg" role="group" aria-label="شكل العرض">${STYLES.map(([k, l]) => `<button type="button" data-style="${k}" aria-pressed="${k === style}">${l}</button>`).join('')}</div>
        <button type="button" class="pdmc-tg" data-act="h" aria-pressed="${showH}">الهيدروجين</button>
        <button type="button" class="pdmc-tg" data-act="auto" aria-pressed="${auto}">تدوير تلقائي</button>
        <button type="button" class="pdmc-tg" data-act="reset">إعادة ضبط</button>
      </div>
      <section class="pdmc-info" id="pdmcInfo"></section>
      <div class="pdmc-legend" id="pdmcLegend"></div>
      <p class="pdmc-credit" id="pdmcCredit"></p>
    </div>`;
    canvas = root.querySelector('canvas'); ctx = canvas.getContext('2d');
    bindCanvas(); size();
    if (ro) ro.disconnect();
    if ('ResizeObserver' in window) { ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(canvas.parentElement); }
    setMol(opts && opts.mol);
  }

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.mol) return setMol(t.dataset.mol);
    if (t.dataset.style) {
      style = t.dataset.style;
      root.querySelectorAll('[data-style]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.style === style)));
      draw(); return undefined;
    }
    const a = t.dataset.act;
    if (a === 'close') return close();
    if (a === 'h') { showH = !showH; if (!showH && sel >= 0 && M.isH[sel]) { sel = -1; paintAtom(); } t.setAttribute('aria-pressed', String(showH)); draw(); }
    else if (a === 'auto') { auto = !auto; t.setAttribute('aria-pressed', String(auto)); kick(); }
    else if (a === 'reset') { rot = START; zoom = 1; sel = -1; paintAtom(); draw(); kick(); }
    return undefined;
  });
  document.addEventListener('keydown', (e) => { if (isOpen && e.key === 'Escape') close(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

  /* ---------- open / close ---------- */
  function open(opts) {
    opts = opts || {};
    if (isOpen) { setMol(opts.mol); return; }
    isOpen = true; clearTimeout(closeT);
    lastFocus = document.activeElement;
    auto = !reduced();
    root.hidden = false; document.body.classList.add('pdmc-lock'); window.pdPause = true;
    render(opts);
    requestAnimationFrame(() => root.classList.add('show'));
    if (location.hash !== '#med') history.pushState(null, '', '#med');
  }
  function close() {
    if (!isOpen) return;
    isOpen = false; root.classList.remove('show');
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    ptrs.clear();
    closeT = setTimeout(() => { root.hidden = true; root.innerHTML = ''; canvas = ctx = null; if (ro) { ro.disconnect(); ro = null; } }, 320);
    document.body.classList.remove('pdmc-lock'); window.pdPause = false;
    if (location.hash === '#med') history.replaceState(null, '', location.pathname + location.search);
    lastFocus && lastFocus.focus && lastFocus.focus();
    try { window.pdMedOnClose && window.pdMedOnClose(); } catch (e) { /* host page hook */ }
  }
  window.pdMed = { open, close, isOpen: () => isOpen };
  addEventListener('popstate', () => { if (location.hash !== '#med') close(); });
})();
