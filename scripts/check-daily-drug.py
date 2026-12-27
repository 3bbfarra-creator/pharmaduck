#!/usr/bin/env python3
"""The checks of «دواء اليوم» (no network; the links have their own: check-daily-drug-links.py). Fails with a list of what is wrong.

    python3 scripts/check-daily-drug.py"""
import json, re, sys
from collections import Counter
from datetime import date
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent / 'daily-drug'))
from lib import AHEAD, OUT, PACK, START, WEB, game_near, load_batches, published, same, slug

bad = []
say = lambda who, what: bad.append(f'{who}: {what}')
src = load_batches()
idx = json.loads((OUT / 'index.json').read_text(encoding='utf-8'))
rows = [d for k in range(-(-len(idx['d']) // PACK)) for d in json.loads((OUT / f'{k}.json').read_text(encoding='utf-8'))]
cats = {c['id'] for c in json.loads((WEB / 'src/data/drugs.json').read_text(encoding='utf-8'))['classes']}
KINDS = {'moa', 'use', 'se', 'ddi', 'advice', 'case'}   # what a question asks about (`k`, in the batches only)

# --- the batches: fields, sources, review
seen = {}
for d in src:
    who = d.get('id') or d.get('n') or '?'
    for f in ('id', 'n', 'ar', 'brand', 'cat', 'cls', 'moa', 'use', 'se', 'pearl', 'q', 'src', 'ok', 'ev'):
        if f not in d or (not d[f] and f != 'brand'):
            say(who, f'no {f}')
    if any(b.startswith(who + ': no ') for b in bad):
        continue
    if d['id'] != slug(d['n']) and same(d['n']) != d['id']:
        say(who, f"id does not fit the name {d['n']}")
    if d['cat'] not in cats:
        say(who, f"unknown group {d['cat']}")
    key = same(d['id'])
    if key != d['id'] or key in seen:
        say(who, f'the same substance as {seen.get(key, key)}')
    seen[key] = d['id']
    if len(d['se']) != 3 or not all(d['se']):
        say(who, 'needs 3 side effects')
    if not all(re.match(r'https://[\w.-]+/\S+$', s.get('u', '')) and s.get('t') for s in d['src']):
        say(who, 'a source without its name or link')
    if not re.fullmatch(r'\d{4}-\d\d-\d\d', d['ok']) or d['ok'] > date.today().isoformat():
        say(who, 'no real review date')
    for f in ('moa', 'use', 'se', 'pearl', 'q'):
        if not d['ev'].get(f):
            say(who, f'no evidence for {f}')
    q = d['q']
    if q.get('k') not in KINDS:
        say(who, f"unknown kind of question {q.get('k')}")
    if len(q['o']) != 4 or not all(q['o']) or not q['t'] or not q['why']:
        say(who, 'the question needs its text, 4 options and the reason')
    elif len({re.sub(r'[^\wء-ي]', '', o).lower() for o in q['o']}) < 4:
        say(who, 'two options are the same')
    else:
        others = sum(map(len, q['o'][1:])) / 3
        if len(q['o'][0]) > others * 1.2 + 1:
            say(who, f"the right option is long ({len(q['o'][0])} letters, the others {others:.0f})")
        card = ' '.join([d['moa'], d['use'], *d['se'], d['pearl']])
        if len(q['o'][0].split()) > 3 and q['o'][0] in card:
            say(who, 'the right option is copied from the card')
    text = json.dumps({k: d[k] for k in ('moa', 'use', 'se', 'pearl', 'q')}, ensure_ascii=False)
    if re.search('[\U0001F300-\U0001FAFF\u2600-\u27BF]', text):
        say(who, 'emoji')
    if re.search('تسكن الآلام|تسكن الألم', text):
        say(who, '«تسكن» should be «تسكين»')

n = len(src)
longest = sum(len(d['q']['o'][0]) > max(map(len, d['q']['o'][1:])) for d in src if len(d.get('q', {}).get('o', [])) == 4)
if longest > n * .35:
    say('questions', f'the right option is the longest in {longest} of {n}')
for k, c in Counter(d['q'].get('k') for d in src if d.get('q')).items():
    if c > n * .3:
        say('questions', f'{c} of {n} are of the kind {k}')

# --- what the site gets
if [r[0] for r in idx['d']] != [d['id'] for d in rows]:
    say('files', 'the index and the cards are not in the same order')
if idx['start'] != START.isoformat():
    say('index', 'the first day changed')
missing = {d['id'] for d in src} ^ {d['id'] for d in rows}
if missing:
    say('files', f'run build-daily-drug.py: {sorted(missing)}')
for d in rows:
    if 'ev' in d or d['q'].get('a') not in range(4) or len(d['q']['o']) != 4:
        say(d['id'], 'bad card')
    s = next((x for x in src if x['id'] == d['id']), None)
    if s and (s['q']['o'][0] != d['q']['o'][d['q']['a']] or any(s[k] != d[k] for k in ('n', 'moa', 'use', 'se', 'pearl', 'src'))):
        say(d['id'], 'run build-daily-drug.py: the card is not the batch')
at = [d['q']['a'] for d in rows]
for p, c in sorted(Counter(at).items()):
    if not .15 <= c / len(at) <= .35:
        say('questions', f'the answer is in place {p + 1} in {c} of {len(at)}')
for size in (1, 2, 3, 4):   # AAAAA, ABABAB, ABCABC, ABCDABCD
    if any(at[i:i + size] * 4 == at[i:i + size * 4] and len(at[i:i + size * 4]) == size * 4 for i in range(len(at))) and size > 1 or size == 1 and any(len(set(at[i:i + 6])) == 1 for i in range(len(at) - 5)):
        say('questions', f'the places of the answers repeat every {size}')

# --- the days
N = len(rows)
day = lambda k: rows[k % N]
for k in range(max(AHEAD, N)):
    a = day(k)
    if day(k + 1)['cat'] == a['cat']:
        say(f'day {k}', f"{a['id']} and {day(k + 1)['id']} are of one group")
    for j in range(1, 7):
        if day(k + j)['cls'] == a['cls']:
            say(f'day {k}', f"{a['id']} and {day(k + j)['id']} are of one class, {j} days apart")
    if same(a['id']) in game_near(k):
        what = f"{a['id']} is the answer of «خمّن الدواء» within 2 days"
        # a day of the second round moves as soon as drugs are added, and the order of the first round is fixed: told, not failed
        say(f'day {k}', what) if k < N else print(f'note: day {k} (second round): {what}')
gone = (date.today() - START).days
for ref in ('origin/staging', 'origin/main'):
    p = published(ref)
    if p:
        for k in range(gone + 2):   # + 2: a student east of here is already in tomorrow
            was, now = p['d'][k % len(p['d'])][0], idx['d'][k % N][0]
            if was != now:
                say(f'day {k}', f'was {was} on {ref} and is {now} now')
        if [r[0] for r in idx['d'][:len(p['d'])]] != [r[0] for r in p['d']]:
            say('index', f'the order that {ref} has was changed; new drugs go at the end only')

print('\n'.join(bad) or f'ok: {N} drugs, right option longest in {longest}, places {dict(sorted(Counter(at).items()))}, kinds {dict(Counter(d["q"]["k"] for d in src))}')
sys.exit(bool(bad))
