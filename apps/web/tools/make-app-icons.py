"""Draw the app icons in public/icons/ from the Lucide «Bird» icon (ISC licence), 2026-12-07.

    icon-192.png, icon-512.png                 the bird alone on a transparent background (purpose any: the opening screen)
    icon-maskable-192.png, icon-maskable-512.png  the bird on the app's dark colour, filling the whole shape the phone cuts
                                               (circle, squircle …), with the bird inside the safe zone and no inner box
    apple-touch-icon.png (180)                 the same for iPhone, which fills a transparent icon with black

The same paths draw the moving bird of the opening (index.html, #pd-boot).

Run (needs Python Playwright and a Chrome or Chromium):
    python3 -I apps/web/tools/make-app-icons.py [path to chrome]
"""
import os, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'public', 'icons')
GREEN, BG = '#6EE7B7', '#07120D'
PATHS = ['M16 7h.01', 'M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20', 'm20 7 2 .5-2 .5', 'M10 18v3', 'M14 17.75V21',
         'M7 18a6 6 0 0 0 3.84-10.61']


def svg(size, bird, bg):
    """bird = the share of the side the 24-unit drawing takes; the drawing's own centre (12, 12) sits in the middle"""
    k = size * bird / 24
    off = size / 2 - 12 * k
    paths = ''.join(f'<path d="{d}"/>' for d in PATHS)
    back = f'<rect width="{size}" height="{size}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 {size} {size}">{back}'
            f'<g transform="translate({off} {off}) scale({k})" fill="none" stroke="{GREEN}" stroke-width="2" stroke-linecap="round" '
            f'stroke-linejoin="round">{paths}</g></svg>')


ICONS = [('icon-192.png', 192, .86, None), ('icon-512.png', 512, .86, None),
         ('icon-maskable-192.png', 192, .56, BG), ('icon-maskable-512.png', 512, .56, BG),
         ('apple-touch-icon.png', 180, .62, BG)]

with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path=sys.argv[1]) if len(sys.argv) > 1 else pw.chromium.launch()
    for name, size, bird, bg in ICONS:
        pg = br.new_page(viewport={'width': size, 'height': size})
        pg.set_content(f'<html><body style="margin:0;background:transparent">{svg(size, bird, bg)}</body></html>')
        pg.screenshot(path=os.path.join(OUT, name), omit_background=True, clip={'x': 0, 'y': 0, 'width': size, 'height': size})
        pg.close()
        print(name)
    br.close()
