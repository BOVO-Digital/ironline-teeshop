// Enregistre la démo scénarisée de /studio.html en 1080x1920 avec Playwright.
// Usage : node record.mjs http://localhost:5173  -> out/raw.webm
import { chromium } from 'playwright'
import { mkdirSync, renameSync } from 'node:fs'

const base = process.argv[2] ?? 'http://localhost:5173'
mkdirSync('out', { recursive: true })

// CHROME_PATH permet d'utiliser un Chromium déjà installé si besoin
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
const ctx = await browser.newContext({
  viewport: { width: 1080, height: 1920 },
  recordVideo: { dir: 'out', size: { width: 1080, height: 1920 } },
})
const page = await ctx.newPage()
const t0 = Date.now()
await page.goto(base + '/studio.html')
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(400)
const startOffset = (Date.now() - t0) / 1000

let pos = { x: 900, y: 1500 }
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)
async function moveTo(x, y, ms = 600) {
  const steps = Math.max(8, Math.round(ms / 16))
  const from = { ...pos }
  for (let i = 1; i <= steps; i++) {
    const k = ease(i / steps)
    await page.mouse.move(from.x + (x - from.x) * k, from.y + (y - from.y) * k)
    await page.waitForTimeout(ms / steps)
  }
  pos = { x, y }
}
async function clickAt(x, y, ms) { await moveTo(x, y, ms); await page.mouse.down(); await page.waitForTimeout(60); await page.mouse.up() }
async function center(sel, nth = 0) {
  const b = await page.locator(sel).nth(nth).boundingBox()
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
}
const wait = (ms) => page.waitForTimeout(ms)

await page.mouse.move(pos.x, pos.y)
await wait(1200)

// 1. on fait défiler le portant (les t-shirts se balancent)
await moveTo(420, 1000, 700)
await page.mouse.wheel(0, 0)
for (let i = 0; i < 14; i++) { await page.locator('.scroller').evaluate((el) => el.scrollBy({ left: 26 })); await wait(30) }
await wait(700)
for (let i = 0; i < 14; i++) { await page.locator('.scroller').evaluate((el) => el.scrollBy({ left: -26 })); await wait(30) }
await wait(900)

// 2. on centre puis on ouvre le Heather Tee
await page.locator('.scroller').evaluate((el) => {
  const it = el.children[1]
  el.scrollTo({ left: it.offsetLeft - (el.clientWidth - it.clientWidth) / 2, behavior: 'smooth' })
})
await wait(900)
let c = await center('.hanging', 1)
await clickAt(c.x, c.y - 80, 700)
await wait(1300)

// 3. on change la couleur : vague
for (const i of [1, 2, 3, 2]) {
  c = await center('.dot', i)
  await clickAt(c.x, c.y, 450)
  await wait(1150)
}

// 4. on retourne le t-shirt au swipe
c = await center('.stage')
await moveTo(c.x - 120, c.y, 500)
await page.mouse.down()
for (let i = 1; i <= 20; i++) { await page.mouse.move(c.x - 120 + i * 13, c.y); await wait(18) }
await page.mouse.up(); pos = { x: c.x + 140, y: c.y }
await wait(1600)

// 5. taille + ajout au panier
c = await center('.sizes button', 2)
await clickAt(c.x, c.y, 600)
await wait(500)
c = await center('.cta')
await clickAt(c.x, c.y, 500)
await wait(2100)

// 6. retour au portant
c = await center('.round')
await clickAt(c.x, c.y, 700)
await wait(1800)

const total = (Date.now() - t0) / 1000
const video = page.video()
await ctx.close()
await browser.close()
renameSync(await video.path(), 'out/raw.webm')
console.log(JSON.stringify({ startOffset, total }))
