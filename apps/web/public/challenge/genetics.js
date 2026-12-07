/* PharmaDuck — علم الوراثة الجزيئي · Molecular Genetics — window.pdGen (2026-12-06)
   Same engine as the other subject challenges (a copy of pathophys.js), on the site theme (--pd-*, html.pd-light). Tabs:
     learn — «الشرح»: the twelve chapters (genetics-data.js, PD_GEN_LESSONS), with animated scenes (scenes.js)
     past  — «أسئلة سابقة» (2026-12-06, owner: one questions tab, no levels): the mid and final exams of 2026
             (genetics-past.js), every chapter's questions (genetics-qbank.js + that chapter's exam questions), a random
             mix, a 25-question mock exam, mistakes review, stats. One question at a time with its explanation, no hearts.
             (The level fields in genetics-qbank.js are kept but no longer shown.)
     lab   — «طبّق معلوماتك»: the games (genetics-lab.js mounts them; data in genetics-games.js)
   pdGen.open({ tab: 'learn' | 'past' | 'lab', play: [ch] (opens that chapter's questions), lesson: ch }), pdGen.close(); host hook window.pdGenOnClose.
   Progress: pdq_prog (keys "gen.ch.l"), pdq_stats, pdq_wrong, pdq_flags, pdq_sound (shared with the other challenges);
   last tab: pdgn_tab; best score per set: pdgn_past; answered right: pdgn_done; summary for /challenges: pdgn_hub. */
(() => {
  if (window.pdGen) return;
  const PAST = window.PD_GEN_PAST || [];
  const BANK = (window.PD_GEN_QBANK || []).concat(PAST);
  const S = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  BANK.forEach((q) => { q.id = hash((q.src || '') + q.q); });   // a past question can repeat a stage question's wording
  const byId = Object.fromEntries(BANK.map((q) => [q.id, q]));


  const COURSES = {
    gen: { t: 'علم الوراثة الجزيئي', en: 'Molecular Genetics', d: 'من الـ DNA للبروتين: التضاعف، النسخ، الترجمة، التنظيم، الطفرات، الوراثة البشرية، والعلاج الجيني', ic: '🧬' }
  };
  // [icon, boss of level 4, short name for the guards of levels 1–3]
  const ICONS = { intro: ['⏳', 'شبح مندل', 'المقدمة'], dna: ['🧬', 'تنين الحلزون', 'الـ DNA'], rna: ['✉️', 'سيّد الرسائل', 'الـ RNA'],
    repl: ['🔗', 'ملك الشوكة', 'التضاعف'], transc: ['📝', 'عملاق البوليميراز', 'النسخ'], transl: ['⚙️', 'زعيم الريبوسوم', 'الترجمة'],
    cycle: ['🔄', 'وحش الورم', 'دورة الخلية'], reg: ['🎛️', 'سيّد الأوبرون', 'التنظيم'], human: ['👥', 'عملاق الكاريوتايب', 'الوراثة البشرية'],
    mut: ['⚡', 'الطافر الأكبر', 'الطفرات'], therapy: ['💉', 'سيّد النواقل', 'العلاج الجيني'], extra: ['🧪', 'حارس الجينوم', 'من خارج الشرائح'] };
  const CH = {};
  (window.PD_GEN_CHAPTERS || []).forEach((x) => { const m = ICONS[x.id] || ['📘', 'الزعيم', x.ar]; (CH[x.c] = CH[x.c] || []).push([x.id, x.t, x.ar, m[0], m[1], m[2]]); });
  Object.keys(COURSES).forEach((c) => { CH[c] = CH[c] || []; });
  const LV = [null,
    { t: 'الأساسيات', en: 'Basics', ic: '🌱' },
    { t: 'الآليات', en: 'Mechanisms', ic: '🧩' },
    { t: 'التطبيق', en: 'Applied', ic: '🧪' },
    { t: 'الزعيم', en: 'Boss', ic: '👑' }];
  const RANKS = [[0, 'طالب بأول محاضرة', '🥚'], [300, 'قارئ الكودونات', '🔤'], [1000, 'صيّاد الطفرات', '🔍'], [2500, 'مهندس الجينات', '🧬'], [5000, 'بروفيسور الوراثة الجزيئية', '🎓']];
  const chInfo = (c, id) => CH[c].find((x) => x[0] === id);
  const pool = (c, ch, l) => BANK.filter((q) => q.c === c && q.ch === ch && (l == null || q.l === l));

  /* ---------- pictures: small lazy WebP files; [w, h, Arabic caption, English name] ---------- */
  const IM = window.PD_GEN_IMG || {};
  // 2026-12-04: drawings under their sections (none yet for this subject), key «chapter.section»
  const FIGS = window.PD_GEN_FIGS || {};
  const figOf = (ch, i) => (FIGS[`${ch}.${i + 1}`] ? `<div class="pdgn-fig">${FIGS[`${ch}.${i + 1}`]}</div>` : '');
  const imUrl = (k) => (IM[k] && IM[k][4]) || `/challenge/genetics/${k}.webp`;
  const imTag = (k, cls) => { const m = IM[k]; return m ? `<img${cls ? ` class="${cls}"` : ''} src="${imUrl(k)}" width="${m[0]}" height="${m[1]}" loading="lazy" decoding="async" alt="${esc(m[3])}">` : ''; };
  // offline pictures (2026-12-01): give the picture addresses to the service worker (public/sw.js), which keeps them for offline use
  let picsAsked = false;
  function warmPics() {
    if (picsAsked || !navigator.onLine) return;
    try {
      if (!navigator.serviceWorker || (navigator.connection && navigator.connection.saveData)) return;
      const urls = Object.keys(IM).map(imUrl).filter((u) => /^https:\/\//.test(u));
      if (!urls.length) return;
      picsAsked = true;
      navigator.serviceWorker.ready.then((reg) => { if (reg.active) reg.active.postMessage({ type: 'pd-warm-imgs', urls }); }).catch(() => {});
    } catch (e) { /* a bonus: the pictures still load and get saved one by one */ }
  }
  const gallery = (keys) => { const ks = (keys || []).filter((k) => IM[k]); return ks.length ? `<div class="pdgn-gal">${ks.map((k) => `<figure class="pdgn-im"><button type="button" class="pdgn-imb" data-zoom="${k}" aria-label="تكبير الصورة: ${esc(IM[k][3])}">${imTag(k)}</button><figcaption><span dir="auto">${esc(IM[k][2])}</span><bdi dir="ltr">${esc(IM[k][3])}</bdi>${IM[k][4] ? '<small class="pdgn-credit">Wikimedia Commons</small>' : ''}</figcaption></figure>`).join('')}</div>` : ''; };
  // a picture inside a question: no caption until the answer is known (the caption could give it away)
  const qfig = (q) => (q.img && IM[q.img]) ? `<figure class="pdgn-qim"><button type="button" class="pdgn-imb" data-zoom="${q.img}" aria-label="تكبير الصورة">${imTag(q.img).replace(/alt="[^"]*"/, 'alt="صورة للسؤال"')}</button></figure>` : '';
  const qcap = (q) => (q.img && IM[q.img]) ? `<p class="pdgn-cap">🖼 <span dir="auto">${esc(IM[q.img][2])}</span> · <bdi dir="ltr">${esc(IM[q.img][3])}</bdi></p>` : '';

  let tab = 'learn';
  /* ---------- chapter lessons (lessons.js) ---------- */
  const LES = window.PD_GEN_LESSONS || {};
  const lessonOf = (c, ch) => LES[ch] || null;
  // 2026-12-04: lessons use the shared section format (notes-blocks.js): idea line + fixed blocks, Arabic and English kept apart
  const NB = window.pdNotes;
  NB && NB.mountCss();
  // lesson text: **x** = highlight; English runs are isolated so they read correctly inside Arabic sentences
  const LAT = /\([A-Za-z0-9α-ωΑ-Ω][^()\u0600-\u06FF]*\)|[A-Za-z0-9α-ωΑ-Ω][A-Za-z0-9α-ωΑ-Ω⁺⁻²³₂\-−/+.'’%()×→↑↓: ]*[A-Za-z0-9α-ωΑ-Ω⁺⁻²³₂%):]|[A-Za-zα-ωΑ-Ω]/g;
  const ptDir = () => 'rtl';   // lesson text is Arabic-led; English terms are isolated inside it
  function lt(str) {
    // one pass over the whole text; the **x** marks are kept per character, so a word that a mark splits
    // (**C**ellulose) stays ONE left-to-right run (two separate runs flipped their order inside Arabic text)
    let plain = '';
    const bold = [];
    String(str).split('**').forEach((p, i) => { plain += p; for (let k = 0; k < p.length; k++) bold.push(i % 2 === 1); });
    const seg = (a, b) => {
      let o = '', k = a;
      while (k < b) { let j = k; while (j < b && bold[j] === bold[k]) j++; const t = esc(plain.slice(k, j)); o += bold[k] ? `<mark>${t}</mark>` : t; k = j; }
      return o;
    };
    let out = '', last = 0;
    plain.replace(LAT, (m, at) => {
      out += seg(last, at);
      let pos = at;
      m.split(/(?<=\.) (?=[A-Z])/).forEach((x, n) => { if (n) { out += ' '; pos += 1; } out += `<bdi dir="ltr">${seg(pos, pos + x.length)}</bdi>`; pos += x.length; });
      last = at + m.length; return m;
    });
    return out + seg(last, plain.length);
  }
  // the lesson paragraph a question comes from (question field `sec`, 1-based), and its 1–3 points that share
  // the most terms with the question (the correct answer weighs double)
  const STOP = new Set('which what that this with from into than then they their there these those does used uses most more less both each other after before when should about because also only very such like over under called type types following true false except all none correct incorrect statement'.split(' '));
  const words = (t) => (String(t).toLowerCase().match(/[a-z0-9][a-z0-9\-]{2,}/g) || []).filter((w) => !STOP.has(w));
  function explainFor(q) {
    const L = lessonOf(q.c, q.ch); if (!L || !L.sec) return null;
    const s = L.sec[(q.sec || 1) - 1] || L.sec[0]; if (!s) return null;
    const key = new Map();
    words(q.q + ' ' + q.e).forEach((w) => key.set(w, Math.max(key.get(w) || 0, 1)));
    words(q.o[q.a]).forEach((w) => key.set(w, 2));
    const its = NB.items(s);
    const sc = its.map(({ text: t }, i) => {
      const tw = [...new Set(words(t))]; let v = 0;
      key.forEach((wt, w) => { if (tw.includes(w) || tw.some((x) => x.length > 4 && w.length > 4 && (x.startsWith(w.slice(0, 5)) || w.startsWith(x.slice(0, 5))))) v += wt; });
      return { i, v };
    });
    let pick = sc.filter((x) => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 3).map((x) => x.i).sort((a, b) => a - b);
    if (!pick.length) pick = its.slice(0, 2).map((_, i) => i);
    return { L, s, n: L.sec.indexOf(s) + 1, pick, its };
  }

  let prog = S.get('pdq_prog', {});         // "c.ch.l" -> stars (0-3)
  let stats = S.get('pdq_stats', { xp: 0, ans: 0, ok: 0, best: 0, wins: 0 });
  let wrong = S.get('pdq_wrong', []);        // ids
  let flags = S.get('pdq_flags', []);        // ids
  let sound = S.get('pdq_sound', true);
  const save = () => { writeHub(); S.set('pdq_prog', prog); S.set('pdq_stats', stats); S.set('pdq_wrong', wrong); S.set('pdq_flags', flags); };
  const ach = () => {};   // the site achievements belong to the Pharma Challenge
  const rank = () => { let r = RANKS[0], nx = null; RANKS.forEach((x, i) => { if (stats.xp >= x[0]) { r = x; nx = RANKS[i + 1] || null; } }); return { r, nx }; };
  const starsOf = (c, ch, l) => prog[`${c}.${ch}.${l}`] || 0;
  const unlockedLv = (c, ch, l) => l === 1 || starsOf(c, ch, l - 1) > 0;
  const chStars = (c, ch) => [1, 2, 3, 4].reduce((s, l) => s + starsOf(c, ch, l), 0);
  const courseStars = (c) => CH[c].reduce((s, x) => s + chStars(c, x[0]), 0);


  /* ---------- sound ---------- */
  let actx;
  function beep(type) {
    if (!sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const seq = { ok: [[660, 0], [880, .08]], bad: [[220, 0], [160, .1]], win: [[523, 0], [659, .1], [784, .2], [1047, .3]], lose: [[392, 0], [330, .15], [262, .3]] }[type];
      seq.forEach(([f, t]) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type === 'bad' || type === 'lose' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, actx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.12, actx.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t + 0.18);
        o.connect(g).connect(actx.destination); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + 0.2);
      });
    } catch (e) {}
  }

  /* ---------- styles ---------- */
  const css = `
  .pdgn{--ph-w:255,255,255;--ph-y:#FDE68A;--ph-mint:#A7F3D0;--ph-red:#FCA5A5;--ph-or:#FDBA74;
    position:fixed;inset:0;z-index:70;overflow:auto;overscroll-behavior:contain;color:var(--pd-text);color-scheme:dark;
    background:radial-gradient(1200px 600px at 85% -10%,rgba(52,211,153,.16),transparent 60%),radial-gradient(900px 500px at -10% 110%,rgba(163,230,53,.10),transparent 60%),var(--pd-bg);
    opacity:0;transform:scale(.985);transition:opacity .35s var(--pd-ease),transform .35s var(--pd-ease)}
  .pdgn.show{opacity:1;transform:none}
  .pdgn:focus{outline:none}
  .pdgn[hidden]{display:none}
  body.pdgn-lock{overflow:hidden}
  .pdgn-top{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:10px;padding:14px clamp(14px,3vw,28px);
    background:color-mix(in srgb,var(--pd-bg) 90%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--pd-line)}
  .pdgn-top h1{font-size:17px;font-weight:600;display:flex;gap:8px;align-items:center;margin-inline-end:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .pdgn-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--pd-line-2);background:var(--pd-glass);font-size:14px;transition:background .2s,border-color .2s,transform .2s}
  .pdgn-btn:hover{background:var(--pd-glass-2);border-color:rgba(52,211,153,.45)}
  .pdgn-btn.pri{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C;font-weight:600;border:0}
  .pdgn-btn.pri:hover{transform:translateY(-1px);box-shadow:0 10px 28px -10px rgba(52,211,153,.6)}
  .pdgn-btn[disabled]{opacity:.4;pointer-events:none}
  .pdgn-chip{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border-radius:999px;background:var(--pd-glass);border:1px solid var(--pd-line);font-size:13px;white-space:nowrap}
  .pdgn-lchip{height:auto;min-height:34px;max-width:100%;white-space:normal;flex-wrap:wrap;padding:6px 12px;line-height:1.5}   /* the lesson's course · chapter line wraps on phones (2026-11-30) */
  .pdgn-wrap{max-width:1040px;margin:0 auto;padding:clamp(18px,3vw,34px) clamp(14px,3vw,28px) 80px}
  .pdgn-hero{display:grid;grid-template-columns:1fr auto;gap:18px;align-items:center;padding:24px;border-radius:28px;border:1px solid var(--pd-line);background:linear-gradient(135deg,rgba(52,211,153,.10),rgba(var(--ph-w),.02))}
  .pdgn-hero h2{font-size:clamp(24px,4vw,34px);line-height:1.25}
  .pdgn-hero p{color:var(--pd-muted);margin-top:6px;font-size:15px}
  .pdgn-rank{text-align:center;min-width:150px}
  .pdgn-rank .ic{font-size:44px;display:block}
  .pdgn-rank b{display:block;margin-top:4px}
  .pdgn-rank small{color:var(--pd-faint);font-size:12px}
  .pdgn-xpbar{height:8px;border-radius:9px;background:rgba(var(--ph-w),.08);overflow:hidden;margin-top:8px}
  .pdgn-xpbar i{display:block;height:100%;background:linear-gradient(90deg,var(--pd-accent),var(--pd-accent-2));border-radius:9px}
  .pdgn-sec{margin-top:28px}
  .pdgn-sec h3{font-size:16px;color:var(--pd-muted);font-weight:500;margin-bottom:12px}
  .pdgn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
  .pdgn-card{position:relative;text-align:start;padding:20px;border-radius:22px;border:1px solid var(--pd-line);background:var(--pd-glass);transition:transform .25s var(--pd-ease),border-color .25s,box-shadow .25s;display:flex;flex-direction:column;gap:8px}
  .pdgn-card:hover{transform:translateY(-3px);border-color:rgba(52,211,153,.42);box-shadow:0 22px 50px -18px rgba(52,211,153,.28)}
  .pdgn-card .big{font-size:34px;line-height:1}
  .pdgn-card b{font-size:18px}
  .pdgn-card .en{font-size:13px;color:var(--pd-faint);direction:ltr;text-align:right}
  .pdgn-card p{font-size:13.5px;color:var(--pd-muted)}
  .pdgn-card .meta{display:flex;gap:10px;justify-content:space-between;font-size:12.5px;color:var(--pd-faint);margin-top:auto;padding-top:6px}
  .pdgn-mini{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
  .pdgn-mini .pdgn-card{flex-direction:row;align-items:center;gap:14px;padding:16px}
  .pdgn-mini .pdgn-card .big{font-size:28px}
  .pdgn-mini .pdgn-card span{font-size:12.5px;color:var(--pd-faint);display:block}
  .pdgn-ch{padding:18px;border-radius:22px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdgn-ch-head{display:flex;align-items:center;gap:12px;margin-bottom:14px}
  .pdgn-ch-head .big{font-size:30px}
  .pdgn-ch-head b{display:block;font-size:16px}
  .pdgn-ch-head span{display:block;font-size:12.5px;color:var(--pd-faint);direction:ltr;text-align:right}
  .pdgn-ch-head .st{margin-inline-start:auto;font-size:13px;color:var(--pd-accent-2);white-space:nowrap}
  .pdgn-lvls{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  .pdgn-lv{position:relative;padding:12px 6px 10px;border-radius:16px;border:1px solid var(--pd-line);background:rgba(var(--ph-w),.03);text-align:center;font-size:12px;line-height:1.35;transition:border-color .2s,background .2s,transform .2s}
  .pdgn-lv:hover{border-color:rgba(52,211,153,.5);background:rgba(52,211,153,.07);transform:translateY(-2px)}
  .pdgn-lv .ic{font-size:20px;display:block;margin-bottom:4px}
  .pdgn-lv .s{display:block;margin-top:5px;letter-spacing:1px;font-size:11px;color:var(--ph-y)}
  .pdgn-lv.boss{border-color:rgba(253,230,138,.28);background:rgba(253,230,138,.05)}
  .pdgn-lv.locked{opacity:.38;pointer-events:none}
  .pdgn-lv.locked .ic{filter:grayscale(1)}
  .pdgn-chs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
  /* chapter lessons */
  .pdgn-lbtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:44px;margin:-4px 0 12px;border-radius:999px;border:1px solid rgba(52,211,153,.45);background:rgba(52,211,153,.10);color:var(--ph-mint);font-size:13.5px;font-weight:600;transition:background .2s,transform .2s}
  .pdgn-lbtn:hover{background:rgba(52,211,153,.18);transform:translateY(-1px)}
  .pdgn-lbtn small{font-weight:400;color:var(--pd-faint)}
  .pdgn-lesson{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
  .pdgn-lsum{font-size:15px;color:var(--pd-muted);line-height:1.8}
  .pdgn-lsec{padding:16px 18px;border-radius:20px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdgn-lsec h3{display:flex;align-items:center;gap:8px;font-size:15px;margin-bottom:6px}
  .pdgn-lsec h3 .n{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:rgba(52,211,153,.14);color:var(--pd-accent-2);font-size:12px}
  .pdgn-pt{position:relative;padding-inline-start:16px;margin:9px 0;font-size:14.5px;line-height:1.85}
  .pdgn-pt::before{content:"";position:absolute;inset-inline-start:0;top:.75em;width:6px;height:6px;border-radius:50%;background:var(--pd-accent)}
  .pdgn-pt.hit{background:rgba(253,230,138,.07);border-radius:12px;padding:6px 10px 6px 10px;padding-inline-start:22px;outline:1px solid rgba(253,230,138,.35)}
  .pdgn-pt.hit::before{inset-inline-start:8px;top:calc(6px + .75em)}
  .pdgn-pt[dir=ltr]{text-align:left}
  .pdgn-lesson mark,.pdgn-xp mark{background:none;color:var(--ph-y);font-weight:600}
  .pdgn-lesson bdi,.pdgn-xp bdi{unicode-bidi:isolate}
  .pdgn-ltab{width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed}
  .pdgn-ltab th{font-weight:500;color:var(--pd-faint);text-align:start;padding:6px 6px 8px;font-size:12px}
  .pdgn-ltab td{padding:8px 6px;border-top:1px solid var(--pd-line);vertical-align:top;line-height:1.55;overflow-wrap:anywhere}
  .pdgn-ltab td:first-child{font-weight:600;direction:ltr;text-align:start}
  html[dir=rtl] .pdgn-ltab td:first-child{text-align:right}
  .pdgn-ltip{padding:14px 16px;border-radius:18px;background:rgba(253,230,138,.07);border:1px solid rgba(253,230,138,.3);font-size:14.5px;line-height:1.8}
  .pdgn-ltip > b{display:block;color:var(--ph-y);font-size:13px;margin-bottom:2px}
  .pdgn-xbtn{margin-top:10px;display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 14px;border-radius:999px;border:1px solid rgba(52,211,153,.45);background:rgba(52,211,153,.10);color:var(--ph-mint);font-size:13px;direction:rtl}
  .pdgn-xp{margin-top:10px;padding:12px 14px;border-radius:14px;border:1px dashed rgba(52,211,153,.45);background:rgba(52,211,153,.05);direction:rtl;text-align:right;font-size:14px;line-height:1.8;color:var(--pd-text,#EAF7F0);animation:pdgnIn .3s var(--pd-ease)}
  html[dir=ltr] .pdgn-xbtn{direction:ltr;text-align:left}
  .pdgn-xp[dir=rtl]{direction:rtl;text-align:right}
  .pdgn-xp small{display:block;color:var(--pd-faint);font-size:12px;margin-bottom:2px}
  .pdgn-xp .pdgn-pt{font-size:14px;margin:6px 0}
  @media (max-width:640px){.pdgn-lsec{padding:14px}.pdgn-pt{font-size:14px}.pdgn-ltab{font-size:12.5px}}
  /* battle */
  .pdgn-arena{position:relative;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;padding:18px 20px;border-radius:26px;border:1px solid var(--pd-line);background:linear-gradient(180deg,rgba(52,211,153,.07),rgba(var(--ph-w),.02));overflow:hidden}
  .pdgn-arena.boss{background:linear-gradient(180deg,rgba(253,230,138,.09),rgba(var(--ph-w),.02));border-color:rgba(253,230,138,.22)}
  .pdgn-fighter{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}
  .pdgn-fighter .av{font-size:clamp(46px,9vw,72px);line-height:1;filter:drop-shadow(0 10px 24px rgba(0,0,0,.45));transition:transform .2s}
  .pdgn-fighter .nm{font-size:13px;color:var(--pd-muted);text-align:center}
  .pdgn-vs{font-weight:700;color:var(--pd-faint);font-size:14px}
  .pdgn-hp{width:min(220px,100%);height:12px;border-radius:9px;background:rgba(var(--ph-w),.08);overflow:hidden;border:1px solid var(--pd-line)}
  .pdgn-hp i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#F87171,#FB923C);transition:width .5s var(--pd-ease)}
  .pdgn-hearts{font-size:20px;letter-spacing:2px;min-height:26px}
  .pdgn-hearts .lost{filter:grayscale(1);opacity:.3}
  .hit{animation:pdgnHit .45s}
  @keyframes pdgnHit{0%,100%{transform:none}20%{transform:translateX(-10px) rotate(-6deg)}40%{transform:translateX(9px) rotate(5deg)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
  .lunge{animation:pdgnLunge .4s}
  @keyframes pdgnLunge{50%{transform:translateX(-26px) scale(1.12)}}
  .pdgn-flash{position:absolute;inset:0;pointer-events:none;opacity:0}
  .pdgn-flash.red{background:radial-gradient(circle,rgba(248,113,113,.35),transparent 70%);animation:pdgnFl .5s}
  .pdgn-flash.green{background:radial-gradient(circle,rgba(52,211,153,.30),transparent 70%);animation:pdgnFl .5s}
  @keyframes pdgnFl{30%{opacity:1}100%{opacity:0}}
  .pdgn-dmg{position:absolute;font-weight:800;font-size:22px;pointer-events:none;animation:pdgnDmg 1s forwards;text-shadow:0 2px 10px rgba(0,0,0,.6)}
  @keyframes pdgnDmg{0%{opacity:0;transform:translateY(10px) scale(.7)}20%{opacity:1;transform:translateY(0) scale(1.15)}100%{opacity:0;transform:translateY(-46px) scale(1)}}
  .pdgn-status{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0 10px}
  .pdgn-status .grow{flex:1}
  .pdgn-prog{height:6px;border-radius:9px;background:rgba(var(--ph-w),.07);overflow:hidden;margin-bottom:14px}
  .pdgn-prog i{display:block;height:100%;background:var(--pd-accent);transition:width .4s var(--pd-ease)}
  .pdgn-combo{color:var(--ph-or);font-weight:600}
  .pdgn-combo.hot{animation:pdgnPulse .6s}
  @keyframes pdgnPulse{50%{transform:scale(1.18)}}
  .pdgn-q{direction:ltr;text-align:left;padding:22px;border-radius:24px;border:1px solid var(--pd-line);background:rgba(var(--ph-w),.04);font-family:'Readex Pro',system-ui,sans-serif}
  .pdgn-q .tags{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;direction:rtl;justify-content:flex-end}
  .pdgn-q .tag{font-size:11.5px;padding:3px 10px;border-radius:999px;background:rgba(var(--ph-w),.06);color:var(--pd-muted)}
  .pdgn-q .tag.ex{background:rgba(253,230,138,.12);color:var(--ph-y)}
  .pdgn-q h4{font-size:clamp(16px,2.2vw,19px);font-weight:500;line-height:1.55;margin-bottom:16px}
  .pdgn-opts{display:grid;gap:10px}
  .pdgn-opt{display:flex;align-items:center;gap:12px;text-align:left;padding:13px 14px;border-radius:16px;border:1px solid var(--pd-line-2);background:rgba(var(--ph-w),.03);font-size:15px;line-height:1.45;transition:background .15s,border-color .15s,transform .15s}
  .pdgn-opt:hover:not([disabled]){background:rgba(52,211,153,.08);border-color:rgba(52,211,153,.5);transform:translateX(3px)}
  .pdgn-opt .k{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:rgba(var(--ph-w),.07);font-size:13px;font-weight:600}
  .pdgn-opt[disabled]{cursor:default}
  .pdgn-opt.ok{background:rgba(52,211,153,.16);border-color:var(--pd-accent)}
  .pdgn-opt.ok .k{background:var(--pd-accent);color:#06110C}
  .pdgn-opt.no{background:rgba(248,113,113,.14);border-color:#F87171}
  .pdgn-opt.no .k{background:#F87171;color:#1a0606}
  .pdgn-opt.gone{opacity:.18;pointer-events:none}
  .pdgn-opt.pick{background:rgba(52,211,153,.10);border-color:rgba(52,211,153,.6)}
  .pdgn-fb{margin-top:14px;padding:16px 18px;border-radius:18px;border:1px solid var(--pd-line);background:rgba(var(--ph-w),.035);direction:ltr;text-align:left;animation:pdgnIn .3s var(--pd-ease)}
  .pdgn-fb.ok{border-color:rgba(52,211,153,.45)}
  .pdgn-fb.no{border-color:rgba(248,113,113,.45)}
  .pdgn-fb b{display:block;margin-bottom:4px;direction:rtl;text-align:right}
  .pdgn-fb .ans{font-size:14px;color:var(--pd-accent-2);margin-bottom:4px}
  .pdgn-fb p{font-size:14px;color:var(--pd-muted)}
  @keyframes pdgnIn{from{opacity:0;transform:translateY(8px)}}
  .pdgn-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}
  .pdgn-actions .grow{flex:1}
  .pdgn-tool.on{border-color:var(--ph-red);color:var(--ph-red)}
  .pdgn-result{text-align:center;padding:30px 20px;border-radius:28px;border:1px solid var(--pd-line);background:linear-gradient(180deg,rgba(52,211,153,.10),rgba(var(--ph-w),.02))}
  .pdgn-result.lose{background:linear-gradient(180deg,rgba(248,113,113,.10),rgba(var(--ph-w),.02))}
  .pdgn-result .big{font-size:64px;line-height:1}
  .pdgn-result h2{font-size:28px;margin-top:10px}
  .pdgn-result .stars{font-size:38px;letter-spacing:6px;margin:10px 0}
  .pdgn-result .stars .off{filter:grayscale(1);opacity:.25}
  .pdgn-kpis{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:16px 0 4px}
  .pdgn-kpis div{min-width:110px;padding:12px;border-radius:16px;background:rgba(var(--ph-w),.05);border:1px solid var(--pd-line)}
  .pdgn-kpis b{display:block;font-size:22px}
  .pdgn-kpis span{font-size:12px;color:var(--pd-faint)}
  .pdgn-review{margin-top:22px;display:grid;gap:10px}
  .pdgn-rv{direction:ltr;text-align:left;padding:14px 16px;border-radius:16px;border:1px solid var(--pd-line);background:rgba(var(--ph-w),.03);font-size:14px}
  .pdgn-rv .q{margin-bottom:6px}
  .pdgn-rv .y{color:var(--ph-red)}
  .pdgn-rv .c{color:var(--pd-accent-2)}
  .pdgn-rv p{color:var(--pd-muted);margin-top:4px;font-size:13.5px}
  .pdgn-form{display:grid;gap:16px;padding:22px;border-radius:24px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdgn-form label{font-size:14px;color:var(--pd-muted);display:block;margin-bottom:8px}
  .pdgn-seg{display:flex;flex-wrap:wrap;gap:8px}
  .pdgn-seg button{height:44px;padding:0 14px;border-radius:999px;border:1px solid var(--pd-line-2);font-size:13.5px}
  .pdgn-seg button.on{background:rgba(52,211,153,.16);border-color:var(--pd-accent);color:var(--pd-text)}
  .pdgn-timer{font-variant-numeric:tabular-nums}
  .pdgn-timer.low{color:var(--ph-red)}
  .pdgn-note{font-size:12.5px;color:var(--pd-faint);margin-top:18px;line-height:1.7}
  .pdgn-empty{text-align:center;color:var(--pd-muted);padding:40px 10px}
  @media (max-width:640px){.pdgn-hero{grid-template-columns:1fr}.pdgn-rank{text-align:start;display:flex;align-items:center;gap:12px}.pdgn-rank .ic{font-size:36px}.pdgn-lvls{gap:6px}.pdgn-lv{font-size:11px;padding:10px 3px}.pdgn-top .hide-xs{display:none}}
  @media (prefers-reduced-motion:reduce){.pdgn *{animation:none!important;transition:none!important}}
  `;
  const st = document.createElement('style'); st.textContent = css + `
  .pdgn-fig{margin:10px auto 2px;max-width:440px;background:var(--pd-bg-2);border:1px solid var(--pd-line);border-radius:14px;padding:6px;direction:ltr}
  .pdgn-fig svg{width:100%;height:auto;display:block}
  .pdgn-fig .t{fill:var(--pd-text)}.pdgn-fig .e{fill:var(--pd-muted)}.pdgn-fig .s{stroke:var(--pd-muted);fill:none}
  .pdgn-fig .f{fill:var(--pd-text);fill-opacity:.05;stroke:var(--pd-line-2)}.pdgn-fig .w{fill:#fff}.pdgn-fig .gap{fill:var(--pd-bg-2)}.pdgn-fig .dot{fill:var(--pd-muted)}
  .nb-sec .pdgn-fig{margin-top:14px}
  .pdgn-tw{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:8px}
  .pdgn-atab{table-layout:auto;min-width:420px}
  .pdgn-atab td:first-child{direction:rtl}
  .pdgn-lsec{scroll-margin-top:80px}
  .pdgn-lsec.hit{border-color:rgba(253,230,138,.55);box-shadow:0 0 0 3px rgba(253,230,138,.14)}
  .pdgn-xp .pdgn-fig{max-width:360px}
  .pdgn-more{margin-top:6px}
  .pdgn-more summary{cursor:pointer;display:inline-flex;align-items:center;min-height:44px;color:var(--pd-accent-2);font-size:13.5px;font-weight:600}
  .pdgn-tabs{display:flex;gap:8px;margin-top:22px;padding:5px;border-radius:999px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdgn-tab{flex:1;height:46px;border-radius:999px;font-size:14.5px;font-weight:600;color:var(--pd-muted);transition:background .2s,color .2s}
  .pdgn-tab[aria-selected=true]{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C}
  .pdgn-gal{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;direction:ltr}
  .pdgn-im{margin:0;flex:1 1 220px;max-width:340px;display:flex;flex-direction:column;gap:5px}
  .pdgn-imb{display:block;width:100%;padding:0;border-radius:12px;overflow:hidden;background:#fff;border:1px solid var(--pd-line);cursor:zoom-in}
  .pdgn-imb img{display:block;width:100%;height:auto;background:#fff}
  .pdgn-credit{display:block;font-size:11px;color:var(--pd-faint);margin-top:2px}
  .pdgn-im figcaption{display:flex;flex-direction:column;gap:1px;font-size:12px;line-height:1.45;color:var(--pd-muted);text-align:center}
  .pdgn-im figcaption bdi{color:var(--pd-faint);font-size:11px}
  .pdgn-qim{margin:0 auto 14px;max-width:290px;direction:ltr}
  .pdgn-cap{margin-top:8px;font-size:13px;color:var(--pd-accent-2);direction:rtl;text-align:right}
  .pdgn-zoom{position:fixed;inset:0;z-index:5;display:grid;place-items:center;padding:18px;background:rgba(3,10,7,.86);backdrop-filter:blur(6px);animation:pdgnIn .2s var(--pd-ease)}
  .pdgn-zoom figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:10px;max-width:min(94vw,640px)}
  .pdgn-zoom img{display:block;width:min(94vw,560px);max-height:72vh;object-fit:contain;background:#fff;border-radius:16px}
  .pdgn-zoom figcaption{color:#fff;font-size:14px;text-align:center}
  .pdgn-zoom .pdgn-btn{position:absolute;top:14px;inset-inline-end:14px}
  .pdgn-qzcard{padding:20px;border-radius:24px;border:1px solid var(--pd-line);background:var(--pd-glass);display:grid;gap:16px}
  .pdgn-qzcard h3{font-size:19px}
  .pdgn-qzcard p{font-size:14px;color:var(--pd-muted);line-height:1.8}
  .pdgn-qzcard label{font-size:14px;color:var(--pd-muted);display:block;margin-bottom:8px}
  .pdgn-best{display:flex;gap:10px;flex-wrap:wrap}
  html.pd-light .pdgn{--ph-w:11,42,28;--ph-y:#92400E;--ph-mint:#047857;--ph-red:#B91C1C;--ph-or:#C2410C;color-scheme:light;
    background:radial-gradient(1200px 600px at 85% -10%,rgba(52,211,153,.14),transparent 60%),radial-gradient(900px 500px at -10% 110%,rgba(163,230,53,.10),transparent 60%),var(--pd-bg)}
  html.pd-light .pdgn-card,html.pd-light .pdgn-ch,html.pd-light .pdgn-lsec,html.pd-light .pdgn-form,html.pd-light .pdgn-q{background:#fff;box-shadow:0 10px 30px -22px rgba(16,90,60,.45)}
  html.pd-light .pdgn-card:hover{box-shadow:0 18px 40px -20px rgba(16,90,60,.35)}
  html.pd-light .pdgn-hero{background:linear-gradient(135deg,rgba(52,211,153,.14),#fff)}
  html.pd-light .pdgn-lv.boss{background:rgba(250,204,21,.10);border-color:rgba(202,138,4,.35)}
  html.pd-light .pdgn-pt.hit,html.pd-light .pdgn-ltip{background:rgba(250,204,21,.12);outline-color:rgba(202,138,4,.4);border-color:rgba(202,138,4,.4)}
  html.pd-light .pdgn-lsec.hit{border-color:rgba(202,138,4,.55);box-shadow:0 0 0 3px rgba(250,204,21,.18)}
  html.pd-light .pdgn-arena{background:linear-gradient(180deg,rgba(52,211,153,.12),#fff)}
  html.pd-light .pdgn-arena.boss{background:linear-gradient(180deg,rgba(250,204,21,.16),#fff);border-color:rgba(202,138,4,.3)}
  html.pd-light .pdgn-result{background:linear-gradient(180deg,rgba(52,211,153,.14),#fff)}
  html.pd-light .pdgn-result.lose{background:linear-gradient(180deg,rgba(248,113,113,.14),#fff)}
  html.pd-light .pdgn-opt.ok{background:rgba(5,150,105,.14);border-color:#059669}
  html.pd-light .pdgn-opt.no{background:rgba(220,38,38,.10);border-color:#DC2626}
  html.pd-light .pdgn-opt.no .k{background:#DC2626;color:#fff}
  html.pd-light .pdgn-xbtn,html.pd-light .pdgn-lbtn{background:rgba(5,150,105,.08);border-color:rgba(5,150,105,.4)}
  html.pd-light .pdgn-xp{background:rgba(5,150,105,.05);border-color:rgba(5,150,105,.4)}
  html.pd-light .pdgn-hp i{background:linear-gradient(90deg,#DC2626,#EA580C)}
  .pdgn-lead{color:var(--pd-muted);font-size:14.5px;line-height:1.8;margin:0 0 14px}
  .pdgn-learn{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
  .pdgn-lcard p{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;line-height:1.7}
  .pdgn-lcard .pdgn-secs{text-align:right;font-size:12.5px}
  .pdgn-toc{display:flex;flex-wrap:wrap;gap:6px}
  .pdgn-toc button{font:inherit;cursor:pointer;padding:6px 11px;border-radius:99px;border:1px solid var(--pd-line-2);background:var(--pd-glass);color:inherit;text-decoration:none;font-size:13px;line-height:1.5}
  .pdgn-toc button b{color:var(--pd-accent);margin-inline-end:2px}
  html.pd-light .pdgn-toc button{font:inherit;cursor:pointer;background:#fff}
  .pdgn-xp .nb-sec{margin-top:8px;padding:12px;border:0;box-shadow:none;background:transparent}
  .pdgn-e{direction:rtl;text-align:right;line-height:1.85}
  .pdgn-e mark{background:none;color:var(--ph-y);font-weight:600}
  .pdgn-e bdi{unicode-bidi:isolate}
  .pdgn-tab{min-width:0;padding:0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  @media (max-width:420px){.pdgn-tab{font-size:13px}}`; document.head.append(st);

  /* ---------- root ---------- */
  const root = document.createElement('div');
  root.className = 'pdgn'; root.id = 'pdgnys'; root.hidden = true; root.tabIndex = -1;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'علم الوراثة الجزيئي');
  document.body.append(root);
  let view = 'home', cur = {}, battle = null, exam = null, timerId = 0, lastFocus = null;

  const X_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const BACK_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';

  function top(title, backTo) {
    const { r } = rank();
    return `<header class="pdgn-top">
      ${backTo ? `<button type="button" class="pdgn-btn" data-go="${backTo}" aria-label="رجوع">${BACK_ICON}<span class="hide-xs">رجوع</span></button>` : ''}
      <h1>${title}</h1>
      <span class="pdgn-chip hide-xs" title="رتبتك">${r[2]} ${r[1]}</span>
      <span class="pdgn-chip hide-xs" title="نقاط الخبرة">✨ ${stats.xp} XP</span>
      <button type="button" class="pdgn-btn" data-act="sound" aria-label="${sound ? 'كتم الصوت' : 'تشغيل الصوت'}">${sound ? '🔊' : '🔇'}</button>
      <button type="button" class="pdgn-btn" data-act="close" aria-label="إغلاق اللعبة">${X_ICON}</button>
    </header>`;
  }
  // focus stays inside the challenge after every screen change, so Escape and the 1–4 / A–D keys keep working
  function paint(html) { stopTimer(); root.innerHTML = html; root.scrollTop = 0; const f = root.querySelector('[data-autofocus]'); (f || root).focus({ preventScroll: true }); }

  /* summary read by the /challenges page (stars per course, rank, the next level to play) */
  function hubNext(c0) {
    const order = c0 && CH[c0] ? [c0].concat(Object.keys(COURSES).filter((x) => x !== c0)) : Object.keys(COURSES);
    for (const c of order) for (const x of CH[c]) for (const l of [1, 2, 3, 4]) if (unlockedLv(c, x[0], l) && !starsOf(c, x[0], l)) return { c, ch: x[0], l, label: `${x[2]} · ${LV[l].t}` };
    return null;
  }
  function writeHub() {
    try {
      S.set('pdgn_done', done);
      const { r } = rank();
      S.set('pdgn_hub', { courses: { gen: { s: done.filter((id) => byId[id]).length, max: BANK.length, next: null } }, next: null, xp: stats.xp, rank: r[1], ric: r[2], t: Date.now() });
    } catch (e) { /* storage may be blocked */ }
  }


  /* ---------- views ---------- */
  const tabsHtml = () => `<div class="pdgn-tabs" role="tablist" aria-label="أقسام التحدي">
      <button type="button" role="tab" class="pdgn-tab" id="pdgnTabLearn" aria-selected="${tab === 'learn'}" aria-controls="pdgnPanel" data-tab="learn">📖 الشرح</button>
      <button type="button" role="tab" class="pdgn-tab" id="pdgnTabPast" aria-selected="${tab === 'past'}" aria-controls="pdgnPanel" data-tab="past">📄 أسئلة سابقة</button>
      <button type="button" role="tab" class="pdgn-tab" id="pdgnTabLab" aria-selected="${tab === 'lab'}" aria-controls="pdgnPanel" data-tab="lab">🧠 ألعاب</button></div>`;

  function chapterCards(c) {
    return CH[c].map(([id, en, ar, ic]) => {
      const lv = [1, 2, 3, 4].map((l) => {
        const s = starsOf(c, id, l), open = unlockedLv(c, id, l), n = Math.max(5, Math.min(8, pool(c, id, l).length));
        return `<button type="button" class="pdgn-lv${l === 4 ? ' boss' : ''}${open ? '' : ' locked'}" data-play="${c}|${id}|${l}" ${open ? '' : 'disabled aria-disabled="true"'} aria-label="${LV[l].t}${open ? '' : ' (مقفلة)'}">
          <span class="ic" aria-hidden="true">${open ? LV[l].ic : '🔒'}</span>${LV[l].t}<span class="s" aria-label="${s} نجوم">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</span><span class="sr-only">${n} أسئلة</span></button>`;
      }).join('');
      const les = '';   // 2026-12-04: the lecture notes live in the «الشرح» tab only; no second copy on the question cards
      return `<div class="pdgn-ch"><div class="pdgn-ch-head"><span class="big" aria-hidden="true">${ic}</span><div><b>${ar}</b><span>${en}</span></div><span class="st">⭐ ${chStars(c, id)}/12</span></div>${les}<div class="pdgn-lvls">${lv}</div></div>`;
    }).join('');
  }

  /* ---------- «الشرح» tab: one card per lecture ---------- */
  function learnPanel() {
    const c = 'gen';
    return `<p class="pdgn-lead">ملخّص كل محاضرة من الشرائح، بالعربي والمصطلحات بالإنجليزي، وبجانب كل نقطة رقم شريحتها. وين في عملية بتنفهم أحسن بالحركة، في زر «▶ شوف كيف بيصير». اقرأ المحاضرة، وبعدين روح لتبويب «الأسئلة».</p>
      <div class="pdgn-learn">${CH[c].map(([id, en, ar, ic]) => {
        const L = lessonOf(c, id); if (!L) return '';
        const pts = L.sec.reduce((a, x) => a + NB.count(x), 0), st = chStars(c, id);
        return `<button type="button" class="pdgn-card pdgn-lcard" data-lesson="${c}|${id}">
          <span class="big" aria-hidden="true">${ic}</span><b>${ar}</b><span class="en">${esc(en)}</span>
          <p class="pdgn-secs">${L.sec.map((x) => esc(x.h)).join(' · ')}</p>
          <span class="meta"><span>${L.sec.length} أقسام · ${pts} معلومة</span><span>${st ? `⭐ ${st}/12` : `${pool(c, id).length} سؤال`}</span></span></button>`;
      }).join('')}</div>`;
  }

  /* ---------- «طبّق معلوماتك» tab: the games (genetics-lab.js) ---------- */
  const LAB = window.PD_GEN_LAB;
  const labPanel = () => (LAB ? '<div id="pdgnLab"></div>' : '<p class="pdgn-note">الألعاب ما انحمّلت، جرّب تحدّث الصفحة.</p>');
  function mountLab() { const el = root.querySelector('#pdgnLab'); if (el && LAB) LAB.mount(el, { esc, lt, sound: () => sound }); }

  /* ---------- «أسئلة سابقة» tab: mid and final 2026 (genetics-past.js) ---------- */
  const SRC = { mid: ['ميد 2026', '📝'], final: ['فاينل 2026', '🎓'] };
  let pastBest = S.get('pdgn_past', {});
  /* 2026-12-06 (owner): one tab «أسئلة سابقة» holds every question — no levels. The two exams, then each chapter's
     questions (the reference bank and the exam questions of that chapter together), then the mixed modes. */
  const chQs = (id) => BANK.filter((q) => q.ch === id);
  let done = S.get('pdgn_done', []);           // ids answered right at least once (progress on /challenges)
  function pastPanel() {
    const c = 'gen';
    const best = (k) => (pastBest[k] != null ? `🏅 ${pastBest[k]}%` : 'ما جرّبته لسا');
    const card = (k, t, ic, n, d) => `<button type="button" class="pdgn-card" data-past="${k}"><span class="big" aria-hidden="true">${ic}</span><b>${t}</b>
      <p>${d}</p><span class="meta"><span>${n} سؤال</span><span>${best(k)}</span></span></button>`;
    const n = (k) => PAST.filter((q) => q.src === k).length;
    const nWrong = wrong.filter((id) => byId[id] && byId[id].c === c).length;
    const acc = stats.ans ? Math.round((stats.ok / stats.ans) * 100) : 0;
    const chCards = CH[c].map(([id, en, ar, ic]) => {
      const qs = chQs(id), right = qs.filter((q) => done.includes(q.id)).length;
      return `<button type="button" class="pdgn-card" data-past="ch:${id}"><span class="big" aria-hidden="true">${ic}</span><div><b>${ar}</b><span>${qs.length} سؤال · ✓ ${right}${pastBest['ch:' + id] != null ? ` · 🏅 ${pastBest['ch:' + id]}%` : ''}</span></div></button>`;
    }).join('');
    return `<p class="pdgn-lead">كل الأسئلة هون: امتحانات 2026 زي ما إجت، وأسئلة كل شابتر. بعد كل سؤال التوضيح ورقم الشريحة. ما في قلوب، وكل غلطة بتنحفظ لتراجعها.</p>
      <section class="pdgn-sec" style="margin-top:0"><h3>امتحانات 2026</h3><div class="pdgn-grid">
        ${card('mid', 'امتحان الميد 2026', '📝', n('mid'), 'التركيب، الـ RNA، التضاعف والترجمة')}
        ${card('final', 'امتحان الفاينل 2026', '🎓', n('final'), 'كل المادة، ومعها microarrays وجينات السرطان والـ RNAi')}
      </div></section>
      <section class="pdgn-sec"><h3>حسب الشابتر</h3><div class="pdgn-mini">${chCards}</div></section>
      <section class="pdgn-sec"><h3>أوضاع أخرى</h3><div class="pdgn-mini">
        <button type="button" class="pdgn-card" data-past="mix"><span class="big" aria-hidden="true">🎲</span><div><b>خلطة عشوائية</b><span>20 سؤال من كل المادة</span></div></button>
        <button type="button" class="pdgn-card" data-go="examSetup"><span class="big" aria-hidden="true">📝</span><div><b>امتحان تجريبي</b><span>${EXAM_N} سؤال، بوقت، والنتيجة بالآخر</span></div></button>
        <button type="button" class="pdgn-card" data-go="mistakes"><span class="big" aria-hidden="true">🔁</span><div><b>راجع أخطاءك</b><span>${nWrong ? `${nWrong} سؤال بانتظارك` : 'ما في أخطاء محفوظة لسا'}</span></div></button>
        <button type="button" class="pdgn-card" data-go="stats"><span class="big" aria-hidden="true">📊</span><div><b>إحصائياتي</b><span>${stats.ans} إجابة · دقة ${acc}% · ✓ ${done.length}/${BANK.length}</span></div></button>
      </div></section>`;
  }
  function startPast(k) {
    let set, title;
    if (k === 'mix') { set = shuffle(BANK).slice(0, 20); title = '🎲 خلطة عشوائية'; }
    else if (k.startsWith('ch:')) { const id = k.slice(3), info = chInfo('gen', id); if (!info) return; set = shuffle(chQs(id)); title = `${info[3]} ${info[2]}`; }
    else { set = PAST.filter((q) => q.src === k); title = `📄 ${SRC[k][0]}`; }
    if (!set.length) return;
    startBattle(null, null, 0, { practice: true, set, mode: 'past', key: k, title });
  }

  function renderHome(t) {
    view = 'home'; if (t) { tab = t; S.set('pdgn_tab', t); }
    const c = 'gen';
    const { r, nx } = rank();
    const pct = nx ? Math.round(((stats.xp - r[0]) / (nx[0] - r[0])) * 100) : 100;
    const acc = stats.ans ? Math.round((stats.ok / stats.ans) * 100) : 0;
    const nWrong = wrong.filter((id) => byId[id] && byId[id].c === c).length;
    const panel = tab === 'learn' ? learnPanel() : tab === 'lab' ? labPanel() : pastPanel();
    paint(`${top('🧬 علم الوراثة الجزيئي')}
    <div class="pdgn-wrap">
      <section class="pdgn-hero">
        <div><h2>من الـ DNA للبروتين، ومن الطفرة للمرض</h2>
        <p>${CH[c].length} شابتر بشرح ومشاهد متحركة، ${BANK.length} سؤال (منهم ${PAST.length} من الميد والفاينل)، وألعاب.</p></div>
        <div class="pdgn-rank"><span class="ic" aria-hidden="true">${r[2]}</span><div><b>${r[1]}</b>
          <small>${nx ? `${nx[0] - stats.xp} XP للرتبة التالية: ${nx[1]}` : 'وصلت لأعلى رتبة!'}</small>
          <div class="pdgn-xpbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div></div>
      </section>
      ${tabsHtml()}
      <section class="pdgn-sec" id="pdgnPanel" role="tabpanel" aria-labelledby="pdgnTab${tab === 'learn' ? 'Learn' : tab === 'lab' ? 'Lab' : 'Past'}" style="margin-top:18px">${panel}</section>
      <p class="pdgn-note">الشرح من شرائح المادة (320 صفحة)، والرقم جنب كل نقطة وكل توضيح هو رقم الصفحة بالملف. الشابتر الأخير «من خارج الشرائح» لمواضيع إجت بالفاينل وما إلها شرائح. أسئلة الشابترات بأسلوب كتب الأسئلة المعروفة بس بصياغتنا، وأسئلة الميد والفاينل زي ما إجت. إذا شكّيت بسؤال اضغط 🚩.</p>
    </div>`);
    if (tab === 'lab') mountLab();
  }
  const renderCourse = () => renderHome('past');

  function renderLesson(c, ch, hit) {
    const L = lessonOf(c, ch); if (!L) return renderHome('learn');
    view = 'lesson'; cur.c = c;
    const [, en, ar, ic] = chInfo(c, ch);
    const firstOpen = [1, 2, 3, 4].find((l) => unlockedLv(c, ch, l) && !starsOf(c, ch, l)) || 1;
    const toc = `<nav class="pdgn-toc" aria-label="أقسام المحاضرة">${L.sec.map((s, i) => `<button type="button" data-sec="${i + 1}"><b>${i + 1}</b> ${esc(s.h)}</button>`).join('')}</nav>`;
    const secs = (L.sec || []).map((s, i) => NB.section(s, { n: i + 1, id: `pdgnSec${i + 1}`, hit: hit === i + 1, after: figOf(ch, i) })).join('');
    paint(`${top(`📖 ${ar}`, 'learnBack')}
    <div class="pdgn-wrap"><article class="pdgn-lesson" dir="rtl">
      <div><span class="pdgn-chip pdgn-lchip">${ic} ${COURSES[c].t} · <span dir="ltr">${esc(en)}</span></span></div>
      <p class="pdgn-lsum" data-noi18n>${NB.tx(L.sum)}</p>
      ${toc}
      ${secs}
      ${L.tip ? `<div class="pdgn-ltip"><b>💡 حيلة حفظ</b><span data-noi18n>${NB.tx(L.tip)}</span></div>` : ''}
      <div class="pdgn-actions" style="justify-content:center"><button type="button" class="pdgn-btn pri" data-past="ch:${ch}">أسئلة الشابتر ←</button><button type="button" class="pdgn-btn" data-go="learnBack">كل المحاضرات</button></div>
    </article></div>`);
    if (hit) { const el = document.getElementById(`pdgnSec${hit}`); el && setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60); }
  }

  function zoomImg(k) {
    const m = IM[k]; if (!m) return;
    const z = document.createElement('div'); z.className = 'pdgn-zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', m[3]);
    z.innerHTML = `<button type="button" class="pdgn-btn" data-act="zoomclose" aria-label="إغلاق">${X_ICON}</button><figure><img src="${imUrl(k)}" alt="${esc(m[3])}"><figcaption><span dir="auto">${esc(m[2])}</span> · <bdi dir="ltr">${esc(m[3])}</bdi></figcaption></figure>`;
    root.append(z); const b = z.querySelector('button'); b && b.focus({ preventScroll: true });
  }
  const closeZoom = () => { const z = root.querySelector('.pdgn-zoom'); if (z) { z.remove(); return true; } return false; };

  /* ---------- battle ---------- */
  function buildSet(c, ch, l) {
    let set = shuffle(pool(c, ch, l));
    if (set.length < 5) {
      const near = [l - 1, l + 1, l - 2, l + 2, l - 3, l + 3].filter((x) => x >= 1 && x <= 4);
      for (const x of near) { if (set.length >= 5) break; set = set.concat(shuffle(pool(c, ch, x)).slice(0, 5 - set.length)); }
    }
    return set.slice(0, 8);
  }
  function prepQ(q) {
    const idx = q.o.map((_, i) => i);
    const order = q.fix ? idx : shuffle(idx);
    return { q, order, answer: order.indexOf(q.a) };
  }
  function startBattle(c, ch, l, opts = {}) {
    const set = opts.set || buildSet(c, ch, l);
    if (!set.length) return;
    battle = { c, ch, l, mode: opts.mode || '', key: opts.key || '', title: opts.title || '', practice: !!opts.practice, items: set.map(prepQ), i: 0, hearts: opts.practice ? Infinity : 3, maxHearts: 3, combo: 0, best: 0, ok: 0, xp: 0, fifty: !opts.practice, answered: false, log: [] };
    view = 'battle'; renderBattle();
  }
  function bossName(b) {
    if (b.mode === 'past') return 'الممتحِن';
    if (b.practice) return 'وحش الأخطاء';
    const info = chInfo(b.c, b.ch);
    return b.l === 4 ? info[4] : `حارس ${info[5]}`;
  }
  function renderBattle() {
    const b = battle, it = b.items[b.i], q = it.q, n = b.items.length;
    const info = b.mode === 'past' ? ['', '', 'الامتحان', '🎓'] : b.practice ? ['', '', 'الأخطاء', '🔁'] : chInfo(b.c, b.ch);
    const hpPct = Math.round(((n - b.ok) / n) * 100);
    const hearts = b.practice ? '<span title="تدريب بلا قلوب">∞</span>' : Array.from({ length: b.maxHearts }, (_, i) => `<span class="${i < b.hearts ? '' : 'lost'}">❤️</span>`).join('');
    const keys = 'ABCDEFG';
    const opts = it.order.map((oi, k) => `<button type="button" class="pdgn-opt" data-opt="${k}" ${k === 0 ? 'data-autofocus' : ''}><span class="k">${keys[k]}</span><span>${esc(q.o[oi])}</span></button>`).join('');
    const title = b.title ? b.title : b.practice ? '🔁 راجع أخطاءك' : `${info[3]} ${info[2]} · ${LV[b.l].t}`;
    paint(`${top(title, b.mode === 'past' ? 'pastBack' : b.practice ? 'home' : 'courseBack')}
    <div class="pdgn-wrap">
      <section class="pdgn-arena${b.l === 4 && !b.practice ? ' boss' : ''}" id="pdgnArena">
        <div class="pdgn-fighter"><span class="av" id="pdgnMe" aria-hidden="true" data-fe-keep>🦆</span><span class="nm">د. البطة</span><div class="pdgn-hearts" aria-label="القلوب المتبقية: ${b.practice ? 'غير محدودة' : b.hearts}">${hearts}</div></div>
        <span class="pdgn-vs" aria-hidden="true">VS</span>
        <div class="pdgn-fighter"><span class="av" id="pdgnBoss" aria-hidden="true">${b.l === 4 && !b.practice ? '👑' : ''}${info[3]}</span><span class="nm">${bossName(b)}</span>
          <div class="pdgn-hp" role="progressbar" aria-label="صحة الزعيم" aria-valuenow="${hpPct}" aria-valuemin="0" aria-valuemax="100"><i id="pdgnHp" style="width:${hpPct}%"></i></div></div>
        <div class="pdgn-flash" id="pdgnFlash"></div>
      </section>
      <div class="pdgn-status"><span class="pdgn-chip">سؤال ${b.i + 1}/${n}</span><span class="pdgn-chip pdgn-combo" id="pdgnCombo">🔥 سلسلة ${b.combo}</span><span class="grow"></span><span class="pdgn-chip">✨ +${b.xp}</span></div>
      <div class="pdgn-prog"><i style="width:${(b.i / n) * 100}%"></i></div>
      <article class="pdgn-q" aria-live="polite">
        <div class="tags"><span class="tag">${q.src ? SRC[q.src][1] + ' ' + SRC[q.src][0] : chInfo(q.c, q.ch)[3] + ' ' + chInfo(q.c, q.ch)[2]}</span></div>
        ${qfig(q)}<h4 lang="en">${esc(q.q)}</h4>
        <div class="pdgn-opts" lang="en">${opts}</div>
        <div id="pdgnFb"></div>
      </article>
      <div class="pdgn-actions">
        ${b.fifty && !q.tf && q.o.length > 2 && !q.fix ? '<button type="button" class="pdgn-btn" data-act="fifty">✂️ 50:50 <small style="color:var(--pd-faint)">(مرة واحدة)</small></button>' : ''}
        <button type="button" class="pdgn-btn pdgn-tool${flags.includes(q.id) ? ' on' : ''}" data-act="flag" aria-pressed="${flags.includes(q.id)}">🚩 ${flags.includes(q.id) ? 'مُبلّغ عنه' : 'أبلغ عن السؤال'}</button>
        <span class="grow"></span>
        <button type="button" class="pdgn-btn pri" data-act="next" id="pdgnNext" disabled>${b.i + 1 === n ? 'النتيجة' : 'التالي'} ←</button>
      </div>
    </div>`);
    b.answered = false;
  }
  function floatText(target, text, color) {
    const arena = document.getElementById('pdgnArena'); if (!arena || !target) return;
    const a = arena.getBoundingClientRect(), t = target.getBoundingClientRect();
    const d = document.createElement('span'); d.className = 'pdgn-dmg'; d.textContent = text; d.style.color = color;
    d.style.left = `${t.left - a.left + t.width / 2 - 20}px`; d.style.top = `${t.top - a.top - 6}px`;
    arena.append(d); setTimeout(() => d.remove(), 1000);
  }
  const isLight = () => document.documentElement.classList.contains('pd-light');
  function anim(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function answerBattle(k) {
    const b = battle; if (b.answered) return;
    b.answered = true;
    const it = b.items[b.i], q = it.q, right = k === it.answer;
    const btns = [...root.querySelectorAll('.pdgn-opt')];
    btns.forEach((x, j) => { x.disabled = true; if (j === it.answer) x.classList.add('ok'); else if (j === k) x.classList.add('no'); });
    stats.ans++;
    const me = document.getElementById('pdgnMe'), boss = document.getElementById('pdgnBoss'), fl = document.getElementById('pdgnFlash');
    if (right) {
      b.ok++; b.combo++; b.best = Math.max(b.best, b.combo); stats.ok++; stats.best = Math.max(stats.best, b.combo);
      const gain = Math.round((10 + 2 * (b.combo - 1)) * (b.l === 4 ? 1.5 : 1));
      b.xp += gain; stats.xp += gain;
      if (b.practice) wrong = wrong.filter((id) => id !== q.id);
      if (!done.includes(q.id)) done.push(q.id);
      anim(me, 'lunge'); setTimeout(() => anim(boss, 'hit'), 180); anim(fl, 'green');
      floatText(boss, b.combo >= 3 ? `CRIT ×${b.combo}!` : `-${gain}`, b.combo >= 3 ? (isLight() ? '#C2410C' : '#FDBA74') : (isLight() ? '#4D7C0F' : '#A3E635'));
      const hp = document.getElementById('pdgnHp'); hp && (hp.style.width = `${Math.round(((b.items.length - b.ok) / b.items.length) * 100)}%`);
      beep('ok');
      if (b.combo === 10) ach('gcombo');
    } else {
      b.combo = 0; if (!b.practice) b.hearts--;
      if (!wrong.includes(q.id)) wrong.push(q.id);
      anim(me, 'hit'); anim(fl, 'red'); floatText(me, k === -1 ? 'وقت!' : '-❤️', isLight() ? '#B91C1C' : '#FCA5A5');
      const hs = root.querySelectorAll('.pdgn-hearts span'); hs[b.hearts] && hs[b.hearts].classList.add('lost');
      beep('bad');
    }
    b.log.push({ id: q.id, right, pick: k >= 0 ? q.o[it.order[k]] : null });
    const c = document.getElementById('pdgnCombo'); if (c) { c.textContent = `🔥 سلسلة ${b.combo}`; anim(c, 'hot'); }
    save();
    document.getElementById('pdgnFb').innerHTML = `<div class="pdgn-fb ${right ? 'ok' : 'no'}"><b>${right ? pickPraise() : 'إجابة خاطئة'}</b>
      ${right ? '' : `<div class="ans">✓ ${esc(q.o[q.a])}</div>`}<p class="pdgn-e" dir="rtl" data-noi18n>${lt(q.e)}</p>${qcap(q)}${!right && lessonOf(q.c, q.ch) ? `<button type="button" class="pdgn-xbtn" data-act="explain" data-q="${q.id}" aria-expanded="false"><span aria-hidden="true">📖</span>افهمها أكثر</button><div class="pdgn-xbox"></div>` : ''}</div>`;
    const nx = document.getElementById('pdgnNext'); nx.disabled = false;
    if (!b.practice && b.hearts <= 0) nx.innerHTML = 'النتيجة ←';
    nx.focus({ preventScroll: true });
    document.getElementById('pdgnFb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  const DR = (() => { try { return localStorage.getItem('pdx_gender') === 'f' ? 'دكتورة' : 'دكتور'; } catch (e) { return 'دكتور'; } })(); // دكتور / دكتورة from the start screen
  const PRAISE = ['صح! ضربة موفقة', 'ممتاز يا ' + DR + ' 👏', 'إجابة جامدة', 'تمام! الزعيم يترنح', 'صح 100%'];
  const pickPraise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
  function nextBattle() {
    const b = battle; if (!b.answered) return;
    if ((!b.practice && b.hearts <= 0) || b.i + 1 >= b.items.length) return finishBattle();
    b.i++; renderBattle();
  }
  function finishBattle() {
    const b = battle, n = b.items.length, win = b.practice || b.hearts > 0, acc = b.ok / n;
    let stars = 0;
    if (!b.practice && win) {
      stars = acc >= 0.9 ? 3 : acc >= 0.75 ? 2 : 1;
      const key = `${b.c}.${b.ch}.${b.l}`, prev = prog[key] || 0;
      prog[key] = Math.max(prev, stars);
      stats.wins++; ach('gwin'); if (b.l === 4) ach('gboss');
      if (stars === 3 && prev < 3) ach('gperfect');
    }
    if (b.mode === 'past') { const pct = Math.round((b.ok / n) * 100); if (!(pastBest[b.key] >= pct)) { pastBest[b.key] = pct; S.set('pdgn_past', pastBest); } }
    save(); beep(win ? 'win' : 'lose');
    const mistakes = b.log.filter((x) => !x.right);
    const review = mistakes.map((x) => { const q = byId[x.id], ex = explainFor(q); return `<div class="pdgn-rv"><div class="q">${esc(q.q)}</div>${x.pick ? `<div class="y">✗ ${esc(x.pick)}</div>` : ''}<div class="c">✓ ${esc(q.o[q.a])}</div><p class="pdgn-e" dir="rtl" data-noi18n>${lt(q.e)}</p>${ex ? `<button type="button" class="pdgn-xbtn" data-lesson="${q.c}|${q.ch}|${ex.n}"><span aria-hidden="true">📖</span><span dir="auto">${esc(ex.s.h)}</span></button>` : ''}</div>`; }).join('');
    const nextOpen = !b.practice && win && b.l < 4;
    const title = b.title ? b.title : b.practice ? '🔁 مراجعة الأخطاء' : `${chInfo(b.c, b.ch)[3]} ${chInfo(b.c, b.ch)[2]} · ${LV[b.l].t}`;
    paint(`${top(title, b.mode === 'past' ? 'pastBack' : b.practice ? 'home' : 'courseBack')}
    <div class="pdgn-wrap">
      <section class="pdgn-result${win ? '' : ' lose'}">
        <div class="big" aria-hidden="true">${b.practice ? '📘' : win ? (b.l === 4 ? '🏆' : '🎉') : '💔'}</div>
        <h2>${b.mode === 'past' ? `خلّصت الامتحان: ${Math.round((b.ok / n) * 100)}%` : b.practice ? 'انتهت جولة المراجعة' : win ? (b.l === 4 ? 'هزمت الزعيم!' : 'انتصار!') : 'خسرت القلوب… حاول مرة ثانية'}</h2>
        ${!b.practice ? `<div class="stars" aria-label="${stars} من 3 نجوم">${[1, 2, 3].map((s) => `<span class="${s <= stars ? '' : 'off'}">⭐</span>`).join('')}</div>` : ''}
        <div class="pdgn-kpis"><div><b>${b.ok}/${b.log.length}</b><span>إجابات صحيحة</span></div><div><b>${Math.round((b.ok / Math.max(1, b.log.length)) * 100)}%</b><span>الدقة</span></div><div><b>${b.best}</b><span>أفضل سلسلة</span></div><div><b>+${b.xp}</b><span>XP</span></div></div>
        <div class="pdgn-actions" style="justify-content:center">
          ${nextOpen ? `<button type="button" class="pdgn-btn pri" data-play="${b.c}|${b.ch}|${b.l + 1}" data-autofocus>المرحلة التالية: ${LV[b.l + 1].t} ←</button>` : ''}
          ${b.mode === 'past' ? `<button type="button" class="pdgn-btn pri" data-past="${b.key}" data-autofocus>🔄 من جديد</button><button type="button" class="pdgn-btn" data-go="pastBack">كل الامتحانات</button>` : b.practice ? (wrong.length ? '<button type="button" class="pdgn-btn pri" data-go="mistakes" data-autofocus>جولة أخرى</button>' : '') : `<button type="button" class="pdgn-btn${nextOpen ? '' : ' pri'}" data-play="${b.c}|${b.ch}|${b.l}" ${nextOpen ? '' : 'data-autofocus'}>🔄 أعد المحاولة</button>`}
          ${!b.practice && lessonOf(b.c, b.ch) ? `<button type="button" class="pdgn-btn" data-lesson="${b.c}|${b.ch}">📖 راجع شرح المحاضرة</button>` : ''}
          ${b.mode === 'past' ? '' : `<button type="button" class="pdgn-btn" data-go="${b.practice ? 'home' : 'courseBack'}">${b.practice ? 'الرئيسية' : 'كل المحاضرات'}</button>`}
        </div>
        ${b.practice && !b.mode && !wrong.length ? '<p class="pdgn-note">صححت كل أخطائك المحفوظة</p>' : ''}
      </section>
      ${review ? `<section class="pdgn-sec"><h3>راجع ما أخطأت فيه</h3><div class="pdgn-review">${review}</div></section>` : ''}
    </div>`);
  }

  /* ---------- mistakes mode ---------- */
  function startMistakes() {
    const ids = wrong.filter((id) => byId[id]);
    if (!ids.length) {
      paint(`${top('🔁 راجع أخطاءك', 'home')}<div class="pdgn-wrap"><div class="pdgn-empty"><div style="font-size:54px">🌱</div><p>لا توجد أخطاء محفوظة. كل سؤال تخطئ فيه يُحفظ هنا لتراجعه لاحقاً.</p><div class="pdgn-actions" style="justify-content:center"><button type="button" class="pdgn-btn pri" data-go="home" data-autofocus>ابدأ اللعب</button></div></div></div>`);
      return;
    }
    startBattle(null, null, 1, { practice: true, set: shuffle(ids).slice(0, 10).map((id) => byId[id]) });
  }


  /* ---------- exam mode ---------- */
  const EXAM_N = 25;   // the mock exam
  let examCfg = { c: 'gen', n: EXAM_N, timed: true, ch: 'all' };
  function renderExamSetup(c) {
    view = 'examSetup'; if (c) { examCfg.c = c; examCfg.ch = 'all'; }
    const seg = (name, items, val) => `<div class="pdgn-seg" role="radiogroup">${items.map(([v, t]) => `<button type="button" role="radio" aria-checked="${String(v) === String(val)}" class="${String(v) === String(val) ? 'on' : ''}" data-cfg="${name}" data-val="${v}">${t}</button>`).join('')}</div>`;
    const chs = [['all', 'كل المحاضرات']].concat(CH[examCfg.c].map((x) => [x[0], x[2]]));
    paint(`${top('📝 امتحان تجريبي', 'home')}
    <div class="pdgn-wrap">
      <div class="pdgn-form">
        <div><label>المحاضرة</label>${seg('ch', chs, examCfg.ch)}</div>
        <div><label>عدد الأسئلة</label>${seg('n', [[10, '10'], [EXAM_N, `${EXAM_N} (امتحان تجريبي)`], [40, '40'], [60, '60']], examCfg.n)}</div>
        <div><label>المؤقت</label>${seg('timed', [['true', '60 ثانية لكل سؤال'], ['false', 'بدون وقت']], examCfg.timed)}</div>
        <div class="pdgn-actions"><span class="grow" style="color:var(--pd-faint);font-size:13px">لا تظهر الإجابات أثناء الامتحان؛ تراجعها كلها في النهاية.</span><button type="button" class="pdgn-btn pri" data-act="examStart" data-autofocus>ابدأ الامتحان ←</button></div>
      </div>
    </div>`);
  }
  function startExam() {
    let p = BANK.filter((q) => q.c === examCfg.c && (examCfg.ch === 'all' || q.ch === examCfg.ch));
    p = shuffle(p).slice(0, examCfg.n);
    exam = { items: p.map(prepQ), i: 0, picks: [], cfg: { ...examCfg }, t0: Date.now() };
    view = 'exam'; renderExam();
  }
  function renderExam() {
    const e = exam, it = e.items[e.i], q = it.q, n = e.items.length, keys = 'ABCDEFG';
    const opts = it.order.map((oi, k) => `<button type="button" class="pdgn-opt" data-xopt="${k}" ${k === 0 ? 'data-autofocus' : ''}><span class="k">${keys[k]}</span><span>${esc(q.o[oi])}</span></button>`).join('');
    paint(`${top(`📝 امتحان علم الوراثة`, 'examQuit')}
    <div class="pdgn-wrap">
      <div class="pdgn-status"><span class="pdgn-chip">سؤال ${e.i + 1}/${n}</span><span class="grow"></span>${e.cfg.timed ? '<span class="pdgn-chip pdgn-timer" id="pdgnTimer">⏱ 60</span>' : ''}</div>
      <div class="pdgn-prog"><i style="width:${(e.i / n) * 100}%"></i></div>
      <article class="pdgn-q"><div class="tags"><span class="tag">${chInfo(q.c, q.ch)[2]}</span></div>${qfig(q)}<h4 lang="en">${esc(q.q)}</h4><div class="pdgn-opts" lang="en">${opts}</div></article>
      <div class="pdgn-actions"><span class="grow"></span><button type="button" class="pdgn-btn pri" id="pdgnNext" data-act="examNext" disabled>${e.i + 1 === n ? 'سلّم الامتحان' : 'التالي'} ←</button></div>
    </div>`);
    e.pick = null;
    if (e.cfg.timed) {
      let left = 60; const tEl = document.getElementById('pdgnTimer');
      timerId = setInterval(() => {
        left--; if (tEl) { tEl.textContent = `⏱ ${left}`; tEl.classList.toggle('low', left <= 10); }
        if (left <= 0) { stopTimer(); examNext(true); }
      }, 1000);
    }
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = 0; } }
  function examPick(k) {
    exam.pick = k;
    root.querySelectorAll('.pdgn-opt').forEach((x, j) => x.classList.toggle('pick', j === k));
    document.getElementById('pdgnNext').disabled = false;
  }
  function examNext(timeout) {
    const e = exam; if (e.pick == null && !timeout) return;
    const it = e.items[e.i];
    const k = e.pick == null ? -1 : e.pick, right = k === it.answer;
    e.picks.push({ id: it.q.id, right, pick: k >= 0 ? it.q.o[it.order[k]] : null });
    stats.ans++; if (right) { stats.ok++; stats.xp += 5; } else if (!wrong.includes(it.q.id)) wrong.push(it.q.id);
    save();
    if (e.i + 1 >= e.items.length) return finishExam();
    e.i++; renderExam();
  }
  function finishExam() {
    const e = exam, n = e.items.length, ok = e.picks.filter((p) => p.right).length, pct = Math.round((ok / n) * 100);
    const mins = Math.max(1, Math.round((Date.now() - e.t0) / 60000));
    ach('gexam'); beep(pct >= 60 ? 'win' : 'lose');
    const grade = pct >= 90 ? 'امتياز' : pct >= 80 ? 'جيد جداً' : pct >= 70 ? 'جيد' : pct >= 60 ? 'مقبول' : 'يحتاج مراجعة';
    const review = e.picks.filter((p) => !p.right).map((p) => { const q = byId[p.id]; return `<div class="pdgn-rv"><div class="q">${esc(q.q)}</div><div class="y">✗ ${p.pick ? esc(p.pick) : 'انتهى الوقت'}</div><div class="c">✓ ${esc(q.o[q.a])}</div><p class="pdgn-e" dir="rtl" data-noi18n>${lt(q.e)}</p></div>`; }).join('');
    // per-chapter breakdown
    const per = {};
    e.picks.forEach((p) => { const q = byId[p.id]; (per[q.ch] = per[q.ch] || [0, 0]); per[q.ch][1]++; if (p.right) per[q.ch][0]++; });
    const weak = Object.entries(per).filter(([, v]) => v[1] >= 2 && v[0] / v[1] < 0.6).map(([ch]) => chInfo(e.cfg.c, ch)[2]);
    paint(`${top(`📝 نتيجة الامتحان`, 'home')}
    <div class="pdgn-wrap">
      <section class="pdgn-result${pct >= 60 ? '' : ' lose'}"><div class="big" aria-hidden="true">${pct >= 60 ? '🎓' : '📚'}</div><h2>${pct}% · ${grade}</h2>
        <div class="pdgn-kpis"><div><b>${ok}/${n}</b><span>صحيحة</span></div><div><b>${mins} د</b><span>الوقت</span></div><div><b>+${ok * 5}</b><span>XP</span></div></div>
        ${weak.length ? `<p class="pdgn-note">ركّز مراجعتك على: ${weak.join('، ')}</p>` : ''}
        <div class="pdgn-actions" style="justify-content:center"><button type="button" class="pdgn-btn pri" data-act="examStart" data-autofocus>امتحان جديد</button><button type="button" class="pdgn-btn" data-go="home">الرئيسية</button></div>
      </section>
      ${review ? `<section class="pdgn-sec"><h3>الأسئلة الخاطئة (${n - ok})</h3><div class="pdgn-review">${review}</div></section>` : ''}
    </div>`);
  }

  /* ---------- stats ---------- */
  function renderStats() {
    view = 'stats';
    const acc = stats.ans ? Math.round((stats.ok / stats.ans) * 100) : 0;
    const rows = Object.entries(COURSES).map(([c, v]) => {
      const max = BANK.length, s = done.filter((id) => byId[id]).length;
      return `<div class="pdgn-rv" style="direction:rtl;text-align:right"><b>${v.ic} ${v.t}</b> — ✓ ${s}/${max} سؤال جاوبته صح<div class="pdgn-xpbar"><i style="width:${(s / max) * 100}%"></i></div></div>`;
    }).join('');
    const fl = flags.filter((id) => byId[id]).map((id) => byId[id]);
    paint(`${top('📊 إحصائياتي', 'home')}
    <div class="pdgn-wrap">
      <div class="pdgn-kpis" style="justify-content:flex-start"><div><b>${stats.xp}</b><span>XP</span></div><div><b>${stats.ans}</b><span>إجابة</span></div><div><b>${acc}%</b><span>الدقة</span></div><div><b>${stats.best}</b><span>أفضل سلسلة</span></div><div><b>${stats.wins}</b><span>انتصار</span></div><div><b>${wrong.length}</b><span>خطأ محفوظ</span></div></div>
      <section class="pdgn-sec"><h3>التقدم في المواد</h3><div class="pdgn-review">${rows}</div></section>
      <section class="pdgn-sec"><h3>🚩 الأسئلة المبلّغ عنها (${fl.length})</h3>
        ${fl.length ? `<div class="pdgn-review">${fl.map((q) => `<div class="pdgn-rv"><div class="q">${esc(q.q)}</div><div class="c">✓ ${esc(q.o[q.a])}</div></div>`).join('')}</div>
        <div class="pdgn-actions"><button type="button" class="pdgn-btn pri" data-act="mailFlags">📩 أرسلها بالإيميل</button><button type="button" class="pdgn-btn" data-act="copyFlags">📋 نسخ</button><button type="button" class="pdgn-btn" data-act="clearFlags">مسح القائمة</button></div>
        <p class="pdgn-note">بتوصل لفريق الموقع على PharmaDuck7@hotmail.com، وبنراجع السؤال ونصلحه.</p>` : '<p class="pdgn-note">لم تبلّغ عن أي سؤال.</p>'}
      </section>
      <section class="pdgn-sec"><div class="pdgn-actions"><button type="button" class="pdgn-btn" data-act="reset">↺ إعادة ضبط تقدم اللعبة</button></div></section>
    </div>`);
  }


  /* ---------- events ---------- */
  root.addEventListener('click', (ev) => {
    if (ev.target.classList && ev.target.classList.contains('pdgn-zoom')) { closeZoom(); return; }
    const t = ev.target.closest('button'); if (!t || t.disabled) return;
    if (t.dataset.zoom) return zoomImg(t.dataset.zoom);
    if (t.dataset.tab) return renderHome(t.dataset.tab);
    if (t.dataset.course) return renderHome('play');
    if (t.dataset.past) return startPast(t.dataset.past);
    if (t.dataset.play) { const [c, ch, l] = t.dataset.play.split('|'); cur.c = c; return startBattle(c, ch, +l); }
    if (t.dataset.sec) { const el = document.getElementById(`pdgnSec${t.dataset.sec}`); el && el.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (t.dataset.lesson) { const [c, ch, sec] = t.dataset.lesson.split('|'); return renderLesson(c, ch, +sec || 0); }
    if (t.dataset.opt != null) return answerBattle(+t.dataset.opt);
    if (t.dataset.xopt != null) return examPick(+t.dataset.xopt);
    if (t.dataset.examCourse) return renderExamSetup(t.dataset.examCourse);
    if (t.dataset.cfg) {
      const k = t.dataset.cfg, v = t.dataset.val;
      examCfg[k] = k === 'n' ? +v : k === 'timed' ? v === 'true' : v;
      if (k === 'c') examCfg.ch = 'all';
      return renderExamSetup();
    }
    const go = t.dataset.go;
    if (go) {
      if (go === 'home') return renderHome();
      if (go === 'courseBack') return renderHome('play');
      if (go === 'learnBack') return renderHome('learn');
      if (go === 'examSetup') return renderExamSetup();
      if (go === 'examQuit') { if (confirmQuit()) renderHome(); return; }
      if (go === 'mistakes') return startMistakes();
      if (go === 'pastBack') return renderHome('past');
      if (go === 'stats') return renderStats();
    }
    const act = t.dataset.act;
    if (act === 'close') return close();
    if (act === 'zoomclose') return void closeZoom();
    if (act === 'sound') { sound = !sound; S.set('pdq_sound', sound); t.textContent = sound ? '🔊' : '🔇'; t.setAttribute('aria-label', sound ? 'كتم الصوت' : 'تشغيل الصوت'); return; }
    if (act === 'explain') {
      const box = t.nextElementSibling, q = byId[t.dataset.q], open = t.getAttribute('aria-expanded') === 'true';
      if (!box || !q) return;
      if (open) { box.innerHTML = ''; t.setAttribute('aria-expanded', 'false'); return; }
      const x = explainFor(q); if (!x) return;
      box.innerHTML = `<div class="pdgn-xp" dir="rtl"><small>من شرح المحاضرة · القسم ${x.n}: ${esc(x.s.h)}</small><ul class="nb-xp" data-noi18n>${x.pick.map((i) => `<li>${x.its[i].html}</li>`).join('')}</ul>
        <details class="pdgn-more"><summary>القسم كامل</summary>${NB.section(x.s, { open: true, after: figOf(q.ch, x.n - 1) })}</details></div>`;
      t.setAttribute('aria-expanded', 'true');
      box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    if (act === 'next') return nextBattle();
    if (act === 'fifty') {
      const b = battle, it = b.items[b.i]; if (b.answered || !b.fifty) return;
      b.fifty = false;
      const wrongK = shuffle(it.order.map((_, k) => k).filter((k) => k !== it.answer));
      wrongK.slice(0, Math.max(1, wrongK.length - 1)).forEach((k) => { const el = root.querySelector(`[data-opt="${k}"]`); el && el.classList.add('gone'); });
      t.remove(); return;
    }
    if (act === 'flag') {
      const q = battle.items[battle.i].q, on = !flags.includes(q.id);
      flags = on ? flags.concat(q.id) : flags.filter((x) => x !== q.id); save();
      t.classList.toggle('on', on); t.setAttribute('aria-pressed', on); t.textContent = on ? '🚩 مُبلّغ عنه' : '🚩 أبلغ عن السؤال';
      window.pdToast && window.pdToast(on ? 'سجّلنا السؤال؛ ابعته لنا من «إحصائياتي»' : 'أُلغي البلاغ');
      return;
    }
    if (act === 'examStart') return startExam();
    if (act === 'examNext') return examNext(false);
    if (act === 'mailFlags') {
      const list = flags.filter((id) => byId[id]).map((id) => byId[id]);
      const line = (q, i) => `${i + 1}. [${COURSES[q.c].en} / ${q.ch} / L${q.l}] ${q.q}\n   Key: ${q.o[q.a]}`;
      let body = 'Questions I think need checking (علم الوراثة الجزيئي):\n\n', n = 0;
      for (const q of list) { const add = line(q, n) + '\n\n'; if (encodeURIComponent(body + add).length > 1700) break; body += add; n++; }
      if (n < list.length) {
        body += `(+${list.length - n} more, copied to the clipboard: paste them here)`;
        const all = list.map(line).join('\n\n');
        navigator.clipboard && navigator.clipboard.writeText(all).catch(() => {});
      }
      location.href = 'mailto:PharmaDuck7@hotmail.com?subject=' + encodeURIComponent(`بلاغ أسئلة علم الوراثة (${list.length})`) + '&body=' + encodeURIComponent(body);
      return;
    }
    if (act === 'copyFlags') {
      const txt = flags.filter((id) => byId[id]).map((id, i) => { const q = byId[id]; return `${i + 1}. [${COURSES[q.c].t} / ${q.ch} / L${q.l}] ${q.q}\n   Options: ${q.o.join(' | ')}\n   Key: ${q.o[q.a]}`; }).join('\n\n');
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => window.pdToast && window.pdToast('نُسخت الأسئلة'), () => window.pdToast && window.pdToast('تعذّر النسخ'));
      return;
    }
    if (act === 'clearFlags') { flags = []; save(); return renderStats(); }
    if (act === 'reset') {
      if (!confirm('سيتم حذف النجوم والنقاط والأخطاء المحفوظة. متأكد؟')) return;
      prog = {}; stats = { xp: 0, ans: 0, ok: 0, best: 0, wins: 0 }; wrong = []; done = []; pastBest = {}; S.set('pdgn_past', pastBest); save(); return renderStats();
    }
  });
  function confirmQuit() { return confirm('الخروج سيلغي هذا الامتحان. متأكد؟'); }

  /* one level up (2026-12-07): Escape and the phone's back button both use it. false = already at the top, so close */
  function up() {
    if (closeZoom()) return true;
    if (view === 'home' && tab === 'lab' && LAB && LAB.back && LAB.back()) return true;
    if (view === 'lesson') { renderHome('learn'); return true; }
    if (view === 'home') return false;
    if (view === 'battle' && battle) { battle.mode === 'past' ? renderHome('past') : battle.practice ? renderHome() : renderCourse(cur.c); return true; }
    if (view === 'exam') { if (confirmQuit()) renderHome(); return true; }
    if (view === 'course' || view === 'examSetup' || view === 'stats') { renderHome(); return true; }
    renderHome(); return true;
  }
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      if (!up()) close();
      return;
    }
    if (e.target.matches('input,textarea')) return;
    const n = parseInt(e.key, 10);
    const letter = 'abcdefg'.indexOf(e.key.toLowerCase());
    const k = n >= 1 && n <= 7 ? n - 1 : letter;
    if (view === 'battle' && battle) {
      if (k >= 0 && !battle.answered) { const el = root.querySelector(`[data-opt="${k}"]`); if (el && !el.classList.contains('gone')) { e.preventDefault(); answerBattle(k); } }
      else if (e.key === 'Enter' && battle.answered && (!e.target.closest('button') || e.target.closest('.pdgn-opt'))) { e.preventDefault(); nextBattle(); }
    } else if (view === 'exam' && exam) {
      if (k >= 0 && root.querySelector(`[data-xopt="${k}"]`)) { e.preventDefault(); examPick(k); }
      else if (e.key === 'Enter' && exam.pick != null && (!e.target.closest('button') || e.target.closest('.pdgn-opt'))) { e.preventDefault(); examNext(false); }
    }
  });

  root.addEventListener('error', (e) => { const t = e.target; if (t && t.tagName === 'IMG') { const f = t.closest('figure'); (f || t).hidden = true; } }, true);

  /* ---------- open / close ---------- */
  let isOpen = false, closeT = 0;
  function open(opts) {
    opts = opts || {};
    if (isOpen) { route(opts); return; }
    isOpen = true; clearTimeout(closeT);
    setTimeout(warmPics, 1500);
    lastFocus = document.activeElement;
    root.hidden = false; document.body.classList.add('pdgn-lock'); window.pdPause = true;
    route(opts);
    requestAnimationFrame(() => root.classList.add('show'));
    setTimeout(() => { const f = root.querySelector('.pdgn-card'); f && f.focus({ preventScroll: true }); }, 80);
    if (location.hash !== '#gen') history.pushState(null, '', '#gen');
  }
  function close() {
    if (!isOpen) return;
    isOpen = false; stopTimer(); root.classList.remove('show');
    closeT = setTimeout(() => { root.hidden = true; root.innerHTML = ''; }, 320);
    document.body.classList.remove('pdgn-lock'); window.pdPause = false;
    if (location.hash === '#gen') history.replaceState(null, '', location.pathname + location.search);
    lastFocus && lastFocus.focus && lastFocus.focus();
    try { window.pdGenOnClose && window.pdGenOnClose(); } catch (e) { /* host page hook */ }
  }
  function route(opts) {
    const c = 'gen';
    if (opts.play && chInfo(c, opts.play[0])) { tab = 'past'; return startPast('ch:' + opts.play[0]); }
    if (opts.lesson && lessonOf(c, opts.lesson)) { tab = 'learn'; return renderLesson(c, opts.lesson); }
    const TABS = ['learn', 'past', 'lab'];
    if (opts.tab === 'play') opts.tab = 'past';
    return renderHome(TABS.includes(opts.tab) ? opts.tab : TABS.includes(S.get('pdgn_tab', '')) ? S.get('pdgn_tab', '') : 'learn');
  }
  window.pdGen = { open, close, isOpen: () => isOpen, exam: () => { open(); renderExamSetup(); } };
  writeHub();
  /* the phone's back button (2026-12-07): inside a chapter, a lesson or a game it goes one level up and the challenge stays
     open (the hash is put back); only at the top it closes, as before */
  addEventListener('popstate', () => {
    if (location.hash === '#gen' || !isOpen) return;
    if (up()) history.pushState(null, '', '#gen'); else close();
  });
})();
