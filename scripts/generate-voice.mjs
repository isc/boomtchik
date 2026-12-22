// Records the voice clips: one MP3 per line of public/js/locale/<lang>.js, in
// public/voice/<lang>/, through Mistral's Voxtral text-to-speech API.
//
//   MISTRAL_API_KEY=… node scripts/generate-voice.mjs           # what is missing
//   MISTRAL_API_KEY=… node scripts/generate-voice.mjs find-kick # these, again
//   MISTRAL_API_KEY=… node scripts/generate-voice.mjs --review  # listen to all
//
// A clip that exists is kept: name a key to record it again after changing
// its line. The clips are committed, so playing the game needs no key.
//
// The synthesiser sometimes swallows the start of a sentence — « Tape sur
// Tom » came out as « …pe sur Tom », which a child hears as another word. So
// every take is transcribed back and kept only if it opens on the line's first
// word; failing that it is recorded again, up to MAX_TAKES times. `--review`
// puts the clips already on disk through the same check and records again
// those that fail it. Neither the nicknames nor the accent are checked: no
// transcriber spells « Tchik » twice the same way, and « Tape » is written the
// same whether it was said in French or in English.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LINES } from '../public/js/locale/fr.js'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'voice', 'fr')
const MODEL = 'voxtral-mini-tts-2603'
// Two takes of the same French voice, "Marie": one per `mood` of a line.
const VOICES = {
  happy: '49d024dd-981b-4462-bb17-74d381eb8fd7',
  excited: '2f62b1af-aea3-4079-9d10-7ca665ee7243',
}
const MAX_ATTEMPTS = 5
const TRANSCRIBER = 'voxtral-mini-latest'
const MAX_TAKES = 5

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// The API answers 429 readily when called in a burst: those and 5xx are tried
// again, further apart each time; any other error is final.
async function call(path, key, init) {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const response = await fetch(`https://api.mistral.ai/v1/${path}`, {
      method: 'POST',
      ...init,
      headers: { Authorization: `Bearer ${key}`, ...init.headers },
    })
    if (response.ok) return response.json()
    if (response.status !== 429 && response.status < 500) throw new Error(`HTTP ${response.status}: ${await response.text()}`)
    await sleep(1000 * 2 ** (attempt - 1))
  }
  throw new Error('gave up after too many attempts')
}

async function speak(text, voiceId, key) {
  const { audio_data: audio } = await call('audio/speech', key, {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, input: text, voice_id: voiceId, response_format: 'mp3' }),
  })
  if (!audio) throw new Error('no audio in the answer')
  return Buffer.from(audio, 'base64')
}

async function transcribe(audio, key) {
  const form = new FormData()
  form.append('model', TRANSCRIBER)
  form.append('language', 'fr')
  form.append('file', new Blob([audio], { type: 'audio/mpeg' }), 'take.mp3')
  return (await call('audio/transcriptions', key, { body: form })).text ?? ''
}

// Letters only, unaccented: « Génial ! » and "genial" are the same opening.
const plain = (text) => text.normalize('NFD').replace(/[^a-zA-Z ]/g, '').toLowerCase().trim()
// Nor does a mute e make a difference: « Tape » is often heard as « Tap ».
export const opensRight = (line, heard) => plain(heard).startsWith(plain(line).split(' ')[0].replace(/e$/, ''))

// A take that opens on the right word, or after MAX_TAKES the last one made.
async function record(line, key) {
  for (let take = 1; ; take++) {
    const audio = await speak(line.say ?? line.text, VOICES[line.mood], key)
    const heard = await transcribe(audio, key)
    if (opensRight(line.text, heard)) return audio
    process.stdout.write(`(heard « ${heard.trim()} ») `)
    if (take === MAX_TAKES) {
      process.stdout.write('kept anyway: LISTEN TO IT ')
      return audio
    }
    await sleep(250)
  }
}

async function main() {
  const key = process.env.MISTRAL_API_KEY
  if (!key) throw new Error('MISTRAL_API_KEY is not set')
  const args = process.argv.slice(2)
  const review = args.includes('--review')
  const again = new Set(args.filter((arg) => arg !== '--review'))
  for (const name of again) if (!LINES[name]) throw new Error(`no line named ${name}`)
  await mkdir(OUT, { recursive: true })

  let recorded = 0
  for (const [name, line] of Object.entries(LINES)) {
    const file = join(OUT, `${name}.mp3`)
    if (existsSync(file) && !again.has(name)) {
      if (!review || opensRight(line.text, await transcribe(await readFile(file), key))) continue
    }
    process.stdout.write(`${name}: ${line.say ?? line.text} `)
    await writeFile(file, await record(line, key))
    console.log('✓')
    recorded++
    await sleep(250)
  }
  console.log(`${recorded} clip(s) recorded, ${Object.keys(LINES).length} lines in all.`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`\n${error.message}`)
    process.exit(1)
  })
}
