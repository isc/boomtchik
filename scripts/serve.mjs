// The development server: public/ over HTTP, nothing cached, so a reload is
// always the code on disk.
//
//   npm start            # http://localhost:4780
//   PORT=8080 npm start
//
// The robot (robot.mjs) has one of its own.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = join(fileURLToPath(new URL('..', import.meta.url)), 'public')
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}

const server = createServer(async (request, response) => {
  let path
  try {
    path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
  } catch {
    return response.writeHead(400).end('Bad request')
  }
  const file = normalize(join(ROOT, path.endsWith('/') ? `${path}index.html` : path))
  if (!file.startsWith(ROOT + sep)) return response.writeHead(403).end()
  try {
    const body = await readFile(file)
    response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' })
    response.end(body)
  } catch {
    response.writeHead(404).end('Not found')
  }
})

// Resolves to the address it is served at; port 0 is any that is free.
export const serve = (port) => new Promise((resolve) => server.listen(port, () => resolve(`http://localhost:${server.address().port}`)))

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  console.log(`Boomtchik: ${await serve(Number(process.env.PORT ?? 4780))}`)
}
