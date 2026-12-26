import fs from 'node:fs';
const src=fs.readFileSync(new URL('./rerank.mjs',import.meta.url),'utf8');
// the same set-up as rerank.mjs, then every way of choosing goes through the real find()
const cut=src.indexOf("  const norm = (s)");
const ways=`
  const T2=JSON.parse(fs.readFileSync(new URL('./tmp-bench.json',import.meta.url),'utf8'));
  const rk=(v)=>v.map((s)=>v.filter((y)=>y>s).length);
  const pos=(r)=>{const n=[0,0];return r.c.map((x)=>n[typeof x==='string'?1:0]++)};
  const rrf=(r,ls,w)=>{const p=pos(r),q=ls.map(rk);return r.c.map((_,k)=>[1/(8+p[k])+w*q.reduce((s,v)=>s+1/(8+v[k]),0)/q.length,k]).sort((a,b)=>b[0]-a[0]).slice(0,r.max).map((x)=>x[1])};
  const W={now:(r)=>r.use,order:(r)=>r.c.map((_,k)=>k).slice(0,r.max),order2:(r)=>rrf(r,[r.c.map(()=>0)],0),q1:(r)=>rrf(r,[r.sc[0]],1),q2:(r)=>rrf(r,[r.sc[0]],2),all1:(r)=>rrf(r,r.sc,1),qall:(r)=>rrf(r,[r.sc[0],r.c.map((_,k)=>Math.max(...r.sc.map((v)=>v[k])))],1),max1:(r)=>r.c.map((_,k)=>[Math.max(...r.sc.map((v)=>v[k])),k]).sort((a,b)=>b[0]-a[0]).slice(0,r.max).map((x)=>x[1])};
  const cache=new Map();let say=null;
  const AI2={run:async(m,b)=>{if(!b.text)return {response:JSON.stringify({use:say.map((k)=>k+1)})};const k=b.text.join('|');if(!cache.has(k))cache.set(k,await AI.run(m,b));return cache.get(k)}};
  let diff=0;
  for(const r of T2){const q=ALL[r.n][2],ls=[search(q,8),...r.parts.map((p)=>search(p,4))],ids=[...new Set(Array.from({length:8},(_,k)=>ls.map((l)=>l[k])).flat().filter((i)=>i!=null))].slice(0,16),o={};
    for(const [name,f] of Object.entries(W)){let got=null;say=f(r);
      const secs=await find(Object.assign(Object.create(env),{AI:AI2,PICK:(x)=>{got=x}}),'https://x',{q,parts:r.parts,ids});
      if(got&&got.cands.map((d)=>d.i).join()!==r.c.join())diff++;
      const ts=secs.map((d)=>new Set(W2(d.h+' '+(d.en||'')+' '+d.t)));
      o[name]={g:r.gold.map((g)=>secs.some((d)=>d.i===g)?1:0),a:r.ans.map((a)=>{const w=[...new Set(W2(a))];return ts.some((s)=>w.filter((x)=>s.has(x)).length>=Math.ceil(w.length*(w.length>3?0.7:1)))?1:0}),n:secs.length,len:secs.reduce((s,d)=>s+d.t.length,0)};
    }
    console.log('FIN',JSON.stringify({n:r.n,lang:r.lang,o}));
  }
  console.log('DIFF',diff,'SPENT',Math.round(spent));stop();process.exit();
}`;
fs.writeFileSync(new URL('./tmp-run.mjs',import.meta.url),src.slice(0,cut).replace('if (process.argv[2] && !+process.argv[2])','if (false)')+ways);
await import('./tmp-run.mjs');
