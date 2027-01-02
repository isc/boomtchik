// Plays every challenge to its end, SPEED times faster than life, in WebKit, the
// iPad's engine, with a kit made up in the page (robot/player.js): once well, for
// three stars, and once clumsily, which must end too. Fails on a challenge that
// does not end, an error in the page, a file that does not load, a page that
// overflows, a notebook that is not sent, or a hit under the result that does not
// do its work: the kick goes on, the snare plays again; or a soundcheck that does not
// find how late the band is heard.
//
//   npm run robot                    # everything, in a minute or two
//   npm run robot -- duo-1 tunnel-1  # these only
//
// A picture of each, in the middle and at the end, goes to tmp/robot/. Needs
// `npx playwright install webkit`, once.
import { mkdir, readFile } from 'node:fs/promises'
import { webkit } from 'playwright'
import { serve } from './serve.mjs'
import { LEVELS, nextLevel } from '../public/js/game/levels.js'
import { AGAIN, NEXT } from '../public/js/game/choice.js'

const SPEED = 3
const AT_ONCE = 12
const TIMEOUT = (5 * 60_000) / SPEED
const VIEWPORT = { width: 1180, height: 820 }
const PICTURES = new URL('../tmp/robot/', import.meta.url).pathname

const asked = process.argv.slice(2)
const unknown = asked.filter((id) => !LEVELS.some((level) => level.id === id))
if (unknown.length) {
  console.error(`No such challenge: ${unknown.join(', ')}. There are ${LEVELS.map((level) => level.id).join(', ')}.`)
  process.exit(1)
}
const levels = asked.length ? LEVELS.filter((level) => asked.includes(level.id)) : LEVELS

const player = await readFile(new URL('robot/player.js', import.meta.url), 'utf8')
await mkdir(PICTURES, { recursive: true })
const site = await serve(0)
const browser = await webkit.launch()

// In the page: its clocks and its voice, SPEED times faster.
function hurry(speed) {
  const now = performance.now.bind(performance)
  performance.now = () => now() * speed
  for (const name of ['setTimeout', 'setInterval']) {
    const wait = window[name]
    window[name] = (run, ms = 0, ...rest) => wait(run, ms / speed, ...rest)
  }
  const { start } = AudioBufferSourceNode.prototype
  AudioBufferSourceNode.prototype.start = function (...when) {
    this.playbackRate.value = speed
    return start.apply(this, when)
  }
}

// What went wrong with one challenge, nothing if it went well.
async function play(level, clumsy) {
  const wrong = []
  const name = `${level.id}${clumsy ? '-clumsy' : ''}`
  const stars = Object.fromEntries(LEVELS.slice(0, LEVELS.indexOf(level)).map(({ id }) => [id, 1]))
  const context = await browser.newContext({ viewport: VIEWPORT })
  const page = await context.newPage()
  // No use waiting for the end of a game that has broken.
  const broken = new Promise((_, reject) => page.on('pageerror', (error) => reject(new Error(`error in the page: ${error.message}`))))
  broken.catch(() => {})
  page.on('response', (response) => response.status() >= 400 && wrong.push(`${response.status()} for ${response.url()}`))
  await page.addInitScript(hurry, SPEED)
  await page.addInitScript(
    ({ clumsy, stars }) => {
      window.robot = { clumsy }
      localStorage.setItem('boomtchik:progress', JSON.stringify({ stars }))
      // As in the iOS app, which sends the notebook.
      window.__boomtchikMIDI = { pairBluetooth() {} }
    },
    { clumsy, stars },
  )
  await page.route('**/js/store/journal.js', (route) => route.fulfill({ contentType: 'text/javascript', body: player }))
  let noted = ''
  await page.route('https://shablagoo.online/**', (route) => {
    noted += route.request().postData()
    return route.fulfill({ headers: { 'Access-Control-Allow-Origin': '*' } })
  })
  const fits = async (when) => {
    await page.screenshot({ path: `${PICTURES}${name}-${when}.png` })
    const over = await page.evaluate(() => {
      const { scrollWidth, clientWidth, scrollHeight, clientHeight } = document.documentElement
      return [scrollWidth - clientWidth, scrollHeight - clientHeight]
    })
    if (Math.max(...over) > 0) wrong.push(`the page overflows (${when}) by ${over.join(' × ')} px`)
  }
  try {
    await page.goto(site)
    await page.click(`[data-level="${level.id}"]`)
    await page.waitForTimeout(9000 / SPEED)
    await fits('playing')
    await Promise.race([page.waitForSelector('#result:not([hidden])', { timeout: TIMEOUT }), broken])
    await page.waitForTimeout(800)
    await fits('over')
    const won = await page.locator('#result-stars .star-on').count()
    if (clumsy ? won < 1 : won < 3) wrong.push(`${won} stars`)
    // As late as the robot hears the band (robot/player.js), give or take its timers.
    const delay = await page.evaluate(() => JSON.parse(localStorage.getItem('boomtchik:delay')))
    if (level.type === 'tune' && !clumsy && !(Math.abs(delay - 150) < 40)) wrong.push(`the soundcheck found ${delay} ms, not 150`)
    if (!noted.includes('"done"')) wrong.push('its end never reached the notebook')
    const [pad, then] = clumsy ? [AGAIN, level] : [NEXT, nextLevel(level.id, { ...stars, [level.id]: 1 })]
    if (then) {
      await page.evaluate((element) => window.robot.strike({ element }), pad)
      await page.waitForSelector('#result', { state: 'hidden', timeout: 2000 }).catch(() => wrong.push(`the ${pad} does nothing under the result`))
      const started = await page.evaluate(() => window.robot.level)
      if (started !== then.id) wrong.push(`the ${pad} starts ${started}, not ${then.id}`)
    }
  } catch (error) {
    wrong.push(error.message.split('\n')[0])
  }
  await context.close()
  return wrong
}

const games = levels.flatMap((level) => [false, true].map((clumsy) => ({ level, clumsy })))
let failed = 0
async function playNext() {
  for (let game; (game = games.shift()); ) {
    const wrong = await play(game.level, game.clumsy)
    if (wrong.length) failed++
    console.log(`${wrong.length ? '✗' : '✓'} ${game.level.id}${game.clumsy ? ', clumsy' : ''}${wrong.map((each) => `\n    ${each}`).join('')}`)
  }
}
await Promise.all(Array.from({ length: AT_ONCE }, playNext))
await browser.close()
console.log(failed ? `${failed} went wrong` : 'All went well')
process.exit(failed ? 1 : 0)
