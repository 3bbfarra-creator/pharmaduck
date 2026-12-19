/* «عدّل النص بالكبس» (owner, 2026-12-19: «عدّل النص جوّا الصفحة أو اللعبة HTML»): the developer taps a text in the running
   page (components/TextEditFrame.jsx, the page with EDIT_TAIL added) and writes the new one; replaceText() puts it in the
   uploaded HTML itself. The text is found as written in the file: as it is, HTML-escaped, or with its spaces/new lines
   different. Inside a <script> the new text is escaped for a JS string, elsewhere for HTML. A text the page's code
   builds out of pieces is not in the file as one string, and comes back with n = 0. */

const escHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escJs = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/`/g, '\\`').replace(/\$\{/g, '\\${').replace(/\r?\n/g, '\\n');
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const inScript = (html, at) => {
  const low = html.slice(0, at).toLowerCase();
  return low.lastIndexOf('<script') > low.lastIndexOf('</script');
};
const inTag = (html, at) => html.lastIndexOf('<', at) > html.lastIndexOf('>', at - 1);   // inside a tag's attributes: left alone unless it is the only place
// every place `from` is written in `html`: [{at, len}]
export function findText(html, from) {
  const t = String(from || '').trim();
  if (t.length < 2) return [];
  const seen = new Map();
  const add = (re) => { let m; re.lastIndex = 0; while ((m = re.exec(html))) { if (!seen.has(m.index)) seen.set(m.index, m[0].length); if (!m[0].length) re.lastIndex++; } };
  [t, escHtml(t), t.replace(/\u00a0/g, '&nbsp;')].forEach((v) => add(new RegExp(reEsc(v), 'g')));
  if (!seen.size) add(new RegExp(t.split(/\s+/).map((w) => reEsc(escHtml(w))).join('(?:\\s|&nbsp;)+'), 'g'));
  const all = [...seen].map(([at, len]) => ({ at, len })).sort((a, b) => a.at - b.at);
  const text = all.filter((p) => !inTag(html, p.at));
  return text.length ? text : all;
}
export function replaceText(html, from, to, places = findText(html, from)) {
  let out = html;
  [...places].sort((a, b) => b.at - a.at).forEach(({ at, len }) => {
    const v = inScript(html, at) ? escJs(to) : escHtml(to);
    out = out.slice(0, at) + v + out.slice(at + len);
  });
  return out;
}
// added at the end of the page while editing: every tap posts the text tapped and nothing in the page runs from it
export const EDIT_TAIL = `<style>[data-pd-ed]{outline:2px dashed #f59e0b!important;outline-offset:2px;cursor:text!important}</style><script>(function(){
var last=null;
function own(el){var best='';for(var n=el.firstChild;n;n=n.nextSibling){if(n.nodeType===3&&n.data.trim().length>best.length)best=n.data.trim();}
  if(!best&&!el.children.length)best=(el.textContent||'').trim();
  if(!best&&(el.tagName==='INPUT'||el.tagName==='TEXTAREA'))best=(el.getAttribute('placeholder')||el.value||'').trim();return best;}
function pick(el){while(el&&el!==document.body){var t=own(el);if(t)return [el,t];el=el.parentElement;}return null;}
document.addEventListener('mouseover',function(e){var p=pick(e.target);if(last)last.removeAttribute('data-pd-ed');last=p?p[0]:null;if(last)last.setAttribute('data-pd-ed','');},true);
['click','pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','submit','keydown'].forEach(function(k){document.addEventListener(k,function(e){
  if(k==='keydown')return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(k!=='click')return;var p=pick(e.target);if(p)parent.postMessage({pdEdit:p[1].slice(0,600)},'*');},true);});
})();</script>`;
