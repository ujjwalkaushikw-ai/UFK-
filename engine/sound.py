"""Makes every sound from scratch, places them on the cues in script.json, and mixes them under the voice.

A few big hits only: nothing plays on a cut unless script.json asks for it.
"""
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter, sosfilt

SR = 48000


def tt(d):
    return np.arange(int(d * SR)) / SR


def band(x, lo=None, hi=None):
    if hi:
        x = sosfilt(butter(2, hi, "low", fs=SR, output="sos"), x)
    if lo:
        x = sosfilt(butter(2, lo, "high", fs=SR, output="sos"), x)
    return x


# Each sound gets the random generator and its length in seconds. Only the long ones use the length.
def boom(r, d, length=1.1, f0=120, f1=38):
    t = tt(length)
    return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 16)) / SR) * np.exp(-t * 4.2)


def thud(r, d, hi=700):
    t = tt(0.35)
    return band(r.normal(size=len(t)), hi=hi) * np.exp(-t * 20) * 2.2 + np.sin(2 * np.pi * 74 * t) * np.exp(-t * 13)


def slam(r, d):
    return thud(r, d, 1500)


def crack(r, d):
    t = tt(0.7)
    x = band(r.normal(size=len(t)), lo=2200) * np.exp(-t * 26)
    u = tt(0.03)
    for _ in range(26):
        i = int(r.random() ** 1.6 * 0.45 * SR)
        x[i:i + len(u)] += np.sin(2 * np.pi * r.uniform(2600, 7600) * u) * np.exp(-u * 130) * 0.5
    return x


def page(r, d):
    t = tt(0.42)
    return band(r.normal(size=len(t)), lo=700, hi=5200) * np.sin(np.pi * t / 0.42) ** 2


def drone(r, d):
    t = tt(d)
    x = sum(np.sin(2 * np.pi * f * t + p) + 0.4 * np.sin(4 * np.pi * f * 1.002 * t) for f, p in [(55, 0), (82.4, 1), (110.3, 2)])
    return x * np.minimum(1, t / 0.6) * (1 - 0.35 * np.sin(2 * np.pi * 0.2 * t) ** 2)


def lift(r, d):
    t = tt(d)
    return sum(np.sin(2 * np.pi * f * t) for f in (220, 277.2, 329.6)) * np.minimum(1, t / 1.8)


def heartbeat(r, d):
    x, beat = np.zeros(int(d * SR)), boom(r, d, 0.35, 80, 48)
    for t in np.arange(0, d, 0.8):
        i = int(t * SR)
        x[i:i + len(beat)] += beat[:len(x) - i]
    return x


def rain(r, d):
    t = tt(d)
    return band(r.normal(size=len(t)), lo=900, hi=6500) * np.minimum(1, np.minimum(t / 0.3, (d - t) / 0.4))


def guitar(r, d):
    """Slow picking on a warm open chord. Each string is a burst of noise that rings through a short loop."""
    x = np.zeros(int(d * SR))
    for n, t in enumerate(np.arange(0, d - 0.1, 0.27)):
        loop = round(SR / (98, 146.8, 196, 246.9, 293.7, 246.9, 196, 146.8)[n % 8])
        pluck = np.zeros(int(1.8 * SR))
        pluck[:loop] = band(r.normal(size=loop), hi=3000)
        ring = lfilter([1], np.r_[1, np.zeros(loop - 1), -0.498, -0.498], pluck)
        i = int(t * SR)
        x[i:i + len(ring)] += ring[:len(x) - i] / np.abs(ring).max()
    return x


def drums(r, d):
    """Kick, snare and hats at 112 beats a minute."""
    x, beat = np.zeros(int(d * SR)), 60 / 112
    t = tt(0.22)
    snare = (band(r.normal(size=len(t)), lo=900, hi=7000) * 1.4 + 0.5 * np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 22)
    hat = band(r.normal(size=len(t)), lo=7000) * np.exp(-t * 60) * 0.35
    kick = boom(r, d, 0.3, 150, 46) * 1.3
    for n in range(int(d / beat * 2) + 1):
        for hit in [hat] + ([kick] if n % 8 in (0, 3, 4) else []) + ([snare] if n % 4 == 2 else []):
            i = int(n * beat / 2 * SR)
            x[i:i + len(hit)] += hit[:max(0, len(x) - i)]
    return x


SOUNDS = {f.__name__: f for f in (boom, thud, slam, crack, page, drone, lift, heartbeat, rain, guitar, drums)}


def make(script, timeline, build):
    """Writes build/mix.wav, exactly as long as the film."""
    end, n = timeline["end"], round(timeline["end"] * SR)
    when = lambda at: at if isinstance(at, (int, float)) else timeline["cues"][at]
    bed = np.zeros(n)
    for i, s in enumerate(script.get("sounds", [])):
        if s["play"] not in SOUNDS:
            raise SystemExit(f'script.json sounds: there is no sound called "{s["play"]}". Choose from: {", ".join(SOUNDS)}.')
        a = when(s["at"]) + s.get("plus", 0)
        x = SOUNDS[s["play"]](np.random.default_rng(100 + i), max(0.5, when(s.get("until", end)) - a)) * s.get("gain", 1)
        if "until" in s:
            f = min(len(x), int(0.3 * SR))
            x[-f:] *= np.linspace(1, 0, f)
        k = int(a * SR)
        bed[k:k + len(x)] += x[:max(0, n - k)]
    bed = np.tanh(bed * 1.1)
    voice = np.zeros(n)
    v = wavfile.read(build / "voice.wav")[1][:n]
    voice[:len(v)] = v
    bed = bed * 0.5 * duck(voice) + voice
    fade = int(0.12 * SR)
    bed[-fade:] *= np.linspace(1, 0, fade)
    wavfile.write(build / "mix.wav", SR, bed.astype(np.float32))


def duck(voice):
    """Turns everything else down 9 dB while someone is speaking: quickly down, slowly back up."""
    hop = SR // 100
    n = len(voice) // hop
    talking = 20 * np.log10(np.sqrt((voice[: n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9) > -42
    g, now = np.zeros(n), 0.0
    for i, on in enumerate(talking):
        now += (on - now) * (0.22 if on > now else 0.033)
        g[i] = now
    g = np.repeat(10 ** (-9 * g / 20), hop)
    return np.pad(g, (0, len(voice) - len(g)), mode="edge")
