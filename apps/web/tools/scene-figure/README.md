# Human figure for new scenes (owner's pick, 2026-12-11)

The owner's own picture is the human body for every **new** scene that opens with `dive: 'body:<organ>'`.
The 56 existing scenes keep `scenes/body.png`; do not switch them unless the owner asks.

- `source.png` — the owner's picture as he sent it (has a white line and four tick marks).
- `make_figure.py` — cleans the marks, empties the organs out of the body and writes the layers:
  `python3 -I make_figure.py source.png out/`
- `layers/body-base.png` — the whole body, cleaned, with no organs inside.
- `layers/body-<organ>.png` — one transparent layer per organ group, same size as the base:
  `heart` (his heart and great vessels), `brain` (his head as drawn), `liver` (liver + gallbladder),
  `kidney` (kidneys, adrenals, aorta, IVC, ureters, bladder).
- `preview.png`, `closeups.png` — how the opening shot looks with each layer.

Organ spots in scene units (192×132, figure filling the height): heart 96.8,54.5 · liver 93.6,67.4 · kidney 96.7,75.6 · brain 97.2,14.1.

Known gap: in the brain close-up the chin and jaw look smeared; tidy that before the first brain scene uses it.
