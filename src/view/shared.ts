import { label, panel, cream, textWidth, white, gray, sky } from './ui'
import { stamp, rect, rock, soil, box, type Ctx } from '../assets/ink'
import { icon } from '../assets/icons'
import { unit, unitHeight } from '../assets/units'
import type { Controls } from './controls'
import { lib } from '../data/library'
import type { Profile } from '../core/save'

export function words(
  g: Ctx,
  text: string,
  x: number,
  y: number,
  w: number,
  color = white,
  height = 15,
) {
  let row = ''
  for (const ch of text) {
    if (ch === '\n' || textWidth(row + ch) > w) {
      const carry = '。！、，；：？'.includes(ch) ? row.slice(-1) : ''
      label(g, x, y, carry ? row.slice(0, -1) : row, color)
      y += height
      row = carry
    }
    if (ch !== '\n') row += ch
  }
  if (row) label(g, x, y, row, color)
  return y
}
export function interior(g: Ctx) {
  stamp(g, 'vault', 0, 0, 640, 360, (p) => {
    rect(p, 0, 0, 640, 360, '#271f23')
    for (let i = -1; i < 25; i++)
      for (let j = -1; j < 22; j++) {
        const x = j * 32 + (i % 2) * 16,
          y = i * 16,
          k = (i * i + 13 * j * j + 21 * i * j) % 11
        box(p, x, y + 12, 16, 14, k > 8 ? soil : rock, k % 4 ? 'stone' : 'brick', Math.abs(k))
      }
    rect(p, 0, 0, 640, 360, '#100e1bd6')
  })
}
export function title(ui: Controls, text: string, back: () => void, desc?: string) {
  const g = ui.g
  interior(g)
  panel(g, 12, 9, 616, 342)
  panel(g, 17, 14, 606, 332, 'dark')
  ui.button('back', 24, 20, 62, 25, '返回', back, false, undefined, 'back')
  label(g, 320, 32, text, cream, 'center', 24)
  if (desc) label(g, 610, 33, desc, gray, 'right')
  rect(g, 23, 50, 594, 1, '#1c1c2b')
  rect(g, 23, 51, 594, 1, '#686871')
}
export function section(g: Ctx, x: number, y: number, w: number, h: number) {
  panel(g, x, y, w, h, 'slot')
  rect(g, x + 3, y + 3, w - 6, h - 6, '#292937')
}
export function stars(g: Ctx, x: number, y: number, count: number) {
  for (let i = 0; i < 3; i++) {
    g.globalAlpha = i < count ? 1 : 0.26
    icon(g, x + 16 * i, y, 'star')
  }
  g.globalAlpha = 1
}
export function enemyKeys(map: string) {
  const l = lib.levels.get(map)
  return Array.from(new Set(l.waves.flatMap((w) => w.groups.map((g) => g.enemy))))
}
export function enemyTile(
  ui: Controls,
  id: string,
  x: number,
  y: number,
  width: number,
  key: string,
  action: () => void,
  hint: string[],
) {
  const e = lib.enemies.get(key),
    g = ui.g
  const { hot, held } = ui.register(id, x, y, width, 38, action, false, hint)
  panel(g, x, y, width - 1, 38, held ? 'pressed' : hot ? 'active' : 'dark')
  g.save()
  g.beginPath()
  g.rect(x + 2, y + 2, width - 5, 34)
  g.clip()
  const h = unitHeight(e.look)
  unit(g, x + Math.floor(width / 2) + 1, y + (h > 60 ? h - 18 : Math.max(34, h - 1)), e.look, 0)
  g.restore()
  if (e.boss) rect(g, x + 3, y + 35, width - 7, 2, '#f79156')
}
export function warnings(p: Profile) {
  const deck = p.builds[p.active]
  const flags: string[] = []
  for (const r of ['对空', '阻挡', '控制'] as const)
    if (!deck.some((key) => lib.towers.get(key).roles.includes(r))) flags.push(r)
  return flags.length ? '缺少' + flags.join('、') + '能力' : '对空、阻挡和控制齐备'
}
export function caption(g: Ctx, x: number, y: number, key: string) {
  label(g, x, y, lib.towers.has(key) ? lib.towers.get(key).name : key, sky)
}
// The chapter game fits a page per category. An installed pack can add more.
export function pageOf<T>(
  ui: Controls,
  items: T[],
  limit: number,
  page: number,
  setPage: (n: number) => void,
) {
  const n = Math.ceil(items.length / limit)
  if (n < 2) return items
  page = Math.max(0, Math.min(n - 1, page))
  ui.button('page-prev', 95, 20, 25, 25, '', () => setPage(page - 1), page === 0, ['上一页'], 'back')
  label(ui.g, 144, 32, page + 1 + ' / ' + n, cream, 'center')
  ui.button('page-next', 168, 20, 25, 25, '', () => setPage(page + 1), page + 1 >= n, ['下一页'], 'next')
  return items.slice(page * limit, (page + 1) * limit)
}
