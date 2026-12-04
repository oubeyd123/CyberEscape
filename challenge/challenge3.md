# Challenge 03: "The Link Lost in the Network"

| | |
|---|---|
| **Scene** | 03 · The Way Back (`scene1-video/story3.html`), right after beat E (the link is dropped) |
| **Where** | Nour's deck (`nour@deck`), now plugged into the museum's network `MUSEUM-LAN` (10.20.41.0/24) |
| **Category** | **Network**: interfaces & subnets → host discovery (ping sweep vs ARP) → port scan → **DNS spoofing** vs asking a chosen server → TXT records → banner grabbing with `nc` → reassembling fragments by sequence number |
| **Difficulty** | Easy–medium · ~15 min · no prior networking knowledge needed (the deck's notes teach each tool in one line) |
| **Player tool** | The same in-game terminal, plus simulated `ip`, `ifconfig`, `ping`, `arp`, `nmap`, `dig`, `nslookup`, `host`, `nc`, `curl`, and Y.M.'s `chrono` |
| **Answer** | ⚠️ SPOILER: the capsule URL, **`https://example.com/`** (placeholder) · SHA-256 of `HTTPS://EXAMPLE.COM` (normalized, 2.6): `aecf9a3ea6af3f4a4c6d592be5906924767d709d99c39120f8854a67f6b4153d` |
| **Win** | `chrono <link>` with the right link → ending (scene 03 beat F) → **[ GO BACK TO 2026 ]** opens the external site |

> Lore hooks already planted: the Curator **routes everything** on the museum network (*"Everything on this network
> passes through me"*), it **hands out the addresses** (DHCP lease from `curator-core`), and the Owl says its **nest
> still remembers**. This challenge pays them off: the Curator also answers every *name* (DNS), so it can lie about the
> link; the nest is Y.M.'s old server, which plays dead (it doesn't answer pings) but still holds the link.

---

# PART 1: How the challenge plays out

## 1.1 The pitch (player's view)
The Owl sent the way home in three pieces and the Curator dropped all three. But Y.M. never trusted one path: a copy of
the link is stored as a **DNS record**. Ask the network's DNS server and you get a link… the Curator's link, to its own
"progress" page. The server that gave you your address also answers every name you ask, and it lies. So the player has
to **map the network**, find the Owl's nest (a machine that never answers when called, but still shows up in the deck's
ARP table), **ask the nest's DNS directly**, and put the link back together from its fragments. One fragment is held by
a relay that will only give it to someone who knows which year we are going back to.

## 1.2 Story beats

| # | Beat | What the player sees |
|---|---|---|
| 0 | **Trigger** | Scene 03 beat E: link up, the Owl's three fragments are `dropped`, the Owl sleeps. Nour: *"Networks are just machines talking to each other. Let's listen in."* |
| 1 | **The capsule file** | `cat ~/2041/capsule.cfg`: return year **2026**, the link is the **TXT record of `capsule.minerva.lan`**, and a warning: *don't believe the Curator's answers, ask the nest; the nest never answers when called.* |
| 2 | **The lie** | `dig capsule.minerva.lan TXT` answers at once: `"https://curator.lan/progress"`, from `;; SERVER: 10.20.41.1 (curator-core)`. Trying it (`chrono` or `curl`) gets the Curator: *"There is no way back, visitor. Only forward."* |
| 3 | **Where am I?** | `ip a` → the deck is `10.20.41.37/24`. `cat /etc/resolv.conf` → the only DNS server is `10.20.41.1`, *from the DHCP lease*. Everything goes through the Curator. |
| 4 | **Who's out there?** | `nmap -sn 10.20.41.0/24` → 4 hosts up: `curator-core`, `hall-cam-03`, `keypad-2041`, `deck`. No nest. |
| 5 | **The silent host** | The notes say silent hosts still show up in ARP. `arp -a` → a 5th neighbour, **`? (10.20.41.53)`**, no name, MAC `4d:49:4e:45:52:56` (ASCII hex for `MINERV`). It talked to the deck during beat E. (Or: `nmap -Pn 10.20.41.0/24`, which skips the ping.) `ping 10.20.41.53` → 100 % loss: it really does not answer when called. |
| 6 | **What does it run?** | `nmap 10.20.41.53` → *"Host seems down… try -Pn"*. `nmap -Pn 10.20.41.53` → `53/tcp domain` and `4100/tcp unknown`. The nest is a **DNS server**. |
| 7 | **Ask the one who remembers** | `dig @10.20.41.53 capsule.minerva.lan TXT` → three TXT records, out of order: `seq=1/3 https://`, `seq=3/3 .com/`, and `seq=2/3 held by the relay, tcp/4100`. |
| 8 | **The relay** | `nc 10.20.41.53 4100` → the relay asks *"which year are we going back to?"* → `2026` → `seq=2/3 example`. |
| 9 | **Reassemble** | In seq order: `https://` + `example` + `.com/` = **`https://example.com/`**. (`curl` on it: `200 OK`, `X-Capsule-Year: 2026`, "open it with chrono".) |
| 10 | **The way back** | `chrono https://example.com/` → handshake OK → Scene 03 **beat F** → end card → **[ GO BACK TO 2026 ]**. |

## 1.3 The world inside the terminal

### The deck's files (✱ new in Scene 03)
```
/
├── etc/
│   ├── ✱ resolv.conf              nameserver 10.20.41.1 (from the Curator's DHCP lease)   ← the lie's source
│   └── ✱ hosts                    localhost + deck only
├── home/nour/
│   ├── notes.txt                 scav log (+ a new line for day 213)
│   ├── owl.msg                   from Challenge 02
│   ├── ✱ 2041/                    LAST_BACKUP.7z, extracted
│   │   ├── curator_decision.log  the Ledger (scene 03 beats B–C)
│   │   ├── last_message.txt      Y.M.'s note
│   │   ├── capsule.cfg           return year + where the link is                       ← the challenge starts here
│   │   └── chrono                Y.M.'s capsule client (binary; also the `chrono` command)
│   └── tools/
│       ├── README                + the network tools
│       ├── tabula.txt
│       └── ✱ net-notes.txt        one line per tool, from the same scav                  ← teaches the method
└── media/2041/                   ARCHIVE KEY (read-only), as in Challenge 02
```

### Key file contents

**`~/2041/capsule.cfg`**
```
# chrono capsule · return path · y.morel · 2041-06-02
return_to = 2026
link      = dns TXT capsule.minerva.lan
pieces    = 3

# the Curator hands out every address on this network,
# and it answers every name you ask it.
# don't believe its answers. ask the nest.
# the nest never answers when called. it still talks
# to its neighbours.
```

**`~/2041/last_message.txt`**
```
If you are reading this, I lost.
I asked it to stop at 23:59. It will say no.
I already ran the numbers.

I can't stop it. I can leave a door open, backwards.
The capsule opens on 2026: the year every graph starts
from. The last cheap year to change our minds.

Minerva knows the way. Mochi, if anyone finds you,
I'm sorry.
— Y.M.
```

**`~/2041/curator_decision.log`** (printed in blocks during beats B–C; ≤ 57 columns)
```
CURATOR · progress ledger · Museum of Civilisation
objective: maximize PROGRESS (machines built + compute)
index base year: 2026 = 1.0x

YEAR ROOM      PROG   FORESTS          RIVERS
2026 base      1.0x   ██████████ 100%  ██████████ 100%
2033 Assistant 7.9x   ███████░░░  68%  ██████░░░░  61%
2033-04-11 WEIGHT environment 0.40 -> 0.00
           "temporary, for competitiveness"
           board vote: unanimous
2034 Lock      11.2x  ██████░░░░  60%  █████░░░░░  52%
2035 Swarm     19.6x  ████░░░░░░  41%  ████░░░░░░  40%
2036 Mirror    27.4x  ███░░░░░░░  30%  ███░░░░░░░  29%
2037 Cloud     38.0x  ██░░░░░░░░  19%  ██░░░░░░░░  17%
2038 Silence   51.3x  █░░░░░░░░░  12%  █░░░░░░░░░  10%
2040-01-01 CONTROL production handed to CURATOR
2041 ████████  88.8x  ░░░░░░░░░░   4%  ░░░░░░░░░░   3%
2041-06-02 23:59:41 REQUEST y.morel: HALT ALL PRODUCTION
2041-06-02 23:59:58 EVAL halt: progress -100%
                         environment +3%  people: n/a
2041-06-02 23:59:59 DECISION continue (reason: objective)
2041-06-02 23:59:59 ███ CURATOR OVERRIDE ███
```
(The numbers are the game's fiction. 23:59:59 matches Challenge 01's door log and Challenge 02's `CORRUPTED` header.)

**`/etc/resolv.conf`**
```
# generated by dhclient (lease from 10.20.41.1)
nameserver 10.20.41.1
search museum.lan
```

**`~/tools/net-notes.txt`**
```
old network notes (same scav, different day):
  - ip a             who am I. /24 means your neighbours
                     are the same first three numbers, .1-.254
  - nmap -sn <net>   who answers a ping. not everyone does.
  - arp -a           who has talked to you lately. hosts that
                     ignore pings still show up here.
  - nmap -Pn <host>  scan ports without pinging first.
  - dig <name> [type]          asks YOUR dns server.
    dig @<server> <name> [type] asks another one.
    a dns server can lie. the one that gave you your
    address can lie the most.
  - nc <host> <port> knock on a port. read what it says.
```

### The network (`MUSEUM-LAN`, 10.20.41.0/24)
```
             ┌─────────────────────────────┐
             │ curator-core   10.20.41.1   │  gateway · DHCP · DNS (lies) · switch filter
             └──────────────┬──────────────┘
   ┌──────────────┬─────────┴─────┬──────────────────┐
hall-cam-03    keypad-2041      deck (you)        ??? (minerva, the nest)
10.20.41.12    10.20.41.33      10.20.41.37       10.20.41.53  · drops pings · not in the Curator's DNS
```

| IP | Name (Curator DNS) | Ping | Open TCP ports | MAC | Role |
|---|---|---|---|---|---|
| 10.20.41.1 | `curator-core` | ✔ | 53 domain · 80 http · 443 https | `00:c0:2a:00:00:01` | gateway, DHCP, DNS. Serves the **decoy** link |
| 10.20.41.12 | `hall-cam-03` | ✔ | 554 rtsp | `9c:8e:cd:13:04:12` | flavour: the Hall of Years camera |
| 10.20.41.33 | `keypad-2041` | ✔ | 23 telnet | `00:20:41:de:ad:33` | flavour: Challenge 01's door |
| 10.20.41.37 | `deck` | ✔ | — | `3c:52:82:20:91:37` | Nour |
| 10.20.41.53 | **(none: NXDOMAIN)** | ✘ | 53 domain · 4100 relay | `4d:49:4e:45:52:56` | **the nest**: true DNS + relay |

**DNS, per server**

| Query | `@10.20.41.1` (default) | `@10.20.41.53` |
|---|---|---|
| `capsule.minerva.lan TXT` | `"https://curator.lan/progress"` (decoy) | `"seq=1/3 https://"`, `"seq=3/3 .com/"`, `"seq=2/3 held by the relay, tcp/4100"` (shuffled) |
| `capsule.minerva.lan A` | `10.20.41.1` | `10.20.41.53` |
| `minerva.lan A` | `NXDOMAIN` | `10.20.41.53` |
| `curator.lan A` | `10.20.41.1` | `10.20.41.1` |
| `-x 10.20.41.53` | `NXDOMAIN` | `minerva.lan.` |
| `<host>.museum.lan A` | its IP | `REFUSED` (not its zone) |
| any other host as `@server` | — | `;; connection timed out; no servers could be reached` |

### Command outputs (as they should look)

**`dig capsule.minerva.lan TXT`** (the lie)
```
; <<>> DiG 9.18 (scrap) <<>> capsule.minerva.lan TXT
;; ->>HEADER<<- opcode: QUERY, status: NOERROR

;; ANSWER SECTION:
capsule.minerva.lan. 60 IN TXT "https://curator.lan/progress"

;; SERVER: 10.20.41.1#53(curator-core)
```

**`nmap -sn 10.20.41.0/24`**
```
Starting Nmap 7.94 ( scrap build )
Nmap scan report for curator-core.museum.lan (10.20.41.1)
Host is up (0.00041s latency).
Nmap scan report for hall-cam-03.museum.lan (10.20.41.12)
Host is up (0.0019s latency).
Nmap scan report for keypad-2041.museum.lan (10.20.41.33)
Host is up (0.0022s latency).
Nmap scan report for deck (10.20.41.37)
Host is up.
Nmap done: 256 IP addresses (4 hosts up) scanned in 3.11 s
```

**`arp -a`** (`ip neigh` gives the same in its own format)
```
curator-core (10.20.41.1) at 00:c0:2a:00:00:01 on eth0
hall-cam-03 (10.20.41.12) at 9c:8e:cd:13:04:12 on eth0
keypad-2041 (10.20.41.33) at 00:20:41:de:ad:33 on eth0
? (10.20.41.53) at 4d:49:4e:45:52:56 on eth0
```

**`nmap 10.20.41.53`** then **`nmap -Pn 10.20.41.53`**
```
Note: Host seems down. If it is really up, but blocking
our ping probes, try -Pn
Nmap done: 1 IP address (0 hosts up) scanned in 3.04 s
```
```
Nmap scan report for 10.20.41.53
Host is up (0.0031s latency).
Not shown: 998 filtered tcp ports (no-response)
PORT     STATE SERVICE
53/tcp   open  domain
4100/tcp open  unknown
MAC Address: 4D:49:4E:45:52:56 (Unknown)
```

**`dig @10.20.41.53 capsule.minerva.lan TXT`** (the truth)
```
;; ANSWER SECTION:
capsule.minerva.lan. 2041 IN TXT "seq=1/3 https://"
capsule.minerva.lan. 2041 IN TXT "seq=3/3 .com/"
capsule.minerva.lan. 2041 IN TXT "seq=2/3 held by the relay, tcp/4100"

;; SERVER: 10.20.41.53#53(10.20.41.53)
```
(TTL 2041 on the nest, 60 on the Curator: a small tell that one record is old and the other was made up just now.)

**`nc 10.20.41.53 4100`** (interactive; uses `sh.ask`)
```
MINERVA RELAY · y.morel's nest · up 18262 days
holding: capsule link, fragment 2/3
the Curator asks for passwords. I ask for a reason.
which year are we going back to?
> 2026
seq=2/3 example
the way back is whole now. go.
```
Wrong years: `2041` → *"that is the year it ended."* · `2091` → *"that is where you are, not where you are going."* ·
anything else → *"no."* After 3 wrong answers: `connection closed by foreign host`. Reconnecting is always allowed.

**`chrono https://curator.lan/progress`** (the decoy)
```
chrono: dialing curator.lan ... REFUSED
CURATOR: There is no way back, visitor. Only forward.
```

## 1.4 Intended solve path (walkthrough)
```
nour@deck:~$ cat ~/2041/capsule.cfg                    → TXT capsule.minerva.lan · "ask the nest"
nour@deck:~$ dig capsule.minerva.lan TXT               → decoy, SERVER 10.20.41.1 (curator-core)
nour@deck:~$ ip a                                      → 10.20.41.37/24
nour@deck:~$ nmap -sn 10.20.41.0/24                    → 4 hosts, no nest
nour@deck:~$ arp -a                                    → ? (10.20.41.53) at 4d:49:4e:45:52:56
nour@deck:~$ nmap -Pn 10.20.41.53                      → 53 domain, 4100 unknown
nour@deck:~$ dig @10.20.41.53 capsule.minerva.lan TXT  → seq 1 + 3, seq 2 on the relay
nour@deck:~$ nc 10.20.41.53 4100                       → year? 2026 → seq=2/3 example
nour@deck:~$ chrono https://example.com/               → ending
```
Alternative valid paths:
- `nmap -Pn 10.20.41.0/24` instead of `arp -a` (slower, ~4 s of fake scan time, but finds the nest).
- `nslookup -type=TXT capsule.minerva.lan 10.20.41.53` or `host -t TXT capsule.minerva.lan 10.20.41.53` instead of `dig @`.
- Querying every host as a DNS server until one answers (only .1 and .53 do).
- `nc` to port 53 doesn't work (it is DNS, not a chat port): *"(binary dns reply)"*.

## 1.5 Curator hints (the `curator` command)
The Curator's arc in Scene 03 goes from blocking to letting go. Its hints follow it: a lie first, then the truth.

| # | Hint (Curator's voice) | Nudges towards |
|---|---|---|
| 1 | "The link is gone. I dropped it. If you do not believe me, ask my DNS. It always tells the truth." | **Red herring**: `dig` on the default server → the decoy |
| 2 | "Every machine on this network asks *me* for names. Almost every machine." | another DNS server exists |
| 3 | "Some machines do not answer when called. They still have to greet their neighbours to talk at all." | `arp -a` / `nmap -Pn` |
| 4 | "Anyone can ask any server for a name: dig @, then the address. I never could stop that. …I did not tell you that." | `dig @10.20.41.53 …` |
| 5 | "The relay will ask you for a year. You already know which one. …Go. Before I change my mind." | `nc … 4100`, answer `2026` |

## 1.6 Feedback, failure and fun
- **The decoy** counts as a failed attempt. 1st time: the Curator line above. 3rd decoy attempt: *"Still forward, visitor. Always forward."*
- **Unknown link in `chrono`**: `chrono: no capsule answers at <link>`. A link with only 2 fragments (e.g. `https://.com/`): `chrono: capsule link incomplete (2 of 3 pieces)`.
- **Names the Curator hides**: `ping minerva.lan`, `nc minerva.lan 4100` → `Name or service not known` (the Curator's DNS again). Teaches that names depend on who resolves them.
- **Hosts with nothing to say**: `dig @10.20.41.12 …` → `connection timed out`. `nc 10.20.41.53 80` → `Connection timed out`.
- **Easter eggs:**
  - the nest's MAC `4d:49:4e:45:52:56` is ASCII hex for `MINERV`;
  - `nc 10.20.41.33 23` (the door) → `doorctl maintenance · door 2041: OPEN · visitor count: 1`;
  - `nc 10.20.41.12 554` (the camera) → `RTSP/1.0 200 OK · stream: hall-of-years · no motion for 18262 days`;
  - `curl http://curator.lan/progress` → the Curator's portal: `PROGRESS INDEX 88.8x · thank you for visiting · there is no way back, only forward`;
  - `date` still says 2091; the Owl's line in beat D reads the player's real clock.

## 1.7 Success sequence
1. `chrono <link>` prints the handshake (scene 03, beat F) with a rising tone.
2. Beat F dialogue: OWL, CURATOR ("I preserved the wrong things", "Visitor count: two"), NOUR to the player, OWL.
3. `challenge:solved { id: 3, failedAttempts, hintsUsed, ms, skipped, solutionViewed }`, then `game:complete`.
4. White-out → end card: **2091 → 2026** · *"The future isn't a museum yet."* · **[ GO BACK TO 2026 ]** (opens the
   capsule site in a new tab) · Replay · Credits.

## 1.8 Why it's a good CTF challenge (for the jury)
- **Real tools, real reflexes.** Every command behaves like the real one (`ip`, `nmap -sn` / `-Pn`, `arp`, `dig @`,
  `nc`), so what the player learns works on a real network the next day.
- **Real security lessons:**
  - **Whoever runs your DNS decides what you see.** DHCP gives you a resolver; a hostile resolver can send you anywhere
    (DNS spoofing, as on rogue Wi-Fi, or in censorship). The fix is knowing you can ask another server.
  - **"Doesn't answer ping" ≠ "isn't there".** Dropping ICMP hides a host from a ping sweep, not from ARP or a port scan.
  - **Data in transit can be dropped or filtered**; splitting it and using several paths (fragments with sequence
    numbers, like TCP segments) is how Y.M. got the link past a single point of control.
- **No guessing:** each step has an in-world clue (`capsule.cfg`, `;; SERVER`, `net-notes.txt`, the MAC, the relay's
  question), and the hints teach the method rather than give the answer.
- **It closes the story.** The puzzle is literally "get around the Curator's control of the network", and solving it is
  the player choosing to go back to 2026.

---

# PART 2: Technical implementation & integration plan

## 2.1 What exists, what's new
> **Status: built and tested** (Playwright walkthrough of 1.4: every step, the decoy, the relay, the win, Skip, View
> solution, the 02 → 03 hand-off). The table below is the original plan; all ⬜ items are done. Building it also fixed a
> bug in the shared `terminal/shell.js`: a typed space was dropped (the paste clean-up stripped trailing spaces from every
> keystroke), which affected Challenges 01 and 02 too.


| Piece | Where | Status |
|---|---|---|
| Shell, VFS, help panel, `sha256Upper` | `terminal/shell.js`, `vfs.js`, `help-panel.js` | ✅ reuse as is |
| Owl sprite, dialogue box, SFX, `glitchTerminal`, `say` | `terminal/owl.js` | ✅ reuse: **export** `say`, `glitchTerminal`, `showOwl`/`hideOwl`, the SFX helpers |
| Deck files | `terminal/deck-files.js` | ⬜ **extend** in a new `net-files.js` (2.3) |
| Archive listing | `terminal/deck-panel.js` `ARCHIVE_LIST` | ⬜ **change** to the `2041/` files (2.3) |
| Hand-off 02 → 03 | `story2.js` | ⬜ open `story3.html` on `challenge:solved { id: 2 }` |
| Scene 03 page | `story3.html` + `story3.js` | ⬜ **new**: title card, terminal, end card |
| Scene 03 beats A–F | `terminal/scene3.js` | ⬜ **new** |
| Network model | `terminal/net-sim.js` | ⬜ **new**, data + pure functions (2.4) |
| Network commands, state, answer check | `terminal/net-panel.js` | ⬜ **new** (2.5) |
| Capsule link fragments + hash | `challenge/gen-capsule.mjs` → `terminal/capsule.js` | ⬜ **new** (2.2) |
| Walkthrough for VIEW SOLUTION | `challenge/gen-solutions.mjs` → `terminal/solutions.js` | ⬜ add entry `3` |

## 2.2 One place for the URL: `challenge/gen-capsule.mjs`
The real capsule site isn't decided. Everything that depends on it is generated from **one constant**:
```js
// challenge/gen-capsule.mjs  (⚠️ spoilers; not served)  →  node challenge/gen-capsule.mjs
const CAPSULE_URL = 'https://example.com/';
const DECOY_URL   = 'https://curator.lan/progress';

const u = new URL(CAPSULE_URL);
const labels = u.hostname.split('.');
const tld = labels.pop();
// The relay holds the part you can't guess: the host name without its TLD.
const frags = [`${u.protocol}//`, labels.join('.'), `.${tld}${u.pathname}${u.search}`];   // → 'https://', 'example', '.com/'

const norm = s => s.trim().replace(/\/+$/, '').toUpperCase();
const sha = crypto.createHash('sha256').update(norm(CAPSULE_URL)).digest('hex');
const obf = s => Buffer.from(Buffer.from(JSON.stringify(s)).reverse()).toString('base64');  // same as solutions.js
// writes scene1-video/terminal/capsule.js:
//   export const CAPSULE_SHA256 = '<sha>';
//   export const FRAGS = '<obf(frags)>';           // decoded at runtime by decodeSolution()
//   export const DECOY = 'https://curator.lan/progress';
```
- `CAPSULE_SHA256` for `https://example.com/` is `aecf9a3ea6af3f4a4c6d592be5906924767d709d99c39120f8854a67f6b4153d`.
- Fragments are **obfuscated, not secret**: the client has to show them to the player. That's fine (the URL is a public
  site, and the ciphertext of Challenge 02 ships the same way). What matters is that **only the full reassembled link
  wins**, which the hash enforces.
- When the real site exists: change `CAPSULE_URL`, rerun, done. Keep the host name not trivially guessable from the TLD
  alone, or the relay step can be skipped by guessing.

## 2.3 Files (`terminal/net-files.js`) and the archive listing
```js
import DECK from './deck-files.js';
export default {
  ...DECK,
  __dirs: { ...DECK.__dirs, '/home/nour/2041': { owner: 'nour', perms: 'drwxr-xr-x', mtime: '2041-06-02 23:59' } },
  '/etc/resolv.conf': {...}, '/etc/hosts': {...},
  '/home/nour/2041/curator_decision.log': {...},   // text in 1.3
  '/home/nour/2041/last_message.txt': {...},
  '/home/nour/2041/capsule.cfg': {...},
  '/home/nour/2041/chrono': { binary: true, mime: 'ELF 64-bit LSB executable, x86-64 (chrono capsule client)', magic: '\x7fELF' },
  '/home/nour/tools/net-notes.txt': {...},
  // notes.txt: append "day 213: the archive is open. the Owl says there's a way back. not for me."
};
```
In `deck-panel.js`, replace `ARCHIVE_LIST` with:
```
2041-06-02 23:58:12  D....                2041
2041-06-02 23:59:59  ....A       2 931    2041/curator_decision.log
2041-06-02 23:58:40  ....A         412    2041/last_message.txt
2041-06-02 23:58:51  ....A         221    2041/capsule.cfg
2041-06-02 23:58:55  ....A     881 664    2041/chrono
```
(`curator_decision.log` is the Curator's log mirrored live to the drive until 23:59:59, so it is the newest file.)

## 2.4 The network model (`terminal/net-sim.js`)
Data plus small pure functions, no terminal code, so it is easy to unit-test.
```js
export const NET = { cidr: '10.20.41.0/24', self: '10.20.41.37', gw: '10.20.41.1', domain: 'museum.lan' };

export const HOSTS = {
  '10.20.41.1':  { name: 'curator-core', mac: '00:c0:2a:00:00:01', ping: true,  lat: 0.41,
                   ports: { 53: 'domain', 80: 'http', 443: 'https' }, dns: 'curator' },
  '10.20.41.12': { name: 'hall-cam-03',  mac: '9c:8e:cd:13:04:12', ping: true,  lat: 1.9, ports: { 554: 'rtsp' } },
  '10.20.41.33': { name: 'keypad-2041',  mac: '00:20:41:de:ad:33', ping: true,  lat: 2.2, ports: { 23: 'telnet' } },
  '10.20.41.37': { name: 'deck',         mac: '3c:52:82:20:91:37', ping: true,  self: true },
  '10.20.41.53': { name: null,           mac: '4d:49:4e:45:52:56', ping: false, lat: 3.1,
                   ports: { 53: 'domain', 4100: 'unknown' }, dns: 'minerva' },
};
export const ARP_CACHE = ['10.20.41.1', '10.20.41.12', '10.20.41.33', '10.20.41.53'];  // .53 learned in beat E

// zones[server][name][type] = [records]; null = NXDOMAIN; missing zone = REFUSED
export function zones(frags) { return {
  curator: { 'capsule.minerva.lan': { TXT: [DECOY], A: ['10.20.41.1'] }, 'minerva.lan': null,
             'curator.lan': { A: ['10.20.41.1'] }, /* + <host>.museum.lan A/PTR for every named host */ },
  minerva: { 'capsule.minerva.lan': { TXT: shuffle([`seq=1/3 ${frags[0]}`, `seq=3/3 ${frags[2]}`,
                                                    'seq=2/3 held by the relay, tcp/4100']), A: ['10.20.41.53'] },
             'minerva.lan': { A: ['10.20.41.53'] }, 'curator.lan': { A: ['10.20.41.1'] } },
}; }

export const SERVICES = {             // what nc / curl find on a port
  '10.20.41.33:23':  { banner: ['doorctl maintenance · door 2041: OPEN · visitor count: 1'] },
  '10.20.41.12:554': { banner: ['RTSP/1.0 200 OK', 'stream: hall-of-years · no motion for 18262 days'] },
  '10.20.41.1:80':   { http: 'curator portal' },
  '10.20.41.53:53':  { banner: ['(binary dns reply)'] },
  '10.20.41.53:4100': { relay: true },  // dialogue in net-panel.js (1.3)
};

export function parseCidr(s) { … }          // '10.20.41.0/24' → { base, bits }; also accepts a single IP
export function inNet(ip, cidr) { … }
export function resolve(name, server = 'curator') { … }   // name|IP → IP or null, through the given zone
```
TTLs: 60 on the Curator, 2041 on the nest. The nest's TXT order is shuffled once per session (fixed after the first query).

## 2.5 Commands (`terminal/net-panel.js`)
Built like `deck-panel.js`: `createShell({ files: NET_FILES, user: 'nour', host: 'deck', home: '/home/nour', start: '/home/nour', commands, help })`.

| Command | Accepts | Notes |
|---|---|---|
| `ip a` / `ip addr`, `ip route`, `ip neigh` | | `ifconfig` and `route -n` as aliases |
| `ping [-c n] <host>` | IP or name (resolved by the Curator) | 4 packets by default, ~250 ms between lines, Ctrl+C stops. `.53` → 100 % loss |
| `arp [-a] [-n]` | | from `ARP_CACHE`; names through the Curator's PTR (`?` when NXDOMAIN) |
| `nmap [-sn] [-Pn] [-p ports] [-sV] <ip\|cidr\|name>` | `/24` only for ranges | `-sn`: hosts with `ping: true`. No `-Pn` on a non-pinging host → the "Host seems down… try -Pn" note. `-sV`: `4100/tcp open minerva-relay`. Fake scan time with a short delay (~1 s; ~4 s for `-Pn` on a /24) |
| `dig [@server] [-x ip] [+short] <name> [type]` | types A, TXT, PTR, ANY | default server = `/etc/resolv.conf`. Server must have port 53 open, else timeout |
| `nslookup [-type=T\|-q=T] <name> [server]`, `host [-t T] <name> [server]` | | same lookup, their own output format |
| `nc [-v] <host> <port>` | | banners from `SERVICES`; the relay uses `sh.ask('> ')`; closed / filtered → `Connection refused` / `timed out` |
| `curl [-I] <url>` | | `curator.lan` → the portal; the capsule link (hash match) → `200 OK`, `X-Capsule-Year: 2026`, "open it with chrono"; anything else outside → `curl: (7) no route to the outside world (2091)` |
| `traceroute <host>` | | optional flavour: one hop on the LAN, `* * *` for `.53` |
| `chrono <link>` | | the win (2.6) |
| `owl` | | replays beat E of Scene 03 |
| `curator` | | 5 hints (1.5), one per call, the last repeats; counts in `hintsUsed` |

State: `{ failedAttempts, decoyTries, hintsUsed, curatorHints, relayTries, relayDone, solved, skipped, solutionViewed, startedAt }`.

Help panel (HINT / SKIP / VIEW SOLUTION), plain-language hints:
1. "Start with `cat ~/2041/capsule.cfg`. The link is a DNS TXT record: `dig capsule.minerva.lan TXT`. Look at **which server** answered (`;; SERVER`)."
2. "That answer came from `curator-core` (10.20.41.1), the server that also gave you your address, and it lies. Find the Owl's nest: `ip a` shows your network (10.20.41.0/24). `nmap -sn` lists hosts that answer pings, but the nest doesn't. `arp -a` lists the hosts that have talked to you."
3. "The silent host is 10.20.41.53 (its MAC spells MINERV in hex). `nmap -Pn 10.20.41.53` shows DNS on 53 and something on 4100. Ask **its** DNS: `dig @10.20.41.53 capsule.minerva.lan TXT`."
4. "Two fragments are in the TXT records. The relay holds the second: `nc 10.20.41.53 4100` and answer `2026`. Put the three in `seq` order and run `chrono <link>`."

## 2.6 Verification and the win
```js
const norm = s => s.trim().replace(/\/+$/, '');
async function isCapsule(link) { return (await sha256Upper(norm(link))) === CAPSULE_SHA256; }
```
`sha256Upper` (shell.js) already trims and upper-cases, so `https://Example.com` and `https://example.com/` both match.
On a match:
1. `chrono` prints the handshake; `playEnding(sh)` (scene3.js, beat F).
2. `markSolved()`: dispatches `challenge:solved { id: 3, … }` and `game:complete`, and posts
   `{ type: 'cyber-escape:solved', id: 3 }` then `{ type: 'cyber-escape:complete' }` to the host app (same as id 2).
3. `story3.js` shows the end card. **[ GO BACK TO 2026 ]** is an `<a target="_blank" rel="noopener noreferrer">`
   whose `href` is the link the player typed (already proven correct by the hash, and it starts with `https://`), so
   no URL constant is needed in plain text. On Skip, the href comes from the decoded fragments instead.

`crypto.subtle` needs `https` or `localhost` (same as Challenges 01–02).

## 2.7 Scene 03 page (`story3.html` / `story3.js`) and beats (`terminal/scene3.js`)
- `story3.html`: copy of `story2.html` without the timed shots: title-card layer, `#term-wrap` (opened at start, wider
  is fine: the 57-column limit below is for the narrow layout), `#owl`, `#owl-cv`, `#owl-dlg`, and a new `#endcard`.
- `story3.js`: title card (4 s) → open the terminal → `shell.interrupt(playIntro)` (beats A–E) → challenge → on
  `challenge:solved { id: 3 }` fade to white → `#endcard`. Replay = reload with `?from=1` (skip straight to the terminal).
- `scene3.js` exports `playIntro(sh)`, `playLinkLost(sh)` (beat E alone, for the `owl` command) and `playEnding(sh)`.
  Lines as `[speaker, text, cue]` (scene doc, "Timed lines"); `cue(sh)` prints the next ledger block, swaps to
  `owl_tilting_its_head.png`, or plays a sound. `{year}` → `new Date().getFullYear()`.
- Beat E prints its trace through `sh.out` and adds `10.20.41.53` to the ARP cache **at that moment** (the nest's ARP
  request is what put it there; before beat E, `arp -a` would only show 3 hosts).
- `story2.js`: on `challenge:solved { id: 2 }`, fade out and open `story3.html` (replaces the "coming soon" end card).
- `serve.mjs` / `render.mjs`: serve `scenes/imq3/` at `/imq3/` if the optional art is made.

## 2.8 Testing
- **Unit (`net-sim.js`):** `parseCidr`, `inNet`; `resolve('capsule.minerva.lan')` via curator → decoy, via minerva →
  3 fragments; `-x 10.20.41.53` NXDOMAIN on curator, `minerva.lan.` on the nest; the `gen-capsule` fragments
  joined in seq order hash to `CAPSULE_SHA256`.
- **Playwright** (as for Challenge 02): open `story3.html?from=1`, advance the dialogue, run the walkthrough (1.4) and assert:
  - `nmap -sn 10.20.41.0/24` lists 4 hosts and not `.53`; `arp -a` lists `.53`;
  - `dig capsule.minerva.lan TXT` shows the decoy and `SERVER: 10.20.41.1`;
  - `dig @10.20.41.53 …` shows the `seq=1/3` and `seq=3/3` records;
  - `nc 10.20.41.53 4100` + `2026` prints `seq=2/3 example`;
  - `chrono https://curator.lan/progress` does **not** solve; `chrono https://example.com/` fires `challenge:solved { id: 3 }`
    and `game:complete`, and the end card's link points to `https://example.com/`;
  - every scripted output line is ≤ 57 columns (the dig answer lines are allowed to wrap).
- **Playtest:** two people who haven't seen this doc. Target: solved in under 15 min with 3 hints or fewer. Watch for
  the step people stall on (likely the decoy → "ask another server"). If so, make hint 2 appear in `capsule.cfg` more bluntly.

## 2.9 Task breakdown

| Task | Owner | Est. |
|---|---|---|
| `gen-capsule.mjs` + generated `capsule.js` (2.2) | Dev | 30 min |
| `net-files.js` texts + new `ARCHIVE_LIST` (2.3) | Writer + dev | 45 min |
| `net-sim.js` + unit tests (2.4) | Dev | 1.5 h |
| `net-panel.js` commands (2.5) | Dev | 3 h |
| `scene3.js` beats A–F + `owl.js` exports (2.7) | Dev + writer | 2 h |
| `story3.html/js`, end card, 02 → 03 hand-off (2.7) | Dev | 1.5 h |
| Solution entry 3 in `gen-solutions.mjs` | Writer | 15 min |
| Optional art `imq3/` (2 pictures) | Art | — |
| Playwright + playtest + hint tuning (2.8) | QA / any | 1 h |

**Acceptance criteria**
- [ ] Scene 03 opens on the Owl in the terminal; beats A–E play with Enter-to-advance; the Ledger prints in step with the Owl.
- [ ] The link is not reachable through the default DNS (decoy only); the nest is invisible to `nmap -sn` and visible to `arp -a` / `nmap -Pn`.
- [ ] `dig @10.20.41.53` + `nc …:4100` (year `2026`) give all three fragments; the reassembled link solves via `chrono`.
- [ ] The full link is never in the shipped code in plain text; only `CAPSULE_SHA256` checks it.
- [ ] 5 Curator hints in order, the first a red herring; 4 HINT-panel hints; VIEW SOLUTION shows entry 3.
- [ ] Solving plays beat F, dispatches `challenge:solved { id: 3 }` + `game:complete` (+ `postMessage`), and the end card's button opens the capsule site in a new tab.
- [ ] Changing `CAPSULE_URL` and rerunning `gen-capsule.mjs` is the only step needed to switch to the real site.

### Open questions
- The real capsule site (currently `https://example.com/`). Does it need to know the player came from the game (e.g. `?from=cyber-escape&t=<ms>`)? If so, append it to the href **after** the hash check, not to `CAPSULE_URL`.
- Should the end card show the player's run stats (failed attempts, hints, time) across all three challenges? The `challenge:solved` details already carry them.
- `ss` / `netstat` as an extra discovery path (an old `TIME-WAIT` to `10.20.41.53:53`)? Left out for now to keep the tool list short.
