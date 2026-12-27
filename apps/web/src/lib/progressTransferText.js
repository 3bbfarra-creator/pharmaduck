/* Words and look of the «نقل تقدمي» window (2026-11-20), used by components/ProgressTransfer.jsx. */

export const TX = {
  ar: {
    title: 'نقل تقدمي', sub: 'انقل تقدم الألعاب بين المتصفح والتطبيق', tabOut: 'من هالجهاز', tabIn: 'لهالجهاز',
    make: '🔢 طلّع كود', making: 'لحظة…', left: (m) => `بيخلص بعد ${m} · بيشتغل مرة وحدة`,
    outHelp: 'افتح التطبيق (أو المتصفح التاني) ← «المزيد» ← «نقل تقدمي» ← «لهالجهاز»، واكتب الكود.',
    copy: 'انسخ', copied: '✓ انسخ', share: 'شارك', noNet: 'ما في نت هلأ. استعمل الكود الطويل تحت، بيشتغل بدون نت.', big: 'تقدمك أكبر من اللي بيحمله الكود. احكيلنا وبنصلحها.',
    long: 'الكود الطويل (بدون نت)', longHelp: 'انسخه كامل والصقه بالجهاز التاني.',
    inHelp: 'اكتب الكود (6 حروف)، أو الصق الكود الطويل:', placeholder: 'K7M2QX', paste: 'الصق',
    check: 'شوف شو فيه', bad: 'الكود مش صحيح أو ناقص. تأكد منه وجرّب مرة تانية.', gone: 'الكود خلص أو انستعمل قبل. طلّع كود جديد من الجهاز التاني.',
    net: 'ما في نت. الكود القصير بده نت، أو استعمل الكود الطويل.',
    full: 'ما في مكان كفاية على هالجهاز. ما تغيّر إشي، تقدمك القديم زي ما هو.',
    found: 'بالكود:', apply: 'انقل التقدم لهون', warn: 'تقدم الألعاب الحالي على هالجهاز رح يتبدل بالتقدم اللي بالكود.',
    done: '✓ انتقل التقدم! بنفتح الموقع من جديد…', undo: 'رجّع التقدم القديم لهالجهاز', undone: '✓ رجع التقدم القديم',
    nothing: 'ما في تقدم محفوظ على هالجهاز لسا.', close: 'إغلاق', keys: (n) => `${n} إشي محفوظ`,
    g: { pdg: (x) => `💊 تحدي الفارما · ${x} XP`, mega: (s, c) => `🦆 Mega Duck · ${s} مراحل · 🪙 ${c}`, fun: (c, t) => `🧪 أن تكون صيدلياً · ${c} ضربة · ${t} نص`,
      rush: (d, w) => `🏪 الصيدلية مزحومة · يوم ${d} · ${w} ₪`, dod: (p) => `🔤 ${window.pdDailyOn?.() ? 'خمّن الدواء' : 'دواء اليوم'} · لعبت ${p} مرة`, ddi: (b) => `⚡ تداخل ولا آمن؟ · أعلى نتيجة ${b}` },
  },
  en: {
    title: 'Move my progress', sub: 'Move game progress between the browser and the app', tabOut: 'From this device', tabIn: 'To this device',
    make: '🔢 Get a code', making: 'One moment…', left: (m) => `Ends in ${m} · works once`,
    outHelp: 'Open the app (or the other browser) → More → Move my progress → To this device, and type the code.',
    copy: 'Copy', copied: '✓ Copied', share: 'Share', noNet: 'No internet right now. Use the long code below, it works offline.', big: 'Your progress is bigger than a code can carry. Tell us and we will fix it.',
    long: 'Long code (offline)', longHelp: 'Copy all of it and paste it on the other device.',
    inHelp: 'Type the code (6 letters), or paste the long code:', placeholder: 'K7M2QX', paste: 'Paste',
    check: 'See what is inside', bad: 'This code is wrong or cut. Check it and try again.', gone: 'This code ended or was used. Get a new one on the other device.',
    net: 'No internet. The short code needs internet, or use the long code.',
    full: 'Not enough space on this device. Nothing changed, your old progress is still here.',
    found: 'In the code:', apply: 'Move the progress here', warn: 'The game progress on this device will be replaced by the one in the code.',
    done: '✓ Progress moved! Reloading…', undo: 'Bring back the old progress of this device', undone: '✓ Old progress is back',
    nothing: 'No saved progress on this device yet.', close: 'Close', keys: (n) => `${n} saved items`,
    g: { pdg: (x) => `💊 Pharma Challenge · ${x} XP`, mega: (s, c) => `🦆 Mega Duck · ${s} stages · 🪙 ${c}`, fun: (c, t) => `🧪 Being a Pharmacist · ${c} hits · ${t} texts`,
      rush: (d, w) => `🏪 Busy pharmacy · day ${d} · ${w} ₪`, dod: (p) => `🔤 ${window.pdDailyOn?.() ? 'Guess the drug' : 'Drug of the day'} · played ${p}`, ddi: (b) => `⚡ Interaction or safe? · best ${b}` },
  },
};

export const CSS = `
.pt-sheet{height:auto!important;max-height:92dvh;overflow:auto;gap:12px;display:flex;flex-direction:column}
.pd-sheet.pt-sheet{background:#0c1912!important;background-color:#0c1912!important}
html.pd-light .pd-sheet.pt-sheet{background:#fff!important;background-color:#fff!important}
.pt-tabs{display:flex;gap:6px;padding:4px;border-radius:999px;background:rgba(255,255,255,.06)}
.pt-tabs button{flex:1;height:40px;border-radius:999px;font-weight:700;font-size:14px;color:inherit;opacity:.7}
.pt-tabs button.on{opacity:1;background:linear-gradient(135deg,#34d399,#a3e635);color:#06110C}
.pt-help{margin:0;font-size:13.5px;line-height:1.7;opacity:.85}
.pt-code{width:100%;min-height:84px;box-sizing:border-box;padding:12px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.25);color:inherit;font:12px/1.5 ui-monospace,monospace;direction:ltr;text-align:left;resize:vertical;word-break:break-all}
.pt-code.short{min-height:0;height:64px;resize:none;text-align:center;font:700 30px/40px ui-monospace,monospace;letter-spacing:.3em;text-transform:uppercase}
.pt-big{direction:ltr;text-align:center;font:800 40px/1 ui-monospace,monospace;letter-spacing:.22em;padding:18px 8px;border-radius:18px;background:rgba(52,211,153,.1);border:1.5px dashed rgba(52,211,153,.5);user-select:all}
.pt-row{display:flex;gap:8px;flex-wrap:wrap}
.pd .pt-go{flex:1;min-width:140px;height:46px;border-radius:999px;font-weight:700;font-size:14.5px;background:linear-gradient(135deg,#34d399,#a3e635);color:#06110C}
.pd .pt-gh{height:46px;padding:0 16px;border-radius:999px;font-weight:600;font-size:14px;border:1px solid rgba(255,255,255,.16);color:inherit}
.pt-list{margin:0;padding:12px 14px;border-radius:14px;background:rgba(52,211,153,.08);border:1px solid rgba(52,211,153,.25);list-style:none;display:flex;flex-direction:column;gap:4px;font-size:14px}
.pt-long summary{cursor:pointer;font-size:13.5px;font-weight:600;opacity:.8}.pt-long[open]{display:flex;flex-direction:column;gap:8px}
.pt-msg{margin:0;font-size:13.5px;font-weight:600}.pt-bad{color:#fb7185}.pt-ok{color:#34d399}
html.pd-light .pt-tabs{background:rgba(11,42,28,.06)}html.pd-light .pt-code{background:#f6faf8;border-color:rgba(11,42,28,.14)}
html.pd-light .pd .pt-gh{border-color:rgba(11,42,28,.16)}html.pd-light .pt-big{background:#ecfdf5;border-color:#34d399;color:#065f46}
html.pd-light .pt-ok{color:#0f8a5f}html.pd-light .pt-bad{color:#be123c}`;
