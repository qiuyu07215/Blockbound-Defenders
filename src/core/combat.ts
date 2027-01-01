import type { Battle } from './battle'
import type { Enemy, Tower, Ally, Projectile } from './state'
import { distance, type Point } from './math'
import { isGuard } from '../data/towers'
import type { Kind } from '../data/types'
import { lib } from '../data/library'

export function freeze(b: Battle, e: Enemy, duration: number, lift = false) {
  const until = b.tick + Math.round(duration * (b.charm === 'cold' ? 1.2 : 1) * (1 - e.def.cc))
  e.stop = Math.max(e.stop, until)
  if (lift) e.lift = Math.max(e.lift, until)
}
export function slow(b: Battle, e: Enemy, percent: number, ticks: number) {
  const level = Math.min(0.8, percent) * (1 - e.def.cc * 0.7)
  if (e.slowEnd <= b.tick || e.slow <= level) {
    e.slow = level
    e.slowEnd = b.tick + ticks
  }
}
export function shove(b: Battle, e: Enemy, n: number) {
  if (e.def.boss || e.def.air) return
  e.s = Math.max(0, e.s - n * (1 - e.def.cc))
  const path = b.routes[e.path]
  Object.assign(e, path.at(e.s))
  e.remaining = path.length - e.s
}
export function wound(b: Battle, a: Ally, power: number) {
  if (a.hp <= 0) return
  a.hp = Math.max(0, a.hp - power * (1 - a.armor) * (a.shield > b.tick ? 0.2 : 1))
  if (a.hp <= 0) {
    const hero = a.pad < 0
    a.revive = b.tick + (hero ? (b.charm === 'heart' ? 10 : 14) : 7) * 25
    a.block = []
    b.effect('fallen', a, a, 18, 14)
  }
}
function death(b: Battle, e: Enemy, src: string) {
  if (e.def.trait === 'revive' && !e.calls) {
    e.hp = Math.ceil(e.max * 0.4)
    e.calls = 1
    e.fire = undefined
    e.toxin = undefined
    b.effect('revive', e, e, 16, 14)
    return
  }
  b.stats.output(src).kills++
  b.stats.defeated++
  b.stats.front(e, b.tick).kills++
  const loot = e.child
    ? 0
    : e.def.loot + (b.charm === 'gold' ? 1 : 0) + (e.marked > b.tick ? e.bounty : 0)
  b.grant(loot, 'loot')
  b.effect('fall', e, e, 12, 12, loot ? '+' + loot : undefined)
  if (e.def.trait === 'split' && !e.child) {
    for (const n of [2, 15]) b.spawn(lib.enemies.get('mush'), e.path, Math.max(0, e.s - n), true)
  }
  if (e.def.trait === 'nova') {
    for (const a of b.allies) if (distance(a, e) < 55) wound(b, a, 75)
    b.effect('lava', e, e, 12, 55)
  }
}
export function hit(b: Battle, e: Enemy, power: number, kind: Kind, src: string, pierce = 0) {
  if (e.hp <= 0 || e.ghost || power <= 0) return
  const armor =
    kind === 'physical' ? Math.max(0, e.def.armor - pierce) : kind === 'magic' ? e.def.resist : 0
  const amt =
    power *
    (1 - armor) *
    (e.exposed > b.tick ? 1 + e.expose : 1) *
    (e.def.trait === 'shell' && e.stop > b.tick ? 0.72 : 1)
  const damage = Math.min(e.hp + e.barrier, amt)
  const output = b.stats.output(src)
  output.hits++
  output.damage += amt
  output.effective += damage
  output.overkill += amt - damage
  const absorbed = Math.min(e.barrier, amt)
  e.barrier -= absorbed
  e.hp = Math.max(0, e.hp - (amt - absorbed))
  if (amt >= 1) e.hitAt = b.tick
  if (e.hp <= 0) death(b, e, src)
}
export function towerPower(b: Battle, t: Tower) {
  return (
    t.stats.power *
    (1 + t.aura + 0.05 * b.tech(t.def.kind === 'physical' ? 'edge' : 'ward')) *
    (t.curse > b.tick ? 0.65 : 1) *
    (t.network >= 3 ? 1.1 : 1)
  )
}
export function rate(b: Battle, t: Tower) {
  return (
    Math.min(
      2.4,
      1 +
        (b.charm === 'swift' ? 0.07 : 0) +
        (t.network ? t.network * 0.08 + 0.04 * b.tech('clock') : 0) +
        (t.buff > b.tick ? t.surge : 0) +
        (t.def.style === 'red' ? Math.min(0.34, t.powerUp * 0.055) : 0),
    ) * (t.slow > b.tick ? 0.61 : 1)
  )
}
export function empower(b: Battle, e: Enemy, t: Tower, damage: number, kind: Kind, shot: number) {
  if (e.hp <= 0 || e.ghost) return
  const style = t.def.style,
    f = t.stats.bonus
  const src = t.def.key
  if (f('crit') && b.rng() < f('crit')) damage *= 2
  if (f('shatter') && (e.stop > b.tick || e.slowEnd > b.tick)) damage *= 1 + f('shatter')
  if (style === 'star' && shot % 4 === 0) {
    kind = 'pure'
    damage *= 1 + f('charge')
  }
  const duration = f('root') * 25
  if (style === 'void' && shot % 3 === 0) freeze(b, e, 25 + duration, true)
  else if (duration) freeze(b, e, duration)
  if (style === 'frost') {
    if (e.slowEnd <= b.tick) e.chill = 0
    slow(b, e, 0.31 + f('chill'), 54)
    if (++e.chill >= 3) {
      freeze(b, e, 25)
      e.chill = 0
    }
  }
  if (style === 'echo') {
    freeze(b, e, 10)
    e.reveal = b.tick + 70
    e.hidden = false
  }
  if (style === 'brew') {
    slow(b, e, 0.27, 70)
    e.weak = b.tick + 85
  }
  if (style === 'web') {
    slow(b, e, 0.28, 34)
    if (shot % 3 === 0) freeze(b, e, 20)
  }
  if (f('push')) shove(b, e, f('push'))
  if (f('drain'))
    for (const a of b.allies)
      if (a.hp > 0 && distance(a, t) <= t.stats.range) a.hp = Math.min(a.max, a.hp + f('drain'))
  const expose = (style === 'beacon' ? 0.12 : 0) + f('expose')
  if (expose > 0 && (e.exposed <= b.tick || e.expose <= expose)) {
    e.expose = expose
    e.exposed = b.tick + 75
  }
  if (f('bounty')) {
    e.bounty = f('bounty')
    e.marked = b.tick + 125
  }
  const fire = (style === 'lava' ? 0.55 : 0) + f('ignite') + (b.charm === 'ember' ? 0.12 : 0)
  const poison = (style === 'brew' ? 2.4 : 0) + f('poison')
  if (fire && (e.fire === undefined || e.fire.until <= b.tick || e.fire.per <= (damage * fire) / 50))
    e.fire = { until: b.tick + 50, per: (damage * fire) / 50, source: src }
  if (
    poison &&
    (e.toxin === undefined || e.toxin.until <= b.tick || e.toxin.per <= (damage * poison) / 100)
  )
    e.toxin = { until: b.tick + 100, per: (damage * poison) / 100, source: src }
  hit(b, e, damage, kind, src, f('armor') + (b.charm === 'pierce' ? 0.12 : 0))
  if (f('execute') && !e.def.boss && e.hp > 0 && e.hp / e.max <= f('execute'))
    hit(b, e, e.hp + e.barrier, 'pure', src)
}
function valid(e: Enemy, t: Tower, b: Battle, aoe = false) {
  return (
    e.hp > 0 &&
    !e.ghost &&
    (aoe || !e.hidden || e.reveal > b.tick || t.def.style === 'echo') &&
    (!e.def.air || t.def.roles.includes('对空'))
  )
}
function score(t: Tower, e: Enemy) {
  switch (t.target) {
    case 1:
      return -e.hp - e.barrier
    case 2:
      return distance(t, e)
    case 3:
      return e.hp
    case 4:
      return e.remaining - (e.def.air ? 3000 : 0)
    default:
      return e.remaining
  }
}
export function select(b: Battle, t: Tower) {
  let choice: Enemy | undefined,
    best = Infinity
  for (const e of b.enemies) {
    if (!valid(e, t, b) || distance(e, t) > t.stats.range) continue
    if (t.def.style === 'beam' && e.uid === t.aim && t.last > b.tick - 20) return e
    const s = score(t, e)
    if (s < best) {
      choice = e
      best = s
    }
  }
  return choice
}
export function impact(
  b: Battle,
  t: Tower,
  p: Point,
  e: Enemy | undefined,
  power: number,
  kind: Kind,
  shot: number,
) {
  const style = t.def.style
  if (t.stats.splash) {
    b.effect(style, p, p, 11, t.stats.splash)
    for (const v of b.enemies.slice())
      if (valid(v, t, b, true) && distance(v, p) <= t.stats.splash) empower(b, v, t, power, kind, shot)
  } else if (style === 'bolt') {
    const len = distance(t, p) || 1,
      ux = (p.x - t.x) / len,
      uy = (p.y - t.y) / len
    const victims = b.enemies
      .filter(
        (v) =>
          valid(v, t, b, true) &&
          Math.abs((v.x - t.x) * uy - (v.y - t.y) * ux) <= 12 &&
          (v.x - t.x) * ux + (v.y - t.y) * uy > 0 &&
          distance(v, t) <= Math.max(len, t.stats.range) + 32,
      )
      .sort((a, c) => distance(a, t) - distance(c, t))
    for (const v of victims.slice(0, 3 + t.stats.bonus('multi'))) empower(b, v, t, power, kind, shot)
    b.effect('bolt', t, { x: t.x + ux * (t.stats.range + 32), y: t.y + uy * (t.stats.range + 32) }, 6, 1)
  } else if (e && e.hp > 0) {
    empower(b, e, t, power, kind, shot)
    if (style === 'red') {
      const count = t.stats.bonus('chain') + (t.network >= 2 ? 1 : 0)
      let prev = e
      const used = new Set([e.uid])
      for (let i = 0; i < count; i++) {
        const other = b.enemies.find(
          (v) => !used.has(v.uid) && valid(v, t, b, true) && distance(v, prev) < 50,
        )
        if (!other) break
        used.add(other.uid)
        b.effect('spark', prev, other, 6)
        empower(b, other, t, power * 0.58, kind, shot)
        prev = other
      }
    }
  }
}
// Keep the fraction of a tick between consecutive shots. Idle time is never banked.
export function shotDelay(b: Battle, t: Tower) {
  return Math.max(2, t.stats.delay / rate(b, t))
}
function fire(b: Battle, t: Tower, e: Enemy) {
  const style = t.def.style
  if (t.last < b.tick - t.stats.delay - 16 || (t.aim !== e.uid && style === 'beam')) t.powerUp = 0
  t.cd = shotDelay(b, t) + Math.min(0, t.cd)
  t.last = b.tick
  t.aim = e.uid
  t.shots++
  const power = towerPower(b, t)
  const origin = { x: t.x, y: t.y - 31 }
  if (style === 'echo' || style === 'fungus') {
    const targets = b.enemies.filter((v) => valid(v, t, b, true) && distance(t, v) <= t.stats.range)
    const mult = 1 + Math.min(5, targets.length - 1) * t.stats.bonus('resonance')
    for (const v of targets) empower(b, v, t, power * mult, t.def.kind, t.shots)
    b.effect(style, t, t, 15, t.stats.range)
  } else if (style === 'beam') {
    const ramp = Math.min(2.4 + t.stats.bonus('ramp'), 1 + t.powerUp * 0.18)
    empower(b, e, t, power * ramp, 'magic', t.shots)
    b.effect('beam', origin, e, 8, 2)
    t.powerUp++
  } else if (style === 'rune' || style === 'star') {
    impact(b, t, e, e, power, t.def.kind, t.shots)
    b.effect(style + '-cast', origin, e, 9, 10)
  } else {
    if (style === 'red') t.powerUp++
    const fixed = style === 'lava' || style === 'brew'
    const speed = fixed ? 7 : style === 'bolt' ? 14 : style === 'void' ? 9 : 12
    const aim =
      fixed && e.stop <= b.tick && !e.uidBlock
        ? b.routes[e.path].at(e.s + (e.def.speed * distance(origin, e)) / (speed * 25))
        : e
    b.shots.push({
      ...origin,
      tx: aim.x,
      ty: aim.y,
      source: t,
      speed,
      power,
      kind: t.def.kind,
      born: b.tick,
      shot: t.shots,
      target: e.uid,
      fixed,
    })
  }
}
function fly(b: Battle, p: Projectile) {
  const target = b.enemies.find((v) => v.uid === p.target && v.hp > 0)
  if (!p.fixed && target) {
    p.tx = target.x
    p.ty = target.y
  }
  const dx = p.tx - p.x,
    dy = p.ty - p.y,
    d = Math.hypot(dx, dy)
  if (d <= p.speed || b.tick - p.born >= 75) {
    impact(b, p.source, { x: p.tx, y: p.ty }, target, p.power, p.kind, p.shot)
    return false
  }
  p.x += (dx / d) * p.speed
  p.y += (dy / d) * p.speed
  return true
}
export function updateAttacks(b: Battle) {
  for (const t of b.towers) {
    if (!t || isGuard(t.def) || t.jam > b.tick) continue
    if (t.cd > 0 && --t.cd > 0) continue
    const e = select(b, t)
    if (e) fire(b, t, e)
    else t.cd = 0
  }
  b.shots = b.shots.filter((p) => fly(b, p))
}
