import {
  box,
  bronze,
  diamond,
  gold,
  grass,
  ice,
  indigo,
  iron,
  line,
  moss,
  pal,
  poly,
  rect,
  rock,
  scarlet,
  sea,
  shade,
  soil,
  stamp,
  timber,
  type Ctx,
  type Palette,
} from './ink'
import { shale, flame, dusk } from './bestiary'

export const water = pal('163c6c 205486 296baf 3282c4 3a9dd4 66c9e4 a1efed')
const soilPath = pal('6b4733 975b37 af7340 c68b4e d4a260 e3b775 edc988')
const cavern = pal('0e1525 1c2535 283745 354959 41596a 53697a 7491a0')
const river = pal('0a2737 0f3748 0d4456 125970 197589 3ba6b3 96fff4')
const shalePath = pal('202333 394050 626674 818087 a19c96 bdb4a6 e1d2b2')
const ash = pal('210f1c 331d2b 472635 5f3240 773f44 8c4c46 b4694a')
const lava = pal('621829 8e201c c53117 e64e16 f9751c ffa624 ffe688')
const slag = pal('291626 3b2135 512739 6a3741 8f4944 ad5e4b d29663')
const ironwood = pal('211a26 322434 53384a 8d5546 ad7053 e2a874 ffcb8f')
const basalt = pal('100f1a 251e2d 382c3b 4f3c4b 6c5059 977070 cb9474')
const emberTrail = pal('2c1723 491e22 7d3a2a b35d38 da8950 f2b572 ffd997')
const island = pal('1a1634 262042 323160 47447a 56568d 706ba0 908cc0')
const sky = pal('0e0c22 110f26 171534 1f1b42 292351 5a5088 f2d7ff')
const moonstone = pal('241934 483663 79619b 9d84b6 bfa8ca e6cce2 ffe9ed')
const plum = pal('2a152a 521f35 7c2634 a93535 d45039 f78645 ffce74')
const jade = pal('12283b 1a4050 266865 31877a 4da68d 77d4ad c3f0c3')
export const regions = [
  { floor: grass, wall: soil, trail: soilPath, liquid: water, bridge: timber, rock },
  { floor: cavern, wall: shale, trail: shalePath, liquid: river, bridge: timber, rock: cavern },
  { floor: ash, wall: basalt, trail: emberTrail, liquid: lava, bridge: ironwood, rock: basalt },
  { floor: island, wall: dusk, trail: moonstone, liquid: sky, bridge: indigo, rock: island },
]

// Six hand-composed seams on a 32 x 16 diamond. The floor has long joints,
// a few short facets and occasional exposed ore instead of granular speckle.
const scars = [
  [
    [-9, -2, -2, 1],
    [-2, 1, 4, -2],
    [4, -2, 9, 0],
  ],
  [
    [-7, 2, -3, 0],
    [-3, 0, -3, -3],
    [-3, -3, -1, -4],
  ],
  [
    [-5, 3, 3, -1],
    [3, -1, 7, 1],
    [3, -1, 1, -3],
  ],
  [
    [-10, 1, -6, -1],
    [-6, -1, -6, -3],
    [1, 3, 8, 0],
  ],
  [
    [2, -4, 0, -3],
    [0, -3, 5, 0],
    [5, 0, 2, 2],
  ],
  [
    [-5, -3, -1, -1],
    [-1, -1, 1, -2],
    [1, -2, 5, -1],
  ],
]
export function stratum(g: Ctx, x: number, y: number, type: number, k: number) {
  const p = regions[type].floor
  if (k % 5 === 0) {
    line(g, x - 16, y, x, y + 7, p[2])
    line(g, x, y + 7, x + 15, y, p[3])
    line(g, x - 12, y, x - 1, y + 5, p[5])
  }
  const vein = k % 8 === 0
  if (k % 4 === 1) return
  if (type === 3 && k % 3 === 0) {
    diamond(g, x - 2, y, 8, p[3], 4)
    diamond(g, x - 2, y, 6, p[4], 3)
    diamond(g, x - 2, y, 2, k % 2 ? indigo[4] : p[5], 1)
    return
  }
  const cuts = scars[k % scars.length]
  for (const [a, b, c, d] of cuts) {
    line(g, x + a, y + b + 1, x + c, y + d + 1, p[5])
    line(
      g,
      x + a,
      y + b,
      x + c,
      y + d,
      vein ? (type === 1 ? sea[3] : type === 2 ? flame[3] : indigo[3]) : p[2],
    )
  }
  if (vein) {
    const [a, b] = cuts[1]
    rect(g, x + a - 1, y + b, 3, 2, type === 1 ? sea[4] : type === 2 ? flame[4] : indigo[4])
  }
}
// Far islands sit behind all playable terrain. Their hanging keels taper towards the sky.
export function firmament(g: Ctx, offset: number) {
  rect(g, 0, 0, 640, 360, sky[2])
  for (let i = 0; i < 6; i++) {
    const x = ((i * 129 + offset) % 730) - 45,
      y = 60 + ((i * 151 + offset) % 342) - 30
    for (let n = 0; n < 10; n++) {
      diamond(g, x - 84 + n * 15, y + 42 - n * 7, 37, sky[3], 10)
      if (n % 3 === 0) diamond(g, x - 45 + n * 15, y + 30 - n * 7, 20, sky[4], 4)
    }
  }
  for (let i = 0; i < 410; i++) {
    const x = (i * 1837 + Math.floor(i / 7) * 83 + offset) % 640
    const y = (i * i * 19 + i * 37 + Math.floor(i / 3) * 23 + offset) % 360
    rect(g, x, y, 1, 1, i % 5 ? sky[5] : indigo[5])
    if (i % 37 === 0) {
      rect(g, x - 1, y, 3, 1, ice[5])
      rect(g, x, y - 1, 1, 3, ice[5])
    }
  }
  for (let i = 0; i < 16; i++) {
    const x = (i * 173 + offset) % 640,
      y = (i * 223 + offset) % 360
    const r = 7 + (i % 4) * 2
    box(g, x, y + r * 2, 4, 13, dusk, 'stone')
    box(g, x, y + r, r, 8, dusk, 'stone', i % 5)
    box(g, x, y + r - 7, r, 3, island, 'stone', i % 2)
    if (i % 3) shard(g, x - 1, y + r - 10, 10, 3, indigo, 3)
  }
}
export function keystone(g: Ctx, x: number, y: number, k: number) {
  stamp(g, 'keel-' + k, x - 17, y - 9, 34, 58, (u) => {
    const h = 13 + (k % 4) * 4
    if (k % 3 === 1) box(u, 16, 9 + h + 10, 5, 14, dusk, 'stone', k % 5)
    box(u, 17, 9 + h + 4, 10, h, dusk, 'stone', k % 7)
    box(u, 17, 9 + h - 3, 16, h - 3, dusk, 'stone', k % 6)
    box(u, 17, 13, 16, 4, island, 'stone', k % 3)
  })
}

export function shard(g: Ctx, x: number, y: number, h: number, r: number, p: Palette, tilt = 0) {
  const u = x + tilt,
    v = y - h,
    d = Math.floor(r * 0.65)
  poly(
    g,
    [
      [u, v],
      [u + r, v + r],
      [x + r, y],
      [x, y + d],
      [x - r, y],
      [u - r, v + r],
    ],
    p[1],
  )
  poly(
    g,
    [
      [u, v + 1],
      [u - 1, v + r + 1],
      [x, y + d - 1],
      [x - r + 1, y - 1],
      [u - r + 1, v + r],
    ],
    p[4],
  )
  poly(
    g,
    [
      [u, v + 1],
      [u + r - 1, v + r],
      [u, v + r + 2],
      [u - r + 1, v + r],
    ],
    p[5],
  )
  poly(
    g,
    [
      [u, v + r + 2],
      [u + r - 1, v + r + 1],
      [x + r - 1, y - 1],
      [x, y + d - 1],
    ],
    p[3],
  )
  line(g, u, v + r + 1, x, y + d - 1, p[2])
  line(g, u - 2, v + r, u - 2 + Math.round((x - u) * 0.3), v + r + Math.floor(h / 3), p[6])
  rect(g, u, v + 2, 2, 2, p[6])
}
function fungus(g: Ctx, x: number, y: number, h: number, p: Palette) {
  const r = Math.floor(0.8 * h)
  box(g, x, y, Math.ceil(h * 0.32), h, shale, 'stone')
  box(g, x, y - h + 1, r - 1, 3, ice, 'plate')
  for (let j = 0; j < 3; j++) box(g, x, y - h - 2 - j * 3, r + 2 - j * 3, 4, p, 'leaf', j + 1)
  for (const sign of [-1, 1]) rect(g, x + r * sign * 0.6, y - h - 3, 2, 3, p[5])
}
function spike(g: Ctx, x: number, y: number, n: number, p: Palette, tint: Palette) {
  for (let i = 0; i < n; i++) {
    const r = 5 + (n - i) * 2
    box(g, x, y - i * 8, r, 10, p, 'stone', i * 2)
    if (i === n - 2) box(g, x, y - i * 8 - 4, r + 1, 2, tint, 'plate')
  }
  box(g, x, y - 8 * n, 5, 7, p, 'stone', 2)
  box(g, x, y - 8 * n - 6, 3, 6, p, 'stone')
}
function deadwood(g: Ctx, x: number, y: number, k: number) {
  box(g, x, y, 6, 32, basalt, 'log', k)
  for (const sign of [-1, 1]) {
    const u = x + sign * 11
    line(g, x, y - 13, u, y - 24, basalt[0], 6)
    line(g, x - 1, y - 15, u - 1, y - 25, slag[4], 3)
    box(g, u, y - 22, 4, 9, basalt, 'log', k)
    if (k % 2 || sign > 0) box(g, u, y - 30, 12, 10, plum, 'leaf', k)
  }
  box(g, x + 1, y - 31, 18, 12, plum, 'leaf', k + 2)
  box(g, x - 1, y - 41, 12, 7, plum, 'leaf', 3)
  for (const sign of [-1, 1]) {
    const u = x + 14 * sign
    rect(g, u, y - 32, 2, 10 + (k % 4) * 2, plum[2])
    rect(g, u, y - 23 + (k % 4) * 2, 2, 4, flame[4])
  }
}
function moonArch(g: Ctx, x: number, y: number, k: number) {
  for (const s of [-1, 1]) {
    box(g, x + s * 11, y, 10, 7, dusk, 'brick')
    box(g, x + s * 11, y - 6, 7, 17 + (s > 0 ? 14 : 0), island, 'brick')
    box(g, x + s * 11, y - (s > 0 ? 23 : 9), 8, 3, gold, 'plate')
    box(g, x + s * 11, y - (s > 0 ? 35 : 21), 9, 5, jade, 'leaf', k)
  }
  shard(g, x + 11, y - 40, 10, 4, indigo)
}
export function outcrop(g: Ctx, x: number, y: number, type: number, k: number) {
  stamp(g, 'outcrop' + type + '-' + k, x - 37, y - 82, 74, 100, (u) => paintOutcrop(u, 37, 82, type, k))
}
export function paintOutcrop(u: Ctx, a: number, b: number, type: number, k: number) {
  shade(u, a, b, 22)
  if (type === 1) {
    if (k === 3) {
      spike(u, a - 9, b - 3, 3, shale, sea)
      spike(u, a + 10, b + 3, 3, cavern, iron)
      line(u, a - 8, b - 31, a + 10, b - 27, iron[0], 3)
      line(u, a - 8, b - 32, a + 10, b - 28, iron[4])
      rect(u, a, b - 30, 2, 7, iron[1])
      box(u, a, b - 12, 6, 11, sea, 'plate')
      box(u, a, b - 21, 7, 3, iron, 'plate')
      rect(u, a - 3, b - 19, 2, 6, sea[6])
      fungus(u, a - 10, b + 4, 8, sea)
    } else if (k === 4) {
      box(u, a + 7, b, 12, 20, cavern, 'stone', 3)
      fungus(u, a + 5, b - 17, 16, indigo)
      fungus(u, a - 11, b - 2, 12, sea)
      for (let i = 0; i < 4; i++) {
        const x = a + 3 + i * 4,
          h = [10, 17, 8, 13][i]
        rect(u, x, b - 27, 1, h, sea[3])
        diamond(u, x, b - 26 + h, 2, sea[5], 3)
      }
    } else if (k === 5) {
      for (const [dx, dy, h] of [
        [-9, -2, 22],
        [8, -2, 26],
        [1, 3, 12],
      ]) {
        box(u, a + dx, b + dy, 10, h, shale, 'brick', 3)
        shard(u, a + dx, b + dy - h + 3, h * 0.55, 6, dx === 1 ? indigo : sea, dx * 0.6)
      }
    } else if (k % 3 === 1) {
      fungus(u, a + 3, b - 5, 19, sea)
      fungus(u, a - 12, b + 2, 10, indigo)
      fungus(u, a + 11, b + 4, 9, sea)
    } else if (k % 3 === 0) {
      spike(u, a - 3, b, 4 + (k % 2), shale, sea)
      spike(u, a + 9, b + 3, 2, cavern, iron)
    } else {
      box(u, a, b, 17, 10, cavern, 'stone', k)
      shard(u, a, b - 5, 32, 9, sea, 3)
      shard(u, a - 9, b, 18, 6, ice, -5)
      shard(u, a + 11, b, 14, 5, sea, 4)
    }
  } else if (type === 2) {
    if (k === 4) {
      box(u, a, b, 8, 18, basalt, 'log', 3)
      for (let i = 1; i <= 3; i++) box(u, a - i * 3, b - 13 - i * 6, 6, 10, basalt, 'log', 5)
      box(u, a - 9, b - 40, 7, 2, flame, 'plate')
      line(u, a - 2, b - 18, a + 11, b - 26, basalt[0], 6)
      line(u, a - 3, b - 20, a + 11, b - 28, slag[4], 2)
      box(u, a + 11, b - 24, 5, 13, basalt, 'log')
      box(u, a + 12, b - 36, 12, 7, plum, 'leaf', 2)
      box(u, a + 7, b - 42, 7, 6, plum, 'leaf', 3)
      shard(u, a + 10, b, 13, 4, flame, 5)
    } else if (k === 5) {
      for (const sign of [-1, 1]) {
        box(u, a + 13 * sign, b, 10, 19, basalt, 'brick', 5)
        box(u, a + 13 * sign, b - 18, 11, 3, slag, 'brick')
        shard(u, a + 13 * sign, b - 21, 12, 5, flame, sign * 4)
      }
      box(u, a, b, 12, 7, slag, 'stone')
      box(u, a, b - 6, 10, 2, flame, 'plate')
      for (const [dx, h] of [
        [-4, 6],
        [1, 17],
        [5, 9],
      ])
        shard(u, a + dx, b - 8, h, 3, flame, dx * 0.45)
    } else if (k % 3 === 0) deadwood(u, a, b, k)
    else if (k % 3 === 1) {
      spike(u, a, b, 4, basalt, flame)
      spike(u, a - 10, b + 4, 2, slag, bronze)
    } else {
      for (const [dx, dy, h] of [
        [-10, -4, 31],
        [3, -2, 47],
        [12, 0, 24],
        [0, 6, 15],
      ]) {
        box(u, a + dx, b + dy, 9, h, basalt, 'stone', k)
        box(u, a + dx, b + dy - h, 9, 3, slag, 'plate')
        diamond(u, a + dx, b + dy - h - 2, 6, flame[3 + (k % 2)], 3)
      }
    }
  } else {
    if (k === 2) {
      box(u, a, b, 15, 5, island, 'brick')
      for (const [dx, h] of [
        [-12, 16],
        [11, 21],
      ]) {
        box(u, a + dx, b - 5, 6, h, dusk, 'brick')
        box(u, a + dx, b - h - 4, 7, 3, gold, 'plate')
      }
      diamond(u, a, b - 29, 10, indigo[2], 15)
      diamond(u, a, b - 30, 8, indigo[4], 13)
      diamond(u, a, b - 30, 5, sea[5], 8)
      diamond(u, a - 1, b - 33, 2, sea[6], 4)
    } else if (k === 3) {
      box(u, a, b, 6, 28, dusk, 'log')
      for (const [dx, h, r] of [
        [-13, 18, 11],
        [12, 22, 12],
        [-4, 32, 16],
      ]) {
        line(u, a, b - h + 10, a + dx, b - h, dusk[1], 5)
        box(u, a + dx, b - h, r, 8, jade, 'leaf', 5)
        shard(u, a + dx, b - h - 5, 10, 4, indigo, dx * 0.36)
      }
      rect(u, a - 12, b - 18, 2, 9, jade[3])
      diamond(u, a - 12, b - 8, 2, indigo[5], 3)
    } else if (k === 4) {
      for (let i = 0; i < 5; i++) {
        const x = a - 18 + i * 9,
          y = b - 2 - i * 6
        box(u, x, y, 8, 5 + (i % 2) * 4, island, 'brick')
        box(u, x, y - 3 - (i % 2) * 4, 8, 3, moonstone, 'plate')
      }
      shard(u, a + 18, b - 31, 14, 5, ice, -1)
      box(u, a - 6, b - 28, 4, 5, dusk, 'stone')
      box(u, a + 2, b - 39, 5, 6, dusk, 'stone')
    } else if (k % 3 === 1) moonArch(u, a, b, k)
    else {
      box(u, a, b, 16, 6, dusk, 'stone', k)
      shard(u, a, b - 2, 46, 10, k % 2 ? ice : indigo, -3)
      shard(u, a - 9, b + 2, 23, 7, indigo, -8)
      shard(u, a + 12, b - 3, 28, 6, k % 2 ? indigo : sea, 6)
      for (const j of [-1, 1]) box(u, a + 19 * j, b - 23 - j * 8, 4, 5, island, 'brick')
    }
  }
}

export function smallRock(g: Ctx, x: number, y: number, type: number, k: number) {
  const p = type === 1 ? sea : type === 2 ? flame : indigo
  const stone = regions[type].rock
  box(g, x - 3, y, 7, 4, stone, 'stone', k % 8)
  box(g, x + 5, y + 1, 4, 5, stone, 'stone', k % 4)
  if (type === 1 && k % 3 === 1) {
    rect(g, x - 1, y - 13, 2, 9, sea[2])
    box(g, x, y - 11, 5, 4, sea, 'plate')
    return
  }
  if (type === 2 && k % 3 === 2) {
    rect(g, x - 4, y - 3, 7, 1, flame[3])
    rect(g, x - 1, y - 6, 1, 4, flame[4])
  } else shard(g, x - 2, y - 2, 9 + (k % 6), 4, p, (k % 4) - 2)
}
export function floorDetail(g: Ctx, x: number, y: number, k: number, type: number, rare: boolean) {
  const p = type === 1 ? sea : type === 2 ? flame : indigo
  const stone = regions[type].floor
  if (type === 1 && rare) {
    for (const n of [0, 1]) {
      rect(g, x + n * 4, y - 3 - n * 2, 2, 4 + n * 2, stone[2])
      diamond(g, x + n * 4 + 1, y - 3 - n * 2, 3, sea[3 + n], 2)
      rect(g, x + n * 4, y - 4 - n * 2, 2, 1, sea[5])
    }
    return
  }
  if (type === 2) {
    if (rare) box(g, x, y, 3, 4 + (k % 4), basalt, 'stone')
    line(g, x - 3, y - 1, x + 2, y + 1, k % 2 ? scarlet[2] : slag[3])
    rect(g, x - 1, y, 2, 1, p[k % 4 ? 3 : 5])
  } else {
    diamond(g, x, y + 1, 3, stone[2], 2)
    diamond(g, x, y, 3, stone[5], 2)
    if (rare || k % 5 === 0) rect(g, x - 1, y - 1, 2, 2, p[4 + (k % 2)])
  }
  if (type === 3 && rare) {
    for (const s of [-1, 1]) line(g, x, y, x + s * 3, y - 4, moss[4], 2)
    diamond(g, x, y - 6, 3, indigo[5], 3)
  }
}
