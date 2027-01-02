// The ink behind a word. CSS text-stroke has sharp corners that stick out under Arabic letters; an SVG stroke is round.
export function ink(host, word, { size, width, color }) {
  const probe = document.createElement('s'); probe.style.cssText = 'display:inline-block;width:0;height:0'; host.prepend(probe);
  const y = probe.offsetTop + probe.offsetHeight, x = host.offsetWidth / 2; probe.remove();
  host.insertAdjacentHTML('afterbegin', `<svg style="position:absolute;left:0;top:0;width:100%;height:1px;overflow:visible"><text x="${x}" y="${y}" text-anchor="middle" direction="rtl" font-family="Readex Pro" font-weight="700" font-size="${size}" fill="${color}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round">${word}</text></svg>`);
  return host.firstChild;
}
