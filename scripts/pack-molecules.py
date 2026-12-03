#!/usr/bin/env python3
"""Pack PubChem 3D conformer SDF files into the small data file the viewer reads (2026-12-01).

  apps/web/molecules/<cid>.sdf   one PubChem "3D conformer" download per drug (V2000 SDF)
  apps/web/molecules/meta.json   { "<cid>": { "id": "fluoxetine", "en": "...", "ar": "...", "fam": "pen", "cls": "..." } }
  ->  apps/web/public/challenge/medchem-data.js   (window.PD_MED_MOLS, loaded by the الكيمياء الدوائية page)

To add a drug: drop its SDF in the folder, add its entry to meta.json, run  python3 scripts/pack-molecules.py
(organic chemistry: the same in apps/web/molecules/organic/, run it with --org -> organic-data.js, window.PD_ORG_MOLS)
then bump the ?v= of the medchem files in App.jsx and the version of public/sw.js.
Coordinates are centred and rounded to 0.01 Å (about 1–3 KB per drug).

Besides the atoms, every molecule gets "p": the key parts a student can point at («حلقة البيتا لاكتام», free COOH, p-NH2 ...),
found automatically from the bond graph (see parts()). Labels and explanations live in medchem-quiz.js (PD_MED_FEAT, keyed by the
same ids). Each part is a list of groups, a group is a list of atom numbers (start at 0, no hydrogens except none are needed)."""
import glob, json, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HERE, '..', 'apps', 'web')
# 2026-12-01: --org packs molecules/organic/ (الكيمياء العضوية 1), --org2 packs molecules/organic2/ (الكيمياء العضوية 2)
# 2026-12-02: --med2 packs molecules/medchem2/ (الكيمياء الطبية 2) -> medchem2-data.js, window.PD_MED2_MOLS
# 2026-12-03: --med3 does the same for molecules/medchem3/ (الكيمياء الطبية 3) -> medchem3-data.js, window.PD_MED3_MOLS
MED2 = '--med2' in sys.argv
MED3 = '--med3' in sys.argv
ORG2 = '--org2' in sys.argv
ORG = ORG2 or '--org' in sys.argv
SUB = 'medchem3' if MED3 else 'medchem2' if MED2 else 'organic2' if ORG2 else 'organic' if ORG else ''
SRC = os.path.join(WEB, 'molecules', SUB) if SUB else os.path.join(WEB, 'molecules')
OUT = os.path.join(WEB, 'public', 'challenge', (SUB + '-data.js') if SUB else 'medchem-data.js')
VAR = 'PD_MED3_MOLS' if MED3 else 'PD_MED2_MOLS' if MED2 else 'PD_ORG2_MOLS' if ORG2 else 'PD_ORG_MOLS' if ORG else 'PD_MED_MOLS'
MASS = {'H': 1.008, 'C': 12.011, 'N': 14.007, 'O': 15.999, 'F': 18.998, 'P': 30.974, 'S': 32.06, 'Cl': 35.45, 'Br': 79.904, 'I': 126.904, 'Na': 22.990, 'Pt': 195.084}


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


def read_2d():
    """All 2D drawings in molecules/2d/*.sdf (one record per file, or a PubChem multi-record download): cid -> record.
    PubChem numbers the heavy atoms the same way in its 2D and 3D records, so the drawing shares atom numbers with the 3D
    model (the key parts light up on both)."""
    import re
    out = {}
    for path in glob.glob(os.path.join(SRC, '2d', '*.sdf')):
        for rec in open(path, encoding='utf-8').read().split('$$$$'):
            if not rec.strip():
                continue
            L = rec.strip('\n').split('\n')
            k = next((i for i, l in enumerate(L) if 'V2000' in l), None)
            m = re.search(r'> <PUBCHEM_COMPOUND_CID>\s*\n(\d+)', rec)
            if k is None or not m:
                continue
            na, nb = int(L[k][0:3]), int(L[k][3:6])
            atoms = [(float(l[0:10]), float(l[10:20]), l[31:34].strip()) for l in L[k + 1:k + 1 + na]]
            bonds = [(int(l[0:3]) - 1, int(l[3:6]) - 1, int(l[6:9]), int(l[9:12] or 0)) for l in L[k + 1 + na:k + 1 + na + nb]]
            chg = []
            for l in L:
                if l.startswith('M  CHG'):
                    v = l.split()[3:]
                    chg += [(int(v[i]) - 1, int(v[i + 1])) for i in range(0, len(v), 2)]
            out[m.group(1)] = (atoms, bonds, chg)
    return out


def iso_map(el, adj_a, adj_b):
    """Map every atom of graph A onto graph B (same elements, same connectivity), or None if they differ.

    Backtracking over a BFS order, so each atom after the first already touches a mapped one and the
    branching stays small. Molecules here are a few dozen heavy atoms, so this is instant.
    """
    n = len(el)
    order, seen = [], set()
    for s in range(n):
        if s in seen:
            continue
        seen.add(s); q = [s]
        while q:
            v = q.pop(0); order.append(v)
            for w in sorted(adj_a[v]):
                if w not in seen:
                    seen.add(w); q.append(w)
    cand = {v: [u for u in range(n) if el[u] == el[v] and len(adj_b[u]) == len(adj_a[v])] for v in range(n)}
    m, used = {}, set()

    def bt(i):
        if i == len(order):
            return True
        v = order[i]
        for u in cand[v]:
            if u in used:
                continue
            # every already-mapped atom must stay a neighbour, and a non-neighbour must stay one
            if any((m[w] in adj_b[u]) != (w in adj_a[v]) for w in m):
                continue
            m[v] = u; used.add(u)
            if bt(i + 1):
                return True
            del m[v]; used.discard(u)
        return False

    return m if bt(0) else None


def drawing(rec, syms, bonds3d):
    """2D drawing data for the info card: xy of the heavy atoms (y up, centred), wedge bonds, charges.

    2026-12-03: PubChem does not always number a compound's 2D and 3D records the same way —
    chlordiazepoxide (CID 2712) has two of its carbons swapped — and the drawing is made by putting
    the 3D record's bonds on the 2D record's coordinates, so a swap used to send bonds straight across
    the molecule. The two graphs are now matched up, and the coordinates follow the 3D numbering.
    """
    atoms, bonds, chg = rec
    heavy = [a for a in atoms if a[2] != 'H']
    nh = len(heavy)
    if [a[2] for a in atoms[:nh]] != syms[:nh] or any(a[2] == 'H' for a in atoms[:nh]):
        return None
    pairs2 = {(x, y) for x, y, _, _ in bonds if x < nh and y < nh}
    pairs3 = {(min(a, b), max(a, b)) for a, b, _ in bonds3d if a < nh and b < nh}
    if not pairs2 <= pairs3:   # the 3D record may hold extra bonds (the metal complexes), but no fewer
        adj2 = [set() for _ in range(nh)]
        adj3 = [set() for _ in range(nh)]
        for x, y in pairs2:
            adj2[x].add(y); adj2[y].add(x)
        for x, y in pairs3:
            adj3[x].add(y); adj3[y].add(x)
        m = iso_map(syms[:nh], adj2, adj3)
        if m is None:
            return None
        atoms = list(atoms)
        for v, u in m.items():
            atoms[u] = heavy[v]
        heavy = atoms[:nh]
        bonds = [(m.get(x, x), m.get(y, y), o, st) for x, y, o, st in bonds]
        chg = [(m.get(i, i), c) for i, c in chg]
    extra = pairs3 - {(min(x, y), max(x, y)) for x, y, _, _ in bonds if x < nh and y < nh}
    if extra:
        # 2026-12-03: cisplatin and the other platinum drugs — PubChem's drawing has the metal as a
        # free ion sitting to one side, because Pt–N and Pt–O are dative bonds it does not draw. This
        # pipeline does bond them, so the metal is moved to the middle of the atoms it binds.
        hit = {}
        for a, b in extra:
            hit[a] = hit.get(a, 0) + 1
            hit[b] = hit.get(b, 0) + 1
        met = max(hit, key=hit.get)
        don = [b if a == met else a for a, b in extra if met in (a, b)]
        atoms = list(atoms)
        atoms[met] = (sum(atoms[d][0] for d in don) / len(don),
                      sum(atoms[d][1] for d in don) / len(don), atoms[met][2])
        heavy = atoms[:nh]
        bonds = list(bonds) + [(a, b, 1, 0) for a, b in extra]
    hb = [(x, y) for x, y, _, _ in bonds if x < nh and y < nh]
    k = 1.0 / (sum(math.dist(atoms[x][:2], atoms[y][:2]) for x, y in hb) / len(hb)) if hb else 1.0   # bond length = 1 (methane: one atom)
    cx = sum(a[0] for a in heavy) / nh; cy = sum(a[1] for a in heavy) / nh
    xy = [round(v, 2) for a in heavy for v in ((a[0] - cx) * k, (a[1] - cy) * k)]
    w = [v for x, y, o, st in bonds if x < nh and y < nh and st in (1, 6) for v in (x, y, st)]
    return {'xy': xy, 'w': w, 'q': [v for i, c in chg if i < nh for v in (i, c)]}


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
        if len(r) == 6 and 'S' in e and 'N' in e:            # cephalosporins: dihydrothiazine, and what sits on C-3
            put('dihydrothiazine', r)
            for c4 in r:
                if el[c4] == 'C' and any(el[x] == 'C' and len(g.dO(x)) == 1 and x not in r for x in g.nb(c4)):
                    c3 = next((v for v in g.nb(c4) if v in r and el[v] == 'C' and g.bo(c4, v) == 2), None)
                    if c3 is not None:
                        for w in g.nb(c3):
                            if w not in r:
                                grp = g.side(w, sys_atoms)
                                put('c3_side', grp)
                                for n in grp:
                                    if el[n] == 'N' and sum(g.bo(n, x) for x in g.adj[n]) == 4:
                                        put('c3_cation', [n] + [x for q in g.rings if n in q for x in q])   # the charged N and its ring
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
        if g.h(o2) == 1 or len(g.nb(o2)) == 1:   # COOH or carboxylate (zwitterions)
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
    if 'dihydrothiazine' in P and 'methoxy_6' in P:
        P['methoxy_7'] = P.pop('methoxy_6')
    more_parts(g, P, put)
    return P


def more_parts(g, P, put):
    """Quinolones, tetracyclines, aminoglycosides, lincosamides and chloramphenicol (batch 2, 2026-12-01)."""
    el = g.el
    six = [r for r in g.rings if len(r) == 6]
    # --- quinolone core: pyridone ring with C4=O next to C3-COOH, fused to a second 6-ring
    for r in six:
        order = _cycle(g, r)
        c4 = next((v for v in r if el[v] == 'C' and g.dO(v)), None)
        if c4 is None:
            continue
        c3 = next((v for v in g.nb(c4) if v in r and any(el[x] == 'C' and x not in r and len(g.dO(x)) == 1 and
                    any(el[o] == 'O' and g.h(o) == 1 for o in g.nb(x)) for x in g.nb(v))), None)
        if c3 is None:
            continue
        k4, k3 = order.index(c4), order.index(c3)
        step = 1 if (k3 - k4) % 6 == 1 else -1
        at = lambda j: order[(k4 + step * j) % 6]          # 0 = C4, 1 = C3, 2 = X2, 3 = N1, 4 = C8a, 5 = C4a
        n1, c8a, c4a = at(3), at(4), at(5)
        if el[n1] != 'N':
            continue
        benzo = next((q for q in six if q is not r and c8a in q and c4a in q), None)
        if benzo is None:
            continue
        bo_ = _cycle(g, benzo); kb = bo_.index(c4a)
        dirb = 1 if bo_[(kb + 1) % 6] != c8a else -1
        pos = {5: bo_[(kb + dirb) % 6], 6: bo_[(kb + 2 * dirb) % 6], 7: bo_[(kb + 3 * dirb) % 6], 8: bo_[(kb + 4 * dirb) % 6]}
        core = r | benzo
        cooh = [x for x in g.nb(c3) if x not in r][0]
        put('q_core', [c3, c4, cooh] + g.dO(c4) + [o for o in g.nb(cooh) if el[o] == 'O'])
        for key in ('cooh_other', 'cooh_ring', 'cooh_alpha', 'halogen', 'cyclopropane', 'phenol_oh'):
            P.pop(key, None)
        subs = lambda a: [w for w in g.nb(a) if w not in core]
        for w in subs(n1):
            put('q_n1', g.side(w, core))
        for w in subs(pos[5]):
            put('q_5', g.side(w, core))
        for w in subs(pos[6]):
            if el[w] == 'F':
                put('q_f6', [w])
        for w in subs(pos[7]):
            grp = g.side(w, core)
            ring7 = next((q for q in g.rings if w in q), None)
            if ring7 and len(ring7) == 6 and sum(1 for v in ring7 if el[v] == 'N') == 2:
                put('q7_pip', grp)
            elif ring7 and len(ring7) == 5 and any(el[v] == 'N' for v in ring7):
                put('q7_pyr', grp)
            else:
                put('q7_other', grp)
        if el[pos[8]] == 'N':
            put('q_n8', [pos[8]])
        else:
            for w in subs(pos[8]):
                if w not in g.side(n1, core) or el[w] in ('F', 'Cl'):
                    grp = g.side(w, core)
                    if not (grp & set(P.get('q_n1', [[]])[0])):
                        put('q_8', grp | {pos[8]})
    # --- tetracyclines: four fused six-membered rings
    for r in six:
        chain = {frozenset(r)}
        grow = True
        while grow:
            grow = False
            for q in six:
                fq = frozenset(q)
                if fq not in chain and any(len(q & set(x)) == 2 for x in chain) and all(el[v] == 'C' for v in q):
                    chain.add(fq); grow = True
        if len(chain) == 4 and all(all(el[v] == 'C' for v in x) for x in chain):
            put('tetracyclic', set().union(*chain))
            arom = set().union(*[x for x in chain if x in map(frozenset, g.aromatic6())])
            for v in arom:
                for n in g.nb(v):
                    if el[n] == 'N' and n not in arom and g.h(n) == 1:
                        co = [c for c in g.nb(n) if el[c] == 'C' and g.dO(c)]
                        if co:
                            put('glycyl', [n] + list(g.side(co[0], {n})))
            break
    # --- aminoglycosides: aminocyclitol ring (streptamine / 2-deoxystreptamine) with its N-1 groups
    for r in six:
        if not all(el[v] == 'C' for v in r) or r in [set(x) for x in g.aromatic6()]:
            continue
        ns = [(v, w) for v in r for w in g.nb(v) if el[w] == 'N' and w not in r]
        os_ = [w for v in r for w in g.nb(v) if el[w] == 'O' and w not in r]
        if len(ns) >= 2 and len(os_) >= 2:
            put('aminocyclitol', list(r) + [w for _, w in ns])
            for v, n in ns:
                acyl = [c for c in g.nb(n) if c not in r and el[c] == 'C' and g.dO(c)]
                if acyl:
                    put('ahba', [n] + list(g.side(acyl[0], {n})))
                alk = [c for c in g.nb(n) if c not in r and el[c] == 'C' and not g.dO(c) and len(g.nb(c)) == 2
                       and any(el[m] == 'C' and len(g.nb(m)) == 1 for m in g.nb(c) if m != n)]
                if alk:
                    put('n_ethyl', [n] + list(g.side(alk[0], {n})))
    # --- lincosamides: S-methyl; chloramphenicol: nitro, dichloroacetamide, the two OH
    for sx in g.heavy:
        if el[sx] == 'S' and len(g.nb(sx)) == 2 and not any(sx in q for q in g.rings) and any(el[m] == 'C' and len(g.nb(m)) == 1 for m in g.nb(sx)):
            put('sme', [sx] + [m for m in g.nb(sx) if len(g.nb(m)) == 1])
    for c in g.heavy:
        cls = [w for w in g.nb(c) if el[w] == 'Cl']
        if el[c] == 'C' and len(cls) == 2:
            co = [x for x in g.nb(c) if el[x] == 'C' and g.dO(x)]
            if co:
                put('dichloroacetamide', [c] + cls + [co[0]] + g.dO(co[0]) + [n for n in g.nb(co[0]) if el[n] == 'N'])
                P.pop('halogen', None)
                for o in g.heavy:
                    if el[o] == 'O' and g.h(o) == 1 and not any(o in q for q in g.rings):
                        put('cam_oh', [o])
                if 'cam_oh' in P:
                    P['cam_oh'] = [sorted(x for grp in P['cam_oh'] for x in grp)]
    for n in g.heavy:
        if el[n] == 'N' and sum(1 for w in g.nb(n) if el[w] == 'O') == 2 and len(g.nb(n)) == 3:
            grp = [n] + [w for w in g.nb(n) if el[w] == 'O']
            ring = next((q for q in g.rings if len(q) == 5 and any(w in q for w in g.nb(n))), None)
            if ring is None:
                put('nitro', grp)
            else:
                put('nitro_furan' if 'O' in g.ring_el(ring) else 'nitro_imid', grp + [w for w in g.nb(n) if w in ring])
    # --- macrolides (2D only): the big lactone ring, found as the shortest path that closes through the ester O
    from collections import deque
    for o in g.heavy:
        if el[o] != 'O' or len(g.nb(o)) != 2 or g.h(o):
            continue
        a_, b_ = g.nb(o)
        co, alk = (a_, b_) if g.dO(a_) else (b_, a_) if g.dO(b_) else (None, None)
        if co is None or g.dO(alk):
            continue
        prev = {co: None}; dq = deque([co])
        while dq:
            v = dq.popleft()
            if v == alk:
                break
            for w in g.nb(v):
                if w not in prev and w != o:
                    prev[w] = v; dq.append(w)
        if alk not in prev:
            continue
        ring, v = [o], alk
        while v is not None:
            ring.append(v); v = prev[v]
        if len(ring) < 12:
            continue
        R = set(ring)
        put('macrolactone', ring + g.dO(co))
        for c in R:
            if el[c] == 'C' and c != co and g.dO(c):
                put('macro_ketone', [c] + g.dO(c))
            if el[c] == 'N':
                put('ring_nme', [c] + [m for m in g.nb(c) if m not in R])
            for x in g.nb(c):
                if x in R or el[x] != 'O':
                    continue
                me = [m for m in g.nb(x) if m != c and len(g.nb(m)) == 1]
                if me:
                    put('ome_ring', [x] + me)
                sug = next((q for q in g.rings if len(q) == 6 and any(m in q for m in g.nb(x) if m != c) and 'O' in g.ring_el(q)), None)
                if sug:
                    grp = g.side(next(m for m in g.nb(x) if m != c), {x})
                    nme2 = [n for n in grp if el[n] == 'N' and sum(1 for m in g.nb(n) if len(g.nb(m)) == 1) == 2]
                    put('desosamine' if nme2 else 'cladinose', [x] + list(grp))
        break
    # --- batch 3 (2026-12-01): TB drugs, oxazolidinones, aspirin
    for c in g.heavy:
        if el[c] != 'C' or any(c in q for q in g.rings):
            continue
        ar = [w for w in g.nb(c) if any(w in q for q in g.rings)]
        o = g.dO(c)
        ns = [w for w in g.nb(c) if el[w] == 'N']
        if o and ns and ar:
            n = ns[0]
            nn = [w for w in g.nb(n) if el[w] == 'N' and g.h(w) == 2]
            if nn:
                put('hydrazide', [c, n] + o + nn)
            elif g.h(n) == 2 and any('N' in g.ring_el(q) for q in g.rings if ar[0] in q):
                if sum(1 for v in next(q for q in g.rings if ar[0] in q) if el[v] == 'N') == 2:
                    put('pza_amide', [c, n] + o)
        sd = [w for w in g.nb(c) if el[w] == 'S' and g.bo(c, w) == 2]
        if sd and ns and ar:
            put('thioamide', [c] + sd + ns)
    for r in g.aromatic6():
        if sorted(el[v] for v in r).count('N') == 1:
            put('pyridine', r)
            nr = next(v for v in r if el[v] == 'N')
            for v in g.nb(nr):
                for w in g.nb(v):
                    if w not in r and el[w] == 'C' and len(g.nb(w)) == 2 and not g.dO(w):
                        put('ethyl_2', g.side(w, r))
    for r in g.rings:
        if len(r) == 5 and g.ring_el(r) == ['C', 'C', 'C', 'N', 'O'] and any(g.dO(v) for v in r if el[v] == 'C') and not any(len(r & q) == 2 for q in g.rings if q != r):
            put('oxazolidinone', list(r) + [x for v in r for x in g.dO(v)])
    for o in g.heavy:
        if el[o] == 'O' and len(g.nb(o)) == 2:
            a, b2 = g.nb(o)
            for ring_c, co in ((a, b2), (b2, a)):
                if any(ring_c in q for q in g.aromatic6()) and el[co] == 'C' and g.dO(co) and any(len(g.nb(m)) == 1 and el[m] == 'C' for m in g.nb(co)):
                    put('acetyl_ester', [o, co] + g.dO(co) + [m for m in g.nb(co) if el[m] == 'C'])


def org_parts(el, bonds, more=False):
    """Key parts for الكيمياء العضوية (2026-12-01): functional groups, ring sizes and chiral carbons. Labels in organic-quiz.js.
    more = part 2 (organic2-quiz.js): also aldehydes, acid chlorides, anhydrides, nitriles, sulfonic acids, aromatic
    heterocycles, α,β-unsaturated carbonyls, the CH₂ of β-dicarbonyls and C=N."""
    g = G(el, bonds)
    P = {}

    def put(name, grp):
        grp = sorted(set(grp))
        if grp and grp not in P.setdefault(name, []):
            P[name].append(grp)

    ar6 = [r for r in g.aromatic6() if all(el[v] == 'C' for v in r)]
    ar_atoms = set().union(*ar6) if ar6 else set()
    sp3 = lambda c: el[c] == 'C' and all(g.bo(c, w) == 1 for w in g.adj[c])
    unsat_ring = lambda r: any(g.bo(a, b) >= 2 for a in r for b in g.nb(a))   # pyrrole / imidazole type rings
    for r in g.rings:
        if 3 <= len(r) <= 6 and all(sp3(v) for v in r):
            put('ring%d' % len(r), r)
        if len(r) == 3 and 'O' in g.ring_el(r):
            put('epox', r)
    het = [r for r in g.rings if more and ((len(r) == 5 and len([v for v in r if el[v] in ('N', 'O', 'S')]) == 1 and sum(1 for a in r for b in g.nb(a) if b in r and a < b and g.bo(a, b) == 2) == 2)
           or (len(r) == 6 and r in g.aromatic6() and any(el[v] == 'N' for v in r)))]
    for r in ar6:
        put('arom', r)
    for r in het:
        put('hetero', r)
    for a in g.heavy:
        for b in g.nb(a):
            if a < b and el[a] == 'C' and el[b] == 'C' and not (a in ar_atoms and b in ar_atoms) and not any(a in r and b in r and ('N' in g.ring_el(r) or (more and r in het)) for r in g.rings):   # indole / caffeine / furan C=C are aromatic
                if g.bo(a, b) == 2:
                    put('cc2', [a, b])
                if g.bo(a, b) == 3:
                    put('cc3', [a, b])
    is_co = lambda c: el[c] == 'C' and bool(g.dO(c))
    for c in g.heavy:
        if not is_co(c):
            continue
        o1 = g.dO(c)[0]
        os_ = [w for w in g.nb(c) if el[w] == 'O' and w != o1]
        ns = [w for w in g.nb(c) if el[w] == 'N']
        cs = [w for w in g.nb(c) if el[w] == 'C']
        cl = [w for w in g.nb(c) if el[w] in ('Cl', 'Br')]
        if os_:
            o2 = os_[0]
            if g.h(o2) == 1 or len(g.nb(o2)) == 1:
                put('cooh', [c, o1, o2])
            elif more and any(is_co(w) for w in g.nb(o2) if w != c):
                c2 = next(w for w in g.nb(o2) if w != c and is_co(w))
                put('anhydride', [c, o1, o2, c2] + g.dO(c2))
            else:
                put('ester', [c, o1, o2])
        elif ns:
            put('amide', [c, o1] + ns)
        elif more and cl:
            put('acyl_cl', [c, o1] + cl)
        elif len(cs) == 2:
            put('ketone', [c, o1])
        elif more:
            put('aldehyde', [c, o1])
        if more:
            for a in cs:   # α,β-unsaturated carbonyl: C=C right next to the C=O
                for b in g.nb(a):
                    if el[b] == 'C' and g.bo(a, b) == 2 and not (a in ar_atoms and b in ar_atoms):
                        put('conj', [c, o1, a, b])
    for o in g.heavy:
        if el[o] != 'O':
            continue
        nb = g.nb(o)
        if len(nb) == 1 and g.h(o) == 1 and el[nb[0]] == 'C':
            c = nb[0]
            if c in ar_atoms:
                put('phoh', [o])
            elif sp3(c) and not any(el[w] == 'O' and w != o for w in g.nb(c)):   # not a hemiacetal / acid
                ncs = sum(1 for w in g.nb(c) if el[w] == 'C')
                put('oh3' if ncs == 3 else 'oh2' if ncs == 2 else 'oh1', [o, c])
        if len(nb) == 2 and g.h(o) == 0 and all(el[w] == 'C' and not is_co(w) for w in nb) and not any(o in r and len(r) == 3 for r in g.rings) and not any(o in r for r in het):
            if not any(el[x] == 'O' and g.h(x) == 1 for w in nb for x in g.nb(w)):   # the ring O of a sugar (hemiacetal) is left out
                put('ether', [nb[0], o, nb[1]])
    for x in g.heavy:
        if el[x] in ('F', 'Cl', 'Br', 'I') and g.nb(x) and sp3(g.nb(x)[0]):
            c = g.nb(x)[0]
            P.setdefault('cx', [])
            grp = sorted([c] + [w for w in g.nb(c) if el[w] in ('F', 'Cl', 'Br', 'I')])
            if grp not in P['cx']:
                P['cx'].append(grp)
    for s in g.heavy:
        if el[s] != 'S':
            continue
        if g.h(s) == 1:
            put('sh', [s])
        elif g.dO(s) and len(g.dO(s)) == 1:
            put('sulfoxide', [s] + g.dO(s))
        elif len(g.nb(s)) == 2 and all(el[w] == 'C' for w in g.nb(s)) and not any(s in r for r in het):
            put('sulfide', [g.nb(s)[0], s, g.nb(s)[1]])
    for n in g.heavy:
        if el[n] != 'N':
            continue
        if sum(1 for w in g.nb(n) if el[w] == 'O') == 2:
            put('nitro', [n] + [w for w in g.nb(n) if el[w] == 'O'])
        elif all(g.bo(n, w) == 1 for w in g.adj[n]) and not any(is_co(w) for w in g.nb(n)) and not any(n in r and unsat_ring(r) for r in g.rings) and n not in ar_atoms:
            put('amine', [n])
    for c in chiral_centres(g):
        put('chiral', [c])
    if more:
        for c in g.heavy:
            if el[c] == 'C' and len([w for w in g.adj[c] if el[w] == 'N' and g.bo(c, w) == 3]):
                put('nitrile', [c] + [w for w in g.adj[c] if el[w] == 'N'])
            if el[c] == 'C' and g.h(c) >= 1 and sum(1 for w in g.nb(c) if is_co(w)) == 2:   # CH₂ between two C=O
                put('dicarbonyl_ch2', [c])
            if el[c] == 'C' and not any(c in r for r in het) and any(el[w] == 'N' and g.bo(c, w) == 2 for w in g.nb(c)):
                put('imine', [c] + [w for w in g.nb(c) if el[w] == 'N' and g.bo(c, w) == 2])
        for x in g.heavy:   # halogen on the benzene ring; CH₃ on the benzene ring (directing groups)
            if el[x] in ('F', 'Cl', 'Br', 'I') and g.nb(x) and g.nb(x)[0] in ar_atoms:
                put('arx', [x])
            if el[x] == 'C' and g.h(x) == 3 and len(g.nb(x)) == 1 and g.nb(x)[0] in ar_atoms:
                put('ar_ch3', [x])
        for s_ in g.heavy:
            if el[s_] == 'S' and sum(1 for w in g.nb(s_) if el[w] == 'O') == 3:
                put('so3h', [s_] + [w for w in g.nb(s_) if el[w] == 'O'])
    return P


def chiral_centres(g):
    """sp3 carbons with four different groups. Each group is compared by a tree of the atoms reached from it (heavy atoms with
    their hydrogen count, bond orders, ring closures), deep enough for the molecules of the course."""
    el = g.el

    def sig(v, parent, path, depth):
        if v in path:
            return ('ring', el[v])
        if depth == 0:
            return (el[v], g.h(v))
        kids = sorted(sig(w, v, path | {v}, depth - 1) for w in g.nb(v) if w != parent)
        return (el[v], g.bo(parent, v), g.h(v), tuple(kids))

    out = []
    for c in g.heavy:
        if el[c] != 'C' or len(g.adj[c]) != 4 or any(g.bo(c, w) != 1 for w in g.adj[c]) or g.h(c) > 1:
            continue
        groups = [sig(w, c, frozenset([c]), 10) for w in g.nb(c)] + [('H',)] * g.h(c)
        if len(set(groups)) == 4:
            out.append(c)
    return out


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


def stereo(cid, syms, pts, bonds, g2, rac=False):
    """R/S of each stereocentre (scripts/cip.py, from the 3D model), kept only where the PubChem 2D drawing has a wedge at that
    atom and its wedges give the same answer: a centre without wedges is undefined (racemic) in PubChem, and a disagreement means
    one of the two records is wrong. Returns [[atom, 'R'|'S', p1, p2, p3, p4], ...] (p1 = highest priority)."""
    from cip import rs
    g = G(syms, bonds)
    out = []
    flat = [v for p in pts for v in p]
    for c in rs(syms, flat, bonds, chiral_centres(g)):
        if not g2:
            continue
        atoms2, bonds2, _ = g2
        nh = sum(1 for s_ in syms if s_ != 'H')
        pos = {}
        for a, b, _o, st in bonds2:
            if c[0] in (a, b):
                j = b if a == c[0] else a
                z = (1 if st == 1 else -1 if st == 6 else 0) if a == c[0] else 0
                pos[j] = (atoms2[j][0] - atoms2[c[0]][0], atoms2[j][1] - atoms2[c[0]][1], z)
        hs = [j for j in pos if j >= nh or atoms2[j][2] == 'H']
        P = [pos.get(p) if p < nh else (pos[hs[0]] if hs else None) for p in c[2:]]
        if rac and None not in P and not any(v[2] for v in P):
            out.append(c)                              # 2026-12-02: racemic (meta "rac": 1): the model is one enantiomer, keep its R/S
            continue
        if None in P or not any(v[2] for v in P):
            continue                                   # no wedge here: PubChem leaves this centre undefined
        v = [[P[i][k] - P[3][k] for k in range(3)] for i in range(3)]
        d = v[0][0] * (v[1][1] * v[2][2] - v[1][2] * v[2][1]) - v[0][1] * (v[1][0] * v[2][2] - v[1][2] * v[2][0]) + v[0][2] * (v[1][0] * v[2][1] - v[1][1] * v[2][0])
        if ('R' if d < 0 else 'S') != c[1]:
            print(f'R/S: CID {cid} atom {c[0] + 1}: the 3D model and the 2D drawing disagree, left out', file=sys.stderr)
            continue
        out.append(c)
    return out


def main():
    if MED2 or MED3:
        global med2_parts
        # 2026-12-03: الطبية (3) has its own patterns — it is about ring systems (the benzodiazepine,
        # the barbiturate, the hydantoin, the nucleoside, the platinum centre), not the side chains
        # الطبية (2) turns on — so it gets its own finder.
        if MED3:
            from med3_parts import parts as med2_parts
        else:
            from med2_parts import parts as med2_parts
    meta = json.load(open(os.path.join(SRC, 'meta.json'), encoding='utf-8'))
    d2 = read_2d()
    no2d = []
    mols = []
    # the order of meta.json is the order in the viewer (the first drug of a family is the one shown when the family is chosen)
    files = {os.path.basename(p).split('.')[0]: p for p in glob.glob(os.path.join(SRC, '*.sdf'))}
    for c, info in meta.items():   # no 3D conformer (macrolides, vancomycin…): the 2D drawing becomes the model
        p2 = os.path.join(SRC, '2d', c + '.sdf')
        if c not in files and info.get('d2') and os.path.exists(p2):
            files[c] = p2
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
        if info.get('d2'):   # a 2D drawing: PubChem draws bonds ~1 unit long, so scale to ~1.45 Å to match the 3D molecules
            hb = [(atoms[x], atoms[y]) for x, y, _ in bonds if atoms[x][3] != 'H' and atoms[y][3] != 'H']
            k = 1.45 / (sum(math.dist(p[:3], q[:3]) for p, q in hb) / len(hb))
            atoms = [(x * k, y * k, z * k, e) for x, y, z, e in atoms]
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
            # 2026-12-02: الطبية (2) has its own part finder (RDKit SMARTS, scripts/med2_parts.py)
            'p': med2_parts(path) if (MED2 or MED3) else org_parts(syms, bonds, ORG2) if ORG else parts(syms, bonds),
            **({'d2': 1} if info.get('d2') else {}),
            # 2026-12-02: rac = racemic compound (2-bromobutane, the aldol): its R/S is the model's, and the trainer also shows the mirror image
            **({'rac': 1} if info.get('rac') else {}),
            # 2026-12-02: a 3D model made by RDKit from the PubChem 2D record (PubChem's own conformer was not sent): the viewer says so
            **({'gen': 1} if 'RDKit' in open(path, encoding='utf-8').read(200).split('\n')[1] else {}),
            **({'rs': r_s} if (r_s := ([] if info.get('d2') else stereo(cid, syms, pts, bonds, d2.get(cid), bool(info.get('rac'))))) else {}),
            **({'g': g2} if cid in d2 and (g2 := drawing(d2[cid], syms, bonds)) else {}),
        })
    no2d = [m['en'] for m in mols if 'g' not in m]
    if no2d:
        print(f'{len(no2d)} without a 2D drawing (put PubChem 2D SDFs in molecules/2d): ' + ', '.join(no2d), file=sys.stderr)
    head = ('/* PharmaDuck — ' + ('الكيمياء الطبية (3)' if MED3 else 'الكيمياء الطبية (2)' if MED2 else 'الكيمياء العضوية (2)' if ORG2 else 'الكيمياء العضوية' if ORG else 'الكيمياء الطبية (1)') + ': 3D structures (PubChem 3D conformers). GENERATED by scripts/pack-molecules.py' + (' --med3' if MED3 else ' --med2' if MED2 else ' --org2' if ORG2 else ' --org' if ORG else '') + ' from\n'
            '   apps/web/molecules/' + (SUB + '/' if SUB else '') + '*.sdf — do not edit by hand. Per molecule: el = element of each atom, xyz = x,y,z in Å (centred),\n'
            '   b = bond list a,b,order (atom numbers start at 0), r = farthest atom, f = formula, mw = molar mass,\n'
            '   p = key parts found from the bond graph: { part id: [ [atom numbers], ... ] } (labels in ' + ((SUB + '-quiz.js') if SUB else 'medchem-quiz.js') + '),\n'
            '   g = 2D drawing { xy: x,y per heavy atom (bond length 1), w: wedge bonds a,b,1|6, q: charges atom,charge }, d2 = no 3D, the model is the drawing,\n'
            '   rs = R/S of the stereocentres [atom, R|S, priority 1..4 atoms] (scripts/cip.py, checked against the 2D wedges). */\n')
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(head + 'window.' + VAR + ' = ' + json.dumps(mols, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(f'{len(mols)} molecule(s) -> {os.path.relpath(OUT)} ({os.path.getsize(OUT)} bytes)')
    if '--parts' in sys.argv:
        for m in mols:
            print(f"{m['id']:22s} {m['f']:14s} " + ', '.join(f"{k}x{len(v)}" for k, v in sorted(m['p'].items())))


main()
