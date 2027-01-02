# 1915
Browser action game set in Constantinople on the evening of 24 April 1915.

**Play:** https://game-1915.dasexperten.workers.dev or https://dasexperten.github.io/1915/ (desktop, with sound; about 90 MB)

You are Levon, a typesetter from Pera. Save the parish registers, warn the families you can, and reach the boat on the Golden Horn. Spoken in Armenian and Turkish with English subtitles. Contains gun violence and the ethnic abuse of the time, shouted by the police.

- `build/` is exactly what is served
- `blender/` buildings, download and packing scripts. Characters: `pack.py`, `pad.py`, `../test/squeeze.mjs`, `tojs.py`, in that order
- `art/` drawings and prompts; `art/scenes/` story pictures, rooms, shop windows, posters
- `test/` browser checks: `npm install`, then for example `node story.mjs`. See below

## Code in `build/`

| File | What it holds |
|---|---|
| `game.js` | rules, story, player, enemies, townspeople and what each of them does, sound, final picture |
| `motion.js` | all body movement on top of the recorded clips: feet on the ground, aiming, reloading, each person's own walk |
| `city.js` | streets, houses, shops, churchyard, square, stairs, quay, water |
| `life.js` | everything that moves by itself: tram, steamer, boats, birds, cats, smoke, washing, hanging signs, crane |
| `cover.js` | where a policeman can hide, shoot from, and how he gets there |
| `side-model.js`, `rooms-model.js`, `rooms.js` | the side streets and the rooms behind the doors, made in Blender by `blender/side.py` and `blender/rooms.py`, packed by `blender/slim.py` |
| `lines.js` | everything people say, as subtitles; sound in `voice.js` (story) and `talk.js` (street, police) |
| `mat.js` | surfaces: grime, wet stones, lit rooms and curtains with people behind them, wind |
| `people.js` | faces that blink and speak, woven cloth, skirts, coats and head cloths that trail behind the body |

Never raise a number that may be negative to a power in a surface formula: one broken pixel spreads through the glow and turns the whole picture black.

## Checks in `test/`

- Story and play: `story`, `doors`, `talk`, `bark`, `cards`, `combat`, `phone`, `camera`, `sound`, `bot` (plays the whole game by itself)
- `./bots.sh 14` plays the whole game 14 times and counts deaths. Run it before and after any change to the enemies; one play proves nothing
- `posts` fires a shot beside everybody who has a task or a seat: they must run, and be back after a restart. `taken` checks the arrest and "Try again". `doubles` checks that nobody stands in the city twice
- `knife` checks the hidden weapon and the blade, `net` lists what is downloaded before the menu
- `look` photographs the way through the city, `body` photographs Levon close up (his build is `BUILD` in `people.js`)
- `trap` looks for places in the streets from which one cannot walk away (must be 0).
- `spot` counts people whose legs run while the body stays where it is (must be 0). `walk` measures the step, `bodies` checks that the fallen lie on the stones, `blades` runs the prologue, the parry, the block and the map
- `side` walks every side street, `rooms` goes through every kind of door and out again
- `minds` shows how the police behave and what bullets do to passers-by, `shouts` counts what they shout in a real minute of fighting, `music-check` follows the soundtrack. `VIEW=480x270` makes any check quicker on a slow graphics card
- `perf` times a frame in five places, `cost` shows what the time is spent on. Run them alone, with no other check
- `node film.mjs <folder> <scene> ...` films a movement as a strip of pictures; the scenes are in `film-scenes.mjs`. `node shot2.mjs <folder> '[["name",x,z,yaw,pitch]]'` takes single views
- `BUILD=<folder>` tests another copy of the game, `LIMIT=<seconds>` stops a check that hangs

Living faces: `art/draw_faces.py` draws the large portraits, `test/heads.mjs` finds the face on each 3D head (needs MediaPipe's `face_landmarker.task` in `test/`), `blender/facefit.py` fits one to the other. Fronts for the background houses: `test/facades.mjs`. Voices: ElevenLabs, Armenian with a Turkish accent (the police in Turkish), in `art/voice/`; the script with the voice of each person is `art/voice/LINES.md`, packed by `blender/voices.py`. The first English takes are in `art/voice-en/`.

The large portraits are in the release `portraits-1`; unpack into `art/`. Original 3D characters and motion clips are in the releases `originals-1` and `originals-2`; unpack into `src-assets/`. Skies, surfaces and props are fetched again with `blender/fetch.py`; five surfaces use the 2K versions.
The scripts use fixed paths under `C:/Users/user/red-sunday-1915`.

Sounds: recordings from ElevenLabs sound effects (originals in the release `sounds-1`); `art/sfx.py` trims and packs them into `build/sfx.js`. Music: six tracks the Owner picked from the Drive folder SOUNDTRACKS, packed by `art/music.py` into `build/m_*.js`; where each one plays is in `song()` in `game.js`, checked by `test/music-check.mjs`. `test/serve.mjs` plays the game on this PC, `test/music.mjs` is the page for choosing the soundtrack.

Surfaces, skies and props: Poly Haven (CC0). Figures and motion: Meshy through Higgsfield, from our own drawings. Faces are invented, apart from the company characters Julian, Jurgen and Alfred.

## Cloudflare

`wrangler.jsonc` serves `build/` as it is. After a push to `main`: `npx wrangler deploy` from a clean tree. GitHub Pages updates itself.

## Side streets and rooms

Four quarters (A school lane, B covered market, C bath house street, D back steps) are rectangles in `LANES` in `city.js`; the police find their way with the `NAV` graph in `game.js`. Doors are collected in `W.ways`; rooms stand at x 600 and beyond, one per kind.

## Godot version

`godot/` is the whole game in the Godot 4.8 engine, for Windows and Mac. Nothing is drawn or written twice: `node godot/export_from_game.mjs` takes the city, the 40 people with their movements, sounds, voices, words and rules out of the browser game into `godot/assets/` (not in git), so a change in `build/` reaches both. The screens are measured copies of `build/index.html`: do not restyle them.

| File | What it holds |
|---|---|
| `main.gd` | rules, story, player, camera, weapons, gamepad, picture quality that suits the computer |
| `town.gd` | the ground plan: where one can walk, paths, walls, places to hide |
| `city.gd`, `fx.gd`, `birds.gd` | the picture of the city, light, water, tram, smoke, blood drops, pigeons |
| `man.gd`, `body.gd` | a person; how bodies move on top of the recorded clips (port of `motion.js`) |
| `foe.gd`, `civ.gd` | police; townspeople |
| `hud.gd`, `sound.gd` | everything on the glass; everything heard |
| `*.gdshader`, `haze.gdshaderinc` | surfaces, faces, sky, water, the shared haze (same formulas as `mat.js`) |

`bash godot/build.sh` makes `dist/win/1915.exe` and `dist/mac/1915-mac.zip` (signed only for running, not by Apple). Checks: `chk.sh` every script for mistakes; `play.sh hands watch` presses every key and gamepad button a player uses, goes into every shop; `play.sh bot` plays to the end; `watch` looks in every frame for people, doors, walls and the tram going through each other; `shots.sh check1.json` and `check2.json` take pictures. Finished files are in the release `godot-1`; the page `/1915/godot/` links to them. `godot-trial-1` is the first small trial.

The prologue is read by the ElevenLabs voice Hamurabi (eleven_v4, 376 credits); the recording is `art/voice_prologue.mp3`, the timing of the paragraphs is `PROT` in `game.js`, the check is `test/pro.mjs`.

## History

Holy Trinity (Surp Yerrortutyun), consecrated 18 June 1838, stands by the Fish Market; Cité de Péra was built in 1876 on the site of the Naum Theatre; Getronagan opened on 1 September 1886; the arrests of 24 April 1915 began at 8 p.m., 235 to 270 people, by way of the central prison and the steamer to Haydarpaşa. Sources: Wikipedia (Surp Yerrortutyun Armenian Church, Çiçek Pasajı, Getronagan Armenian High School, Deportation of Armenian intellectuals on 24 April 1915). Levon, the families and the shopkeepers are invented, and the street plan is condensed: E quarter lies behind the church, Getronagan stands closer to the quay than it did. Captions are in `PLACES` in `city.js`, Armenian subtitles in `hy.js`.

## Money

No new characters, movements or voices for credits without a price and the Owner's yes. Variety comes from the 40 existing people: `uDye` (upper clothes), `uDye2` (lower clothes), height.

## The quarter behind Holy Trinity, and more than one way

Two more groups of lanes lie behind the church (models: `blender/hay.py`): row houses with walkable flat roofs, a khan, a market lane, and a square with a chapel, a well and a plane tree. Both versions have them.

In the Windows and Mac version every task can be solved in at least five ways (`godot/ways.gd`). `L` lists them, `G` throws a pebble, `V` asks somebody for help or slips a note under a door, `E` climbs ladders, hides in the hay, pays, rides the tram. `godot/shots.sh check5.json` tries many of them one by one.

## The outer quarters, the tasks, the houses

`build/maha.js` is the plan of two more quarters (seven streets and seven cross lanes each, twelve squares); `blender/maha.py` their buildings. `test/plan.mjs` walks every street of the city and says which one is blocked. `blender/rooms.py` makes 23 rooms; every house door leads into one of them, some have stairs to an upper floor, and from the room under the roof one can climb out on to the flat roofs (Windows and Mac).

`godot/quests.gd`: twelve tasks besides the registers, five ways each; Yusuf's boat comes after ten. `play.sh quests` tries all sixty ways, `play.sh bot` plays the whole story, `play.sh bot noquests` only the old one.

## The crowd, the talk, the stalls

`art/crowd/` holds 40 sheets of 10 invented faces (Nano Banana 2.1). `test/heads.mjs` and `test/crowdfaces.mjs` find the points of every head and face, `python blender/facefit.py crowd` lays the 400 faces on the 37 heads (`build/tex/f/<head>_<n>.webp`, `build/crowd.json`). In the game no face comes twice before all of that head have been seen.

`build/tales.js`: 49 conversations and 28 exchanges between neighbours, from what Eugene Rogan tells of the city in 1914 and 1915; Turkish speakers speak Turkish. They have no recorded voice yet.

`blender/tezgah.py`: seven market stalls and a hand cart.

## Shop windows, long conversations, music of the prologue

- `blender/vitrin.py` makes six shop displays (pharmacy, pastry, books, tailor, coffee house, grocer) with the light of the lamps baked in; `slim.py` packs them into `build/vitrin-model.js`. `city.js` puts one behind every pane of glass (`W.vit`): real things close by, the picture `tex/shops.jpg` far away. `holes()` in `quarter.py` cuts the wall behind such a pane.
- `build/say/` holds the recorded lines of the long conversations; the browser fetches them when a conversation begins (`snd.need`), the Windows and Mac version carries them all.
- `build/pro_music.mp3` plays under the narrator (Esin Engin, Çalıkuşu, 1986; the owner of the project states that they have the rights). Without the file the prologue runs without music.

## Hand to hand, money, shops, clothes, the map

- `godot/melee.gd`: knife and sabre after Odyssey and Mirage: light and heavy blows, gold flash = turn it aside, red flash = step away, kick, second wind, finishing blows.
- `godot/goods.gd`: he begins with empty hands, his knife lies on a stool before the printing house. `E` searches a fallen policeman (coins, cartridges, weapon, tunic), favours («Լավություն») are paid with coins, the gunsmith, the pharmacy and the tailor sell; every thing is put into his hands or on him before he buys. `I` the bag, `T` a bandage. `Man.outfit()` puts the whole costume of another figure on his own bones.
- `godot/citymap.gd`: the map on `Tab`. Its picture is the game itself from above: `play.sh shots=tiles.json`, then `citymap.py`.
- Scans from Poly Haven (CC0): `python godot/fetch.py`, `python godot/hires.py <originals>`, `blender -b --python blender/ph_weapons.py`, `python godot/prune.py`, in this order.
- The browser game has the same: `build/melee.js`, `goods.js`, `favours.js`, `citymap.js`; `python godot/gd2js.py` carries moves, goods, favours and signs over into `build/moves.js`, `blender -b --python blender/arms.py` makes the gunsmith's room and the blades. Checks: `POOR=1 node test/hands.mjs` (every key, every favour), `POOR=1 node test/night.mjs` (the whole night from empty hands), `POOR=1 node test/duel.mjs` (who wins a fight). Without `POOR=1` the test player is armed and has no favours, as before.

## Hands, fingers, backs

People who talk move as people did in front of the cameras: `blender/gestures.py` cuts 25 gestures out of the CMU motion capture library (mocap.cs.cmu.edu, free for any use; the database was created with funding from NSF EIA-0196217; BVH files by cgspeed) into `build/gestures.json`, as directions that fit every figure. `python blender/fingers.py build/c_*.js` (and the same for `godot/assets/<figure>.glb`) gives a figure joints for its fingers, `blender/back.py` flattens Levon's back. `motion.js` and `body.gd` put them to work: gestures with pauses, fingers that open, hang loose or close round a grip, a spine as straight as the figure was made.

## The fight, rule by rule

| Rule | Game | Here |
|---|---|---|
| Golden flash: turn the blade aside; red flash: only get out of the way | Mirage | `meets`, `WAY.red`, `PARRY` |
| Who was turned aside is open and falls to one blow; the strong ones need more; strength comes back | Mirage | `_turned`, `_finish` |
| Blows and steps cost strength | Mirage | `stam` |
| Light series, heavy blow breaks the guard | Odyssey, Origins | `k1`-`k4`, `s1`-`s3`, `guards` |
| A step at the last moment slows time | Odyssey | `dodge`, `late` |
| Kick, second wind, a blow all round for the marks gathered in the fight | Odyssey | `kick`, `breathe`, `over` |
| Blows hit whoever is in reach of the blade: length, place, number | Origins | `_blow` |
| Every weapon has its own speed, reach and force | Origins | `sp`, `r`, `dmg` in `goods.gd` |
| A heavy blow gathers force in two stages, the second throws him off his feet | Origins | `chg`, `stage` |

The movements are our own; nothing of Ubisoft's files is used, and they publish no timings.
