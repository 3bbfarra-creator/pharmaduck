# Human figure for new scenes (owner's pick, 2026-12-11)

The owner's own picture is the human body for every **new** scene that opens with `dive: 'body:<organ>'`.
The 56 existing scenes keep `scenes/body.png`; do not switch them unless the owner asks.

- `source.png` — the owner's picture as he sent it (has a white line and four tick marks).
- `make_figure.py` — cleans the marks, empties the organs out of the body and writes the layers:
  `python3 -I make_figure.py source.png out/`
- `layers/body-base.png` — the whole body, cleaned, with no organs inside.
- `layers/body-<organ>.png` — one transparent layer per organ group, same size as the base:
  `heart` (his heart and great vessels), `brain` (his head as drawn), `liver` (liver + gallbladder),
  `kidney` (kidneys, adrenals, aorta, IVC, ureters, bladder),
  `lung` (both lungs, trachea, bronchi), `gut` (stomach, duodenum, small bowel, colon, rectum),
  `nerve` (the brain layer again, plus cord, roots, cauda equina, arm and sciatic nerves),
  `bone` (skull vault, jaw, clavicles, ribs, sternum, spine, pelvis, limb bones).
  The first four come out of `make_figure.py`; the last four out of `extra_organs.py`, which draws
  them in the same pixel style (`grid_paint`) against the same landmarks. Run it after make_figure:
  `python3 -I extra_organs.py`
- `preview.png`, `closeups.png` — how the opening shot looks with each layer.

Organ spots in scene units (192×132, figure filling the height): heart 96.8,54.5 · liver 93.6,67.4 · kidney 96.7,75.6 · brain 97.2,14.1 · lung 96.7,51.4 · nerve 96.7,60.5 · gut 96.7,78.6 · bone 96.7,86.5. They live in `FIG_ORG` in `scenes.js`.

Anything thinner than about three grid cells comes out of `grid_paint` as a dark wire, because every
pixel without a neighbour on all four sides takes the palette's edge colour. `extra_organs.py` draws
nerves, ribs, bowel and the like with its `tube()` helper instead: a dark outline with a lighter core.

About the chin and jaw: this was noted here as smeared and to be tidied before the first brain scene.
Checked on 2026-12-11 — the softness is in the owner's own picture, not something make_figure.py did,
and the brain close-up frames the brain alone, so the jaw never enters the shot (`methanol`). Left as
it is. Worth another look only if a scene ever opens on the face or the neck.
