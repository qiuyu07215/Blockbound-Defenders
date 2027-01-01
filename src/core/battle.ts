import { originalLevel } from '../data/levels'
import { enemyHealth, enemyBounty } from '../data/enemies'
import { lib, technologyLevels } from '../data/library'
import {
  TICKS,
  type Level,
  type HeroDef,
  type TowerDef,
  type EnemyDef,
  targetNames,
} from '../data/types'
import { towerStats, skillPrice, isGuard, targetCount } from '../data/towers'
import { type Point, xy, distance, clamp, random } from './math'
import { Route, snap } from './path'
import {
  Report,
  siteInfo,
  bridgeRadius,
  ruinRadius,
  relayRadius,
  linkRadius,
  boostedRadius,
  type Command,
  type Config,
  type Tower,
  type Ally,
  type Enemy,
  type FX,
  type Phase,
  type Field,
  type Projectile,
  type RecordEntry,
  type Replay,
  type Site,
} from './state'
import { hit, updateAttacks, freeze } from './combat'
import { updateEnemies, updateAllies, cast, fields } from './actors'

const pointInWorld = (c: Point) =>
  Number.isFinite(c.x) && Number.isFinite(c.y) && c.x >= 0 && c.x < 640 && c.y >= 0 && c.y < 360
export class Battle {
  readonly config: Config
  readonly level: Level
  readonly charm: string
  private readonly techLevels: Record<string, number>
  readonly heroDef: HeroDef
  readonly routes: Route[]
  readonly rng: ReturnType<typeof random>
  readonly stats = new Report()
  readonly events: RecordEntry[] = []
  readonly towers: (Tower | null)[]
  readonly sites: Site[]
  readonly hero: Ally
  readonly maxHp: number
  readonly heroesCd = [0, 0, 0, 0]
  readonly visuals: boolean
  enemies: Enemy[] = []
  allies: Ally[] = []
  shots: Projectile[] = []
  fx: FX[] = []
  fields: Field[] = []
  private queue: { tick: number; key: string; path: number }[] = []
  private serial = 0
  private previews = new Map<string, Tower>()
  phase: Phase = 'ready'
  hp: number
  coins: number
  tick = 0
  wave = 0
  next = 0
  phaseStart = 0
  private wavePaid = true
  private fork = new Map<number, number>()
  constructor(
    config: Config,
    visuals = true,
    readonly revision: 2 | 3 = 3,
  ) {
    const c = (this.config = structuredClone(config))
    this.visuals = visuals
    const stage = lib.levels.get(c.level)
    this.level = revision === 2 ? originalLevel(stage) : stage
    this.techLevels = technologyLevels(c.tech)
    this.charm = lib.gear.get(c.gear).effect
    this.heroDef = lib.heroes.get(c.hero)
    if (
      c.loadout.length !== 5 ||
      !c.loadout.every((k) => lib.towers.has(k)) ||
      new Set(c.loadout.map((k) => lib.towers.get(k).key)).size !== 5
    )
      throw Error('需要选择五种不同的塔')
    this.rng = random(c.seed)
    this.routes = this.level.routes.map((p) => new Route(p))
    this.towers = this.level.pads.map(() => null)
    this.sites = this.level.sites.map((def) => ({
      def,
      ...xy(...def.pos),
      on: false,
      cool: 0,
      remaining: 0,
      jam: 0,
    }))
    this.hp = this.maxHp = (c.hard ? 12 : 20) + this.tech('gate') * 2
    this.coins = this.level.coins + this.tech('stock') * 12
    this.stats.income(0)
    const h = this.heroDef
    const factor = 1 + 0.055 * (c.rank - 1)
    const hp = Math.round(h.hp * factor * (this.charm === 'heart' ? 1.35 : 1))
    this.hero = {
      ...xy(...this.level.spawn),
      to: xy(...this.level.spawn),
      key: h.look,
      pad: -1,
      uid: ++this.serial,
      hp,
      max: hp,
      range: h.range,
      cap: h.look === 'knight' ? 2 : 0,
      speed: h.speed * (1 + 0.1 * this.tech('march')),
      armor: h.armor,
      cd: 0,
      last: -99,
      revive: 0,
      shield: 0,
      walk: false,
      flip: false,
      block: [],
      power: Math.round(h.power * factor),
      delay: h.delay,
    }
    this.allies.push(this.hero)
  }
  tech(id: string) {
    return this.techLevels[id] ?? 0
  }
  get ended() {
    return this.phase === 'win' || this.phase === 'loss'
  }
  get canWave() {
    return !this.ended && this.wave < this.level.waves.length && this.queue.length === 0
  }
  get early() {
    return this.wave && this.canWave ? Math.max(0, Math.floor((this.next - this.tick) / 18)) : 0
  }
  get queued() {
    return this.queue.length
  }
  get stars() {
    return this.phase !== 'win' ? 0 : this.hp === this.maxHp ? 3 : this.hp >= this.maxHp * 0.55 ? 2 : 1
  }
  get refundRate() {
    return this.phase === 'ready' ? 1 : 0.68 + this.tech('salvage') * 0.06
  }
  snapshot(): Replay {
    return structuredClone({
      config: this.config,
      events: this.events,
      end: this.tick,
      result: this.phase,
      version: this.revision,
    })
  }
  effect(kind: string, a: Point, b: Point = a, life = 9, size = 8, text?: string) {
    if (!this.visuals) return
    if (kind === 'sell' || kind === 'build') {
      this.fx = this.fx.filter(
        (f) => (f.kind !== 'build' && f.kind !== 'sell') || f.x !== a.x || f.y !== a.y,
      )
    }
    this.fx.push({ x: a.x, y: a.y, kind, tx: b.x, ty: b.y, born: this.tick, life, size, text })
  }
  private spend(amount: number, key: string) {
    if (amount > this.coins || !Number.isFinite(amount) || amount < 0) return false
    this.coins -= amount
    this.stats.income(this.wave).spent += amount
    this.stats.output(key).cost += amount
    return true
  }
  grant(amount: number, type: 'loot' | 'wave' | 'early' | 'terrain') {
    this.coins += amount
    this.stats.income(this.wave)[type] += amount
  }
  command(command: Command): boolean {
    if (this.ended || !this.apply(command)) return false
    this.events.push({ tick: this.tick, command: { ...command } })
    return true
  }
  private apply(c: Command) {
    if (c.op === 'wave') {
      if (!this.canWave) return false
      this.begin()
      return true
    }
    if (c.op === 'move') {
      if (this.hero.hp <= 0 || !pointInWorld(c)) return false
      const p = snap(this.routes, c)
      const goal = xy(clamp(p.x, 9, 631), clamp(p.y, 32, 332))
      this.hero.to = goal
      if (!this.wave) Object.assign(this.hero, goal)
      this.effect('goal', goal, goal, 18, 10)
      return true
    }
    if (c.op === 'cast') return pointInWorld(c) && this.phase === 'running' && cast(this, c.index, c)
    if (c.op === 'use') return this.use(c.index)
    const pad = c.pad
    if (!Number.isInteger(pad) || pad < 0 || pad >= this.towers.length) return false
    const t = this.towers[pad]
    if (c.op === 'build') {
      if (t || !this.config.loadout.includes(c.key)) return false
      const d = lib.towers.get(c.key)
      if (!this.spend(d.cost[0], d.key)) return false
      this.build(pad, d)
      return true
    }
    if (!t) return false
    if (c.op === 'target') {
      // Old recordings used a five-state cycle on every tower. Preserve those
      // inputs exactly. New buttons specify a priority the tower can use.
      if (c.priority === undefined) t.target = (t.target + 1) % targetNames.length
      else {
        if (!Number.isInteger(c.priority) || c.priority < 0 || c.priority >= targetCount(t.def))
          return false
        t.target = c.priority
      }
      return true
    }
    if (c.op === 'rally') {
      if (!isGuard(t.def) || !pointInWorld(c)) return false
      const p = snap(this.routes, c)
      if (distance(t, p) > t.stats.range) return false
      t.rally = xy(p.x, p.y)
      this.syncGuard(t)
      this.effect('goal', t.rally, t.rally, 20, 12)
      return true
    }
    if (c.op === 'sell') {
      const refund = Math.floor(t.spent * this.refundRate)
      this.coins += refund
      this.stats.income(this.wave).refund += refund
      this.stats.output(t.def.key).refund += refund
      this.allies = this.allies.filter((a) => a.pad !== pad)
      this.towers[pad] = null
      this.effect('sell', t, t, 17, 12, '+' + refund)
      this.network()
      return true
    }
    if (c.op === 'upgrade') {
      const cost = t.def.cost[t.lv]
      if (t.lv === 4 || !this.spend(cost, t.def.key)) return false
      t.spent += cost
      t.lv++
    } else if (c.op === 'branch') {
      if (!Number.isInteger(c.index) || c.index < 0 || c.index > 1) return false
      const s = t.def.skills[c.index],
        rank = t.ranks[c.index]
      if (t.lv !== 4 || !s || rank >= 3) return false
      const cost = skillPrice(s, rank)
      if (!this.spend(cost, t.def.key)) return false
      t.spent += cost
      t.ranks[c.index]++
    } else return false
    t.stats = towerStats(t.def, t.lv, t.ranks)
    this.syncGuard(t)
    this.network()
    this.effect('build', t, t, 14, 20)
    return true
  }
  // A quote uses the same base stats and wiring as a paid tower. Never allocate
  // an actor id, advance the RNG or mutate the active network just to draw a menu.
  private blueprint(pad: number, def: TowerDef, uid: number): Tower {
    const p = xy(...this.level.pads[pad]),
      q = snap(this.routes, p)
    return {
      ...p,
      pad,
      uid,
      def,
      lv: 1,
      ranks: [0, 0],
      spent: def.cost[0],
      stats: towerStats(def, 1, [0, 0]),
      cd: 0,
      target: 0,
      aim: 0,
      powerUp: 0,
      shots: 0,
      last: -99,
      rally: xy(q.x, q.y),
      links: [],
      network: 0,
      aura: 0,
      jam: 0,
      slow: 0,
      curse: 0,
      buff: 0,
      surge: 0,
    }
  }
  previewTower(pad: number, key: string) {
    if (this.towers[pad] !== null || !this.config.loadout.includes(key)) throw Error('无效的建造预览')
    const cacheKey = pad + '/' + key
    const cached = this.previews.get(cacheKey)
    if (cached) return cached
    const t = this.blueprint(pad, lib.towers.get(key), 0)
    const other = this.towers.flatMap((a) => (a ? [{ ...a }] : []))
    this.wire([...other, t])
    this.previews.set(cacheKey, t)
    return t
  }
  private build(pad: number, def: TowerDef) {
    const t = this.blueprint(pad, def, ++this.serial)
    this.towers[pad] = t
    this.syncGuard(t)
    this.network()
    this.effect('build', t, t, 14, 20)
  }
  private syncGuard(t: Tower) {
    if (!isGuard(t.def)) return
    const current = this.allies.filter((a) => a.pad === t.pad)
    for (let i = 0; i < t.stats.count; i++) {
      const to = xy(
        t.rally.x + (i ? Math.ceil(i / 2) * 8 * (i % 2 ? 1 : -1) : 0),
        t.rally.y + (i % 2 === 0 ? 1 : -1) * 3,
      )
      const max = Math.round(t.stats.guardHp * (1 + 0.1 * this.tech('armor')))
      const a = current[i]
      if (a) {
        a.to = to
        if (a.hp > 0) a.hp += max - a.max
        a.max = max
        a.power = t.stats.power
        a.delay = t.stats.delay
        if (!this.wave) Object.assign(a, to)
      } else {
        const armor = t.def.style === 'forge' ? 0.42 : t.def.style === 'web' ? 0.06 : 0.22
        this.allies.push({
          x: this.wave ? t.x : to.x,
          y: this.wave ? t.y : to.y,
          to,
          key: t.def.style + '-guard',
          pad: t.pad,
          uid: ++this.serial,
          hp: max,
          max,
          range: t.def.style === 'web' ? 36 : 26,
          cap: t.def.style === 'forge' ? 2 : 1,
          speed: 51,
          armor,
          cd: 0,
          last: -99,
          revive: 0,
          shield: 0,
          walk: false,
          flip: false,
          block: [],
          power: t.stats.power,
          delay: t.stats.delay,
        })
      }
    }
  }
  relayFor(t: Point) {
    return this.sites.find(
      (s) => s.def.kind === 'relay' && s.on && s.jam <= this.tick && distance(s, t) <= relayRadius,
    )
  }
  canLink(a: Point, t: Tower) {
    if (t === a || !t.def.roles.includes('联动') || t.jam > this.tick) return false
    return distance(a, t) <= (this.relayFor(a) || this.relayFor(t) ? boostedRadius : linkRadius)
  }
  network() {
    this.previews.clear()
    this.wire(this.towers.filter((t): t is Tower => !!t))
  }
  private wire(list: Tower[]) {
    const machines = list.filter((t) => t.def.roles.includes('联动') && t.jam <= this.tick)
    const coverage = (t: Tower) => this.relayFor(t)
    for (const t of list) {
      t.links = []
      t.network = 0
      t.aura = 0
      for (const b of machines)
        if (t !== b && b.def.style === 'beacon' && distance(b, t) <= b.stats.range)
          t.aura = Math.max(t.aura, 0.1 + 0.035 * b.lv + b.stats.bonus('aura'))
    }
    for (const a of machines)
      for (const b of machines) {
        if (this.canLink(a, b)) a.links.push(b.pad)
      }
    const visited = new Set<number>()
    for (const start of machines) {
      if (visited.has(start.pad)) continue
      const batch = [start]
      visited.add(start.pad)
      for (const t of batch)
        for (const i of t.links)
          if (!visited.has(i)) {
            batch.push(machines.find((m) => m.pad === i)!)
            visited.add(i)
          }
      const source = batch.some((t) => coverage(t) || t.def.style === 'beacon' || t.def.style === 'red')
      const count = new Set(batch.map((t) => t.def.style)).size
      for (const t of batch)
        t.network = batch.length >= 2 || coverage(t) ? (source ? (count >= 2 ? 3 : 2) : 1) : 0
    }
  }
  get payoutsLeft() {
    return this.level.waves.length - this.wave + Number(!this.wavePaid)
  }
  siteStatus(index: number) {
    const s = this.sites[index]
    if (!Number.isInteger(index) || !s || this.ended) return 'closed'
    if (s.jam > this.tick) return 'jam'
    if (s.cool > this.tick) return 'cooldown'
    const k = s.def.kind
    if (s.on && !['bell', 'bridge'].includes(k)) return 'active'
    if (!this.wave && ['bell', 'bridge', 'cache'].includes(k)) return 'waiting'
    if (k === 'mine' && !this.payoutsLeft) return 'depleted'
    if (
      k === 'fork' &&
      this.wave === this.level.waves.length &&
      !this.queue.some((q) => q.path === (s.def.route ?? 0))
    )
      return 'passed'
    if (this.coins < siteInfo[k].price) return 'price'
    return 'ready'
  }
  private use(index: number) {
    if (this.siteStatus(index) !== 'ready') return false
    const s = this.sites[index],
      k = s.def.kind
    if (!this.spend(siteInfo[k].price, 'site-' + k)) return false
    s.on = true
    if (k === 'mine') s.remaining = Math.min(3, this.payoutsLeft)
    if (k === 'bell') {
      for (const e of this.enemies) {
        freeze(this, e, 75)
        e.reveal = this.tick + 200
        e.hidden = false
      }
      s.cool = this.tick + 32 * TICKS
    }
    if (k === 'bridge') {
      s.cool = this.tick + 25 * TICKS
      s.remaining = this.tick + 150
    }
    if (k === 'cache') {
      this.grant(45, 'terrain')
      for (let i = 0; i < 2; i++) this.spawn(lib.enemies.get('wolf'), 0, i * 16, true)
    }
    if (k === 'fork' && s.def.via) {
      this.fork.set(s.def.route ?? 0, this.routes.length)
      this.routes.push(new Route(s.def.via))
    }
    if (k === 'relay') this.network()
    this.effect('build', s, s, 18, 23)
    return true
  }
  private begin() {
    const early = this.early
    this.phase = 'running'
    const wave = this.level.waves[this.wave++]
    this.grant(early, 'early')
    this.phaseStart = this.tick
    this.stats.waveStarts[this.wave] = this.tick
    this.wavePaid = false
    for (const g of wave.groups)
      for (let i = 0; i < g.count; i++) {
        const path = g.route < 0 ? i % this.level.routes.length : g.route
        this.queue.push({ tick: this.tick + g.at + i * g.gap, key: g.enemy, path })
      }
    this.queue.sort((a, b) => b.tick - a.tick)
    this.next = this.queue[0].tick + 11 * TICKS
  }
  private payout() {
    this.wavePaid = true
    this.grant(this.level.waves[this.wave - 1].bonus, 'wave')
    for (const s of this.sites)
      if (s.on && s.def.kind === 'mine' && s.remaining > 0 && s.jam <= this.tick) {
        s.remaining--
        this.grant(32, 'terrain')
        this.effect('sell', s, s, 24, 1, '+32')
      }
  }
  spawn(def: EnemyDef, path: number, s = 0, child = false) {
    const route = this.routes[path]
    if (this.level.lootPercent !== undefined) def = { ...def, loot: enemyBounty(def, this.level) }
    const max = enemyHealth(def, this.level.index, this.config.hard, child)
    const e: Enemy = {
      ...route.at(s),
      path,
      s,
      remaining: route.length - s,
      uid: ++this.serial,
      def,
      age: 0,
      hp: max,
      max,
      barrier: def.trait === 'shield' ? Math.round(max * 0.45) : 0,
      slow: 0,
      slowEnd: 0,
      stop: 0,
      lift: 0,
      chill: 0,
      weak: 0,
      expose: 0,
      exposed: 0,
      reveal: 0,
      bounty: 0,
      marked: 0,
      uidBlock: 0,
      cd: 0,
      last: -99,
      buff: false,
      hidden: false,
      ghost: false,
      calls: 0,
      child,
      phase: 1,
      warning: 0,
      special: this.tick + 180,
      hitAt: -100,
    }
    this.enemies.push(e)
    this.stats.all++
    this.stats.front(e, this.tick).arrivals++
    if (child) this.stats.added++
    return e
  }
  step() {
    if (this.phase !== 'running') return
    this.tick++
    while (this.queue.length && this.queue.at(-1)!.tick <= this.tick) {
      const q = this.queue.pop()!
      this.spawn(lib.enemies.get(q.key), this.fork.get(q.path) ?? q.path)
    }
    if (!this.queue.length && !this.wavePaid) this.payout()
    if (
      this.towers.some((t) => t?.jam === this.tick) ||
      this.sites.some((s) => s.def.kind === 'relay' && s.jam === this.tick)
    )
      this.network()
    this.fx = this.fx.filter((f) => f.born + f.life > this.tick)
    fields(this)
    updateAllies(this)
    updateAttacks(this)
    for (const site of this.sites) {
      if (site.jam > this.tick || !site.on) continue
      if (site.def.kind === 'ruin' && this.tick % 25 === 0) {
        const e = this.enemies
          .filter((e) => e.hp > 0 && !e.hidden && !e.ghost && distance(e, site) <= ruinRadius)
          .sort((a, b) => a.remaining - b.remaining)[0]
        if (e) {
          hit(this, e, 18, 'physical', 'site-ruin')
          this.effect('bolt', site, e)
        }
      }
      if (site.def.kind === 'bridge' && site.remaining > this.tick) {
        for (const e of this.enemies)
          if (!e.def.air && !e.def.boss && distance(e, site) <= bridgeRadius)
            e.stop = Math.max(e.stop, this.tick + 2)
      }
    }
    updateEnemies(this)
    this.enemies = this.enemies.filter((e) => e.hp > 0)
    if (this.hp <= 0) {
      this.phase = 'loss'
      this.hp = 0
    } else if (!this.queue.length) {
      if (!this.enemies.length && this.wave === this.level.waves.length) this.phase = 'win'
      else if (this.tick >= this.next && this.canWave) this.begin()
    }
  }
}

export class Playback {
  readonly battle: Battle
  cursor = 0
  constructor(
    readonly record: Replay,
    visuals = true,
  ) {
    this.battle = new Battle(record.config, visuals, record.version === 2 ? 2 : 3)
    this.feed()
  }
  private feed() {
    const b = this.battle
    while (this.cursor < this.record.events.length && this.record.events[this.cursor].tick === b.tick) {
      const e = this.record.events[this.cursor++]
      if (!b.command(e.command)) throw Error('回放指令不一致 ' + b.tick)
    }
  }
  step() {
    if (this.done) return
    this.battle.step()
    this.feed()
  }
  // A seek always includes every player action recorded at its destination tick.
  advanceTo(tick: number) {
    if (!Number.isSafeInteger(tick) || tick < this.battle.tick || tick > this.record.end)
      throw Error('回放位置无效')
    while (!this.done && this.battle.tick < tick) {
      if (this.battle.phase === 'ready') throw Error('回放缺少首波')
      this.step()
    }
  }
  get done() {
    return this.battle.ended || this.battle.tick >= this.record.end
  }
}
