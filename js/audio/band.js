// The band: a song's instruments, a file each (public/songs/), started together
// on a beat and heard or not as its players come and go. They come out of this
// device, which may be late on the kit's own sounds, over Bluetooth above all: all
// is started `delay` milliseconds ahead (game/tune.js measures it).
import { audioContext } from './context.js'

// From the click each file opens on to the music, in seconds.
export const LEAD = 0.2
// Louder than anything the silence before the click holds.
const CLICK = 0.3
// The music is taken up a little before its first beat, for its attack to be whole.
export const BEFORE = 0.05
const FADE = 0.25
const CUT = 0.05

// Where the music starts in a decoded file, in seconds.
export function musicStart(samples, rate) {
  const click = samples.findIndex((sample) => Math.abs(sample) > CLICK)
  return click < 0 ? 0 : click / rate + LEAD
}

export function createBand(base = 'songs/') {
  // { song, stems, partial }, the last song loaded: one is enough, each takes tens of
  // megabytes. `stems` resolves to a Map(name → { buffer, from }); `partial` when some
  // are missing, to be asked for again the next time.
  let loaded = null
  // { at, delay, names, gains: Map(name → GainNode), sources }, while it plays.
  let playing = null

  async function stem(song, name) {
    const response = await fetch(`${base}${song}/${name}.mp3`)
    if (!response.ok) throw new Error(response.status)
    const buffer = await audioContext().decodeAudioData(await response.arrayBuffer())
    return [name, { buffer, from: musicStart(buffer.getChannelData(0), buffer.sampleRate) }]
  }

  // Resolves once it can be played. What does not load is not heard; the kit's
  // pulse is enough to play to.
  function load(song, names) {
    if (loaded?.song !== song || loaded.partial) {
      const stems = Promise.allSettled(names.map((name) => stem(song, name))).then((settled) => new Map(settled.flatMap(({ value }) => (value ? [value] : []))))
      const ours = { song, stems, partial: false }
      loaded = ours
      stems.then((map) => (ours.partial = map.size < names.length))
    }
    return loaded.stems
  }

  function stop() {
    if (!playing) return
    const { gains, sources } = playing
    playing = null
    const now = audioContext().currentTime
    for (const gain of gains.values()) gain.gain.setTargetAtTime(0, now, CUT / 3)
    for (const source of sources) source.stop(now + CUT * 2)
  }

  // Plays `song`, its first beat at `at` on the clock of performance.now(), with
  // `names` heard for now.
  async function play(song, { at, delay = 0, names }) {
    stop()
    const turn = { song, at, delay, names, gains: new Map(), sources: [] }
    playing = turn
    const stems = loaded?.song === song ? await loaded.stems : null
    const context = audioContext()
    if (!stems || !context || playing !== turn) return
    const now = context.currentTime
    const start = now + (at - delay - performance.now()) / 1000 - BEFORE
    for (const [name, { buffer, from }] of stems) {
      const source = context.createBufferSource()
      source.buffer = buffer
      const gain = context.createGain()
      gain.gain.value = turn.names.includes(name) ? 1 : 0
      source.connect(gain).connect(context.destination)
      // Taken up on the way when its start is already past.
      source.start(Math.max(now, start), Math.max(0, from - BEFORE + Math.max(0, now - start)))
      turn.gains.set(name, gain)
      turn.sources.push(source)
    }
  }

  // Who is heard from now on.
  function hear(names) {
    if (!playing) return
    playing.names = names
    const now = audioContext().currentTime
    for (const [name, gain] of playing.gains) gain.gain.setTargetAtTime(names.includes(name) ? 1 : 0, now, FADE / 3)
  }

  // The system held the sound for a while: back where the song has got to.
  const resume = () => playing && play(playing.song, playing)

  return { load, play, hear, stop, resume }
}
