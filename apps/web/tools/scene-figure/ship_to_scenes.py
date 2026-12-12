"""PharmaDuck — put the scene figure where the engine can load it (2026-12-11).

The layers in layers/ are the owner's picture at 646x1309. The scene canvas is 192x132 and the
figure fills its height, so the whole picture maps to a 65.1 x 132 box whose left edge sits at
x = 63.3 (that is what the organ spots in README.md are measured against).

This writes each layer at 2x that box (130 x 264) into apps/web/public/challenge/scenes/figure/,
so the engine can draw it at 65 x 132 without it looking soft.

Run:  python3 -I ship_to_scenes.py
"""
from pathlib import Path
from PIL import Image

SRC = Path(__file__).parent / 'layers'
OUT = Path(__file__).resolve().parents[2] / 'public' / 'challenge' / 'scenes' / 'figure'
W, H = 130, 264          # 2x the 65.1 x 132 box the engine draws

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    n = 0
    for p in sorted(SRC.glob('body-*.png')):
        im = Image.open(p).convert('RGBA').resize((W, H), Image.LANCZOS)
        im.save(OUT / p.name, optimize=False)
        n += 1
        print(p.name, '->', OUT / p.name, im.size)
    print(n, 'layers shipped')

main()
