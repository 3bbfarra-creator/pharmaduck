"""credits.txt from library/sources.json and each reel's sound.json: name, author, link, licence, which video."""
import json, re
from pathlib import Path
ROOT = Path(__file__).parent.parent; src = json.loads((ROOT / 'library/sources.json').read_text())
ids = lambda p: set(re.findall(r'"id": (\d+)', p.read_text()))
shared = ids(ROOT / 'audio/signature.json'); rows = {}
for f in sorted(ROOT.glob('v*/sound.json')):
    for i in ids(f) | shared: rows.setdefault(i, []).append(f.parent.name)
out = ['الأصوات: كلها من Freesound برخصة Creative Commons 0 (ملكية عامة، بدون شرط ذكر المصدر).', 'كل رخصة انقرأت من صفحة التسجيل نفسها يوم 2027-01-02. ما انعمل ولا صوت بالكود.', '']
for i, vs in sorted(rows.items(), key=lambda r: src[r[0]]['kind']):
    s = src[i]; out.append(f"{s['title']} | {s['author']} | {s['url']} | {s['licence']} | {', '.join(vs)}")
(ROOT / 'credits.txt').write_text('\n'.join(out) + '\n'); print(len(rows), 'sounds')
