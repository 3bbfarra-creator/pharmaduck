"""Draw the link-preview pictures public/og/<slug>.jpg (1200×630) from share-pages.json (2026-12-04).

Same look as public/og-image.png (the home page's preview): the duck with its toast on the left is kept from that
picture, and the right side is repainted with the page's own title, line and two chips.

Run it again after changing share-pages.json (needs Python Playwright + Chromium, and the Readex Pro font):
    npm i --prefix /tmp/ogfont @fontsource/readex-pro@5
    python3 -I apps/web/tools/make-og-images.py /tmp/ogfont/node_modules/@fontsource/readex-pro/files
Then bump OG_V in plugins/vite-plugin-share-pages.js, so WhatsApp and Telegram fetch the new pictures. """
import base64, html, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

WEB = Path(__file__).resolve().parent.parent
FONTS = Path(sys.argv[1])
OUT = WEB / 'public' / 'og'
OUT.mkdir(exist_ok=True)

b64 = lambda p: base64.b64encode(Path(p).read_bytes()).decode()
BG = b64(WEB / 'public' / 'og-image.png')
font = lambda w: f"@font-face{{font-family:R;font-weight:{w};src:url(data:font/woff2;base64,{b64(FONTS / f'readex-pro-arabic-{w}-normal.woff2')})}}"
FONTCSS = font(400) + font(600) + font(700) + ''.join(
    f"@font-face{{font-family:R;font-weight:{w};unicode-range:U+0000-024F;src:url(data:font/woff2;base64,{b64(FONTS / f'readex-pro-latin-{w}-normal.woff2')})}}" for w in (400, 600, 700))

PAGE = """<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>
{fontcss}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;font-family:R,sans-serif;background:url(data:image/png;base64,{bg}) 0 0/1200px 630px}}
/* covers the home picture's text: the same dark green as its right side, faded in over the gap after the toast */
.cover{{position:absolute;inset:0 0 0 470px;
  background:radial-gradient(ellipse 760px 560px at -60px 330px,#0f3426 0%,#0b2219 38%,#091910 72%,#07130d 100%);
  -webkit-mask-image:linear-gradient(to right,transparent 0,#000 70px);mask-image:linear-gradient(to right,transparent 0,#000 70px)}}
.r{{position:absolute;right:80px;top:0;bottom:0;width:600px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:0}}
.brand{{display:inline-flex;align-items:center;gap:10px;padding:9px 18px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:#cfe7da;font-size:22px;font-weight:600;margin-bottom:26px}}
.brand i{{width:12px;height:12px;border-radius:50%;background:linear-gradient(135deg,#4ade80,#a3e635);display:block}}
h1{{font-weight:700;line-height:1.08;letter-spacing:0;white-space:nowrap}}
.t1{{color:#fff;font-size:{s1}px}}
.t2{{font-size:{s2}px;background:linear-gradient(90deg,#a3e635,#34d399);-webkit-background-clip:text;background-clip:text;color:transparent;padding-bottom:6px}}
.line{{color:#d4e5dc;font-size:30px;line-height:1.45;margin-top:18px;white-space:nowrap}}
.chips{{display:flex;gap:12px;margin-top:30px;white-space:nowrap}}
.chip{{padding:11px 20px;border-radius:999px;border:1px solid rgba(74,222,128,.4);background:rgba(16,185,129,.1);color:#eafff3;font-size:24px;font-weight:600}}
.dom{{position:absolute;right:80px;bottom:34px;color:#8aa699;font-size:24px;direction:ltr}}
</style></head><body><div class="cover"></div>
<div class="r"><span class="brand"><i></i>الملخصات الجامدة</span>
<h1><span class="t1">{t1}</span><br><span class="t2">{t2}</span></h1>
<p class="line">{line}</p><div class="chips">{chips}</div></div>
<div class="dom">pharmaduck.com</div></body></html>"""

# titles too long for one line at full size get smaller, so «والبحث العلمي» or «مساعد مشروع» still fit in 600px
size = lambda t: 104 if len(t) <= 8 else 92 if len(t) <= 11 else 78
pages = json.loads((WEB / 'share-pages.json').read_text(encoding='utf-8'))['pages']
with sync_playwright() as pw:
    br = pw.chromium.launch()
    pg = br.new_page(viewport={'width': 1200, 'height': 630})
    for p in pages:
        e = html.escape
        s = min(size(p['t1']), size(p['t2']))
        pg.set_content(PAGE.format(fontcss=FONTCSS, bg=BG, t1=e(p['t1']), t2=e(p['t2']), line=e(p['line']), s1=s, s2=s,
                                   chips=''.join(f'<span class="chip">{e(c)}</span>' for c in p['chips'])))
        pg.evaluate('document.fonts.ready')
        pg.wait_for_timeout(150)
        # nothing may run past the right column: a title that is still too wide shrinks until it fits
        pg.evaluate("""() => { const r = document.querySelector('.r'); let n = 0;
          const wide = (sel) => [...r.querySelectorAll(sel)].some(x => x.getBoundingClientRect().left < 480);
          while (n++ < 30 && wide('h1 span')) for (const x of r.querySelectorAll('.t1,.t2')) x.style.fontSize = (parseFloat(getComputedStyle(x).fontSize) - 4) + 'px';
          n = 0; while (n++ < 12 && wide('.line')) { const x = r.querySelector('.line'); x.style.fontSize = (parseFloat(getComputedStyle(x).fontSize) - 1) + 'px'; }
          if (wide('h1 span,.line,.chips')) throw new Error('does not fit: ' + r.innerText.slice(0, 40)); }""")
        # JPEG, not PNG: about 100 KB instead of 700 KB, which WhatsApp shows reliably
        out = OUT / f"{p['slug']}.jpg"
        pg.screenshot(path=str(out), type='jpeg', quality=86)
        print(out.relative_to(WEB))
    # the empty card the upload tools write a page's own name on (src/lib/builder/cover.js)
    pg.set_content(PAGE.format(fontcss=FONTCSS, bg=BG, t1='', t2='', line='', s1=9, s2=9, chips=''))
    pg.add_style_tag(content='.r{display:none}')
    pg.evaluate('document.fonts.ready')
    pg.screenshot(path=str(OUT / 'base.jpg'), type='jpeg', quality=90)
    br.close()
