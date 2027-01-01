import {
  box,
  bronze,
  diamond,
  gold,
  ice,
  indigo,
  iron,
  line,
  moss,
  oval,
  pal,
  rect,
  rock,
  scarlet,
  sea,
  timber,
  type Ctx,
  type Palette,
} from './ink'
import { shield } from './units'
import { foot, banner, gem, wheel, slate } from './towers'

const obsidian = pal('100e1d 21182a 31243c 47304b 65425b 88617c c09cb5')
const ivory = pal('432b2b 815649 967459 b59978 d8c299 f1e3be fffbe0')
function roof(g: Ctx, x: number, y: number, r: number, p: Palette, n: number) {
  for (let i = 0; i < n; i++) box(g, x, y - 3 * i, r - 2 * i, 3, p, 'plate')
}
function windowSlot(g: Ctx, x: number, y: number, p: Palette) {
  rect(g, x - 4, y - 8, 8, 10, p[0])
  rect(g, x - 3, y - 7, 6, 8, p[2])
  rect(g, x - 2, y - 6, 4, 6, p[4])
  rect(g, x - 1, y - 6, 2, 4, p[6])
  rect(g, x - 4, y, 8, 2, iron[1])
}
function brace(g: Ctx, x: number, y: number, h: number, p: Palette, lv: number) {
  box(g, x, y, 4, h, p, 'brick')
  box(g, x, y - h, 5, 3, lv > 2 ? gold : iron, 'plate')
  if (lv === 4) box(g, x, y - 3, 5, 3, gold, 'plate')
}
function sparks(g: Ctx, x: number, y: number, p: Palette, t: number, count = 5) {
  for (let i = 0; i < count; i++) {
    const a = (i * 6.28) / count + t * 0.25
    const u = x + Math.round(Math.cos(a) * 13),
      v = y + Math.round(Math.sin(a) * 6) - (i % 2) * 6
    diamond(g, u, v, 2, p[i % 2 ? 4 : 6], 2)
  }
}
function forge(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l)
  box(g, 48, 69, 16, 17, rock, 'brick')
  box(g, 48, 53, 19, 4, iron, 'plate')
  const height = 14 + l * 4
  box(g, 58, 49, 7, height, rock, 'brick')
  box(g, 58, 49 - height, 9, 4, iron, 'plate')
  diamond(g, 58, 46 - height, 6, scarlet[1])
  diamond(g, 58, 46 - height, 4, scarlet[4 + (a % 2)])
  box(g, 41, 50, 10, 9, iron, 'plate')
  box(g, 41, 41, 14, 4, iron, 'plate')
  for (const d of [-1, 1]) {
    const x = 48 + d * 14
    box(g, x, 69, 5, 15, bronze, 'plate')
    box(g, x, 55, 6, 4, iron, 'plate')
    if (l >= 2) wheel(g, x, 61, bronze, a)
  }
  rect(g, 40, 58, 16, 15, iron[0])
  rect(g, 42, 60, 12, 12, scarlet[2])
  rect(g, 43, 62, 10, 10, scarlet[4])
  rect(g, 44, 66, 8, 6, gold[5])
  for (let i = 0; i < 3; i++) rect(g, 42 + i * 5, 58, 2, 11 - a * 2, iron[1])
  if (l > 1) box(g, 40, 37, 5, 6, bronze, 'plate')
  if (l > 2) {
    banner(g, 34, 24, scarlet, a)
    box(g, 48, 54, 9, 4, bronze, 'plate')
  }
  if (l === 4) {
    gem(g, 48, 49, 5, sea)
    box(g, 60, 29, 6, 3, gold, 'plate')
  }
}
function rune(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l, obsidian)
  box(g, 48, 68, 18, 4, indigo, 'plate')
  diamond(g, 48, 65, 16, obsidian[1])
  diamond(g, 48, 65, 13, indigo[5])
  diamond(g, 48, 65, 11, obsidian[2])
  const h = 17 + l * 4
  box(g, 48, 60, 9, h, rock, 'brick')
  box(g, 48, 60 - h, 11, 4, indigo, 'plate')
  for (const i of [-1, 1]) {
    if (l > 1) brace(g, 48 + i * 15, 68, 10 + l * 2, obsidian, l)
    if (l >= 3) gem(g, 48 + i * 15, 45, 4, indigo)
    line(g, 48, 56, 48 + i * 6, 49, indigo[5], 2)
    line(g, 48 + i * 6, 49, 48, 42, indigo[4], 2)
  }
  rect(g, 47, 42 - a, 2, 15, indigo[6])
  if (l === 4) {
    box(g, 48, 24, 6, 4, gold, 'plate')
    gem(g, 48, 15, 5, indigo)
  }
  sparks(g, 48, 53 - a * 2, indigo, a, 3 + l)
}
function frost(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l, slate)
  box(g, 48, 71, 15, 11, timber, 'log')
  for (let i = 0; i < 5; i++) {
    const r = 20 - 3 * i
    box(g, 48, 60 - i * 4, r, 4, i % 2 === 0 ? ice : slate, 'plate')
    if (i % 2 === 0) box(g, 48, 57 - i * 4, r + 1, 2, ice, 'plain')
  }
  windowSlot(g, 48, 71, gold)
  for (const i of [-1, 1]) {
    box(g, 48 + i * 12, 71, 3, 14, timber, 'log')
    if (l > 1) gem(g, 48 + i * 15, 55 - i * 3, 4, ice)
    if (l === 4) {
      brace(g, 48 + i * 20, 68, 22, slate, l)
      gem(g, 48 + i * 20, 36, 5, ice)
    }
  }
  if (l > 2) {
    box(g, 48, 40, 9, 7, ice, 'stone')
    box(g, 48, 33, 11, 3, slate, 'plate')
  }
  gem(g, 48, (l > 2 ? 22 : 34) - a, 5, ice)
  sparks(g, 48, 43, ice, a, l + 2)
}
function bolt(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l)
  box(g, 48, 70, 15, 14 + l * 2, rock, 'brick')
  const y = 55 - l * 2
  for (const i of [-1, 1]) {
    box(g, 48 + i * 13, 70, 4, 15 + l * 2, timber, 'log')
    if (l > 1) brace(g, 48 + i * 13, 69, 9 + l * 2, iron, l)
  }
  windowSlot(g, 48, 67, bronze)
  box(g, 48, y, 20, 4, timber, 'plank')
  box(g, 48, y - 4, 19, 4, iron, 'plate')
  box(g, 48, y - 8, 10, 7, bronze, 'plate')
  const u = 48 + a * 2,
    v = y - 16 - a
  line(g, u - 21, v + 6, u + 10, v + 13, timber[0], 6)
  line(g, u - 21, v + 5, u + 10, v + 12, bronze[4], 3)
  line(g, u - 11, v - 11, u + 20, v + 18, timber[0], 6)
  line(g, u - 11, v - 11, u + 20, v + 18, timber[5], 3)
  line(g, u + 19, v + 18, u + 21, v - 7, ivory[5])
  line(g, u - 11, v - 11, u + 21, v - 7, ivory[5])
  line(g, u - 21, v + 13, u + 21, v - 7, iron[1], 4)
  line(g, u - 21, v + 12, u + 21, v - 8, iron[5], 2)
  diamond(g, u - 21, v + 12, 6, iron[1], 5)
  diamond(g, u - 21, v + 11, 5, iron[6], 4)
  if (l >= 3) {
    wheel(g, 64, 55, bronze, a)
    banner(g, 63, 17, slate, a)
  }
  if (l === 4) {
    wheel(g, 33, 55, gold, a)
    gem(g, 48, 62, 4, scarlet)
  }
}
function lava(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l, obsidian)
  box(g, 48, 69, 14, 17, obsidian, 'brick')
  box(g, 48, 53, 18, 5, bronze, 'plate')
  box(g, 48, 48, 11, 6 + l * 2, obsidian, 'brick')
  const y = 42 - l * 2
  for (let i = -1; i <= 1; i++) {
    const x = 48 + i * 11
    rect(g, x - 2, 55 - Math.abs(i) * 4, 5, 16, scarlet[2])
    rect(g, x - 1, 55 - Math.abs(i) * 4, 3, 13 + a, gold[3])
    rect(g, x, 55 - Math.abs(i) * 4, 1, 9, gold[5])
    if (l >= 2 && i) brace(g, x + i * 5, 69, 18 + l * 2, obsidian, l)
  }
  box(g, 48, y, 16, 5, obsidian, 'plate')
  diamond(g, 48, y - 4, 13, scarlet[4])
  diamond(g, 48, y - 4, 9, gold[4])
  for (let i = -1; i <= 1; i++) {
    const x = 48 + i * 7,
      h = 11 + l * 2 - 6 * Math.abs(i) + ((a + i + 4) % 3) * 2
    for (let j = 0; j < h; j += 2) {
      const dx = (Math.floor(j / 4) % 3) - 1 + (j > h * 0.5 ? a : 0)
      const r = Math.max(1, Math.round((1 - j / h) * 6))
      rect(g, x + dx - r, y - 6 - j, 2 * r, 3, scarlet[j < h / 2 ? 3 : 4])
      if (r > 1) rect(g, x + dx - r + 1, y - 6 - j, 2 * r - 3, 3, gold[j < h / 2 ? 5 : 3])
      if (r > 3) rect(g, x + dx - 2, y - 6 - j, 2, 3, gold[6])
    }
  }
  if (l > 2) for (const i of [-1, 1]) gem(g, 48 + i * 16, 39, 4, scarlet)
  if (l === 4) windowSlot(g, 48, 65, gold)
}
function voidTower(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l, obsidian)
  box(g, 48, 69, 14, 5, indigo, 'plate')
  box(g, 48, 64, 12, 4, obsidian, 'brick')
  for (const i of [-1, 1]) {
    for (let j = 0; j < 4 + l; j++) {
      const u = j < 3 ? 11 + j * 3 : 17 - (j - 2) * 2
      box(g, 48 + i * u, 60 - j * 5, 5, 6, j === 2 ? indigo : obsidian, 'plate')
    }
    if (l >= 3) gem(g, 48 + i * 10, 23, 4, sea)
  }
  gem(g, 48, 45 - a * 2, 9, indigo)
  if (l >= 2) box(g, 48, 68, 5, 7, obsidian, 'plate')
  if (l === 4) gem(g, 48, 14, 6, indigo)
  sparks(g, 48, 42, sea, a, 4 + l)
}
function beam(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l, ivory)
  box(g, 48, 69, 16, 6, sea, 'plate')
  for (const i of [-1, 1]) {
    brace(g, 48 + i * 12, 64, 16 + 3 * l, ivory, l)
    if (l >= 3) brace(g, 48 + i * 20, 66, 11, ivory, l)
  }
  const h = 46 - 3 * l
  box(g, 48, h, 19, 4, gold, 'plate')
  roof(g, 48, h - 4, 17, sea, 4)
  rect(g, 46, h - 2, 4, 64 - h, sea[4])
  rect(g, 47, h - 2, 2, 64 - h, sea[6])
  gem(g, 48, 52 - a, 6, sea)
  if (l >= 2) gem(g, 48, h - 20, 5, gold)
  if (l === 4) for (const i of [-1, 1]) gem(g, 48 + 20 * i, 46, 4, sea)
}
function brew(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l)
  box(g, 48, 69, 16, 15, timber, 'log')
  box(g, 48, 54, 18, 3, timber, 'plank')
  roof(g, 48, 51, 21, indigo, 6)
  box(g, 48, 33, 7, 4, indigo, 'plate')
  box(g, 52, 29, 5, 4, indigo, 'plate')
  box(g, 56, 25, 3, 3, gold, 'plate')
  windowSlot(g, 44, 68, moss)
  box(g, 57, 73, 7, 7, iron, 'plate')
  diamond(g, 57, 66, 7, moss[5])
  for (let j = 0; j < 3; j++) rect(g, 53 + j * 4, 65 - ((j * 5 + a * 2) % 14), 2, 3, moss[6])
  if (l >= 2) {
    box(g, 34, 50, 6, 16, rock, 'brick')
    box(g, 34, 34, 6, 4, bronze, 'plate')
  }
  if (l >= 3) {
    for (const d of [-1, 1]) {
      line(g, 48 + d * 18, 49, 48 + d * 18, 58, timber[1])
      gem(g, 48 + d * 18, 58, 4, d > 0 ? sea : moss)
    }
  }
  if (l === 4) {
    banner(g, 33, 14, moss, a)
    gem(g, 49, 35, 5, moss)
  }
}
function web(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l, obsidian)
  box(g, 48, 68, 16, 5, rock, 'stone')
  const h = 20 + l * 3
  for (const i of [-1, 1]) {
    const x = 48 + i * 15
    box(g, x, 64, 4, h, timber, 'log')
    line(g, x, 67 - h, x + i * 6, 61 - h, timber[2], 4)
    if (l >= 2) brace(g, x, 68, 10, rock, l)
    if (l >= 3) gem(g, x + i * 5, 58 - h, 4, scarlet)
  }
  const v = 61 - h / 2 - a
  for (const n of [5, 10, 15])
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        line(g, 48 + i * n, v, 48, v + j * n, iron[4])
        if (n === 15) line(g, 48, v, 48 + i * n, v + j * n, iron[5])
      }
  for (let j = 0; j < 3; j++) box(g, 41 + j * 7, 67, 5, 5 + (j % 2) * 3, ivory, 'stone')
  box(g, 48, v + 2, 8, 7, obsidian, 'plate')
  for (const i of [-1, 1]) {
    rect(g, 47 + i * 3, v - 2, 2, 2, scarlet[4])
    rect(g, 47 + i * 3, v + 1, 1, 3, ivory[5])
  }
  if (l === 4) gem(g, 48, 23, 5, indigo)
}
function mushroom(g: Ctx, x: number, y: number, r: number, h: number, p: Palette) {
  box(g, x, y, Math.ceil(r * 0.44), h, ivory, 'stone')
  box(g, x, y - h + 5, r - 1, 4, ivory, 'brick')
  box(g, x, y - h + 1, r + 1, 6, p, 'plate')
  box(g, x, y - h - 5, r - 3, 5, p, 'plain')
  box(g, x, y - h - 10, Math.ceil(r * 0.55), 3, p, 'plate')
  for (const d of [-1, 1]) {
    box(g, x + d * Math.floor(r * 0.56), y - h, 3, 3, ivory, 'plain')
    diamond(g, x + d * 4, y - h - 12, 3, ivory[6])
  }
}
function fungus(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l, moss)
  mushroom(g, 48, 67, 17, 17 + 3 * l + a, scarlet)
  if (l >= 2) mushroom(g, 34, 72, 8, 10, bronze)
  if (l >= 3) mushroom(g, 62, 73, 9, 14, indigo)
  if (l === 4) gem(g, 48, 21 - a, 6, moss)
  sparks(g, 48, 50 - a * 4, moss, a, l + 2)
}
function barracks(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l)
  box(g, 48, 69, 18, 17, ivory, 'brick')
  box(g, 48, 53, 20, 3, timber, 'plank')
  roof(g, 48, 50, 22, bronze, 6)
  box(g, 48, 32, 12, 4, gold, 'plate')
  rect(g, 42, 58, 12, 16, timber[0])
  rect(g, 44, 60, 8, 14, timber[2])
  for (let j = 0; j < 3; j++) rect(g, 44 + j * 3, 60, 1, 12, timber[5])
  for (const d of [-1, 1]) {
    if (l > 1) brace(g, 48 + d * 16, 69, 18, iron, l)
    if (l > 2) {
      line(g, 48 + d * 16, 55, 48 + d * 16, 27, timber[0], 3)
      gem(g, 48 + d * 16, 25, 4, iron)
    }
  }
  shield(g, 48, 53, scarlet)
  if (l > 1) banner(g, 48, 14, scarlet, a)
  if (l === 4) {
    gem(g, 48, 36, 5, gold)
    for (const d of [-1, 1]) shield(g, 48 + 16 * d, 61, sea)
  }
}
function echo(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l, slate)
  box(g, 48, 69, 13, 18, obsidian, 'brick')
  for (const i of [-1, 1]) {
    const x = 48 + 13 * i
    box(g, x, 66, 4, 21 + 3 * l, slate, 'plate')
    box(g, x, 45 - l * 3, 4, 4, sea, 'plate')
    if (l > 1) brace(g, x + 5 * i, 69, 14, slate, l)
    if (l > 2) gem(g, x, 39 - l * 3, 4, sea)
  }
  const y = 47 - a
  for (const j of [11, 9, 7, 5, 3])
    oval(g, 48, y, j, j, [iron[6], sea[3], obsidian[2], sea[3], slate[0]][(11 - j) / 2])
  box(g, 48, 68, 6, 7, sea, 'plate')
  if (l >= 2) gem(g, 48, 31, 5, indigo)
  if (l === 4) {
    box(g, 48, 26, 12, 4, sea, 'plate')
    gem(g, 48, 16, 6, sea)
  }
}
function beacon(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l, ivory)
  for (let i = 0; i < 4; i++) box(g, 48, 69 - i * 4, 18 - i * 3, 4, i % 2 ? gold : ivory, 'plate')
  const h = 11 + l * 3
  box(g, 48, 53, 6, h, ivory, 'brick')
  box(g, 48, 53 - h, 10, 4, gold, 'plate')
  for (const d of [-1, 1]) {
    if (l > 1) brace(g, 48 + 13 * d, 63, 13, ivory, l)
    if (l > 2) gem(g, 48 + 13 * d, 42, 4, gold)
    if (l === 4) line(g, 48 + 13 * d, 42, 48, 26, gold[6])
  }
  const y = 40 - h - a
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 + a * 0.1
    line(
      g,
      48 + Math.cos(angle) * 7,
      y + Math.sin(angle) * 7,
      48 + Math.cos(angle) * 11,
      y + Math.sin(angle) * 11,
      gold[4],
      2,
    )
  }
  gem(g, 48, y, 6, gold)
}
function star(g: Ctx, l: number, a: number) {
  foot(g, 48, 76, l, indigo)
  for (let i = 0; i < 3; i++) box(g, 48, 69 - i * 5, 19 - 3 * i, 5, i % 2 ? gold : obsidian, 'plate')
  const y = 42 - l * 2 - a
  // A brass orrery with inclined rails and a rotating four-point lens.
  function ring(side: number, front: boolean) {
    for (let i = 0; i < 48; i++) {
      const t = (i * Math.PI) / 48 + (front ? 0 : Math.PI)
      const x = 48 + Math.round(Math.cos(t) * 23),
        v = y + Math.round(Math.sin(t) * 9 + side * Math.cos(t) * 12)
      rect(g, x - 1, v - 1, 3, 3, gold[1])
      rect(g, x - 1, v - 1, 2, 2, gold[front ? 4 : 3])
      if (i % 12 === a) rect(g, x - 1, v - 1, 2, 2, ivory[6])
    }
  }
  for (const s of [-1, 1]) {
    const x = 48 + s * 13
    if (l >= 2) {
      box(g, x, 62, 5, 10, indigo, 'brick')
      box(g, x, 52, 5, 3, gold, 'plate')
    }
    if (s > 0 || l >= 3) ring(s, false)
  }
  box(g, 48, 56, 6, 6, indigo, 'plate')
  diamond(g, 48, y, 10, indigo[2], 19)
  diamond(g, 48, y, 19, indigo[4], 7)
  gem(g, 48, y, 8, ice)
  diamond(g, 48, y, 3, ivory[6], 11)
  diamond(g, 48, y, 10, ivory[6], 2)
  for (const s of [-1, 1]) {
    if (s > 0 || l >= 3) ring(s, true)
    if (l >= 2) gem(g, 48 + s * 20, y + 10 * s, 4, indigo)
  }
  if (l >= 3) box(g, 48, 67, 6, 6, gold, 'plate')
  if (l === 4) {
    gem(g, 48, 12, 5, gold)
    sparks(g, 48, 32, ice, a)
    for (const s of [-1, 1]) {
      gem(g, 48 + 20 * s, 19, 4, sea)
      gem(g, 48 + 20 * s, 50, 3, gold)
    }
  }
}
export function extraTower(g: Ctx, key: string, l: number, a: number) {
  switch (key) {
    case 'forge':
      forge(g, l, a)
      break
    case 'rune':
      rune(g, l, a)
      break
    case 'frost':
      frost(g, l, a)
      break
    case 'bolt':
      bolt(g, l, a)
      break
    case 'lava':
      lava(g, l, a)
      break
    case 'void':
      voidTower(g, l, a)
      break
    case 'beam':
      beam(g, l, a)
      break
    case 'brew':
      brew(g, l, a)
      break
    case 'web':
      web(g, l, a)
      break
    case 'fungus':
      fungus(g, l, a)
      break
    case 'barracks':
      barracks(g, l, a)
      break
    case 'echo':
      echo(g, l, a)
      break
    case 'beacon':
      beacon(g, l, a)
      break
    case 'star':
      star(g, l, a)
      break
  }
}
