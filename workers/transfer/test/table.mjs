// The table of who does not take which drug (src/duckTable.js) against its sources: node test/table.mjs       → every row has its evidence, every drug a label and a name the code knows
//                                                                                   node test/table.mjs net   → and each label's sentence (test/table-ev.json) is still in the label at the FDA
import fs from 'node:fs';
import { found, idOf } from '../src/duckFamily.js';
import { LABEL, ROWS, srcOf, tableSec } from '../src/duckTable.js';
const EV = JSON.parse(fs.readFileSync(new URL('./table-ev.json', import.meta.url), 'utf8')), flat = (s) => String(s).replace(/\s+/g, ' ').trim();
export const gaps = () => { const bad = [], used = new Set();
  for (const r of ROWS) for (const n of r[2].split(' ')) { const d = n.split(':')[0], f = found(`give ${d} 5 mg`), k = `${n}|${r[1]}|${r[0]}`; used.add(k);
    if (f.length !== 1 || f[0].id !== idOf(d)) bad.push(`${n}: not a drug to the code`);
    if (!['no', 'nf', 'dose'].includes(r[0]) || !r[3] || !r[4] || !tableSec(srcOf(r, n))) bad.push(`${k}: a part is missing`);
    if (r[5] !== 'beers' && !(EV[k] && EV[k].q)) bad.push(`${k}: no sentence of its source`); }
  Object.keys(EV).forEach((k) => { if (!used.has(k)) bad.push(`${k}: evidence of no row`); });
  return bad; };
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const bad = gaps(), by = {};
  if (process.argv[2] === 'net') {
    Object.entries(EV).filter(([, e]) => e.k !== 'LactMed, summary').forEach(([k, e]) => { const n = k.split('|')[0]; (by[n] = by[n] || []).push([k, e]); });
    const l = Object.entries(by), one = async ([n, es]) => { const r = await fetch(`https://api.fda.gov/drug/label.json?search=set_id:"${LABEL[n]}"`).then((x) => x.json()).catch((e) => ({ err: e.message })), j = (r.results || [])[0];
      if (!j) { bad.push(`${n}: label not reached (${r.err || (r.error || {}).code})`); return; } const t = flat(Object.values(j).filter(Array.isArray).map((x) => flat(x.join(' '))).join(' ')); es.forEach(([k, e]) => { if (!t.includes(flat(e.q))) bad.push(`${k}: its sentence is not in the label any more`); }); };
    while (l.length) { await Promise.all(l.splice(0, 4).map(one)); await new Promise((r) => setTimeout(r, 900)); }   // shortcut: 240 requests a minute with no key, 1000 a day
  }
  console.log(bad.join('\n') || 'nothing wrong'); console.log(`${ROWS.length} rows, ${Object.keys(EV).length} sentences, ${Object.keys(LABEL).length} labels, ${bad.length} wrong`); process.exit(bad.length ? 1 : 0);
}
