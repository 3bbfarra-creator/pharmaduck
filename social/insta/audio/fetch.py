"""Fill library/ with the recordings of library.json. Each one's own Freesound page is opened first, and a sound whose
page does not say Creative Commons 0 is refused. Writes library/sources.json (name, author, link, licence).
  python fetch.py"""
import html, json, re, subprocess, time
from pathlib import Path
HERE = Path(__file__).parent; PAUSE = 20   # Freesound answers 403 to quick visits
LIB = HERE.parent / 'library'; LIB.mkdir(exist_ok=True)
src_file = LIB / 'sources.json'; src = json.loads(src_file.read_text()) if src_file.exists() else {}
get = lambda u: subprocess.run(['curl', '-sL', '--fail', '-m', '60', u], capture_output=True, check=True).stdout
for kind, ids in json.loads((HERE / 'library.json').read_text()).items():
    for i in ids:
        if str(i) in src: continue
        try: page = get(f'https://freesound.org/s/{i}/').decode()
        except subprocess.CalledProcessError: print(i, 'page not reached, run again', flush=True); time.sleep(PAUSE); continue
        lic = re.findall(r'https?://creativecommons\.org/[a-z]+/[a-z0-9.+-]+/[0-9.]+/', page)
        lic = [l for l in lic if 'legalcode' not in l]
        if not lic or 'publicdomain/zero' not in lic[0]: print(i, 'REFUSED, licence:', lic[:2]); continue
        tag = re.search(r'<div[^>]*class="bw-player"(.*?)>', page, re.S).group(1)
        d = {k: html.unescape(v) for k, v in re.findall(r'data-([a-z0-9-]+)="([^"]*)"', tag)}
        author = re.search(r'/people/([^/"]+)/sounds/%d' % i, page).group(1)
        f = LIB / kind / f'{i}.mp3'; f.parent.mkdir(exist_ok=True)
        f.write_bytes(get(re.sub(r'-lq\.(mp3|ogg)$', '-hq.mp3', d['mp3'])))
        src[str(i)] = dict(kind=kind, title=d['title'], author=html.unescape(author), url=f'https://freesound.org/people/{author}/sounds/{i}/', licence=lic[0], file=str(f.relative_to(LIB)))
        src_file.write_text(json.dumps(src, indent=1, ensure_ascii=False)); print(i, kind, d['title'][:50], '|', author, '|', lic[0]); time.sleep(PAUSE)
