import {
  box,
  bronze,
  diamond,
  gold,
  iron,
  line,
  moss,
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
import { banner, wheel } from './towers'
import { skyMarks } from './skyborn'
import { redMarks } from './furnaces'
import { deepMarks } from './relics'
function windmill(g: Ctx, x: number, y: number, frame: number) {
  const a = ((Math.floor(frame / 4) % 12) * Math.PI) / 24
  shade(g, x, y, 23)
  box(g, x, y, 17, 12, rock, 'brick')
  box(g, x, y - 12, 15, 23, timber, 'plank')
  for (let n = 0; n < 6; n++) box(g, x, y - 35 - n * 3, 19 - 2 * n, 3, scarlet, 'plate')
  box(g, x, y - 53, 5, 3, timber, 'log')
  for (const i of [-1, 1]) {
    box(g, x + 14 * i, y - 7, 3, 26, timber, 'log')
    rect(g, x + i * 9 - 2, y - 18, 5, 6, timber[0])
    rect(g, x + i * 9 - 1, y - 17, 3, 4, gold[4])
  }
  rect(g, x - 3, y - 5, 7, 10, timber[0])
  rect(g, x - 2, y - 4, 5, 9, timber[3])
  for (let i = 0; i < 4; i++) {
    const q = a + (i * Math.PI) / 2,
      c = Math.cos(q),
      s = Math.sin(q),
      v = y - 26
    line(g, x, v, x + 24 * c, v + 24 * s, timber[0], 3)
    line(g, x, v, x + 24 * c, v + 24 * s, timber[5])
    for (let k = 7; k <= 23; k++)
      line(g, x + k * c, v + k * s, x + k * c - s * 5, v + k * s + c * 5, k % 5 ? rock[6] : timber[4], 2)
  }
  box(g, x, y - 24, 4, 4, bronze, 'plate')
}

function shingle(g: Ctx, x: number, y: number, r: number, p: Palette) {
  for (let j = 0; j < 6; j++) {
    const w = r - j * 2
    box(g, x, y - j * 3, w, 3, p, 'plate')
    line(g, x - w + 1, y - 3 * j, x - 1, y - 3 * j + Math.floor(w / 2) - 1, p[j % 2 ? 4 : 5])
  }
}
function light(g: Ctx, x: number, y: number, phase: number) {
  rect(g, x - 3, y - 4, 7, 9, timber[0])
  rect(g, x - 2, y - 3, 5, 6, gold[3])
  rect(g, x - 2, y - 3, 4, phase % 3 ? 5 : 4, gold[phase % 2 ? 5 : 6])
  rect(g, x, y - 3, 1, 6, bronze[2])
  rect(g, x - 3, y - 1, 7, 1, bronze[2])
}
function lodge(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 30)
  box(g, x, y, 23, 7, rock, 'brick')
  box(g, x, y - 7, 20, 21, timber, 'plank')
  for (const c of [-1, 1]) {
    box(g, x + 18 * c, y, 4, 26, timber, 'log')
    light(g, x + 10 * c, y - 11, k)
  }
  box(g, x, y - 2, 4, 13, timber, 'log')
  box(g, x, y + 6, 6, 3, rock, 'brick')
  shingle(g, x, y - 26, 25, moss)
  box(g, x + 10, y - 36, 4, 16, rock, 'brick')
  box(g, x + 10, y - 51, 5, 2, iron, 'plate')
  for (let j = 0; j < 3; j++) {
    const h = (k + j * 3) % 8
    diamond(g, x + 10 + h, y - 54 - h * 2, 1 + Math.floor(h / 2), h > 5 ? '#e2e6ce' : '#b8c3ad', 2)
  }
  for (let j = 0; j < 3; j++) box(g, x + 21 + j * 4, y + 6, 5, 6, timber, 'log', j)
  box(g, x + 26, y + 1, 5, 6, timber, 'log')
}
function bazaar(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 35)
  box(g, x + 8, y - 10, 19, 19, timber, 'plank')
  shingle(g, x + 8, y - 28, 22, sea)
  banner(g, x + 8, y - 54, scarlet, k * 0.65)
  for (const sign of [-1, 1]) box(g, x - 5 + 20 * sign, y, 3, 24, timber, 'log')
  for (let j = 0; j < 9; j++) {
    const u = x - 27 + 5 * j,
      p = j % 2 ? rock : scarlet
    for (let i = 0; i < 10; i++) rect(g, u, y - 28 + i, 5, 3, p[i % 3 ? 4 : 5])
    rect(g, u, y - 16, 5, 4, p[2])
    rect(g, u, y - 17, 5, 3, p[3])
  }
  for (let i = 0; i < 3; i++) {
    const u = x - 17 + i * 13
    box(g, u, y + 6, 9, 9, timber, 'plank')
    for (let j = 0; j < 5; j++)
      box(
        g,
        u + ((j % 3) - 1) * 3,
        y - 4 - Math.floor(j / 3) * 3,
        3,
        3,
        [scarlet, moss, gold][i],
        'plain',
      )
  }
}
function minehead(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 37)
  for (let i = 0; i < 5; i++) box(g, x - 25 + i * 12, y - 12, 11, 23 + (i % 3) * 5, rock, 'stone', i)
  rect(g, x - 14, y - 25, 29, 29, '#221d23')
  rect(g, x - 10, y - 21, 21, 19, '#120e19')
  for (const s of [-1, 1]) {
    box(g, x + s * 16, y, 5, 35, timber, 'log')
    line(g, x + s * 15, y - 15, x + s * 3, y - 28, timber[0], 5)
    line(g, x + s * 15, y - 15, x + s * 3, y - 28, timber[4], 3)
  }
  rect(g, x - 23, y - 33, 47, 7, timber[0])
  rect(g, x - 22, y - 32, 45, 4, timber[4])
  for (let j = 0; j < 4; j++)
    line(g, x - 10 - j * 5, y - 2 + j * 3, x + 9 - j * 5, y - 2 + j * 3, timber[1], 3)
  for (const q of [-5, 5]) line(g, x + q, y - 3, x + q - 21, y + 9, iron[5], 2)
  for (const s of [-1, 1]) box(g, x + 21 + s * 6, y - 18, 3, 28, timber, 'log')
  wheel(g, x + 22, y - 40, bronze, k % 2)
  light(g, x - 14, y - 18, k)
  box(g, x - 10, y + 5, 9, 7, iron, 'plate')
  for (const i of [-4, 1, 5]) box(g, x - 10 + i, y - 3, 4, 4, bronze, 'stone')
}
function rigging(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 34)
  diamond(g, x, y + 2, 32, rock[1], 11)
  diamond(g, x, y + 3, 25, '#222330', 8)
  for (let j = -1; j <= 1; j++) diamond(g, x + j * 5, y + 5 - j * 2, 7, sea[2], 3)
  for (const j of [-1, 1]) {
    box(g, x + j * 26, y - 7 * j, 11, 11, rock, 'stone')
    for (const side of [-1, 1]) box(g, x + j * 26 + side * 6, y - 7 * j, 3, 37, timber, 'log')
  }
  for (let i = 0; i < 14; i++) {
    const u = x - 26 + 4 * i,
      v = y - 10 + Math.round(Math.sin((i * Math.PI) / 13) * 7) - i
    line(g, u - 2, v - 1, u + 3, v + 4, timber[1], 4)
    line(g, u - 2, v - 2, u + 3, v + 3, timber[i % 3 === 0 ? 5 : 4], 3)
    for (const s of [-1, 1]) {
      if (i % 2 === 0) line(g, u + s * 3, v + s * 3, u + s * 3, v - 14 + s * 3, bronze[2])
      rect(g, u + s * 3, v - 15 + s * 3, 4, 2, timber[1])
      rect(g, u + s * 3, v - 16 + s * 3, 4, 1, timber[5])
    }
  }
  banner(g, x + 26, y - 54, sea, k / 2)
}
function ramparts(g: Ctx, x: number, y: number, k: number) {
  shade(g, x, y, 37)
  box(g, x, y - 9, 28, 26, rock, 'brick')
  for (const s of [-1, 1]) {
    const u = x + s * 21
    box(g, u, y, 12, 39, rock, 'brick')
    box(g, u, y - 37, 14, 4, timber, 'plank')
    for (const i of [-1, 0, 1]) box(g, u + 8 * i, y - 40, 4, 6, rock, 'brick')
    light(g, u, y - 22, k)
    banner(g, u, y - 59, scarlet, k * 0.72)
  }
  rect(g, x - 9, y - 20, 19, 22, timber[1])
  for (let n = -2; n <= 2; n++) rect(g, x + n * 4 - 1, y - 18, 3, 20, timber[n % 2 ? 3 : 4])
  for (const j of [-15, -4]) rect(g, x - 10, y + j, 21, 3, iron[1])
  box(g, x, y - 29, 11, 9, rock, 'plate')
  diamond(g, x, y - 27, 4, scarlet[4], 6)
}
const landmarks: Record<string, (g: Ctx, x: number, y: number, k: number) => void> = {
  pine: lodge,
  village: bazaar,
  pit: minehead,
  ravine: rigging,
  bastion: ramparts,
  ...deepMarks,
  ...redMarks,
  ...skyMarks,
}
export function paintLandmark(g: Ctx, key: string, x: number, y: number, k: number) {
  if (key === 'mill') return windmill(g, x, y, k * 4)
  landmarks[key]?.(g, x, y, k)
}
export function landmark(g: Ctx, key: string, x: number, y: number, t: number) {
  const k = key === 'mill' ? Math.floor(t / 4) % 12 : Math.floor(t / 8) % 8
  stamp(g, 'landmark-' + key + '-' + k, x - 56, y - 87, 112, 112, (u) =>
    paintLandmark(u, key, 56, 87, k),
  )
}
