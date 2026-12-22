/* Text can be selected and copied everywhere on the site (owner, 2026-12-22; it used to be blocked in main.jsx).
   Many texts sit inside buttons (question options, cards), which browsers don't let you select: index.css turns that
   on, and this file keeps a selection from also pressing the button or link it was made on. */

export function initCopyText() {
  let x = 0, y = 0, mouse = false, moved = false;
  document.addEventListener('pointerdown', (e) => {
    x = e.clientX; y = e.clientY; moved = false; mouse = e.pointerType === 'mouse';
  }, true);
  document.addEventListener('pointerup', (e) => {
    moved = mouse && Math.hypot(e.clientX - x, e.clientY - y) > 5;
  }, true);
  // a drag that selected text (in a button, a link, a card) is a selection, not a press
  document.addEventListener('click', (e) => {
    const drag = moved; moved = false;
    if (!drag || !e.detail) return;
    const s = window.getSelection();
    if (!s || s.isCollapsed || !s.toString().trim() || !s.containsNode(e.target, true)) return;
    e.preventDefault(); e.stopPropagation();
  }, true);
  // Ctrl/⌘ + C, A or X is for the text: the question pages answer with the keys A–D, and Ctrl+C was picking option C
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (/^Key[ACX]$/.test(e.code) || /^[acx]$/i.test(e.key))) e.stopPropagation();
  }, true);
  // quick repeated presses (games, «التالي») must not leave a word highlighted
  document.addEventListener('mousedown', (e) => {
    if (e.detail > 1 && e.target.closest && e.target.closest('button, [role="button"]')) e.preventDefault();
  }, true);
}
