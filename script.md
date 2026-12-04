# Script & Handoff (read this first next session)

_Last updated: 2026-12-04_

## Status
- ✅ Story concept agreed (below).
- ✅ Prologue + Scene 1 written (see `scenes/`).
- ✅ Scene 1 rendered: `scene1-video/out/scene1.mp4` (62 s). It has the first video's events,
  drawn in the ink/comic style of the illustrations in `scenes/imq/` (source: `scene1-video/hall.js`).
  Alternatives kept: `scene1-illustrated.mp4` (pans over the illustrations) and `scene1-lowpoly.mp4`.
- ⬜ Challenge 1 puzzle mechanic and password: **not decided yet**.
- ⬜ Main Nuit de l'Info subject: **unknown at time of writing.** The mission must tie into it
  (the restricted room's year is intentionally `20██` so it can be themed later).
- ⬜ Real game app (VN engine, Ink story, flag-check backend): not started.

## Known issues / polish
- Soundtrack is placeholder generated noise. No VO, music or typing SFX.
- Nour is built from primitives; a modelled character (or a 2D sprite from the art) would look better.
- The illustrations in `scenes/imq/` use a different door/year layout (2030 / 2037 / 2041). The video
  follows the original story (2033–2038, door 20██) and only borrows their art style.

## Next steps (suggested order)
1. Once the main subject is announced, decide how the museum/restricted exhibit links to it.
2. Design Challenge 1 (password door) and plant its clues in rooms 2033–2035.
3. Scaffold the game: VN UI + inkjs + flag-check endpoint; reuse `scene1-video` as the intro.
4. Write Scene 2 (behind the door) + Challenges 2 and 3.
5. Optional: a "story critic" Claude skill to review scenes for pacing and puzzle motivation.

---

## Cast
- **NOUR**: protagonist. Tech enthusiast and scavenger who "understands machines". Driven by half curiosity, half hunger.
- **CURATOR**: the museum's glitched AI, still running. Shown as a cyan eye on hanging monitors, with cyan glitched text.
  Doubles as the **hint system** ("Ask the Curator"). Possible later twist: the Curator played a part in the old world's end.
- **NARRATOR**: prologue only.

## World
Post-apocalyptic. People survive by looting monuments and dead cities of the old world. The
**Museum of Civilisation** has one room per year (2033, 2034, …), each showing that year's
technology. It has been looted for ~50 years. One door (year scratched off: 20██) has never been opened.

---

## Scenes
Each scene has its own scenario file in [`scenes/`](scenes/). Copy `scenes/_TEMPLATE.md` for new ones.

| # | Scene | Status | Challenge |
|---|---|---|---|
| 00 | [Prologue: What the World Left Behind](scenes/00-prologue.md) | Written | — |
| 01 | [The Hall of Years](scenes/01-hall-of-years.md) | Written · animated | 01: Crack the door's password: designed in [challenge/challenge1.md](challenge/challenge1.md) |
| 02 | [The Last Backup](scenes/02-the-last-backup.md) | Written · animated (`scene1-video/story2.html`, art in `scenes/imq2/`) | 02: cryptography. In the deck terminal an **owl** (`scenes/imq2/owl.png`) glitches in and speaks an encrypted message that unlocks `LAST_BACKUP.7z` (beat E): Base64 → Vigenère, key MOCHI recovered by a known-plaintext attack. Designed in [challenge/challenge2.md](challenge/challenge2.md); built except the 2.1 changes |
| 03 | [The Way Back](scenes/03-the-way-back.md) | Written · **built** (`scene1-video/story3.html`, terminal only; `?from=challenge` skips the intro) | 03: network. The Owl reveals the Ledger (the world spent for progress) and offers a way back to 2026; the Curator drops the capsule link. Find it: decoy DNS → silent host via ARP → `dig @` the nest → `nc` relay → `chrono <link>` → external site (`example.com` for now). Designed in [challenge/challenge3.md](challenge/challenge3.md) |
