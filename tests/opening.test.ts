import { test, expect } from 'vitest'
import { Battle } from '../src/core/battle'
import { fresh, configFor, migrate, restore } from '../src/core/save'
import { towerPower, shotDelay } from '../src/core/combat'
import type { Replay } from '../src/core/state'

// Receipt from the shipped v2 campaign. These four inputs were enough for a
// perfect score with 678 crystals left. Old recordings keep the original rules.
const old: Replay = {
  version: 2,
  config: configFor(fresh()),
  end: 3384,
  result: 'win',
  events: [
    { tick: 0, command: { op: 'build', pad: 1, key: 'forge' } },
    { tick: 0, command: { op: 'build', pad: 2, key: 'rune' } },
    { tick: 0, command: { op: 'wave' } },
    { tick: 670, command: { op: 'upgrade', pad: 2 } },
  ],
}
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
