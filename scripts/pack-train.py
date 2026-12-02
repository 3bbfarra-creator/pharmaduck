#!/usr/bin/env python3
"""Pack the «تدريب» data of the organic pages (2026-12-01): reaction map, «حوّل الجزيء» problems, mechanisms with electron arrows.

  apps/web/molecules/train/org1.py  ->  apps/web/public/challenge/organic-train.js   (window.PD_ORG_TRAIN)
  apps/web/molecules/train/org2.py  ->  apps/web/public/challenge/organic2-train.js  (window.PD_ORG2_TRAIN)

Run:  python3 -I scripts/pack-train.py      (needs RDKit: pip install rdkit)
The data files say how SMILES, atom maps and arrows are written. Every SMILES becomes a 2D drawing in the same shape as the
molecule data (el, b, g = {xy, w, q}, d2) so medchem.js svg2d() draws it: the atoms that are drawn come first (heavy atoms, R groups
and the explicit [H:n] an arrow points at), the hidden hydrogens after them. Mechanism steps are laid out so the reacting pieces sit
next to each other and each step is turned to line up with the one before it. Arrows become [from a, from b|-1, to a, to b|-1, flip]
with atom numbers of the drawing. scripts/train_check.py checks the data first (every arrow really makes or breaks its bond)."""
import importlib.util, json, math, os, sys
from rdkit import Chem
from rdkit.Chem import rdDepictor
from rdkit.Geometry import Point3D

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HERE, '..', 'apps', 'web')
sys.path.insert(0, HERE)
import train_check  # noqa: E402

JOBS = [('org1', 'organic-train.js', 'PD_ORG_TRAIN', 'الكيمياء العضوية (1)'),
        ('org2', 'organic2-train.js', 'PD_ORG2_TRAIN', 'الكيمياء العضوية (2)')]
RLAB = {1: 'R', 2: 'R′', 3: 'R″', 9: 'Ar'}
rdDepictor.SetPreferCoordGen(True)


def load(name):
    path = os.path.join(WEB, 'molecules', 'train', name + '.py')
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return path, m


def mol_of(smi):
    p = Chem.SmilesParserParams(); p.removeHs = False; p.sanitize = False
    m = Chem.MolFromSmiles(smi, p)
    Chem.SanitizeMol(m, Chem.SanitizeFlags.SANITIZE_ALL ^ Chem.SanitizeFlags.SANITIZE_SETAROMATICITY)
    Chem.SetAromaticity(m); Chem.Kekulize(m, clearAromaticFlags=True)   # aromatic node SMILES: draw alternating bonds
    Chem.AssignStereochemistry(m, cleanIt=True, force=True)
    return m


def xy(m):
    c = m.GetConformer()
    return [[c.GetAtomPosition(i).x, c.GetAtomPosition(i).y] for i in range(m.GetNumAtoms())]


def set_xy(m, P):
    c = m.GetConformer()
    for i, (x, y) in enumerate(P): c.SetAtomPosition(i, Point3D(x, y, 0))


def layout(m, arrows):
    """2D coordinates, bond length 1. Separate pieces (a nucleophile, a leaving ion …) are moved next to the atom their arrow
    attacks, the rest go to the right."""
    rdDepictor.Compute2DCoords(m)
    P = xy(m)
    L = [math.dist(P[b.GetBeginAtomIdx()], P[b.GetEndAtomIdx()]) for b in m.GetBonds()]
    s = 1 / (sorted(L)[len(L) // 2] if L else 1)
    P = [[x * s, y * s] for x, y in P]
    frags = sorted(Chem.GetMolFrags(m), key=len, reverse=True)
    if len(frags) > 1:
        idx = {a.GetAtomMapNum(): a.GetIdx() for a in m.GetAtoms() if a.GetAtomMapNum()}
        links = []   # (atom in one piece, atom it attacks)
        for ar in arrows:
            g = train_check.ARROW.match(ar).groups()
            a, b, c, d = [int(x) if x else None for x in g]
            links.append((idx[a], idx[d if (b is None and d is not None) else c]))
            if b is not None and d is not None: links.append((idx[b], idx[d]))
        placed = set(frags[0])
        nb = lambda i: [n.GetIdx() for n in m.GetAtomWithIdx(i).GetNeighbors()]
        for F in frags[1:]:
            F = set(F)
            hit = next(((u, v) for u, v in links if u in F and v in placed), None) or next(((v, u) for u, v in links if v in F and u in placed), None)
            if hit:
                u, v = hit
                vx = [P[v][0] - P[j][0] for j in nb(v) if j in placed] or [1.0]
                vy = [P[v][1] - P[j][1] for j in nb(v) if j in placed] or [0.0]
                dx, dy = sum(vx), sum(vy); l = math.hypot(dx, dy) or 1; dx, dy = dx / l, dy / l
                if not nb(v): dx, dy = 1.0, 0.0
                cx, cy = sum(P[i][0] for i in F) / len(F), sum(P[i][1] for i in F) / len(F)
                for dist in [x / 10 for x in range(15, 80, 1)]:
                    tx, ty = P[v][0] + dx * dist - P[u][0], P[v][1] + dy * dist - P[u][1]
                    Q = {i: [P[i][0] + tx, P[i][1] + ty] for i in F}
                    # turn the piece so its body points away from the target
                    ox, oy = cx + tx - Q[u][0], cy + ty - Q[u][1]
                    if math.hypot(ox, oy) > 0.1:
                        ang = math.atan2(dy, dx) - math.atan2(oy, ox); ca, sa = math.cos(ang), math.sin(ang)
                        Q = {i: [Q[u][0] + (Q[i][0] - Q[u][0]) * ca - (Q[i][1] - Q[u][1]) * sa,
                                 Q[u][1] + (Q[i][0] - Q[u][0]) * sa + (Q[i][1] - Q[u][1]) * ca] for i in F}
                    if all(math.dist(Q[i], P[j]) > 0.95 for i in F for j in placed): break
            else:
                x1 = max(P[j][0] for j in placed); y0 = sum(P[j][1] for j in placed) / len(placed)
                fx0 = min(P[i][0] for i in F); fy = sum(P[i][1] for i in F) / len(F)
                Q = {i: [P[i][0] - fx0 + x1 + 1.6, P[i][1] - fy + y0] for i in F}
            for i in F: P[i] = Q[i]
            placed |= F
    set_xy(m, P)


def align(m, prev):
    """Turn (and if needed mirror) this step so the atoms it shares with the previous step sit where they were."""
    pm = {a.GetAtomMapNum(): i for i, a in enumerate(prev.GetAtoms()) if a.GetAtomMapNum()}
    P, Q = xy(m), xy(prev)
    env = lambda a: sorted(n.GetAtomMapNum() for n in a.GetNeighbors())
    common = [a for a in m.GetAtoms() if a.GetAtomMapNum() in pm]
    stable = [a for a in common if env(a) == env(prev.GetAtomWithIdx(pm[a.GetAtomMapNum()]))]   # bonds unchanged in this step
    pairs = [(P[a.GetIdx()], Q[pm[a.GetAtomMapNum()]]) for a in (stable if len(stable) >= 3 else common)]
    if len(pairs) < 2: return
    best = None
    for mir in (1, -1):
        A = [(x, y * mir) for (x, y), _ in pairs]; B = [b for _, b in pairs]
        ax, ay = sum(p[0] for p in A) / len(A), sum(p[1] for p in A) / len(A)
        bx, by = sum(p[0] for p in B) / len(B), sum(p[1] for p in B) / len(B)
        sxx = sum((a[0] - ax) * (b[0] - bx) + (a[1] - ay) * (b[1] - by) for a, b in zip(A, B))
        sxy = sum((a[0] - ax) * (b[1] - by) - (a[1] - ay) * (b[0] - bx) for a, b in zip(A, B))
        t = math.atan2(sxy, sxx); c, s = math.cos(t), math.sin(t)
        T = lambda x, y: (bx + (x - ax) * c - (y - ay) * s, by + (x - ax) * s + (y - ay) * c)
        err = sum(math.dist(T(*a), b) ** 2 for a, b in zip(A, B))
        if best is None or err < best[0] - 1e-6: best = (err, mir, T)
    _, mir, T = best
    set_xy(m, [T(x, y * mir) for x, y in P])


def pack(m, mid):
    """RDKit molecule with 2D coordinates -> the molecule data shape svg2d() reads."""
    n = m.GetNumAtoms()
    Chem.WedgeMolBonds(m, m.GetConformer())
    P = xy(m)
    cx = (min(p[0] for p in P) + max(p[0] for p in P)) / 2; cy = (min(p[1] for p in P) + max(p[1] for p in P)) / 2
    P = [[x - cx, y - cy] for x, y in P]
    el, xyz, b, w, q, amap = [], [], [], [], [], {}
    for a in m.GetAtoms():
        s = RLAB.get(a.GetIsotope(), 'R') if a.GetAtomicNum() == 0 else a.GetSymbol()
        el.append(s); xyz += [round(P[a.GetIdx()][0], 2), round(P[a.GetIdx()][1], 2), 0]
        if a.GetFormalCharge(): q += [a.GetIdx(), a.GetFormalCharge()]
        if a.GetAtomMapNum(): amap[a.GetAtomMapNum()] = a.GetIdx()
    for bd in m.GetBonds():
        i, j = bd.GetBeginAtomIdx(), bd.GetEndAtomIdx()
        b += [i, j, int(bd.GetBondTypeAsDouble())]
        dr = bd.GetBondDir()
        if dr in (Chem.BondDir.BEGINWEDGE, Chem.BondDir.BEGINDASH): w += [i, j, 1 if dr == Chem.BondDir.BEGINWEDGE else 6]
    k = n
    for a in m.GetAtoms():   # hidden hydrogens after the drawn atoms (svg2d counts them for the labels)
        for _ in range(a.GetTotalNumHs()):
            el.append('H'); xyz += [xyz[a.GetIdx() * 3], xyz[a.GetIdx() * 3 + 1], 0]; b += [a.GetIdx(), k, 1]; k += 1
    r = max([math.hypot(x, y) for x, y in P] + [1])
    mol = {'id': mid, 'el': ' '.join(el), 'xyz': xyz, 'b': b, 'r': round(r, 2), 'd2': 1,
           'g': {'xy': [round(v, 2) for p in P for v in p], 'w': w, 'q': q}}
    return mol, amap


def arrow_idx(ar, amap):
    a, b, c, d = [int(x) if x else None for x in train_check.ARROW.match(ar).groups()]
    f = lambda x: amap[x] if x is not None else -1
    return [f(a), f(b), f(c), f(d), 1 if ar.endswith('~') else 0]


def build(name, D):
    mols, out = {}, {'rs': list(getattr(D, 'RS', []))}
    if getattr(D, 'RSN', None):
        out['rsn'] = dict(D.RSN)   # 2026-12-02: a note per R/S molecule, shown after the answer
    nodes = []
    for k, (ar, en, smi, ch) in D.NODES.items():
        m = mol_of(smi); layout(m, [])
        mols['tr-' + name + '-' + k], _ = pack(m, 'tr-' + name + '-' + k)
        nodes.append({'id': k, 'ar': ar, 'en': en, 'ch': ch, 'mol': 'tr-' + name + '-' + k})
    out['nodes'] = nodes
    out['edges'] = [{'id': e[0], 'a': e[1], 'b': e[2], 'r': e[3], 't': e[4], 'ch': e[5], **({'m': e[6]} if e[6] else {})} for e in D.EDGES]
    out['probs'] = [{'id': p['id'], 't': p['title'], 'a': p['start'], 'b': p['target'], 's': p['steps']} for p in D.PROBLEMS]
    mechs = []
    for M in D.MECHS:
        steps, prev = [], None
        for i, s in enumerate(M['steps']):
            m = mol_of(s['smi']); layout(m, s['arrows'])
            if prev is not None: align(m, prev)
            mid = f"tr-{name}-{M['id']}-{i + 1}"
            mols[mid], amap = pack(m, mid)
            steps.append({'mol': mid, 'ar': [arrow_idx(a, amap) for a in s['arrows']], 't': s['note']})
            prev = m
        mechs.append({'id': M['id'], 't': M['title'], 'ch': M['ch'], 'steps': steps})
    out['mechs'] = mechs
    out['mols'] = mols
    return out


def main():
    paths = [load(j[0]) for j in JOBS]
    for p, _ in paths: train_check.check(p)
    if train_check.errs:
        print('\n'.join(train_check.errs)); sys.exit(1)
    for (name, fn, var, title), (_, D) in zip(JOBS, paths):
        data = build(name, D)
        js = (f"/* PharmaDuck — {title}: data for the «تدريب» tab (chem-train.js). GENERATED by scripts/pack-train.py from\n"
              f"   apps/web/molecules/train/{name}.py — do not edit by hand.\n"
              "   rs = molecules for the «R أو S؟» trainer (their R/S is in the subject's data file, field rs) · nodes / edges = reaction map\n"
              "   (edge: a → b, r = reagent, t = note, m = mechanism) · probs = «حوّل الجزيء» (s = edge ids in order) · mechs = steps with\n"
              "   electron arrows [from atom, from bond end|-1, to atom, to bond end|-1, flip] · mols = 2D drawings in the molecule data shape. */\n"
              f"window.{var} = {json.dumps(data, ensure_ascii=False, separators=(',', ':'))};\n")
        out = os.path.join(WEB, 'public', 'challenge', fn)
        open(out, 'w', encoding='utf-8').write(js)
        print(f"{fn}: {len(data['nodes'])} عقدة، {len(data['edges'])} سهم، {len(data['probs'])} مسألة، {len(data['mechs'])} آلية، "
              f"{len(data['mols'])} رسمة، {len(js) // 1024} KB")


if __name__ == '__main__':
    main()
