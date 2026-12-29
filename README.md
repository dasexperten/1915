# 1915
Browser action game set in Constantinople on the evening of 24 April 1915.

Play: https://claude.ai/artifact/3yFsFxPLBxCnrvkDSSrRdQ (private link)

- `build/` is exactly what is served
- `blender/` buildings, download and packing scripts. Characters: `pack.py`, `pad.py`, `../test/squeeze.mjs`, `tojs.py`, in that order
- `art/` drawings and prompts; `art/scenes/` story pictures, rooms, shop windows, posters
- `test/` browser checks: `npm install`, then `node bot.mjs`, `doors.mjs`, `cards.mjs`, `phone.mjs`, `combat.mjs`, `shots.mjs`

Original 3D characters and motion clips are in the releases `originals-1` and `originals-2`; unpack into `src-assets/`. Skies, surfaces and props are fetched again with `blender/fetch.py`; five surfaces use the 2K versions.
The scripts use fixed paths under `C:/Users/user/red-sunday-1915`.

Surfaces, skies and props: Poly Haven (CC0). Figures and motion: Meshy through Higgsfield, from our own drawings. Faces are invented, apart from the company characters Julian, Jurgen and Alfred.
