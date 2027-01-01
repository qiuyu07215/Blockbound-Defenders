import { Battle } from '../src/core/battle'
import { restore, train, research, unlocked, configFor, cleared, type Profile } from '../src/core/save'
import { type Config, type Command } from '../src/core/state'
import { distance, xy } from '../src/core/math'
import { lib } from '../src/data/library'
import assert from 'node:assert/strict'

export interface Team {
  name: string
  hero: string
  gear: string
  towers: string[]
  priority: string[]
}
const edge = ['edge', 'stock', 'ward', 'study', 'gate', 'clock', 'march', 'armor', 'salvage']
const ward = ['ward', 'stock', 'edge', 'gate', 'study', 'clock', 'march', 'armor', 'salvage']
export const teams: Team[] = [
  {
    name: '机弩',
    hero: 'smith',
    gear: 'pierce',
    towers: ['bolt', 'red', 'beacon', 'frost', 'forge', 'rune'],
    priority: edge,
  },
  {
    name: '星火',
    hero: 'mage',
    gear: 'swift',
    towers: ['star', 'lava', 'bolt', 'frost', 'beam', 'rune', 'bow', 'forge'],
    priority: ward,
  },
  {
    name: '封锁',
    hero: 'scout',
    gear: 'ember',
    towers: ['echo', 'bolt', 'brew', 'web', 'void', 'rune', 'red', 'bow', 'frost'],
    priority: edge,
  },
  {
    name: '驻防',
    hero: 'knight',
    gear: 'gold',
    towers: ['rune', 'red', 'barracks', 'fungus', 'bow', 'forge', 'frost'],
    priority: ward,
  },
  {
    name: '电弧',
    hero: 'mage',
    gear: 'ember',
    towers: ['bolt', 'red', 'brew', 'star', 'beam', 'rune', 'frost', 'forge'],
    priority: ward,
  },
]
export function prepare(p: Profile, team: Team) {
  p.hero = team.hero
  p.gear = lib.gear.get(team.gear).unlock <= cleared(p) ? team.gear : 'swift'
  p.builds[0] = team.towers.filter((k) => unlocked(p, k)).slice(0, 5)
  for (let j = 0; j < 3; j++) {
    for (const k of team.priority) research(p, k)
    for (const i of [0, 2, 1, 3]) train(p, i)
  }
  return configFor(p)
}

export function placements(b: Battle, only?: string) {
  const deck = b.config.loadout
  // Estimate reachable road for every pad separately, with the weakest lane weighted twice.
  const choices = b.level.pads
    .map((pad, index) => {
      const p = xy(...pad)
      const lanes = b.routes.map((path) => {
        let value = 0
        for (let s = 32; s < path.length - 35; s += 6) {
          const d = distance(p, path.at(s))
          if (d <= 90) value += d < 70 ? 1.28 : 1
        }
        return value
      })
      return { index, p, score: Math.min(...lanes) * 2 + lanes.reduce((a, b) => a + b) / lanes.length }
    })
    .sort((a, b) => b.score - a.score)
  const plan: Command[] = []
  const build = (i: number, j: number) => {
    const key = only ?? deck[j],
      pad = choices[i].index
    plan.push({ op: 'build', pad, key })
  }
  const up = (...ids: number[]) =>
    ids.forEach((i) => plan.push({ op: 'upgrade', pad: choices[i].index }))
  const branch = (i: number, index: number) => plan.push({ op: 'branch', pad: choices[i].index, index })
  build(0, 0)
  build(1, 1)
  up(0, 1)
  build(2, 2)
  const chain = !only && deck[1] === 'red'
  if (chain) {
    up(1, 1)
    branch(1, 0)
    up(0, 0, 2)
  } else up(0, 2, 1, 0)
  build(3, 3)
  if (!chain) up(1)
  up(2)
  build(4, 4)
  up(2, 3, 4)
  branch(0, 0)
  if (!chain) branch(1, 0)
  build(5, 0)
  up(3, 5, 4, 5, 3, 4, 5)
  branch(0, 1)
  branch(0, 0)
  branch(0, 0)
  branch(1, 1)
  branch(1, 0)
  branch(1, 0)
  for (let i = 6; i < choices.length; i++) {
    build(i, (i - 5) % deck.length)
    up(i, i, i)
  }
  // Spend the last waves' income on specialist skills once the route is covered.
  for (let rank = 0; rank < 3; rank++)
    for (let i = 0; i < choices.length; i++)
      for (const slot of [0, 1]) {
        const bought = i < 2 ? (slot === 0 ? 3 : 1) : 0
        if (rank >= bought) branch(i, slot)
      }
  return { plan, center: choices[0].p }
}

function tactics(b: Battle, center: { x: number; y: number }) {
  const active = b.enemies.filter(
    (e) => e.hp > 0 && e.x >= 14 && e.x < 625 && e.y >= 45 && e.y < 315 && !e.ghost,
  )
  if (!active.length) return
  const front = active.reduce((a, e) => (a.remaining < e.remaining ? a : e))
  const group = active
    .map((e) => {
      const crowd = active.filter((f) => distance(e, f) < 42).length
      return { e, value: crowd + (e.def.boss ? 5 : 0) + (e.remaining < 150 ? 2 : 0), crowd }
    })
    .sort((a, b) => b.value - a.value)[0]
  if (b.hero.hp > 0)
    for (const index of [3, 0, 2, 1]) {
      if (b.heroesCd[index] > b.tick) continue
      const skill = b.heroDef.skills[index]
      let at = front.remaining < 135 ? front : group.e
      if (skill.target === 'self' && !active.some((e) => distance(e, b.hero) < skill.radius)) continue
      if (skill.effect === 'oath' && !b.allies.some((a) => a.hp > 0 && a.hp < a.max * 0.65)) continue
      if (skill.effect === 'flash' && front.remaining > 220) continue
      if (index === 3 && group.crowd < 6 && !group.e.def.boss && front.remaining > 175) continue
      if (index === 0 && group.crowd < 3 && !group.e.def.boss && front.remaining > 230) continue
      if (index === 2 && group.crowd < 2 && !group.e.def.boss && front.remaining > 190) continue
      if (skill.effect === 'trap' && at.def.air) continue
      const aim = ['repair', 'surge', 'array', 'oath'].includes(skill.effect) ? center : at
      const { x, y } = aim
      if (b.command({ op: 'cast', index, x: Math.round(x), y: Math.round(y) })) break
    }
  for (const [index, s] of b.sites.entries()) {
    if (s.def.kind === 'bell' && front.remaining < 215 && b.coins >= 32) b.command({ op: 'use', index })
    if (
      s.def.kind === 'bridge' &&
      b.coins >= 26 &&
      active.filter((e) => distance(s, e) < 52).length >= 4
    )
      b.command({ op: 'use', index })
  }
}

export function play(config: Config, skills: boolean | number = true, verify = true, only?: string) {
  const b = new Battle(config, false)
  const { plan, center } = placements(b, only)
  const every = typeof skills === 'number' ? skills : 1
  const opening = b.coins
  const boss = { progress: 0, age: 0, phase: 0, casts: 0 }
  const losses: { wave: number; tick: number; lost: number }[] = []
  const buy = () => {
    while (plan.length && b.command(plan[0])) plan.shift()
  }
  b.command({ op: 'move', ...center })
  buy()
  if (skills)
    for (const [i, s] of b.sites.entries()) {
      if (['fork', 'mine', 'relay'].includes(s.def.kind)) b.command({ op: 'use', index: i })
    }
  assert.ok(b.command({ op: 'wave' }))
  while (!b.ended && b.tick < 50000) {
    if (b.tick % 25 === 0) {
      buy()
      if (skills && b.tick % (every * 25) === 0) tactics(b, center)
    }
    const hp = b.hp
    b.step()
    assert.ok(b.coins >= 0)
    const chief = b.enemies.find((e) => e.def.boss)
    if (chief) {
      boss.progress = Math.max(boss.progress, chief.s / b.routes[chief.path].length)
      boss.age = chief.age
      boss.phase = chief.phase
      boss.casts = chief.calls
    }
    if (hp !== b.hp) losses.push({ wave: b.wave, tick: b.tick, lost: hp - b.hp })
  }
  assert.ok(b.ended, config.level + ' timed out')
  assert.equal(b.stats.all, b.stats.defeated + b.stats.leaks + b.enemies.length)
  assert.equal(
    opening +
      b.stats.byWave.reduce(
        (sum, w) => sum + w.wave + w.early + w.loot + w.terrain + w.refund - w.spent,
        0,
      ),
    b.coins,
  )
  const record = b.snapshot()
  if (verify) {
    const replay = restore(record)
    assert.deepEqual(replay.stats, b.stats)
    assert.equal(replay.hp, b.hp)
    assert.equal(replay.coins, b.coins)
  }
  const result = {
    opening,
    remaining: b.coins,
    boss,
    name: b.level.name,
    hp: b.hp,
    maxHp: b.maxHp,
    stars: b.stars,
    leaks: b.stats.leaks,
    defeated: b.stats.defeated,
    losses,
    control: b.stats.controlled / Math.max(1, b.stats.enemyTicks),
    sources: Object.entries(b.stats.bySource).map(([key, v]) => ({
      key,
      ...v,
      efficiency: v.effective / Math.max(1, v.cost - v.refund),
    })),
    income: b.stats.byWave,
    record,
  }
  return { battle: b, result }
}

/** Choose the first clean defense using only the profile's earned unlocks.
 * The two resets are also available to the player through the menu. */
export function threeStarRun(before: Profile, key: string, hard: boolean) {
  for (const team of teams) {
    const profile = structuredClone(before)
    profile.level = key
    profile.hard = hard
    profile.tech = {}
    profile.training[team.hero] = [0, 0, 0, 0]
    const config = prepare(profile, team)
    const battle = play(config).battle
    if (battle.stars === 3)
      return {
        profile,
        record: battle.snapshot(),
        team: team.name,
        coins: battle.coins,
        kills: battle.stats.defeated,
      }
  }
  throw Error('No three-star strategy for ' + key + ' ' + hard)
}
