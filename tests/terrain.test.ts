import { test, expect } from 'vitest'
import { Battle } from '../src/core/battle'
import { rate, towerPower } from '../src/core/combat'
import { setup, siteInfo } from '../src/core/state'
import { lib } from '../src/data/library'
import { restore } from '../src/core/save'
import type { SiteKind } from '../src/data/types'
import { distance } from '../src/core/math'

const index = (b: Battle, kind: SiteKind) => b.sites.findIndex((s) => s.def.kind === kind)
const activate = (b: Battle, kind: SiteKind) => b.command({ op: 'use', index: index(b, kind) })
function tick(b: Battle, n: number) {
  for (let i = 0; i < n && !b.ended; i++) b.step()
}
function build(b: Battle, pad: number, key: string) {
  expect(b.command({ op: 'build', pad, key })).toBe(true)
  return b.towers[pad]!
}

test('矿脉在真实波次出兵完成时最多支付三次，末波之后禁止消费', () => {
  for (const mine of [true, false]) {
    const b = new Battle(setup(), false)
    if (mine) {
      expect(activate(b, 'mine')).toBe(true)
      expect(activate(b, 'mine')).toBe(false)
      expect(b.coins).toBe(b.level.coins - siteInfo.mine.price)
    }
    build(b, 1, 'bow')
    build(b, 2, 'rune')
    b.command({ op: 'wave' })
    while (b.tick < 6000 && !b.ended && b.payoutsLeft > 0) {
      if (!b.towers[0] && b.coins >= 65) build(b, 0, 'bow')
      if (b.towers[2]!.lv < 3) b.command({ op: 'upgrade', pad: 2 })
      b.step()
    }
    expect(b.payoutsLeft).toBe(0)
    expect(b.stats.byWave.map((r) => r.terrain)).toEqual(
      mine ? [0, 32, 32, 32, 0, 0] : [0, 0, 0, 0, 0, 0],
    )
    const coins = b.coins
    expect(b.siteStatus(0)).toBe(mine ? 'active' : 'depleted')
    expect(activate(b, 'mine')).toBe(false)
    expect(b.coins).toBe(coins)
    expect(restore(b.snapshot()).stats).toEqual(b.stats)
  }
})

test('古钟和绞盘开战后使用，冷却不可重购，飞行单位与首领越过桥面', () => {
  const b = new Battle(setup('ravine'), false)
  const site = b.sites[index(b, 'bridge')]
  for (const kind of ['bridge', 'bell'] as const) {
    expect(b.siteStatus(index(b, kind))).toBe('waiting')
    expect(activate(b, kind)).toBe(false)
  }
  b.command({ op: 'wave' })
  const s = b.routes[0].project(site)
  expect(s.d).toBeLessThan(62)
  const [ground, fly, boss] = ['mush', 'wing', 'warden'].map((k) => b.spawn(lib.enemies.get(k), 0, s.s))
  expect(activate(b, 'bridge')).toBe(true)
  expect(activate(b, 'bridge')).toBe(false)
  tick(b, 25)
  expect(ground.s).toBe(s.s)
  expect(fly.s).toBeGreaterThan(s.s)
  expect(boss.s).toBeGreaterThan(s.s)
  expect(activate(b, 'bell')).toBe(true)
  expect(activate(b, 'bell')).toBe(false)
  expect(fly.stop).toBeGreaterThan(b.tick)
  expect(boss.stop).toBeLessThan(fly.stop)
  expect(ground.reveal - b.tick).toBe(200)
  tick(b, 160)
  expect(ground.s).toBeGreaterThan(s.s)
  expect(b.siteStatus(index(b, 'bridge'))).toBe('cooldown')
  expect(b.coins).toBeGreaterThanOrEqual(0)
})

test('秘藏只奖励一次，召来的两头岩爪狼不提供赏金，废墟修复后命中前排', () => {
  const b = new Battle(setup('pit'), false)
  expect(activate(b, 'ruin')).toBe(true)
  expect(activate(b, 'ruin')).toBe(false)
  expect(activate(b, 'cache')).toBe(false)
  b.command({ op: 'wave' })
  const before = b.coins
  expect(activate(b, 'cache')).toBe(true)
  expect(activate(b, 'cache')).toBe(false)
  expect(b.coins - before).toBe(45)
  expect(b.enemies.map((e) => [e.def.key, e.child])).toEqual([
    ['wolf', true],
    ['wolf', true],
  ])
  const ruin = b.sites[index(b, 'ruin')]
  const s = b.routes[0].project(ruin)
  const target = b.spawn(lib.enemies.get('tusk'), 0, s.s)
  expect(distance(target, ruin)).toBeLessThan(94)
  tick(b, 25)
  expect(b.stats.output('site-ruin').effective).toBeGreaterThan(0)
})

test('岔道只重定向之后出现的对应来敌，旧单位位置无跳动，回放保留岔道', () => {
  const b = new Battle(setup('vault'), false)
  b.command({ op: 'wave' })
  b.step()
  const first = b.enemies[0],
    at = first.s
  expect(activate(b, 'fork')).toBe(true)
  expect(activate(b, 'fork')).toBe(false)
  expect(first.s).toBe(at)
  tick(b, 100)
  expect(first.path).toBe(0)
  expect(b.enemies.some((e) => e.path === 1)).toBe(true)
  expect(b.routes[1].length).toBeGreaterThan(b.routes[0].length)
  expect(restore(b.snapshot()).enemies).toEqual(b.enemies)
})

test('基座架设长链，跨机型协同生效，干扰、修复、自然恢复和拆塔实时更新网络', () => {
  const b = new Battle({ ...setup('sluice'), hero: 'smith' }, false)
  const source = build(b, 2, 'red'),
    guard = build(b, 0, 'forge')
  expect(distance(source, guard)).toBeGreaterThan(107)
  const initial = rate(b, source),
    power = towerPower(b, guard)
  expect(source.network).toBe(0)
  expect(activate(b, 'relay')).toBe(true)
  expect(source.links).toEqual([0])
  expect(guard.links).toEqual([2])
  expect(guard.network).toBe(3)
  expect(rate(b, source) - initial).toBeCloseTo(0.24)
  expect(towerPower(b, guard)).toBeCloseTo(power * 1.1)
  b.command({ op: 'wave' })
  const site = b.sites[index(b, 'relay')]
  const enemy = b.spawn(lib.enemies.get('mite'), 0, b.routes[0].project(site).s)
  enemy.age = 54
  b.step()
  expect(site.jam).toBeGreaterThan(b.tick)
  expect(source.links).toEqual([])
  expect(b.command({ op: 'cast', index: 1, x: site.x, y: site.y })).toBe(true)
  expect(site.jam).toBe(0)
  expect(guard.network).toBe(3)
  enemy.age = 54
  b.step()
  expect(guard.network).toBe(0)
  tick(b, site.jam - b.tick)
  expect(guard.network).toBe(3)
  expect(b.command({ op: 'sell', pad: 0 })).toBe(true)
  expect(source.network).toBe(2)
  expect(source.links).toEqual([])
  expect(b.allies.some((a) => a.pad === 0)).toBe(false)
})

test('同类机械仅有联机效果，独立电源接入后整网供能，多个信标的光环取最高值', () => {
  const b = new Battle({ ...setup('crown'), loadout: ['forge', 'red', 'beacon', 'bow', 'bolt'] }, false)
  const ids = b.level.pads.map((_, i) => i)
  const [a, c, d] = ids
    .map((i) => [
      i,
      ...ids.filter(
        (j) =>
          i !== j &&
          Math.hypot(b.level.pads[i][0] - b.level.pads[j][0], b.level.pads[i][1] - b.level.pads[j][1]) <
            89,
      ),
    ])
    .find((l) => l.length >= 3)!
  const main = build(b, a, 'forge')
  const next = build(b, c, 'forge')
  expect(main.network).toBe(1)
  expect(next.network).toBe(1)
  build(b, d, 'beacon')
  expect(next.network).toBe(3)
  expect(main.aura).toBeCloseTo(0.135)
  b.command({ op: 'sell', pad: c })
  build(b, c, 'beacon')
  expect(main.aura).toBeCloseTo(0.135)
  b.command({ op: 'upgrade', pad: c })
  expect(main.aura).toBeCloseTo(0.17)
})
