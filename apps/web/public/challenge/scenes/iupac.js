/* مشاهد «التسمية IUPAC» (2026-12-07) — الكيمياء العضوية (3).
   كل مشهد جزيء مرسوم skeletal بالبكسل، والسلسلة الأم بتضوى، وأرقامها بتطلع فوق الذرات، والاسم بيتركّب بالشارة فوق:
     chain  أطول سلسلة مش دايماً المستقيمة بالرسمة: 3-methylpentane.
     num    من وين نرقّم: 2,2,4 مش 2,4,4 (2,2,4-trimethylpentane).
     abc    تعادل بالأرقام والأبجدية بتحسم: 3-ethyl-4-methylhexane.
     ene    السلسلة لازم تحتوي الرابطة المزدوجة (قاعدة الشرائح): 2-ethyl-1-butene.
     ez     E وZ بالعدد الذري على كل كربون لحاله: (E)-3-chloro-2-pentene.
     prio   الكيتون أعلى من الكحول، والكحول بيصير فرع: 4-hydroxy-2-pentanone.
   الأسماء نفسها بـ organic3-data.js وانفحصت بـ OPSIN (scripts/pack-iupac.py). الإحداثيات بالبكسل على لوح 192×132. */
(function () {
  const S = window.pdScenes; if (!S) return;
  const P = S.P, W = 192, H = 132;
  const COL = { C: '#94a3b8', O: '#ef4444', Cl: '#22c55e', H: '#e2e8f0' };
  const CHAIN = '#38bdf8', BAD = '#fb7185', SUB = '#f59e0b', GOOD = '#4ade80', HIGH = '#facc15';
  let CUR = null;   // the state being drawn (labels read their text from it)

  // a molecule: atoms [x, y, el, label], bonds [a, b, order]
  const MOL = {
    chain: { a: [[40, 58, 'C'], [62, 46, 'C'], [84, 58, 'C'], [106, 46, 'C'], [84, 82, 'C'], [106, 94, 'C']], b: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [2, 4, 1], [4, 5, 1]] },
    num: { a: [[36, 76, 'C'], [62, 62, 'C'], [88, 76, 'C'], [114, 62, 'C'], [140, 76, 'C'], [48, 40, 'C'], [76, 40, 'C'], [114, 38, 'C']], b: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [1, 5, 1], [1, 6, 1], [3, 7, 1]] },
    abc: { a: [[28, 64, 'C'], [52, 52, 'C'], [76, 64, 'C'], [100, 52, 'C'], [124, 64, 'C'], [148, 52, 'C'], [76, 88, 'C'], [100, 100, 'C'], [100, 28, 'C']], b: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [2, 6, 1], [6, 7, 1], [3, 8, 1]] },
    ene: { a: [[92, 30, 'C'], [92, 56, 'C'], [70, 70, 'C'], [48, 58, 'C'], [114, 70, 'C'], [136, 58, 'C']], b: [[0, 1, 2], [1, 2, 1], [2, 3, 1], [1, 4, 1], [4, 5, 1]] },
    ez: { a: [[62, 44, 'C'], [78, 66, 'C'], [110, 66, 'C'], [128, 44, 'C'], [150, 52, 'C'], [62, 88, 'H', 'H'], [128, 90, 'Cl', 'Cl']], b: [[0, 1, 1], [1, 2, 2], [2, 3, 1], [3, 4, 1], [1, 5, 1], [2, 6, 1]] },
    prio: { a: [[36, 78, 'C'], [62, 64, 'C'], [88, 78, 'C'], [114, 64, 'C'], [140, 78, 'C'], [62, 38, 'O', 'O'], [114, 38, 'O', 'OH']], b: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [1, 5, 2], [3, 6, 1]] }
  };
  const fresh = (key) => { const s = P.base({ key, m: MOL[key], paths: [], subs: [], high: [], loc: null, locT: 0, name: '', hint: null, axis: 0 }); CUR = s; return s; };
  const path = (s, atoms, c) => { s.paths.push({ atoms, c, t0: s.t }); };
  const locs = (s, order) => { s.loc = order; s.locT = s.t; };
  const hint = (s, at, ar, en, lx, ly) => { s.hint = { at, ar, en, lx, ly }; };

  function step(s) { CUR = s; }
  function paint(g, s) {
    P.stripes(g, 0, H, '#101a2b', '#14213a', 6);
    for (let x = 8; x < W; x += 16) for (let y = 8; y < H; y += 16) P.px(g, x, y, 1, 1, 'rgba(148,163,184,.12)');   // graph-paper dots
    const A = s.m.a;
    if (s.axis) { for (let x = 30; x < 168; x += 6) P.px(g, x, 66, 3, 1, `rgba(250,204,21,${0.55 * s.axis})`); }
    // coloured paths under the bonds, drawn bond by bond
    s.paths.forEach((p) => {
      const n = p.atoms.length - 1, k = Math.min(n, (s.t - p.t0) / 0.28);
      for (let i = 0; i < n; i += 1) {
        const f = Math.max(0, Math.min(1, k - i)); if (!f) break;
        const a = A[p.atoms[i]], b = A[p.atoms[i + 1]];
        P.line(g, a[0] - 2, a[1] - 2, P.lerp(a[0], b[0], f) - 2, P.lerp(a[1], b[1], f) - 2, p.c, 5);
      }
      p.atoms.forEach((i, j) => { if (j <= k) P.glow(g, A[i][0], A[i][1], 9, p.c === BAD ? '251,113,133' : p.c === GOOD ? '74,222,128' : '56,189,248', 0.35); });
    });
    s.subs.forEach((q) => q.atoms.forEach((i) => P.glow(g, A[i][0], A[i][1], 10, '245,158,11', 0.5)));
    s.high.forEach((i) => P.glow(g, A[i][0], A[i][1], 13, '250,204,21', 0.7 + 0.2 * Math.sin(s.t * 6)));
    // bonds
    s.m.b.forEach(([i, j, o]) => {
      const a = A[i], b = A[j];
      if (o === 1) { P.line(g, a[0], a[1], b[0], b[1], '#e2e8f0', 2); return; }
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * 2.5, ny = dx / l * 2.5;
      P.line(g, a[0] - nx, a[1] - ny, b[0] - nx, b[1] - ny, '#e2e8f0', 2);
      P.line(g, a[0] + nx, a[1] + ny, b[0] + nx, b[1] + ny, '#e2e8f0', 2);
    });
    // atoms: a small dot at a carbon (the corner of the skeletal drawing), a coloured ball with its letter for the others
    A.forEach(([x, y, el]) => {
      if (el === 'C') P.blob(g, x, y, 2, 2, COL.C, '#334155');
      else P.blob(g, x, y, el === 'H' ? 4 : 6, el === 'H' ? 4 : 6, COL[el], 'rgba(0,0,0,.55)', 'rgba(255,255,255,.7)');
    });
  }

  /* a locant sits 11 px from its atom, on the side away from the atom's bonds */
  function away(s, i) {
    const a = s.m.a[i]; let vx = 0, vy = 0;
    s.m.b.forEach(([p, q]) => { const o = p === i ? s.m.a[q] : q === i ? s.m.a[p] : null; if (o) { const dx = o[0] - a[0], dy = o[1] - a[1], l = Math.hypot(dx, dy) || 1; vx -= dx / l; vy -= dy / l; } });
    let l = Math.hypot(vx, vy); if (l < 0.3) { vx = -0.7; vy = -0.7; l = 1; }
    return [a[0] + vx / l * 11, a[1] + vy / l * 11 + 4];
  }
  /* labels: the element letters, the locants above the atoms and one hint with a line, all read from the state */
  const tags = {};
  for (let i = 0; i < 10; i += 1) {
    const t = { always: true, en: '', x: (s) => (s.m.a[i] && s.m.a[i][3] ? s.m.a[i][0] : -1), y: (s) => (s.m.a[i] ? s.m.a[i][1] + 1 : -1) };
    Object.defineProperty(t, 'ar', { get: () => (CUR && CUR.m.a[i] && CUR.m.a[i][3]) || '' });
    tags['a' + i] = t;
    const n = { always: true, en: '',
      x: (s) => { if (!s.loc) return -1; const k = s.loc.indexOf(i); return k >= 0 && k <= (s.t - s.locT) / 0.3 ? away(s, i)[0] : -1; },
      y: (s) => (s.m.a[i] ? away(s, i)[1] : -1) };
    Object.defineProperty(n, 'ar', { get: () => (CUR && CUR.loc && CUR.loc.indexOf(i) >= 0 ? String(CUR.loc.indexOf(i) + 1) : '') });
    tags['n' + i] = n;
  }
  const hintT = { always: true, x: (s) => (s.hint ? s.m.a[s.hint.at][0] : -1), y: (s) => (s.hint ? s.m.a[s.hint.at][1] : -1) };
  ['ar', 'en', 'lx', 'ly'].forEach((k) => Object.defineProperty(hintT, k, { get: () => (CUR && CUR.hint ? CUR.hint[k] : k === 'lx' || k === 'ly' ? 0 : '') }));
  tags.hint = hintT;

  const iso = (t) => t.replace(/\(?[A-Za-z0-9][A-Za-z0-9₀-₉,()\-.= ]*[A-Za-z0-9₀-₉)]|[A-Za-z0-9]/g, (m) => {
    let x = m; const n = (c) => x.split(c).length - 1;
    while (x.endsWith(')') && n(')') > n('(')) x = x.slice(0, -1);   // a bracket that closes Arabic text stays outside
    if (x.startsWith('(') && n('(') > n(')')) x = x.slice(1);
    const k = m.indexOf(x);
    return `${m.slice(0, k)}\u2068${x}\u2069${m.slice(k + x.length)}`;
  });
  const cap = (t, ar, en) => [t, 'cap', iso(ar), en];
  const did = (t, fn) => [t, 'do', fn];
  const scenes = {
    chain: { tab: ['أطول سلسلة', 'Longest chain'], end: 13, ev: [
      cap(0, 'شو أطول سلسلة؟ الرسمة ممكن تخدع.', 'Find the longest chain — the drawing can fool you.'),
      did(1.5, (s) => { path(s, [0, 1, 2, 3], BAD); hint(s, 3, 'المستقيمة: 4', 'Straight: 4 C', 150, 26); }),
      cap(4.5, 'بس إذا لفّينا مع الفرع لتحت…', 'But turn down along the branch…'),
      did(4.5, (s) => { s.paths = []; path(s, [0, 1, 2, 4, 5], CHAIN); hint(s, 5, 'المعوجّة: 5', 'Bent: 5 C', 150, 110); }),
      cap(8, 'الأطول 5 كربونات: pentane، والـ CH₃ الباقي فرع.', 'Longest = 5 C: pentane; the CH₃ left is a branch.'),
      did(8, (s) => { s.hint = null; s.subs = [{ atoms: [3] }]; locs(s, [0, 1, 2, 4, 5]); }),
      cap(10.5, 'الميثيل على 3 من الطرفين: 3-methylpentane.', 'The methyl is on C3 from either end.'),
      did(10.5, (s) => { s.name = '3-methylpentane'; })] },
    num: { tab: ['الترقيم', 'Numbering'], end: 14, ev: [
      cap(0, 'سلسلة 5 كربونات وعليها 3 ميثيل. من وين نرقّم؟', '5-C chain, three methyls. Which end is 1?'),
      did(0.4, (s) => { path(s, [0, 1, 2, 3, 4], CHAIN); s.subs = [{ atoms: [5, 6, 7] }]; }),
      cap(2.5, 'من اليمين: الميثيلات على 2 و4 و4.', 'From the right: 2, 4, 4.'),
      did(2.5, (s) => { locs(s, [4, 3, 2, 1, 0]); s.name = '2,4,4 ?'; }),
      cap(6, 'من اليسار: على 2 و2 و4.', 'From the left: 2, 2, 4.'),
      did(6, (s) => { locs(s, [0, 1, 2, 3, 4]); s.name = '2,2,4 ?'; }),
      cap(9, 'أول رقم بيختلف: 2 أصغر من 4، فمن اليسار.', 'First difference: 2 < 4 — number from the left.'),
      did(9, (s) => { s.name = '2,2,4 < 2,4,4'; s.high = [1]; }),
      cap(11.5, 'تلات ميثيل: tri، والاسم 2,2,4-trimethylpentane.', 'Three methyls: 2,2,4-trimethylpentane.'),
      did(11.5, (s) => { s.high = []; s.name = '2,2,4-trimethylpentane'; })] },
    abc: { tab: ['الأبجدية', 'Alphabet'], end: 14, ev: [
      cap(0, 'سلسلة 6 كربونات، عليها ethyl وmethyl.', '6-C chain with an ethyl and a methyl.'),
      did(0.4, (s) => { path(s, [0, 1, 2, 3, 4, 5], CHAIN); s.subs = [{ atoms: [6, 7] }, { atoms: [8] }]; }),
      cap(2.5, 'من اليسار: ethyl على 3 وmethyl على 4.', 'From the left: ethyl 3, methyl 4.'),
      did(2.5, (s) => { locs(s, [0, 1, 2, 3, 4, 5]); s.name = '3,4'; }),
      cap(5.5, 'من اليمين: methyl على 3 وethyl على 4. نفس الأرقام!', 'From the right: methyl 3, ethyl 4 — a tie!'),
      did(5.5, (s) => { locs(s, [5, 4, 3, 2, 1, 0]); s.name = '3,4 = 3,4'; }),
      cap(8.5, 'تعادل: الحرف الأول بالأبجدية بياخد الأصغر — e قبل m.', 'Tie: first in the alphabet gets the lower number.'),
      did(8.5, (s) => { locs(s, [0, 1, 2, 3, 4, 5]); s.high = [6]; hint(s, 7, 'ethyl: e', 'e before m', 150, 112); }),
      cap(11.5, 'وبالاسم كمان أبجدياً: 3-ethyl-4-methylhexane.', 'Written in alphabetical order too.'),
      did(11.5, (s) => { s.high = []; s.hint = null; s.name = '3-ethyl-4-methylhexane'; })] },
    ene: { tab: ['الألكين', 'Alkene'], end: 13.5, ev: [
      cap(0, 'أطول سلسلة هون 5 كربونات… بس الرابطة المزدوجة مش فيها.', 'The longest chain has 5 C — without the C=C.'),
      did(1, (s) => { path(s, [3, 2, 1, 4, 5], BAD); hint(s, 5, 'بدون الرابطة', 'No C=C', 160, 100); }),
      cap(4.5, 'بالشرائح: السلسلة لازم تحتوي الرابطة المزدوجة.', 'The parent chain must contain the C=C.'),
      did(4.5, (s) => { s.paths = []; path(s, [0, 1, 2, 3], GOOD); hint(s, 0, 'فيها C=C', 'Has C=C', 150, 20); }),
      cap(7.5, 'رقّم من طرف الرابطة، والإيثيل الباقي فرع.', 'Number from the C=C end; the ethyl is a branch.'),
      did(7.5, (s) => { s.hint = null; locs(s, [0, 1, 2, 3]); s.subs = [{ atoms: [4, 5] }]; }),
      cap(10.5, 'الإيثيل على 2 والرابطة على 1: 2-ethyl-1-butene.', 'Ethyl on C2, double bond at C1.'),
      did(10.5, (s) => { s.name = '2-ethyl-1-butene'; })] },
    ez: { tab: ['E أو Z', 'E or Z'], end: 13.5, ev: [
      cap(0, 'الرابطة المزدوجة ما بتلف. منقارن كل كربون لحاله.', 'No rotation about C=C. Compare each carbon on its own.'),
      did(0.5, (s) => { s.axis = 1; path(s, [1, 2], CHAIN); }),
      cap(2.5, 'على C2: الـ CH₃ أعلى من الـ H.', 'On C2: CH₃ beats H.'),
      did(2.5, (s) => { s.high = [0]; hint(s, 0, 'أولوية 1', 'Priority 1', 30, 20); }),
      cap(5.5, 'على C3: الـ Cl (عدده الذري 17) أعلى من الإيثيل (C = 6).', 'On C3: Cl (Z = 17) beats ethyl (C, Z = 6).'),
      did(5.5, (s) => { s.high = [0, 6]; hint(s, 6, 'أولوية 1', 'Priority 1', 166, 112); }),
      cap(8.5, 'العاليتين بجهتين من الرابطة: E. لو بنفس الجهة كانت Z.', 'Opposite sides → E; same side would be Z.'),
      did(8.5, (s) => { s.hint = null; s.name = 'E'; }),
      cap(11, 'والاسم: (E)-3-chloro-2-pentene.', 'Name: (E)-3-chloro-2-pentene.'),
      did(11, (s) => { s.high = []; locs(s, [0, 1, 2, 3, 4]); s.name = '(E)-3-chloro-2-pentene'; })] },
    prio: { tab: ['مين آخر الاسم؟', 'Which suffix?'], end: 14.5, ev: [
      cap(0, 'مجموعتين: كيتون C=O وكحول OH. وحدة بس بتاخد آخر الاسم.', 'A ketone and an alcohol: only one ends the name.'),
      did(0.4, (s) => { path(s, [0, 1, 2, 3, 4], CHAIN); }),
      cap(2.5, 'الكيتون أعلى أولوية من الكحول، فالاسم بيخلص بـ one.', 'The ketone outranks the alcohol: ending -one.'),
      did(2.5, (s) => { s.high = [5]; hint(s, 5, 'كيتون: one', 'Ketone: -one', 30, 16); }),
      cap(5.5, 'والـ OH بيصير فرع اسمه hydroxy.', 'The OH becomes the prefix hydroxy.'),
      did(5.5, (s) => { s.high = []; s.subs = [{ atoms: [6] }]; hint(s, 6, 'فرع: hydroxy', 'Prefix: hydroxy', 162, 16); }),
      cap(8.5, 'رقّم ليعطي الكربونيل أصغر رقم: 2 مش 4.', 'Number so the C=O gets the lowest locant: 2.'),
      did(8.5, (s) => { s.hint = null; locs(s, [0, 1, 2, 3, 4]); }),
      cap(11.5, 'والـ OH على 4: 4-hydroxy-2-pentanone.', 'OH on C4: 4-hydroxy-2-pentanone.'),
      did(11.5, (s) => { s.name = '4-hydroxy-2-pentanone'; })] }
  };
  S.def('iupac', {
    dive: 'flask', title: 'التسمية خطوة بخطوة', W, H, focus: false,
    order: ['chain', 'num', 'abc', 'ene', 'ez', 'prio'],
    groups: { alk: ['chain', 'num', 'abc'], unsat: ['ene', 'ez'] },
    scenes, tags, fresh, step, paint, badge: (s) => s.name
  });
})();
