import {
  box,
  bronze,
  diamond,
  gold,
  iron,
  line,
  pal,
  poly,
  rect,
  rock,
  scarlet,
  sea,
  shade,
  stamp,
  timber,
  type Ctx,
  type Palette,
} from './ink'
import { extraTower } from './structures'
export const slate = pal('192231 1f3747 265167 34738b 52a1a8 81cfcb caf4cd')
export function banner(g: Ctx, x: number, y: number, p: Palette, phase = 0) {
  rect(g, x - 1, y - 2, 2, 19, timber[1])
  rect(g, x - 1, y, 1, 14, timber[5])
  rect(g, x - 2, y - 3, 4, 3, gold[4])
  rect(g, x - 1, y - 4, 2, 2, gold[6])
  for (let i = 0; i < 12; i++) {
    const v = y + Math.round(Math.sin(i * 0.55 + phase) * 1.3)
    const h = i < 8 ? 8 : 14 - i
    rect(g, x + 1 + i, v, 1, h, p[i < 4 ? 3 : i < 8 ? 2 : 4])
    rect(g, x + 1 + i, v, 1, 1, p[5])
    rect(g, x + 1 + i, v + h - 1, 1, 1, p[1])
    if (i > 1 && i < 7) rect(g, x + i + 1, v + 4 - Math.abs(i - 4), 1, 2, gold[5])
  }
}
export function gem(g: Ctx, x: number, y: number, r: number, p: Palette) {
  const h = Math.round(r * 1.6)
  poly(
    g,
    [
      [x, y - h],
      [x + r, y - 1],
      [x + r - 1, y + 4],
      [x, y + h],
      [x - r, y + 2],
      [x - r, y - 2],
    ],
    p[1],
  )
  poly(
    g,
    [
      [x, y - h],
      [x + r - 1, y],
      [x - 1, y + 3],
      [x - r + 1, y - 1],
    ],
    p[4],
  )
  poly(
    g,
    [
      [x - 1, y + 2],
      [x + r - 1, y - 1],
      [x, y + h - 1],
    ],
    p[3],
  )
  poly(
    g,
    [
      [x - r + 1, y - 1],
      [x, y - h + 1],
      [x - 1, y + 2],
      [x, y + h - 2],
    ],
    p[5],
  )
  line(g, x - 1, y - h + 4, x - 3, y - 2, p[6], 2)
  rect(g, x + 1, y, 2, 1, p[6])
}
export function wheel(g: Ctx, x: number, y: number, p: Palette, k = 0) {
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + (k * Math.PI) / 8
    const dx = Math.round(Math.cos(a) * 7),
      dy = Math.round(Math.sin(a) * 7)
    rect(g, x + dx - 2, y + dy - 2, 4, 4, p[0])
    rect(g, x + dx - 1, y + dy - 2, 3, 3, p[i > 4 ? 5 : 3])
  }
  for (let j = -6; j <= 6; j++) {
    const d = Math.min(6, 10 - Math.abs(j))
    rect(g, x - d, y + j, d * 2 + 1, 1, p[j < 0 ? 4 : 2])
  }
  rect(g, x - 4, y - 4, 9, 9, p[1])
  rect(g, x - 3, y - 3, 7, 7, p[0])
  rect(g, x - 2, y - 2, 5, 5, p[4])
  rect(g, x - 2, y - 2, 4, 2, p[6])
}
export function foot(g: Ctx, x: number, y: number, lv: number, p: Palette = rock) {
  box(g, x, y, 17 + lv, 5, p, 'brick')
  box(g, x, y - 4, 16 + lv, 3, lv >= 3 ? iron : p, 'plate')
  if (lv > 1)
    for (const dx of [-14, 14, 0]) {
      const dy = dx ? 0 : 6
      box(g, x + dx, y + dy, 5, 6, p, 'brick')
      box(g, x + dx, y + dy - 6, 5, 2, lv === 4 ? gold : iron, 'plate')
    }
}
function watch(g: Ctx, lv: number, a: number) {
  const x = 48,
    y = 76
  foot(g, x, y, lv)
  const h = 13 + lv * 2
  box(g, x, y - 7, 13, h, lv >= 3 ? rock : timber, lv >= 3 ? 'brick' : 'plank')
  const deck = y - 7 - h
  for (const i of [-1, 1]) {
    line(g, x + i * 2, y - 2, x + i * 12, deck + 3, timber[0], 4)
    line(g, x + i * 2, y - 3, x + i * 12, deck + 2, timber[4], 2)
    box(g, x + i * 12, y - 6, 3, h + 1, lv > 2 ? iron : timber, 'log')
  }
  box(g, x, y, 3, h + 1, timber, 'log')
  box(g, x, deck + 3, 19, 3, timber, 'plank')
  box(g, x, deck, 20, 3, lv > 1 ? iron : timber, 'plate')
  box(g, x, deck - 3, 16, 9, timber, 'log')
  for (const i of [-1, 1]) {
    const xx = x + i * 13
    box(g, xx, deck - 1, 3, 12, timber, 'log')
    box(g, xx, deck - 6, 3, 3, gold, 'plate')
  }
  box(g, x, deck - 12, 22, 3, timber, 'plank')
  const roof = lv === 1 ? bronze : slate
  for (let j = 0; j < 4 + lv; j++) {
    const r = 21 - j * (lv < 3 ? 3 : 2)
    box(g, x, deck - 15 - j * 2, r, 2, roof, 'plate')
  }
  box(g, x, deck - 23 - 2 * lv, 5, 3, lv > 2 ? gold : timber, 'plate')
  if (lv >= 2) banner(g, x, deck - 34 - 2 * lv, scarlet, a)
  if (lv >= 3)
    for (const dx of [-17, 17]) {
      box(g, x + dx, deck - 13, 4, 6, iron, 'plate')
      gem(g, x + dx, deck - 21, 3, lv === 4 ? gold : sea)
    }
  const v = deck - 1
  // Ivory bow limbs, wound cord and a moving nock.
  const ivory = pal('42271c 6b442b b99058 dcb77a f0d299 fde7b2 fffadc')
  for (const i of [-1, 1]) {
    line(g, x, v + 2, x + i * 8, v - 1, ivory[0], 5)
    line(g, x + i * 8, v - 1, x + i * 10, v - 6, ivory[0], 4)
    line(g, x, v + 1, x + i * 8, v - 2, ivory[4], 3)
    line(g, x + i * 8, v - 2, x + i * 10, v - 6, ivory[6], 2)
    line(g, x + i * 10, v - 6, x, v - a - 4, ivory[3])
  }
  rect(g, x - 1, v - a - 9, 3, 16, iron[0])
  rect(g, x, v - a - 9, 1, 16, ivory[5])
  diamond(g, x, v + 6 - a, 4, iron[0], 5)
  diamond(g, x, v + 6 - a, 3, ivory[6], 4)
  if (lv === 4) gem(g, x, y - 6, 4, sea)
}
function machine(g: Ctx, lv: number, a: number) {
  const x = 48,
    y = 76
  foot(g, x, y, lv, iron)
  box(g, x, y - 6, 14, 15 + lv, iron, 'plate')
  for (const i of [-1, 1]) {
    box(g, x + i * 13, y - 6, 5, 15, bronze, 'plate')
    box(g, x + i * 13, y - 12, 6, 4, iron, 'plate')
    box(g, x + i * 13, y - 21, 5, 4, iron, 'log')
  }
  box(g, x, y - 20, 18, 4, bronze, 'plate')
  box(g, x, y - 24, 16, 3, iron, 'plate')
  wheel(g, x, y - 9, bronze, a)
  const top = y - 27
  const core = lv >= 3 ? gold : bronze
  if (lv > 1) {
    for (const i of [-1, 1]) {
      const px = x + i * 14
      box(g, px, top, 4, 14, iron, 'plate')
      for (let j = 0; j < 3; j++) box(g, px, top - j * 4, 5, 2, core, 'plate')
      box(g, px, top - 14, 4, 4, scarlet, 'plate')
    }
  }
  if (lv > 2) box(g, x, top, 11, 10, iron, 'brick')
  const cy = top - (lv > 2 ? 10 : 0)
  for (let j = 0; j < 3; j++) box(g, x, cy - j * 3, 10 - j, 3, j === 1 ? scarlet : core, 'plate')
  gem(g, x, cy - 16 - a, 8, scarlet)
  if (lv === 4)
    for (const i of [-1, 1]) {
      line(g, x + i * 6, cy - 8, x + i * 12, cy - 20, iron[1], 4)
      gem(g, x + i * 12, cy - 22, 4, scarlet)
    }
  if (a)
    for (const i of [-1, 1]) {
      line(g, x + i * 3, cy - 14, x + i * 11, cy - 11 - a, scarlet[5])
      line(g, x + i * 11, cy - 11 - a, x + i * 14, top - 18, gold[6])
    }
}
export function tower(g: Ctx, x: number, y: number, key: string, lv: number, a = 0, scale = 1) {
  stamp(
    g,
    'tower' + key + lv + ':' + a,
    x - 48 * scale,
    y - 76 * scale,
    96,
    96,
    (u) => {
      shade(u, 48, 77, 24)
      drawTower(u, key, lv, a)
    },
    scale,
  )
}
export function drawTower(u: Ctx, key: string, lv: number, a = 0) {
  if (key === 'bow') watch(u, lv, a)
  else if (key === 'red') machine(u, lv, a)
  else extraTower(u, key, lv, a)
}
