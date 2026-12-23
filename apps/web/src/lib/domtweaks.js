/* «عدّل أي إشي» in «وضع التعديل» (owner, 2026-12-13: «اضافة أيقونة بأي صفحة أو تعديل أي شي بالموقع (ركز على أي شي)»).
   Any text a developer taps on any page — a title, a button, a line, a menu word — can be rewritten, hidden, given a
   line icon (before it, or in place of the icon it has), or get something new next to it (an icon, a word, a link).
   Kept by lib/tweaks.js like the other changes (draft first, the owner publishes), as
     dom:<id>  {title: new text, icon, hidden, data: {route ('/x' or '*' = every page), tag, text (the original), mode
               ('before'|'replace'), add: {icon, text, link}}}
   The page is never rebuilt: the patcher below finds the element by its page, tag and original text, every time the
   page changes (React redraws, a new route), and applies the change to it. Text the page writes itself (a count, a
   name) changes, so an element is found again only while its original text is on the screen. */
import { lineIcon } from '@/lib/lineIcons.js';
import { textId } from '@/lib/tweaks';
import { realPath } from '@/lib/devchal';

export const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const MINE = '[data-twd-own]';
const SKIP = 'script,style,textarea,input,select,.pd-tw-back,.pd-dock,.pd-dock-tip,[data-twd-own]';
export const domTarget = (route, tag, text) => 'dom:' + textId(`${route}|${tag}|${norm(text)}`);

// the text an element shows, without what the patcher added to it
export function ownText(el) {
  let t = '';
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (!n.parentElement.closest(MINE)) t += n.nodeValue;
  return norm(t);
}

// what a tap in «وضع التعديل» points at: the nearest element with a short text of its own
export function pickElement(start) {
  let el = start && start.nodeType === 1 ? start : start && start.parentElement;
  for (let i = 0; el && i < 6; i++, el = el.parentElement) {
    if (el.closest(SKIP) || el === document.body) return null;
    const t = ownText(el);
    if (t && t.length <= 220) return el;
    if (t.length > 220) return null;
  }
  return null;
}

function icon(e, extra = '') {
  const s = document.createElement('span');
  s.setAttribute('data-twd-own', '');
  s.className = 'pd-twd-ic' + extra;
  s.innerHTML = lineIcon(e);   // the site's own drawings, never user text
  return s;
}

function apply(el, key, p) {
  const d = p.data || {};
  el.setAttribute('data-twd', key);
  if (p.hidden) { if (el.style.display !== 'none') { el.dataset.twdDisp = el.style.display || ''; el.style.display = 'none'; } return; }
  if (el.dataset.twdDisp != null) { el.style.display = el.dataset.twdDisp; delete el.dataset.twdDisp; }
  // the text: the first text node gets it, the others are emptied (the element showed d.text before)
  if (p.title && ownText(el) !== norm(p.title)) {
    const nodes = [];
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (!n.parentElement.closest(MINE) && n.nodeValue.trim()) nodes.push(n);
    if (nodes.length) { nodes[0].nodeValue = p.title; nodes.slice(1).forEach((n) => { n.nodeValue = ''; }); }
  }
  // the icon: before the text, or in place of the icon the element has
  const old = el.querySelector(':scope > [data-twd-own].pd-twd-ic');
  if (p.icon && lineIcon(p.icon)) {
    if (!old || old.dataset.e !== p.icon) {
      if (old) old.remove();
      const s = icon(p.icon);
      s.dataset.e = p.icon;
      el.insertBefore(s, el.firstChild);
    }
    if (d.mode === 'replace') el.querySelectorAll(':scope > svg:not([data-twd-own] svg), :scope > img, :scope > .pdi').forEach((x) => { if (!x.closest(MINE)) { x.style.display = 'none'; x.setAttribute('data-twd-hid', ''); } });
  } else if (old) old.remove();
  // something new right after it
  const next = el.nextElementSibling;
  const has = next && next.getAttribute('data-twd-add') === key ? next : null;
  const a = d.add && (d.add.text || d.add.icon) ? d.add : null;
  if (!a) { if (has) has.remove(); return; }
  const sig = JSON.stringify(a);
  if (has && has.dataset.sig === sig) return;
  if (has) has.remove();
  const n = document.createElement(a.link ? 'a' : 'span');
  n.setAttribute('data-twd-own', ''); n.setAttribute('data-twd-add', key); n.dataset.sig = sig;
  n.className = 'pd-twd-add';
  if (a.icon && lineIcon(a.icon)) n.appendChild(icon(a.icon));
  if (a.text) n.appendChild(document.createTextNode(a.text));
  if (a.link) {
    n.href = a.link;
    if (/^https?:/.test(a.link)) { n.target = '_blank'; n.rel = 'noopener noreferrer'; }
    else n.addEventListener('click', (e) => { if (window.pdNavigate) { e.preventDefault(); window.pdNavigate(a.link); } });
  }
  el.after(n);
}

let patches = new Map(), byText = new Map(), mo = null, queued = false;
function pass() {
  queued = false;
  if (!patches.size || !document.body) return;
  const path = realPath(window.location.pathname);
  const live = [...patches].filter(([, p]) => p.data && (p.data.route === '*' || p.data.route === path));
  if (!live.length) return;
  byText = new Map();
  live.forEach(([k, p]) => { const t = norm(p.data.text); if (!byText.has(t)) byText.set(t, []); byText.get(t).push([k, p]); });
  // elements already changed (their text is now the new one): kept up to date
  document.querySelectorAll('[data-twd]').forEach((el) => { const k = el.getAttribute('data-twd'); const p = patches.get(k); if (p && live.some(([x]) => x === k)) apply(el, k, p); });
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const done = new Set();
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (!n.nodeValue.trim()) continue;
    let el = n.parentElement;
    if (!el || el.closest(SKIP)) continue;
    for (let i = 0; el && i < 4; i++, el = el.parentElement) {
      if (done.has(el)) break;
      const t = ownText(el);
      if (t.length > 220) break;
      const hit = (byText.get(t) || []).find(([, p]) => p.data.tag === el.tagName.toLowerCase());
      if (hit) { done.add(el); apply(el, hit[0], hit[1]); break; }
    }
  }
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(pass); } };

// called by App (DomPatcher) whenever the changes or the page change
export function setDomTweaks(tw) {
  patches = new Map(Object.entries(tw || {}).filter(([k, x]) => k.startsWith('dom:') && x && !x.gone && x.data && x.data.text));
  if (patches.size && !mo && typeof MutationObserver !== 'undefined') {
    mo = new MutationObserver((list) => { if (list.some((m) => !(m.target.closest && m.target.closest(MINE)))) queue(); });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  queue();
}
export const domRepass = queue;
// the change behind an element a developer tapped (to edit it again), if there is one
export const patchOf = (el) => { const x = el && el.closest('[data-twd]'); return x ? [x.getAttribute('data-twd'), patches.get(x.getAttribute('data-twd'))] : null; };
