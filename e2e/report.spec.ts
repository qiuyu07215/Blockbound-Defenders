import { test, expect } from '@playwright/test'
import { Battle } from '../src/core/battle'
import { settle, configFor, totalStars } from '../src/core/save'
import { defenses, watchStart } from '../src/core/report'
import { play, prepare, teams } from '../scripts/strategies'
import { enterSave, beforeLevel } from './progress'
import { player } from './player'

for (const win of [true, false])
  test('终章战报逐波与逐路跳转 · ' + (win ? '胜' : '负'), async ({ page }) => {
    test.setTimeout(90000)
    const save = beforeLevel('crown')
    const config = prepare(save, teams[0])
    const b = win ? play(config).battle : new Battle(config, false)
    if (!win) {
      b.command({ op: 'wave' })
      while (!b.ended && b.tick < 20000) b.step()
    }
    expect(b.phase).toBe(win ? 'win' : 'loss')
    settle(save, b)
    const stars = totalStars(save)
    const pending = new Battle(configFor(save), false)
    pending.command({ op: 'wave' })
    for (let i = 0; i < 135; i++) pending.step()
    save.pending = pending.snapshot()
    const p = player(page)
    await p.start(false)
    await enterSave(page, save)
    await p.click('settings')
    await p.click('slots')
    await p.click('last')
    async function key(code: string) {
      await page.keyboard.press(code)
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      )
    }
    async function finish() {
      await key('End')
      await page.waitForFunction(() => window.readGame().screen === 'result')
      const after = await p.read()
      expect(after.tick).toBe(b.tick)
      expect(after.coins).toBe(b.coins)
      expect(after.kills).toBe(b.stats.defeated)
      expect(after.stars).toBe(stars)
      expect(after.pending).toBe(135)
    }
    await p.click('speed')
    await p.point(530, 344)
    expect((await p.read()).tick).toBeGreaterThan(b.tick * 0.48)
    expect((await p.read()).tick).toBeLessThan(b.tick * 0.52)
    expect((await p.read()).speed).toBe(2)
    const middle = (await p.read()).tick
    await key('ArrowLeft')
    expect((await p.read()).tick).toBeLessThan(middle - 185)
    await key('ArrowRight')
    expect((await p.read()).tick).toBeGreaterThanOrEqual(middle)
    await page.mouse.move(200, 330)
    await p.shot('timeline-' + b.phase)
    await key('Home')
    expect((await p.read()).tick).toBeLessThan(100)
    await finish()
    await p.shot('summary-' + b.phase)
    await p.click('report')
    await p.shot('contribution-' + b.phase)
    await p.click('report-1')
    await p.shot('income-' + b.phase)
    const i = Math.min(3, b.wave)
    await p.click('income-' + i)
    expect((await p.read()).wave).toBe(i)
    await finish()
    await p.click('report')
    await p.click('report-2')
    await p.shot('lanes-' + b.phase)
    const rows = defenses(b)
    if (rows.length > 6) {
      await p.click('report-next')
      expect((await p.read()).regions.some((r) => r.id === 'front-6')).toBe(true)
      await p.shot('lanes-second-' + b.phase)
      await p.click('report-prev')
    }
    await p.click('front-0')
    const jumped = await p.read()
    expect(jumped.screen).toBe('replay')
    expect(jumped.tick).toBeGreaterThanOrEqual(watchStart(rows[0]))
    expect(jumped.tick).toBeLessThan(watchStart(rows[0]) + 100)
    await finish()
    await p.click('report')
    await p.click('report-2')
    await p.click('front-play')
    await finish()
    await p.click('report')
    await key('Escape')
    expect((await p.read()).screen).toBe('result')
    await p.click('report')
    await p.click('report-close')
    await p.click('leave')
    const after = await page.evaluate(() => JSON.parse(localStorage.getItem('blockbound.slot.0')!))
    expect(after.pending).toEqual(save.pending)
    expect(after.last).toEqual(save.last)
    expect(after.stars).toEqual(save.stars)
    expect(p.errors).toEqual([])
  })
