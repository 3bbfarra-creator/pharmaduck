"""R/S (CIP) for the stereocentres of a molecule, from its 3D coordinates. Pure Python (RDKit is not needed).

Ranking follows CIP rule 1a on the hierarchical digraph: atomic number, explored sphere by sphere, with duplicate atoms
for double/triple bonds and for ring closures (duplicates carry phantom substituents of atomic number 0). Within a sphere
the atoms are explored in the order of their branches. Rules 1b-5 (isotopes, E/Z, like/unlike…) are not used: when two
groups are still equal after the whole graph was explored, the centre is left out instead of guessing.

rs(el, xyz, bonds, centres) -> [[centre, 'R'|'S', p1, p2, p3, p4], ...]   (p1 = highest priority … p4 = lowest; atom numbers)
"""
Z = {'H': 1, 'B': 5, 'C': 6, 'N': 7, 'O': 8, 'F': 9, 'Na': 11, 'Mg': 12, 'Al': 13, 'Si': 14, 'P': 15, 'S': 16, 'Cl': 17,
     'K': 19, 'Fe': 26, 'Cu': 29, 'Br': 35, 'I': 53, 'Hg': 80, 'Pt': 78}
MAX_SPHERES = 30


class _Mol:
    def __init__(self, el, bonds):
        self.z = [Z[e] for e in el]
        self.adj = [[] for _ in el]
        self.o = {}
        for a, b, o in bonds:
            self.adj[a].append(b); self.adj[b].append(a)
            self.o[(a, b)] = self.o[(b, a)] = o


# a node of the digraph: (atom or -1 for a phantom, atomic number, parent atom, path of atoms from the centre, duplicate?)
def _kids(M, node):
    atom, _, parent, path, dup = node
    if dup or atom < 0:
        return [(-1, 0, atom, path, True)] * 3 if atom >= 0 else []   # a duplicate atom: three phantoms
    out = []
    for w in M.adj[atom]:
        o = M.o[(atom, w)]
        if w == parent:
            out += [(w, M.z[w], atom, path, True)] * (o - 1)          # the multiple bond back to the parent
            continue
        if w in path:
            out.append((w, M.z[w], atom, path, True))                 # ring closure
        else:
            out.append((w, M.z[w], atom, path | {w}, False))
        out += [(w, M.z[w], atom, path, True)] * (o - 1)              # duplicates for a double / triple bond
    return out


def _key(M, node, d):
    """Order of sibling atoms: atomic number, then their substituents sphere by sphere (a few spheres deep)."""
    key, front = [(node[1],)], [node]
    for _ in range(d):
        front = [k for n in front for k in _kids(M, n)]
        key.append(tuple(sorted((n[1] for n in front), reverse=True)))
    return tuple(key)


def _order(M, nodes):
    return sorted(nodes, key=lambda n: _key(M, n, 3), reverse=True)


def _cmp(M, a, b):
    """Compare two branches breadth-first. 1 = a ranks higher, -1 = b higher, 0 = still equal."""
    if a[1] != b[1]:
        return 1 if a[1] > b[1] else -1
    fa, fb = [a], [b]
    for _ in range(MAX_SPHERES):
        sa = [_order(M, _kids(M, n)) for n in fa]
        sb = [_order(M, _kids(M, n)) for n in fb]
        for x, y in zip(sa, sb):          # the sets of the higher-ranked atoms are compared first
            zx = [n[1] for n in x]; zy = [n[1] for n in y]
            L = max(len(zx), len(zy))
            zx += [0] * (L - len(zx)); zy += [0] * (L - len(zy))
            if zx != zy:
                return 1 if zx > zy else -1
        fa = [n for s in sa for n in s]; fb = [n for s in sb for n in s]
        if not fa and not fb:
            return 0
        if len(fa) > 4000 or len(fb) > 4000:   # a huge ring system: give up rather than guess
            return 0
    return 0


def rs(el, xyz, bonds, centres):
    M = _Mol(el, bonds)
    out = []
    for c in centres:
        if len(M.adj[c]) != 4:
            continue
        br = [(w, M.z[w], c, frozenset([c, w]), False) for w in M.adj[c]]
        # selection sort with the pairwise comparison; any tie -> skip this centre
        tie = False
        ranked = []
        rest = br[:]
        while rest:
            best = rest[0]
            for n in rest[1:]:
                r = _cmp(M, n, best)
                if r == 0:
                    tie = True
                elif r > 0:
                    best = n
            ranked.append(best); rest.remove(best)
        if tie or any(_cmp(M, ranked[i], ranked[i + 1]) <= 0 for i in range(3)):
            continue
        p = [n[0] for n in ranked]
        P = lambda i: [xyz[i * 3 + k] - xyz[c * 3 + k] for k in range(3)]
        v1, v2, v3 = P(p[0]), P(p[1]), P(p[2])
        cross = [v2[1] * v3[2] - v2[2] * v3[1], v2[2] * v3[0] - v2[0] * v3[2], v2[0] * v3[1] - v2[1] * v3[0]]
        t = sum(v1[k] * cross[k] for k in range(3))
        if abs(t) < 0.05:   # flat: no real 3D at this atom
            continue
        out.append([c, 'R' if t < 0 else 'S'] + p)
    return out
