/* A written answer of the chat made ready for its file: its title, its text without the chat's own marks, and the
   student's lines (name, university number, supervisor, university; owner, 2026-12-22: «ما بيقدر يقله يضيف اسمه أو رقمه
   الجامعي بالملف»). The name stays on the device and in the file: it is never sent with the research request. */
import { topicOf as toolTopic } from '@/lib/duckTools';
import { isAr } from '@/lib/duckDesigns';

/* The «# title» line taken out as the title, the site's section numbers [n] and the chat's own lines («من برّا شرح
   الموقع:», «مش موجود بشرح الموقع.») left out, and in a question-and-answer file any references too (owner, 2026-12-21:
   «مفيش داعي تكتب المراجع جوا الملف الا اذا كان بحث رسمي») */
const REF_H = /^#{1,4}\s*(references?|bibliography|المراجع|المصادر)(?![\p{L}])/iu;
export function paperOf(a, form, marks = false) {
  let title = '';
  const out = [];
  let refs = false;
  for (const ln0 of String(a || '').replace(/\r/g, '').split('\n')) {
    // a formal research cites its References (worker's duckPaper.js), so its marks stay
    const ln = marks && form !== 'qa' ? ln0 : ln0.replace(/\s*\[\d+(?:\s*[,،-]\s*\d+)*\]/g, '');
    const bare = ln.replace(/[*_]/g, '').trim();
    if (!title && /^#\s+/.test(ln)) { title = bare.replace(/^#+\s*/, ''); continue; }
    if (/^(من برّا شرح الموقع|من برا شرح الموقع|مش موجود بشرح الموقع)[.:：]?$/.test(bare)) continue;
    if (/^#{1,4}\s/.test(ln)) refs = REF_H.test(ln);
    if (refs && form === 'qa') continue;
    out.push(ln);
  }
  // the title written without its «#»: a short first line straight before a heading
  if (!title) {
    const at = out.map((x, k) => (x.trim() ? k : -1)).filter((k) => k >= 0);
    const one = at.length > 1 ? out[at[0]].replace(/^#+\s*|\*\*|__/g, '').trim() : '';
    if (one && one.length < 160 && !/[.:،؛]$/.test(one) && !/^[-•|\d]/.test(one) && /^#{1,4}\s/.test(out[at[1]])) { title = one; out.splice(at[0], 1); }
  }
  return { title, text: out.join('\n').replace(/\n{3,}/g, '\n\n').trim() };
}
// a title in the paper's own language: an English paper never gets the words of the student's Arabic message
function titleOf(title, topic, en, or, raw = '') {
  const t = String(title || '').trim();
  if (t && (!en || !/[\u0600-\u06FF]/.test(t))) return t;
  const say = String(topic || '').trim();
  if (!en) return say || or;
  if (say && !raw && !/[\u0600-\u06FF]/.test(say)) return say;
  // the English words of the request itself: the topic has lost its small words
  const run = `${t} \n${raw || say}`.match(/[A-Za-z][A-Za-z0-9 ,'()/-]{3,}/g);
  const best = run && run.map((x) => x.trim()).sort((a, b) => b.length - a.length)[0];
  return best && best.length > 3 ? best[0].toUpperCase() + best.slice(1) : or;
}
const AR1 = /[\u0600-\u06FF]/;
// a name in the other direction is isolated (U+2068…U+2069), or its colon goes to the wrong side
export function coverLines(info, rtl) {
  const i = Object.fromEntries(Object.entries(info || {}).map(([k, v]) => [k, typeof v === 'string' && v && AR1.test(v) !== !!rtl ? `\u2068${v}\u2069` : v]));
  return [i.who && `${rtl ? 'إعداد' : 'Prepared by'}: ${i.who}`, i.num && `${rtl ? 'الرقم الجامعي' : 'Student ID'}: ${i.num}`, i.sup && `${rtl ? 'إشراف' : 'Supervised by'}: ${i.sup}`, i.uni].filter(Boolean);
}
// the message as lib/duckConvert.js convert() takes it
export function paperDoc(m, q = '') {
  const f = m.file ? paperOf(m.a, m.file.form, !!m.file.refs) : { text: m.a };
  const rtl = m.file ? m.file.lang !== 'en' : isAr(m.a.slice(0, 600));
  const topic = (m.file && m.file.topic) || toolTopic(q, m.mode) || q.replace(/\s+/g, ' ').trim();
  return { title: titleOf(f.title, topic, !rtl, rtl ? 'بحث' : 'Research paper', (m.file && m.file.q) || '').slice(0, 160), text: f.text, rtl, cover: coverLines(m.info, rtl), look: m.look || 'site', des: m.des || '' };
}

// the student's lines, remembered for the next paper
const KEY = 'pd_duck_who';
export const lastInfo = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? { who: v.who || '', num: v.num || '', sup: v.sup || '', uni: v.uni || '' } : {}; } catch { return {}; } };
export const keepInfo = (i) => { try { localStorage.setItem(KEY, JSON.stringify({ who: i.who || '', num: i.num || '', sup: i.sup || '', uni: i.uni || '' })); } catch { /* full */ } };

export function saveBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}
