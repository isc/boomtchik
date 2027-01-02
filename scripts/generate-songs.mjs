// Renders the songs the band plays (scripts/songs/), an instrument a file, into
// public/songs/<song>/<instrument>.mp3. By fluidsynth, with the FluidR3_GM sound
// bank (MIT), and ffmpeg for what an amplifier and a room do.
//
//   npm run songs            # all of them
//   npm run songs garage     # this one
//
// Each file opens on a click, LEAD seconds before the music: decoders do not agree
// on how much silence an MP3 begins with, and the page finds the music by it
// (public/js/audio/band.js).
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import { LEAD } from '../public/js/audio/band.js'

const BANK = process.env.SOUNDFONT ?? '/usr/share/sounds/sf2/FluidR3_GM.sf2'
const RATE = 44100
const TICKS = 480
// In LUFS: under the drums, which are the child's.
const LOUDNESS = -16
const run = promisify(execFile)

const chunk = (name, bytes) => {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(bytes.length)
  return Buffer.concat([Buffer.from(name), length, Buffer.from(bytes)])
}
// MIDI's numbers of variable length, seven bits a byte.
const variable = (value) => (value < 128 ? [value] : [...variable(value >> 7).map((byte) => byte | 128), value & 127])

// A MIDI file of these parts, a channel each.
export function midiFile({ tempo, parts }) {
  const micros = Math.round(60_000_000 / tempo)
  const events = []
  for (const [i, { program = 0, drums = false, notes, late = 0, cents = 0 }] of parts.entries()) {
    const channel = drums ? 9 : i
    if (!drums) events.push([0, 0, [0xc0 | channel, program]])
    const bend = 8192 + Math.round((cents / 200) * 8192)
    events.push([0, 0, [0xe0 | channel, bend & 127, bend >> 7]])
    const tick = (beat) => Math.round((beat + (late * tempo) / 60) * TICKS)
    for (const [beat, length, key, velocity] of notes) {
      events.push([tick(beat), 2, [0x90 | channel, key, velocity]])
      events.push([tick(beat + length), 1, [0x80 | channel, key, 0]])
    }
  }
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  let now = 0
  const track = [0, 0xff, 0x51, 3, micros >> 16, (micros >> 8) & 255, micros & 255]
  for (const [at, , bytes] of events) {
    track.push(...variable(at - now), ...bytes)
    now = at
  }
  track.push(0, 0xff, 0x2f, 0)
  return Buffer.concat([chunk('MThd', [0, 0, 0, 1, TICKS >> 8, TICKS & 255]), chunk('MTrk', track)])
}

async function render(song, name, { tempo, beats, stems }) {
  const folder = new URL(`../public/songs/${song}/`, import.meta.url).pathname
  await mkdir(folder, { recursive: true })
  const work = await mkdtemp(join(tmpdir(), 'songs-'))
  const [midi, wav] = [join(work, 'part.mid'), join(work, 'part.wav')]
  const { gain, parts, effects } = stems[name]
  await writeFile(midi, midiFile({ tempo, parts }))
  await run('fluidsynth', ['-ni', '-q', '-R', '0', '-C', '0', '-g', '0.6', '-r', String(RATE), '-F', wav, BANK, midi])
  const seconds = (beats * 60) / tempo
  // Every instrument as loud as the next, on the whole, before its own `gain`: one
  // change for the whole song, or verses and choruses would come out alike.
  const played = `[0:a]aformat=channel_layouts=mono,${effects}`
  const { stderr } = await run('ffmpeg', ['-hide_banner', '-i', wav, '-filter_complex', `${played},ebur128[out]`, '-map', '[out]', '-f', 'null', '-'], { maxBuffer: 1 << 26 })
  const loudness = Number(stderr.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s+-?[\d.]+ LUFS)/)[1])
  // The click: a millisecond, loud, alone.
  const click = `aevalsrc='if(between(t,0.05,0.051),0.9,0)':s=${RATE}:d=${0.05 + LEAD}`
  const music = `${played},volume=${(LOUDNESS - loudness + gain).toFixed(1)}dB,alimiter=limit=0.9:level=false,apad,atrim=0:${seconds},afade=t=out:st=${seconds - 1.5}:d=1.5[music]`
  await run('ffmpeg', ['-y', '-v', 'error', '-i', wav, '-filter_complex', `${music};${click}[click];[click][music]concat=n=2:v=0:a=1[out]`, '-map', '[out]', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '80k', join(folder, `${name}.mp3`)])
  await rm(work, { recursive: true })
  console.log(`${song}/${name}.mp3, ${Math.round(seconds)} s`)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const all = (await readdir(new URL('songs/', import.meta.url))).map((file) => file.replace('.mjs', ''))
  const asked = process.argv.slice(2)
  for (const song of asked.length ? asked : all) {
    const { default: written } = await import(`./songs/${song}.mjs`)
    await Promise.all(Object.keys(written.stems).map((name) => render(song, name, written)))
  }
}
