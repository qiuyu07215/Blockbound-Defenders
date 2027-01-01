import {
  box,
  diamond,
  gold,
  grass,
  iron,
  moss,
  pal,
  rect,
  rock,
  scarlet,
  sea,
  shade,
  soil,
  stamp,
  surface,
  timber,
  type Ctx,
  type Palette,
} from './ink'
import { leaf, tree, tufts } from './land'
import { banner, gem, slate, tower } from './towers'
import { random } from '../core/math'
import { label } from '../view/ui'

const air = pal('4394cf 53a2dc 66b2e4 7bc3e6 91d5ef b6e6f4 ddf2e7 fcf1c9')
const pine = pal('0d2631 123d39 1c5341 2b7148 3f9150 63aa53 90cc65')
const ashlar = pal('363546 4f5062 6e7382 878f99 afb8bd d6d9d4 f5eece')
const cloud = pal('81bdd9 b5e0ef d8f1ef fffae5')
const roof = pal('2b2434 4f2434 942635 ce342c f3512c fd8241 ffbd62')
function skyline(g: Ctx) {
  for (let i = 0; i < 8; i++) rect(g, 0, [0, 18, 38, 58, 76, 99, 124, 150][i], 640, 360, air[i])
  rect(g, 342, 45, 46, 46, '#ffefb44f')
  rect(g, 347, 50, 36, 36, '#fff2b776')
  rect(g, 352, 55, 26, 26, '#fff9ca')
  for (const [x, y, w, h] of [
    [0, 80, 86, 20],
    [204, 18, 57, 7],
    [274, 99, 90, 13],
    [369, 78, 60, 9],
    [15, 26, 105, 12],
    [535, 53, 139, 15],
    [462, 15, 73, 7],
    [74, 116, 140, 16],
    [384, 119, 39, 8],
  ]) {
    rect(g, x, y, w, h, cloud[1])
    rect(g, x, y, w, h - 3, cloud[3])
    rect(g, x + 12, y - 4, w - 19, 5, cloud[2])
    rect(g, x + 15, y - 8, w - 29, 9, cloud[3])
    rect(g, x + 5, y + h + 2, w * 0.6, 2, cloud[1])
    rect(g, x + w + 5, y + 2, w / 4, 4, cloud[2])
  }
  const rnd = random(18484)
  const ridges = [
    [
      [-10, 84, 194],
      [110, 96, 216],
      [200, 107, 172],
      [329, 132, 204],
      [402, 97, 200],
      [577, 94, 200],
      [623, 70, 220],
    ],
    [
      [-16, 136, 98],
      [140, 159, 130],
      [276, 185, 108],
      [302, 135, 117],
      [440, 178, 198],
      [643, 117, 185],
    ],
    [
      [8, 169, 207],
      [254, 201, 87],
      [379, 231, 123],
      [623, 179, 103],
    ],
  ]
  const cliffs = [
    ['#88bdd1', '#9cccd6', '#aecfdb', '#fff6d4'],
    ['#5495ab', '#68aeba', '#6ac0b4', '#afe6d2'],
    ['#317186', '#418d91', '#51a482', '#80bf72'],
  ]
  ridges.forEach((peaks, k) => {
    for (let x = -10; x < 652; x += 10) {
      const v = Math.min(...peaks.map(([cx, cy, r]) => cy + (Math.abs(x - cx) * 150) / r))
      const y = Math.floor(v / 7 + rnd(2)) * 7
      const p = cliffs[k]
      rect(g, x, y, 11, 360 - y, p[0])
      rect(g, x, y, 6 + Math.round(rnd(4)), 60 + Math.round(rnd(32)), p[1])
      rect(g, x, y, 10, 6, p[2])
      rect(g, x, y, 10, y < 100 ? 9 : 3, p[3])
      if (k && rnd(10) > 4) {
        rect(g, x, y - 8, 4, 9, p[0])
        rect(g, x - 2, y - 6, 8, 4, p[2])
      }
    }
  })
  const lake = pal('286884 36829b 429eb1 5bb8bd 88d6ca d3ebcf')
  for (let y = 232; y < 360; y += 4) {
    const t = Math.min(5, Math.floor((y - 232) / 15))
    rect(g, 0, y, 640, 4, lake[5 - t])
    for (let x = 0; x < 640; x += 21)
      if (rnd(10) < 4) rect(g, x + rnd(10), y, rnd(20) + 6, 1, lake[5 - Math.max(0, t - 1)])
  }
}
function spire(g: Ctx, x: number, y: number, h: number, r: number, roofColor: Palette, flags = true) {
  shade(g, x, y, r * 1.2)
  box(g, x, y, r + 2, 8, ashlar, 'brick')
  box(g, x, y - 8, r, h - 8, ashlar, 'brick')
  const top = y - h
  for (const i of [-1, 1]) {
    const xx = x + i * Math.round(r * 0.53)
    for (let j = 0; j < Math.floor((h - 6) / 20); j++) {
      const y2 = top + Math.floor(r * 0.3) + 13 + j * 20
      rect(g, xx - 3, y2 - 5, 6, 11, rock[1])
      rect(g, xx - 2, y2 - 6, 4, 10, slate[0])
      rect(g, xx - 1, y2 - 4, 2, 7, gold[4])
      rect(g, xx - 1, y2 - 4, 1, 3, gold[6])
      rect(g, xx - 3, y2 + 5, 6, 1, ashlar[5])
    }
  }
  for (let j = 0; j < 3; j++) box(g, x, top - j * 3, r + 1 + j, 3, j === 1 ? timber : ashlar, 'plate')
  const n = Math.ceil((r + 5) / 2.5)
  for (let j = 0; j < n; j++) {
    const rr = Math.max(3, r + 6 - Math.floor(j * 2.5))
    box(g, x, top - 9 - 4 * j, rr, 4, roofColor, 'plate')
  }
  box(g, x, top - 9 - 4 * n, 4, 4, gold, 'plate')
  if (flags) banner(g, x, top - 29 - 4 * n, scarlet)
}
function battlement(g: Ctx, x: number, y: number, amount: number, s: number) {
  for (let j = 0; j < amount; j++) {
    const xx = x + 10 * j * s,
      yy = y + 5 * j
    box(g, xx, yy, 11, 26, ashlar, 'brick')
    box(g, xx, yy - 26, 12, 4, rock, 'plate')
    box(g, xx, yy - 30, 6, 6, ashlar, 'brick')
  }
}
function island(g: Ctx, x: number, y: number, r: number, depth: number, variant = 0) {
  const rnd = random(3372 + r)
  const n = Math.floor(r / 16)
  for (let j = -n; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      if (Math.abs(j) + Math.abs(2 * i + (j % 2) - n) > n + 1) continue
      const xx = x + (2 * i - n + (j % 2)) * 16,
        yy = y + j * 8
      const front = Math.abs(j) + Math.abs(2 * i + (j % 2) - n) >= n - 1
      const h = front ? Math.round(rnd(3)) * 10 : 0
      if (front) {
        box(g, xx, yy + depth - h, 16, depth - h, rock, 'stone', i % 4)
        box(g, xx, yy + 22, 16, 22, soil, 'dirt', i % 6)
        box(g, xx, yy + 7, 16, 7, grass, 'leaf', i % 6)
        for (let k = 0; k < 14; k++) {
          const v = yy + Math.min(k, 14 - k)
          rect(g, xx - 14 + 2 * k, v + 5, 2, rnd(8), grass[k < 7 ? 3 : 2])
        }
      }
      diamond(g, xx, yy, 16, grass[rnd(1) > 0.8 ? 5 : 4])
      if (!variant && rnd(1) < 0.7) tufts(g, xx, yy, 1, i % 2 === 0)
    }
}
function stronghold(g: Ctx) {
  island(g, 478, 213, 146, 166)
  for (const [x, y, k] of [
    [384, 199, 1],
    [408, 179, 2],
    [544, 177, 1],
    [562, 186, 2],
    [587, 203, 4],
  ])
    tree(g, x, y, k, pine)
  for (const [x, y] of [
    [400, 205],
    [554, 202],
    [520, 214],
  ])
    box(g, x, y, 23, 13, rock, 'brick')
  spire(g, 443, 168, 54, 24, slate)
  spire(g, 514, 175, 62, 21, slate)
  box(g, 480, 191, 45, 65, ashlar, 'brick')
  box(g, 480, 126, 48, 8, timber, 'plank')
  for (let j = 0; j < 6; j++) box(g, 480, 118 - 4 * j, 49 - j * 4, 4, roof, 'plate')
  spire(g, 480, 103, 31, 15, slate, false)
  for (const d of [-1, 1]) {
    const x = 480 + 18 * d
    rect(g, x - 5, 143, 11, 32, scarlet[1])
    rect(g, x - 4, 144, 8, 25, scarlet[3])
    diamond(g, x, 156, 4, gold[4], 7)
  }
  battlement(g, 415, 189, 6, 1)
  battlement(g, 545, 189, 6, -1)
  spire(g, 415, 201, 47, 15, roof)
  spire(g, 545, 200, 47, 15, roof)
  box(g, 480, 231, 24, 44, ashlar, 'brick')
  box(g, 480, 187, 27, 6, ashlar, 'plate')
  for (let i = -2; i <= 2; i++) box(g, 480 + i * 10, 189 - Math.abs(i) * 5, 6, 8, rock, 'brick')
  rect(g, 466, 207, 28, 31, rock[1])
  rect(g, 469, 204, 22, 35, rock[1])
  rect(g, 468, 209, 24, 31, timber[0])
  rect(g, 471, 206, 18, 35, timber[0])
  for (let j = 0; j < 6; j++) rect(g, 469 + j * 4, 209, 2, 10, timber[3])
  for (const x of [462, 497]) {
    rect(g, x - 2, 216, 5, 10, timber[1])
    gem(g, x, 214, 4, gold)
  }
  gem(g, 480, 193, 7, sea)
  for (let j = 0; j < 11; j++) {
    rect(g, 467 - 2 * j, 238 + 4 * j, 26, 4, rock[2])
    rect(g, 467 - 2 * j, 238 + 4 * j, 26, 2, rock[5])
    rect(g, 464 - 2 * j, 237 + 4 * j, 4, 5, timber[3])
    rect(g, 492 - 2 * j, 237 + 4 * j, 4, 5, timber[3])
  }
  for (const [x, y] of [
    [369, 223],
    [565, 236],
    [437, 255],
  ])
    leaf(g, x, y, 16, 10, moss, 2)
  tower(g, 398, 241, 'bow', 3)
  tower(g, 537, 252, 'red', 3)
}
function falls(g: Ctx, x: number, y: number, t: number) {
  const p = pal('185987 167dba 239acf 32b5df 74e7f6 b7f9ea')
  rect(g, x, y, 29, 145, p[2])
  rect(g, x, y, 5, 145, p[3])
  rect(g, x + 19, y, 10, 145, p[1])
  for (let i = 0; i < 17; i++)
    rect(
      g,
      x + ((i * 17) % 27),
      y + ((t * 2 + i * 23) % 98),
      (i % 4) + 1,
      3 + ((i * 7) % 18),
      p[2 + (i % 4)],
    )
  rect(g, x - 1, y, 31, 3, p[4])
  rect(g, x + 2, y, 19, 1, p[5])
}
export function panorama(g: Ctx, t: number) {
  stamp(g, 'vista', 0, 0, 640, 360, (p) => {
    skyline(p)
    island(p, 305, 201, 43, 55, 1)
    tree(p, 296, 200, 2, pine)
    island(p, 63, 215, 70, 88)
    tree(p, 36, 209, 2, pine)
    stronghold(p)
  })
  falls(g, 366, 256, t)
  banner(g, 480, 14, scarlet, t * 0.11)
  stamp(g, 'foreground', 0, 0, 640, 360, (p) => {
    for (const [x, y, k] of [
      [642, 293, 1],
      [604, 308, 2],
      [5, 326, 4],
      [570, 361, 0],
      [66, 360, 2],
      [106, 391, 0],
      [321, 365, 2],
    ])
      tree(p, x, y, k, pine, 2)
    for (const [x, y, k] of [
      [69, 318, 1],
      [125, 357, 2],
      [166, 364, 3],
      [513, 356, 5],
      [555, 321, 2],
      [435, 372, 1],
      [603, 321, 3],
      [271, 388, 1],
    ])
      leaf(p, x, y, 40, 28, k % 2 ? pine : moss, k)
    for (let i = 0; i < 6; i++) box(p, 655 - i * 12, 327 + 6 * i, 14, 22, timber, 'log')
    box(p, 543, 369, 23, 53, timber, 'log')
    box(p, 543, 316, 23, 6, iron, 'plate')
    box(p, 543, 309, 16, 4, timber, 'plank')
    box(p, 543, 304, 9, 20, bronzePanel, 'plate')
    rect(p, 536, 288, 14, 14, gold[3])
    rect(p, 537, 288, 12, 12, gold[5])
    rect(p, 539, 289, 6, 11, gold[6])
    box(p, 543, 284, 12, 4, timber, 'plate')
    box(p, 543, 280, 5, 6, iron, 'plate')
  })
}
const bronzePanel = pal('3b2730 553228 75442a a36132 e7963f f9cc51 ffffcc')
export function logo(g: Ctx, x: number, y: number) {
  stamp(g, 'logo', x, y, 336, 100, (p) => {
    const mask = surface(336, 100)
    label(mask, 168, 37, '方块守卫者', '#ffffff', 'center', 60, false)
    const data = mask.getImageData(0, 0, 336, 100).data
    function on(x: number, y: number) {
      return data[(y * 336 + x) * 4 + 3] > 0
    }
    for (let i = 0; i < 336; i++)
      for (let j = 0; j < 78; j++) {
        if (!on(i, j)) continue
        rect(p, i - 4, j - 4, 9, 17, '#192131')
      }
    for (let i = 0; i < 336; i++)
      for (let j = 0; j < 78; j++) if (on(i, j)) rect(p, i - 1, j, 3, 10, '#2d2030')
    for (let i = 0; i < 336; i++)
      for (let j = 0; j < 78; j++) {
        if (!on(i, j)) continue
        const m = i < 137 ? ashlar : gold
        if (!on(i, j + 1)) rect(p, i, j + 1, 1, 6, m[1])
        let c = m[j < 28 ? 5 : 4]
        if (!on(i, j - 1) || !on(i - 1, j)) c = m[6]
        else if (!on(i, j + 1) || !on(i + 1, j)) c = m[3]
        else if ((Math.floor(i / 4) + Math.floor(j / 4) * 17) % 29 === 0) c = m[3]
        rect(p, i, j, 1, 1, c)
      }
    const subtitle = 'B L O C K B O U N D   D E F E N D E R S'
    rect(p, 30, 79, 276, 19, '#1d2532')
    rect(p, 32, 81, 272, 15, slate[1])
    for (const side of [-1, 1]) {
      const u = 168 + side * 139
      diamond(p, u, 88, 12, '#1d2532', 10)
      diamond(p, u, 88, 7, gold[3], 6)
      diamond(p, u, 87, 5, gold[5], 4)
    }
    label(p, 168, 88, subtitle, '#ffeeae', 'center')
  })
}
