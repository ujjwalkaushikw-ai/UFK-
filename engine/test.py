#!/usr/bin/env python3
"""Checks the parts of the engine that can go wrong without anyone noticing. Takes a few seconds.

    python3 engine/test.py
"""
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from scipy.io import wavfile

sys.dont_write_bytecode = True
ENGINE = Path(__file__).resolve().parent
sys.path.insert(0, str(ENGINE))
import make  # noqa: E402
import timeline  # noqa: E402
import voice  # noqa: E402

SR = 48000


def fake_voice(words):
    """A beep for every word, so the true times are known."""
    x = np.random.default_rng(1).normal(size=int((words[-1][2] + 1) * SR)) * 1e-4
    for _, a, b in words:
        i, j = int(a * SR), int(b * SR)
        x[i:j] += 0.5 * np.sin(2 * np.pi * 300 * np.arange(j - i) / SR)
    return x


def test_pauses():
    """Pauses get shorter, word times follow, and 16-bit and float recordings come out the same."""
    words = [["a", 0.5, 0.9], ["b", 1.9, 2.3], ["c", 4.3, 4.8], ["d", 4.9, 5.2]]  # two lines: "a b" / "c d"
    x, lengths = fake_voice(words), []
    with tempfile.TemporaryDirectory() as d:
        for name, data in (("float", x.astype(np.float32)), ("int16", (x * 32767).astype(np.int16)), ("quiet", (x * 0.05).astype(np.float32))):
            f = Path(d) / f"{name}.wav"
            wavfile.write(f, SR, data)
            y, moved = voice.tighten(voice.load(f, SR, Path(d)), words, [0, 0, 1, 1], {})
            lengths.append(len(y) / SR)
            assert np.abs(y).max() <= 1, f"{name}: too loud"
            for w, a, b in moved:
                loud = np.sqrt((y[int(a * SR):int(b * SR)] ** 2).mean())
                before = np.sqrt((y[int((a - 0.04) * SR):int((a - 0.015) * SR)] ** 2).mean())
                assert loud > 0.2 and (w == "d" or before < 0.02), f"{name}: the time of \"{w}\" is off after trimming"
    assert max(lengths) - min(lengths) < 0.03, f"recording formats give different lengths: {lengths}"
    assert lengths[0] < 3.5, "the pauses were not shortened"


def test_proofreading():
    """A clean reading passes. A repeat, an extra remark or a skipped phrase stops the film."""
    good = [["word", i * 0.4, i * 0.4 + 0.3] for i in range(12)]
    runs = [(True, a, b) for _, a, b in good]
    voice.proofread(good, runs)
    skipped = good[:5] + [["word", 2.0 + i * 0.06, 2.05 + i * 0.06] for i in range(3)] + [[w, a + 1, b + 1] for w, a, b in good[5:]]
    for name, words, heard in (("extra speech", good, runs + [(True, 6.0, 7.0)]), ("a skipped phrase", skipped, [])):
        try:
            voice.proofread(words, heard)
        except SystemExit:
            continue
        raise AssertionError(f"{name} was not noticed")


def test_speed():
    """A faster voice really gets shorter by the same amount as the word times."""
    with tempfile.TemporaryDirectory() as d:
        src, out = Path(d) / "a.wav", Path(d) / "b.wav"
        wavfile.write(src, SR, fake_voice([["a", 0.2, 3.0]]).astype(np.float32))
        voice.clean(src, out, 1.1)
        assert abs(len(wavfile.read(out)[1]) / SR - 4.0 / 1.1) < 0.06


def test_timeline():
    """Pictures, captions and length all follow the words, for every episode."""
    for folder in sorted(p.parent for p in (ENGINE.parent / "episodes").glob("*/script.json")):
        script = timeline.load(folder)
        words = timeline.guess_words(script)
        slow = [[w, a * 1.7, b * 1.7] for w, a, b in words]
        for said in (words, slow):
            tl = timeline.build(script, said)
            assert tl["end"] > said[-1][2], f"{folder.name}: the film ends before the voice does"
            k = 0
            for c in (c for line in script["lines"] for c in line):
                for cue, lead in c.get("cue", {}).items():
                    assert abs(tl["cues"][cue] - max(0, said[k][1] - lead)) < 0.002, f"{folder.name}: cue {cue} is not on its word"
                k += len(timeline.spoken(c["say"]))
            caps = tl["captions"]
            assert all(a["t0"] < a["t1"] <= b["t0"] + 1e-9 for a, b in zip(caps, caps[1:])), f"{folder.name}: captions overlap"
            assert caps[-1]["t1"] == tl["end"]


def test_voice_first():
    """Without a voiceover there is no film, and previews carry no captions."""
    with tempfile.TemporaryDirectory() as d:
        folder = Path(d) / "film"
        folder.mkdir()
        (folder / "script.json").write_text('{"lines": [[{"say": "Hello there.", "show": "HELLO"}]]}')
        assert make.prepare(folder)[1]["captions"] == []
        try:
            make.main(str(folder))
        except SystemExit as e:
            assert "voiceover comes first" in str(e)
        else:
            raise AssertionError("a film was made without a voiceover")
        assert not list(folder.rglob("*.mp4"))


def test_public_repo():
    """This repo is public: no photos, recordings, videos, keys or login files may be committed."""
    names = subprocess.run(["git", "-C", str(ENGINE.parent), "ls-files", "-co", "--exclude-standard"], capture_output=True, text=True).stdout.split("\n")
    for name in filter(None, names):
        f = ENGINE.parent / name
        assert f.suffix in (".py", ".js") or f.name in (".gitignore", "README.md", "package.json", "requirements.txt", "script.json"), f"{name} does not belong in a public repo"
        found = re.search(r"-----BEGIN [A-Z ]*PRIVATE KEY|\b(sk|pk|rk)[-_][A-Za-z0-9_-]{20,}|\bgh[pousr]_[A-Za-z0-9]{30,}|\bAKIA[0-9A-Z]{16}|\bAIza[\w-]{30,}|\bxox[abp]-[\w-]{10,}|data:(image|audio|video)/[\w+]+;base64", f.read_text())
        assert not found, f"{name} looks like it contains a key or an embedded picture"


if __name__ == "__main__":
    for name, check in list(globals().items()):
        if name.startswith("test_"):
            check()
            print("ok  ", name[5:].replace("_", " "))
