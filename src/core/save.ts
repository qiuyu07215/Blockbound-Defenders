import { id, lib, technologyLevels } from '../data/library'
import { heroSkillCost, techCost } from '../data/heroes'
import { initialLoadout } from '../data/towers'
import { clamp } from './math'
import type { Config, Replay } from './state'
import { Playback, type Battle } from './battle'

export interface Options {
  sound: number
  music: number
  hp: boolean
  tips: boolean
  particles: boolean
}
export interface Profile {
  version: 3
  stars: Record<string, number>
  tech: Record<string, number>
  builds: string[][]
  active: number
  hero: string
  gear: string
  training: Record<string, number[]>
  level: string
  hard: boolean
  options: Options
  last?: Replay
  pending?: Replay
}
export function fresh(): Profile {
  return {
    version: 3,
    stars: {},
    tech: {},
    active: 0,
    hero: 'knight',
    gear: 'swift',
    training: {},
    level: 'meadow',
    hard: false,
    builds: [
      initialLoadout.slice(),
      ['bolt', 'frost', 'bow', 'rune', 'forge'],
      ['red', 'bolt', 'frost', 'rune', 'bow'],
    ],
    options: { sound: 3, music: 1, hp: true, tips: true, particles: true },
  }
}
export const scoreKey = (level: string, hard: boolean) => level + (hard ? '@hard' : '')
export function totalStars(p: Profile) {
  return Object.values(p.stars).reduce((a, b) => a + b, 0)
}
export function cleared(p: Profile) {
  let count = 0
  for (const l of lib.levels.all) {
    if (p.stars[l.key] || p.stars[scoreKey(l.key, true)]) count++
    else break
  }
  return count
}
export const levelOpen = (p: Profile, i: number) => i <= cleared(p)
export const unlocked = (p: Profile, key: string) =>
  lib.towers.has(key) && lib.towers.get(key).unlock <= cleared(p)
export function heroRank(p: Profile) {
  return Math.min(13, 1 + Math.floor(totalStars(p) / 4))
}
export const ranks = (p: Profile, key = p.hero) => p.training[key] ?? [0, 0, 0, 0]
export function used(rs: number[]) {
  return rs.reduce((sum, r) => sum + (r * (r + 1)) / 2, 0)
}
export const researchPoints = (p: Profile) => totalStars(p) - used(Object.values(p.tech))
export const trainingPoints = (p: Profile, key = p.hero) =>
  Math.min(24, 1 + Math.floor(totalStars(p) / 2)) - used(ranks(p, key))
export function train(p: Profile, i: number) {
  const value = ranks(p).slice()
  if (
    !Number.isInteger(i) ||
    i < 0 ||
    i >= 4 ||
    value[i] >= 3 ||
    heroSkillCost(value[i]) > trainingPoints(p)
  )
    return false
  if (i === 3 && value.slice(0, 3).reduce((a, b) => a + b, 0) < 3) return false
  value[i]++
  p.training[p.hero] = value
  return true
}
export function research(p: Profile, key: string) {
  const t = lib.tech.get(key),
    rank = p.tech[key] || 0
  if (
    rank >= 3 ||
    (technologyLevels(p.tech)[t.effect] ?? 0) >= 3 ||
    techCost(rank) > researchPoints(p) ||
    (t.requires && !p.tech[t.requires])
  )
    return false
  p.tech[key] = rank + 1
  return true
}
// A replay may use a different training allocation than the current one. Check its
// prerequisites and budget independently without spending the player's points.
function legalSetup(p: Profile, c: Config) {
  if (
    !c ||
    !lib.levels.has(c.level) ||
    !levelOpen(p, lib.levels.get(c.level).index) ||
    !lib.heroes.has(c.hero)
  )
    return false
  if (!Number.isSafeInteger(c.seed) || typeof c.hard !== 'boolean') return false
  if (!lib.gear.has(c.gear) || lib.gear.get(c.gear).unlock > cleared(p)) return false
  if (!Array.isArray(c.loadout) || c.loadout.length !== 5 || c.loadout.some((k) => !unlocked(p, k)))
    return false
  if (new Set(c.loadout.map((k) => lib.towers.get(k).key)).size !== 5) return false
  if (!Number.isInteger(c.rank) || c.rank < 1 || c.rank > heroRank(p)) return false
  const skills = c.training
  if (!Array.isArray(skills) || skills.length !== 4 || skills.some((v) => v !== integer(v, 3)))
    return false
  if (
    used(skills) > Math.min(24, 1 + Math.floor(totalStars(p) / 2)) ||
    (skills[3] > 0 && skills[0] + skills[1] + skills[2] < 3)
  )
    return false
  if (!c.tech || Array.isArray(c.tech) || typeof c.tech !== 'object') return false
  const ranks = Object.values(c.tech)
  if (ranks.some((v) => v !== integer(v, 3)) || used(ranks) > totalStars(p)) return false
  for (const [key, n] of Object.entries(c.tech)) {
    if (!lib.tech.has(key)) return false
    const t = lib.tech.get(key)
    if (key !== t.key || (n && t.requires && !c.tech[t.requires])) return false
  }
  // Multiple packages can provide the same effect. No effect can exceed rank 3.
  const points = (values: number[]) => values.reduce((s, v) => s + v, 0)
  return points(ranks) === points(Object.values(technologyLevels(c.tech)))
}
export function configFor(p: Profile): Config {
  const l = lib.levels.get(p.level)
  const c = {
    level: p.level,
    hard: p.hard,
    hero: p.hero,
    gear: p.gear,
    rank: heroRank(p),
    seed: l.seed + 173 + (p.hard ? 3 : 0),
    training: ranks(p).slice(),
    tech: { ...p.tech },
    loadout: p.builds[p.active].slice(),
  }
  if (!legalSetup(p, c)) throw Error('关卡、编队或成长配置不可用')
  return c
}
export function settle(p: Profile, b: Battle) {
  if (!b.ended) return ''
  const key = scoreKey(b.level.key, b.config.hard)
  const before = p.stars[key] ?? 0
  p.last = b.snapshot()
  p.pending = undefined
  if (!b.stars) return '可在战前调整编队与英雄技能'
  const old = cleared(p),
    gained = Math.max(0, b.stars - before)
  p.stars[key] = Math.max(b.stars, before)
  const unlock = lib.towers.all.find((t) => t.unlock > old && t.unlock <= cleared(p))
  const equipment = lib.gear.all.find((t) => t.unlock > old && t.unlock <= cleared(p))
  return gained
    ? '获得 ' +
        gained +
        ' 星辉' +
        (unlock ? '   新塔 ' + unlock.name : '') +
        (equipment ? '   ' + equipment.name : '')
    : '已保留此难度的最佳星级'
}
const integer = (v: unknown, cap: number) =>
  typeof v === 'number' && Number.isInteger(v) ? clamp(v, 0, cap) : 0
const dict = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' ? (v as Record<string, unknown>) : {}
export function restore(record: Replay, visuals = false) {
  if (
    ![1, 2, 3].includes(record.version) ||
    !Array.isArray(record.events) ||
    !Number.isSafeInteger(record.end) ||
    record.end < 0 ||
    record.end > 60000 ||
    record.events.length > 30000
  )
    throw Error('回放格式不兼容')
  const play = new Playback(record, visuals)
  play.advanceTo(record.end)
  if (
    play.battle.phase !== record.result ||
    play.battle.tick !== record.end ||
    play.cursor !== record.events.length
  )
    throw Error('战斗记录失效')
  return play.battle
}
export function migrate(raw: unknown, notice?: (message: string) => void): Profile {
  const data = dict(raw)
  if (![1, 2, 3].includes(Number(data.version))) throw Error('存档版本无法识别')
  const p = fresh()
  const source = data.stars ?? data.scores
  if (!source || typeof source !== 'object' || Array.isArray(source)) throw Error('缺少战役进度')
  const stars = dict(source)
  const scores = Object.values(stars)
  if (scores.length && !scores.some((n) => Number.isInteger(n))) throw Error('无法读取星辉')
  // Both shortened base IDs and fully-qualified pack IDs may appear in an export.
  // Persist the catalog's own key so progress, training and menu selection agree.
  const value = (values: Record<string, unknown>, key: string) => values[key] ?? values[id(key)]
  for (const l of lib.levels.all) {
    for (const hard of [false, true]) {
      const key = scoreKey(l.key, hard),
        n = integer(value(stars, key), 3)
      if (n && levelOpen(p, l.index)) p.stars[key] = n
    }
  }
  if (typeof data.hero === 'string' && lib.heroes.has(data.hero)) p.hero = lib.heroes.get(data.hero).key
  if (
    typeof data.gear === 'string' &&
    lib.gear.has(data.gear) &&
    lib.gear.get(data.gear).unlock <= cleared(p)
  )
    p.gear = lib.gear.get(data.gear).key
  if (
    typeof data.level === 'string' &&
    lib.levels.has(data.level) &&
    levelOpen(p, lib.levels.get(data.level).index)
  )
    p.level = lib.levels.get(data.level).key
  p.hard = data.hard === true
  const builds = Array.isArray(data.builds) ? data.builds : [data.loadout]
  p.builds = p.builds.map((def, i) => {
    const b = builds[i]
    if (!Array.isArray(b)) return def
    return [
      ...new Set(
        b.filter((k) => typeof k === 'string' && unlocked(p, k)).map((k) => lib.towers.get(k).key),
      ),
    ].slice(0, 5)
  })
  p.active = integer(data.active, 2)
  for (const t of lib.tech.all) {
    const rank = integer(value(dict(data.tech), t.key), 3)
    for (let i = 0; i < rank; i++) research(p, t.key)
  }
  for (const h of lib.heroes.all) {
    const v = value(dict(data.training), h.key)
    if (Array.isArray(v)) {
      const ranks = [0, 1, 2, 3].map((i) => integer(v[i], 3))
      p.training[h.key] = ranks
      if (trainingPoints(p, h.key) < 0 || (ranks[3] > 0 && ranks[0] + ranks[1] + ranks[2] < 3))
        delete p.training[h.key]
    }
  }
  const opt = dict(data.options)
  for (const k of ['music', 'sound'] as const) if (k in opt) p.options[k] = integer(opt[k], 5)
  for (const k of ['hp', 'tips', 'particles'] as const) if (k in opt) p.options[k] = opt[k] !== false
  for (const k of ['last', 'pending'] as const) {
    const r = data[k] as Replay | undefined
    if (!r) continue
    try {
      if (!legalSetup(p, r.config)) throw Error('配置无效')
      const b = restore(r)
      if (b.ended !== (k === 'last')) throw Error('战斗状态无效')
      p[k] = b.snapshot()
      if (r.version === 1) notice?.('旧战斗已按当前规则重新演算')
    } catch {
      notice?.('战斗记录失效，战役进度已保留')
    }
  }
  return p
}
export interface StorageLike {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}
export class SaveBook {
  slot = 0
  data = fresh()
  warning = ''
  private writeProtected = new Set<number>()
  private badPrimary = new Set<number>()
  private original: string | null | undefined
  readonly prefix = 'blockbound.'
  constructor(private storage: StorageLike) {
    try {
      this.slot = integer(Number(storage.getItem(this.prefix + 'active')), 2)
      this.pick(this.slot)
    } catch {
      this.warning = '存储不可用，进度仅在本次打开时有效'
    }
  }
  read(slot: number, loading = false): Profile {
    const name = this.prefix + 'slot.' + slot
    let bad = false
    for (const key of [name, name + '.backup']) {
      const s = this.storage.getItem(key)
      if (!s) continue
      try {
        const raw = JSON.parse(s)
        if (Number(raw?.version) > 3) {
          this.writeProtected.add(slot)
          throw Error('存档来自新版')
        }
        const profile = migrate(raw, (warning) => {
          if (loading) this.warning = warning
        })
        if (bad && loading) {
          this.badPrimary.add(slot)
          this.warning = '主存档损坏，已从备份恢复'
        }
        return profile
      } catch {
        bad = true
      }
    }
    if (bad) {
      this.writeProtected.add(slot)
      throw Error('存档无法读取，原始记录已保留')
    }
    return fresh()
  }
  pick(slot: number) {
    if (!Number.isInteger(slot) || slot < 0 || slot > 2) return false
    try {
      this.warning = ''
      const original = this.storage.getItem(this.prefix + 'slot.' + slot)
      const data = this.read(slot, true)
      if (this.writeProtected.has(slot)) throw Error('槽位已受保护')
      // Opening the active slot is read-only, even when storage has no free space.
      if (slot !== this.slot) this.storage.setItem(this.prefix + 'active', String(slot))
      this.slot = slot
      this.data = data
      this.original = original
      return true
    } catch {
      this.warning = '读档失败，原始记录已保留'
      return false
    }
  }
  previous(): Profile | undefined {
    if (this.writeProtected.has(this.slot) || this.badPrimary.has(this.slot)) return
    try {
      const text = this.storage.getItem(this.prefix + 'slot.' + this.slot + '.backup')
      if (text && text !== this.original) return migrate(JSON.parse(text))
    } catch {
      /* Never offer a corrupt or newer backup for replacement. */
    }
  }
  replace(profile: Profile) {
    const current = this.data
    this.data = profile
    if (this.save(true)) return true
    this.data = current
    return false
  }
  save(requireBackup = false) {
    if (this.writeProtected.has(this.slot)) {
      this.warning = '存档已受保护，请使用其他槽位'
      return false
    }
    const key = this.prefix + 'slot.' + this.slot
    try {
      const next = JSON.stringify(this.data)
      const previous = this.storage.getItem(key)
      // A paused or background tab can wake after another window saved the same slot.
      if (previous !== this.original) {
        this.warning = '其他页面已更新此槽位。请先导出当前进度，再重新载入。'
        return false
      }
      if (previous === next) return true
      if (previous && !this.badPrimary.has(this.slot)) {
        try {
          this.storage.setItem(key + '.backup', previous)
        } catch {
          if (requireBackup) {
            this.warning = '无法备份，未覆盖当前进度。请先导出存档。'
            return false
          }
        }
      }
      this.storage.setItem(key, next)
      if (this.storage.getItem(key) !== next) throw Error()
      this.original = next
      this.badPrimary.delete(this.slot)
      this.warning = ''
      return true
    } catch {
      this.warning = '未能写入本地存档，请导出备份'
      return false
    }
  }
}
