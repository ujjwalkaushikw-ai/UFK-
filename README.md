# Building it Bigg

An engine for animated founder stories: painted people inside comic panels, where the panels are the transitions.
Everything is drawn by code. A film is a script, some drawings and one command.

## Make a film

The voiceover always comes first. Pictures, captions, sound effects and the length of the film are all timed to it, so
without a voiceover the engine stops and makes no film.

1. Record or generate the words in `episodes/royal-enfield/script.json`, in order, as one file with nothing else in it.
2. Save it in the same folder as `voice.wav` (any sound file whose name starts with "voice" works).
3. Run

```
python3 engine/make.py royal-enfield
```

The engine finds every word, shortens the pauses, cleans the sound and sets the loudness. If it can't hear a line, it
stops and tells you which one. It also stops if you repeat yourself, say something extra or skip a phrase.

The finished video is `episodes/royal-enfield/build/royal-enfield.mp4`. While it is being made it is called
`royal-enfield.tmp.mp4`, so a file with the finished name is always a finished film.

**First time on a computer:** install [ffmpeg](https://ffmpeg.org) and the [Inter font](https://rsms.me/inter)
(the captions use Inter Display), then run

```
pip install -r requirements.txt
npm install
npx playwright install chromium
```

## Other commands

The first three also work before there is a voiceover, for looking at the art. The timing is then only a guess, and there
are no captions.

| Command | What you get |
|---|---|
| `python3 engine/make.py royal-enfield stills 1.5 3.2` | single moments on one sheet |
| `python3 engine/make.py royal-enfield cast` | everyone in the film on one sheet |
| `python3 engine/make.py royal-enfield check` | draws moments twice and compares them, so nothing flickers |
| `python3 engine/test.py` | checks the voice, the timing, and that nothing private is in this repo |

## Where things are

| File | What it does |
|---|---|
| `engine/paint.js` | the painted look: sharp planes, hair, rim light, and the pale backgrounds (`PALE`) |
| `engine/stage.js` | panels, cracks, shatters, page turns, captions, shake |
| `engine/people.js` | live eyes, and invented side characters |
| `engine/timeline.py` | turns words into times |
| `engine/voice.py`, `engine/sound.py` | the voice, the sound effects and the mix |
| `engine/render.js`, `engine/make.py` | draw the film and put it together |
| `episodes/royal-enfield/` | the first example film |

## Start a new film

Copy `episodes/royal-enfield` to a new name and change:

- `script.json`: the words, the captions (`*yellow*` for key words) and the sounds. `cue` names a moment, tied to the
  words it sits on. The number is how many seconds early it starts.
- `lal_young.js`, `lal_now.js`: the people. One file for each face, painted from its own picture. Two ages of the same
  person are two separate faces.
- `sets.js`, `bike.js`: the places and things.
- `scenes.js` (and any other `scenes*.js`): what happens, always timed from a cue (`T.drop`, `T.rise`), never from a typed-in second.

House rules: pale backgrounds only, at most three words in a caption, no text in the bottom fifth of the screen,
big sounds only on big moments, no company logos and no invented quotes.

## This repo is public

Photos, recordings, videos, API keys and login files stay on your computer. `.gitignore` only lets
code, scripts and this page in, and `python3 engine/test.py` checks that.
