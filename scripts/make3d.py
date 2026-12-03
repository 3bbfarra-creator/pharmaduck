#!/usr/bin/env python3
"""Build a 3D conformer from a PubChem 2D SDF, for the few drugs PubChem has no 3D record for (2026-12-03).

PubChem does not publish a 3D conformer for very large molecules (saquinavir, ritonavir, haloperidol
decanoate) or for metal complexes (cisplatin, carboplatin, oxaliplatin). This makes one with RDKit:
ETKDGv3 embedding, then MMFF94 (or UFF) minimisation.

The platinum drugs need one extra step. PubChem draws them as separate pieces — [Pt+2] on its own next
to its ligands — because the Pt–N and Pt–O bonds are dative. RDKit cannot embed disconnected pieces into
one sensible shape, so the bonds are added here (Pt to each donor N, and for the chelates Pt to the two
carboxylate oxygens), the charges are balanced, and the result is embedded as one molecule. The geometry
that comes out is the familiar square-planar platinum, which is what the slides show.

Usage: python3 scripts/make3d.py <2d dir> <out 3d dir> <cid> [<cid> ...]
Writes <cid>.sdf with 3D coordinates and a PUBCHEM_COMPOUND_CID tag, so pack-molecules.py reads it like
any PubChem file. The file also carries a PD_SOURCE tag saying the coordinates are computed, not PubChem's.
"""
import sys, os
from rdkit import Chem
from rdkit import RDLogger
from rdkit.Geometry import Point3D
from rdkit.Chem import AllChem

RDLogger.DisableLog('rdApp.*')

# metal complexes: which donor atoms to bond to the metal, and the charges to clear
METALS = {'Pt', 'Pd', 'Au'}


def connect_metal(mol):
    """Bond a bare metal ion to the donor atoms of the pieces around it, so the whole thing embeds as one."""
    em = Chem.RWMol(mol)
    metals = [a.GetIdx() for a in em.GetAtoms() if a.GetSymbol() in METALS]
    if not metals:
        return mol, False
    m = metals[0]
    em.UpdatePropertyCache(strict=False)
    frags = Chem.GetMolFrags(em.GetMol())
    metal_frag = next(f for f in frags if m in f)
    donors = []
    for frag in frags:
        if frag == metal_frag:
            continue
        # a donor is an N (ammonia, amine, azanide), or for a dicarboxylate chelate one O from each COO
        best = [i for i in frag if em.GetAtomWithIdx(i).GetSymbol() == 'N']
        if not best:
            seen, pick = {}, []
            for i in frag:
                a = em.GetAtomWithIdx(i)
                if a.GetSymbol() != 'O':
                    continue
                c = next((n.GetIdx() for n in a.GetNeighbors() if n.GetSymbol() == 'C'), None)
                if c is None:
                    continue
                # prefer the singly-bonded (hydroxyl) oxygen of each carboxyl group
                single = any(b.GetBondType() == Chem.BondType.SINGLE for b in a.GetBonds())
                if c not in seen or (single and not seen[c][1]):
                    seen[c] = (i, single)
            pick = [v[0] for v in seen.values()]
            best = pick[:2]
        donors += best[:2]
    donors = donors[:4]
    # 2026-12-03: PubChem writes these as separate ions — a bare Pt(2+) beside azanide [NH2-] and, for
    # the chelates, the free diacid. Drawing a bond to the metal has to fix that bookkeeping too, or the
    # picture comes out with a trivalent O-H bonded to platinum and a minus on every nitrogen. The
    # hydrogens are real atoms in these files, so they are added and removed as atoms: the nitrogen
    # takes back the proton it is written as having lost (NH2- becomes the NH3 of an ammine, the ring
    # NH- becomes NH2), and the carboxyl oxygen gives up the one it is written as keeping.
    drop = []
    for d in donors:
        if em.GetBondBetweenAtoms(m, d) is None:
            em.AddBond(m, d, Chem.BondType.SINGLE)
        a = em.GetAtomWithIdx(d)
        if a.GetFormalCharge() < 0 and a.GetSymbol() == 'N':
            h = em.AddAtom(Chem.Atom(1))
            em.AddBond(d, h, Chem.BondType.SINGLE)
        elif a.GetSymbol() == 'O':
            drop += [nb.GetIdx() for nb in a.GetNeighbors() if nb.GetSymbol() == 'H'][:1]
        a.SetFormalCharge(0)
    em.GetAtomWithIdx(m).SetFormalCharge(0)
    for i in sorted(drop, reverse=True):
        em.RemoveAtom(i)
    out = em.GetMol()
    # the hydrogens are already drawn in these PubChem files, so no atom may gain more beyond the
    # proton the donor nitrogens were just given back
    for a in out.GetAtoms():
        if not a.GetNoImplicit():
            a.SetNoImplicit(True)
    out.UpdatePropertyCache(strict=False)
    Chem.SanitizeMol(out, Chem.SanitizeFlags.SANITIZE_ALL ^ Chem.SanitizeFlags.SANITIZE_PROPERTIES
                     ^ Chem.SanitizeFlags.SANITIZE_KEKULIZE, catchErrors=True)
    return out, True


#  measured Pt(II)–ligand bond lengths (Å)
PIN = {'Cl': 2.33, 'N': 2.05, 'O': 2.00, 'S': 2.30}


def square_planar(mol):
    """Put the metal's ligands where they actually sit, then relax the rest of the ligand around them.

    Pt(II) is square planar (d8), and no general force field knows that — left to UFF the ligands end up
    at impossible distances and angles. So the metal and its donor atoms are placed by hand: metal at the
    origin, the four donors at 90° in the xy-plane at the measured bond length. Those atoms are then held
    fixed while UFF relaxes everything else, which keeps the chelate rings sensible.
    """
    from rdkit.Geometry import Point3D
    import math
    conf = mol.GetConformer()
    met = next(a for a in mol.GetAtoms() if a.GetSymbol() in METALS)
    nbs = [n.GetIdx() for n in met.GetNeighbors()]
    conf.SetAtomPosition(met.GetIdx(), Point3D(0.0, 0.0, 0.0))
    for k, idx in enumerate(nbs):
        d = PIN.get(mol.GetAtomWithIdx(idx).GetSymbol(), 2.1)
        ang = math.radians(90 * k)
        conf.SetAtomPosition(idx, Point3D(d * math.cos(ang), d * math.sin(ang), 0.0))
    ff = AllChem.UFFGetMoleculeForceField(mol, ignoreInterfragInteractions=False)
    if ff is None:
        return
    ff.AddFixedPoint(met.GetIdx())
    for idx in nbs:
        ff.AddFixedPoint(idx)
    ff.Initialize()
    ff.Minimize(maxIts=4000)


def stereo_ok(mol, ref_rs):
    """Make the model's R/S agree with the drawing, or say why it cannot.

    The embedding does not always keep the drawing's R/S (oxaliplatin came out as the (1S,2S)
    enantiomer instead of (1R,2R)). A molecule and its mirror image differ only by a reflection, so
    when every centre is inverted the model is flipped through the z = 0 plane. A model with only
    some centres inverted is a different diastereomer, which no reflection fixes — that attempt is
    rejected and the caller tries another seed.
    """
    want = dict(ref_rs)
    if not want:
        return None
    def labels():
        probe = Chem.Mol(mol)
        Chem.AssignStereochemistryFrom3D(probe)
        return dict(Chem.FindMolChiralCenters(probe, useLegacyImplementation=False))
    got = labels()
    shared = [i for i in want if i in got]
    if not shared:
        return None
    if all(got[i] != want[i] for i in shared):
        conf = mol.GetConformer()
        for i in range(mol.GetNumAtoms()):
            q = conf.GetAtomPosition(i)
            conf.SetAtomPosition(i, Point3D(q.x, q.y, -q.z))
        got = labels()
    bad = [i for i in shared if got.get(i) != want[i]]
    return f'R/S does not match the drawing at atom(s) {bad}' if bad else None


def build(path, cid):
    mol = Chem.MolFromMolFile(path, removeHs=False, sanitize=False)
    if mol is None:
        return None, 'could not read the 2D file'
    try:
        Chem.SanitizeMol(mol)
    except Exception:
        Chem.SanitizeMol(mol, Chem.SanitizeFlags.SANITIZE_ALL ^ Chem.SanitizeFlags.SANITIZE_PROPERTIES)
    # 2026-12-03: read R/S off the drawing's wedges BEFORE anything else touches the molecule, or
    # oxaliplatin's (1R,2R)-cyclohexanediamine comes back out of the embedding as the wrong isomer
    Chem.AssignChiralTypesFromBondDirs(mol)
    Chem.AssignStereochemistryFrom3D(mol) if mol.GetConformer().Is3D() else Chem.AssignStereochemistry(
        mol, cleanIt=True, force=True)
    tags = {a.GetIdx(): a.GetChiralTag() for a in mol.GetAtoms() if a.GetChiralTag() != Chem.ChiralType.CHI_UNSPECIFIED}
    ref_rs = Chem.FindMolChiralCenters(mol, useLegacyImplementation=False)   # the R/S the drawing states
    mol, is_metal = connect_metal(mol)
    for i, t in tags.items():
        mol.GetAtomWithIdx(i).SetChiralTag(t)
    mol = Chem.AddHs(mol, addCoords=True)
    # 2026-12-03: the seeds are fixed, so the same input gives the same model every run. Several are
    # tried because a metal centre sometimes converges on one seed and not another, and because the
    # embedding can land on a diastereomer — the R/S check below decides which attempt is kept.
    base, err = Chem.Mol(mol), 'embedding failed'
    for seed in (20261203, 7, 101, 20260609, 4242):
        mol = Chem.Mol(base)
        ps = AllChem.ETKDGv3()
        ps.randomSeed = seed
        ps.useRandomCoords = is_metal     # a metal centre needs a random start to converge
        ps.enforceChirality = True
        if AllChem.EmbedMolecule(mol, ps) != 0:
            ps.useRandomCoords = True
            if AllChem.EmbedMolecule(mol, ps) != 0:
                continue
        try:
            if is_metal:
                square_planar(mol)
            elif AllChem.MMFFHasAllMoleculeParams(mol):
                AllChem.MMFFOptimizeMolecule(mol, maxIters=2000)
            else:
                AllChem.UFFOptimizeMolecule(mol, maxIters=2000)
        except Exception as e:
            err = 'minimisation failed: ' + str(e)
            continue
        err = stereo_ok(mol, ref_rs)
        if err is None:
            break
    if err is not None:
        return None, err
    mol.SetProp('_Name', str(cid))
    mol.SetProp('PUBCHEM_COMPOUND_CID', str(cid))
    mol.SetProp('PD_SOURCE', 'RDKit ETKDGv3 + force field from the PubChem 2D record (PubChem has no 3D conformer for this compound)')
    return mol, None


def v2000(mol, cid):
    """Write the old fixed-width molblock, which is what pack-molecules.py reads.

    RDKit jumps to V3000 for the platinum complexes (a four-coordinate metal does not fit its V2000
    valence model), so the block is written here instead. Only atoms, bonds and charges are needed.
    """
    conf = mol.GetConformer()
    lines = [str(cid), '  PharmaDuck'.ljust(20) + '3D', '',
             f'{mol.GetNumAtoms():3d}{mol.GetNumBonds():3d}  0  0  0  0  0  0  0  0999 V2000']
    for a in mol.GetAtoms():
        p = conf.GetAtomPosition(a.GetIdx())
        lines.append(f'{p.x:10.4f}{p.y:10.4f}{p.z:10.4f} {a.GetSymbol():<3s} 0  0  0  0  0  0  0  0  0  0  0  0')
    for b in mol.GetBonds():
        order = {Chem.BondType.SINGLE: 1, Chem.BondType.DOUBLE: 2, Chem.BondType.TRIPLE: 3,
                 Chem.BondType.AROMATIC: 4, Chem.BondType.DATIVE: 1}.get(b.GetBondType(), 1)
        lines.append(f'{b.GetBeginAtomIdx() + 1:3d}{b.GetEndAtomIdx() + 1:3d}{order:3d}  0  0  0  0')
    charged = [(a.GetIdx() + 1, a.GetFormalCharge()) for a in mol.GetAtoms() if a.GetFormalCharge()]
    for i in range(0, len(charged), 8):
        chunk = charged[i:i + 8]
        lines.append('M  CHG' + f'{len(chunk):3d}' + ''.join(f'{idx:4d}{c:4d}' for idx, c in chunk))
    lines.append('M  END')
    props = ''.join(f'> <{k}>\n{mol.GetProp(k)}\n\n' for k in ('PUBCHEM_COMPOUND_CID', 'PD_SOURCE'))
    return '\n'.join(lines) + '\n' + props + '$$$$\n'


def main():
    src, out, cids = sys.argv[1], sys.argv[2], sys.argv[3:]
    os.makedirs(out, exist_ok=True)
    ok = 0
    for cid in cids:
        path = os.path.join(src, cid + '.sdf')
        if not os.path.exists(path):
            print(f'{cid}: no 2D file', file=sys.stderr); continue
        mol, err = build(path, cid)
        if mol is None:
            print(f'{cid}: {err}', file=sys.stderr); continue
        with open(os.path.join(out, cid + '.sdf'), 'w', encoding='utf-8') as fh:
            fh.write(v2000(mol, cid))
        print(f'{cid}: {mol.GetNumAtoms()} atoms')
        ok += 1
    print(f'{ok} of {len(cids)} built')


if __name__ == '__main__':
    main()
