# Cyber Escape Challenge — Nuit de l'Info 2026

A web-based **visual novel + CTF** for the SupNum "Cyber Escape Challenge" track.
The player is **Nour**, a tech-savvy scavenger in a post-apocalyptic world, exploring the looted
**Museum of Civilisation**, where one room holds the technology of each year. Each sealed door is a
cybersecurity puzzle (web, crypto, forensics, network, reverse, pwn).

> Challenge requirements: a "Cyber Escape Challenge" section inside the main app, a mission with
> 2–3 puzzles, answer submission + verification, and a link to the main app's theme.
> 2D/3D graphics are a bonus.

## Repository layout

```
CTF-ndlinfo/
├── README.md            ← this file
├── script.md            ← handoff notes + scene index for the next session
├── challenge/           ← challenge specs: challenge1.md (door password), challenge2.md (the Owl's cipher), challenge3.md (the lost link, network)
├── scenes/              ← one .md scenario per scene (+ _TEMPLATE.md)
│   └── imq/             ← scene illustrations (1376×768 JPG), used by the video
└── scene1-video/        ← Scene 1 animatic + MP4 renderer
    ├── game.html        ← PLAY HERE: the whole game, fullscreen across scene changes (?scene=story3 to start later)
    ├── fullscreen.js    ← ⛶ button + F key on every scene page (asks game.html when inside it)
    ├── story2.html/.js  ← Scene 02 (The Last Backup) + Challenge 02 in the deck terminal
    ├── story3.html/.js  ← Scene 03 (The Way Back) + Challenge 03 (network) + the ending → external site
    ├── terminal/        ← in-game terminal: shell.js (shared), *-panel.js per challenge, owl.js, scene3.js, net-sim.js
    ├── hall.html/.js    ← MAIN: 3D hall in the illustrations' ink/comic style
    ├── story.html/.js   ← alt: pans over the illustrations themselves
    ├── index.html       ← old low-poly version
    ├── scene.js         ←   (its 3D scene)
    ├── render.mjs       ← headless capture → ffmpeg → MP4
    └── out/
        ├── scene1.mp4              ← current video (62 s, ink style)
        ├── scene1-illustrated.mp4  ← illustration pan version (88 s)
        └── scene1-lowpoly.mp4      ← first low-poly version (62 s)
```

## Scene 1 animatic (`scene1-video/`)

`hall.js` is the current version. It has the same events, dialogue and camera flow as the first video,
drawn in the style of the illustrations in `scenes/imq/`:
- **Ink post-process**: outlines from depth and normal edges with an 8 fps "boiling" wobble,
  cross-hatching in shadows, sepia grade and paper texture.
- **Cel shading** (`MeshToonMaterial`) and **hand-drawn canvas textures**: cracked plaster panels,
  parquet, coffered vault, brass plaques, riveted rusty door.
- **Nour** walks ahead of the camera, seen from behind (hoodie, backpack).

`window.renderFrame(t)` draws the exact frame at time `t`, which is what makes
frame-perfect video capture possible.

### Requirements
- Node.js 18+ (tested on 24)
- ffmpeg on `PATH` (tested with 8.1)

### Setup
```bash
cd scene1-video
npm install
npx playwright install chromium
```

### Render the video
```bash
node render.mjs                         # full video   -> out/scene1.mp4  (~3 min)
node render.mjs --stills 8,22,40,55     # preview PNGs -> out/still_<t>.png
node render.mjs --from 40 --to 62 --out end.mp4               # partial render
node render.mjs --page story.html --out scene1-illustrated.mp4 # illustration-pan version
node render.mjs --page index.html --out scene1-lowpoly.mp4     # low-poly version
```
`render.mjs` runs a small local server: `/` is `scene1-video/` and `/imq/` is `scenes/imq/`.

### Where to edit (`hall.js`)
| What | Where |
|---|---|
| Dialogue text & timing | `LINES`: `[start, end, speaker, text]`. A speaker ending in `*` is a thought, `CURATOR` gets the glitch style, and `PLAQUE` uses italics |
| Camera moves | `KEYS`: `[time, position, lookAt]` |
| Nour's place in frame | `NOURK`: `[time, distance ahead, sideways offset]` |
| Rooms / years / exhibits | `DOORS` + the `kind` branches (`assistant`, `lock`, `swarm`, `covered`) |
| Hand-drawn textures | `wallTexture`, `floorTex`, `vaultTex`, `brassPlate`, `steelDoorTex`, `infoBoard`, `paintingTex` |
| Ink look (line width, hatching, sepia, paper) | `post` shader near the end |
| Lighting / mood | hemisphere light, `lamps`, room lights, fog |
| UI styling | `hall.html` (dialogue box, card, letterbox) |
| Soundtrack | ffmpeg `lavfi` filters in `render.mjs` (placeholder) |

### Play it live in a browser
```bash
cd scene1-video
node serve.mjs          # then open http://localhost:8080
```
The start page (`play.html`) links the live scenes (`hall.html`, `story.html`, `index.html`),
the rendered videos, the illustrations and the scene scripts. Without `?capture` the scenes loop in real time.

**`story.html` is interactive:** each line types out and then waits.
**Enter / Space / click** (or the **PRESS ENTER ↵** button on the dialogue box, shown while a line waits) shows the whole line if it's still typing, or moves on to the next line
(the camera speeds up smoothly; room transitions play at normal speed). On the final challenge card, Enter replays.
Video capture (`?capture=1`) is unaffected.

## Tech stack (planned for the game)
- **Story**: Ink / inkjs (branching dialogue, flags gate progress)
- **Visuals**: the illustrated backgrounds + Canvas/GSAP effects (as in `story.js`); Three.js optional
- **Puzzles**: xterm.js (in-game terminal), CodeMirror (code viewers)
- **Flags**: verified by SHA-256 hash on a small backend, never stored in plaintext client-side
