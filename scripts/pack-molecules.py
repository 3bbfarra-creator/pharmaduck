#!/usr/bin/env python3
"""Pack PubChem 3D conformer SDF files into the small data file the viewer reads (2026-12-01).

  apps/web/molecules/<cid>.sdf   one PubChem "3D conformer" download per drug (V2000 SDF)
  apps/web/molecules/meta.json   { "<cid>": { "id": "fluoxetine", "en": "...", "ar": "...", "fam": "pen", "cls": "..." } }
  ->  apps/web/public/challenge/medchem-data.js   (window.PD_MED_MOLS, loaded by the الكيمياء الدوائية page)

To add a drug: drop its SDF in the folder, add its entry to meta.json, run  python3 scripts/pack-molecules.py
then bump the ?v= of the medchem files in App.jsx and the version of public/sw.js.
Coordinates are centred and rounded to 0.01 Å (about 1–3 KB per drug).

Besides the atoms, every molecule gets "p": the key parts a student can point at («حلقة البيتا لاكتام», free COOH, p-NH2 ...),
found automatically from the bond graph (see parts()). Labels and explanations live in medchem-quiz.js (PD_MED_FEAT, keyed by the
same ids). Each part is a list of groups, a group is a list of atom numbers (start at 0, no hydrogens except none are needed)."""
import glob, json, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HERE, '..', 'apps', 'web')
SRC = os.path.join(WEB, 'molecules')
OUT = os.path.join(WEB, 'public', 'challenge', 'medchem-data.js')
MASS = {'H': 1.008, 'C': 12.011, 'N': 14.007, 'O': 15.999, 'F': 18.998, 'P': 30.974, 'S': 32.06, 'Cl': 35.45, 'Br': 79.904, 'I': 126.904}


def parse(path):
    lines = open(path, encoding='utf-8').read().split('\n')
    na, nb = int(lines[3][0:3]), int(lines[3][3:6])
    atoms, bonds = [], []
    for ln in lines[4:4 + na]:
        atoms.append((float(ln[0:10]), float(ln[10:20]), float(ln[20:30]), ln[31:34].strip()))
    for ln in lines[4 + na:4 + na + nb]:
        bonds.append((int(ln[0:3]) - 1, int(ln[3:6]) - 1, int(ln[6:9])))
    text = '\n'.join(lines)
    import re
    m = re.search(r'> <PUBCHEM_COMPOUND_CID>\s*\n(\d+)', text)
    cid = m.group(1) if m else lines[0].strip()
    return cid, atoms, bonds


def formula(syms):
    cnt = {}
    for s in syms:
        cnt[s] = cnt.get(s, 0) + 1
    order = [e for e in ('C', 'H') if e in cnt] + sorted(e for e in cnt if e not in ('C', 'H'))
    return ''.join(e + (str(cnt[e]) if cnt[e] > 1 else '') for e in order)


# ---------------------------------------------------------------- key parts
class G:
    """The bond graph of one molecule, with the small helpers the part finders use."""

    def __init__(self, el, bonds):
        self.el = el
        self.n = len(el)
        self.adj = [[] for _ in range(self.n)]
        self.o = {}
        for a, b, o in bonds:
            self.adj[a].append(b); self.adj[b].append(a)
            self.o[(a, b)] = self.o[(b, a)] = o
        self.heavy = [i for i in range(self.n) if el[i] != 'H']
        self.rings = self._rings()

    def nb(self, i):                       # heavy neighbours
        return [j for j in self.adj[i] if self.el[j] != 'H']

    def h(self, i):                        # number of hydrogens
        return sum(1 for j in self.adj[i] if self.el[j] == 'H')

    def bo(self, i, j):
        return self.o.get((i, j), 0)

    def dO(self, i):                       # oxygens double-bonded to i
        return [j for j in self.adj[i] if self.el[j] == 'O' and self.bo(i, j) == 2]

    def _rings(self, maxlen=7):
        """Chordless cycles up to maxlen atoms (so the outline of two fused rings is not counted)."""
        found = set()
        nbs = {i: self.nb(i) for i in self.heavy}
        for s in self.heavy:
            stack = [(s, [s])]
            while stack:
                v, path = stack.pop()
                for w in nbs[v]:
                    if w == s and len(path) >= 3:
                        found.add(frozenset(path))
                    elif w > s and w not in path and len(path) < maxlen:
                        stack.append((w, path + [w]))
        out = []
        for r in found:
            r = set(r)
            if all(sum(1 for w in self.nb(v) if w in r) == 2 for v in r):   # no chord
                out.append(r)
        return out

    def ring_el(self, r):
        return sorted(self.el[i] for i in r)

    def side(self, start, block):
        """All heavy atoms reachable from start without passing through the atoms in block."""
        seen, stack = set(), [start]
        while stack:
            v = stack.pop()
            if v in seen or v in block or self.el[v] == 'H':
                continue
            seen.add(v)
            stack.extend(self.nb(v))
        return seen

    def aromatic6(self):
        out = []
        for r in self.rings:
            if len(r) == 6 and all(self.el[v] in ('C', 'N') for v in r) and all(
                    [self.el[w] for w in self.nb(v) if self.bo(v, w) == 2] in (['C'], ['N']) for v in r):
                out.append(r)   # every atom has exactly one double bond, to carbon or nitrogen (in any Kekulé form)
        return out


def parts(el, bonds):
    g = G(el, bonds)
    P = {}

    def put(name, grp):
        grp = sorted(set(grp))
        if grp and grp not in P.setdefault(name, []):
            P[name].append(grp)

    ar6 = g.aromatic6()
    ar_atoms = set().union(*ar6) if ar6 else set()

    # --- beta-lactam ring (azetidin-2-one) and what is fused to it
    bl = []
    for r in g.rings:
        if len(r) == 4 and g.ring_el(r) == ['C', 'C', 'C', 'N']:
            for c in r:
                if el[c] == 'C' and g.dO(c) and any(w in r and el[w] == 'N' for w in g.nb(c)):
                    bl.append((r, c)); put('blactam', list(r) + g.dO(c)); break
    bl_atoms = set().union(*[r for r, _ in bl]) if bl else set()
    fused = []
    for r in g.rings:
        if len(r) in (5, 6) and any(len(r & b) == 2 for b, _ in bl):
            fused.append(r)
    sys_atoms = set(bl_atoms)
    for r in fused:
        sys_atoms |= r
    for r in fused:
        e = g.ring_el(r)
        if len(r) == 5 and 'S' in e and 'N' in e:
            put('thiazolidine', r)
            s = [v for v in r if el[v] == 'S'][0]
            if len(g.dO(s)) == 2:
                put('sulfone_ring', [s] + g.dO(s))
        if len(r) == 5 and 'O' in e and 'N' in e:
            put('oxazolidine', r)
            o = [v for v in r if el[v] == 'O'][0]
            for c in g.nb(o):
                for x in g.nb(c):
                    if x not in r and g.bo(c, x) == 2 and el[x] == 'C':
                        put('enol_ether', [o, c, x])
        if len(r) == 5 and e == ['C', 'C', 'C', 'C', 'N'] and any(g.bo(a, b) == 2 for a in r for b in r if a < b):
            put('carbapenem_ring', r)
            for v in r:
                for m in g.nb(v):
                    if el[m] == 'C' and len(g.nb(m)) == 1 and g.h(m) == 3 and m not in r:
                        put('c1_methyl', [v, m])
                    if el[m] == 'S' and m not in r:
                        put('thio_side', g.side(m, set(r)))

    # --- carboxylic acids and their esters
    for c in g.heavy:
        if el[c] != 'C' or len(g.dO(c)) != 1:
            continue
        o1 = g.dO(c)[0]
        singles = [w for w in g.nb(c) if el[w] == 'O' and w != o1]
        x = [w for w in g.nb(c) if el[w] != 'O']
        if len(singles) != 1 or len(x) != 1 or any(c in r for r in g.rings):
            continue
        o2, x = singles[0], x[0]
        alpha = any(el[y] == 'C' and g.dO(y) and any(el[z] == 'N' and g.h(z) == 1 for z in g.nb(y)) for y in g.nb(x) if y != c)
        if g.h(o2) == 1:
            put('cooh_ring' if x in sys_atoms else 'cooh_alpha' if alpha else 'cooh_other', [c, o1, o2])
        elif x in sys_atoms or alpha:
            rest = g.side(g.nb(o2)[0] if g.nb(o2)[0] != c else g.nb(o2)[1], {c}) if len(g.nb(o2)) == 2 else set()
            put('prodrug_ester', [c, o1, o2] + list(rest))

    # --- acylamino side chain on the beta-lactam ring
    for n in g.heavy:
        if el[n] != 'N' or n in bl_atoms or g.h(n) != 1:
            continue
        ring_c = [w for w in g.nb(n) if w in bl_atoms]
        co = [w for w in g.nb(n) if el[w] == 'C' and g.dO(w) and w not in bl_atoms]
        if ring_c and co:
            c = co[0]
            put('sidechain', [n] + list(g.side(c, {n})))
            r_side = g.side(c, {n, *g.dO(c)})
            alpha_c = [w for w in g.nb(c) if el[w] == 'C']
            for a in alpha_c:
                for w in g.nb(a):
                    if el[w] == 'N' and g.h(w) == 2:
                        put('alpha_amino', [w])
                    if el[w] == 'N' and g.h(w) == 1:
                        for u in g.nb(w):
                            if el[u] == 'C' and g.dO(u) and any(el[z] == 'N' for z in g.nb(u) if z != w) and not any(u in r for r in g.rings):
                                put('ureido', [w, u] + g.dO(u) + [z for z in g.nb(u) if z != w and el[z] == 'N'])

    # --- aromatic groups
    for r in ar6:
        for v in r:
            for w in g.nb(v):
                if w in r:
                    continue
                if el[w] == 'O' and g.h(w) == 1:
                    put('phenol_oh', [w])
                if el[w] in ('Cl', 'F', 'Br', 'I'):
                    put('halogen', [w])
    for c in g.heavy:                                       # halogens on any carbon
        if el[c] in ('Cl', 'F', 'Br', 'I') and g.nb(c) and el[g.nb(c)[0]] == 'C':
            put('halogen', [c])
    if 'halogen' in P:
        P['halogen'] = [sorted(set(x for grp in P['halogen'] for x in grp))]
    meo = {}                                                # ring -> methoxy groups
    for ri, r in enumerate(ar6):
        for v in r:
            for o in g.nb(v):
                if el[o] == 'O' and o not in r:
                    me = [w for w in g.nb(o) if w != v and el[w] == 'C' and len(g.nb(w)) == 1 and g.h(w) == 3]
                    if me:
                        meo.setdefault(ri, []).append((o, me[0]))
    for ri, lst in meo.items():
        if all(el[v] == 'C' for v in ar6[ri]):
            if len(lst) == 2:
                put('dimethoxy', [x for pair in lst for x in pair])
            if len(lst) == 3:
                put('trimethoxyphenyl', list(ar6[ri]) + [x for pair in lst for x in pair])
    for o in g.heavy:                                       # 6-methoxy on the beta-lactam carbon
        if el[o] == 'O' and len(g.nb(o)) == 2 and g.h(o) == 0:
            a, b = g.nb(o)
            for ring_c, me in ((a, b), (b, a)):
                if ring_c in bl_atoms and el[me] == 'C' and len(g.nb(me)) == 1 and g.h(me) == 3:
                    put('methoxy_6', [o, me])
    for r in g.rings:
        e = g.ring_el(r)
        if len(r) == 5 and e == ['C', 'C', 'C', 'C', 'S']:
            put('thiophene', r)
        if len(r) == 5 and e == ['C', 'C', 'C', 'N', 'O'] and any(el[a] == 'O' and any(el[b] == 'N' and b in g.nb(a) for b in r) for a in r):
            put('isoxazole', r)
        if len(r) == 5 and e == ['C', 'C', 'N', 'N', 'N']:
            put('triazole', r)
        if len(r) == 3 and set(e) == {'C'}:
            put('cyclopropane', r)
        if len(r) == 5 and 'S' in e and 'N' in e and r not in fused:
            for v in r:
                for w in g.nb(v):
                    if w not in r and el[w] == 'N' and g.h(w) == 2:
                        put('aminothiazole', list(r) + [w])
    for i, r1 in enumerate(ar6):                            # naphthalene = two fused benzene rings
        for r2 in ar6[i + 1:]:
            if len(r1 & r2) == 2 and all(el[v] == 'C' for v in r1 | r2):
                put('naphthalene', list(r1 | r2))

    # --- sulfonamides and friends
    for s in g.heavy:
        if el[s] != 'S' or len(g.dO(s)) != 2:
            continue
        others = [w for w in g.nb(s) if w not in g.dO(s)]
        ar_c = [w for w in others if w in ar_atoms]
        ns = [w for w in others if el[w] == 'N']
        if ar_c and len(others) == 2 and ns:
            n1 = ns[0]
            put('sulfonamide', [s, n1] + g.dO(s))
            beyond = g.side(n1, {s}) - {n1}
            if beyond:
                put('n1_group', list(beyond))
        if len(ar_c) == 2 and len(others) == 2:
            put('sulfone_diaryl', [s] + g.dO(s))
        for ac in ar_c:                                     # the group para to the sulfonyl
            for r in ar6:
                if ac in r:
                    ring_order = _cycle(g, r)
                    k = ring_order.index(ac)
                    p = ring_order[(k + 3) % 6]
                    for n in g.nb(p):
                        if n in r or el[n] != 'N':
                            continue
                        if g.h(n) == 2:
                            put('p_amino', [n])
                        elif any(el[c] == 'C' and g.dO(c) for c in g.nb(n)):
                            c = [c for c in g.nb(n) if el[c] == 'C' and g.dO(c)][0]
                            put('n4_acyl', [n] + list(g.side(c, {n})))
                        elif any(el[m] == 'N' and g.bo(n, m) == 2 for m in g.nb(n)):
                            put('azo', [n] + [m for m in g.nb(n) if el[m] == 'N' and g.bo(n, m) == 2])
        if sum(1 for w in g.nb(s) if el[w] == 'O') >= 3:   # sulfonic acid / N-sulfonate (monobactams)
            put('n_sulfonate', [s] + [w for w in g.nb(s) if el[w] == 'O'])
    # --- trimethoprim: 2,4-diaminopyrimidine
    for r in ar6:
        if g.ring_el(r) == ['C', 'C', 'C', 'C', 'N', 'N']:
            nh2 = [w for v in r for w in g.nb(v) if w not in r and el[w] == 'N' and g.h(w) == 2]
            if len(nh2) == 2:
                put('diaminopyrimidine', list(r) + nh2)
    # --- carbapenem / monobactam / other side groups
    for c in g.heavy:
        if el[c] == 'C' and c not in bl_atoms and g.h(c) == 1 and len(g.nb(c)) == 3:
            ohs = [w for w in g.nb(c) if el[w] == 'O' and g.h(w) == 1]
            me = [w for w in g.nb(c) if el[w] == 'C' and len(g.nb(w)) == 1 and g.h(w) == 3]
            rc = [w for w in g.nb(c) if w in bl_atoms]
            if ohs and me and rc:
                put('hydroxyethyl', [c, ohs[0], me[0]])
        if el[c] == 'C' and g.h(c) == 1:                    # formimidoyl  -NH-CH=NH
            ns = [w for w in g.nb(c) if el[w] == 'N']
            if len(ns) == 2 and any(g.bo(c, w) == 2 for w in ns) and not any(w in r for r in g.rings for w in ns):
                put('formimidoyl', [c] + ns)
        if el[c] == 'C' and len(g.nb(c)) == 3 and any(el[w] == 'N' and g.bo(c, w) == 2 and not any(w in r for r in g.rings) and any(el[x] == 'O' for x in g.nb(w) if x != c) for w in g.nb(c)):
            n = [w for w in g.nb(c) if el[w] == 'N' and g.bo(c, w) == 2][0]
            put('oxime', [c, n] + [x for x in g.nb(n) if el[x] == 'O'])
        if el[c] == 'C' and c in bl_atoms and any(el[w] == 'N' and w in bl_atoms for w in g.nb(c)):
            me = [w for w in g.nb(c) if el[w] == 'C' and len(g.nb(w)) == 1 and g.h(w) == 3]
            if me and not any(el[w] == 'S' for w in g.nb(c)):
                put('c4_methyl', [c] + me)
    for n in g.heavy:                                       # amino acid (cilastatin)
        if el[n] == 'N' and g.h(n) == 2:
            for c in g.nb(n):
                for x in g.nb(c):
                    if el[x] == 'C' and len(g.dO(x)) == 1 and any(el[o] == 'O' and g.h(o) == 1 for o in g.nb(x)):
                        put('amino_acid', [n, c, x] + g.dO(x) + [o for o in g.nb(x) if el[o] == 'O' and g.h(o) == 1])
    return P


def _cycle(g, r):
    """The atoms of a ring in order around it."""
    start = min(r)
    order, prev, cur = [start], None, start
    while True:
        nxt = [w for w in g.nb(cur) if w in r and w != prev]
        if not nxt:
            break
        w = nxt[0]
        if w == start:
            break
        order.append(w); prev, cur = cur, w
        if len(order) == len(r):
            break
    return order


def main():
    meta = json.load(open(os.path.join(SRC, 'meta.json'), encoding='utf-8'))
    mols = []
    # the order of meta.json is the order in the viewer (the first drug of a family is the one shown when the family is chosen)
    files = {os.path.basename(p).split('.')[0]: p for p in glob.glob(os.path.join(SRC, '*.sdf'))}
    order = [c for c in meta if c in files] + sorted((c for c in files if c not in meta), key=int)
    for path in (files[c] for c in order):
        cid, atoms, bonds = parse(path)
        info = meta.get(cid)
        if not info:
            print(f'WARNING: no meta.json entry for CID {cid} ({os.path.basename(path)}), skipped', file=sys.stderr)
            continue
        for a in atoms:
            if a[3] not in MASS:
                sys.exit(f'unknown element {a[3]} in {path}: add it to MASS and to EL in medchem.js')
        heavy = [a for a in atoms if a[3] != 'H'] or atoms
        cx, cy, cz = (sum(a[i] for a in heavy) / len(heavy) for i in range(3))
        pts = [(a[0] - cx, a[1] - cy, a[2] - cz) for a in atoms]
        radius = max(math.sqrt(x * x + y * y + z * z) for x, y, z in pts)
        syms = [a[3] for a in atoms]
        mols.append({
            'id': info['id'], 'cid': int(cid), 'en': info['en'], 'ar': info['ar'], 'fam': info.get('fam', 'other'), 'cls': info['cls'],
            'f': formula(syms), 'mw': round(sum(MASS[s] for s in syms), 1), 'r': round(radius, 2),
            'el': ' '.join(syms),
            'xyz': [round(v, 2) for p in pts for v in p],
            'b': [v for bd in bonds for v in bd],
            'p': parts(syms, bonds),
        })
    head = ('/* PharmaDuck — الكيمياء الدوائية: 3D structures (PubChem 3D conformers). GENERATED by scripts/pack-molecules.py from\n'
            '   apps/web/molecules/*.sdf — do not edit by hand. Per molecule: el = element of each atom, xyz = x,y,z in Å (centred),\n'
            '   b = bond list a,b,order (atom numbers start at 0), r = farthest atom, f = formula, mw = molar mass,\n'
            '   p = key parts found from the bond graph: { part id: [ [atom numbers], ... ] } (labels in medchem-quiz.js). */\n')
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(head + 'window.PD_MED_MOLS = ' + json.dumps(mols, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(f'{len(mols)} molecule(s) -> {os.path.relpath(OUT)} ({os.path.getsize(OUT)} bytes)')
    if '--parts' in sys.argv:
        for m in mols:
            print(f"{m['id']:22s} {m['f']:14s} " + ', '.join(f"{k}x{len(v)}" for k, v in sorted(m['p'].items())))


main()
