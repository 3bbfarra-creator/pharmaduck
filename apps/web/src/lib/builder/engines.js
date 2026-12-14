/* «صانع الألعاب» (owner, 2026-12-13: «بلش بال 6 محركات بدنا نضيفهم بصانع الألعاب»): six ready game engines. A developer
   never writes code: they pick an engine, fill its content in forms (one line per item, parts split by «|»), set the time,
   level, points and look, try it, and save a draft; the owner publishes. A game is stored like a built challenge (same
   dev_chal table, slug «g-…», kind 'game', grp 'pgg' so its card shows on /games) and played at /c/:slug by
   components/GameEngine.jsx. The maker is pages/GameMakerPage.jsx (/dev/games).

   game: { kind: 'game', engine, slug, title, en, sub, icon, grp: 'pgg', look, set: { time, lives, pts, level, mode },
           text: { <engine field>: '…lines…' }, bins (sort), acts (counter), words, add, pics }

   «الشكل» and «الإضافات» (owner, 2026-12-14: «المطورين ما يقدروا يغيروا الشكل أو يضيفوا شغلات جديدة»). Every field is
   optional, so games saved before keep working (lookOf/addOf/wordOf fill the defaults):
     look  { c | hex (own colour), theme (THEMES), bg (picture) + dim (0–90, how much the theme covers it),
             hero (a character picture) + heroName (replaces «البطة» in «مواجهة»), btn (BTNS), font (FONTS),
             still (no motion), sound }
     words { play, next, right, wrong, again, intro, win, mid, lose, p1, p2 }   every text the player reads (WORDS)
     add   { why, hint (0–5 per game), pic, levels, boss, streak, board }        the add-ons (ADDONS), on every engine
           that has a use for them (ADDONS[].not lists the engines it skips)
     pics  { <round key>: picture }   «صورة بالسؤال»: one picture per item, keyed by the item's own text (round.key)
   A picture is a small data: URL made on the device (picFile) or an https link; PIC_RE is what may be stored. */

const T = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const lines = (s) => String(s || '').split(/\r?\n/).map(T).filter(Boolean);
const parts = (l) => l.split('|').map(T);
const list = (s) => String(s || '').split(/[،,؛;]/).map(T).filter(Boolean);

export const COLORS = [['green', '#34d399'], ['blue', '#60a5fa'], ['pink', '#f472b6'], ['amber', '#fbbf24'], ['purple', '#a78bfa'], ['orange', '#fb923c']];
export const colorOf = (g) => (COLORS.find(([k]) => k === ((g && g.look) || {}).c) || COLORS[0])[1];
export const LEVELS = [['easy', 'سهل'], ['mid', 'وسط'], ['hard', 'صعب']];
// how the level changes each engine: the falling speed, the duck's answer time and how often it's right
export const SPEED = { easy: 1.25, mid: 1, hard: 0.75 };
export const DUCK = { easy: [7, 0.6], mid: [4.5, 0.75], hard: [2.8, 0.9] };

/* ---------- «الشكل» ---------- */
// a theme sets the site's own colour variables inside the game (index.css .pd-ge-stage.th-<id>), so every engine follows
export const THEMES = [['site', 'متل الموقع'], ['night', 'ليل'], ['lab', 'مختبر'], ['paper', 'ورق قديم'], ['neon', 'نيون'], ['clinic', 'عيادة'], ['candy', 'حلو']];
export const BTNS = [['soft', 'مدوّرة شوي'], ['pill', 'كبسولة'], ['square', 'مربّعة']];
export const FONTS = [['sm', 'صغير'], ['md', 'عادي'], ['lg', 'كبير']];
export const HEX_RE = /^#[0-9a-f]{6}$/i;
export const PIC_RE = /^(https:\/\/[^\s"'()<>\\]{4,600}|data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]{20,})$/;
export const picOk = (u) => typeof u === 'string' && PIC_RE.test(u);
export function lookOf(g) {
  const l = (g && g.look) || {};
  return {
    c: l.c || 'green', hex: HEX_RE.test(l.hex || '') ? l.hex : '', theme: THEMES.some(([k]) => k === l.theme) ? l.theme : 'site',
    bg: picOk(l.bg) ? l.bg : '', dim: Math.max(0, Math.min(90, l.dim == null ? 55 : +l.dim || 0)),
    hero: picOk(l.hero) ? l.hero : '', heroName: T(l.heroName).slice(0, 24),
    btn: BTNS.some(([k]) => k === l.btn) ? l.btn : 'soft', font: FONTS.some(([k]) => k === l.font) ? l.font : 'md',
    still: !!l.still, sound: !!l.sound,
  };
}
// every text the player reads; an empty box keeps the default
export const WORDS = [
  ['intro', 'كلمة بأول اللعبة', ''], ['play', 'زر البداية', 'العب'], ['next', 'زر التالي', 'التالي'],
  ['right', 'لما يجاوب صح', 'صح'], ['wrong', 'لما يغلط', 'غلط'], ['again', 'زر إعادة اللعب', 'كمان مرة'],
  ['win', 'بالآخر: 3 نجوم', 'أداء ممتاز!'], ['mid', 'بالآخر: نجمة أو نجمتين', 'منيح، بتقدر أحسن'], ['lose', 'بالآخر: ولا نجمة', 'ولا يهمك، جرّب كمان مرة'],
  ['p1', 'اسم اللاعب الأول (مواجهة)', 'لاعب 1'], ['p2', 'اسم اللاعب الثاني (مواجهة)', 'لاعب 2'],
];
export const wordOf = (g, k) => { const v = T(((g && g.words) || {})[k]); return v || (WORDS.find((w) => w[0] === k) || [])[2] || ''; };

/* ---------- «الإضافات» ---------- */
export const ADDONS = [
  ['why', 'شرح بعد كل جواب', 'بيبين الشرح اللي كتبته لكل سطر بعد الجواب', ['html']],
  ['hint', 'تلميحات', 'عدد التلميحات باللعبة كلها، والجولة اللي بتاخد فيها تلميح نقاطها النص', ['sort', 'html']],
  ['pic', 'صورة بالسؤال', 'صورة لكل سطر بترفعها من جهازك أو برابط', ['html']],
  ['levels', 'مستويات بتصعب', 'اللعبة بتنقسم لثلاث مستويات: كل مستوى وقته أقل ونقاطه أكثر', ['html']],
  ['boss', 'جولة الزعيم', 'آخر جولة: نص الوقت ونقاطها ×3', ['html']],
  ['streak', 'بونص السلسلة', '3 صح ورا بعض = نقاط ×1.5، و5 = ×2، وغلطة بترجّعها', ['duel', 'html']],
  ['board', 'لوحة المتصدرين', 'أحسن 10 باللعبة لكل الطلاب', []],
];
export const addFits = (id, engine) => !((ADDONS.find((a) => a[0] === id) || [])[3] || []).includes(engine);
export function addOf(g) {
  const a = (g && g.add) || {}, e = (g && g.engine) || '';
  const on = (k, d) => addFits(k, e) && (a[k] == null ? d : !!a[k]);
  return {
    why: on('why', true), hint: addFits('hint', e) ? Math.max(0, Math.min(5, Math.round(+a.hint || 0))) : 0, pic: on('pic', false),
    levels: on('levels', false), boss: on('boss', false), streak: on('streak', false), board: on('board', false),
  };
}
export const LV_TIME = [1, 0.8, 0.65];
export const LV_PTS = [1, 1.5, 2];
// the picture of one round (when «صورة بالسؤال» is on)
export const picFor = (g, key) => { if (!addOf(g).pic || !key) return ''; const u = ((g && g.pics) || {})[key]; return picOk(u) ? u : ''; };
// the keys the developer can put a picture on, in the order of the content
export const picKeys = (g) => { const out = []; roundsOf(g).forEach((r) => { if (r.key && !out.includes(r.key)) out.push(r.key); }); return out; };

/* a picture from the developer's device, made small enough to live inside the game (D1 keeps 1.8 MB for all of it):
   at most `max` px on its long side, WebP (JPEG where the browser can't write WebP) */
export function picFile(file, max = 420) {
  return new Promise((res, rej) => {
    if (!file || !/^image\//.test(file.type || '')) { rej(new Error('type')); return; }
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * k)), h = Math.max(1, Math.round(im.height * k));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(im, 0, 0, w, h);
      URL.revokeObjectURL(u);
      let d = c.toDataURL('image/webp', 0.8);
      if (!/^data:image\/webp/.test(d)) d = c.toDataURL('image/jpeg', 0.82);
      res(d);
    };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('read')); };
    im.src = u;
  });
}
export const GAME_MAX = 1750000;
export const sizeOf = (g) => { try { return JSON.stringify(g).length; } catch { return 0; } };

/* every engine: its fields (what the developer writes), how they become rounds (make), the minimum to publish, and a
   ready example so a new game starts working */
export const ENGINES = [
  {
    id: 'counter', whyHelp: 'الجزء الرابع (ليش) هو الشرح', picHelp: 'صورة لكل طلب (مثلاً الوصفة أو الدواء)', hint: 'بيشيل زر غلط', name: 'كاونتر الصيدلية', icon: 'Store', sub: 'مريض بيجي بطلب أو وصفة: اصرف، حوّل للدكتور، أو ارفض',
    ideas: 'صرف ولا لأ؟ · OTC ولا روشتة؟ · اكتشف الوصفة المزوّرة',
    fields: [['items', 'المرضى', 'سطر لكل مريض: مين | شو بيطلب | الجواب (1 أو 2 أو 3 حسب الأزرار) | ليش', 6]],
    acts: ['اصرف', 'حوّل للدكتور', 'ارفض'],
    set: { time: 15, lives: 3, pts: 10, level: 'mid' },
    min: 4, minName: 'مرضى',
    make: (g) => lines(g.text.items).map(parts).filter((p) => p[1] && /^[123]$/.test(p[2])).map((p) => ({ key: p[1], who: p[0], say: p[1], a: +p[2] - 1, why: p[3] || '' })),
    example: {
      items: 'أم أحمد | بدها باراسيتامول لابنها عمره 5 سنين، حرارته 38.5 | 1 | آمن بجرعة الأطفال حسب الوزن\n'
        + 'شاب | بدو أموكسيسيلين بدون وصفة لأنه زكمان | 3 | الزكام فيروسي، والمضاد الحيوي بدو وصفة\n'
        + 'ختيار على وارفارين | بدو أسبرين للراس | 2 | أسبرين مع وارفارين بيزيد النزيف، لازم الدكتور يقرر\n'
        + 'صبية حامل | بدها إيبوبروفين لوجع الظهر | 2 | الـ NSAIDs بالثلث الأخير ممنوعة، بدها تقييم\n'
        + 'رجل | وصفة ترامادول مكتوب فيها 10 علب والختم ممسوح | 3 | شكلها مزوّرة: كمية كبيرة وختم مش واضح\n'
        + 'طالبة | بدها لوراتادين للحساسية الموسمية | 1 | مضاد هيستامين بدون وصفة وما بنعّس',
    },
  },
  {
    id: 'sort', whyHelp: 'زيد بالآخر «| الشرح»، وبيبين لما اللاعب يغلط', picHelp: 'صورة صغيرة جنب كل دواء بينزل', hint: '', name: 'ضد الوقت', icon: 'Timer', sub: 'أدوية بتنزل من فوق، وإنت بتفرزها بالسلّة الصح قبل ما توقع',
    ideas: 'فرّز حسب الصنف · حامل ولا آمن؟ · بالثلاجة ولا برا؟',
    fields: [['bins', 'السلال', 'من 2 لـ 4 سلال، بينهم فاصلة', 1], ['items', 'اللي بينزل', 'سطر لكل دواء: الاسم | رقم السلّة (1، 2، …)', 8]],
    set: { time: 60, lives: 3, pts: 10, level: 'mid' },
    min: 6, minName: 'أدوية',
    binsOf: (g) => list(g.text.bins).slice(0, 4),
    make: (g) => { const n = list(g.text.bins).slice(0, 4).length; return lines(g.text.items).map(parts).filter((p) => p[0] && +p[1] >= 1 && +p[1] <= n).map((p) => ({ key: p[0], t: p[0], b: +p[1] - 1, why: p[2] || '' })); },
    example: {
      bins: 'آمن بالحمل، ممنوع بالحمل',
      items: 'Paracetamol | 1\nWarfarin | 2\nIsotretinoin | 2\nAmoxicillin | 1\nLisinopril | 2\nMethotrexate | 2\nInsulin | 1\nValproate | 2\nCephalexin | 1\nAtorvastatin | 2',
    },
  },
  {
    id: 'detective', whyHelp: 'زيد بالآخر «| الشرح». إذا ما في خيارات غلط اترك مكانها فاضي: الجواب | القرائن | | الشرح', picHelp: 'صورة لكل جواب، بتبين بعد ما يجاوب عشان ما تفضح الحل', hint: 'بيشيل خيارين غلط', name: 'المحقق', icon: 'Search', sub: 'حالة بأدلة بتنفتح وحدة وحدة، وكل ما خمّنت أبكر بتاخد نقاط أكثر',
    ideas: 'مين السبب؟ · شو التسمم؟ · مين الدواء الغامض؟',
    fields: [['items', 'الحالات', 'سطر لكل حالة: الجواب | قرينة 1 ؛ قرينة 2 ؛ قرينة 3 … | خيارات غلط (اختياري، بينهم فاصلة)', 6]],
    set: { time: 10, lives: 3, pts: 10, level: 'mid' },
    min: 3, minName: 'حالات',
    make: (g) => lines(g.text.items).map(parts).map((p) => ({ key: p[0], a: p[0], clues: String(p[1] || '').split(/[؛;]/).map(T).filter(Boolean), o: list(p[2]), why: p[3] || '' })).filter((x) => x.a && x.clues.length >= 2),
    example: {
      items: 'Paracetamol | أعراض بسيطة أول 24 ساعة ؛ غثيان واستفراغ ؛ بعد يومين ارتفاع إنزيمات الكبد ؛ العلاج N-acetylcysteine | Aspirin، Iron، Digoxin\n'
        + 'Organophosphates | مزارع ؛ تعرّق ولعاب كثير ؛ بؤبؤ صغير ؛ العلاج أتروبين | Opioids، Carbon monoxide، Cyanide\n'
        + 'Digoxin | ختيار عنده فشل قلب ؛ غثيان ورؤية صفرا ؛ بطء بالقلب ؛ البوتاسيوم عالي | Lithium، Theophylline، Iron\n'
        + 'Opioids | نعسان كثير ؛ بؤبؤ صغير كثير ؛ تنفّس بطيء ؛ تحسّن بالنالوكسون | Benzodiazepines، Organophosphates، Alcohol',
    },
  },
  {
    id: 'lab', whyHelp: 'زيد بالآخر «| الشرح». إذا ما في دخيلة اترك مكانها فاضي: الاسم | الخطوات | | الشرح', picHelp: 'صورة لكل تحضير فوق الخطوات', hint: 'بيضوّي الخطوة الجاية', name: 'مختبر التحضير', icon: 'FlaskConical', sub: 'رتّب المكونات والخطوات الصح، وانتبه من الدخيلة',
    ideas: 'حضّر الشراب · احسب الجرعة للطفل · خفّف المحلول',
    fields: [['items', 'التحضيرات', 'سطر لكل تحضير: الاسم | خطوة 1 ؛ خطوة 2 ؛ … بالترتيب الصح | دخيلة ؛ دخيلة (اختياري)', 5]],
    set: { time: 60, lives: 3, pts: 10, level: 'mid' },
    min: 2, minName: 'تحضيرات',
    make: (g) => lines(g.text.items).map(parts).map((p) => ({ key: p[0], t: p[0], steps: String(p[1] || '').split(/[؛;]/).map(T).filter(Boolean), extra: String(p[2] || '').split(/[؛;]/).map(T).filter(Boolean), why: p[3] || '' })).filter((x) => x.t && x.steps.length >= 2),
    example: {
      items: 'معلّق أموكسيسيلين | انقر القنينة لتفكيك البودرة ؛ زيد نص كمية الماء ؛ رج منيح ؛ كمّل الماء لحد الخط ؛ رج كمان مرة ؛ اكتب تاريخ الانتهاء (14 يوم بالثلاجة) | زيد كل الماء مرة وحدة ؛ سخّن القنينة\n'
        + 'جرعة باراسيتامول لطفل 12 كغ | الجرعة 15 ملغ لكل كغ ؛ 15 × 12 = 180 ملغ ؛ الشراب 120 ملغ بكل 5 مل ؛ 180 ÷ 120 × 5 = 7.5 مل | 10 ملغ لكل كغ ؛ 12 مل\n'
        + 'تخفيف محلول 10% لـ 2% | C1V1 = C2V2 ؛ بدك 100 مل من 2% ؛ 10 × V1 = 2 × 100 ؛ خذ 20 مل من محلول 10% ؛ كمّل لـ 100 مل ماء | خذ 50 مل من محلول 10%',
    },
  },
  {
    id: 'journey', whyHelp: 'زيد بالآخر «| الشرح» لكل محطة', picHelp: 'صورة لكل دواء طول رحلته', hint: 'بيشيل خيارات غلط', name: 'رحلة الدواء', icon: 'Route', sub: 'الدواء بيمشي بالجسم، وعند كل محطة بتختار شو بيصير فيه',
    ideas: 'امتصاص لوين؟ · مين بيكسّره؟ · وين بيطلع؟',
    fields: [['items', 'الرحلات', 'سطر لكل محطة: الدواء | المحطة | السؤال | الجواب الصح | غلط، غلط. محطات نفس الدواء ورا بعض', 8]],
    set: { time: 20, lives: 3, pts: 10, level: 'mid' },
    min: 1, minName: 'رحلات (كل رحلة محطتين أو أكثر)',
    make: (g) => {
      const out = [];
      lines(g.text.items).map(parts).filter((p) => p[0] && p[1] && p[2] && p[3] && list(p[4]).length).forEach((p) => {
        let j = out[out.length - 1];
        if (!j || j.drug !== p[0]) { j = { key: p[0], drug: p[0], stops: [] }; out.push(j); }
        j.stops.push({ at: p[1], q: p[2], a: p[3], o: list(p[4]), why: p[5] || '' });
      });
      return out.filter((j) => j.stops.length >= 2);
    },
    example: {
      items: 'Propranolol | المعدة | كيف بيمتص؟ | بسرعة لأنه دهني | بطيء لأنه بيذوب بالماء بس، ما بيمتص أبداً\n'
        + 'Propranolol | الكبد | شو بيصير فيه أول مرة؟ | First-pass كبير، ونص الجرعة بتروح | ما بيتأثر بالكبد، بيطلع كله بالبول\n'
        + 'Propranolol | الدماغ | بيعدّي الـ BBB؟ | آه، عشان هيك ممكن كوابيس وتعب | لا، ما بيعدّي أبداً\n'
        + 'Propranolol | الكلية | كيف بيطلع؟ | كمستقلبات بالبول | بالبراز بس، كما هو\n'
        + 'Gentamicin | الأمعاء | بيمتص من الفم؟ | لا، عشان هيك بيتعطى حقن | آه كامل، أحسن إشي من الفم\n'
        + 'Gentamicin | الكلية | شو خطره هون؟ | سمية على الكلية، بنراقب المستوى | ما إله أي خطر على الكلية\n'
        + 'Gentamicin | الأذن | شو أثره الجانبي؟ | سمية على الأذن: طنين وفقدان سمع | بيحسّن السمع',
    },
  },
  {
    id: 'duel', whyHelp: 'زيد بالآخر «| الشرح»', picHelp: 'صورة لكل سؤال', hint: 'بيشيل خيارين غلط (ضد البطة بس)', name: 'مواجهة', icon: 'Swords', sub: 'نفس السؤال، وأسرع واحد بيربح: ضد البطة أو لاعبين على نفس الجهاز',
    ideas: 'مين أسرع بالأسماء التجارية؟ · دوبل التداخلات',
    fields: [['items', 'الأسئلة', 'سطر لكل سؤال: السؤال | الجواب الصح | غلط، غلط، غلط', 8]],
    set: { time: 10, lives: 0, pts: 10, level: 'mid', mode: 'duck', rounds: 10 },
    min: 5, minName: 'أسئلة',
    make: (g) => lines(g.text.items).map(parts).filter((p) => p[0] && p[1] && list(p[2]).length).map((p) => ({ key: p[0], q: p[0], a: p[1], o: list(p[2]).slice(0, 3), why: p[3] || '' })),
    example: {
      items: 'Panadol | Paracetamol | Ibuprofen، Aspirin، Diclofenac\nBrufen | Ibuprofen | Naproxen، Paracetamol، Celecoxib\nLipitor | Atorvastatin | Simvastatin، Rosuvastatin، Pravastatin\n'
        + 'Augmentin | Amoxicillin + Clavulanate | Ampicillin، Cefuroxime، Azithromycin\nNexium | Esomeprazole | Omeprazole، Pantoprazole، Ranitidine\nGlucophage | Metformin | Gliclazide، Sitagliptin، Insulin\n'
        + 'Concor | Bisoprolol | Atenolol، Metoprolol، Carvedilol\nVentolin | Salbutamol | Salmeterol، Budesonide، Ipratropium\nZithromax | Azithromycin | Clarithromycin، Doxycycline، Amoxicillin\nVoltaren | Diclofenac | Ibuprofen، Meloxicam، Ketoprofen',
    },
  },
];
/* «لعبة من برّا الموقع» (2026-12-14): not an engine with fields but a game a developer made elsewhere and uploaded as
   HTML (lib/builder/extgame.js); it has no rounds, and its checks are EXT_RULES */
export const EXT_ENGINE = { id: 'html', name: 'لعبة من برّا الموقع', icon: 'Upload', sub: 'لعبة عملتها بـ HTML وJS برّا الموقع: ارفعها، والموقع بيفحصها وبيحطها بقسم الألعاب',
  ideas: 'ملف HTML واحد · أو zip فيه index.html وملفاتها', fields: [], set: {}, min: 0, minName: '', make: () => [], example: {}, whyHelp: '', picHelp: '', hint: '' };
export const engineOf = (id) => (id === 'html' ? EXT_ENGINE : ENGINES.find((e) => e.id === id) || ENGINES[0]);
export const roundsOf = (g) => { try { return engineOf(g.engine).make(g); } catch { return []; } };

export function newGame(engine) {
  if (engine === 'html') return { kind: 'game', engine: 'html', slug: '', title: '', en: '', sub: '', icon: '🎮', grp: 'pgg', look: { c: 'green' }, set: {}, text: {}, add: { board: true }, ext: { html: '', shape: 'tall' } };
  const e = engineOf(engine);
  return { kind: 'game', engine: e.id, slug: '', title: '', en: '', sub: '', icon: '🎮', grp: 'pgg', look: { c: 'green' }, set: { ...e.set }, text: { ...e.example },
    words: {}, add: { why: true }, pics: {}, ...(e.acts ? { acts: [...e.acts] } : {}) };
}
export const isGame = (m) => !!m && (m.kind === 'game' || /^g-/.test(m.slug || ''));

// what has to be fixed before the owner can publish
export function problemsOf(g) {
  const e = engineOf(g.engine), out = [];
  if (e.id === 'html') {   // the uploaded game passes EXT_RULES in the maker (ext.checked = the hash of the file it checked)
    const x = g.ext || {}, w = /^pgy/.test(g.grp || '') ? 'التحدي' : 'اللعبة';
    if (!T(g.title)) out.push(`اكتب اسم ${w}.`);
    if (!x.html) out.push(`ارفع ملف ${w} (HTML أو zip).`);
    if (g.grp === 'pgx' && !g.for) out.push('اختار التحدي اللي اللعبة بتنحط جوّاه (تبويب «الاسم والشكل»).');
    else if (!x.checked || x.checked !== x.hash) out.push('استنى الفحص يخلص، أو صلّح اللي عليه ✗.');
    if (sizeOf(g) > GAME_MAX) out.push(`${w === 'التحدي' ? 'التحدي كبير' : 'اللعبة كبيرة'} كثير: صغّر الصور والأصوات.`);
    return out;
  }
  if (!T(g.title)) out.push('اكتب اسم اللعبة.');
  if (e.id === 'sort' && e.binsOf(g).length < 2) out.push('ضد الوقت بدها سلّتين على الأقل.');
  if (e.id === 'counter' && (g.acts || []).some((a) => !T(a))) out.push('كل زر من أزرار الكاونتر بدو كلمة.');
  const n = roundsOf(g).length;
  if (n < e.min) out.push(`فيها ${n} ${e.minName} مكتوبين صح، وبدها ${e.min} على الأقل. شيك إنك فاصل الأجزاء بـ «|».`);
  const l = g.look || {};
  if ((l.bg && !picOk(l.bg)) || (l.hero && !picOk(l.hero))) out.push('رابط صورة الخلفية أو الشخصية لازم يبدأ بـ https://');
  if (Object.values(g.pics || {}).some((u) => u && !picOk(u))) out.push('في صورة سؤال رابطها مش صح (لازم يبدأ بـ https://).');
  if (sizeOf(g) > GAME_MAX) out.push('اللعبة كبيرة كثير بسبب الصور: شيل كم صورة أو حط روابط بدل ما ترفعها.');
  return out;
}
// lines the developer wrote that the engine couldn't read (shown under the box)
export function badLines(g) {
  if (g.engine === 'html') return 0;
  const e = engineOf(g.engine), ok = roundsOf(g).length;
  const all = lines(g.text.items).length;
  if (e.id === 'journey') return 0;
  return Math.max(0, all - ok);
}
export const shuffle = (a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
