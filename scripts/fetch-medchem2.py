#!/usr/bin/env python3
"""Download the الكيمياء الطبية (2) molecules from PubChem (2026-12-02).

PubChem is blocked from the build environment, so this is meant to be run from a machine that can reach it:

    python3 -I scripts/fetch-medchem2.py            # everything in names.json
    python3 -I scripts/fetch-medchem2.py --pri 2    # only the ★★ ones (a drawing of them was in an exam question)
    python3 -I scripts/fetch-medchem2.py --only morphine,codeine

Reads   apps/web/molecules/medchem2/names.json   [{ id, en, ar, fam, cls, ch, pri, cid? }, ...]  (order = order in the viewer)
Writes  apps/web/molecules/medchem2/<CID>.sdf       the 3D conformer
        apps/web/molecules/medchem2/2d/<CID>.sdf    the 2D structure (the 2D drawing and the R/S values come from it)
        apps/web/molecules/medchem2/cids.txt        id -> CID, one per line  («ملف الأرقام»)
        apps/web/molecules/medchem2/meta.json       ready for scripts/pack-molecules.py --med2

Then:   python3 -I scripts/pack-molecules.py --med2     ->  apps/web/public/challenge/medchem2-data.js

Nothing already on disk is downloaded again, so it is safe to re-run after a failure. A molecule with no 3D conformer
(PubChem answers 404 for record_type=3d: big molecules such as tubocurarine) gets "d2": 1 in meta.json and only the 2D file —
pack-molecules.py then uses the drawing as the model. Names that PubChem does not know are listed at the end: look those up
by hand on pubchem.ncbi.nlm.nih.gov, then add  "cid": <number>  to that entry in names.json and run this again.
"""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'apps', 'web', 'molecules', 'medchem2')
API = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound'
UA = {'User-Agent': 'pharmaduck-molecule-fetch/1.0 (study site; contact via github.com/3bbfarra-creator/pharmaduck)'}
PAUSE = 0.25   # PubChem asks for no more than 5 requests a second


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def cid_of(name):
    url = f'{API}/name/{urllib.parse.quote(name)}/cids/TXT'
    try:
        txt = get(url).decode().strip()
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None
        raise
    first = txt.split('\n')[0].strip()
    return int(first) if first.isdigit() else None


def sdf(cid, kind):
    url = f'{API}/cid/{cid}/record/SDF/?record_type={kind}&response_type=save'
    try:
        return get(url)
    except urllib.error.HTTPError as e:
        if e.code in (404, 400):
            return None
        raise


def main():
    args = sys.argv[1:]
    pri = int(args[args.index('--pri') + 1]) if '--pri' in args else 0
    only = set(args[args.index('--only') + 1].split(',')) if '--only' in args else None

    names = json.load(open(os.path.join(SRC, 'names.json'), encoding='utf-8'))
    os.makedirs(os.path.join(SRC, '2d'), exist_ok=True)
    meta_path = os.path.join(SRC, 'meta.json')
    meta = json.load(open(meta_path, encoding='utf-8')) if os.path.exists(meta_path) else {}

    unknown, no3d, done = [], [], 0
    for e in names:
        if only is not None and e['id'] not in only:
            continue
        if only is None and e.get('pri', 0) < pri:
            continue

        cid = e.get('cid')
        if not cid:
            cid = cid_of(e.get('lookup') or e['en'])   # lookup = a name PubChem resolves when "en" does not
            time.sleep(PAUSE)
        if not cid:
            unknown.append(f"{e['id']} ({e['en']})")
            continue
        cid = str(cid)

        p3 = os.path.join(SRC, cid + '.sdf')
        p2 = os.path.join(SRC, '2d', cid + '.sdf')
        flat = False
        if not os.path.exists(p3):
            b = sdf(cid, '3d')
            time.sleep(PAUSE)
            if b:
                open(p3, 'wb').write(b)
            else:
                flat = True
                no3d.append(f"{e['id']} (CID {cid})")
        if not os.path.exists(p2):
            b = sdf(cid, '2d')
            time.sleep(PAUSE)
            if b:
                open(p2, 'wb').write(b)
            else:
                print(f"  ! no 2D structure for {e['id']} (CID {cid})", file=sys.stderr)
        if flat and not os.path.exists(p3) and not os.path.exists(p2):
            unknown.append(f"{e['id']} (CID {cid}: neither 3D nor 2D)")
            continue

        entry = {'id': e['id'], 'en': e['en'], 'ar': e['ar'], 'fam': e['fam'], 'cls': e['cls']}
        if flat or (not os.path.exists(p3) and os.path.exists(p2)):
            entry['d2'] = 1
        meta[cid] = entry
        done += 1
        print(f"{done:3d}. {e['id']:22s} CID {cid}{'  (2D only)' if entry.get('d2') else ''}")

    # meta.json in the order of names.json: the viewer shows the families in this order
    order = {e['id']: i for i, e in enumerate(names)}
    meta = dict(sorted(meta.items(), key=lambda kv: order.get(kv[1]['id'], 10 ** 6)))
    json.dump(meta, open(meta_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

    with open(os.path.join(SRC, 'cids.txt'), 'w', encoding='utf-8') as f:
        f.write('# الكيمياء الطبية (2): id -> PubChem CID (written by scripts/fetch-medchem2.py)\n')
        for cid, m in meta.items():
            f.write(f"{m['id']:24s} {cid}\n")

    print(f'\n{done} molecules in meta.json ({len(meta)} in total on disk)')
    if no3d:
        print(f'\nno 3D conformer ("d2": 1, the 2D drawing is the model) — {len(no3d)}:\n  ' + '\n  '.join(no3d))
    if unknown:
        print(f'\nPubChem did not find these — look them up by hand and add "cid" to names.json — {len(unknown)}:\n  '
              + '\n  '.join(unknown), file=sys.stderr)
    print('\nnext:  python3 -I scripts/pack-molecules.py --med2')


main()
