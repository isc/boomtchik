// Everything the app says in French: the names of the elements, the words on
// screen, and the lines the voice speaks.
//
// A voice line has the `text` the screen shows beside it — for the grown-up,
// the child does not read yet — and, where the synthesiser would stumble on
// that spelling, the `say` it is given instead. No line is a single word: the
// synthesiser garbles those (« Un ! » came out as « Hein ? »), which is why
// hits are counted with a chime and not aloud. `mood` picks the take:
// "happy" is the narrator, "excited" the characters and the cheers.
// `scripts/generate-voice.mjs` records one clip per line into voice/fr/, named
// by the line's key.
import { ELEMENTS, element } from '../kit/elements.js'

// With the article, as a sentence takes them.
export const NAMES = {
  kick: 'la grosse caisse',
  snare: 'la caisse claire',
  hihat: 'le charleston',
  tom1: 'le tom 1',
  tom2: 'le tom 2',
  floor: 'le tom basse',
  crash: 'la crash',
  ride: 'la ride',
}

// What the synthesiser reads right where the spelling above misleads it.
// The ride keeps its English name, as French drummers say it.
const SPOKEN_NAMES = { tom1: 'le tom un', tom2: 'le tom deux', ride: 'la raïde' }
const SPOKEN_NICKS = { kick: 'Boum' }
// Opening a sentence, « Tape » was at times read as the English word.
const sayTape = (text) => text.replace(/^Tape\b/, 'Tapp')

// The words the page writes itself; those that never change are in index.html.
export const UI = {
  locked: 'Finis le défi d’avant pour ouvrir celui-ci',
  levels: {
    free: 'Jeu libre',
    'find-1': 'Tape sur… à trois',
    'find-2': 'Tape sur… à six',
    'find-3': 'Tape sur… toute la bande',
    'find-real': 'Les vrais noms',
  },
  kit: {
    none: 'Aucune batterie détectée. Branche-la en USB ou en Bluetooth, puis touche « Chercher ».',
    noneToPair: 'Aucune batterie détectée. Branche-la en USB, ou appaire-la en Bluetooth ci-dessous.',
    unsupported: 'Ce navigateur ne connaît pas le MIDI. Sur ordinateur ou Android, ouvre Boomtchik dans Chrome ; en attendant, on joue en touchant l’écran.',
    refused: 'Le navigateur a refusé l’accès au MIDI. Autorise-le pour ce site, puis touche « Chercher ».',
    connected: 'Batterie branchée :',
    lastNote: 'Dernière note reçue :',
    unknownNote: 'aucun élément — apprends ce pad ci-dessous',
    learn: 'Apprendre',
    waiting: 'Tape sur le pad…',
    notes: 'notes',
  },
}

const band = new Intl.ListFormat('fr', { type: 'conjunction' })

// What a challenge is called on its menu card: a meeting by who is met.
export const levelTitle = (level) =>
  level.type === 'meet' ? `La rencontre : ${band.format(level.elements.map((id) => element(id).nick))}` : UI.levels[level.id]

const spokenNick = (e) => SPOKEN_NICKS[e.id] ?? e.nick
const spokenName = (e) => SPOKEN_NAMES[e.id] ?? NAMES[e.id]

// A line whose text and spoken form differ only by how those words are spelt.
const about = (e, mood, write) => ({ text: write(e.nick, NAMES[e.id]), say: sayTape(write(spokenNick(e), spokenName(e))), mood })

export const LINES = {
  welcome: { text: 'Tape partout pour réveiller la bande !', say: 'Tapp partout pour réveiller la bande !', mood: 'happy' },
  hint: { text: 'Regarde bien, c’est celui qui saute !', mood: 'happy' },
  'praise-1': { text: 'Bravo !', mood: 'excited' },
  'praise-2': { text: 'Super !', mood: 'excited' },
  'praise-3': { text: 'Oui, c’est ça !', mood: 'excited' },
  'praise-4': { text: 'Génial !', mood: 'excited' },
  'stars-1': { text: 'Une étoile ! Tu es allé jusqu’au bout.', mood: 'happy' },
  'stars-2': { text: 'Deux étoiles ! Bravo !', mood: 'excited' },
  'stars-3': { text: 'Trois étoiles ! C’est parfait !', mood: 'excited' },
}

for (const e of ELEMENTS) {
  LINES[`intro-${e.id}`] = about(e, 'excited', (n, name) => `Moi, c’est ${n}, ${name} !`)
  LINES[`meet-${e.id}`] = about(e, 'happy', (n, name) => `Voici ${n}, ${name}. Tape dessus trois fois !`)
  LINES[`find-${e.id}`] = about(e, 'happy', (n, name) => `Tape sur ${n}, ${name} !`)
  LINES[`real-${e.id}`] = about(e, 'happy', (_, name) => `Tape sur ${name} !`)
}

export const PRAISES = Object.keys(LINES).filter((key) => key.startsWith('praise-'))
