import { test, expect } from '@playwright/test'
import { player } from './player'
import { enterSave } from './progress'
import { fresh, restore, type Profile } from '../src/core/save'
import { meadowV2 } from '../tests/fixtures/meadow'

test('关闭悬停提示时仍能看到实际数值、从列表建造和检查价格', async ({ page }) => {
  const p = player(page)
  await p.start(false)
  await p.click('settings')
  await p.click('tips')
  await p.click('done')
  await p.click('campaign')
  await p.click('level-0')
  await p.click('start')
  await p.click('pad-1')
  const opened = await p.read()
  expect(opened.options.tips).toBe(false)
  expect(opened.buildOptions.map((t) => t.name)).toEqual([
    '白骨弓楼',
    '铁卫工坊',
    '符文祭坛',
    '霜雪营地',
    '红晶机械塔',
  ])
  expect(opened.buildOptions[0]).toMatchObject({
    key: 'bow',
    damage: 10,
    seconds: '0.52',
    range: 83,
    cost: 65,
  })
  await p.shot('build-list')
  await p.move('build-row-1')
  await page.waitForFunction(() => window.readGame().hover === 'build-row-1')
  await p.shot('build-guard')
  await p.click('build-row-1')
  const built = await p.read()
  expect(built.pads[1]?.[0]).toBe('forge')
  expect(built.coins).toBe(120)
  expect(built.buildOptions).toHaveLength(0)
  await p.click('pad-0')
  const linked = (await p.read()).buildOptions[4]
  expect(linked.network).toBe(3)
  expect(Number(linked.seconds)).toBeLessThan(0.37)
  await p.move('build-4')
  await page.waitForFunction(() => window.readGame().hover === 'build-4')
  await p.shot('build-linked')
  const spoke = (await p.read()).regions.find((r) => r.id === 'build-4')!
  // The bottom of the price caption is part of the purchase target.
  await p.point(spoke.x + spoke.w / 2, spoke.y + spoke.h - 2)
  expect((await p.read()).coins).toBe(0)
  await p.click('pad-7')
  const empty = await p.read()
  expect(empty.regions.filter((r) => /^build-(row-)?\d$/.test(r.id) && r.disabled)).toHaveLength(10)
  const option = empty.regions.find((r) => r.id === 'build-row-2')!
  await p.point(option.x + 20, option.y + 9)
  await p.shot('build-insufficient')
  expect((await p.read()).pads[7]).toBeNull()
  await p.click('cancel')
  expect(p.errors).toEqual([])
})

test('音效静音与配乐独立，恢复后有出兵、射击、命中和击败声', async ({ page }) => {
  const p = player(page)
  await p.start(false)
  await p.click('settings')
  for (let i = 0; i < 3; i++) await p.click('sound-down')
  const muted = await p.read()
  expect(muted.options.sound).toBe(0)
  await p.click('hp')
  expect((await p.read()).cues).toEqual(muted.cues)
  await page.waitForFunction(() => window.readGame().playing)
  await p.click('music-down')
  await page.waitForFunction(() => !window.readGame().playing)
  await p.click('sound-2')
  await p.click('done')
  await p.click('campaign')
  await p.click('level-0')
  await p.click('start')
  await p.click('pad-1')
  await page.keyboard.press('1')
  await page.waitForFunction(() => !!window.readGame().pads[1])
  await p.click('speed')
  await p.click('wave')
  await page.waitForFunction(() => window.readGame().kills > 0)
  await p.click('plan')
  const paused = await p.read()
  expect(paused.playing).toBe(false)
  for (const k of ['build', 'wave', 'bow', 'hit', 'coin'] as const)
    expect(paused.cues[k], k).toBeGreaterThan(0)
  await page.waitForTimeout(350)
  expect((await p.read()).cues).toEqual(paused.cues)
  expect(p.errors).toEqual([])
})

test('旧首关续战保留原奖励，重新挑战使用新规则并保留战绩', async ({ page }) => {
  const p = player(page)
  const slot = (): Promise<Profile> =>
    page.evaluate(() => JSON.parse(localStorage.getItem('blockbound.slot.0')!))
  await p.start(false)
  // Continue the last tick of a real battle from the release prior to the balance patch.
  await enterSave(page, {
    ...fresh(),
    pending: { ...meadowV2, end: meadowV2.end - 1, result: 'running' },
  })
  await p.click('continue')
  expect(await p.read()).toMatchObject({ planning: true, tick: meadowV2.end - 1 })
  await p.click('plan')
  await page.waitForFunction(() => window.readGame().phase === 'win')
  expect(await p.read()).toMatchObject({ hp: 20, coins: 678, kills: 72, stars: 3 })
  expect((await slot()).last).toEqual(meadowV2)

  await p.click('restart')
  await p.click('pad-1')
  await p.click('build-row-1')
  const saved = await slot()
  expect(saved.pending?.version).toBe(3)
  expect(saved.last).toEqual(meadowV2)
  expect(saved.stars.meadow).toBe(3)
  await page.reload()
  await page.waitForFunction(() => window.readGame?.().screen === 'home')
  await p.click('continue')
  const resumed = await p.read()
  expect(resumed.coins).toBe(120)
  expect(resumed.pads[1]?.[0]).toBe('forge')
  expect(resumed.stars).toBe(3)
  expect(p.errors).toEqual([])
})

test('第四波前能在战术暂停中补防空，地面塔跳过无效优先级', async ({ page }) => {
  const p = player(page)
  await p.start(false)
  const b = restore({ ...meadowV2, version: 3, end: 670, result: 'running' })
  while ((b.wave < 3 || !b.canWave) && b.tick < 2000) b.step()
  expect(b.wave).toBe(3)
  expect(b.canWave).toBe(true)
  await enterSave(page, { ...fresh(), pending: b.snapshot() })
  await p.click('continue')
  await page.mouse.move(0, 0)
  await p.shot('air-warning')
  await p.click('pad-2')
  for (const expected of [1, 2, 3, 0]) {
    await p.click('target')
    expect((await p.read()).pads[2]?.[2]).toBe(expected)
  }
  await p.click('cancel')
  await p.click('pad-3')
  await p.click('build-row-0')
  await p.click('pad-3')
  for (let i = 0; i < 4; i++) await p.click('target')
  await p.click('cancel')
  await page.mouse.move(0, 0)
  await p.shot('air-ready')
  await page.reload()
  await page.waitForFunction(() => window.readGame?.().screen === 'home')
  await p.click('continue')
  const s = await p.read()
  expect(s.planning).toBe(true)
  expect(s.tick).toBe(b.tick)
  expect(s.coins).toBe(b.coins - 65)
  expect(s.pads[2]?.[2]).toBe(0)
  expect(s.pads[3]?.[2]).toBe(4)
  expect(p.errors).toEqual([])
})
