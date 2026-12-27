#!/usr/bin/env python3
"""«دواء اليوم»: scripts/daily-drug/batches/*.json → apps/web/public/daily (index.json and one file for every 50 drugs).

    python3 scripts/build-daily-drug.py && python3 scripts/check-daily-drug.py

A batch lists its drugs with the right option FIRST (`o[0]`, no `a`) and the evidence in `ev`; here the options are mixed (always the
same way for the same drug, since a student's saved answer is a place in the list), `ev` is left out and `g` (the name in the drug
guide) is added. Days already in index.json keep their drug for ever; new drugs are only added after the last one."""
import hashlib, json, random, sys
from datetime import date
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent / 'daily-drug'))
from lib import AHEAD, OUT, PACK, START, WEB, game_near, load_batches, same, slug

drugs = load_batches()
by = {d['id']: d for d in drugs}
guide = json.loads((WEB / 'src/data/drugs.json').read_text(encoding='utf-8'))
in_guide = {same(g['g']): g['g'] for g in guide['drugs']}
old = json.loads((OUT / 'index.json').read_text(encoding='utf-8')) if (OUT / 'index.json').exists() else None
kept = [r[0] for r in old['d']] if old else []
gone = [i for i in kept if i not in by]
if gone:
    sys.exit(f'these drugs have a day and are not in the batches: {gone}')
if old and set(by) - set(kept) and (date.today() - START).days + 1 >= len(kept):
    sys.exit('the list has already started again: write the repeated days into it before adding drugs, or those days change')


def fits(order, d, n):
    """can this drug be the next one? n = the length of the list when it is full"""
    r = len(order)
    if r and by[order[-1]]['cat'] == d['cat'] or any(by[i]['cls'] == d['cls'] for i in order[-6:]):
        return False
    return not any(same(d['id']) in game_near(k) for k in range(r, max(AHEAD, r + 1), n))


def closes(order):
    """the end of the list meets its start well too (it starts again after the last drug)"""
    ring = order[-6:] + order[:6]
    return by[order[-1]]['cat'] != by[order[0]]['cat'] and all(
        by[ring[i]]['cls'] != by[ring[j]]['cls'] for i in range(len(ring)) for j in range(i + 1, min(i + 7, len(ring))))


def place(new, n):
    for seed in range(4000):
        rnd, order, left = random.Random(seed), list(kept), list(new)
        while left:
            ok = [i for i in left if fits(order, by[i], n)]
            if not ok:
                break
            # the group with most drugs left goes first, or they are all that is left at the end
            weight = lambda i: sum(by[j]['cat'] == by[i]['cat'] for j in left)
            top = max(map(weight, ok))
            pick = rnd.choice([i for i in ok if weight(i) == top]) if top * 2 > len(left) - 2 else rnd.choice(ok)
            order.append(pick)
            left.remove(pick)
        if not left and closes(order):
            return order
    sys.exit('no order keeps all the rules: add drugs of other groups to this batch')


new = [d['id'] for d in drugs if d['id'] not in kept]
order = place(new, len(kept) + len(new)) if new else kept


def card(d):
    c = {k: d[k] for k in ('id', 'n', 'ar', 'brand', 'cat', 'cls', 'moa', 'use', 'se', 'pearl')}
    opts, places = d['q']['o'], [0, 1, 2, 3]
    random.Random(d['id']).shuffle(places)
    c['q'] = {'t': d['q']['t'], 'o': [opts[i] for i in places], 'a': places.index(0), 'why': d['q']['why']}
    if d['id'] in in_guide:
        c['g'] = in_guide[d['id']]
    return {**c, 'src': d['src'], 'ok': d['ok']}


OUT.mkdir(parents=True, exist_ok=True)
dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
packs = [[card(by[i]) for i in order[k:k + PACK]] for k in range(0, len(order), PACK)]
for k, p in enumerate(packs):
    (OUT / f'{k}.json').write_text(dump(p), encoding='utf-8')
used = {by[i]['cat'] for i in order}
index = {'start': START.isoformat(), 'cats': {c['id']: [c['ar'], c['en'], c['color']] for c in guide['classes'] if c['id'] in used},
         'd': [[i, by[i]['n'], by[i]['ar'], by[i]['cat']] for i in order]}
v = hashlib.sha1((dump(index) + dump(packs)).encode()).hexdigest()[:8]
(OUT / 'index.json').write_text(dump({'v': v, **index}), encoding='utf-8')
print(f'{len(order)} drugs ({len(new)} new), {len(packs)} files, v {v}')
