"""Key parts for الكيمياء الطبية (2) (2026-12-02): adrenergic, cholinergic, antihistamines, opioids, NSAIDs.

parts(path) -> { part id: [[atom numbers], ...] }   (atom numbers = the order of the SDF file, hydrogens left out)

Found with RDKit SMARTS on the same SDF file pack-molecules.py reads, so the numbers match medchem2-data.js. The labels and the
explanations (from the course slides) are in public/challenge/medchem2-quiz.js (PD_MED2_FEAT), keyed by the same ids.
"""
from rdkit import Chem, RDLogger

RDLogger.DisableLog('rdApp.*')

# part id -> (SMARTS, which matched atoms to keep: None = all, or a tuple of positions in the pattern, 'ring' = grow to the ring)
P = {
    # ---- adrenergic
    'catechol': ('[OX2H1]c:c[OX2H1]', 'ring'),
    'resorcinol': ('[OX2H1]c:c:c[OX2H1]', 'ring'),
    'beta_oh': ('c[CX4]([OX2H1])[CX4][NX3,NX4+;!$(N-C=O)]', (1, 2)),
    'phenethylamine': ('c[CX4][CX4][NX3,NX4+;!$(N-C=O);!$(N-c);!$(N-S)]', None),
    'alpha_methyl': ('c[CX4][CX4]([CH3])[NX3,NX4+;!$(N-C=O)]', (2, 3)),
    'n_bulky': ('[NX3;H1;!$(N-C=O)]-[$([CH1]([CH3])[CH3]),$([CX4]([CH3])([CH3])[CH3]),$([CH2][CH2][CH2][CH2])]', None),
    'ch2oh_ring': ('c[CH2][OX2H1]', (1, 2)),
    'imidazoline': ('[#6]1=[#7][CH2][CH2][#7]1', None),
    'aryloxypropanolamine': ('cO[CH2][CH1]([OX2H1])[CH2][NX3]', None),
    'quinazoline': ('c1nc2ccccc2c(N)n1', None),
    'haloalkylamine': ('[NX3][CH2][CH2][Cl]', None),
    # ---- cholinergic
    'onium': ('[NX4+;H0]([CX4])([CX4])[CX4]', None),
    'acetyl_ester': ('[CH3][CX3](=O)[OX2][CX4]', None),
    'carbamate': ('[NX3][CX3](=O)[OX2][#6]', None),
    'tropane': ('[#6]1[#6][#6]2[#6][#6][#6]([#6]1)[#7,#7+]2', None),
    'tropic': ('[CX3](=O)[CX4]([CH2][OX2H1])c', (0, 1, 2, 3)),
    # ---- histamine / antihistamines
    'imidazole': ('[#6]1:[#7]:[#6]:[#7]:[#6]:1', None),
    'diaryl': ('[c;R1][CX4,NX3;!R]([c;R1])', None),
    'phenothiazine': ('c1cccc2Sc3ccccc3Nc12', None),
    'piperazine': ('[NX3]1[CH2][CH2][NX3][CH2][CH2]1', None),
    'dimethylamino': ('[CX4][NX3;H0;!$(N-C=O)]([CH3])[CH3]', (1, 2, 3)),
    'furan': ('c1ccoc1', None),
    'thiazole': ('c1cscn1', None),
    'guanidine': ('[NX3][CX3](=[NX2])[NX3]', None),
    'benzimidazole': ('c1nc2ccccc2[nH]1', None),
    'sulfoxide': ('[#6][SX3](=O)[#6]', (1, 2)),
    'pyridine': ('n1ccccc1', None),
    # ---- opioids
    'phenol_oh': ('c[OX2H1]', (1,)),
    'aryl_ome': ('c[OX2][CH3]', (1, 2)),
    'epoxy_bridge': ('[OX2;R]1c:c[CX4][CX4]1', (0, 4)),
    'n_methyl': ('[CH3][NX3,NX4+;R;H0]', None),
    'n_allyl': ('[NX3,NX4+][CH2][CH1]=[CH2]', (1, 2, 3)),
    'n_cpm': ('[NX3,NX4+][CH2][CH1]1[CH2][CH2]1', (1, 2, 3, 4)),
    'n_cbm': ('[NX3,NX4+][CH2][CH1]1[CH2][CH2][CH2]1', (1, 2, 3, 4, 5)),
    'oh14': ('[CX4;R;H0]([OX2H1])', None),
    'keto6': ('[CX4;R][CX3;R](=O)[CX4;R]', (1, 2)),
    'ene78': ('[CX4;R]([OX2H1])[CX3;R]=[CX3;R]', (1, 2)),
    'anilide': ('c[NX3;H0](C(=O))[CX4;R]', None),
    'piperidine': ('[NX3,NX4+]1[CH2][CH2][CX4][CH2][CH2]1', None),
    'ethyl_ester': ('[CX3](=O)[OX2][CH2][CH3]', None),
    # ---- NSAIDs
    'cooh': ('[CX3](=O)[OX2H1,OX1-]', None),
    'profen': ('c[CX4;H1]([CH3])[CX3](=O)[OX2H1,OX1-]', (1, 2)),
    'acetyl_phenol': ('c[OX2][CX3](=O)[CH3]', (1, 2, 3, 4)),
    'enol_oh': ('[CX3]([OX2H1])=[CX3]', (0, 1)),
    'so2nh2': ('[SX4](=O)(=O)[NH2]', None),
    'diarylamine': ('c[NH1]c', (1,)),
    'acetanilide': ('c[NH1][CX3](=O)[CH3]', (1, 2, 3, 4)),
    'thiol': ('[SX2H1]', None),
    'methyl_ketone': ('[CH3][CX3](=O)[CX4]', None),
    'phosphate_ester': ('[PX4](=[OX1,SX1])([OX2,F])([OX2,F])[OX2,F]', None),
}
PAT = {k: (Chem.MolFromSmarts(s), keep) for k, (s, keep) in P.items()}
for k, (q, _) in PAT.items():
    assert q is not None, k


def match(path, patterns):
    """Run a table of compiled SMARTS over one SDF file. Shared with scripts/med3_parts.py (2026-12-03)."""
    m = Chem.MolFromMolFile(path, removeHs=False, sanitize=True)
    if m is None:
        return {}
    rings = [set(r) for r in m.GetRingInfo().AtomRings()]
    out = {}
    for k, (q, keep) in patterns.items():
        groups = []
        for hit in m.GetSubstructMatches(q):
            if keep == 'ring':
                core = set(hit)
                g = set(hit)
                for r in rings:
                    if len(r) == 6 and len(r & core) >= 2:
                        g |= r
            elif keep is None:
                g = set(hit)
            else:
                g = {hit[i] for i in keep}
            g = sorted(i for i in g if m.GetAtomWithIdx(i).GetSymbol() != 'H')
            if g and not any(set(g) <= set(x) for x in groups):
                groups = [x for x in groups if not set(x) <= set(g)] + [g]
        if groups:
            out[k] = groups
    return out


def parts(path):
    out = match(path, PAT)
    # one pattern implies another: keep only the more specific part
    if 'catechol' in out:
        out.pop('resorcinol', None)
    if 'aryloxypropanolamine' in out:
        out.pop('beta_oh', None)
    return out
