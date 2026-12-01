"""فحص ملفات بيانات «تدريب» بـ RDKit.
python3 -I scripts/train_check.py apps/web/molecules/train/org1.py [org2.py ...]   (pack-train.py runs it too)
"""
import sys, re, importlib.util
from rdkit import Chem
from rdkit.Chem import AllChem

ARROW = re.compile(r'^(\d+)(?:-(\d+))?>(\d+)(?:-(\d+))?~?$')
errs = []

def load(path):
    spec = importlib.util.spec_from_file_location('d', path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

def parse(smi, where):
    p = Chem.SmilesParserParams(); p.removeHs = False; p.sanitize = False
    m = Chem.MolFromSmiles(smi, p)
    if m is None:
        errs.append(f'{where}: SMILES ما انقرا: {smi}'); return None
    flags = Chem.SanitizeFlags.SANITIZE_ALL ^ Chem.SanitizeFlags.SANITIZE_SETAROMATICITY
    if Chem.SanitizeMol(m, flags, catchErrors=True) != Chem.SanitizeFlags.SANITIZE_NONE:
        errs.append(f'{where}: sanitize فشل: {smi}'); return None
    return m

def amap(m):
    d = {}
    for a in m.GetAtoms():
        n = a.GetAtomMapNum()
        if n:
            if n in d: errs.append(f'رقم ذرة مكرر {n}')
            d[n] = a.GetIdx()
    return d

def order(m, mp, a, b):
    if a not in mp or b not in mp: return 0
    bd = m.GetBondBetweenAtoms(mp[a], mp[b])
    return bd.GetBondTypeAsDouble() if bd else 0

def check(path):
    d = load(path); tag = path
    for k, (ar, en, smi, ch) in d.NODES.items():
        if parse(smi, f'{tag} node {k}') is None: continue
    ids = set()
    for e in d.EDGES:
        eid, a, b, reag, note, ch, mech = e
        if eid in ids: errs.append(f'{tag}: edge مكرر {eid}')
        ids.add(eid)
        for n in (a, b):
            if n not in d.NODES: errs.append(f'{tag}: edge {eid} ← عقدة مش موجودة {n}')
        if mech and mech not in {m['id'] for m in d.MECHS}:
            errs.append(f'{tag}: edge {eid} ← آلية مش موجودة {mech}')
    E = {e[0]: e for e in d.EDGES}
    for p in d.PROBLEMS:
        cur = p['start']
        for s in p['steps']:
            if s not in E: errs.append(f"{tag}: {p['id']} خطوة {s} مش بالخريطة"); break
            if E[s][1] != cur: errs.append(f"{tag}: {p['id']} الخطوة {s} بتبدأ من {E[s][1]} مش {cur}")
            cur = E[s][2]
        if cur != p['target']: errs.append(f"{tag}: {p['id']} بتوصل {cur} مش {p['target']}")
    for M in d.MECHS:
        mols = [parse(s['smi'], f"{tag} {M['id']} step{i+1}") for i, s in enumerate(M['steps'])]
        if None in mols: continue
        maps = [amap(m) for m in mols]
        # العناصر المرقمة لازم تضل نفسها
        for i in range(1, len(mols)):
            for n in set(maps[i]) & set(maps[i-1]):
                e0 = mols[i-1].GetAtomWithIdx(maps[i-1][n]).GetSymbol()
                e1 = mols[i].GetAtomWithIdx(maps[i][n]).GetSymbol()
                if e0 != e1: errs.append(f"{tag} {M['id']}: الذرة {n} تغيّرت {e0}→{e1}")
            lost = set(maps[i-1]) - set(maps[i])
            if lost: errs.append(f"{tag} {M['id']} step{i+1}: ذرات اختفت {sorted(lost)}")
        for i, s in enumerate(M['steps']):
            m, mp = mols[i], maps[i]
            nxt = (mols[i+1], maps[i+1]) if i + 1 < len(mols) else None
            if s['arrows'] and not nxt:
                errs.append(f"{tag} {M['id']}: آخر خطوة فيها أسهم")
            for ar in s['arrows']:
                w = f"{tag} {M['id']} step{i+1} '{ar}'"
                g = ARROW.match(ar)
                if not g: errs.append(f'{w}: صيغة غلط'); continue
                a, b, c, dd = [int(x) if x else None for x in g.groups()]
                for x in (a, b, c, dd):
                    if x is not None and x not in mp: errs.append(f'{w}: الذرة {x} مش موجودة'); break
                else:
                    if b is not None and not order(m, mp, a, b):
                        errs.append(f'{w}: ما في رابطة {a}-{b}')
                    if not nxt: continue
                    M2, mp2 = nxt
                    if b is None and dd is None:          # a>c
                        if order(M2, mp2, a, c) <= order(m, mp, a, c): errs.append(f'{w}: الرابطة {a}-{c} ما زادت')
                    elif b is None:                        # a>a-d
                        if c != a: errs.append(f'{w}: زوج حر لازم يبدأ من نفس الذرة'); continue
                        if order(M2, mp2, a, dd) <= order(m, mp, a, dd): errs.append(f'{w}: الـ π {a}-{dd} ما تكوّنت')
                    else:
                        if order(M2, mp2, a, b) >= order(m, mp, a, b): errs.append(f'{w}: الرابطة {a}-{b} ما نقصت')
                        if dd is None:                     # a-b>c
                            if c not in (a, b): errs.append(f'{w}: لازم تروح على ذرة من الرابطة')
                        else:                              # a-b>c-d
                            if c != b: errs.append(f'{w}: لازم الرابطة الجديدة تبدأ من {b}')
                            if order(M2, mp2, c, dd) <= order(m, mp, c, dd): errs.append(f'{w}: الرابطة {c}-{dd} ما زادت')
    return d

def cip(smi):
    m = Chem.MolFromSmiles(smi)
    from rdkit.Chem import rdCIPLabeler; rdCIPLabeler.AssignCIPLabels(m)
    return {a.GetAtomMapNum(): a.GetProp('_CIPCode') for a in m.GetAtoms() if a.HasProp('_CIPCode')}

def _cli():
    mods = {p: check(p) for p in sys.argv[1:]}
    for p, d in mods.items():
        for M in d.MECHS:
            for i, s in enumerate(M['steps']):
                c = cip(s['smi'])
                if c: print(f"  {p} {M['id']} step{i+1}: {c}")
        print(f"{p}: {len(d.NODES)} عقدة، {len(d.EDGES)} سهم، {len(d.PROBLEMS)} مسألة، {len(d.MECHS)} آلية")
    print('\n'.join(errs) if errs else 'OK ✓')
    sys.exit(1 if errs else 0)


if __name__ == '__main__':
    _cli()
