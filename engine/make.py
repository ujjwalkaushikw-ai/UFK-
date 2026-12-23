#!/usr/bin/env python3
"""Makes a Building it Bigg film from an episode folder.

    python3 engine/make.py royal-enfield                    the finished film, with sound
    python3 engine/make.py royal-enfield stills 1.5 3.2     single moments, as one sheet
    python3 engine/make.py royal-enfield cast               everyone in the episode, as one sheet
    python3 engine/make.py royal-enfield check              proves that no frame flickers

The voiceover comes first: put it in the episode folder as voice.wav (or .m4a, .mp3) and everything is timed to it.
Without one there is no film, only previews with rough timing and no captions.
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
import timeline  # noqa: E402

ENGINE = Path(__file__).resolve().parent


def prepare(folder):
    """Writes build/timeline.json. Works on the voice only when the recording or the script has changed."""
    build = folder / "build"
    build.mkdir(exist_ok=True)
    script = timeline.load(folder)
    found = sorted(p for p in folder.iterdir() if p.is_file() and p.name.lower().startswith("voice"))
    if len(found) > 1:
        raise SystemExit(f"Keep only one recording in {folder.name}: " + ", ".join(p.name for p in found))
    if found:
        import voice
        saved = build / "words.json"
        key = hashlib.sha1(found[0].read_bytes() + (folder / "script.json").read_bytes() + (ENGINE / "voice.py").read_bytes()).hexdigest()
        old = json.loads(saved.read_text()) if saved.exists() else {}
        if old.get("made_from") != key or not (build / "voice.wav").exists():
            old = dict(made_from=key, words=voice.process(found[0], script, build, timeline.spoken))
            saved.write_text(json.dumps(old))
        words = old["words"]
    else:
        words = timeline.guess_words(script)
    tl = timeline.build(script, words)
    if not found:
        tl["captions"] = []  # captions only ever come from a real voice
    (build / "timeline.json").write_text(json.dumps(tl))
    print(f"{tl['end']} s long, " + (f"timed to {found[0].name}" if found else "rough timing and no captions, because there is no voiceover yet"))
    return script, tl, build, bool(found)


def draw(folder, *job):
    if subprocess.run(["node", str(ENGINE / "render.js"), folder.name, *job]).returncode:
        raise SystemExit("Stopped. No new film was saved.")


def main(episode=None, job="film", *args):
    folder = ENGINE.parent / "episodes" / (episode or "")
    if not episode or not (folder / "script.json").exists():
        raise SystemExit(__doc__)
    script, tl, build, narrated = prepare(folder)
    if job != "film":
        return draw(folder, job, *args)
    if not narrated:
        raise SystemExit(f"No film was made: the voiceover comes first. Save it as {folder / 'voice.wav'} (any sound file whose name starts with 'voice' works) and run this again.")
    import sound
    from voice import even, ffmpeg
    final, working, silent, mix = build / f"{episode}.mp4", build / f"{episode}.tmp.mp4", build / "silent.tmp.mp4", build / "mix.wav"
    sound.make(script, tl, build)
    draw(folder, "film")
    ffmpeg("-i", silent, "-i", mix, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", even(mix, -14, "alimiter=limit=0.6:attack=3:release=60:level=false"), "-ac", 2, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", working)
    working.replace(final)  # the finished name only ever belongs to a finished film
    silent.unlink()
    mix.unlink()
    print(final)


if __name__ == "__main__":
    main(*sys.argv[1:])
