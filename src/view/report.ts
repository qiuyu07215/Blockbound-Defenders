import { line, rect, type Ctx } from '../assets/ink'
import { icon } from '../assets/icons'
import { unit, unitHeight } from '../assets/units'
import { clamp } from '../core/math'
import type { Battle } from '../core/battle'
import { contribution, defenses, ledger, watchStart } from '../core/report'
import { siteInfo, type Front } from '../core/state'
import { lib } from '../data/library'
import { TICKS, type SiteKind } from '../data/types'
import type { Controls } from './controls'
import { label, cream, mint, gray, sky, white, panel, slot } from './ui'

const red = '#ff9876'
export function duration(tick: number) {
  const seconds = Math.floor(tick / TICKS)
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}
const nameOf = (b: Battle, id: string) =>
  id === 'hero' ? b.heroDef.name : id === 'sites' ? '战场机关' : lib.towers.get(id).name
function row(g: Ctx, cols: number[], texts: (string | number)[], y: number, colors: string[] = []) {
  texts.forEach((t, i) => label(g, cols[i], y, String(t), colors[i] ?? white, i ? 'right' : 'left'))
}
export class BattleReport {
  private tab = 0
  private page = 0
  private focus = 0
  private detail = ''
  private output
  private income
  private fronts
  constructor(
    readonly battle: Battle,
    readonly ground: HTMLCanvasElement,
    readonly watch: (tick: number) => void,
    readonly close: () => void,
  ) {
    this.output = contribution(battle)
    this.income = ledger(battle)
    this.fronts = defenses(battle)
  }
  paint(ui: Controls) {
    const { g } = ui,
      b = this.battle
    panel(g, 18, 7, 604, 346)
    panel(g, 23, 12, 594, 336, 'dark')
    icon(g, 44, 31, 'blockbound:field_guide')
    label(g, 59, 31, b.level.name + '  ·  ' + (b.config.hard ? '困难' : '普通') + '战报', cream)
    label(
      g,
      602,
      31,
      '用时 ' +
        duration(b.tick) +
        '    击败 ' +
        b.stats.defeated +
        '    突破 ' +
        b.stats.leaks +
        '    门心 ' +
        b.hp +
        '/' +
        b.maxHp,
      white,
      'right',
    )
    const tabs = ['防守贡献', '晶石收支', '敌军路线']
    for (const [i, t] of tabs.entries())
      ui.button(
        'report-' + i,
        33 + i * 192,
        47,
        190,
        26,
        t,
        () => {
          this.tab = i
          this.page = this.focus = 0
        },
        false,
        undefined,
        ['shield', 'gem', 'flag'][i],
        i === this.tab,
      )
    rect(g, 33, 78, 574, 219, '#222431')
    const pages =
      this.tab === 0
        ? 1
        : this.tab === 1
          ? Math.ceil(this.income.length / 12)
          : Math.ceil(this.fronts.length / 6)
    this.detail = ''
    if (!this.tab) this.offense(ui)
    else if (this.tab === 1) this.economy(ui)
    else this.lanes(ui)
    const tip = [
      this.detail || '按净支出计算每晶伤害。指向一行查看花费和命中。',
      '点击行回看该波。跨波击败计入当时的波次。',
      '点击任一行，回看首次突破前七秒或首次出场。',
    ][this.tab]
    label(g, 36, 309, tip, gray)
    if (pages > 1) {
      ui.button(
        'report-prev',
        33,
        319,
        82,
        24,
        '上一页',
        () => {
          this.page--
          this.focus = 0
        },
        !this.page,
        undefined,
        'back',
      )
      label(g, 147, 331, this.page + 1 + ' / ' + pages, cream, 'center')
      ui.button(
        'report-next',
        179,
        319,
        82,
        24,
        '下一页',
        () => {
          this.page++
          this.focus = 0
        },
        this.page + 1 === pages,
        undefined,
        'next',
      )
    }
    if (this.tab === 0)
      label(
        g,
        36,
        331,
        '有效伤害 ' +
          Math.round(this.output.effective) +
          '    控制覆盖 ' +
          (100 * this.output.covered).toFixed(1) +
          '%',
        sky,
      )
    if (this.tab === 1 && pages === 1)
      label(g, 36, 331, '初始 ' + this.income[0].opening + '    结余 ' + b.coins + ' 晶石', mint)
    ui.button('report-close', 472, 313, 135, 30, '返回结算', this.close, false, undefined, 'back')
  }
  private offense(ui: Controls) {
    const { g } = ui,
      b = this.battle
    const cols = [45, 202, 272, 345, 410, 476, 535, 596]
    row(
      g,
      cols,
      ['来源', '净支出', '总伤害', '有效', '溢出', '每晶伤害', '拦截秒', '击败'],
      91,
      cols.map(() => cream),
    )
    const max = this.output.rows[0]?.effective ?? 0
    if (!this.output.rows.length)
      label(g, 320, 180, '本次未造成伤害或花费晶石。可在敌军路线中查看突破记录。', gray, 'center')
    this.output.rows.forEach((r, i) => {
      const y = 118 + i * 27
      const hot = ui.y >= y - 13 && ui.y < y + 13 && ui.x >= 35 && ui.x < 605
      rect(g, 35, y - 13, 570, 26, hot ? '#424761' : i % 2 ? '#292a39' : '#323445')
      if (max > 0) rect(g, 36, y + 10, Math.round((566 * r.effective) / max), 2, i ? '#6293b1' : mint)
      if (r.id === 'hero') {
        g.save()
        g.beginPath()
        g.rect(42, y - 11, 22, 21)
        g.clip()
        unit(g, 53, y + 26, b.heroDef.look)
        g.restore()
      } else icon(g, 53, y, r.id === 'sites' ? 'vanilla:stone_bricks' : lib.towers.get(r.id).icon)
      const name = nameOf(b, r.id)
      row(
        g,
        [70, ...cols.slice(1)],
        [
          name,
          r.net,
          Math.round(r.damage),
          Math.round(r.effective),
          Math.round(r.overkill),
          r.efficiency?.toFixed(1) ?? '—',
          r.blockedSeconds.toFixed(1),
          r.kills,
        ],
        y,
        [white, gray, gray, mint, r.overkill > 0.3 * r.damage ? red : gray, sky, white, cream],
      )
      if (hot) {
        this.detail = name + '    花费 ' + r.cost + '    回收 ' + r.refund + '    命中 ' + r.hits + ' 次'
        if (r.id === 'sites') {
          const sites = Object.entries(b.stats.bySource).filter(([id]) => id.startsWith('site-'))
          if (sites.length <= 4)
            this.detail = sites
              .map(([id, d]) => siteInfo[id.slice(5) as SiteKind].name + ' ' + d.cost)
              .join('    ')
        }
      }
    })
  }
  private economy(ui: Controls) {
    const { g } = ui
    const cols = [46, 149, 211, 271, 331, 391, 456, 517, 592]
    row(
      g,
      cols,
      ['阶段', '期初', '击败', '波次', '提前', '机关', '回收', '花费', '结余'],
      90,
      cols.map(() => cream),
    )
    const start = this.page * 12
    this.income.slice(start, start + 12).forEach((r, i) => {
      const y = 108 + i * 16
      const a = ui.register('income-' + r.index, 34, y - 8, 572, 16, () => this.watch(r.at))
      rect(
        g,
        35,
        y - 8,
        570,
        16,
        a.hot ? (a.held ? '#736146' : '#45597e') : i % 2 ? '#282c3b' : '#313446',
      )
      row(
        g,
        cols,
        [
          r.index ? '第 ' + r.index + ' 波' : '布阵',
          r.opening,
          r.loot,
          r.wave,
          r.early,
          r.terrain,
          r.refund,
          r.spent,
          r.balance,
        ],
        y,
        [a.hot ? cream : white, gray, white, white, sky, white, white, r.spent ? red : gray, mint],
      )
    })
  }
  private lanes(ui: Controls) {
    const { g } = ui,
      b = this.battle
    const cols = [45, 178, 216, 255, 295, 336]
    row(
      g,
      cols,
      ['敌人', '路线', '出场', '击败', '突破', '损失'],
      91,
      cols.map(() => cream),
    )
    const start = this.page * 6
    const rows = this.fronts.slice(start, start + 6)
    rows.forEach((f, i) => {
      const y = 119 + i * 32
      const a = ui.register('front-' + (start + i), 35, y - 15, 311, 31, () => this.watch(watchStart(f)))
      if (a.hot) this.focus = i
    })
    rows.forEach((f, i) => {
      const y = 119 + i * 32,
        d = lib.enemies.get(f.key)
      rect(
        g,
        35,
        y - 15,
        311,
        31,
        i === this.focus
          ? ui.down === 'front-' + (start + i)
            ? '#726045'
            : '#43577e'
          : i % 2
            ? '#292a39'
            : '#323445',
      )
      slot(g, 52, y, 28, i === this.focus)
      g.save()
      g.beginPath()
      g.rect(41, y - 11, 22, 22)
      g.clip()
      const height = unitHeight(d.look)
      unit(g, 52, y + (height > 60 ? height - 28 : Math.round(height * 0.61)), d.look)
      g.restore()
      row(
        g,
        [71, ...cols.slice(1)],
        [
          d.name,
          f.path >= b.level.routes.length ? '支路' : f.path + 1,
          f.arrivals,
          f.kills,
          f.leaks,
          f.lost,
        ],
        y,
        [i === this.focus ? cream : white, sky, white, mint, f.leaks ? red : gray, f.lost ? red : gray],
      )
    })
    const current = rows[this.focus]
    if (!current) return
    this.trace(g, current)
    const enemy = lib.enemies.get(current.key)
    const event =
      current.breach !== undefined
        ? '首次突破 ' + duration(current.breach)
        : '首次出场 ' + duration(current.first)
    label(g, 477, 239, enemy.name + '   ' + event, current.breach !== undefined ? red : mint, 'center')
    label(
      g,
      477,
      260,
      (enemy.air ? '飞行' : enemy.boss ? '首领' : '地面') +
        '    护甲 ' +
        Math.round(100 * enemy.armor) +
        '%    法抗 ' +
        Math.round(100 * enemy.resist) +
        '%',
      gray,
      'center',
    )
    const at = watchStart(current)
    ui.button(
      'front-play',
      367,
      271,
      220,
      22,
      '从 ' + duration(at) + ' 开始回看',
      () => this.watch(at),
      false,
      [enemy.name, enemy.desc],
      'play',
    )
  }
  private trace(g: Ctx, f: Front) {
    const x = 357,
      y = 91,
      w = 240,
      h = 135
    panel(g, x - 4, y - 4, w + 8, h + 8, 'slot')
    g.drawImage(this.ground, x, y, w, h)
    rect(g, x, y, w, h, '#12131a70')
    g.save()
    g.beginPath()
    g.rect(x, y, w, h)
    g.clip()
    const points = this.battle.routes[f.path].nodes.map((p) => [
      x + Math.round((p.x * w) / 640),
      y + Math.round((p.y * h) / 360),
    ])
    const c = f.leaks ? red : mint
    for (const width of [4, 2])
      for (let i = 1; i < points.length; i++) {
        line(
          g,
          points[i - 1][0],
          points[i - 1][1],
          points[i][0],
          points[i][1],
          width === 4 ? '#1c1424' : c,
          width,
        )
      }
    const last = points.at(-1)!
    for (const [point, id] of [
      [points[0], 'flag'],
      [last, 'heart'],
    ] as const) {
      icon(g, clamp(point[0], x + 8, x + w - 8), clamp(point[1], y + 8, y + h - 8), id)
    }
    g.restore()
  }
}
