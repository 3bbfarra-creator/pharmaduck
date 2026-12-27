#!/usr/bin/env python3
"""The label of each drug, from openFDA (the same text as DailyMed), kept in .cache/daily-drug/<id>.json (never in git).

    python3 -I scripts/daily-drug/fetch.py names.txt        each line: id | generic name on the label, or its set id [| words the label must have]
    python3 -I scripts/daily-drug/fetch.py --show id…       the parts a card is written from"""
import json, re, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

CACHE = Path(__file__).resolve().parents[2] / '.cache/daily-drug'
CACHE.mkdir(parents=True, exist_ok=True)
PARTS = ['boxed_warning', 'indications_and_usage', 'mechanism_of_action', 'contraindications', 'warnings_and_cautions', 'warnings', 'precautions',
         'adverse_reactions', 'drug_interactions', 'pregnancy', 'pediatric_use', 'geriatric_use', 'overdosage', 'information_for_patients',
         'clinical_pharmacology', 'dosage_and_administration', 'description', 'microbiology', 'purpose', 'do_not_use', 'ask_doctor', 'stop_use']


def get(url):
    for wait in (0, 3, 10):
        time.sleep(wait + .35)   # openFDA: 240 requests a minute without a key
        try:
            with urllib.request.urlopen(url, timeout=40) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
    raise SystemExit(f'no answer: {url}')


def fetch(i, name, words=''):
    if re.fullmatch(r'[0-9a-f-]{36}', name):   # one label, by its set id
        return keep(i, name, get(f'https://api.fda.gov/drug/label.json?search=set_id:"{name}"')['results'][0])
    q = f'openfda.generic_name.exact:"{name.upper()}"'
    if words:
        q += ' AND ' + ' AND '.join(f'"{w}"' for w in words.split('+'))
    r = get('https://api.fda.gov/drug/label.json?limit=60&search=' + urllib.parse.quote(q))
    got = [x for x in (r or {}).get('results', []) if 'indications_and_usage' in x]
    if not got:
        return None
    # the label with most to read: mechanism, warnings, the brand's own (NDA/BLA), then the newest
    rate = lambda x: (('mechanism_of_action' in x) + ('adverse_reactions' in x) + ('drug_interactions' in x) + ('information_for_patients' in x),
                      any(a.startswith(('NDA', 'BLA')) for a in x['openfda'].get('application_number', [])), x.get('effective_time', ''))
    return keep(i, name, max(got, key=rate))


def keep(i, name, x):
    o = x['openfda']
    return {'id': i, 'name': name, 'setid': x['set_id'], 'date': x.get('effective_time'), 'brand': o.get('brand_name'), 'maker': o.get('manufacturer_name'),
            'epc': o.get('pharm_class_epc'), 'rxcui': o.get('rxcui'), 'url': 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=' + x['set_id'],
            **{p: ' '.join(x[p]) for p in PARTS if p in x}}


def show(i, size=1):
    d = json.loads((CACHE / f'{i}.json').read_text(encoding='utf-8'))
    print(f"\n=== {i} | {d['brand']} | {d['epc']} | {d['date']}")
    cut = {'boxed_warning': 500, 'indications_and_usage': 650, 'mechanism_of_action': 650, 'contraindications': 350, 'adverse_reactions': 700,
           'drug_interactions': 450, 'information_for_patients': 500, 'warnings_and_cautions': 900, 'warnings': 700}
    if 'mechanism_of_action' not in d:
        cut['clinical_pharmacology'] = 700
    for p, n in cut.items():
        if p in d:
            print(f"[{p}] {re.sub(r'\s+', ' ', d[p])[:int(n * size)]}")


if __name__ == '__main__':
    if sys.argv[1] == '--show':
        for i in sys.argv[2:]:
            show(i)
    else:
        for line in Path(sys.argv[1]).read_text().splitlines():
            if not line.strip():
                continue
            i, name, *w = [s.strip() for s in line.split('|')]
            f = CACHE / f'{i}.json'
            if f.exists():
                continue
            d = fetch(i, name, *w)
            print(i, '—' if d is None else (d['brand'], d['epc'], sorted(set(PARTS[:8]) - set(d))))
            if d:
                f.write_text(json.dumps(d, ensure_ascii=False), encoding='utf-8')
