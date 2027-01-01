"""Readex Pro for the editable PowerPoint (src/lib/deckPptx.js): Regular and Bold cut out of the variable
public/fonts/ReadexPro.ttf, each wrapped as an uncompressed EOT, the format PowerPoint embeds (.fntdata).
Run from apps/web:  pip install fonttools && python3 tools/make-pptx-fonts.py"""
import io
import struct
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FAM = 'Readex Pro'
for w, style in ((400, 'Regular'), (700, 'Bold')):
    f = TTFont('public/fonts/ReadexPro.ttf')
    f = instantiateVariableFont(f, {a.axisTag: (w if a.axisTag == 'wght' else a.defaultValue) for a in f['fvar'].axes})
    n, full = f['name'], FAM if w == 400 else f'{FAM} Bold'
    for i in (16, 17, 21, 22, 25):
        n.removeNames(nameID=i)
    for i, t in ((1, FAM), (2, style), (4, full), (6, f'ReadexPro-{style}')):
        n.removeNames(nameID=i)
        n.setName(t, i, 3, 1, 0x409)
    o = f['OS/2']
    o.usWeightClass, o.fsType = w, 0
    o.fsSelection = (o.fsSelection & ~0x61) | (0x20 if w == 700 else 0x40)
    f['head'].macStyle = 1 if w == 700 else 0
    b = io.BytesIO()
    f.save(b)
    ttf = b.getvalue()
    p = o.panose
    pan = bytes(getattr(p, k) for k in ('bFamilyType', 'bSerifStyle', 'bWeight', 'bProportion', 'bContrast', 'bStrokeVariation', 'bArmStyle', 'bLetterForm', 'bMidline', 'bXHeight'))
    s = lambda t: struct.pack('<H', len(t.encode('utf-16-le'))) + t.encode('utf-16-le') + b'\0\0'
    ver = n.getDebugName(5) or ''
    head = struct.pack('<III', len(ttf), 0x00020001, 0) + pan + struct.pack('<BBIHH', 1, 0, w, 0, 0x504C)
    head += struct.pack('<6I', o.ulUnicodeRange1, o.ulUnicodeRange2, o.ulUnicodeRange3, o.ulUnicodeRange4, o.ulCodePageRange1, o.ulCodePageRange2)
    head += struct.pack('<I', TTFont(io.BytesIO(ttf))['head'].checkSumAdjustment) + b'\0' * 16 + b'\0\0' + s(FAM) + s(style) + s(ver) + s(full) + struct.pack('<H', 0)
    out = f'public/fonts/ReadexPro-{w}.eot'
    open(out, 'wb').write(struct.pack('<I', len(head) + 4 + len(ttf)) + head + ttf)
    print(out, len(ttf))
