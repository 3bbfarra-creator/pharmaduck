/* «صحّح سؤال» on an uploaded challenge (owner, 2026-12-19). The challenges uploaded at /dev/upload/challenge live in
   dev_chal (lib/devchal.js), not in window.PD_*, so lib/fixes.js can't reach them. /c/<slug> (CustomChallengePage in
   App.jsx) registers the challenge it shows here while a developer has it open; components/QuestionFix.jsx searches
   it with findBuilt() and saveBuilt() writes the fix straight into the challenge's draft (made from the trial or the
   published one when there is none), and into its trial when it is on trial (the server does that, /dc/save). */
import { getChallenge, saveChallenge } from '@/lib/devchal';

const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase();
let open = null;   // {slug, ch}
export const setOpenBuilt = (slug, ch) => { open = slug && ch ? { slug, ch } : null; };
export const openBuilt = () => open;
const KEYS = [['questions', 'سؤال مرحلة'], ['past', 'سؤال سابق']];
// the questions of the open challenge whose text, options or explanation hold `text`
export function findBuilt(text) {
  const t = norm(text);
  if (!open || t.length < 3) return [];
  const out = [];
  KEYS.forEach(([key, kind]) => (open.ch[key] || []).forEach((q, i) => {
    if ([q.q, ...(q.o || []), q.e].some((x) => norm(x).includes(t))) out.push({ key, kind, i, q });
  }));
  return out.slice(0, 30);
}
const same = (a, b) => norm(a.q) === norm(b.q) && (a.o || []).map(norm).join('|') === (b.o || []).map(norm).join('|');
// writes the question (found again by its text and options in the latest draft) and answers {trial}
export async function saveBuilt(key, oldQ, newQ) {
  if (!open) throw Object.assign(new Error('none'), { code: 'none' });
  const { slug } = open;
  const j = await getChallenge(slug, true);
  const ch = j.ch;
  const list = ch[key] || [];
  const i = list.findIndex((q) => same(q, oldQ));
  if (i < 0) throw Object.assign(new Error('gone'), { code: 'gone' });
  const next = { ...ch, [key]: list.map((q, k) => (k === i ? { ...q, ...newQ } : q)) };
  const r = await saveChallenge(next);
  try { window.dispatchEvent(new CustomEvent('pd:built-saved', { detail: { slug } })); } catch { /* old browser */ }
  return { trial: !!(r && r.trial), was: j.stage };
}
