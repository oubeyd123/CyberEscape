# Challenge 02: "What the Owl Said"

| | |
|---|---|
| **Scene** | 02 · The Last Backup (`scene1-video/story2.html`), right after beat E (the Owl) |
| **Where** | Nour's salvaged deck (`nour@deck`), with the ARCHIVE KEY drive mounted at `/media/2041` |
| **Categories** | Cryptography: encoding recognition (Base64) → Vigenère cipher → **known-plaintext attack** to recover the key |
| **Difficulty** | Easy–medium · ~10–15 min · no prior crypto knowledge needed (the deck's notes teach the one trick) |
| **Player tool** | The same in-game terminal as Challenge 01, plus a small crypto toolkit (`base64`, `rot`, `vigenere`) and a printed Vigenère table |
| **Answer** | ⚠️ SPOILER: key `MOCHI` → archive password `FLIES-AT-DUSK` · SHA-256 `de4e7705774e5d3f3ec93b9ee12f463178be4020568a77e3f46670ff8f9b9678` |

> Lore hooks already planted: the Owl's speech is unreadable on purpose ("it doesn't want the Curator listening"),
> the Curator *tried to kill it* ("Unauthorized process… Terminat█▓▒"), and Y.M.'s security habits are known from
> Challenge 01 ("Head of security used their cat's name. People never change."). This challenge pays all three off:
> the Curator's attack **corrupted the key**, so Nour has to win it back from the message itself, and the key
> turns out to be Y.M.'s cat again.

---

# PART 1: How the challenge plays out

## 1.1 The pitch (player's view)
The Owl spoke three lines of gibberish and left a file behind. It isn't noise: it's a message, wrapped twice. The
outer layer is an encoding anyone can undo once they recognise it. The inner layer is a real cipher, and its header
says which one. But where the key should be, there is only `#####`: the Curator's kill attempt erased it. The player
recovers the key with the oldest trick in cryptanalysis: **you know how a letter addressed to you begins.**
The message is to Nour, so its first word is probably "Nour". Ciphertext minus plaintext gives the first letters of
the key: `MOCH…`. Y.M. reused the cat's name. Again.

## 1.2 Story beats

| # | Beat | What the player sees |
|---|---|---|
| 0 | **Trigger** | Beat E ends: the Owl glitches out, `minerva: message stored in /home/nour/owl.msg`. Nour: *"Not gibberish. It's encrypted."* |
| 1 | **The file** | `cat ~/owl.msg` → 8 lines of letters, digits, `+` `/`, ending in `==`. |
| 2 | **Layer 1: encoding** | The deck's cipher notes say text ending in `=` is usually Base64. `base64 -d ~/owl.msg` gives a **readable header** and the three lines the Owl spoke. |
| 3 | **The header** | `minerva/1 \| cipher: blaise \| to: nour \| key: ##### [CORRUPTED 2041-06-02 23:59:59]`. Three facts: the cipher (Blaise → Vigenère), the recipient (Nour), and **no key**. The timestamp is the Curator override from Challenge 01's door log. |
| 4 | **Wrong turn (optional)** | The Curator suggests "a simple shift" (`rot`). No shift gives English: double letters don't stay double, the same word encrypts differently. Teaches *why* Vigenère beats Caesar. |
| 5 | **Known-plaintext attack** | The message is "to: nour", so the first word `Zcwy` is probably `Nour`. With the Vigenère table: Z−N = **M**, c−o = **O**, w−u = **C**, y−r = **H** → `MOCH`. Next word `Q` with guess `I` → **I**. Then `ma`→`am` gives **M O** again: the key repeats every 5 letters. Key = **MOCHI**. |
| 6 | **Decrypt** | `vigenere -k MOCHI ~/owl.dec` (or on any line) → the plaintext, including *"The archive key is FLIES-AT-DUSK."* |
| 7 | **Open** | `7z x LAST_BACKUP.7z`, password `FLIES-AT-DUSK` → `Everything is Ok`. |
| 8 | **Payoff** | The Curator goes quiet, then: *"…You should not have read that."* Nour: *"It chose. What did it choose?"* → Scene 03. |

## 1.3 The world inside the terminal

Nour's own deck (user `nour`, host `deck`), starting in `/media/2041`. New or changed items in **bold** (✱ = appears
only after beat E):

```
/
├── home/nour/
│   ├── notes.txt                 scav log (mentions MOCHI1703 and "People never change")
│   ├── ✱ owl.msg                  the Owl's message, Base64                         ← the challenge
│   └── tools/
│       ├── README                toolkit list + "old cipher notes"                ← teaches the attack
│       └── **tabula.txt**        the Vigenère table (tabula recta), for doing it by hand
└── media/2041/                   ARCHIVE KEY (read-only)
    ├── README.txt                "If you are reading this, the Curator let you in…" — Y.M.
    └── LAST_BACKUP.7z            encrypted archive                                ← the lock
```

### Key file contents

**`~/owl.msg`** ✱ (Base64, 48 columns)
```
bWluZXJ2YS8xIHwgY2lwaGVyOiBibGFpc2UgfCB0bzogbm91
ciB8IGtleTogIyMjIyMgW0NPUlJVUFRFRCAyMDQxLTA2LTAy
IDIzOjU5OjU5XQpaY3d5LiBRIG1hIE9wdnFmeGguIEcuWS4g
cHdwdGYgYWcgYXcgaW9rYSBuYWYgeW93cWpneSB3YnNwbGwg
ZnZjYSBsYWN0LgpBcHEgUXd5aWZjdCBzcXFnLiBLYSBsdXIg
cHZiIHJva3MgcXogMjA0MS4gV3YganBhZ2cgYXcuCkZ2ZyBo
em92a2NtIHdzYSBwYSBSWktMQS1NSC1GQkFXLiBQZyB4Y3Vx
bS4gUGIgdWcgbnBhZnNwcHZzLg==
```

**`base64 -d ~/owl.msg`**
```
minerva/1 | cipher: blaise | to: nour | key: ##### [CORRUPTED 2041-06-02 23:59:59]
Zcwy. Q ma Opvqfxh. G.Y. pwptf ag aw ioka naf yowqjgy wbspll fvca lact.
Apq Qwyifct sqqg. Ka lur pvb roks qz 2041. Wv jpagg aw.
Fvg hzovkcm wsa pa RZKLA-MH-FBAW. Pg xcuqm. Pb ug npafsppvs.
```
(The `#####` is exactly 5 characters: a quiet hint at the key length.)

**Plaintext** (⚠️ never in client code)
```
Nour. I am Minerva. Y.M. built me to wait for whoever opened that door.
The Curator lies. It did not fail in 2041. It chose to.
The archive key is FLIES-AT-DUSK. Be quick. It is listening.
```
Cipher rules: Vigenère, key `MOCHI`. Only letters are shifted, case is kept, and the key advances on letters only. Spaces,
punctuation and digits pass through unchanged. That's why `2041`, `G.Y.` and `RZKLA-MH-FBAW` keep their shape.

**`~/tools/README`**
```
scrap toolkit
  7z        archives (7z l / 7z t / 7z x)
  exif      image metadata
  base64    base64 -d <file|text> to decode, without -d to encode
  rot       rot <n> <file|text>: Caesar shift, n = 1..25
  vigenere  vigenere -k <key> <file|text>: keyword cipher (decrypts; -e encrypts)
  find, grep, file   the usual

old cipher notes (from a scav who knew):
  - text ending in = or == is usually base64. decode it first.
  - letters scrambled but punctuation, spaces and digits untouched = a letter cipher.
  - a Caesar shift keeps double letters double. a keyword cipher usually doesn't.
  - lost the key? you never need all of it. guess a word you KNOW is in the message
    (a name, a greeting) and subtract it from the cipher, letter by letter:
    cipher - plain = key.  the key repeats. find where.
  - tabula.txt has the table if you'd rather do it by hand.
```

**`~/tools/tabula.txt`** (generated: 26 rows, each the alphabet shifted by one more)
```
    A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
  A A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
  B B C D E F G H I J K L M N O P Q R S T U V W X Y Z A
  ...
  Z Z A B C D E F G H I J K L M N O P Q R S T U V W X Y

how to read it: row = key letter, column = plain letter, cell = cipher letter.
to find a key letter: go to the plain letter's column, slide down to the cipher letter; the row is the key.
```

### Working the key out by hand (the "aha")
Number the letters A=0 … Z=25. **key = (cipher − plain) mod 26**.

| Cipher | Z | c | w | y | · | Q | · | m | a |
|---|---|---|---|---|---|---|---|---|---|
| Guess (plain) | N | o | u | r | | I | | a | m |
| cipher − plain | 25−13 = 12 | 2−14 = −12 → 14 | 22−20 = 2 | 24−17 = 7 | | 16−8 = 8 | | 12−0 = 12 | 0−12 → 14 |
| Key letter | **M** | **O** | **C** | **H** | | **I** | | **M** | **O** |

`MOCHI` then `MO…` again: the key is 5 letters long (matches `#####`) and it's the cat from Challenge 01.

### `vigenere`, `base64`, `rot` (the toolkit, already in the deck)
```
$ vigenere -k <key> [-e|-d] <file|text>     decrypt by default; -e encrypts; non-letters in the key are ignored
$ base64 [-d] <file|text>
$ rot <n> <file|text>
```
- The tools take a file path, or the text itself (in quotes) if it isn't a file.
- **No auto-cracker on purpose:** the deck can decrypt *with* a key, but it can't find one. Finding the key is the challenge.
- `vigenere -k MOCHI1703 …` also works (digits are dropped), so a player who simply tries the Challenge 01
  password still gets in. That's the "People never change" shortcut, and it's fine.

## 1.4 Intended solve path (walkthrough)
```
nour@deck:/media/2041$ cat ~/owl.msg                → base64-looking, ends with ==
nour@deck:/media/2041$ cat ~/tools/README           → "ending in = is base64", "cipher - plain = key"
nour@deck:/media/2041$ base64 -d ~/owl.msg          → header: cipher blaise, to nour, key ##### CORRUPTED
          (search "blaise cipher" → Blaise de Vigenère)
          crib: first word "Zcwy" = "Nour"  → key starts MOCH; "Q" = "I" → I; repeats → MOCHI
nour@deck:/media/2041$ vigenere -k MOCHI "Fvg hzovkcm wsa pa RZKLA-MH-FBAW. Pg xcuqm. Pb ug npafsppvs."
The archive key is FLIES-AT-DUSK. Be quick. It is listening.
nour@deck:/media/2041$ 7z x LAST_BACKUP.7z
Enter password (will not be echoed):  FLIES-AT-DUSK
Everything is Ok
```
Alternative valid paths:
- Copy the decoded lines into an outside tool (CyberChef "Vigenère Decode", dCode's Vigenère solver with a
  known word). The puzzle is the same; any tool is fair.
- Guess the key straight away from Challenge 01 (`MOCHI` / `MOCHI1703`) after reading "blaise".
- Use the `owl` command to replay the three lines instead of decoding `owl.msg` (still need the header for the cipher name).

## 1.5 Curator hints (the `curator` command)
After the Owl, the Curator **doesn't want** the archive opened. Its first hint is a lie, then the truth slips out.

| # | Hint (Curator's voice) | Nudges towards |
|---|---|---|
| 1 | "Do not listen to it. It is corrupted noise. …If you insist: a simple shift. Try rot. Every number. It will keep you busy." | **Red herring** (`rot`). Teaches that Caesar fails here. |
| 2 | "That file ends in '='. Y.M. wrapped everything in base64. Old habits." | `base64 -d ~/owl.msg` |
| 3 | "Blaise. Y.M. loved Blaise de Vigenère. A keyword, not a shift. And the keyword is gone. I made sure of that." | the cipher + *why* the key is missing |
| 4 | "You do not need the key if you know the words. Every letter ever written to you begins the same way." | known-plaintext: the first word is "Nour" |
| 5 | "Y.M. reused everything. Every door, every key. Five letters. You have typed them before." | `MOCHI` |

## 1.6 Feedback, failure and fun
- **Wrong `7z` password** → `Data Error in encrypted file. Wrong password?`. Every 3rd failure, a Curator quip
  (*"Wrong. Good."*, *"Leave it, visitor."*, *"It was never meant for you."*).
- **Wrong Vigenère key** → just more gibberish. Close keys give *partly* readable text, which itself shows how
  Vigenère works (e.g. `MOCHA` decrypts 4 letters in 5 correctly).
- **`rot 1..25`** on the lines never gives English (shows the Caesar dead end in a few seconds).
- **`base64` on invalid input** → `base64: invalid input`.
- **Easter eggs:** `vigenere -e -k MOCHI "hello"` works (players can encrypt their own messages); `owl` replays the
  transmission; `cat /media/2041/README.txt` gets a new meaning once the plaintext says "It chose to."

## 1.7 Success sequence
1. Terminal: `Everything is Ok`, then a short file listing scrolls (contents TBD with Scene 03, e.g.
   `2041/curator_decision.log`, `2041/last_message.mp4`, `2041/seed_vault.map`).
2. The terminal glitches once more (cyan this time: the Curator, not the Owl).
3. Dialogue beats (same Enter-to-advance box as beat E):
   - **CURATOR:** "…You should not have read that."
   - **NOUR:** "'It chose to.' What did you choose?"
   - **CURATOR:** "What was necessary. Close the archive, visitor."
   - **NOUR** _(thinking)_: Not a chance.
4. `challenge:solved { id: 2 }` → fade to black → **Scene 03**.

## 1.8 Why it's a good CTF challenge (for the jury)
- It covers three real crypto ideas in a few steps: **encoding ≠ encryption** (Base64 hides nothing), a **classical
  polyalphabetic cipher**, and a **known-plaintext attack**, the same idea that helped break Enigma ("cribs" like
  weather reports and "Heil Hitler").
- **The security lesson:** a cipher is only as strong as its key and the predictability of what it encrypts. A
  greeting, a name or a fixed header gives the key away. Key reuse (the cat, again) makes it worse.
- **No guessing:** every step has an in-world clue (the `=`, the header, "to: nour", `#####`, the notes), and the hints teach
  the method rather than give the answer.
- **It's built into the story:** the key is missing *because* the Curator attacked the Owl, and the message
  itself tells the player the Curator is lying.

---

# PART 2: Technical implementation & integration plan

## 2.1 What already exists (built with beat E)
Most of the machinery is already in `scene1-video/terminal/` and tested end to end:

| Piece | Where | Status |
|---|---|---|
| Deck terminal, VFS, shared shell | `terminal/shell.js`, `terminal/vfs.js`, `terminal/deck-files.js` | ✅ built |
| Beat E (glitch, owl sprite, dialogue, `~/owl.msg`, `owl` command) | `terminal/owl.js` | ✅ built |
| Triggers (0.7 s after opening; first wrong `7z` as a fallback) | `terminal/deck-panel.js` (`OWL_DELAY_MS`, `armOwl`) | ✅ built |
| `base64`, `rot`, `vigenere` commands | `terminal/deck-panel.js` | ✅ built |
| `7z` with hashed answer `FLIES-AT-DUSK` | `terminal/deck-panel.js` (`ANSWER_SHA256`) | ✅ built |
| Curator hints after the Owl | `terminal/deck-panel.js` (`OWL_CURATOR_LINES`) | ✅ built, **text to update** (1.5) |
| Header with a **corrupted key** + `to: nour` | `terminal/owl.js` (`OWL_MSG_B64`) | ⬜ **change** (2.2) |
| Known-plaintext note + `tabula.txt` | `terminal/deck-files.js` | ⬜ **add** (2.3) |
| Success sequence (1.7) | `story2.js` / `terminal/owl.js` | ⬜ **add** (2.5) |

## 2.2 New message header (`terminal/owl.js`)
Replace `OWL_MSG_B64` with the Base64 in 1.3. The decoded header changes from
`minerva/1 | blaise | key = the word that opened the door to me` (gives the key away by riddle) to
`minerva/1 | cipher: blaise | to: nour | key: ##### [CORRUPTED 2041-06-02 23:59:59]` (forces the attack).
`OWL_LINES` (the three spoken lines) **do not change**. The file has no trailing newline, so it ends in `==`.

Regenerate if any text changes:
```js
// node gen-owl.mjs  (keep it outside the shipped code: it contains the plaintext)
const KEY = 'MOCHI';
let k = 0;
const vig = s => s.replace(/[a-z]/gi, ch => {
  const b = ch <= 'Z' ? 65 : 97, sh = KEY.charCodeAt(k++ % KEY.length) - 65;
  return String.fromCharCode((ch.charCodeAt(0) - b + sh) % 26 + b);
});
const lines = PLAIN.map(vig);                       // one keystream across all lines
const file = [HEADER, ...lines].join('\n');         // no trailing newline → ends in '=='
console.log(Buffer.from(file).toString('base64'));
```

## 2.3 Files on the deck (`terminal/deck-files.js`)
- **README:** append the two "lost the key?" lines and the `tabula.txt` pointer (text in 1.3).
- **`/home/nour/tools/tabula.txt`:** generate it rather than typing it by hand:
  ```js
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const TABULA = ['    ' + [...A].join(' '),
    ...[...A].map((r, i) => `  ${r} ` + [...A.slice(i) + A.slice(0, i)].join(' ')),
    '', 'how to read it: row = key letter, column = plain letter, cell = cipher letter.',
    "to find a key letter: go to the plain letter's column, slide down to the cipher letter; the row is the key."].join('\n');
  ```
  The table is 55 characters wide, so it fits the ~57-column deck terminal.

## 2.4 Curator hints (`terminal/deck-panel.js`)
Replace `OWL_CURATOR_LINES` with the 5 lines in 1.5 (same mechanism: one per `curator` call, the last one repeats,
each call counts toward `hintsUsed`).

## 2.5 Success sequence
- In the `7z` command, after `Everything is Ok`: print the archive listing (1.7), then before `markSolved()` run a
  small event through the same dialogue box as beat E. Export a `say()`-based `playCuratorEnding(sh)` from `owl.js`,
  reusing `glitchTerminal` with a cyan tint.
- `markSolved()` stays as is: it dispatches `challenge:solved { id: 2, failedAttempts, hintsUsed, ms }` and posts
  `cyber-escape:solved` to the host app.
- `story2.js`: on `challenge:solved` with `id === 2`, close the terminal, fade to black and open Scene 03
  (same hand-off as `story.js` → `story2.html`). Until Scene 03 exists, show an end card: "SCENE 03 · coming soon".

## 2.6 Verification
Same as Challenge 01: `sha256Upper()` in `terminal/shell.js` (trim + upper-case, Web Crypto). The answer is
compared as a hash; the plaintext is never in the shipped code. The ciphertext *is* in the code, which is fine: decrypting it is
the game. `crypto.subtle` needs `https` or `localhost`.

## 2.7 Testing
- **Playwright** (as for beat E): open `story2.html`, click **OPEN DECK TERMINAL**, wait for the owl, advance the
  dialogue, then run the walkthrough (1.4) and assert:
  - `base64 -d ~/owl.msg` prints a header containing `key: #####` and `to: nour`;
  - `vigenere -k MOCHI` on line 3 prints `FLIES-AT-DUSK`;
  - `7z x -pFLIES-AT-DUSK LAST_BACKUP.7z` prints `Everything is Ok` and fires `challenge:solved` with `id: 2`;
  - `curator` ×5 prints the 5 hints in order;
  - `cat ~/tools/tabula.txt` lines are ≤ 57 columns.
- **Unit:** `vigenere(vigenere(x, k, 1), k, -1) === x` for mixed case and punctuation; a key with digits ignores them; the
  crib table in 1.3 (`Zcwy`−`Nour` = `MOCH`).
- **Playtest:** two people who haven't seen this doc. Target is a solve in under 15 min with 3 hints or fewer. Watch whether
  they connect "to: nour" with the first word. If not, move hint 4 earlier or bold `to: nour` in the header.

## 2.8 Task breakdown

| Task | Owner | Est. |
|---|---|---|
| New header + regenerate `OWL_MSG_B64` (2.2) | Dev / writer | 15 min |
| README notes + generated `tabula.txt` (2.3) | Dev | 20 min |
| New Curator hints (2.4) | Writer | 10 min |
| Success sequence + hand-off / end card (2.5) | Dev | 1 h |
| Archive listing contents (with Scene 03) | Writer | 30 min |
| Playwright test + playtest + hint tuning (2.7) | QA / any | 45 min |

**Acceptance criteria**
- [ ] `owl.msg` decodes to a header with **no usable key** (`#####`), `to: nour` and `cipher: blaise`.
- [ ] The key can be recovered from the message alone (crib `Nour`), with `tabula.txt` and the README notes as the only help.
- [ ] `vigenere -k MOCHI` (and `MOCHI1703`) decrypts all three lines; the answer is not in the code in plaintext.
- [ ] 5 Curator hints in order; the first is a red herring.
- [ ] Solving plays the Curator beats and dispatches `challenge:solved { id: 2 }` (+ `postMessage` to the host app).
- [ ] The video render (`node render.mjs --page story2.html`) is unchanged.

---

### Open questions
- What exactly is in `LAST_BACKUP.7z`? The success listing (1.7) and Scene 03 depend on it.
- Should the toolkit include a `crib` helper (`crib <cipher> <guess>` → key letters) for younger players, or is the
  tabula enough? Current choice: tabula only, so the attack is done by the player.
- Should using an outside solver (dCode's automatic Vigenère cracker) be "allowed"? It solves layer 2 without the
  crib. That's fine for a jam; for a scored mode, consider a longer key or a shorter message.
