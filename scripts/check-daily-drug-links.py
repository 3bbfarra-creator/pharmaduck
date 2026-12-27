#!/usr/bin/env python3
"""«دواء اليوم»: opens every source from the network again and looks in it for the words each card quotes (`ev`; «…» joins pieces).

    python3 scripts/check-daily-drug-links.py [id…]        about a minute for 100 drugs; no ids = all

DailyMed's page builds itself from the same label openFDA gives, so the words are looked for in openFDA's copy of that set id, and the
page itself is only opened. Other sites: the quote is looked for in the page's own text."""
import html, json, re, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent / 'daily-drug'))
from lib import load_batches, same

plain = lambda s: re.sub(r'[\W_]+', '', s.lower())


def text_of(url):
    for wait in (1, 4, 12):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as r:
                return r.read().decode('utf-8', 'replace')
        except urllib.error.HTTPError as e:
            err = e.code
            if e.code == 404:
                break
        except OSError as e:
            err = e
        time.sleep(wait)
    raise LookupError(f'{url}: {err}')


def check(d):
    bad, got, names = [], '', ''
    for s in d['src']:
        try:
            page = text_of(s['u'])
            m = re.search(r'dailymed\S*setid=([0-9a-f-]{36})', s['u'])
            if m:
                x = json.loads(text_of(f'https://api.fda.gov/drug/label.json?search=set_id:%22{m[1]}%22'))['results'][0]
                got += plain(' '.join(' '.join(v) for v in x.values() if isinstance(v, list) and all(isinstance(t, str) for t in v)))
                names += ' '.join(x['openfda'].get('generic_name', []) + x['openfda'].get('substance_name', []))
            else:
                t = html.unescape(re.sub(r'<[^>]+>', ' ', page))
                got += plain(t)
                names += t
        except (LookupError, KeyError, IndexError, ValueError) as e:
            bad.append(f"{d['id']}: {e}")
    words = {same(w) for w in re.findall(r'[A-Za-z]+', names)} | {w.lower() for w in re.findall(r'[A-Za-z]+', names)}
    if names and d['id'] not in words and not all(p in words for p in d['id'].split('-') if len(p) > 4 and p != 'acid'):
        bad.append(f"{d['id']}: the source is about {names[:80]}")
    return bad + [f"{d['id']}.{k}: not in the source: «{p.strip()}»" for k, v in d['ev'].items() for p in v.split('…') if plain(p) not in got]


drugs = [d for d in load_batches() if not sys.argv[1:] or d['id'] in sys.argv[1:]]
with ThreadPoolExecutor(4) as pool:
    bad = [b for r in pool.map(check, drugs) for b in r]
print('\n'.join(bad) or f'ok: {len(drugs)} drugs, {sum(len(d["src"]) for d in drugs)} links')
sys.exit(bool(bad))
