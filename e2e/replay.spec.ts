import { test, expect } from '@playwright/test'
import { Battle } from '../src/core/battle'
import { fresh, settle, configFor, totalStars } from '../src/core/save'
import { play, prepare, teams } from '../scripts/strategies'
import { enterSave } from './progress'
import { player } from './player'

test('回放中的重新挑战不能无提示覆盖另一关的续战记录', async ({ page }) => {
  const save = fresh()
  const { battle } = play(prepare(save, teams[0]))
  settle(save, battle)
  save.level = 'pine'
  const next = new Battle(configFor(save), false)
  next.command({ op: 'build', pad: 3, key: 'bolt' })
  next.command({ op: 'wave' })
  for (let i = 0; i < 210; i++) next.step()
  save.pending = next.snapshot()
  const p = player(page)
  await p.start(false)
  await enterSave(page, save)
  for (const choice of ['continue', 'overwrite']) {
    await p.click('settings')
    await p.click('slots')
    await p.click('last')
    expect((await p.read()).screen).toBe('replay')
    await p.click('pause')
    await p.click('restart')
    expect((await p.read()).regions.map((r) => r.id)).toEqual(['abort', 'continue', 'overwrite'])
    await p.shot('protect-checkpoint')
    await page.keyboard.press('Escape')
    expect((await p.read()).screen).toBe('pause')
    expect((await p.read()).pending).toBe(210)
    const current = await page.evaluate(() => JSON.parse(localStorage.getItem('blockbound.slot.0')!))
    expect(current.pending).toEqual(save.pending)
    await p.click('restart')
    await p.click(choice)
    const state = await p.read()
    expect(state.stars).toBe(totalStars(save))
    expect(state.screen).toBe('battle')
    if (choice === 'continue') {
      expect(state.planning).toBe(true)
      expect(state.level).toBe('pine')
      expect(state.tick).toBe(210)
      expect(state.pads[3]?.[0]).toBe('bolt')
      await page.reload()
      await page.waitForFunction(() => window.readGame?.().screen === 'home')
    } else {
      expect(state.phase).toBe('ready')
      expect(state.level).toBe('meadow')
      expect(state.pending).toBeUndefined()
    }
  }
  expect(p.errors).toEqual([])
})
