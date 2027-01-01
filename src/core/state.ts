import type { EnemyDef, TowerDef, SiteDef, Kind, SpellType } from '../data/types'
import type { Point } from './math'
import { towerStats, initialLoadout } from '../data/towers'

export interface Config {
  level: string
  seed: number
  hard: boolean
  loadout: string[]
  hero: string
  gear: string
  tech: Record<string, number>
  rank: number
  training: number[]
}
export function setup(level = 'meadow', hard = false, seed = 781): Config {
  return {
    level,
    hard,
    seed,
    loadout: initialLoadout.slice(),
    hero: 'knight',
    gear: 'swift',
    tech: {},
    rank: 1,
    training: [0, 0, 0, 0],
  }
}
export type Command =
  | { op: 'build'; pad: number; key: string }
  | { op: 'sell' | 'upgrade'; pad: number }
  | { op: 'target'; pad: number; priority?: number }
  | { op: 'branch'; pad: number; index: number }
  | { op: 'wave' }
  | { op: 'move'; x: number; y: number }
  | { op: 'cast'; index: number; x: number; y: number }
  | { op: 'rally'; pad: number; x: number; y: number }
  | { op: 'use'; index: number }
export interface RecordEntry {
  tick: number
  command: Command
}
export interface Replay {
  version: 1 | 2 | 3
  config: Config
  events: RecordEntry[]
  end: number
  result: string
}
export type Phase = 'ready' | 'running' | 'win' | 'loss'
export interface Tower extends Point {
  uid: number
  pad: number
  def: TowerDef
  lv: number
  ranks: number[]
  spent: number
  stats: ReturnType<typeof towerStats>
  cd: number
  target: number
  aim: number
  powerUp: number
  shots: number
  last: number
  rally: Point
  links: number[]
  network: number
  aura: number
  jam: number
  slow: number
  curse: number
  buff: number
  surge: number
}
interface Dot {
  until: number
  per: number
  source: string
}
export interface Enemy extends Point {
  uid: number
  def: EnemyDef
  hp: number
  max: number
  barrier: number
  path: number
  s: number
  remaining: number
  flip: boolean
  age: number
  slow: number
  slowEnd: number
  stop: number
  lift: number
  toxin?: Dot
  fire?: Dot
  chill: number
  weak: number
  expose: number
  exposed: number
  reveal: number
  bounty: number
  marked: number
  uidBlock: number
  cd: number
  last: number
  buff: boolean
  hidden: boolean
  ghost: boolean
  calls: number
  child: boolean
  phase: number
  warning: number
  special: number
  hitAt: number
}
export interface Ally extends Point {
  uid: number
  pad: number
  key: string
  hp: number
  max: number
  to: Point
  range: number
  cap: number
  speed: number
  armor: number
  cd: number
  last: number
  revive: number
  shield: number
  walk: boolean
  flip: boolean
  block: number[]
  power: number
  delay: number
}
export interface Projectile extends Point {
  target: number
  tx: number
  ty: number
  source: Tower
  speed: number
  power: number
  kind: Kind
  shot: number
  born: number
  fixed: boolean
}
export interface Site extends Point {
  def: SiteDef
  on: boolean
  cool: number
  remaining: number
  jam: number
}
export interface FX extends Point {
  kind: string
  tx: number
  ty: number
  born: number
  life: number
  size: number
  text?: string
}
export interface Field extends Point {
  kind: SpellType
  radius: number
  power: number
  until: number
  next: number
}
export interface Output {
  cost: number
  refund: number
  blocked: number
  hits: number
  damage: number
  effective: number
  overkill: number
  kills: number
}
export interface Income {
  loot: number
  wave: number
  early: number
  terrain: number
  spent: number
  refund: number
}
export interface Front {
  key: string
  path: number
  first: number
  arrivals: number
  kills: number
  leaks: number
  lost: number
  breach?: number
}
export class Report {
  bySource: Record<string, Output> = {}
  byWave: Income[] = []
  waveStarts = [0]
  fronts: Record<string, Front> = {}
  front(e: Enemy, tick: number): Front {
    const key = e.def.key,
      path = e.path
    return (this.fronts[key + '/' + path] ??= {
      key,
      path,
      first: tick,
      arrivals: 0,
      kills: 0,
      leaks: 0,
      lost: 0,
    })
  }
  enemyTicks = 0
  controlled = 0
  leaks = 0
  defeated = 0
  added = 0
  all = 0
  output(key: string): Output {
    return (this.bySource[key] ??= {
      cost: 0,
      refund: 0,
      blocked: 0,
      hits: 0,
      damage: 0,
      effective: 0,
      overkill: 0,
      kills: 0,
    })
  }
  income(wave: number): Income {
    return (this.byWave[wave] ??= { loot: 0, wave: 0, early: 0, terrain: 0, spent: 0, refund: 0 })
  }
}
export const relayRadius = 135
export const linkRadius = 107
export const boostedRadius = 154
export const bridgeRadius = 62
export const ruinRadius = 94
export const siteInfo = {
  mine: {
    name: '翠晶矿脉',
    price: 45,
    icon: 'vanilla:diamond_pickaxe',
    desc: '后续最多 3 波出兵后各得 32 晶石',
  },
  bell: {
    name: '回声古钟',
    price: 22,
    icon: 'craftiverse:ancient_chime',
    desc: '全场基础定身 3 秒，显形 8 秒',
  },
  relay: {
    name: '导能基座',
    price: 72,
    icon: 'thermal:energy_cell',
    desc: '为 135 内机械供能，连接延至 154',
  },
  bridge: {
    name: '吊桥绞盘',
    price: 16,
    icon: 'create:water_wheel',
    desc: '封路 6 秒，首领与飞行单位除外',
  },
  ruin: {
    name: '废弃岗哨',
    price: 78,
    icon: 'vanilla:stone_bricks',
    desc: '每秒对 94 内的前排投掷碎石',
  },
  cache: { name: '秘藏石匣', price: 0, icon: 'star', desc: '获得 45 晶石，惊动两只岩爪狼' },
  fork: {
    name: '岔道机关',
    price: 56,
    icon: 'vanilla:oak_planks',
    desc: '改变后续来敌的路线，绕经支路',
  },
}
