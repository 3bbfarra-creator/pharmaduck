/* «صحّح سؤال أو شرح» in «وضع التعديل» (owner, 2026-12-13): a developer corrects a question, an option, an explanation
   or any line of a challenge's «شرح» from the site, and changes which option is right — no new build, for every
   challenge engine at once. Two kinds of change (kept by lib/tweaks.js like everything else, draft first):
     q:<id>   {data: {from, to}}            a text: every place that shows `from` shows `to`
     qa:<id>  {data: {q, right}}            an answer: the question whose text is `q` gets `right` (an option's text) as right
   How it reaches the challenges (they are plain-JS files with their data on window.PD_*):
     1. applyFixes() walks the PD_* data right after each challenge script loads (App.jsx loadScript) and changes the
        strings and the answer index in place, before the challenge reads them;
     2. a text that a challenge keeps somewhere else is still caught on the screen: a watcher replaces it as it appears.
   findInData() is the search of the fix sheet (components/QuestionFix.jsx). */
import { twNow } from '@/lib/tweaks';

export const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const ANS_KEYS = ['a', 'ans', 'answer', 'c', 'correct', 'k', 'r', 'right'];
const OPT_KEYS = ['o', 'opts', 'options', 'ch', 'choices', 'answers'];
const Q_KEYS = ['q', 'question', 'stem', 't', 'text'];
const plain = (x) => x && typeof x === 'object' && (Array.isArray(x) || Object.getPrototypeOf(x) === Object.prototype);

function roots() {
  const out = [];
  for (const k of Object.keys(window)) {
    if (!/^PD_/.test(k)) continue;
    try { const v = window[k]; if (plain(v)) out.push([k, v]); } catch { /* getter */ }
  }
  return out;
}

// every plain array/object under the PD_* data (depth-limited; functions and DOM nodes are never entered)
function walk(fn) {
  const seen = new WeakSet();
  const go = (v, depth) => {
    if (!plain(v) || seen.has(v) || depth > 8) return;
    seen.add(v);
    fn(v);
    if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) go(v[i], depth + 1); }
    else for (const k of Object.keys(v)) go(v[k], depth + 1);
  };
  for (const [, v] of roots()) go(v, 0);
}

// a question inside an object ({q, o:[…], a}) or a row ([…, q, [options], answer, …])
export function asQuestion(v) {
  if (Array.isArray(v)) {
    for (let i = 0; i + 2 < v.length; i++) {
      if (typeof v[i] === 'string' && Array.isArray(v[i + 1]) && v[i + 1].length >= 2 && v[i + 1].every((x) => typeof x === 'string')
        && Number.isInteger(v[i + 2]) && v[i + 2] >= 0 && v[i + 2] < v[i + 1].length) {
        return { q: v[i], opts: v[i + 1], ans: v[i + 2], set: (n) => { v[i + 2] = n; } };
      }
    }
    return null;
  }
  const qk = Q_KEYS.find((k) => typeof v[k] === 'string' && v[k].length > 3);
  const ok = OPT_KEYS.find((k) => Array.isArray(v[k]) && v[k].length >= 2 && v[k].every((x) => typeof x === 'string'));
  if (!qk || !ok) return null;
  const ak = ANS_KEYS.find((k) => Number.isInteger(v[k]) && v[k] >= 0 && v[k] < v[ok].length);
  if (!ak) return null;
  return { q: v[qk], opts: v[ok], ans: v[ak], set: (n) => { v[ak] = n; } };
}

// the fixes this visitor sees (published, plus drafts for a developer)
export function currentFixes(tw = twNow()) {
  const text = [], ans = [];
  for (const [k, x] of Object.entries(tw || {})) {
    if (!x || x.gone || !x.data) continue;
    if (k.startsWith('q:') && x.data.from && typeof x.data.to === 'string') text.push({ from: norm(x.data.from), to: x.data.to });
    if (k.startsWith('qa:') && x.data.q && x.data.right) ans.push({ q: norm(x.data.q), right: norm(x.data.right) });
  }
  return { text, ans };
}

const swap = (s, text) => {
  const n = norm(s);
  for (const f of text) {
    if (n === f.from) return f.to;
    if (f.from.length >= 15 && n.includes(f.from)) return n.split(f.from).join(f.to);
  }
  return s;
};

// is `cur` (maybe already corrected) the text `orig` the fix was made for?
const same = (cur, orig, text) => {
  const n = norm(cur);
  return n === orig || norm(swap(cur, text)) === orig || text.some((f) => f.from === orig && norm(f.to) === n);
};
// returns how many places were changed (so the sheet can say whether an answer could be changed)
export function applyFixes(tw) {
  const { text, ans } = currentFixes(tw);
  if (!text.length && !ans.length) return { text: 0, ans: 0 };
  let nt = 0, na = 0;
  walk((v) => {
    if (ans.length) {
      const Q = asQuestion(v);
      if (Q) {
        for (const a of ans) {
          if (!same(Q.q, a.q, text)) continue;
          const i = Q.opts.findIndex((o) => same(o, a.right, text));
          if (i >= 0) { if (Q.ans !== i) Q.set(i); na++; }
        }
      }
    }
    if (text.length) {
      const keys = Array.isArray(v) ? v.keys() : Object.keys(v);
      for (const k of keys) {
        if (typeof v[k] !== 'string' || v[k].length < 2) continue;
        const r = swap(v[k], text);
        if (r !== v[k]) { v[k] = r; nt++; }
      }
    }
  });
  watchScreen(text);
  return { text: nt, ans: na };
}

/* the screen: a text a challenge keeps outside window.PD_* is replaced where it shows */
let mo = null, watched = [];
function fixNode(n) {
  if (n.nodeType === 3) {
    const r = swap(n.nodeValue, watched);
    if (r !== n.nodeValue && norm(r) !== norm(n.nodeValue)) n.nodeValue = r;
    return;
  }
  if (n.nodeType !== 1 || n.closest('[data-no-fe],input,textarea,.pd-tw-back')) return;
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
  for (let t = w.nextNode(); t; t = w.nextNode()) fixNode(t);
}
function watchScreen(text) {
  watched = text;
  if (!text.length || typeof MutationObserver === 'undefined') { if (mo) { mo.disconnect(); mo = null; } return; }
  if (!mo) {
    mo = new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'characterData') fixNode(m.target);
        else m.addedNodes.forEach(fixNode);
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  fixNode(document.body);
}

/* the search of the fix sheet: questions (with options and the right one) and any other line, from the loaded data */
export function findInData(query, limit = 25) {
  const k = norm(query).toLowerCase();
  if (k.length < 3) return { qs: [], lines: [] };
  const qs = [], lines = [], seenQ = new Set(), seenL = new Set();
  walk((v) => {
    const Q = asQuestion(v);
    if (Q && qs.length < limit && norm(Q.q).toLowerCase().includes(k) && !seenQ.has(norm(Q.q))) {
      seenQ.add(norm(Q.q));
      qs.push({ q: Q.q, opts: Q.opts.slice(), ans: Q.ans });
    }
    if (lines.length >= limit) return;
    const keys = Array.isArray(v) ? [...v.keys()] : Object.keys(v);
    for (const key of keys) {
      const s = v[key];
      if (typeof s === 'string' && s.length >= 4 && s.length <= 1500 && norm(s).toLowerCase().includes(k) && !seenQ.has(norm(s)) && !seenL.has(norm(s))) {
        seenL.add(norm(s)); lines.push(s);
        if (lines.length >= limit) break;
      }
    }
  });
  return { qs, lines: lines.filter((s) => !seenQ.has(norm(s))) };
}
export const dataLoaded = () => roots().length > 0;
