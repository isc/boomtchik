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
import { ELEMENTS, DRUMS, element } from '../kit/elements.js'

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
    'ear-1': 'Qui a joué ? À trois',
    'ear-2': 'Qui a joué ? À six',
    'repeat-1': 'Jacques a dit… à trois',
    'repeat-2': 'Jacques a dit… toute la bande',
    'force-1': 'Fort et doux',
    'march-1': 'Marcher au pas',
    'march-2': 'Marcher avec le pied',
    'echo-1': 'L’écho',
    'echo-2': 'L’écho qui trotte',
    'duo-1': 'À deux, chacun son tour',
    'duo-2': 'À deux, tous ensemble',
    'tunnel-1': 'Le tunnel',
    'tunnel-2': 'Le long tunnel',
    'ladder-1': 'L’échelle : plus vite !',
    'ladder-2': 'L’échelle : plus lentement',
    'ladder-3': 'L’échelle de Boom et Tak',
    'grid-1': 'La grille',
    'grid-2': 'La grille à trois',
    'place-1': 'Les maisons : en bas',
    'place-2': 'Les maisons : en haut',
    'place-3': 'Les maisons : tout en haut',
    'home-1': 'Chacun chez soi',
    'read-1': 'Lecture éclair : à trois',
    'read-2': 'Lecture éclair : à six',
    'read-3': 'Lecture éclair : toute la bande',
    'score-1': 'La partition',
    'score-2': 'La partition qui trotte',
    'score-3': 'La partition des grands',
    'concert-1': 'Le concert des signes',
    'rock-1': 'Tchik et Boom',
    'rock-2': 'Tchik et Tak',
    'rock-3': 'Le premier rythme',
    'ladder-4': 'L’échelle du rythme',
    'concert-2': 'Le concert : Boom boom tchik',
    'tune-1': 'La balance',
    'band-1': 'Le rock du garage : Boom',
    'band-2': 'Le rock du garage : Boom, Tak et Tchik',
    'band-3': 'Le rock du garage : le grand jeu',
  },
  listening: 'Écoute d’abord…',
  counting: 'Tchik compte : 1, 2, 3, 4…',
  players: {
    nameless: 'Qui joue ?',
    first: 'Joueur 1',
    edit: 'Modifier',
    remove: 'Retirer ce joueur',
    removeForGood: 'Ses étoiles seront perdues. Retirer quand même ?',
  },
  worlds: ['Qui est qui ?', 'Le battement', 'Les signes', 'Boom boom tchik', 'Le groupe'],
  kit: {
    none: 'Aucune batterie détectée. Branche-la en USB ou en Bluetooth, puis touche « Chercher ».',
    noneToPair: 'Aucune batterie détectée. Branche-la en USB, ou appaire-la en Bluetooth ci-dessous.',
    unsupported: 'Ce navigateur ne connaît pas le MIDI. Sur ordinateur ou Android, ouvre Boomtchik dans Chrome ; en attendant, on joue en touchant l’écran.',
    refused: 'Le navigateur a refusé l’accès au MIDI. Autorise-le pour ce site, puis touche « Chercher ».',
    connected: 'Batterie branchée :',
    lastNote: 'Dernière note reçue :',
    velocity: 'force',
    offset: 'Décalage habituel du dernier défi en rythme :',
    listen: 'Écouter',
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

// Where each lives on the drum staff, as the treble clef names the place.
const PLACES = {
  kick: 'le fa du bas',
  floor: 'le la du bas',
  snare: 'le do du milieu',
  tom2: 'le ré, juste après le do',
  tom1: 'le mi du haut',
  ride: 'le fa du haut',
  hihat: 'le sol du haut',
  crash: 'le la, tout en haut',
}

const spokenNick = (e) => SPOKEN_NICKS[e.id] ?? e.nick
const spokenName = (e) => SPOKEN_NAMES[e.id] ?? NAMES[e.id]

// A line whose text and spoken form differ only by how those words are spelt.
const about = (e, mood, write) => ({ text: write(e.nick, NAMES[e.id]), say: sayTape(write(spokenNick(e), spokenName(e))), mood })

export const LINES = {
  welcome: { text: 'Tape partout pour réveiller la bande !', say: 'Tapp partout pour réveiller la bande !', mood: 'happy' },
  hint: { text: 'Regarde bien, c’est celui qui saute !', mood: 'happy' },
  listen: { text: 'Écoute bien : qui a joué ?', mood: 'happy' },
  watch: { text: 'Regarde bien, puis refais pareil !', mood: 'happy' },
  again: { text: 'On regarde encore une fois !', mood: 'happy' },
  'your-turn': { text: 'À toi de jouer !', mood: 'excited' },
  softer: { text: 'Encore plus doux, tout doucement !', mood: 'happy' },
  'too-fast': { text: 'Pas si vite, écoute bien Tchik !', mood: 'happy' },
  'too-slow': { text: 'Un peu plus vite, suis bien Tchik !', mood: 'happy' },
  'try-again': { text: 'On recommence, écoute bien !', mood: 'happy' },
  'on-faster': { text: 'Bravo ! Et maintenant, un peu plus vite !', mood: 'excited' },
  'on-slower': { text: 'Bravo ! Et maintenant, un peu moins vite !', mood: 'excited' },
  'back-faster': { text: 'On reprend un peu plus vite !', mood: 'happy' },
  'back-slower': { text: 'On reprend un peu moins vite !', mood: 'happy' },
  'turns-hands': { text: 'Chacun son tour : écoute Tak et Doum, puis réponds-leur !', mood: 'happy' },
  'turns-foot': { text: 'Chacun son tour : écoute Boom et Tak, puis réponds-leur !', say: 'Chacun son tour : écoute Boum et Tak, puis réponds-leur !', mood: 'happy' },
  'both-hands': { text: 'Les deux mains ensemble : Tak et Doum en même temps !', mood: 'happy' },
  'both-foot': { text: 'La main et le pied ensemble : Tak et Boom en même temps !', say: 'La main et le pied ensemble : Tak et Boum en même temps !', mood: 'happy' },
  'foot-and-snare': { text: 'Marche avec Boom, et ajoute Tak un pas sur deux !', say: 'Marche avec Boum, et ajoute Tak un pas sur deux !', mood: 'happy' },
  'ladder-up': { text: 'On grimpe à l’échelle avec Tak, de plus en plus vite !', mood: 'excited' },
  'ladder-down': { text: 'On descend l’échelle avec Doum, de moins en moins vite !', mood: 'happy' },
  'ladder-duo': { text: 'On grimpe à l’échelle : Boom, Tak, chacun son tour !', say: 'On grimpe à l’échelle : Boum, Tak, chacun son tour !', mood: 'excited' },
  grid: { text: 'Lis la grille : chacun a sa ligne, joue chaque pierre !', mood: 'happy' },
  'grid-three': { text: 'Ils sont trois sur la grille : lis bien, puis joue !', mood: 'happy' },
  home: { text: 'Regarde, chacun rentre dans sa maison ! Et maintenant, joue !', mood: 'happy' },
  read: { text: 'Qui habite ici ? Lis la note, et joue-la !', mood: 'happy' },
  score: { text: 'Lis la partition, puis joue ! Quand il y a un soupir, on attend.', mood: 'happy' },
  'score-eighths': { text: 'Voici des croches : deux coups dans le même pas !', mood: 'happy' },
  'score-black': { text: 'Comme les grands : toutes les notes sont noires ! Lis, puis joue !', mood: 'excited' },
  'concert-signs': { text: 'C’est le concert ! Lis bien la partition, et joue pour tout le monde !', mood: 'excited' },
  'rock-hihat': { text: 'Cette fois, joue avec Tchik : un coup sur lui à chaque pas !', mood: 'happy' },
  'rock-kick': { text: 'On garde Tchik, et on ajoute Boom avec le pied !', say: 'On garde Tchik, et on ajoute Boum avec le pied !', mood: 'happy' },
  'rock-snare': { text: 'On garde Tchik, et on ajoute Tak avec l’autre main !', mood: 'happy' },
  'rock-three': { text: 'Tous les trois ensemble : Boom, Tak, et Tchik à chaque pas !', say: 'Tous les trois ensemble : Boum, Tak, et Tchik à chaque pas !', mood: 'excited' },
  'ladder-rock': { text: 'On grimpe à l’échelle avec ce rythme, de plus en plus vite !', mood: 'excited' },
  'concert-rock': { text: 'Voici le grand concert ! Lis la partition, et joue ton rythme !', mood: 'excited' },
  'tune-kit': { text: 'Avant de jouer en groupe, on fait la balance : suis Tchik, un coup sur Tak à chaque pas !', mood: 'happy' },
  'tune-band': { text: 'Maintenant, écoute Basile, la basse : un coup sur Tak avec lui !', mood: 'happy' },
  'band-kick': { text: 'C’est toi qui tiens la batterie du groupe ! Garde bien le rythme avec Boom, et les autres viendront jouer avec toi !', say: 'C’est toi qui tiens la batterie du groupe ! Garde bien le rythme avec Boum, et les autres viendront jouer avec toi !', mood: 'excited' },
  'band-rock': { text: 'Le groupe t’attend ! Joue avec Boom et Tak, et au refrain, ajoute Tchik !', say: 'Le groupe t’attend ! Joue avec Boum et Tak, et au refrain, ajoute Tchik !', mood: 'excited' },
  'band-fill': { text: 'Le grand jeu : un roulement à la fin, et un grand coup sur Pschitt !', mood: 'excited' },
  'band-full': { text: 'Tout le groupe a joué avec toi ! Écoute le public !', mood: 'excited' },
  onward: { text: 'On continue, tu vas y arriver !', mood: 'happy' },
  louder: { text: 'Encore plus fort, vas-y !', mood: 'excited' },
  'praise-1': { text: 'Bravo !', mood: 'excited' },
  'praise-2': { text: 'Super !', mood: 'excited' },
  'praise-3': { text: 'Oui, c’est ça !', mood: 'excited' },
  'praise-4': { text: 'Génial !', mood: 'excited' },
  'count-in': { text: 'Laisse Tchik compter jusqu’à quatre, et après, c’est à toi !', mood: 'happy' },
  'go-on': { text: 'Tape sur Boom pour continuer, ou sur Tak pour rejouer !', say: 'Tapp sur Boum pour continuer, ou sur Tak pour rejouer !', mood: 'happy' },
  'stars-1': { text: 'Une étoile ! Tu as joué jusqu’au bout !', mood: 'happy' },
  'stars-2': { text: 'Deux étoiles ! Bravo !', mood: 'excited' },
  'stars-3': { text: 'Trois étoiles ! C’est parfait !', mood: 'excited' },
}

for (const e of ELEMENTS) {
  LINES[`intro-${e.id}`] = about(e, 'excited', (n, name) => `Moi, c’est ${n}, ${name} !`)
  LINES[`meet-${e.id}`] = about(e, 'happy', (n, name) => `Voici ${n}, ${name}. Tape dessus trois fois !`)
  LINES[`find-${e.id}`] = about(e, 'happy', (n, name) => `Tape sur ${n}, ${name} !`)
  LINES[`place-${e.id}`] = about(e, 'happy', (n) => `La maison de ${n}, c’est ${PLACES[e.id]} ! Joue-la trois fois !`)
  LINES[`real-${e.id}`] = about(e, 'happy', (_, name) => `Tape sur ${name} !`)
}

for (const e of DRUMS.map(element)) {
  LINES[`soft-${e.id}`] = about(e, 'happy', (n, name) => `Réveille ${n}, ${name}, tout doucement !`)
  LINES[`march-${e.id}`] = about(e, 'happy', (n) => `Marche avec Tchik : un coup sur ${n} à chaque pas !`)
  LINES[`echo-${e.id}`] = about(e, 'happy', (n) => `Écoute bien ${n}, puis réponds-lui pareil !`)
  LINES[`tunnel-${e.id}`] = about(e, 'happy', (n) => `Attention, un tunnel ! Tchik se tait, continue sur ${n} !`)
  LINES[`loud-${e.id}`] = about(e, 'excited', (n, name) => `Tape très fort sur ${n}, ${name} !`)
}

export const PRAISES = Object.keys(LINES).filter((key) => key.startsWith('praise-'))
