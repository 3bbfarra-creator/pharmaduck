/* PharmaDuck — Botany Challenge (pharmaceutical botany) — window.pdBot
   Same engine as the Anatomy challenge (public/challenge/anatomy.js): every chapter is a campaign of 4 levels
   (الأساسيات → الفهم → التطبيق → الزعيم), 3 hearts, stars, XP and ranks, exam mode, mistakes review, flags.
   Extras: small lazy WebP pictures (/challenge/botany/*.webp) in lessons and questions, and a second tab with a
   100-question quiz. A wrong answer shows the lesson paragraph it comes from (question field `sec`).
   pdBot.open({ tab: 'play' | 'quiz', play: [ch, level] }), pdBot.close(); host hook window.pdBotOnClose.
   Progress: pdq_prog (keys "bot.ch.l"), pdq_stats, pdq_wrong, pdq_flags, pdq_sound; quiz: pdb_quiz; summary for /challenges: pdb_hub. */
/* 2026-12-07 (owner's request, like the newest challenges): a «📖 الشرح» tab first (one card per chapter; the
   «شرح الشابتر» buttons on the chapter cards are gone), then the stages. The last tab is remembered: pdb_tab. */
(() => {
  if (window.pdBot) return;
  const BANK = window.PD_BOT_QBANK || [];
  const S = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  BANK.forEach((q) => { q.id = hash(q.q); });
  const byId = Object.fromEntries(BANK.map((q) => [q.id, q]));


  const COURSES = {
    bot: { t: 'الصيدلة النباتية', en: 'Pharmaceutical Botany', d: 'المستحضرات العشبية، الخلية والأنسجة، المورفولوجيا، المركبات الفعالة، الجذور والأعشاب والثمار والبذور الطبية', ic: '🌿' }
  };
  // [icon, boss of level 4, short name for the guards of levels 1–3]
  const ICONS = { intro: ['🌿', 'حارس البستان', 'المقدمة'], prep: ['🧪', 'ساحر المستخلصات', 'المستحضرات'], cell: ['🔬', 'ملك البلاستيدات', 'الخلية'],
    organs: ['🌳', 'عملاق الغابة', 'المورفولوجيا'], growth: ['☀️', 'تنين التمثيل الضوئي', 'النمو'], primary: ['🍬', 'سلطان السكريات', 'الأوليّة'],
    secondary: ['⚗️', 'كيميائي الأسرار', 'الثانوية'], roots: ['🥕', 'جنّي الجذور', 'الجذور'], herbs: ['🌼', 'ملكة الأعشاب', 'الأعشاب'],
    seeds: ['🌰', 'حارس البذور', 'الثمار والبذور'] };
  const CH = {};
  (window.PD_BOT_CHAPTERS || []).forEach((x) => { const m = ICONS[x.id] || ['📘', 'الزعيم', x.ar]; (CH[x.c] = CH[x.c] || []).push([x.id, x.t, x.ar, m[0], m[1], m[2]]); });
  Object.keys(COURSES).forEach((c) => { CH[c] = CH[c] || []; });
  const LV = [null,
    { t: 'الأساسيات', en: 'Basics', ic: '🌱' },
    { t: 'الفهم', en: 'Understanding', ic: '🧩' },
    { t: 'التطبيق', en: 'Application', ic: '⚡' },
    { t: 'الزعيم', en: 'Boss', ic: '👑' }];
  const RANKS = [[0, 'بذرة صغيرة', '🌱'], [300, 'نبتة طموحة', '🌿'], [1000, 'عشّاب ماهر', '🍃'], [2500, 'خبير الصيدلة النباتية', '🌳'], [5000, 'بروفيسور النبات', '🎓']];
  const chInfo = (c, id) => CH[c].find((x) => x[0] === id);
  const pool = (c, ch, l) => BANK.filter((q) => q.c === c && q.ch === ch && (l == null || q.l === l));

  /* ---------- pictures: small lazy WebP files; [w, h, Arabic caption, English name] ---------- */
  const IM = window.PD_BOT_IMG || {};
  const imUrl = (k) => `/challenge/botany/${k}.webp`;
  const imTag = (k, cls) => { const m = IM[k]; return m ? `<img${cls ? ` class="${cls}"` : ''} src="${imUrl(k)}" width="${m[0]}" height="${m[1]}" loading="lazy" decoding="async" alt="${esc(m[3])}">` : ''; };
  const gallery = (keys) => { const ks = (keys || []).filter((k) => IM[k]); return ks.length ? `<div class="pdq-gal">${ks.map((k) => `<figure class="pdq-im"><button type="button" class="pdq-imb" data-zoom="${k}" aria-label="تكبير الصورة: ${esc(IM[k][3])}">${imTag(k)}</button><figcaption><span dir="auto">${esc(IM[k][2])}</span><bdi dir="ltr">${esc(IM[k][3])}</bdi></figcaption></figure>`).join('')}</div>` : ''; };
  // a picture inside a question: no caption until the answer is known (the caption could give it away)
  const qfig = (q) => (q.img && IM[q.img]) ? `<figure class="pdq-qim"><button type="button" class="pdq-imb" data-zoom="${q.img}" aria-label="تكبير الصورة">${imTag(q.img).replace(/alt="[^"]*"/, 'alt="صورة للسؤال"')}</button></figure>` : '';
  const qcap = (q) => (q.img && IM[q.img]) ? `<p class="pdq-cap">🖼 <span dir="auto">${esc(IM[q.img][2])}</span> · <bdi dir="ltr">${esc(IM[q.img][3])}</bdi></p>` : '';

  /* ---------- the second tab: 100-question quiz (window.PD_BOT_QUIZ) ---------- */
  const QZ = window.PD_BOT_QUIZ || [];
  const QG = [['all', `كل الأسئلة (${QZ.length})`], ['prep', 'المستحضرات والتقسيم'], ['cell', 'الخلية والأنسجة'], ['organs', 'المورفولوجيا'], ['growth', 'النمو والأيض'], ['primary', 'المركبات الأولية']];
  let qzStat = S.get('pdb_quiz', { best: 0, last: 0, n: 0 });
  let quizCfg = { g: 'all', order: 'seq' }, quiz = null, tab = S.get('pdb_tab', 'learn');   // the last tab (2026-12-07); route() checks it is one this challenge has
  /* ---------- chapter lessons (lessons.js) ---------- */
  const LES = window.PD_BOT_LESSONS || {};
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
  .pdq{position:fixed;inset:0;z-index:70;overflow:auto;overscroll-behavior:contain;color:#fff;
    background:radial-gradient(1200px 600px at 85% -10%,rgba(52,211,153,.16),transparent 60%),radial-gradient(900px 500px at -10% 110%,rgba(163,230,53,.10),transparent 60%),#06110C;
    opacity:0;transform:scale(.985);transition:opacity .35s var(--pd-ease),transform .35s var(--pd-ease)}
  .pdq.show{opacity:1;transform:none}
  .pdq[hidden]{display:none}
  body.pdq-lock{overflow:hidden}
  .pdq-top{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:10px;padding:14px clamp(14px,3vw,28px);
    background:linear-gradient(#06110Cee,#06110Cbb);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--pd-line)}
  .pdq-top h1{font-size:17px;font-weight:600;display:flex;gap:8px;align-items:center;margin-inline-end:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .pdq-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--pd-line-2);background:var(--pd-glass);font-size:14px;transition:background .2s,border-color .2s,transform .2s}
  .pdq-btn:hover{background:var(--pd-glass-2);border-color:rgba(52,211,153,.45)}
  .pdq-btn.pri{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C;font-weight:600;border:0}
  .pdq-btn.pri:hover{transform:translateY(-1px);box-shadow:0 10px 28px -10px rgba(52,211,153,.6)}
  .pdq-btn[disabled]{opacity:.4;pointer-events:none}
  .pdq-chip{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border-radius:999px;background:var(--pd-glass);border:1px solid var(--pd-line);font-size:13px;white-space:nowrap}
  .pdq-lchip{height:auto;min-height:34px;max-width:100%;white-space:normal;flex-wrap:wrap;padding:6px 12px;line-height:1.5}   /* the lesson's course · chapter line wraps on phones (2026-11-30) */
  .pdq-wrap{max-width:1040px;margin:0 auto;padding:clamp(18px,3vw,34px) clamp(14px,3vw,28px) 80px}
  .pdq-hero{display:grid;grid-template-columns:1fr auto;gap:18px;align-items:center;padding:24px;border-radius:28px;border:1px solid var(--pd-line);background:linear-gradient(135deg,rgba(52,211,153,.10),rgba(255,255,255,.02))}
  .pdq-hero h2{font-size:clamp(24px,4vw,34px);line-height:1.25}
  .pdq-hero p{color:var(--pd-muted);margin-top:6px;font-size:15px}
  .pdq-rank{text-align:center;min-width:150px}
  .pdq-rank .ic{font-size:44px;display:block}
  .pdq-rank b{display:block;margin-top:4px}
  .pdq-rank small{color:var(--pd-faint);font-size:12px}
  .pdq-xpbar{height:8px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:8px}
  .pdq-xpbar i{display:block;height:100%;background:linear-gradient(90deg,var(--pd-accent),var(--pd-accent-2));border-radius:9px}
  .pdq-sec{margin-top:28px}
  .pdq-sec h3{font-size:16px;color:var(--pd-muted);font-weight:500;margin-bottom:12px}
  .pdq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
  .pdq-card{position:relative;text-align:start;padding:20px;border-radius:22px;border:1px solid var(--pd-line);background:var(--pd-glass);transition:transform .25s var(--pd-ease),border-color .25s,box-shadow .25s;display:flex;flex-direction:column;gap:8px}
  .pdq-card:hover{transform:translateY(-3px);border-color:rgba(52,211,153,.42);box-shadow:0 22px 50px -18px rgba(52,211,153,.28)}
  .pdq-card .big{font-size:34px;line-height:1}
  .pdq-card b{font-size:18px}
  .pdq-card .en{font-size:13px;color:var(--pd-faint);direction:ltr;text-align:right}
  .pdq-card p{font-size:13.5px;color:var(--pd-muted)}
  .pdq-card .meta{display:flex;gap:10px;justify-content:space-between;font-size:12.5px;color:var(--pd-faint);margin-top:auto;padding-top:6px}
  .pdq-mini{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
  .pdq-mini .pdq-card{flex-direction:row;align-items:center;gap:14px;padding:16px}
  .pdq-mini .pdq-card .big{font-size:28px}
  .pdq-mini .pdq-card span{font-size:12.5px;color:var(--pd-faint);display:block}
  .pdq-ch{padding:18px;border-radius:22px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdq-ch-head{display:flex;align-items:center;gap:12px;margin-bottom:14px}
  .pdq-ch-head .big{font-size:30px}
  .pdq-ch-head b{display:block;font-size:16px}
  .pdq-ch-head span{display:block;font-size:12.5px;color:var(--pd-faint);direction:ltr;text-align:right}
  .pdq-ch-head .st{margin-inline-start:auto;font-size:13px;color:var(--pd-accent-2);white-space:nowrap}
  .pdq-lvls{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  .pdq-lv{position:relative;padding:12px 6px 10px;border-radius:16px;border:1px solid var(--pd-line);background:rgba(255,255,255,.03);text-align:center;font-size:12px;line-height:1.35;transition:border-color .2s,background .2s,transform .2s}
  .pdq-lv:hover{border-color:rgba(52,211,153,.5);background:rgba(52,211,153,.07);transform:translateY(-2px)}
  .pdq-lv .ic{font-size:20px;display:block;margin-bottom:4px}
  .pdq-lv .s{display:block;margin-top:5px;letter-spacing:1px;font-size:11px;color:#FDE68A}
  .pdq-lv.boss{border-color:rgba(253,230,138,.28);background:rgba(253,230,138,.05)}
  .pdq-lv.locked{opacity:.38;pointer-events:none}
  .pdq-lv.locked .ic{filter:grayscale(1)}
  .pdq-chs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
  /* chapter lessons */
  .pdq-lbtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:44px;margin:-4px 0 12px;border-radius:999px;border:1px solid rgba(52,211,153,.45);background:rgba(52,211,153,.10);color:#A7F3D0;font-size:13.5px;font-weight:600;transition:background .2s,transform .2s}
  .pdq-lbtn:hover{background:rgba(52,211,153,.18);transform:translateY(-1px)}
  .pdq-lbtn small{font-weight:400;color:var(--pd-faint)}
  .pdq-lesson{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
  .pdq-lsum{font-size:15px;color:var(--pd-muted);line-height:1.8}
  .pdq-lsec{padding:16px 18px;border-radius:20px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdq-lsec h3{display:flex;align-items:center;gap:8px;font-size:15px;margin-bottom:6px}
  .pdq-lsec h3 .n{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:rgba(52,211,153,.14);color:var(--pd-accent-2);font-size:12px}
  .pdq-pt{position:relative;padding-inline-start:16px;margin:9px 0;font-size:14.5px;line-height:1.85}
  .pdq-pt::before{content:"";position:absolute;inset-inline-start:0;top:.75em;width:6px;height:6px;border-radius:50%;background:var(--pd-accent)}
  .pdq-pt.hit{background:rgba(253,230,138,.07);border-radius:12px;padding:6px 10px 6px 10px;padding-inline-start:22px;outline:1px solid rgba(253,230,138,.35)}
  .pdq-pt.hit::before{inset-inline-start:8px;top:calc(6px + .75em)}
  .pdq-pt[dir=ltr]{text-align:left}
  .pdq-lesson mark,.pdq-xp mark{background:none;color:#FDE68A;font-weight:600}
  .pdq-lesson bdi,.pdq-xp bdi{unicode-bidi:isolate}
  .pdq-ltab{width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed}
  .pdq-ltab th{font-weight:500;color:var(--pd-faint);text-align:start;padding:6px 6px 8px;font-size:12px}
  .pdq-ltab td{padding:8px 6px;border-top:1px solid var(--pd-line);vertical-align:top;line-height:1.55;overflow-wrap:anywhere}
  .pdq-ltab td:first-child{font-weight:600;direction:ltr;text-align:start}
  html[dir=rtl] .pdq-ltab td:first-child{text-align:right}
  .pdq-ltip{padding:14px 16px;border-radius:18px;background:rgba(253,230,138,.07);border:1px solid rgba(253,230,138,.3);font-size:14.5px;line-height:1.8}
  .pdq-ltip > b{display:block;color:#FDE68A;font-size:13px;margin-bottom:2px}
  .pdq-xbtn{margin-top:10px;display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 14px;border-radius:999px;border:1px solid rgba(52,211,153,.45);background:rgba(52,211,153,.10);color:#A7F3D0;font-size:13px;direction:rtl}
  .pdq-xp{margin-top:10px;padding:12px 14px;border-radius:14px;border:1px dashed rgba(52,211,153,.45);background:rgba(52,211,153,.05);direction:rtl;text-align:right;font-size:14px;line-height:1.8;color:var(--pd-text,#EAF7F0);animation:pdqIn .3s var(--pd-ease)}
  html[dir=ltr] .pdq-xbtn{direction:ltr;text-align:left}
  .pdq-xp[dir=rtl]{direction:rtl;text-align:right}
  .pdq-xp small{display:block;color:var(--pd-faint);font-size:12px;margin-bottom:2px}
  .pdq-xp .pdq-pt{font-size:14px;margin:6px 0}
  @media (max-width:640px){.pdq-lsec{padding:14px}.pdq-pt{font-size:14px}.pdq-ltab{font-size:12.5px}}
  /* battle */
  .pdq-arena{position:relative;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;padding:18px 20px;border-radius:26px;border:1px solid var(--pd-line);background:linear-gradient(180deg,rgba(52,211,153,.07),rgba(255,255,255,.02));overflow:hidden}
  .pdq-arena.boss{background:linear-gradient(180deg,rgba(253,230,138,.09),rgba(255,255,255,.02));border-color:rgba(253,230,138,.22)}
  .pdq-fighter{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}
  .pdq-fighter .av{font-size:clamp(46px,9vw,72px);line-height:1;filter:drop-shadow(0 10px 24px rgba(0,0,0,.45));transition:transform .2s}
  .pdq-fighter .nm{font-size:13px;color:var(--pd-muted);text-align:center}
  .pdq-vs{font-weight:700;color:var(--pd-faint);font-size:14px}
  .pdq-hp{width:min(220px,100%);height:12px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden;border:1px solid var(--pd-line)}
  .pdq-hp i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#F87171,#FB923C);transition:width .5s var(--pd-ease)}
  .pdq-hearts{font-size:20px;letter-spacing:2px;min-height:26px}
  .pdq-hearts .lost{filter:grayscale(1);opacity:.3}
  .hit{animation:pdqHit .45s}
  @keyframes pdqHit{0%,100%{transform:none}20%{transform:translateX(-10px) rotate(-6deg)}40%{transform:translateX(9px) rotate(5deg)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
  .lunge{animation:pdqLunge .4s}
  @keyframes pdqLunge{50%{transform:translateX(-26px) scale(1.12)}}
  .pdq-flash{position:absolute;inset:0;pointer-events:none;opacity:0}
  .pdq-flash.red{background:radial-gradient(circle,rgba(248,113,113,.35),transparent 70%);animation:pdqFl .5s}
  .pdq-flash.green{background:radial-gradient(circle,rgba(52,211,153,.30),transparent 70%);animation:pdqFl .5s}
  @keyframes pdqFl{30%{opacity:1}100%{opacity:0}}
  .pdq-dmg{position:absolute;font-weight:800;font-size:22px;pointer-events:none;animation:pdqDmg 1s forwards;text-shadow:0 2px 10px rgba(0,0,0,.6)}
  @keyframes pdqDmg{0%{opacity:0;transform:translateY(10px) scale(.7)}20%{opacity:1;transform:translateY(0) scale(1.15)}100%{opacity:0;transform:translateY(-46px) scale(1)}}
  .pdq-status{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0 10px}
  .pdq-status .grow{flex:1}
  .pdq-prog{height:6px;border-radius:9px;background:rgba(255,255,255,.07);overflow:hidden;margin-bottom:14px}
  .pdq-prog i{display:block;height:100%;background:var(--pd-accent);transition:width .4s var(--pd-ease)}
  .pdq-combo{color:#FDBA74;font-weight:600}
  .pdq-combo.hot{animation:pdqPulse .6s}
  @keyframes pdqPulse{50%{transform:scale(1.18)}}
  .pdq-q{direction:ltr;text-align:left;padding:22px;border-radius:24px;border:1px solid var(--pd-line);background:rgba(255,255,255,.04);font-family:'Readex Pro',system-ui,sans-serif}
  .pdq-q .tags{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;direction:rtl;justify-content:flex-end}
  .pdq-q .tag{font-size:11.5px;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.06);color:var(--pd-muted)}
  .pdq-q .tag.ex{background:rgba(253,230,138,.12);color:#FDE68A}
  .pdq-q h4{font-size:clamp(16px,2.2vw,19px);font-weight:500;line-height:1.55;margin-bottom:16px}
  .pdq-opts{display:grid;gap:10px}
  .pdq-opt{display:flex;align-items:center;gap:12px;text-align:left;padding:13px 14px;border-radius:16px;border:1px solid var(--pd-line-2);background:rgba(255,255,255,.03);font-size:15px;line-height:1.45;transition:background .15s,border-color .15s,transform .15s}
  .pdq-opt:hover:not([disabled]){background:rgba(52,211,153,.08);border-color:rgba(52,211,153,.5);transform:translateX(3px)}
  .pdq-opt .k{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:rgba(255,255,255,.07);font-size:13px;font-weight:600}
  .pdq-opt[disabled]{cursor:default}
  .pdq-opt.ok{background:rgba(52,211,153,.16);border-color:var(--pd-accent)}
  .pdq-opt.ok .k{background:var(--pd-accent);color:#06110C}
  .pdq-opt.no{background:rgba(248,113,113,.14);border-color:#F87171}
  .pdq-opt.no .k{background:#F87171;color:#1a0606}
  .pdq-opt.gone{opacity:.18;pointer-events:none}
  .pdq-opt.pick{background:rgba(52,211,153,.10);border-color:rgba(52,211,153,.6)}
  .pdq-fb{margin-top:14px;padding:16px 18px;border-radius:18px;border:1px solid var(--pd-line);background:rgba(255,255,255,.035);direction:ltr;text-align:left;animation:pdqIn .3s var(--pd-ease)}
  .pdq-fb.ok{border-color:rgba(52,211,153,.45)}
  .pdq-fb.no{border-color:rgba(248,113,113,.45)}
  .pdq-fb b{display:block;margin-bottom:4px;direction:rtl;text-align:right}
  .pdq-fb .ans{font-size:14px;color:var(--pd-accent-2);margin-bottom:4px}
  .pdq-fb p{font-size:14px;color:var(--pd-muted)}
  @keyframes pdqIn{from{opacity:0;transform:translateY(8px)}}
  .pdq-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}
  .pdq-actions .grow{flex:1}
  .pdq-tool.on{border-color:#FCA5A5;color:#FCA5A5}
  .pdq-result{text-align:center;padding:30px 20px;border-radius:28px;border:1px solid var(--pd-line);background:linear-gradient(180deg,rgba(52,211,153,.10),rgba(255,255,255,.02))}
  .pdq-result.lose{background:linear-gradient(180deg,rgba(248,113,113,.10),rgba(255,255,255,.02))}
  .pdq-result .big{font-size:64px;line-height:1}
  .pdq-result h2{font-size:28px;margin-top:10px}
  .pdq-result .stars{font-size:38px;letter-spacing:6px;margin:10px 0}
  .pdq-result .stars .off{filter:grayscale(1);opacity:.25}
  .pdq-kpis{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:16px 0 4px}
  .pdq-kpis div{min-width:110px;padding:12px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid var(--pd-line)}
  .pdq-kpis b{display:block;font-size:22px}
  .pdq-kpis span{font-size:12px;color:var(--pd-faint)}
  .pdq-review{margin-top:22px;display:grid;gap:10px}
  .pdq-rv{direction:ltr;text-align:left;padding:14px 16px;border-radius:16px;border:1px solid var(--pd-line);background:rgba(255,255,255,.03);font-size:14px}
  .pdq-rv .q{margin-bottom:6px}
  .pdq-rv .y{color:#FCA5A5}
  .pdq-rv .c{color:var(--pd-accent-2)}
  .pdq-rv p{color:var(--pd-muted);margin-top:4px;font-size:13.5px}
  .pdq-form{display:grid;gap:16px;padding:22px;border-radius:24px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdq-form label{font-size:14px;color:var(--pd-muted);display:block;margin-bottom:8px}
  .pdq-seg{display:flex;flex-wrap:wrap;gap:8px}
  .pdq-seg button{height:44px;padding:0 14px;border-radius:999px;border:1px solid var(--pd-line-2);font-size:13.5px}
  .pdq-seg button.on{background:rgba(52,211,153,.16);border-color:var(--pd-accent);color:#fff}
  .pdq-timer{font-variant-numeric:tabular-nums}
  .pdq-timer.low{color:#FCA5A5}
  /* «امتحان دردونة» (2026-11-30) */
  .pdq-din{width:100%;height:50px;padding:0 16px;border-radius:16px;border:1px solid var(--pd-line-2);background:rgba(255,255,255,.04);color:inherit;font-size:16px;direction:ltr;text-align:left}
  .pdq-din:focus{outline:none;border-color:rgba(52,211,153,.7);box-shadow:0 0 0 3px rgba(52,211,153,.18)}
  .pdq-dhint{font-size:13px;color:var(--pd-faint);margin:10px 2px 8px}
  .pdq-mixl{display:grid;gap:8px;margin:12px 0 14px}
  .pdq-mixl div{display:flex;gap:12px;align-items:center;padding:11px 14px;border-radius:14px;border:1px dashed var(--pd-line-2);font-size:15px}
  .pdq-mixl b{width:26px;height:26px;flex:none;display:grid;place-items:center;border-radius:8px;background:rgba(255,255,255,.07);font-size:13px}
  .pdq-tf{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .pdq-tf .pdq-opt{justify-content:center;font-weight:600}
  .pdq-dnav{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 4px;direction:ltr}
  .pdq-dnav button{width:34px;height:34px;border-radius:10px;border:1px solid var(--pd-line);background:rgba(255,255,255,.03);font-size:12.5px;font-variant-numeric:tabular-nums}
  .pdq-dnav button.done{background:rgba(52,211,153,.16);border-color:rgba(52,211,153,.45)}
  .pdq-dnav button.on{outline:2px solid var(--pd-accent-2);outline-offset:1px}
  .pdq-dtype{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid var(--pd-line)}
  .pdq-rv .t{font-size:12px;color:var(--pd-faint);margin-bottom:4px}
  .pdq-note{font-size:12.5px;color:var(--pd-faint);margin-top:18px;line-height:1.7}
  .pdq-empty{text-align:center;color:var(--pd-muted);padding:40px 10px}
  @media (max-width:640px){.pdq-hero{grid-template-columns:1fr}.pdq-rank{text-align:start;display:flex;align-items:center;gap:12px}.pdq-rank .ic{font-size:36px}.pdq-lvls{gap:6px}.pdq-lv{font-size:11px;padding:10px 3px}.pdq-top .hide-xs{display:none}}
  @media (prefers-reduced-motion:reduce){.pdq *{animation:none!important;transition:none!important}}
  `;
  const st = document.createElement('style'); st.textContent = css + `
  .pdq-fig{margin:10px auto 2px;max-width:440px;background:#0a1912;border:1px solid var(--pd-line);border-radius:14px;padding:6px;direction:ltr}
  .pdq-fig svg{width:100%;height:auto;display:block}
  .pdq-tw{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:8px}
  .pdq-atab{table-layout:auto;min-width:420px}
  .pdq-atab td:first-child{direction:rtl}
  .pdq-lsec{scroll-margin-top:80px}
  .pdq-toc{display:flex;flex-wrap:wrap;gap:6px}
  .pdq-toc button{font:inherit;cursor:pointer;padding:6px 11px;border-radius:99px;border:1px solid var(--pd-line-2);background:var(--pd-glass);color:inherit;font-size:13px;line-height:1.5}
  .pdq-toc button b{color:var(--pd-accent);margin-inline-end:2px}
  html.pd-light .pdq-toc button{background:#fff}
  .pdq-xp .nb-sec{margin-top:8px;padding:12px;border:0;box-shadow:none;background:transparent}
  .nb-sec .pdq-gal,.nb-sec .pdq-fig{margin-top:12px}
  .pdq-lsec.hit{border-color:rgba(253,230,138,.55);box-shadow:0 0 0 3px rgba(253,230,138,.14)}
  .pdq-xp .pdq-fig{max-width:360px}
  .pdq-more{margin-top:6px}
  .pdq-more summary{cursor:pointer;display:inline-flex;align-items:center;min-height:44px;color:var(--pd-accent-2);font-size:13.5px;font-weight:600}
  .pdq-tabs{display:flex;gap:8px;margin-top:22px;padding:5px;border-radius:999px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdq-tab{flex:1;height:46px;border-radius:999px;font-size:14.5px;font-weight:600;color:var(--pd-muted);transition:background .2s,color .2s}
  .pdq-tab{min-width:0;padding:0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .pdq-tabs{flex-wrap:nowrap!important;gap:4px}
  @media (max-width:420px){.pdq-tab{font-size:12.5px;padding:0 3px}}
  .pdq-lead{color:var(--pd-muted);font-size:14.5px;line-height:1.8;margin:0 0 14px}
  .pdq-learn{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
  .pdq-lcard .pdq-secs{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;line-height:1.7;font-size:12.5px;color:var(--pd-muted)}
  .pdq-lcard .sc{color:var(--pd-accent);font-size:12.5px;font-weight:600}
  .pdq-tabs3{flex-wrap:wrap;border-radius:26px}   /* the third tab («دردونة اديشن») takes its own row */
  .pdq-tabs3 .pdq-tab:last-child{flex-basis:100%}
  .pdq-tab[aria-selected=true]{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C}
  .pdq-gal{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;direction:ltr}
  .pdq-im{margin:0;flex:1 1 140px;max-width:230px;display:flex;flex-direction:column;gap:5px}
  .pdq-imb{display:block;width:100%;padding:0;border-radius:12px;overflow:hidden;background:#fff;border:1px solid var(--pd-line);cursor:zoom-in}
  .pdq-imb img{display:block;width:100%;height:auto;background:#fff}
  .pdq-im figcaption{display:flex;flex-direction:column;gap:1px;font-size:12px;line-height:1.45;color:var(--pd-muted);text-align:center}
  .pdq-im figcaption bdi{color:var(--pd-faint);font-size:11px}
  .pdq-qim{margin:0 auto 14px;max-width:290px;direction:ltr}
  .pdq-cap{margin-top:8px;font-size:13px;color:var(--pd-accent-2);direction:rtl;text-align:right}
  .pdq-zoom{position:fixed;inset:0;z-index:5;display:grid;place-items:center;padding:18px;background:rgba(3,10,7,.86);backdrop-filter:blur(6px);animation:pdqIn .2s var(--pd-ease)}
  .pdq-zoom figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:10px;max-width:min(94vw,640px)}
  .pdq-zoom img{display:block;width:min(94vw,560px);max-height:72vh;object-fit:contain;background:#fff;border-radius:16px}
  .pdq-zoom figcaption{color:#fff;font-size:14px;text-align:center}
  .pdq-zoom .pdq-btn{position:absolute;top:14px;inset-inline-end:14px}
  .pdq-qzcard{padding:20px;border-radius:24px;border:1px solid var(--pd-line);background:var(--pd-glass);display:grid;gap:16px}
  .pdq-qzcard h3{font-size:19px}
  .pdq-qzcard p{font-size:14px;color:var(--pd-muted);line-height:1.8}
  .pdq-qzcard label{font-size:14px;color:var(--pd-muted);display:block;margin-bottom:8px}
  .pdq-best{display:flex;gap:10px;flex-wrap:wrap}`; document.head.append(st);

  /* ---------- root ---------- */
  const root = document.createElement('div');
  root.className = 'pdq'; root.id = 'pdbot'; root.hidden = true;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'تحدي الصيدلة النباتية');
  document.body.append(root);
  let view = 'home', cur = {}, battle = null, exam = null, timerId = 0, lastFocus = null;

  const X_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const BACK_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';

  function top(title, backTo) {
    const { r } = rank();
    return `<header class="pdq-top">
      ${backTo ? `<button type="button" class="pdq-btn" data-go="${backTo}" aria-label="رجوع">${BACK_ICON}<span class="hide-xs">رجوع</span></button>` : ''}
      <h1>${title}</h1>
      <span class="pdq-chip hide-xs" title="رتبتك">${r[2]} ${r[1]}</span>
      <span class="pdq-chip hide-xs" title="نقاط الخبرة">✨ ${stats.xp} XP</span>
      <button type="button" class="pdq-btn" data-act="sound" aria-label="${sound ? 'كتم الصوت' : 'تشغيل الصوت'}">${sound ? '🔊' : '🔇'}</button>
      <button type="button" class="pdq-btn" data-act="close" aria-label="إغلاق اللعبة">${X_ICON}</button>
    </header>`;
  }
  function paint(html) { stopTimer(); root.innerHTML = html; root.scrollTop = 0; const f = root.querySelector('[data-autofocus]'); f && f.focus({ preventScroll: true }); }

  /* summary read by the /challenges page (stars per course, rank, the next level to play) */
  function hubNext(c0) {
    const order = c0 && CH[c0] ? [c0].concat(Object.keys(COURSES).filter((x) => x !== c0)) : Object.keys(COURSES);
    for (const c of order) for (const x of CH[c]) for (const l of [1, 2, 3, 4]) if (unlockedLv(c, x[0], l) && !starsOf(c, x[0], l)) return { c, ch: x[0], l, label: `${x[2]} · ${LV[l].t}` };
    return null;
  }
  function writeHub() {
    try {
      const courses = {};
      Object.keys(COURSES).forEach((c) => { const nx = hubNext(c); courses[c] = { s: courseStars(c), max: CH[c].length * 12, next: nx && nx.c === c ? nx : null }; });
      const { r } = rank();
      S.set('pdb_hub', { courses, next: hubNext(cur.c), xp: stats.xp, rank: r[1], ric: r[2], t: Date.now() });
    } catch (e) { /* storage may be blocked */ }
  }


  /* ---------- views ---------- */
  const tabsHtml = () => `<div class="pdq-tabs" role="tablist" aria-label="أقسام التحدي">
      <button type="button" role="tab" class="pdq-tab" id="pdqTabLearn" aria-selected="${tab === 'learn'}" aria-controls="pdqPanel" data-tab="learn">📖 الشرح</button>
      <button type="button" role="tab" class="pdq-tab" id="pdqTabPlay" aria-selected="${tab === 'play'}" aria-controls="pdqPanel" data-tab="play">🎮 المراحل</button>
      <button type="button" role="tab" class="pdq-tab" id="pdqTabQuiz" aria-selected="${tab === 'quiz'}" aria-controls="pdqPanel" data-tab="quiz">📝 ${QZ.length} سؤال</button>${DARD.length ? `
      <button type="button" role="tab" class="pdq-tab" id="pdqTabDard" aria-selected="${tab === 'dard'}" aria-controls="pdqPanel" data-tab="dard">🎓 دردونة</button>` : ''}</div>`;

  function chapterCards(c) {
    return CH[c].map(([id, en, ar, ic]) => {
      const lv = [1, 2, 3, 4].map((l) => {
        const s = starsOf(c, id, l), open = unlockedLv(c, id, l), n = Math.max(5, Math.min(8, pool(c, id, l).length));
        return `<button type="button" class="pdq-lv${l === 4 ? ' boss' : ''}${open ? '' : ' locked'}" data-play="${c}|${id}|${l}" ${open ? '' : 'disabled aria-disabled="true"'} aria-label="${LV[l].t}${open ? '' : ' (مقفلة)'}">
          <span class="ic" aria-hidden="true">${open ? LV[l].ic : '🔒'}</span>${LV[l].t}<span class="s" aria-label="${s} نجوم">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</span><span class="sr-only">${n} أسئلة</span></button>`;
      }).join('');
      const les = '';   // 2026-12-07: the lessons live in the «الشرح» tab
      return `<div class="pdq-ch"><div class="pdq-ch-head"><span class="big" aria-hidden="true">${ic}</span><div><b>${ar}</b><span>${en}</span></div><span class="st">⭐ ${chStars(c, id)}/12</span></div>${les}<div class="pdq-lvls">${lv}</div></div>`;
    }).join('');
  }

  function quizPanel() {
    const seg = (name, items, val) => `<div class="pdq-seg" role="radiogroup">${items.map(([v, t]) => `<button type="button" role="radio" aria-checked="${String(v) === String(val)}" class="${String(v) === String(val) ? 'on' : ''}" data-qcfg="${name}" data-val="${v}">${t}</button>`).join('')}</div>`;
    const n = quizCfg.g === 'all' ? QZ.length : QZ.filter((x) => x.g === quizCfg.g).length;
    return `<div class="pdq-qzcard">
      <div><h3>📝 اختبار الصيدلة النباتية</h3><p>${QZ.length} سؤال اختيار من متعدد، والجواب بيظهر مع التوضيح.</p></div>
      <div class="pdq-best"><span class="pdq-chip">🏅 أفضل نتيجة: ${qzStat.best}%</span><span class="pdq-chip">آخر نتيجة: ${qzStat.last}%</span><span class="pdq-chip">محاولات: ${qzStat.n}</span></div>
      <div><label>القسم</label>${seg('g', QG, quizCfg.g)}</div>
      <div><label>الترتيب</label>${seg('order', [['seq', 'بالترتيب'], ['rnd', 'عشوائي']], quizCfg.order)}</div>
      <div class="pdq-actions" style="margin-top:0"><span class="grow" style="color:var(--pd-faint);font-size:13px">${n} سؤال</span><button type="button" class="pdq-btn pri" data-act="quizStart" data-autofocus ${n ? '' : 'disabled'}>ابدأ الاختبار ←</button></div>
    </div>`;
  }

  /* «الشرح» tab (2026-12-07): one card per chapter, with its sections and how many animated scenes it has */
  function learnPanel(c) {
    return `<p class="pdq-lead">اقرأ الشابتر وبعدين روح للمراحل. زر «▷ شوف كيف بيصير» بيورجيك العملية بالحركة.</p>
      <div class="pdq-learn">${CH[c].map(([id, en, ar, ic]) => {
        const L = lessonOf(c, id); if (!L || !L.sec) return '';
        const pts = L.sec.reduce((a, x) => a + (NB && NB.count ? NB.count(x) : 0), 0), st = chStars(c, id), sc = L.sec.filter((x) => x.scene).length;
        return `<button type="button" class="pdq-card pdq-lcard" data-lesson="${c}|${id}">
          <span class="big" aria-hidden="true">${ic}</span><b>${ar}</b><span class="en">${esc(en)}</span>
          <p class="pdq-secs">${L.sec.map((x) => esc(x.h)).join(' · ')}</p>
          ${sc ? `<span class="sc">▷ ${sc === 1 ? 'مشهد متحرك' : `${sc} مشاهد متحركة`}</span>` : ''}
          <span class="meta"><span>${L.sec.length} أقسام${pts ? ` · ${pts} معلومة` : ''}</span><span>${st ? `⭐ ${st}/12` : `${pool(c, id).length} سؤال`}</span></span></button>`;
      }).join('')}</div>`;
  }
  function renderHome(t) {
    view = 'home'; if (t) { tab = t; S.set('pdb_tab', t); }
    const c = 'bot', v = COURSES[c];
    const { r, nx } = rank();
    const pct = nx ? Math.round(((stats.xp - r[0]) / (nx[0] - r[0])) * 100) : 100;
    const acc = stats.ans ? Math.round((stats.ok / stats.ans) * 100) : 0;
    const panel = tab === 'learn' ? learnPanel(c) : tab === 'dard' && DARD.length ? dardPanel() : tab === 'quiz' ? quizPanel() : `<div class="pdq-actions" style="margin-top:0;margin-bottom:16px"><span class="grow" style="color:var(--pd-muted);font-size:14px">نجمة واحدة على الأقل تفتح المرحلة التالية في نفس الشابتر. ⭐ ${courseStars(c)}/${CH[c].length * 12}</span>
        <button type="button" class="pdq-btn" data-exam-course="${c}">📝 وضع الامتحان</button></div><div class="pdq-chs">${chapterCards(c)}</div>`;
    paint(`${top('🌿 تحدي الصيدلة النباتية')}
    <div class="pdq-wrap">
      <section class="pdq-hero">
        <div><h2>راجع الصيدلة النباتية… واهزم الزعماء</h2>
        <p>10 شابترات بشرح وأسئلة بـ 4 مراحل لحد الزعيم، ومعهم اختبار الـ ${QZ.length} سؤال.</p></div>
        <div class="pdq-rank"><span class="ic" aria-hidden="true">${r[2]}</span><div><b>${r[1]}</b>
          <small>${nx ? `${nx[0] - stats.xp} XP للرتبة التالية: ${nx[1]}` : 'وصلت لأعلى رتبة!'}</small>
          <div class="pdq-xpbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div></div>
      </section>
      ${tabsHtml()}
      <section class="pdq-sec" id="pdqPanel" role="tabpanel" style="margin-top:18px">${panel}</section>
      <section class="pdq-sec"><h3>أوضاع أخرى</h3><div class="pdq-mini">
        <button type="button" class="pdq-card" data-go="examSetup"><span class="big" aria-hidden="true">📝</span><div><b>وضع الامتحان</b><span>أسئلة مختلطة بوقت، والنتيجة بالآخر</span></div></button>
        <button type="button" class="pdq-card" data-go="mistakes"><span class="big" aria-hidden="true">🔁</span><div><b>راجع أخطاءك</b><span>${wrong.filter((id) => byId[id]).length ? `${wrong.filter((id) => byId[id]).length} سؤال بانتظارك` : 'لا أخطاء محفوظة بعد'}</span></div></button>
        <button type="button" class="pdq-card" data-go="stats"><span class="big" aria-hidden="true">📊</span><div><b>إحصائياتي</b><span>${stats.ans} إجابة · دقة ${acc}% · أفضل سلسلة ${stats.best}</span></div></button>
      </div></section>
      <p class="pdq-note">السؤال بالإنجليزي والشرح بالعربي، وإذا شكّيت بسؤال اضغط 🚩.</p>
    </div>`);
  }
  const renderCourse = () => renderHome('play');

  function renderLesson(c, ch, hit) {
    const L = lessonOf(c, ch); if (!L) return renderHome('play');
    view = 'lesson'; cur.c = c;
    const [, en, ar, ic] = chInfo(c, ch);
    const firstOpen = [1, 2, 3, 4].find((l) => unlockedLv(c, ch, l) && !starsOf(c, ch, l)) || 1;
    const table = (t) => `<div class="pdq-tw"><table class="pdq-ltab pdq-atab"><thead><tr>${t.th.map((x) => `<th>${lt(x)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((x) => `<td>${lt(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    const figOf = (s) => `${gallery(s.img)}${s.fig ? `<div class="pdq-fig">${s.fig}</div>` : ''}`;
    const toc = `<nav class="pdq-toc" aria-label="أقسام الشابتر">${L.sec.map((s, i) => `<button type="button" data-sec="${i + 1}"><b>${i + 1}</b> ${esc(s.h)}</button>`).join('')}</nav>`;
    const secs = (L.sec || []).map((s, i) => NB.section(s, { n: i + 1, id: `pdqSec${i + 1}`, hit: hit === i + 1, after: figOf(s) })).join('');
    paint(`${top(`📖 ${ar}`, 'learnBack')}
    <div class="pdq-wrap"><article class="pdq-lesson" dir="rtl">
      <div><span class="pdq-chip pdq-lchip">${ic} ${COURSES[c].t} · <span dir="ltr">${esc(en)}</span></span></div>
      <p class="pdq-lsum" data-noi18n>${NB.tx(L.sum)}</p>
      ${toc}
      ${secs}
      ${L.tip ? `<div class="pdq-ltip"><b>💡 حيلة حفظ</b><span data-noi18n>${NB.tx(L.tip)}</span></div>` : ''}
      <div class="pdq-actions" style="justify-content:center"><button type="button" class="pdq-btn pri" data-play="${c}|${ch}|${firstOpen}">ابدأ: ${LV[firstOpen].t} ←</button><button type="button" class="pdq-btn" data-go="courseBack">خريطة الشابترات</button></div>
    </article></div>`);
    if (hit) { const el = document.getElementById(`pdqSec${hit}`); el && setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60); }
  }

  /* ---------- quiz (100 questions) ---------- */
  function startQuiz() {
    let list = QZ.filter((x) => quizCfg.g === 'all' || x.g === quizCfg.g);
    if (quizCfg.order === 'rnd') list = shuffle(list);
    if (!list.length) return;
    quiz = { items: list.map((q) => { const idx = q.o.map((_, i) => i), order = shuffle(idx); return { q, order, answer: order.indexOf(q.a) }; }), i: 0, ok: 0, log: [], answered: false };
    view = 'quiz'; renderQuiz();
  }
  function renderQuiz() {
    const z = quiz, it = z.items[z.i], q = it.q, n = z.items.length, keys = 'ABCDEFG';
    const opts = it.order.map((oi, k) => `<button type="button" class="pdq-opt" data-qopt="${k}" ${k === 0 ? 'data-autofocus' : ''}><span class="k">${keys[k]}</span><span>${esc(q.o[oi])}</span></button>`).join('');
    paint(`${top('📝 اختبار الصيدلة النباتية', 'quizQuit')}
    <div class="pdq-wrap">
      <div class="pdq-status"><span class="pdq-chip">سؤال ${z.i + 1}/${n}</span><span class="grow"></span><span class="pdq-chip">✅ ${z.ok}</span></div>
      <div class="pdq-prog"><i style="width:${(z.i / n) * 100}%"></i></div>
      <article class="pdq-q" aria-live="polite">${qfig(q)}<h4 lang="en">${esc(q.q)}</h4><div class="pdq-opts" lang="en">${opts}</div><div id="pdqFb"></div></article>
      <div class="pdq-actions"><span class="grow"></span><button type="button" class="pdq-btn pri" id="pdqNext" data-act="quizNext" disabled>${z.i + 1 === n ? 'النتيجة' : 'التالي'} ←</button></div>
    </div>`);
    z.answered = false;
  }
  function quizAnswer(k) {
    const z = quiz; if (z.answered) return; z.answered = true;
    const it = z.items[z.i], q = it.q, right = k === it.answer;
    root.querySelectorAll('.pdq-opt').forEach((x, j) => { x.disabled = true; if (j === it.answer) x.classList.add('ok'); else if (j === k) x.classList.add('no'); });
    if (right) { z.ok++; stats.ok++; stats.xp += 3; beep('ok'); } else beep('bad');
    stats.ans++; save();
    z.log.push({ i: z.i, right, pick: q.o[it.order[k]] });
    document.getElementById('pdqFb').innerHTML = `<div class="pdq-fb ${right ? 'ok' : 'no'}"><b>${right ? 'صح' : 'إجابة خاطئة'}</b>${right ? '' : `<div class="ans">✓ ${esc(q.o[q.a])}</div>`}<p>${esc(q.e)}</p>${qcap(q)}</div>`;
    const nx = document.getElementById('pdqNext'); nx.disabled = false; nx.focus({ preventScroll: true });
    document.getElementById('pdqFb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function quizNext() {
    const z = quiz; if (!z.answered) return;
    if (z.i + 1 >= z.items.length) return finishQuiz();
    z.i++; renderQuiz();
  }
  function finishQuiz() {
    const z = quiz, n = z.items.length, pct = Math.round((z.ok / n) * 100);
    if (quizCfg.g === 'all') { qzStat = { best: Math.max(qzStat.best || 0, pct), last: pct, n: (qzStat.n || 0) + 1 }; S.set('pdb_quiz', qzStat); }
    beep(pct >= 60 ? 'win' : 'lose');
    const grade = pct >= 90 ? 'امتياز' : pct >= 80 ? 'جيد جداً' : pct >= 70 ? 'جيد' : pct >= 60 ? 'مقبول' : 'يحتاج مراجعة';
    const review = z.log.filter((x) => !x.right).map((x) => { const it = z.items[x.i], q = it.q; return `<div class="pdq-rv"><div class="q">${esc(q.q)}</div><div class="y">✗ ${esc(x.pick)}</div><div class="c">✓ ${esc(q.o[q.a])}</div><p>${esc(q.e)}</p></div>`; }).join('');
    paint(`${top('📝 نتيجة الاختبار', 'home')}
    <div class="pdq-wrap">
      <section class="pdq-result${pct >= 60 ? '' : ' lose'}"><div class="big" aria-hidden="true">${pct >= 60 ? '🎓' : '📚'}</div><h2>${pct}% · ${grade}</h2>
        <div class="pdq-kpis"><div><b>${z.ok}/${n}</b><span>صحيحة</span></div><div><b>+${z.ok * 3}</b><span>XP</span></div><div><b>${qzStat.best}%</b><span>أفضل نتيجة</span></div></div>
        <div class="pdq-actions" style="justify-content:center"><button type="button" class="pdq-btn pri" data-act="quizStart" data-autofocus>اختبار جديد</button><button type="button" class="pdq-btn" data-go="home">الرئيسية</button></div>
      </section>
      ${review ? `<section class="pdq-sec"><h3>الأسئلة الخاطئة (${n - z.ok})</h3><div class="pdq-review">${review}</div></section>` : ''}
    </div>`);
  }
  function zoomImg(k) {
    const m = IM[k]; if (!m) return;
    const z = document.createElement('div'); z.className = 'pdq-zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', m[3]);
    z.innerHTML = `<button type="button" class="pdq-btn" data-act="zoomclose" aria-label="إغلاق">${X_ICON}</button><figure><img src="${imUrl(k)}" alt="${esc(m[3])}"><figcaption><span dir="auto">${esc(m[2])}</span> · <bdi dir="ltr">${esc(m[3])}</bdi></figcaption></figure>`;
    root.append(z); const b = z.querySelector('button'); b && b.focus({ preventScroll: true });
  }
  const closeZoom = () => { const z = root.querySelector('.pdq-zoom'); if (z) { z.remove(); return true; } return false; };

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
    battle = { c, ch, l, practice: !!opts.practice, items: set.map(prepQ), i: 0, hearts: opts.practice ? Infinity : 3, maxHearts: 3, combo: 0, best: 0, ok: 0, xp: 0, fifty: !opts.practice, answered: false, log: [] };
    view = 'battle'; renderBattle();
  }
  function bossName(b) {
    if (b.practice) return 'وحش الأخطاء';
    const info = chInfo(b.c, b.ch);
    return b.l === 4 ? info[4] : `حارس ${info[5]}`;
  }
  function renderBattle() {
    const b = battle, it = b.items[b.i], q = it.q, n = b.items.length;
    const info = b.practice ? ['', '', 'الأخطاء', '🔁'] : chInfo(b.c, b.ch);
    const hpPct = Math.round(((n - b.ok) / n) * 100);
    const hearts = b.practice ? '<span title="تدريب بلا قلوب">∞</span>' : Array.from({ length: b.maxHearts }, (_, i) => `<span class="${i < b.hearts ? '' : 'lost'}">❤️</span>`).join('');
    const keys = 'ABCDEFG';
    const opts = it.order.map((oi, k) => `<button type="button" class="pdq-opt" data-opt="${k}" ${k === 0 ? 'data-autofocus' : ''}><span class="k">${keys[k]}</span><span>${esc(q.o[oi])}</span></button>`).join('');
    const title = b.practice ? '🔁 راجع أخطاءك' : `${info[3]} ${info[2]} · ${LV[b.l].t}`;
    paint(`${top(title, b.practice ? 'home' : 'courseBack')}
    <div class="pdq-wrap">
      <section class="pdq-arena${b.l === 4 && !b.practice ? ' boss' : ''}" id="pdqArena">
        <div class="pdq-fighter"><span class="av" id="pdqMe" aria-hidden="true" data-fe-keep>🦆</span><span class="nm">د. البطة</span><div class="pdq-hearts" aria-label="القلوب المتبقية: ${b.practice ? 'غير محدودة' : b.hearts}">${hearts}</div></div>
        <span class="pdq-vs" aria-hidden="true">VS</span>
        <div class="pdq-fighter"><span class="av" id="pdqBoss" aria-hidden="true">${b.l === 4 && !b.practice ? '👑' : ''}${info[3]}</span><span class="nm">${bossName(b)}</span>
          <div class="pdq-hp" role="progressbar" aria-label="صحة الزعيم" aria-valuenow="${hpPct}" aria-valuemin="0" aria-valuemax="100"><i id="pdqHp" style="width:${hpPct}%"></i></div></div>
        <div class="pdq-flash" id="pdqFlash"></div>
      </section>
      <div class="pdq-status"><span class="pdq-chip">سؤال ${b.i + 1}/${n}</span><span class="pdq-chip pdq-combo" id="pdqCombo">🔥 سلسلة ${b.combo}</span><span class="grow"></span><span class="pdq-chip">✨ +${b.xp}</span></div>
      <div class="pdq-prog"><i style="width:${(b.i / n) * 100}%"></i></div>
      <article class="pdq-q" aria-live="polite">
        <div class="tags"><span class="tag">${LV[q.l] ? LV[q.l].ic + ' ' + LV[q.l].t : ''}</span>${b.practice ? `<span class="tag">${COURSES[q.c].t} · ${chInfo(q.c, q.ch)[2]}</span>` : ''}</div>
        ${qfig(q)}<h4 lang="en">${esc(q.q)}</h4>
        <div class="pdq-opts" lang="en">${opts}</div>
        <div id="pdqFb"></div>
      </article>
      <div class="pdq-actions">
        ${b.fifty && !q.tf && q.o.length > 2 && !q.fix ? '<button type="button" class="pdq-btn" data-act="fifty">✂️ 50:50 <small style="color:var(--pd-faint)">(مرة واحدة)</small></button>' : ''}
        <button type="button" class="pdq-btn pdq-tool${flags.includes(q.id) ? ' on' : ''}" data-act="flag" aria-pressed="${flags.includes(q.id)}">🚩 ${flags.includes(q.id) ? 'مُبلّغ عنه' : 'أبلغ عن السؤال'}</button>
        <span class="grow"></span>
        <button type="button" class="pdq-btn pri" data-act="next" id="pdqNext" disabled>${b.i + 1 === n ? 'النتيجة' : 'التالي'} ←</button>
      </div>
    </div>`);
    b.answered = false;
  }
  function floatText(target, text, color) {
    const arena = document.getElementById('pdqArena'); if (!arena || !target) return;
    const a = arena.getBoundingClientRect(), t = target.getBoundingClientRect();
    const d = document.createElement('span'); d.className = 'pdq-dmg'; d.textContent = text; d.style.color = color;
    d.style.left = `${t.left - a.left + t.width / 2 - 20}px`; d.style.top = `${t.top - a.top - 6}px`;
    arena.append(d); setTimeout(() => d.remove(), 1000);
  }
  function anim(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function answerBattle(k) {
    const b = battle; if (b.answered) return;
    b.answered = true;
    const it = b.items[b.i], q = it.q, right = k === it.answer;
    const btns = [...root.querySelectorAll('.pdq-opt')];
    btns.forEach((x, j) => { x.disabled = true; if (j === it.answer) x.classList.add('ok'); else if (j === k) x.classList.add('no'); });
    stats.ans++;
    const me = document.getElementById('pdqMe'), boss = document.getElementById('pdqBoss'), fl = document.getElementById('pdqFlash');
    if (right) {
      b.ok++; b.combo++; b.best = Math.max(b.best, b.combo); stats.ok++; stats.best = Math.max(stats.best, b.combo);
      const gain = Math.round((10 + 2 * (b.combo - 1)) * (b.l === 4 ? 1.5 : 1));
      b.xp += gain; stats.xp += gain;
      if (b.practice) wrong = wrong.filter((id) => id !== q.id);
      anim(me, 'lunge'); setTimeout(() => anim(boss, 'hit'), 180); anim(fl, 'green');
      floatText(boss, b.combo >= 3 ? `CRIT ×${b.combo}!` : `-${gain}`, b.combo >= 3 ? '#FDBA74' : '#A3E635');
      const hp = document.getElementById('pdqHp'); hp && (hp.style.width = `${Math.round(((b.items.length - b.ok) / b.items.length) * 100)}%`);
      beep('ok');
      if (b.combo === 10) ach('gcombo');
    } else {
      b.combo = 0; if (!b.practice) b.hearts--;
      if (!wrong.includes(q.id)) wrong.push(q.id);
      anim(me, 'hit'); anim(fl, 'red'); floatText(me, k === -1 ? 'وقت!' : '-❤️', '#FCA5A5');
      const hs = root.querySelectorAll('.pdq-hearts span'); hs[b.hearts] && hs[b.hearts].classList.add('lost');
      beep('bad');
    }
    b.log.push({ id: q.id, right, pick: k >= 0 ? q.o[it.order[k]] : null });
    const c = document.getElementById('pdqCombo'); if (c) { c.textContent = `🔥 سلسلة ${b.combo}`; anim(c, 'hot'); }
    save();
    document.getElementById('pdqFb').innerHTML = `<div class="pdq-fb ${right ? 'ok' : 'no'}"><b>${right ? pickPraise() : 'إجابة خاطئة'}</b>
      ${right ? '' : `<div class="ans">✓ ${esc(q.o[q.a])}</div>`}<p>${esc(q.e)}</p>${qcap(q)}${!right && lessonOf(q.c, q.ch) ? `<button type="button" class="pdq-xbtn" data-act="explain" data-q="${q.id}" aria-expanded="false"><span aria-hidden="true">📖</span>افهمها أكثر</button><div class="pdq-xbox"></div>` : ''}</div>`;
    const nx = document.getElementById('pdqNext'); nx.disabled = false;
    if (!b.practice && b.hearts <= 0) nx.innerHTML = 'النتيجة ←';
    nx.focus({ preventScroll: true });
    document.getElementById('pdqFb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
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
    save(); beep(win ? 'win' : 'lose');
    const mistakes = b.log.filter((x) => !x.right);
    const review = mistakes.map((x) => { const q = byId[x.id], ex = explainFor(q); return `<div class="pdq-rv"><div class="q">${esc(q.q)}</div>${x.pick ? `<div class="y">✗ ${esc(x.pick)}</div>` : ''}<div class="c">✓ ${esc(q.o[q.a])}</div><p>${esc(q.e)}</p>${ex ? `<button type="button" class="pdq-xbtn" data-lesson="${q.c}|${q.ch}|${ex.n}"><span aria-hidden="true">📖</span><span dir="auto">${esc(ex.s.h)}</span></button>` : ''}</div>`; }).join('');
    const nextOpen = !b.practice && win && b.l < 4;
    const title = b.practice ? '🔁 مراجعة الأخطاء' : `${chInfo(b.c, b.ch)[3]} ${chInfo(b.c, b.ch)[2]} · ${LV[b.l].t}`;
    paint(`${top(title, b.practice ? 'home' : 'courseBack')}
    <div class="pdq-wrap">
      <section class="pdq-result${win ? '' : ' lose'}">
        <div class="big" aria-hidden="true">${b.practice ? '📘' : win ? (b.l === 4 ? '🏆' : '🎉') : '💔'}</div>
        <h2>${b.practice ? 'انتهت جولة المراجعة' : win ? (b.l === 4 ? 'هزمت الزعيم!' : 'انتصار!') : 'خسرت القلوب… حاول مرة ثانية'}</h2>
        ${!b.practice ? `<div class="stars" aria-label="${stars} من 3 نجوم">${[1, 2, 3].map((s) => `<span class="${s <= stars ? '' : 'off'}">⭐</span>`).join('')}</div>` : ''}
        <div class="pdq-kpis"><div><b>${b.ok}/${b.log.length}</b><span>إجابات صحيحة</span></div><div><b>${Math.round((b.ok / Math.max(1, b.log.length)) * 100)}%</b><span>الدقة</span></div><div><b>${b.best}</b><span>أفضل سلسلة</span></div><div><b>+${b.xp}</b><span>XP</span></div></div>
        <div class="pdq-actions" style="justify-content:center">
          ${nextOpen ? `<button type="button" class="pdq-btn pri" data-play="${b.c}|${b.ch}|${b.l + 1}" data-autofocus>المرحلة التالية: ${LV[b.l + 1].t} ←</button>` : ''}
          ${b.practice ? (wrong.length ? '<button type="button" class="pdq-btn pri" data-go="mistakes" data-autofocus>جولة أخرى</button>' : '') : `<button type="button" class="pdq-btn${nextOpen ? '' : ' pri'}" data-play="${b.c}|${b.ch}|${b.l}" ${nextOpen ? '' : 'data-autofocus'}>🔄 أعد المحاولة</button>`}
          ${!b.practice && lessonOf(b.c, b.ch) ? `<button type="button" class="pdq-btn" data-lesson="${b.c}|${b.ch}">📖 راجع شرح الشابتر</button>` : ''}
          <button type="button" class="pdq-btn" data-go="${b.practice ? 'home' : 'courseBack'}">${b.practice ? 'الرئيسية' : 'خريطة الشابترات'}</button>
        </div>
        ${b.practice && !wrong.length ? '<p class="pdq-note">صححت كل أخطائك المحفوظة</p>' : ''}
      </section>
      ${review ? `<section class="pdq-sec"><h3>راجع ما أخطأت فيه</h3><div class="pdq-review">${review}</div></section>` : ''}
    </div>`);
  }

  /* ---------- mistakes mode ---------- */
  function startMistakes() {
    const ids = wrong.filter((id) => byId[id]);
    if (!ids.length) {
      paint(`${top('🔁 راجع أخطاءك', 'home')}<div class="pdq-wrap"><div class="pdq-empty"><div style="font-size:54px">🌱</div><p>لا توجد أخطاء محفوظة. كل سؤال تخطئ فيه يُحفظ هنا لتراجعه لاحقاً.</p><div class="pdq-actions" style="justify-content:center"><button type="button" class="pdq-btn pri" data-go="home" data-autofocus>ابدأ اللعب</button></div></div></div>`);
      return;
    }
    startBattle(null, null, 1, { practice: true, set: shuffle(ids).slice(0, 10).map((id) => byId[id]) });
  }


  /* ---------- exam mode ---------- */
  let examCfg = { c: 'bot', n: 20, timed: true, ch: 'all' };
  function renderExamSetup(c) {
    view = 'examSetup'; if (c) { examCfg.c = c; examCfg.ch = 'all'; }
    const seg = (name, items, val) => `<div class="pdq-seg" role="radiogroup">${items.map(([v, t]) => `<button type="button" role="radio" aria-checked="${String(v) === String(val)}" class="${String(v) === String(val) ? 'on' : ''}" data-cfg="${name}" data-val="${v}">${t}</button>`).join('')}</div>`;
    const chs = [['all', 'كل الشابترات']].concat(CH[examCfg.c].map((x) => [x[0], x[2]]));
    paint(`${top('📝 وضع الامتحان', 'home')}
    <div class="pdq-wrap">
      <div class="pdq-form">
        <div><label>الشابتر</label>${seg('ch', chs, examCfg.ch)}</div>
        <div><label>عدد الأسئلة</label>${seg('n', [[10, '10'], [20, '20'], [40, '40'], [60, '60']], examCfg.n)}</div>
        <div><label>المؤقت</label>${seg('timed', [['true', '60 ثانية لكل سؤال'], ['false', 'بدون وقت']], examCfg.timed)}</div>
        <div class="pdq-actions"><span class="grow" style="color:var(--pd-faint);font-size:13px">لا تظهر الإجابات أثناء الامتحان؛ تراجعها كلها في النهاية.</span><button type="button" class="pdq-btn pri" data-act="examStart" data-autofocus>ابدأ الامتحان ←</button></div>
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
    const opts = it.order.map((oi, k) => `<button type="button" class="pdq-opt" data-xopt="${k}" ${k === 0 ? 'data-autofocus' : ''}><span class="k">${keys[k]}</span><span>${esc(q.o[oi])}</span></button>`).join('');
    paint(`${top(`📝 امتحان الصيدلة النباتية`, 'examQuit')}
    <div class="pdq-wrap">
      <div class="pdq-status"><span class="pdq-chip">سؤال ${e.i + 1}/${n}</span><span class="grow"></span>${e.cfg.timed ? '<span class="pdq-chip pdq-timer" id="pdqTimer">⏱ 60</span>' : ''}</div>
      <div class="pdq-prog"><i style="width:${(e.i / n) * 100}%"></i></div>
      <article class="pdq-q"><div class="tags"><span class="tag">${chInfo(q.c, q.ch)[2]}</span></div>${qfig(q)}<h4 lang="en">${esc(q.q)}</h4><div class="pdq-opts" lang="en">${opts}</div></article>
      <div class="pdq-actions"><span class="grow"></span><button type="button" class="pdq-btn pri" id="pdqNext" data-act="examNext" disabled>${e.i + 1 === n ? 'سلّم الامتحان' : 'التالي'} ←</button></div>
    </div>`);
    e.pick = null;
    if (e.cfg.timed) {
      let left = 60; const tEl = document.getElementById('pdqTimer');
      timerId = setInterval(() => {
        left--; if (tEl) { tEl.textContent = `⏱ ${left}`; tEl.classList.toggle('low', left <= 10); }
        if (left <= 0) { stopTimer(); examNext(true); }
      }, 1000);
    }
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = 0; } }
  function examPick(k) {
    exam.pick = k;
    root.querySelectorAll('.pdq-opt').forEach((x, j) => x.classList.toggle('pick', j === k));
    document.getElementById('pdqNext').disabled = false;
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
    const review = e.picks.filter((p) => !p.right).map((p) => { const q = byId[p.id]; return `<div class="pdq-rv"><div class="q">${esc(q.q)}</div><div class="y">✗ ${p.pick ? esc(p.pick) : 'انتهى الوقت'}</div><div class="c">✓ ${esc(q.o[q.a])}</div><p>${esc(q.e)}</p></div>`; }).join('');
    // per-chapter breakdown
    const per = {};
    e.picks.forEach((p) => { const q = byId[p.id]; (per[q.ch] = per[q.ch] || [0, 0]); per[q.ch][1]++; if (p.right) per[q.ch][0]++; });
    const weak = Object.entries(per).filter(([, v]) => v[1] >= 2 && v[0] / v[1] < 0.6).map(([ch]) => chInfo(e.cfg.c, ch)[2]);
    paint(`${top(`📝 نتيجة الامتحان`, 'home')}
    <div class="pdq-wrap">
      <section class="pdq-result${pct >= 60 ? '' : ' lose'}"><div class="big" aria-hidden="true">${pct >= 60 ? '🎓' : '📚'}</div><h2>${pct}% · ${grade}</h2>
        <div class="pdq-kpis"><div><b>${ok}/${n}</b><span>صحيحة</span></div><div><b>${mins} د</b><span>الوقت</span></div><div><b>+${ok * 5}</b><span>XP</span></div></div>
        ${weak.length ? `<p class="pdq-note">ركّز مراجعتك على: ${weak.join('، ')}</p>` : ''}
        <div class="pdq-actions" style="justify-content:center"><button type="button" class="pdq-btn pri" data-act="examStart" data-autofocus>امتحان جديد</button><button type="button" class="pdq-btn" data-go="home">الرئيسية</button></div>
      </section>
      ${review ? `<section class="pdq-sec"><h3>الأسئلة الخاطئة (${n - ok})</h3><div class="pdq-review">${review}</div></section>` : ''}
    </div>`);
  }

  /* ---------- «امتحان دردونة» (Dardouna edition, 2026-11-30): 25 questions in 25 minutes, mixed types ----------
     Data: window.PD_BOT_DARD (botany-dard.js). Each attempt: 5 true/false, 8 MCQ, 4 picture, 3 mixed, 5 written, with only
     2–3 easy ones; the paper is in that order. Answers can be changed until it's handed in; the clock keeps running across
     questions and hands the paper in at 0. Best score in pdb_dard. */
  const DARD = window.PD_BOT_DARD || [];
  const DQUOTA = [['tf', 5], ['mcq', 8], ['img', 4], ['mix', 3], ['short', 5]];
  const DNAME = { tf: 'صح أو خطأ', mcq: 'اختيار من متعدد', img: 'سؤال صورة', mix: 'اكتب رمز الإجابة', short: 'سؤال مقالي قصير' };
  const DMIN = 25;
  let dard = null, dardTimer = 0, dardStat = S.get('pdb_dard', { best: 0, last: 0, n: 0 });
  // answers are compared without case, accents, spaces or punctuation; Arabic letter forms are folded; one typo is forgiven
  // in a word of 5+ letters (two in 9+)
  const norm = (x) => String(x == null ? '' : x).normalize('NFKD').replace(/[\u0300-\u036f\u064B-\u0652\u0640]/g, '').toLowerCase()
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/₂/g, '2')
    .replace(/^\s*(the|an?)\s+/, '').replace(/[^a-z0-9\u0621-\u064a]+/g, '');
  const lev = (a, b) => {
    if (Math.abs(a.length - b.length) > 2) return 9;
    // optimal string alignment: a swap of two neighbouring letters counts as one typo
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i].concat(Array(b.length).fill(0)));
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  };
  const close2 = (typed, want) => { const a = norm(typed), b = norm(want); if (!a || !b) return false; if (a === b) return true; const tol = b.length >= 9 ? 2 : b.length >= 5 ? 1 : 0; return tol > 0 && lev(a, b) <= tol; };
  const LETTERS = 'ABCD', AR_LETTERS = { 'ا': 0, 'أ': 0, 'ب': 1, 'ج': 2, 'د': 3 };
  function dardRight(it, ans) {
    const q = it.q;
    if (ans == null || ans === '') return false;
    if (q.t === 'tf') return ans === q.a;
    if (q.acc) return q.acc.some((w) => close2(ans, w));
    if (q.t === 'mix') {
      const raw = String(ans).trim().replace(/^[(\[]|[).\]:\-]$/g, '').trim();
      const k = raw.length === 1 ? (LETTERS.indexOf(raw.toUpperCase()) >= 0 ? LETTERS.indexOf(raw.toUpperCase()) : (AR_LETTERS[raw] ?? -1)) : -1;
      if (k >= 0) return it.order[k] === q.a;
      const opt = q.o[q.a];   // the full text, or it without / only its (brackets)
      return [opt, opt.replace(/\s*\([^)]*\)\s*/g, ' ')].concat((opt.match(/\(([^)]+)\)/g) || []).map((x) => x.slice(1, -1))).some((w) => close2(ans, w));
    }
    return ans === it.answer;   // mcq / picture with options: the picked position
  }
  const dardShown = (it, ans) => {
    if (ans == null || ans === '') return 'ما جاوبت';
    if (it.q.t === 'tf') return ans ? 'صح (True)' : 'خطأ (False)';
    if (typeof ans === 'number') return it.q.o[it.order[ans]];
    return ans;
  };
  const dardKey = (q) => q.t === 'tf' ? (q.a ? 'صح (True)' : 'خطأ (False)') : q.acc ? q.acc[0] : q.o[q.a];
  function dardPanel() {
    return `<div class="pdq-qzcard">
      <div><h3>🎓 تجهيز للامتحان: دردونة اديشن</h3><p>${DQUOTA.reduce((n, x) => n + x[1], 0)} سؤال بـ ${DMIN} دقيقة من أول 6 شابترات، من أسئلة التحدي بس أصعب شوي: صح وخطأ، اختيار من متعدد، أسئلة صور، أسئلة بتكتب فيها رمز الإجابة أو نصها، وأسئلة مقالية جوابها كلمة أو كلمتين. بتقدر ترجع وتعدّل قبل ما تسلّم، والنتيجة مع التصحيح بالآخر. كل محاولة أسئلتها مختلفة.</p></div>
      <div class="pdq-best"><span class="pdq-chip">🏅 أفضل نتيجة: ${dardStat.best}%</span><span class="pdq-chip">آخر نتيجة: ${dardStat.last}%</span><span class="pdq-chip">محاولات: ${dardStat.n}</span></div>
      <div class="pdq-actions" style="margin-top:0"><span class="grow" style="color:var(--pd-faint);font-size:13px">⏱ ${DMIN}:00 · الصعوبة من متوسط لصعب</span><button type="button" class="pdq-btn pri" data-act="dardStart" data-autofocus>ابدأ الامتحان ←</button></div>
    </div>`;
  }
  function startDard() {
    const easy = shuffle(DARD.filter((q) => q.d === 'e')).slice(0, 2 + (Math.random() < 0.5 ? 1 : 0));
    const items = [];
    DQUOTA.forEach(([t, n]) => {
      const mine = easy.filter((q) => q.t === t).slice(0, n);
      const rest = shuffle(DARD.filter((q) => q.t === t && q.d !== 'e')).slice(0, n - mine.length);
      mine.concat(rest).forEach((q) => {
        const order = q.o ? (q.t === 'mcq' || q.t === 'img' || q.t === 'mix' ? shuffle(q.o.map((_, i) => i)) : q.o.map((_, i) => i)) : null;
        items.push({ q, order, answer: order ? order.indexOf(q.a) : null, ans: null });
      });
    });
    dard = { items, i: 0, t0: Date.now(), end: Date.now() + DMIN * 60000 };
    clearInterval(dardTimer);
    dardTimer = setInterval(() => {
      if (view !== 'dard' || !dard) { clearInterval(dardTimer); dardTimer = 0; return; }
      const left = Math.max(0, Math.round((dard.end - Date.now()) / 1000));
      const el = document.getElementById('pdqDTimer');
      if (el) { el.textContent = `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; el.classList.toggle('low', left <= 120); }
      if (left <= 0) finishDard(true);
    }, 1000);
    view = 'dard'; renderDard();
  }
  function renderDard() {
    const d = dard, it = d.items[d.i], q = it.q, n = d.items.length;
    const left = Math.max(0, Math.round((d.end - Date.now()) / 1000));
    let body = '';
    if (q.t === 'tf') {
      body = `<div class="pdq-tf">${[[true, 'صح · True'], [false, 'خطأ · False']].map(([v, t]) => `<button type="button" class="pdq-opt${it.ans === v ? ' pick' : ''}" data-dtf="${v}">${t}</button>`).join('')}</div>`;
    } else if (q.t === 'mix') {
      body = `<div class="pdq-mixl" lang="en">${it.order.map((oi, k) => `<div><b>${LETTERS[k]}</b><span>${esc(q.o[oi])}</span></div>`).join('')}</div>
        <p class="pdq-dhint" dir="rtl">اكتب رمز الإجابة الصحيحة <bdi dir="ltr">(A, B, C, D)</bdi> أو اكتب الإجابة كاملة:</p>
        <input class="pdq-din" id="pdqDIn" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" maxlength="120" value="${esc(it.ans || '')}" placeholder="A / B / C / D" data-autofocus>`;
    } else if (q.acc) {
      body = `<p class="pdq-dhint" dir="rtl">اكتب الإجابة (كلمة أو كلمتين):</p>
        <input class="pdq-din" id="pdqDIn" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" maxlength="80" value="${esc(it.ans || '')}" placeholder="…" data-autofocus>`;
    } else {
      body = `<div class="pdq-opts" lang="en">${it.order.map((oi, k) => `<button type="button" class="pdq-opt${it.ans === k ? ' pick' : ''}" data-dopt="${k}"><span class="k">${LETTERS[k]}</span><span>${esc(q.o[oi])}</span></button>`).join('')}</div>`;
    }
    const nav = d.items.map((x, k) => `<button type="button" class="${x.ans != null && x.ans !== '' ? 'done' : ''}${k === d.i ? ' on' : ''}" data-dj="${k}" aria-label="سؤال ${k + 1}">${k + 1}</button>`).join('');
    paint(`${top('🎓 تجهيز للامتحان: دردونة اديشن', 'dardQuit')}
    <div class="pdq-wrap">
      <div class="pdq-status"><span class="pdq-chip">سؤال ${d.i + 1}/${n}</span><span class="grow"></span><span class="pdq-chip pdq-timer${left <= 120 ? ' low' : ''}" id="pdqDTimer">⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</span></div>
      <div class="pdq-prog"><i style="width:${(d.items.filter((x) => x.ans != null && x.ans !== '').length / n) * 100}%"></i></div>
      <article class="pdq-q"><div class="tags"><span class="pdq-dtype">${DNAME[q.t]}</span></div>${q.img ? qfig({ img: q.img }) : ''}<h4 lang="en">${esc(q.q)}</h4>${body}</article>
      <div class="pdq-actions"><button type="button" class="pdq-btn" data-act="dardPrev" ${d.i === 0 ? 'disabled' : ''}>→ السابق</button><span class="grow"></span>
        ${d.i + 1 === n ? '<button type="button" class="pdq-btn pri" data-act="dardFinish">سلّم الامتحان ✓</button>' : '<button type="button" class="pdq-btn pri" data-act="dardNext">التالي ←</button>'}</div>
      <div class="pdq-dnav" aria-label="الأسئلة">${nav}</div>
      <div class="pdq-actions" style="margin-top:6px"><span class="grow"></span><button type="button" class="pdq-btn" data-act="dardFinish">سلّم الآن</button></div>
    </div>`);
    const inp = document.getElementById('pdqDIn');
    if (inp) inp.addEventListener('input', () => { it.ans = inp.value.trim() ? inp.value : null; const b = root.querySelector(`[data-dj="${d.i}"]`); b && b.classList.toggle('done', !!it.ans); });
  }
  function dardGo(k) { if (!dard) return; dard.i = Math.max(0, Math.min(dard.items.length - 1, k)); renderDard(); }
  function finishDard(timeUp) {
    const d = dard; if (!d) return;
    if (!timeUp) {
      const empty = d.items.filter((x) => x.ans == null || x.ans === '').length;
      if (empty && !confirm(`في ${empty} سؤال ما جاوبتهم. بدك تسلّم؟`)) return;
    }
    clearInterval(dardTimer); dardTimer = 0;
    const n = d.items.length, res = d.items.map((it) => ({ it, right: dardRight(it, it.ans) }));
    const ok = res.filter((x) => x.right).length, pct = Math.round((ok / n) * 100);
    const mins = Math.max(1, Math.round((Math.min(Date.now(), d.end) - d.t0) / 60000));
    stats.ans += n; stats.ok += ok; stats.xp += ok * 6; save();
    dardStat = { best: Math.max(dardStat.best, pct), last: pct, n: dardStat.n + 1 }; S.set('pdb_dard', dardStat);
    beep(pct >= 60 ? 'win' : 'lose');
    const grade = pct >= 90 ? 'امتياز' : pct >= 80 ? 'جيد جداً' : pct >= 70 ? 'جيد' : pct >= 60 ? 'مقبول' : 'يحتاج مراجعة';
    const per = {}; res.forEach((x) => { const t = x.it.q.t; (per[t] = per[t] || [0, 0]); per[t][1]++; if (x.right) per[t][0]++; });
    const review = res.filter((x) => !x.right).map((x) => `<div class="pdq-rv"><div class="t" dir="rtl">${DNAME[x.it.q.t]}</div><div class="q">${esc(x.it.q.q)}</div><div class="y">✗ ${esc(dardShown(x.it, x.it.ans))}</div><div class="c">✓ ${esc(dardKey(x.it.q))}</div><p dir="auto">${esc(x.it.q.e)}</p></div>`).join('');
    dard = null;
    view = 'dardResult';
    paint(`${top('🎓 النتيجة · دردونة اديشن', 'dardHome')}
    <div class="pdq-wrap">
      <section class="pdq-result${pct >= 60 ? '' : ' lose'}"><div class="big" aria-hidden="true">${pct >= 60 ? '🎓' : '📚'}</div><h2>${pct}% · ${grade}</h2>
        ${timeUp ? '<p class="pdq-note">⏱ خلص الوقت وتسلّم الامتحان لحاله.</p>' : ''}
        <div class="pdq-kpis"><div><b>${ok}/${n}</b><span>صحيحة</span></div><div><b>${mins} د</b><span>الوقت</span></div><div><b>+${ok * 6}</b><span>XP</span></div></div>
        <div class="pdq-kpis">${DQUOTA.map(([t]) => per[t] ? `<div><b>${per[t][0]}/${per[t][1]}</b><span>${DNAME[t]}</span></div>` : '').join('')}</div>
        <div class="pdq-actions" style="justify-content:center"><button type="button" class="pdq-btn pri" data-act="dardStart" data-autofocus>امتحان جديد</button><button type="button" class="pdq-btn" data-go="dardHome">رجوع</button></div>
      </section>
      ${review ? `<section class="pdq-sec"><h3>الأسئلة الخاطئة (${n - ok})</h3><div class="pdq-review">${review}</div></section>` : ''}
    </div>`);
  }

  /* ---------- stats ---------- */
  function renderStats() {
    view = 'stats';
    const acc = stats.ans ? Math.round((stats.ok / stats.ans) * 100) : 0;
    const rows = Object.entries(COURSES).map(([c, v]) => {
      const max = CH[c].length * 12, s = courseStars(c);
      return `<div class="pdq-rv" style="direction:rtl;text-align:right"><b>${v.ic} ${v.t}</b> — ⭐ ${s}/${max}<div class="pdq-xpbar"><i style="width:${(s / max) * 100}%"></i></div></div>`;
    }).join('');
    const fl = flags.filter((id) => byId[id]).map((id) => byId[id]);
    paint(`${top('📊 إحصائياتي', 'home')}
    <div class="pdq-wrap">
      <div class="pdq-kpis" style="justify-content:flex-start"><div><b>${stats.xp}</b><span>XP</span></div><div><b>${stats.ans}</b><span>إجابة</span></div><div><b>${acc}%</b><span>الدقة</span></div><div><b>${stats.best}</b><span>أفضل سلسلة</span></div><div><b>${stats.wins}</b><span>انتصار</span></div><div><b>${wrong.length}</b><span>خطأ محفوظ</span></div></div>
      <section class="pdq-sec"><h3>التقدم في المواد</h3><div class="pdq-review">${rows}</div></section>
      <section class="pdq-sec"><h3>🚩 الأسئلة المبلّغ عنها (${fl.length})</h3>
        ${fl.length ? `<div class="pdq-review">${fl.map((q) => `<div class="pdq-rv"><div class="q">${esc(q.q)}</div><div class="c">✓ ${esc(q.o[q.a])}</div></div>`).join('')}</div>
        <div class="pdq-actions"><button type="button" class="pdq-btn pri" data-act="mailFlags">📩 أرسلها بالإيميل</button><button type="button" class="pdq-btn" data-act="copyFlags">📋 نسخ</button><button type="button" class="pdq-btn" data-act="clearFlags">مسح القائمة</button></div>
        <p class="pdq-note">بتوصل لفريق الموقع على PharmaDuck7@hotmail.com، وبنراجع السؤال ونصلحه.</p>` : '<p class="pdq-note">لم تبلّغ عن أي سؤال.</p>'}
      </section>
      <section class="pdq-sec"><div class="pdq-actions"><button type="button" class="pdq-btn" data-act="reset">↺ إعادة ضبط تقدم اللعبة</button></div></section>
    </div>`);
  }


  /* ---------- events ---------- */
  root.addEventListener('click', (ev) => {
    if (ev.target.classList && ev.target.classList.contains('pdq-zoom')) { closeZoom(); return; }
    const t = ev.target.closest('button'); if (!t || t.disabled) return;
    if (t.dataset.zoom) return zoomImg(t.dataset.zoom);
    if (t.dataset.tab) return renderHome(t.dataset.tab);
    if (t.dataset.qopt != null) return quizAnswer(+t.dataset.qopt);
    if (t.dataset.qcfg) { quizCfg[t.dataset.qcfg] = t.dataset.val; return renderHome('quiz'); }
    if (t.dataset.course) return renderHome('play');
    if (t.dataset.play) { const [c, ch, l] = t.dataset.play.split('|'); cur.c = c; return startBattle(c, ch, +l); }
    if (t.dataset.sec) { const el = document.getElementById(`pdqSec${t.dataset.sec}`); el && el.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (t.dataset.lesson) { const [c, ch, sec] = t.dataset.lesson.split('|'); return renderLesson(c, ch, +sec || 0); }
    if (t.dataset.opt != null) return answerBattle(+t.dataset.opt);
    if (t.dataset.xopt != null) return examPick(+t.dataset.xopt);
    if (t.dataset.dopt != null && dard) { dard.items[dard.i].ans = +t.dataset.dopt; return renderDard(); }
    if (t.dataset.dtf != null && dard) { dard.items[dard.i].ans = t.dataset.dtf === 'true'; return renderDard(); }
    if (t.dataset.dj != null) return dardGo(+t.dataset.dj);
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
      if (go === 'quizQuit') return renderHome('quiz');
      if (go === 'examSetup') return renderExamSetup();
      if (go === 'examQuit') { if (confirmQuit()) renderHome(); return; }
      if (go === 'dardQuit') { if (confirmQuit()) { clearInterval(dardTimer); dard = null; renderHome('dard'); } return; }
      if (go === 'dardHome') return renderHome('dard');
      if (go === 'mistakes') return startMistakes();
      if (go === 'stats') return renderStats();
    }
    const act = t.dataset.act;
    if (act === 'close') { if (view === 'dard' && dard && !confirmQuit()) return; return close(); }
    if (act === 'zoomclose') return void closeZoom();
    if (act === 'quizStart') return startQuiz();
    if (act === 'quizNext') return quizNext();
    if (act === 'sound') { sound = !sound; S.set('pdq_sound', sound); t.textContent = sound ? '🔊' : '🔇'; t.setAttribute('aria-label', sound ? 'كتم الصوت' : 'تشغيل الصوت'); return; }
    if (act === 'explain') {
      const box = t.nextElementSibling, q = byId[t.dataset.q], open = t.getAttribute('aria-expanded') === 'true';
      if (!box || !q) return;
      if (open) { box.innerHTML = ''; t.setAttribute('aria-expanded', 'false'); return; }
      const x = explainFor(q); if (!x) return;
      box.innerHTML = `<div class="pdq-xp" dir="rtl"><small>من شرح الشابتر · القسم ${x.n}: ${esc(x.s.h)}</small><ul class="nb-xp" data-noi18n>${x.pick.map((i) => `<li>${x.its[i].html}</li>`).join('')}</ul>
        <details class="pdq-more"><summary>القسم كامل</summary>${NB.section(x.s, { open: true })}</details></div>`;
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
    if (act === 'dardStart') return startDard();
    if (act === 'dardNext') return dard && dardGo(dard.i + 1);
    if (act === 'dardPrev') return dard && dardGo(dard.i - 1);
    if (act === 'dardFinish') return finishDard(false);
    if (act === 'examNext') return examNext(false);
    if (act === 'mailFlags') {
      const list = flags.filter((id) => byId[id]).map((id) => byId[id]);
      const line = (q, i) => `${i + 1}. [${COURSES[q.c].en} / ${q.ch} / L${q.l}] ${q.q}\n   Key: ${q.o[q.a]}`;
      let body = 'Questions I think need checking (تحدي الصيدلة النباتية):\n\n', n = 0;
      for (const q of list) { const add = line(q, n) + '\n\n'; if (encodeURIComponent(body + add).length > 1700) break; body += add; n++; }
      if (n < list.length) {
        body += `(+${list.length - n} more, copied to the clipboard: paste them here)`;
        const all = list.map(line).join('\n\n');
        navigator.clipboard && navigator.clipboard.writeText(all).catch(() => {});
      }
      location.href = 'mailto:PharmaDuck7@hotmail.com?subject=' + encodeURIComponent(`بلاغ أسئلة تحدي الصيدلة النباتية (${list.length})`) + '&body=' + encodeURIComponent(body);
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
      prog = {}; stats = { xp: 0, ans: 0, ok: 0, best: 0, wins: 0 }; wrong = []; save(); return renderStats();
    }
  });
  function confirmQuit() { return confirm('الخروج سيلغي هذا الامتحان. متأكد؟'); }

  /* one level up (2026-12-07): Escape and the phone's back button both use it. false = already at the top, so close */
  function up() {
    if (closeZoom()) return true;
    if (view === 'quiz') { renderHome('quiz'); return true; }
    if (view === 'home') return false;
    if (view === 'battle' && battle) { battle.practice ? renderHome() : renderCourse(cur.c); return true; }
    if (view === 'exam') { if (confirmQuit()) renderHome(); return true; }
    if (view === 'dard') { if (confirmQuit()) { clearInterval(dardTimer); dard = null; renderHome('dard'); } return true; }
    if (view === 'dardResult') { renderHome('dard'); return true; }
    if (view === 'course' || view === 'examSetup' || view === 'stats') { renderHome(); return true; }
    if (view === 'lesson') { renderHome('learn'); return true; }
    renderHome(); return true;
  }
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      if (!up()) close();
      return;
    }
    if (view === 'dard' && dard && e.key === 'Enter' && e.target.id === 'pdqDIn') { e.preventDefault(); if (dard.i + 1 < dard.items.length) dardGo(dard.i + 1); else finishDard(false); return; }
    if (e.target.matches('input,textarea')) return;
    const n = parseInt(e.key, 10);
    const letter = 'abcdefg'.indexOf(e.key.toLowerCase());
    const k = n >= 1 && n <= 7 ? n - 1 : letter;
    if (view === 'quiz' && quiz) {
      if (k >= 0 && !quiz.answered) { const el = root.querySelector(`[data-qopt="${k}"]`); if (el) { e.preventDefault(); quizAnswer(k); } }
      else if (e.key === 'Enter' && quiz.answered && (!e.target.closest('button') || e.target.closest('.pdq-opt'))) { e.preventDefault(); quizNext(); }
    } else if (view === 'battle' && battle) {
      if (k >= 0 && !battle.answered) { const el = root.querySelector(`[data-opt="${k}"]`); if (el && !el.classList.contains('gone')) { e.preventDefault(); answerBattle(k); } }
      else if (e.key === 'Enter' && battle.answered && (!e.target.closest('button') || e.target.closest('.pdq-opt'))) { e.preventDefault(); nextBattle(); }
    } else if (view === 'exam' && exam) {
      if (k >= 0 && root.querySelector(`[data-xopt="${k}"]`)) { e.preventDefault(); examPick(k); }
      else if (e.key === 'Enter' && exam.pick != null && (!e.target.closest('button') || e.target.closest('.pdq-opt'))) { e.preventDefault(); examNext(false); }
    }
  });

  root.addEventListener('error', (e) => { const t = e.target; if (t && t.tagName === 'IMG') { const f = t.closest('figure'); (f || t).hidden = true; } }, true);

  /* ---------- open / close ---------- */
  let isOpen = false, closeT = 0;
  function open(opts) {
    opts = opts || {};
    if (isOpen) { route(opts); return; }
    isOpen = true; clearTimeout(closeT);
    lastFocus = document.activeElement;
    root.hidden = false; document.body.classList.add('pdq-lock'); window.pdPause = true;
    route(opts);
    requestAnimationFrame(() => root.classList.add('show'));
    setTimeout(() => { const f = root.querySelector('.pdq-card'); f && f.focus({ preventScroll: true }); }, 80);
    if (location.hash !== '#bot') history.pushState(null, '', '#bot');
  }
  function close() {
    if (!isOpen) return;
    isOpen = false; stopTimer(); clearInterval(dardTimer); dardTimer = 0; dard = null; root.classList.remove('show');
    closeT = setTimeout(() => { root.hidden = true; root.innerHTML = ''; }, 320);
    document.body.classList.remove('pdq-lock'); window.pdPause = false;
    if (location.hash === '#bot') history.replaceState(null, '', location.pathname + location.search);
    lastFocus && lastFocus.focus && lastFocus.focus();
    try { window.pdBotOnClose && window.pdBotOnClose(); } catch (e) { /* host page hook */ }
  }
  function route(opts) {
    const c = 'bot';
    if (opts.play && chInfo(c, opts.play[0])) { cur.c = c; return startBattle(c, opts.play[0], +opts.play[1] || 1); }
    const okTab = (x) => x === 'learn' || x === 'play' || x === 'quiz' || (x === 'lab' && typeof labPanel === 'function') || (x === 'dard' && typeof DARD !== 'undefined' && DARD.length > 0);
    return renderHome(okTab(opts.tab) ? opts.tab : okTab(tab) ? tab : 'learn');
  }
  window.pdBot = { open, close, isOpen: () => isOpen, exam: () => { open(); renderExamSetup(); } };
  writeHub();
  /* the phone's back button (2026-12-07): inside a chapter, a lesson or a game it goes one level up and the challenge stays
     open (the hash is put back); only at the top it closes, as before */
  addEventListener('popstate', () => {
    if (location.hash === '#bot' || !isOpen) return;
    if (up()) history.pushState(null, '', '#bot'); else close();
  });
})();
