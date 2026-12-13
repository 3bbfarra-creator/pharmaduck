#!/usr/bin/env python3
"""«ابني التحدي كامل» (owner, 2026-12-13): the data the builder needs to build a whole challenge by itself, with no AI.

Reads the site's own hand-made challenges and scenes and writes two files the builder loads on the developers' page:

  apps/web/public/builder/glossary.json
      {"titles": {"english title (lower case)": "العنوان العربي", ...},   section titles of every challenge (h / en)
       "words":  {"english phrase (lower case)": "عربي", ...}}           short labels (scene tabs and tags, chips)
      The builder looks a section's English title up here for its Arabic title. What is not here is written in Arabic
      letters by rules (lib/builder/translit.js), and what a developer corrects is learned on the server (/dc/learn).

  apps/web/public/builder/scenes.json
      [{"name": "nephron", "title": "النيفرون", "dive": "body:kidney", "tabs": [["الرشح", "Filtration & GFR", "gfr"]],
        "words": ["glomerulus", ...]}, ...]
      Every scene file in public/challenge/scenes/, with the English words of its captions and labels, so the builder can
      give a section the scene whose words it shares most (lib/builder/scenes.js).

Run after adding a challenge or a scene:  python3 scripts/pack-builder.py
"""
import json
import pathlib
import re
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parent.parent
CH = ROOT / 'apps/web/public/challenge'
OUT = ROOT / 'apps/web/public/builder'

AR = re.compile(r'[\u0600-\u06FF]')
# a JS string in single quotes, with escaped quotes inside
S = r"'((?:[^'\\]|\\.)*)'"
PAIR_HE = re.compile(r"\bh:\s*" + S + r",\s*en:\s*" + S)
PAIR_EH = re.compile(r"\ben:\s*" + S + r",\s*h:\s*" + S)
PAIR_AREN = re.compile(r"\bar:\s*" + S + r",\s*en:\s*" + S)
TAB = re.compile(r"\btab:\s*\[\s*" + S + r",\s*" + S + r"\s*\]")
CAP = re.compile(r"cap\(\s*[\d.]+\s*,\s*" + S + r",\s*" + S + r"\s*\)|\[\s*[\d.]+\s*,\s*'cap'\s*,\s*" + S + r",\s*" + S)
DEF = re.compile(r"S\.def\(\s*'([\w-]+)'\s*,\s*\{([^\n]*)")
TITLE = re.compile(r"title:\s*" + S)
DIVE = re.compile(r"dive:\s*'([^']+)'")

STOP = set('''a an the of and or to in on at by for with from into is are was were be been as it its this that these those which
what when where how why who whom than then so not no but if each every all any some most more less very can may will would should
does do did has have had their there they them he she his her our your you we i one two three four five also only both such other
same just about after before over under between through during per via vs versus use used using called known'''.split())


def unq(s):
    return s.replace("\\'", "'").replace('\\"', '"').replace('\\n', ' ').strip()


def key(en):
    en = re.sub(r'\s+', ' ', unq(en)).strip().lower()
    en = re.sub(r'\s*[(\[]?\s*(cont(inued|\'?d)?\.?|\d+\s*/\s*\d+|part\s*\d+)\s*[)\]]?\s*$', '', en)
    return en.rstrip(':–—- ').strip()


def words(text):
    return [w for w in re.findall(r'[a-z][a-z0-9-]{2,}', text.lower()) if w not in STOP]


def glossary():
    titles, phrases = {}, Counter()
    votes = {}
    for f in sorted(CH.glob('*.js')):
        t = f.read_text(encoding='utf-8', errors='ignore')
        for h, en in PAIR_HE.findall(t) + [(b, a) for a, b in PAIR_EH.findall(t)]:
            h, en = unq(h), unq(en)
            if not AR.search(h) or AR.search(en) or not re.search(r'[A-Za-z]', en) or len(en) > 90 or len(h) > 90:
                continue
            votes.setdefault(key(en), Counter())[h] += 1
    for k, c in votes.items():
        if k:
            titles[k] = c.most_common(1)[0][0]
    # short labels: the scenes' tabs and tags, and the challenges' own ar/en pairs
    pv = {}
    for f in sorted(CH.glob('*.js')) + sorted((CH / 'scenes').glob('*.js')):
        t = f.read_text(encoding='utf-8', errors='ignore')
        for ar, en in PAIR_AREN.findall(t) + TAB.findall(t):
            ar, en = unq(ar), unq(en)
            if not AR.search(ar) or AR.search(en) or not re.search(r'[A-Za-z]', en):
                continue
            if len(en.split()) > 5 or len(ar) > 50 or re.search(r'[=:→↑↓·+≈%]', en + ar) or re.search(r'[A-Za-z0-9]', ar):
                continue
            pv.setdefault(key(en), Counter())[ar] += 1
    words_ = {k: c.most_common(1)[0][0] for k, c in pv.items() if k and k not in titles}
    return {'titles': dict(sorted(titles.items())), 'words': dict(sorted(words_.items()))}


def scenes():
    out = []
    df = Counter()
    rows = []
    for f in sorted((CH / 'scenes').glob('*.js')):
        if f.stem == 'steps':   # the «الخطوات» template, not a scene of its own
            continue
        t = f.read_text(encoding='utf-8', errors='ignore')
        m = DEF.search(t)
        if not m:
            continue
        name, rest = m.group(1), m.group(2)
        tm, dm = TITLE.search(rest), DIVE.search(rest)
        tabs = [[unq(a), unq(b)] for a, b in TAB.findall(t)]
        # the scene keys, in the order the tabs are written (the key sits before «tab:» on the same line)
        keys = re.findall(r"^\s*(\w+):\s*\{\s*tab:", t, re.M)
        en_text = ' '.join(b for _, b in tabs)
        for c in CAP.findall(t):
            en_text += ' ' + unq(c[1] or c[3])
        for ar, en in PAIR_AREN.findall(t):
            en_text += ' ' + unq(en)
        head = t.split('(function', 1)[0]          # the file's comment says what the scene shows
        en_text += ' ' + re.sub(r'[\u0600-\u06FF]+', ' ', head)
        w = Counter(words(en_text))
        rows.append((name, unq(tm.group(1)) if tm else name, dm.group(1) if dm else '', [[a, b, keys[i] if i < len(keys) else ''] for i, (a, b) in enumerate(tabs)], w))
        df.update(set(w))
    n = len(rows)
    for name, title, dive, tabs, w in rows:
        # keep the words that say something about this scene: the frequent ones in it, rare across all scenes
        score = {k: v * (1.0 + (n / (1 + df[k])) ** 0.5) for k, v in w.items() if df[k] <= max(3, n // 4)}
        top = [k for k, _ in sorted(score.items(), key=lambda x: -x[1])[:40]]
        out.append({'name': name, 'title': title, 'dive': dive, 'tabs': tabs, 'words': top})
    return out


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    g = glossary()
    sc = scenes()
    (OUT / 'glossary.json').write_text(json.dumps(g, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    (OUT / 'scenes.json').write_text(json.dumps(sc, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f"glossary: {len(g['titles'])} titles, {len(g['words'])} short labels; scenes: {len(sc)}")


if __name__ == '__main__':
    main()
