# Once Upon a Thank You: The Musical, the code-animated show (pilot)

A full stage musical played as a web page: the voiced scenes and the 20 songs play in order, and every scene is
animated **entirely in code** (Canvas 2D, SVG, WebGL, CSS). No AI images or video (no Higgsfield, no Popcorn, no
image generators), no photos, no external image files. Everything you see is drawn by code in this folder.

Read first: `ref/script.md` (the whole script: story, characters, every scene), `ref/song-lyrics.txt` and
`ref/eight-windows-lyrics.txt` (what each song sings, with voice tags), `ref/cast-sheet.jpg` (the family looks),
`ref/gigi.jpg`, `ref/more.jpg`, `ref/set-wall.jpg` (the eight homes stacked on one hill: the show's one set).

## Layout

```
show/
  shared/stage.js          the harness every scene uses (time, cues, scaling, captions, standalone player)
  shared/gigi.js           drawGigi(): Gigi the lantern giraffe
  shared/more.js           drawMore(): MORE the showman
  shared/people/<fam>.js   one module per family, drawn in that family's own art style
  cast/index.html          the character gallery: every character, animated, in its own style
  cues/NN.json             timing for scene NN (who says or sings what, when). Placeholder now, real later.
  scenes/NN-slug/index.html  one page per scene (01..20)
  player.html              (built by Claude on Max's Mac) plays the whole show
```

Scene numbers = song numbers: scene 1 Prologue, 2 Eight Windows, 3 Look From Up Here, 4 Brazil (Obrigado),
5 Japan (Gold in the Cracks), 6 Then Came a Rock, 7 Made of Stars, 8 Oman (Every Drop), 9 France (City of Light),
10 Under the Same Sky, 11 Israel (Recognize the Good), 12 We Say..., 13 They Tamed the Fire, 14 What the Old Ones
Know, 15 Korea (Twenty Generations), 16 Peru (Thank You in Advance), 17 Every Day, 18 United States (Thank You for
the Time), 19 Say It Out Loud, 20 Finale. Slugs: 01-prologue 02-eight-windows 03-look-from-up-here 04-brazil
05-japan 06-then-came-a-rock 07-made-of-stars 08-oman 09-france 10-under-the-same-sky 11-israel 12-we-say
13-they-tamed-the-fire 14-what-the-old-ones-know 15-korea 16-peru 17-every-day 18-united-states
19-say-it-out-loud 20-finale.

## Time and cues (the contract)

Every scene is a **pure function of time**: `render(t)` must draw the right frame for any `t` (seconds from the
scene's start), in any order, so the player can seek. No state that depends on having played earlier frames
(seeded noise, not Math.random per frame).

`shared/stage.js` (ES module) exports:

```js
const stage = await createStage({ scene: 4, canvas: true })   // loads ../../cues/04.json, sizes a 1920x1080 stage
stage.width, stage.height                                       // 1920, 1080 (logical units, scaled to fit, letterboxed)
stage.ctx                                                        // a 2D context on the main canvas (if canvas: true)
stage.root                                                       // a <div> layer the same size, for SVG/DOM/WebGL layers
stage.cues                                                       // the cues JSON (below)
stage.onFrame(t => render(t))                                    // called every animation frame with the current time
stage.lineAt(t)            // the cue line playing at t, or null
stage.speaking(who, t)     // true while `who` has a spoken or sung line at t
stage.amp(who, t)          // 0..1 mouth-open amount for `who` at t (syllable-like wobble while speaking, 0 otherwise)
stage.inSong(t), stage.songT(t)  // is the song playing; seconds into the song
stage.progress(t)          // 0..1 through the scene
```

Who drives the clock: when the page is inside the player's iframe, the player posts
`{type: "musical:t", t, playing}` every frame and the stage follows it exactly. When the page is opened on its own,
the stage runs its own clock and shows a small play/pause button and a scrub bar at the very bottom, so each scene
can be reviewed alone (with captions, see below). Use `requestAnimationFrame` only through `stage.onFrame`.

`cues/NN.json`:
```json
{"scene": 4, "title": "Scene 4. Brazil: the ladder of hands", "duration": 241.3,
 "song": {"track": "04", "title": "Obrigado", "t0": 38.2, "t1": 220.6},
 "lines": [
   {"t0": 0.0, "t1": 2.4, "who": "narrator", "kind": "narration", "text": "Scene four. Brazil: the ladder of hands."},
   {"t0": 9.1, "t1": 11.0, "who": "mae", "kind": "speech", "text": "Feliz aniversario, filho."},
   {"t0": 40.5, "t1": 44.0, "who": "bia", "kind": "sung", "text": "You see a phone. I see hands."}
 ]}
```
`who` keys: narrator, gigi, more, walt, maisie, luke, mom, june, bia, davi, mae, seujorge, cida, beto, salim,
hamad, mariam, fumiko, hana, rosa, killa, inti, minho, jun, seoyeon, lea, theo, odette, avi, tamar, eitan, ima,
abba, wall, company, children, elders, neighbors, family. The placeholder cues now in `cues/` have rough times;
real ones (measured from the finished audio) will replace them with the same shape. **Never hard-code times:
always read them from the cues**, so the real timings drop in without code changes. Key story moments (a bowl
breaking, the power dying, a window turning warm) should be tied to the line that names them
(find the line by its text).

Captions are drawn by the harness (bottom 16% of the stage, the current line, who says it in small caps). Keep the
bottom 18% of every scene free of faces and key action.

## How it must look and move (Max's rulings for films; they apply here)

- **Always motion.** Nothing on screen is ever still for more than a second; a visible event about every 3 s
  (a character gesture, light change, camera move, something arriving). A slow zoom alone does not count.
- **The picture shows what the words say, literally, at the moment they are said** (a line about a phone shows the
  phone; "the whole city's gone" shows the city going dark). Read the cue text and stage it.
- **One scene flows from the last.** Every scene OPENS on its own home's window seen from outside (one arched window
  in the middle of the frame, the wall of the Earth around it) and the camera goes in through it; it CLOSES by pulling
  back out through the same window. Ensemble scenes (1, 2, 6, 7, 10, 12, 13, 14, 17, 19, 20) open and close on the
  whole wall of eight windows. So the player can cut scene to scene on matching frames. Never fade to black or flash white.
- **Mouths:** a character's mouth moves only while THAT character speaks or sings (`stage.amp`). Everyone else's
  mouth is closed. **Gigi's mouth never moves, ever**: when she sings, the gem on her forehead glows and pulses with
  `stage.amp("gigi", t)` instead.
- **Faces stay simple and warm** (code-drawn, stylised, never creepy): eyes that blink, brows, a mouth. Hands are
  simple shapes; never draw fingers you can count.
- Every country has its own art style (below). Kids are about 5 to 10, drawn as kids.
- Words drawn inside a scene (the glowing chorus word on the wall, a sign) use system fonts only. No other text.
- Must run smoothly at 1920x1080 on a laptop (keep particle counts sane; cache static layers to offscreen canvases).
- No network: no CDN scripts, no fonts from the web, no images. Plain ES modules and the browser.

## The characters (see the script's Characters section for who they are)

**GIGI** (say JEE-jee): an enormous giraffe built as a glowing lantern puppet: a frame of bent cane and stretched silk
lit from inside, her giraffe pattern glowing warm amber, round glasses, gentle smile, a gem on her forehead,
**seven chakra lights down her neck from violet at the head to red at the base** (violet, indigo, blue, green,
yellow, orange, red), long rods held by three small puppeteers in black. She never speaks, only sings; mouth never
moves. She towers over the homes and lowers her long neck to a child at each turning point. Ref: `ref/gigi.jpg`.

**MORE**: a tall, slim, smiling showman who lives in every glowing screen: silver hair slicked back, white gloves, a
tailcoat that glows like a phone lock screen (deep blue to violet, flecked with notification dots), a cane topped
with a little bell. His style is glitchy neon: scanlines, RGB split, notification pings. When the power dies he
flickers out mid-word. At the end he switches his suit off and is just a man in plain clothes. Ref: `ref/more.jpg`.

**The eight families** (`ref/cast-sheet.jpg` shows their looks; follow its clothes and colours):
- us (United States, a Hudson Valley farmhouse): Grandpa Walt 74, Maisie 8 (always holding her plush giraffe),
  Luke 10, Mom (Sarah), Biscuit the golden retriever, Grandma June (seen only in memory, warm light).
- brazil (a hillside above Rio): Bia 10, Davi 8, Mae (their mother, a nurse in scrubs), Seu Jorge the baker,
  Dona Cida, Tio Beto, neighbours.
- oman (Misfat al Abriyeen, stone houses and the falaj water channel): Jaddi Salim 76 in a white dishdasha,
  Hamad 8, Mariam 7, a goat.
- japan (an old wooden house in Kyoto): Obaachan Fumiko 81, Hana 8 (a pianist in her recital dress).
- peru (potato fields in the Sacred Valley): Abuela Rosa 70, Killa 8 (red knit hat), Inti 5 (blue knit hat).
- korea (a Seoul apartment on the 22nd floor): Harabeoji Min-ho 78, Jun 10, Seo-yeon 6 (giraffe hat).
- france (a top-floor flat in Montmartre): Lea 9, Theo 6, Madame Odette 84 (downstairs neighbour).
- israel (a Shabbat table in Jerusalem): Saba Avi 77, Tamar 9, Eitan 7, Ima, Abba.

## One art style per country (characters AND their scenes)

| family | style | technique hint |
|---|---|---|
| us | American folk-art quilt: flat patchwork shapes with dashed stitch outlines, gingham, barn red, mustard, denim, cream; the porch light glows | Canvas 2D, pattern fills |
| brazil | bold Brazilian modernism: big flat colour blocks, the curving black-and-white Copacabana wave pavement, green, yellow, blue, pink; bouncy samba motion | SVG / Canvas vectors |
| oman | Islamic geometric art: eight-point star tessellations and arabesques, indigo night, silver water channels, sand stone terraces | generative SVG |
| japan | sumi-e ink wash and ukiyo-e outlines on paper grain; procedural brush strokes; kintsugi gold lines | Canvas brush simulation |
| peru | Andean textile: everything snapped to a woven grid (tocapu motifs), red, orange, magenta, gold, deep green | low-res canvas upscaled crisp |
| korea | hanji paper layers and minhwa folk painting: soft pastel cut-paper layers with parallax, the city as stacked paper towers | layered DOM/CSS 3D or canvas layers |
| france | impressionist brush dabs (pointillism): Montmartre rooftops, night blues and lamplight, everything made of moving dabs | particle canvas / WebGL |
| israel | Jewish papercut: lace-like symmetric silhouettes, candle gold on deep blue | SVG cut-outs |
| Gigi, MORE, the cosmos, the wall of eight windows | Gigi = warm additive lantern light; MORE = glitch neon; cosmos = particles and light | WebGL or canvas |

The wall of the Earth (ensemble scenes): eight windows on one curved hillside (`ref/set-wall.jpg`), each window
drawn in its own family's style, a cold blue glow when MORE has taken it, warm gold when its word is won back.

## Module contracts

`shared/gigi.js`: `export function drawGigi(ctx, {x, y, scale, t, neck /*0 upright..1 fully lowered*/, sing /*0..1*/, lookX})`
draws Gigi with her feet at (x, y). `shared/more.js`: `export function drawMore(ctx, {x, y, scale, t, talk /*0..1*/,
glitch /*0..1*/, suitOn /*true*/})`. `shared/people/<fam>.js`: `export const people = {maisie: {...}, ...}` and
`export function drawPerson(ctx, who, {x, y, scale, t, talk /*0..1 mouth*/, pose /*string*/, facing /*-1|1*/})`
plus `export const palette`. Poses every family module supports: "stand", "sit", "walk", "point", "hug", "lookUp",
"sad", "happy", "sing", "kneel"; add more as your scenes need. Characters are drawn at height ~420 * scale px for an
adult, ~260 * scale for a child.

`shared/wall.js` (the wall of the Earth; open `shared/wall-test.html` to see it): `drawWall(ctx, {t, warm /*{fam:0..1}*/,
glow /*0 night..1 dawn*/, camera /*{x, y, zoom}*/, dark /*optional {fam:0..1} power out*/, billboard /*optional 0..1*/})`
paints the whole frame. Pass `warm` as steps or ramps: a step is animated by the wall itself (flicker, gold bloom,
sparks, ~1.4 s) and a seek snaps. `windows[fam]` = `{x, y, w, h}` of each arched window. `windowShot(ctx, fam, k,
drawInside, wallOpts)` is the scene transition: k 0 = the whole wall (pixel-identical to `drawWall`), k 1 = inside
(only `drawInside(ctx)` is drawn); open a scene with k 0 -> 1 and close it 1 -> 0. `windowCamera(fam, k)` gives the
camera it uses.

## Work rules

- Commit only inside `onceuponathankyou/musical/show/`. Never touch other folders of this repo.
- Open each page in a real browser before you finish (headless Chrome is fine): no console errors, it animates,
  it seeks (load with `?t=60` to jump), and save one screenshot per scene at 3 moments into your PR description.
- Each scene page's `<title>` is its scene title.
