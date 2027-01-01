// The answers of a run of fixed100.mjs beside what each has to say, to be marked by hand:  node test/fixed100-read.mjs <folder> <from> <to>
import fs from 'node:fs';
const [, , D, a, b, qs] = process.argv, L = JSON.parse(fs.readFileSync(new URL(process.env.QS || qs || './fixed100.json', import.meta.url))), K = L.q || [...new Set(L.no.map((x) => x[0]))].map((x) => ['no', x, 'no drug allergy in it']);
for (let n = +a; n <= Math.min(+b, K.length); n++) {
  const f = `${D}/${String(n).padStart(3, '0')}.json`;
  if (!fs.existsSync(f)) { console.log(`#${n} MISSING`); continue; }
  const r = JSON.parse(fs.readFileSync(f));
  console.log(`\n##### ${n} [${r.part}] ${JSON.stringify(r.msg)}\nKEY: ${K[n - 1][2]}`);
  for (const o of r.out) {
    console.log(`--(${(o.ms / 1000).toFixed(0)}s)`);
    for (const { a: ans, t, src, chk, ...rest } of o.m) {
      if (ans || t) console.log(ans || t); else console.log(JSON.stringify(rest).slice(0, 15000));
      if (chk) console.log('  chk', chk.v, chk.unrev ? 'UNREV' : '', (chk.nums || []).join(','));
    }
  }
}
