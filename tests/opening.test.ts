import { test, expect } from 'vitest'
import { Battle } from '../src/core/battle'
import { fresh, configFor, migrate, restore } from '../src/core/save'
import { towerPower, shotDelay } from '../src/core/combat'
import { airDefense } from '../src/view/buildMenu'
import { meadowV2 as old } from './fixtures/meadow'

function finish(b: Battle) {
  while (!b.ended && b.tick < 10000) b.step()
  expect(b.ended).toBe(true)
  return [b.stars, b.hp, b.stats.defeated, b.stats.leaks, b.coins]
}

test('保留旧版首关回放和正在进行的守卫战', () => {
  const previous = migrate({
    ...fresh(),
    stars: { meadow: 3 },
    last: old,
    pending: { ...old, end: 1975, result: 'running' },
  })
  expect(previous.stars).toEqual({ meadow: 3 })
  const last = restore(previous.last!)
  const pending = restore(previous.pending!)
  expect(pending.coins).toBe(277)
  expect(finish(last)).toEqual([3, 20, 72, 0, 678])
  expect(finish(pending)).toEqual(finish(last))
  expect(pending.snapshot()).toEqual(old)
})

test('工坊配二级祭坛要补对空，正常防守收入可负担两座弓楼和一次升级', () => {
  const b = new Battle(old.config, false)
  for (const { tick, command } of old.events) {
    while (b.tick < tick && !b.ended) b.step()
    expect(b.command(command)).toBe(true)
  }
  const opening = b.snapshot()
  expect(opening.version).toBe(3)
  expect(finish(b)).toEqual([2, 11, 63, 9, 243])
  // Retry from exactly the same resources, without extra hero input or calling waves early.
  const d = restore(opening)
  const plan = [3, 3, 6]
  while (!d.ended && d.tick < 10000) {
    const pad = plan[0]
    if (
      plan.length &&
      d.tick % 10 === 0 &&
      d.command(d.towers[pad] ? { op: 'upgrade', pad } : { op: 'build', pad, key: 'bow' })
    ) {
      if (plan.length !== 2)
        for (let i = 0; i < 4; i++) expect(d.command({ op: 'target', pad })).toBe(true)
      plan.shift()
    }
    d.step()
  }
  expect(plan).toEqual([])
  expect(finish(d)).toEqual([3, 20, 72, 0, 70])
  expect(restore(d.snapshot()).stats).toEqual(d.stats)
})

test('建造预览反映机械网络和攻速，不改写已有防线、指令或单位编号', () => {
  const c = configFor(fresh())
  const b = new Battle(c, false),
    ref = new Battle(c, false)
  const build = (battle: Battle, pad: number, key: string) =>
    expect(battle.command({ op: 'build', pad, key })).toBe(true)
  const solo = b.previewTower(0, 'red')
  expect(solo.network).toBe(0)
  for (const v of [b, ref]) build(v, 1, 'forge')
  const saved = b.snapshot()
  const offer = b.previewTower(0, 'red')
  expect(offer.network).toBe(3)
  for (const k of c.loadout) b.previewTower(0, k)
  expect(b.snapshot()).toEqual(saved)
  expect(b.towers[1]?.network).toBe(0)
  expect(b.towers[1]?.links).toEqual([])
  expect(b.allies).toHaveLength(2)
  for (const v of [b, ref]) build(v, 0, 'red')
  expect(b.towers[0]?.uid).toBe(ref.towers[0]?.uid)
  expect(towerPower(b, offer)).toBe(towerPower(ref, ref.towers[0]!))
  expect(shotDelay(b, offer)).toBe(shotDelay(ref, ref.towers[0]!))
  expect(shotDelay(b, offer)).toBeLessThan(shotDelay(b, solo))
})

test('首关防空建议取决于携带塔、已建防线和有效索敌', () => {
  const config = configFor(fresh())
  const ground = new Battle({ ...config, loadout: ['rune', 'forge', 'web', 'lava', 'fungus'] }, false)
  expect(airDefense(ground).text).toBe('留好英雄技能')
  const b = new Battle(config, false)
  expect(b.command({ op: 'build', key: 'rune', pad: 2 })).toBe(true)
  const before = b.snapshot()
  for (const priority of [4, 5, -1, 0.5, NaN]) {
    expect(b.command({ op: 'target', pad: 2, priority })).toBe(false)
  }
  expect(b.snapshot()).toEqual(before)
  // The old five-state input remains replayable but cannot grant anti-air fire.
  for (let i = 0; i < 4; i++) expect(b.command({ op: 'target', pad: 2 })).toBe(true)
  expect(b.towers[2]?.target).toBe(4)
  expect(airDefense(b).text).toBe('尽快补对空塔')
  expect(b.command({ op: 'build', key: 'bow', pad: 3 })).toBe(true)
  expect(airDefense(b).text).toBe('可切换飞行优先')
  expect(b.command({ op: 'target', pad: 3, priority: 4 })).toBe(true)
  const resumed = restore(b.snapshot())
  expect(resumed.towers[2]?.target).toBe(4)
  expect(airDefense(resumed).text).toBe('已设飞行优先')
  expect(resumed.command({ op: 'sell', pad: 3 })).toBe(true)
  expect(airDefense(resumed).text).toBe('尽快补对空塔')
})
