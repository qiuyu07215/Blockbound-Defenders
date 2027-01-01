import {
  box,
  bronze,
  diamond,
  gold,
  ice,
  indigo,
  iron,
  line,
  rect,
  rock,
  sea,
  shade,
  timber,
  type Ctx,
} from './ink'
import { shale, bone } from './bestiary'
import { shard } from './strata'
import { wheel } from './towers'

function grotto(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 36)
  for (let j = 0; j < 4; j++) box(g, x - 24 + j * 16, y - 4, 14, 13 + (j % 3) * 6, shale, 'stone', j)
  for (const [dx, h, w] of [
    [19, 37, 6],
    [-9, 43, 10],
    [6, 31, 8],
    [-17, 26, 7],
  ]) {
    shard(g, x + dx, y - 9, h, w, dx < 0 ? sea : ice, Math.floor(dx / 3))
  }
  for (let i = 0; i < 6; i++) {
    const u = x + Math.sin((i * 8 + k) * 0.8) * (17 + i * 3),
      v = y - 7 - ((k + 3 * i) % 8) * 4
    rect(g, u, v, 2, 2, gold[5])
    rect(g, u, v - 1, 1, 1, gold[6])
  }
}
function lock(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 33)
  box(g, x, y - 4, 25, 29, shale, 'brick')
  for (const s of [-1, 1]) {
    box(g, x + s * 19, y, 9, 35, rock, 'brick')
    box(g, x + s * 19, y - 34, 10, 4, bronze, 'plate')
    box(g, x + s * 20, y - 38, 5, 4, shale, 'brick')
  }
  rect(g, x - 12, y - 24, 24, 26, shale[0])
  for (let i = 0; i < 5; i++) {
    const u = x - 11 + 5 * i
    rect(g, u, y - 24, 3, 25, sea[3])
    rect(g, u, y - 20 + ((k + i) % 8), 2, 8, sea[5])
    rect(g, u + 1, y - 24, 2, 12, iron[2])
  }
  rect(g, x - 13, y - 25, 26, 4, timber[2])
  for (let j = 0; j < 5; j++)
    diamond(g, x - 8 + j * 4, y + 1 + ((j + k) % 3), 6, j % 2 ? sea[4] : ice[5], 2)
  wheel(g, x, y - 31, bronze, k)
}
function archive(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 31)
  box(g, x, y, 27, 7, shale, 'brick')
  for (const s of [-1, 1]) {
    const a = x + s * 13
    box(g, a, y - 9, 12, 32, timber, 'plank')
    for (let i = 0; i < 3; i++) {
      rect(g, a - 10, y - 34 + 8 * i, 21, 7, timber[0])
      for (let j = 0; j < 6; j++) {
        const p = [bronze, sea, indigo, iron, gold, rock][(j + 2 * i + 3 * s + 6) % 6]
        const u = a - 9 + j * 3,
          v = y - 33 + 8 * i
        rect(g, u, v, 2, 6, p[3])
        rect(g, u, v + 1, 2, 1, p[5])
      }
    }
    box(g, a, y - 40, 14, 4, shale, 'brick')
  }
  box(g, x, y + 3, 9, 16, bronze, 'plate')
  for (const s of [-1, 1]) {
    const a = x + s * 5,
      v = y - 13
    box(g, a, v, 8, 3, bone, 'plank')
    for (let j = 0; j < 3; j++) line(g, a - 4, v - 6 + j * 2, a + 2, v - 5 + j * 2, bone[2])
  }
  diamond(g, x, y - 26 + Math.floor(Math.sin(k * 0.78) * 2), 4, ice[5], 6)
}
function winch(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 38)
  for (let i = 0; i < 9; i++) {
    const a = x - 31 + i * 7
    line(g, a, y - i, a + 4, y - i + 7, timber[1], 4)
    line(g, a - 1, y - i, a + 4, y - i + 6, timber[4], 2)
  }
  for (const dy of [-1, 5]) line(g, x - 32, y + dy, x + 31, y + dy - 9, iron[4], 2)
  for (const s of [-1, 1]) {
    box(g, x + 16 * s, y - 3, 5, 41, bronze, 'plate')
    line(g, x + 16 * s, y - 33, x, y - 40, iron[2], 4)
  }
  box(g, x, y - 40, 23, 6, bronze, 'plate')
  wheel(g, x, y - 40, iron, k)
  const v = y - 24 + (k < 4 ? k : 7 - k)
  line(g, x, y - 39, x, v, iron[1], 2)
  box(g, x, v + 4, 8, 10, bronze, 'stone', 2)
  const a = x - 13 + 3 * k
  box(g, a, y - 2, 12, 9, iron, 'plate')
  for (const dx of [-7, 1, 6]) box(g, a + dx, y - 10, 5, 4, bronze, 'stone')
  for (const dx of [-5, 5]) diamond(g, a + dx, y + 1, 3, iron[0], 3)
}
function shrine(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 32)
  box(g, x, y, 26, 6, shale, 'brick')
  for (const s of [-1, 1]) {
    const a = x + s * 17
    box(g, a, y - 5, 10, 35, shale, 'brick')
    for (const h of [9, 32, 39]) box(g, a, y - h, 11, 4, sea, 'plate')
    box(g, a, y - 42, 9, 6, shale, 'brick')
    shard(g, a, y - 47, 11, 4, ice)
  }
  box(g, x, y - 33, 16, 9, bronze, 'brick')
  box(g, x, y - 2, 12, 8, sea, 'plate')
  for (const r of [12, 9, 6, 4]) diamond(g, x, y - 21, r, [12, 6].includes(r) ? sea[3] : shale[1], r)
  const eye = y - 21 + Math.round(Math.sin(k * 0.785))
  diamond(g, x, eye, 5, ice[5], 8)
  rect(g, x - 1, eye - 4, 3, 10, ice[0])
}
export const deepMarks = { drift: grotto, sluice: lock, vault: archive, rail: winch, sanctum: shrine }
