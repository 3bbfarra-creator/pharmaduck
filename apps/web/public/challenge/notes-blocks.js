/* PharmaDuck — شكل الشرح الموحّد window.pdNotes (2026-12-04)
   كل قسم بطاقة: عنوان عربي، تحته الإنجليزي وأرقام الشرائح بسطر لحاله، سطر «الفكرة»، وبعدين قوالب ثابتة بدل الفقرات.
   القاعدة: العربي والإنجليزي ما بيتخالطوا بنفس السطر إلا كلمة أو كلمتين معزولين؛ والأرقام والصيغ والرموز
   (> 3.5 g/day ، 7.35–7.45 ، Na⁺) دايماً بتنعرض باتجاهها الصح.

   القسم: { h: عربي, en: English, sl: '489–496', idea: جملة وحدة, blocks: [...] }
   القوالب (k):
     steps  سلسلة سبب ونتيجة، خطوة بسطر:            { t, sl, i: [[عربي, 'english chip'], ...] }
     terms  مصطلح إنجليزي (عمود) ← معناه بالعربي:    { t, sl, i: [['English', عربي], ...] }
     vs     جدول مقارنة:                              { t, sl, th: [...], rows: [[...], ...] }
     key    المعلومة اللي ما لازم تفوتك (🔑):         { sl, b: عربي }
     chips  شارات قصيرة (أعراض، أسباب، أمثلة):       { t, sl, i: [...] }
     flow   تسلسل كلمات بسطر واحد بأسهم:              { t, sl, i: [...] }  (كله إنجليزي: من الشمال لليمين بـ →؛ عربي: ←)
     pts    نقاط عربية قصيرة:                         { t, sl, i: [...] }
   بيظهر بالبداية أول قالب وكل قوالب 🔑، والباقي تحت «كمّل القسم» (إلا إذا القسم مفتوح بالكامل: open).
   'عربي|English' بخانة chips أو vs أو pts أو flow = الاسم العربي بسطر، والإنجليزي صغير تحته بسطر لحاله.
   **x** = تمييز. ما في أقواس حوالين الإنجليزي جوّا جملة عربية — المصطلح بيروح لقالب terms أو chip. */
(() => {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* a left-to-right run: Latin words, numbers, units, formulas and the comparison/approx sign before them */
  const RUN = /(?:[<>≥≤~±×]\s?)?(?:\((?=[A-Za-z0-9α-ωΑ-Ω][^()]*\)))?(?:[A-Za-z0-9α-ωΑ-Ω½⅓¼])(?:[A-Za-z0-9α-ωΑ-Ω⁺⁻²³¹⁰⁴⁵⁶⁷⁸⁹₂₃½\-−–/+.'’′%×:()·=,<>≥≤→← ]*[A-Za-z0-9α-ωΑ-Ω⁺⁻²³¹⁰⁴⁵⁶⁷⁸⁹₂₃½%)+])?/g;
  /* text → html: escapes, **x** → <b>, and every LTR run isolated (a **mark** inside a run keeps it ONE run) */
  function tx(str) {
    let plain = '';
    const bold = [];
    String(str == null ? '' : str).split('**').forEach((p, i) => { plain += p; for (let k = 0; k < p.length; k++) bold.push(i % 2 === 1); });
    const seg = (a, b) => {
      let o = '', k = a;
      while (k < b) { let j = k; while (j < b && bold[j] === bold[k]) j++; const t = esc(plain.slice(k, j)); o += bold[k] ? `<b class="nb-m">${t}</b>` : t; k = j; }
      return o;
    };
    let out = '', last = 0;
    plain.replace(RUN, (m, at) => {
      // a bracket left unbalanced inside a run stays outside it (e.g. "Lipoprotein(a)" keeps both, "(a" does not)
      let len = m.length;
      while (len && /[\s:]/.test(m[len - 1])) len--;
      const open = (m.slice(0, len).match(/\(/g) || []).length, shut = (m.slice(0, len).match(/\)/g) || []).length;
      if (shut > open && m[len - 1] === ')') len--;
      if (!len) return m;
      out += seg(last, at) + `<bdi dir="ltr">${seg(at, at + len)}</bdi>`;
      last = at + len;
      return m;
    });
    return out + seg(last, plain.length);
  }
  /* 'عربي|English' → the Arabic line, then the English on its own small line (the two never share a line) */
  function bi(str) {
    const s = String(str == null ? '' : str), k = s.indexOf('|');
    if (k < 0) return tx(s);
    return `<span class="nb-bi"><span>${tx(s.slice(0, k))}</span><span class="nb-bien" dir="ltr" lang="en">${esc(s.slice(k + 1))}</span></span>`;
  }
  const flat = (x) => String(x).replace(/\|/g, ' ');
  const ltr = (s) => `<bdi dir="ltr" class="nb-en">${tx(s)}</bdi>`;
  // «من المراجع» with no slide number (2026-12-15): said as it is, without «ش» (it isn't a slide)
  const slTag = (sl) => (!sl ? '' : /\d/.test(sl) && !/PMC\d/.test(sl) ? `<span class="nb-sl">ش <bdi dir="ltr">${esc(sl)}</bdi></span>` : `<span class="nb-sl nb-ref">${esc(sl)}</span>`);

  const BLOCK = {
    steps: (b) => `<ol class="nb-steps">${b.i.map(([ar, en], n) => `<li><span class="nb-i" aria-hidden="true">${n + 1}</span><span class="nb-ar">${tx(ar)}</span>${en ? `<span class="nb-chip" dir="ltr">${esc(en)}</span>` : ''}</li>`).join('')}</ol>`,
    terms: (b) => `<dl class="nb-terms">${b.i.map(([en, ar]) => `<dt dir="ltr">${tx(en)}</dt><dd>${tx(ar)}</dd>`).join('')}</dl>`,
    vs: (b) => `<div class="nb-tw"><table class="nb-vs${b.th.length > 2 ? ' nb-w3' : ''}"><thead><tr>${b.th.map((x) => `<th>${bi(x)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((x) => `<td>${bi(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    key: (b) => `<p class="nb-key"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7.5" cy="15.5" r="4"/><path d="M10.5 12.5 20 3m-4 4 3 3m-6 0 2 2"/></svg><span>${tx(b.b)}</span></p>`,
    chips: (b) => `<ul class="nb-chips">${b.i.map((x) => `<li>${bi(x)}</li>`).join('')}</ul>`,
    flow: (b) => {
      const en = b.i.every((x) => !/[؀-ۿ]/.test(x));
      return `<p class="nb-flow" dir="${en ? 'ltr' : 'rtl'}">${b.i.map((x) => `<span>${bi(x)}</span>`).join(`<i aria-hidden="true">${en ? '→' : '←'}</i>`)}</p>`;
    },
    pts: (b) => `<ul class="nb-pts">${b.i.map((x) => `<li>${bi(x)}</li>`).join('')}</ul>`
  };
  const ICON = { steps: '🔗', terms: '🏷️', vs: '⚖️', chips: '📌', flow: '➡️', pts: '📝' };
  function block(b) {
    const f = BLOCK[b.k]; if (!f) return '';
    if (b.k === 'key') return `<div class="nb-blk nb-k">${f(b)}${b.sl ? `<div class="nb-kref">${slTag(b.sl)}</div>` : ''}</div>`;
    return `<div class="nb-blk nb-${b.k}-b">${b.t || b.sl ? `<h4><span aria-hidden="true">${ICON[b.k]}</span><span>${tx(b.t || '')}</span>${slTag(b.sl)}</h4>` : ''}${f(b)}</div>`;
  }
  /* which blocks show before «كمّل القسم»: the first one and every 🔑 */
  const shown = (s) => s.blocks.map((b, i) => i === 0 || b.k === 'key');

  /* one section card. opts: { n, id, hit, open, after } — after: html shown under the blocks (pictures, figures) */
  /* «اسمع الشرح» (2026-12-05): a section read aloud — Arabic lines with an Arabic voice, English terms with an
     English one, in the order they appear. Web Speech API (no server); hidden where the browser has none. */
  const SAY_OK = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  const SAY = [];
  const reg = (s) => { const k = SAY.indexOf(s); return k >= 0 ? k : SAY.push(s) - 1; };
  const clean = (x) => String(x == null ? '' : x).replace(/\*\*/g, '').replace(/[←→⟶➜]/g, '، ').replace(/[↑]/g, ' بيزيد ').replace(/[↓]/g, ' بيقل ')
    .replace(/[·•|]/g, '، ').replace(/[«»()[\]{}]/g, ' ').replace(/\s+/g, ' ').trim();
  function script(s) {
    const L = [];
    const add = (x) => { const c = clean(x); if (c) L.push(c); };
    add(s.h); if (s.en) add(s.en); add(s.idea);
    (s.blocks || []).forEach((b) => {
      if (b.t) add(b.t);
      if (b.k === 'steps') b.i.forEach(([ar, en], i) => add(`${i + 1}. ${ar}${en ? ` | ${en}` : ''}`));
      else if (b.k === 'terms') b.i.forEach(([en, ar]) => add(`${en} | ${ar}`));
      else if (b.k === 'vs') b.rows.forEach((r) => add(r.map((x, k) => (k && b.th[k] ? `${String(b.th[k]).split('|')[0]}: ${x}` : x)).join('. ')));
      else if (b.k === 'key') add(`مهم: ${b.b}`);
      else (b.i || []).forEach(add);
    });
    return L;
  }
  // split a line into runs of one script, so each run gets the right voice
  const AR = /[\u0600-\u06FF]/, LA = /[A-Za-z]/;
  function runs(line) {
    const out = []; let cur = '', lang = '';
    line.split(/(\s+)/).forEach((w) => {
      const l = AR.test(w) ? 'ar' : LA.test(w) ? 'en' : '';
      if (l && lang && l !== lang) { out.push([lang, cur.trim()]); cur = ''; }
      if (l) lang = l;
      cur += w;
    });
    if (cur.trim()) out.push([lang || 'ar', cur.trim()]);
    return out.filter((r) => /[\p{L}\p{N}]/u.test(r[1]));
  }
  let voices = [];
  const loadVoices = () => { try { voices = speechSynthesis.getVoices() || []; } catch (e) { voices = []; } };
  if (SAY_OK) { loadVoices(); try { speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) { /* old Safari */ } }
  const voiceFor = (l) => voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(l) && /google|siri|majed|maged|enhanced|premium|natural/i.test(v.name))
    || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(l));
  let playing = null;
  function stopSay() {
    if (!SAY_OK) return;
    try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    if (playing) { playing.classList.remove('on'); const t = playing.querySelector('.nb-say-t'); if (t) t.textContent = 'اسمع'; playing.setAttribute('aria-label', 'اسمع الشرح'); }
    playing = null;
  }
  function say(btn) {
    const s = SAY[+btn.dataset.nbSay]; if (!s) return;
    const again = playing === btn; stopSay(); if (again) return;
    const parts = []; script(s).forEach((ln) => runs(ln).forEach((r) => parts.push(r)));
    if (!parts.length) return;
    playing = btn; btn.classList.add('on'); btn.setAttribute('aria-label', 'وقّف القراءة');
    const t = btn.querySelector('.nb-say-t'); if (t) t.textContent = 'وقّف';
    if (!voiceFor('ar')) btn.title = 'إذا ما سمعت عربي: ثبّت صوت عربي من إعدادات النطق بجهازك';
    parts.forEach(([l, txt], i) => {
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = l === 'en' ? 'en-US' : 'ar-SA';
      const v = voiceFor(l); if (v) u.voice = v;
      u.rate = l === 'en' ? 0.95 : 1;
      if (i === parts.length - 1) u.onend = () => { if (playing === btn) stopSay(); };
      speechSynthesis.speak(u);
    });
  }
  if (SAY_OK) {
    document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.nb-say'); if (b) { e.preventDefault(); e.stopPropagation(); say(b); } }, true);
    addEventListener('pagehide', stopSay);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopSay(); });
    addEventListener('popstate', stopSay);
    // the button left the page (another screen of the challenge) → stop
    setInterval(() => { if (playing && !playing.isConnected) stopSay(); }, 800);
  }

  /* a section with scene: 'receptor' gets a moving picture (public/challenge/scenes.js, loaded on the first ▶) */
  const SELF = (document.currentScript && document.currentScript.src) || '';
  const VQ = (SELF.split('?')[1] || '');
  let scenesP = null;
  const loadScenes = () => scenesP || (scenesP = new Promise((ok, no) => {
    if (window.pdScenes) { ok(window.pdScenes); return; }
    const sc = document.createElement('script'); sc.src = `/challenge/scenes.js${VQ ? `?${VQ}` : ''}`;
    sc.onload = () => ok(window.pdScenes); sc.onerror = () => { scenesP = null; no(new Error('scenes')); };
    document.head.appendChild(sc);
  }));
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.nb-scene-go'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const host = b.closest('.nb-scene'); b.disabled = true; b.classList.add('wait');
    loadScenes().then((S) => S.mount(host, host.dataset.nbScene)).catch(() => { b.disabled = false; b.classList.remove('wait'); });
  }, true);

  /* section.ecg = { from: '/pathophys?lesson=cvs', cases: [['stemi', 'STEMI']] }: باب لمختبر تخطيط القلب، بيبين بس والقسم مفتوح */
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.nb-ecg [data-go]'); if (!b || !window.pdNavigate) return;
    e.preventDefault(); e.stopPropagation(); window.pdNavigate(b.dataset.go);
  }, true);
  const ecgDoor = (g) => (g && window.pdEcgOn && window.pdEcgOn() ? `<div class="nb-ecg"><b>📈 شوف التخطيط</b>${g.cases.map(([id, n]) => `<button type="button" data-go="${esc(`/ecg?case=${id}&from=${encodeURIComponent(g.from)}`)}">${tx(n)}</button>`).join('')}</div>` : '');

  function section(s, opts) {
    const o = opts || {}, vis = shown(s);
    const head = s.blocks.filter((_, i) => vis[i]), rest = s.blocks.filter((_, i) => !vis[i]);
    const open = o.open || o.hit;
    return `<section class="nb-sec${o.hit ? ' hit' : ''}"${o.id ? ` id="${o.id}"` : ''} dir="rtl" data-noi18n>
      <header>${o.n ? `<span class="nb-n">${o.n}</span>` : ''}<div><h3>${tx(s.h)}</h3>${s.en || s.sl ? `<span class="nb-sub" dir="ltr">${esc([s.en, /\d/.test(s.sl) ? `slides ${s.sl}` : s.sl].filter(Boolean).join(' · '))}</span>` : ''}</div>${SAY_OK ? `<button type="button" class="nb-say" data-nb-say="${reg(s)}" aria-label="اسمع الشرح" title="اسمع الشرح"><span class="nb-say-i" aria-hidden="true">🔊</span><span class="nb-say-t">اسمع</span></button>` : ''}</header>
      ${s.idea ? `<p class="nb-idea">${tx(s.idea)}</p>` : ''}
      ${head.map(block).join('')}
      ${rest.length ? `<details class="nb-more pd-slide"${open ? ' open' : ''}><summary><span class="nb-closed">كمّل القسم · ${rest.length} ${rest.length === 1 ? 'جزء' : rest.length === 2 ? 'جزأين' : 'أجزاء'}</span><span class="nb-opened">طيّ القسم</span><i class="nb-chev" aria-hidden="true"></i></summary><div class="pd-fold"><div>${rest.map(block).join('')}</div></div></details>` : ''}
      ${s.scene ? `<div class="nb-scene" data-nb-scene="${esc(s.scene)}"><button type="button" class="nb-scene-go"><span aria-hidden="true">▶</span><span>شوف كيف بيصير<small>Watch it happen</small></span></button></div>` : ''}
      ${ecgDoor(s.ecg)}
      ${o.after || ''}
    </section>`;
  }

  /* 2026-12-24 (owner: «نفس ما هو موجود بالارتفاكت بالزبط»): the motions of his page «اقتراحات أنيميشن PharmaDuck», same keyframes
     and times. The steps light up one after another with a line coming down to the next, the arrows of a flow run from word
     to word, and the key turns once with a gleam over its card. Each block plays when it is reached by scrolling, once a
     visit (known by its words, since a screen is drawn again and again). A new block announces itself with an empty CSS
     animation (nbIn), so whoever draws notes needs no code; none of this runs under reduced motion. */
  const EASE = 'cubic-bezier(.2,.8,.2,1)', POP = 'cubic-bezier(.3,1.6,.4,1)', played = new Set();
  const calm = () => document.documentElement.classList.contains('pd-lowpower') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const go = (el, frames, duration, delay, easing, o) => el && el.animate(frames, Object.assign({ duration, delay: delay || 0, easing: easing || EASE, fill: 'backwards' }, o));
  const pale = () => /pd-(light|dusk)\b/.test(document.documentElement.className);   // on these two what waits its turn has to be a bit clearer
  const MOVE = {
    steps(el) {
      const li = [...el.children], gap = Math.min(480, 2900 / li.length);   // a list longer than six is not waited for
      li.forEach((x, i) => {
        go(x.querySelector('.nb-i'), [{ transform: 'scale(.3)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], 380, i * gap, POP);
        [x.querySelector('.nb-ar'), x.querySelector('.nb-chip')].forEach((t) => go(t, [{ transform: 'translateX(10px)', opacity: pale() ? 0.35 : 0.15 }, { transform: 'none', opacity: 1 }], 380, i * gap));
        if (i < li.length - 1) go(x, [{ transform: 'scaleY(0)' }, { transform: 'none' }], gap / 2, i * gap + gap * 0.58, EASE, { pseudoElement: '::after' });
      });
    },
    flow(el) {
      const from = el.dir === 'ltr' ? -12 : 12, w = [...el.children].filter((x) => x.tagName === 'SPAN');
      w.forEach((x, i) => {
        go(x, [{ opacity: pale() ? 0.5 : 0.35, transform: 'none' }, { opacity: 1, transform: 'scale(1.13)', offset: 0.5 }, { opacity: 1, transform: 'none' }], 420, i * 330);
        if (i < w.length - 1) go(x.nextElementSibling, [{ opacity: 0, transform: `translateX(${from}px)` }, { opacity: 1, transform: 'none' }], 240, i * 330 + 220);
      });
    },
    key(el) {
      go(el.firstElementChild, [{ transform: 'rotate(0)' }, { transform: 'rotate(-85deg)', offset: 0.5 }, { transform: 'rotate(0)' }], 800);
      const g = document.createElement('i'); g.className = 'nb-gleam'; g.setAttribute('aria-hidden', 'true'); el.appendChild(g);
      const a = go(g, [{ transform: 'translateX(-110%)' }, { transform: 'translateX(110%)' }], 900, 350);
      a.onfinish = a.oncancel = () => g.remove();
    }
  };
  const idOf = (el) => el.textContent.replace(/[^\p{L}\p{N}]/gu, '');   // an emoji may be a drawing by now
  const kindOf = (el) => (el.classList.contains('nb-steps') ? 'steps' : el.classList.contains('nb-flow') ? 'flow' : 'key');
  const io = window.IntersectionObserver && Element.prototype.animate && new IntersectionObserver((es) => es.forEach((e) => {
    const el = e.target, id = idOf(el);
    if (e.isIntersecting || played.has(id)) {
      io.unobserve(el); el.classList.remove('nb-wait');
      if (!played.has(id)) { played.add(id); if (!calm()) MOVE[kindOf(el)](el); }
    } else el.classList.add('nb-wait');
  }), { rootMargin: '0px 0px -12% 0px' });
  if (io) document.addEventListener('animationstart', (e) => { if (e.animationName === 'nbIn' && !calm() && !played.has(idOf(e.target))) io.observe(e.target); });

  /* every fact of a section as its own line, for matching a question to the facts it comes from */
  function items(s) {
    const out = [];
    s.blocks.forEach((b, bk) => {
      const push = (text, html) => out.push({ b: bk, text, html });
      if (b.k === 'steps') b.i.forEach(([ar, en]) => push(`${ar} ${en || ''}`, `${tx(ar)}${en ? ` <span class="nb-chip" dir="ltr">${esc(en)}</span>` : ''}`));
      else if (b.k === 'terms') b.i.forEach(([en, ar]) => push(`${en} ${ar}`, `<b dir="ltr" class="nb-en">${tx(en)}</b> — ${tx(ar)}`));
      else if (b.k === 'vs') b.rows.forEach((r) => push(flat(`${b.th.join(' ')} ${r.join(' ')}`), r.map((x, k) => (k === 0 ? `<b>${bi(x)}</b>` : `${b.th[k] ? `${tx(String(b.th[k]).split('|')[0])}: ` : ''}${bi(x)}`)).join(' · ')));
      else if (b.k === 'key') push(b.b, `🔑 ${tx(b.b)}`);
      else if (b.k === 'flow') push(b.i.map(flat).join(' '), BLOCK.flow(b));
      else (b.i || []).forEach((x) => push(flat(x), bi(x)));
    });
    return out;
  }
  /* searchable text of a whole section */
  const text = (s) => [s.h, s.en, s.idea].concat(items(s).map((x) => x.text)).join(' ');
  const count = (s) => items(s).length;

  const CSS = `
.pdmc .nb-sec{margin:14px 0}
.nb-sec{--nb-y:#FDE68A;--nb-blue:#93C5FD;--nb-chipbg:rgba(255,255,255,.04);padding:16px 16px 10px;border-radius:22px;border:1px solid var(--pd-line);background:var(--pd-glass);scroll-margin-top:84px}
html.pd-light .nb-sec{--nb-y:#92400E;--nb-blue:#1D4ED8;--nb-chipbg:rgba(11,42,28,.04);background:#fff;box-shadow:0 10px 30px -24px rgba(16,90,60,.45)}
.nb-sec.hit{border-color:rgba(202,138,4,.55);box-shadow:0 0 0 3px rgba(250,204,21,.18)}
.nb-sec bdi{unicode-bidi:isolate}
.nb-sec>header{display:flex;align-items:flex-start;gap:10px;margin-bottom:10px}
.nb-n{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:rgba(52,211,153,.14);color:var(--pd-accent);font-weight:800;font-size:13.5px}
.nb-sec h3{margin:0;font-size:18px;line-height:1.45}
.nb-say{margin-inline-start:auto;flex:none;display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:999px;border:1px solid var(--pd-line);background:var(--nb-chipbg,rgba(255,255,255,.05));color:inherit;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;-webkit-tap-highlight-color:transparent}
.nb-say.on{background:var(--pd-accent,#3ddc84);color:#062014;border-color:transparent}
.nb-say.on .nb-say-i{animation:nbSay 1s ease-in-out infinite}
@keyframes nbSay{50%{transform:scale(1.25)}}
@media (prefers-reduced-motion:reduce){.nb-say.on .nb-say-i{animation:none}}
.nb-ecg{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 4px;font-size:14px}.nb-ecg button{min-height:44px;padding:8px 16px;border-radius:14px;border:1px solid var(--pd-line);background:color-mix(in srgb,var(--pd-accent) 12%,transparent);color:inherit;font:inherit;font-weight:600;cursor:pointer}
.nb-scene{margin:10px 0 4px}
.nb-scene-go{width:100%;display:flex;align-items:center;justify-content:center;gap:12px;padding:16px;border-radius:16px;border:1px dashed var(--pd-line);background:linear-gradient(135deg,#0d2b33,#3a1630);color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}
.nb-scene-go>span:first-child{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.92);color:#0b2a24;font-size:18px}
.nb-scene-go>span:last-child{display:flex;flex-direction:column;align-items:flex-start;line-height:1.3}
.nb-scene-go small{font-size:11.5px;font-weight:500;opacity:.75;direction:ltr}
.nb-scene-go.wait{opacity:.6}
.nb-sub{display:block;margin-top:1px;font-size:12.5px;color:var(--pd-faint);text-align:right;unicode-bidi:isolate}
.nb-idea{margin:0 0 12px;padding:10px 12px;border-radius:14px;background:rgba(52,211,153,.09);font-weight:600;line-height:1.75}
.nb-m{color:var(--nb-y);font-weight:700}
b.nb-m{display:inline;font-size:inherit;margin:0}
.nb-idea .nb-m,.nb-key .nb-m{color:inherit}
.nb-blk{margin:14px 0 6px}
.nb-blk>h4{display:flex;align-items:center;gap:7px;margin:0 0 8px;font-size:13.5px;font-weight:700;color:var(--pd-muted)}
.nb-sl{margin-inline-start:auto;flex:none;font-size:11.5px;font-weight:500;color:var(--pd-faint)}
.nb-kref{text-align:left;margin-top:2px}
.nb-chip{flex:none;max-width:48%;padding:2px 9px;border-radius:99px;border:1px solid var(--pd-line-2);background:var(--nb-chipbg);font:600 11.5px/1.6 Inter,system-ui,sans-serif;color:var(--pd-muted);text-align:left;overflow-wrap:anywhere;unicode-bidi:isolate}
.nb-steps{list-style:none;margin:0;padding:0}
.nb-steps li{position:relative;display:flex;align-items:center;gap:10px;padding:7px 0;padding-inline-start:37px;min-height:42px}
.nb-i{position:absolute;inset-inline-start:0;top:7px;display:grid;place-items:center;width:27px;height:27px;border-radius:50%;background:var(--pd-accent);color:#06110c;font-size:14px;font-weight:700;z-index:1}
html.pd-light .nb-i{color:#fff}
.nb-steps li:not(:last-child)::after{transform-origin:top;content:"";position:absolute;inset-inline-start:12px;top:34px;bottom:-7px;width:3px;background:var(--pd-accent)}
.nb-ar{flex:1;line-height:1.65;font-size:15px}
.nb-terms{display:grid;grid-template-columns:minmax(0,auto) 1fr;gap:7px 12px;margin:0;align-items:baseline}
.nb-terms dt{justify-self:start;max-width:42vw;font-weight:700;color:var(--nb-blue);font-size:14px;line-height:1.5;unicode-bidi:isolate;overflow-wrap:anywhere}
.nb-terms dd{margin:0;line-height:1.65;font-size:14.5px}
.nb-tw{overflow-x:auto;-webkit-overflow-scrolling:touch}
.nb-vs{width:100%;border-collapse:collapse;font-size:14px}
.nb-vs th,.nb-vs td{padding:7px 8px;border-bottom:1px solid var(--pd-line);text-align:right;vertical-align:top;line-height:1.6;overflow-wrap:anywhere}
.nb-vs.nb-w3{font-size:13px}
.nb-vs.nb-w3 th,.nb-vs.nb-w3 td{padding:7px 5px}
.nb-vs th{font-size:12.5px;color:var(--pd-muted);font-weight:700}
.nb-vs td:first-child{font-weight:600}
.nb-vs td:first-child,.nb-vs th:first-child{overflow-wrap:normal;hyphens:auto}   /* a label column keeps its words whole (no «Hyper·troph·y»); the other columns still wrap */
.nb-steps,.nb-flow,.nb-key{animation:nbIn .01s}
@keyframes nbIn{from{outline-color:transparent}to{outline-color:transparent}}
.nb-wait>li>.nb-ar,.nb-wait>li>.nb-chip{opacity:.15}
.nb-wait>li>.nb-i{opacity:.2}
.nb-steps.nb-wait>li::after{opacity:0}
.nb-flow.nb-wait>span{opacity:.35}
.nb-flow.nb-wait>i{opacity:0}
html:is(.pd-light,.pd-dusk) .nb-wait>li>:is(.nb-ar,.nb-chip){opacity:.35}
html:is(.pd-light,.pd-dusk) .nb-flow.nb-wait>span{opacity:.5}
.nb-gleam{position:absolute;inset:0;background:linear-gradient(100deg,transparent 35%,rgba(255,255,255,.65) 50%,transparent 65%);transform:translateX(110%);pointer-events:none}
@media print{.nb-wait *{opacity:1!important}}
.nb-key{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;margin:0;padding:14px 16px;border-radius:14px;background:#3A3010;font-weight:600;line-height:1.75}
html.pd-light .nb-key{background:#FFF5D6}
html.pd-dusk .nb-key{background:#452C1B}
html.pd-light .nb-gleam{background:linear-gradient(100deg,transparent 35%,rgba(245,158,11,.5) 50%,transparent 65%)}
.nb-key>svg{flex:none;width:32px;height:32px;fill:none;stroke:#FACC15;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
html.pd-light .nb-key>svg{stroke:#B7791F}
.nb-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.nb-bi{display:inline-flex;flex-direction:column;align-items:flex-start;vertical-align:middle;line-height:1.35;gap:1px}
.nb-bien{font-size:.8em;opacity:.66;font-weight:500;unicode-bidi:isolate}
.nb-chips li{padding:4px 11px;border-radius:99px;background:var(--nb-chipbg);border:1px solid var(--pd-line);font-size:13.5px;line-height:1.55}
.nb-flow{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin:0}
.nb-flow>span{padding:8px 12px;border-radius:12px;border:1px solid var(--pd-line-2);background:var(--pd-bg);font-weight:600;font-size:14px}
html.pd-light .nb-flow>span{background:#fff}
.nb-flow i{font-style:normal;color:var(--pd-accent);font-weight:700}
.nb-pts{margin:0;padding:0;list-style:none}
.nb-pts li{position:relative;padding-inline-start:16px;margin:6px 0;line-height:1.75;font-size:14.5px}
.nb-pts li::before{content:"";position:absolute;inset-inline-start:2px;top:.72em;width:6px;height:6px;border-radius:50%;background:var(--pd-accent)}
.nb-more{margin-top:8px}
.nb-more>summary{list-style:none;display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border:1px solid var(--pd-line-2);border-radius:12px;background:var(--pd-bg);color:var(--pd-accent);font-size:14.5px;font-weight:700;cursor:pointer}
html.pd-light .nb-more>summary{background:#fff}
.nb-chev{width:9px;height:9px;margin-inline-end:4px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.nb-more[open]:not(:has(>.pd-fold.zero))>summary .nb-chev{transform:translateY(2px) rotate(225deg)}
html.pd-light .nb-more>summary{color:#047857}
.nb-more>summary::-webkit-details-marker{display:none}
.nb-more .nb-opened,.nb-more[open] .nb-closed{display:none}
.nb-more[open] .nb-opened{display:inline}
.nb-xp{display:grid;gap:6px;margin:6px 0 0;padding:0;list-style:none}
.nb-xp li{padding:7px 10px;border-radius:12px;background:var(--nb-chipbg,rgba(255,255,255,.04));border:1px solid var(--pd-line);line-height:1.7;font-size:14px}
.nb-xp .nb-chip{display:inline-block;max-width:none}
@media (max-width:420px){.nb-sec{padding:14px 13px 8px}.nb-ar{font-size:14.5px}}`;
  let css = false;
  function mountCss() {
    if (css) return; css = true;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  }
  window.pdNotes = { tx, ltr, section, items, text, count, mountCss, esc, stopSay, runs, voiceFor, canSay: SAY_OK };
})();
