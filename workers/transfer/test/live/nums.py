import json,re,sys
# every number of the review against the abstracts it cites
for n in ('gaL2','arL2'):
    d=json.load(open(f'prop-{n}.json')); md=open(f'prop-{n}.md').read()
    body,refs=re.split(r'\n## (?:References|المراجع)\n',md)
    F={s['doi'].lower():s for s in d['found'] if s.get('doi')}; R={}
    for l in refs.split('\n'):
        m=re.match(r'(\d+)\. (.*)',l)
        if m:
            q=re.search(r'doi:(\S+)',l); s=F.get(q.group(1).lower()) if q else None
            if not s: s=next((x for x in d['found'] if x['t'][:40].lower() in l.lower()),None)
            R[int(m.group(1))]=s
    print('==',n,len(R),[k for k,v in R.items() if not v])
    for p in body.split('\n'):
        for st in re.split(r'(?<!al)(?<=[.])\s+(?=[A-Z\u0600-\u06ff])',p):
            c=[int(x) for g in re.findall(r'\[([\d, ]+)\]',st) for x in g.split(',')]
            ns=re.findall(r'\d+(?:[.,]\d+)*',re.sub(r'\[[^\]]*\]','',st))
            if not c or not ns: continue
            ab=' '.join((R.get(k) or {}).get('ab','')+' '+(R.get(k) or {}).get('t','') for k in c).replace('·','.')
            miss=[x for x in ns if x not in ab and x.replace(',','') not in ab.replace(',','').replace(' ','')]
            if miss: print('MISS',miss,c,st[:260])
