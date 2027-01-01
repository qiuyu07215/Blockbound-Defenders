import type { Pair } from '../core/math'
export type Kind = 'physical' | 'magic' | 'pure'
export type Role = '对空' | '控制' | '阻挡' | '群攻' | '联动' | '单体'
export type Mechanism =
  | 'bow'
  | 'bolt'
  | 'forge'
  | 'rune'
  | 'lava'
  | 'void'
  | 'beam'
  | 'red'
  | 'brew'
  | 'frost'
  | 'web'
  | 'fungus'
  | 'barracks'
  | 'echo'
  | 'beacon'
  | 'star'
export type Upgrade =
  | 'power'
  | 'speed'
  | 'range'
  | 'splash'
  | 'armor'
  | 'crit'
  | 'ignite'
  | 'chain'
  | 'root'
  | 'poison'
  | 'chill'
  | 'execute'
  | 'ramp'
  | 'guard'
  | 'vigor'
  | 'aura'
  | 'charge'
  | 'expose'
  | 'shatter'
  | 'bounty'
  | 'push'
  | 'multi'
  | 'drain'
  | 'resonance'
export interface Named {
  key: string
  name: string
}
export interface Branch extends Named {
  effect: Upgrade
  value: number
  cost: number
  desc: string
  icon: string
}
export interface TowerDef extends Named {
  style: Mechanism
  desc: string
  roles: Role[]
  kind: Kind
  cost: number[]
  power: number
  range: number
  delay: number
  splash: number
  unlock: number
  icon: string
  skills: [Branch, Branch]
}
export type Trait =
  | 'sprout'
  | 'dash'
  | 'plate'
  | 'flight'
  | 'medic'
  | 'sprint'
  | 'aura'
  | 'shell'
  | 'split'
  | 'hide'
  | 'blink'
  | 'call'
  | 'sabotage'
  | 'rage'
  | 'shield'
  | 'nova'
  | 'leech'
  | 'chill'
  | 'phase'
  | 'revive'
  | 'dispel'
  | 'haste'
  | 'curse'
  | 'siege'
  | 'chief'
  | 'deep'
  | 'ash'
  | 'rift'
export interface EnemyDef extends Named {
  look: string
  hp: number
  speed: number
  armor: number
  resist: number
  cc: number
  hit: number
  loot: number
  loss: number
  trait: Trait
  desc: string
  air: boolean
  boss: boolean
}
export type SpellType =
  | 'bash'
  | 'oath'
  | 'whirl'
  | 'citadel'
  | 'volley'
  | 'trap'
  | 'mark'
  | 'falcon'
  | 'ice'
  | 'flash'
  | 'spark'
  | 'storm'
  | 'bomb'
  | 'repair'
  | 'surge'
  | 'array'
export interface Spell extends Named {
  effect: SpellType
  cd: number
  radius: number
  power: number
  desc: string
  icon: string
  target: 'self' | 'point'
}
export interface HeroDef extends Named {
  look: string
  title: string
  hp: number
  armor: number
  power: number
  delay: number
  range: number
  speed: number
  kind: Kind
  skills: Spell[]
  desc: string
}
export interface Technology extends Named {
  desc: string
  effect: string
  icon: string
  requires?: string
}
export interface Equipment extends Named {
  desc: string
  effect: string
  icon: string
  unlock: number
}
export interface Landscape {
  seed: number
  routes: Pair[][]
  pads: Pair[]
  river: Pair[]
  woods: Pair[]
  banks: Pair[]
  props: Pair[]
  biome?: number
}
export type SiteKind = 'mine' | 'relay' | 'bell' | 'bridge' | 'ruin' | 'cache' | 'fork'
export interface SiteDef {
  kind: SiteKind
  pos: Pair
  route?: number
  via?: Pair[]
}
export interface Group {
  enemy: string
  count: number
  gap: number
  route: number
  at: number
}
export interface Wave extends Named {
  groups: Group[]
  bonus: number
}
export interface Level extends Named, Landscape {
  chapter: number
  index: number
  intro: string
  coins: number
  lootPercent?: number
  waves: Wave[]
  sites: SiteDef[]
  landmark: string
  landPos: Pair
  spawn: Pair
}
export interface Pack {
  namespace: string
  title: string
  version: string
  towers?: TowerDef[]
  heroes?: HeroDef[]
  enemies?: EnemyDef[]
  levels?: Level[]
  tech?: Technology[]
  gear?: Equipment[]
}
export const TICKS = 25
export const chapterNames = ['翠野边境', '幽暗遗迹', '熔岩裂境', '虚空群岛']
export const kindNames = { physical: '物理', magic: '魔法', pure: '真实' }
export const targetNames = ['最前', '强敌', '最近', '残血', '飞行']
