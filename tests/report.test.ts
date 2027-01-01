import { test, expect } from 'vitest'
import { play, prepare, teams } from '../scripts/strategies'
import { Battle, Playback } from '../src/core/battle'
import { fresh } from '../src/core/save'
import { setup } from '../src/core/state'
import { lib } from '../src/data/library'
import { contribution, defenses, ledger, watchStart } from '../src/core/report'
import { hit } from '../src/core/combat'
import { updateEnemies } from '../src/core/actors'

test('退款对应塔型，累计晶石逐波平账，回放跳转保留同一刻的全部操作', () => {
  const b = new Battle(setup(), false)
  expect(b.command({ op: 'build', pad: 1, key: 'bow' })).toBe(true)
  b.command({ op: 'wave' })
  for (let i = 0; i < 50; i++) b.step()
  const before = b.coins
  expect(b.command({ op: 'sell', pad: 1 })).toBe(true)
  const refund = b.coins - before
  expect(b.command({ op: 'build', key: 'rune', pad: 1 })).toBe(true)
  while (!b.ended && b.tick < 12000) b.step()
  expect(b.phase).toBe('loss')
  const rows = ledger(b),
    src = contribution(b)
  expect(rows.length).toBe(b.wave + 1)
  expect(rows[1].opening).toBe(b.level.coins - 65)
  expect(rows[1].refund).toBe(refund)
  expect(rows.at(-1)?.balance).toBe(b.coins)
  expect(src.rows.find((r) => r.id === 'bow')?.net).toBe(65 - refund)
  const fronts = defenses(b)
  expect(fronts[0].lost).toBeGreaterThan(0)
  expect(fronts.reduce((s, f) => s + f.lost, 0)).toBe(b.maxHp)
  expect(fronts.reduce((s, f) => s + f.leaks, 0)).toBe(b.stats.leaks)
  expect(fronts.reduce((s, f) => s + f.kills, 0)).toBe(b.stats.defeated)
  expect(fronts.reduce((s, f) => s + f.arrivals, 0)).toBe(b.stats.all)
  const replay = new Playback(b.snapshot(), false)
  replay.advanceTo(50)
  expect(replay.battle.towers[1]?.def.key).toBe('rune')
  expect(replay.battle.events).toEqual(b.events.filter((e) => e.tick <= 50))
  expect(() => replay.advanceTo(10)).toThrow()
  expect(() => replay.advanceTo(b.tick + 1)).toThrow()
  replay.advanceTo(watchStart(fronts[0]))
  replay.advanceTo(b.tick)
  expect(replay.battle.stats).toEqual(b.stats)
  expect(replay.battle.snapshot()).toEqual(b.snapshot())
})
test('召唤、分裂、重生与多路同类各自记账，门心只计实际损失', () => {
  const level = lib.levels.all.find((l) => l.routes.length >= 2)!
  const b = new Battle(setup(level.key), false)
  const add = (id: string, path: number) => b.spawn(lib.enemies.get(id), path)
  const slab = add('slab', 0),
    relic = add('relic', 0)
  hit(b, slab, 9000, 'pure', 'hero')
  hit(b, relic, 9000, 'pure', 'hero')
  expect(b.stats.defeated).toBe(1)
  hit(b, relic, 9000, 'pure', 'hero')
  expect(b.stats.defeated).toBe(2)
  b.tick = 300
  const mush = add('mush', 1)
  mush.s = b.routes[1].length
  updateEnemies(b)
  const waves = defenses(b)
  expect(waves[0]).toMatchObject({ key: 'mush', path: 1, first: 300, breach: 300, lost: 1 })
  expect(watchStart(waves[0])).toBe(125)
  expect(waves.find((f) => f.key === 'mush' && f.path === 0)).toMatchObject({ arrivals: 2, leaks: 0 })
  const boss = add('regent', 0)
  boss.s = b.routes[0].length
  updateEnemies(b)
  expect(defenses(b)[0].lost).toBe(b.maxHp - 1)
  expect(contribution(b).rows[0].efficiency).toBeUndefined()
})
test('胜利战报可逐波定位，伤害与拦截统计不影响重演', () => {
  const b = play(prepare(fresh(), teams[0])).battle
  expect(b.phase).toBe('win')
  const replay = new Playback(b.snapshot(), false)
  for (const r of ledger(b)) {
    replay.advanceTo(r.at)
    expect(replay.battle.wave).toBe(Math.max(1, r.index))
  }
  replay.advanceTo(b.tick)
  expect(contribution(replay.battle)).toEqual(contribution(b))
  expect(ledger(replay.battle)).toEqual(ledger(b))
  expect(defenses(replay.battle)).toEqual(defenses(b))
  for (const r of contribution(b).rows) expect(r.damage).toBeCloseTo(r.overkill + r.effective)
})
