// The closing lockup, the same in every video: the site's wordmark, its shine from right to left once, the address.
import { ink } from './ink.js';
import { clamp, prog, smooth, outBack, outCubic, ring } from './time.js';
const row = (w) => `<div class="row"><div class="glow">${w}</div><div class="ink"></div><div class="fill">${w}</div></div>`;
const star = (id) => `<svg class="star" id="${id}" viewBox="-10 -10 20 20"><path d="M0-10Q1.1-1.1 10 0 1.1 1.1 0 10-1.1 1.1-10 0-1.1-1.1 0-10z"/></svg>`;
export function makeEnd(host, url1 = 'pharmaduck.com') {
  host.insertAdjacentHTML('beforeend', `<div id="logo">${row('الملخصات')}${row('الجامدة')}</div><div id="url"><span>${url1}</span></div>${star('s1')}${star('s2')}`);
  document.querySelectorAll('#logo .ink').forEach((e, i) => { const w = ['الملخصات', 'الجامدة'][i]; e.textContent = w; ink(e, w, { size: 196, width: 26, color: '#06140E' }); e.lastChild.remove(); });
  const $ = (q) => document.querySelector(q), logo = $('#logo'), url = $('#url span'), fills = document.querySelectorAll('#logo .fill');
  const put = (el, x, y, k) => { el.style.left = x - 37 + 'px'; el.style.top = y - 37 + 'px'; el.style.transform = `scale(${k}) rotate(${(1 - k) * 60}deg)`; el.style.opacity = k > 0.01 ? 1 : 0; };
  // at = the frame the word hits, land = when the duck lands on it, shine = when the light starts
  return (t, { at, land, shine }) => {
    const on = t >= at;
    logo.style.visibility = url.style.visibility = on ? 'visible' : 'hidden';
    if (on) {
      const k = 1 + 0.1 * (1 - outCubic((t - at) / 0.28)) , q = -0.07 * ring(t, land, 3.2, 7);
      logo.style.transform = `translateY(${-q * 120}px) scale(${k * (1 - q * 0.5)}, ${k * (1 + q)})`;
    }
    const u = prog(t, at + 0.55, at + 1.0);
    url.style.opacity = clamp(u * 3); url.style.transform = `translateY(${(1 - outBack(u)) * 46}px)`;
    const s = smooth(prog(t, shine, shine + 1.15));                                  // 0 → 1: the light goes right → left
    fills.forEach((f) => { f.style.backgroundPosition = `${15 + s * 70}% 0`; });
    const tw = (a) => { const p = prog(t, a, a + 0.9); return p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * Math.pow(p, 0.6)); };
    put(document.querySelector('#s1'), 972, 977, tw(shine + 0.1)); put(document.querySelector('#s2'), 226, 1267, tw(shine + 0.95));
  };
}
