// A headline: words pop one after another and leave together.
import { ink } from './ink.js';
import { prog, outBack, inCubic } from './time.js';
export function makeLine(host, words, { at, out, step = 0.09, hi = -1, from = 0 }) {
  const el = document.createElement('div'); el.className = 'line';
  el.innerHTML = words.map((w, i) => `<span class="st${i === hi ? ' hi' : ''}"><i>${w}</i></span>`).join(' ');
  host.append(el); const sp = [...el.children];
  sp.forEach((s, i) => { ink(s, words[i], { size: 132, width: 30, color: '#07120D' }).style.transform = 'translateY(7px)'; });
  return (t) => {
    const vis = t >= at && t < out + 0.2; el.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) return;
    const o = inCubic(prog(t, out, out + 0.2));
    sp.forEach((s, i) => { const k = prog(t, at + i * step, at + i * step + 0.3), v = from + (1 - from) * outBack(k, 2.2); s.style.opacity = k > 0 || from ? 1 - o : 0; s.style.transform = `translateY(${(1 - Math.min(1, v)) * 50 - o * 60}px) scale(${Math.max(0.01, v) * (1 - 0.2 * o)})`; });
  };
}
