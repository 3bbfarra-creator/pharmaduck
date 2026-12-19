/* «لعبة من برّا الموقع» (owner, 2026-12-14: «المطور طوّر لعبة برّا الموقع، ومعه HTML لنظام اللعبة والواجهة، وبده يضيفها
   للموقع… وانه الموقع يفحص اللعبة ويبنيها زي باقي الموقع»).
   A developer uploads one .html file, or a .zip with index.html and its files. The site packs it into ONE document
   (packZip: scripts, styles and every file the code names become part of the page), checks it against EXT_RULES
   (staticChecks here, the running checks in GameMakerPage's ExtCheck), and plays it in components/GameEngine.jsx inside
   a sandboxed iframe: scripts only, an opaque origin (so it never sees the site's storage, accounts or cookies), a
   Content-Security-Policy that lets nothing leave the page but the site's font, and the site's frame around it (the card
   on /games, best score, «لوحة المتصدرين»). buildDoc() writes that document: CSP, the site's font and kit (PD_KIT, the
   site's colours as --pd-* variables and ready classes), and the small «pd» SDK the game talks to.

   game: { kind: 'game', engine: 'html', slug: 'g-…', title, en, sub, icon, grp: 'pgg', look: { c, hex },
           add: { board }, ext: { html, files (how many were packed), shape ('tall'|'wide'|'square'), hash, checked, auto } }

   «الربط التلقائي» (owner, 2026-12-14: «الموقع لما يستقبل القالب، يحط pd حسب قوانينه»): a game that never calls pd still
   gets its score and its end to the site. detectHooks() reads the code for the score variable (score, points, game.score…),
   the function that ends the game (gameOver, endGame, showResult…, only ones the page can replace: function declarations,
   var or window.x) and the words the game shows at its end («انتهت اللعبة», «Game Over»…). The developer can change
   them in the maker (ext.auto = { on, score, end, words }); the SDK then reads the score every 0.4 s (pd.score), and on
   the end function or the end words sends pd.end(score). A game that calls pd.score / pd.end itself turns this off. */

import { unzipSync, strFromU8 } from 'fflate';
import { lineIcon } from '../lineIcons.js';

/* «وين بتبين» (owner, 2026-12-14: «نسوي هاد الاشي للتحديات برضو… 1 و 2»): an uploaded game can be a card on /games
   ('pgg'), a whole challenge with its card in a year on /challenges ('pgy12' | 'pgy34' | 'pgy5', played at /c/<slug>),
   or a game inside a challenge ('pgx' with `for` = that challenge's key; components/AttachedGames.jsx puts a
   «ألعاب إضافية» button in that challenge's tab bar). XG_TARGETS are the site's own challenges and the routes they open on. */
export const PLACES = [['pgg', 'لعبة بقسم الألعاب'], ['pgx', 'لعبة جوّا تحدي'], ['pgy12', 'تحدي كامل: السنة الأولى والثانية'], ['pgy34', 'تحدي كامل: السنة الثالثة والرابعة'], ['pgy5', 'تحدي كامل: السنة الخامسة']];
export { XG_TARGETS, xgKeyOf } from '@/lib/builder/xgTargets';
export const isChal = (g) => /^pgy/.test((g && g.grp) || '');

export const EXT_MAX = 1700000;   // the whole game in the worker's 1.8 MB row, with room for its name and settings
export const SHAPES = [['tall', 'طولية (جوال)'], ['wide', 'عرضية'], ['square', 'مربّعة']];
const FONT = 'https://fonts.googleapis.com/css2?family=Readex+Pro:wght@300;400;600;700&family=Cairo:wght@400;700;900&display=swap';
export const CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' data: blob:",
  "style-src 'unsafe-inline' data: https://fonts.googleapis.com",
  'font-src data: https://fonts.gstatic.com',
  'img-src data: blob:', 'media-src data: blob:', 'connect-src data: blob:', 'worker-src data: blob:', 'child-src data: blob:',
  "form-action 'none'", "base-uri 'none'",
].join('; ');

/* ---------- the rules a developer reads (the «قوانين» page and the list of checks) ----------
   must: publishing waits until it passes · should: a warning the owner sees · info: no check, how it works */
export const EXT_RULES = [
  ['file', 'must', 'ملف HTML واحد، أو ملف zip فيه index.html وكل ملفات اللعبة (صور، أصوات، CSS، JS).'],
  ['size', 'must', 'حجم اللعبة كلها أقل من 1.7 MB بعد ما الموقع يجمّعها (الصور والأصوات جوّاها). صغّر الصور وخلّي الأصوات قصيرة.'],
  ['ext', 'must', 'كل ملفاتها جوّاها: ولا مكتبة ولا صورة ولا خط من رابط برّا (CDN، صور من النت). اللي من برّا ما رح ينفتح. خط الموقع بييجي لحاله.'],
  ['net', 'must', 'ما بتتصل بالنت: لا fetch لمواقع، لا WebSocket، لا إعلانات ولا تتبّع. اللعبة كلها بتشتغل على جهاز الطالب.'],
  ['run', 'must', 'بتفتح بدون أخطاء (الموقع بيشغّلها 5 ثواني وبيسجّل أي خطأ).'],
  ['fit', 'must', 'بتنعرض صح على الجوال بعرض 390px بدون ما الصفحة تتحرّك لليمين والشمال.'],
  ['name', 'must', 'إلها اسم عربي وأيقونة من الأيقونات الخطّية.'],
  ['end', 'should', 'النتيجة بتوصل للموقع عشان تنحفظ أحسن نتيجة وتطلع لوحة المتصدرين: يا إما اللعبة بتنادي pd.end(النتيجة) لما تخلص، يا إما الموقع بيربطها لحاله إذا لقى متغير النتيجة (مثل score) ونهاية اللعبة (دالة مثل gameOver، أو كلمة بتطلع بالآخر مثل «انتهت اللعبة»).'],
  ['modal', 'should', 'بدون alert وconfirm وprompt: رسالة جوّا الصفحة. (الموقع بيحوّل alert لرسالة صغيرة، وconfirm بيرجّع «أه» دايماً.)'],
  ['kit', 'should', 'ألوانها من ألوان الموقع: var(--pd-bg) وvar(--pd-text) وvar(--pd-c)، وأزرار .pd-btn و.pd-opt، عشان تتغيّر مع ثيم الطالب (فاتح، داكن، غروب).'],
  // owner: «بتقدر تحط تعديل الخط بالبرومبت تبع صفحة أول لعبة من برا او حتى تحدي من برا»
  ['font', 'info', 'حجم الخط زي الموقع: النص العادي 15px، الصغير 13px، عناوين الكروت والأقسام 17px، العناوين 20px، وعنوان الشاشة 26px. بلاش خطوط أكبر من هيك، إلا رقم كبير زي النقاط أو المؤقت.'],
  ['emoji', 'should', 'بدون إيموجي ملوّنة: أيقونات خطّية (SVG) زي باقي الموقع.'],
  ['chal', 'should', 'التحدي الكامل (إذا اخترت إنه يطلع بالتحديات) فيه شرح بأقسام وأسئلة، زي اللي بيطلّعه «برومبت التحدي»: كل قسم عنوانه عربي وتحته الإنجليزي، سطر «الفكرة»، ونقاط قصيرة، والأسئلة بشرح للجواب.'],
  ['save', 'info', 'الحفظ: pd.save(كائن) وpd.load()، أو localStorage عادي. الموقع بيحفظه للطالب على جهازه.'],
  ['rtl', 'info', 'النص العربي من اليمين لليسار: إذا فيها عربي وما حطيت dir، الموقع بيحط dir="rtl" لحاله.'],
  ['safe', 'info', 'اللعبة بتشتغل معزولة: ما بتشوف حسابات الطلاب ولا تقدّمهم ولا أي إشي بالموقع، وما بتقدر تفتح صفحات أو نوافذ.'],
  ['science', 'info', 'المعلومات العلمية صح ومن سلايدات المادة. صاحب الموقع بيجرّبها وبيراجعها قبل ما ينشرها.'],
  ['touch', 'info', 'أزرار كبيرة كفاية للمس (44px وأكثر)، واللعبة بتشتغل باللمس مش بالكيبورد بس.'],
];
export const RULE_TEXT = Object.fromEntries(EXT_RULES.map(([k, , t]) => [k, t]));
// the same rules said about a whole challenge (/dev/upload/challenge)
const CHAL_TEXT = {
  file: 'ملف HTML واحد، أو ملف zip فيه index.html وكل ملفات التحدي (صور، أصوات، CSS، JS).',
  size: 'حجم التحدي كله أقل من 1.7 MB بعد ما الموقع يجمّعه (الصور والأصوات جوّاه). صغّر الصور وخلّي الأصوات قصيرة.',
  ext: 'كل ملفاته جوّاه: ولا مكتبة ولا صورة ولا خط من رابط برّا (CDN، صور من النت). اللي من برّا ما رح ينفتح.',
  net: 'ما بيتصل بالنت: لا fetch لمواقع، لا WebSocket، لا إعلانات ولا تتبّع.',
  run: 'بيفتح بدون أخطاء (الموقع بيشغّله 5 ثواني وبيسجّل أي خطأ).',
  fit: 'بينعرض صح على الجوال بعرض 390px بدون ما الصفحة تتحرّك لليمين والشمال.',
  name: 'إله اسم عربي وأيقونة من الأيقونات الخطّية.',
  end: 'نتيجة الأسئلة بتوصل للموقع: يا إما بينادي pd.end(النتيجة) لما يخلص الطالب الأسئلة (زي القالب)، يا إما الموقع بيربطها لحاله من متغير النتيجة ونهاية الأسئلة.',
  modal: 'بدون alert وconfirm وprompt: رسالة جوّا الصفحة.',
  kit: 'ألوانه من ألوان الموقع: var(--pd-bg) وvar(--pd-text) وvar(--pd-c)، وأزرار .pd-btn و.pd-opt، عشان يتغيّر مع ثيم الطالب.',
  emoji: 'بدون إيموجي ملوّنة: أيقونات خطّية (SVG) زي باقي الموقع.',
};
export const ruleText = (k, chal) => (chal && CHAL_TEXT[k]) || RULE_TEXT[k];

/* ---------- packing a .zip into one page ---------- */
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', ico: 'image/x-icon',
  mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4', mp4: 'video/mp4', webm: 'video/webm',
  woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', json: 'application/json', txt: 'text/plain',
  css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', wasm: 'application/wasm', glb: 'model/gltf-binary', gltf: 'model/gltf+json' };
const extOf = (p) => (p.split('.').pop() || '').toLowerCase();
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const dataUrl = (p, u8) => `data:${MIME[extOf(p)] || 'application/octet-stream'};base64,${b64(u8)}`;
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const norm = (p) => { const out = []; p.replace(/\\/g, '/').split('/').forEach((x) => { if (!x || x === '.') return; if (x === '..') out.pop(); else out.push(x); }); return out.join('/'); };
const dirOf = (p) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '');
const isRemote = (u) => /^(https?:)?\/\//i.test(u);
const isInline = (u) => /^(data:|blob:|#|javascript:|about:)/i.test(u);

export function packZip(buf) {
  let all;
  try { all = unzipSync(new Uint8Array(buf)); } catch { throw Object.assign(new Error('zip'), { code: 'zip' }); }
  const names = Object.keys(all).filter((p) => !p.endsWith('/') && !/(^|\/)(__MACOSX|\.DS_Store|Thumbs\.db)/.test(p));
  // index.html at the top, or inside the one folder the zip has
  const idx = names.filter((p) => /(^|\/)index\.html?$/i.test(p)).sort((a, b) => a.split('/').length - b.split('/').length)[0]
    || (names.filter((p) => /\.html?$/i.test(p)).length === 1 ? names.find((p) => /\.html?$/i.test(p)) : null);
  if (!idx) throw Object.assign(new Error('noindex'), { code: 'noindex' });
  const root = dirOf(idx);
  const files = {};
  names.forEach((p) => { if (p.startsWith(root)) files[p.slice(root.length)] = all[p]; });
  const text = (p) => strFromU8(files[p]);
  const find = (from, ref) => { if (!ref || isRemote(ref) || isInline(ref)) return null; const p = norm(dirOf(from) + decodeURI(ref.split(/[?#]/)[0])); return files[p] ? p : null; };
  const used = new Set(['index.html']);
  // url(...) inside CSS, resolved against the CSS file's own folder
  const cssUrls = (css, from) => css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, ref) => { const p = find(from, ref); if (!p) return m; used.add(p); return `url("${dataUrl(p, files[p])}")`; })
    .replace(/@import\s+(['"])([^'"]+)\1\s*;?/g, (m, q, ref) => { const p = find(from, ref); if (!p) return m; used.add(p); return cssUrls(text(p), p); });
  const idxName = idx.slice(root.length);
  const doc = new DOMParser().parseFromString(text(idxName), 'text/html');
  doc.querySelectorAll('script[src]').forEach((s) => {
    const p = find(idxName, s.getAttribute('src')); if (!p) return;
    used.add(p); s.removeAttribute('src'); if (s.getAttribute('type') === 'module') s.removeAttribute('type');
    s.textContent = text(p).replace(/<\/script/gi, '<\\/script');
  });
  doc.querySelectorAll('link[rel~="stylesheet"][href]').forEach((l) => {
    const p = find(idxName, l.getAttribute('href')); if (!p) return;
    used.add(p); const st = doc.createElement('style'); st.textContent = cssUrls(text(p), p); l.replaceWith(st);
  });
  doc.querySelectorAll('style').forEach((st) => { st.textContent = cssUrls(st.textContent, idxName); });
  doc.querySelectorAll('[style]').forEach((el) => el.setAttribute('style', cssUrls(el.getAttribute('style'), idxName)));
  doc.querySelectorAll('[src],[href],[poster],[data-src]').forEach((el) => ['src', 'href', 'poster', 'data-src'].forEach((a) => {
    const v = el.getAttribute(a); const p = v && find(idxName, v); if (!p || /\.html?$/i.test(p)) return;
    used.add(p); el.setAttribute(a, dataUrl(p, files[p]));
  }));
  let html = '<!doctype html>\n' + doc.documentElement.outerHTML;
  // paths the code names as text ('img/duck.png', "./sfx/ok.mp3", `level1.json`) become the file itself
  Object.keys(files).filter((p) => !used.has(p) && !/\.html?$/i.test(p)).sort((a, b) => b.length - a.length).forEach((p) => {
    const re = new RegExp(`(['"\`(])(?:\\./)?${reEsc(p)}(['"\`)])`, 'g');
    if (re.test(html)) { used.add(p); const d = dataUrl(p, files[p]); html = html.replace(re, (m, a, b) => a + d + b); }
  });
  return { html, files: used.size, unused: Object.keys(files).filter((p) => !used.has(p) && !/\.(md|txt|html?)$/i.test(p) && !/(^|\/)(license|readme)/i.test(p)) };
}

const stripData = (h) => h.replace(/data:[a-z0-9+.\-/]+;base64,[A-Za-z0-9+/=]+/gi, 'data:');

/* ---------- «الربط التلقائي»: where the game keeps its score and where it ends ---------- */
const ID_PATH = /^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)*$/;
const END_FN = /^(game_?over|end_?game|game_?end|finish(_?game)?|show_?results?|show_?final\w*|show_?score|on_?game_?over|on_?end|lose|win|end_?round|stop_?game)$/i;
export const END_WORDS = ['انتهت اللعبة', 'خلصت اللعبة', 'النتيجة النهائية', 'نتيجتك', 'خسرت', 'فزت', 'game over', 'final score', 'your score', 'you win', 'you lose'];
export const okPath = (v) => !v || ID_PATH.test(v);
export function detectHooks(html) {
  const h = stripData(html || '');
  const code = Array.from(h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)).map((m) => m[1]).join('\n');
  const vars = [], fns = [];
  const add = (a, v) => { if (v && !a.includes(v)) a.push(v); };
  for (const m of code.matchAll(/\b(?:let|var|const)\s+([A-Za-z_$][\w$]*)\s*=\s*[-\d(]/g)) if (/score|point|^pts$|nuqat/i.test(m[1])) add(vars, m[1]);
  for (const m of code.matchAll(/\b(?:window\.)?([A-Za-z_$][\w$]*)\.(score|points)\s*(?:[+\-*]?=|\+\+)/g)) if (m[1] !== 'this') add(vars, `${m[1]}.${m[2]}`);
  vars.sort((a, b) => (/^score$/i.test(b) ? 1 : 0) - (/^score$/i.test(a) ? 1 : 0));
  // only ends the page can wrap: function declarations, var, window.x
  for (const m of code.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g)) if (END_FN.test(m[1])) add(fns, m[1]);
  for (const m of code.matchAll(/(?:\bvar\s+|\bwindow\.)([A-Za-z_$][\w$]*)\s*=\s*(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/g)) if (END_FN.test(m[1])) add(fns, m[1]);
  const low = h.toLowerCase();
  const words = END_WORDS.filter((w) => low.includes(w.toLowerCase()));
  return { vars, fns, words, own: /\bpd\.(end|score)\s*\(/.test(code) };
}
// what the site links on its own when a game is uploaded
export function autoOf(html) {
  const d = detectHooks(html);
  return { on: !d.own, score: d.vars[0] || '', end: d.fns[0] || '', words: d.words[0] || '' };
}
// does the game reach the site with its score: its own pd.end, or a link the site can follow
export function linkState(html, auto) {
  const d = detectHooks(html), a = auto || {};
  if (d.own) return ['ok', 'اللعبة بتنادي pd بنفسها.'];
  if (a.on && a.score && (a.end || a.words)) return ['ok', `الموقع ربطها لحاله: النتيجة من ${a.score}، والنهاية ${a.end ? `لما تشتغل ${a.end}()` : `لما تطلع «${a.words}»`}.`];
  if (a.on && (a.end || a.words)) return ['warn', 'الموقع بيعرف إمتى بتخلص، بس ما لقى متغير النتيجة: اكتب اسمه تحت «ربط النتيجة».'];
  return ['warn', 'ما لقينا pd.end ولا متغير نتيجة ونهاية يربطهم الموقع: ما رح تنحفظ نتيجة ولا تطلع لوحة المتصدرين.'];
}

/* ---------- the checks that read the file (the running ones are in the maker) ---------- */
export function staticChecks(html) {
  const h = stripData(html || '');
  const out = {};
  out.file = /<(body|div|canvas|script|main|svg)[\s>]/i.test(h) ? ['ok'] : ['bad', 'ما لقينا صفحة HTML فيها لعبة.'];
  const size = (html || '').length;
  out.size = size <= EXT_MAX ? ['ok', `${Math.round(size / 1000)} KB`] : ['bad', `${Math.round(size / 1000)} KB، والحد 1700 KB.`];
  const remote = new Set();
  [/<(?:script|img|audio|video|source|iframe|embed|object|track|input)\b[^>]*\ssrc\s*=\s*["']?((?:https?:)?\/\/[^"'\s>]+)/gi,
    /<link\b[^>]*\shref\s*=\s*["']?((?:https?:)?\/\/[^"'\s>]+)/gi,
    /url\(\s*["']?((?:https?:)?\/\/[^"')\s]+)/gi, /@import\s+["']((?:https?:)?\/\/[^"']+)/gi]
    .forEach((re) => { let m; while ((m = re.exec(h))) { if (!/fonts\.(googleapis|gstatic)\.com/i.test(m[1])) remote.add(m[1]); } });
  out.ext = remote.size ? ['bad', `من برّا: ${[...remote].slice(0, 3).join('، ')}${remote.size > 3 ? ` و${remote.size - 3} كمان` : ''}`] : ['ok'];
  const net = [];
  if (/\bfetch\s*\(\s*["'`]\s*(https?:)?\/\//i.test(h)) net.push('fetch');
  if (/new\s+WebSocket\s*\(/i.test(h)) net.push('WebSocket');
  if (/\.open\s*\(\s*["'`](GET|POST|PUT)["'`]\s*,\s*["'`](https?:)?\/\//i.test(h)) net.push('XMLHttpRequest');
  if (/sendBeacon\s*\(|new\s+EventSource\s*\(/i.test(h)) net.push('sendBeacon/EventSource');
  if (/googletagmanager|google-analytics|gtag\(|adsbygoogle|facebook\.net|hotjar/i.test(h)) net.push('إعلانات أو تتبّع');
  out.net = net.length ? ['bad', `فيها: ${net.join('، ')}`] : ['ok'];
  out.end = /\bpd\.end\s*\(/.test(h) ? ['ok'] : ['warn', 'ما لقينا pd.end(…): ما رح تنحفظ نتيجة ولا تطلع لوحة المتصدرين.'];
  out.modal = /\b(alert|confirm|prompt)\s*\(/.test(h.replace(/\/\/[^\n]*/g, '')) ? ['warn', 'فيها alert أو confirm أو prompt.'] : ['ok'];
  out.kit = /var\(\s*--pd-/.test(h) || /class\s*=\s*["'][^"']*\bpd-(btn|opt|card)\b/.test(h) ? ['ok'] : ['warn', 'ما بتستعمل ألوان الموقع، فما رح تتغيّر مع الثيم.'];
  out.emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(h) ? ['warn', 'فيها إيموجي ملوّنة: الموقع بيستعمل أيقونات خطّية.'] : ['ok'];
  return out;
}
// «تحدي كامل»: at least two section headings and some questions (choices) in the page
export function chalCheck(html) {
  const h = stripData(html || '');
  const heads = (h.match(/<h[23][\s>]/gi) || []).length + (h.match(/class\s*=\s*["'][^"']*\bpd-sec\b/gi) || []).length;
  const qs = /\bpd-opt\b|<button[\s>]|type=["']radio/i.test(h);
  return heads >= 2 && qs ? ['ok'] : ['warn', heads < 2 ? 'ما لقينا أقسام شرح (عناوين h2 أو h3، أو .pd-sec).' : 'ما لقينا أسئلة بخيارات.'];
}
// the checks that stop publishing, and the ones that are only warnings
export const MUST = EXT_RULES.filter((r) => r[1] === 'must').map((r) => r[0]);
export function verdict(res) {
  const bad = MUST.filter((k) => !res[k] || res[k][0] !== 'ok');
  const warn = EXT_RULES.filter((r) => r[1] === 'should' && res[r[0]] && res[r[0]][0] !== 'ok').map((r) => r[0]);
  return { ok: bad.length === 0, bad, warn };
}
export function hashOf(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ':' + s.length; }

/* ---------- the site's line icons inside the frame (owner, 2026-12-17: «المفروض الموقع يلبسها ثيماته والايموجيات؟») ----------
   Every emoji in the page's code (its HTML and its scripts) that has a line icon in lib/lineIcons.js is drawn as that
   icon, in the text colour, like the rest of the site; one with no icon stays as it is. The emoji itself stays in the
   page, visually hidden inside the icon (.pdi-t), so a game that compares textContent or innerText still finds it.
   Runs on load and on every change the page makes (MutationObserver). Not inside canvas, inputs or editable text. */
const ICON_RE = /(?:\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*)/gu;
const ICON_CSS = '.pdi-w{position:relative;display:inline-flex;align-items:center;justify-content:center;vertical-align:-.16em;line-height:1}'
  + '.pdi-w>svg{width:1.15em;height:1.15em;flex:none}.pdi-t{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}';
const ICON_JS = `(function(){var M=__M__,K=Object.keys(M);if(!K.length)return;K.sort(function(a,b){return b.length-a.length});
function esc(k){return Array.from(k).map(function(c){return c.replace(/[.*+?^\${}()|[\\]\\\\]/g,'\\\\$&')+'\\\\uFE0F?'}).join('')}
var RE=new RegExp(K.map(esc).join('|'),'g'),SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,OPTION:1,SELECT:1,TITLE:1,NOSCRIPT:1,CANVAS:1};
function txt(t){var p=t.parentNode;if(!p||p.nodeType!==1||SKIP[p.nodeName]||(p.closest&&p.closest('svg,.pdi-w,[contenteditable=""],[contenteditable="true"]')))return;
var v=t.nodeValue;RE.lastIndex=0;if(!v||!RE.test(v))return;RE.lastIndex=0;var f=document.createDocumentFragment(),last=0,m;
while((m=RE.exec(v))){if(m.index>last)f.appendChild(document.createTextNode(v.slice(last,m.index)));
var w=document.createElement('span'),h=document.createElement('span');w.className='pdi-w';h.className='pdi-t';h.textContent=m[0];w.appendChild(h);
w.insertAdjacentHTML('beforeend',M[m[0].replace(/\\uFE0F/g,'')]||'');f.appendChild(w);last=m.index+m[0].length}
if(last<v.length)f.appendChild(document.createTextNode(v.slice(last)));p.replaceChild(f,t)}
function walk(n){if(!n)return;if(n.nodeType===3){txt(n);return}if(n.nodeType!==1||SKIP[n.nodeName])return;
var w=document.createTreeWalker(n,4,null),l=[],t;while((t=w.nextNode()))l.push(t);for(var i=0;i<l.length;i++)txt(l[i])}
function start(){walk(document.body);try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var x=ms[i];
if(x.type==='characterData')txt(x.target);else for(var j=0;j<x.addedNodes.length;j++)walk(x.addedNodes[j])}})
.observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()})();`;
// the icons the page's own code uses, and the script that draws them (empty when it uses none)
export function iconTail(html) {
  const map = {};
  for (const m of String(html || '').matchAll(ICON_RE)) {
    const k = m[0].replace(/\uFE0F/g, '');
    if (!(k in map)) { const svg = lineIcon(m[0]); if (svg) map[k] = svg; }
  }
  if (!Object.keys(map).length) return '';
  return `<style id="pd-icons">${ICON_CSS}</style><script>${ICON_JS.replace('__M__', () => JSON.stringify(map).replace(/</g, '\\u003c'))}</script>`;
}

/* ---------- the page the game plays in ---------- */
// the site's colours as variables, read from the site at this moment (light, dark or «غروب»), plus the game's colour
export function siteTheme(color) {
  const cs = typeof window !== 'undefined' ? getComputedStyle(document.documentElement) : null;
  const v = (k, d) => ((cs && cs.getPropertyValue(k)) || '').trim() || d;
  const light = typeof document !== 'undefined' && document.documentElement.classList.contains('pd-light');
  return { bg: v('--pd-bg', '#07120D'), text: v('--pd-text', '#ffffff'), muted: v('--pd-muted', 'rgba(255,255,255,.68)'), card: v('--pd-glass-2', 'rgba(255,255,255,.08)'),
    line: v('--pd-line-2', 'rgba(255,255,255,.16)'), c: color || v('--pd-accent', '#34D399'), dark: !light,
    // the site's button shine (owner, 2026-12-19: «الوان الازرار لازم تكون بلمعة زي باقي الموقع»): gold in «غروب», green in the other two
    shine: v('--pd-shine', ''), ink: v('--pd-shine-ink', ''), edge: v('--pd-shine-edge', '') };
}
/* text-size-adjust (owner, 2026-12-18: «ليه بالمعاينة الخط كبير اكبر من الموقع»): the site is laid out wider than a phone and scaled
   down (index.html), and on such pages Chrome on Android enlarges long text by itself (font boosting) — inside these frames too.
   100% keeps every frame's text at the size its CSS asks for, like the rest of the site. */
export const PD_KIT = (t) => `:root{--pd-bg:${t.bg};--pd-text:${t.text};--pd-muted:${t.muted};--pd-card:${t.card};--pd-line:${t.line};--pd-c:${t.c};--pd-shine:${t.shine || t.c};--pd-shine-ink:${t.ink || '#06120c'};--pd-shine-edge:${t.edge || 'transparent'};--pd-ok:#34d399;--pd-bad:#f87171;--pd-r:14px;color-scheme:${t.dark ? 'dark' : 'light'}}
:where(*,*::before,*::after){box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
:where(html,body){margin:0;min-height:100%;background:var(--pd-bg);color:var(--pd-text);font-family:'Readex Pro','Cairo',system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
:where(.pd-wrap){max-width:560px;margin:0 auto;padding:16px;display:flex;flex-direction:column;gap:12px}
:where(.pd-title){margin:0;font-size:22px;font-weight:800}
:where(.pd-muted){color:var(--pd-muted)}
:where(.pd-card){background:var(--pd-card);border:1px solid var(--pd-line);border-radius:18px;padding:16px}
:where(.pd-hud){display:flex;align-items:center;gap:10px;font-weight:800}
:where(.pd-chip){display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--pd-c) 18%,transparent);color:var(--pd-c);font-size:12px;font-weight:800}
:where(.pd-btn){display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:48px;padding:0 20px;border:0;border-radius:var(--pd-r);background:var(--pd-shine);color:var(--pd-shine-ink);box-shadow:inset 0 1px 0 var(--pd-shine-edge),0 6px 16px -10px rgba(0,0,0,.6);font:inherit;font-weight:800;cursor:pointer}
:where(.pd-btn.ghost){background:transparent;color:var(--pd-text);border:1px solid var(--pd-line)}
:where(.pd-opt){display:block;width:100%;min-height:52px;padding:10px 14px;border-radius:var(--pd-r);border:1px solid var(--pd-line);background:var(--pd-card);color:var(--pd-text);font:inherit;font-weight:700;text-align:start;cursor:pointer}
:where(.pd-opt.ok){border-color:var(--pd-ok);background:color-mix(in srgb,var(--pd-ok) 16%,transparent)}
:where(.pd-opt.bad){border-color:var(--pd-bad);background:color-mix(in srgb,var(--pd-bad) 16%,transparent)}
:where(.pd-bar){height:6px;border-radius:999px;background:var(--pd-card);overflow:hidden}
:where(.pd-bar > i){display:block;height:100%;background:var(--pd-c)}
:where(.pd-ico){width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
:where(.pd-sec){background:var(--pd-card);border:1px solid var(--pd-line);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:8px}
:where(.pd-sec > h2,.pd-sec > h3){margin:0;font-size:18px;font-weight:800}
:where(.pd-en){direction:ltr;text-align:end;color:var(--pd-muted);font-size:12.5px}
:where(.pd-idea){padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--pd-c) 12%,transparent);border-inline-start:3px solid var(--pd-c);font-weight:700}
:where(.pd-pts){margin:0;padding-inline-start:18px;display:flex;flex-direction:column;gap:4px;line-height:1.7}
:where(.pd-why){padding:10px 12px;border-radius:12px;background:var(--pd-card);border:1px dashed var(--pd-line);font-size:14px;line-height:1.7}
:where(.pd-tabs){display:flex;gap:6px;overflow-x:auto;padding:4px;border-radius:14px;background:var(--pd-card);border:1px solid var(--pd-line)}
:where(.pd-tabs > button){flex:none;min-height:40px;padding:0 14px;border:0;border-radius:10px;background:transparent;color:var(--pd-muted);font:inherit;font-weight:800;cursor:pointer}
:where(.pd-tabs > button.on){background:var(--pd-c);color:#06120c}`;

/* «pd»: what the game can call. Everything goes to the site by postMessage; storage lives in the page (the sandbox has
   none) and is handed back by the site the next time. Written as plain ES5 so any game can use it. */
const SDK = `(function(){var P=window.parent,I=__INIT__,D=I.save||{},M={},tm,manual=0;
function post(t,x){try{P.postMessage({pd:1,t:t,x:x},'*')}catch(e){}}
function flush(){clearTimeout(tm);tm=setTimeout(function(){post('save',D)},150)}
function mk(o,f){return{getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(o,k)?o[k]:null},setItem:function(k,v){o[String(k)]=String(v);f&&f()},removeItem:function(k){delete o[String(k)];f&&f()},clear:function(){for(var k in o)delete o[k];f&&f()},key:function(i){return Object.keys(o)[i]||null},get length(){return Object.keys(o).length}}}
try{Object.defineProperty(window,'localStorage',{value:mk(D,flush),configurable:true})}catch(e){}
try{Object.defineProperty(window,'sessionStorage',{value:mk(M),configurable:true})}catch(e){}
window.alert=function(m){post('say',String(m).slice(0,200))};window.confirm=function(){return true};window.prompt=function(m,d){return d==null?'':String(d)};
window.addEventListener('error',function(e){post('error',String(e.message||'خطأ').slice(0,200)+(e.lineno?' (سطر '+e.lineno+')':''))});
window.addEventListener('unhandledrejection',function(e){var r=e.reason;post('error',String((r&&r.message)||r).slice(0,200))});
window.pd={theme:I.theme,lang:'ar',test:!!I.test,
score:function(n){manual=1;post('score',Math.round(+n||0))},end:function(n){manual=1;post('end',Math.round(+n||0))},ready:function(){post('ready')},
save:function(o){window.localStorage.setItem('__pd',JSON.stringify(o))},load:function(){try{return JSON.parse(window.localStorage.getItem('__pd')||'null')}catch(e){return null}}};
window.addEventListener('load',function(){post('load');setTimeout(function(){var d=document.documentElement,b=document.body;post('fit',{w:Math.max(d.scrollWidth,b?b.scrollWidth:0),vw:window.innerWidth})},700)});
if(I.probe){window.addEventListener('load',function(){setTimeout(function(){var N=I.probe,F={},O={},k;
for(var i=0;i<N.length;i++){try{var v=(0,eval)('typeof '+N[i]+'!=="undefined"?'+N[i]+':undefined');if(v&&typeof v==='object')F[N[i]]=v}catch(e){}}
try{Object.keys(window).forEach(function(k){if(F[k])return;try{var v=window[k];if(Array.isArray(v)&&v.length&&v.length<3000&&v[0]&&typeof v[0]==='object')F[k]=v}catch(e){}})}catch(e){}
for(k in F){try{O[k]=JSON.parse(JSON.stringify(F[k]))}catch(e){}}
post('probe',{vars:O,html:(document.body?document.body.innerHTML:'').slice(0,800000)})},600)})}
var A=I.auto,RX=/^[A-Za-z_$][\\w$]*(\\.[A-Za-z_$][\\w$]*)*$/;
if(A&&A.on){var last=null,done=0;
var read=function(){if(!A.score||!RX.test(A.score))return NaN;try{var v=(0,eval)(A.score);return typeof v==='number'?v:parseFloat(v)}catch(e){return NaN}};
var fin=function(n){if(manual||done)return;var s=read();if(!isFinite(s))s=n;if(!isFinite(s))s=0;done=1;post('end',Math.round(s))};
setInterval(function(){if(manual)return;var s=read();if(isFinite(s)&&s!==last){if(done&&s<(last||0))done=0;last=s;post('score',Math.round(s))}},400);
var wrap=function(){if(!A.end||!/^[A-Za-z_$][\\w$]*$/.test(A.end))return;var f=window[A.end];if(typeof f!=='function'||f.__pd)return;var g=function(){var r=f.apply(this,arguments);setTimeout(function(){fin(NaN)},0);return r};g.__pd=1;try{window[A.end]=g}catch(e){}};
document.addEventListener('DOMContentLoaded',wrap);window.addEventListener('load',wrap);
if(A.words){var W=String(A.words).toLowerCase(),seen=0;
var look=function(){if(manual||!document.body)return;var t=(document.body.innerText||'').toLowerCase().replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-1632});var k=t.indexOf(W);if(k>=0&&!seen){seen=1;var m=t.slice(k+W.length).match(/-?\\d+(\\.\\d+)?/);fin(m?+m[0]:NaN)}else if(k<0&&seen){seen=0;done=0}};
window.addEventListener('load',function(){try{new MutationObserver(look).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}look()})}}
})();`;

const attrs = (el) => Array.from(el.attributes).map((a) => `${a.name}="${a.value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`).join(' ');
/* the game's own page, ready for <iframe srcdoc sandbox="allow-scripts …"> */
// probe (2026-12-14, «ارفع تحدي من برّا الموقع»): a list of variable names; the page posts back the data it keeps and its body
// keep / csp / extra / tail (2026-12-14, «صفحة من برّا», lib/builder/xpage.js): outside addresses to keep (a RegExp), CSP parts
// to swap ({img}), a script after pd, and HTML at the end of the body (the site's look, after the page's own styles)
export function buildDoc(html, { theme, save, test, auto, probe, keep, csp, extra, tail } = {}) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  doc.querySelectorAll('meta[http-equiv], base, link[rel~="preconnect"], link[rel~="dns-prefetch"], link[rel~="prefetch"], link[rel~="preload"]').forEach((n) => n.remove());
  // a file from outside never loads (CSP), and is taken out so the browser doesn't even ask for it ahead (preload scanner)
  doc.querySelectorAll('[src],[href],[poster],[srcset],object[data]').forEach((el) => ['src', 'href', 'poster', 'srcset', 'data'].forEach((a) => {
    const v = el.getAttribute(a);
    if (v && /(^|[\s,])(https?:)?\/\//i.test(v) && !/fonts\.(googleapis|gstatic)\.com/i.test(v) && !(keep && keep.test(v.trim())) && el.tagName !== 'A') { el.removeAttribute(a); el.setAttribute('data-pd-blocked', a); if (el.tagName === 'IFRAME' && a === 'src') el.setAttribute('data-pd-src', v.slice(0, 400)); }
  }));
  const own = doc.documentElement.getAttribute('dir');
  const dir = own || (/[؀-ۿ]/.test(doc.body ? doc.body.textContent : '') ? 'rtl' : 'ltr');
  const a = auto && auto.on ? { on: 1, score: okPath(auto.score) ? auto.score || '' : '', end: /^[A-Za-z_$][\w$]*$/.test(auto.end || '') ? auto.end : '', words: String(auto.words || '').slice(0, 60) } : null;
  const init = JSON.stringify({ theme: theme || siteTheme(), save: save || {}, test: !!test, auto: a, probe: Array.isArray(probe) ? probe.filter((n) => /^[A-Za-z_$][\w$]*$/.test(n)) : null }).replace(/</g, '\\u003c');
  return `<!doctype html><html lang="${doc.documentElement.getAttribute('lang') || 'ar'}" dir="${dir}"><head><meta charset="utf-8">`
    + `<meta http-equiv="Content-Security-Policy" content="${csp && csp.img ? CSP.replace('img-src data: blob:', csp.img) : CSP}">`
    + '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
    + `<link rel="stylesheet" href="${FONT}"><style id="pd-kit">${PD_KIT(theme || siteTheme())}</style>`
    + `<script>${SDK.replace('__INIT__', init)}</script>${extra ? `<script>${extra}</script>` : ''}${doc.head ? doc.head.innerHTML : ''}</head>`
    + `<body ${doc.body ? attrs(doc.body) : ''}>${doc.body ? doc.body.innerHTML : ''}${tail || ''}</body></html>`;
}
export const SANDBOX = 'allow-scripts allow-forms allow-pointer-lock';
export const isExt = (g) => !!g && g.engine === 'html';

/* «قالب التحدي» became «برومبت التحدي» (owner, 2026-12-14: «استبدل قالب التحدي الجاهز، وسوي برومبت كامل لكيف ينبني
   التحدي بكل التفاصيل»): lib/builder/chalPrompt.md, given to an AI with the slides; see lib/builder/chalPrompt.js. */

/* ---------- a ready game to start from (the «حمّل القالب» button) ---------- */
export const EXT_TEMPLATE = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>اختار الصنف الصح</title>
<!-- قالب PharmaDuck: الألوان والأزرار من الموقع (var(--pd-…) و.pd-btn و.pd-opt)، فبتتغيّر مع ثيم الطالب.
     القوانين: ملف واحد أو zip فيه index.html، كل الملفات جوّا، بدون نت، وبتنادي pd.end(النتيجة) بالآخر. -->
<style>
  .q { font-size: 18px; font-weight: 800; margin: 4px 0 0 }
  .opts { display: grid; gap: 8px }
  .end { text-align: center }
</style>
</head>
<body>
<main class="pd-wrap" id="app"></main>
<script>
  // برّا الموقع (على جهازك) ما في pd، فهاد السطر بيخلّي القالب يشتغل كمان. جوّا الموقع pd الحقيقية بتشتغل.
  window.pd = window.pd || { score: function () {}, end: function () {}, ready: function () {}, save: function (o) { try { localStorage.setItem('pd', JSON.stringify(o)); } catch (e) {} }, load: function () { try { return JSON.parse(localStorage.getItem('pd') || 'null'); } catch (e) { return null; } } };
  var QS = [
    { q: 'Atorvastatin', o: ['Statin', 'ACE inhibitor', 'Beta blocker'], a: 0 },
    { q: 'Lisinopril', o: ['Statin', 'ACE inhibitor', 'PPI'], a: 1 },
    { q: 'Omeprazole', o: ['PPI', 'H2 blocker', 'Antacid'], a: 0 },
    { q: 'Metoprolol', o: ['ARB', 'Beta blocker', 'Diuretic'], a: 1 }
  ];
  var app = document.getElementById('app'), i = 0, score = 0, best = (pd.load() || {}).best || 0;
  var ICON = '<svg class="pd-ico" viewBox="0 0 24 24"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>';
  function show() {
    if (i >= QS.length) return finish();
    var r = QS[i];
    app.innerHTML = '<div class="pd-hud"><span class="pd-chip">' + (i + 1) + ' / ' + QS.length + '</span><span>النقاط: ' + score + '</span></div>'
      + '<div class="pd-card">' + ICON + '<p class="pd-muted">شو صنف هالدواء؟</p><p class="q" dir="ltr">' + r.q + '</p></div>'
      + '<div class="opts">' + r.o.map(function (o, k) { return '<button class="pd-opt" dir="ltr" data-k="' + k + '">' + o + '</button>'; }).join('') + '</div>';
    app.querySelectorAll('.pd-opt').forEach(function (b) { b.onclick = function () { pick(+b.dataset.k, b); }; });
  }
  function pick(k, b) {
    var r = QS[i], ok = k === r.a;
    b.classList.add(ok ? 'ok' : 'bad');
    if (!ok) app.querySelectorAll('.pd-opt')[r.a].classList.add('ok');
    if (ok) { score += 10; pd.score(score); }
    app.querySelectorAll('.pd-opt').forEach(function (x) { x.disabled = true; });
    setTimeout(function () { i++; show(); }, 700);
  }
  function finish() {
    if (score > best) { best = score; pd.save({ best: best }); }
    pd.end(score);
    app.innerHTML = '<div class="pd-card end"><h1 class="pd-title">' + score + ' نقطة</h1><p class="pd-muted">أحسن نتيجة: ' + best + '</p>'
      + '<button class="pd-btn" id="again">كمان مرة</button></div>';
    document.getElementById('again').onclick = function () { i = 0; score = 0; show(); };
  }
  pd.ready();
  show();
</script>
</body>
</html>
`;
