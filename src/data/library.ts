import type {
  Pack,
  Named,
  HeroDef,
  Level,
  TowerDef,
  EnemyDef,
  Technology,
  Equipment,
  Wave,
  Spell,
  Branch,
} from './types'
import { chapterNames } from './types'
import { towers } from './towers'
import { heroes, gear, tech } from './heroes'
import { enemies } from './enemies'
import { levels } from './levels'
import { expansions } from './expansions'
import { Route } from '../core/path'

export function id(key: string) {
  return key.includes(':') ? key : 'bb:' + key
}
export class Catalog<T extends Named> {
  private entries = new Map<string, T>()
  get all() {
    return Array.from(this.entries.values())
  }
  get(key: string): T {
    const def = this.entries.get(id(key))
    if (!def) throw Error('找不到内容 ' + key)
    return def
  }
  has(key: string) {
    return typeof key === 'string' && this.entries.has(id(key))
  }
  put(def: T) {
    if (this.has(def.key)) throw Error('重复标识 ' + def.key)
    this.entries.set(id(def.key), def)
  }
}
const identifier = /^[a-z][a-z0-9-]*$/
const positive = (n: number) => Number.isFinite(n) && n > 0
const integer = (n: number, min = 0) => Number.isSafeInteger(n) && n >= min
const resistance = (n: number) => Number.isFinite(n) && n >= 0 && n <= 1
function validateMap(map: Level) {
  if (map.lootPercent !== undefined && (!integer(map.lootPercent, 1) || map.lootPercent > 100))
    throw Error('击败奖励比例无效 ' + map.key)
  if (
    !map.waves.length ||
    !map.routes.length ||
    !map.pads.length ||
    !integer(map.coins) ||
    !integer(map.biome ?? 0) ||
    (map.biome ?? 0) > 3
  )
    throw Error('关卡基础数据无效 ' + map.key)
  for (const path of [...map.routes, map.river]) new Route(path)
  for (const site of map.sites) {
    if (site.kind !== 'fork') continue
    const route = map.routes[site.route ?? 0]
    if (
      !site.via ||
      !route ||
      new Route(site.via).length <= new Route(route).length ||
      route[0].toString() !== site.via[0].toString() ||
      route.at(-1)!.toString() !== site.via.at(-1)!.toString()
    )
      throw Error('无效支路 ' + map.key)
  }
  for (const w of map.waves) {
    if (!w.groups.length || !integer(w.bonus)) throw Error('波次数据无效 ' + w.key)
    for (const g of w.groups) {
      if (
        !integer(g.route, -1) ||
        g.route >= map.routes.length ||
        !integer(g.count, 1) ||
        !integer(g.gap, 1) ||
        !integer(g.at)
      )
        throw Error('出兵参数无效 ' + w.key)
    }
  }
}
export class Library {
  readonly packs: { title: string; namespace: string; version: string }[] = []
  readonly chapters: string[] = []
  readonly towers = new Catalog<TowerDef>()
  readonly skills = new Catalog<Branch>()
  readonly enemies = new Catalog<EnemyDef>()
  readonly heroes = new Catalog<HeroDef>()
  readonly spells = new Catalog<Spell>()
  readonly tech = new Catalog<Technology>()
  readonly gear = new Catalog<Equipment>()
  readonly levels = new Catalog<Level>()
  readonly waves = new Catalog<Wave>()

  register(input: Pack) {
    const pack = structuredClone(input)
    const { namespace, title, version } = pack
    if (
      !identifier.test(namespace) ||
      !title.trim() ||
      !version.trim() ||
      this.packs.some((p) => p.namespace === namespace)
    )
      throw Error('内容包标识不可用')
    const base = namespace === 'bb'
    const bind = (key: string) => (base ? key : namespace + ':' + key)
    const seen = new Set<string>()
    const add: (() => void)[] = []
    // Every entry belongs to a private copy. Staging changes nested keys in that
    // same graph, so a hero's spell and its catalog entry remain identical.
    function stage<T extends Named>(kind: string, entries: T[], bag: Catalog<T>) {
      for (const entry of entries) {
        const key = bind(entry.key),
          full = kind + '/' + key
        if (!identifier.test(entry.key) || seen.has(full) || bag.has(key) || !entry.name.trim())
          throw Error('重复或无效标识 ' + full)
        seen.add(full)
        entry.key = key
        add.push(() => bag.put(entry))
      }
    }
    function ref(kind: string, raw: string, existing: Catalog<Named>) {
      const key = raw.includes(':')
        ? raw.replace(/^bb:/, '')
        : seen.has(kind + '/' + bind(raw))
          ? bind(raw)
          : raw
      if (!existing.has(key) && !seen.has(kind + '/' + key))
        throw Error('引用未知内容 ' + kind + '/' + raw)
      return key
    }
    stage('tower', pack.towers ?? [], this.towers)
    stage('branch', pack.towers?.flatMap((t) => t.skills) ?? [], this.skills)
    stage('enemy', pack.enemies ?? [], this.enemies)
    stage('hero', pack.heroes ?? [], this.heroes)
    stage('spell', pack.heroes?.flatMap((t) => t.skills) ?? [], this.spells)
    stage('tech', pack.tech ?? [], this.tech)
    stage('gear', pack.gear ?? [], this.gear)
    stage('level', pack.levels ?? [], this.levels)
    stage('wave', pack.levels?.flatMap((t) => t.waves) ?? [], this.waves)
    for (const t of pack.towers ?? []) {
      if (
        t.cost.length !== 4 ||
        t.cost.some((v) => !integer(v, 1)) ||
        !positive(t.power) ||
        !positive(t.range) ||
        !integer(t.delay, 1) ||
        t.skills.length !== 2 ||
        t.skills.some((s) => !positive(s.value) || !integer(s.cost, 1)) ||
        !integer(t.unlock)
      )
        throw Error('塔的数值无效 ' + t.key)
    }
    for (const e of pack.enemies ?? []) {
      if (
        !positive(e.hp) ||
        !positive(e.speed) ||
        ![e.armor, e.resist, e.cc].every(resistance) ||
        !integer(e.loot) ||
        !integer(e.loss, 1)
      )
        throw Error('敌人属性无效 ' + e.key)
    }
    for (const h of pack.heroes ?? []) {
      if (
        !positive(h.hp) ||
        !positive(h.speed) ||
        !resistance(h.armor) ||
        h.skills.length !== 4 ||
        h.skills.some((s) => !positive(s.cd) || !positive(s.radius))
      )
        throw Error('英雄属性无效 ' + h.key)
    }
    const prior = new Set<string>()
    for (const t of pack.tech ?? []) {
      if (t.requires) {
        t.requires = ref('tech', t.requires, this.tech)
        if (!prior.has(t.requires) && !this.tech.has(t.requires))
          throw Error('前置科技应先注册 ' + t.key)
      }
      if (!tech.some((v) => v.effect === t.effect)) throw Error('未知科技效果 ' + t.key)
      prior.add(t.key)
    }
    for (const item of pack.gear ?? [])
      if (!integer(item.unlock) || !gear.some((g) => g.effect === item.effect))
        throw Error('附魔无效 ' + item.key)
    const list = pack.levels ?? []
    const names = base
      ? chapterNames
      : Array.from(
          { length: Math.ceil(list.length / 6) },
          (_, i) => title + (list.length > 6 ? ' ' + (i + 1) : ''),
        )
    const offset = this.levels.all.length
    for (const [i, map] of list.entries()) {
      if (!base) {
        map.index = offset + i
        map.chapter = this.chapters.length + Math.floor(i / 6)
      }
      validateMap(map)
      for (const w of map.waves)
        for (const group of w.groups) group.enemy = ref('enemy', group.enemy, this.enemies)
    }
    for (const commit of add) commit()
    this.chapters.push(...names)
    this.packs.push({ namespace, title, version })
  }
}
export const basePack: Pack = {
  namespace: 'bb',
  title: '棱门战役',
  version: '1.0.0',
  towers,
  heroes,
  enemies,
  levels,
  tech,
  gear,
}
export const lib = new Library()
lib.register(basePack)
for (const pack of expansions) lib.register(pack)

export function technologyLevels(ranks: Record<string, number>) {
  const effects: Record<string, number> = {}
  for (const [key, value] of Object.entries(ranks)) {
    if (!lib.tech.has(key) || !Number.isInteger(value)) continue
    const kind = lib.tech.get(key).effect
    effects[kind] = Math.min(3, (effects[kind] ?? 0) + Math.max(0, value))
  }
  return effects
}
