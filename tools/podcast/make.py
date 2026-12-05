#!/usr/bin/env python3
"""«حلقات» PharmaDuck (2026-12-05): a two-voice episode per chapter, NotebookLM-style.

Each episode is a script in tools/podcast/scripts/<id>.json:
  { "id", "key": "<course>.<chapter>", "title", "en", "pilot"?: true, "lines": [["a"|"b", text], ...] }
Line "a" is the host, "b" the student. English terms stay in Latin letters inside the Arabic.

This turns every script into apps/web/public/audio/<id>-<voice>.mp3 with Microsoft Edge's online voices (edge-tts,
no key) and writes apps/web/public/audio/pods.json, which the lesson player reads. A script is only redone when its
text or the voice list changes (hash kept in pods.json). A pilot is made in every voice pair so they can be compared;
other episodes only in the default pair.

Run:  pip install edge-tts  &&  python3 tools/podcast/make.py      (needs ffmpeg; .github/workflows/podcast.yml runs it)
"""
import asyncio, hashlib, json, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SCRIPTS = os.path.join(ROOT, 'tools', 'podcast', 'scripts')
OUT = os.path.join(ROOT, 'apps', 'web', 'public', 'audio')
INDEX = os.path.join(OUT, 'pods.json')
SAY = {k: v for k, v in json.load(open(os.path.join(ROOT, 'tools', 'podcast', 'say.json'), encoding='utf-8')).items() if k != '_'}
PAR = 6            # lines asked for at the same time (was one by one: 10 minutes for the pilot)

# voice pairs: [host, student]; the label is what the student sees on the player
VOICES = {
    'jo': ['ar-JO-SanaNeural', 'ar-JO-TaimNeural', 'أردني'],
    'lb': ['ar-LB-LaylaNeural', 'ar-LB-RamiNeural', 'لبناني'],
    'sy': ['ar-SY-AmanyNeural', 'ar-SY-LaithNeural', 'سوري'],
    'ml': ['en-US-AvaMultilingualNeural', 'en-US-AndrewMultilingualNeural', 'متعدد اللغات'],
}
DEFAULT = 'jo'
GAP_MS = 450        # silence between turns
RATE = '+4%'        # a touch quicker than the default reading speed


def spoken(text, voice):
    """The Arabic voices read English letter-mixed terms badly, so they get the forms in say.json (whole words only)."""
    if not voice.startswith('ar-'):
        return text
    import re
    for k in sorted(SAY, key=len, reverse=True):
        # a word edge: not next to a letter (Arabic punctuation such as \u00AB\u060C\u00BB is fine)
        text = re.sub(r'(?<![A-Za-z0-9\u0621-\u0652])' + re.escape(k) + r'(?![A-Za-z0-9\u0621-\u0652])', SAY[k], text)
    # «الـ أَغونِسْت» → «الأَغونِسْت»: the article joins the word again, so it isn't read as a separate «al»
    return re.sub(r'الـ\s+', 'ال', text)


def h(obj):
    return hashlib.sha1(json.dumps(obj, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:12]


async def say(text, voice, path):
    import edge_tts
    err = 'empty audio'
    for attempt in range(4):
        try:
            await edge_tts.Communicate(text, voice, rate=RATE).save(path)
            if os.path.getsize(path) > 0:
                return
        except Exception as e:  # the service sometimes drops a request; try again
            err = e
        await asyncio.sleep(2 + attempt * 3)
    raise RuntimeError(f'{voice}: {err}')


def run(*cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def seconds(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                         capture_output=True, text=True).stdout.strip()
    return round(float(out or 0))


async def episode(sc, vk, dest):
    host, student, _ = VOICES[vk]
    with tempfile.TemporaryDirectory() as tmp:
        gap = os.path.join(tmp, 'gap.mp3')
        run('ffmpeg', '-y', '-f', 'lavfi', '-i', f'anullsrc=r=24000:cl=mono', '-t', str(GAP_MS / 1000), '-c:a', 'libmp3lame', '-b:a', '48k', gap)
        sem = asyncio.Semaphore(PAR)
        async def one(i, who, text):
            p = os.path.join(tmp, f'{i:03d}.mp3')
            v = host if who == 'a' else student
            async with sem:
                await say(spoken(text, v), v, p)
            return p
        files = await asyncio.gather(*(one(i, w, t) for i, (w, t) in enumerate(sc['lines'])))
        parts = []
        for p in files:
            parts += [p, gap]
        lst = os.path.join(tmp, 'list.txt')
        with open(lst, 'w') as f:
            f.write(''.join(f"file '{p}'\n" for p in parts))
        # one mono 48 kb/s file, loudness evened out so the two voices sound alike
        run('ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11',
            '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', dest)


async def main():
    only = os.environ.get('ONLY_VOICES', '').split(',') if os.environ.get('ONLY_VOICES') else None
    os.makedirs(OUT, exist_ok=True)
    index = json.load(open(INDEX, encoding='utf-8')) if os.path.exists(INDEX) else {}
    seen, made, failed = set(), [], []
    for name in sorted(os.listdir(SCRIPTS)):
        if not name.endswith('.json'):
            continue
        sc = json.load(open(os.path.join(SCRIPTS, name), encoding='utf-8'))
        keys = [k for k in (list(VOICES) if sc.get('pilot') else [DEFAULT]) if not only or k in only]
        sig = h([sc['lines'], {k: VOICES[k] for k in keys}, GAP_MS, RATE, SAY])
        seen.add(sc['key'])
        old = index.get(sc['key'])
        if old and old.get('h') == sig and all(os.path.exists(os.path.join(OUT, os.path.basename(u))) for u in old['v'].values()):
            continue
        entry = {'id': sc['id'], 't': sc['title'], 'en': sc.get('en', ''), 'h': sig, 'def': DEFAULT, 'v': {}, 'lab': {}, 'sec': 0}
        for vk in keys:
            fn = f"{sc['id']}-{vk}.mp3"
            try:
                await episode(sc, vk, os.path.join(OUT, fn))
            except Exception as e:
                failed.append(f'{fn}: {e}')
                print('::warning::', fn, e, file=sys.stderr)
                continue
            entry['v'][vk] = f'/audio/{fn}'
            entry['lab'][vk] = VOICES[vk][2]
            entry['sec'] = entry['sec'] or seconds(os.path.join(OUT, fn))
            made.append(fn)
        if entry['v']:
            if DEFAULT not in entry['v']:
                entry['def'] = next(iter(entry['v']))
            index[sc['key']] = entry
    for k in [k for k in index if k not in seen]:   # a script that was deleted
        del index[k]
    with open(INDEX, 'w', encoding='utf-8') as f:
        json.dump(index, f, ensure_ascii=False, indent=1)
    print('made:', made or 'nothing new')
    if failed:
        print('failed:', failed)
        if not made:
            sys.exit(1)


if __name__ == '__main__':
    asyncio.run(main())
