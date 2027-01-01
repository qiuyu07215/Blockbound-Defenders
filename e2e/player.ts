import { expect, type Page } from '@playwright/test'
import type { Game } from '../src/view/game'
declare global {
  interface Window {
    readGame: () => ReturnType<Game['inspect']>
  }
}
export function player(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const read = () => page.evaluate(() => window.readGame())
  async function start(battle = true) {
    await page.goto('/?inspect=1')
    await page.waitForFunction(() => window.readGame?.().regions.length > 0)
    if (battle) {
      await click('campaign')
      await click('level-0')
      await click('start')
    }
  }
  async function where(key: string) {
    await page.waitForFunction((k) => window.readGame().regions.some((r) => r.id === k), key, {
      timeout: 4000,
    })
    const state = await read()
    const r = state.regions.findLast((r) => r.id === key)!
    const box = (await page.locator('canvas').boundingBox())!
    return {
      x: box.x + (box.width * (r.x + r.w / 2)) / 640,
      y: box.y + (box.height * (r.y + r.h / 2)) / 360,
      disabled: r.disabled,
    }
  }
  async function click(id: string) {
    const r = await where(id)
    expect(r.disabled, id + ' is disabled').toBe(false)
    await page.mouse.click(r.x, r.y)
    await page.evaluate(
      () => new Promise<void>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok()))),
    )
  }
  async function move(id: string) {
    const r = await where(id)
    await page.mouse.move(r.x, r.y)
  }
  async function shot(file: string) {
    await page.screenshot({ path: 'test-results/' + file + '.png' })
  }
  async function point(x: number, y: number, button: 'left' | 'right' = 'left') {
    const box = (await page.locator('canvas').boundingBox())!
    await page.mouse.click(box.x + (box.width * x) / 640, box.y + (box.height * y) / 360, { button })
    // Pointer-up applies a command immediately. Read controls only after the next paint.
    await page.evaluate(
      () => new Promise<void>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok()))),
    )
  }
  return { start, click, read, move, shot, point, errors }
}
