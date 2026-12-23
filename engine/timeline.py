"""Works out when everything happens, from the script and (once there is one) the recorded voice.

A moment in the film is tied to the words it belongs to ("cue" in script.json), never to a typed-in time.
So a slower or faster voice moves the pictures, captions, sounds and the length of the film together.
"""
import json
import re


def spoken(text):
    """The words as they are said: lower case, no punctuation, hyphens split."""
    return re.sub(r"[^a-z' ]", " ", text.lower().replace("’", "'")).split()


def load(folder):
    """Reads script.json and stops with a clear message if something in it can't work."""
    script = json.loads((folder / "script.json").read_text())
    cues = set()
    for n, line in enumerate(script["lines"], 1):
        for c in line:
            where = f'line {n}, "{c["say"]}"'
            if not spoken(c["say"]):
                raise SystemExit(f"script.json {where}: nothing to say.")
            if re.search(r"\d", c["say"]):
                raise SystemExit(f"script.json {where}: write numbers as words in \"say\".")
            if len(c["show"].split()) > 3:
                raise SystemExit(f"script.json {where}: a caption can have three words at most.")
            for name in c.get("cue", {}):
                if name in cues:
                    raise SystemExit(f"script.json {where}: the cue \"{name}\" is used twice.")
                cues.add(name)
    for s in script.get("sounds", []):
        for name in (s["at"], s.get("until")):
            if isinstance(name, str) and name not in cues:
                raise SystemExit(f"script.json sounds: there is no cue called \"{name}\".")
    return script


def guess_words(script):
    """Before there is a voiceover, for previews only: reading speed guessed from the length of each phrase."""
    t, words = 0.0, []
    for li, line in enumerate(script["lines"]):
        for c in line:
            ws = spoken(c["say"])
            for w in ws:
                d = 0.05 + 0.055 * len(w)
                words.append([w, round(t, 3), round(t + d, 3)])
                t += d + 0.05
            t += {".": 0.5, "?": 0.5, "!": 0.5, ",": 0.25, ":": 0.4}.get(c["say"].strip()[-1], 0.0) + c.get("hold", 0)
    return words


def build(script, words):
    """words = [[word, start, end], ...] for the whole script, in order."""
    chunks = [c for line in script["lines"] for c in line]
    want = [w for c in chunks for w in spoken(c["say"])]
    if [w for w, _, _ in words] != want:
        raise SystemExit("The word times don't belong to this script. Delete the build folder and run again.")
    k, spans = 0, []
    for c in chunks:
        n = len(spoken(c["say"]))
        spans.append((words[k][1], words[k + n - 1][2]))
        k += n
    end = round(spans[-1][1] + script.get("tail", 1.0), 3)
    cues, captions = {}, []
    last = {id(c): line[-1] for line in script["lines"] for c in line}
    for i, (c, (a, b)) in enumerate(zip(chunks, spans)):
        for name, lead in c.get("cue", {}).items():
            cues[name] = round(max(0, a - lead), 3)
        if not c["show"]:
            continue
        # stay up until the next phrase, unless there is a real pause or the sentence is over
        nxt = spans[i + 1][0] if i + 1 < len(spans) else end
        stay = i + 1 == len(spans) or (nxt - b < 0.6 and c is not last[id(c)])
        captions.append(dict(show=c["show"], t0=0 if i == 0 else round(a, 3), t1=round(nxt if stay else min(nxt, b + 0.3), 3)))
    return dict(end=end, cues=cues, captions=captions)
