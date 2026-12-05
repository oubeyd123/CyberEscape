"""Records every spoken line of the game with Microsoft's neural French voices (edge-tts), then gives each character
its colour with ffmpeg (a robotic filter for the Curator, a soft echo for the Owl) and writes:
    voice/<id>.mp3      one file per line (id = voiceId(who, text), see tools/extract-lines.mjs and sfx.js)
    voice/manifest.js   the ids that have a recording (sfx.js plays these; anything else falls back to the babble)

    node tools/extract-lines.mjs        # refresh tools/lines.json after changing any dialogue
    python tools/gen-voices.py          # only records lines that have no file yet (--force: redo all)

Needs:  pip install edge-tts   and ffmpeg on PATH.
"""
import asyncio, json, os, shutil, subprocess, sys, tempfile
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "voice"
FORCE = "--force" in sys.argv

# Voice per speaker: (preferred voices in order, rate, pitch, ffmpeg filter)
CLEAN = "highpass=f=70,loudnorm=I=-17:TP=-1.5:LRA=9"
STYLE = {
    # the narrator of the prologue: warm and slow
    "NARRATOR": (["fr-BE-GerardNeural", "fr-FR-YvesNeural"], "-8%", "-3Hz", CLEAN),
    # Nour: a young scavenger, quick and curious
    "NOUR": (["fr-FR-YvesNeural", "fr-CA-AntoineNeural"], "+4%", "+10Hz", CLEAN),
    # Nour thinking: closer and softer
    "NOUR*": (["fr-FR-YvesNeural", "fr-CA-AntoineNeural"], "+0%", "+8Hz",
              "highpass=f=90,lowpass=f=7000,aecho=0.8:0.5:25:0.15,loudnorm=I=-20:TP=-2:LRA=9"),
    # the Curator: a museum AI, slow, low, metallic, slightly broken
    "CURATOR": (["fr-CH-FabriceNeural", "fr-BE-GerardNeural"], "-10%", "-12Hz",
                "highpass=f=110,flanger=delay=2:depth=2:speed=0.4,aecho=0.8:0.6:14:0.35,acrusher=bits=11:mix=0.2,"
                "lowpass=f=7500,loudnorm=I=-17:TP=-1.5:LRA=9"),
    # Minerva the owl: calm, a little ethereal
    "OWL": (["fr-FR-YvetteNeural", "fr-CH-ArianeNeural", "fr-FR-DeniseNeural"], "-6%", "+4Hz",
            "highpass=f=90,aecho=0.8:0.8:70|140:0.3|0.15,loudnorm=I=-17:TP=-1.5:LRA=9"),
    # plaque, handwritten tag: read plainly
    "PLAQUE": (["fr-CH-ArianeNeural", "fr-FR-YvetteNeural"], "-5%", "+0Hz", CLEAN),
    "TAG": (["fr-CH-ArianeNeural", "fr-FR-YvetteNeural"], "-5%", "+0Hz", CLEAN),
}
STYLE["NOUR>"] = STYLE["NOUR"]   # Nour talking to the player
STYLE["OWL>"] = STYLE["OWL"]     # the Owl talking to the player


def clean_text(t: str) -> str:
    """What the voice actually reads: no glitch glyphs or quote marks, 'Y.M.' spelled out."""
    for ch in "█▓▒░«»\"“”":
        t = t.replace(ch, " ")
    t = t.replace("Y.M.", "Y. M.").replace("—", ", ").replace("…", "… ")
    return " ".join(t.split())


async def pick_voices():
    names = {v["ShortName"] for v in await edge_tts.list_voices()}
    chosen = {}
    for who, (prefs, *_rest) in STYLE.items():
        chosen[who] = next((p for p in prefs if p in names), None) or next(n for n in sorted(names) if n.startswith("fr-"))
    return chosen


async def record(line, voice, sem):
    who, text, out = line["who"], clean_text(line["text"]), OUT / f"{line['id']}.mp3"
    if out.exists() and not FORCE:
        return "kept"
    _, rate, pitch, filt = STYLE[who]
    async with sem:
        with tempfile.TemporaryDirectory() as tmp:
            raw = Path(tmp) / "raw.mp3"
            for attempt in range(3):
                try:
                    await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(str(raw))
                    break
                except Exception as e:  # the service sometimes drops a request: retry
                    if attempt == 2:
                        print(f"  ! {line['id']} {who}: {e}")
                        return "failed"
                    await asyncio.sleep(1.5)
            # pad 0.25 s of silence at the end so the echo tails are not cut, then mono 24 kHz MP3
            cmd = ["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-af", f"{filt},apad=pad_dur=0.25",
                   "-ac", "1", "-ar", "24000", "-codec:a", "libmp3lame", "-b:a", "56k", str(out)]
            proc = await asyncio.create_subprocess_exec(*cmd)
            if await proc.wait() != 0:
                print(f"  ! ffmpeg failed on {line['id']}")
                return "failed"
    return "new"


async def main():
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg is not on PATH")
    lines = json.loads((ROOT / "tools" / "lines.json").read_text(encoding="utf-8"))
    OUT.mkdir(exist_ok=True)
    voices = await pick_voices()
    print("voices:", {k: v for k, v in voices.items()})
    sem = asyncio.Semaphore(4)
    results = await asyncio.gather(*(record(l, voices[l["who"]], sem) for l in lines))
    ok = sorted(l["id"] for l, r in zip(lines, results) if r != "failed" and (OUT / f"{l['id']}.mp3").exists())
    # drop recordings of lines that no longer exist in the game
    for f in OUT.glob("*.mp3"):
        if f.stem not in ok:
            f.unlink()
    (OUT / "manifest.js").write_text(
        "// GENERATED by tools/gen-voices.py: the lines that have a recording in voice/<id>.mp3 (see sfx.js speak).\n"
        f"export default {json.dumps(ok)};\n", encoding="utf-8")
    print(f"{results.count('new')} recorded, {results.count('kept')} kept, {results.count('failed')} failed · "
          f"{len(ok)}/{len(lines)} lines voiced")


asyncio.run(main())
