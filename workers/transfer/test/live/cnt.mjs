import fs from 'node:fs';
for (const n of process.argv.slice(2)) { try { const d=JSON.parse(fs.readFileSync(`prop-${n}.json`)); const c={}; d.found.forEach(s=>c[s.g]=(c[s.g]||0)+1); console.log(`\n== ${n} | ${d.titleEn}\npick ${d.pick.length} out ${(d.out||[]).length}`,c, JSON.stringify(d.asp),JSON.stringify(d.area));
 for (const s of d.found.filter(s=>s.g>=1)) console.log(s.g, d.pick.includes(s.k)?'*':' ', s.pl||0, s.pmid, s.t.slice(0,125)); } catch(e){console.log(n,'not yet')} }
