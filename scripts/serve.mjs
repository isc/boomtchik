// The development server: public/ over HTTP, nothing cached, so a reload is
// always the code on disk.
//
//   npm start            # http://localhost:4780
//   PORT=8080 npm start
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(fileURLToPath(new URL('..', import.meta.url)), 'public')
const PORT = Number(process.env.PORT ?? 4780)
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

createServer(async (request, response) => {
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
}).listen(PORT, () => console.log(`Boomtchik: http://localhost:${PORT}`))
