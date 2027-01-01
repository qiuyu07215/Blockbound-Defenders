import { test, expect } from '@playwright/test'
import { lib } from '../src/data/library'
import { player } from './player'
import { beforeLevel, enterSave } from './progress'
import { fresh } from '../src/core/save'
import type { Game } from '../src/view/game'

type Regions = ReturnType<Game['inspect']>['regions']
function reach(regions: Regions, targets: RegExp, at: string, conflicts: string[]) {
  for (const r of regions.filter((r) => targets.test(r.id))) {
    const x = r.x + r.w / 2,
      y = r.y + r.h / 2
    const hit = regions.findLast((v) => x >= v.x && x < v.x + v.w && y >= v.y && y < v.y + v.h)
    if (hit?.id !== r.id || r.x < 0 || r.y < 0 || r.x + r.w > 640 || r.y + r.h > 360)
      conflicts.push(at + ' ' + r.id + ' at ' + x + ',' + y + ' -> ' + hit?.id)
  }
}

test('从战役图实际走遍 22 个关卡，检查所有塔位、机关和边缘建造菜单', async ({ page }) => {
  test.setTimeout(240000)
  const p = player(page)
  await p.start(false)
  const save = beforeLevel('crown')
  save.level = 'meadow'
  await enterSave(page, save)
  await p.click('campaign')
  let chapter = 0
  const issues: string[] = []
  for (const l of lib.levels.all) {
    if (chapter !== l.chapter) {
      await p.click('chapter-next')
      chapter = l.chapter
    }
    await p.click('level-' + l.index)
    expect((await p.read()).level).toBe(l.key)
    const prepare = (await p.read()).regions
    reach(prepare, /^(slot-|intel-|gear|heroes|loadout|start|normal|hard)/, l.key, issues)
    await p.click(l.index % 2 ? 'hard' : 'normal')
    if ([0, 5, 10, 16, 21].includes(l.index)) {
      await page.mouse.move(0, 0)
      await p.shot('info-' + l.key)
    }
    await p.click('start')
    const r = (await p.read()).regions
    expect(r.filter((v) => v.id.startsWith('pad-'))).toHaveLength(l.pads.length)
    expect(r.filter((v) => v.id.startsWith('site-'))).toHaveLength(l.sites.length)
    reach(r, /^(pad-|site-|skill-|hero|plan|speed|pause|wave)/, l.key, issues)
    const nearEdge = l.pads
      .map(([x, y], i) => ({ i, d: Math.min(x, 640 - x, y - 33, 318 - y) }))
      .sort((a, b) => a.d - b.d)[0]
    await p.click('pad-' + nearEdge.i)
    const ring = (await p.read()).regions
    expect(ring.filter((v) => /^build-\d$/.test(v.id))).toHaveLength(5)
    expect(ring.filter((v) => v.id.startsWith('build-row-'))).toHaveLength(5)
    reach(ring, /^(build-(?:row-)?\d|cancel)/, l.key, issues)
    await p.click('cancel')
    for (const [i] of l.sites.entries()) {
      await p.click('site-' + i)
      const menu = (await p.read()).regions
      expect(
        menu.some((v) => v.id === 'activate'),
        l.key,
      ).toBe(true)
      reach(menu, /^(activate|cancel)/, l.key, issues)
      await p.click('cancel')
    }
    await p.click('pause')
    await p.click('leave')
  }
  expect(issues).toEqual([])
  expect(p.errors).toEqual([])
})

test('四位英雄在战术暂停中选取目标并释放全部十六个技能', async ({ page }) => {
  test.setTimeout(95000)
  const p = player(page)
  await p.start(false)
  for (const h of lib.heroes.all) {
    await enterSave(page, { ...fresh(), hero: h.key })
    await p.click('campaign')
    await p.click('level-0')
    await p.click('start')
    await p.click('wave')
    await page.waitForFunction(() => window.readGame().tick > 16)
    await p.click('plan')
    const start = await p.read()
    for (const [i, s] of h.skills.entries()) {
      await p.click('skill-' + i)
      if (s.target === 'point') await p.point(168 + i * 55, 147)
      await page.waitForFunction((i) => window.readGame().skills[i] > 0, i)
      const state = await p.read()
      expect(state.skills[i]).toBe(start.tick + s.cd * 25)
      expect(state.regions.find((v) => v.id === 'skill-' + i)?.disabled).toBe(true)
      expect(state.tick).toBe(start.tick)
    }
    await p.click('plan')
    await page.waitForFunction((t) => window.readGame().tick > t + 3, start.tick)
    await p.shot('casts-' + h.key)
  }
  expect(p.errors).toEqual([])
})
