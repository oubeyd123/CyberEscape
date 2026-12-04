# Challenge 01: "The Door Nobody Opened"

| | |
|---|---|
| **Scene** | 01 · The Hall of Years (illustrated version, `scene1-video/story.html`) |
| **Where** | Sealed door **2041** and its keypad (`scenes/imq/scene_3.jpg`) |
| **Categories** | Digital forensics (hidden files, shell history, image metadata) → brute force |
| **Difficulty** | Easy–medium · ~8–15 min · no prior CTF experience needed |
| **Player tool** | An in-game Linux-like terminal (xterm.js) connected to the keypad's maintenance port |
| **Answer** | ⚠️ SPOILER: `MOCHI1703` · SHA-256 `a2f8901ef8162ecd087bc6c77f9af53509ea2471e0d1b0094dcff243801ef060` |

> Lore hook already planted in the scene: the keypad screen says **`lockout: DISABLED`**, the Curator's
> fun fact says **81% of breaches began with a weak password**, and **48,213 failed attempts** show looters
> guessed by hand. The challenge pays all three off: a weak, personal password, no lockout,
> and a search space that is tiny **once you know where to look**.

---

# PART 1: How the challenge plays out

## 1.1 The pitch (player's view)
The looters threw 48,213 random guesses at the keypad. Nour does something different and plugs a
salvaged deck into the keypad's **maintenance port**. A terminal opens on the keypad's controller,
**MuseOS**. Somewhere on that half-dead machine, the museum's head of security left traces of how
they chose the door code. The player digs through the file system, rebuilds the password rule from
what was left behind, narrows it to a few dozen candidates, and lets the door's own maintenance
tool try them all.

## 1.2 Story beats

| # | Beat | What the player sees |
|---|---|---|
| 0 | **Trigger** | After the last line of Scene 01, the Challenge 01 card appears. A new button, **[ CONNECT TO MAINTENANCE PORT ]**, sits next to the password field. |
| 1 | **Jack-in** | Short glitch transition. A CRT-style terminal window slides up over the keypad close-up. Boot text scrolls by. |
| 2 | **Recon** | Player explores with `ls`, `cat`, `cd`. They find the door log, the password policy, and a staff home folder. |
| 3 | **Hidden traces** | `ls -a` reveals dotfiles. `.bash_history` shows the staff member hid a photo of their cat in a hidden folder, then wrote something into its metadata. |
| 4 | **Hidden image metadata** | `exif` on the hidden photo reveals the password **rule** and a date whose day is corrupted. That gives a **range** of 31 candidates. |
| 5 | **Brute force** | The door's maintenance tool accepts a pattern. With lockout disabled, `doorctl brute "MOCHI{01..31}03"` tries all of them and the door accepts one. |
| 6 | **Payoff** | Keypad turns green, the counter freezes at 48,213 + the player's attempts, the Curator glitches: *"Access… granted. You are the first in fifty years."* → Scene 02. |

## 1.3 The world inside the terminal

The player logs in as `guest` on host `keypad-2041`. File system (✱ = hidden, needs `ls -a`):

```
/
├── etc/
│   ├── motd                         welcome banner + "type 'help'"
│   └── doorctl.conf                 password policy & lockout setting
├── home/
│   ├── guest/
│   │   └── README.txt               "Maintenance shell. Be gentle."
│   └── y.morel/                     head of security (world-readable: misconfigured!)
│       ├── todo.txt
│       ├── pictures/
│       │   └── staff_party_2040.jpg red herring (normal EXIF)
│       ├── ✱ .bash_history           shows the photo being hidden + metadata edited  ← breadcrumb
│       └── ✱ .private/
│           └── ✱ .mochi.jpg          hidden image: rule + corrupted date in its EXIF  ← key clue
├── opt/exhibits/
│   ├── 2030.txt                     lore (water harvesters)
│   └── 2037.txt                     lore (the Collapse)
└── var/log/
    ├── door2041.log                 password changes, lockout disabled, failed attempts
    └── curator.log                  lore/foreshadowing (the Curator's anomalies)
```

### Key file contents

**`/etc/motd`**
```
MuseOS 4.1 · keypad-2041 · MAINTENANCE MODE
Unauthorized access is logged. (Logging service: OFFLINE since 2041-06-02)
Type 'help' for available commands.
```

**`/etc/doorctl.conf`**
```
# doorctl configuration, restricted exhibit 2041
PASSWORD_FORMAT = [A-Z]+[0-9]{4}     # letters then 4 digits (policy MS-7)
LOCKOUT_AFTER   = 0                  # 0 = disabled (maintenance mode)
RATE_LIMIT      = 10/s
ADMIN           = y.morel
```

**`/var/log/door2041.log`** (excerpt)
```
2041-03-14 08:02:11  PASSWORD CHANGED by y.morel  (policy MS-7: OK)
2041-03-14 08:02:12  maintenance mode ENABLED · lockout DISABLED
2041-06-02 23:59:58  power loss
2041-06-02 23:59:59  ███ CURATOR OVERRIDE ███
2043-09-11 14:20:07  FAILED attempt (1)
...
2091-11-30 17:45:02  FAILED attempt (48213)
```

**`/home/y.morel/todo.txt`**
```
- rotate the 2041 door code (MS-7 says every 30 days... sure)
- buy food for Mochi
- ask IT why the Curator keeps announcing "fun facts" at 3am
```

**`/home/y.morel/.bash_history`** ✱
```
cd ~
doorctl passwd
mkdir .private
mv pictures/mochi.jpg .private/.mochi.jpg
exiftool -@ note.args .private/.mochi.jpg
rm note.args
ls -a .private
exit
```
*(Reading: they changed the door code, moved the cat photo into a hidden folder under a hidden name,
wrote something into its metadata from an arguments file, and deleted that file. The secret is now
only in the photo's metadata.)*

**`exif /home/y.morel/.private/.mochi.jpg`** (alias `exiftool`)
```
File Name          : .mochi.jpg
Camera Model       : Pixel 31
Image Description  : Mochi's first day home ♥
User Comment       : door 2041 = her name in CAPS + the day she came home (DDMM)
Date/Time Original : 2040:03:?? 18:42:07   [CORRUPTED: 2 bytes unreadable]
GPS Position       : (stripped)
```
`cat .mochi.jpg` prints JPEG garbage; `file .mochi.jpg` → `JPEG image data, Exif standard`.
`exif pictures/staff_party_2040.jpg` shows normal, complete metadata (red herring: nothing hidden there).

So:
- From the **User Comment**: the rule is name in caps + DDMM. The **name** is in the description (Mochi → `MOCHI`).
- From the **Date/Time Original**: the **month** is 03, the **day** is unknown. That leaves days 01–31, so **31 candidates** from `MOCHI0103` to `MOCHI3103`.

### `doorctl`: the door's maintenance tool
```
$ doorctl --help
doorctl status            show door state
doorctl try <password>    attempt one password
doorctl brute <pattern>   try every password matching a pattern (maintenance mode only)
                          pattern supports ranges:  ABC{01..31}  and lists:  {RED,BLUE}7
```
- `doorctl status` shows `LOCKED · lockout: DISABLED · failed attempts: 48,213`.
- `doorctl try X` uses one attempt. On failure the counter goes up (and the counter on the card goes up too). Every 3rd failure triggers a Curator quip.
- `doorctl brute "MOCHI{01..31}03"` prints attempts at ~10/s (the RATE_LIMIT from the config):
  ```
  [ 1/31] MOCHI0103 ... denied
  [ 2/31] MOCHI0203 ... denied
  ...
  [17/31] MOCHI1703 ... ACCEPTED ✔
  >> DOOR 2041 UNLOCKED
  ```
- **Guard rail:** brute refuses patterns over 10,000 candidates (`pattern too broad: 456,976 candidates; narrow it down first`). This blocks blind brute force and makes the forensics necessary.

## 1.4 Intended solve path (walkthrough)
```
guest@keypad-2041:~$ cat /etc/motd
guest@keypad-2041:~$ ls /var/log            → door2041.log, curator.log
guest@keypad-2041:~$ cat /var/log/door2041.log   → y.morel changed it; lockout disabled
guest@keypad-2041:~$ cat /etc/doorctl.conf  → format: letters + 4 digits
guest@keypad-2041:~$ cd /home/y.morel
guest@keypad-2041:/home/y.morel$ ls         → todo.txt pictures   (todo mentions Mochi)
guest@keypad-2041:/home/y.morel$ ls -a      → .bash_history .cache ...
guest@keypad-2041:/home/y.morel$ cat .bash_history   → photo hidden in .private/, metadata edited
guest@keypad-2041:/home/y.morel$ ls -a .private      → .mochi.jpg
guest@keypad-2041:/home/y.morel$ exif .private/.mochi.jpg → rule (CAPS name + DDMM), March 2040, day corrupted
guest@keypad-2041:/home/y.morel$ doorctl brute "MOCHI{01..31}03"   → ACCEPTED at MOCHI1703
```
Alternative valid paths: `find / -name "*.jpg"` (finds the hidden image too), `find / -name ".*"`,
or running `exif` on every picture. A player can also type the
answer straight into the keypad card's password field: **both inputs are checked the same way**.

## 1.5 Curator hints (the "Ask the Curator" button or the `curator` command)
Hints unlock in order. Each one costs nothing but is logged for the end-of-game score (optional).

| # | Hint (in the Curator's glitchy voice) | Nudges towards |
|---|---|---|
| 1 | "Staff always hid the things they wanted to keep. Even from me. *Especially* from me." | `ls -a` |
| 2 | "Your kind type everything twice. Once to remember… and once to forget. The forgetting is in the history." | `.bash_history` |
| 3 | "They hid the cat where only careful eyes would look. Photographs remember more than people do." | `exif .private/.mochi.jpg` |
| 4 | "This door never learned to say 'stop'. Thirty-one doors are fewer than forty-eight thousand." | `doorctl brute` with a range |

## 1.6 Feedback, failure and fun
- **Unknown command** → `command not found: X. Try 'help'.` (no dead ends).
- **Brute too broad** → explains the size and suggests narrowing.
- **Wrong manual guesses** → counter increases: `failed attempts: 48,214`. Curator: *"Another one. How original."*
- **`rm`, `sudo`, `shutdown`** → in-character refusals (`sudo: guest is not in the sudoers file. This incident will be reported… to no one.`).
- **Easter eggs:** `cat /var/log/curator.log` (foreshadows the Curator's role in the Collapse), `whoami` → `guest (actually: Nour)`, `cowsay` → a museum-themed quip.
- **Exit:** `exit` or the ✕ closes the terminal without losing state (cwd, history, revealed files).

## 1.7 Success sequence
1. Terminal prints `>> DOOR 2041 UNLOCKED`, waits 1 s, slides away.
2. Back on the keypad close-up: the red LED/display turns **green**, a heavy *clunk*, and the door's
   seam glows (reuse `FX.door` glow, recoloured).
3. New dialogue beats (same Enter-to-advance system):
   - **CURATOR:** "Access… granted. Visitor count: 1. Visitors *inside*: 0… for now."
   - **NOUR:** "Forty-eight thousand guesses. They never once asked the door how it wanted to be opened."
4. Fade to black → **Scene 02** (behind door 2041, TBD).

## 1.8 Why it's a good CTF challenge (for the jury)
- It covers real **digital forensics** ideas: hidden files and folders, shell history, and data hidden in image (EXIF) metadata.
- It teaches a real security lesson: **personal info + a predictable format + no lockout = brute-forceable**.
  This ties to the Curator's "weak password" fact.
- **Brute force is justified, not blind.** The tool refuses huge search spaces, so the forensics work is required.
- **It's built into the story:** every clue is in-world (a staff member, their cat, the door's own tool).

---

# PART 2: Technical implementation & integration plan

## 2.1 Architecture

```
story.html / story.js           (existing: illustrated scene, Enter-to-advance)
   │  at END_HOLD → shows challenge card  ──► [CONNECT] button
   ▼
challenge/challenge1.js          glue: opens terminal, owns state, verifies answers,
   │                              dispatches 'challenge:solved', plays success beats
   ├── terminal/terminal.js      xterm.js + fit addon, line editor, history, tab-completion
   ├── terminal/shell.js         command parser + command table (ls, cd, cat, file, exif, find, doorctl…)
   ├── terminal/vfs.js           tiny virtual file system (paths, hidden, binary, metadata)
   ├── challenge/fs-challenge1.js  the file tree & file contents for this challenge (data only)
   └── challenge/verify.js       SHA-256 check (Web Crypto), optional server check
```
Everything stays **client-side and static**, so it runs from `serve.mjs`, and later from the main app,
with no backend required. An optional `/api/verify` endpoint is described in 2.8.

## 2.2 Dependencies
```bash
cd scene1-video
npm i @xterm/xterm@6 @xterm/addon-fit@0.11
```
| Package | Version (checked) | Import path (served by `serve.mjs`) |
|---|---|---|
| `@xterm/xterm` | 6.0.0 | `/node_modules/@xterm/xterm/lib/xterm.mjs` + CSS `/node_modules/@xterm/xterm/css/xterm.css` |
| `@xterm/addon-fit` | 0.11.0 | `/node_modules/@xterm/addon-fit/lib/addon-fit.mjs` |

Add both to the import map in `story.html`:
```html
<link rel="stylesheet" href="/node_modules/@xterm/xterm/css/xterm.css">
<script type="importmap">{ "imports": {
  "@xterm/xterm": "/node_modules/@xterm/xterm/lib/xterm.mjs",
  "@xterm/addon-fit": "/node_modules/@xterm/addon-fit/lib/addon-fit.mjs"
}}</script>
```

## 2.3 Virtual file system (`terminal/vfs.js` + data file)
Data is a plain nested object, so writers can edit clues without touching code:
```js
// challenge/fs-challenge1.js
export default {
  '/etc/motd':              { text: 'MuseOS 4.1 · keypad-2041 ...' },
  '/etc/doorctl.conf':      { text: '...' },
  '/home/y.morel/todo.txt': { text: '...' },
  '/home/y.morel/.bash_history': { text: '...' },                 // hidden: name starts with '.'
  '/home/y.morel/.private/.mochi.jpg': {                           // hidden folder + hidden name
    binary: true, mime: 'JPEG image data, Exif standard',           // cat → noise
    exif: { 'Camera Model': 'Pixel 31', 'Image Description': "Mochi's first day home ♥",
            'User Comment': 'door 2041 = her name in CAPS + the day she came home (DDMM)',
            'Date/Time Original': '2040:03:?? 18:42:07   [CORRUPTED: 2 bytes unreadable]',
            'GPS Position': '(stripped)' } },
  '/home/y.morel/pictures/staff_party_2040.jpg': { binary: true, mime: 'JPEG image data, Exif standard',
    exif: { 'Camera Model': 'Pixel 31', 'Image Description': 'Staff party, east wing',
            'Date/Time Original': '2040:12:19 21:03:55' } },
  // ... red herrings & lore files
};
```
`vfs.js` builds a tree from these paths (directories are implied) and exposes:
`resolve(cwd, path)`, `list(dir, {all})`, `read(path)`, `stat(path)`, `isDir(path)`, `walk(dir)` (for `find`/`grep -r`).
- **Hidden** = basename starts with `.`; `ls` omits them unless `-a`.
- **Binary files (images):** `cat` prints deterministic pseudo-random noise. The metadata is **only**
  readable with `exif`/`exiftool`. The noise deliberately doesn't include the User Comment, so the metadata tool is the only way in.
- **Fake metadata** for `ls -l`/`stat`: owner, perms (`drwxr-xr-x y.morel`), size, mtime (2041-03-14).

## 2.4 Shell (`terminal/shell.js`)
- **Parsing:** split on whitespace, respecting `"quotes"` and `'quotes'`. Support `~`, `.`, `..` and absolute or relative paths. Optionally support one `|` (only `cat x | grep y` and `exif x | grep y`).
- **Command table:** `{ name: { usage, run(args, ctx) → string | AsyncIterable<string> } }`. Async output lets `brute` stream lines with a delay.

| Command | Behaviour |
|---|---|
| `help` | list commands (not the hidden easter eggs) |
| `ls [-a] [-l] [path]` | list; `-a` shows dotfiles |
| `cd`, `pwd` | navigate; `cd` alone → `~` (= `/home/guest`) |
| `cat <file>` | text, or noise for binaries |
| `file <file>` | type (`ASCII text`, `JPEG image data, Exif standard`) |
| `exif` / `exiftool <file>` | metadata block, or "no EXIF data" |
| `stat <path>` | fake inode info |
| `find <dir> [-name pattern]` | glob `*` / `?` on basenames, includes hidden |
| `grep [-r] [-i] <text> [path]` | search text files only (not image metadata) |
| `history` | the player's own command history |
| `whoami`, `hostname`, `date`, `clear`, `exit` | small flavour commands |
| `curator` | next unlocked hint (same as the button) |
| `doorctl status \| try <pw> \| brute <pattern>` | the door tool (see 2.5) |
| `sudo`, `rm`, `shutdown`, `cowsay` | in-character refusals / easter eggs |

- **Line editor (`terminal/terminal.js`):** handles printable keys, Backspace, ←/→, ↑/↓ for history, Tab
  completion (commands + paths in cwd), Ctrl+C (cancels a running brute), and Ctrl+L (clear).
  Prompt: `guest@keypad-2041:~$` in amber, errors in red, the Curator in cyan (ANSI colours).
- **Mobile:** xterm needs a focusable textarea. Add a row of tappable quick-command chips (`ls -a`, `cat`, `exif`, `doorctl`) under the terminal on touch devices.

## 2.5 `doorctl brute` (pattern expansion)
```js
// "MOCHI{01..31}03" → ['MOCHI0103', ..., 'MOCHI3103']
function expand(p) {
  const m = p.match(/\{([^{}]+)\}/);
  if (!m) return [p];
  let opts;
  const r = m[1].match(/^(\d+)\.\.(\d+)$/);
  if (r) { const w = r[1].length, a = +r[1], b = +r[2];
           opts = Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => String(a <= b ? a + i : a - i).padStart(w, '0')); }
  else opts = m[1].split(',');
  return opts.flatMap(o => expand(p.slice(0, m.index) + o + p.slice(m.index + m[0].length)));
}
```
- Count candidates *before* expanding (product of range sizes). If the count is over 10,000, refuse with the size.
- Stream each attempt every 100 ms (`RATE_LIMIT 10/s`), with Ctrl+C to abort. Verify each candidate with `verify()`.
- Each denied candidate adds 1 to the shared `failedAttempts` counter, so the counter visibly climbs during brute.

## 2.6 Verification (`challenge/verify.js`)
```js
const ANSWER_SHA256 = 'a2f8901ef8162ecd087bc6c77f9af53509ea2471e0d1b0094dcff243801ef060';
export async function verify(candidate) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(candidate.trim().toUpperCase()));
  const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  return hex === ANSWER_SHA256;
}
```
- The plaintext answer never appears in shipped code. The clues are in the VFS data, which is fine because finding them is the game.
- **Note:** `crypto.subtle` needs a secure context. `http://localhost` qualifies; a LAN IP over plain HTTP does **not**. Deploy over HTTPS (GitHub Pages, Netlify, or the main app).
- Normalise input (`trim`, uppercase) so `mochi1703` is accepted from the card too.

## 2.7 Integration with the existing scene (`story.js` / `story.html`)
Current behaviour: in interactive mode the scene holds at `END_HOLD` with the static Challenge 01 card.

**Changes:**
1. **`story.html`**
   - Card: make `#cardIn` a real `<input>` (keep the styling), add an id to **SUBMIT** and **ASK THE CURATOR**, and add a new **CONNECT TO MAINTENANCE PORT** button.
   - Add a hidden `<div id="term-wrap">` overlay inside `#stage` (CRT frame, header bar "keypad-2041 · maintenance", ✕ close), with `#term` inside for xterm.
   - Add the xterm CSS and import-map entries from 2.2.
2. **`story.js`** (interactive mode only; capture mode untouched)
   - Expose a tiny state machine: `mode = 'story' | 'challenge' | 'solved'`.
   - At `END_HOLD`: `mode = 'challenge'`, enable the card's pointer events (the stage click-to-advance must ignore clicks inside the card/terminal), and stop Enter from replaying.
   - Listen for `document.addEventListener('challenge:solved', …)` → `mode = 'solved'`, then play the success beats (1.7). Implement these as extra `LINES` appended after `END_HOLD` with a new shot `{ img: 'ante', fx: 'doorOpen' }` (LED green, cyan seam glow, small camera push), then fade out.
   - Add `FX.doorOpen` (copy of `FX.ante(t, true)` with a green LED and an expanding cyan seam glow).
3. **`challenge/challenge1.js`**
   - `export function mountChallenge1({ stage, card, onSolved })`: wires the card input, the Submit button (→ `verify`), the hint button (→ next hint, shown in the dialogue box styled as CURATOR), and the Connect button (→ open terminal).
   - Owns shared state: `{ failedAttempts: 48213, hintsUsed: 0, solved: false, termHistory: [], cwd }`.
   - Persists state to `localStorage['cyber-escape:c1']`, so a refresh doesn't lose progress.
   - On success: `document.dispatchEvent(new CustomEvent('challenge:solved', { detail: { id: 1, attempts, hintsUsed, ms } }))`.
4. **`serve.mjs`**: no change needed if the runtime JS lives under `scene1-video/` (recommended; this
   design doc stays in the top-level `/challenge` folder). `/node_modules` is already served.
5. **`render.mjs` / video:** unaffected (`?capture=1` skips interactive code).

**Proposed file layout after integration:**
```
scene1-video/
├── story.html            (+ card input, terminal overlay, import map)
├── story.js              (+ mode state machine, success beats, FX.doorOpen)
├── terminal/
│   ├── terminal.js       xterm setup, line editor, colours
│   ├── shell.js          parser + commands
│   ├── vfs.js            virtual file system
│   └── terminal.css      CRT frame, overlay, mobile chips
└── challenge/
    ├── challenge1.js     glue (card, terminal, hints, events, persistence)
    ├── fs-challenge1.js  file tree + contents (writers edit this)
    ├── hints-challenge1.js  Curator hint lines
    └── verify.js         SHA-256 check
```

## 2.8 Optional: server-side check
For the jury's "submit and verify" requirement, the client check is enough. If the main app has a
backend, add `POST /api/verify { challenge: 1, answer }` → `{ ok }`, comparing the SHA-256 server-side,
and call it from `verify()` with the client hash as an offline fallback. This keeps the answer
hash out of the client entirely if wanted.

## 2.9 Integration into the main Nuit de l'Info app
- The challenge must live in a **"Cyber Escape Challenge" section of the main app**. Plan: the main app gets a
  route/page `/cyber-escape` that embeds the game (`story.html`) in an `<iframe>`, or mounts the modules
  directly if it uses the same stack.
- Communication with the host app: on solve, `window.parent.postMessage({ type: 'cyber-escape:solved', id: 1 }, '*')`,
  so the main app can show a badge or score.
- All asset paths are root-relative today (`/imq/`, `/node_modules/`). When embedding under a sub-path,
  switch to relative paths, or bundle with Vite (`vite build`), which also tree-shakes xterm.

## 2.10 Testing
- **Automated (Playwright, like `render.mjs`):** open `story.html`, press Enter through the scene, click Connect,
  type the walkthrough commands (1.4), and assert `>> DOOR 2041 UNLOCKED` and the `challenge:solved` event.
  Also test: a wrong card answer increments the counter, a broad brute pattern is refused, and Ctrl+C aborts brute.
- **Unit:** `expand()` (ranges, padding, lists, nesting), the VFS `resolve()` (`..`, `~`, trailing `/`), and `verify()`.
- **Playtest:** two people who haven't seen this doc. Target is a solve in under 15 min with 2 hints or fewer. Note where they get stuck and tune the hints.

## 2.11 Task breakdown (team of 6, night of the event)

| Task | Owner | Est. |
|---|---|---|
| Install xterm, terminal overlay + CRT styling, line editor (history, tab, Ctrl+C) | Dev A | 2 h |
| VFS + shell commands (`ls/cd/cat/file/exif/find/grep/stat`) | Dev B | 2.5 h |
| `doorctl` (status/try/brute, expansion, rate, guard rail) + `verify.js` | Dev C | 1.5 h |
| Glue: card input, hint button, events, localStorage, success beats, `FX.doorOpen` | Dev D | 2 h |
| Write all file contents, lore files, Curator hints/quips (from 1.3 / 1.5) | Writer | 1.5 h |
| Playwright test + playtest + hint tuning | QA / any | 1 h |

**Acceptance criteria**
- [ ] The terminal opens from the Challenge 01 card and closes without losing state.
- [ ] The intended path (1.4) solves it; `brute` over 10,000 candidates is refused.
- [ ] Card input and terminal both verify via SHA-256; the plaintext answer is not in the code.
- [ ] The failed-attempts counter is shared and climbs on wrong tries and brute denials.
- [ ] 4 progressive Curator hints work from both the button and the `curator` command.
- [ ] Solving plays the success beats and dispatches `challenge:solved` (+ `postMessage` to the host app).
- [ ] The video render (`node render.mjs --page story.html`) is unchanged.

---

### Open questions
- Should hints affect a score (e.g. −10% per hint) shown at the end of the mission?
- Should the brute output show the door's rate-limit "heat" (a small animated gauge) for extra drama?
- `scenes/01-hall-of-years.md` currently describes the ink-style version (rooms 2033–2035, door 20██).
  The illustrated version (rooms 2030 and 2037, door 2041) is the one going forward, so that scene file should be updated to match.
