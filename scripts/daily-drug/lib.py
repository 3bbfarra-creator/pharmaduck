"""Shared by build-daily-drug.py and check-daily-drug.py: the batches, and the answers of «خمّن الدواء» day by day."""
import json, re, subprocess
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WEB = ROOT / 'apps/web'
OUT = WEB / 'public/daily'
BATCHES = Path(__file__).parent / 'batches'
START = date(2026, 12, 28)   # never changes: every day is counted from it (public/daily/index.json `start`)
PACK = 50
AHEAD = 400                  # days checked against the game and the spacing rules

# one substance, two names: the names that are not RxNorm's own → the id used here
SAME = {'acetaminophen': 'paracetamol', 'albuterol': 'salbutamol', 'glibenclamide': 'glyburide', 'epinephrine': 'adrenaline',
        'penicillin': 'penicillin-g', 'levodopa-carbidopa': 'carbidopa-levodopa', 'frusemide': 'furosemide', 'lidocaine': 'lignocaine',
        'meperidine': 'pethidine', 'cyclosporine': 'ciclosporin', 'rifampin': 'rifampicin', 'aspirin': 'acetylsalicylic-acid',
        'norepinephrine': 'noradrenaline', 'isoproterenol': 'isoprenaline', 'phytonadione': 'vitamin-k1', 'glyceryl-trinitrate': 'nitroglycerin',
        'torasemide': 'torsemide', 'cefalexin': 'cephalexin', 'amoxycillin': 'amoxicillin', 'thyroxine': 'levothyroxine', 'valproate': 'valproic-acid',
        'divalproex': 'valproic-acid', 'sodium-valproate': 'valproic-acid', 'mesalazine': 'mesalamine', 'aciclovir': 'acyclovir'}
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
same = lambda s: SAME.get(slug(s), slug(s))


def load_batches():
    out = []
    for f in sorted(BATCHES.glob('*.json')):
        for d in json.loads(f.read_text(encoding='utf-8')):
            out.append({**d, '_file': f.name})
    return out


def published(ref):
    """public/daily/index.json as it is on a branch, or None when it is not there"""
    r = subprocess.run(['git', 'show', f'{ref}:apps/web/public/daily/index.json'], cwd=ROOT, capture_output=True, text=True)
    return json.loads(r.stdout) if r.returncode == 0 else None


def game_days():
    """(the game's first day, its drugs in the order of its days). The same mix as order() in public/games/dod.js, with the
    rounding of JavaScript's numbers."""
    files = re.search(r"\bdod: \[([^\]]*)\]", (WEB / 'src/App.jsx').read_text(encoding='utf-8')).group(1)
    names, parts, start = [], [], None
    for f in re.findall(r"'([^']+)'", files):
        s = (WEB / f'public/games/{f}.js').read_text(encoding='utf-8')
        got = [json.loads(f'"{n}"') for n in re.findall(r'\{"n":"([^"]+)"', s)]
        names += got
        start = start or re.search(r'"start":"([\d-]+)"', s).group(1)
        parts.append(len(got))
    # dod-data and dod-data-1b are one part of the order
    parts = [parts[0] + parts[1]] + parts[2:]
    order, frm = [], 0
    for p, n in enumerate(parts):
        idx, seed = list(range(frm, frm + n)), 20261120 + p
        for j in range(n - 1, 0, -1):
            seed = int(float(seed) * 1103515245.0 + 12345.0) & 0x7fffffff
            r = int(seed / 0x7fffffff * (j + 1))
            idx[j], idx[r] = idx[r], idx[j]
        order += idx
        frm += n
    return date.fromisoformat(start), [same(names[i]) for i in order]


GAME_START, GAME = game_days()
def game_near(day_no):
    """the game's answers from 2 days before to 2 days after a day of the page (day 0 = START)"""
    base = (START - GAME_START).days + day_no
    return {GAME[(base + k) % len(GAME)] for k in range(-2, 3) if base + k >= 0}
