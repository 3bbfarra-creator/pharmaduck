/* PharmaDuck — «تسمية IUPAC» (2026-12-07): the parts of the owner's «IUPAC MASTER» file that the chemistry engine (medchem.js)
   does not have. medchem.js calls window.pdChemExtra(X) once for a subject with ext: true and asks it for:
     steps(m)   «خطوات التسمية» under the molecule of الورشة: six steps (m.st, scripts/iupac_steps.py); a step lights its part
                on the 2D drawing and the 3D model (X.showHl), the numbering step shows the locants.
     lib        «المجموعات الوظيفية»: one card per group of the courses (PD_ORG3_TRAIN.fg): suffix, prefix, place in the priority
                table, a note, a common mistake and examples that open in الورشة. Filter by kind or search.
     anim       «الحركات»: the eight moving scenes of naming (scenes/iupac.js and scenes/rs.js), one player at a time.
   Nothing is saved. */
(() => {
  if (window.pdChemExtra) return;
  const CSS = `.pdix-steps{display:flex;flex-direction:column;gap:8px;padding:14px 16px;border-radius:20px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdix-steps h3{font-size:16px}
  .pdix-st{display:grid;grid-template-columns:30px 1fr;gap:10px;align-items:start;text-align:start;padding:10px 12px;border-radius:14px;border:1px solid transparent;background:transparent;color:inherit;cursor:pointer;line-height:1.75;font-size:14.5px}
  .pdix-st .n{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:700;background:rgba(255,255,255,.07);color:var(--pd-muted)}
  .pdix-st b{display:block;font-size:14px}
  .pdix-st p{color:var(--pd-muted);margin:2px 0 0}
  .pdix-st[aria-pressed=true]{border-color:rgba(250,204,21,.55);background:rgba(250,204,21,.07)}
  .pdix-st[aria-pressed=true] .n{background:#facc15;color:#1c1500}
  .pdix-st[aria-pressed=true] p{color:inherit}
  .pdix-nav{display:flex;gap:8px;flex-wrap:wrap}
  .pdix-tools{display:flex;flex-direction:column;gap:10px;margin-bottom:14px}
  .pdix-search{height:46px;border-radius:14px;border:1px solid var(--pd-line-2);background:var(--pd-glass);color:inherit;padding:0 14px;font-size:15px}
  .pdix-call{padding:12px 14px;border-radius:16px;border:1px solid rgba(250,204,21,.4);background:rgba(250,204,21,.07);font-size:14px;line-height:1.75}
  .pdix-lib{display:grid;gap:12px}
  @media (min-width:760px){.pdix-lib{grid-template-columns:1fr 1fr}}
  .pdix-fg{display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:20px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdix-fg header{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
  .pdix-fg h3{font-size:17px}
  .pdix-fg h3 small{display:block;font-size:13px;font-weight:500;color:var(--pd-muted);direction:ltr;text-align:right}
  .pdix-gen{direction:ltr;font-weight:700;padding:4px 10px;border-radius:10px;border:1px solid rgba(250,204,21,.45);color:#facc15;white-space:nowrap}
  html.pd-light .pdix-gen{color:#b45309}
  .pdix-row{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;font-size:14px;align-items:baseline}
  .pdix-row span{color:var(--pd-muted)}
  .pdix-row bdi{font-weight:700}
  .pdix-rank{font-size:12px;padding:3px 10px;border-radius:999px;background:rgba(52,211,153,.12);color:var(--pd-accent);white-space:nowrap}
  .pdix-fg .pdmc-2d svg{max-height:140px}
  .pdix-bad{padding:10px 12px;border-radius:14px;background:rgba(251,113,133,.09);border:1px solid rgba(251,113,133,.35);font-size:14px;line-height:1.7}
  .pdix-anim{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:12px}
  .pdix-anim button{text-align:start;padding:12px;border-radius:16px;border:1px solid var(--pd-line);background:var(--pd-glass);color:inherit;line-height:1.5}
  .pdix-anim button small{display:block;color:var(--pd-muted);font-size:12px;direction:ltr;text-align:right}
  .pdix-anim button[aria-pressed=true]{border-color:var(--pd-accent);background:var(--pd-glass-2)}
  .pdix-stage{min-height:120px}`;
  let cssDone = false;
  const STEP = ['الصيغة', 'المجموعة الرئيسية', 'السلسلة الأم', 'الترقيم', 'الفروع والأبجدية', 'الاسم'];
  /* two players, eight scenes: [scene file, Arabic, what is in it]; each player has its own bar of scenes */
  const ANIM = [['iupac', 'قواعد التسمية', 'السلسلة، الترقيم، الأبجدية، الرابطة المزدوجة، E/Z، الأولوية'], ['rs', 'تحديد R وS', 'المركز الكيرالي بالأولويات']];
  // scenes.js comes with the same ?v= as notes-blocks.js (the version the page asked for)
  let scenesP = null;
  const loadScenes = () => scenesP || (scenesP = new Promise((ok, no) => {
    if (window.pdScenes) { ok(window.pdScenes); return; }
    const nb = document.querySelector('script[src*="/challenge/notes-blocks.js"]');
    const q = nb ? (nb.getAttribute('src').split('?')[1] || '') : '';
    const sc = document.createElement('script'); sc.src = `/challenge/scenes.js${q ? `?${q}` : ''}`;
    sc.onload = () => ok(window.pdScenes); sc.onerror = () => { scenesP = null; no(new Error('scenes')); };
    document.head.appendChild(sc);
  }));

  window.pdChemExtra = (X) => {
    const TR = X.G('TRAIN', {}), FG = TR.fg || [], CATS = TR.cats || [];
    const { esc } = X;
    const en = (t) => `<bdi dir="ltr">${esc(t)}</bdi>`;
    const tx = (t) => esc(t).replace(/\u2068([^\u2069]*)\u2069/g, '<bdi dir="ltr" style="white-space:nowrap">$1</bdi>');   // names keep their order and do not break at hyphens
    if (!cssDone) { cssDone = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
    let step = -1, stepMol = '', cat = '', query = '', anim = 0;

    /* ---------- الورشة: the six steps ---------- */
    function steps(m) {
      if (stepMol !== m.id) { step = -1; stepMol = m.id; }
      if (!m.st) {
        return `<section class="pdix-steps"><h3>هاد اسم شائع</h3><p class="pdmc-cls">ما بينبني بالخطوات الست: اسم صنفي أو اسم محفوظ من الشرائح.</p><p>${tx(m.nm ? m.nm.why : '')}</p></section>`;
      }
      return `<section class="pdix-steps" id="pdixSteps"><h3>خطوات التسمية</h3>
        ${m.st.map(([t], k) => `<button type="button" class="pdix-st" data-ixst="${k}" aria-pressed="${k === step}"><span class="n">${k + 1}</span><span><b>${STEP[k]}</b><p>${tx(t)}</p></span></button>`).join('')}
        <div class="pdix-nav"><button type="button" class="pdmc-btn main" data-ixact="snext">${step < 0 ? 'ابدأ الخطوات' : step < 5 ? 'الخطوة التالية' : 'من الأول'}</button></div></section>`;
    }
    function light() {
      const m = X.curMol(); if (!m || !m.st) return;
      const k = step < 0 ? -1 : step, hl = k >= 0 ? m.st[k][1] : '';
      const num = m.num ? { num: m.num } : null;
      const set = hl === 'pcg' ? X.partAtoms(m, 'pcg') : hl === 'chain' || hl === 'num' ? X.partAtoms(m, 'chain') : hl === 'subs' ? X.partAtoms(m, 'subs') : null;
      X.showHl(set && set.size ? set : null, hl === 'num' || hl === 'subs' || hl === 'all' ? num : null);
      X.root.querySelectorAll('[data-ixst]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.ixst === step)));
      const nx = X.root.querySelector('[data-ixact=snext]'); if (nx) nx.textContent = step < 0 ? 'ابدأ الخطوات' : step < 5 ? 'الخطوة التالية' : 'من الأول';
    }

    /* ---------- المجموعات الوظيفية ---------- */
    function renderLib() {
      const q = query.trim().toLowerCase();
      const list = FG.filter((g) => (!cat || g.cat === cat) && (!q || [g.ar, g.en, g.suf, g.pre, g.gen].join(' ').toLowerCase().includes(q)));
      X.body().innerHTML = `<div class="pdix-tools">
          <p class="pdmc-lead" style="margin:0">كل مجموعة بالمنهج: لاحقتها، بادئتها، ومكانها بجدول الأولوية. اضغط على مثال لتفتحه بالورشة.</p>
          <input class="pdix-search" id="pdixQ" type="search" dir="auto" placeholder="دوّر: ketone، -oate، hydroxy…" value="${esc(query)}" aria-label="دوّر على مجموعة">
          <div class="pdmc-fams" role="group" aria-label="النوع"><button type="button" data-ixcat="" aria-pressed="${!cat}">الكل</button>${CATS.map(([k, l]) => `<button type="button" data-ixcat="${k}" aria-pressed="${cat === k}">${esc(l)}</button>`).join('')}</div>
          <div class="pdix-call">⚖️ <b>الأولوية</b> بتقرر مين بياخد آخر الاسم. لما يكون في أكتر من مجموعة، الأعلى لاحقة والباقي بادئات: <bdi dir="ltr">4-hydroxy-2-pentanone</bdi>.</div>
        </div>
        <div class="pdix-lib">${list.map(card).join('') || '<p class="pdmc-lead">ما لقينا إشي. جرّب كلمة تانية.</p>'}</div>`;
      const inp = X.root.querySelector('#pdixQ');
      inp.addEventListener('input', () => { query = inp.value; const pos = inp.selectionStart; renderLib(); const n = X.root.querySelector('#pdixQ'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* type=search */ } });
    }
    function card(g) {
      const ms = g.ex.map(X.byId).filter(Boolean), m = ms[0];
      const hl = m && m.pg && (g.id === m.pg || (g.id === 'phenol' && m.pg === 'alcohol')) ? X.partAtoms(m, 'pcg') : null;
      return `<article class="pdix-fg"><header><h3>${esc(g.ar)}<small>${esc(g.en)}</small></h3><span class="pdix-gen">${esc(g.gen)}</span></header>
        ${m && m.g ? `<figure class="pdmc-2d" role="img" aria-label="${esc(m.en)}">${X.svg2d(X.prep(m), hl, null, m.num ? { num: m.num } : null)}<small>${en(m.en)}</small></figure>` : ''}
        <div class="pdix-row"><span>لاحقة</span>${g.suf ? en(g.suf) : '<b>ما إلها</b>'}<span>بادئة</span>${g.pre ? en(g.pre) : '<b>—</b>'}</div>
        <div><span class="pdix-rank">${g.rank ? `الأولوية ${g.rank} من 11` : 'ما بتاخد لاحقة'}</span></div>
        <p style="font-size:14px;line-height:1.75">${tx(g.note)}</p>
        <div class="pdmc-chips">${ms.map((x) => `<button type="button" class="pdmc-chip" data-go3d="${esc(x.id)}">${en(x.en)}</button>`).join('')}</div>
        <div class="pdix-bad"><b>غلط شائع:</b> ${tx(g.mistake)}</div></article>`;
    }

    /* ---------- الحركات ---------- */
    function renderAnim() {
      X.body().innerHTML = `<p class="pdmc-lead">كل قاعدة بمشهد متحرك: السلسلة بتضوى، الأرقام بتطلع، والاسم بيتركّب. المشاهد تحت المشغّل.</p>
        <div class="pdix-anim" role="group" aria-label="المشاهد">${ANIM.map(([, ar, e], k) => `<button type="button" data-ixanim="${k}" aria-pressed="${k === anim}"><b>${esc(ar)}</b><small style="direction:rtl;text-align:start">${esc(e)}</small></button>`).join('')}</div>
        <div class="pdix-stage" id="pdixStage" style="margin-top:12px"></div>`;
      play();
    }
    function play() {
      const host = X.root.querySelector('#pdixStage'); if (!host) return;
      host.innerHTML = '<p class="pdmc-lead">بيحمّل…</p>';
      const k = anim;
      loadScenes().then((S) => { if (k === anim && host.isConnected) S.mount(host, ANIM[k][0]); })
        .catch(() => { host.innerHTML = '<p class="pdmc-lead">ما قدرنا نحمّل المشهد. جرّب كمان مرة.</p>'; });
      X.root.querySelectorAll('[data-ixanim]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.ixanim === anim)));
    }

    return {
      has: (k) => (k === 'lib' ? FG.length > 0 : k === 'anim'),
      info: () => ({ lib: ['لاحقة، بادئة، وأولوية كل مجموعة', `${FG.length} مجموعة`], anim: ['القواعد بمشاهد متحركة', '8 مشاهد'] }),
      render: (k) => (k === 'lib' ? renderLib() : renderAnim()),
      steps,
      click: (t, d) => {
        if (d.ixst !== undefined) { step = step === +d.ixst ? -1 : +d.ixst; light(); return true; }
        if (d.ixact === 'snext') { step = step < 5 ? step + 1 : 0; light(); const b = X.root.querySelector(`[data-ixst="${step}"]`); b && b.scrollIntoView({ block: 'nearest', behavior: X.reduced() ? 'auto' : 'smooth' }); return true; }
        if (d.ixcat !== undefined && t.hasAttribute('data-ixcat')) { cat = d.ixcat; renderLib(); return true; }
        if (d.ixanim !== undefined) { anim = +d.ixanim; play(); return true; }
        return false;
      }
    };
  };
})();
