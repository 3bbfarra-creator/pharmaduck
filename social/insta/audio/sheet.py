"""Join a reel's cue times (written by its code) with the recordings chosen for them, as a real-sfx cue sheet.
  python sheet.py v1  ->  out/v1/sheet.json"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).parent.parent; v = sys.argv[1]
load = lambda p: json.loads((ROOT / p).read_text())
src, sig, chosen, moments = load('library/sources.json'), load('audio/signature.json'), load(f'{v}/sound.json'), load(f'{v}/cues.json')

def real(s):
    s = dict(s); s['file'] = str(ROOT / 'library' / src[str(s.pop('id'))]['file']); s.setdefault('anchor', 'start')
    if 'layers' in s: s['layers'] = [real(l) for l in s['layers']]
    return s

cues = [dict(real(sig[c] if isinstance(c := chosen[m['what']], str) else c), t=m['t'], label=m['what']) for m in moments]
cues.append(dict(real(sig['room']), t=0, label='room', max_dur=float(sys.argv[2])))
out = ROOT / 'out' / v / 'sheet.json'
out.write_text(json.dumps(dict(video=str(ROOT / 'out' / v / 'silent.mp4'), keep_audio='no', cues=cues), indent=1))
