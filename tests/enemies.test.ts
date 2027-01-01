import { expect, test } from 'vitest'
import { Battle } from '../src/core/battle'
import { setup } from '../src/core/state'
import { updateEnemies } from '../src/core/actors'
import { hit, freeze, slow, shove, select } from '../src/core/combat'
import { lib } from '../src/data/library'
import { distance } from '../src/core/math'

function scene() {
  const b = new Battle({ ...setup('crown'), tech: { gate: 3 } }, false)
  const spawn = (key: string, age = 0) => {
    const e = b.spawn(lib.enemies.get(key), 0, 395)
    e.age = age
    return e
  }
  function step() {
    b.tick++
    updateEnemies(b)
  }
  return { b, spawn, step }
}

test('敌军从所有路线入口行进，含闪现、加速和护盾者，离开路线一次结算', () => {
  for (const def of lib.enemies.all) {
    const { b } = scene()
    for (const [i, path] of b.routes.entries()) {
      const e = b.spawn(def, i, path.length - 65)
      if (def.key === 'wisp') e.age = 173
      for (let n = 0; n < 200 && e.hp > 0; n++) {
        b.tick++
        updateEnemies(b)
        expect(distance(e, path.at(e.s))).toBeCloseTo(0)
        expect(e.remaining).toBeCloseTo(path.length - e.s)
      }
      expect(e.hp, def.key).toBe(0)
      const old = b.hp
      updateEnemies(b)
      expect(b.hp).toBe(old)
      expect(b.stats.leaks).toBe(i + 1)
    }
  }
})

test('再生、疾跑、冲撞、狂怒、吸血和受阻后的加速重置', () => {
  const { b, spawn, step } = scene()
  const seed = spawn('mush'),
    dash = spawn('runner'),
    wolf = spawn('wolf'),
    swift = spawn('swift')
  seed.hp = 30
  wolf.hp = 20
  swift.calls = 440
  step()
  expect(seed.hp).toBeGreaterThan(30)
  expect(dash.s - 395).toBeCloseTo((dash.def.speed * 1.55) / 25)
  expect(wolf.s - 395).toBeCloseTo((wolf.def.speed * 1.75) / 25)
  expect(swift.s - 395).toBeCloseTo((swift.def.speed * 1.85) / 25)
  swift.uidBlock = b.hero.uid
  step()
  expect(swift.calls).toBe(0)
  for (const [key, mult] of [
    ['tusk', 1.7],
    ['bull', 1.5],
    ['vine', 1],
  ] as const) {
    const e = spawn(key)
    e.uidBlock = b.hero.uid
    e.hp = e.max / 2
    const hp = b.hero.hp
    step()
    expect(hp - b.hero.hp).toBeCloseTo(e.def.hit * mult * (1 - b.hero.armor))
    if (key === 'vine') expect(e.hp).toBeGreaterThan(e.max / 2)
    e.uidBlock = 0
  }
})

test('医师治疗、鸣鼓加速、潜地显形、闪现脱离阻挡、净界清除负面效果', () => {
  const { b, spawn, step } = scene()
  const friend = spawn('mush'),
    medic = spawn('herb', 99),
    mole = spawn('mole', 61)
  spawn('drum')
  friend.hp = 1
  medic.hp = 1
  const blink = spawn('wisp', 174)
  blink.uidBlock = b.hero.uid
  step()
  expect(medic.hp).toBe(1)
  expect(friend.hp).toBeGreaterThan(20)
  expect(friend.buff).toBe(true)
  expect(friend.s - 395).toBeCloseTo((friend.def.speed * 1.27) / 25)
  expect(mole.hidden).toBe(true)
  mole.reveal = b.tick + 100
  expect(blink.s).toBeGreaterThan(440)
  expect(blink.uidBlock).toBe(0)
  spawn('seer', 134)
  friend.fire = { until: 100, per: 1, source: 'lava' }
  friend.toxin = { until: 100, per: 1, source: 'brew' }
  freeze(b, friend, 50, true)
  slow(b, friend, 0.5, 70)
  friend.weak = friend.exposed = 75
  step()
  expect(mole.hidden).toBe(false)
  expect(friend).toMatchObject({
    weak: 0,
    exposed: 0,
    stop: 0,
    lift: 0,
    slowEnd: 0,
    toxin: undefined,
    fire: undefined,
  })
})

test('重组、召唤、分裂与护盾消耗不重复掉落，治疗或二次攻击不让死者重复结算', () => {
  const { b, spawn, step } = scene()
  const relic = spawn('relic'),
    shield = spawn('coal'),
    split = spawn('slab')
  const funds = b.coins
  hit(b, relic, relic.hp, 'pure', 'star')
  expect(relic.hp).toBe(Math.ceil(relic.max * 0.4))
  expect(b.coins).toBe(funds)
  const old = shield.barrier
  hit(b, shield, 8, 'pure', 'star')
  expect(shield.hp).toBe(shield.max)
  expect(shield.barrier).toBe(old - 8)
  hit(b, split, 9999, 'pure', 'star')
  hit(b, split, 9999, 'pure', 'star')
  hit(b, relic, 9999, 'pure', 'star')
  const caller = spawn('caller', 169)
  step()
  for (let j = 0; j < 3; j++) {
    caller.age = 169
    step()
  }
  expect(b.enemies.filter((e) => e.child).map((e) => e.def.key)).toEqual([
    'mush',
    'mush',
    'runner',
    'runner',
  ])
  for (const e of b.enemies.filter((e) => e.child)) hit(b, e, 9999, 'pure', 'star')
  expect(b.coins - funds).toBe(split.def.loot + relic.def.loot)
  expect(b.stats.defeated).toBe(6)
  const dmg = b.stats.output('star')
  expect(dmg.damage).toBeCloseTo(dmg.effective + dmg.overkill)
})

test('折光鳐在定身期间准时脱离虚相，地面塔始终跳过飞行单位', () => {
  const { b, spawn, step } = scene()
  b.command({ op: 'build', key: 'rune', pad: 4 })
  b.command({ op: 'build', key: 'bow', pad: 5 })
  const ray = spawn('ray', 124)
  ray.s = b.routes[0].project(b.towers[5]!).s
  step()
  expect(ray.ghost).toBe(true)
  hit(b, ray, 100, 'pure', 'star')
  expect(ray.hp).toBe(ray.max)
  freeze(b, ray, 100)
  for (let i = 0; i < 25; i++) step()
  expect(ray.stop).toBeGreaterThan(b.tick)
  expect(ray.ghost).toBe(false)
  expect(select(b, b.towers[5]!)).toBe(ray)
  ray.x = b.towers[4]!.x
  ray.y = b.towers[4]!.y
  expect(select(b, b.towers[4]!)).toBeUndefined()
  const bird = spawn('wing')
  shove(b, bird, 75)
  expect(bird.s).toBe(395)
})

test('冷气、诅咒与瘫痪作用于附近塔，爆燃和巨灵震击伤害友军', () => {
  const { b, spawn, step } = scene()
  b.command({ op: 'build', key: 'red', pad: 4 })
  const t = b.towers[4]!
  const site = b.routes[0].project(t)
  for (const [key, age] of [
    ['frostling', 24],
    ['shade', 54],
    ['mite', 54],
  ] as const) {
    const v = spawn(key, age)
    v.s = site.s
    v.x = site.x
    v.y = site.y
  }
  step()
  expect(t.slow).toBeGreaterThan(0)
  expect(t.curse).toBeGreaterThan(0)
  expect(t.jam).toBeGreaterThan(0)
  const bat = spawn('bat')
  b.hero.x = bat.x
  b.hero.y = bat.y
  hit(b, bat, 9999, 'pure', 'star')
  expect(b.hero.hp).toBeLessThan(b.hero.max)
  const hp = b.hero.hp
  spawn('giant', 44)
  step()
  expect(b.hero.hp).toBeLessThan(hp)
  const shell = spawn('shell')
  freeze(b, shell, 10)
  hit(b, shell, 100, 'magic', 'star')
  expect(shell.max - shell.hp).toBeCloseTo(100 * (1 - shell.def.resist) * 0.72)
})

test.each(['warden', 'oracle', 'foundry', 'regent'])(
  '%s 三个阶段均先预警后施法，抵达棱门时加固科技不能豁免战败',
  (key) => {
    const { b, spawn, step } = scene()
    const boss = spawn(key)
    for (const phase of [1, 2, 3]) {
      boss.hp = boss.max * [1, 0.64, 0.31][phase - 1]
      if (phase === 1) boss.special = b.tick + 1
      step()
      while (!boss.warning && b.tick < 1500) step()
      expect(boss.phase).toBe(phase)
      expect(boss.warning - b.tick).toBe(55)
      const count = b.stats.added
      for (let i = 0; i < 54; i++) step()
      expect(b.stats.added).toBe(count)
      const prev = boss.s
      step()
      expect(boss.warning).toBe(0)
      expect(b.stats.added - count).toBe(phase)
      expect(b.enemies.at(-1)!.def.key).toBe(
        ({ warden: 'wolf', oracle: 'wisp', foundry: 'bat', regent: 'ray' } as Record<string, string>)[
          key
        ],
      )
      if (key === 'foundry') expect(boss.barrier).toBe(52 * phase)
      if (key === 'regent') expect(boss.s - prev).toBeGreaterThanOrEqual(14 * phase)
    }
    const end = scene()
    end.b.command({ op: 'wave' })
    expect(end.b.hp).toBe(26)
    end.spawn(key).s = end.b.routes[0].length - 0.01
    end.b.step()
    expect(end.b.phase).toBe('loss')
    expect(end.b.hp).toBe(0)
  },
)
