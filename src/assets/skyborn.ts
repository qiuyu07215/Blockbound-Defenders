import {
  box,
  bronze,
  diamond,
  gold,
  ice,
  indigo,
  iron,
  line,
  poly,
  rect,
  sea,
  shade,
  timber,
  type Ctx,
  type Palette,
} from './ink'
import { dusk } from './bestiary'
import { banner, gem } from './towers'
import { shard } from './strata'

const bob = [0, 1, 2, 1, 0, -1, -2, -1]
function ferry(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 32)
  for (const s of [-1, 1]) box(g, x + s * 27, y + 3, 5, 21, dusk, 'brick')
  y += bob[k] - 4
  for (let j = 0; j < 5; j++) {
    const u = x + (j - 2) * 13,
      v = y - Math.abs(j - 2) * 3
    box(g, u, v, 11, 11, timber, 'plank', j)
    box(g, u, v - 10, 12, 2, bronze, 'plate')
    if (j % 2) gem(g, u, v, 4, sea)
  }
  box(g, x - 1, y - 11, 4, 48, timber, 'log')
  banner(g, x - 1, y - 66, indigo, k * 0.7)
  for (let j = 0; j < 13; j++) {
    const w = 7 + Math.min(11, j * 2)
    const u = x + Math.floor((12 - j) / 3) + bob[k]
    const v = y - 54 + 2 * j
    rect(g, u - w, v, w * 2, 2, ice[j === 4 || j === 9 ? 3 : 4])
    rect(g, u - w + 1, v, w - 2, 2, ice[j === 4 || j === 9 ? 4 : 5])
    rect(g, u + w - 3, v, 3, 2, sea[3])
    if (j > 2 && j < 10) rect(g, u - 2, v, 4, 2, bronze[4])
  }
  line(g, x - 21, y - 29, x + 21, y - 29, timber[2], 3)
  line(g, x - 20, y - 30, x + 20, y - 30, timber[5])
  for (const sign of [-1, 1]) {
    line(g, x + 20 * sign, y - 29, x + 27 * sign, y - 17, gold[2])
    box(g, x + 27 * sign, y - 15, 5, 6, sea, 'plate')
  }
}
function mirror(g: Ctx, x: number, y: number, s: number, p: Palette, k: number) {
  box(g, x, y, 17, 6, dusk, 'brick')
  box(g, x, y - 6, 11, 4, gold, 'plate')
  box(g, x, y - 9, 7, 8, iron, 'brick')
  const cy = y - 32 + bob[k]
  const a = x - 13,
    b = x + 13
  poly(
    g,
    [
      [a, cy - 11 - 4 * s],
      [x, cy - 20],
      [b, cy - 11 + 4 * s],
      [b, cy + 11 + 4 * s],
      [x, cy + 20],
      [a, cy + 11 - 4 * s],
    ],
    dusk[0],
  )
  poly(
    g,
    [
      [a + 1, cy - 10 - 4 * s],
      [x, cy - 19],
      [b - 1, cy - 10 + 4 * s],
      [b - 1, cy + 10 + 4 * s],
      [x, cy + 19],
      [a + 1, cy + 10 - 4 * s],
    ],
    gold[3],
  )
  for (let i = -10; i <= 10; i++) {
    const v = Math.floor((i * s) / 3),
      h = 15 - Math.floor(Math.abs(i) * 0.5)
    rect(g, x + i, cy + v - h, 1, h * 2, p[i * s < 0 ? 3 : 2])
    rect(g, x + i, cy + v - h, 1, 2, p[5])
    rect(g, x + i, cy + v + h - 3, 1, 3, p[4])
    const gleam = ((k * 5 + i + 50) % 40) - 20
    if (Math.abs(gleam) < h - 3) rect(g, x + i, cy + v - gleam, 1, 2, p[5])
  }
  gem(g, x, cy, 4, p)
}
function mirrors(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 36)
  mirror(g, x + 17, y - 10, 1, indigo, k)
  mirror(g, x - 16, y, -1, ice, (k + 4) % 8)
  for (const i of [-1, 0, 1])
    shard(g, x + 9 + 7 * i, y + 5, 9 + (i + 1) * 4, 4, i === 1 ? ice : indigo, 4 * i)
}
function observatory(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 33)
  for (const s of [-1, 1]) box(g, x + s * 21, y - 4, 9, 13, dusk, 'brick')
  box(g, x, y, 23, 12, iron, 'brick')
  box(g, x, y - 11, 23, 3, gold, 'plate')
  box(g, x, y - 13, 12, 15, dusk, 'brick')
  box(g, x, y - 27, 15, 3, bronze, 'plate')
  const cy = y - 44
  // The near arc crosses in front of the stone axis, the far arc behind.
  for (const half of [-1, 1]) {
    if (half === 1) gem(g, x, cy, 9, ice)
    for (const tilt of [-1, 1]) {
      for (let j = 0; j < 32; j++) {
        const angle = (j: number) => Math.PI * (j / 32 + (half === 1 ? 0 : 1))
        const u = (a: number) => Math.round(26 * Math.cos(a))
        const v = (a: number) => Math.round(11 * Math.sin(a) + tilt * u(a) * 0.37)
        const a = angle(j),
          b = angle(j + 1)
        line(g, x + u(a), cy + v(a) + 1, x + u(b), cy + v(b) + 1, bronze[1], 2)
        line(
          g,
          x + u(a),
          cy + v(a),
          x + u(b),
          cy + v(b),
          tilt === 1 ? gold[half > 0 ? 4 : 2] : iron[half > 0 ? 5 : 3],
          2,
        )
        if (j + (half > 0 ? 0 : 32) === (k * 8 + tilt * 12 + 64) % 64)
          box(g, x + u(a), cy + v(a), 5, 5, tilt > 0 ? sea : indigo, 'plate')
      }
    }
  }
  for (const s of [-1, 1]) box(g, x + 17 * s, y, 5, 8, bronze, 'plate')
}
function waystones(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 36)
  for (const j of [0, 1, -1, 2, -2]) {
    const u = x + j * 14,
      v = y + Math.abs(j) * 4 - 10,
      h = 52 - 12 * Math.abs(j)
    box(g, u, v, 11, h, dusk, 'brick', j + 2)
    box(g, u, v - h + 2, 11, 4, bronze, 'plate')
    box(g, u, v + 1, 12, 5, iron, 'brick')
    const p = j % 2 ? sea : indigo
    for (const s of [-1, 1]) {
      const len = Math.floor((h - 6) / 6)
      for (let i = 0; i < len; i++) {
        const l = (i + j + k + 8) % 8 < 3 ? 5 : 3
        const t = v - h + 5 + i * 6
        line(g, u, t, u + 4 * s, t + 2, p[l], 2)
        line(g, u + 4 * s, t + 2, u + 4 * s, t + 4, p[l])
      }
    }
    gem(g, u, v - h - 7 + bob[(j + k + 8) % 8], 4, p)
  }
  box(g, x, y + 5, 15, 7, iron, 'plate')
  diamond(g, x, y - 3, 11, sea[3])
  diamond(g, x, y - 3, 7, sea[5])
}
function crown(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 40)
  box(g, x, y - 4, 33, 10, dusk, 'brick')
  for (let n = 0; n < 4; n++) box(g, x, y + 9 - n * 4, 15 + n * 2, 3, iron, 'brick')
  const v = y - 36
  for (let u = -20; u <= 20; u++) {
    const h = 26 - Math.floor(Math.abs(u) * 0.6)
    rect(g, x + u, v - h, 1, h * 2, dusk[0])
    rect(g, x + u, v - h, 1, 2, indigo[4])
    rect(g, x + u, v + h - 2, 1, 2, indigo[4])
    for (let j = 0; j < 2; j++) {
      const b = ((k * 4 + u * 3 + 117 + j * 16) % 32) - 16
      if (Math.abs(b) < h - 3) rect(g, x + u, v + b, 1, 2, dusk[2 + j])
    }
  }
  for (const s of [-1, 1]) {
    const u = x + 23 * s
    box(g, u, y - 4, 12, 43, dusk, 'brick')
    for (const i of [12, 44]) box(g, u, y - i, 13, 4, bronze, 'plate')
    box(g, u, y - 39, 7, 14, iron, 'plate')
    shard(g, u, y - 51, 19, 7, indigo, 3 * s)
    for (let j = 0; j < 3; j++) box(g, x + (17 - j * 6) * s, y - 45 - j * 5, 8, 6, iron, 'brick')
    gem(g, u, y - 27, 5, sea)
  }
  gem(g, x, y - 60, 8, gold)
  for (let j = 0; j < 7; j++) {
    const phase = (k + 2 * j) % 8
    diamond(g, x - 14 + 5 * j, y - 17 - phase * 4, phase === 4 ? 2 : 1, indigo[phase < 4 ? 5 : 4], 1)
  }
}
export const skyMarks = { aurora: ferry, mirrors, observatory, waystones, crown }
