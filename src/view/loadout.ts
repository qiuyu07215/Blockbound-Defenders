import { tower } from '../assets/towers'
import { icon } from '../assets/icons'
import { lib } from '../data/library'
import { kindNames, type Role } from '../data/types'
import { isGuard, towerStats } from '../data/towers'
import { unlocked, type Profile } from '../core/save'
import { label, cream, mint, gray, sky, white, panel } from './ui'
import { section, enemyKeys, enemyTile, title, warnings, pageOf } from './shared'
import type { Controls } from './controls'

const filters: ('全部' | Role)[] = ['全部', '对空', '控制', '阻挡', '群攻', '联动', '单体']
export class Loadout {
  key = 'bow'
  lv = 1
  slot = 0
  filter = 0
  page = 0
  constructor(
    readonly p: Profile,
    readonly save: () => void,
  ) {
    this.reset()
  }
  get deck() {
    return this.p.builds[this.p.active]
  }
  reset() {
    this.slot = 0
    this.filter = 0
    this.lv = 1
    this.key = this.deck[0] ?? 'bow'
    this.page = Math.max(0, Math.floor(lib.towers.all.findIndex((t) => t.key === this.key) / 16))
  }
  select(i: number) {
    this.slot = i
    this.key = this.deck[i] || this.key
  }
  swap(step: number) {
    const a = this.slot,
      b = a + step,
      d = this.deck
    if (a < 0 || b < 0 || b >= d.length || a >= d.length) return
    ;[d[a], d[b]] = [d[b], d[a]]
    this.select(b)
    this.save()
  }
  apply() {
    const d = this.deck,
      i = d.indexOf(this.key)
    if (!unlocked(this.p, this.key)) return
    if (i !== -1) {
      d.splice(i, 1)
      this.slot = d.length
    } else if (d.length < 5 && this.slot >= d.length) {
      d.push(this.key)
      this.slot = Math.min(4, d.length)
    } else d[this.slot] = this.key
    this.save()
  }
  paint(ui: Controls, back: () => void) {
    const { g } = ui,
      p = this.p,
      d = this.deck
    title(ui, '防御塔编队', back, '已选 ' + d.length + ' / 5')
    for (let i = 0; i < 3; i++)
      ui.button(
        'preset-' + i,
        26 + i * 96,
        58,
        92,
        23,
        '编队 ' + (i + 1),
        () => {
          p.active = i
          this.reset()
          this.save()
        },
        false,
        ['三套编队独立自动保存'],
        undefined,
        p.active === i,
      )
    filters.forEach((r, i) =>
      ui.button(
        'filter-' + i,
        26 + i * 41,
        85,
        40,
        20,
        r,
        () => {
          this.filter = i
          this.page = 0
        },
        false,
        undefined,
        undefined,
        i === this.filter,
      ),
    )
    const shown = lib.towers.all.filter(
      (t) => !this.filter || t.roles.includes(filters[this.filter] as Role),
    )
    pageOf(ui, shown, 16, this.page, (n) => {
      this.page = n
    }).forEach((t, i) => {
      const x = 26 + (i % 4) * 72,
        y = 109 + Math.floor(i / 4) * 39
      const has = d.includes(t.key),
        open = unlocked(p, t.key)
      const { hot, held } = ui.register(
        'tower-' + t.key,
        x,
        y,
        69,
        37,
        () => {
          this.key = t.key
          this.lv = 1
        },
        false,
        [t.name, open ? t.desc : '通过第 ' + t.unlock + ' 关后解锁'],
      )
      panel(
        g,
        x,
        y,
        69,
        37,
        held ? 'pressed' : hot || this.key === t.key ? 'active' : open ? 'button' : 'disabled',
      )
      icon(g, x + 34, y + 11, t.icon)
      label(g, x + 34, y + 26, t.name, open ? (has ? mint : white) : gray, 'center')
      if (has) label(g, x + 7, y + 10, String(d.indexOf(t.key) + 1), cream)
      if (!open) icon(g, x + 9, y + 10, 'lock')
    })
    const t = lib.towers.get(this.key)
    section(g, 318, 58, 295, 207)
    label(g, 327, 71, t.name, cream)
    label(g, 604, 71, t.roles.join(' / '), sky, 'right')
    for (let i = 0; i < 4; i++) {
      const x = 326 + i * 70
      const { hot, held } = ui.register(
        'rank-' + i,
        x,
        83,
        67,
        80,
        () => {
          this.lv = i + 1
        },
        false,
        ['等级 ' + (i + 1), '花费 ' + t.cost[i] + ' 晶石'],
      )
      panel(g, x, 83, 67, 80, held ? 'pressed' : hot || this.lv === i + 1 ? 'active' : 'dark')
      tower(g, x + 33, 149, t.style, i + 1)
      label(g, x + 7, 94, String(i + 1), cream)
    }
    const stats = towerStats(t, this.lv, [0, 0])
    label(
      g,
      327,
      174,
      kindNames[t.kind] +
        ' ' +
        stats.power +
        '   间隔 ' +
        (stats.delay / 25).toFixed(2) +
        's   范围 ' +
        stats.range,
      white,
    )
    label(g, 327, 191, t.desc, gray)
    t.skills.forEach((s, i) => {
      ui.tile('ability-' + i, 340 + i * 137, 216, 26, s.icon, () => ui.notify(s.desc), [
        s.name + ' · 满级专属',
        s.desc,
        '可强化 3 级',
      ])
      label(g, 358 + 137 * i, 216, s.name, sky)
    })
    const available = unlocked(p, t.key)
    const action = d.includes(t.key)
      ? '移出编队'
      : this.slot >= d.length
        ? '加入编队'
        : '替换第 ' + (this.slot + 1) + ' 格'
    ui.button(
      'apply',
      326,
      232,
      147,
      26,
      available ? action : '第 ' + t.unlock + ' 关后解锁',
      () => this.apply(),
      !available,
    )
    const price = t.cost[this.lv - 1]
    icon(g, 489, 245, 'gem')
    label(g, 501, 245, String(price), mint)
    if (isGuard(t)) label(g, 604, 245, '守卫 ×' + stats.count, gray, 'right')
    else label(g, 604, 245, 'Lv.' + this.lv, gray, 'right')
    label(g, 26, 278, '选中槽位后，可替换或调整顺序', gray)
    for (let i = 0; i < 5; i++) {
      const k = d[i]
      ui.tile(
        'select-' + i,
        45 + 42 * i,
        307,
        38,
        k ? lib.towers.get(k).icon : 'plus',
        () => this.select(i),
        [k ? lib.towers.get(k).name : '空位', '选定替换或移动的槽位'],
        i > d.length,
        this.slot === i,
      )
      label(g, 56 + 42 * i, 317, String(i + 1), cream, 'center')
    }
    ui.button(
      'earlier',
      238,
      287,
      34,
      38,
      '',
      () => this.swap(-1),
      this.slot === 0 || this.slot >= d.length,
      ['向左调序'],
      'back',
    )
    ui.button(
      'later',
      277,
      287,
      34,
      38,
      '',
      () => this.swap(1),
      this.slot >= d.length - 1,
      ['向右调序'],
      'next',
    )
    label(g, 326, 278, warnings(p), warnings(p).startsWith('缺') ? '#ffb674' : mint)
    const keys = enemyKeys(p.level)
    keys.forEach((key, i) => {
      const w = Math.min(37, Math.floor(178 / keys.length)),
        e = lib.enemies.get(key)
      enemyTile(ui, 'enemy-' + i, 319 + i * w, 291, w, key, () => ui.notify(e.name + ' · ' + e.desc), [
        e.name,
        e.desc,
      ])
    })
    ui.button('confirm', 499, 290, 114, 39, '完成编队', back, d.length !== 5, undefined, 'check', true)
  }
}
