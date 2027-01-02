# Boomtchik

Learn the electronic drum kit by playing. A game for young beginners, where
every element of the kit is a character named after the sound it makes: Boom
the bass drum, Tak the snare, Tchik the hi-hat. The kit answers: hit a pad and
its character jumps and says who it is.

**Status: a playable prototype.** World 1, "Qui est qui ?", teaches the
names of the eight elements: free play, meeting the band three at a time,
"Tape sur…" where the voice names an element and the child finds it, then
finding them by ear, repeating a sequence from memory, and hitting soft or
loud. World 2, "Le battement", is about timing: walking in step with a pulse
the kit itself plays, giving a bar back, two elements at once, keeping on through
a silence, and a tempo that climbs. World 3 goes from a grid to the drum staff,
world 4 builds a first real rhythm, and in world 5 the child drums for a band, which grows
as long as the beat holds. The whole plan is in
[docs/conception.md](docs/conception.md) (in French, like the game).

## Playing

Play it at <https://isc.github.io/boomtchik/>, or run it yourself:

```bash
npm install
npm start
```

Then open <http://localhost:4780>. Either way, use Chrome or Edge, with a drum
module plugged in over USB or paired over Bluetooth MIDI. Any kit that sends
General MIDI drum notes works; a pad that wakes the wrong character can be
taught in the settings (the gear on the menu). The reference kit is a Roland
TD-02K.

No kit at hand? Tap the characters, or use the keyboard: space for the bass
drum, `s` snare, `h` hi-hat, `t` `y` `f` the toms, `c` crash, `r` ride.

Safari has no Web MIDI, so in a browser on iPhone and iPad the game only plays
by touch. The kit is heard there through a small native app that wraps the
game and bridges CoreMIDI: [ios/](ios/README.md), to build and install
yourself for now.

## How it is built

A static site with no build step: everything the browser loads is in
`public/`, as ES modules.

| Path | What |
|---|---|
| `public/js/kit/` | The elements of a kit, and which MIDI note is which element |
| `public/js/midi/` | Web MIDI input, and the parsing of a drum module's messages |
| `public/js/game/` | The rules of each challenge, as pure functions: a hit in, events out |
| `public/js/render/` | The characters and the stage, in SVG |
| `public/js/audio/` | The voice, the band, and a small synthesised kit for playing without one |
| `public/js/locale/fr.js` | Every word the game shows or says |
| `public/voice/fr/` | The voice clips, one per line |
| `public/songs/` | The band's songs, a file per instrument |
| `public/js/main.js` | The page: turns the rules' events into pictures and voice |
| `ios/` | The iOS app: the game in a webview, with CoreMIDI behind Web MIDI |
| `scripts/` | The development server, the voice recorder, and the songs with their renderer |
| `test/` | Unit tests (Vitest) |
| `docs/` | The design document and the identity mockups |

Nothing leaves the device: progress is kept in `localStorage`, and there is no
account and no analytics. One exception: the iOS app, which only its maker's
family has, sends what is asked and hit to their own home, to tune the game
(`NOTEBOOK` in `public/js/main.js`, `store/journal.js`). That has to become a
choice before the app goes to anyone else. `npm run digest` sums up what was
received.

## Tests

```bash
npm test         # the rules
npm run robot    # every challenge played to its end, in WebKit (npx playwright install webkit, once)
```

## The voice

The lines are in `public/js/locale/fr.js`; `npm run voice` records the missing
clips through Mistral's Voxtral API (it needs `MISTRAL_API_KEY`), checking each
take by transcribing it back. The clips are committed: playing needs no key.

## The songs

Original tunes, written as notes in `scripts/songs/`; `npm run songs` renders them with
fluidsynth, the FluidR3_GM sound bank (MIT, by Frank Wen) and ffmpeg. The files are
committed too.

## License

Code under [MIT](LICENSE). Characters, drawings, voice clips, levels and
documents under [CC BY-SA 4.0](LICENSE-CONTENT.md). The name "Boomtchik" and
the characters as a brand are not licensed: a fork ships under another name.
The Fredoka font is under the SIL Open Font License (`public/fonts/OFL.txt`).
