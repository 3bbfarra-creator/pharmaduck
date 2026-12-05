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
  const slTag = (sl) => (sl ? `<span class="nb-sl">ش <bdi dir="ltr">${esc(sl)}</bdi></span>` : '');

  const BLOCK = {
    steps: (b) => `<ol class="nb-steps">${b.i.map(([ar, en], n) => `<li><span class="nb-i" aria-hidden="true">${n + 1}</span><span class="nb-ar">${tx(ar)}</span>${en ? `<span class="nb-chip" dir="ltr">${esc(en)}</span>` : ''}</li>`).join('')}</ol>`,
    terms: (b) => `<dl class="nb-terms">${b.i.map(([en, ar]) => `<dt dir="ltr">${tx(en)}</dt><dd>${tx(ar)}</dd>`).join('')}</dl>`,
    vs: (b) => `<div class="nb-tw"><table class="nb-vs${b.th.length > 2 ? ' nb-w3' : ''}"><thead><tr>${b.th.map((x) => `<th>${bi(x)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((x) => `<td>${bi(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    key: (b) => `<p class="nb-key"><span aria-hidden="true">🔑</span><span>${tx(b.b)}</span></p>`,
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
    loadScenes().then((S) => S.mount(host, host.dataset.nbScene), () => { b.disabled = false; b.classList.remove('wait'); });
  }, true);

  /* «🎧 اسمع الحلقة» (2026-12-05): a two-voice episode per chapter, made by tools/podcast/make.py into /audio.
     A lesson puts pod('<course>.<chapter>') where the card goes and calls pods() after drawing; the card shows only
     if /audio/pods.json has that chapter. One episode plays at a time, and it stops «اسمع». */
  let podsP = null;
  const podIndex = () => podsP || (podsP = fetch('/audio/pods.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : {})).catch(() => { podsP = null; return {}; }));
  const pod = (key) => `<div class="nb-pod" data-pod="${esc(key)}" hidden></div>`;
  const mmss = (t) => { t = Math.max(0, Math.round(t || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  const PICON = { play: '<svg width="20" height="20" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d="M3.5 1.8v10.4l8.8-5.2z"/></svg>',
    pause: '<svg width="20" height="20" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><rect x="2.6" y="1.8" width="3.2" height="10.4" rx="1"/><rect x="8.2" y="1.8" width="3.2" height="10.4" rx="1"/></svg>' };
  let podAudio = null;
  function pods(root) {
    const slots = [...(root || document).querySelectorAll('.nb-pod[data-pod]:not([data-ready])')];
    if (!slots.length) return;
    podIndex().then((idx) => slots.forEach((el) => {
      const e = idx && idx[el.dataset.pod]; if (!e || !e.v || el.dataset.ready) return;
      el.dataset.ready = '1'; el.hidden = false;
      const keys = Object.keys(e.v); let vk = keys.includes(e.def) ? e.def : keys[0];
      el.innerHTML = `<div class="nb-pod-h"><span class="nb-pod-ic" aria-hidden="true">🎧</span><div><b>اسمع الحلقة</b><small>${esc(e.t || '')}</small></div><span class="nb-pod-len" dir="ltr">${mmss(e.sec)}</span></div>
        <div class="nb-pod-row"><button type="button" class="nb-pod-play" aria-label="شغّل الحلقة">${PICON.play}</button>
          <input type="range" class="nb-pod-bar" min="0" max="1000" value="0" aria-label="مكان الحلقة" dir="ltr">
          <span class="nb-pod-t" dir="ltr">0:00</span></div>
        <div class="nb-pod-ctl"><button type="button" data-pd="-10" aria-label="رجّع 10 ثواني">↺ 10</button><button type="button" data-pd="10" aria-label="قدّم 10 ثواني">10 ↻</button><button type="button" data-pd="rate" aria-label="السرعة"><bdi dir="ltr">1x</bdi></button>
          ${keys.length > 1 ? `<span class="nb-pod-vs" role="group" aria-label="الصوت">${keys.map((k) => `<button type="button" data-pv="${k}"${k === vk ? ' class="on"' : ''}>${esc((e.lab && e.lab[k]) || k)}</button>`).join('')}</span>` : ''}</div>
        ${keys.length > 1 ? '<p class="nb-pod-note">حلقة تجريبية: جرّب الأصوات وقلّنا أي واحد أحسن.</p>' : ''}`;
      const a = new Audio(); a.preload = 'none'; a.src = e.v[vk];
      const play = el.querySelector('.nb-pod-play'), bar = el.querySelector('.nb-pod-bar'), tm = el.querySelector('.nb-pod-t');
      const RATES = [1, 1.25, 1.5, 0.85]; let ri = 0;
      const sync = () => { play.innerHTML = a.paused ? PICON.play : PICON.pause; play.setAttribute('aria-label', a.paused ? 'شغّل الحلقة' : 'وقّف'); el.classList.toggle('on', !a.paused); };
      a.addEventListener('play', () => { if (podAudio && podAudio !== a) podAudio.pause(); podAudio = a; stopSay(); sync(); });
      a.addEventListener('pause', sync); a.addEventListener('ended', sync);
      a.addEventListener('timeupdate', () => { const d = a.duration || e.sec || 1; bar.value = Math.round((a.currentTime / d) * 1000); tm.textContent = mmss(a.currentTime); });
      bar.addEventListener('input', () => { const d = a.duration || e.sec; if (d) a.currentTime = (bar.value / 1000) * d; });
      play.addEventListener('click', () => { if (a.paused) a.play().catch(() => {}); else a.pause(); });
      el.querySelector('.nb-pod-ctl').addEventListener('click', (ev) => {
        const b = ev.target.closest('button'); if (!b) return;
        if (b.dataset.pd === 'rate') { ri = (ri + 1) % RATES.length; a.playbackRate = RATES[ri]; b.firstChild.textContent = `${RATES[ri]}x`; }
        else if (b.dataset.pd) a.currentTime = Math.max(0, (a.currentTime || 0) + Number(b.dataset.pd));
        else if (b.dataset.pv && b.dataset.pv !== vk) {
          const at = a.currentTime || 0, was = !a.paused; vk = b.dataset.pv;
          el.querySelectorAll('[data-pv]').forEach((x) => x.classList.toggle('on', x === b));
          a.src = e.v[vk]; a.playbackRate = RATES[ri];
          a.addEventListener('loadedmetadata', () => { a.currentTime = Math.min(at, (a.duration || at) - 1); if (was) a.play().catch(() => {}); }, { once: true });
          a.load();
        }
      });
      // leaving the lesson stops it
      const watch = setInterval(() => { if (!el.isConnected) { a.pause(); clearInterval(watch); } }, 1000);
    }));
  }

  function section(s, opts) {
    const o = opts || {}, vis = shown(s);
    const head = s.blocks.filter((_, i) => vis[i]), rest = s.blocks.filter((_, i) => !vis[i]);
    const open = o.open || o.hit;
    return `<section class="nb-sec${o.hit ? ' hit' : ''}"${o.id ? ` id="${o.id}"` : ''} dir="rtl" data-noi18n>
      <header>${o.n ? `<span class="nb-n">${o.n}</span>` : ''}<div><h3>${tx(s.h)}</h3>${s.en || s.sl ? `<span class="nb-sub" dir="ltr">${esc([s.en, s.sl ? `slides ${s.sl}` : ''].filter(Boolean).join(' · '))}</span>` : ''}</div>${SAY_OK ? `<button type="button" class="nb-say" data-nb-say="${reg(s)}" aria-label="اسمع الشرح" title="اسمع الشرح"><span class="nb-say-i" aria-hidden="true">🔊</span><span class="nb-say-t">اسمع</span></button>` : ''}</header>
      ${s.idea ? `<p class="nb-idea">${tx(s.idea)}</p>` : ''}
      ${head.map(block).join('')}
      ${rest.length ? `<details class="nb-more"${open ? ' open' : ''}><summary><span class="nb-closed">كمّل القسم · ${rest.length} ${rest.length === 1 ? 'جزء' : rest.length === 2 ? 'جزأين' : 'أجزاء'}</span><span class="nb-opened">طيّ القسم</span></summary>${rest.map(block).join('')}</details>` : ''}
      ${s.scene ? `<div class="nb-scene" data-nb-scene="${esc(s.scene)}"><button type="button" class="nb-scene-go"><span aria-hidden="true">▶</span><span>شوف كيف بيصير<small>Watch it happen</small></span></button></div>` : ''}
      ${o.after || ''}
    </section>`;
  }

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
.nb-scene{margin:10px 0 4px}
.nb-scene-go{width:100%;display:flex;align-items:center;justify-content:center;gap:12px;padding:16px;border-radius:16px;border:1px dashed var(--pd-line);background:linear-gradient(135deg,#0d2b33,#3a1630);color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}
.nb-scene-go>span:first-child{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.92);color:#0b2a24;font-size:18px}
.nb-scene-go>span:last-child{display:flex;flex-direction:column;align-items:flex-start;line-height:1.3}
.nb-scene-go small{font-size:11.5px;font-weight:500;opacity:.75;direction:ltr}
.nb-scene-go.wait{opacity:.6}
.nb-pod{border-radius:18px;padding:12px 14px;background:linear-gradient(135deg,rgba(61,220,132,.13),rgba(91,111,158,.13));border:1px solid var(--pd-line)}
.nb-pod-h{display:flex;align-items:center;gap:10px}
.nb-pod-h>div{display:flex;flex-direction:column;min-width:0;flex:1}
.nb-pod-h small{font-size:12px;color:var(--pd-faint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nb-pod-ic{font-size:24px}
.nb-pod-len{font-size:12px;color:var(--pd-faint)}
.nb-pod-row{display:flex;align-items:center;gap:10px;margin-top:10px}
.nb-pod-play{flex:none;width:46px;height:46px;border-radius:50%;border:0;background:var(--pd-accent,#3ddc84);color:#062014;display:grid;place-items:center;cursor:pointer}
.nb-pod-bar{flex:1;accent-color:var(--pd-accent,#3ddc84);min-width:0}
.nb-pod-t{font-size:12px;min-width:34px;color:var(--pd-faint)}
.nb-pod-ctl{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.nb-pod-ctl button{border:1px solid var(--pd-line);background:transparent;color:inherit;border-radius:999px;padding:4px 10px;font:inherit;font-size:12.5px;cursor:pointer}
.nb-pod-ctl button.on{background:var(--pd-accent,#3ddc84);color:#062014;border-color:transparent}
.nb-pod-vs{display:flex;flex-wrap:wrap;gap:6px;margin-inline-start:auto}
.nb-pod-note{margin:8px 0 0;font-size:12px;color:var(--pd-faint)}
.nb-pod.on .nb-pod-ic{animation:nbSay 1s ease-in-out infinite}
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
.nb-steps li{position:relative;display:flex;align-items:center;gap:10px;padding:6px 0;padding-inline-start:32px;min-height:38px}
.nb-i{position:absolute;inset-inline-start:0;top:8px;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;border:1.5px solid var(--pd-accent);background:var(--pd-bg);color:var(--pd-accent);font-size:11.5px;font-weight:800;z-index:1}
html.pd-light .nb-i{background:#fff}
.nb-steps li:not(:last-child)::after{content:"";position:absolute;inset-inline-start:10.5px;top:30px;bottom:-8px;width:1.5px;background:var(--pd-accent);opacity:.35}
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
.nb-key{display:flex;gap:10px;margin:0;padding:10px 12px;border-radius:14px;border:1px solid rgba(250,204,21,.35);background:rgba(250,204,21,.08);line-height:1.75}
html.pd-light .nb-key{border-color:rgba(202,138,4,.35);background:rgba(250,204,21,.10)}
.nb-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.nb-bi{display:inline-flex;flex-direction:column;align-items:flex-start;vertical-align:middle;line-height:1.35;gap:1px}
.nb-bien{font-size:.8em;opacity:.66;font-weight:500;unicode-bidi:isolate}
.nb-chips li{padding:4px 11px;border-radius:99px;background:var(--nb-chipbg);border:1px solid var(--pd-line);font-size:13.5px;line-height:1.55}
.nb-flow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0}
.nb-flow span{padding:4px 11px;border-radius:10px;border:1px solid var(--pd-line-2);background:var(--nb-chipbg);font-weight:600;font-size:13.5px}
.nb-flow i{font-style:normal;color:var(--pd-accent);font-weight:800}
.nb-pts{margin:0;padding:0;list-style:none}
.nb-pts li{position:relative;padding-inline-start:16px;margin:6px 0;line-height:1.75;font-size:14.5px}
.nb-pts li::before{content:"";position:absolute;inset-inline-start:2px;top:.72em;width:6px;height:6px;border-radius:50%;background:var(--pd-accent)}
.nb-more{margin-top:8px}
.nb-more>summary{list-style:none;display:flex;justify-content:center;padding:9px;border:1px dashed var(--pd-line-2);border-radius:12px;color:var(--pd-accent);font-size:14px;font-weight:700;cursor:pointer}
html.pd-light .nb-more>summary{color:#047857}
.nb-more>summary::-webkit-details-marker{display:none}
.nb-more .nb-opened,.nb-more[open] .nb-closed{display:none}
.nb-more[open] .nb-opened{display:inline}
.nb-more[open]>summary{margin-bottom:4px}
.nb-more[open]{display:flex;flex-direction:column}
.nb-more[open]>summary{order:9;margin-top:10px}
.nb-xp{display:grid;gap:6px;margin:6px 0 0;padding:0;list-style:none}
.nb-xp li{padding:7px 10px;border-radius:12px;background:var(--nb-chipbg,rgba(255,255,255,.04));border:1px solid var(--pd-line);line-height:1.7;font-size:14px}
.nb-xp .nb-chip{display:inline-block;max-width:none}
@media (max-width:420px){.nb-sec{padding:14px 13px 8px}.nb-ar{font-size:14.5px}}`;
  let css = false;
  function mountCss() {
    if (css) return; css = true;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  }
  window.pdNotes = { tx, ltr, section, items, text, count, mountCss, esc, stopSay, pod, pods };
})();
