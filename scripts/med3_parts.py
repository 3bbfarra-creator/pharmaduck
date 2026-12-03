"""Key parts for الكيمياء الطبية (3) (2026-12-03): CNS depressants, antipsychotics, anticonvulsants,
stimulants, antivirals, antineoplastics.

parts(path) -> { part id: [[atom numbers], ...] }   (atom numbers = the order of the SDF file, hydrogens left out)

Same matcher as scripts/med2_parts.py, a different table of patterns: الطبية (2) is about receptors and
side chains, الطبية (3) is about ring systems — the benzodiazepine, the barbiturate, the hydantoin, the
nucleoside and the platinum centre — so the parts worth lighting up are not the same ones.

The labels and the explanations (from the course slides) are in public/challenge/medchem3-quiz.js
(PD_MED3_FEAT), keyed by the ids below.
"""
from rdkit import Chem, RDLogger

from med2_parts import match

RDLogger.DisableLog('rdApp.*')

# part id -> (SMARTS, which matched atoms to keep: None = all, or a tuple of positions, 'ring' = grow to the ring)
P = {
    # ---------------- مثبطات الجهاز العصبي: البنزوديازيبينات ----------------
    # the 1,4-benzodiazepine core: a benzene fused to a seven-membered ring carrying N1 and N4
    'bzd_n1_me': ('[CH3][NX3;R][CX3;R]=O', None),
    'triazole_fused': ('c1nncn1', None),
    'nitro': ('[NX3+](=O)[O-]', None),
    # ---------------- الباربيتورات والهيدانتوين ----------------
    'barbiturate': ('[NX3]1[CX3](=O)[CX4,CX3][CX3](=O)[NX3][CX3]1=[OX1,SX1]', None),
    'thiobarbiturate': ('[NX3][CX3](=[SX1])[NX3]', None),
    'hydantoin': ('[NX3]1[CX3](=O)[NX3][CX3](=O)[CX4,CX3]1', None),
    'succinimide': ('[NX3;H1,H0]1[CX3](=O)[CX4][CX4][CX3]1=O', None),
    'oxathiolane': ('[#8]1[#6][#16][#6][#6]1', None),
    'oxazolidinedione': ('[NX3]1[CX3](=O)[OX2][CX4][CX3]1=O', None),
    'c5_dialkyl': ('[CX4]([CX4,c])([CX4,c])([CX3]=O)[CX3]=O', (0,)),
    # ---------------- مضادات التشنّج الأخرى ----------------
    'iminostilbene': ('c1ccc2c(c1)C=Cc1ccccc1N2', 'ring'),
    'urea_amide': ('[NX3;H2][CX3](=O)[NX3,nX3]', None),
    'branched_acid': ('[CX4]([CX4])([CX4])[CX3](=O)[OX2H1,OX1-]', None),
    'gaba_chain': ('[NX3;H2,H1][CX4][CX4][CX4][CX3](=O)[OX2H1,OX1-]', None),
    'sulfamate': ('[OX2][SX4](=O)(=O)[NX3;H2]', None),
    'so2nh2': ('[SX4](=O)(=O)[NX3;H2]', None),
    'phosphate_ester': ('[OX2][PX4](=O)([OX2H1,OX1-])[OX2H1,OX1-]', None),
    # ---------------- مضادات الذهان ----------------
    'phenothiazine': ('c1cccc2Sc3ccccc3Nc12', None),
    'thioxanthene': ('c1cccc2Sc3ccccc3C(=C)c12', 'ring'),
    'butyrophenone': ('[F,Cl,Br]c1ccc(cc1)[CX3](=O)[CH2][CH2][CH2][NX3]', None),
    'piperazine': ('[NX3]1[CH2][CH2][NX3][CH2][CH2]1', None),
    'piperidine': ('[NX3;R]1[CX4][CX4][CX4][CX4][CX4]1', None),
    'oh14': ('[OX2H1][CX4]([#6])([#6])[#6]', (0, 1)),
    'benzisoxazole': ('c1ccc2c(c1)onc2', 'ring'),
    'diarylamine': ('[c;R1][NX3;H1,H0][c;R1]', None),
    'thiophene': ('c1ccsc1', None),
    'dibenzoxepine': ('c1ccc2c(c1)Oc1ccccc1C2', 'ring'),
    # ---------------- المنبّهات ومضادات الاكتئاب ----------------
    'phenethylamine': ('c[CX4][CX4][NX3,NX4+;!$(N-C=O);!$(N-c);!$(N-S)]', None),
    'alpha_methyl': ('c[CX4][CX4]([CH3])[NX3,NX4+;!$(N-C=O)]', (2, 3)),
    'dimethylamino': ('[CX4][NX3;H0;!$(N-C=O)]([CH3])[CH3]', (1, 2, 3)),
    'methylenedioxy': ('[OX2]([CH2][OX2]c)c', 'ring'),
    'indole': ('c1ccc2[nX3;H1]ccc2c1', 'ring'),
    'xanthine': ('[#7]1[#6](=O)[#7][#6](=O)[#6]2[#7][#6][#7][#6]12', None),
    'aryl_ome': ('[CH3][OX2]c', None),
    'phenol_oh': ('[OX2H1]c', None),
    # ---------------- مضادات الفيروسات ----------------
    'guanine': ('[NX3;H2]c1nc2c(ncn2)c(=O)[nX3;H1]1', None),
    'acyclic_sugar': ('[#7;R][CH2][OX2][CX4]', None),
    'dideoxy_sugar': ('[CX4]1[OX2][CX4]([CH2][OX2H1])[CX4][CX4]1', None),
    'azido': ('[NX2]=[NX2+]=[NX1-]', None),
    'thymine': ('[CH3][#6]1=[#6][#7][#6](=O)[#7][#6]1=O', 'ring'),
    'cytosine': ('[NX3;H2][#6]1=[#7][#6](=O)[#7][#6]=[#6]1', 'ring'),
    'hydroxyethoxy': ('[OX2H1][CH2][CH2][OX2]', None),
    'peptidomimetic_oh': ('[NX3][CX4][CX4]([OX2H1])[CX4][NX3,CX3]', (2, 3)),
    'cyclopropyl': ('[CX4H1]1[CH2][CH2]1', None),
    # ---------------- مضادات الأورام ----------------
    'haloalkylamine': ('[NX3][CH2][CH2][Cl]', None),
    'oxazaphosphorine': ('[NX3][PX4](=O)([NX3,OX2])[OX2]', None),
    'nitrosourea': ('[NX3]([NX2]=O)[CX3](=O)[NX3]', None),
    'aziridine': ('[NX3]1[CH2][CH2]1', None),
    'platinum': ('[Pt]', None),
    'pt_leaving': ('[Pt]~[Cl,O]', (1,)),
    'methanesulfonate': ('[CH3][SX4](=O)(=O)[OX2]', None),
    'thiol': ('[SX2H1]', None),
    'cooh': ('[CX3](=O)[OX2H1,OX1-]', None),
    # ---------------- إضافات: مجموعات بتميّز عائلات كاملة ----------------
    'aryloxypropanolamine': ('cO[CH2][CH1]([OX2H1])[CH2][NX3]', None),
    'ssri_ether': ('c[OX2][CX4]([CX4][CX4][NX3])c', None),
    'adamantane': ('[CX4]12[CH2][CX4H1]3[CH2][CX4H1]([CH2]1)[CH2][CX4H1]([CH2]2)[CH2]3', None),
    'triazine': ('[#6]1:[#7]:[#7]:[#6]:[#6]:[#7]:1', None),
    'pyrrolidinone': ('[NX3;R]1[CX3](=O)[CH2][CH2][CH2]1', None),
    'primary_amide': ('[CX3](=O)[NX3;H2]', None),
    'sulfoxide': ('[#6][SX3](=O)[#6]', None),
    'naphthalene': ('c1ccc2ccccc2c1', None),
    'carbamate': ('[NX3][CX3](=O)[OX2][#6]', None),
    'ester': ('[#6;!$(C=O)][CX3](=O)[OX2][#6]', None),
    'deoxybarbiturate': ('[NX3;H1]1[CX3](=O)[CX4][CX3](=O)[NX3;H1][CH2]1', None),
    'imidazole': ('[#6]1:[#7]:[#6]:[#7]:[#6]:1', None),
}

PAT = {k: (Chem.MolFromSmarts(s), keep) for k, (s, keep) in P.items()}
for k, (q, _) in PAT.items():
    assert q is not None, k


def ring7(path):
    """The seven-membered ring of the diazepines and its two substituents, found from the ring table.

    2026-12-03: not SMARTS. PubChem draws chlordiazepoxide's benzene ring as a quinoid rather than an
    aromatic one, midazolam's ring is fused to an imidazole and quetiapine's holds a sulfur, so the
    atoms come round in a different order in each drug and one pattern cannot catch them all. What the
    slides actually point at is the ring itself: seven atoms, two of them N or S, sharing an edge with
    a six-membered ring. Its parts follow from there.

    diazepine7   the ring
    bzd_c5_aryl  the phenyl hanging off C5, the one that decides how well it binds
    bzd_3_oh     the 3-OH of oxazepam, lorazepam and temazepam, where glucuronic acid goes on
    tricyclic_7  the same seven-membered ring with one heteroatom or none, between two benzenes:
                 the tricyclic antidepressants
    """
    m = Chem.MolFromMolFile(path, removeHs=False, sanitize=True)
    if m is None:
        return {}
    rings = [set(r) for r in m.GetRingInfo().AtomRings()]
    out = {}
    for r in rings:
        if len(r) != 7:
            continue
        fused = [o for o in rings if len(o) == 6 and len(o & r) == 2]
        if not fused:
            continue
        het = [i for i in r if m.GetAtomWithIdx(i).GetSymbol() in ('N', 'S', 'O')]
        if len(het) == 2 and all(m.GetAtomWithIdx(i).GetSymbol() != 'O' for i in het):
            out.setdefault('diazepine7', []).append(sorted(r))
        elif len(het) <= 1 and len(fused) >= 2:
            # the tricyclic antidepressants: the same seven-membered ring with one heteroatom or none
            out.setdefault('tricyclic_7', []).append(sorted(r))
            continue
        else:
            continue
        for i in r:
            a = m.GetAtomWithIdx(i)
            if a.GetSymbol() != 'C':
                continue
            dbl_n = any(b.GetBondType() == Chem.BondType.DOUBLE and b.GetOtherAtom(a).GetIdx() in het
                        for b in a.GetBonds())
            for nb in a.GetNeighbors():
                if nb.GetIdx() in r:
                    continue
                if dbl_n and nb.GetIsAromatic():   # the C5 aryl
                    grp = next((o for o in rings if nb.GetIdx() in o and len(o) == 6), {nb.GetIdx()})
                    out.setdefault('bzd_c5_aryl', []).append(sorted(grp))
                if nb.GetSymbol() == 'O' and nb.GetTotalNumHs(True) == 1 and a.GetTotalNumHs(True) == 1:
                    out.setdefault('bzd_3_oh', []).append(sorted([i, nb.GetIdx()]))
    return out


def parts(path):
    out = match(path, PAT)
    out.update(ring7(path))
    # one pattern implies another: keep only the more specific part
    if 'thiobarbiturate' in out or 'deoxybarbiturate' in out:
        out.pop('barbiturate', None)
    if 'carbamate' in out:
        out.pop('ester', None)
    if 'diazepine7' in out:
        out.pop('diarylamine', None)
    else:
        out.pop('bzd_c5_aryl', None)
        out.pop('bzd_3_oh', None)
        out.pop('bzd_n1_me', None)
    if 'butyrophenone' in out:
        out.pop('phenol_oh', None)
    if 'guanine' in out or 'thymine' in out or 'cytosine' in out:
        out.pop('urea_amide', None)
    if 'gaba_chain' in out or 'branched_acid' in out:
        out.pop('cooh', None)
    if 'sulfamate' in out:
        out.pop('so2nh2', None)
    if 'guanine' in out:
        out.pop('imidazole', None)
    if 'phenothiazine' in out or 'iminostilbene' in out:
        out.pop('diarylamine', None)
        out.pop('tricyclic_7', None)
    if 'methylenedioxy' in out:
        out.pop('aryl_ome', None)
    return out
