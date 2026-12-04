# 01 · The Hall of Years

| | |
|---|---|
| **Status** | Written · animated (`scene1-video/out/scene1.mp4`, 62 s, ink/comic style) |
| **Location** | Museum of Civilisation: the Hall of Years (rooms 2033–2038) → restricted door 20██ |
| **Characters** | NOUR (seen from behind), CURATOR (hanging monitors, cyan eye) |
| **Challenge** | **01: Crack the door's password** (mechanic TBD) |
| **Goal** | Explore the looted year-rooms, find clues, reach the sealed door |
| **Leads to** | 02 · _(behind the door, not written yet)_ |

## Art direction (from `scenes/imq/` illustrations)
- Inked comic look: dark outlines, cross-hatched shadows, aged sepia paper tones.
- Ruined ornate interiors: cracked plaster panels with gilded mouldings, diagonal parquet,
  painted barrel vault with holes, hanging pendant lamps, torn paintings, fallen statues, rubble.
- Brass year plaques above each door (dark serif numerals).
- Nour from behind/over the shoulder: mustard hoodie, olive backpack, messy black hair.
- Colour accents only for technology: cyan (Curator, light leaking from the sealed door), red (keypad, alarms), green (dying drone).

## 1.1 · Walking the hall

**[Long ornate gallery, dust in light shafts, doors labelled by year]**

**CURATOR:** Please proceed through the Hall of Years. Each room represents one year of human progress.

**▶ Interactive (in-game):** the player clicks doors to peek inside. Each room is optional but may hold a **clue**.

**🚪 2033: The Year of the Assistant**
_[gutted retro terminal on a marble pedestal, smashed glass case, shards on the floor]_
**NOUR:** 2033. A personal AI terminal. Someone ripped the core right out.
**PLAQUE:** "Our assistants knew everything about us. We never asked what they remembered."

**🚪 2034: The Year of the Lock**
_[wall of smashed biometric scanners, a few red LEDs still blinking]_
**NOUR:** Fingerprint locks. Retina scanners. Voice keys. All smashed open.
**CURATOR:** Fun fact: in 2034, 81% of breaches still began with a weak password.
**NOUR:** Of course they did.
**PLAQUE:** "Your body is your password. Nothing can be stolen anymore."

**🚪 2035: The Year of the Swarm**
_[floor covered in dead delivery drones; one screen still flickers green]_
**NOUR:** Delivery drones. Thousands of them. They just... fell out of the sky one day.
**PLAQUE:** "Anything, anywhere, in eleven minutes."
_(clue slot: the flickering drone screen)_

**🚪 2036 Mirror · 2037 Cloud · 2038 Silence**
_[covered exhibits under dust sheets. Free slots to theme around the main app's subject]_

**NOUR** _(thinking)_: Nothing here works. Nothing's worth anything... So why does the Curator keep watching the hall?
**CURATOR:** Please do not proceed to the restricted wing.
**NOUR:** Restricted wing. Now that's a sentence I like.

## 1.2 · The door nobody opened

**[End of the gallery: riveted, rusted steel double door, brass plate "20██ · RESTRICTED EXHIBIT" (year scratched off). Cyan light leaks through the seam. Keypad with red display to the right]**

**NOUR** _(thinking)_: Scorch marks. Pry-bar dents. A drill bit still stuck in the frame.
**NOUR:** Forty-eight thousand failed attempts... and not one of them got through.

**[CLOSE-UP: keypad]**
```
RESTRICTED EXHIBIT
YEAR 20██ · AUTHORIZED ONLY

ENTER PASSWORD: _
FAILED ATTEMPTS: 48,213
> lockout: DISABLED
```

**CURATOR:** The restricted exhibit cannot be forced. It can only be understood.
**NOUR:** They kept trying to break it. Nobody tried to think like the people who built it.

**[UI: challenge panel: input · ASK THE CURATOR · SUBMIT]**

## Challenge 01: Crack the door's password

| | |
|---|---|
| **Category** | TBD (web / crypto / OSINT-style) |
| **Answer** | TBD (store only its SHA-256) |
| **Clues** | rooms 2033–2035 (plaques, Curator fact, drone screen) |
| **Hints (Curator)** | 1. "Inspect the exhibit closely." 2. _TBD_ 3. _TBD_ |
| **On fail** | FAILED ATTEMPTS counter +1; Curator glitch line |
| **On success** | cyan seam flares, door splits open → Scene 02 |

Ideas:
- **Web**: the password is hidden in the keypad page's source / an HTML comment / a JS variable.
- **Crypto**: drone-screen fragments combine into a Caesar or Base64 string.
- **OSINT-style**: plaques + the "weak password" fact point to a staff password built from museum info.

## Animatic timing (`scene1-video/hall.js` → `LINES`, `KEYS`)
| t (s) | Content |
|---|---|
| 0–6 | Title card |
| 6.6 | CURATOR: welcome |
| 11.2–17 | 2033 (NOUR + PLAQUE) |
| 19.3–26.6 | 2034 (NOUR, CURATOR, NOUR) |
| 28.0 | 2035 (NOUR) |
| 32.6–42.8 | walk + restricted wing exchange |
| 43.8–57 | sealed door + keypad |
| 57.3–62 | Challenge 01 card, fade out |
