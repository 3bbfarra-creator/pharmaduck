"""PharmaDuck — the scenes' human figure from Abdulrahman's own picture (2026-12-11).

From his picture (646x1309) this makes:
  body-base.png   the figure, marks cleaned off, every organ taken out (open chest left empty, head with hair)
  body-heart.png  his own heart and vessels, as in his picture
  body-brain.png  his own brain, as in his picture
  body-liver.png, body-kidney.png   drawn in the same pixel style and placed on his figure
  preview.png     the opening shot for those four
Run:  python3 -I use_ref.py REF.png OUT_DIR
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BG = np.array((28, 18, 17), float)


def load(p):
    return np.array(Image.open(p).convert('RGB')).astype(float)


def harmonic_fill(a, mask, iters=1500):
    """fill masked pixels smoothly from their surroundings (Laplace)"""
    ys, xs = np.nonzero(mask)
    if not len(ys):
        return a
    y0, y1, x0, x1 = max(0, ys.min() - 2), ys.max() + 3, max(0, xs.min() - 2), xs.max() + 3
    sub, m = a[y0:y1, x0:x1].copy(), mask[y0:y1, x0:x1]
    # start from a coarse guess: mean of the border
    sub[m] = sub[~m].mean(0)
    # coarse-to-fine: a few passes at lower resolution speed this up
    for scale in (8, 4, 2, 1):
        h, w = m.shape
        if scale > 1:
            hs, ws = max(2, h // scale), max(2, w // scale)
            small = np.array(Image.fromarray(np.clip(sub, 0, 255).astype(np.uint8)).resize((ws, hs), Image.BILINEAR)).astype(float)
            sm = np.array(Image.fromarray((m * 255).astype(np.uint8)).resize((ws, hs), Image.NEAREST)) > 0
            known = small.copy()
            for _ in range(300):
                p = np.pad(small, ((1, 1), (1, 1), (0, 0)), mode='edge')
                avg = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4
                small = np.where(sm[..., None], avg, known)
            up = np.array(Image.fromarray(np.clip(small, 0, 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)).astype(float)
            sub[m] = up[m]
        else:
            known = sub.copy()
            for _ in range(iters // 4):
                p = np.pad(sub, ((1, 1), (1, 1), (0, 0)), mode='edge')
                avg = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4
                sub = np.where(m[..., None], avg, known)
    a = a.copy()
    a[y0:y1, x0:x1][m] = sub[m]
    return a


def poly_mask(shape, pts):
    im = Image.new('L', (shape[1], shape[0]), 0)
    ImageDraw.Draw(im).polygon(pts, fill=255)
    return np.array(im) > 0


def ell_mask(shape, cx, cy, rx, ry):
    im = Image.new('L', (shape[1], shape[0]), 0)
    ImageDraw.Draw(im).ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    return np.array(im) > 0


def dilate(m, r=1):
    for _ in range(r):
        p = np.pad(m, 1)
        m = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    return m


def texture(a, mask, amount=6, seed=3, block=4):
    """a little blocky grain like the rest of the picture"""
    rng = np.random.default_rng(seed)
    h, w = mask.shape
    n = rng.normal(0, amount, (h // block + 1, w // block + 1))
    n = np.kron(n, np.ones((block, block)))[:h, :w]
    a = a.copy()
    a[mask] += n[mask][:, None]
    return a


def clean_marks(a):
    H, W = a.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    line = (np.abs(xx - (0.1117 * yy + 131.2)) <= 7) & (yy <= 1018)
    a = harmonic_fill(a, line, 800)
    for cx, cy in ((150, 718), (505, 718), (150, 935), (505, 935)):        # the four check marks: fill each column top to bottom
        x0, x1, y0, y1 = cx - 27, cx + 27, cy - 16, cy + 32
        top, bot = a[y0 - 1, x0:x1].copy(), a[y1, x0:x1].copy()
        for y in range(y0, y1):
            k = (y - y0 + 1) / (y1 - y0 + 1)
            a[y, x0:x1] = top * (1 - k) + bot * k
    return a


def line_mask(shape, pts, w):
    im = Image.new('L', (shape[1], shape[0]), 0)
    ImageDraw.Draw(im).line(pts, fill=255, width=w, joint='curve')
    for x, y in pts:
        ImageDraw.Draw(im).ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=255)
    return np.array(im) > 0


def flood_bg(a):
    """background = the dark colour, reached from the picture's edges"""
    near = np.abs(a - BG).sum(2) < 40
    m = np.zeros_like(near)
    m[0, :], m[-1, :], m[:, 0], m[:, -1] = near[0, :], near[-1, :], near[:, 0], near[:, -1]
    while True:
        n = dilate(m, 4) & near
        if (n == m).all():
            return m
        m = n


# the open chest, traced from his picture: (y, left x, right x) of the dark inside
CAV_ROWS = [(372, 262, 412), (385, 246, 418), (400, 233, 422), (430, 225, 424), (460, 223, 425), (520, 222, 426), (600, 222, 426),
            (630, 220, 430), (660, 214, 442), (700, 210, 448), (740, 212, 446), (780, 220, 438), (810, 236, 424), (830, 256, 404),
            (842, 288, 372), (846, 320, 340)]


def cavity_mask(shape):
    pts = [(l, y) for y, l, r in CAV_ROWS] + [(r, y) for y, l, r in CAV_ROWS[::-1]]
    return poly_mask(shape, pts)


def split_organs(a):
    H, W = a.shape[:2]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    bg = flood_bg(a)
    reddish = (r > g * 1.9) & (r > 45)
    skin = (r > 140) & (g > 80) & (r < g * 1.9)
    cavity = cavity_mask(a.shape[:2])
    yy = np.arange(H)[:, None]

    # his heart and vessels inside the chest: the bright red parts, plus the aorta and iliac arteries traced by hand
    bright = cavity & reddish & ((lum >= 62) | (r > 120))
    heart_in = dilate(bright & (yy < 660), 3) & cavity
    heart_in |= line_mask(a.shape[:2], [(333, 600), (333, 752)], 36) & cavity
    heart_in |= line_mask(a.shape[:2], [(333, 748), (296, 800), (262, 856)], 42)
    heart_in |= line_mask(a.shape[:2], [(333, 748), (368, 800), (400, 856)], 42)
    heart_in &= ~bg

    neck = np.zeros_like(bg)
    neck[236:392, 280:405] = True
    neck_v = dilate(neck & ~skin & ~bg & ~cavity, 3) & ~bg & ~cavity
    clav = np.zeros_like(bg)
    clav[340:402, 220:450] = True
    clav_v = dilate(clav & reddish & ~bg & ~cavity & (lum > 50), 3) & ~bg & ~cavity

    # each leg, row by row, from its outer skin edge to its inner one: the vessels lie inside that span
    sil = np.zeros_like(bg)
    for y in range(790, H):
        spans = [(150, 500)] if y < 880 else [(150, 332), (332, 500)]
        for x0, x1 in spans:
            xs = np.flatnonzero(skin[y, x0:x1]) + x0
            if len(xs) > 3:
                sil[y, xs[0]:xs[-1] + 1] = True
    sil &= ~cavity
    bg = bg & ~sil
    leg_v = dilate(sil & ~skin, 4) & sil

    head = ell_mask(a.shape[:2], 336, 152, 108, 98) & ~bg
    face = poly_mask(a.shape[:2], [(404, 160), (480, 150), (480, 330), (330, 330), (346, 262), (394, 212)])
    pale = (r > 200) & (g > 165) & head
    brain = (head & ~face) | (pale & dilate(head & ~face, 12))

    vessels = (heart_in | neck_v | clav_v | leg_v) & ~brain
    return cavity, vessels, brain, face, bg


def cavity_texture(shape, seed=11):
    """dark red inside of the chest, a little darker at the edges, soft blotches, 4-pixel grain"""
    H, W = shape
    yy, xx = np.mgrid[0:H, 0:W]
    rng = np.random.default_rng(seed)
    blot = rng.normal(0, 1, (H // 24 + 2, W // 24 + 2))
    blot = np.array(Image.fromarray(((blot - blot.min()) / np.ptp(blot) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(float) / 255
    base = np.array((96, 22, 40), float)
    dark = np.array((62, 10, 24), float)
    k = np.clip(blot * 0.9 - 0.25, 0, 1)
    col = base * (1 - k[..., None]) + dark * k[..., None]
    return texture(col, np.ones(shape, bool), 5, seed)


def make_base(a, cavity, vessels, brain, face, bg):
    H, W = a.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    base = a.copy()
    # the chest: a fresh empty inside, with a darker rim and a lighter line just inside it, like his picture
    inside = cavity_texture((H, W))
    d = np.zeros((H, W)); k = cavity.copy()
    for _ in range(20):
        d[k] += 1
        k = k & np.roll(k, 1, 0) & np.roll(k, -1, 0) & np.roll(k, 1, 1) & np.roll(k, -1, 1)
    w = np.clip((d - 1) / 7, 0, 1)
    w = np.maximum(w, dilate(vessels, 3) & cavity)                    # where a vessel crossed the edge, cover it fully
    base[cavity] = (a[cavity] * (1 - w[cavity, None]) + inside[cavity] * w[cavity, None])
    # the rest of the vessels: fill from the skin around them
    rest = vessels & ~cavity
    base = harmonic_fill(base, rest, 1400)
    base = texture(base, rest, 3, 2)
    # head: the see-through skull becomes a plain head of skin, lit from the front top like the face
    cx, cy, rx, ry = 336, 158, 112, 104
    nx, ny = (xx - cx) / rx, (yy - cy) / ry
    nz = np.sqrt(np.clip(1 - nx ** 2 - ny ** 2, 0, 1))
    Lv = np.array((0.5, -0.45, 0.74)); Lv /= np.linalg.norm(Lv)
    lit = np.clip(nx * Lv[0] + ny * Lv[1] + nz * Lv[2], 0, 1) ** 0.8
    dark, light = np.array((120, 66, 50)), np.array((232, 166, 134))
    col = dark + (light - dark) * lit[..., None]
    base[brain] = col[brain]
    base = texture(base, brain, 5, 5)
    rim = brain & dilate(bg, 3)
    base[rim] = (66, 34, 26)
    soft = np.array(Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4))).astype(float)
    seam = dilate(brain, 3) & dilate(~brain, 3) & ~bg
    base[seam] = soft[seam]
    # the see-through eye socket: fill from the face around it
    socket = (ell_mask((H, W), 411, 187, 18, 21) | (face & dilate(brain, 4))) & ~bg & ~brain
    base = harmonic_fill(base, socket, 900)
    base = texture(base, socket, 3, 6)
    # ear and eye
    ear = ell_mask((H, W), 352, 222, 10, 17) & ~bg
    base[ear] = (204, 134, 104)
    base[ear & ~ell_mask((H, W), 351, 221, 8, 15)] = (112, 60, 44)
    base[ell_mask((H, W), 354, 225, 4.5, 9)] = (164, 96, 74)
    base[ell_mask((H, W), 418, 190, 3.5, 3)] = (40, 22, 18)
    base[(yy >= 178) & (yy <= 180) & (xx >= 408) & (xx <= 428)] = (110, 66, 48)
    soft = np.array(Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(float)
    ring = dilate(ear, 2) & ~bg
    base[ring] = soft[ring]
    return np.clip(base, 0, 255)


def layer_from(a, m):
    out = np.zeros(a.shape[:2] + (4,), np.uint8)
    out[..., :3] = np.clip(a, 0, 255).astype(np.uint8)
    out[..., 3] = (m * 255).astype(np.uint8)
    return Image.fromarray(out)


# ---------------------------------------------------------------- organs drawn in his style (on a 4-pixel grid)
B = 4


def grid_paint(size, shapes):
    """shapes: list of (mask_fn on the small grid, palette(hi, base, mid, lo, edge)). Drawn small, scaled up by 4, softened a touch."""
    w, h = size[0] // B + 1, size[1] // B + 1
    L = np.zeros((h, w, 4), np.uint8)
    for draw, pal in shapes:
        im = Image.new('L', (w, h), 0)
        draw(ImageDraw.Draw(im))
        m = np.array(im) > 0
        hi, base, mid, lo, edge = (np.array(Image.new('RGBA', (1, 1), c).getpixel((0, 0)), np.uint8) for c in pal)
        L[m] = base
        # roundness from the distance to the edge, light from the upper left, a few darker flecks
        d = np.zeros(m.shape); k = m.copy()
        for _ in range(12):
            if not k.any():
                break
            d[k] += 1
            k = k & np.roll(k, 1, 0) & np.roll(k, -1, 0) & np.roll(k, 1, 1) & np.roll(k, -1, 1)
        p = np.pad(d, 1, mode='edge')
        gx, gy = (p[1:-1, 2:] - p[1:-1, :-2]) / 2, (p[2:, 1:-1] - p[:-2, 1:-1]) / 2
        nrm = np.hypot(gx, gy) + 1e-6
        v = ((-gx / nrm) * -0.6 + (-gy / nrm) * -0.8) * np.exp(-(d - 1) / max(1.5, d.max() * 0.4))
        L[m & (v > 0.25)] = hi
        L[m & (v < -0.1)] = mid
        L[m & (v < -0.4)] = lo
        rng = np.random.default_rng(int(m.sum()))
        fleck = m & (d > 2) & (rng.random(m.shape) < 0.08)
        L[fleck] = mid
        rim = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1))
        L[rim] = edge
    img = Image.fromarray(L).resize((w * B, h * B), Image.NEAREST).crop((0, 0) + size)
    return img.filter(ImageFilter.GaussianBlur(0.7))


def S(pts):
    return [(x / B, y / B) for x, y in pts]


def SE(cx, cy, rx, ry):
    return ((cx - rx) / B, (cy - ry) / B, (cx + rx) / B, (cy + ry) / B)


def liver_layer(size):
    LIV = ('#c2643c', '#9a4026', '#82341c', '#602414', '#2a0a04')
    GB = ('#a8d86a', '#5f9e3a', '#4e8a2e', '#3a6a20', '#162a0a')
    # under the right side of the diaphragm (his left as we look), right lobe big, left lobe thin across the middle
    liver = [(216, 628), (250, 618), (296, 614), (338, 618), (372, 626), (398, 638), (402, 650), (380, 660), (352, 670), (322, 690),
             (296, 712), (268, 730), (240, 736), (222, 724), (214, 690)]
    return grid_paint(size, [
        (lambda d: d.polygon(S(liver), fill=255), LIV),
        (lambda d: d.line(S([(318, 618), (312, 650), (306, 694)]), fill=255, width=1), ('#5a2010',) * 5),
        (lambda d: d.ellipse(SE(276, 734, 11, 17), fill=255), GB),
    ])


def kidney_layer(size):
    KID = ('#d86872', '#a8303a', '#922834', '#6a1a24', '#2a0610')
    ADR = ('#fff090', '#e6b844', '#d4a434', '#a88020', '#503c08')
    URE = ('#fff0c0', '#e8c888', '#d8b070', '#b89050', '#5a4020')
    BLAD = ('#fff0d0', '#ecbc8a', '#dcaa78', '#b8804a', '#5a3818')
    AO = ('#ff7a80', '#d82c3e', '#b4202f', '#8a1424', '#3e0610')
    VC = ('#9c94f0', '#5e52b8', '#4c42a0', '#3a3080', '#140f38')
    # both kidneys high in the back of the belly, the right one (his left as we look) a little lower; the aorta just left of the
    # middle, the vena cava just right; ureters down to the bladder behind the pubic bone
    shapes = [
        (lambda d: d.line(S([(316, 664), (316, 820)]), fill=255, width=3), VC),
        (lambda d: d.line(S([(342, 660), (342, 812)]), fill=255, width=3), AO),
        (lambda d: d.line(S([(342, 728), (380, 728)]), fill=255, width=2), AO),
        (lambda d: d.line(S([(342, 738), (282, 744)]), fill=255, width=2), AO),
        (lambda d: d.line(S([(278, 766), (292, 810), (312, 848), (320, 864)]), fill=255, width=1), URE),
        (lambda d: d.line(S([(386, 750), (372, 800), (352, 844), (342, 864)]), fill=255, width=1), URE),
        (lambda d: d.ellipse(SE(262, 750, 22, 40), fill=255), KID),
        (lambda d: d.ellipse(SE(400, 734, 22, 40), fill=255), KID),
        (lambda d: d.polygon(S([(250, 716), (282, 714), (268, 694)]), fill=255), ADR),
        (lambda d: d.polygon(S([(384, 700), (416, 698), (398, 676)]), fill=255), ADR),
        (lambda d: d.ellipse(SE(331, 870, 24, 17), fill=255), BLAD),
    ]
    img = grid_paint(size, shapes)
    # the notch on the inner side of each kidney
    arr = np.array(img)
    for cx, cy in ((284, 754), (378, 734)):
        m = ell_mask(arr.shape[:2], cx, cy, 8, 10)
        arr[m] = 0
    return Image.fromarray(arr)


def preview(base, layers, out, W=576, H=396):
    """the opening shot at 3x the scene canvas: the figure fills the height"""
    frames = []
    ORG = {}
    k = H / base.height
    fw = round(base.width * k)
    ox = (W - fw) // 2
    for name, (lay, (px, py)) in layers.items():
        im = Image.new('RGBA', (W, H), (28, 18, 17, 255))
        fig = base.copy()
        if lay is not None:
            fig.alpha_composite(lay)
        im.alpha_composite(fig.resize((fw, H), Image.LANCZOS), (ox, 0))
        x, y = ox + px * k, py * k
        ORG[name] = (round(x / 3, 1), round(y / 3, 1))
        d = ImageDraw.Draw(im)
        bw, bh = 34 * 3, 25 * 3
        x0, y0, x1, y1 = round(x - bw / 2), round(y - bh / 2), round(x + bw / 2), round(y + bh / 2)
        for ax, ay, sx, sy in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)):
            d.line([(ax, ay), (ax + 12 * sx, ay)], fill='white', width=3)
            d.line([(ax, ay), (ax, ay + 12 * sy)], fill='white', width=3)
        frames.append(im)
    gap = 12
    sheet = Image.new('RGBA', (W * 2 + gap, H * 2 + gap), (255, 255, 255, 255))
    for i, f in enumerate(frames):
        sheet.paste(f, ((i % 2) * (W + gap), (i // 2) * (H + gap)))
    sheet.save(out / 'preview.png')
    return ORG


def main(ref, out):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    a = clean_marks(load(ref))
    cavity, vessels, brain, face, bg = split_organs(a)
    base = make_base(a, cavity, vessels, brain, face, bg)
    full = np.ones(a.shape[:2], bool)
    alpha_body = ~bg
    base_img = layer_from(base, alpha_body)
    base_img.save(out / 'body-base.png')
    yy = np.arange(a.shape[0])[:, None]
    heart_m = vessels & ~((yy < 268) & ~cavity)                        # his own vessels, cut where the hair starts
    heart = layer_from(a, heart_m)
    Hh, Ww = a.shape[:2]
    yy2, xx2 = np.mgrid[0:Hh, 0:Ww]
    head_all = (ell_mask(a.shape[:2], 336, 152, 112, 102) | poly_mask(a.shape[:2], [(380, 150), (480, 150), (480, 300), (380, 300)])) & ~bg & (yy2 < 292)
    soft = np.array(Image.fromarray((head_all * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))) / 255.0
    brain_l = layer_from(a, np.ones(a.shape[:2], bool))
    al = np.array(brain_l); al[..., 3] = (np.where(head_all, np.maximum(soft, (yy2 < 270)), 0) * 255).astype(np.uint8)
    brain_l = Image.fromarray(al)
    size = (a.shape[1], a.shape[0])
    liver = liver_layer(size)
    kidney = kidney_layer(size)
    for n, im in (('heart', heart), ('brain', brain_l), ('liver', liver), ('kidney', kidney)):
        im.save(out / f'body-{n}.png')
    org = preview(base_img, {'heart': (heart, (332, 540)), 'liver': (liver, (300, 668)), 'kidney': (kidney, (331, 750)), 'brain': (brain_l, (336, 140))}, out)
    print('ORG (scene units)', org)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
