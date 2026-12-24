import { isLowPower } from '@/lib/power';

/* Small one-off motions (2026-12-24, owner's page «اقتراحات أنيميشن PharmaDuck»): each one has the keyframes and the times
   of its demo there («بالزبط»), and none is in the way of the next tap. Nothing moves with «تقليل الحركة» or the battery saver.
   The plain-JS challenges and games reach the same function as window.pdAnim. */
export const EASE = 'cubic-bezier(.2,.8,.2,1)';
export const POP = 'cubic-bezier(.3,1.6,.4,1)';
export const play = (el, frames, ms = 500, delay = 0, easing = EASE, more) => (
  !el || !el.animate || isLowPower() ? null : el.animate(frames, { duration: ms, delay, easing, fill: 'backwards', ...more }));

/* runs fn once the element is really in sight, so a motion further down the page is not spent before it is reached */
export function whenSeen(el, fn) {
  if (!el) return () => {};
  if (!window.IntersectionObserver) { fn(); return () => {}; }
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: 0.6 });
  io.observe(el);
  return () => io.disconnect();
}

/* sparks around an element (the favourites star), on a layer of their own above the page */
export function sparks(el, colour = '#FACC15', far = 62) {
  if (!el || isLowPower()) return;
  const r = el.getBoundingClientRect(), c = document.documentElement.classList.contains('pd-light') ? '#D97706' : colour;   // pale gold is lost on white
  for (let i = 0; i < 8; i += 1) {
    const a = i * Math.PI / 4, d = document.createElement('i');
    d.setAttribute('aria-hidden', 'true');
    d.style.cssText = `position:fixed;left:${r.left + r.width / 2 - 4}px;top:${r.top + r.height / 2 - 4}px;width:8px;height:8px;border-radius:50%;background:${c};pointer-events:none;z-index:2147483000;opacity:0`;
    document.body.appendChild(d);
    d.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px,${Math.sin(a) * far}px) scale(.2)`, opacity: 0 }],
      { duration: 620, delay: 240, easing: EASE }).onfinish = () => d.remove();
  }
}

/* «الفتح والطي بنعومة»: <details class="pd-slide"><summary/><div class="pd-fold"><div>…</div></div></details>
   (React: <Fold> in PdUi.jsx). The motion itself is .pd-fold in index.css. */
const FOLD_MS = 480;
if (typeof window !== 'undefined') {
  window.pdAnim = play;
  window.pdSeen = whenSeen;
  document.addEventListener('click', (e) => {
    const s = e.target.closest && e.target.closest('summary'), d = s && s.parentElement;
    if (!d || !d.matches('details.pd-slide') || e.defaultPrevented) return;
    const f = d.querySelector(':scope > .pd-fold');
    if (!f || isLowPower()) return;
    e.preventDefault();
    clearTimeout(d.pdT);
    if (d.open && !f.classList.contains('zero')) {
      f.classList.add('zero');
      d.pdT = setTimeout(() => { d.open = false; f.classList.remove('zero'); }, FOLD_MS);
    } else {
      f.classList.add('zero'); d.open = true;
      void f.offsetHeight;   // the closed state is measured first, or there is nothing to move from
      f.classList.remove('zero');
    }
  });
}
