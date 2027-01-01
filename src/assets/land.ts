import { distance, nearestOn, random, type Pair, type Point, xy } from '../core/math'
import {
  box,
  diamond,
  grass,
  line,
  moss,
  rect,
  rock,
  shade,
  stamp,
  surface,
  timber,
  type Ctx,
  type Palette,
} from './ink'

import type { Landscape, Level } from '../data/types'
import { regions, water, floorDetail, stratum, smallRock, outcrop, firmament, keystone } from './strata'
import { Route } from '../core/path'
import { tree, leaf } from './fixtures'
export { tree, leaf }
export { sample } from '../data/meadow'
export { water }
export function away(a: Pair[], p: Point) {
  let d = Infinity
  for (let i = 1; i < a.length; i++) {
    const b = nearestOn(xy(...a[i - 1]), xy(...a[i]), p)
    d = Math.min(d, distance(p, b))
  }
  return d
}
export const roadDist = (s: Landscape, p: Point) => Math.min(...s.routes.map((a) => away(a, p)))
export const padDist = (s: Landscape, p: Point) => Math.min(...s.pads.map((a) => distance(xy(...a), p)))
export function boulder(g: Ctx, x: number, y: number, p: Palette = rock, k = 0) {
  shade(g, x, y, 11)
  box(g, x - 2, y, 8, 8, p, 'stone', k)
  box(g, x + 6, y + 2, 5, 4, p, 'stone', 1)
  box(g, x - 5, y + 4, 4, 2, p, 'stone', 2)
}
export function tufts(g: Ctx, x: number, y: number, k = 0, flowers = false, p: Palette = grass) {
  const dark = p[1],
    mid = p[2],
    light = p[6]
  line(g, x, y, x - 3, y - 3, dark)
  line(g, x + 1, y, x + 3, y - 4, mid)
  rect(g, x - 1, y - 4, 1, 4, mid)
  rect(g, x - 2, y - 4, 1, 2, light)
  rect(g, x + 2, y - 3, 1, 2, p[5])
  if (flowers) {
    rect(g, x, y - 6, 1, 6, dark)
    rect(g, x - 1, y - 7, 3, 3, k % 3 === 0 ? '#d83f2d' : k % 3 === 1 ? '#f6b92c' : '#fff3c3')
    rect(g, x, y - 8, 1, 2, k % 3 === 0 ? '#ff8750' : '#fff796')
    rect(g, x + 1, y - 5, 1, 1, '#c47e2a')
  }
}
export function pad(g: Ctx, x: number, y: number) {
  stamp(g, 'foundation', x - 24, y - 15, 48, 31, (u) => {
    shade(u, 24, 16, 21)
    box(u, 24, 15, 19, 3, timber, 'log')
    diamond(u, 24, 13, 18, '#af8149')
    diamond(u, 24, 13, 15, '#836039')
    for (const [xx, yy] of [
      [9, 13],
      [39, 13],
      [24, 6],
      [24, 20],
    ]) {
      box(u, xx, yy, 4, 3, rock, 'stone')
    }
    rect(u, 19, 11, 10, 4, '#51382a')
    rect(u, 22, 8, 4, 10, '#51382a')
    rect(u, 20, 11, 8, 2, '#ffdf8f')
    rect(u, 23, 8, 2, 8, '#ffdf8f')
  })
}

export interface Terrain {
  base: HTMLCanvasElement
  ripples: Pair[]
  trees: Pair[]
  biome: number
  detour: Pair[]
}
export function landscape(source: Landscape): Terrain {
  const biome = source.biome ?? 0
  const { floor: ground, wall, liquid, bridge, trail: earth, rock: stone } = regions[biome]
  const detour: Pair[] = []
  const extra = ((source as Partial<Level>).sites ?? []).flatMap((site) => (site.via ? [site.via] : []))
  for (const via of extra) {
    const route = new Route(via)
    for (let s = 0; s < route.length; s += 7) {
      const p = route.at(s)
      if (roadDist(source, p) > 19) detour.push([p.x, p.y])
    }
  }
  const s = extra.length ? { ...source, routes: [...source.routes, ...extra] } : source
  const g = surface(),
    rng = random(s.seed),
    int = (r: number) => Math.floor(rng(r))
  const ripples: Pair[] = []
  const cols = 44,
    rows = 52
  const heights: number[] = []
  const sky = biome === 3
  const level = s as Partial<Level>
  if (sky) firmament(g, s.seed)
  const unsupported = (x: number, y: number) => {
    const p = xy(x, y)
    const rim = Math.min(x, 640 - x, y, 360 - y)
    if (rim > 58 && dist(road, x, y) < 80) return false
    if (padDist(s, p) < 36 || level.sites?.some((a) => distance(p, xy(...a.pos)) < 32)) return false
    if (level.landPos && Math.abs(level.landPos[0] - x) < 51 && Math.abs(y - level.landPos[1]) < 34)
      return false
    if (dist(road, x, y) < 32) return false
    return rim < 40 + 16 * Math.sin((x + y + s.seed) / 40) || dist(road, x, y) > 90
  }
  const missing = (x: number, y: number) => {
    const j = Math.round((y + 16) / 8),
      i = Math.round((x + 32 - (j % 2) * 16) / 32)
    return sky && heights[j * 22 + i] < 0
  }
  const road = new Float32Array(640 * 360),
    river = new Float32Array(640 * 360)
  // Distances are sampled in two-pixel cells to retain stepped edges.
  const dist = (arr: Float32Array, x: number, y: number) =>
    arr[(Math.max(0, Math.min(359, y)) & ~1) * 640 + (Math.max(0, Math.min(639, x)) & ~1)]
  for (let y = 0; y < 360; y += 2)
    for (let x = 0; x < 640; x += 2) {
      const p = xy(x + 1, y + 1)
      road[y * 640 + x] = roadDist(s, p)
      river[y * 640 + x] = away(s.river, p)
    }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols / 2; i++) {
      const x = i * 32 + (j % 2) * 16 - 32,
        y = j * 8 - 16,
        p = xy(x, y)
      const bank = Math.min(...s.banks.map(([cx, cy]) => Math.abs(x - cx) + Math.abs(y - cy) * 1.55))
      const path = dist(road, x, y),
        d = dist(river, x, y)
      const z =
        sky && unsupported(x, y)
          ? -12
          : d < 27
            ? -6
            : path > 33 && padDist(s, p) > 31 && d > 42
              ? bank < 45
                ? 24
                : bank < 94
                  ? 12
                  : 0
              : 0
      heights.push(z)
      if (sky) {
        if (z < 0) {
          if (int(3)) ripples.push([x + int(8) - 4, y + 3])
          continue
        }
        keystone(g, x, y, int(12))
      }
      if (z === -6) {
        diamond(g, x, y + 6, 17, liquid[d > 18 ? 4 : d > 11 ? 3 : 2], 9)
        for (let a = 0; a < 5; a++) {
          const dx = int(10) - 4,
            dy = int(6) - 3
          line(
            g,
            x + dx,
            y + 6 + dy,
            x + dx + 5,
            y + 4 + dy,
            liquid[d > 16 ? 5 : 3],
            biome === 2 ? 2 : 1,
          )
        }
        if (int(3)) ripples.push([x, y + 6])
        continue
      }
      if (z !== 0 || d < 54) {
        box(g, x, y + 6, 16, z + 6, wall, biome ? 'stone' : 'dirt', int(7))
        box(g, x, y - z + 4, 16, 4, ground, biome ? 'stone' : 'leaf', int(7))
        if (!biome)
          for (let a = 0; a < 16; a++) {
            const h = int(5)
            rect(g, x + a * 2 - 16, y - z + Math.min(a, 15 - a) + 1, 2, h, grass[a < 8 ? 3 : 2])
          }
      }
      const v = int(biome ? 16 : 8)
      diamond(g, x, y - z, 16, ground[v === 1 ? 5 : v === 0 ? 3 : 4])
      if (biome) {
        stratum(g, x, y - z, biome, int(48))
        continue
      }
      for (let n = 0; n < 19; n++) {
        const l = int(15),
          r = int(15)
        const px = x + l - r,
          py = y - z - 7 + Math.floor((l + r) / 2)
        const col = grass[int(3) + 3]
        rect(g, px, py, int(3) + 1, 1, col)
        if (n % 3 === 0) rect(g, px - 1, py + 1, 2, 1, col)
      }
    }
  // Sunken trail with hand-laid clusters of grit, stepping stones and a wooden span.
  for (let y = 0; y < 360; y += 2)
    for (let x = 0; x < 640; x += 2) {
      const rd = dist(road, x, y),
        wet = dist(river, x, y) < 33
      const margin = rd + int(3) - 1
      if (wet) {
        if (rd < 17) {
          let depth = Infinity,
            t = 0
          for (const path of s.routes)
            for (let i = 1; i < path.length; i++) {
              const a = xy(...path[i - 1]),
                b = xy(...path[i]),
                q = nearestOn(a, b, { x, y })
              const d = distance(q, { x, y })
              if (d < depth) {
                depth = d
                t = Math.floor(q.t * distance(a, b)) % 8
              }
            }
          const edge = rd > 11
          rect(
            g,
            x,
            y,
            2,
            2,
            edge ? bridge[rd > 14 ? 1 : 3] : t < 1 ? bridge[1] : t < 2 ? bridge[5] : bridge[3 + int(2)],
          )
        }
        continue
      }
      if (margin > 16) continue
      const tone = margin > 14 ? int(2) : margin > 11 ? 1 + int(3) : margin > 9 ? 3 : 4
      rect(g, x, y, 2, 2, earth[tone])
    }
  for (let n = 0; n < 4200; n++) {
    const x = int(640),
      y = int(360),
      rd = dist(road, x, y),
      d = dist(river, x, y)
    if (rd <= 13 && d > 34) {
      const i = int(10)
      if (i === 0) {
        const r = int(3) + 3
        diamond(g, x, y + 1, r, biome ? earth[1] : '#95633c')
        diamond(g, x, y, r, biome ? earth[3 + int(3)] : int(2) ? '#d4b287' : '#c99b72')
        line(g, x - r, y, x - 1, y - Math.floor(r / 2), biome ? earth[5] : '#edd09b')
      } else {
        const color = earth[int(4) + 2]
        rect(g, x, y, 1 + int(4), 1 + int(2), color)
        if (i < 5) rect(g, x - 1, y + 1, 3, 1, color)
      }
    }
    if (missing(x, y)) continue
    if (
      rd > 17 &&
      d > 36 &&
      padDist(s, xy(x, y)) > 17 &&
      n < 385 &&
      heights[Math.floor((y + 16) / 8) * 22 + Math.floor((x + 32) / 32)] === 0
    ) {
      if (biome) floorDetail(g, x, y, n, biome, int(13) === 1)
      else tufts(g, x, y, n, int(11) === 1)
    }
    if (rd > 16 && d > 33 && n < 44 && padDist(s, xy(x, y)) > 23) {
      if (biome) {
        if (n % 2) smallRock(g, x, y, biome, n)
      } else
        for (let i = 0; i < int(5) + 2; i++) tufts(g, x + int(16) - 8, y + int(8) - 4, n, i % 2 === 0)
    }
  }
  // Mooring posts on both edges, aligned to the actual route.
  const posts: Point[] = []
  for (let y = 0; y < 360; y++)
    for (let x = 0; x < 640; x++) {
      if (
        dist(river, x, y) > 33 ||
        Math.abs(dist(road, x, y) - 14) > 1 ||
        posts.some((p) => distance(p, { x, y }) < 19)
      )
        continue
      posts.push({ x, y })
      box(g, x, y + 3, 4, 10, bridge, biome ? 'brick' : 'log')
      box(g, x, y - 4, 4, 2, biome === 2 ? earth : stone, 'plate')
    }
  for (const [x, y] of s.props)
    if (!missing(x, y) && dist(river, x, y) > 33 && dist(road, x, y) > 19 && padDist(s, xy(x, y)) > 22) {
      if (biome) smallRock(g, x, y, biome, x + y)
      else boulder(g, x, y)
    }
  const trees: Pair[] = []
  for (const [x, y] of s.woods) {
    if (missing(x, y) || dist(river, x, y) < 35) continue
    if ('landPos' in s) {
      const [cx, cy] = s.landPos as Pair
      if (Math.abs(x - cx) < 52 && y >= cy - 51 && y <= cy + 67) continue
    }
    let z =
      heights[
        Math.round((y + 16) / 8) * 22 + Math.round((x + 32 - (Math.round((y + 16) / 8) % 2) * 16) / 32)
      ] || 0
    z = Math.max(0, z)
    if (dist(road, x, y - 24 - z) > 28 && padDist(s, xy(x, y - 20 - z)) > 36) trees.push([x, y - z])
    else if (dist(road, x, y - z) > 26 && padDist(s, xy(x, y - z)) > 28) {
      if (biome) {
        if (x % 3) smallRock(g, x, y - z, biome, x + y)
      } else leaf(g, x, y - z, 9, 6, moss, int(6))
    }
  }
  trees
    .sort((a, b) => a[1] - b[1])
    .forEach(([x, y], i) => (biome ? outcrop(g, x, y, biome, i % 6) : tree(g, x, y, i % 6)))
  for (const [x, y] of s.pads) pad(g, x, y)
  return {
    base: g.canvas,
    biome,
    detour,
    ripples: ripples.filter(
      ([x, y]) => dist(road, x, y) > 17 && (sky ? missing(x, y - 16) : dist(river, x, y) < 23),
    ),
    trees,
  }
}
export function drawLand(g: Ctx, scene: Terrain, t: number, diverted = false) {
  g.drawImage(scene.base, 0, 0)
  const type = scene.biome,
    water = regions[type].liquid
  for (const [i, [x, y]] of scene.detour.entries()) {
    diamond(g, x, y, 3, diverted ? '#1a5d54' : '#684133', 2)
    if (diverted || i % 3 === 0)
      diamond(
        g,
        x,
        y - 1,
        2,
        diverted ? ((i + Math.floor(t / 4)) % 6 ? '#5eeac8' : '#ffffdb') : '#ebba71',
        1,
      )
  }
  for (let i = 0; i < scene.ripples.length; i++) {
    const [x, y] = scene.ripples[i],
      a = (Math.floor(t / 7) + i * 13) % 20
    if (type === 3) {
      if (a < 9) {
        rect(g, x, y, 1, 1, water[6])
        if (a === 3 || a === 4) {
          rect(g, x - 1, y, 3, 1, water[5])
          rect(g, x, y - 1, 1, 3, water[6])
        }
      }
      continue
    }
    if (a > 13) continue
    if (type === 2) {
      diamond(g, x - 3 + a * 0.35, y, 1 + Math.floor(a / 4), water[a < 7 ? 5 : 3], 2)
      if (a > 7) rect(g, x + 2, y + 7 - a, 2, 2, water[6])
      continue
    }
    if (type === 1 && i % 5 === 1) {
      if (a < 7) rect(g, x, y - 14 + a * 2, 1, 3, water[6])
      else {
        diamond(g, x, y, Math.round((a - 7) * 0.85) + 1, water[4], 2)
        rect(g, x - 1, y, 3, 1, water[3])
      }
      continue
    }
    line(g, x + a - 10, y, x + a - 6, y - 2, water[a < 8 ? 5 : 4])
    rect(g, x + a - 5, y - 2, 3, 1, water[5])
    if (a < 8) rect(g, x + a - 4, y - 3, 2, 1, water[6])
  }
}
