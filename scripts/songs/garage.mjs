// "Le rock du garage": an original tune, in A minor, six phrases of four bars and
// a last chord, for the drummer to hold together. Verses on a riff the bass and
// the guitar share, choruses where the keys sing; the last bar of a phrase climbs
// back to its start, and leaves room for a fill.
//
// Notes are [beat, length in beats, MIDI key, velocity], from the first beat of
// the song.
const BAR = 4
const PHRASE = 4 * BAR
const VERSES = [0, 1, 3]
const CHORUSES = [2, 4, 5]
const LAST = 6 * PHRASE

const A1 = 33
const [F1, G1, GS1, C2, D2, E2, E1] = [29, 31, 32, 36, 38, 40, 28]
// A power chord: root, fifth, octave.
const power = (beat, length, root, velocity) => [0, 7, 12].map((up) => [beat, length, root + up, velocity])

// Two bars, in beats: where, how long, what.
const RIFF = [
  [0, 0.5, A1], [0.5, 0.5, A1], [1.5, 0.5, C2], [2, 1, D2], [3, 0.5, C2], [3.5, 0.5, A1],
  [4, 0.5, A1], [4.5, 0.5, A1], [5.5, 0.5, C2], [6, 1, D2], [7, 0.5, E2], [7.5, 0.5, D2],
]
// The fourth bar of a verse: one chord, then room, and a step up to the start.
const TURN = [[12, 2, E1], [14, 1, G1], [15, 1, GS1]]
const CHORUS = [F1, C2, G1, A1]

const verse = (from) => [
  ...RIFF.map(([beat, ...note]) => [from + beat, ...note]),
  ...RIFF.slice(0, 6).map(([beat, ...note]) => [from + 8 + beat, ...note]),
  ...TURN.map(([beat, ...note]) => [from + beat, ...note]),
]

const bass = [
  ...VERSES.flatMap((phrase) => verse(phrase * PHRASE).map(([beat, length, key]) => [beat, length * 0.92, key, beat % 1 ? 92 : 108])),
  // Eighths on the root, the octave on the last of each bar.
  ...CHORUSES.flatMap((phrase) =>
    CHORUS.flatMap((root, bar) =>
      Array.from({ length: 8 }, (_, i) => [phrase * PHRASE + bar * BAR + i / 2, 0.44, i === 7 ? root + 12 : root, i % 2 ? 88 : 106]),
    ),
  ),
  [LAST, 5, A1, 112],
]

const guitar = [
  ...VERSES.flatMap((phrase) => verse(phrase * PHRASE).flatMap(([beat, length, key]) => power(beat, length * 0.85, key + 12, beat % 1 ? 96 : 112))),
  ...CHORUSES.flatMap((phrase) =>
    CHORUS.flatMap((root, bar) => {
      const from = phrase * PHRASE + bar * BAR
      return [[0, 1.4], [1.5, 0.45], [2, 1.4], [3.5, 0.45]].flatMap(([beat, length]) => power(from + beat, length, root + 12, beat % 1 ? 98 : 114))
    }),
  ),
  ...power(LAST, 6, A1 + 12, 120),
]

// The tune of the choruses, a bar a line.
const TUNE = [
  [[0, 1, 69], [1, 1, 72], [2, 0.5, 69], [2.5, 0.5, 67], [3, 1, 69]],
  [[0, 1, 67], [1, 1, 64], [2, 2, 67]],
  [[0, 1, 71], [1, 1, 74], [2, 0.5, 71], [2.5, 0.5, 69], [3, 1, 71]],
  [[0, 1, 72], [1, 1, 71], [2, 2, 69]],
]
const CHORDS = [[53, 57, 60], [52, 55, 60], [55, 59, 62], [57, 60, 64]]

const keys = [
  // Short answers to the riff, once it is known.
  ...VERSES.flatMap((phrase) => [1, 5, 9].flatMap((beat) => [57, 60, 64].map((key) => [phrase * PHRASE + beat, 0.3, key + 12, 112]))),
  ...VERSES.flatMap((phrase) => [56, 59, 64].map((key) => [phrase * PHRASE + 12, 3.8, key + 12, 100])),
  ...CHORUSES.flatMap((phrase) =>
    TUNE.flatMap((bar, i) => {
      const from = phrase * PHRASE + i * BAR
      return [...bar.map(([beat, length, key]) => [from + beat, length * 0.95, key + 12, 104]), ...CHORDS[i].map((key) => [from, 3.9, key, 66])]
    }),
  ),
  ...[57, 60, 64, 69, 81].map((key) => [LAST, 5, key, 100]),
]

// Hands clapping on two and four, never quite together.
const CLAP = 39
const crowd = Array.from({ length: LAST / 2 }, (_, i) => 1 + 2 * i).flatMap((beat) => [0, 0.018, 0.035, 0.05].map((late, i) => [beat + late, 0.3, CLAP, 112 - 14 * i]))
const applause = [[0, 5], [3 * PHRASE, 5], [5 * PHRASE, 4], [LAST, 9]].map(([beat, length]) => [beat, length, 62, 110])

export default {
  tempo: 96,
  beats: LAST + 10,
  stems: {
    // The one bass of the bank whose notes start at once: the others take thirty
    // milliseconds to come up, late on the drums.
    bass: { gain: -4, parts: [{ program: 36, notes: bass }], effects: 'highpass=f=45,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3' },
    // Two guitars, one a hair late and out of tune with the other, as two are.
    guitar: {
      gain: -4,
      parts: [
        { program: 30, notes: guitar },
        { program: 29, notes: guitar, late: 0.012, cents: 9 },
      ],
      effects: 'highpass=f=110,lowpass=f=5200,acompressor=threshold=-18dB:ratio=3:attack=5:release=90:makeup=2,aecho=0.9:0.6:31|67:0.16|0.1',
    },
    keys: { gain: -7, parts: [{ program: 18, notes: keys }], effects: 'highpass=f=180,aecho=0.9:0.6:43|89:0.18|0.1' },
    crowd: {
      gain: -9,
      parts: [
        { drums: true, notes: crowd },
        { program: 126, notes: applause },
      ],
      effects: 'highpass=f=300,aecho=0.9:0.7:23|47|83:0.3|0.22|0.15',
    },
  },
}
