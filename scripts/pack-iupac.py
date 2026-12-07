#!/usr/bin/env python3
"""تسمية IUPAC (2026-12-07). apps/web/molecules/organic3/org3.py ->
     apps/web/public/challenge/organic3-data.js   (window.PD_ORG3_MOLS: نفس شكل organic-data.js + num/numAlt/nm للتسمية)
     apps/web/public/challenge/organic3-past.js   (window.PD_ORG3_PAST: أسئلة الامتحانات + «سمّي المركّب» + أسئلة مراجعة)
     apps/web/public/challenge/organic3-train.js  (window.PD_ORG3_TRAIN: R/S + بيانات ألعاب التسمية لـ chem-names.js)

Needs:  pip install rdkit py2opsin   (py2opsin carries OPSIN and needs Java)
Run:    python3 scripts/pack-iupac.py          (stops with a list of problems if a name does not match its structure)

PubChem is not used: the molecules here are small textbook examples, so the 3D models are made with RDKit (ETKDG + MMFF)
and the 2D drawings with RDKit's depiction. Every name and every accepted alternative is turned back into a structure by OPSIN
and compared with the SMILES (with stereo when the name has stereo), and R/S and E/Z come from RDKit's CIP labeller."""
import json, math, os, random, re, subprocess, sys, warnings

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HERE, '..', 'apps', 'web')
sys.path.insert(0, os.path.join(WEB, 'molecules', 'organic3'))
import org3  # noqa: E402
sys.path.insert(0, HERE)
import iupac_steps  # noqa: E402   (2026-12-07: the six steps of «ورشة التسمية» and the priority table)

from rdkit import Chem, RDLogger  # noqa: E402
from rdkit.Chem import AllChem, Descriptors, rdCIPLabeler  # noqa: E402
from rdkit.Chem.rdMolDescriptors import CalcMolFormula  # noqa: E402
RDLogger.DisableLog('rdApp.*')
warnings.filterwarnings('ignore')
from py2opsin import py2opsin  # noqa: E402

OUT = os.path.join(WEB, 'public', 'challenge')
SKIP_OPSIN = {'MTBE', 'DMSO', 'MEK', 'aldol', '(2R,3R)-tartaric acid', '(2R,3S)-tartaric acid', 'meso-tartaric acid'}   # abbreviations and trivial names OPSIN does not read (each has a systematic name that is checked)
problems = []


def canon(m, iso=True):
    return Chem.MolToSmiles(m, isomericSmiles=iso)


def has_stereo(name):
    return bool(re.search(r'\((?:\d*[RSEZ],?)+\)|\b(?:cis|trans|meso)\b|\b[DL]-|\(\+\)|\(−\)|\(-\)', name))


def check_name(mid, name, ref, label):
    if name in SKIP_OPSIN:
        return
    smi = py2opsin(name.replace('−', '-'))
    if not smi:
        problems.append(f'{mid}: OPSIN could not read {label} "{name}"')
        return
    got = Chem.MolFromSmiles(smi)
    if got is None:
        problems.append(f'{mid}: bad SMILES from OPSIN for "{name}"'); return
    iso = has_stereo(name)
    a, b = canon(got, iso), canon(Chem.Mol(ref), iso)
    if a != b:
        problems.append(f'{mid}: {label} "{name}" = {a}, but the structure is {b}')


LATIN = re.compile(r'\(?[A-Za-z0-9α-ω][A-Za-z0-9α-ω₀-₉′,()\-.=+ ]*[A-Za-z0-9α-ω₀-₉′)]|[A-Za-z0-9α-ω]')


def iso(t):
    """wrap every Latin run (names, formulas) of an Arabic sentence in FSI…PDI, so a name like 2-cyclohexylpropane keeps
    its order in a right-to-left line even where the page shows the text as it is (no <bdi>)"""
    def one(m):
        x = m.group(0); n = lambda c: x.count(c)
        while x.endswith(')') and n(')') > n('('):
            x = x[:-1]
        if x.startswith('(') and n('(') > n(')'):
            x = x[1:]
        k = m.group(0).index(x)
        return m.group(0)[:k] + '\u2068' + x + '\u2069' + m.group(0)[k + len(x):]
    return LATIN.sub(one, t)


def heavy_groups(mol, atoms):
    """split a set of heavy atoms into connected groups"""
    atoms, out = set(atoms), []
    while atoms:
        s = atoms.pop(); grp, st = {s}, [s]
        while st:
            v = st.pop()
            for nb in mol.GetAtomWithIdx(v).GetNeighbors():
                j = nb.GetIdx()
                if j in atoms:
                    atoms.discard(j); grp.add(j); st.append(j)
        out.append(sorted(grp))
    return out


def signature(mol, order, chain_set, pcg_set, ring):
    """what sits on each position of the numbering (to find other numberings that give the same name)"""
    sig = []
    n = len(order)
    for k, a in enumerate(order):
        at = mol.GetAtomWithIdx(a)
        side = []
        for nb in at.GetNeighbors():
            j = nb.GetIdx()
            if j in chain_set:
                continue
            frag = set([j]); st = [j]
            while st:
                v = st.pop()
                for w in mol.GetAtomWithIdx(v).GetNeighbors():
                    u = w.GetIdx()
                    if u not in chain_set and u not in frag and u != a:
                        frag.add(u); st.append(u)
            side.append((Chem.MolFragmentToSmiles(mol, sorted(frag | {a}), canonical=True), j in pcg_set))
        nxt = order[(k + 1) % n] if (ring or k < n - 1) else None
        bd = mol.GetBondBetweenAtoms(a, nxt) if nxt is not None else None
        bo = str(bd.GetBondType()) if bd else ''
        st = bd.GetProp('_CIPCode') if bd and bd.HasProp('_CIPCode') else ''   # E/Z and R/S belong to their locant, so (2E,4Z) ≠ (2Z,4E)
        sig.append((at.GetSymbol(), tuple(sorted(side)), bo, st, at.GetProp('_CIPCode') if at.HasProp('_CIPCode') else ''))
    return sig


def build(e):
    mid = e['id']
    m0 = Chem.MolFromSmiles(e['s'])
    if m0 is None:
        problems.append(f'{mid}: bad SMILES'); return None
    chain, pcg = {}, set()
    for a in m0.GetAtoms():
        k = a.GetAtomMapNum()
        if 1 <= k < 90:
            if k in chain:
                problems.append(f'{mid}: locant {k} used twice')
            chain[k] = a.GetIdx()
        elif k == 90:
            pcg.add(a.GetIdx())
        a.SetAtomMapNum(0)
    Chem.AssignStereochemistry(m0, cleanIt=True, force=True)
    ref = Chem.Mol(m0)
    # ---- names
    check_name(mid, e['n'], ref, 'name')
    for a in e.get('alt', []):
        check_name(mid, a, ref, 'alt')
    for w in e.get('wrong', []):
        if w[0] == e['n'] or w[0] in e.get('alt', []):
            problems.append(f'{mid}: wrong name "{w[0]}" is also listed as right')
        if w[1] not in org3.ERR:
            problems.append(f'{mid}: unknown error kind {w[1]}')
    keys = sorted(chain)
    if keys and keys != list(range(1, len(keys) + 1)):
        problems.append(f'{mid}: locants {keys} are not 1..n')
    order = [chain[k] for k in keys]
    for i in range(len(order) - 1):
        if m0.GetBondBetweenAtoms(order[i], order[i + 1]) is None:
            problems.append(f'{mid}: locants {i + 1} and {i + 2} are not bonded')
    # ---- 3D (hydrogens after the heavy atoms, the same numbering as the 2D)
    mh = Chem.AddHs(m0)
    if AllChem.EmbedMolecule(mh, randomSeed=7) != 0:
        AllChem.EmbedMolecule(mh, randomSeed=7, useRandomCoords=True)
    try:
        AllChem.MMFFOptimizeMolecule(mh, maxIters=2000)
    except Exception:  # noqa: BLE001
        AllChem.UFFOptimizeMolecule(mh)
    conf = mh.GetConformer()
    n = mh.GetNumAtoms()
    P = [conf.GetAtomPosition(i) for i in range(n)]
    cx, cy, cz = (sum(p.x for p in P) / n, sum(p.y for p in P) / n, sum(p.z for p in P) / n)
    xyz = [round(v, 2) for p in P for v in (p.x - cx, p.y - cy, p.z - cz)]
    r = round(max(math.dist((0, 0, 0), xyz[i * 3:i * 3 + 3]) for i in range(n)), 2)
    # ---- R/S (new CIP labeller) and the priorities of the four neighbours (legacy ranks, checked to give the same letter)
    rdCIPLabeler.AssignCIPLabels(mh)
    Chem.AssignStereochemistry(mh, cleanIt=True, force=True)
    rs = []
    for a in mh.GetAtoms():
        if a.HasProp('_CIPCode') and a.GetSymbol() == 'C' and a.GetChiralTag() != Chem.ChiralType.CHI_UNSPECIFIED:
            lab = a.GetProp('_CIPCode')
            nb = sorted(a.GetNeighbors(), key=lambda x: -int(x.GetProp('_CIPRank')))
            rs.append([a.GetIdx(), lab] + [x.GetIdx() for x in nb])
    # ---- 2D drawing of the heavy atoms (bond length 1, y up), wedges from the 3D stereo
    m2 = Chem.Mol(m0)
    AllChem.Compute2DCoords(m2)
    Chem.Kekulize(m2, clearAromaticFlags=True)
    c2 = m2.GetConformer()
    Chem.WedgeMolBonds(m2, c2)
    nh = m2.GetNumAtoms()
    pts = [c2.GetAtomPosition(i) for i in range(nh)]
    bl = [math.dist((pts[b.GetBeginAtomIdx()].x, pts[b.GetBeginAtomIdx()].y), (pts[b.GetEndAtomIdx()].x, pts[b.GetEndAtomIdx()].y)) for b in m2.GetBonds()]
    k = 1.0 / (sum(bl) / len(bl)) if bl else 1.0
    gx, gy = sum(p.x for p in pts) / nh, sum(p.y for p in pts) / nh
    g = {'xy': [round(v, 2) for p in pts for v in ((p.x - gx) * k, (p.y - gy) * k)], 'w': [], 'q': []}
    for b in m2.GetBonds():
        d = b.GetBondDir()
        if d in (Chem.BondDir.BEGINWEDGE, Chem.BondDir.BEGINDASH):
            g['w'] += [b.GetBeginAtomIdx(), b.GetEndAtomIdx(), 1 if d == Chem.BondDir.BEGINWEDGE else 6]
    for a in m2.GetAtoms():
        if a.GetFormalCharge():
            g['q'] += [a.GetIdx(), a.GetFormalCharge()]
    # ---- bonds (Kekulé orders) of the whole molecule with hydrogens
    mk = Chem.Mol(mh)
    Chem.Kekulize(mk, clearAromaticFlags=True)
    bonds = []
    for b in mk.GetBonds():
        bonds += [b.GetBeginAtomIdx(), b.GetEndAtomIdx(), int(b.GetBondTypeAsDouble())]
    # ---- parts: parent chain, principal group, branches, multiple bonds, chiral centres
    chain_set = set(order)
    pcg_all = set(pcg)
    for a in list(pcg):
        for nb in m0.GetAtomWithIdx(a).GetNeighbors():
            if nb.GetIdx() in chain_set or nb.GetAtomMapNum() == 90:
                pcg_all.add(nb.GetIdx())
    for a in list(pcg_all):   # the carbon that carries the group (COOH on a ring, the amide carbon)
        at = m0.GetAtomWithIdx(a)
        if at.GetSymbol() == 'C' and a not in chain_set:
            for nb in at.GetNeighbors():
                if nb.GetIdx() in chain_set:
                    pass
    p = {}
    if order:
        p['chain'] = [sorted(order)]
    if pcg:
        p['pcg'] = [sorted(pcg_all)]
    rest = [a.GetIdx() for a in m0.GetAtoms() if a.GetIdx() not in chain_set and a.GetIdx() not in pcg_all]
    if rest:
        p['subs'] = heavy_groups(m0, rest)
    mb = set()
    for b in m0.GetBonds():
        i, j = b.GetBeginAtomIdx(), b.GetEndAtomIdx()
        if i in chain_set and j in chain_set and b.GetBondType() in (Chem.BondType.DOUBLE, Chem.BondType.TRIPLE) and not b.GetIsAromatic():
            mb |= {i, j}
    if mb:
        p['mb'] = heavy_groups(m0, mb)
    if rs:
        p['chiral'] = [[c[0]] for c in rs]
    # ---- numberings that give the same name (symmetric chains and rings)
    ring = bool(order) and m0.GetBondBetweenAtoms(order[0], order[-1]) is not None and len(order) > 2
    alts = []
    if order:
        rdCIPLabeler.AssignCIPLabels(m0)
        base = signature(m0, order, chain_set, pcg, ring)
        cands = []
        if ring:
            L = len(order)
            for s in range(L):
                cands.append([order[(s + i) % L] for i in range(L)])
                cands.append([order[(s - i) % L] for i in range(L)])
        else:
            cands.append(order[::-1])
        for c in cands:
            if c != order and signature(m0, c, chain_set, pcg, ring) == base and c not in alts:
                alts.append(c)
    st, pr = iupac_steps.steps(e, m0, order, pcg)
    problems.extend(pr)
    found = iupac_steps.principal(m0)
    locs = [int(x) for x in re.findall(r'(?<![A-Za-z])(\d+)(?=[,\-]|[RSEZ])', e['n'])]
    numq = bool(order) and len(order) >= 3 and bool(locs) and max(locs) <= len(order)
    out = {
        'id': mid, 'en': e['n'], 'fam': e['fam'], 'cls': e['cls'], 'f': CalcMolFormula(mh).replace('+', '').replace('-', ''),
        'mw': round(Descriptors.MolWt(mh), 1), 'r': r, 'el': ' '.join(a.GetSymbol() for a in mh.GetAtoms()),
        'xyz': xyz, 'b': bonds, 'p': p, 'g': g, 'src': 'rdkit',
        'nm': {'alt': e.get('alt', []), 'why': iso(e['why']), 'wrong': [[w[0], w[1], iso(w[2])] for w in e.get('wrong', [])]},
    }
    if order:
        out['num'] = order
        if alts:
            out['numAlt'] = alts
        if numq:
            out['numq'] = 1
    if rs:
        out['rs'] = rs
    if st:
        out['st'] = st
    out['pg'] = found[0] if found and mid not in ('diethyl-ether', 'mtbe', 'dimethyl-sulfide') else ''
    out['gs'] = [g['id'] for g in org3.FG if iupac_steps.has_group(m0, g['id'])]
    return out


def past_from():
    """the naming questions of the organic past exams, read with node from organic-past.js / organic2-past.js"""
    js = ("global.window={};require('./organic-past.js');require('./organic2-past.js');"
          "process.stdout.write(JSON.stringify({org:window.PD_ORG_PAST,org2:window.PD_ORG2_PAST}))")
    data = json.loads(subprocess.check_output(['node', '-e', js], cwd=OUT))
    out = []
    ch = {('org', 'a', 9): 'unsat'}
    for i, (f, src, num) in enumerate(org3.PAST_FROM):
        q = next(x for x in data[f] if x.get('src') == src and x.get('n') == num)
        q = {k: v for k, v in q.items() if k in ('q', 'o', 'c', 'why', 'chk', 'pic')}
        q.update({'src': 'x', 'n': i + 1, 'ch': ch.get((f, src, num), 'poly'), 'sl': []})
        out.append(q)
    return out


def main():
    mols = [x for x in (build(e) for e in org3.M) if x]
    ids = [m['id'] for m in mols]
    if len(set(ids)) != len(ids):
        problems.append('duplicate ids')
    for c in org3.RS:
        if c not in ids or not next(m for m in mols if m['id'] == c).get('rs'):
            problems.append(f'R/S trainer: {c} has no chiral centre')
    for g in org3.FG:
        for x in g['ex']:
            m = next((y for y in mols if y['id'] == x), None)
            if not m:
                problems.append(f'library {g["id"]}: no molecule {x}')
            elif g['id'] not in m['gs']:
                problems.append(f'library {g["id"]}: {x} does not have this group')
        g['note'], g['mistake'] = iso(g['note']), iso(g['mistake'])
    if problems:
        print('\n'.join(problems))
        sys.exit(1)
    rnd = random.Random(2026)
    past = past_from()
    by_fam = {}
    for m in mols:
        by_fam.setdefault(m['fam'], []).append(m)
    # «سمّي المركّب»: the name + its wrong names (+ names of other molecules of the chapter to make four options)
    k = 0
    for m in mols:
        wrong = [w[0] for w in m['nm']['wrong']]
        pool = sorted((x for x in by_fam[m['fam']] if x['id'] != m['id']), key=lambda x: abs(len(x['el']) - len(m['el'])))
        for x in pool:
            if len(wrong) >= 3:
                break
            if x['en'] not in wrong:
                wrong.append(x['en'])
        opts = [m['en']] + wrong[:3]
        order = list(range(len(opts))); rnd.shuffle(order)
        o = [opts[i] for i in order]
        why = m['nm']['why']
        if m['nm']['wrong']:
            w = m['nm']['wrong'][0]
            why += f' غلط شائع: \u2068{w[0]}\u2069، {w[2]}'
        if m['nm']['alt']:
            why += ' وبيصح كمان: ' + '، '.join(f'\u2068{a}\u2069' for a in m['nm']['alt'][:3]) + '.'
        k += 1
        past.append({'src': 'n', 'n': k, 'ch': m['fam'], 'mol': m['id'], 'hide': 1,
                     'q': 'What is the IUPAC name of this compound?', 'o': o, 'c': o.index(m['en']), 'sl': [], 'why': why})
    for i, (ch, q, o, c, why) in enumerate(org3.CONCEPT):
        order = list(range(len(o))); rnd.shuffle(order)
        oo = [o[j] for j in order]
        past.append({'src': 'q', 'n': i + 1, 'ch': ch, 'q': q, 'o': oo, 'c': oo.index(o[c]), 'sl': [], 'why': iso(why)})
    head = ('/* PharmaDuck — تسمية IUPAC. GENERATED by scripts/pack-iupac.py from '
            'apps/web/molecules/organic3/org3.py — do not edit by hand.\n')
    with open(os.path.join(OUT, 'organic3-data.js'), 'w', encoding='utf-8') as fh:
        fh.write(head + '   Same molecule shape as organic-data.js (3D: RDKit ETKDG + MMFF, 2D: RDKit depiction), plus for naming:\n'
                 '   num = atoms of the parent chain (or ring) in locant order, numAlt = other numberings that give the same name,\n'
                 '   numq = used by «رقّم السلسلة», nm = { alt: accepted names, why, wrong: [name, kind, reason] }.\n'
                 '   Parts: chain, pcg (the group of the suffix), subs (branches), mb (multiple bonds), chiral. */\n')
        fh.write('window.PD_ORG3_MOLS = ' + json.dumps(mols, ensure_ascii=False, separators=(',', ':')) + ';\n')
    with open(os.path.join(OUT, 'organic3-past.js'), 'w', encoding='utf-8') as fh:
        fh.write(head + '   src x = naming questions of the organic past exams (copied from organic-past.js / organic2-past.js, with\n'
                 '   their pictures), n = «سمّي المركّب» (one per molecule; hide = the drawing is shown without its name),\n'
                 '   q = review questions from the «IUPAC MASTER» file, corrected and explained in Arabic. */\n')
        fh.write("window.PD_ORG3_PAST_SRC = { x: 'امتحانات العضوية السابقة', n: 'سمّي المركّب', q: 'أسئلة مراجعة' };\n")
        fh.write('window.PD_ORG3_PAST = ' + json.dumps(past, ensure_ascii=False, separators=(',', ':')) + ';\n')
    with open(os.path.join(OUT, 'organic3-train.js'), 'w', encoding='utf-8') as fh:
        fh.write(head + '   rs = molecules of the «R أو S؟» trainer · names = the naming games of chem-names.js (error kinds) ·\n'
                 '   fg / cats = «المجموعات الوظيفية» (org3.FG, examples checked to have the group) · groups = the priority table. */\n')
        groups = [[g[0], g[2], g[3], g[4], g[5]] for g in iupac_steps.GROUPS]
        fh.write('window.PD_ORG3_TRAIN = ' + json.dumps({'rs': org3.RS, 'names': {'err': org3.ERR}, 'fg': org3.FG, 'cats': org3.FG_CATS, 'groups': groups},
                                                        ensure_ascii=False, separators=(',', ':')) + ';\n')
    nq = sum(1 for m in mols if m.get('numq'))
    print(f'{len(mols)} molecules ({nq} for numbering), {len(past)} questions, all names checked with OPSIN')


if __name__ == '__main__':
    main()
