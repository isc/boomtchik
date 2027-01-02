// Notices that a newer game is online, and gets it ready: the iPad's app is
// seldom closed, and only loads the site when it opens.
//
// No service worker: the app's webview has none without being built again. The
// browser's own cache would hand back files up to ten minutes old, some of one
// version and some of another, so every file this page is made of is asked for
// anew first — but for the voice and the songs, which are most of the weight and come
// back by themselves. Once `ready`, a reload is all it takes: the page's to
// do, when nothing is being played.
import { VERSION } from './version.js'

// Between two looks at what is online, at least.
export const LOOK_MS = 60_000

const VERSION_FILE = new URL('version.js', import.meta.url).href
const ROOT = new URL('..', import.meta.url).href
const SOUNDS = [`${ROOT}voice/`, `${ROOT}songs/`]

// Past the browser's cache, which keeps the answer. A file of this version may be
// gone from the next one.
async function anew(url) {
  const response = await fetch(url, { cache: 'no-cache' })
  if (!response.ok && (response.status !== 404 || url === VERSION_FILE)) throw new Error(`${response.status} for ${url}`)
  return response.text()
}

const loaded = () => {
  const files = performance.getEntriesByType('resource').map((entry) => entry.name)
  return [ROOT, ...files.filter((url) => url.startsWith(ROOT) && !SOUNDS.some((folder) => url.startsWith(folder)))]
}

export function createUpdater({ version = VERSION, get = anew, files = loaded, now = Date.now } = {}) {
  let looked = now()
  let ready = false

  return {
    get ready() {
      return ready
    },
    // Resolves to `ready`; at most one look per LOOK_MS.
    async look() {
      if (ready || version === 'dev' || now() - looked < LOOK_MS) return ready
      looked = now()
      try {
        if (!(await get(VERSION_FILE)).includes(version)) {
          await Promise.all([...new Set(files())].map(get))
          ready = true
        }
      } catch {
        /* no network, or not all of it: next time */
      }
      return ready
    },
  }
}
