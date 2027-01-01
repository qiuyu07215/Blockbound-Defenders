import {
  box,
  bronze,
  diamond,
  gold,
  iron,
  line,
  rect,
  rock,
  scarlet,
  shade,
  timber,
  type Ctx,
} from './ink'
import { shale, flame, bone } from './bestiary'
import { banner, gem, wheel } from './towers'

function cinders(g: Ctx, x: number, y: number, k: number) {
  for (let j = 0; j < 4; j++) {
    const d = (k + 3 * j) % 8
    rect(g, x - 8 + j * 5 + Math.round(Math.sin(k + j)), y - d * 3, 2, 3, flame[d < 4 ? 5 : 4])
  }
}
function caldera(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 32)
  for (let i = 0; i < 5; i++) box(g, x - 22 + i * 10, y - 6, 9, 10 + (i % 3) * 4, shale, 'stone', i)
  for (let j = 0; j < 4; j++) box(g, x, y - 5 - j * 6, 28 - j * 4, 7, shale, 'stone', j)
  box(g, x, y - 28, 14, 3, flame, 'leaf', k)
  for (let i = 0; i < 5; i++) {
    const h = 6 - Math.abs(i - 2)
    for (let j = 0; j < h; j++)
      rect(g, x - 4 + 2 * i - j, y - 28 + j * 5, 2, 6, flame[3 + ((k + 7 - j + i) % 6 === 0 ? 2 : 1)])
  }
  for (const j of [-1, 0, 1]) {
    const v = (k + j * 3 + 8) % 8
    rect(g, x + j * 5 - 1, y - 33 - v * 2, 3, 2 + v * 2, flame[4 + (j % 2)])
  }
  cinders(g, x, y - 47, k)
}
function grove(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 32)
  for (const s of [-1, 1]) {
    line(g, x, y - 23, x + 18 * s, y - 42, timber[0], 7)
    line(g, x, y - 27, x + 18 * s, y - 43, timber[3], 3)
  }
  box(g, x, y, 10, 42, timber, 'log')
  for (const dx of [-18, 18, 0]) {
    const u = x + dx,
      v = y - (dx ? 35 : 49)
    box(g, u, v, 17, 9, scarlet, 'leaf', k % 2)
    box(g, u, v - 8, 13, 6, flame, 'leaf', 2)
    box(g, u, v - 14, 8, 4, scarlet, 'leaf', 1)
    for (let j = 0; j < 3; j++) {
      const a = u - 10 + j * 9
      const d = 9 + j * 3
      line(g, a, v, a, v + d, scarlet[1], 2)
      diamond(g, a, v + d, 3, gold[k % 3 ? 4 : 5], 4)
    }
  }
  rect(g, x - 6, y - 19, 11, 14, timber[0])
  diamond(g, x, y - 12, 4, flame[3], 7)
}
function bones(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 34)
  for (let i = -3; i <= 3; i++) {
    const a = x + i * 10,
      v = y - 7 - Math.floor(i * 1.5)
    box(g, a, v, 7, 6, shale, 'stone')
    box(g, a, v - 5, 5, 4, bone, 'stone')
    if (i === 2 || i === 3) continue
    const h = 17 + (3 - Math.abs(i)) * 5
    for (const s of [-1, 1]) {
      line(g, a, v - 4, a + s * 5, v - h + 7, bone[1], 5)
      line(g, a - 1, v - 5, a + s * 5 - 1, v - h + 6, bone[4], 3)
      line(g, a + s * 5, v - h + 6, a + s * 2, v - h, bone[5], 3)
    }
  }
  box(g, x + 21, y - 13, 14, 14, bone, 'stone')
  box(g, x + 28, y - 9, 10, 7, bone, 'stone')
  for (let i = 0; i < 3; i++) rect(g, x + 22 + i * 4, y - 9, 2, 4, bone[5])
  rect(g, x + 16, y - 21, 7, 6, shale[0])
  rect(g, x + 18, y - 19, 3, 3, flame[3 + (k % 2)])
}
function hammer(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 34)
  box(g, x, y, 25, 6, shale, 'brick')
  for (const s of [-1, 1]) {
    box(g, x + 19 * s, y - 3, 6, 39, iron, 'brick')
    box(g, x + 19 * s, y - 39, 7, 8, bronze, 'plate')
    wheel(g, x + 19 * s, y - 24, bronze, k)
  }
  box(g, x, y - 40, 23, 7, shale, 'brick')
  box(g, x, y - 4, 13, 10, iron, 'plate')
  box(g, x, y - 13, 9, 3, flame, 'plate')
  const dy = k < 5 ? k * 3 : (7 - k) * 5
  box(g, x, y - 20 - dy, 6, 26 - dy, bronze, 'plate')
  box(g, x, y - 17 - dy, 12, 7, iron, 'plate')
  if (k < 2 || k === 7) cinders(g, x, y - 14, k)
}
function bunker(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 37)
  box(g, x, y, 30, 19, shale, 'brick')
  box(g, x, y - 16, 32, 5, bronze, 'plate')
  for (let s = -1; s <= 1; s++) {
    const u = x + s * 17,
      v = y - 20
    box(g, u, v, 10, 12, shale, 'brick')
    box(g, u, v - 12, 7, 6, iron, 'plate')
    box(g, u, v - 17, 5, 4, flame, 'stone')
    if (s !== 0) cinders(g, u, v - 15, k)
  }
  for (const s of [-1, 1]) {
    rect(g, x + s * 14 - 5, y - 10, 10, 4, shale[0])
    rect(g, x + s * 14 - 4, y - 10, 8, 1, gold[4])
    box(g, x + s * 25, y, 6, 14, rock, 'brick')
  }
  rect(g, x - 7, y - 15, 14, 16, shale[0])
  for (let i = -1; i <= 1; i++) rect(g, x + i * 4 - 1, y - 14, 3, 15, bronze[2])
}
function citadel(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 35)
  box(g, x, y, 30, 9, shale, 'brick')
  box(g, x, y - 8, 23, 29, bronze, 'brick')
  box(g, x, y - 35, 24, 6, shale, 'plate')
  for (const s of [-1, 1]) {
    box(g, x + s * 20, y - 4, 12, 37, shale, 'brick')
    box(g, x + s * 20, y - 40, 12, 5, bronze, 'plate')
    box(g, x + s * 20, y - 44, 7, 8, shale, 'brick')
    banner(g, x + 20 * s, y - 68, scarlet, k / 2)
    gem(g, x + s * 20, y - 24, 6, flame)
  }
  box(g, x, y - 40, 11, 12, iron, 'plate')
  gem(g, x, y - 54, 8, flame)
  rect(g, x - 7, y - 25, 14, 24, shale[0])
  for (let j = -1; j <= 1; j++) rect(g, x + j * 4 - 1, y - 23, 3, 22, flame[j === 0 ? 5 : 3 + (k % 2)])
}
export const redMarks = {
  caldera,
  thicket: grove,
  fissure: bones,
  forgeway: hammer,
  kiln: bunker,
  anvil: citadel,
}
