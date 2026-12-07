"""«ورشة التسمية» of تسمية IUPAC (2026-12-07): the six naming steps of each molecule, worked out from its structure
(RDKit) and checked against its name in org3.py. Used by scripts/pack-iupac.py.

  1 الصيغة           formula and degree of unsaturation (rings + π bonds)
  2 المجموعة الرئيسية  the group of the suffix (by the priority table GROUPS) and the groups that become prefixes
  3 السلسلة الأم       the parent chain or ring and its root
  4 الترقيم           both ends of a chain compared (principal group → multiple bonds → double bond → branches → alphabet)
  5 الفروع           the branches, grouped (di/tri) and in alphabetical order
  6 الاسم            the name

Each step is checked: the principal group found here must be the atoms marked 90 in org3.py, the numbering of org3.py must
win (or tie) against the other end, and the prefixes built from the structure ("4-ethyl-2,3-dimethyl") must be in the name.
A problem is returned as a string; pack-iupac.py stops on any."""
import re
from rdkit import Chem

# the priority table of the course (highest first): id, SMARTS, Arabic, English, suffix, prefix
GROUPS = [
    ('acid', '[CX3](=O)[OX2H1]', 'حمض كربوكسيلي', 'carboxylic acid', '-oic acid', 'carboxy'),
    ('anhydride', '[CX3](=O)[OX2][CX3](=O)', 'أنهيدريد', 'anhydride', '-oic anhydride', ''),
    ('ester', '[CX3](=O)[OX2][#6]', 'إستر', 'ester', '-oate', 'alkoxycarbonyl'),
    ('acylhal', '[CX3](=O)[Cl,Br,I,F]', 'هاليد الأسيل', 'acyl halide', '-oyl chloride', ''),
    ('amide', '[CX3](=O)[NX3]', 'أميد', 'amide', '-amide', 'carbamoyl'),
    ('nitrile', '[CX2]#[NX1]', 'نيتريل', 'nitrile', '-nitrile', 'cyano'),
    ('aldehyde', '[CX3H1](=O)', 'ألدهيد', 'aldehyde', '-al', 'oxo'),
    ('ketone', '[#6][CX3](=O)[#6]', 'كيتون', 'ketone', '-one', 'oxo'),
    ('alcohol', '[#6;!$(C=O)][OX2H1]', 'كحول', 'alcohol', '-ol', 'hydroxy'),
    ('thiol', '[#6][SX2H1]', 'ثيول', 'thiol', '-thiol', ''),   # the course has no prefix for SH
    ('amine', '[NX3;H2,H1,H0;!$(N[#6]=O);!$(N~O)]', 'أمين', 'amine', '-amine', 'amino'),
]
PAT = {g[0]: Chem.MolFromSmarts(g[1]) for g in GROUPS}
ROOT = {1: 'meth', 2: 'eth', 3: 'prop', 4: 'but', 5: 'pent', 6: 'hex', 7: 'hept', 8: 'oct', 9: 'non', 10: 'dec'}
MULT = {2: 'di', 3: 'tri', 4: 'tetra'}
HALO = {'F': 'fluoro', 'Cl': 'chloro', 'Br': 'bromo', 'I': 'iodo'}
BENZ = {'acid': 'benzoic acid', 'alcohol': 'phenol', 'aldehyde': 'benzaldehyde', 'amide': 'benzamide'}
# names that are not built this way (functional-class or kept trivial names): the workshop shows their «why» only
SKIP = {'diethyl-ether', 'mtbe', 'dimethyl-sulfide', 'dmso', 'benzyl-chloride', 'acetophenone', 'acetic-anhydride',
        'isopentyl-acetate', 'acetonitrile', 'nn-dimethylacetamide', 'meso-tartaric-acid'}

F = lambda t: '\u2068' + t + '\u2069'   # a Latin run inside an Arabic sentence
RAB = lambda k: 'رابطة' if k == 1 else 'رابطتين' if k == 2 else 'روابط'
HAL = lambda k: 'حلقة' if k == 1 else 'حلقتين'
L = lambda xs: ','.join(str(x) for x in xs)


def principal(mol):
    """the suffix groups present, highest first (aromatic OH counts as alcohol: phenol)"""
    return [g[0] for g in GROUPS if mol.HasSubstructMatch(PAT[g[0]])]


def frag_of(mol, start, block):
    out, st = {start}, [start]
    while st:
        v = st.pop()
        for w in mol.GetAtomWithIdx(v).GetNeighbors():
            u = w.GetIdx()
            if u not in block and u not in out:
                out.add(u); st.append(u)
    return out


def classify(mol, att, j, frag):
    """the prefix name of the branch frag (first atom j) hanging from chain atom att"""
    sym = lambda i: mol.GetAtomWithIdx(i).GetSymbol()
    bo = mol.GetBondBetweenAtoms(att, j).GetBondTypeAsDouble()
    if len(frag) == 1:
        s = sym(j)
        if s in HALO: return HALO[s]
        if s == 'O': return 'oxo' if bo == 2 else 'hydroxy'
        if s == 'N': return 'amino'
        if s == 'C': return 'methyl'
    syms = sorted(sym(i) for i in frag)
    if syms == ['N', 'O', 'O']: return 'nitro'
    if syms == ['C', 'N'] and any(b.GetBondTypeAsDouble() == 3 for b in mol.GetAtomWithIdx(j).GetBonds()): return 'cyano'
    if sym(j) == 'O' and all(sym(i) == 'C' for i in frag - {j}):
        return {1: 'methoxy', 2: 'ethoxy'}.get(len(frag) - 1, '?')
    if all(sym(i) == 'C' for i in frag):
        if any(mol.GetAtomWithIdx(i).GetIsAromatic() for i in frag): return 'phenyl' if len(frag) == 6 else '?'
        if any(b.GetBondTypeAsDouble() > 1 for i in frag for b in mol.GetAtomWithIdx(i).GetBonds() if b.GetOtherAtomIdx(i) in frag):
            return 'vinyl' if len(frag) == 2 else '?'
        deg = lambda i: sum(1 for w in mol.GetAtomWithIdx(i).GetNeighbors() if w.GetIdx() in frag)
        n = len(frag)
        if n == 2: return 'ethyl'
        if n == 3: return 'isopropyl' if deg(j) == 2 else 'propyl'
        if n == 4:
            if deg(j) == 3: return 'tert-butyl'
            if deg(j) == 2: return 'sec-butyl'
            nxt = next(w.GetIdx() for w in mol.GetAtomWithIdx(j).GetNeighbors() if w.GetIdx() in frag)
            return 'isobutyl' if deg(nxt) == 3 else 'butyl'
    return '?'


def abc_key(name):
    return re.sub(r'^(sec-|tert-)', '', name)


def group_subs(subs):
    """[(locant, name)] → ["4-ethyl", "2,3-dimethyl"] in alphabetical order (di/tri/sec/tert not counted, iso counted)"""
    by = {}
    for loc, nm in subs:
        by.setdefault(nm, []).append(loc)
    out = []
    for nm in sorted(by, key=abc_key):
        ls = sorted(by[nm])
        out.append(f'{L(ls)}-{MULT.get(len(ls), "")}{nm}' if len(ls) > 1 else f'{ls[0]}-{nm}')
    return out


def first_diff(a, b):
    """-1 if a wins (lower at the first point of difference), 1 if b wins, 0 if the same"""
    for x, y in zip(a, b):
        if x != y:
            return -1 if x < y else 1
    return 0


def steps(e, m0, order, pcg):
    """the six steps for one molecule; returns (steps or None, problems)"""
    mid, name = e['id'], e['n']
    probs = []
    if mid in SKIP or not order:
        return None, probs
    chain = set(order)
    ring = len(order) > 2 and m0.GetBondBetweenAtoms(order[0], order[-1]) is not None
    arom = ring and all(m0.GetAtomWithIdx(a).GetIsAromatic() for a in order)
    # ---- 1 formula and degree of unsaturation
    mh = Chem.AddHs(m0)
    cnt = {}
    for a in mh.GetAtoms():
        cnt[a.GetSymbol()] = cnt.get(a.GetSymbol(), 0) + 1
    dou = (2 * cnt.get('C', 0) + 2 + cnt.get('N', 0) - cnt.get('H', 0) - sum(cnt.get(x, 0) for x in HALO)) // 2
    rings = m0.GetRingInfo().NumRings()
    mk = Chem.Mol(m0); Chem.Kekulize(mk, clearAromaticFlags=True)
    pi = sum(int(b.GetBondTypeAsDouble()) - 1 for b in mk.GetBonds())
    if rings + pi != dou:
        probs.append(f'{mid}: unsaturation {dou} ≠ rings {rings} + π {pi}')
    from rdkit.Chem.rdMolDescriptors import CalcMolFormula
    f = CalcMolFormula(mh).replace('+', '').replace('-', '')
    s1 = f'الصيغة {F(f)}. درجة عدم التشبع {dou}' + (': ما في حلقات ولا روابط π.' if dou == 0 else
                                                  f' = {rings} {HAL(rings)} + {pi} {RAB(pi)} π.' if rings and pi else f' = {rings} {HAL(rings)}.' if rings else f' = {pi} {RAB(pi)} π.')
    # ---- 2 principal group
    found = principal(m0)
    pg = found[0] if found else None
    if pg:
        hit = set(a for mt in m0.GetSubstructMatches(PAT[pg]) for a in mt)
        if not pcg or not (hit & pcg):
            probs.append(f'{mid}: principal group {pg} found, but its atoms are not marked 90')
    elif pcg and mid not in SKIP:
        probs.append(f'{mid}: atoms marked 90, but no suffix group found')
    G = {g[0]: g for g in GROUPS}
    lower = [g for g in found[1:] if g != pg]
    if pg:
        g = G[pg]
        suf = 'phenol' if pg == 'alcohol' and arom and any(m0.GetAtomWithIdx(a).GetIsAromatic() for a in pcg | {n.GetIdx() for a in pcg for n in m0.GetAtomWithIdx(a).GetNeighbors()}) else g[4]
        s2 = (f'المجموعة الأعلى أولوية هون {"الـ " + F("OH") + " على البنزين" if suf == "phenol" else g[2]} ({F("phenol" if suf == "phenol" else g[3])})، '
              f'فهي اللي بتاخد آخر الاسم: {F(suf)}.')
        if lower:
            s2 += ' الأقل منها بتصير بادئات: ' + '، '.join(F(G[x][5]) for x in lower if G[x][5]) + '.'
    else:
        s2 = None   # written after the branches are known
    # ---- branches on the parent (not the principal group)
    pset = set(pcg)
    subs = []   # (atom of the chain, first atom of the branch, name)
    for a in order:
        for nb in m0.GetAtomWithIdx(a).GetNeighbors():
            j = nb.GetIdx()
            if j in chain or j in pset:
                continue
            frag = frag_of(m0, j, chain | {a})
            if frag & pset:
                continue
            nm = classify(m0, a, j, frag)
            if nm == '?':
                probs.append(f'{mid}: branch on atom {a} not recognised')
            subs.append((a, j, nm))
    # multiple bonds of the chain
    mbs = []
    for b in m0.GetBonds():
        i, j = b.GetBeginAtomIdx(), b.GetEndAtomIdx()
        if i in chain and j in chain and not b.GetIsAromatic() and b.GetBondTypeAsDouble() > 1:
            mbs.append((i, j, 'yne' if b.GetBondTypeAsDouble() == 3 else 'ene'))
    # the chain atoms that carry the principal group
    pat = sorted({a for a in order if a in pset or any(n.GetIdx() in pset for n in m0.GetAtomWithIdx(a).GetNeighbors())})
    if s2 is None:
        pre = sorted({nm for _, _, nm in subs if nm in HALO.values() or nm == 'nitro'})
        s2 = 'ما في مجموعة بتاخد لاحقة بآخر الاسم' + (': ' + '، '.join(F(x) for x in pre) + (' بادئة' if len(pre) == 1 else ' بادئات') + ' قبل الجذر زي الفروع.' if pre else '.')
        if mbs:
            kinds = sorted({t for _, _, t in mbs})
            s2 += ' ' + ' و'.join('الرابطة المزدوجة (' + F('-ene') + ')' if t == 'ene' else 'الرابطة الثلاثية (' + F('-yne') + ')' for t in kinds) + ' بتنكتب مع الجذر.'
        elif not arom:
            s2 += ' كل الروابط أحادية، فالاسم بيخلص بـ ' + F('-ane') + '.'
    # ---- 3 parent
    n = len(order)
    root = ROOT.get(n, '?')
    if arom:
        par = BENZ.get(pg, 'benzene') if pat or pg is None else 'benzene'
        s3 = f'الأم حلقة البنزين' + (f'، ومع المجموعة الرئيسية اسمها {F(par)}.' if par != 'benzene' else f': {F("benzene")}.')
    elif ring:
        s3 = f'الأم حلقة فيها {n} كربونات: {F("cyclo" + root + ("ane" if not mbs else "ene"))}.'
    else:
        s3 = ('السلسلة الأم كربون واحد' if n == 1 else f'السلسلة الأم {n} كربونات') + f': الجذر {F(root)}.'
        why = []
        if pat: why.append('فيها المجموعة الرئيسية')
        if mbs: why.append('فيها ' + ('الرابطة المزدوجة' if all(x[2] == 'ene' for x in mbs) else 'الرابطة الثلاثية' if all(x[2] == 'yne' for x in mbs) else 'الروابط المتعددة'))
        if subs and not why: why.append('أطول سلسلة متصلة')
        if why: s3 += ' اخترناها لأنها ' + ' و'.join(why) + '.'
    # ---- 4 numbering
    def loc_sets(o):
        pos = {a: i + 1 for i, a in enumerate(o)}
        P = sorted(pos[a] for a in pat)
        bl = lambda i, j: len(o) if ring and {pos[i], pos[j]} == {1, len(o)} else min(pos[i], pos[j])   # the ring bond n–1 is locant n
        MB = sorted(bl(i, j) for i, j, _ in mbs)
        EN = sorted(bl(i, j) for i, j, t in mbs if t == 'ene')
        S = sorted(pos[a] for a, _, _ in subs)
        first = sorted(subs, key=lambda x: (abc_key(x[2]), pos[x[0]]))
        A = [pos[first[0][0]]] if first else []
        return P, MB, EN, S, A, pos
    P1, MB1, EN1, S1, A1, pos = loc_sets(order)
    crit = ''
    if n == 1:
        s4 = 'كربون واحد، فما في ترقيم.'
    elif ring:
        rule = ('كربون الحلقة اللي عليه المجموعة الرئيسية هو 1' if pat else
                'كربونات الرابطة المزدوجة هم 1 و2' if mbs else 'الكربون اللي عليه الفرع هو 1' if len(subs) == 1 else
                'ابدأ من فرع، وإذا الأرقام تساوت من الجهتين أول فرع بالأبجدية بياخد 1')
        s4 = f'بالحلقة: {rule}، ولفّ للجهة اللي بتعطي الفروع أصغر أرقام' + (f': {F(L(S1))}.' if S1 and len(subs) > 1 else '.')
        crit = 'ring'
        Ln = len(order)
        for st0 in range(Ln):
            for dr in (1, -1):
                o = [order[(st0 + dr * i) % Ln] for i in range(Ln)]
                if m0.GetBondBetweenAtoms(o[0], o[1]) is None:
                    continue
                P2, MB2, EN2, S2, A2, _ = loc_sets(o)
                for x, y in ((P1, P2), (MB1, MB2), (EN1, EN2), (S1, S2), (A1, A2)):
                    d = first_diff(x, y)
                    if d == 1:
                        probs.append(f'{mid}: another ring numbering gives lower locants ({y} < {x})')
                    if d:
                        break
    else:
        rev = order[::-1]
        P2, MB2, EN2, S2, A2, _ = loc_sets(rev)
        steps_c = [('pcg', P1, P2), ('mb', MB1, MB2), ('ene', EN1, EN2), ('subs', S1, S2), ('abc', A1, A2)]
        crit, win, a_, b_ = 'same', 0, [], []
        for k, x, y in steps_c:
            d = first_diff(x, y)
            if d:
                crit, win, a_, b_ = k, d, x, y
                break
        if win == 1:
            probs.append(f'{mid}: the other end of the chain gives lower locants ({crit}: {b_} < {a_})')
        TXT = {'pcg': 'رقّم من الطرف الأقرب للمجموعة الرئيسية', 'mb': 'رقّم من الطرف الأقرب للروابط المتعددة',
               'ene': 'الروابط المتعددة بتاخد نفس الأرقام من الطرفين، فالمزدوجة بتاخد الأصغر',
               'subs': 'رقّم من الطرف الأقرب لأول فرع'}
        if crit == 'same':
            s4 = 'الطرفين بيعطوا نفس الأرقام، فرقّم من أي طرف.'
        elif crit == 'abc':
            first = sorted(subs, key=lambda x: (abc_key(x[2]), pos[x[0]]))[0][2]
            s4 = f'الأرقام نفسها من الطرفين، فأول فرع بالأبجدية بياخد الأصغر: {F(first)} على {a_[0]} مش {b_[0]}.'
        elif crit == 'subs' and a_[0] == b_[0]:
            # the course rule after «nearest first branch»: the lowest sum; it must agree with the first point of difference
            if sum(a_) > sum(b_):
                probs.append(f'{mid}: the lowest sum ({sum(b_)}) and the first point of difference disagree')
            s4 = f'أول فرع نفس الرقم من الطرفين، فخذ أقل مجموع: من هون {F(L(a_))} = {sum(a_)}، ومن الطرف التاني {F(L(b_))} = {sum(b_)}.'
        else:
            s4 = f'{TXT[crit]}: من هون {F(L(a_))}، ومن الطرف التاني {F(L(b_))}.'
    # ---- 5 branches
    lst = [(pos[a], nm) for a, _, nm in subs]
    grouped = group_subs(lst)
    core = re.sub(r'^\([^)]*\)-|^(cis|trans|meso)-', '', name)
    for x in grouped:
        if x not in core and not ((n == 1 or (ring and len(lst) == 1)) and x.split('-', 1)[1] in core):
            probs.append(f'{mid}: prefix "{x}" (from the structure) is not in the name "{name}"')
    if not lst:
        s5 = 'ما في فروع على ' + ('الحلقة.' if ring else 'السلسلة.')
        if pg == 'ester':
            s5 += ' مجموعة الألكيل اللي على الأكسجين بتنكتب كلمة لحالها بأول الاسم.'
    else:
        s5 = 'الفروع بالترتيب الأبجدي: ' + '، '.join(F(x) for x in grouped) + '.'
        names = [nm for _, nm in lst]
        if any(names.count(x) > 1 for x in names):
            s5 += ' المتكرر بينجمع بـ ' + F('di/tri') + '، وكل واحد إله رقم.'
        if any(x.startswith(('sec-', 'tert-')) for x in names) or (len(grouped) > 1 and any(names.count(x) > 1 for x in names)):
            s5 += ' ' + F('di, tri, sec, tert') + ' ما بتنحسب بالأبجدية.'
    # ---- 6 name
    st = re.match(r'^(\([^)]*\)|cis|trans)-', name)
    s6 = (f'بأول الاسم الشكل الفراغي {F(st.group(1))}، والاسم: ' if st else 'الاسم: ') + F(name)
    if e.get('alt'):
        s6 += '. وبيصح كمان: ' + '، '.join(F(x) for x in e['alt'][:2])
    s6 += '.'
    return [[s1, ''], [s2, 'pcg' if pg else ''], [s3, 'chain'], [s4, 'num'], [s5, 'subs' if lst else ''], [s6, 'all']], probs


def has_group(mol, gid):
    if gid in PAT:
        return mol.HasSubstructMatch(PAT[gid])
    extra = {'phenol': 'c[OX2H1]', 'alkene': 'C=C', 'alkyne': 'C#C', 'benzene': 'c1ccccc1', 'ether': '[#6;!$(C=O)][OX2][#6;!$(C=O)]',
             'halide': '[#6][F,Cl,Br,I]', 'nitro': '[N+](=O)[O-]'}
    return mol.HasSubstructMatch(Chem.MolFromSmarts(extra[gid]))
