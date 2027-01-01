import { shotSounds } from './sounds'
import { Battle, Playback } from '../core/battle'
import { FixedClock } from '../core/clock'
import { spellStats } from '../core/actors'
import { shotDelay, towerPower } from '../core/combat'
import { clamp, distance, xy } from '../core/math'
import { snap } from '../core/path'
import {
  siteInfo,
  bridgeRadius,
  relayRadius,
  ruinRadius,
  type Command,
  type Config,
  type Replay,
  type Tower,
} from '../core/state'
import { lib } from '../data/library'
import { airDefense, buildMenu, buildOptions, buildSelection } from './buildMenu'
import { kindNames, targetNames } from '../data/types'
import { isGuard, skillPrice, towerStats, targetCount } from '../data/towers'
import { unit } from '../assets/units'
import { icon } from '../assets/icons'
import { diamond, line, rect, type Ctx } from '../assets/ink'
import { BattleReport, duration } from './report'
import { TICKS } from '../data/types'
import { FieldView, range } from './field'
import { cream, gray, label, mint, panel, resources, ring, sky, white } from './ui'
import type { Controls } from './controls'

export interface Hooks {
  retry: () => void
  leave: () => void
  won: (battle: Battle) => string
  replay: (record: Replay, tick?: number) => void
  next?: () => void
  settings?: () => void
  ending?: () => void
}
export function portrait(g: Ctx, key: string, x: number, y: number, size = 30) {
  g.save()
  g.beginPath()
  g.rect(x, y, size, size)
  g.clip()
  unit(g, x + Math.floor(size / 2), y + size + 8, key, 0)
  g.restore()
}
export class Encounter {
  readonly b: Battle
  readonly view: FieldView
  readonly clock = new FixedClock()
  readonly playback?: Playback
  private report?: BattleReport
  selected = -1
  site = -1
  mode: '' | 'move' | 'rally' | 'cast' = ''
  skill = -1
  paused = false
  planning = false
  rewarded = false
  message = ''
  constructor(
    readonly ui: Controls,
    config: Config,
    readonly hooks: Hooks,
    replay?: Replay,
    continued?: Battle,
    start = 0,
  ) {
    if (replay) {
      this.playback = new Playback(replay)
      this.playback.advanceTo(start)
    }
    this.b = this.playback?.battle ?? continued ?? new Battle(config)
    this.view = new FieldView(this.b)
  }
  get screen() {
    return this.report
      ? 'report'
      : this.b.ended
        ? 'result'
        : this.paused
          ? 'pause'
          : this.playback
            ? 'replay'
            : 'battle'
  }
  cancel() {
    this.selected = this.site = this.skill = -1
    this.mode = ''
  }
  pause() {
    if (this.b.ended) return
    this.paused = !this.paused
    this.ui.forget()
  }
  key(key: string) {
    if (this.report) {
      if (key === 'Escape') this.ui.fire('report-close')
      return
    }
    if (
      this.playback &&
      !this.paused &&
      !this.b.ended &&
      ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)
    ) {
      const r = this.playback.record
      const tick =
        key === 'Home'
          ? 0
          : key === 'End'
            ? r.end
            : this.b.tick + (key === 'ArrowRight' ? 10 : -10) * TICKS
      this.hooks.replay(r, clamp(tick, 0, r.end))
      return
    }
    if (key === 'Escape') {
      if (this.mode || this.selected >= 0 || this.site >= 0) this.cancel()
      else this.pause()
    } else if (key === ' ' || key === 'p') this.pause()
    else if (!this.paused && !this.b.ended) {
      if (key === 'f') this.ui.fire('speed')
      if (key === 'Enter') this.ui.fire('wave')
      if (key === 'h') this.ui.fire('hero')
      if (/^[1-5]$/.test(key)) {
        const i = Number(key) - 1
        if (this.selected >= 0 && !this.b.towers[this.selected]) this.ui.fire('build-' + i)
        else this.ui.fire('skill-' + i)
      }
    }
  }
  cmd(command: Command) {
    if (this.playback || this.paused || this.b.ended) return false
    const ok = this.b.command(command)
    if (ok) {
      if (command.op === 'build' || command.op === 'use') this.ui.sound('build')
      if (command.op === 'upgrade' || command.op === 'branch') this.ui.sound('upgrade')
      if (command.op === 'rally' || command.op === 'move') this.ui.sound('move', command.x)
      if (command.op === 'sell') this.ui.sound('coin')
      if (command.op === 'cast') this.ui.sound('cast')
      if (command.op === 'wave') this.ui.sound('wave')
    } else this.ui.notify('当前无法执行')
    return ok
  }
  private aim() {
    const { x, y } = this.ui
    let ok = false
    if (this.mode === 'rally') ok = this.cmd({ op: 'rally', pad: this.selected, x, y })
    if (this.mode === 'cast') ok = this.cmd({ op: 'cast', index: this.skill, x, y })
    if (this.mode === 'move') ok = this.cmd({ op: 'move', x, y })
    if (ok || !this.mode) this.cancel()
  }
  right(x: number, y: number) {
    if (this.report) {
      this.ui.fire('report-close')
      return
    }
    if (this.mode || this.selected >= 0 || this.site >= 0) this.cancel()
    else if (!this.paused && !this.playback) this.cmd({ op: 'move', x, y })
  }
  update(delta: number) {
    const b = this.b
    this.clock.paused = this.paused || this.planning
    const hp = b.hp,
      kills = b.stats.defeated,
      wave = b.wave,
      before = b.tick
    const warning = b.enemies.find((e) => e.def.boss)?.warning ?? 0
    this.clock.advance(Math.min(250, delta), () => {
      if (this.playback) this.playback.step()
      else b.step()
    })
    if (b.tick > before) {
      const warn = b.enemies.find((e) => e.def.boss && e.warning > warning)
      if (warn) this.ui.sound('danger', warn.x)
      if (b.hp < hp) this.ui.sound('leak')
      if (b.wave > wave) this.ui.sound('wave')
      // React once to new events, including when a 2x frame covers multiple ticks.
      for (const t of b.towers) if (t && t.last > before) this.ui.sound(shotSounds[t.def.style], t.x)
      if (b.hero.last > before) {
        const key = b.heroDef.look
        this.ui.sound(
          key === 'knight' ? 'steel' : key === 'scout' ? 'bow' : key === 'smith' ? 'spark' : 'rune',
          b.hero.x,
        )
      }
      if (b.stats.defeated > kills) this.ui.sound('coin')
      else {
        const victim = b.enemies.find((e) => e.hitAt > before)
        if (victim) this.ui.sound(victim.def.armor >= 0.3 ? 'armor' : 'hit', victim.x)
      }
    }
    if (b.ended && !this.rewarded) {
      this.rewarded = true
      this.cancel()
      this.ui.sound(b.phase === 'win' ? 'win' : 'loss')
      this.message = this.playback ? '战斗回放 · 不计入战绩' : this.hooks.won(b)
    }
  }
  paint(showHp = true, particles = true) {
    const { ui, b } = this,
      g = ui.g
    this.view.paint(
      g,
      b.phase === 'ready' && !this.paused ? Math.floor(ui.time / 40) : b.tick,
      showHp,
      particles,
      ui.hover === 'wave' || (this.site >= 0 && b.sites[this.site]?.def.kind === 'fork'),
    )
    if (!this.playback && !this.paused && !b.ended) {
      ui.register('ground', 0, 0, 640, 360, () => this.aim())
      this.inputs()
    }
    this.hud()
    if (this.paused || b.ended) {
      rect(g, 0, 0, 640, 360, '#0e0e1bc4')
      ui.regions = []
      if (this.report) this.report.paint(ui)
      else if (b.ended) this.results()
      else this.pauseMenu()
    }
  }
  private inputs() {
    const { b, ui } = this,
      g = ui.g
    if (this.mode) {
      const p = snap(b.routes, ui)
      const r = this.mode === 'cast' ? spellStats(b, this.skill).radius : 11
      const ok =
        this.mode !== 'rally' ||
        distance(p, b.towers[this.selected]!) <= b.towers[this.selected]!.stats.range
      if (this.mode === 'rally') {
        const a = b.towers[this.selected]!
        range(g, a.x, a.y, a.stats.range, sky)
      }
      if (this.mode === 'cast') range(g, ui.x, ui.y, r, sky)
      else {
        line(g, ui.x, ui.y, p.x, p.y, ok ? cream : '#ff8566')
        range(g, p.x, p.y, r, ok ? mint : '#ff7048')
      }
      panel(g, 197, 6, 244, 25, 'dark')
      const text =
        this.mode === 'move'
          ? '英雄移动'
          : this.mode === 'rally'
            ? '设定集结点'
            : b.heroDef.skills[this.skill].name
      label(g, 319, 18, text + ' · 点击目标，右键取消', cream, 'center')
      return
    }
    for (const e of b.enemies) {
      if (Math.abs(ui.x - e.x) < 13 && ui.y < e.y && ui.y > e.y - 30) {
        ui.hint = [
          e.def.name + '  ' + Math.ceil(e.hp) + '/' + e.max,
          e.def.desc,
          ...(e.def.boss ? ['首领抵达棱门会直接战败'] : []),
          '护甲 ' + Math.round(e.def.armor * 100) + '%  法抗 ' + Math.round(e.def.resist * 100) + '%',
        ]
      }
    }
    b.sites.forEach((s, i) => {
      const info = siteInfo[s.def.kind]
      ui.register(
        'site-' + i,
        s.x - 14,
        s.y - 36,
        28,
        44,
        () => {
          this.cancel()
          this.site = i
        },
        false,
        [info.name, info.desc],
      )
    })
    b.level.pads.forEach(([x, y], i) => {
      const t = b.towers[i]
      const active = ui.register(
        'pad-' + i,
        x - 21,
        y - (t ? 45 : 14),
        42,
        t ? 58 : 30,
        () => {
          const old = this.selected
          this.cancel()
          this.selected = old === i ? -1 : i
        },
        false,
        t
          ? [t.def.name + '  Lv.' + t.lv, t.def.desc, '点击升级、索敌或回收']
          : ['建造地基', '点击选择一座防御塔'],
      )
      if (active.hot && this.selected !== i) range(g, x, y, 19, cream, false)
    })
    if (b.hero.hp > 0)
      ui.register(
        'move-hero',
        b.hero.x - 11,
        b.hero.y - 32,
        22,
        36,
        () => {
          this.cancel()
          this.mode = 'move'
        },
        false,
        [b.heroDef.name, '点击后指定移动目标'],
      )
    if (this.selected >= 0) this.menu(this.selected)
    if (this.site >= 0) this.siteMenu()
  }
  get options() {
    const i = this.selected
    return i >= 0 && !this.mode && !this.paused && !this.b.ended && !this.b.towers[i]
      ? buildOptions(this.b, i)
      : []
  }
  private menu(pad: number) {
    const { ui, b } = this,
      g = ui.g
    const [x, y] = b.level.pads[pad],
      t = b.towers[pad]
    const cx = clamp(x, 65, 575),
      cy = clamp(y, 97, 255)
    ui.avoid = { x: cx, y: cy }
    const preview = buildSelection(ui.hover)
    if (t) {
      range(g, x, y, t.stats.range, sky)
      if (t.def.roles.includes('联动')) this.links(x, y, t)
      if (isGuard(t.def)) this.view.rally(g, t.rally)
    } else if (preview >= 0) {
      const choice = lib.towers.get(b.config.loadout[preview])
      range(g, x, y, choice.range)
      if (choice.roles.includes('联动')) this.links(x, y)
    }
    const action = (
      id: string,
      i: number,
      img: string,
      price: string,
      desc: string[] | undefined,
      go: () => void,
      disabled = false,
      n = 5,
    ) => {
      const p = ring(cx, cy, i, n, 46)
      const outer = xy(cx + (p.x - cx) * 0.45, cy + (p.y - cy) * 0.45)
      line(g, outer.x, outer.y, p.x, p.y, '#201822bf', 3)
      ui.tile(id, p.x, p.y, 32, img, go, desc, disabled, !t && preview === i, price ? 8 : 0)
      if (!t) label(g, p.x - 12, p.y - 9, String(i + 1), cream)
      if (price) {
        rect(g, p.x - 15, p.y + 11, 30, 13, '#10111ee8')
        label(g, p.x, p.y + 17, price, disabled ? '#ff9679' : mint, 'center')
      }
    }
    if (!t) {
      const buy = (key: string) => {
        if (this.cmd({ op: 'build', pad, key })) this.cancel()
      }
      b.config.loadout.forEach((key, i) => {
        const def = lib.towers.get(key),
          cost = def.cost[0]
        action('build-' + i, i, def.icon, String(cost), undefined, () => buy(key), cost > b.coins)
      })
      buildMenu(ui, b, pad, cx, cy, buy)
    } else {
      const guard = isGuard(t.def),
        n = t.lv === 4 ? 4 : 3
      if (t.lv < 4) {
        const cost = t.def.cost[t.lv]
        const next = { ...t, lv: t.lv + 1, stats: towerStats(t.def, t.lv + 1, t.ranks) }
        const second = (a: Tower) => (shotDelay(b, a) / TICKS).toFixed(2)
        const stats = [
          t.def.name + '  升至 ' + next.lv + ' 级',
          '伤害 ' + Math.round(towerPower(b, t)) + ' → ' + Math.round(towerPower(b, next)),
          '间隔 ' + second(t) + 's → ' + second(next) + 's',
          '射程 ' + t.stats.range + ' → ' + next.stats.range,
          '花费 ' + cost + ' 晶石',
        ]
        action(
          'upgrade',
          0,
          'up',
          String(cost),
          stats,
          () => this.cmd({ op: 'upgrade', pad }),
          b.coins < cost,
          n,
        )
      } else {
        t.def.skills.forEach((s, i) => {
          const rank = t.ranks[i],
            cost = skillPrice(s, rank)
          action(
            'branch-' + i,
            i,
            s.icon,
            rank === 3 ? '满级' : String(cost),
            [s.name + ' ' + rank + '/3', s.desc, rank === 3 ? '已强化至顶级' : '花费 ' + cost + ' 晶石'],
            () => this.cmd({ op: 'branch', pad, index: i }),
            rank >= 3 || b.coins < cost,
            n,
          )
        })
      }
      const refund = Math.floor(t.spent * b.refundRate)
      action(
        'sell',
        n - 1,
        'sell',
        '+' + refund,
        ['回收 ' + t.def.name, '返还 ' + refund + ' 晶石'],
        () => {
          if (this.cmd({ op: 'sell', pad })) this.cancel()
        },
        false,
        n,
      )
      if (guard)
        action(
          'rally',
          n - 2,
          'flag',
          '集结',
          ['调整集结点', '指派守卫到射程内的道路'],
          () => {
            this.mode = 'rally'
          },
          false,
          n,
        )
      else {
        const count = targetCount(t.def)
        // A ground-only tower in a legacy replay can have the old air priority.
        // In combat that mode orders ground targets by distance to the exit.
        const current = t.target < count ? t.target : 0
        const next = (current + 1) % count
        action(
          'target',
          n - 2,
          'target',
          targetNames[current],
          ['索敌 · ' + targetNames[current], '切换为' + targetNames[next]],
          () => this.cmd({ op: 'target', pad, priority: next }),
          false,
          n,
        )
      }
      this.summary(t)
    }
    ui.button('cancel', cx - 10, cy - 10, 21, 21, '', () => this.cancel(), false, ['收起'], 'close')
    ui.hint = undefined
  }
  private links(x: number, y: number, built?: Tower) {
    const {
        b,
        ui: { g },
      } = this,
      p = built ?? { x, y }
    if (built && built.jam > b.tick) return
    const source = b.relayFor(p)
    for (const target of [...b.towers.filter((t) => t && b.canLink(p, t)), source]) {
      if (!target) continue
      const c = source === target ? cream : mint
      line(g, x, y, target.x, target.y, '#1d1c37', 3)
      line(g, x, y, target.x, target.y, c)
      for (let i = 1; i <= 3; i++) {
        const f = i / 3
        diamond(g, x + (target.x - x) * f, y + (target.y - y) * f, 2, c, 2)
      }
    }
  }
  private summary(t: Tower) {
    const { ui, b } = this,
      g = ui.g
    panel(g, 5, 308, 222, 47, 'dark')
    label(g, 13, 320, t.def.name + '  ' + t.lv + ' 级', cream)
    const net = ['未连接', '联机', '供能', '协同']
    const status =
      t.jam > b.tick
        ? '干扰中'
        : t.network
          ? net[t.network] + ' +' + (t.network * 8 + b.tech('clock') * 4) + '%'
          : t.aura
            ? '辉光增益'
            : kindNames[t.def.kind]
    label(g, 218, 320, status, t.jam > b.tick ? '#ff8566' : sky, 'right')
    const atk = Math.round(towerPower(b, t)),
      sec = (shotDelay(b, t) / 25).toFixed(2)
    label(g, 13, 339, '伤害 ' + atk + '  间隔 ' + sec + 's  范围 ' + t.stats.range)
  }
  private siteMenu() {
    const { ui, b } = this,
      g = ui.g
    const index = this.site,
      s = b.sites[index],
      k = s.def.kind,
      info = siteInfo[k]
    const x = s.x < 320 ? Math.min(384, s.x + 55) : Math.max(6, s.x - 305),
      y = clamp(s.y - 54, 41, 217)
    line(g, s.x, s.y - 8, x > s.x ? x : x + 249, y + 44, '#32253b', 3)
    line(g, s.x, s.y - 8, x > s.x ? x : x + 249, y + 44, cream)
    const status = b.siteStatus(index)
    const reason = {
      closed: '不可用',
      jam: '干扰中',
      cooldown: '冷却 ' + Math.ceil((s.cool - b.tick) / 25) + ' 秒',
      active: k === 'mine' ? '剩余 ' + Math.min(s.remaining, b.payoutsLeft) + ' 次' : '已启用',
      waiting: '开战后可用',
      depleted: '出兵已结束',
      passed: '该路出兵结束',
      price: '不足 ' + info.price,
      ready: '启用  ' + info.price,
    }[status]
    const r = k === 'relay' ? relayRadius : k === 'bridge' ? bridgeRadius : k === 'ruin' ? ruinRadius : 0
    if (r) range(g, s.x, s.y, r, k === 'relay' ? cream : sky)
    if (k === 'relay') {
      for (const t of b.towers)
        if (t?.def.roles.includes('联动') && t.jam <= b.tick && distance(t, s) <= r) {
          line(g, s.x, s.y, t.x, t.y, cream, 2)
          diamond(g, t.x, t.y, 4, mint, 3)
        }
    }
    const left = Math.min(b.payoutsLeft, 3)
    const desc =
      k === 'mine' && !s.on && left < 3
        ? '剩余出兵 ' + left + ' 波，可得 ' + left * 32 + ' 晶石'
        : info.desc
    ui.register('site-panel', x, y, 250, 87, () => {})
    panel(g, x, y, 250, 87)
    panel(g, x + 4, y + 4, 242, 48, 'dark')
    label(g, x + 125, y + 17, info.name, cream, 'center')
    label(g, x + 125, y + 37, desc, white, 'center')
    ui.button(
      'activate',
      x + 5,
      y + 56,
      154,
      25,
      reason,
      () => {
        if (this.cmd({ op: 'use', index })) this.cancel()
      },
      status !== 'ready',
      undefined,
      'gem',
    )
    ui.button('cancel', x + 163, y + 56, 81, 25, '取消', () => this.cancel())
  }
  private hud() {
    const { ui, b } = this,
      g = ui.g
    resources(g, b.hp, b.coins, b.wave, b.level.waves.length)
    const chief = b.enemies.find((e) => e.def.boss)
    if (chief && !this.mode) {
      const warning = chief.warning > b.tick
      const move = (
        { chief: '荆棘踩踏', deep: '回声封锁', ash: '熔壳震爆', rift: '空间扭曲' } as Record<
          string,
          string
        >
      )[chief.def.trait]
      panel(g, 176, 6, 272, 28, 'dark')
      label(g, 183, 16, chief.def.name + ' · ' + ['初阵', '强袭', '决战'][chief.phase - 1], cream)
      label(
        g,
        441,
        16,
        warning
          ? move + ' ' + ((chief.warning - b.tick) / 25).toFixed(1) + '秒'
          : Math.ceil(chief.hp) + ' / ' + chief.max,
        warning ? '#ff9864' : white,
        'right',
      )
      rect(g, 183, 24, 258, 5, '#452533')
      const width = Math.max(0, Math.ceil((258 * chief.hp) / chief.max))
      rect(g, 183, 24, width, 5, '#bf302f')
      rect(g, 183, 24, width, 2, warning ? '#ffdc76' : '#ff7150')
      for (const n of [85, 170]) rect(g, 183 + n, 23, 2, 7, '#291b31')
    }
    const next = b.level.waves[b.wave],
      left = Math.ceil((b.next - b.tick) / 25)
    const text =
      b.phase === 'ready' ? '召唤首波' : !next ? '最终波' : b.canWave ? '提前 +' + b.early : '出兵中'
    if (!this.playback) {
      const hint = next
        ? [
            '下一波',
            ...next.groups.map((a) => lib.enemies.get(a.enemy).name + ' × ' + a.count),
            ...(next.groups.some((a) => lib.enemies.get(a.enemy).boss) ? ['首领抵门即败'] : []),
            '回车键召唤',
          ]
        : ['守住最后一波']
      ui.button(
        'wave',
        456,
        6,
        104,
        27,
        text,
        () => this.cmd({ op: 'wave' }),
        !b.canWave,
        hint,
        'flag',
        b.phase === 'ready',
      )
      if (b.canWave && b.wave > 0) label(g, 508, 41, left + ' 秒后到达', cream, 'center')
      if (
        !this.mode &&
        !chief &&
        b.level.key === 'meadow' &&
        b.revision === 3 &&
        b.wave > 0 &&
        b.canWave &&
        next
      ) {
        const air = next.groups
          .filter((group) => lib.enemies.get(group.enemy).air)
          .reduce((n, group) => n + group.count, 0)
        const advice = air ? airDefense(b) : undefined
        const text = advice
          ? '下波飞行 ×' + air + ' · ' + advice.text
          : b.wave === 2
            ? '下波野猪护甲高 · 用法术迎击'
            : ''
        if (text) {
          panel(g, 192, 6, 250, 27, 'dark')
          icon(g, 208, 19, air ? 'bow' : 'rune')
          label(g, 329, 19, text, advice?.color ?? cream, 'center')
        }
      }
    } else label(g, 500, 18, '战斗回放', sky, 'center')
    ui.button(
      'speed',
      564,
      6,
      38,
      27,
      this.clock.speed + 'x',
      () => {
        this.clock.speed = this.clock.speed === 1 ? 2 : 1
      },
      false,
      ['切换倍速  F'],
      undefined,
      this.clock.speed === 2,
    )
    ui.button('pause', 606, 6, 28, 27, '', () => this.pause(), false, ['暂停  空格'], 'pause')
    if (!this.mode && this.selected < 0 && this.site < 0) {
      panel(g, 7, 329, 161, 25, 'dark')
      label(g, 16, 341, b.level.name, cream)
      label(g, 159, 341, b.config.hard ? '困难' : '普通', b.config.hard ? '#ff9274' : gray, 'right')
    }
    const a = b.hero
    panel(g, 234, 317, 172, 39)
    ui.tile(
      'hero',
      256,
      336,
      34,
      '',
      () => {
        this.cancel()
        this.mode = 'move'
      },
      [
        b.heroDef.name + '  Lv.' + b.config.rank,
        '生命 ' + Math.ceil(a.hp) + ' / ' + a.max,
        '点击头像或按 H 移动',
      ],
      a.hp <= 0 || !!this.playback,
      this.mode === 'move',
    )
    portrait(g, a.key, 241, 321)
    rect(g, 242, 348, Math.ceil((a.hp / a.max) * 28), 2, mint)
    if (a.hp <= 0) label(g, 256, 337, String(Math.ceil((a.revive - b.tick) / 25)), white, 'center')
    b.heroDef.skills.forEach((s, i) => {
      const x = 290 + i * 32,
        stats = spellStats(b, i)
      const left = Math.max(0, b.heroesCd[i] - b.tick)
      const hint = [
        (i === 3 ? '终极 · ' : '') + s.name,
        s.desc,
        '强度 ' + stats.power + '  冷却 ' + (stats.cd / 25).toFixed(1) + ' 秒',
        s.target === 'self' ? '立即施放' : '选择目标区域',
      ]
      ui.tile(
        'skill-' + i,
        x,
        336,
        32,
        s.icon,
        () => {
          this.cancel()
          if (s.target === 'self') this.cmd({ op: 'cast', index: i, x: a.x, y: a.y })
          else {
            this.mode = 'cast'
            this.skill = i
          }
        },
        hint,
        !b.wave || a.hp <= 0 || left > 0 || !!this.playback,
        this.skill === i,
      )
      if (left) {
        const h = Math.ceil((left * 25) / stats.cd)
        rect(g, x - 12, 348 - h, 25, h, '#12152caa')
        label(g, x, 336, String(Math.ceil(left / 25)), white, 'center')
      } else label(g, x + 12, 345, String(i + 1), i === 3 ? cream : white, 'right')
    })
    if (this.playback && !b.ended) {
      const r = this.playback.record
      const to = () => Math.round(clamp((ui.x - 437) / 187, 0, 1) * r.end)
      const state = ui.register('timeline', 428, 320, 205, 35, () => this.hooks.replay(r, to()))
      panel(g, 428, 320, 205, 35, state.held && state.hot ? 'pressed' : state.hot ? 'active' : 'dark')
      const text = state.hot
        ? '跳到 ' + duration(to()) + '    左右键 10 秒'
        : duration(b.tick) + '  /  ' + duration(r.end)
      label(g, 530, 332, text, state.hot ? cream : white, 'center')
      rect(g, 437, 343, 187, 5, '#161625')
      rect(g, 437, 343, Math.round((b.tick / Math.max(1, r.end)) * 187), 5, mint)
      if (state.hot) rect(g, clamp(ui.x, 437, 624), 341, 2, 9, cream)
    }
    if (!this.playback) {
      ui.button(
        'plan',
        515,
        328,
        119,
        26,
        this.planning ? '继续行军' : '战术暂停',
        () => {
          this.planning = !this.planning
        },
        false,
        ['战术暂停', '时间停止，可调整防线'],
        this.planning ? 'play' : 'pause',
        this.planning,
      )
      if (!b.wave && this.selected === -1 && !this.mode && this.site < 0) {
        panel(g, 197, 6, 236, 26, 'dark')
        label(
          g,
          315,
          19,
          b.towers.some(Boolean) ? '准备就绪后，点击右侧召唤首波' : '点击地基建塔，右键调动英雄',
          cream,
          'center',
        )
      }
    }
  }
  private pauseMenu() {
    const { ui } = this,
      g = ui.g
    panel(g, 204, 73, 232, 214)
    panel(g, 209, 78, 222, 204, 'dark')
    label(g, 320, 103, '战斗暂停', cream, 'center', 24)
    ui.button('resume', 228, 131, 184, 29, '继续战斗', () => this.pause(), false, undefined, 'play')
    ui.button('restart', 228, 165, 184, 29, '重新挑战', this.hooks.retry)
    if (this.hooks.settings)
      ui.button('settings', 228, 199, 184, 29, '游戏设置', this.hooks.settings, false, undefined, 'gear')
    ui.button('leave', 228, 233, 184, 29, this.playback ? '退出回放' : '保存并离开', this.hooks.leave)
  }
  private results() {
    const { b, ui } = this,
      g = ui.g,
      win = b.phase === 'win'
    panel(g, 147, 49, 346, 262)
    panel(g, 152, 54, 336, 252, 'dark')
    label(g, 320, 80, win ? '守卫成功' : '棱门失守', win ? cream : '#ffa081', 'center', 24)
    if (win)
      for (let i = 0; i < 3; i++) {
        g.globalAlpha = i < b.stars ? 1 : 0.2
        icon(g, 280 + i * 40, 117, 'star', 2)
      }
    else label(g, 320, 117, '点击重新挑战，调整防线', gray, 'center')
    g.globalAlpha = 1
    label(g, 320, 148, b.level.name + '  ·  ' + (b.config.hard ? '困难' : '普通'), sky, 'center')
    label(
      g,
      320,
      170,
      '击败 ' + b.stats.defeated + '    突破 ' + b.stats.leaks + '    剩余生命 ' + b.hp,
      white,
      'center',
    )
    label(g, 320, 192, this.message, win ? mint : gray, 'center')
    ui.button(
      'report',
      164,
      212,
      102,
      32,
      '战报',
      () => {
        this.report = new BattleReport(
          b,
          this.view.scene.base,
          (tick) => this.hooks.replay(b.snapshot(), tick),
          () => {
            this.report = undefined
            ui.forget()
          },
        )
        ui.forget()
      },
      false,
      ['查看战报', '按输出、收支和路线复盘'],
      'blockbound:field_guide',
    )
    ui.button(
      'replay',
      269,
      212,
      102,
      32,
      '回放',
      () => this.hooks.replay(b.snapshot()),
      false,
      undefined,
      'play',
    )
    ui.button('restart', 374, 212, 102, 32, '重新挑战', this.hooks.retry)
    const next = win && this.hooks.next,
      ending = win && this.hooks.ending
    const width = next && ending ? 102 : next || ending ? 154 : 312
    ui.button('leave', 164, 254, width, 32, '返回战役', this.hooks.leave)
    if (ending)
      ui.button(
        'ending',
        next ? 269 : 322,
        254,
        width,
        32,
        '章节尾声',
        ending,
        false,
        undefined,
        'book',
        !next,
      )
    if (next)
      ui.button('next-level', 476 - width, 254, width, 32, '下一关', next, false, undefined, 'flag')
  }
}
