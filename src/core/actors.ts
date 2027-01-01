import type { Battle } from './battle'
import type { Enemy, Ally, Field } from './state'
import { distance, type Point, xy, clamp } from './math'
import { snap } from './path'
import { hit, impact, shotDelay, towerPower, wound, freeze, shove, slow } from './combat'
import { lib } from '../data/library'
import { TICKS } from '../data/types'

export function spellStats(b: Battle, index: number) {
  const def = b.heroDef.skills[index]
  const rank = b.config.training[index] || 0
  const power = Math.round(def.power * (1 + 0.18 * rank + 0.035 * (b.config.rank - 1)))
  const cd = Math.round(def.cd * TICKS * (1 - 0.05 * b.tech('study') - 0.04 * rank))
  return { ...def, power, cd, radius: def.radius + rank * 3 }
}
// Four foes take full spell damage. Extra targets share a smaller damage budget.
// Crowd control still covers the whole area.
function areaPower(power: number, count: number) {
  return count <= 4 ? power : power * (0.25 + 3 / count)
}
export function cast(b: Battle, index: number, point: Point) {
  if (
    !Number.isInteger(index) ||
    !b.heroDef.skills[index] ||
    b.heroesCd[index] > b.tick ||
    b.hero.hp <= 0
  )
    return false
  const { effect, cd, power, radius, target } = spellStats(b, index)
  const p = target === 'self' ? xy(b.hero.x, b.hero.y) : xy(point.x, point.y)
  if (effect === 'flash') {
    const q = snap(b.routes, p)
    p.x = clamp(q.x, 8, 632)
    p.y = clamp(q.y, 34, 332)
    b.hero.to = { ...p }
    Object.assign(b.hero, p)
  }
  b.heroesCd[index] = b.tick + cd
  b.effect('hero-' + effect, p, p, 16, radius)
  if (effect === 'oath' || effect === 'repair' || effect === 'citadel') {
    for (const a of b.allies)
      if (a.hp > 0 && distance(p, a) <= radius) {
        if (effect === 'citadel') a.shield = b.tick + 200
        else a.hp = Math.min(a.hp + power, a.max)
        b.effect('heal', a, a, 13, 12)
      }
    if (effect === 'repair') {
      for (const t of b.towers)
        if (t && distance(t, p) <= radius) {
          t.jam = 0
          t.slow = 0
          t.curse = 0
          t.cd = 0
        }
      for (const s of b.sites) if (distance(s, p) <= radius) s.jam = 0
      b.network()
    }
    if (effect !== 'citadel') return true
  }
  if (effect === 'surge') {
    for (const t of b.towers)
      if (t && distance(t, p) <= radius) {
        t.buff = b.tick + 175
        t.surge = power / 100
      }
    return true
  }
  if (effect === 'trap' || effect === 'spark' || effect === 'storm' || effect === 'array') {
    const duration = { trap: 6, spark: 4, storm: 5, array: 12 }[effect]
    b.fields.push({ ...p, kind: effect, power, radius, until: b.tick + duration * TICKS, next: b.tick })
    return true
  }
  const targets = b.enemies.filter(
    (e) => e.hp > 0 && distance(e, p) <= radius && !e.ghost && (effect !== 'bash' || !e.def.air),
  )
  const strike = areaPower(power, targets.length)
  for (const e of targets) {
    switch (effect) {
      case 'bash':
        freeze(b, e, 50)
        break
      case 'whirl':
      case 'bomb':
        shove(b, e, 35)
        break
      case 'ice':
        freeze(b, e, 75)
        break
      case 'mark':
        e.exposed = e.reveal = b.tick + 200
        e.hidden = false
        e.expose = 0.4
        break
      case 'citadel':
        freeze(b, e, 40)
        break
    }
    const dmg = effect === 'falcon' && e.hp < e.max * 0.5 ? strike * 2 : strike
    hit(b, e, dmg, effect === 'falcon' ? 'pure' : b.heroDef.kind, 'hero')
  }
  return true
}
function tickField(b: Battle, f: Field) {
  if (f.next > b.tick) return
  const pulse = f.next
  f.next += f.kind === 'trap' ? 5 : f.kind === 'array' ? 14 : 25
  const targets = b.enemies.filter(
    (e) => e.hp > 0 && distance(e, f) <= f.radius && !e.ghost && (f.kind !== 'trap' || !e.def.air),
  )
  if (f.kind === 'array') {
    const e = targets.sort((a, b) => a.remaining - b.remaining)[0]
    if (e) {
      hit(b, e, f.power, 'physical', 'hero')
      b.effect('red', f, e, 7, 2)
    }
    return
  }
  const power = areaPower(f.power, targets.length)
  for (const e of targets) {
    if (f.kind === 'trap') {
      freeze(b, e, 7)
      if ((f.until - pulse) % TICKS === 0) hit(b, e, power, 'physical', 'hero')
    } else {
      if (f.kind === 'storm') slow(b, e, 0.55, 30)
      hit(b, e, power, 'magic', 'hero')
      b.effect(f.kind === 'storm' ? 'spark' : 'lava', f, e, 9, 13)
    }
  }
}
export function fields(b: Battle) {
  b.fields = b.fields.filter((f) => f.until > b.tick)
  for (const f of b.fields) tickField(b, f)
}
function walk(a: Ally) {
  const d = distance(a, a.to)
  const step = a.speed / TICKS
  a.walk = d > step
  if (!a.walk) {
    Object.assign(a, a.to)
    return
  }
  a.flip = a.to.x > a.x
  a.x += ((a.to.x - a.x) * step) / d
  a.y += ((a.to.y - a.y) * step) / d
}
export function updateAllies(b: Battle) {
  for (const e of b.enemies) e.uidBlock = 0
  for (const a of b.allies) {
    a.block.length = 0
    const t = b.towers[a.pad]
    if (a.hp <= 0) {
      if (a.revive > b.tick) continue
      a.hp = a.max
      a.shield = b.tick + 28
      const p = t || a.to
      a.x = p.x
      a.y = p.y
      b.effect('revive', a, a, 14, 11)
    }
    walk(a)
    if (t && t.jam > b.tick) continue
    if (a.cd > 0) a.cd--
    if (a.walk) {
      a.cd = Math.max(0, a.cd)
      continue
    }
    let target: Enemy | undefined
    const candidates = b.enemies
      .filter((e) => e.hp > 0 && !e.ghost && distance(a, e) <= a.range && (!a.cap || !e.def.air))
      .sort((v, w) => v.remaining - w.remaining)
    for (const e of candidates) {
      if (e.hidden) {
        e.reveal = b.tick + 40
        e.hidden = false
      }
      if (a.block.length < a.cap && !e.uidBlock && e.lift <= b.tick && distance(e, a) <= 18) {
        e.uidBlock = a.uid
        a.block.push(e.uid)
        if (a.block.length === 1) target = e
      }
      if (!target) target = e
    }
    if (!target) {
      a.cd = Math.max(0, a.cd)
      if (b.tick - a.last > 65) a.hp = Math.min(a.max, a.hp + a.max * 0.0018)
      continue
    }
    if (a.cd > 0) continue
    a.last = b.tick
    a.cd = (t ? shotDelay(b, t) : a.delay) + Math.min(0, a.cd)
    a.flip = target.x > a.x
    if (t) {
      t.last = b.tick
      impact(b, t, target, target, towerPower(b, t), t.def.kind, ++t.shots)
    } else hit(b, target, a.power, b.heroDef.kind, 'hero')
    if (t) {
      if (!t.stats.splash)
        b.effect(
          t.def.style,
          target,
          { x: target.x, y: target.y - 10 },
          8,
          t.def.style === 'web' ? 10 : 15,
        )
    } else
      b.effect(
        a.cap ? 'slash' : a.key === 'mage' ? 'beam' : a.key === 'smith' ? 'red' : 'arrow',
        { x: a.x, y: a.y - 15 },
        target,
        6,
        10,
      )
  }
}
function boss(b: Battle, e: Enemy) {
  const stage = e.hp > e.max * 0.66 ? 1 : e.hp > e.max * 0.33 ? 2 : 3
  if (stage > e.phase) {
    e.phase = stage
    e.special = Math.min(e.special, b.tick + 8)
    b.effect('phase', e, e, 28, 34, '阶段 ' + stage)
  }
  if (e.warning === 0 && e.special <= b.tick) e.warning = b.tick + 55
  if (e.warning === 0 || b.tick < e.warning) return
  e.warning = 0
  e.calls++
  e.last = b.tick
  e.special = b.tick + 235 - stage * 28
  const trait = e.def.trait
  b.effect('nova', e, e, 18, 78)
  for (const a of b.allies) if (distance(a, e) < 78) wound(b, a, (trait === 'chief' ? 85 : 54) * stage)
  if (trait === 'deep' || trait === 'rift') {
    for (const t of b.towers)
      if (t && distance(e, t) < 78) t.jam = Math.max(t.jam, b.tick + 30 + stage * 9)
    b.network()
  }
  if (trait === 'ash') e.barrier = Math.max(e.barrier, stage * 52)
  if (trait === 'rift') {
    e.s += 14 * stage
    e.uidBlock = 0
  }
  const add = trait === 'chief' ? 'wolf' : trait === 'deep' ? 'wisp' : trait === 'ash' ? 'bat' : 'ray'
  for (let i = 0; i < stage; i++)
    b.spawn(lib.enemies.get(add), e.path, Math.max(0, e.s - 12 * i - 4), true)
}
function special(b: Battle, e: Enemy) {
  const k = e.def.trait,
    age = e.age,
    t = b.tick
  if (e.def.boss) {
    boss(b, e)
    return
  }
  e.hidden = k === 'hide' && age % 160 >= 62 && e.reveal <= t && !e.uidBlock
  if (k === 'sprout' && t - e.hitAt > 55) e.hp = Math.min(e.max, e.hp + (e.max * 0.015) / TICKS)
  if (k === 'medic' && age % 100 === 0) {
    for (const v of b.enemies)
      if (v !== e && v.hp > 0 && v.hp < v.max && distance(e, v) <= 64) {
        v.hp = Math.min(v.max, v.hp + e.max * 0.19)
        b.effect('heal', v, v, 14, 11)
      }
  }
  if (k === 'call' && age % 170 === 0 && e.calls < 2) {
    b.spawn(lib.enemies.get('runner'), e.path, Math.max(0, e.s - 10), true)
    e.calls++
    b.effect('revive', e)
  }
  if (k === 'blink' && age % 175 === 0) {
    e.s += 49
    e.uidBlock = 0
    b.effect('blink', e, b.routes[e.path].at(e.s), 12, 10)
  }
  if (k === 'dispel' && age % 135 === 0) {
    for (const v of b.enemies)
      if (v.hp > 0 && distance(v, e) < 70) {
        v.exposed = v.stop = v.lift = v.weak = v.slowEnd = v.chill = 0
        v.toxin = v.fire = undefined
      }
    b.effect('dispel', e, e, 12, 70)
  }
  if (k === 'aura') for (const v of b.enemies) if (v !== e && distance(e, v) <= 62) v.buff = true
  if (k === 'chill' && age % 25 === 0)
    for (const tower of b.towers) if (tower && distance(tower, e) <= 72) tower.slow = t + 36
  if ((k === 'sabotage' || k === 'curse') && age % 145 === 55) {
    const near = b.towers
      .filter((tower) => tower && distance(tower, e) < 87)
      .sort((a, c) => distance(a!, e) - distance(c!, e))[0]
    if (near) {
      if (k === 'curse') near.curse = t + 90
      else near.jam = Math.max(near.jam, t + 43)
      b.effect('curse', e, near, 12)
    }
    if (k === 'sabotage') {
      for (const site of b.sites) if (distance(site, e) < 78) site.jam = t + 125
      b.network()
    }
  }
}
function progress(b: Battle, e: Enemy) {
  const d = e.def
  const k = d.trait
  const t = b.tick
  const block = e.uidBlock && b.allies.find((a) => a.uid === e.uidBlock && a.hp > 0)
  if (block) {
    const source = b.towers[block.pad]?.def.key ?? 'hero'
    b.stats.output(source).blocked++
    if (--e.cd <= 0) {
      e.cd = k === 'rage' ? 20 : 26
      e.last = t
      const power =
        d.hit *
        (e.weak > t ? 0.65 : 1) *
        (k === 'rage' ? 2 - e.hp / e.max : k === 'plate' && e.calls++ === 0 ? 1.7 : 1) *
        (d.boss ? 1 + e.phase * 0.18 : 1)
      wound(b, block, power)
      if (k === 'leech') e.hp = Math.min(e.max, e.hp + power * 0.7)
      b.effect('claw', e, block, 6)
    }
    if (k === 'haste') e.calls = 0
    return
  }
  if (k === 'siege' && e.age % 45 === 0) {
    for (const a of b.allies) if (distance(a, e) < 39) wound(b, a, d.hit * 0.6)
  }
  const accel =
    k === 'dash' && e.age % 144 < 50
      ? 1.55
      : k === 'sprint' && e.hp < e.max / 2
        ? 1.75
        : k === 'haste'
          ? 1 + Math.min(0.85, e.calls++ / 440)
          : 1
  const speed =
    d.speed *
    accel *
    (e.buff ? 1.27 : 1) *
    (e.slowEnd > t ? 1 - e.slow : 1) *
    (b.config.hard ? 1.07 : 1) *
    (d.boss ? 1 + (e.phase - 1) * 0.1 : 1)
  e.s += speed / TICKS
}
export function updateEnemies(b: Battle) {
  const tick = b.tick
  for (const e of b.enemies) e.buff = false
  const list = b.enemies.slice()
  for (const e of list) {
    if (e.hp <= 0) continue
    e.age++
    // A root can stop movement, but must never prolong a phase until the root expires.
    if (e.def.trait === 'phase') e.ghost = e.age % 150 >= 125
    for (const dot of [e.fire, e.toxin])
      if (dot && dot.until > tick) hit(b, e, dot.per, 'magic', dot.source)
    if (e.hp <= 0) continue
    b.stats.enemyTicks++
    if (e.stop > tick || e.slowEnd > tick || e.uidBlock) b.stats.controlled++
    if (e.stop <= tick || e.def.boss) special(b, e)
  }
  for (const e of list) {
    if (e.hp <= 0) continue
    if (e.stop <= tick) progress(b, e)
    const path = b.routes[e.path]
    e.remaining = path.length - e.s
    Object.assign(e, path.at(e.s))
    if (e.remaining <= 0) {
      const loss = e.def.boss ? Math.max(0, b.hp) : e.def.loss
      const front = b.stats.front(e, tick)
      front.leaks++
      front.lost += Math.min(loss, Math.max(0, b.hp))
      front.breach ??= tick
      b.hp -= loss
      b.stats.leaks++
      b.effect('leak', e, e, 20, 14, '-' + loss)
      e.hp = 0
    }
  }
}
