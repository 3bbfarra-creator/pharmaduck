/* PharmaDuck — علم السموم · Toxicology — «مركز السموم» — window.pdTox (2026-12-11)
   Same engine as the other subject challenges (a copy of pharmacotherapy.js, itself a copy of genetics.js), on the
   site theme (--pd-*, html.pd-light). Tabs:
     learn — «الغرف»: the thirteen chapters as rooms in the poison centre (tox-data.js, PD_TOX_LESSONS), with
             animated scenes. Chapter 13 «مواضيع زيادة بالفاينل» is written from general references, not the slides.
     past  — «الأسئلة»: four past papers (tox-past.js — the final and three midterms), every room's questions
             (tox-qbank.js, reference-style, + that room's exam questions), a random mix, a 25-question mock exam,
             mistakes review, stats. One question at a time with its explanation, no hearts.
     lab   — «المركز»: «مركز السموم» (the new three-step game), ممنوع!، السلالم، المقالي، والباقي
             (tox-lab.js; data in tox-games.js). «مركز السموم» moves into «مستشفى البطة» as a ward later.
   pdTox.open({ tab: 'learn' | 'past' | 'lab', play: [ch], lesson: ch }), pdTox.close(); host hook window.pdToxOnClose.
   Progress: pdq_prog (keys "tox.ch.l"), pdq_stats, pdq_wrong, pdq_flags, pdq_sound (shared with the other challenges);
   last tab: pdtox_tab; best score per set: pdtox_past; answered right: pdtox_done; summary for /challenges: pdtox_hub. */
(() => {
  if (window.pdTox) return;
  const PAST = window.PD_TOX_PAST || [];
  const BANK = (window.PD_TOX_QBANK || []).concat(PAST);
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
    tox: { t: 'علم السموم', en: 'Toxicology', d: 'مركز السموم: من التعاريف والحركية للباراسيتامول والأسبرين والمعادن والمبيدات والـ cyanide', ic: '☠️' }
  };
  // [icon, boss of level 4, short name for the guards of levels 1–3]
  const ICONS = { intro: ['📖', 'شيخ السموم', 'المقدمة'], classes: ['🗂️', 'أمين الأرشيف', 'التصنيف'], tk: ['🧭', 'سيّد الحركية', 'الحركية'],
    td: ['🧬', 'حارس الخلية', 'الديناميك'], drc: ['📈', 'صاحب المنحنى', 'المنحنى'], clin: ['🚨', 'رئيس الطوارئ', 'السريرية'],
    apap: ['🫀', 'وحش الكبد', 'الباراسيتامول'], asa: ['⚖️', 'ميزان الحمض', 'الأسبرين'], metals: ['🔩', 'ملك المعادن', 'المعادن'],
    pest: ['🌾', 'شبح الحقل', 'المبيدات'], forensic: ['🔎', 'كبير المحقّقين', 'الشرعية'], cyanide: ['💨', 'خانق الخلية', 'الـ cyanide'],
    extra: ['🧰', 'حارس رفّ الترياقات', 'الزيادة'] };
  const CH = {};
  (window.PD_TOX_CHAPTERS || []).forEach((x) => { const m = ICONS[x.id] || ['📘', 'الزعيم', x.ar]; (CH[x.c] = CH[x.c] || []).push([x.id, x.t, x.ar, m[0], m[1], m[2]]); });
  Object.keys(COURSES).forEach((c) => { CH[c] = CH[c] || []; });
  const LV = [null,
    { t: 'الأساسيات', en: 'Basics', ic: '🌱' },
    { t: 'الآليات', en: 'Mechanisms', ic: '🧩' },
    { t: 'التطبيق', en: 'Applied', ic: '🧪' },
    { t: 'الزعيم', en: 'Boss', ic: '👑' }];
  const RANKS = [[0, 'طالب امتياز', '🥚'], [300, 'صيدلي مقيم', '🩺'], [1000, 'صيدلي سريري', '💊'], [2500, 'أخصائي علاجيات', '🧪'], [5000, 'رئيس قسم الصيدلة السريرية', '🎓']];
  // عدّ عربي: 1 مفرد، 2 مثنّى، 3–10 جمع، 11 وأكتر مفرد
  const arN = (n, one, two, few) => (n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${one}`);
  const chInfo = (c, id) => CH[c].find((x) => x[0] === id);
  const pool = (c, ch, l) => BANK.filter((q) => q.c === c && q.ch === ch && (l == null || q.l === l));

  /* ---------- pictures: small lazy WebP files; [w, h, Arabic caption, English name] ---------- */
  const IM = window.PD_TOX_IMG || {};
  // 2026-12-04: drawings under their sections (none yet for this subject), key «chapter.section»
  const FIGS = window.PD_TOX_FIGS || {};
  const figOf = (ch, i) => (FIGS[`${ch}.${i + 1}`] ? `<div class="pdtox-fig">${FIGS[`${ch}.${i + 1}`]}</div>` : '');
  const imUrl = (k) => (IM[k] && IM[k][4]) || `/challenge/pharmacotherapy/${k}.webp`;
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
  const gallery = (keys) => { const ks = (keys || []).filter((k) => IM[k]); return ks.length ? `<div class="pdtox-gal">${ks.map((k) => `<figure class="pdtox-im"><button type="button" class="pdtox-imb" data-zoom="${k}" aria-label="تكبير الصورة: ${esc(IM[k][3])}">${imTag(k)}</button><figcaption><span dir="auto">${esc(IM[k][2])}</span><bdi dir="ltr">${esc(IM[k][3])}</bdi>${IM[k][4] ? '<small class="pdtox-credit">Wikimedia Commons</small>' : ''}</figcaption></figure>`).join('')}</div>` : ''; };
  // a picture inside a question: no caption until the answer is known (the caption could give it away)
  const qfig = (q) => (q.img && IM[q.img]) ? `<figure class="pdtox-qim"><button type="button" class="pdtox-imb" data-zoom="${q.img}" aria-label="تكبير الصورة">${imTag(q.img).replace(/alt="[^"]*"/, 'alt="صورة للسؤال"')}</button></figure>` : '';
  const qcap = (q) => (q.img && IM[q.img]) ? `<p class="pdtox-cap">🖼 <span dir="auto">${esc(IM[q.img][2])}</span> · <bdi dir="ltr">${esc(IM[q.img][3])}</bdi></p>` : '';

  let tab = 'learn';
  /* ---------- chapter lessons (lessons.js) ---------- */
  const LES = window.PD_TOX_LESSONS || {};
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
  .pdtox{--ph-w:255,255,255;--ph-y:#FDE68A;--ph-mint:#A7F3D0;--ph-red:#FCA5A5;--ph-or:#FDBA74;
    position:fixed;inset:0;z-index:70;overflow:auto;overscroll-behavior:contain;color:var(--pd-text);color-scheme:dark;
    background:radial-gradient(1200px 600px at 85% -10%,rgba(52,211,153,.16),transparent 60%),radial-gradient(900px 500px at -10% 110%,rgba(163,230,53,.10),transparent 60%),var(--pd-bg);
    opacity:0;transform:scale(.985);transition:opacity .35s var(--pd-ease),transform .35s var(--pd-ease)}
  .pdtox.show{opacity:1;transform:none}
  .pdtox:focus{outline:none}
  .pdtox[hidden]{display:none}
  body.pdtox-lock{overflow:hidden}
  .pdtox-top{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:10px;padding:14px clamp(14px,3vw,28px);
    background:color-mix(in srgb,var(--pd-bg) 90%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--pd-line)}
  .pdtox-top h1{font-size:17px;font-weight:600;display:flex;gap:8px;align-items:center;margin-inline-end:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .pdtox-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--pd-line-2);background:var(--pd-glass);font-size:14px;transition:background .2s,border-color .2s,transform .2s}
  .pdtox-btn:hover{background:var(--pd-glass-2);border-color:rgba(52,211,153,.45)}
  .pdtox-btn.pri{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C;font-weight:600;border:0}
  .pdtox-btn.pri:hover{transform:translateY(-1px);box-shadow:0 10px 28px -10px rgba(52,211,153,.6)}
  .pdtox-btn[disabled]{opacity:.4;pointer-events:none}
  .pdtox-chip{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border-radius:999px;background:var(--pd-glass);border:1px solid var(--pd-line);font-size:13px;white-space:nowrap}
  .pdtox-lchip{height:auto;min-height:34px;max-width:100%;white-space:normal;flex-wrap:wrap;padding:6px 12px;line-height:1.5}   /* the lesson's course · chapter line wraps on phones (2026-11-30) */
  .pdtox-wrap{max-width:1040px;margin:0 auto;padding:clamp(18px,3vw,34px) clamp(14px,3vw,28px) 80px}
  .pdtox-hero{display:grid;grid-template-columns:1fr auto;gap:18px;align-items:center;padding:24px;border-radius:28px;border:1px solid var(--pd-line);background:linear-gradient(135deg,rgba(52,211,153,.10),rgba(var(--ph-w),.02))}
  .pdtox-hero h2{font-size:clamp(24px,4vw,34px);line-height:1.25}
  .pdtox-hero p{color:var(--pd-muted);margin-top:6px;font-size:15px}
  .pdtox-rank{text-align:center;min-width:150px}
  .pdtox-rank .ic{font-size:44px;display:block}
  .pdtox-rank b{display:block;margin-top:4px}
  .pdtox-rank small{color:var(--pd-faint);font-size:12px}
  .pdtox-xpbar{height:8px;border-radius:9px;background:rgba(var(--ph-w),.08);overflow:hidden;margin-top:8px}
  .pdtox-xpbar i{display:block;height:100%;background:linear-gradient(90deg,var(--pd-accent),var(--pd-accent-2));border-radius:9px}
  .pdtox-sec{margin-top:28px}
  .pdtox-sec h3{font-size:16px;color:var(--pd-muted);font-weight:500;margin-bottom:12px}
  .pdtox-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
  .pdtox-card{position:relative;text-align:start;padding:20px;border-radius:22px;border:1px solid var(--pd-line);background:var(--pd-glass);transition:transform .25s var(--pd-ease),border-color .25s,box-shadow .25s;display:flex;flex-direction:column;gap:8px}
  .pdtox-card:hover{transform:translateY(-3px);border-color:rgba(52,211,153,.42);box-shadow:0 22px 50px -18px rgba(52,211,153,.28)}
  .pdtox-card .big{font-size:34px;line-height:1}
  .pdtox-card b{font-size:18px}
  .pdtox-card .en{font-size:13px;color:var(--pd-faint);direction:ltr;text-align:right}
  .pdtox-card p{font-size:13.5px;color:var(--pd-muted)}
  .pdtox-card .meta{display:flex;gap:10px;justify-content:space-between;font-size:12.5px;color:var(--pd-faint);margin-top:auto;padding-top:6px}
  .pdtox-mini{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
  .pdtox-mini .pdtox-card{flex-direction:row;align-items:center;gap:14px;padding:16px}
  .pdtox-mini .pdtox-card .big{font-size:28px}
  .pdtox-mini .pdtox-card span{font-size:12.5px;color:var(--pd-faint);display:block}
  .pdtox-ch{padding:18px;border-radius:22px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdtox-ch-head{display:flex;align-items:center;gap:12px;margin-bottom:14px}
  .pdtox-ch-head .big{font-size:30px}
  .pdtox-ch-head b{display:block;font-size:16px}
  .pdtox-ch-head span{display:block;font-size:12.5px;color:var(--pd-faint);direction:ltr;text-align:right}
  .pdtox-ch-head .st{margin-inline-start:auto;font-size:13px;color:var(--pd-accent-2);white-space:nowrap}
  .pdtox-lvls{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  .pdtox-lv{position:relative;padding:12px 6px 10px;border-radius:16px;border:1px solid var(--pd-line);background:rgba(var(--ph-w),.03);text-align:center;font-size:12px;line-height:1.35;transition:border-color .2s,background .2s,transform .2s}
  .pdtox-lv:hover{border-color:rgba(52,211,153,.5);background:rgba(52,211,153,.07);transform:translateY(-2px)}
  .pdtox-lv .ic{font-size:20px;display:block;margin-bottom:4px}
  .pdtox-lv .s{display:block;margin-top:5px;letter-spacing:1px;font-size:11px;color:var(--ph-y)}
  .pdtox-lv.boss{border-color:rgba(253,230,138,.28);background:rgba(253,230,138,.05)}
  .pdtox-lv.locked{opacity:.38;pointer-events:none}
  .pdtox-lv.locked .ic{filter:grayscale(1)}
  .pdtox-chs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
  /* chapter lessons */
  .pdtox-lbtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:44px;margin:-4px 0 12px;border-radius:999px;border:1px solid rgba(52,211,153,.45);background:rgba(52,211,153,.10);color:var(--ph-mint);font-size:13.5px;font-weight:600;transition:background .2s,transform .2s}
  .pdtox-lbtn:hover{background:rgba(52,211,153,.18);transform:translateY(-1px)}
  .pdtox-lbtn small{font-weight:400;color:var(--pd-faint)}
  .pdtox-lesson{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
  .pdtox-lsum{font-size:15px;color:var(--pd-muted);line-height:1.8}
  .pdtox-lsec{padding:16px 18px;border-radius:20px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdtox-lsec h3{display:flex;align-items:center;gap:8px;font-size:15px;margin-bottom:6px}
  .pdtox-lsec h3 .n{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:rgba(52,211,153,.14);color:var(--pd-accent-2);font-size:12px}
  .pdtox-pt{position:relative;padding-inline-start:16px;margin:9px 0;font-size:14.5px;line-height:1.85}
  .pdtox-pt::before{content:"";position:absolute;inset-inline-start:0;top:.75em;width:6px;height:6px;border-radius:50%;background:var(--pd-accent)}
  .pdtox-pt.hit{background:rgba(253,230,138,.07);border-radius:12px;padding:6px 10px 6px 10px;padding-inline-start:22px;outline:1px solid rgba(253,230,138,.35)}
  .pdtox-pt.hit::before{inset-inline-start:8px;top:calc(6px + .75em)}
  .pdtox-pt[dir=ltr]{text-align:left}
  .pdtox-lesson mark,.pdtox-xp mark{background:none;color:var(--ph-y);font-weight:600}
  .pdtox-lesson bdi,.pdtox-xp bdi{unicode-bidi:isolate}
  .pdtox-ltab{width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed}
  .pdtox-ltab th{font-weight:500;color:var(--pd-faint);text-align:start;padding:6px 6px 8px;font-size:12px}
  .pdtox-ltab td{padding:8px 6px;border-top:1px solid var(--pd-line);vertical-align:top;line-height:1.55;overflow-wrap:anywhere}
  .pdtox-ltab td:first-child{font-weight:600;direction:ltr;text-align:start}
  html[dir=rtl] .pdtox-ltab td:first-child{text-align:right}
  .pdtox-ltip{padding:14px 16px;border-radius:18px;background:rgba(253,230,138,.07);border:1px solid rgba(253,230,138,.3);font-size:14.5px;line-height:1.8}
  .pdtox-ltip > b{display:block;color:var(--ph-y);font-size:13px;margin-bottom:2px}
  .pdtox-xbtn{margin-top:10px;display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 14px;border-radius:999px;border:1px solid rgba(52,211,153,.45);background:rgba(52,211,153,.10);color:var(--ph-mint);font-size:13px;direction:rtl}
  .pdtox-xp{margin-top:10px;padding:12px 14px;border-radius:14px;border:1px dashed rgba(52,211,153,.45);background:rgba(52,211,153,.05);direction:rtl;text-align:right;font-size:14px;line-height:1.8;color:var(--pd-text,#EAF7F0);animation:pdtoxIn .3s var(--pd-ease)}
  html[dir=ltr] .pdtox-xbtn{direction:ltr;text-align:left}
  .pdtox-xp[dir=rtl]{direction:rtl;text-align:right}
  .pdtox-xp small{display:block;color:var(--pd-faint);font-size:12px;margin-bottom:2px}
  .pdtox-xp .pdtox-pt{font-size:14px;margin:6px 0}
  @media (max-width:640px){.pdtox-lsec{padding:14px}.pdtox-pt{font-size:14px}.pdtox-ltab{font-size:12.5px}}
  /* battle */
  .pdtox-arena{position:relative;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;padding:18px 20px;border-radius:26px;border:1px solid var(--pd-line);background:linear-gradient(180deg,rgba(52,211,153,.07),rgba(var(--ph-w),.02));overflow:hidden}
  .pdtox-arena.boss{background:linear-gradient(180deg,rgba(253,230,138,.09),rgba(var(--ph-w),.02));border-color:rgba(253,230,138,.22)}
  .pdtox-fighter{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}
  .pdtox-fighter .av{font-size:clamp(46px,9vw,72px);line-height:1;filter:drop-shadow(0 10px 24px rgba(0,0,0,.45));transition:transform .2s}
  .pdtox-fighter .nm{font-size:13px;color:var(--pd-muted);text-align:center}
  .pdtox-vs{font-weight:700;color:var(--pd-faint);font-size:14px}
  .pdtox-hp{width:min(220px,100%);height:12px;border-radius:9px;background:rgba(var(--ph-w),.08);overflow:hidden;border:1px solid var(--pd-line)}
  .pdtox-hp i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#F87171,#FB923C);transition:width .5s var(--pd-ease)}
  .pdtox-hearts{font-size:20px;letter-spacing:2px;min-height:26px}
  .pdtox-hearts .lost{filter:grayscale(1);opacity:.3}
  .hit{animation:pdtoxHit .45s}
  @keyframes pdtoxHit{0%,100%{transform:none}20%{transform:translateX(-10px) rotate(-6deg)}40%{transform:translateX(9px) rotate(5deg)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
  .lunge{animation:pdtoxLunge .4s}
  @keyframes pdtoxLunge{50%{transform:translateX(-26px) scale(1.12)}}
  .pdtox-flash{position:absolute;inset:0;pointer-events:none;opacity:0}
  .pdtox-flash.red{background:radial-gradient(circle,rgba(248,113,113,.35),transparent 70%);animation:pdtoxFl .5s}
  .pdtox-flash.green{background:radial-gradient(circle,rgba(52,211,153,.30),transparent 70%);animation:pdtoxFl .5s}
  @keyframes pdtoxFl{30%{opacity:1}100%{opacity:0}}
  .pdtox-dmg{position:absolute;font-weight:800;font-size:22px;pointer-events:none;animation:pdtoxDmg 1s forwards;text-shadow:0 2px 10px rgba(0,0,0,.6)}
  @keyframes pdtoxDmg{0%{opacity:0;transform:translateY(10px) scale(.7)}20%{opacity:1;transform:translateY(0) scale(1.15)}100%{opacity:0;transform:translateY(-46px) scale(1)}}
  .pdtox-status{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0 10px}
  .pdtox-status .grow{flex:1}
  .pdtox-prog{height:6px;border-radius:9px;background:rgba(var(--ph-w),.07);overflow:hidden;margin-bottom:14px}
  .pdtox-prog i{display:block;height:100%;background:var(--pd-accent);transition:width .4s var(--pd-ease)}
  .pdtox-combo{color:var(--ph-or);font-weight:600}
  .pdtox-combo.hot{animation:pdtoxPulse .6s}
  @keyframes pdtoxPulse{50%{transform:scale(1.18)}}
  .pdtox-q{direction:ltr;text-align:left;padding:22px;border-radius:24px;border:1px solid var(--pd-line);background:rgba(var(--ph-w),.04);font-family:'Readex Pro',system-ui,sans-serif}
  .pdtox-q .tags{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;direction:rtl;justify-content:flex-end}
  .pdtox-q .tag{font-size:11.5px;padding:3px 10px;border-radius:999px;background:rgba(var(--ph-w),.06);color:var(--pd-muted)}
  .pdtox-q .tag.ex{background:rgba(253,230,138,.12);color:var(--ph-y)}
  .pdtox-q h4{font-size:clamp(16px,2.2vw,19px);font-weight:500;line-height:1.55;margin-bottom:16px}
  .pdtox-opts{display:grid;gap:10px}
  .pdtox-opt{display:flex;align-items:center;gap:12px;text-align:left;padding:13px 14px;border-radius:16px;border:1px solid var(--pd-line-2);background:rgba(var(--ph-w),.03);font-size:15px;line-height:1.45;transition:background .15s,border-color .15s,transform .15s}
  .pdtox-opt:hover:not([disabled]){background:rgba(52,211,153,.08);border-color:rgba(52,211,153,.5);transform:translateX(3px)}
  .pdtox-opt .k{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:rgba(var(--ph-w),.07);font-size:13px;font-weight:600}
  .pdtox-opt[disabled]{cursor:default}
  .pdtox-opt.ok{background:rgba(52,211,153,.16);border-color:var(--pd-accent)}
  .pdtox-opt.ok .k{background:var(--pd-accent);color:#06110C}
  .pdtox-opt.no{background:rgba(248,113,113,.14);border-color:#F87171}
  .pdtox-opt.no .k{background:#F87171;color:#1a0606}
  .pdtox-opt.gone{opacity:.18;pointer-events:none}
  .pdtox-opt.pick{background:rgba(52,211,153,.10);border-color:rgba(52,211,153,.6)}
  .pdtox-fb{margin-top:14px;padding:16px 18px;border-radius:18px;border:1px solid var(--pd-line);background:rgba(var(--ph-w),.035);direction:ltr;text-align:left;animation:pdtoxIn .3s var(--pd-ease)}
  .pdtox-fb.ok{border-color:rgba(52,211,153,.45)}
  .pdtox-fb.no{border-color:rgba(248,113,113,.45)}
  .pdtox-fb b{display:block;margin-bottom:4px;direction:rtl;text-align:right}
  .pdtox-fb .ans{font-size:14px;color:var(--pd-accent-2);margin-bottom:4px}
  .pdtox-fb p{font-size:14px;color:var(--pd-muted)}
  @keyframes pdtoxIn{from{opacity:0;transform:translateY(8px)}}
  .pdtox-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}
  .pdtox-actions .grow{flex:1}
  .pdtox-tool.on{border-color:var(--ph-red);color:var(--ph-red)}
  .pdtox-result{text-align:center;padding:30px 20px;border-radius:28px;border:1px solid var(--pd-line);background:linear-gradient(180deg,rgba(52,211,153,.10),rgba(var(--ph-w),.02))}
  .pdtox-result.lose{background:linear-gradient(180deg,rgba(248,113,113,.10),rgba(var(--ph-w),.02))}
  .pdtox-result .big{font-size:64px;line-height:1}
  .pdtox-result h2{font-size:28px;margin-top:10px}
  .pdtox-result .stars{font-size:38px;letter-spacing:6px;margin:10px 0}
  .pdtox-result .stars .off{filter:grayscale(1);opacity:.25}
  .pdtox-kpis{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:16px 0 4px}
  .pdtox-kpis div{min-width:110px;padding:12px;border-radius:16px;background:rgba(var(--ph-w),.05);border:1px solid var(--pd-line)}
  .pdtox-kpis b{display:block;font-size:22px}
  .pdtox-kpis span{font-size:12px;color:var(--pd-faint)}
  .pdtox-review{margin-top:22px;display:grid;gap:10px}
  .pdtox-rv{direction:ltr;text-align:left;padding:14px 16px;border-radius:16px;border:1px solid var(--pd-line);background:rgba(var(--ph-w),.03);font-size:14px}
  .pdtox-rv .q{margin-bottom:6px}
  .pdtox-rv .y{color:var(--ph-red)}
  .pdtox-rv .c{color:var(--pd-accent-2)}
  .pdtox-rv p{color:var(--pd-muted);margin-top:4px;font-size:13.5px}
  .pdtox-form{display:grid;gap:16px;padding:22px;border-radius:24px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdtox-form label{font-size:14px;color:var(--pd-muted);display:block;margin-bottom:8px}
  .pdtox-seg{display:flex;flex-wrap:wrap;gap:8px}
  .pdtox-seg button{height:44px;padding:0 14px;border-radius:999px;border:1px solid var(--pd-line-2);font-size:13.5px}
  .pdtox-seg button.on{background:rgba(52,211,153,.16);border-color:var(--pd-accent);color:var(--pd-text)}
  .pdtox-timer{font-variant-numeric:tabular-nums}
  .pdtox-timer.low{color:var(--ph-red)}
  .pdtox-note{font-size:12.5px;color:var(--pd-faint);margin-top:18px;line-height:1.7}
  .pdtox-empty{text-align:center;color:var(--pd-muted);padding:40px 10px}
  @media (max-width:640px){.pdtox-hero{grid-template-columns:1fr}.pdtox-rank{text-align:start;display:flex;align-items:center;gap:12px}.pdtox-rank .ic{font-size:36px}.pdtox-lvls{gap:6px}.pdtox-lv{font-size:11px;padding:10px 3px}.pdtox-top .hide-xs{display:none}}
  @media (prefers-reduced-motion:reduce){.pdtox *{animation:none!important;transition:none!important}}
  `;
  const st = document.createElement('style'); st.textContent = css + `
  .pdtox-fig{margin:10px auto 2px;max-width:440px;background:var(--pd-bg-2);border:1px solid var(--pd-line);border-radius:14px;padding:6px;direction:ltr}
  .pdtox-fig svg{width:100%;height:auto;display:block}
  .pdtox-fig .t{fill:var(--pd-text)}.pdtox-fig .e{fill:var(--pd-muted)}.pdtox-fig .s{stroke:var(--pd-muted);fill:none}
  .pdtox-fig .f{fill:var(--pd-text);fill-opacity:.05;stroke:var(--pd-line-2)}.pdtox-fig .w{fill:#fff}.pdtox-fig .gap{fill:var(--pd-bg-2)}.pdtox-fig .dot{fill:var(--pd-muted)}
  .nb-sec .pdtox-fig{margin-top:14px}
  .pdtox-tw{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:8px}
  .pdtox-atab{table-layout:auto;min-width:420px}
  .pdtox-atab td:first-child{direction:rtl}
  .pdtox-lsec{scroll-margin-top:80px}
  .pdtox-lsec.hit{border-color:rgba(253,230,138,.55);box-shadow:0 0 0 3px rgba(253,230,138,.14)}
  .pdtox-xp .pdtox-fig{max-width:360px}
  .pdtox-more{margin-top:6px}
  .pdtox-more summary{cursor:pointer;display:inline-flex;align-items:center;min-height:44px;color:var(--pd-accent-2);font-size:13.5px;font-weight:600}
  .pdtox-tabs{display:flex;gap:8px;margin-top:22px;padding:5px;border-radius:999px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdtox-tab{flex:1;height:46px;border-radius:999px;font-size:14.5px;font-weight:600;color:var(--pd-muted);transition:background .2s,color .2s}
  .pdtox-tab[aria-selected=true]{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C}
  .pdtox-gal{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;direction:ltr}
  .pdtox-im{margin:0;flex:1 1 220px;max-width:340px;display:flex;flex-direction:column;gap:5px}
  .pdtox-imb{display:block;width:100%;padding:0;border-radius:12px;overflow:hidden;background:#fff;border:1px solid var(--pd-line);cursor:zoom-in}
  .pdtox-imb img{display:block;width:100%;height:auto;background:#fff}
  .pdtox-credit{display:block;font-size:11px;color:var(--pd-faint);margin-top:2px}
  .pdtox-im figcaption{display:flex;flex-direction:column;gap:1px;font-size:12px;line-height:1.45;color:var(--pd-muted);text-align:center}
  .pdtox-im figcaption bdi{color:var(--pd-faint);font-size:11px}
  .pdtox-qim{margin:0 auto 14px;max-width:290px;direction:ltr}
  .pdtox-cap{margin-top:8px;font-size:13px;color:var(--pd-accent-2);direction:rtl;text-align:right}
  .pdtox-zoom{position:fixed;inset:0;z-index:5;display:grid;place-items:center;padding:18px;background:rgba(3,10,7,.86);backdrop-filter:blur(6px);animation:pdtoxIn .2s var(--pd-ease)}
  .pdtox-zoom figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:10px;max-width:min(94vw,640px)}
  .pdtox-zoom img{display:block;width:min(94vw,560px);max-height:72vh;object-fit:contain;background:#fff;border-radius:16px}
  .pdtox-zoom figcaption{color:#fff;font-size:14px;text-align:center}
  .pdtox-zoom .pdtox-btn{position:absolute;top:14px;inset-inline-end:14px}
  .pdtox-qzcard{padding:20px;border-radius:24px;border:1px solid var(--pd-line);background:var(--pd-glass);display:grid;gap:16px}
  .pdtox-qzcard h3{font-size:19px}
  .pdtox-qzcard p{font-size:14px;color:var(--pd-muted);line-height:1.8}
  .pdtox-qzcard label{font-size:14px;color:var(--pd-muted);display:block;margin-bottom:8px}
  .pdtox-best{display:flex;gap:10px;flex-wrap:wrap}
  html.pd-light .pdtox{--ph-w:11,42,28;--ph-y:#92400E;--ph-mint:#047857;--ph-red:#B91C1C;--ph-or:#C2410C;color-scheme:light;
    background:radial-gradient(1200px 600px at 85% -10%,rgba(52,211,153,.14),transparent 60%),radial-gradient(900px 500px at -10% 110%,rgba(163,230,53,.10),transparent 60%),var(--pd-bg)}
  html.pd-light .pdtox-card,html.pd-light .pdtox-ch,html.pd-light .pdtox-lsec,html.pd-light .pdtox-form,html.pd-light .pdtox-q{background:#fff;box-shadow:0 10px 30px -22px rgba(16,90,60,.45)}
  html.pd-light .pdtox-card:hover{box-shadow:0 18px 40px -20px rgba(16,90,60,.35)}
  html.pd-light .pdtox-hero{background:linear-gradient(135deg,rgba(52,211,153,.14),#fff)}
  html.pd-light .pdtox-lv.boss{background:rgba(250,204,21,.10);border-color:rgba(202,138,4,.35)}
  html.pd-light .pdtox-pt.hit,html.pd-light .pdtox-ltip{background:rgba(250,204,21,.12);outline-color:rgba(202,138,4,.4);border-color:rgba(202,138,4,.4)}
  html.pd-light .pdtox-lsec.hit{border-color:rgba(202,138,4,.55);box-shadow:0 0 0 3px rgba(250,204,21,.18)}
  html.pd-light .pdtox-arena{background:linear-gradient(180deg,rgba(52,211,153,.12),#fff)}
  html.pd-light .pdtox-arena.boss{background:linear-gradient(180deg,rgba(250,204,21,.16),#fff);border-color:rgba(202,138,4,.3)}
  html.pd-light .pdtox-result{background:linear-gradient(180deg,rgba(52,211,153,.14),#fff)}
  html.pd-light .pdtox-result.lose{background:linear-gradient(180deg,rgba(248,113,113,.14),#fff)}
  html.pd-light .pdtox-opt.ok{background:rgba(5,150,105,.14);border-color:#059669}
  html.pd-light .pdtox-opt.no{background:rgba(220,38,38,.10);border-color:#DC2626}
  html.pd-light .pdtox-opt.no .k{background:#DC2626;color:#fff}
  html.pd-light .pdtox-xbtn,html.pd-light .pdtox-lbtn{background:rgba(5,150,105,.08);border-color:rgba(5,150,105,.4)}
  html.pd-light .pdtox-xp{background:rgba(5,150,105,.05);border-color:rgba(5,150,105,.4)}
  html.pd-light .pdtox-hp i{background:linear-gradient(90deg,#DC2626,#EA580C)}
  .pdtox-lead{color:var(--pd-muted);font-size:14.5px;line-height:1.8;margin:0 0 14px}
  .pdtox-learn{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
  .pdtox-lcard p{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;line-height:1.7}
  .pdtox-lcard .pdtox-secs{text-align:right;font-size:12.5px}
  .pdtox-toc{display:flex;flex-wrap:wrap;gap:6px}
  .pdtox-toc button{font:inherit;cursor:pointer;padding:6px 11px;border-radius:99px;border:1px solid var(--pd-line-2);background:var(--pd-glass);color:inherit;text-decoration:none;font-size:13px;line-height:1.5}
  .pdtox-toc button b{color:var(--pd-accent);margin-inline-end:2px}
  html.pd-light .pdtox-toc button{font:inherit;cursor:pointer;background:#fff}
  .pdtox-xp .nb-sec{margin-top:8px;padding:12px;border:0;box-shadow:none;background:transparent}
  .pdtox-e{direction:rtl;text-align:right;line-height:1.85}
  .pdtox-e mark{background:none;color:var(--ph-y);font-weight:600}
  .pdtox-e bdi{unicode-bidi:isolate}
  .pdtox-tab{min-width:0;padding:0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  @media (max-width:420px){.pdtox-tab{font-size:13px}}`; document.head.append(st);

  /* ---------- root ---------- */
  const root = document.createElement('div');
  root.className = 'pdtox'; root.id = 'pdtoxys'; root.hidden = true; root.tabIndex = -1;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'علم السموم');
  document.body.append(root);
  let view = 'home', cur = {}, battle = null, exam = null, timerId = 0, lastFocus = null;

  const X_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const BACK_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';

  function top(title, backTo) {
    const { r } = rank();
    return `<header class="pdtox-top">
      ${backTo ? `<button type="button" class="pdtox-btn" data-go="${backTo}" aria-label="رجوع">${BACK_ICON}<span class="hide-xs">رجوع</span></button>` : ''}
      <h1>${title}</h1>
      <span class="pdtox-chip hide-xs" title="رتبتك">${r[2]} ${r[1]}</span>
      <span class="pdtox-chip hide-xs" title="نقاط الخبرة">✨ ${stats.xp} XP</span>
      <button type="button" class="pdtox-btn" data-act="sound" aria-label="${sound ? 'كتم الصوت' : 'تشغيل الصوت'}">${sound ? '🔊' : '🔇'}</button>
      <button type="button" class="pdtox-btn" data-act="close" aria-label="إغلاق اللعبة">${X_ICON}</button>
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
      S.set('pdtox_done', done);
      const { r } = rank();
      S.set('pdtox_hub', { courses: { tox: { s: done.filter((id) => byId[id]).length, max: BANK.length, next: null } }, next: null, xp: stats.xp, rank: r[1], ric: r[2], t: Date.now() });
    } catch (e) { /* storage may be blocked */ }
  }


  /* ---------- views ---------- */
  // 2026-12-11: the subject is «مركز السموم» — the notes tab is the rooms, the games tab is the centre floor
  const tabsHtml = () => `<div class="pdtox-tabs" role="tablist" aria-label="أقسام التحدي">
      <button type="button" role="tab" class="pdtox-tab" id="pdtoxTabLearn" aria-selected="${tab === 'learn'}" aria-controls="pdtoxPanel" data-tab="learn">📖 الغرف</button>
      <button type="button" role="tab" class="pdtox-tab" id="pdtoxTabLab" aria-selected="${tab === 'lab'}" aria-controls="pdtoxPanel" data-tab="lab">🚨 المركز</button>
      <button type="button" role="tab" class="pdtox-tab" id="pdtoxTabPast" aria-selected="${tab === 'past'}" aria-controls="pdtoxPanel" data-tab="past">📝 الأسئلة</button></div>`;

  function chapterCards(c) {
    return CH[c].map(([id, en, ar, ic]) => {
      const lv = [1, 2, 3, 4].map((l) => {
        const s = starsOf(c, id, l), open = unlockedLv(c, id, l), n = Math.max(5, Math.min(8, pool(c, id, l).length));
        return `<button type="button" class="pdtox-lv${l === 4 ? ' boss' : ''}${open ? '' : ' locked'}" data-play="${c}|${id}|${l}" ${open ? '' : 'disabled aria-disabled="true"'} aria-label="${LV[l].t}${open ? '' : ' (مقفلة)'}">
          <span class="ic" aria-hidden="true">${open ? LV[l].ic : '🔒'}</span>${LV[l].t}<span class="s" aria-label="${s} نجوم">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</span><span class="sr-only">${n} أسئلة</span></button>`;
      }).join('');
      const les = '';   // 2026-12-04: the lecture notes live in the «الشرح» tab only; no second copy on the question cards
      return `<div class="pdtox-ch"><div class="pdtox-ch-head"><span class="big" aria-hidden="true">${ic}</span><div><b>${ar}</b><span>${en}</span></div><span class="st">⭐ ${chStars(c, id)}/12</span></div>${les}<div class="pdtox-lvls">${lv}</div></div>`;
    }).join('');
  }

  /* ---------- «الغرف» tab: one card per room (chapter) ---------- */
  const WARD = Object.fromEntries((window.PD_TOX_CHAPTERS || []).map((x) => [x.id, x]));
  function learnPanel() {
    const c = 'tox';
    return `<p class="pdtox-lead">كل شابتر غرفة بمركز السموم. جوّا كل غرفة الشرح من الشرائح بالعربي والمصطلحات بالإنجليزي، ورقم الشريحة جنب كل نقطة، ومشاهد متحركة بزر «▶ شوف كيف بيصير». بعد الغرفة روح لـ «المركز» تعالج حالاتها، أو لـ «الأسئلة».</p>
      <div class="pdtox-learn">${CH[c].map(([id, en, ar, ic]) => {
        const L = lessonOf(c, id); if (!L) return '';
        const w = WARD[id] || {};
        const pts = L.sec.reduce((a, x) => a + NB.count(x), 0), st = chStars(c, id), sc = L.sec.filter((x) => x.scene).length;
        return `<button type="button" class="pdtox-card pdtox-lcard" data-lesson="${c}|${id}">
          <span class="big" aria-hidden="true">${ic}</span><b>${esc(w.room || ar)}</b><span class="en">${esc(ar)} · ${esc(en)}</span>
          <p class="pdtox-secs">${L.sec.map((x) => esc(x.h)).join(' · ')}</p>
          <span class="meta"><span>${arN(L.sec.length, 'قسم', 'قسمين', 'أقسام')} · ${arN(pts, 'معلومة', 'معلومتين', 'معلومات')}${sc ? ` · ▶ ${sc}` : ''}</span><span>${st ? `⭐ ${st}/12` : `${arN(pool(c, id).length, 'سؤال', 'سؤالين', 'أسئلة')}`}</span></span></button>`;
      }).join('')}</div>`;
  }

  /* ---------- «المركز» tab: the poison-centre games (tox-lab.js) ---------- */
  const LAB = window.PD_TOX_LAB;
  const labPanel = () => (LAB ? '<div id="pdtoxLab"></div>' : '<p class="pdtox-note">الألعاب ما انحمّلت، جرّب تحدّث الصفحة.</p>');
  function mountLab() { const el = root.querySelector('#pdtoxLab'); if (el && LAB) LAB.mount(el, { esc, lt, sound: () => sound }); }

  /* ---------- «أسئلة سابقة» tab: mid and final 2026 (genetics-past.js) ---------- */
  const SRC = { final: ['الفاينل', '🎓'], mid1: ['نصفي ديسمبر 2026', '📝'], mid2: ['نصفي نموذج 2', '📝'], mid3: ['نصفي BPHD 5347', '📝'] };
  let pastBest = S.get('pdtox_past', {});
  /* 2026-12-06 (owner): one tab «أسئلة سابقة» holds every question — no levels. The two exams, then each chapter's
     questions (the reference bank and the exam questions of that chapter together), then the mixed modes. */
  const chQs = (id) => BANK.filter((q) => q.ch === id);
  let done = S.get('pdtox_done', []);           // ids answered right at least once (progress on /challenges)
  function pastPanel() {
    const c = 'tox';
    const best = (k) => (pastBest[k] != null ? `🏅 ${pastBest[k]}%` : 'ما جرّبته لسا');
    const card = (k, t, ic, n, d) => `<button type="button" class="pdtox-card" data-past="${k}"><span class="big" aria-hidden="true">${ic}</span><b>${t}</b>
      <p>${d}</p><span class="meta"><span>${n} سؤال</span><span>${best(k)}</span></span></button>`;
    const nWrong = wrong.filter((id) => byId[id] && byId[id].c === c).length;
    const acc = stats.ans ? Math.round((stats.ok / stats.ans) * 100) : 0;
    const chCards = CH[c].map(([id, en, ar, ic]) => {
      const qs = chQs(id), right = qs.filter((q) => done.includes(q.id)).length;
      return `<button type="button" class="pdtox-card" data-past="ch:${id}"><span class="big" aria-hidden="true">${ic}</span><div><b>${ar}</b><span>${qs.length} سؤال · ✓ ${right}${pastBest['ch:' + id] != null ? ` · 🏅 ${pastBest['ch:' + id]}%` : ''}</span></div></button>`;
    }).join('');
    return `<p class="pdtox-lead">أسئلة أربع امتحانات سابقة زي ما إجت، كلها ورا بطاقة وحدة (وكل جواب مفحوص من الشرائح)، وأسئلة كل غرفة بأسلوب Casarett &amp; Doull وGoldfrank بصياغتنا. بعد كل سؤال التوضيح ورقم الشريحة. ما في قلوب، وكل غلطة بتنحفظ لتراجعها.</p>
      <section class="pdtox-sec" style="margin-top:0"><h3>أسئلة الامتحانات</h3><div class="pdtox-grid">
        ${card('exams', 'كل أسئلة الامتحانات', '🎓', PAST.length, 'الفاينل والنصفيات الثلاثة بمكان واحد، وكل سؤال مكتوب عليه من أي امتحان')}
      </div></section>
      <section class="pdtox-sec"><h3>حسب القسم</h3><div class="pdtox-mini">${chCards}</div></section>
      <section class="pdtox-sec"><h3>أوضاع أخرى</h3><div class="pdtox-mini">
        <button type="button" class="pdtox-card" data-past="mix"><span class="big" aria-hidden="true">🎲</span><div><b>خلطة عشوائية</b><span>20 سؤال من كل المادة</span></div></button>
        <button type="button" class="pdtox-card" data-go="examSetup"><span class="big" aria-hidden="true">📝</span><div><b>امتحان تجريبي</b><span>${EXAM_N} سؤال، بوقت، والنتيجة بالآخر</span></div></button>
        <button type="button" class="pdtox-card" data-go="mistakes"><span class="big" aria-hidden="true">🔁</span><div><b>راجع أخطاءك</b><span>${nWrong ? `${nWrong} سؤال بانتظارك` : 'ما في أخطاء محفوظة لسا'}</span></div></button>
        <button type="button" class="pdtox-card" data-go="stats"><span class="big" aria-hidden="true">📊</span><div><b>إحصائياتي</b><span>${stats.ans} إجابة · دقة ${acc}% · ✓ ${done.length}/${BANK.length}</span></div></button>
      </div></section>`;
  }
  function startPast(k) {
    let set, title;
    if (k === 'mix') { set = shuffle(BANK).slice(0, 20); title = '🎲 خلطة عشوائية'; }
    else if (k.startsWith('ch:')) { const id = k.slice(3), info = chInfo('tox', id); if (!info) return; set = shuffle(chQs(id)); title = `${info[3]} ${info[2]}`; }
    // 2026-12-11 (owner): every exam question sits behind one card, in exam order (final, then the three mids)
    else if (k === 'exams') { set = ['final', 'mid1', 'mid2', 'mid3'].flatMap((x) => PAST.filter((q) => q.src === x)); title = '🎓 كل أسئلة الامتحانات'; }
    else { set = PAST.filter((q) => q.src === k); title = `📄 ${SRC[k][0]}`; }
    if (!set.length) return;
    startBattle(null, null, 0, { practice: true, set, mode: 'past', key: k, title });
  }

  function renderHome(t) {
    view = 'home'; if (t) { tab = t; S.set('pdtox_tab', t); }
    const c = 'tox';
    const { r, nx } = rank();
    const pct = nx ? Math.round(((stats.xp - r[0]) / (nx[0] - r[0])) * 100) : 100;
    const acc = stats.ans ? Math.round((stats.ok / stats.ans) * 100) : 0;
    const nWrong = wrong.filter((id) => byId[id] && byId[id].c === c).length;
    const panel = tab === 'learn' ? learnPanel() : tab === 'lab' ? labPanel() : pastPanel();
    paint(`${top('☠️ مركز السموم · علم السموم')}
    <div class="pdtox-wrap">
      <section class="pdtox-hero">
        <div><h2>حالة تسمّم قدامك: شو بتوصي فيه؟</h2>
        <p>${CH[c].length} غرفة بشرح ومشاهد متحركة، ${BANK.length} سؤال (منهم ${PAST.length} من أربع امتحانات سابقة)، وحالات بمركز السموم.</p></div>
        <div class="pdtox-rank"><span class="ic" aria-hidden="true">${r[2]}</span><div><b>${r[1]}</b>
          <small>${nx ? `${nx[0] - stats.xp} XP للرتبة التالية: ${nx[1]}` : 'وصلت لأعلى رتبة!'}</small>
          <div class="pdtox-xpbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div></div>
      </section>
      ${tabsHtml()}
      <section class="pdtox-sec" id="pdtoxPanel" role="tabpanel" aria-labelledby="pdtoxTab${tab === 'learn' ? 'Learn' : tab === 'lab' ? 'Lab' : 'Past'}" style="margin-top:18px">${panel}</section>
      <p class="pdtox-note">الشرح من شرائح المادة (د. جهاد عبدالله شعبان، 413 شريحة)، والرقم جنب كل نقطة وكل توضيح هو رقم الشريحة. غرفة «مواضيع زيادة بالفاينل» مكتوبة من مراجع عامة مش من الشرائح، وهاد مكتوب جوّاها. أسئلة الغرف بأسلوب كتب الأسئلة المعروفة بس بصياغتنا. إذا شكّيت بسؤال اضغط 🚩.</p>
    </div>`);
    if (tab === 'lab') mountLab();
  }
  const renderCourse = () => renderHome('past');

  function renderLesson(c, ch, hit) {
    const L = lessonOf(c, ch); if (!L) return renderHome('learn');
    view = 'lesson'; cur.c = c;
    const [, en, ar, ic] = chInfo(c, ch);
    const firstOpen = [1, 2, 3, 4].find((l) => unlockedLv(c, ch, l) && !starsOf(c, ch, l)) || 1;
    const toc = `<nav class="pdtox-toc" aria-label="أقسام الشرح">${L.sec.map((s, i) => `<button type="button" data-sec="${i + 1}"><b>${i + 1}</b> ${esc(s.h)}</button>`).join('')}</nav>`;
    const secs = (L.sec || []).map((s, i) => NB.section(s, { n: i + 1, id: `pdtoxSec${i + 1}`, hit: hit === i + 1, after: figOf(ch, i) })).join('');
    paint(`${top(`📖 ${ar}`, 'learnBack')}
    <div class="pdtox-wrap"><article class="pdtox-lesson" dir="rtl">
      <div><span class="pdtox-chip pdtox-lchip">${ic} ${COURSES[c].t} · <span dir="ltr">${esc(en)}</span></span></div>
      <p class="pdtox-lsum" data-noi18n>${NB.tx(L.sum)}</p>
      ${toc}
      ${secs}
      ${L.tip ? `<div class="pdtox-ltip"><b>💡 حيلة حفظ</b><span data-noi18n>${NB.tx(L.tip)}</span></div>` : ''}
      <div class="pdtox-actions" style="justify-content:center"><button type="button" class="pdtox-btn pri" data-past="ch:${ch}">أسئلة الغرفة ←</button><button type="button" class="pdtox-btn" data-tab="lab">🚨 المركز</button><button type="button" class="pdtox-btn" data-go="learnBack">كل الغرف</button></div>
    </article></div>`);
    if (hit) { const el = document.getElementById(`pdtoxSec${hit}`); el && setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60); }
  }

  function zoomImg(k) {
    const m = IM[k]; if (!m) return;
    const z = document.createElement('div'); z.className = 'pdtox-zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', m[3]);
    z.innerHTML = `<button type="button" class="pdtox-btn" data-act="zoomclose" aria-label="إغلاق">${X_ICON}</button><figure><img src="${imUrl(k)}" alt="${esc(m[3])}"><figcaption><span dir="auto">${esc(m[2])}</span> · <bdi dir="ltr">${esc(m[3])}</bdi></figcaption></figure>`;
    root.append(z); const b = z.querySelector('button'); b && b.focus({ preventScroll: true });
  }
  const closeZoom = () => { const z = root.querySelector('.pdtox-zoom'); if (z) { z.remove(); return true; } return false; };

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
    const opts = it.order.map((oi, k) => `<button type="button" class="pdtox-opt" data-opt="${k}" ${k === 0 ? 'data-autofocus' : ''}><span class="k">${keys[k]}</span><span>${esc(q.o[oi])}</span></button>`).join('');
    const title = b.title ? b.title : b.practice ? '🔁 راجع أخطاءك' : `${info[3]} ${info[2]} · ${LV[b.l].t}`;
    paint(`${top(title, b.mode === 'past' ? 'pastBack' : b.practice ? 'home' : 'courseBack')}
    <div class="pdtox-wrap">
      <section class="pdtox-arena${b.l === 4 && !b.practice ? ' boss' : ''}" id="pdtoxArena">
        <div class="pdtox-fighter"><span class="av" id="pdtoxMe" aria-hidden="true" data-fe-keep>🦆</span><span class="nm">د. البطة</span><div class="pdtox-hearts" aria-label="القلوب المتبقية: ${b.practice ? 'غير محدودة' : b.hearts}">${hearts}</div></div>
        <span class="pdtox-vs" aria-hidden="true">VS</span>
        <div class="pdtox-fighter"><span class="av" id="pdtoxBoss" aria-hidden="true">${b.l === 4 && !b.practice ? '👑' : ''}${info[3]}</span><span class="nm">${bossName(b)}</span>
          <div class="pdtox-hp" role="progressbar" aria-label="صحة الزعيم" aria-valuenow="${hpPct}" aria-valuemin="0" aria-valuemax="100"><i id="pdtoxHp" style="width:${hpPct}%"></i></div></div>
        <div class="pdtox-flash" id="pdtoxFlash"></div>
      </section>
      <div class="pdtox-status"><span class="pdtox-chip">سؤال ${b.i + 1}/${n}</span><span class="pdtox-chip pdtox-combo" id="pdtoxCombo">🔥 سلسلة ${b.combo}</span><span class="grow"></span><span class="pdtox-chip">✨ +${b.xp}</span></div>
      <div class="pdtox-prog"><i style="width:${(b.i / n) * 100}%"></i></div>
      <article class="pdtox-q" aria-live="polite">
        <div class="tags"><span class="tag">${q.src ? SRC[q.src][1] + ' ' + SRC[q.src][0] : chInfo(q.c, q.ch)[3] + ' ' + chInfo(q.c, q.ch)[2]}</span></div>
        ${qfig(q)}<h4 lang="en">${esc(q.q)}</h4>
        <div class="pdtox-opts" lang="en">${opts}</div>
        <div id="pdtoxFb"></div>
      </article>
      <div class="pdtox-actions">
        ${b.fifty && !q.tf && q.o.length > 2 && !q.fix ? '<button type="button" class="pdtox-btn" data-act="fifty">✂️ 50:50 <small style="color:var(--pd-faint)">(مرة واحدة)</small></button>' : ''}
        <button type="button" class="pdtox-btn pdtox-tool${flags.includes(q.id) ? ' on' : ''}" data-act="flag" aria-pressed="${flags.includes(q.id)}">🚩 ${flags.includes(q.id) ? 'مُبلّغ عنه' : 'أبلغ عن السؤال'}</button>
        <span class="grow"></span>
        <button type="button" class="pdtox-btn pri" data-act="next" id="pdtoxNext" disabled>${b.i + 1 === n ? 'النتيجة' : 'التالي'} ←</button>
      </div>
    </div>`);
    b.answered = false;
  }
  function floatText(target, text, color) {
    const arena = document.getElementById('pdtoxArena'); if (!arena || !target) return;
    const a = arena.getBoundingClientRect(), t = target.getBoundingClientRect();
    const d = document.createElement('span'); d.className = 'pdtox-dmg'; d.textContent = text; d.style.color = color;
    d.style.left = `${t.left - a.left + t.width / 2 - 20}px`; d.style.top = `${t.top - a.top - 6}px`;
    arena.append(d); setTimeout(() => d.remove(), 1000);
  }
  const isLight = () => document.documentElement.classList.contains('pd-light');
  function anim(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function answerBattle(k) {
    const b = battle; if (b.answered) return;
    b.answered = true;
    const it = b.items[b.i], q = it.q, right = k === it.answer;
    const btns = [...root.querySelectorAll('.pdtox-opt')];
    btns.forEach((x, j) => { x.disabled = true; if (j === it.answer) x.classList.add('ok'); else if (j === k) x.classList.add('no'); });
    stats.ans++;
    const me = document.getElementById('pdtoxMe'), boss = document.getElementById('pdtoxBoss'), fl = document.getElementById('pdtoxFlash');
    if (right) {
      b.ok++; b.combo++; b.best = Math.max(b.best, b.combo); stats.ok++; stats.best = Math.max(stats.best, b.combo);
      const gain = Math.round((10 + 2 * (b.combo - 1)) * (b.l === 4 ? 1.5 : 1));
      b.xp += gain; stats.xp += gain;
      if (b.practice) wrong = wrong.filter((id) => id !== q.id);
      if (!done.includes(q.id)) done.push(q.id);
      anim(me, 'lunge'); setTimeout(() => anim(boss, 'hit'), 180); anim(fl, 'green');
      floatText(boss, b.combo >= 3 ? `CRIT ×${b.combo}!` : `-${gain}`, b.combo >= 3 ? (isLight() ? '#C2410C' : '#FDBA74') : (isLight() ? '#4D7C0F' : '#A3E635'));
      const hp = document.getElementById('pdtoxHp'); hp && (hp.style.width = `${Math.round(((b.items.length - b.ok) / b.items.length) * 100)}%`);
      beep('ok');
      if (b.combo === 10) ach('gcombo');
    } else {
      b.combo = 0; if (!b.practice) b.hearts--;
      if (!wrong.includes(q.id)) wrong.push(q.id);
      anim(me, 'hit'); anim(fl, 'red'); floatText(me, k === -1 ? 'وقت!' : '-❤️', isLight() ? '#B91C1C' : '#FCA5A5');
      const hs = root.querySelectorAll('.pdtox-hearts span'); hs[b.hearts] && hs[b.hearts].classList.add('lost');
      beep('bad');
    }
    b.log.push({ id: q.id, right, pick: k >= 0 ? q.o[it.order[k]] : null });
    const c = document.getElementById('pdtoxCombo'); if (c) { c.textContent = `🔥 سلسلة ${b.combo}`; anim(c, 'hot'); }
    save();
    document.getElementById('pdtoxFb').innerHTML = `<div class="pdtox-fb ${right ? 'ok' : 'no'}"><b>${right ? pickPraise() : 'إجابة خاطئة'}</b>
      ${right ? '' : `<div class="ans">✓ ${esc(q.o[q.a])}</div>`}<p class="pdtox-e" dir="rtl" data-noi18n>${lt(q.e)}</p>${qcap(q)}${!right && lessonOf(q.c, q.ch) ? `<button type="button" class="pdtox-xbtn" data-act="explain" data-q="${q.id}" aria-expanded="false"><span aria-hidden="true">📖</span>افهمها أكثر</button><div class="pdtox-xbox"></div>` : ''}</div>`;
    const nx = document.getElementById('pdtoxNext'); nx.disabled = false;
    if (!b.practice && b.hearts <= 0) nx.innerHTML = 'النتيجة ←';
    nx.focus({ preventScroll: true });
    document.getElementById('pdtoxFb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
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
    if (b.mode === 'past') { const pct = Math.round((b.ok / n) * 100); if (!(pastBest[b.key] >= pct)) { pastBest[b.key] = pct; S.set('pdtox_past', pastBest); } }
    save(); beep(win ? 'win' : 'lose');
    const mistakes = b.log.filter((x) => !x.right);
    const review = mistakes.map((x) => { const q = byId[x.id], ex = explainFor(q); return `<div class="pdtox-rv"><div class="q">${esc(q.q)}</div>${x.pick ? `<div class="y">✗ ${esc(x.pick)}</div>` : ''}<div class="c">✓ ${esc(q.o[q.a])}</div><p class="pdtox-e" dir="rtl" data-noi18n>${lt(q.e)}</p>${ex ? `<button type="button" class="pdtox-xbtn" data-lesson="${q.c}|${q.ch}|${ex.n}"><span aria-hidden="true">📖</span><span dir="auto">${esc(ex.s.h)}</span></button>` : ''}</div>`; }).join('');
    const nextOpen = !b.practice && win && b.l < 4;
    const title = b.title ? b.title : b.practice ? '🔁 مراجعة الأخطاء' : `${chInfo(b.c, b.ch)[3]} ${chInfo(b.c, b.ch)[2]} · ${LV[b.l].t}`;
    paint(`${top(title, b.mode === 'past' ? 'pastBack' : b.practice ? 'home' : 'courseBack')}
    <div class="pdtox-wrap">
      <section class="pdtox-result${win ? '' : ' lose'}">
        <div class="big" aria-hidden="true">${b.practice ? '📘' : win ? (b.l === 4 ? '🏆' : '🎉') : '💔'}</div>
        <h2>${b.mode === 'past' ? `خلّصت الامتحان: ${Math.round((b.ok / n) * 100)}%` : b.practice ? 'انتهت جولة المراجعة' : win ? (b.l === 4 ? 'هزمت الزعيم!' : 'انتصار!') : 'خسرت القلوب… حاول مرة ثانية'}</h2>
        ${!b.practice ? `<div class="stars" aria-label="${stars} من 3 نجوم">${[1, 2, 3].map((s) => `<span class="${s <= stars ? '' : 'off'}">⭐</span>`).join('')}</div>` : ''}
        <div class="pdtox-kpis"><div><b>${b.ok}/${b.log.length}</b><span>إجابات صحيحة</span></div><div><b>${Math.round((b.ok / Math.max(1, b.log.length)) * 100)}%</b><span>الدقة</span></div><div><b>${b.best}</b><span>أفضل سلسلة</span></div><div><b>+${b.xp}</b><span>XP</span></div></div>
        <div class="pdtox-actions" style="justify-content:center">
          ${nextOpen ? `<button type="button" class="pdtox-btn pri" data-play="${b.c}|${b.ch}|${b.l + 1}" data-autofocus>المرحلة التالية: ${LV[b.l + 1].t} ←</button>` : ''}
          ${b.mode === 'past' ? `<button type="button" class="pdtox-btn pri" data-past="${b.key}" data-autofocus>🔄 من جديد</button><button type="button" class="pdtox-btn" data-go="pastBack">كل الامتحانات</button>` : b.practice ? (wrong.length ? '<button type="button" class="pdtox-btn pri" data-go="mistakes" data-autofocus>جولة أخرى</button>' : '') : `<button type="button" class="pdtox-btn${nextOpen ? '' : ' pri'}" data-play="${b.c}|${b.ch}|${b.l}" ${nextOpen ? '' : 'data-autofocus'}>🔄 أعد المحاولة</button>`}
          ${!b.practice && lessonOf(b.c, b.ch) ? `<button type="button" class="pdtox-btn" data-lesson="${b.c}|${b.ch}">📖 راجع شرح القسم</button>` : ''}
          ${b.mode === 'past' ? '' : `<button type="button" class="pdtox-btn" data-go="${b.practice ? 'home' : 'courseBack'}">${b.practice ? 'الرئيسية' : 'كل الغرف'}</button>`}
        </div>
        ${b.practice && !b.mode && !wrong.length ? '<p class="pdtox-note">صححت كل أخطائك المحفوظة</p>' : ''}
      </section>
      ${review ? `<section class="pdtox-sec"><h3>راجع ما أخطأت فيه</h3><div class="pdtox-review">${review}</div></section>` : ''}
    </div>`);
  }

  /* ---------- mistakes mode ---------- */
  function startMistakes() {
    const ids = wrong.filter((id) => byId[id]);
    if (!ids.length) {
      paint(`${top('🔁 راجع أخطاءك', 'home')}<div class="pdtox-wrap"><div class="pdtox-empty"><div style="font-size:54px">🌱</div><p>لا توجد أخطاء محفوظة. كل سؤال تخطئ فيه يُحفظ هنا لتراجعه لاحقاً.</p><div class="pdtox-actions" style="justify-content:center"><button type="button" class="pdtox-btn pri" data-go="home" data-autofocus>ابدأ اللعب</button></div></div></div>`);
      return;
    }
    startBattle(null, null, 1, { practice: true, set: shuffle(ids).slice(0, 10).map((id) => byId[id]) });
  }


  /* ---------- exam mode ---------- */
  const EXAM_N = 25;   // the mock exam
  let examCfg = { c: 'tox', n: EXAM_N, timed: true, ch: 'all' };
  function renderExamSetup(c) {
    view = 'examSetup'; if (c) { examCfg.c = c; examCfg.ch = 'all'; }
    const seg = (name, items, val) => `<div class="pdtox-seg" role="radiogroup">${items.map(([v, t]) => `<button type="button" role="radio" aria-checked="${String(v) === String(val)}" class="${String(v) === String(val) ? 'on' : ''}" data-cfg="${name}" data-val="${v}">${t}</button>`).join('')}</div>`;
    const chs = [['all', 'كل الغرف']].concat(CH[examCfg.c].map((x) => [x[0], x[2]]));
    paint(`${top('📝 امتحان تجريبي', 'home')}
    <div class="pdtox-wrap">
      <div class="pdtox-form">
        <div><label>القسم</label>${seg('ch', chs, examCfg.ch)}</div>
        <div><label>عدد الأسئلة</label>${seg('n', [[10, '10'], [EXAM_N, `${EXAM_N} (امتحان تجريبي)`], [40, '40'], [60, '60']], examCfg.n)}</div>
        <div><label>المؤقت</label>${seg('timed', [['true', '60 ثانية لكل سؤال'], ['false', 'بدون وقت']], examCfg.timed)}</div>
        <div class="pdtox-actions"><span class="grow" style="color:var(--pd-faint);font-size:13px">لا تظهر الإجابات أثناء الامتحان؛ تراجعها كلها في النهاية.</span><button type="button" class="pdtox-btn pri" data-act="examStart" data-autofocus>ابدأ الامتحان ←</button></div>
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
    const opts = it.order.map((oi, k) => `<button type="button" class="pdtox-opt" data-xopt="${k}" ${k === 0 ? 'data-autofocus' : ''}><span class="k">${keys[k]}</span><span>${esc(q.o[oi])}</span></button>`).join('');
    paint(`${top(`📝 امتحان العلاجيات`, 'examQuit')}
    <div class="pdtox-wrap">
      <div class="pdtox-status"><span class="pdtox-chip">سؤال ${e.i + 1}/${n}</span><span class="grow"></span>${e.cfg.timed ? '<span class="pdtox-chip pdtox-timer" id="pdtoxTimer">⏱ 60</span>' : ''}</div>
      <div class="pdtox-prog"><i style="width:${(e.i / n) * 100}%"></i></div>
      <article class="pdtox-q"><div class="tags"><span class="tag">${chInfo(q.c, q.ch)[2]}</span></div>${qfig(q)}<h4 lang="en">${esc(q.q)}</h4><div class="pdtox-opts" lang="en">${opts}</div></article>
      <div class="pdtox-actions"><span class="grow"></span><button type="button" class="pdtox-btn pri" id="pdtoxNext" data-act="examNext" disabled>${e.i + 1 === n ? 'سلّم الامتحان' : 'التالي'} ←</button></div>
    </div>`);
    e.pick = null;
    if (e.cfg.timed) {
      let left = 60; const tEl = document.getElementById('pdtoxTimer');
      timerId = setInterval(() => {
        left--; if (tEl) { tEl.textContent = `⏱ ${left}`; tEl.classList.toggle('low', left <= 10); }
        if (left <= 0) { stopTimer(); examNext(true); }
      }, 1000);
    }
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = 0; } }
  function examPick(k) {
    exam.pick = k;
    root.querySelectorAll('.pdtox-opt').forEach((x, j) => x.classList.toggle('pick', j === k));
    document.getElementById('pdtoxNext').disabled = false;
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
    const review = e.picks.filter((p) => !p.right).map((p) => { const q = byId[p.id]; return `<div class="pdtox-rv"><div class="q">${esc(q.q)}</div><div class="y">✗ ${p.pick ? esc(p.pick) : 'انتهى الوقت'}</div><div class="c">✓ ${esc(q.o[q.a])}</div><p class="pdtox-e" dir="rtl" data-noi18n>${lt(q.e)}</p></div>`; }).join('');
    // per-chapter breakdown
    const per = {};
    e.picks.forEach((p) => { const q = byId[p.id]; (per[q.ch] = per[q.ch] || [0, 0]); per[q.ch][1]++; if (p.right) per[q.ch][0]++; });
    const weak = Object.entries(per).filter(([, v]) => v[1] >= 2 && v[0] / v[1] < 0.6).map(([ch]) => chInfo(e.cfg.c, ch)[2]);
    paint(`${top(`📝 نتيجة الامتحان`, 'home')}
    <div class="pdtox-wrap">
      <section class="pdtox-result${pct >= 60 ? '' : ' lose'}"><div class="big" aria-hidden="true">${pct >= 60 ? '🎓' : '📚'}</div><h2>${pct}% · ${grade}</h2>
        <div class="pdtox-kpis"><div><b>${ok}/${n}</b><span>صحيحة</span></div><div><b>${mins} د</b><span>الوقت</span></div><div><b>+${ok * 5}</b><span>XP</span></div></div>
        ${weak.length ? `<p class="pdtox-note">ركّز مراجعتك على: ${weak.join('، ')}</p>` : ''}
        <div class="pdtox-actions" style="justify-content:center"><button type="button" class="pdtox-btn pri" data-act="examStart" data-autofocus>امتحان جديد</button><button type="button" class="pdtox-btn" data-go="home">الرئيسية</button></div>
      </section>
      ${review ? `<section class="pdtox-sec"><h3>الأسئلة الخاطئة (${n - ok})</h3><div class="pdtox-review">${review}</div></section>` : ''}
    </div>`);
  }

  /* ---------- stats ---------- */
  function renderStats() {
    view = 'stats';
    const acc = stats.ans ? Math.round((stats.ok / stats.ans) * 100) : 0;
    const rows = Object.entries(COURSES).map(([c, v]) => {
      const max = BANK.length, s = done.filter((id) => byId[id]).length;
      return `<div class="pdtox-rv" style="direction:rtl;text-align:right"><b>${v.ic} ${v.t}</b> — ✓ ${s}/${max} سؤال جاوبته صح<div class="pdtox-xpbar"><i style="width:${(s / max) * 100}%"></i></div></div>`;
    }).join('');
    const fl = flags.filter((id) => byId[id]).map((id) => byId[id]);
    paint(`${top('📊 إحصائياتي', 'home')}
    <div class="pdtox-wrap">
      <div class="pdtox-kpis" style="justify-content:flex-start"><div><b>${stats.xp}</b><span>XP</span></div><div><b>${stats.ans}</b><span>إجابة</span></div><div><b>${acc}%</b><span>الدقة</span></div><div><b>${stats.best}</b><span>أفضل سلسلة</span></div><div><b>${stats.wins}</b><span>انتصار</span></div><div><b>${wrong.length}</b><span>خطأ محفوظ</span></div></div>
      <section class="pdtox-sec"><h3>التقدم في المواد</h3><div class="pdtox-review">${rows}</div></section>
      <section class="pdtox-sec"><h3>🚩 الأسئلة المبلّغ عنها (${fl.length})</h3>
        ${fl.length ? `<div class="pdtox-review">${fl.map((q) => `<div class="pdtox-rv"><div class="q">${esc(q.q)}</div><div class="c">✓ ${esc(q.o[q.a])}</div></div>`).join('')}</div>
        <div class="pdtox-actions"><button type="button" class="pdtox-btn pri" data-act="mailFlags">📩 أرسلها بالإيميل</button><button type="button" class="pdtox-btn" data-act="copyFlags">📋 نسخ</button><button type="button" class="pdtox-btn" data-act="clearFlags">مسح القائمة</button></div>
        <p class="pdtox-note">بتوصل لفريق الموقع على PharmaDuck7@hotmail.com، وبنراجع السؤال ونصلحه.</p>` : '<p class="pdtox-note">لم تبلّغ عن أي سؤال.</p>'}
      </section>
      <section class="pdtox-sec"><div class="pdtox-actions"><button type="button" class="pdtox-btn" data-act="reset">↺ إعادة ضبط تقدم اللعبة</button></div></section>
    </div>`);
  }


  /* ---------- events ---------- */
  root.addEventListener('click', (ev) => {
    if (ev.target.classList && ev.target.classList.contains('pdtox-zoom')) { closeZoom(); return; }
    const t = ev.target.closest('button'); if (!t || t.disabled) return;
    if (t.dataset.zoom) return zoomImg(t.dataset.zoom);
    if (t.dataset.tab) return renderHome(t.dataset.tab);
    if (t.dataset.course) return renderHome('play');
    if (t.dataset.past) return startPast(t.dataset.past);
    if (t.dataset.play) { const [c, ch, l] = t.dataset.play.split('|'); cur.c = c; return startBattle(c, ch, +l); }
    if (t.dataset.sec) { const el = document.getElementById(`pdtoxSec${t.dataset.sec}`); el && el.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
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
      box.innerHTML = `<div class="pdtox-xp" dir="rtl"><small>من شرح القسم · الجزء ${x.n}: ${esc(x.s.h)}</small><ul class="nb-xp" data-noi18n>${x.pick.map((i) => `<li>${x.its[i].html}</li>`).join('')}</ul>
        <details class="pdtox-more"><summary>القسم كامل</summary>${NB.section(x.s, { open: true, after: figOf(q.ch, x.n - 1) })}</details></div>`;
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
      let body = 'Questions I think need checking (العلاجيات الدوائية):\n\n', n = 0;
      for (const q of list) { const add = line(q, n) + '\n\n'; if (encodeURIComponent(body + add).length > 1700) break; body += add; n++; }
      if (n < list.length) {
        body += `(+${list.length - n} more, copied to the clipboard: paste them here)`;
        const all = list.map(line).join('\n\n');
        navigator.clipboard && navigator.clipboard.writeText(all).catch(() => {});
      }
      location.href = 'mailto:PharmaDuck7@hotmail.com?subject=' + encodeURIComponent(`بلاغ أسئلة العلاجيات (${list.length})`) + '&body=' + encodeURIComponent(body);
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
      prog = {}; stats = { xp: 0, ans: 0, ok: 0, best: 0, wins: 0 }; wrong = []; done = []; pastBest = {}; S.set('pdtox_past', pastBest); save(); return renderStats();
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
      else if (e.key === 'Enter' && battle.answered && (!e.target.closest('button') || e.target.closest('.pdtox-opt'))) { e.preventDefault(); nextBattle(); }
    } else if (view === 'exam' && exam) {
      if (k >= 0 && root.querySelector(`[data-xopt="${k}"]`)) { e.preventDefault(); examPick(k); }
      else if (e.key === 'Enter' && exam.pick != null && (!e.target.closest('button') || e.target.closest('.pdtox-opt'))) { e.preventDefault(); examNext(false); }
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
    root.hidden = false; document.body.classList.add('pdtox-lock'); window.pdPause = true;
    route(opts);
    requestAnimationFrame(() => root.classList.add('show'));
    setTimeout(() => { const f = root.querySelector('.pdtox-card'); f && f.focus({ preventScroll: true }); }, 80);
    if (location.hash !== '#tox') history.pushState(null, '', '#tox');
  }
  function close() {
    if (!isOpen) return;
    isOpen = false; stopTimer(); root.classList.remove('show');
    closeT = setTimeout(() => { root.hidden = true; root.innerHTML = ''; }, 320);
    document.body.classList.remove('pdtox-lock'); window.pdPause = false;
    if (location.hash === '#tox') history.replaceState(null, '', location.pathname + location.search);
    lastFocus && lastFocus.focus && lastFocus.focus();
    try { window.pdToxOnClose && window.pdToxOnClose(); } catch (e) { /* host page hook */ }
  }
  function route(opts) {
    const c = 'tox';
    if (opts.play && chInfo(c, opts.play[0])) { tab = 'past'; return startPast('ch:' + opts.play[0]); }
    if (opts.lesson && lessonOf(c, opts.lesson)) { tab = 'learn'; return renderLesson(c, opts.lesson); }
    const TABS = ['learn', 'past', 'lab'];
    if (opts.tab === 'play') opts.tab = 'past';
    return renderHome(TABS.includes(opts.tab) ? opts.tab : TABS.includes(S.get('pdtox_tab', '')) ? S.get('pdtox_tab', '') : 'learn');
  }
  window.pdTox = { open, close, isOpen: () => isOpen, exam: () => { open(); renderExamSetup(); } };
  writeHub();
  /* the phone's back button (2026-12-07): inside a chapter, a lesson or a game it goes one level up and the challenge stays
     open (the hash is put back); only at the top it closes, as before */
  addEventListener('popstate', () => {
    if (location.hash === '#tox' || !isOpen) return;
    if (up()) history.pushState(null, '', '#tox'); else close();
  });
})();
