// What is kept on the device, in localStorage, as JSON. Refused or full
// (private browsing), the game still plays: it only forgets.
export function read(key, fallback, storage = globalThis.localStorage) {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function write(key, value, storage = globalThis.localStorage) {
  try {
    storage.setItem(key, JSON.stringify(value))
  } catch {
    /* kept in memory for this session */
  }
}

export function forget(key, storage = globalThis.localStorage) {
  try {
    storage.removeItem(key)
  } catch {
    /* nothing was kept */
  }
}
