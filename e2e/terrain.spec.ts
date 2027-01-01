import { test, expect } from '@playwright/test'
import { beforeLevel, enterSave } from './progress'
import { player } from './player'
import { Battle } from '../src/core/battle'
import { configFor } from '../src/core/save'
import { initialLoadout } from '../src/data/towers'

test('实机验证矿脉、桥面、扩展连线与改道', async ({ page }) => {
  test.setTimeout(90000)
  const p = player(page)
  await p.start()
  const start = await p.read()
  await p.click('site-0')
  await p.click('activate')
  expect((await p.read()).coins).toBe(start.coins - 45)
  await p.click('site-1')
  expect((await p.read()).regions.find((r) => r.id === 'activate')?.disabled).toBe(true)
  await p.click('cancel')
  await p.click('plan')
  await p.click('wave')
  await p.click('site-1')
  await p.click('activate')
  expect((await p.read()).sites[1].status).toBe('cooldown')
  await page.mouse.move(0, 0)
  await p.shot('bridge')
  expect((await p.read()).tick).toBe(0)
  for (const level of ['sluice', 'vault']) {
    const profile = beforeLevel(level)
    profile.builds[0] = initialLoadout.slice()
    const run = new Battle(configFor(profile), false)
    expect(run.command({ op: 'wave' })).toBe(true)
    run.step()
    profile.pending = run.snapshot()
    await enterSave(page, profile)
    await p.click('continue')
    expect((await p.read()).planning).toBe(true)
    if (level === 'sluice') {
      await p.click('pad-2')
      await p.click('build-4')
      await p.click('pad-0')
      await p.click('build-1')
      expect((await p.read()).network[2]).toBe(0)
      await p.click('site-1')
      await page.mouse.move(0, 0)
      await p.shot('relay')
      await p.click('activate')
      expect((await p.read()).network[0]).toBe(3)
      expect((await p.read()).network[2]).toBe(3)
      await p.click('pad-2')
      await page.mouse.move(0, 0)
      await p.shot('network')
      await p.click('sell')
      expect((await p.read()).network[0]).toBe(0)
    } else {
      await p.click('site-0')
      await p.click('activate')
      await p.move('wave')
      await p.shot('detour')
      expect((await p.read()).sites[0]).toMatchObject({ status: 'active', on: true })
      expect((await p.read()).tick).toBe(1)
    }
  }
  expect(p.errors).toEqual([])
})
