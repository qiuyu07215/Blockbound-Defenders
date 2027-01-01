import { icon } from '../assets/icons'
import { unit } from '../assets/units'
import { line, rect, diamond, iron, sea, stamp, box, rock } from '../assets/ink'
import { lib, technologyLevels } from '../data/library'
import { kindNames } from '../data/types'
import { heroSkillCost, techCost } from '../data/heroes'
import {
  heroRank,
  trainingPoints,
  train,
  cleared,
  research,
  researchPoints,
  ranks,
  totalStars,
  type Profile,
} from '../core/save'
import { label, cream, sky, mint, panel, gray, white } from './ui'
import type { Controls } from './controls'
import { title, section, words, pageOf } from './shared'

function pips(ui: Controls, x: number, y: number, rank: number) {
  for (let i = 0; i < 3; i++) {
    diamond(ui.g, x + 10 * i, y, 5, iron[0], 5)
    diamond(ui.g, x + 10 * i, y, 4, i < rank ? sea[5] : iron[2], 4)
    if (i < rank) rect(ui.g, x - 1 + 10 * i, y - 2, 2, 2, iron[6])
  }
}
export class Growth {
  private heroPage = 0
  private techPage = 0
  private gearPage = 0
  constructor(
    public p: Profile,
    readonly save: () => void,
  ) {}
  heroes(ui: Controls, back: () => void) {
    const { p } = this,
      { g } = ui,
      h = lib.heroes.get(p.hero)
    const a = ranks(p),
      points = trainingPoints(p),
      lv = heroRank(p)
    title(ui, '守卫英雄', back, '可用训练点 ' + points)
    const tick = Math.floor(ui.time / 170) % 16
    pageOf(ui, lib.heroes.all, 4, this.heroPage, (n) => {
      this.heroPage = n
    }).forEach((d, i) => {
      const x = 26 + i * 148
      const { hot, held } = ui.register(
        'choose-' + d.key,
        x,
        59,
        143,
        48,
        () => {
          p.hero = d.key
          this.save()
        },
        false,
        [d.title + ' · ' + d.name, d.desc],
      )
      const on = h === d
      panel(g, x, 59, 143, 48, held ? 'pressed' : on || hot ? 'active' : 'button')
      unit(g, x + 25, 102, d.look, on && tick < 4 ? tick : 0)
      label(g, x + 53, 74, d.name, on ? cream : white)
      label(g, x + 53, 92, d.title, on ? mint : gray)
      if (on) icon(g, x + 127, 74, 'check')
    })
    section(g, 26, 112, 199, 221)
    stamp(g, 'hero-stand', 33, 117, 91, 100, (u) => {
      for (let i = -1; i < 5; i++)
        for (let j = -1; j < 7; j++) box(u, i * 28 + (j % 2) * 14, j * 15 + 5, 14, 14, rock, 'brick', 2)
      rect(u, 0, 0, 91, 100, '#191525b4')
      box(u, 45, 85, 27, 7, iron, 'brick')
    })
    unit(g, 79, 197, h.look, tick < 6 ? tick : 0, 2)
    const factor = 1 + 0.055 * (lv - 1)
    label(g, 132, 127, h.name + ' Lv.' + lv, cream)
    label(
      g,
      132,
      147,
      '生命 ' + Math.round(h.hp * factor * (lib.gear.get(p.gear).effect === 'heart' ? 1.35 : 1)),
      mint,
    )
    label(g, 132, 165, '护甲 ' + Math.round(h.armor * 100) + '%')
    label(g, 132, 183, kindNames[h.kind] + ' ' + Math.round(h.power * factor))
    label(g, 132, 201, '范围 ' + h.range)
    words(g, h.desc, 36, 230, 177, white)
    label(
      g,
      36,
      266,
      lv === 13 ? '已达到等级上限' : '再获 ' + (4 - (totalStars(p) % 4)) + ' 星辉升级',
      sky,
    )
    ui.button(
      'reset-training',
      36,
      289,
      178,
      32,
      '返还本英雄训练点',
      () => {
        delete p.training[p.hero]
        this.save()
      },
      !a.some(Boolean),
      ['重分配训练点', '等级和其他英雄保持不变'],
      'back',
    )
    for (let i = 0; i < 3; i++) {
      const y = 139 + i * 55
      line(g, 247, y, 233, y, sea[a[i] ? 4 : 1], 2)
      line(g, 233, y, 233, 304, sea[a[i] ? 4 : 1], 2)
    }
    line(g, 233, 304, 250, 304, sea[3], 2)
    h.skills.forEach((s, i) => {
      const y = 112 + i * 55,
        rank = a[i],
        cost = heroSkillCost(rank),
        need = i === 3 && a[0] + a[1] + a[2] < 3
      section(g, 241, y, 372, 52)
      icon(g, 265, y + 26, s.icon, 2)
      label(g, 289, y + 15, (i === 3 ? '终极 · ' : '') + s.name, i === 3 ? cream : sky)
      pips(ui, 393, y + 15, rank)
      const cd = s.cd * (1 - 0.05 * (technologyLevels(p.tech).study || 0) - 0.04 * rank)
      label(g, 430, y + 15, cd.toFixed(1) + ' 秒', gray)
      label(g, 289, y + 35, s.desc, white)
      const text = need ? '需前置' : rank === 3 ? '已满级' : '强化 ' + cost
      ui.button(
        'train-' + i,
        538,
        y + 9,
        67,
        34,
        text,
        () => {
          if (train(p, i)) this.save()
        },
        need || rank === 3 || cost > points,
        [
          s.name + '   ' + rank + '/3',
          need ? '普通技能累计强化 3 次后可强化终极技能' : '技能均可直接施放',
          '强度 ' +
            Math.round(s.power * (1 + 0.18 * rank + 0.035 * (lv - 1))) +
            '   范围 ' +
            (s.radius + rank * 3),
          '每级基础强度 +18%  范围 +3  冷却 -4%',
        ],
      )
    })
  }
  tech(ui: Controls, back: () => void) {
    const { p } = this,
      { g } = ui,
      points = researchPoints(p)
    title(ui, '工坊科技树', back, '可用星辉 ' + points)
    const current = pageOf(ui, lib.tech.all, 9, this.techPage, (n) => {
      this.techPage = n
    })
    const learned = technologyLevels(p.tech)
    const nodes = current.map((_, i) => ({ x: 27 + (i % 3) * 201, y: 60 + Math.floor(i / 3) * 82 }))
    current.forEach((t, i) => {
      const { x, y } = nodes[i],
        r = p.tech[t.key] || 0,
        can = !t.requires || p.tech[t.requires] > 0
      const cost = techCost(r)
      if (t.requires && i >= 3 && t.requires === current[i - 3]?.key) {
        rect(g, x + 90, y - 14, 7, 15, iron[0])
        rect(g, x + 92, y - 14, 3, 15, can ? sea[4] : iron[3])
        diamond(g, x + 93, y - 7, 5, can ? sea[5] : iron[2], 4)
      }
      const req = t.requires && lib.tech.get(t.requires)
      const capped = (learned[t.effect] ?? 0) === 3
      const disabled = capped || points < cost || !can
      const { hot, held } = ui.register(
        'tech-' + t.key,
        x,
        y,
        186,
        69,
        () => {
          if (research(p, t.key)) this.save()
        },
        disabled,
        [
          t.name + '   ' + r + '/3',
          t.desc + ' / 级',
          !can && req ? '前置 · ' + req.name : capped ? '此效果已达到上限' : cost + ' 星辉升到下一级',
        ],
      )
      panel(
        g,
        x,
        y,
        186,
        69,
        held ? 'pressed' : !disabled && hot ? 'active' : !can ? 'disabled' : r ? 'stone' : 'button',
      )
      panel(g, x + 4, y + 4, 178, 61, 'dark')
      icon(g, x + 24, y + 24, t.icon, 2)
      label(g, x + 48, y + 16, t.name, r ? mint : can ? cream : gray)
      pips(ui, x + 143, y + 16, r)
      label(g, x + 48, y + 34, t.desc, can ? white : gray)
      label(
        g,
        x + 93,
        y + 53,
        capped ? '已精通' : !can ? '前置 · ' + (req && req.name) : '消耗 ' + cost + ' 星辉  ·  研习',
        r === 3 ? mint : disabled ? gray : cream,
        'center',
      )
    })
    label(g, 28, 314, '每级效果叠加。星辉来自战役最佳星级，普通与困难分别计分。', gray)
    ui.button(
      'reset-tech',
      470,
      298,
      143,
      33,
      '返还全部星辉',
      () => {
        p.tech = {}
        this.save()
      },
      points === totalStars(p),
      ['清空已研习的科技', '战役和英雄不受影响'],
      'back',
    )
  }
  gear(ui: Controls, back: () => void) {
    const p = this.p,
      g = ui.g,
      n = cleared(p)
    title(ui, '附魔台', back, '装备上限 1 / 1')
    const selection = lib.gear.get(p.gear)
    section(g, 26, 62, 192, 222)
    for (let i = 0; i < 5; i++) {
      const t = i * 1.257 + ui.time * 0.00062
      const x = 122 + Math.cos(t) * 66,
        y = 123 + Math.sin(t) * 35
      diamond(g, x, y, 3, '#9778d8', 3)
      rect(g, x, y - 1, 1, 1, '#fff9f2')
    }
    box(g, 122, 171, 40, 13, rock, 'brick')
    box(g, 122, 158, 32, 18, sea, 'plate')
    box(g, 122, 140, 38, 7, iron, 'plate')
    icon(g, 122, 104 + Math.round(Math.sin(ui.time / 400) * 3), selection.icon, 4)
    label(g, 122, 210, selection.name, cream, 'center', 24)
    words(g, selection.desc, 41, 242, 164, mint)
    pageOf(ui, lib.gear.all, 6, this.gearPage, (n) => {
      this.gearPage = n
    }).forEach((d, i) => {
      const x = 227 + (i % 2) * 196,
        y = 62 + Math.floor(i / 2) * 76
      const on = d === selection,
        locked = n < d.unlock
      const { hot, held } = ui.register(
        'equip-' + d.key,
        x,
        y,
        190,
        70,
        () => {
          p.gear = d.key
          this.save()
        },
        locked,
        [d.name, d.desc, locked ? '完成第 ' + d.unlock + ' 关解锁' : on ? '已装备' : '点按替换当前附魔'],
      )
      panel(g, x, y, 190, 70, held ? 'pressed' : locked ? 'disabled' : hot || on ? 'active' : 'button')
      panel(g, x + 6, y + 6, 44, 44, 'slot')
      icon(g, x + 28, y + 28, d.icon, 2)
      label(g, x + 57, y + 19, d.name, on ? cream : white)
      label(
        g,
        x + 57,
        y + 37,
        on ? '已装备' : locked ? '第 ' + d.unlock + ' 关解锁' : '点击装备',
        on ? mint : gray,
      )
      label(g, x + 95, y + 56, d.desc, white, 'center')
    })
    label(g, 28, 313, '一次只能携带一件附魔，替换免费，下一场战斗生效。', gray)
    ui.button('done', 481, 297, 132, 35, '确认装备', back, false, undefined, 'check', true)
  }
}
