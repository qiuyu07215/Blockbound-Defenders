import { expect, test } from 'vitest'
import { Battle } from '../src/core/battle'
import { setup } from '../src/core/state'
import { lib } from '../src/data/library'
import { empower, rate, freeze, wound } from '../src/core/combat'
import { fresh, settle, totalStars, research, configFor, migrate } from '../src/core/save'
import { play, prepare, teams } from '../scripts/strategies'

test('六件附魔互斥，攻速、穿甲、掉落、灼烧、控制与复活的数值均生效', () => {
  const effects = new Set<string>()
  for (const item of lib.gear.all) {
    const b = new Battle({ ...setup(), gear: item.key }, false)
    effects.add(b.charm)
    b.command({ op: 'build', pad: 0, key: 'bow' })
    const t = b.towers[0]!,
      e = b.spawn(lib.enemies.get('tusk'), 0)
    const old = b.coins,
      initial = e.hp
    expect(rate(b, t)).toBeCloseTo(item.effect === 'swift' ? 1.07 : 1)
    empower(b, e, t, 100, 'physical', 1)
    expect(initial - e.hp).toBeCloseTo(item.effect === 'pierce' ? 57 : 45)
    expect((e.fire?.per ?? 0) * 50).toBeCloseTo(item.effect === 'ember' ? 12 : 0)
    freeze(b, e, 30)
    expect(e.stop).toBe(Math.round(30 * (1 - e.def.cc) * (item.effect === 'cold' ? 1.2 : 1)))
    empower(b, e, t, 9999, 'physical', 2)
    expect(b.coins - old).toBe(e.def.loot + (item.effect === 'gold' ? 1 : 0))
    expect(b.hero.max).toBe(item.effect === 'heart' ? 567 : 420)
    wound(b, b.hero, 9000)
    expect(b.hero.revive).toBe(item.effect === 'heart' ? 250 : 350)
  }
  expect(effects.size).toBe(6)
})

test('击败结算只差额补星，读档不能绕过前置，首通后可用新塔', () => {
  const p = fresh()
  expect(research(p, 'gate')).toBe(false)
  const { battle } = play(prepare(p, teams[0]), true, true)
  expect(battle.stars).toBeGreaterThan(0)
  settle(p, battle)
  const n = totalStars(p)
  expect(n).toBe(battle.stars)
  settle(p, battle)
  expect(totalStars(p)).toBe(n)
  p.builds[0][0] = 'lava'
  expect(configFor(p).loadout[0]).toBe('lava')
  p.builds[0][0] = 'star'
  expect(() => configFor(p)).toThrow()
  expect(migrate(p).builds[0]).not.toContain('star')
  expect(migrate({ ...p, tech: { gate: 1 } }).tech.gate).toBeUndefined()
})
