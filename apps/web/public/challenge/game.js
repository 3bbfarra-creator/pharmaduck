/* تحدي الفارما — Pharmacology boss-battle revision game */
(() => {
  const BANK = window.PD_QBANK || [];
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
    p1: { t: 'فارما 1', en: 'Pharmacology I', d: 'المبادئ العامة، الجهاز العصبي الذاتي، القلب والدم والمدرّات', ic: '🫀' },
    p2: { t: 'فارما 2', en: 'Pharmacology II', d: 'الجهاز العصبي المركزي، المسكنات، الجهاز الهضمي والتنفسي', ic: '🧠' },
    p3: { t: 'فارما 3', en: 'Pharmacology III', d: 'المضادات الحيوية والفطرية والفيروسية، السرطان، الغدد الصماء', ic: '🦠' }
  };
  const CH = {
    p1: [['general', 'General Principles', 'المبادئ العامة', '🎯'], ['cholin', 'Cholinergic Drugs', 'الأدوية الكولينية', '💧'], ['adren', 'Adrenergic Drugs', 'الأدوية الأدرينالية', '⚡'], ['htn', 'Antihypertensives', 'خافضات الضغط', '🩺'], ['hf', 'Heart Failure', 'فشل القلب', '💗'], ['angina', 'Antianginals', 'الذبحة الصدرية', '💢'], ['arrhythmia', 'Antiarrhythmics', 'اضطراب النظم', '📈'], ['lipids', 'Lipid-Lowering Drugs', 'خافضات الدهون', '🧈'], ['anticoag', 'Blood: Anticoagulants & Thrombolytics', 'مضادات التخثر', '🩸'], ['diuretics', 'Diuretics', 'المدرّات', '🚰']],
    p2: [['antipsy', 'Antipsychotics', 'مضادات الذهان', '🌀'], ['antidep', 'Antidepressants & Mood Stabilizers', 'مضادات الاكتئاب', '🌧️'], ['sedhyp', 'Sedative-Hypnotics', 'المهدئات والمنومات', '😴'], ['epilepsy', 'Antiepileptics', 'مضادات الصرع', '💥'], ['neuro', 'Neurodegenerative Diseases', 'الأمراض التنكسية العصبية', '🧠'], ['anesth', 'Anesthetics', 'أدوية التخدير', '💉'], ['opioids', 'Opioids', 'الأفيونات', '🌺'], ['nsaids', 'Autacoids, NSAIDs & Migraine', 'مضادات الالتهاب والأوتاكويدات', '🔥'], ['git', 'GIT Drugs', 'أدوية الجهاز الهضمي', '🤢'], ['resp', 'Respiratory Drugs', 'أدوية الجهاز التنفسي', '🫁'], ['cnsstim', 'CNS Stimulants', 'منبهات الجهاز العصبي', '☕']],
    p3: [['cellwall', 'Cell-Wall Inhibitors', 'مثبطات الجدار الخلوي', '🧱'], ['protsyn', 'Protein Synthesis Inhibitors', 'مثبطات تصنيع البروتين', '🦠'], ['antimeta', 'Folate Antagonists, Quinolones & Others', 'السلفا والكينولونات', '🧫'], ['tb', 'Antimycobacterials (TB)', 'أدوية السل', '🔬'], ['antifungal', 'Antifungals', 'مضادات الفطريات', '🍄'], ['antiviral', 'Antivirals', 'مضادات الفيروسات', '👾'], ['anticancer', 'Anticancer Drugs', 'أدوية السرطان', '🦀'], ['pituitary', 'Hypothalamic & Pituitary', 'الوطاء والغدة النخامية', '🎛️'], ['thyroid', 'Thyroid Drugs', 'أدوية الغدة الدرقية', '🦋'], ['diabetes', 'Antidiabetics', 'أدوية السكري', '🍬'], ['adrenal', 'Adrenal Corticosteroids', 'الكورتيكوستيرويدات', '⛰️']]
  };
  const LV = [null,
    { t: 'التصنيف والاستخدامات', en: 'Classes & Uses', ic: '🗂️' },
    { t: 'الآلية والحركية', en: 'Mechanism & Kinetics', ic: '⚙️' },
    { t: 'الأعراض والتداخلات', en: 'Adverse Effects & Interactions', ic: '⚠️' },
    { t: 'الزعيم: حالات سريرية', en: 'Boss: Clinical Cases', ic: '👑' }];
  const RANKS = [[0, 'طالب صيدلة', '🎒'], [300, 'متدرب', '🥼'], [1000, 'صيدلي', '💊'], [2500, 'صيدلي سريري', '🩺'], [5000, 'بروفيسور الصيدلة', '🎓']];
  const chInfo = (c, id) => CH[c].find((x) => x[0] === id);
  const pool = (c, ch, l) => BANK.filter((q) => q.c === c && q.ch === ch && (l == null || q.l === l));

  /* ---------- chapter lessons (lessons.js) ---------- */
  const LES = window.PD_LESSONS || {};
  const lessonOf = (c, ch) => (LES[c] && LES[c][ch]) || null;
  // 2026-12-04: lessons use the shared section format (notes-blocks.js): 3 sections in stage order, idea line + fixed blocks
  const NB = window.pdNotes;
  NB && NB.mountCss();
  // lesson text: **x** = highlight; English runs are isolated so they read correctly inside Arabic sentences
  const LAT = /[A-Za-z0-9α-ωΑ-Ω][A-Za-z0-9α-ωΑ-Ω⁺⁻²³₂\-−/+.'’%()×→↑↓: ]*[A-Za-z0-9α-ωΑ-Ω⁺⁻²³₂%):]|[A-Za-zα-ωΑ-Ω]/g;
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
  const lessonPoints = (L) => (L.sec || []).slice(0, 3).flatMap((s, n) => NB.items(s).map((it, i) => ({ k: n + 1, i, t: it.text, html: it.html })));
  const STOP = new Set('which what that this with from into than then they their there these those does used uses using given true false most best more less both each other after before when should about because drug drugs effect effects patient following cause causes caused due also only very such like over under against called type types treat treatment level levels dose doses agent agents increase increases increased reduce reduces reduced block blocks blocking acts acting action'.split(' '));
  const words = (t) => (String(t).toLowerCase().match(/[a-z0-9α-ω][a-z0-9α-ω\-]{2,}/g) || []).filter((w) => !STOP.has(w));
  // the lesson points that best explain a question (by shared terms, the correct answer weighs double)
  function explainFor(q) {
    const L = lessonOf(q.c, q.ch); if (!L) return null;
    const key = new Map();
    words(q.q + ' ' + q.e).forEach((w) => key.set(w, Math.max(key.get(w) || 0, 1)));
    words(q.o[q.a]).forEach((w) => key.set(w, 2));
    const pts = lessonPoints(L).map((p) => {
      const tw = new Set(words(p.t)); let sc = 0;
      key.forEach((wt, w) => { if (tw.has(w) || [...tw].some((x) => x.length > 4 && w.length > 4 && (x.startsWith(w.slice(0, 5)) || w.startsWith(x.slice(0, 5))))) sc += wt; });
      if (q.l < 4 && p.k === q.l) sc += 0.5;
      return { ...p, sc };
    }).sort((a, b) => b.sc - a.sc);
    let pick = pts.filter((p, i) => p.sc >= 1.5 && (i === 0 || (i === 1 && p.sc >= pts[0].sc * 0.7)));
    if (!pick.length) { const k = q.l < 4 ? q.l : 3; pick = lessonPoints(L).filter((p) => p.k === k).slice(0, 2); }
    return { L, pick: pick.slice(0, 2) };
  }

  let prog = S.get('pdg_prog', {});         // "c.ch.l" -> stars (0-3)
  let stats = S.get('pdg_stats', { xp: 0, ans: 0, ok: 0, best: 0, wins: 0 });
  let wrong = S.get('pdg_wrong', []);        // ids
  let flags = S.get('pdg_flags', []);        // ids
  let sound = S.get('pdg_sound', true);
  const save = () => { writeHub(); S.set('pdg_prog', prog); S.set('pdg_stats', stats); S.set('pdg_wrong', wrong); S.set('pdg_flags', flags); };
  const ach = (k) => { try { window.pdAch && window.pdAch.bump(k); } catch (e) {} };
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
  .pdg{position:fixed;inset:0;z-index:70;overflow:auto;overscroll-behavior:contain;color:#fff;
    background:radial-gradient(1200px 600px at 85% -10%,rgba(52,211,153,.16),transparent 60%),radial-gradient(900px 500px at -10% 110%,rgba(163,230,53,.10),transparent 60%),#06110C;
    opacity:0;transform:scale(.985);transition:opacity .35s var(--pd-ease),transform .35s var(--pd-ease)}
  .pdg.show{opacity:1;transform:none}
  .pdg[hidden]{display:none}
  body.pdg-lock{overflow:hidden}
  .pdg-top{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:10px;padding:14px clamp(14px,3vw,28px);
    background:linear-gradient(#06110Cee,#06110Cbb);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--pd-line)}
  .pdg-top h1{font-size:17px;font-weight:600;display:flex;gap:8px;align-items:center;margin-inline-end:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .pdg-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--pd-line-2);background:var(--pd-glass);font-size:14px;transition:background .2s,border-color .2s,transform .2s}
  .pdg-btn:hover{background:var(--pd-glass-2);border-color:rgba(52,211,153,.45)}
  .pdg-btn.pri{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C;font-weight:600;border:0}
  .pdg-btn.pri:hover{transform:translateY(-1px);box-shadow:0 10px 28px -10px rgba(52,211,153,.6)}
  .pdg-btn[disabled]{opacity:.4;pointer-events:none}
  .pdg-chip{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border-radius:999px;background:var(--pd-glass);border:1px solid var(--pd-line);font-size:13px;white-space:nowrap}
  .pdg-lchip{height:auto;min-height:34px;max-width:100%;white-space:normal;flex-wrap:wrap;padding:6px 12px;line-height:1.5}   /* the lesson's course · chapter line wraps on phones (2026-11-30) */
  .pdg-wrap{max-width:1040px;margin:0 auto;padding:clamp(18px,3vw,34px) clamp(14px,3vw,28px) 80px}
  .pdg-hero{display:grid;grid-template-columns:1fr auto;gap:18px;align-items:center;padding:24px;border-radius:28px;border:1px solid var(--pd-line);background:linear-gradient(135deg,rgba(52,211,153,.10),rgba(255,255,255,.02))}
  .pdg-hero h2{font-size:clamp(24px,4vw,34px);line-height:1.25}
  .pdg-hero p{color:var(--pd-muted);margin-top:6px;font-size:15px}
  .pdg-rank{text-align:center;min-width:150px}
  .pdg-rank .ic{font-size:44px;display:block}
  .pdg-rank b{display:block;margin-top:4px}
  .pdg-rank small{color:var(--pd-faint);font-size:12px}
  .pdg-xpbar{height:8px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:8px}
  .pdg-xpbar i{display:block;height:100%;background:linear-gradient(90deg,var(--pd-accent),var(--pd-accent-2));border-radius:9px}
  .pdg-sec{margin-top:28px}
  .pdg-sec h3{font-size:16px;color:var(--pd-muted);font-weight:500;margin-bottom:12px}
  .pdg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
  .pdg-card{position:relative;text-align:start;padding:20px;border-radius:22px;border:1px solid var(--pd-line);background:var(--pd-glass);transition:transform .25s var(--pd-ease),border-color .25s,box-shadow .25s;display:flex;flex-direction:column;gap:8px}
  .pdg-card:hover{transform:translateY(-3px);border-color:rgba(52,211,153,.42);box-shadow:0 22px 50px -18px rgba(52,211,153,.28)}
  .pdg-card .big{font-size:34px;line-height:1}
  .pdg-card b{font-size:18px}
  .pdg-card .en{font-size:13px;color:var(--pd-faint);direction:ltr;text-align:right}
  .pdg-card p{font-size:13.5px;color:var(--pd-muted)}
  .pdg-card .meta{display:flex;gap:10px;justify-content:space-between;font-size:12.5px;color:var(--pd-faint);margin-top:auto;padding-top:6px}
  .pdg-mini{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
  .pdg-mini .pdg-card{flex-direction:row;align-items:center;gap:14px;padding:16px}
  .pdg-mini .pdg-card .big{font-size:28px}
  .pdg-mini .pdg-card span{font-size:12.5px;color:var(--pd-faint);display:block}
  .pdg-ch{padding:18px;border-radius:22px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdg-ch-head{display:flex;align-items:center;gap:12px;margin-bottom:14px}
  .pdg-ch-head .big{font-size:30px}
  .pdg-ch-head b{display:block;font-size:16px}
  .pdg-ch-head span{display:block;font-size:12.5px;color:var(--pd-faint);direction:ltr;text-align:right}
  .pdg-ch-head .st{margin-inline-start:auto;font-size:13px;color:var(--pd-accent-2);white-space:nowrap}
  .pdg-lvls{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
  .pdg-lv{position:relative;padding:12px 6px 10px;border-radius:16px;border:1px solid var(--pd-line);background:rgba(255,255,255,.03);text-align:center;font-size:12px;line-height:1.35;transition:border-color .2s,background .2s,transform .2s}
  .pdg-lv:hover{border-color:rgba(52,211,153,.5);background:rgba(52,211,153,.07);transform:translateY(-2px)}
  .pdg-lv .ic{font-size:20px;display:block;margin-bottom:4px}
  .pdg-lv .s{display:block;margin-top:5px;letter-spacing:1px;font-size:11px;color:#FDE68A}
  .pdg-lv.boss{border-color:rgba(253,230,138,.28);background:rgba(253,230,138,.05)}
  .pdg-lv.locked{opacity:.38;pointer-events:none}
  .pdg-lv.locked .ic{filter:grayscale(1)}
  .pdg-tabs{display:flex;gap:8px;margin:0 0 18px;padding:5px;border-radius:999px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdg-tab{flex:1;min-width:0;height:46px;padding:0 6px;border-radius:999px;font-size:14.5px;font-weight:600;color:var(--pd-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .2s,color .2s}
  .pdg-tab[aria-selected=true]{background:linear-gradient(135deg,var(--pd-accent),var(--pd-accent-2));color:#06110C}
  .pdg-lead{color:var(--pd-muted);font-size:14.5px;line-height:1.8;margin:0 0 14px}
  .pdg-learn{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
  .pdg-lcard .pdg-secs{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;line-height:1.7;font-size:12.5px;color:var(--pd-muted)}
  .pdg-lcard .sc{color:var(--pd-accent);font-size:12.5px;font-weight:600}
  .pdg-chs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
  /* chapter lessons */
  .pdg-lbtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:44px;margin:-4px 0 12px;border-radius:999px;border:1px solid rgba(52,211,153,.45);background:rgba(52,211,153,.10);color:#A7F3D0;font-size:13.5px;font-weight:600;transition:background .2s,transform .2s}
  .pdg-lbtn:hover{background:rgba(52,211,153,.18);transform:translateY(-1px)}
  .pdg-lbtn small{font-weight:400;color:var(--pd-faint)}
  .pdg-lesson{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
  .pdg-lsum{font-size:15px;color:var(--pd-muted);line-height:1.8}
  .pdg-lsec{padding:16px 18px;border-radius:20px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdg-lsec h3{display:flex;align-items:center;gap:8px;font-size:15px;margin-bottom:6px}
  .pdg-lsec h3 .n{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:rgba(52,211,153,.14);color:var(--pd-accent-2);font-size:12px}
  .pdg-pt{position:relative;padding-inline-start:16px;margin:9px 0;font-size:14.5px;line-height:1.85}
  .pdg-pt::before{content:"";position:absolute;inset-inline-start:0;top:.75em;width:6px;height:6px;border-radius:50%;background:var(--pd-accent)}
  .pdg-pt.hit{background:rgba(253,230,138,.07);border-radius:12px;padding:6px 10px 6px 10px;padding-inline-start:22px;outline:1px solid rgba(253,230,138,.35)}
  .pdg-pt.hit::before{inset-inline-start:8px;top:calc(6px + .75em)}
  .pdg-pt[dir=ltr]{text-align:left}
  .pdg-lesson mark,.pdg-xp mark{background:none;color:#FDE68A;font-weight:600}
  .pdg-lesson bdi,.pdg-xp bdi{unicode-bidi:isolate}
  .pdg-ltab{width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed}
  .pdg-ltab th{font-weight:500;color:var(--pd-faint);text-align:start;padding:6px 6px 8px;font-size:12px}
  .pdg-ltab td{padding:8px 6px;border-top:1px solid var(--pd-line);vertical-align:top;line-height:1.55;overflow-wrap:anywhere}
  .pdg-ltab td:first-child{font-weight:600;direction:ltr;text-align:start}
  html[dir=rtl] .pdg-ltab td:first-child{text-align:right}
  .pdg-ltip{padding:14px 16px;border-radius:18px;background:rgba(253,230,138,.07);border:1px solid rgba(253,230,138,.3);font-size:14.5px;line-height:1.8}
  .pdg-ltip > b{display:block;color:#FDE68A;font-size:13px;margin-bottom:2px}
  .pdg-xbtn{margin-top:10px;display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 14px;border-radius:999px;border:1px solid rgba(52,211,153,.45);background:rgba(52,211,153,.10);color:#A7F3D0;font-size:13px;direction:rtl}
  .pdg-xp{margin-top:10px;padding:12px 14px;border-radius:14px;border:1px dashed rgba(52,211,153,.45);background:rgba(52,211,153,.05);direction:rtl;text-align:right;font-size:14px;line-height:1.8;color:var(--pd-text,#EAF7F0);animation:pdgIn .3s var(--pd-ease)}
  html[dir=ltr] .pdg-xbtn{direction:ltr;text-align:left}
  .pdg-xp[dir=rtl]{direction:rtl;text-align:right}
  .pdg-xp small{display:block;color:var(--pd-faint);font-size:12px;margin-bottom:2px}
  .pdg-xp .pdg-pt{font-size:14px;margin:6px 0}
  .pdg-toc{display:flex;flex-wrap:wrap;gap:6px}
  .pdg-toc button{font:inherit;cursor:pointer;padding:6px 11px;border-radius:99px;border:1px solid var(--pd-line-2);background:var(--pd-glass);color:inherit;font-size:13px;line-height:1.5}
  .pdg-toc button b{color:var(--pd-accent);margin-inline-end:2px}
  html.pd-light .pdg-toc button{background:#fff}
  .pdg-xp .nb-sec{margin-top:8px;padding:12px;border:0;box-shadow:none;background:transparent}
  .pdg-more{margin-top:6px}
  .pdg-more summary{cursor:pointer;display:inline-flex;align-items:center;min-height:44px;color:var(--pd-accent-2);font-size:13.5px;font-weight:600}
  @media (max-width:640px){.pdg-lsec{padding:14px}.pdg-pt{font-size:14px}.pdg-ltab{font-size:12.5px}}
  /* battle */
  .pdg-arena{position:relative;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;padding:18px 20px;border-radius:26px;border:1px solid var(--pd-line);background:linear-gradient(180deg,rgba(52,211,153,.07),rgba(255,255,255,.02));overflow:hidden}
  .pdg-arena.boss{background:linear-gradient(180deg,rgba(253,230,138,.09),rgba(255,255,255,.02));border-color:rgba(253,230,138,.22)}
  .pdg-fighter{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}
  .pdg-fighter .av{font-size:clamp(46px,9vw,72px);line-height:1;filter:drop-shadow(0 10px 24px rgba(0,0,0,.45));transition:transform .2s}
  .pdg-fighter .nm{font-size:13px;color:var(--pd-muted);text-align:center}
  .pdg-vs{font-weight:700;color:var(--pd-faint);font-size:14px}
  .pdg-hp{width:min(220px,100%);height:12px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden;border:1px solid var(--pd-line)}
  .pdg-hp i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#F87171,#FB923C);transition:width .5s var(--pd-ease)}
  .pdg-hearts{font-size:20px;letter-spacing:2px;min-height:26px}
  .pdg-hearts .lost{filter:grayscale(1);opacity:.3}
  .hit{animation:pdgHit .45s}
  @keyframes pdgHit{0%,100%{transform:none}20%{transform:translateX(-10px) rotate(-6deg)}40%{transform:translateX(9px) rotate(5deg)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
  .lunge{animation:pdgLunge .4s}
  @keyframes pdgLunge{50%{transform:translateX(-26px) scale(1.12)}}
  .pdg-flash{position:absolute;inset:0;pointer-events:none;opacity:0}
  .pdg-flash.red{background:radial-gradient(circle,rgba(248,113,113,.35),transparent 70%);animation:pdgFl .5s}
  .pdg-flash.green{background:radial-gradient(circle,rgba(52,211,153,.30),transparent 70%);animation:pdgFl .5s}
  @keyframes pdgFl{30%{opacity:1}100%{opacity:0}}
  .pdg-dmg{position:absolute;font-weight:800;font-size:22px;pointer-events:none;animation:pdgDmg 1s forwards;text-shadow:0 2px 10px rgba(0,0,0,.6)}
  @keyframes pdgDmg{0%{opacity:0;transform:translateY(10px) scale(.7)}20%{opacity:1;transform:translateY(0) scale(1.15)}100%{opacity:0;transform:translateY(-46px) scale(1)}}
  .pdg-status{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0 10px}
  .pdg-status .grow{flex:1}
  .pdg-prog{height:6px;border-radius:9px;background:rgba(255,255,255,.07);overflow:hidden;margin-bottom:14px}
  .pdg-prog i{display:block;height:100%;background:var(--pd-accent);transition:width .4s var(--pd-ease)}
  .pdg-combo{color:#FDBA74;font-weight:600}
  .pdg-combo.hot{animation:pdgPulse .6s}
  @keyframes pdgPulse{50%{transform:scale(1.18)}}
  .pdg-q{direction:ltr;text-align:left;padding:22px;border-radius:24px;border:1px solid var(--pd-line);background:rgba(255,255,255,.04);font-family:'Readex Pro',system-ui,sans-serif}
  .pdg-q .tags{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;direction:rtl;justify-content:flex-end}
  .pdg-q .tag{font-size:11.5px;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.06);color:var(--pd-muted)}
  .pdg-q .tag.ex{background:rgba(253,230,138,.12);color:#FDE68A}
  .pdg-q h4{font-size:clamp(16px,2.2vw,19px);font-weight:500;line-height:1.55;margin-bottom:16px}
  .pdg-opts{display:grid;gap:10px}
  .pdg-opt{display:flex;align-items:center;gap:12px;text-align:left;padding:13px 14px;border-radius:16px;border:1px solid var(--pd-line-2);background:rgba(255,255,255,.03);font-size:15px;line-height:1.45;transition:background .15s,border-color .15s,transform .15s}
  .pdg-opt:hover:not([disabled]){background:rgba(52,211,153,.08);border-color:rgba(52,211,153,.5);transform:translateX(3px)}
  .pdg-opt .k{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:rgba(255,255,255,.07);font-size:13px;font-weight:600}
  .pdg-opt[disabled]{cursor:default}
  .pdg-opt.ok{background:rgba(52,211,153,.16);border-color:var(--pd-accent)}
  .pdg-opt.ok .k{background:var(--pd-accent);color:#06110C}
  .pdg-opt.no{background:rgba(248,113,113,.14);border-color:#F87171}
  .pdg-opt.no .k{background:#F87171;color:#1a0606}
  .pdg-opt.gone{opacity:.18;pointer-events:none}
  .pdg-opt.pick{background:rgba(52,211,153,.10);border-color:rgba(52,211,153,.6)}
  .pdg-fb{margin-top:14px;padding:16px 18px;border-radius:18px;border:1px solid var(--pd-line);background:rgba(255,255,255,.035);direction:ltr;text-align:left;animation:pdgIn .3s var(--pd-ease)}
  .pdg-fb.ok{border-color:rgba(52,211,153,.45)}
  .pdg-fb.no{border-color:rgba(248,113,113,.45)}
  .pdg-fb b{display:block;margin-bottom:4px;direction:rtl;text-align:right}
  .pdg-fb .ans{font-size:14px;color:var(--pd-accent-2);margin-bottom:4px}
  .pdg-fb p{font-size:14px;color:var(--pd-muted)}
  @keyframes pdgIn{from{opacity:0;transform:translateY(8px)}}
  .pdg-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;align-items:center}
  .pdg-actions .grow{flex:1}
  .pdg-tool.on{border-color:#FCA5A5;color:#FCA5A5}
  .pdg-result{text-align:center;padding:30px 20px;border-radius:28px;border:1px solid var(--pd-line);background:linear-gradient(180deg,rgba(52,211,153,.10),rgba(255,255,255,.02))}
  .pdg-result.lose{background:linear-gradient(180deg,rgba(248,113,113,.10),rgba(255,255,255,.02))}
  .pdg-result .big{font-size:64px;line-height:1}
  .pdg-result h2{font-size:28px;margin-top:10px}
  .pdg-result .stars{font-size:38px;letter-spacing:6px;margin:10px 0}
  .pdg-result .stars .off{filter:grayscale(1);opacity:.25}
  .pdg-kpis{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:16px 0 4px}
  .pdg-kpis div{min-width:110px;padding:12px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid var(--pd-line)}
  .pdg-kpis b{display:block;font-size:22px}
  .pdg-kpis span{font-size:12px;color:var(--pd-faint)}
  .pdg-review{margin-top:22px;display:grid;gap:10px}
  .pdg-rv{direction:ltr;text-align:left;padding:14px 16px;border-radius:16px;border:1px solid var(--pd-line);background:rgba(255,255,255,.03);font-size:14px}
  .pdg-rv .q{margin-bottom:6px}
  .pdg-rv .y{color:#FCA5A5}
  .pdg-rv .c{color:var(--pd-accent-2)}
  .pdg-rv p{color:var(--pd-muted);margin-top:4px;font-size:13.5px}
  .pdg-form{display:grid;gap:16px;padding:22px;border-radius:24px;border:1px solid var(--pd-line);background:var(--pd-glass)}
  .pdg-form label{font-size:14px;color:var(--pd-muted);display:block;margin-bottom:8px}
  .pdg-seg{display:flex;flex-wrap:wrap;gap:8px}
  .pdg-seg button{height:44px;padding:0 14px;border-radius:999px;border:1px solid var(--pd-line-2);font-size:13.5px}
  .pdg-seg button.on{background:rgba(52,211,153,.16);border-color:var(--pd-accent);color:#fff}
  .pdg-timer{font-variant-numeric:tabular-nums}
  .pdg-timer.low{color:#FCA5A5}
  .pdg-note{font-size:12.5px;color:var(--pd-faint);margin-top:18px;line-height:1.7}
  .pdg-empty{text-align:center;color:var(--pd-muted);padding:40px 10px}
  @media (max-width:640px){.pdg-hero{grid-template-columns:1fr}.pdg-rank{text-align:start;display:flex;align-items:center;gap:12px}.pdg-rank .ic{font-size:36px}.pdg-lvls{gap:6px}.pdg-lv{font-size:11px;padding:10px 3px}.pdg-top .hide-xs{display:none}}
  @media (prefers-reduced-motion:reduce){.pdg *{animation:none!important;transition:none!important}}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);

  /* ---------- root ---------- */
  const root = document.createElement('div');
  root.className = 'pdg'; root.id = 'pdgame'; root.hidden = true;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'تحدي الفارما');
  document.body.append(root);
  let view = 'home', cur = {}, battle = null, exam = null, timerId = 0, lastFocus = null;

  const X_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const BACK_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';

  function top(title, backTo) {
    const { r } = rank();
    return `<header class="pdg-top">
      ${backTo ? `<button type="button" class="pdg-btn" data-go="${backTo}" aria-label="رجوع">${BACK_ICON}<span class="hide-xs">رجوع</span></button>` : ''}
      <h1>${title}</h1>
      <span class="pdg-chip hide-xs" title="رتبتك">${r[2]} ${r[1]}</span>
      <span class="pdg-chip hide-xs" title="نقاط الخبرة">✨ ${stats.xp} XP</span>
      <button type="button" class="pdg-btn" data-act="sound" aria-label="${sound ? 'كتم الصوت' : 'تشغيل الصوت'}">${sound ? '🔊' : '🔇'}</button>
      <button type="button" class="pdg-btn" data-act="close" aria-label="إغلاق اللعبة">${X_ICON}</button>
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
      S.set('pdg_hub', { courses, next: hubNext(cur.c), xp: stats.xp, rank: r[1], ric: r[2], t: Date.now() });
    } catch (e) { /* storage may be blocked */ }
  }

  /* ---------- views ---------- */
  function renderHome() {
    view = 'home';
    const { r, nx } = rank();
    const pct = nx ? Math.round(((stats.xp - r[0]) / (nx[0] - r[0])) * 100) : 100;
    const acc = stats.ans ? Math.round((stats.ok / stats.ans) * 100) : 0;
    const courses = Object.entries(COURSES).map(([c, v]) => {
      const n = BANK.filter((q) => q.c === c).length, max = CH[c].length * 12;
      return `<button type="button" class="pdg-card" data-course="${c}">
        <span class="big" aria-hidden="true">${v.ic}</span><b>${v.t}</b><span class="en">${v.en}</span><p>${v.d}</p>
        <span class="meta"><span>${CH[c].length} فصل · ${n} سؤال</span><span>⭐ ${courseStars(c)}/${max}</span></span></button>`;
    }).join('');
    paint(`${top('⚔️ تحدي الفارما')}
    <div class="pdg-wrap">
      <section class="pdg-hero">
        <div><h2>راجع الفارما… واهزم الزعماء</h2>
        <p>كل فصل حملة من 4 مراحل: التصنيف ← الآلية ← الأعراض الجانبية ← الزعيم (حالات سريرية). جاوب صح لتضرب الزعيم، والغلط يكلفك قلباً.</p></div>
        <div class="pdg-rank"><span class="ic" aria-hidden="true">${r[2]}</span><div><b>${r[1]}</b>
          <small>${nx ? `${nx[0] - stats.xp} XP للرتبة التالية: ${nx[1]}` : 'وصلت لأعلى رتبة!'}</small>
          <div class="pdg-xpbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div></div>
      </section>
      <section class="pdg-sec"><h3>اختر المادة</h3><div class="pdg-grid">${courses}</div></section>
      <section class="pdg-sec"><h3>أوضاع أخرى</h3><div class="pdg-mini">
        <button type="button" class="pdg-card" data-go="examSetup"><span class="big" aria-hidden="true">📝</span><div><b>وضع الامتحان</b><span>أسئلة مختلطة بوقت، والنتيجة بالآخر</span></div></button>
        <button type="button" class="pdg-card" data-go="mistakes"><span class="big" aria-hidden="true">🔁</span><div><b>راجع أخطاءك</b><span>${wrong.length ? `${wrong.length} سؤال بانتظارك` : 'لا أخطاء محفوظة بعد'}</span></div></button>
        <button type="button" class="pdg-card" data-go="stats"><span class="big" aria-hidden="true">📊</span><div><b>إحصائياتي</b><span>${stats.ans} إجابة · دقة ${acc}% · أفضل سلسلة ${stats.best}</span></div></button>
      </div></section>
      <p class="pdg-note">بنك الأسئلة (${BANK.length} سؤالاً) مبني على كتب فارما 1 و2 و3 وامتحاناتها السابقة. إجابات الامتحانات لم تُنقل كما هي؛ كل إجابة راجعناها من جديد، وما كان غامضاً استُبعد. الأسئلة بالإنجليزية كما في الامتحان. إذا شككت في سؤال اضغط 🚩 لتسجيله.</p>
    </div>`);
  }

  function renderLesson(c, ch, hit) {
    const L = lessonOf(c, ch); if (!L) return renderCourse(c);
    view = 'lesson'; cur.c = c;
    const [, en, ar, ic] = chInfo(c, ch);
    const firstOpen = [1, 2, 3, 4].find((l) => unlockedLv(c, ch, l) && !starsOf(c, ch, l)) || 1;
    const secs = (L.sec || []).map((x, n) => NB.section(x, { n: n + 1, id: `pdgSec${n + 1}`, hit: !!(hit && hit.some((h) => h.k === n + 1)) })).join('');
    const th = L.th || ['الدواء', 'النوع', 'أهم معلومة'];
    const table = L.tb && L.tb.length ? NB.section({ h: 'جدول الأدوية', en: 'Drug summary', blocks: [{ k: 'vs', th, rows: L.tb }] }, { n: (L.sec || []).length + 1, id: `pdgSec${(L.sec || []).length + 1}` }) : '';
    const toc = `<nav class="pdg-toc" aria-label="أقسام الفصل">${(L.sec || []).map((x, n) => `<button type="button" data-sec="${n + 1}"><b>${n + 1}</b> ${esc(x.h)}</button>`).join('')}${table ? `<button type="button" data-sec="${(L.sec || []).length + 1}"><b>${(L.sec || []).length + 1}</b> جدول الأدوية</button>` : ''}</nav>`;
    paint(`${top(`📖 ${ar}`, 'learnBack')}
    <div class="pdg-wrap"><article class="pdg-lesson" dir="rtl">
      <div><span class="pdg-chip pdg-lchip">${ic} ${COURSES[c].t} · <span dir="ltr">${en}</span></span></div>
      <p class="pdg-lsum" data-noi18n>${NB.tx(L.sum)}</p>
      ${toc}
      ${secs}${table}
      ${L.tip ? `<div class="pdg-ltip"><b>💡 حيلة حفظ</b><span data-noi18n>${NB.tx(L.tip)}</span></div>` : ''}
      <div class="pdg-actions" style="justify-content:center"><button type="button" class="pdg-btn pri" data-play="${c}|${ch}|${firstOpen}">ابدأ: ${LV[firstOpen].t} ←</button><button type="button" class="pdg-btn" data-go="courseBack">خريطة الفصول</button></div>
    </article></div>`);
    if (hit && hit.length) { const el = document.getElementById(`pdgSec${hit[0].k}`); el && setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60); }
  }

  /* 2026-12-07 (owner's request, like the newest challenges): each course opens on «📖 الشرح» (one card per chapter) and
     «🎮 المراحل»; the «شرح الفصل» button on every chapter card is gone. Last tab: pdg_ctab. */
  let ctab = S.get('pdg_ctab', 'learn') === 'play' ? 'play' : 'learn';
  function learnPanel(c) {
    return `<p class="pdg-lead">اقرأ الفصل وبعدين روح للمراحل. زر «▷ شوف كيف بيصير» بيورجيك العملية بالحركة.</p>
      <div class="pdg-learn">${CH[c].map(([id, en, ar, ic]) => {
        const L = lessonOf(c, id); if (!L || !L.sec) return '';
        const pts = L.sec.reduce((a, x) => a + (NB.count ? NB.count(x) : 0), 0), st = chStars(c, id), sc = L.sec.filter((x) => x.scene).length;
        return `<button type="button" class="pdg-card pdg-lcard" data-lesson="${c}|${id}">
          <span class="big" aria-hidden="true">${ic}</span><b>${ar}</b><span class="en">${esc(en)}</span>
          <p class="pdg-secs">${L.sec.map((x) => esc(x.h)).join(' · ')}</p>
          ${sc ? `<span class="sc">▷ ${sc === 1 ? 'مشهد متحرك' : `${sc} مشاهد متحركة`}</span>` : ''}
          <span class="meta"><span>${L.sec.length} أقسام${pts ? ` · ${pts} معلومة` : ''}</span><span>${st ? `⭐ ${st}/12` : `${pool(c, id).length} سؤال`}</span></span></button>`;
      }).join('')}</div>`;
  }
  function renderCourse(c, t) {
    view = 'course'; cur.c = c;
    if (t) { ctab = t; S.set('pdg_ctab', t); }
    const v = COURSES[c];
    const chs = CH[c].map(([id, en, ar, ic]) => {
      const lv = [1, 2, 3, 4].map((l) => {
        const s = starsOf(c, id, l), open = unlockedLv(c, id, l), n = Math.max(5, Math.min(8, pool(c, id, l).length));
        return `<button type="button" class="pdg-lv${l === 4 ? ' boss' : ''}${open ? '' : ' locked'}" data-play="${c}|${id}|${l}" ${open ? '' : 'disabled aria-disabled="true"'} aria-label="${LV[l].t}${open ? '' : ' (مقفلة)'}">
          <span class="ic" aria-hidden="true">${open ? LV[l].ic : '🔒'}</span>${LV[l].t}<span class="s" aria-label="${s} نجوم">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</span><span class="sr-only">${n} أسئلة</span></button>`;
      }).join('');
      const les = '';   // 2026-12-07: the lessons live in the «الشرح» tab
      return `<div class="pdg-ch"><div class="pdg-ch-head"><span class="big" aria-hidden="true">${ic}</span><div><b>${ar}</b><span>${en}</span></div><span class="st">⭐ ${chStars(c, id)}/12</span></div>${les}<div class="pdg-lvls">${lv}</div></div>`;
    }).join('');
    const play = `<div class="pdg-actions" style="margin-top:0;margin-bottom:18px"><span class="grow" style="color:var(--pd-muted);font-size:14px">نجمة واحدة على الأقل تفتح المرحلة التالية في نفس الفصل.</span>
        <button type="button" class="pdg-btn" data-exam-course="${c}">📝 امتحان ${v.t}</button></div>
      <div class="pdg-chs">${chs}</div>`;
    paint(`${top(`${v.ic} ${v.t}`, 'home')}
    <div class="pdg-wrap">
      <div class="pdg-tabs" role="tablist" aria-label="أقسام المادة">
        <button type="button" role="tab" class="pdg-tab" id="pdgTabLearn" aria-selected="${ctab === 'learn'}" aria-controls="pdgPanel" data-ctab="learn">📖 الشرح</button>
        <button type="button" role="tab" class="pdg-tab" id="pdgTabPlay" aria-selected="${ctab === 'play'}" aria-controls="pdgPanel" data-ctab="play">🎮 المراحل</button></div>
      <section id="pdgPanel" role="tabpanel" aria-labelledby="${ctab === 'learn' ? 'pdgTabLearn' : 'pdgTabPlay'}">${ctab === 'learn' ? learnPanel(c) : play}</section>
    </div>`);
  }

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
    return b.l === 4 ? `زعيم ${info[2]}` : `حارس ${info[2]}`;
  }
  function renderBattle() {
    const b = battle, it = b.items[b.i], q = it.q, n = b.items.length;
    const info = b.practice ? ['', '', 'الأخطاء', '🔁'] : chInfo(b.c, b.ch);
    const hpPct = Math.round(((n - b.ok) / n) * 100);
    const hearts = b.practice ? '<span title="تدريب بلا قلوب">∞</span>' : Array.from({ length: b.maxHearts }, (_, i) => `<span class="${i < b.hearts ? '' : 'lost'}">❤️</span>`).join('');
    const keys = 'ABCDEFG';
    const opts = it.order.map((oi, k) => `<button type="button" class="pdg-opt" data-opt="${k}" ${k === 0 ? 'data-autofocus' : ''}><span class="k">${keys[k]}</span><span>${esc(q.o[oi])}</span></button>`).join('');
    const title = b.practice ? '🔁 راجع أخطاءك' : `${info[3]} ${info[2]} · ${LV[b.l].t}`;
    paint(`${top(title, b.practice ? 'home' : 'courseBack')}
    <div class="pdg-wrap">
      <section class="pdg-arena${b.l === 4 && !b.practice ? ' boss' : ''}" id="pdgArena">
        <div class="pdg-fighter"><span class="av" id="pdgMe" aria-hidden="true" data-fe-keep>🦆</span><span class="nm">د. البطة</span><div class="pdg-hearts" aria-label="القلوب المتبقية: ${b.practice ? 'غير محدودة' : b.hearts}">${hearts}</div></div>
        <span class="pdg-vs" aria-hidden="true">VS</span>
        <div class="pdg-fighter"><span class="av" id="pdgBoss" aria-hidden="true">${b.l === 4 && !b.practice ? '👑' : ''}${info[3]}</span><span class="nm">${bossName(b)}</span>
          <div class="pdg-hp" role="progressbar" aria-label="صحة الزعيم" aria-valuenow="${hpPct}" aria-valuemin="0" aria-valuemax="100"><i id="pdgHp" style="width:${hpPct}%"></i></div></div>
        <div class="pdg-flash" id="pdgFlash"></div>
      </section>
      <div class="pdg-status"><span class="pdg-chip">سؤال ${b.i + 1}/${n}</span><span class="pdg-chip pdg-combo" id="pdgCombo">🔥 سلسلة ${b.combo}</span><span class="grow"></span><span class="pdg-chip">✨ +${b.xp}</span></div>
      <div class="pdg-prog"><i style="width:${(b.i / n) * 100}%"></i></div>
      <article class="pdg-q" aria-live="polite">
        <div class="tags">${q.s === 'exam' ? '<span class="tag ex">من امتحان سابق</span>' : '<span class="tag">سؤال مولّد من الكتاب</span>'}${b.practice ? `<span class="tag">${COURSES[q.c].t} · ${chInfo(q.c, q.ch)[2]}</span>` : ''}</div>
        <h4 lang="en">${esc(q.q)}</h4>
        <div class="pdg-opts" lang="en">${opts}</div>
        <div id="pdgFb"></div>
      </article>
      <div class="pdg-actions">
        ${b.fifty && !q.tf && q.o.length > 2 && !q.fix ? '<button type="button" class="pdg-btn" data-act="fifty">✂️ 50:50 <small style="color:var(--pd-faint)">(مرة واحدة)</small></button>' : ''}
        <button type="button" class="pdg-btn pdg-tool${flags.includes(q.id) ? ' on' : ''}" data-act="flag" aria-pressed="${flags.includes(q.id)}">🚩 ${flags.includes(q.id) ? 'مُبلّغ عنه' : 'أبلغ عن السؤال'}</button>
        <span class="grow"></span>
        <button type="button" class="pdg-btn pri" data-act="next" id="pdgNext" disabled>${b.i + 1 === n ? 'النتيجة' : 'التالي'} ←</button>
      </div>
    </div>`);
    b.answered = false;
  }
  function floatText(target, text, color) {
    const arena = document.getElementById('pdgArena'); if (!arena || !target) return;
    const a = arena.getBoundingClientRect(), t = target.getBoundingClientRect();
    const d = document.createElement('span'); d.className = 'pdg-dmg'; d.textContent = text; d.style.color = color;
    d.style.left = `${t.left - a.left + t.width / 2 - 20}px`; d.style.top = `${t.top - a.top - 6}px`;
    arena.append(d); setTimeout(() => d.remove(), 1000);
  }
  function anim(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function answerBattle(k) {
    const b = battle; if (b.answered) return;
    b.answered = true;
    const it = b.items[b.i], q = it.q, right = k === it.answer;
    const btns = [...root.querySelectorAll('.pdg-opt')];
    btns.forEach((x, j) => { x.disabled = true; if (j === it.answer) x.classList.add('ok'); else if (j === k) x.classList.add('no'); });
    stats.ans++;
    const me = document.getElementById('pdgMe'), boss = document.getElementById('pdgBoss'), fl = document.getElementById('pdgFlash');
    if (right) {
      b.ok++; b.combo++; b.best = Math.max(b.best, b.combo); stats.ok++; stats.best = Math.max(stats.best, b.combo);
      const gain = Math.round((10 + 2 * (b.combo - 1)) * (b.l === 4 ? 1.5 : 1));
      b.xp += gain; stats.xp += gain;
      if (b.practice) wrong = wrong.filter((id) => id !== q.id);
      anim(me, 'lunge'); setTimeout(() => anim(boss, 'hit'), 180); anim(fl, 'green');
      floatText(boss, b.combo >= 3 ? `CRIT ×${b.combo}!` : `-${gain}`, b.combo >= 3 ? '#FDBA74' : '#A3E635');
      const hp = document.getElementById('pdgHp'); hp && (hp.style.width = `${Math.round(((b.items.length - b.ok) / b.items.length) * 100)}%`);
      beep('ok');
      if (b.combo === 10) ach('gcombo');
    } else {
      b.combo = 0; if (!b.practice) b.hearts--;
      if (!wrong.includes(q.id)) wrong.push(q.id);
      anim(me, 'hit'); anim(fl, 'red'); floatText(me, k === -1 ? 'وقت!' : '-❤️', '#FCA5A5');
      const hs = root.querySelectorAll('.pdg-hearts span'); hs[b.hearts] && hs[b.hearts].classList.add('lost');
      beep('bad');
    }
    b.log.push({ id: q.id, right, pick: k >= 0 ? q.o[it.order[k]] : null });
    const c = document.getElementById('pdgCombo'); if (c) { c.textContent = `🔥 سلسلة ${b.combo}`; anim(c, 'hot'); }
    save();
    document.getElementById('pdgFb').innerHTML = `<div class="pdg-fb ${right ? 'ok' : 'no'}"><b>${right ? pickPraise() : 'إجابة خاطئة'}</b>
      ${right ? '' : `<div class="ans">✓ ${esc(q.o[q.a])}</div>`}<p>${esc(q.e)}</p>${!right && lessonOf(q.c, q.ch) ? `<button type="button" class="pdg-xbtn" data-act="explain" data-q="${q.id}" aria-expanded="false"><span aria-hidden="true">📖</span>افهمها أكثر</button><div class="pdg-xbox"></div>` : ''}</div>`;
    const nx = document.getElementById('pdgNext'); nx.disabled = false;
    if (!b.practice && b.hearts <= 0) nx.innerHTML = 'النتيجة ←';
    nx.focus({ preventScroll: true });
    document.getElementById('pdgFb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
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
    const review = mistakes.map((x) => { const q = byId[x.id]; return `<div class="pdg-rv"><div class="q">${esc(q.q)}</div>${x.pick ? `<div class="y">✗ ${esc(x.pick)}</div>` : ''}<div class="c">✓ ${esc(q.o[q.a])}</div><p>${esc(q.e)}</p></div>`; }).join('');
    const nextOpen = !b.practice && win && b.l < 4;
    const title = b.practice ? '🔁 مراجعة الأخطاء' : `${chInfo(b.c, b.ch)[3]} ${chInfo(b.c, b.ch)[2]} · ${LV[b.l].t}`;
    paint(`${top(title, b.practice ? 'home' : 'courseBack')}
    <div class="pdg-wrap">
      <section class="pdg-result${win ? '' : ' lose'}">
        <div class="big" aria-hidden="true">${b.practice ? '📘' : win ? (b.l === 4 ? '🏆' : '🎉') : '💔'}</div>
        <h2>${b.practice ? 'انتهت جولة المراجعة' : win ? (b.l === 4 ? 'هزمت الزعيم!' : 'انتصار!') : 'خسرت القلوب… حاول مرة ثانية'}</h2>
        ${!b.practice ? `<div class="stars" aria-label="${stars} من 3 نجوم">${[1, 2, 3].map((s) => `<span class="${s <= stars ? '' : 'off'}">⭐</span>`).join('')}</div>` : ''}
        <div class="pdg-kpis"><div><b>${b.ok}/${b.log.length}</b><span>إجابات صحيحة</span></div><div><b>${Math.round((b.ok / Math.max(1, b.log.length)) * 100)}%</b><span>الدقة</span></div><div><b>${b.best}</b><span>أفضل سلسلة</span></div><div><b>+${b.xp}</b><span>XP</span></div></div>
        <div class="pdg-actions" style="justify-content:center">
          ${nextOpen ? `<button type="button" class="pdg-btn pri" data-play="${b.c}|${b.ch}|${b.l + 1}" data-autofocus>المرحلة التالية: ${LV[b.l + 1].t} ←</button>` : ''}
          ${b.practice ? (wrong.length ? '<button type="button" class="pdg-btn pri" data-go="mistakes" data-autofocus>جولة أخرى</button>' : '') : `<button type="button" class="pdg-btn${nextOpen ? '' : ' pri'}" data-play="${b.c}|${b.ch}|${b.l}" ${nextOpen ? '' : 'data-autofocus'}>🔄 أعد المحاولة</button>`}
          ${!b.practice && lessonOf(b.c, b.ch) ? `<button type="button" class="pdg-btn" data-lesson="${b.c}|${b.ch}">📖 راجع شرح الفصل</button>` : ''}
          <button type="button" class="pdg-btn" data-go="${b.practice ? 'home' : 'courseBack'}">${b.practice ? 'الرئيسية' : 'خريطة الفصول'}</button>
        </div>
        ${b.practice && !wrong.length ? '<p class="pdg-note">صححت كل أخطائك المحفوظة</p>' : ''}
      </section>
      ${review ? `<section class="pdg-sec"><h3>راجع ما أخطأت فيه</h3><div class="pdg-review">${review}</div></section>` : ''}
    </div>`);
  }

  /* ---------- mistakes mode ---------- */
  function startMistakes() {
    const ids = wrong.filter((id) => byId[id]);
    if (!ids.length) {
      paint(`${top('🔁 راجع أخطاءك', 'home')}<div class="pdg-wrap"><div class="pdg-empty"><div style="font-size:54px">🌱</div><p>لا توجد أخطاء محفوظة. كل سؤال تخطئ فيه يُحفظ هنا لتراجعه لاحقاً.</p><div class="pdg-actions" style="justify-content:center"><button type="button" class="pdg-btn pri" data-go="home" data-autofocus>ابدأ اللعب</button></div></div></div>`);
      return;
    }
    startBattle(null, null, 1, { practice: true, set: shuffle(ids).slice(0, 10).map((id) => byId[id]) });
  }

  /* ---------- exam mode ---------- */
  let examCfg = { c: 'p1', n: 20, timed: true, ch: 'all' };
  function renderExamSetup(c) {
    view = 'examSetup'; if (c) { examCfg.c = c; examCfg.ch = 'all'; }
    const seg = (name, items, val) => `<div class="pdg-seg" role="radiogroup">${items.map(([v, t]) => `<button type="button" role="radio" aria-checked="${String(v) === String(val)}" class="${String(v) === String(val) ? 'on' : ''}" data-cfg="${name}" data-val="${v}">${t}</button>`).join('')}</div>`;
    const chs = [['all', 'كل الفصول']].concat(CH[examCfg.c].map((x) => [x[0], x[2]]));
    paint(`${top('📝 وضع الامتحان', 'home')}
    <div class="pdg-wrap">
      <div class="pdg-form">
        <div><label>المادة</label>${seg('c', Object.entries(COURSES).map(([k, v]) => [k, v.t]), examCfg.c)}</div>
        <div><label>الفصل</label>${seg('ch', chs, examCfg.ch)}</div>
        <div><label>عدد الأسئلة</label>${seg('n', [[10, '10'], [20, '20'], [40, '40'], [60, '60']], examCfg.n)}</div>
        <div><label>المؤقت</label>${seg('timed', [['true', '60 ثانية لكل سؤال'], ['false', 'بدون وقت']], examCfg.timed)}</div>
        <div class="pdg-actions"><span class="grow" style="color:var(--pd-faint);font-size:13px">لا تظهر الإجابات أثناء الامتحان؛ تراجعها كلها في النهاية.</span><button type="button" class="pdg-btn pri" data-act="examStart" data-autofocus>ابدأ الامتحان ←</button></div>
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
    const opts = it.order.map((oi, k) => `<button type="button" class="pdg-opt" data-xopt="${k}" ${k === 0 ? 'data-autofocus' : ''}><span class="k">${keys[k]}</span><span>${esc(q.o[oi])}</span></button>`).join('');
    paint(`${top(`📝 امتحان ${COURSES[e.cfg.c].t}`, 'examQuit')}
    <div class="pdg-wrap">
      <div class="pdg-status"><span class="pdg-chip">سؤال ${e.i + 1}/${n}</span><span class="grow"></span>${e.cfg.timed ? '<span class="pdg-chip pdg-timer" id="pdgTimer">⏱ 60</span>' : ''}</div>
      <div class="pdg-prog"><i style="width:${(e.i / n) * 100}%"></i></div>
      <article class="pdg-q"><div class="tags"><span class="tag">${chInfo(q.c, q.ch)[2]}</span></div><h4 lang="en">${esc(q.q)}</h4><div class="pdg-opts" lang="en">${opts}</div></article>
      <div class="pdg-actions"><span class="grow"></span><button type="button" class="pdg-btn pri" id="pdgNext" data-act="examNext" disabled>${e.i + 1 === n ? 'سلّم الامتحان' : 'التالي'} ←</button></div>
    </div>`);
    e.pick = null;
    if (e.cfg.timed) {
      let left = 60; const tEl = document.getElementById('pdgTimer');
      timerId = setInterval(() => {
        left--; if (tEl) { tEl.textContent = `⏱ ${left}`; tEl.classList.toggle('low', left <= 10); }
        if (left <= 0) { stopTimer(); examNext(true); }
      }, 1000);
    }
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = 0; } }
  function examPick(k) {
    exam.pick = k;
    root.querySelectorAll('.pdg-opt').forEach((x, j) => x.classList.toggle('pick', j === k));
    document.getElementById('pdgNext').disabled = false;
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
    const review = e.picks.filter((p) => !p.right).map((p) => { const q = byId[p.id]; return `<div class="pdg-rv"><div class="q">${esc(q.q)}</div><div class="y">✗ ${p.pick ? esc(p.pick) : 'انتهى الوقت'}</div><div class="c">✓ ${esc(q.o[q.a])}</div><p>${esc(q.e)}</p></div>`; }).join('');
    // per-chapter breakdown
    const per = {};
    e.picks.forEach((p) => { const q = byId[p.id]; (per[q.ch] = per[q.ch] || [0, 0]); per[q.ch][1]++; if (p.right) per[q.ch][0]++; });
    const weak = Object.entries(per).filter(([, v]) => v[1] >= 2 && v[0] / v[1] < 0.6).map(([ch]) => chInfo(e.cfg.c, ch)[2]);
    paint(`${top(`📝 نتيجة امتحان ${COURSES[e.cfg.c].t}`, 'home')}
    <div class="pdg-wrap">
      <section class="pdg-result${pct >= 60 ? '' : ' lose'}"><div class="big" aria-hidden="true">${pct >= 60 ? '🎓' : '📚'}</div><h2>${pct}% · ${grade}</h2>
        <div class="pdg-kpis"><div><b>${ok}/${n}</b><span>صحيحة</span></div><div><b>${mins} د</b><span>الوقت</span></div><div><b>+${ok * 5}</b><span>XP</span></div></div>
        ${weak.length ? `<p class="pdg-note">ركّز مراجعتك على: ${weak.join('، ')}</p>` : ''}
        <div class="pdg-actions" style="justify-content:center"><button type="button" class="pdg-btn pri" data-act="examStart" data-autofocus>امتحان جديد</button><button type="button" class="pdg-btn" data-go="home">الرئيسية</button></div>
      </section>
      ${review ? `<section class="pdg-sec"><h3>الأسئلة الخاطئة (${n - ok})</h3><div class="pdg-review">${review}</div></section>` : ''}
    </div>`);
  }

  /* ---------- stats ---------- */
  function renderStats() {
    view = 'stats';
    const acc = stats.ans ? Math.round((stats.ok / stats.ans) * 100) : 0;
    const rows = Object.entries(COURSES).map(([c, v]) => {
      const max = CH[c].length * 12, s = courseStars(c);
      return `<div class="pdg-rv" style="direction:rtl;text-align:right"><b>${v.ic} ${v.t}</b> — ⭐ ${s}/${max}<div class="pdg-xpbar"><i style="width:${(s / max) * 100}%"></i></div></div>`;
    }).join('');
    const fl = flags.filter((id) => byId[id]).map((id) => byId[id]);
    paint(`${top('📊 إحصائياتي', 'home')}
    <div class="pdg-wrap">
      <div class="pdg-kpis" style="justify-content:flex-start"><div><b>${stats.xp}</b><span>XP</span></div><div><b>${stats.ans}</b><span>إجابة</span></div><div><b>${acc}%</b><span>الدقة</span></div><div><b>${stats.best}</b><span>أفضل سلسلة</span></div><div><b>${stats.wins}</b><span>انتصار</span></div><div><b>${wrong.length}</b><span>خطأ محفوظ</span></div></div>
      <section class="pdg-sec"><h3>التقدم في المواد</h3><div class="pdg-review">${rows}</div></section>
      <section class="pdg-sec"><h3>🚩 الأسئلة المبلّغ عنها (${fl.length})</h3>
        ${fl.length ? `<div class="pdg-review">${fl.map((q) => `<div class="pdg-rv"><div class="q">${esc(q.q)}</div><div class="c">✓ ${esc(q.o[q.a])}</div></div>`).join('')}</div>
        <div class="pdg-actions"><button type="button" class="pdg-btn pri" data-act="mailFlags">📩 أرسلها بالإيميل</button><button type="button" class="pdg-btn" data-act="copyFlags">📋 نسخ</button><button type="button" class="pdg-btn" data-act="clearFlags">مسح القائمة</button></div>
        <p class="pdg-note">بتوصل لفريق الموقع على PharmaDuck7@hotmail.com، وبنراجع السؤال ونصلحه.</p>` : '<p class="pdg-note">لم تبلّغ عن أي سؤال.</p>'}
      </section>
      <section class="pdg-sec"><div class="pdg-actions"><button type="button" class="pdg-btn" data-act="reset">↺ إعادة ضبط تقدم اللعبة</button></div></section>
    </div>`);
  }

  /* ---------- events ---------- */
  root.addEventListener('click', (ev) => {
    const t = ev.target.closest('button'); if (!t || t.disabled) return;
    if (t.dataset.course) return renderCourse(t.dataset.course);
    if (t.dataset.ctab) return renderCourse(cur.c || 'p1', t.dataset.ctab);
    if (t.dataset.play) { const [c, ch, l] = t.dataset.play.split('|'); cur.c = c; return startBattle(c, ch, +l); }
    if (t.dataset.sec) { const el = document.getElementById(`pdgSec${t.dataset.sec}`); el && el.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (t.dataset.lesson) { const [c, ch] = t.dataset.lesson.split('|'); return renderLesson(c, ch); }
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
      if (go === 'courseBack') return renderCourse(cur.c || 'p1', 'play');
      if (go === 'learnBack') return renderCourse(cur.c || 'p1', 'learn');
      if (go === 'examSetup') return renderExamSetup();
      if (go === 'examQuit') { if (confirmQuit()) renderHome(); return; }
      if (go === 'mistakes') return startMistakes();
      if (go === 'stats') return renderStats();
    }
    const act = t.dataset.act;
    if (act === 'close') return close();
    if (act === 'sound') { sound = !sound; S.set('pdg_sound', sound); t.textContent = sound ? '🔊' : '🔇'; t.setAttribute('aria-label', sound ? 'كتم الصوت' : 'تشغيل الصوت'); return; }
    if (act === 'explain') {
      const box = t.nextElementSibling, q = byId[t.dataset.q], open = t.getAttribute('aria-expanded') === 'true';
      if (!box || !q) return;
      if (open) { box.innerHTML = ''; t.setAttribute('aria-expanded', 'false'); return; }
      const x = explainFor(q); if (!x) return;
      const sec = x.L.sec[x.pick[0].k - 1];
      box.innerHTML = `<div class="pdg-xp" dir="rtl"><small>من شرح الفصل · القسم ${x.pick[0].k}: ${esc(sec.h)}</small><ul class="nb-xp" data-noi18n>${x.pick.map((p) => `<li>${p.html}</li>`).join('')}</ul>
        <details class="pdg-more"><summary>القسم كامل</summary>${NB.section(sec, { open: true })}</details></div>`;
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
      let body = 'Questions I think need checking (تحدي الفارما):\n\n', n = 0;
      for (const q of list) { const add = line(q, n) + '\n\n'; if (encodeURIComponent(body + add).length > 1700) break; body += add; n++; }
      if (n < list.length) {
        body += `(+${list.length - n} more, copied to the clipboard: paste them here)`;
        const all = list.map(line).join('\n\n');
        navigator.clipboard && navigator.clipboard.writeText(all).catch(() => {});
      }
      location.href = 'mailto:PharmaDuck7@hotmail.com?subject=' + encodeURIComponent(`بلاغ أسئلة تحدي الفارما (${list.length})`) + '&body=' + encodeURIComponent(body);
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
    if (view === 'home') return false;
    if (view === 'battle' && battle) { battle.practice ? renderHome() : renderCourse(cur.c); return true; }
    if (view === 'exam') { if (confirmQuit()) renderHome(); return true; }
    if (view === 'course' || view === 'examSetup' || view === 'stats') { renderHome(); return true; }
    if (view === 'lesson') { renderCourse(cur.c, 'learn'); return true; }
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
      else if (e.key === 'Enter' && battle.answered && (!e.target.closest('button') || e.target.closest('.pdg-opt'))) { e.preventDefault(); nextBattle(); }
    } else if (view === 'exam' && exam) {
      if (k >= 0 && root.querySelector(`[data-xopt="${k}"]`)) { e.preventDefault(); examPick(k); }
      else if (e.key === 'Enter' && exam.pick != null && (!e.target.closest('button') || e.target.closest('.pdg-opt'))) { e.preventDefault(); examNext(false); }
    }
  });

  /* ---------- open / close ---------- */
  let isOpen = false, closeT = 0;
  function open() {
    if (isOpen) return;
    isOpen = true; clearTimeout(closeT);
    lastFocus = document.activeElement;
    root.hidden = false; document.body.classList.add('pdg-lock'); window.pdPause = true;
    renderHome();
    requestAnimationFrame(() => root.classList.add('show'));
    setTimeout(() => { const f = root.querySelector('.pdg-card'); f && f.focus({ preventScroll: true }); }, 80);
    if (location.hash !== '#game') history.pushState(null, '', '#game');
  }
  function close() {
    if (!isOpen) return;
    isOpen = false; stopTimer(); root.classList.remove('show');
    closeT = setTimeout(() => { root.hidden = true; root.innerHTML = ''; }, 320);
    document.body.classList.remove('pdg-lock'); window.pdPause = false;
    if (location.hash === '#game') history.replaceState(null, '', location.pathname + location.search);
    lastFocus && lastFocus.focus && lastFocus.focus();
    try { window.pdGameOnClose && window.pdGameOnClose(); } catch (e) { /* host page hook */ }
  }
  window.pdGame = {
    open, close, exam: () => { open(); renderExamSetup(); },
    // deep links from /challenges: a course map, or straight into a level
    course: (c) => { open(); if (COURSES[c]) renderCourse(c); },
    play: (c, ch, l) => { open(); if (COURSES[c] && chInfo(c, ch)) { cur.c = c; startBattle(c, ch, +l || 1); } }
  };
  writeHub();
  addEventListener('hashchange', () => { if (location.hash === '#game') open(); else close(); });
  /* the phone's back button (2026-12-07): inside a chapter, a lesson or a game it goes one level up and the challenge stays
     open (the hash is put back); only at the top it closes, as before */
  addEventListener('popstate', () => {
    if (location.hash === '#game' || !isOpen) return;
    if (up()) history.pushState(null, '', '#game'); else close();
  });
  document.querySelectorAll('.game-open').forEach((b) => b.addEventListener('click', open));
  if (location.hash === '#game') setTimeout(open, 300);
})();

/* English interface: translates every Arabic UI string on the page (static, rendered later, and attributes).
   Subject and file names are content and stay as they are. The language is chosen in <head> from localStorage. */
(() => {
  const isEN = () => document.documentElement.lang === 'en';

  const D = {
    // brand, nav, menu
    'الملخصات الجامدة': 'El-Summaries Al-Jamda', 'الملخصات الجامدة - الرئيسية': 'El-Summaries Al-Jamda: home', 'القائمة الرئيسية': 'Main menu',
    'الرئيسية': 'Home', 'تصفح المواد': 'Browse subjects', 'ملفاتي': 'My files', 'لوحة التحكم': 'Dashboard', 'أن تكون صيدلياً': 'Being a Pharmacist',
    'تحدي الفارما': 'Pharma Challenge', 'تحدي الفارما ⚔️': 'Pharma Challenge ⚔️', '⚔️ تحدي الفارما': '⚔️ Pharma Challenge', 'جديد': 'New',
    'القائمة': 'Menu', 'فتح القائمة': 'Open menu', 'إغلاق القائمة': 'Close menu', 'الصفحات': 'Pages', 'ارجع للبطة': 'Back to the duck',
    'اللعبة الأصلية': 'The original game', 'إدارة الملفات': 'Manage files', 'ابدأ أول معركة': 'Start your first battle',
    'لا شيء محفوظ بعد': 'Nothing saved yet', 'ملف واحد محفوظ': '1 saved file', 'ملفان محفوظان': '2 saved files',
    'كتكوت': 'Chick', 'المؤقت': 'Timer', 'الإنجازات': 'Achievements', 'اللغة': 'Language', 'البطة': 'Duck', 'رجّع البطة': 'Bring the duck back',
    'أطلق كتكوت': 'Drop a chick', 'مؤقت المذاكرة': 'Study timer', 'إخفاء البطة': 'Hide the duck', 'البطة: اضغط عليها': 'The duck: tap it',
    'أهلاً يا دكتور': 'Hi, doctor', 'صباح الخير يا دكتور ☀️': 'Good morning, doctor ☀️', 'نهارك سعيد يا دكتور 🌤️': 'Good afternoon, doctor 🌤️',
    'مساء الخير يا دكتور 🌆': 'Good evening, doctor 🌆', 'سهران يا دكتور؟ 🌙': 'Up late, doctor? 🌙',
    'البطة جاهزة تذاكر معك': 'The duck is ready to study with you', 'وقت ممتاز لمراجعة سريعة': 'A great time for a quick review',
    'كمّل شوي وبعدين ارتاح': 'Keep going a bit, then rest', 'البطة نايمة… لا تطوّل السهرة 😴': "The duck's asleep… don't stay up too late 😴",
    // hero + search
    'ابحث عن أي ملخص تحتاجه': 'Find any summary you need', 'ابحث': 'Search', 'ابحث عن مادة أو ملف': 'Search for a subject or file',
    'ابحث عن مادة، ملخص، أو ملف...': 'Search for a subject, summary, or file...',
    'تصفح آلاف الملفات والملخصات الطبية المنظمة بعناية لتسهيل دراستك': 'Browse thousands of carefully organised pharmacy files and summaries to make studying easier',
    '، مرتبة حسب السنة والفصل': ', sorted by year and semester', 'نام يا دكتور 😴': 'Go to sleep, doctor 😴', '، الساعة صارت بعد نص الليل': ", it's past midnight",
    'أو تصفح حسب السنة': 'or browse by year', 'ملف عشوائي': 'Random file', 'نتائج البحث': 'Search results', 'المواد': 'Subjects',
    'الملفات': 'Files', 'الملفات (أول ٤٠ نتيجة)': 'Files (first 40 results)', 'ملف': 'files',
    // game banner
    'راجع فارما 1 و2 و3 واهزم زعماء الفصول، بأسئلة من كتبك وامتحاناتك السابقة.': 'Revise Pharma 1, 2 and 3 and beat the chapter bosses, with questions from your books and past exams.',
    '4 مراحل لكل فصل': '4 stages per chapter', 'ابدأ التحدي ←': 'Start the challenge →', 'وضع الامتحان': 'Exam mode',
    // journey + browse
    'السنوات': 'Years', 'مسار التصفح': 'Browsing path', 'مبروك يا دكتور 🎓': 'Congratulations, doctor 🎓', 'وصلت آخر الطريق': "You've reached the end of the road",
    'مبروك يا دكتور 🎓 وصلت آخر الطريق': "Congratulations, doctor 🎓 You've reached the end of the road",
    'الفصل الأول': 'Semester 1', 'الفصل الثاني': 'Semester 2', 'الفصل الثالث': 'Semester 3', 'الفصل الصيفي': 'Summer semester',
    'سنة اولى': 'Year 1', 'سنة ثانية': 'Year 2', 'سنة ثالثة': 'Year 3', 'سنة رابعة': 'Year 4', 'سنة خامسة': 'Year 5',
    'متطلبات': 'Requirements', 'تدريب سريري': 'Clinical training', 'المتفائلة': 'The optimistic', 'البائسة': 'The miserable',
    'اليائسة': 'The hopeless', 'الكئيبة': 'The gloomy', 'المكبوتة': 'The repressed', 'حزينة': 'Sad', 'د.صيدلي': 'Dr. Pharmacist',
    'مش قلتلك حزينة': "Told you it's sad", 'الكل': 'All', 'أقسام المادة': 'Subject sections', 'تحميل': 'Download', 'معاينة': 'Preview',
    'حفظ في ملفاتي': 'Save to my files', 'إزالة من ملفاتي': 'Remove from my files', '⭐ انحفظ في ملفاتي': '⭐ Saved to my files', 'أُزيل من ملفاتي': 'Removed from my files',
    'محفوظة على هذا الجهاز فقط': 'Saved on this device only', 'ما في ملفات محفوظة بعد': 'No saved files yet',
    'اضغط ⭐ جنب أي ملف وبتلاقيه هون قبل الامتحان.': "Tap ⭐ next to any file and you'll find it here before the exam.",
    'في الموقع الحقيقي تفتح المعاينة من Google Drive': 'On the live site the preview opens from Google Drive',
    'في الموقع الحقيقي يبدأ التحميل من Google Drive': 'On the live site the download starts from Google Drive',
    'عرض تقديمي': 'Presentation', 'مستند Word': 'Word document', 'تسجيل صوتي': 'Audio recording', 'صورة': 'Image',
    'محاضرات': 'Lectures', 'المحاضرات': 'Lectures', 'سلايدات': 'Slides', 'السلايدات': 'Slides', 'اختبارات': 'Exams', 'الحلول': 'Solutions',
    'تقارير': 'Reports', 'تسجيلات': 'Recordings', 'التسجيلات': 'Recordings', 'ملخصات': 'Summaries', 'ملخص': 'Summary', 'تلخيص': 'Summary',
    'كويز': 'Quiz', 'نصفي': 'Midterm', 'مراجع': 'References', 'واجبات': 'Assignments', 'واجب': 'Assignment', 'أسئلة': 'Questions',
    'بحث': 'Research', 'اسايمنت': 'Assignment', 'اسسايمنت': 'Assignment', 'اسايمنتات': 'Assignments', 'تقارير المعمل': 'Lab reports',
    'حلول المرجع': 'Textbook solutions', 'ملخص عملي': 'Practical summary', 'ملخص نظري': 'Theory summary', 'سلايدات مجمعة': 'Combined slides',
    'سلايدات قديم': 'Old slides', 'اختبارات الكتروني': 'Online exams', 'المعشبة': 'Herbarium', 'بربوزال': 'Proposal', 'ملفات مهمة للتدريب': 'Important files for training',
    // achievements
    'إنجاز جديد!': 'New achievement!', 'أول نجمة': 'First star', 'احفظ أول ملف في ملفاتي': 'Save your first file to My files',
    'دودة كتب': 'Bookworm', 'افتح 10 ملفات': 'Open 10 files', 'فجّار الكتاكيت': 'Chick popper', 'فجّر 5 كتاكيت': 'Pop 5 chicks',
    'مذاكر جامد': 'Serious studier', 'أكمل 3 جلسات بومودورو': 'Finish 3 Pomodoro sessions', 'صياد الأسرار': 'Secret hunter',
    'اكتشف سراً مخبأً في البحث': 'Find a secret hidden in the search', 'سهران': 'Night owl', 'افتح الموقع بعد منتصف الليل': 'Open the site after midnight',
    'حظك اليوم': 'Feeling lucky', 'جرّب الملف العشوائي 5 مرات': 'Try the random file 5 times', 'أول انتصار': 'First victory',
    'اربح أول معركة في «تحدي الفارما»': 'Win your first battle in Pharma Challenge', 'قاهر الزعماء': 'Boss slayer',
    'اهزم زعيم الحالات السريرية في أي فصل': 'Beat a clinical-cases boss in any chapter', 'سلسلة نارية': 'On fire',
    'جاوب 10 أسئلة صح متتالية': 'Answer 10 questions in a row correctly', 'ثلاث نجوم': 'Three stars',
    'احصل على 3 نجوم في 3 مراحل': 'Get 3 stars on 3 stages', 'جاهز للامتحان': 'Exam ready', 'أكمل امتحاناً تجريبياً': 'Finish a practice exam',
    // pomodoro
    'تركيز': 'Focus', 'استراحة': 'Break', 'ابدأ': 'Start', 'إيقاف مؤقت': 'Pause', 'كمّل': 'Resume', 'إعادة': 'Reset', 'تخطّي': 'Skip',
    'إغلاق': 'Close', 'إخفاء المؤقت': 'Hide the timer', 'استراحة… البطة نايمة 😴': "Break… the duck's asleep 😴",
    'البطة بتركض معك طول ما أنت بتذاكر': 'The duck runs with you while you study', 'البطة نايمة… قوم اشرب مي وتمشّى شوي': "The duck's asleep… get up, drink some water and walk a bit",
    'البطة نايمة، بس أنت كمّل مذاكرة 💪': "The duck's asleep, but you keep studying 💪", 'أحسنت! 🎉': 'Well done! 🎉',
    'أحسنت! 🎉 خذ ٥ دقائق استراحة، البطة نامت': 'Well done! 🎉 Take a 5-minute break, the duck fell asleep', 'خلصت الاستراحة 💪 يلا نرجع نذاكر': "Break's over 💪 back to studying",
    // duck, chicks, duas
    'كواك! 🦆': 'Quack! 🦆', 'مسكتها! 🍞': 'Got it! 🍞', 'كمان شوي وبتصير بطة كبيرة 🦆': "Almost a big duck now 🦆", 'البطة كبرت! 🎉': 'The duck grew up! 🎉',
    'خبّيت البطة، بترجعها من القائمة 🦆': 'Duck hidden. Bring it back from the menu 🦆', 'كفاية كتاكيت 😅 امسك واحد ثانية ونص': 'Enough chicks 😅 hold one for a second and a half',
    'كتكوت فاقس — اضغط عليه مطولاً ثانية ونصف': 'Hatching chick: press and hold for 1.5 seconds', 'بيييب!': 'Peep!',
    'اتركني 😤': 'Leave me alone 😤', 'لا تلمسني!': "Don't touch me!", 'إيييه!': 'Eeek!', 'مش وقتك': 'Not now', 'بعّد عني!': 'Get away!',
    'نزّلني!': 'Put me down!', 'آآآه!': 'Aaah!', 'بلاش!!': 'Nooo!!', 'مشان الله!': 'Please!', 'ويييي!': 'Wheee!', 'هوب!': 'Hop!', 'اووف!': 'Oof!',
    'دعاء قبل المذاكرة': 'A prayer before studying', 'دعاء آخر': 'Another prayer', 'آمين': 'Amen',
    'رواه الترمذي وابن ماجه': 'Narrated by al-Tirmidhi and Ibn Majah', 'رواه ابن حبان': 'Narrated by Ibn Hibban', 'رواه ابن ماجه': 'Narrated by Ibn Majah',
    'من حديث رواه البخاري': 'From a hadith narrated by al-Bukhari', 'رواه مسلم': 'Narrated by Muslim', 'رواه النسائي في الكبرى والحاكم': 'Narrated by al-Nasa’i (al-Kubra) and al-Hakim',
    '🐣 مطر كتاكيت لشعبة الأحزان 103': '🐣 A chick shower for Section 103',
    // footer
    'صنع بحب لطلاب الصيدلة - شعبة الأحزان 103 - جامعة فلسطين - غزة': 'Made with love for pharmacy students - Section 103 - University of Palestine - Gaza',
    'لطلب إضافة أو تعديل ملف تواصل معنا:': 'To add or fix a file, contact us:', '© 2026 الملخصات الجامدة': '© 2026 El-Summaries Al-Jamda',
    // ranks
    'طالب صيدلة': 'Pharmacy student', 'متدرب': 'Intern', 'صيدلي': 'Pharmacist', 'صيدلي سريري': 'Clinical pharmacist', 'بروفيسور': 'Professor', 'بروفيسور الصيدلة': 'Professor of pharmacy',
    // game: courses, levels, chapters
    'فارما 1': 'Pharma 1', 'فارما 2': 'Pharma 2', 'فارما 3': 'Pharma 3',
    'المبادئ العامة، الجهاز العصبي الذاتي، القلب والدم والمدرّات': 'General principles, autonomic nervous system, heart, blood and diuretics',
    'الجهاز العصبي المركزي، المسكنات، الجهاز الهضمي والتنفسي': 'Central nervous system, analgesics, GI and respiratory drugs',
    'المضادات الحيوية والفطرية والفيروسية، السرطان، الغدد الصماء': 'Antibiotics, antifungals and antivirals, cancer, endocrine',
    'التصنيف والاستخدامات': 'Classes & uses', 'الآلية والحركية': 'Mechanism & kinetics', 'الأعراض والتداخلات': 'Adverse effects & interactions', 'الزعيم: حالات سريرية': 'Boss: clinical cases',
    'المبادئ العامة': 'General principles', 'الأدوية الكولينية': 'Cholinergic drugs', 'الأدوية الأدرينالية': 'Adrenergic drugs', 'خافضات الضغط': 'Antihypertensives',
    'فشل القلب': 'Heart failure', 'الذبحة الصدرية': 'Antianginals', 'اضطراب النظم': 'Antiarrhythmics', 'خافضات الدهون': 'Lipid-lowering drugs', 'مضادات التخثر': 'Anticoagulants',
    'المدرّات': 'Diuretics', 'مضادات الذهان': 'Antipsychotics', 'مضادات الاكتئاب': 'Antidepressants', 'المهدئات والمنومات': 'Sedative-hypnotics', 'مضادات الصرع': 'Antiepileptics',
    'الأمراض التنكسية العصبية': 'Neurodegenerative diseases', 'أدوية التخدير': 'Anesthetics', 'الأفيونات': 'Opioids', 'مضادات الالتهاب والأوتاكويدات': 'Autacoids & NSAIDs',
    'أدوية الجهاز الهضمي': 'GI drugs', 'أدوية الجهاز التنفسي': 'Respiratory drugs', 'منبهات الجهاز العصبي': 'CNS stimulants', 'مثبطات الجدار الخلوي': 'Cell-wall inhibitors',
    'مثبطات تصنيع البروتين': 'Protein synthesis inhibitors', 'السلفا والكينولونات': 'Sulfonamides & quinolones', 'أدوية السل': 'TB drugs', 'مضادات الفطريات': 'Antifungals',
    'مضادات الفيروسات': 'Antivirals', 'أدوية السرطان': 'Anticancer drugs', 'الوطاء والغدة النخامية': 'Hypothalamus & pituitary', 'أدوية الغدة الدرقية': 'Thyroid drugs',
    'أدوية السكري': 'Antidiabetics', 'الكورتيكوستيرويدات': 'Corticosteroids', 'الأخطاء': 'Mistakes',
    // game screens
    'راجع الفارما… واهزم الزعماء 👑': 'Revise pharma… and beat the bosses 👑',
    'كل فصل حملة من 4 مراحل: التصنيف ← الآلية ← الأعراض الجانبية ← الزعيم (حالات سريرية). جاوب صح لتضرب الزعيم، والغلط يكلفك قلباً.': 'Each chapter is a 4-stage campaign: classes → mechanism → adverse effects → boss (clinical cases). Answer right to hit the boss; a wrong answer costs you a heart.',
    'اختر المادة': 'Choose a course', 'أوضاع أخرى': 'Other modes', 'أسئلة مختلطة بوقت، والنتيجة بالآخر': 'Mixed, timed questions, results at the end',
    'راجع أخطاءك': 'Review your mistakes', '🔁 راجع أخطاءك': '🔁 Review your mistakes', '🔁 مراجعة الأخطاء': '🔁 Mistake review', 'لا أخطاء محفوظة بعد': 'No saved mistakes yet',
    'إحصائياتي': 'My stats', '📊 إحصائياتي': '📊 My stats', '📝 وضع الامتحان': '📝 Exam mode', 'وصلت لأعلى رتبة!': "You've reached the top rank!",
    'نجمة واحدة على الأقل تفتح المرحلة التالية في نفس الفصل.': 'At least one star unlocks the next stage in the same chapter.',
    'رجوع': 'Back', 'إغلاق اللعبة': 'Close the game', 'رتبتك': 'Your rank', 'نقاط الخبرة': 'Experience points', 'كتم الصوت': 'Mute', 'تشغيل الصوت': 'Unmute',
    'د. البطة': 'Dr. Duck', 'وحش الأخطاء': 'Mistake monster', 'صحة الزعيم': 'Boss health', 'غير محدودة': 'unlimited', 'تدريب بلا قلوب': 'Practice without hearts',
    'من امتحان سابق': 'From a past exam', 'سؤال مولّد من الكتاب': 'Written from the book', '(مرة واحدة)': '(once)', 'أبلغ عن السؤال': 'Report question', 'مُبلّغ عنه': 'Reported',
    '🚩 أبلغ عن السؤال': '🚩 Report question', '🚩 مُبلّغ عنه': '🚩 Reported', 'التالي': 'Next', 'النتيجة': 'Results', 'إجابة خاطئة': 'Wrong answer',
    'صح! ضربة موفقة 💥': 'Correct! Nice hit 💥', 'ممتاز يا دكتور 👏': 'Excellent, doctor 👏', 'ممتاز يا دكتورة 👏': 'Excellent, doctor 👏', 'إجابة جامدة ✔️': 'Solid answer ✔️', 'تمام! الزعيم يترنح 😵': 'Yes! The boss is reeling 😵', 'صح 100% 🎯': '100% correct 🎯',
    'وقت!': 'Time!', 'انتهت جولة المراجعة': 'Review round finished', 'هزمت الزعيم!': 'You beat the boss!', 'انتصار!': 'Victory!', 'خسرت القلوب… حاول مرة ثانية': 'Out of hearts… try again',
    'إجابات صحيحة': 'Correct answers', 'الدقة': 'Accuracy', 'أفضل سلسلة': 'Best streak', '🔄 أعد المحاولة': '🔄 Try again', 'خريطة الفصول': 'Chapter map', 'جولة أخرى': 'Another round',
    'صححت كل أخطائك المحفوظة 👏': "You've fixed all your saved mistakes 👏", 'راجع ما أخطأت فيه': 'Review what you got wrong', 'ابدأ اللعب': 'Start playing',
    'لا توجد أخطاء محفوظة. كل سؤال تخطئ فيه يُحفظ هنا لتراجعه لاحقاً.': "No saved mistakes. Every question you get wrong is saved here so you can review it later.",
    'المادة': 'Course', 'الفصل': 'Chapter', 'كل الفصول': 'All chapters', 'عدد الأسئلة': 'Number of questions', 'المؤقت ': 'Timer', '60 ثانية لكل سؤال': '60 seconds per question',
    'بدون وقت': 'No timer', 'لا تظهر الإجابات أثناء الامتحان؛ تراجعها كلها في النهاية.': "Answers aren't shown during the exam; you review them all at the end.",
    'ابدأ الامتحان ←': 'Start the exam →', 'سلّم الامتحان': 'Submit the exam', 'الخروج سيلغي هذا الامتحان. متأكد؟': 'Leaving will cancel this exam. Are you sure?',
    'امتياز 🏆': 'Excellent 🏆', 'جيد جداً 🌟': 'Very good 🌟', 'جيد 👍': 'Good 👍', 'مقبول': 'Pass', 'يحتاج مراجعة 📚': 'Needs review 📚', 'صحيحة': 'Correct', 'الوقت': 'Time',
    'امتحان جديد': 'New exam', 'انتهى الوقت': "Time's up", 'التقدم في المواد': 'Course progress', 'خطأ محفوظ': 'Saved mistakes', 'انتصار': 'Victories',
    '📩 أرسلها بالإيميل': '📩 Send by email', '📋 نسخ': '📋 Copy', 'مسح القائمة': 'Clear the list', 'لم تبلّغ عن أي سؤال.': "You haven't reported any questions.",
    '↺ إعادة ضبط تقدم اللعبة': '↺ Reset game progress', 'سيتم حذف النجوم والنقاط والأخطاء المحفوظة. متأكد؟': 'Your stars, points and saved mistakes will be deleted. Are you sure?',
    'نُسخت الأسئلة ✔': 'Questions copied ✔', 'تعذّر النسخ': "Couldn't copy", 'أُلغي البلاغ': 'Report cancelled', 'سجّلنا السؤال؛ ابعته لنا من «إحصائياتي» 📩': 'Question saved. Send it to us from "My stats" 📩',
    'بتوصل لفريق الموقع على PharmaDuck7@hotmail.com، وبنراجع السؤال ونصلحه.': "It goes to the site team at PharmaDuck7@hotmail.com, and we'll check and fix the question.",
    'إجابة': 'answers',
    // chapter lessons (the lesson text itself stays Arabic for now)
    'شرح الفصل': 'Chapter lesson', '· دقيقتين': '· 2 min', 'افهمها أكثر': 'Understand it better', '📖 راجع شرح الفصل': '📖 Review the chapter lesson',
    '💡 حيلة حفظ': '💡 Memory trick', 'من شرح الفصل': 'From the chapter lesson', 'الدواء': 'Drug', 'النوع': 'Type', 'أهم معلومة': 'Key point', 'المصطلح / الدواء': 'Term / drug', 'شو هو': 'What it is', 'مثال أو معلومة': 'Example'
  };
  // (2026-12-01) texts lost their trailing emoji (line icons instead): the same entries without the emoji
  try {
    const EMO = new RegExp('\\s*(?:\\p{Extended_Pictographic}\\uFE0F?(?:\\u200D\\p{Extended_Pictographic}\\uFE0F?)*)', 'gu');
    Object.keys(D).forEach((k) => { const k2 = k.replace(EMO, '').trim(); if (k2 && k2 !== k && D[k2] == null) D[k2] = String(D[k]).replace(EMO, '').trim(); });
  } catch (e) { /* old browser without \p{…}: the emoji keys still work */ }
  const UNITS = {   // number + unit -> English plural
    'ملف': ['file', 'files'], 'ملفات': ['file', 'files'], 'ملفاً': ['file', 'files'], 'مادة': ['subject', 'subjects'], 'مواد': ['subject', 'subjects'],
    'سؤال': ['question', 'questions'], 'أسئلة': ['question', 'questions'], 'سؤالاً': ['question', 'questions'], 'قسم': ['section', 'sections'], 'أقسام': ['section', 'sections'],
    'إجابة': ['answer', 'answers'], 'نجوم': ['star', 'stars'], 'د': ['min', 'min'], 'ملفات محفوظة': ['saved file', 'saved files'], 'ملفاً محفوظاً': ['saved file', 'saved files']
  };
  const DUALS = { 'ملف واحد': '1 file', 'ملفان': '2 files', 'مادة واحدة': '1 subject', 'مادتان': '2 subjects', 'فصل واحد': '1 semester', 'فصلان': '2 semesters', 'قسم واحد': '1 section', 'قسمان': '2 sections' };
  const ORD = { 'اولى': 1, 'أولى': 1, 'ثانية': 2, 'ثالثة': 3, 'رابعة': 4, 'خامسة': 5, 'اول': 1, 'أول': 1, 'ثاني': 2, 'ثالث': 3 };
  const inGame = (el) => !!(el && el.closest && el.closest('#pdgame, .gpromo'));
  const P = [   // patterns on the Arabic core of a string; $ groups are translated recursively
    [/^ملف في ([\d,]+) مادة$/, (m) => `files in ${m[1]} subjects`],
    [/^سنة (\S+) فصل (\S+)$/, (m) => `Year ${ORD[m[1]] || m[1]} · Semester ${ORD[m[2]] || m[2]}`],
    [/^صدفة جامدة:\s*(.*)$/s, (m) => `Lucky pick: ${m[1]}`],
    [/^جرّب:\s*(.*)$/s, (m) => `Try: ${m[1]}`],
    [/^صفحة «(.*)» موجودة في موقعك الحالي، وتُضاف لاحقاً بنفس التصميم$/, (m) => `The "${tr(m[1])}" page exists on your current site and will be added later in this design`],
    [/^لا توجد نتائج لـ «(.*)»\. جرّب كلمة أقصر أو اسم المادة\.$/, (m) => `No results for "${m[1]}". Try a shorter word or the subject name.`],
    [/^كل فصول (.*) ←$/, (m) => `All semesters of ${tr(m[1])} →`],
    [/^مواد (.*)$/, (m) => `${tr(m[1])} subjects`],
    [/^(.*): ([\d,]+) (مادة|مواد|مادتان)$/, (m) => `${tr(m[1])}: ${m[2]} subjects`],
    [/^جلسات اليوم: (.*)$/, (m) => `Today's sessions: ${m[1]}`],
    [/^الإنجازات · (.*)$/, (m) => `Achievements · ${m[1]}`],
    [/^زعيم (.*)$/, (m) => `${tr(m[1])} boss`],
    [/^حارس (.*)$/, (m) => `${tr(m[1])} guardian`],
    [/^امتحان (.*)$/, (m) => `${tr(m[1])} exam`],
    [/^نتيجة امتحان (.*)$/, (m) => `${tr(m[1])} exam results`],
    [/^المرحلة التالية: (.*) ←$/, (m) => `Next stage: ${tr(m[1])} →`],
    [/^(.*) \(مقفلة\)$/, (m) => `${tr(m[1])} (locked)`],
    [/^ابدأ: (.*) ←$/, (m) => `Start: ${tr(m[1])} →`],
    [/^من شرح الفصل · (.*)$/, (m) => `From the chapter lesson · ${tr(m[1])}`],
    [/^📖 (.*)$/, (m) => { const r = tr(m[1]); return r === m[1] ? m[0] : `📖 ${r}`; }],
    [/^سؤال (.*)$/, (m) => `Question ${m[1]}`],
    [/^سلسلة (.*)$/, (m) => `Streak ${m[1]}`],
    [/^دقة (.*)$/, (m) => `accuracy ${m[1]}`],
    [/^أفضل سلسلة (.*)$/, (m) => `best streak ${m[1]}`],
    [/^للرتبة التالية: (.*)$/, (m) => `to the next rank: ${tr(m[1])}`],
    [/^([\d,]+ )?سؤال بانتظارك$/, (m) => `${m[1] || ''}questions waiting for you`],
    [/^ركّز مراجعتك على: (.*)$/, (m) => `Focus your review on: ${m[1].split('، ').map(tr).join(', ')}`],
    [/^الأسئلة الخاطئة \((.*)\)$/, (m) => `Wrong answers (${m[1]})`],
    [/^الأسئلة المبلّغ عنها \((.*)\)$/, (m) => `Reported questions (${m[1]})`],
    [/^القلوب المتبقية: (.*)$/, (m) => `Hearts left: ${tr(m[1])}`],
    [/^من 3 نجوم$/, () => 'of 3 stars'],
    [/^بنك الأسئلة \((.*) سؤالاً\) مبني/, (m) => `The question bank (${m[1]} questions) is built from the Pharma 1, 2 and 3 books and their past exams. Exam answers weren't copied as they were; every answer was checked again, and anything unclear was left out. Questions are in English, as in the exam. If you doubt a question, tap 🚩 to report it.`]
  ];
  const AR = /[؀-ۿ]/;
  function tr(s, el) {
    if (!s || !AR.test(s)) return s;
    if (D[s] != null) return D[s];
    const t = s.trim();
    if (t !== s) { const r = tr(t, el); return r === t ? s : s.replace(t, r); }
    if (t.includes(' · ')) { const parts = t.split(' · '); const out = parts.map((p) => tr(p, el)); if (out.some((o, i) => o !== parts[i])) return out.join(' · '); }
    if (DUALS[t]) return DUALS[t];
    for (const [re, fn] of P) { const m = t.match(re); if (m) return fn(m); }
    // number + unit
    let m = t.match(/^([\d,]+)\s+(.+)$/);
    if (m) {
      const n = +m[1].replace(/,/g, ''), unit = m[2];
      if (/^(فصل|فصول|فصلاً)$/.test(unit)) return `${m[1]} ${inGame(el) ? (n === 1 ? 'chapter' : 'chapters') : (n === 1 ? 'semester' : 'semesters')}`;
      if (UNITS[unit]) return `${m[1]} ${n === 1 ? UNITS[unit][0] : UNITS[unit][1]}`;
    }
    // strip leading / trailing non-Arabic (emoji, numbers, symbols) and translate the core
    m = t.match(/^([^؀-ۿ]*?)([؀-ۿ][\s\S]*[؀-ۿ«»؟!.،)]|[؀-ۿ])([^؀-ۿ]*)$/);
    if (m && m[1] && m[3] && !/^\s*[\d,]+\s*$/.test(m[1])) { const r = tr(m[2] + m[3], el); if (r !== m[2] + m[3]) return (m[1] + r).replace(/←/g, '→'); }
    if (m && (m[1] || m[3])) {
      const core = tr(m[2], el);
      if (core !== m[2]) return (m[1] + core + m[3]).replace(/←/g, '→');
      const lead = m[1].match(/^\s*([\d,]+)\s*$/);
      if (lead) { const r = tr(m[1].trim() + ' ' + m[2], el); if (r !== m[1].trim() + ' ' + m[2]) return r + m[3]; }
    }
    if (/^[^:]+: [^:]+$/.test(t) && !P.some(([re]) => re.test(t))) { const [a, b2] = t.split(': '); const ra = tr(a, el), rb = tr(b2, el); if (ra !== a || rb !== b2) return `${ra}: ${rb}`; }
    return s;
  }
  window.pdTr = tr;
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/;
  const ATTRS = ['placeholder', 'aria-label', 'title', 'data-tip', 'data-soon'];
  const mine = new WeakMap();
  function doText(t) {
    if (mine.get(t) === t.nodeValue) return;
    if (t.parentElement && t.parentElement.closest('[data-noi18n]')) return;
    const v = t.nodeValue; if (!AR.test(v)) return;
    const r = tr(v, t.parentElement);
    if (r !== v) { let out = r.replace(/←/g, '→'); if (t.parentElement && t.parentElement.classList.contains('brand-name')) out = out.replace(/-/g, '\u2011'); t.nodeValue = out; }   // keep 'El-Summaries' / 'Al-Jamda' whole when the name wraps
    mine.set(t, t.nodeValue);
  }
  function doAttrs(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v && AR.test(v)) { const r = tr(v, el); if (r !== v && a !== 'data-soon') el.setAttribute(a, r.replace(/←/g, '→')); }
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { if (root.parentNode && !SKIP.test(root.parentNode.nodeName)) doText(root); return; }
    if (root.nodeType !== 1 || SKIP.test(root.nodeName)) return;
    doAttrs(root);
    root.querySelectorAll('[placeholder],[aria-label],[title],[data-tip]').forEach(doAttrs);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => SKIP.test(n.parentNode.nodeName) ? 2 : 1 });
    const list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(doText);
  }
  const root = () => document.getElementById('pdgame');
  let mo = null;
  function sync() {
    const r = root(); if (!r) return;
    if (isEN()) {
      walk(r);
      if (!mo) { mo = new MutationObserver((muts) => { if (!isEN()) return; for (const mu of muts) { if (mu.type === 'characterData') doText(mu.target); else if (mu.type === 'attributes') doAttrs(mu.target); else mu.addedNodes.forEach(walk); } });
        mo.observe(r, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title', 'data-tip'] }); }
    } else if (mo) { mo.disconnect(); mo = null; }
  }
  sync();
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  // native confirm() texts used by the game
  const nativeConfirm = window.confirm.bind(window);
  window.confirm = (msg) => nativeConfirm(isEN() ? tr(String(msg)) : msg);
})();
