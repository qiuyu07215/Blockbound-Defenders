import './style.css'
import { surface } from './assets/ink'
import { heroSheet, attackSheet, groundSheet, marksSheet } from './view/sheets'
import { artSample } from './view/sample'

import { rect, type Ctx } from './assets/ink'
import { icon, imported } from './assets/icons'
import { tower } from './assets/towers'
import { unit } from './assets/units'
import { landmark } from './assets/landmarks'
import { regions, outcrop } from './assets/strata'
import { tree } from './assets/land'
import { FieldView } from './view/field'
import { Battle } from './core/battle'
import { setup } from './core/state'
import { lib } from './data/library'
import { Art } from './assets/library'
import { label, panel, tip, cream } from './view/ui'

const chapterNames = lib.chapters
const nav = document.querySelector('nav')!
const main = document.querySelector('main')!
const items = [
  ...Object.keys(imported),
  'pause',
  'fast',
  'play',
  'plus',
  'close',
  'up',
  'back',
  'next',
  'down',
  'check',
  'minus',
]
const available = lib.towers.all.map((t) => t.style)
const creatures = [
  ...lib.heroes.all.map((h) => h.look),
  'forge-guard',
  'web-guard',
  'barracks-guard',
  ...lib.enemies.all.filter((e) => !e.boss && e.key !== 'giant').map((e) => e.look),
]
function grid(g: Ctx, x: number, y: number, w: number, h: number) {
  rect(g, x, y, w - 2, h - 2, '#414452')
  for (let j = 0; j < h - 2; j += 8)
    for (let i = 0; i < w - 2; i += 8)
      if (((i + j) / 8) % 2)
        rect(g, x + i, y + j, Math.min(w - i - 2, 8), Math.min(h - j - 2, 8), '#484b59')
}
function towerSheet() {
  const p = surface(520, available.length * 94 + 28)
  for (let j = 0; j < 4; j++) label(p, 170 + 100 * j, 13, '等级 ' + (j + 1), cream, 'center')
  available.forEach((key, i) => {
    const y = 28 + i * 94
    label(p, 10, y + 42, lib.towers.get(key).name)
    label(p, 10, y + 59, key, cream)
    for (let j = 0; j < 4; j++) {
      grid(p, 120 + j * 100, y, 98, 94)
      tower(p, 169 + j * 100, y + 78, key, j + 1, i % 3)
    }
  })
  return p
}
function unitSheet(big = false) {
  const list = big ? ['giant', ...lib.enemies.all.filter((e) => e.boss).map((e) => e.look)] : creatures
  const h = big ? 100 : 57,
    w = big ? 100 : 75
  const p = surface(130 + 6 * w, list.length * h + 24)
  for (const [j, s] of ['迈步', '前移', '换步', '后移', '蓄力', '出击'].entries())
    label(p, 130 + w * j + w / 2, 12, s, cream, 'center')
  list.forEach((key, i) => {
    const y = 24 + h * i
    label(p, 12, y + 15, key, cream)
    label(
      p,
      12,
      y + 33,
      lib.enemies.has(key)
        ? lib.enemies.get(key).name
        : lib.heroes.has(key)
          ? lib.heroes.get(key).name
          : '守卫',
    )
    for (let j = 0; j < 6; j++) {
      grid(p, 130 + j * w, y, w, h)
      unit(p, 130 + w * j + w / 2, y + (big ? 84 : 44), key, j)
    }
  })
  return p
}
function iconSheet() {
  const p = surface(640, Math.ceil(items.length / 8) * 46)
  items.forEach((key, i) => {
    const x = (i % 8) * 80,
      y = Math.floor(i / 8) * 46
    grid(p, x, y, 80, 46)
    icon(p, x + 39, y + 13, key)
    label(p, x + 39, y + 34, key, cream, 'center')
  })
  return p
}
function controlSheet() {
  const p = surface(520, 144)
  const modes = ['stone', 'dark', 'slot', 'button', 'active', 'pressed', 'disabled'] as const
  modes.forEach((mode, i) => {
    panel(p, i * 74, 0, 72, 32, mode)
    label(p, i * 74 + 36, 16, mode, cream, 'center')
  })
  tip(p, 16, 48, ['符文祭坛', '魔法群攻', '等级 1', '建造需要 100 晶石'])
  return p
}
function materials() {
  const p = surface(960, Math.ceil(Art.entries.length / 3) * 148)
  Art.entries.forEach((e, i) => {
    const x = (i % 3) * 320,
      y = Math.floor(i / 3) * 148
    grid(p, x, y, 320, 148)
    rect(p, x + 102, y + 27, 68, 68, '#e1d7bc')
    for (const [dx, dy, size] of [
      [22, 49, 16],
      [65, 49, 32],
      [136, 61, 64],
      [244, 72, 128],
    ])
      Art.icon(p, x + dx, y + dy, e.key, size)
    label(p, x + 9, y + 111, e.key, cream)
    label(p, x + 9, y + 130, e.id + '   ' + e.sizes.join(' / '))
  })
  return p
}
const views: Record<string, () => Ctx> = {
  样板: () => {
    const p = surface()
    artSample()(p, 6)
    return p
  },
  物品: iconSheet,
  素材库: materials,
  塔楼: towerSheet,
  单位: unitSheet,
  首领: () => unitSheet(true),
  技能: heroSheet,
  攻击: attackSheet,
  方块: groundSheet,
  地标: marksSheet,
  控件: controlSheet,
}
function mapSheet(ch: number) {
  const list = lib.levels.all.filter((l) => l.chapter === ch)
  const p = surface(1280, Math.ceil(list.length / 2) * 384)
  for (const [i, l] of list.entries()) {
    const field = new FieldView(new Battle(setup(l.key, false, l.seed)))
    const cell = surface()
    field.paint(cell, 12, false)
    const x = (i % 2) * 640,
      y = Math.floor(i / 2) * 384
    panel(p, x, y, 640, 24, 'dark')
    label(
      p,
      x + 15,
      y + 12,
      l.index +
        1 +
        '  ' +
        l.name +
        '    ' +
        l.waves.length +
        ' 波    ' +
        l.routes.length +
        ' 路    ' +
        l.pads.length +
        ' 个塔位',
      cream,
    )
    p.drawImage(cell.canvas, x, y + 24)
  }
  if (list.length % 2) {
    const x = 640,
      y = p.canvas.height - 384
    const theme = list[0].biome ?? 0,
      region = regions[theme]
    panel(p, x, y, 640, 24, 'dark')
    label(p, x + 15, y + 12, chapterNames[ch] + '    地标与岩层    1×', cream)
    rect(p, x, y + 24, 640, 360, region.liquid[1])
    for (const [idx, l] of list.entries()) {
      const u = x + 10 + idx * 124
      grid(p, u, y + 36, 122, 130)
      landmark(p, l.landmark, u + 60, y + 127, 12)
      label(p, u + 60, y + 151, l.name, cream, 'center')
    }
    for (let i = 0; i < 6; i++) {
      const u = x + 10 + i * 104
      grid(p, u, y + 178, 102, 104)
      if (theme) outcrop(p, u + 50, y + 263, theme, i)
      else tree(p, u + 50, y + 263, i)
    }
    for (const [i, key] of (['floor', 'wall', 'trail', 'bridge', 'liquid'] as const).entries()) {
      const u = x + 12 + i * 124
      label(p, u + 54, y + 310, ['地表', '岩壁', '道路', '栈桥', '河谷'][i], cream, 'center')
      for (const [j, c] of region[key].entries()) rect(p, u + j * 16, y + 328, 16, 28, c)
    }
  }
  return p
}
for (const [i, ch] of chapterNames.entries())
  if (lib.levels.all.some((l) => l.chapter === i)) views[ch] = () => mapSheet(i)
let pen: Ctx
let zoom = 1
function show(k: number) {
  zoom = k
  main.replaceChildren(pen.canvas)
  pen.canvas.style.width = pen.canvas.width * k + 'px'
  nav
    .querySelectorAll('button')
    .forEach((b) => (b.disabled = b.textContent === k + '×' || b.textContent === pen.canvas.title))
}
function view(name: string) {
  pen = views[name]()
  pen.canvas.title = name
  show(zoom)
}
for (const key of Object.keys(views)) {
  const b = document.createElement('button')
  b.textContent = key
  b.onclick = () => view(key)
  nav.append(b)
}
for (const k of [1, 2, 3, 4]) {
  const b = document.createElement('button')
  b.textContent = k + '×'
  b.onclick = () => show(k)
  nav.append(b)
}
const a = document.createElement('a')
a.href = './'
a.textContent = '游戏'
nav.append(a)
Promise.all([
  Art.prepare(),
  document.fonts.load('12px "Fusion Pixel 12px Proportional SC"', '方块守卫者'),
]).then(() => view('样板'))
