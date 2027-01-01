import { test, expect } from 'vitest'
import { Battle } from '../src/core/battle'
import { setup } from '../src/core/state'
import { empower, impact, updateAttacks, select } from '../src/core/combat'
import { towerStats } from '../src/data/towers'
import { lib } from '../src/data/library'

// Local effect probes isolate a max-level tower and a high-health dummy.
// No wave is won, no rewards are issued, and no profile uses these probes.
function bench(key: string, slot = 0, rank = 0) {
  const config = setup('crown')
  config.loadout = [key, ...config.loadout.filter((s) => s !== key)].slice(0, 5)
  config.gear = 'heart'
  const b = new Battle(config, false)
  expect(b.command({ op: 'build', key, pad: 4 })).toBe(true)
  const t = b.towers[4]!
  t.ranks[slot] = rank
  t.lv = 4
  t.stats = towerStats(t.def, t.lv, t.ranks)
  const s = b.routes[0].project(t)
  const dummy = (kind = 'giant') => {
    const e = b.spawn(lib.enemies.get(kind), 0, s.s)
    e.max = e.hp = 100000
    return e
  }
  const output = b.stats.output(key)
  return { b, t, dummy, output }
}

test.each([0, 1, 2, 3])('白骨弓楼、重弩、红晶塔的独立弹道专精，第 %i 阶', (rank) => {
  const bow = bench('bow', 0, rank)
  const target = bow.dummy('mush')
  let crits = 0
  for (let i = 0; i < 400; i++) {
    const hp = target.hp
    empower(bow.b, target, bow.t, 20, 'pure', i)
    if (hp - target.hp > 20) crits++
  }
  expect(crits / 400).toBeCloseTo(0.14 * rank, 1)
  const arrow = bench('bow', 1, rank),
    unit = arrow.dummy()
  empower(arrow.b, unit, arrow.t, 100, 'physical', 1)
  expect((unit.fire?.per ?? 0) * 50).toBeCloseTo(rank * 23)
  const bolt = bench('bolt', 0, rank),
    pig = bolt.dummy('tusk')
  empower(bolt.b, pig, bolt.t, 100, 'physical', 1)
  expect(bolt.output.effective).toBeCloseTo(45 + 16 * rank)
  const line = bench('bolt', 1, rank)
  const row = Array.from({ length: 7 }, () => line.dummy())
  impact(line.b, line.t, row[0], row[0], 20, 'physical', 1)
  expect(line.output.hits).toBe(3 + rank)
  const chain = bench('red', 0, rank)
  const source = chain.dummy()
  for (let i = 0; i < 5; i++) chain.dummy()
  impact(chain.b, chain.t, source, source, 20, 'physical', 1)
  expect(chain.output.hits).toBe(rank + 1)
  const wheel = bench('red', 1, rank)
  expect(wheel.t.stats.delay).toBeCloseTo((10 * 0.844) / (1 + 0.17 * rank))
})

test('飞轮每档提升实际连射次数，空闲不能储存额外攻击', () => {
  const counts = [0, 1, 2, 3].map((rank) => {
    const { b, t, dummy } = bench('red', 1, rank)
    for (let i = 0; i < 140; i++) {
      b.tick++
      updateAttacks(b)
    }
    dummy()
    for (let i = 0; i < 500; i++) {
      b.tick++
      updateAttacks(b)
      if (i === 1) expect(t.shots).toBe(1)
    }
    return t.shots
  })
  for (let i = 1; i < counts.length; i++) expect(counts[i] - counts[i - 1]).toBeGreaterThan(10)
})

test.each([0, 1, 2, 3])('铁卫、蛛卫与金鬃卫的强化，第 %i 阶', (rank) => {
  const forge = bench('forge', 0, rank)
  expect(forge.t.stats.guardHp).toBe(Math.round(180 * 2.65 * (1 + 0.4 * rank)))
  const saw = bench('forge', 1, rank),
    main = saw.dummy()
  for (let i = 1; i < 5; i++) {
    const e = saw.dummy()
    e.x += i * 11
  }
  impact(saw.b, saw.t, main, main, 30, 'physical', 1)
  expect(saw.output.hits).toBe(1 + rank)
  const nest = bench('web', 0, rank)
  expect(nest.t.stats.count).toBe(2 + rank)
  const spider = bench('web', 1, rank),
    fly = spider.dummy()
  empower(spider.b, fly, spider.t, 50, 'physical', 3)
  expect(fly.stop).toBeGreaterThan(0)
  expect((fly.toxin?.per ?? 0) * 100).toBeCloseTo(30 * rank)
  const spear = bench('barracks', 0, rank)
  expect(spear.t.stats.count).toBe(3)
  expect(spear.t.stats.power).toBe(Math.round(11 * 4.3 * (1 + 0.28 * rank)))
  const flag = bench('barracks', 1, rank)
  expect(flag.t.stats.guardHp).toBe(Math.round(78 * 2.65 * (1 + 0.36 * rank)))
})

test.each([0, 1, 2, 3])('符文、熔火与星界群攻，第 %i 阶', (rank) => {
  const wave = bench('rune', 0, rank),
    target = wave.dummy()
  for (let i = 1; i < 5; i++) {
    const e = wave.dummy()
    e.x += 25 + 6 * i
  }
  wave.dummy('wing')
  impact(wave.b, wave.t, target, target, 20, 'magic', 1)
  expect(wave.output.hits).toBe(1 + rank)
  const sigil = bench('rune', 1, rank),
    mark = sigil.dummy()
  empower(sigil.b, mark, sigil.t, 100, 'pure', 1)
  expect(sigil.output.effective).toBeCloseTo(100 + 12 * rank)
  const fire = bench('lava', 0, rank),
    ash = fire.dummy()
  empower(fire.b, ash, fire.t, 100, 'magic', 1)
  expect(ash.fire!.per * 50).toBeCloseTo(55 + 30 * rank)
  const cut = bench('lava', 1, rank)
  const weak = cut.dummy(),
    strong = cut.dummy(),
    boss = cut.dummy('foundry')
  weak.hp = rank * 10000 + 1
  strong.hp = weak.hp + 3
  boss.hp = weak.hp
  for (const e of [weak, strong, boss]) empower(cut.b, e, cut.t, 1, 'pure', 1)
  expect(weak.hp).toBe(0)
  expect(strong.hp).toBeGreaterThan(0)
  if (rank) expect(boss.hp).toBeGreaterThan(0)
  const charge = bench('star', 0, rank),
    shell = charge.dummy('shell')
  empower(charge.b, shell, charge.t, 100, 'magic', 4)
  expect(charge.output.effective).toBeCloseTo(100 + 35 * rank)
  const dust = bench('star', 1, rank)
  expect(dust.t.stats.splash).toBe(19 + rank * 5)
})

test.each([0, 1, 2, 3])('虚空、霜雪、药剂与回声的控制，第 %i 阶', (rank) => {
  const hold = bench('void', 0, rank),
    m = hold.dummy('mush')
  empower(hold.b, m, hold.t, 20, 'magic', 3)
  expect(m.stop).toBe(25 + 5 * rank)
  expect(m.lift).toBe(m.stop)
  for (const [key, step] of [
    ['void', 7],
    ['echo', 8],
  ] as const) {
    const push = bench(key, 1, rank),
      target = push.dummy('mush')
    const before = target.s
    empower(push.b, target, push.t, 20, 'magic', 1)
    expect(before - target.s).toBeCloseTo(step * rank)
    expect(target.remaining + target.s).toBeCloseTo(push.b.routes[0].length)
  }
  const snow = bench('frost', 0, rank),
    cold = snow.dummy('mush')
  for (let i = 0; i < 3; i++) empower(snow.b, cold, snow.t, 20, 'magic', i)
  expect(cold.stop).toBe(25)
  expect(cold.slow).toBeCloseTo(0.31 + 0.12 * rank)
  const shatter = bench('frost', 1, rank),
    frozen = shatter.dummy()
  frozen.stop = 200
  empower(shatter.b, frozen, shatter.t, 100, 'pure', 1)
  expect(shatter.output.effective).toBeCloseTo(100 + 80 * rank)
  const venom = bench('brew', 0, rank),
    poisoned = venom.dummy()
  empower(venom.b, poisoned, venom.t, 100, 'magic', 1)
  expect(poisoned.toxin!.per * 100).toBeCloseTo(240 + 55 * rank)
  expect(poisoned.weak).toBe(85)
  const acid = bench('brew', 1, rank),
    victim = acid.dummy()
  empower(acid.b, victim, acid.t, 100, 'magic', 1)
  expect(victim.expose).toBeCloseTo(0.1 * rank)
  const echo = bench('echo', 0, rank)
  for (let i = 0; i < 8; i++) echo.dummy('mush')
  updateAttacks(echo.b)
  expect(echo.output.effective).toBeCloseTo(8 * echo.t.stats.power * (1 + 0.08 * 5 * rank))
})

test.each([0, 1, 2, 3])('晶核锁定、菌塔治疗、信标光环与赏金，第 %i 阶', (rank) => {
  const ray = bench('beam', 0, rank)
  const lock = ray.dummy('mush')
  ray.t.aim = lock.uid
  ray.t.last = 0
  ray.t.powerUp = 32
  updateAttacks(ray.b)
  expect(ray.output.effective).toBeCloseTo(ray.t.stats.power * (2.4 + 0.6 * rank))
  const focus = bench('beam', 1, rank)
  expect(focus.t.stats.range).toBe(100 + 10 * rank)
  const fan = bench('fungus', 0, rank)
  expect(fan.t.stats.range).toBe(72 + 7 * rank)
  const heal = bench('fungus', 1, rank)
  Object.assign(heal.b.hero, { x: heal.t.x, y: heal.t.y, hp: 10 })
  for (let i = 0; i < 3; i++) heal.dummy('mush')
  updateAttacks(heal.b)
  expect(heal.b.hero.hp).toBe(10 + 18 * rank)
  const aura = bench('beacon', 0, rank)
  aura.b.command({ op: 'build', key: 'bow', pad: 5 })
  aura.b.network()
  expect(aura.b.towers[5]!.aura).toBeCloseTo(0.24 + 0.07 * rank)
  const gold = bench('beacon', 1, rank),
    enemy = gold.dummy()
  const before = gold.b.coins
  enemy.hp = 1
  empower(gold.b, enemy, gold.t, 20, 'pure', 1)
  expect(gold.b.coins - before).toBe(enemy.def.loot + 2 * rank)
})

test('索敌依次服从靠近出口、生命、距离、残血和对空优先，跳过潜行与虚相', () => {
  const { b, t, dummy } = bench('bow')
  const first = dummy(),
    big = dummy(),
    close = dummy(),
    weak = dummy(),
    air = dummy('bat')
  first.remaining = 3
  big.hp += 500
  close.x = t.x
  close.y = t.y
  weak.hp = 5
  for (const [i, expected] of [first, big, close, weak, air].entries()) {
    expect(select(b, t)).toBe(expected)
    expect(b.command({ op: 'target', pad: t.pad })).toBe(true)
    expect(t.target).toBe((i + 1) % 5)
  }
  first.hidden = true
  expect(select(b, t)).not.toBe(first)
  first.hidden = false
  first.ghost = true
  expect(select(b, t)).not.toBe(first)
})
