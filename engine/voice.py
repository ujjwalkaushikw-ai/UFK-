"""Turns one raw voice recording into the final voice track and the exact time of every word.

find words -> shorten pauses -> clean up and set the loudness (and speed). The word times are carried
through every step, so captions and pictures stay on the voice.
"""
import json
import re
import subprocess

import numpy as np
from scipy.io import wavfile

SR = 48000
HOP = SR // 100  # pauses are measured in steps of a hundredth of a second


def ffmpeg(*args):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", *map(str, args)], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit("ffmpeg stopped: " + r.stderr.strip()[-400:])
    return r.stderr


def quiet_runs(x, rate, floor=-47):
    """[(is_speech, start, end)] in seconds. x is audio between -1 and 1."""
    hop = rate // 100
    n = len(x) // hop
    level = 20 * np.log10(np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9)
    hum, loud = np.percentile(level, [3, 95])
    on = level > max(floor, min(hum + 9, loud - 20))  # louder than the hum of the room, but never so strict that soft sounds are lost

    def runs():
        cuts = np.flatnonzero(np.diff(on.astype(int))) + 1
        return [(bool(on[a]), a, b) for a, b in zip([0, *cuts], [*cuts, n])]

    for speech, a, b in runs():  # close tiny holes
        if not speech and b - a < 12 and a > 0:
            on[a:b] = True
    for speech, a, b in runs():  # drop tiny clicks
        if speech and b - a < 6:
            on[a:b] = False
    return [(s, a / 100, b / 100) for s, a, b in runs()]


def proofread(words, runs):
    """Stops if something was said that is not in the script, or if words of the script were left out."""
    for speech, a, b in runs:
        if speech and b - a > 0.5 and not any(s < b and e > a for _, s, e in words):
            raise SystemExit(f"Something is said at {a:.1f} s in the recording that is not in the script: a repeat, a false start or an extra remark. Cut it out, or record again.")
    # words that were never said get squeezed into a gap, far faster than this speaker talks
    trios = [words[i:i + 3] for i in range(len(words) - 2)]
    pace = [(t[2][2] - t[0][1]) / sum(len(w) for w, _, _ in t) for t in trios]
    for t, p in zip(trios, pace):
        if p < 0.46 * np.median(pace):
            raise SystemExit(f'These words seem to be missing from the recording, at about {t[0][1]:.1f} s: "{" ".join(w for w, _, _ in t)}". Record that line again.')
    return words


def align(x, lines, say_as):
    """x: 16 kHz speech between -1 and 1. lines: [[word, ...], ...]. Returns [[word, start, end], ...]."""
    from pocketsphinx import Decoder

    x = x + np.random.default_rng(0).normal(size=len(x)) * 5e-4  # AI voices leave perfect silence, which the word finder can't handle
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    dec = Decoder(samprate=16000, bestpath=False, beam=1e-120, wbeam=1e-100, pbeam=1e-120, loglevel="FATAL")
    for w, sounds in say_as.items():
        if dec.lookup_word(w) is None:
            dec.add_word(w, sounds, True)
    unknown = sorted({w for line in lines for w in line if dec.lookup_word(w) is None})
    if unknown:
        raise SystemExit(f'Add how these words sound to "say_as" in script.json: {", ".join(unknown)}')

    def attempt(words, a, b):
        dec.set_align_text(" ".join(words))
        dec.start_utt()
        dec.process_raw(pcm[int(a * 16000):int(b * 16000)].tobytes(), full_utt=True)
        dec.end_utt()
        if not dec.hyp():
            return None
        got = [[re.sub(r"\(\d+\)$", "", s.word), round(a + s.start_frame / 100, 3), round(a + (s.end_frame + 1) / 100, 3)] for s in dec.seg() if s.word[0] not in "<["]
        return (dec.hyp().best_score / max(1, (b - a) * 100), got) if [g[0] for g in got] == words else None

    def finish(words):
        runs = quiet_runs(x, 16000)
        for w in words:  # a soft first word can be placed too early, in the pause before it
            for speech, a, b in runs:
                if not speech and b - a > 0.15 and a - 0.1 <= w[1] < b < w[2]:
                    w[1] = round(b, 3)
        return proofread(words, runs)

    total = len(x) / 16000
    whole = attempt([w for line in lines for w in line], 0, total)
    if whole:
        return finish(whole[1])
    # One unclear line can spoil the whole match. So go line by line, cutting only at pauses, and name the line that fails.
    pauses = [(a + b) / 2 for speech, a, b in quiet_runs(x, 16000) if not speech and b - a > 0.15 and a > 0]
    letters, pos, out = sum(len(w) for line in lines for w in line), 0.0, []
    for i, line in enumerate(lines):
        likely = total * sum(map(len, line)) / letters
        ends = [total] if i == len(lines) - 1 else [p for p in pauses if pos + 0.4 * likely < p < pos + 2.2 * likely]
        tries = [(r[0], e, r[1]) for e in ends if (r := attempt(line, pos, e))]
        if not tries:
            raise SystemExit(f'Could not hear line {i + 1} in the recording, from about {pos:.1f} s: "{" ".join(line)}". Record that line again, or change the script to what was said.')
        _, pos, got = max(tries)
        out += got
    return finish(out)


def tighten(x, words, line_of, hold):
    """Shortens pauses: 0.13 s inside a line, 0.30 s between lines, or the "hold" after a phrase. x: 48 kHz, -1 to 1."""
    talk = [[max(0, int(a * SR) - 6 * HOP), min(len(x), int(b * SR) + 6 * HOP)] for s, a, b in quiet_runs(x, SR) if s]
    M = [talk[0]]
    for a, b in talk[1:]:
        if a <= M[-1][1]:
            M[-1][1] = b
        else:
            M.append([a, b])
    fade, out, moved, n = int(0.012 * SR), [], [], 0  # moved: (old start, old end, new start)

    def keep(piece, a, b):
        nonlocal n
        moved.append((a / SR, b / SR, n / SR, (n + len(piece)) / SR))
        out.append(piece)
        n += len(piece)

    first = max(0, M[0][0] - int(0.05 * SR))
    keep(x[first:M[0][0]], first, M[0][0])
    for i, (a, b) in enumerate(M):
        keep(x[a:b], a, b)
        if i + 1 == len(M):
            break
        c = M[i + 1][0]
        w = next((j for j, (_, s, _) in enumerate(words) if s >= c / SR - 0.02), None)
        want = 0.13 if not w or line_of[w] == line_of[w - 1] else 0.30
        want = max(want, hold.get(w, 0))
        half = int(min(want, (c - b) / SR) * SR / 2)
        A, B = x[b:b + half + fade], x[max(b, c - half - fade):c]
        if c - b > 2 * (half + fade):
            ramp = np.linspace(0, 1, fade)
            keep(np.concatenate([A[:-fade], A[-fade:] * (1 - ramp) + B[:fade] * ramp, B[fade:]]), b, c)
        else:
            keep(x[b:c], b, c)
    b = M[-1][1]
    keep(x[b:b + int(0.4 * SR)], b, min(len(x), b + int(0.4 * SR)))

    def new_time(t):
        for a, b, c, d in moved:
            if t <= b:
                return round(c + (max(t, a) - a) * ((d - c) / (b - a) if b > a else 0), 3)
        return round(moved[-1][3], 3)

    return np.concatenate(out), [[w, new_time(a), new_time(b)] for w, a, b in words]


def even(src, target, before="anull"):
    """The ffmpeg filter that brings src to one steady loudness (LUFS) without clipping. Measures first, then corrects."""
    goal = f"loudnorm=I={target}:TP=-1.5:LRA=9"
    said = ffmpeg("-i", src, "-af", f"{before},{goal}:print_format=json", "-f", "null", "-")
    m = json.loads(said[said.rindex("{"):said.rindex("}") + 1])
    return f"{before},{goal}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample={SR}"


def clean(src, dst, tempo):
    """Noise, tone, level, speed, then an even loudness."""
    chain = f"highpass=f=80,lowpass=f=15000,afftdn=nf=-52:nr=14:tn=1,atempo={tempo},equalizer=f=3500:t=q:w=1.2:g=2,deesser=i=0.35,acompressor=threshold=-30dB:ratio=3:attack=8:release=120:makeup=8"
    ffmpeg("-i", src, "-af", even(src, -16, chain), "-ac", 1, "-c:a", "pcm_f32le", dst)


def load(recording, rate, build):
    """Any file type and any volume format in; one channel out, at the same comfortable level every time."""
    f = build / "raw.wav"
    ffmpeg("-i", recording, "-ac", 1, "-ar", rate, "-c:a", "pcm_f32le", f)
    x = wavfile.read(f)[1]
    f.unlink()
    loud = np.percentile(np.abs(x), 99.9) if len(x) else 0
    if loud < 1e-4:
        raise SystemExit(f"{recording.name} is silent.")
    return x * (0.4 / loud)


def process(recording, script, build, spoken):
    """Writes build/voice.wav and returns the final word times."""
    lines = [[w for c in line for w in spoken(c["say"])] for line in script["lines"]]
    words = align(load(recording, 16000, build), lines, script.get("say_as", {}))
    line_of = [i for i, line in enumerate(lines) for _ in line]
    hold, k = {}, 0
    for c in (c for line in script["lines"] for c in line):
        k += len(spoken(c["say"]))
        if "hold" in c:
            hold[k] = c["hold"]
    x, words = tighten(load(recording, SR, build), words, line_of, hold)
    wavfile.write(build / "tight.wav", SR, x.astype(np.float32))
    tempo = script.get("tempo", 1.0)
    clean(build / "tight.wav", build / "voice.wav", tempo)
    (build / "tight.wav").unlink()
    return [[w, round(a / tempo, 3), round(b / tempo, 3)] for w, a, b in words]
