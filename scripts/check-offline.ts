import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { player } from '../e2e/player'

const url = pathToFileURL(resolve(process.argv[2] ?? 'release/Blockbound-Defenders.html')).href
const channel = process.env.PW_CHANNEL || 'chrome'
const browser = await chromium.launch({ channel })
const context = await browser.newContext({ offline: true, viewport: { width: 1366, height: 768 } })
const page = await context.newPage()
const p = player(page)
const unexpected: string[] = []
page.on('request', (req) => {
  const target = new URL(req.url())
  if (target.protocol === 'data:' || target.protocol === 'blob:') return
  target.search = ''
  if (target.href !== url) unexpected.push(target.href.slice(0, 200))
})
page.on('requestfailed', (req) => unexpected.push(req.url().slice(0, 120)))
mkdirSync('tmp', { recursive: true })
const screen = async (name: string) => {
  await page.screenshot({ path: 'tmp/offline-' + channel + '-' + name + '.png' })
}
try {
  await page.goto(url)
  await page.waitForSelector('#game canvas')
  await page.waitForFunction(() =>
    document.fonts.check('12px "Fusion Pixel 12px Proportional SC"', '方块守卫者'),
  )
  const text = await page.locator('#licenses').textContent()
  for (const id of ['Fusion-Pixel', 'Phaser', 'Pixel-Art-Library']) assert(text?.includes(id + '.txt'))
  await screen('home')
  await page.goto(url + '?inspect=1')
  await page.waitForFunction(() => window.readGame?.().screen === 'home')
  await p.click('settings')
  await p.click('music-1')
  await page.waitForFunction(() => window.readGame().playing)
  await p.click('done')
  await p.click('campaign')
  await p.click('level-0')
  await p.click('start')
  for (const [i, choice] of [
    [1, 0],
    [2, 2],
  ]) {
    await p.click('pad-' + i)
    await p.click('build-' + choice)
  }
  await p.click('speed')
  await p.click('wave')
  await page.waitForFunction(() => window.readGame().kills > 0)
  await page.mouse.move(0, 0)
  await screen('battle')
  await p.click('pause')
  const before = await p.read()
  await p.click('leave')
  await page.reload()
  await page.waitForFunction(() => window.readGame?.().screen === 'home')
  await p.click('continue')
  const after = await p.read()
  assert(after.planning)
  assert.equal(after.tick, before.tick)
  assert.equal(after.coins, before.coins)
  assert.deepEqual(after.pads, before.pads)
  assert.equal(after.options.music, 2)
  await screen('restored')
  assert.deepEqual(unexpected, [])
  assert.deepEqual(p.errors, [])
  console.log(channel, browser.version(), {
    tick: after.tick,
    kills: after.kills,
    coins: after.coins,
    external: unexpected.length,
    errors: p.errors.length,
  })
} finally {
  if (unexpected.length || p.errors.length)
    console.error(...unexpected, ...p.errors.map((x) => x.slice(0, 180)))
  await browser.close()
}
