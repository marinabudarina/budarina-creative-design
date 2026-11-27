# Budarina — Creative Design

Static portfolio site (prebuilt React bundle, no build step). Deployed on Vercel.

## Structure
- `index.html` — entry point
- `assets/index-BmQwwKbm.js` — app bundle (hero, working history, many faces, footer)
- `assets/index-CiGaQsI8.css` — base styles
- `assets/theme.css` — Budarina theme (blue `#163BD2` / yellow `#F9E601`), hero layout, Many Faces section
- `assets/scrub.js` — cursor-driven frame scrub for the masks (left edge = first frame, right edge = last)
- `frames/` — background-removed mask frames: `m*` hero, `a*` footer, `b*` Many Faces
- `fonts/` — Anton, Manrope

## Fonts
F37 Blanka (licensed) is not included. Drop `f37-blanka-bold.otf` into `fonts/` to enable it; until then the site falls back to Manrope. The `Brush` display font (`fonts/brush.ttf`) is optional.

## Local preview
`npx serve .` (or any static server) from the repo root.
