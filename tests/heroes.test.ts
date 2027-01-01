import { expect, test } from 'vitest'
import { lib } from '../src/data/library'
import { Battle } from '../src/core/battle'
import { setup } from '../src/core/state'
import { distance } from '../src/core/math'
import { wound } from '../src/core/combat'
import { fields, spellStats, updateAllies } from '../src/core/actors'
import { TICKS } from '../src/data/types'

function exercise(hero: string) {
  const b = new Battle({ ...setup('crown'), hero }, false)
  const p = b.routes[0].at(360)
  expect(b.command({ op: 'move', x: p.x, y: p.y })).toBe(true)
  expect(b.command({ op: 'wave' })).toBe(true)
  const dummy = (key = 'mush') => {
    const e = b.spawn(lib.enemies.get(key), 0, 360)
    e.hp = e.max = 10000
    return e
  }
  const cast = (i: number, x = p.x, y = p.y) => b.command({ op: 'cast', index: i, x, y })
  return { b, p, cast, dummy }
}
test.each(lib.heroes.all.map((h) => h.key))('%s 会移动、自动攻击、阵亡，复活后再次投入战斗', (key) => {
  const { b, dummy, cast } = exercise(key)
  const a = b.hero,
    v = dummy()
  updateAllies(b)
  expect(v.hp).toBeLessThan(v.max)
  expect(a.block).toHaveLength(key === 'knight' ? 1 : 0)
  const another = b.routes[0].at(610)
  expect(b.command({ op: 'move', x: another.x, y: another.y })).toBe(true)
  for (let n = 0; n < 120; n++) {
    b.tick++
    updateAllies(b)
  }
  expect(distance(a, a.to)).toBe(0)
  wound(b, a, 10000)
  expect(a.hp).toBe(0)
  expect(cast(0)).toBe(false)
  expect(a.revive - b.tick).toBe(14 * TICKS)
  b.tick = a.revive - 1
  updateAllies(b)
  expect(a.hp).toBe(0)
  b.tick++
  updateAllies(b)
  expect(a.hp).toBe(a.max)
  expect(a.shield).toBeGreaterThan(b.tick)
  expect(cast(0)).toBe(true)
})
test('岚砧的盾震只打地面，誓约治疗，旋风击退，终极减伤', () => {
  const { b, dummy, cast } = exercise('knight')
  const m = dummy(),
    f = dummy('wing')
  expect(cast(0)).toBe(true)
  expect(cast(0)).toBe(false)
  expect(m.stop).toBe(50)
  expect(f.hp).toBe(f.max)
  b.hero.hp = 50
  expect(cast(1)).toBe(true)
  expect(b.hero.hp).toBe(195)
  expect(cast(2)).toBe(true)
  expect(m.s).toBe(325)
  expect(f.s).toBe(360)
  expect(cast(3)).toBe(true)
  expect(b.hero.shield).toBe(200)
  wound(b, b.hero, 100)
  expect(b.hero.hp).toBeCloseTo(195 - 100 * 0.62 * 0.2)
})
test('松羽的散射打空地，鹰瞳反隐，猎隼无视防御并收割半血敌人', () => {
  const { dummy, cast } = exercise('scout')
  const e = dummy('mole'),
    air = dummy('ray')
  expect(cast(0)).toBe(true)
  expect(air.hp).toBeLessThan(air.max)
  e.hidden = true
  expect(cast(2)).toBe(true)
  expect(e.hidden).toBe(false)
  expect(e.expose).toBe(0.4)
  expect(e.reveal).toBe(200)
  e.hp = e.max * 0.49
  const before = e.hp,
    hi = air.hp
  expect(cast(3)).toBe(true)
  expect(before - e.hp).toBeCloseTo(460 * 1.4)
  expect(hi - air.hp).toBeCloseTo(230 * 1.4)
})
test('绊索从第一拍起共触发六次伤害，持续拦截并忽略飞行单位', () => {
  const { b, cast, dummy } = exercise('scout')
  const ground = dummy(),
    f = dummy('wing')
  b.tick = 37
  expect(cast(1)).toBe(true)
  const power = spellStats(b, 1).power
  b.tick++
  fields(b)
  expect(ground.stop).toBeGreaterThan(b.tick)
  expect(ground.hp).toBeCloseTo(ground.max - power * (1 - ground.def.armor))
  for (let i = 1; i <= 150; i++) {
    b.tick++
    fields(b)
  }
  expect(b.stats.output('hero').hits).toBe(6)
  expect(b.fields).toHaveLength(0)
  expect(f.hp).toBe(f.max)
  expect(f.stop).toBe(0)
})
test('琉灯冻结、闪烁吸附道路、火雨四拍和雷暴五拍', () => {
  const { b, p, dummy, cast } = exercise('mage')
  const m = dummy()
  expect(cast(0)).toBe(true)
  expect(m.stop).toBe(75)
  const q = b.routes[0].at(560)
  expect(cast(1, q.x, q.y)).toBe(true)
  expect(distance(b.hero, q)).toBeLessThan(0.01)
  const before = b.stats.output('hero').hits
  expect(cast(2, p.x, p.y)).toBe(true)
  expect(cast(3, p.x, p.y)).toBe(true)
  for (let n = 0; n < 125; n++) {
    b.tick++
    fields(b)
  }
  expect(b.stats.output('hero').hits - before).toBe(9)
  expect(b.fields).toHaveLength(0)
  expect(m.slow).toBeCloseTo(0.55)
})
test('铆钉击退、维修、加速和临时炮台遵守射程与寿命', () => {
  const { b, dummy, cast } = exercise('smith')
  const m = dummy()
  expect(cast(0)).toBe(true)
  expect(m.s).toBe(325)
  b.command({ op: 'build', key: 'red', pad: 4 })
  b.command({ op: 'build', key: 'bow', pad: 0 })
  const t = b.towers[4]!,
    far = b.towers[0]!
  t.jam = t.curse = t.slow = t.cd = 100
  expect(cast(1, t.x, t.y)).toBe(true)
  expect(t.jam + t.curse + t.slow + t.cd).toBe(0)
  expect(cast(2, t.x, t.y)).toBe(true)
  expect(t.surge).toBeCloseTo(0.4)
  expect(t.buff).toBe(175)
  expect(far.buff).toBe(0)
  expect(cast(3)).toBe(true)
  const before = b.stats.output('hero').hits
  for (let n = 0; n < 300; n++) {
    b.tick++
    fields(b)
  }
  expect(b.stats.output('hero').hits - before).toBe(22)
  expect(b.fields).toHaveLength(0)
})

test('所有技能升级提升强度与范围，缩短冷却，未冷却时不能重放指令', () => {
  for (const h of lib.heroes.all) {
    const { b, cast } = exercise(h.key)
    for (let i = 0; i < 4; i++) {
      let last = spellStats(b, i)
      for (let rank = 1; rank <= 3; rank++) {
        b.config.training[i] = rank
        const next = spellStats(b, i)
        expect(next.power).toBeGreaterThan(last.power)
        expect(next.radius).toBeGreaterThan(last.radius)
        expect(next.cd).toBeLessThan(last.cd)
        last = next
      }
      expect(cast(i)).toBe(true)
      expect(cast(i)).toBe(false)
      expect(b.heroesCd[i]).toBe(last.cd)
    }
  }
})
test('大范围攻击只分摊伤害，控制效果不随目标数量降低', () => {
  const { b, cast, dummy } = exercise('mage')
  const group = Array.from({ length: 8 }, () => dummy())
  const power = spellStats(b, 0).power
  expect(cast(0)).toBe(true)
  for (const e of group) {
    expect(e.max - e.hp).toBeCloseTo((power * 5) / 8)
    expect(e.stop).toBe(75)
  }
})
