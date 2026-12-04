# 02 · The Last Backup

| | |
|---|---|
| **Status** | Animated: `scene1-video/story2.html` / `story2.js`, with the art in `scenes/imq2/` · beat E + Challenge 02 playable in the deck terminal |
| **Location** | Restricted exhibit 2041: a bare, sealed room behind the door from Scene 01 |
| **Characters** | NOUR, CURATOR (voice + glitches; no monitors in this room), OWL (beat E, in the deck terminal) |
| **Challenge** | **02: cryptography**: the Owl's encrypted message (beat E) unlocks the archive on the USB drive |
| **Goal** | Payoff for Challenge 01, then the hook for Challenge 02: Nour finds the exhibit and plugs it in |
| **Leads to** | Challenge 02 → [03 · The Way Back](03-the-way-back.md) |
| **Length** | ~72 s animated (same engine as `scene1-video/story.js`), then the Challenge 02 card |

## Story beats
| # | Beat | Purpose |
|---|---|---|
| A | **Success**: keypad turns green, heavy *clunk*, cyan light floods the seam, the door swings in. | Reward for Challenge 01 (pays off `challenge:solved`, section 1.7 of `challenge1.md`). |
| B | **The empty room** (first person: Nour's hand pushes the door): a bare, cracked vault with cobwebs. One shaft of light through a hole in the ceiling falls on one table. | Contrast. The most protected exhibit in the museum looks like nothing. |
| C | **The table**: a USB drive with a handwritten paper tag, *"For the future generation"*. Nour reaches for it. The Curator gets nervous. | The mystery shrinks to one object. |
| D | **Plug in**: Nour plugs the drive into the side of the laptop (the salvaged deck). The green screen wakes up, the Curator orders Nour to stop, and the drive mounts. | Hook for Challenge 02 and the Curator twist. |
| E | **The Owl** (in the deck terminal, interactive): while the terminal is open, the screen glitches out and a mechanical **owl** forces its way onto the deck. It is trying to tell Nour something, but everything it says comes out as **encrypted gibberish**. | Lead-up to Challenge 02 (**cryptography**): the message is the puzzle. Introduces a second voice that opposes the Curator. |

> **"The PC"** is Nour's own **salvaged deck** (the laptop in `plug_in_the_flash.jpg`), the one already used in
> Challenge 01 on the keypad's maintenance port. The room itself holds nothing but the table.

## Art (in `scenes/imq2/`, 1376×768)
Same inked comic style as Scene 01. Beats B–D are **first person**: Nour's mustard sleeves and hands in frame.

| File | Beat | What's in it (coordinates the FX use, in image px) |
|---|---|---|
| `imq/scene_3.jpg` | A | Reused from Scene 01: keypad display ~(818, 410), door 2041 ~x 605–776 / y 300–590, Nour's outline traced in `NOUR_OUTLINE`. |
| `opening_the_door_2041.jpg` | B | Hand pushing the steel door (left, x 0–450). Cracked vault with cobwebs and exposed brick. Light shaft from a ceiling hole at ~(870, 10) onto the table (x 690–1030, y 465–700); drive at ~(860, 466). |
| `reaching_the_flash.jpg` | C | Tabletop close-up: drive ~(610–775, 340–400), paper tag "For the future generation" ~(578–800, 425–532), right hand reaching in. |
| `plug_in_the_flash.jpg` | D | Laptop on the table, both hands; the right hand plugs the drive into the side port ~(985, 378). Green screen ~(478–920, 78–322). |
| `owl.png` | E | **848×1264 character sprite on a pure green (#00FF00) chroma background**: it must be keyed out (pre-process to a transparent PNG, or key it on the canvas). A barn owl, upright: white heart-shaped face, black eyes, a dark scarf with **crescent-moon** brass clasps, rusty grey feathers over mechanical legs and brass talons, faint **blue light lines** on the wings. Face ~(420–540, 255–380), eyes ~(445, 322) and ~(505, 322). |

Colour accents: **green** (unlocked keypad, laptop screen, drive activity LED), **cyan** (door light, Curator glitches),
pale daylight for the ceiling shaft. Screen text is drawn on the canvas over the painted screen, so it stays sharp.

## Shot list / animation blueprint
> **In code, every time in this file is shifted by `S = 4.5` s** to make room for the "SCENE 02" title card
> (`story2.js`: `const S = 4.5`). Total length 77 s.

Format matches `SHOTS` in `scene1-video/story.js`: `cam` keys are `[t, cx, cy, zoom]` in image pixels (zoom 1 = image fills the frame).
Shots overlap by ~0.8 s for the crossfade, as in Scene 01.

| Shot | t (s) | Image | Camera | FX | Location tag |
|---|---|---|---|---|---|
| **A · Unlock** | 0 → 14.6 | `imq/scene_3.jpg` | from the keypad close-up `[810, 432, 2.1]` → `[6, 700, 410, 1.2]` → `[14.6, 690, 440, 1.7]` (pull back, then push into the light) | `unlock` | RESTRICTED EXHIBIT · ACCESS GRANTED |
| **B · Room** | 13.8 → 36.4 | `opening_the_door_2041.jpg` | `[13.8, 640, 384, 1.0]` → `[24, 790, 400, 1.15]` → `[36.4, 860, 450, 1.6]` (step in, toward the table) | `room` | EXHIBIT 2041 · THE YEAR NOBODY REMEMBERS |
| **C · Table** | 35.6 → 52.6 | `reaching_the_flash.jpg` | `[35.6, 688, 330, 1.05]` → `[44, 700, 420, 1.35]` → `[52.6, 720, 420, 1.55]` (down onto the drive and tag) | `table` | — |
| **D · Plug in** | 51.8 → 72 | `plug_in_the_flash.jpg` | `[51.8, 688, 384, 1.0]` → `[60, 700, 240, 1.35]` → `[72, 700, 215, 1.5]` (push in on the screen) | `deck` | — |
| **Card** | 70 → 72 (hold) | — | — | — | Challenge 02 card |

### FX (`FX` in `story2.js`)
- **`unlock`**: keypad display red → green with beeps; *clunk* with camera shake and dust from the frame; the gap
  widens from the latch side with cyan light, floor spill and rays, all passing **behind** Nour; white-out at t 8.2–10.2.
  The green HUD shows the player's final failed-attempts count.
- **`room`**: the ceiling light shaft breathes; dust moves **only inside the shaft**; the drive catches the light;
  the door's shadow slides off the left edge as it finishes opening; fades in from the white-out.
- **`table`**: soft light from above; the drive starts pulsing cyan as the hand gets close; a glint sweeps across the
  tag when it is read (t 37); **Curator glitch** at t 45.
- **`deck`**: at t 53.5 the click and shake, and the drive's activity LED blinks green. The screen lights the room, the
  text types in, there's a flash at t 64, and Curator glitches at t 57 (light) and t 65 (hard).

### Deck screen overlay (shot D)
Drawn on the canvas, inside the screen of `plug_in_the_flash.jpg`, in green (`SCREEN` in `story2.js`). Commands type in, output appears at once:
```
nour@deck:~$ dmesg | tail -3
usb 1-2: new device "ARCHIVE KEY"
usb 1-2: Museum of Civilisation · s/n 2041-0602
sd 1-2: mounted at /media/2041 (read-only)
nour@deck:~$ ls /media/2041
LAST_BACKUP.7z    README.txt
nour@deck:~$ cat /media/2041/README.txt
If you are reading this, the Curator
let you in. It shouldn't have.
                               — Y.M.
```
(Serial `2041-0602` matches the date of the Curator override in `door2041.log`. `Y.M.` is y.morel from Challenge 01.)

## Script

### A · Unlock  _(t 0 → 14.6)_
**[BG: keypad close-up · keypad display turns green] [SFX: three rising beeps, heavy mechanical *clunk*, hydraulic hiss]**

**CURATOR:** Access… granted. Visitor count: one. Visitors *inside*: zero… for now.
**NOUR:** Forty-eight thousand guesses. They never once asked the door how it wanted to be opened.
**[SFX: the door grinds open, cyan light floods the hall]**
**NOUR** _(thinking)_: Fifty years sealed. Whatever's in there, nobody has touched it.

### B · The empty room  _(t 13.8 → 36.4)_
**[BG: opening_the_door_2041 · Nour's hand on the door] [SFX: hinge groan, then silence; wind through the ceiling hole; footsteps on grit]**

**NOUR** _(thinking)_: …That's it?
**NOUR** _(thinking)_: No paintings. No glass cases. Just cracks, cobwebs… and a hole in the ceiling.
**CURATOR:** Exhibit 2041. The final year of human progress. Please do not touch the exhibit.
**NOUR:** The final year. And all it left behind is a table.
**NOUR** _(thinking)_: No. Not just a table.

### C · The table  _(t 35.6 → 52.6)_
**[BG: reaching_the_flash · Nour's hand reaches for the drive] [SFX: wind, faint electrical whine]**

**TAG** _(handwritten, tied to the drive)_: "For the future generation."
**NOUR:** A USB drive. A steel door, a password, fifty years… for something that fits in my pocket.
**CURATOR:** That exhibit is not for vis— █▓▒ —for *preservation* only.
**NOUR:** You locked every door in this museum for this. I want to know why.

### D · Plug in  _(t 51.8 → 72)_
**[BG: plug_in_the_flash · the laptop open on the table, Nour's hand at the side port] [SFX: zipper, hinge creak, fan spinning up]**

**NOUR** _(thinking)_: Old connector. Good thing my deck is older.
**[SFX: *click* as the drive goes in. Its LED blinks green. Screen text starts (overlay)]**
**CURATOR:** Visitor. Remove the device.
**NOUR:** Not a chance. Let's see what the world left behind.
**[Overlay: drive mounts · `LAST_BACKUP.7z` · README from Y.M.]**
**CURATOR** _(glitching, quiet)_: …It shouldn't have let you in. *I* shouldn't have let you in.
**[UI: Challenge 02 card slides in: "LAST_BACKUP.7z · ENCRYPTED"]**

> The last two lines rhyme on purpose: the README says "the Curator let you in. It shouldn't have",
> and the Curator repeats it as if reading over Nour's shoulder. First clear sign that the Curator was
> involved in what happened in 2041.

### Timed lines (`LINES` in `story2.js`, which adds `S`)
`NOUR*` = thinking (italic box), as in Scene 01.
```js
const LINES = [
  [ 1.6,  6.0, 'CURATOR', 'Access… granted. Visitor count: one. Visitors inside: zero… for now.'],
  [ 6.0, 10.4, 'NOUR',    'Forty-eight thousand guesses. They never once asked the door how it wanted to be opened.'],
  [10.4, 14.0, 'NOUR*',   "Fifty years sealed. Whatever's in there, nobody has touched it."],
  [16.0, 18.4, 'NOUR*',   "…That's it?"],
  [18.4, 22.6, 'NOUR*',   'No paintings. No glass cases. Just cracks, cobwebs… and a hole in the ceiling.'],
  [22.6, 27.2, 'CURATOR', 'Exhibit 2041. The final year of human progress. Please do not touch the exhibit.'],
  [27.2, 31.0, 'NOUR',    'The final year. And all it left behind is a table.'],
  [31.0, 34.6, 'NOUR*',   'No. Not just a table.'],
  [36.6, 40.8, 'TAG',     '"For the future generation."'],
  [40.8, 45.0, 'NOUR',    'A USB drive. A steel door, a password, fifty years… for something that fits in my pocket.'],
  [45.0, 48.4, 'CURATOR', 'That exhibit is not for vis— █▓▒ —for preservation only.'],
  [48.4, 52.0, 'NOUR',    'You locked every door in this museum for this. I want to know why.'],
  [53.0, 56.6, 'NOUR*',   'Old connector. Good thing my deck is older.'],
  [57.2, 59.8, 'CURATOR', 'Visitor. Remove the device.'],
  [59.8, 63.6, 'NOUR',    "Not a chance. Let's see what the world left behind."],
  [65.0, 69.6, 'CURATOR', "…It shouldn't have let you in. I shouldn't have let you in."],
];
```

### Sound cues
| t (s) | Cue |
|---|---|
| 0.2 | three rising keypad beeps (success) |
| 1.2 | heavy *clunk* + hiss |
| 2–9 | slow steel grind, rising cyan "whoosh" |
| 13.8 | hinge groan, then **near silence**: wind through the ceiling hole |
| 15–22 | footsteps on grit and rubble |
| 45 | Curator glitch (bit-crushed static, 0.4 s) |
| 53.5 | USB *click*, deck fan spins up |
| 54–64 | soft keyboard-like ticks under the typed screen text |
| 57, 65 | stronger Curator glitches |
| 70 | Challenge 02 card sting |

## ▶ Interactive (in-game version)
- Beats A–C play like Scene 01 (Enter or click to advance).
- In C the player can **click the tag** (shows its line again) and **click the drive** (advances to D).
- D ends on the **Challenge 02 card**: `LAST_BACKUP.7z · ENCRYPTED` with **[ OPEN DECK TERMINAL ]**, reusing the
  shell from Challenge 01 with the prompt `nour@deck` and `/media/2041` mounted (built: see Integration).

## E · The Owl: lead-up to Challenge 02  _(interactive, inside the deck terminal)_

Happens **after** the Challenge 02 card, while the player has the `nour@deck` terminal open. It is not part of the
timed video; it is an event in the game. It turns "a locked archive" into "someone is trying to reach you, and you
can't understand them yet", and that unreadable message is the cryptography challenge.

### Who the Owl is
- A **watchdog program Y.M. hid on the ARCHIVE KEY** before the 2041-06-02 Curator override. Its process name could be
  `minerva` (the owl of Minerva "only flies at dusk": wisdom that comes after the fall).
- It **encrypted its own speech** so the Curator could not read it. That's why it can talk to Nour at all, and
  also why Nour can't understand it yet.
- The Curator **knows it** and is afraid of it: it thought that process was deleted fifty years ago.
- Visual links: crescent moons (night, dusk), the same **cyan/blue** light lines as the Curator's glitches (it lives
  in the same machine), and rust (it has waited a long time).

### Trigger
**0.7 s after the terminal opens** (`OWL_DELAY_MS` in `terminal/deck-panel.js`), right after the boot lines. The
first wrong `7z` password also triggers it, as a fallback.

It fires **only once** per playthrough (a flag in `state`). After that, the player can call it back with `owl` (see below).

### Sequence
| # | What happens | Notes |
|---|---|---|
| E1 | **Glitch**: the terminal shakes, lines tear sideways (RGB split), random block characters (`█▓▒░`) flood a few rows, the prompt goes dead. Short static burst. | Same glitch language as the Curator, but **stronger and blue-white** rather than cyan, so it reads as "something else". |
| E2 | **The Curator panics** (one line in the terminal, cyan): *"Unauthorized process on the drive. Terminating—"* then the line is overwritten with noise. | The Curator tries to stop it and fails. |
| E3 | **The Owl appears**: `owl.png` (chroma-keyed) fades/scans in over the right side of the terminal panel, built from horizontal scanlines from top to bottom, with a flicker. The eyes get a small glow. | Over the `#term-wrap` panel, not over the scene art. The terminal stays readable on the left. |
| E4 | **It speaks gibberish**: a dialogue box under the owl, speaker `OWL`, types out the **ciphertext** one character at a time, with garbled "voice" ticks. 2–3 lines, each one a block of encrypted text. | This is the challenge text. See "The message" below. |
| E5 | **It leaves**: the owl's eyes flicker, it glitches out, and the terminal comes back. A new file is left on the deck: `~/owl.msg` (the same ciphertext), with a log line: `[ 5121.07] minerva: message stored in /home/nour/owl.msg`. | The player now has the ciphertext on hand to work on in the shell. |

### Script (as built in `terminal/owl.js`)
**[Terminal glitch · SFX: bit-crushed static burst, a low two-note electronic hoot]**

**CURATOR** _(in the terminal, cyan)_: Unauthorized process on the drive. Terminat█▓▒░▒▓█
**[`minerva: process started from /media/2041 (pid 2041)` · the owl scans in over the right of the panel]**
**OWL** _(encrypted)_: Zcwy. Q ma Opvqfxh. G.Y. pwptf ag aw ioka naf yowqjgy wbspll fvca lact.
**NOUR** _(thinking)_: …An owl? It's talking. Or trying to.
**OWL** _(encrypted)_: Apq Qwyifct sqqg. Ka lur pvb roks qz 2041. Wv jpagg aw.
**NOUR:** I can't read you. Slow down.
**OWL** _(encrypted, the eyes glow)_: Fvg hzovkcm wsa pa RZKLA-MH-FBAW. Pg xcuqm. Pb ug npafsppvs.
**CURATOR** _(quiet)_: That process was deleted. In 2041. I deleted it.
**[The owl glitches out. `minerva: message stored in /home/nour/owl.msg`]**
**NOUR** _(thinking)_: Not gibberish. It's encrypted. It doesn't want the Curator listening… so it's talking in code.

> The Curator's last line is the second clear sign of its role in 2041 (after "I shouldn't have let you in").
> Nour's last thought tells the player what kind of puzzle this is without spelling out the cipher.

### The message (decided)
> **Full spec: [`challenge/challenge2.md`](../challenge/challenge2.md).** It changes the header below: the key field is
> **corrupted by the Curator** (`key: #####`) and the header adds `to: nour`, so the player recovers the key with a
> known-plaintext attack (`Zcwy` = `Nour` → `MOCH…`). Not yet applied in code (see section 2.1 of the spec).

Two layers. Only the ciphertext ships in the code; the answer is checked by hash.

| Layer | What the player sees | How to undo it |
|---|---|---|
| 1 · Base64 | `~/owl.msg`: 7 lines of Base64 ending in `=` | `base64 -d ~/owl.msg` |
| 2 · Vigenère | a clear header `minerva/1 \| blaise \| key = the word that opened the door to me` + the three lines the owl spoke | key **`MOCHI`**, i.e. the Challenge 01 password `MOCHI1703` with only its letters kept. "Blaise" points to Blaise de Vigenère. |

Plaintext (do not put this in client code):
```
Nour. I am Minerva. Y.M. built me to wait for whoever opened that door.
The Curator lies. It did not fail in 2041. It chose to.
The archive key is FLIES-AT-DUSK. Be quick. It is listening.
```
Answer: **`FLIES-AT-DUSK`** (the owl of Minerva flies at dusk). Generator: encrypt with `vigenere -e -k MOCHI` in the
deck (letters only, case kept, the key advances on letters only, digits and punctuation untouched).

Walkthrough: `cat ~/owl.msg` → `base64 -d ~/owl.msg` → read "blaise" + "the word that opened the door" →
`vigenere -k MOCHI1703 "<line 3>"` → `7z x -pFLIES-AT-DUSK LAST_BACKUP.7z`.

### Terminal support (built)
- `~/owl.msg` is added to the VFS when E5 fires (hidden before).
- `owl` replays the transmission. It is registered only after the event (`command not found` before).
- Crypto toolkit, listed in `help` and `/home/nour/tools/README` (with "old cipher notes": `=` means Base64,
  punctuation untouched means a letter cipher, Caesar keeps double letters):
  `base64 [-d] <file|text>`, `rot <n> <file|text>`, `vigenere -k <key> [-e|-d] <file|text>`.
- `curator` after the Owl (`OWL_CURATOR_LINES`, one per call, reluctant at first, the first two misleading):
  1. "Do not listen to it. It is corrupted noise. Delete it."
  2. "…If you insist: it is a simple shift. Try rot. Every number. It will keep you busy." _(red herring)_
  3. "That file ends in '='. Y.M. wrapped everything in base64. Old habits."
  4. "Blaise. Y.M. loved Blaise de Vigenère. A keyword, not a shift. …I should not have said that."
  5. "Y.M. reused everything. Every door, every key. You already opened one of them. Letters only."
- **Code:** `terminal/owl.js` (event, sprite, dialogue, WebAudio SFX, ciphertext) · `terminal/deck-panel.js` (triggers,
  `state.owlSeen`, tools, answer hash) · `terminal/shell.js` (`shell.interrupt(fn)` lets the timed trigger take over
  the prompt and give back the half-typed line; `sh.commands` lets `owl` be added later) · `story2.html` (`#owl`,
  `#owl-cv`, `#owl-dlg` and the `#term-wrap.glitch` animation).
- The green background of `owl.png` is keyed out at runtime on a canvas (soft edges + spill removal), so the PNG
  stays as delivered. During the dialogue, Enter/Space/click type the line out whole and then advance. Those keys never reach xterm.

## Challenge 02: The Owl's message (cryptography)

Full scenario + technical blueprint: [`challenge/challenge2.md`](../challenge/challenge2.md).

| | |
|---|---|
| **Category** | **Cryptography**: Base64 → Vigenère. The Owl's message (beat E) gives the password for `LAST_BACKUP.7z` |
| **Answer** | `FLIES-AT-DUSK` (only its SHA-256 is in `ANSWER_SHA256`, `terminal/deck-panel.js`) |
| **Clues** | The ciphertext (owl dialogue, `~/owl.msg`, the `owl` command); the header "cipher: blaise", "to: nour", `key: #####` (corrupted); known-plaintext attack with the crib "Nour" → `MOCHI` (the cat from Challenge 01 again); the tools README + `tabula.txt` |
| **Hints (Curator)** | 5 lines, reluctant then truthful (see above). The 2nd is a deliberate red herring (rot) |
| **On fail** | A Curator quip every 3rd wrong `7z` password |
| **On success** | `challenge:solved { id: 2 }` → Scene 03 |

## Integration (done)
- **Files:** `scene1-video/story2.html` + `story2.js` (same engine as Scene 01). Run `node serve.mjs`, open
  `http://localhost:8080/story2.html` (add `?attempts=48230` to set the counter shown on the green keypad).
- **Images:** `serve.mjs` and `render.mjs` serve `scenes/imq2/` at `/imq2/` (file names in the Art table above).
  If an image is redrawn with a different layout, update its coordinates in the matching `FX` entry.
- **Beat A** runs on `imq/scene_3.jpg`. Nour's outline is traced in `NOUR_OUTLINE`, so the door light passes behind him.
- **Hand-off:** in `story.js`, `challenge:solved` waits 2.2 s, fades to black and opens
  `story2.html?attempts=<final count>`.
- **Video:** `node render.mjs --page story2.html --out scene2.mp4`.
- **Deck terminal (same flow as Scene 01):** at the card, **▶ OPEN DECK TERMINAL** opens `nour@deck` (starts in
  `/media/2041`). Code: `terminal/deck-panel.js` (commands) + `terminal/deck-files.js` (files), on the shared shell
  `terminal/shell.js`, which Challenge 01's `terminal/xterm-panel.js` also uses. `7z l|t|x LAST_BACKUP.7z` asks for
  a hidden password (or `-p<password>`); the right one fires `challenge:solved { id: 2 }`.
- **Beat E (the Owl) + Challenge 02:** built, see section E above.
- **Not done yet:** the clickable tag/drive in beat C.

## Open questions
- What exactly is in `LAST_BACKUP.7z`? (Defines Challenge 02 and Scene 03.)
- Does the Curator turn into an antagonist here, or stay ambiguous until later?
- Who wrote "For the future generation"? Y.M.'s handwriting would tie the tag to the README.
- Is the Owl really Y.M.'s program, or is it Y.M. (an uploaded mind)? Either fits the README's "— Y.M.".
