import {
  box,
  bronze,
  gold,
  iron,
  line,
  moss,
  rect,
  rock,
  scarlet,
  sea,
  shade,
  timber,
  stamp,
  pal,
  type Ctx,
  type Palette,
} from './ink'
import { banner, gem, wheel } from './towers'
import type { SiteKind } from '../data/types'
export function leaf(g: Ctx, x: number, y: number, r: number, h: number, p: Palette, k: number) {
  box(g, x, y, r, h, p, 'leaf', k)
  for (let i = -r; i < r; i += 2) {
    const v = y + Math.floor((r - Math.abs(i)) / 2)
    if ((i + r + k) % 7 < 3) rect(g, x + i, v - 2, 2, 3, p[i < 0 ? 2 : 1])
    if ((i + r + k * 3) % 9 < 2) rect(g, x + i, v - h, 2, 1, p[i < 0 ? 5 : 3])
  }
}
const forest = pal('102b22 1b422a 265931 387d32 579633 80b23b aed645')
export function tree(g: Ctx, x: number, y: number, k: number, p = k % 2 ? forest : moss, scale = 1) {
  stamp(
    g,
    'tree' + k + p[2],
    x - 40 * scale,
    y - 80 * scale,
    80,
    96,
    (u) => {
      paintTree(u, k, p)
    },
    scale,
  )
}
export function paintTree(u: Ctx, k: number, p = k % 2 ? forest : moss) {
  const ht = k % 3 === 0 ? 31 : 25
  shade(u, 40, 80, 22)
  box(u, 40, 80, 6, ht, timber, 'log', k)
  line(u, 37, 72, 30, 63, timber[1], 4)
  line(u, 38, 72, 31, 63, timber[3], 2)
  if (k % 3 === 2) {
    leaf(u, 40, 62, 22, 12, p, k)
    leaf(u, 40, 53, 16, 15, p, k + 1)
    leaf(u, 40, 39, 10, 13, p, k + 3)
  } else {
    leaf(u, 50, 80 - ht - 4, 15, 13, p, k)
    leaf(u, 28, 80 - ht, 14, 15, p, k + 1)
    leaf(u, 46, 86 - ht, 16, 14, p, k + 2)
    leaf(u, 37, 70 - ht, 17, 16, p, k + 3)
  }
}

export function gateHouse(g: Ctx, x: number, y: number, p: Palette = sea) {
  shade(g, x, y, 21)
  for (const i of [-1, 1]) {
    box(g, x + i * 13, y + i * 4, 6, 24, rock, 'brick')
    box(g, x + i * 13, y + i * 4 - 21, 7, 5, p, 'plate')
    box(g, x + i * 13, y + i * 4 - 26, 5, 3, rock, 'brick')
  }
  line(g, x - 13, y - 29, x + 13, y - 21, rock[0], 7)
  line(g, x - 13, y - 31, x + 13, y - 23, rock[4], 5)
  rect(g, x - 4, y - 31, 9, 10, timber[0])
  banner(g, x + 13, y - 42, p)
}

export function sign(g: Ctx, x: number, y: number, right = true) {
  shade(g, x, y, 9)
  box(g, x, y, 3, 13, timber, 'log')
  rect(g, x - 9, y - 18, 18, 11, timber[0])
  rect(g, x - 8, y - 17, 16, 9, timber[3])
  rect(g, x - 8, y - 17, 16, 1, timber[5])
  rect(g, x - 5, y - 13, 10, 2, gold[6])
  for (const i of [-1, 1]) line(g, x + (right ? 5 : -5), y - 12, x, y - 12 + 4 * i, gold[6], 2)
}

export function fixture(g: Ctx, x: number, y: number, kind: SiteKind, active: boolean, t: number) {
  shade(g, x, y, 16)
  if (kind === 'mine') {
    box(g, x, y, 12, 5, rock, 'stone')
    box(g, x + 3, y - 4, 8, 8, rock, 'stone')
    for (const dx of [-8, 0, 8]) gem(g, x + dx, y - 7 + Math.abs(dx) * 0.35, 4, active ? gold : moss)
  } else if (kind === 'ruin') {
    box(g, x, y, 12, 6, rock, 'brick')
    box(g, x - 6, y - 3, 6, active ? 18 : 10, rock, 'brick')
    if (active) {
      box(g, x, y - 16, 10, 5, timber, 'plank')
      banner(g, x, y - 34, sea)
    }
  } else if (kind === 'cache') {
    box(g, x, y, 12, 10, timber, 'plank')
    box(g, x, y - (active ? 16 : 10), 13, 4, bronze, 'plate')
    rect(g, x - 2, y - 7, 4, 6, gold[5])
  } else if (kind === 'bridge') {
    box(g, x, y, 9, 7, timber, 'log')
    wheel(g, x, y - 6, active ? gold : bronze, active ? t % 4 : 0)
    if (active) rect(g, x - 6, y + 2, 13, 2, sea[5])
  } else if (kind === 'relay') {
    box(g, x, y, 12, 6, iron, 'plate')
    box(g, x, y - 6, 9, 5, bronze, 'plate')
    gem(g, x, y - 15, 5, active ? scarlet : iron)
  } else if (kind === 'fork') sign(g, x, y, !active)
  else {
    for (const i of [-1, 1]) box(g, x + i * 8, y, 3, 19, timber, 'log')
    rect(g, x - 10, y - 19, 21, 3, timber[1])
    const offset = active ? 2 : 0
    box(g, x + offset, y - 7, 6, 8, gold, 'plate')
    box(g, x + offset, y - 5, 7, 3, bronze, 'plate')
    if (active) {
      rect(g, x - 2, y - 4, 4, 3, gold[6])
      for (const d of [-1, 1]) line(g, x + 11 * d, y - 18, x + 16 * d, y - 21, gold[6], 2)
    }
  }
}
