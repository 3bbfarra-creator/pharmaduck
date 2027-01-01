// An equation, or a number with its unit, inside an Arabic line: the marks between its parts belong to no direction, so «0.01 mg/kg × 18 kg = 0.18 mg»
// and «5–15» were drawn back to front (owner, 2026-12-30). Each such piece is put between U+2066 and U+2069, which read it left to right on its own.
const MARK = /(\[\d{1,2}\]|\*\*|:\s|[\u0600-\u06FF\u2066-\u2069\n]+)/;
const NEEDS = /\d\s*[–−\-×x*÷/+=≈<>≥≤:]\s*[(\d]|[<>≥≤≈=]\s*\d|\d\s*(?:%|°|[A-Za-zµ])|[A-Za-z][^\d]{0,12}[=<>≥≤]/;
export function ltrBits(s) {
  const t = String(s ?? '');
  if (!/[\u0600-\u06FF]/.test(t) || !/\d/.test(t)) return t;
  return t.split(MARK).map((x, k) => {
    if (k % 2 || !/\d/.test(x) || !NEEDS.test(x)) return x;
    const m = x.match(/^([^A-Za-z\d(<>≥≤≈~±]*)([^]*?)([^A-Za-z\d)%°²³]*)$/);
    let [, a, b, c] = m;
    // a bracket whose other half is in the Arabic beside it stays outside
    const n = (ch) => b.split(ch).length - 1;
    while (n('(') > n(')') && b[0] === '(') { a += '('; b = b.slice(1); }
    while (n(')') > n('(') && b.endsWith(')')) { c = ')' + c; b = b.slice(0, -1); }
    return n('(') === n(')') && b ? `${a}\u2066${b}\u2069${c}` : x;
  }).join('');
}
