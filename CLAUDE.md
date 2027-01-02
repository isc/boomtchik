# Boomtchik — working conventions

A game that teaches the electronic drum kit to a young beginner. The design,
the levels to come and the decisions taken are in `docs/conception.md`: read it
before adding a world or changing how the game speaks to the child.

## Rules

- **No personal data about the child** (name, age, practice history) anywhere
  in this repository: it is public. "The first player" is as specific as a
  file gets.
- **PR titles, commits and code comments in English.** The game, its lines and
  `docs/` are in French. The game says *tu* to the child.
- **No build step.** The browser loads `public/` as it is, in ES modules; a
  library is vendored under `public/vendor/`, never fetched from a CDN.
- **Never size a page or a full-screen box with `vh`, `dvh`, `svh` or `lvh`**,
  nor anything computed from them: installed on Android, Chrome counts the
  status bar in them and the page overflows. Heights come from `height: 100%`
  chained down from `<html>` (`.app`).

## How the code is split

- **Rules are pure** (`public/js/game/`, `kit/noteMap.js`, `midi/parse.js`):
  no DOM, no audio, no clock. A challenge is a state and a reducer — a hit in,
  the next state and a list of events out — and every rule has a unit test in
  `test/`. A new challenge is a new module with the four exports
  `game/challenges.js` describes, added to its table: the page plays it
  without a branch of its own.
- **`main.js` turns events into pictures and voice** (the `SHOW` table). It
  owns no rule: if a branch there decides who is right, it belongs in `game/`.
- **The stage only draws** (`render/stage.js`): the page tells it what
  happened.
- **Stars belong to a player** (`store/players.js`), what is known of the kit to
  the device. The lines speak to a girl, a boy or a grown-up alike: nothing that
  agrees with who plays.
- **The practice notebook** (`store/journal.js`) notes every event shown and
  every hit. The iOS app sends them to the maker's home; a browser sends
  nothing. `npm run digest -- <folder>` sums up what was received. What a
  notebook says is personal data: none of it in this repository, commit messages
  included.
- **An open page takes a newer game by itself** (`js/update.js`), on the menu or
  between two challenges. The deploy stamps `js/version.js`; `'dev'` never looks.
  What the page would lose in a reload has to be kept first.
- **A bar is written in `render/track.js`**, as a grid or on the staff; the staff's
  places and engraving are in `render/staff.js`, after §5 of `docs/conception.md`.
- **The band's songs are written as notes** (`scripts/songs/`), rendered by `npm run
  songs` (fluidsynth and ffmpeg, no key needed) into an mp3 per instrument, committed.
  They sound from this device, late on the kit: `audio/band.js` starts them ahead by
  what the soundcheck measured (`game/tune.js`), and finds the music in a file by the
  click before it, since decoders disagree on an mp3's first silence.
- **The iOS app (`ios/`) loads the site**, and stands in for the two things
  WebKit lacks with injected scripts — Web MIDI, the wake lock — tested in
  `test/` like any rule. The game knows one thing about it, `bluetoothPairing`
  in `midi/input.js`; anything else it needs there is a web standard to
  emulate in a shim, not a branch in the game. `ios/README.md` has the rest.

## The elements' code is fixed

Each element has one colour and one shape, everywhere: stage, menu, and later
the grid and the staff. Drums are round, cymbals are crosses — the drum staff's
own noteheads. The table is §2 of `docs/conception.md`; `kit/elements.js` is
its only copy in code. Timing feedback therefore never relies on a colour
alone.

## Voice lines

`public/js/locale/fr.js` is the source: a line's `text` is shown, its `say`
(when given) is what the synthesiser reads. After adding or changing a line:

```bash
MISTRAL_API_KEY=$(tr -d '[:space:]' < ~/.mistral/api-key) npm run voice            # the missing ones
MISTRAL_API_KEY=$(tr -d '[:space:]' < ~/.mistral/api-key) npm run voice find-kick  # this one again
```

- **No single-word line.** The synthesiser garbles them (« Un ! » came out as
  « Hein ? »); `test/voice.test.js` holds lines to three words, the cheers
  excepted. Something short is a sound (`audio/chime.js`), not a word.
- **A name the synthesiser cannot say is a name to change**, not to respell:
  the crash was « Pschh », which it skipped, and became « Pschitt ».
- The recorder transcribes each take back and records again one whose opening
  was swallowed. It cannot judge a nickname: listen to a new clip.
- **Nor can it judge an accent**: it writes « Tape » whether the word was said
  in French or in English, and the synthesiser drifts to English on some takes.
  A phoneme recogniser does tell them apart
  (`facebook/wav2vec2-lv-60-espeak-cv-ft`: /tap/ against /teɪp/). A word that
  drifts gets a spelling of its own in `say`: « Tapp », « la raïde » — the ride
  is said the English way, the crash the French way.
- **« Tchik » is fragile**: swallowed at the start of a line, and « sans Tchik » is
  heard as « sans chic ». Put it after a vowel, or after a short sentence.
- Clips are committed, and `test/voice.test.js` fails on a line without a clip
  or a clip without a line.

## Trying it in a browser

`npm start` serves `public/` on <http://localhost:4780>. Without a kit, the
keyboard plays (keys in `kit/elements.js`). To exercise the MIDI path, give the
page a fake module before opening the settings and touching « Chercher »:

```js
const input = { name: 'TD-02', state: 'connected', onmidimessage: null }
navigator.requestMIDIAccess = async () => ({ inputs: new Map([['1', input]]), onstatechange: null })
// then: input.onmidimessage({ data: Uint8Array.from([0x99, 38, 100]), timeStamp: performance.now() })
```

`npm run robot` plays every challenge to its end in WebKit, once well and once
clumsily, in a minute or two (`npm run robot -- duo-1` for that one), and leaves
pictures in `tmp/robot/`. Run it after touching the game. A challenge with events
of a new kind has to be taught to the robot's hands, `scripts/robot/player.js`.

Otherwise, use the Playwright CLI with a session name of your own (`playwright-cli
-s=<name> …`), opened from a throwaway directory.
