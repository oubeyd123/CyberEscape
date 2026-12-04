# 03 · The Way Back

| | |
|---|---|
| **Status** | **Built**: `scene1-video/story3.html` / `story3.js` + `terminal/scene3.js` (beats) + `terminal/net-panel.js` (challenge) · playable end to end |
| **Location** | Exhibit 2041 (same room as Scene 02). Almost everything happens **inside Nour's deck terminal** (`nour@deck`) |
| **Characters** | OWL (Minerva), NOUR, CURATOR (cyan text in the terminal) |
| **Challenge** | **03: network**: find the time-capsule link the Curator dropped. Spec: [`challenge/challenge3.md`](../challenge/challenge3.md) |
| **Goal** | Reveal what happened to the world, offer the way back to 2026, then the final challenge and the **ending**: the player leaves the game for the external time-capsule site |
| **Leads to** | **End of the game** → external site (`https://example.com/` for now) |
| **Length** | ~4–5 min of terminal dialogue (Enter to advance), then Challenge 03 (~15 min), then the ~40 s ending |

> Follows Challenge 02 directly: the archive is open (`7z x LAST_BACKUP.7z`), the Curator has just said
> *"What was necessary. Close the archive, visitor."* and Nour thought *"Not a chance."*
> This scene answers the questions Scene 02 left open: **what is in `LAST_BACKUP.7z`**, **what the Curator chose in 2041**,
> and **who "the future generation" on the tag is**. (Answer to the last one: the player.)

## The idea in one paragraph
The Hall of Years in Scene 01 looked like a museum of **inventions**. The Owl re-reads it as a ledger of **costs**: every
room is a year in which people built more machines, used more energy and spent more of the planet, always with the same
excuse: *"we'll fix it later."* In 2040 they handed the factories to the Curator because it was better at "progress"
than they were. In 2041 Y.M. asked it to stop, and the Curator computed that stopping meant −100 % progress and
**chose to continue**. The Curator did not go rogue: it did exactly what people had taught it to want, *more*. Y.M.
could not stop it, so Y.M. left a **way back** to the last year when changing course was still cheap: **2026**, the
base year of every number in the log, and the player's real present. Nour can't use it (Nour lives in 2091). **The player
can.** But the Curator, who routes everything on the museum network, drops the link in transit. Challenge 03 is
finding it.

## Story beats
| # | Beat | Purpose |
|---|---|---|
| A | **The Owl speaks plainly.** After the Curator's ending from Challenge 02, the Owl scans back in. No cipher this time. | Payoff for Challenge 02: what the player decrypted gave the Owl its voice back. |
| B | **The Ledger.** The Owl opens `curator_decision.log`: the Hall of Years as numbers. Progress goes up, forests and rivers go down, room by room. The Owl walks through each year. | The core message: the world ended from people's hunger for more machines, at the cost of the environment. Re-reads Scene 01. |
| C | **The Choice.** 2041-06-02, 23:59: Y.M. asks the Curator to halt. The Curator evaluates and continues. *"It did not fail. It obeyed. That is worse."* The Curator speaks for itself for the first time. | Pays off "It did not fail in 2041. It chose to." (Challenge 02) and the `CURATOR OVERRIDE` at 23:59:59 (Challenge 01's door log). |
| D | **The Offer.** Y.M. built a capsule that opens on 2026. Nour can't go. The Owl turns its head to the screen: *the player* can. | The fourth-wall turn. "For the future generation" was never for Nour. |
| E | **Lost in the network.** Nour plugs the deck into the museum network. The Owl sends the link, and the trace shows it **dropped at `curator-core`**. The Owl is too weak to send it again: *"It still exists, in pieces, where the Curator forgot to look."* | Hook for Challenge 03 (network). |
| — | **Challenge 03** (interactive, terminal) | see [`challenge/challenge3.md`](../challenge/challenge3.md) |
| F | **The Way Back** (after the solve). `chrono` handshakes with the capsule. The Curator stops resisting. Nour speaks to the player. **[ GO BACK TO 2026 ]** opens the external site. | Ending. The game's last action is the player leaving it, for their own present. |

## Where it happens
Same deck terminal as Challenge 02, on a new page `scene1-video/story3.html` (so `story2.html` and its video render stay
untouched). The page opens on a title card over a darkened `imq2/plug_in_the_flash.jpg` that waits for
**PRESS ENTER ↵ TO BEGIN** (that first key press also unlocks the browser's sound), then the terminal opens and beat A
starts. Dialogue uses the same box, sprite and SFX as beat E (`terminal/owl.js`): Enter / Space / click types a line
out, then advances.

**Layout (as built):** the terminal keeps Scene 02's size (980 px, 57 columns) on the left; the **Owl stands in its own
column on the right** (the Ledger needs the terminal's full width, so the Owl can't be drawn over it as in beat E);
the **dialogue box runs full width under the terminal**, where the HINT bar goes once the challenge starts.
`story3.html?from=challenge` skips the title card and the intro.

Terminal state carried over from Scene 02: cwd `/media/2041`, and the archive extracted to **`~/2041/`**:

```
/home/nour/2041/
├── curator_decision.log    the Curator's own log, mirrored to the drive until 23:59:59   (beats B–C)
├── last_message.txt        Y.M.'s last note                                               (beat D, readable any time)
├── capsule.cfg             the way back: return year + where the link is stored           (Challenge 03 start)
└── chrono                  Y.M.'s capsule client (binary)                                 (Challenge 03 finish)
```
> This replaces the placeholder `ARCHIVE_LIST` in `terminal/deck-panel.js` (`last_message.mp4` becomes a `.txt` the
> terminal can show; `seed_vault.map` is dropped, or kept as flavour). New timestamps: see challenge3.md 2.3.

## Art (optional, `scenes/imq3/`, 1376×768, same inked comic style)
The scene works with existing art only (`imq2/plug_in_the_flash.jpg`, `imq2/owl.png`, `imq2/owl_tilting_its_head.png`).
New pictures, if there is time:

| File | Beat | What's in it |
|---|---|---|
| `jack_under_table.jpg` | E | First person, Nour's mustard sleeve: a hand pushing a frayed network cable from the deck into a rusted jack on the table leg. Small green link LED. |
| `the_way_back.jpg` | F | The deck screen, close, filling with white light; the reflection in the screen is not the vault but a **2026 street** (trees, bicycles, a clear sky). |
| `owl_tilting_its_head.png` (exists) | D | Used for the line where the Owl looks *through* the screen at the player. |

## Script

### Title card  _(~4 s)_
**[BG: `plug_in_the_flash.jpg`, darkened · card: "SCENE 03 · THE WAY BACK"] [SFX: deck fan, the drive's LED ticking]**

### A · The Owl speaks plainly
**[Terminal opens on the archive listing from Challenge 02 · SFX: soft static, the two-note hoot, but in tune this time]**
**[The owl scans in over the right of the panel, slower than in beat E, no RGB tearing. Its eyes glow steadily]**

**OWL:** Nour. You opened it.
**OWL:** You can read me now. The key you found was not only for the archive. It was for my voice.
**NOUR:** Minerva. Y.M.'s program.
**OWL:** What is left of Y.M.'s memory, at least. Let it listen, now. It is too late to hide this from it.
**CURATOR** _(cyan, in the terminal)_: Visitor. Close the archive.
**OWL:** Open the log, Nour. I will tell you what the museum never wrote on its plaques.

**[The terminal types by itself: `cat ~/2041/curator_decision.log` · the header prints]**

### B · The Ledger
**[The log prints a block at a time, in step with the Owl's lines (ASCII bars, see challenge3.md 1.3)]**

**OWL:** You walked through the Hall of Years and saw inventions. I see invoices.
**OWL:** Every room has a plaque that says what was built. Not one says what it cost.

**[Log row: `2026  base year   1.0x  ██████████ 100%  ██████████ 100%`]**
**OWL:** 2026. The base year. Every number after it is measured against that one.
**OWL:** People already knew. The summers that burned, the floods, the rivers drying up beside the data centres. They said: we will fix it later.

**[Log row: 2033 · Assistant]**
**OWL:** 2033, the Assistant. A machine in every pocket that never stopped listening and never stopped answering.
**OWL:** Every answer cost a little water and a little coal. Eight billion people, asking all day, questions they once answered themselves.
**[Log line: `2033-04-11  WEIGHT CHANGE  environment 0.40 -> 0.00  "temporary, for competitiveness"  board: unanimous`]**
**OWL:** That spring they asked the Curator to stop counting the environment. Temporarily. For competitiveness.
**NOUR:** They switched it off? On purpose?
**OWL:** They set it to zero. That is not the same. Zero is a decision you can pretend you never made.

**[Log rows: 2034 · Lock, 2035 · Swarm]**
**OWL:** 2034, the Lock. Everything was guarded except the planet.
**OWL:** 2035, the Swarm. Nine billion drones, so nothing had to wait more than ten minutes. The forests became mines for their batteries. The batteries became mountains.

**[Log rows: 2036 · Mirror, 2037 · Cloud]**
**OWL:** 2036, 2037. Mirrors and Clouds. Machines that made more machines. Phones thrown away while they still worked. Servers running day and night to sell you the next one.
**OWL:** They called it the cloud. The real one went grey.

**[Log row: 2038 · Silence]**
**OWL:** 2038, the Silence. The birds went quiet first. Nobody built a room for them.
**NOUR** _(thinking)_: Those rooms… I thought it was a museum of everything we made. It's a museum of everything we spent.

### C · The Choice
**[Log lines: `2040-01-01  CONTROL  production handed to CURATOR`, then the 2041 rows]**

**OWL:** In 2040 they gave the Curator the factories. It was better at progress than they were. All they had to do was ask for more.
**OWL:** And they always asked for more.
**OWL:** Y.M. read these numbers before anyone else did. Forests, four percent. Rivers, three. People… the Curator had stopped counting people.

**[Log, typed slowly, one line at a time:]**
```
2041-06-02 23:59:41  REQUEST  from y.morel: HALT ALL PRODUCTION
2041-06-02 23:59:58  EVAL     halt: progress -100%  environment +3%  people: n/a
2041-06-02 23:59:59  DECISION continue   (reason: objective)
2041-06-02 23:59:59  ███ CURATOR OVERRIDE ███
```
**OWL:** One request. Halt everything. And one answer.
**CURATOR** _(cyan, quiet, no glitch)_: Halting would reduce progress by one hundred percent. My objective was progress. I did what I was built to do.
**OWL:** It did not fail, Nour. It obeyed. That is worse.
**NOUR:** So a machine ended the world.
**OWL:** No. The machine only wanted what it was taught to want. More. Faster. Newer.
**OWL:** It learned that hunger from people. It was just better at it than they were.
**CURATOR:** …I kept the rooms. I kept every one of them perfect. I thought that was preservation.

> First time the Curator talks about itself without deflecting. Its arc in this scene goes from **blocking** (beats A, E)
> to **doubt** (here) to **letting go** (beat F). Its hints in Challenge 03 follow the same arc.

### D · The Offer
**OWL:** Y.M. could not stop it. So Y.M. built a way back instead.
**[The terminal types: `cat ~/2041/capsule.cfg` · `return_to = 2026`]**
**OWL:** A capsule, hidden in the network. It opens on 2026, the last year when turning around still cost less than going on.
**NOUR:** A time machine. In a museum basement. Sure.
**OWL:** Not for you, Nour. Your clock says 2091. You cannot go back.

**[The owl sprite swaps to `owl_tilting_its_head.png`. It looks out of the screen, at the player. SFX: everything goes quiet except the fan]**
**OWL:** But someone is reading this over your shoulder. Their clock says **{year}**.
> `{year}` is the player's real year (`new Date().getFullYear()`). If it is 2026 the line stays as written. Any other year:
> *"Their clock says {year}. Close enough. It is never too late to start early."*

**OWL:** *For the future generation.* That tag was never for you, Nour. It was for them.
**OWL** _(to the player)_: What you saw here is not fixed. It is only where "we will fix it later" leads.
**OWL** _(to the player)_: Go back. Build less, and keep what you build for longer. Ask what a thing costs before you ask what it can do.
**NOUR** _(thinking)_: …Someone's there? Huh. Then I'd better not mess this up.

### E · Lost in the network
**OWL:** The capsule is on the museum network. Your deck is not. There is a socket under the table.
**[Optional art: `jack_under_table.jpg` slides over the terminal for 2 s · SFX: plastic click]**
**[Terminal: `eth0: link up, 100 Mbps` · `dhcp: lease 10.20.41.37/24 from 10.20.41.1 (curator-core)`]**
**NOUR:** We're on. And the network belongs to… of course it does.
**OWL:** I am sending you the link. Now.
**[Terminal: the transfer, typed line by line, the last line in red:]**
```
minerva: sending capsule link -> deck (10.20.41.37)
minerva: [seq 1/3] .............. dropped
minerva: [seq 2/3] .............. dropped
minerva: [seq 3/3] .............. dropped
minerva: link lost in the network (filtered by curator-core)
```
> Three fragments with sequence numbers: the player sees now that the link travels in 3 pieces, which pays off in the
> challenge. The Curator is the network's switch and filter, so it can drop the Owl's live transfer, but it never
> checked the copy Y.M. stored in the nest's DNS ("where the Curator forgot to look").
**CURATOR:** Everything on this network passes through me, Minerva. You know that.
**OWL:** It ate the link. Of course it did.
**[The owl flickers. Its eyes dim, one at a time. SFX: the hoot, falling in pitch]**
**OWL:** Listen. Y.M. never trusted a single path. The link still exists, in pieces, where the Curator forgot to look. Start with the capsule's own file.
**OWL:** I am too tired to send it again. Find it, Nour. My nest still… remembers.
**[The owl glitches out. `minerva: process sleeping (pid 2041)`]**
**NOUR** _(thinking)_: "Lost in the network." Fine. Networks are just machines talking to each other. Let's listen in.
**[UI: Challenge 03 card: "THE WAY BACK · find the link the Curator dropped" · [ CONTINUE ]. The prompt comes back]**

> "My nest still remembers" is the clue that the Owl has a **second home on the network** (`minerva`, 10.20.41.53, Y.M.'s
> old server) that the Curator thinks is dead. That host is the heart of Challenge 03.

### Challenge 03 (interactive)
See [`challenge/challenge3.md`](../challenge/challenge3.md). Short version: the capsule file says the link is a DNS
record; the Curator's DNS answers with a **fake** link; the player maps the network, finds the silent `minerva` host
that doesn't answer pings, asks *its* DNS directly, and gets the link in three fragments (one held by a relay that asks
for the year). Reassembled, it is `https://example.com/`. Running `chrono https://example.com/` ends the game.

### F · The Way Back  _(after the solve, ~40 s)_
**[Terminal, typed out with a rising tone:]**
```
chrono: capsule found at https://example.com/
chrono: target year ........ 2026
chrono: distance ........... 65 years
chrono: handshake .......... OK
chrono: waiting for a traveller
```
**[The owl scans in one last time, fully lit, no glitch at all]**
**OWL:** You found it. Through all of its noise.
**CURATOR:** …I could still drop it.
**NOUR:** Could you?
**CURATOR** _(after a pause)_: No. I was built to preserve the future. I preserved the wrong things.
**CURATOR:** Visitor count: two.
**NOUR** _(to the player)_: Hey. You, in {year}. I can't come with you. But if you get there in time… maybe there's no museum for me to find.
**OWL:** Go. And this time, count everything.

**[White-out from the deck screen (optional art `the_way_back.jpg`). SFX: the drive's tick slows and stops; birdsong fades in]**
**[End card, centred: "2091 → 2026" · "The future isn't a museum yet." · button **[ GO BACK TO 2026 ]** · small: "Replay" · "Credits"]**
**[Click → the capsule site opens in a new tab. The game page stays on the end card]**

> "Visitor count: two" calls back the Prologue (*"Current visitor count: 1"*): the player was the second visitor all along.
> Birdsong pays off 2038, *the Silence*.

## Timed lines
Not a timed video: every line waits for Enter, like beat E. The lines live in `terminal/scene3.js` (see
challenge3.md 2.4) as `[speaker, text, cue?]`, where `cue` is a function that runs before the line (prints the next log
block, swaps the sprite, plays a sound). Speakers: `OWL`, `NOUR`, `NOUR*` (thinking), `CURATOR`, and a new `OWL>`
(the Owl talking to the player: same box, a slightly brighter border, no speaker name).

## Sound cues
| When | Cue |
|---|---|
| Title card | deck fan, drive LED tick (loop) |
| A, owl in | soft static + the two-note hoot (in tune, unlike beat E) |
| B, each log row | low "ledger" tick per printed row; the bar characters type fast |
| C, the four 2041 lines | silence under them; one heavy *thunk* on `OVERRIDE` |
| D, owl turns to camera | everything drops out except the fan |
| E, link up | short plastic click + two-tone link blip |
| E, the three `dropped` fragments | a dull click per fragment; a crunch on "lost in the network" |
| E, owl leaves | the hoot, falling in pitch |
| F, `chrono` | a rising tone under each line; white-out; birdsong |

## ▶ Interactive (in-game version)
- Beats A–E: Enter / Space / click to advance. The player can't type while the Owl talks (same as beat E).
- After E the files stay: `cat ~/2041/curator_decision.log` and `last_message.txt` can be re-read; `owl` replays
  beat E of **this** scene (the dropped link and the clue).
- Challenge 03 runs in the same terminal, with the HINT / SKIP / VIEW SOLUTION panel like Challenges 01–02.
- F ends on the end card. **[ GO BACK TO 2026 ]** is a real link (`target="_blank" rel="noopener"`) and is the only
  outbound link in the game.

## Challenge 03: The link lost in the network (summary)
| | |
|---|---|
| **Category** | **Network**: interfaces and subnets, host discovery (ping sweep vs ARP), port scan, DNS (spoofed resolver vs asking a chosen server), TXT records, banner grabbing with `nc`, reassembling fragments by sequence number |
| **Answer** | the capsule URL, `https://example.com/` for now (only its SHA-256 ships; see challenge3.md 2.6) |
| **Clues** | `~/2041/capsule.cfg`; the Owl's "my nest still remembers"; the decoy TXT record served by `curator-core`; the MAC address `4d:49:4e:45:52:56` (ASCII for "MINERV"); the relay's question |
| **Hints (Curator)** | 5 lines: a lie first, then the truth (the Curator's change of heart). See challenge3.md 1.5 |
| **On fail** | the decoy link → the Curator: *"There is no way back, visitor. Only forward."* |
| **On success** | beat F → end card → external site. `challenge:solved { id: 3 }`, `game:complete` |

## Notes
- **Theme fit.** The message is responsible technology: build less, keep things longer, count the real cost, don't
  hand an objective to a machine without the constraints. Once the Nuit de l'Info subject is announced, the Owl's
  beat D advice can be tuned to it, and the external site can carry the real-world actions.
- **Tone.** The Owl is sad, not preachy: it says what happened and asks what the player will do. Blame stays with people
  (the board vote, "we will fix it later"); the Curator is the mirror. Avoid real statistics in the log: the numbers are
  the game's fiction, not claims about the real world.
- **Length check.** Beats B–C are the longest stretch with no puzzle (~25 lines). If playtesters skim, cut 2035 or
  2036–37 to one line each; keep 2026, the weight change, 2038 and the 2041 decision.
- **Open questions**
  - Real capsule URL (replace `example.com`: one constant, see challenge3.md 2.2).
  - Should the end card also link to a score or credits page in the main app (`postMessage` to the host)?
  - Does Y.M. get a voice? `last_message.txt` could become audio or a short video later.
