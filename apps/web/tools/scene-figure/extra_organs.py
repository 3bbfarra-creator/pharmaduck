"""PharmaDuck — four more organ layers for the scene figure (2026-12-11).

lung, gut, nerve and bone, drawn in make_figure.py's own pixel style (grid_paint) and in
their real anatomical places, measured against the landmarks make_figure.py already uses:
midline x=331, heart (332,540), liver y 614-736, kidneys (262,750) and (400,734),
bladder (331,870), cavity y 372-846. Image-left is the body's right, as in the liver.

grid_paint paints every pixel that has no neighbour on all four sides with the palette's
edge colour, so a stroke thinner than about 3 grid cells comes out as a dark wire. Tube()
below draws such a structure the way a tube really reads: a dark outline with a lighter
body inside it.

Run:  python3 -I extra_organs.py      (writes layers/body-{lung,gut,nerve,bone}.png)
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from PIL import Image
from make_figure import grid_paint, S, SE

HERE = Path(__file__).parent
SIZE = (646, 1309)
MID = 331
mir = lambda pts: [(2 * MID - x, y) for x, y in pts]          # the body's other side
flat = lambda c: (c,) * 5                                      # one colour, no shading


def tube(pts, w, dark, body, arc=None):
    """A thin structure that still reads as round: dark outline, lighter core."""
    def line(width, fill):
        if arc:
            return lambda d: d.arc(arc, *pts, fill=255, width=width)
        return lambda d: d.line(S(pts), fill=255, width=width)
    out = [(line(w, 255), flat(dark))]
    if w > 1:
        out.append((line(max(1, w - 2), 255), flat(body)))
    return out


def lung_layer(size):
    LUN = ('#f4aab2', '#d4707e', '#bc5a6a', '#92404e', '#3c121a')
    # both lungs in the chest, the left one (his right as we look) notched where the heart sits
    right = [(288, 396), (262, 408), (244, 438), (234, 482), (230, 540), (238, 592), (252, 620), (282, 628), (302, 612),
             (308, 556), (306, 486), (298, 430)]
    left = [(374, 396), (400, 408), (418, 438), (428, 482), (426, 540), (418, 592), (404, 620), (376, 628), (360, 600),
            (372, 562), (356, 524), (368, 476), (364, 430)]
    return grid_paint(size, [
        *tube([(331, 302), (331, 452)], 3, '#6e6288', '#c0b2d8'),
        *tube([(331, 450), (302, 482), (286, 502)], 2, '#6e6288', '#c0b2d8'),
        *tube([(331, 450), (360, 480), (376, 500)], 2, '#6e6288', '#c0b2d8'),
        (lambda d: d.polygon(S(right), fill=255), LUN),
        (lambda d: d.polygon(S(left), fill=255), LUN),
        (lambda d: d.line(S([(302, 456), (270, 496), (242, 516)]), fill=255, width=1), flat('#9c4654')),
        (lambda d: d.line(S([(304, 540), (274, 572), (250, 586)]), fill=255, width=1), flat('#9c4654')),
        (lambda d: d.line(S([(364, 460), (396, 500), (420, 522)]), fill=255, width=1), flat('#9c4654')),
    ])


def gut_layer(size):
    STO = ('#f2b8a4', '#d07c64', '#ba6852', '#904838', '#38120a')
    SI = ('#f8cdb2', '#dca07c', '#c68864', '#9c6244', '#3a2010')
    colon = [(252, 814), (249, 760), (253, 706), (266, 688), (310, 700), (358, 702), (398, 690), (413, 674),
             (417, 724), (415, 790), (392, 826), (352, 844), (331, 852)]
    stomach = [(346, 624), (380, 616), (406, 632), (414, 658), (402, 682), (372, 692), (348, 682), (338, 658)]
    # the small bowel is one coiled mass, not loose beads: the loops are drawn together so they shade as one organ
    loops = [(300, 724, 30, 19), (350, 736, 28, 18), (288, 772, 29, 19), (344, 784, 28, 18), (316, 812, 27, 17), (318, 752, 30, 18)]

    def bowel(d):
        for lp in loops:
            d.ellipse(SE(*lp), fill=255)

    return grid_paint(size, [
        *tube([(334, 590), (344, 612), (348, 626)], 2, '#8e4838', '#d08468'),
        (lambda d: d.polygon(S(stomach), fill=255), STO),
        (bowel, SI),
        *[(lambda d, p=p: d.line(S(p), fill=255, width=1), flat('#a06c4c'))
          for p in ([(284, 722), (316, 730)], [(336, 776), (364, 786)], [(300, 808), (330, 816)])],
        *tube([(348, 678), (340, 702), (318, 714), (302, 704)], 4, '#8e5a3c', '#d9a07a'),
        *tube(colon, 5, '#8a5236', '#d79468'),
        (lambda d: d.ellipse(SE(252, 822, 17, 15), fill=255), ('#f6c2a2', '#d4906a', '#be7a56', '#94563a', '#361a0c')),
        *tube([(252, 836), (247, 856)], 2, '#8a5236', '#d79468'),
        *tube([(331, 850), (331, 886)], 4, '#8a5236', '#d79468'),
    ])


def nerve_layer(size):
    CORD = ('#fdf0d8', '#e0caa4', '#c8b088', '#98805a', '#3a2e16')
    draw = grid_paint(size, [
        *tube([(331, 262), (331, 802)], 4, '#6e5a30', '#e8d4a8'),
        *[(lambda d, y=y: (d.line(S([(322, y), (292, y + 12)]), fill=255, width=2),
                           d.line(S([(340, y), (370, y + 12)]), fill=255, width=2)), flat('#8a7238'))
          for y in range(404, 792, 38)],
        *[(lambda d, y=y: (d.line(S([(322, y), (292, y + 12)]), fill=255, width=1),
                           d.line(S([(340, y), (370, y + 12)]), fill=255, width=1)), flat('#efdca4'))
          for y in range(404, 792, 38)],
        *[s for p in ([(331, 794), (308, 846)], [(331, 794), (321, 850)], [(331, 794), (341, 850)], [(331, 794), (354, 846)])
          for s in tube(p, 2, '#8a7238', '#efdca4')],
        *[s for p in ([(320, 394), (272, 430), (200, 520), (152, 592), (116, 650), (96, 714), (86, 782), (82, 866), (84, 944)],
                      [(300, 858), (274, 920), (254, 982), (242, 1062), (237, 1134), (233, 1202)])
          for q in (p, mir(p)) for s in tube(q, 3, '#8a7238', '#efdca4')],
    ])
    # the brain itself is the owner's own picture, the same one the brain scenes use
    brain = Image.open(HERE / 'layers' / 'body-brain.png').convert('RGBA')
    return Image.alpha_composite(draw.convert('RGBA'), brain)


def bone_layer(size):
    BON = ('#fffaec', '#e8e0c8', '#d2caae', '#a29a82', '#4a4432')
    DK, LT, MR = '#7a7156', '#ece4cc', '#c87868'
    wing = [(238, 850), (268, 838), (294, 842), (308, 860), (306, 878), (288, 886), (262, 882), (242, 870)]
    ramus = [(288, 886), (302, 900), (331, 907)]
    hum, fore, hand = [(256, 424), (196, 516), (152, 596)], [(152, 596), (112, 684), (92, 790)], [(92, 790), (84, 880), (82, 952)]
    fem, tib = [(294, 890), (266, 992), (252, 1062)], [(252, 1062), (242, 1140), (236, 1206)]
    ribs = [(64, 408), (78, 432), (86, 458), (92, 484), (94, 512), (92, 540), (86, 566), (74, 590)]
    return grid_paint(size, [
        # the vault of the skull as an outline, so his face still shows through it
        (lambda d: d.ellipse(SE(320, 150, 86, 94), fill=None, outline=255, width=3), flat(DK)),
        (lambda d: d.ellipse(SE(320, 150, 86, 94), fill=None, outline=255, width=1), flat(LT)),
        *tube([(348, 228), (374, 258), (402, 276), (428, 282)], 3, DK, LT),
        *[s for p in ([(300, 392), (250, 400)],) for q in (p, mir(p)) for s in tube(q, 3, DK, LT)],
        *[s for r in ribs for s in tube((0, 180), 2, DK, LT, arc=SE(MID, r[1], r[0], 30))],
        *tube([(331, 430), (331, 584)], 4, DK, LT),
        *tube([(331, 248), (331, 848)], 6, DK, LT),
        *[(lambda d, y=y: d.line(S([(312, y), (350, y)]), fill=255, width=1), flat(DK)) for y in range(270, 846, 30)],
        *tube([(331, 836), (331, 892)], 5, DK, LT),
        (lambda d: d.polygon(S(wing), fill=255), BON),
        (lambda d: d.polygon(S(mir(wing)), fill=255), BON),
        *[s for q in (ramus, mir(ramus)) for s in tube(q, 4, DK, LT)],
        *[(lambda d, c=c: d.ellipse(SE(c, 888, 13, 12), fill=255), BON) for c in (294, 2 * MID - 294)],
        *[s for p in (hum, fore, hand, fem, tib) for q in (p, mir(p)) for s in tube(q, 6, DK, LT)],
        # the marrow of the long bones, where lead settles in place of calcium
        *[(lambda d, q=q: d.line(S(q), fill=255, width=1), flat(MR)) for p in (hum, fem) for q in (p[1:], mir(p)[1:])],
    ])


def main():
    out = HERE / 'layers'
    for name, fn in (('lung', lung_layer), ('gut', gut_layer), ('nerve', nerve_layer), ('bone', bone_layer)):
        fn(SIZE).save(out / f'body-{name}.png')
        print('wrote', f'body-{name}.png')


main()
