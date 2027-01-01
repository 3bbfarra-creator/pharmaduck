/* Words and look of the «حسابي» window (2026-11-29), used by components/AccountPanel.jsx.
   The window reuses the «نقل تقدمي» styles (pt-*, src/lib/progressTransferText.js) and adds a few (ac-*). */
import { TX as PT } from '@/lib/progressTransferText';

export const TX = {
  ar: {
    title: 'حسابي', sub: 'تقدمك محفوظ على كل أجهزتك', close: 'إغلاق',
    tabIn: 'دخول', tabNew: 'حساب جديد', makeIt: 'اعمل حساب بهالاسم ←', itsMine: 'إذا هاد حسابك، ادخل عليه ←',
    name: 'اسم المستخدم', nameOrEmail: 'اسم المستخدم أو الإيميل', password: 'كلمة السر', newPassword: 'كلمة السر الجديدة', oldPassword: 'كلمة السر الحالية',
    email: 'الإيميل (اختياري)', emailWhy: 'بس عشان لو نسيت كلمة السر نبعتلك كود. ما بنبعت إشي ثاني.',
    nameHint: 'حرفين أو أكثر، عربي أو إنجليزي أو أرقام', passHint: '6 حروف أو أكثر', show: 'إظهار', hide: 'إخفاء',
    login: 'ادخل', signup: 'سوّي الحساب', wait: 'لحظة…', forgot: 'نسيت كلمة السر؟',
    syncNote: 'تقدم الألعاب على هالجهاز بينحفظ على حسابك، وبتلاقيه على أي جهاز بتدخل منه.',
    // forgot
    fTitle: 'رجّع حسابك', fEmail: 'عندي إيميل بالحساب', fRec: 'عندي رمز استرجاع', fSend: 'ابعتلي كود',
    fSent: 'إذا الحساب فيه إيميل مؤكّد، وصلك كود عليه هلأ (شوف السبام كمان). بيخلص بعد 15 دقيقة.',
    code: 'الكود (6 أرقام)', recovery: 'رمز الاسترجاع', fDo: 'غيّر كلمة السر وادخل', back: 'رجوع',
    // after sign-up
    recTitle: 'احفظ رمز الاسترجاع', recHelp: 'إذا نسيت كلمة السر، هاد الرمز هو الطريقة الوحيدة ترجع فيها حسابك. صوّره أو انسخه وخبيه بمكان آمن. ما رح نقدر نعرضه مرة ثانية.',
    recDone: 'حفظته ✓', copy: 'انسخ', copied: '✓ انسخ',
    confirmTitle: 'أكّد إيميلك', confirmHelp: (e) => `بعتنالك كود على ${e}. اكتبه هون (شوف السبام إذا ما لقيته).`, confirm: 'أكّد', later: 'بعدين', resend: 'ابعت الكود مرة ثانية',
    // signed in
    avatar: 'صورتك', avatarHint: 'اختار صورة بتظهر جنب اسمك بلوحة المتصدرين:', avatarNone: 'بدون', upload: '📷 صورة من جهازك', cropTitle: 'عدّل الصورة', cropHelp: 'اسحب الصورة وكبّرها لحد ما يبين اللي بدك إياه جوا الدائرة.', cropZoom: 'تكبير', cropSave: 'احفظ الصورة', cropCancel: 'إلغاء', uploadNote: 'بتظهر لكل الناس بلوحة المتصدرين، فاختار صورة لائقة.',
    hello: (n) => `أهلاً ${n}`, synced: 'تقدمك محفوظ على الحساب ✓', syncing: 'عم نحفظ…', offline: 'ما في نت، رح نحفظ لما يرجع', savedNow: 'هلأ',
    onDevice: 'المحفوظ من هالجهاز:', nothing: 'لسا ما في تقدم بالألعاب.',
    emailNone: 'ما في إيميل بالحساب. ضيف واحد عشان لو نسيت كلمة السر:', emailAdd: 'ضيف الإيميل', emailOk: (e) => `✓ ${e}`, emailWait: (e) => `${e} · لسا مش مؤكّد`,
    newRec: 'رمز استرجاع جديد', newRecWarn: 'الرمز القديم رح يوقف يشتغل.',
    changeName: 'غيّر اسم المستخدم', newName: 'الاسم الجديد', nameNote: 'هاد الاسم اللي بتدخل فيه كمان، وبيبيّن بلوحة المتصدرين وبقائمة الأعضاء.', renamed: (n) => `✓ صار اسمك ${n}. من هلأ بتدخل فيه.`,
    changePw: 'غيّر كلمة السر', changed: '✓ تغيّرت كلمة السر. الأجهزة الثانية لازم تدخل من جديد.',
    out: 'تسجيل الخروج', outNote: 'تقدمك بيضل على هالجهاز وعلى الحساب.',
    del: 'احذف الحساب', delWarn: 'الحساب وتقدمه على السيرفر بينحذفوا نهائياً. التقدم اللي على هالجهاز بيضل.', delDo: 'احذف نهائياً',
    // choose
    chTitle: 'أي تقدم بدك تكمل فيه؟', chHelp: 'في تقدم على هالجهاز وتقدم ثاني على حسابك.', chHelpBoth: 'تقدمك تغيّر على هالجهاز وعلى جهاز ثاني بنفس الوقت.',
    chDevice: 'تقدم هالجهاز', chAccount: 'تقدم الحساب', chKeep: 'كمّل بهاد', chEmpty: 'ولا إشي', chNote: 'التاني رح يتبدل. (تقدم هالجهاز بينحفظ نسخة منه، وبترجعه من «نقل تقدمي» إذا غيّرت رأيك.)',
    // errors
    e: {
      name: 'اسم المستخدم لازم يكون حرفين أو أكثر (لحد 24)، حروف أو أرقام أو _ . -', short: 'اسم المستخدم لازم يكون حرفين أو أكثر.', long: 'اسم المستخدم أطول من 24 حرف.', chars: 'اسم المستخدم فيه رموز مش مسموحة. استعمل حروف وأرقام و _ . - بس.',
      password: 'كلمة السر لازم تكون 6 حروف أو أكثر.', email: 'الإيميل مش مكتوب صح.', taken: 'هاد الاسم مأخوذ. جرّب اسم ثاني.', emailTaken: 'هاد الإيميل مستعمل بحساب ثاني.',
      wrong: 'الاسم أو كلمة السر غلط.', wrongpw: 'كلمة السر غلط. إذا نسيتها اضغط «نسيت كلمة السر؟».', nouser: 'ما في حساب بهالاسم. إذا أول مرة، اعمل حساب جديد.', wrongRec: 'الاسم أو رمز الاسترجاع غلط.', code: 'الكود غلط أو خلص. اطلب كود جديد.', device: 'في حساب من قبل على هالجهاز، ولكل جهاز حساب واحد. ادخل فيه من «دخول»، وإذا نسيت كلمة السر اضغط «نسيت كلمة السر؟».', netDay: 'انعمل اليوم حسابين جداد من نفس الشبكة، وهاد الحد. جرّب من نت ثاني (بيانات الموبايل مثلاً) أو ارجع بكرة.', slow: 'محاولات كثير. استنى ربع ساعة وجرّب.', slowName: 'غيّرت اسمك كثير اليوم. جرّب بكرا.',
      photo: 'ما قدرنا نقرأ هالصورة. جرّب صورة ثانية (JPG أو PNG).', mail: 'إرسال الإيميلات مش شغّال هلأ. استعمل رمز الاسترجاع.', net: 'ما في نت أو السيرفر مش جاهز. جرّب كمان شوي.', session: 'انتهى دخولك. ادخل مرة ثانية.',
    },
    g: PT.ar.g,
  },
  en: {
    title: 'My account', sub: 'Your progress on all your devices', close: 'Close',
    tabIn: 'Sign in', tabNew: 'New account', makeIt: 'Create an account with this name →', itsMine: 'If it is yours, sign in →',
    name: 'Username', nameOrEmail: 'Username or email', password: 'Password', newPassword: 'New password', oldPassword: 'Current password',
    email: 'Email (optional)', emailWhy: 'Only to send you a code if you forget your password. Nothing else.',
    nameHint: '2 or more letters, Arabic, English or numbers', passHint: '6 or more characters', show: 'Show', hide: 'Hide',
    login: 'Sign in', signup: 'Create account', wait: 'One moment…', forgot: 'Forgot your password?',
    syncNote: "Your game progress on this device is saved to your account, and it's there on any device you sign in on.",
    fTitle: 'Get your account back', fEmail: 'My account has an email', fRec: 'I have a recovery code', fSend: 'Send me a code',
    fSent: 'If the account has a confirmed email, a code is on its way (check spam too). It ends in 15 minutes.',
    code: 'Code (6 digits)', recovery: 'Recovery code', fDo: 'Change password and sign in', back: 'Back',
    recTitle: 'Save your recovery code', recHelp: "If you forget your password, this code is the only way back into your account. Screenshot or copy it and keep it safe. We can't show it again.",
    recDone: 'I saved it ✓', copy: 'Copy', copied: '✓ Copied',
    confirmTitle: 'Confirm your email', confirmHelp: (e) => `We sent a code to ${e}. Type it here (check spam if you can't find it).`, confirm: 'Confirm', later: 'Later', resend: 'Send the code again',
    avatar: 'Your picture', avatarHint: 'Pick a picture to show next to your name on the leaderboard:', avatarNone: 'None', upload: '📷 A photo from your device', cropTitle: 'Frame your photo', cropHelp: 'Drag and zoom until what you want is inside the circle.', cropZoom: 'Zoom', cropSave: 'Save photo', cropCancel: 'Cancel', uploadNote: 'Everyone sees it on the leaderboard, so pick a suitable one.',
    hello: (n) => `Hi ${n}`, synced: 'Your progress is saved to your account ✓', syncing: 'Saving…', offline: "No internet, we'll save when it's back", savedNow: 'now',
    onDevice: 'Saved from this device:', nothing: 'No game progress yet.',
    emailNone: 'No email on the account. Add one in case you forget your password:', emailAdd: 'Add email', emailOk: (e) => `✓ ${e}`, emailWait: (e) => `${e} · not confirmed yet`,
    newRec: 'New recovery code', newRecWarn: 'The old code stops working.',
    changeName: 'Change username', newName: 'New username', nameNote: 'You also sign in with it, and it shows on the leaderboard and the members list.', renamed: (n) => `✓ You are now ${n}. Sign in with it from now on.`,
    changePw: 'Change password', changed: '✓ Password changed. Other devices need to sign in again.',
    out: 'Sign out', outNote: 'Your progress stays on this device and on the account.',
    del: 'Delete account', delWarn: 'The account and its saved progress are deleted for good. The progress on this device stays.', delDo: 'Delete for good',
    chTitle: 'Which progress do you want to keep?', chHelp: "There's progress on this device and different progress on your account.", chHelpBoth: 'Your progress changed on this device and on another device at the same time.',
    chDevice: 'This device', chAccount: 'Your account', chKeep: 'Keep this', chEmpty: 'Nothing', chNote: "The other one is replaced. (A copy of this device's progress is kept; «Move my progress» can bring it back.)",
    e: {
      name: 'Usernames are 2 to 24 letters, numbers or _ . -', short: 'Usernames need 2 or more characters.', long: 'Usernames can have up to 24 characters.', chars: 'Use only letters, numbers and _ . - in usernames.',
      password: 'Passwords need 6 or more characters.', email: "That email doesn't look right.", taken: 'That username is taken. Try another.', emailTaken: 'That email is used by another account.',
      wrong: 'Wrong username or password.', wrongpw: 'Wrong password. If you forgot it, tap «Forgot password?».', nouser: 'No account has this name. New here? Create an account.', wrongRec: 'Wrong username or recovery code.', code: 'Wrong or expired code. Ask for a new one.', device: 'This device already has an account, and each device gets one. Use «Sign in», or «Forgot password?» if you forgot it.', netDay: 'Two new accounts were made from this network today, which is the limit. Try another connection (mobile data, for example) or come back tomorrow.', slow: 'Too many tries. Wait 15 minutes and try again.', slowName: 'You changed your name many times today. Try tomorrow.',
      photo: "We couldn't read that picture. Try another (JPG or PNG).", mail: "Emails aren't working right now. Use your recovery code.", net: "No internet or the server isn't ready. Try again in a bit.", session: 'You were signed out. Sign in again.',
    },
    g: PT.en.g,
  },
};

export const CSS = `
.ac-f{display:flex;flex-direction:column;gap:6px}.pd .ac-f>.pt-go{flex:none}
.ac-f label{font-size:13px;font-weight:700;opacity:.85}
.ac-f small{font-size:12px;opacity:.65;line-height:1.5}
.ac-in{position:relative}
.ac-f input{width:100%;box-sizing:border-box;height:46px;padding:0 14px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.25);color:inherit;font-size:15px}
.ac-f input:focus{outline:2px solid #34d399;outline-offset:1px}
.ac-f input.ltr{direction:ltr;text-align:left}
.pd .ac-eye{position:absolute;inset-inline-end:6px;top:6px;height:34px;padding:0 10px;border-radius:10px;font-size:12.5px;opacity:.75}
.pd .ac-link{align-self:flex-start;font-size:13.5px;font-weight:600;color:#34d399;padding:4px 0}
.ac-box{padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);display:flex;flex-direction:column;gap:8px;font-size:14px}
.ac-hi{font-size:18px;font-weight:800;margin:0}
.ac-me{display:flex;align-items:center;gap:12px}
.ac-page{min-height:100dvh;padding:calc(76px + env(safe-area-inset-top)) 16px calc(110px + env(safe-area-inset-bottom))}
.ac-page-in{max-width:560px;margin:0 auto;display:flex;flex-direction:column;gap:12px}
.ac-page-head b{font-size:20px!important;font-weight:800!important}
.ac-page .pd .ac-av,.pd.ac-page .ac-av{width:64px;height:64px;font-size:32px}
.ac-ranks{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ac-favs{border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);overflow:hidden}
.pd .ac-favs-btn{width:100%;display:flex;align-items:center;gap:12px;padding:12px 14px;text-align:start;color:inherit;background:transparent}
.ac-favs-ic{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:20px;background:rgba(250,204,21,.14)}
.ac-favs-tx{flex:1;min-width:0;display:flex;flex-direction:column}.ac-favs-tx b{font-size:15px}.ac-favs-tx small{font-size:12.5px;opacity:.7}
.ac-favs-ch{flex:none;font-size:16px;opacity:.7;transition:transform .35s cubic-bezier(.2,.8,.2,1)}.ac-favs-ch.on{transform:rotate(180deg)}
.ac-favs-list{padding:0 10px 12px;max-height:60vh;overflow:auto;animation:acDrop .25s ease both}
@keyframes acDrop{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
html.pd-light .ac-favs{background:#f6faf8;border-color:rgba(11,42,28,.1)}
.pd .ac-rank{display:flex;flex-direction:column;gap:2px;padding:12px;border-radius:16px;text-align:start;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:inherit;text-decoration:none}
.ac-rank small{font-size:12px;opacity:.7}.ac-rank b{font-size:22px;font-weight:800;color:#facc15}.ac-rank span{font-size:12.5px;opacity:.85}
html.pd-light .pd .ac-rank{background:#f6faf8;border-color:rgba(11,42,28,.1)}html.pd-light .ac-rank b{color:#b45309}
.pd .ac-av{position:relative;flex:none;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-size:26px;font-weight:800;color:#34d399;background:rgba(52,211,153,.12);border:2px solid rgba(52,211,153,.45)}
.ac-av i{position:absolute;bottom:-2px;inset-inline-end:-2px;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-style:normal;color:#052e1c;background:#34d399}
.ac-avs{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.pd .ac-avs button{height:44px;border-radius:12px;font-size:22px;background:rgba(255,255,255,.05);border:1.5px solid transparent}
.pd .ac-avs button.on{border-color:#34d399;background:rgba(52,211,153,.14)}
.pd .ac-avs .ac-none{grid-column:span 3;font-size:13px;height:40px}
.pd .ac-avs .ac-up{grid-column:span 3;font-size:13px;height:40px;display:grid;place-items:center;cursor:pointer;border-radius:12px;background:rgba(52,211,153,.12);border:1.5px dashed rgba(52,211,153,.5)}
.ac-av img{width:100%;height:100%;border-radius:50%;object-fit:cover}
html.pd-light .pd .ac-av{color:#0f8a5f}html.pd-light .pd .ac-avs button{background:#fff;border-color:rgba(11,42,28,.08)}html.pd-light .pd .ac-avs button.on{border-color:#0f8a5f}
.ac-st{font-size:13px;opacity:.8;margin:0}.ac-st.ok{color:#34d399;opacity:1}
.ac-sec summary{cursor:pointer;font-size:14px;font-weight:600;padding:6px 0;list-style:none}
.ac-sec summary::-webkit-details-marker{display:none}.ac-sec summary::before{content:'▸ ';opacity:.6}.ac-sec[open] summary::before{content:'▾ '}
.ac-sec[open]{display:flex;flex-direction:column;gap:8px}
.pd .ac-danger{color:#fb7185;border-color:rgba(251,113,133,.4)}
.ac-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ac-card{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:16px;border:1.5px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04)}
.ac-card b{font-size:14.5px}.ac-card ul{margin:0;padding:0;list-style:none;font-size:12.5px;line-height:1.6;display:flex;flex-direction:column;gap:2px;flex:1}
.pd .ac-card .pt-go{min-width:0;height:42px;font-size:13.5px}
@media (max-width:420px){.ac-two{grid-template-columns:1fr}}
html.pd-light .ac-f input{background:#f6faf8;border-color:rgba(11,42,28,.14)}
html.pd-light .ac-box,html.pd-light .ac-card{background:#f6faf8;border-color:rgba(11,42,28,.1)}
html.pd-light .pd .ac-link,html.pd-light .ac-st.ok{color:#0f8a5f}`;
