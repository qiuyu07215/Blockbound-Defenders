import { describe, expect, test } from 'vitest'
import { Battle, Playback } from '../src/core/battle'
import { setup } from '../src/core/state'
import { FixedClock } from '../src/core/clock'
import { Route } from '../src/core/path'
import { lib } from '../src/data/library'

function play(speed: 1 | 2, build: boolean, hard = false) {
  const b = new Battle(setup('meadow', hard), false)
  const plan: [number, string][] = [
    [1, 'bow'],
    [2, 'rune'],
    [0, 'bow'],
    [2, ''],
    [3, 'rune'],
    [2, ''],
    [6, 'bow'],
  ]
  function buy() {
    if (!build || !plan.length) return
    const [pad, key] = plan[0]
    if (b.command(key ? { op: 'build', pad, key } : { op: 'upgrade', pad })) plan.shift()
  }
  buy()
  buy()
  b.command({ op: 'wave' })
  const clock = new FixedClock()
  clock.speed = speed
  for (let i = 0; !b.ended && i < 12000; i++) {
    clock.advance(25, () => {
      if (b.tick % 10 === 0) buy()
      b.step()
    })
  }
  return b
}
describe('浅溪草甸', () => {
  test('折线路程、吸附与退回', () => {
    const path = new Route([
      [0, 0],
      [30, 0],
      [30, 40],
    ])
    expect(path.length).toBe(70)
    expect(path.at(39)).toMatchObject({ x: 30, y: 9 })
    expect(path.project({ x: 60, y: 12 })).toMatchObject({ s: 42, d: 30 })
    expect(path.at(-12).x).toBe(0)
    expect(
      () =>
        new Route([
          [0, 0],
          [0, 0],
        ]),
    ).toThrow()
  })
  test('准备、波次、暂停及提前奖励', () => {
    const b = new Battle(setup())
    b.step()
    expect(b.tick).toBe(0)
    expect(b.command({ op: 'wave' })).toBe(true)
    expect(b.command({ op: 'wave' })).toBe(false)
    const clock = new FixedClock()
    clock.paused = true
    clock.advance(5000, () => b.step())
    expect(b.tick).toBe(0)
    clock.paused = false
    clock.advance(9000, () => b.step())
    const before = b.coins,
      early = b.early
    expect(early).toBeGreaterThan(0)
    expect(b.command({ op: 'wave' })).toBe(true)
    expect(b.coins).toBe(before + early)
    expect(b.command({ op: 'wave' })).toBe(false)
  })
  test('编队、占用、费用、出售不能绕过', () => {
    const b = new Battle(setup())
    expect(b.command({ op: 'build', pad: 2, key: 'bolt' })).toBe(false)
    expect(b.command({ op: 'build', pad: 2, key: 'red' })).toBe(true)
    expect(b.command({ op: 'build', pad: 2, key: 'bow' })).toBe(false)
    expect(b.command({ op: 'upgrade', pad: 2 })).toBe(false)
    expect(b.command({ op: 'sell', pad: 2 })).toBe(true)
    expect(b.command({ op: 'sell', pad: 2 })).toBe(false)
    expect(b.coins).toBe(b.level.coins)
  })
  test('守卫补充与英雄移动阵亡复活', () => {
    const b = new Battle(setup())
    b.command({ op: 'build', pad: 2, key: 'forge' })
    expect(b.allies.length).toBe(2)
    expect(b.command({ op: 'rally', pad: 2, x: 30, y: 120 })).toBe(false)
    const p = b.routes[0].project({ x: 360, y: 276 })
    expect(b.command({ op: 'rally', pad: 2, ...p })).toBe(true)
    b.command({ op: 'wave' })
    b.command({ op: 'move', x: 301, y: 172 })
    for (let i = 0; i < 50; i++) b.step()
    expect(b.hero.y).toBeLessThan(200)
    const e = b.spawn(lib.enemies.get('tusk'), 0, b.routes[0].project(b.hero.to).s)
    b.hero.hp = 1
    for (let i = 0; i < 15; i++) b.step()
    expect(e.last).toBeGreaterThan(0)
    expect(b.hero.hp).toBe(0)
    for (let i = 0; i < 359; i++) b.step()
    expect(b.hero.hp).toBeGreaterThan(0)
  })
  test('普通与困难能自然结束，重复结算无效', () => {
    for (const hard of [false, true])
      for (const build of [true, false]) {
        const b = play(1, build, hard)
        expect(b.phase).toBe(build ? 'win' : 'loss')
        expect(b.stats.leaks + b.stats.defeated + b.enemies.length).toBe(b.stats.all)
        const end = b.snapshot()
        b.step()
        expect(b.command({ op: 'wave' })).toBe(false)
        expect(b.snapshot()).toEqual(end)
        expect(b.coins).toBeGreaterThanOrEqual(0)
      }
  })
  test('两个速度与回放逐笔一致', () => {
    const a = play(1, true),
      b = play(2, true)
    const rec = a.snapshot()
    expect(rec).toEqual(b.snapshot())
    expect(a.stats).toEqual(b.stats)
    const replay = new Playback(rec, false)
    for (let i = 0; !replay.done && i < rec.end; i++) replay.step()
    expect(replay.battle.stats).toEqual(a.stats)
    expect(replay.battle.snapshot()).toEqual(rec)
  })
})
