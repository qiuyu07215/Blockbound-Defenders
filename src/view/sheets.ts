import {
  box,
  grass,
  rock,
  moss,
  soil,
  timber,
  texture,
  rect,
  surface,
  diamond,
  type Ctx,
} from '../assets/ink'
import { spellArt, attackFrame } from '../assets/effects'
import { regions, stratum, outcrop } from '../assets/strata'
import { tree } from '../assets/land'
import { siteSprite } from '../assets/scenery'
import { siteInfo } from '../core/state'
import type { SiteKind } from '../data/types'
import { landmark } from '../assets/landmarks'
import { lib } from '../data/library'
import { label, cream, sky } from './ui'

function tile(g: Ctx, x: number, y: number, w: number, h: number) {
  rect(g, x, y, w - 2, h - 2, '#333744')
  for (let i = 0; i < w - 2; i += 8)
    for (let j = 0; j < h - 2; j += 8)
      if (((i + j) / 8) % 2 === 1)
        rect(g, x + i, y + j, Math.min(8, w - 2 - i), Math.min(8, h - 2 - j), '#393e4d')
}
export function heroSheet() {
  const list = lib.heroes.all.flatMap((h) => h.skills.map((s) => ({ h, s })))
  const g = surface(540, 28 + 112 * list.length)
  for (const [j, k] of ['起势', '展开', '命中', '消散'].entries())
    label(g, 187 + j * 100, 13, k, cream, 'center')
  for (const [i, { h, s }] of list.entries()) {
    const y = i * 112 + 28
    label(g, 12, y + 46, h.name, sky)
    label(g, 12, y + 65, s.name, cream)
    for (let j = 0; j < 4; j++) {
      const x = 138 + j * 100
      tile(g, x, y, 100, 112)
      spellArt(g, s.effect, x + 49, y + 66, 31, [0.08, 0.32, 0.6, 0.81][j])
    }
  }
  return g
}

export function attackSheet() {
  const list = lib.towers.all
  const g = surface(540, 28 + 72 * list.length)
  for (let j = 0; j < 4; j++) label(g, 187 + j * 100, 13, '第 ' + (j + 1) + ' 帧', cream, 'center')
  for (const [i, t] of list.entries()) {
    const y = i * 72 + 28
    label(g, 12, y + 34, t.name, cream)
    for (let j = 0; j < 4; j++) {
      const left = 138 + j * 100
      tile(g, left, y, 100, 72)
      attackFrame(g, t.style, left + 49, y + 41, j)
    }
  }
  return g
}
export function groundSheet() {
  const g = surface(648, 670)
  const faces = [
    ['stone', '石面', rock],
    ['leaf', '树叶', moss],
    ['dirt', '泥土', soil],
    ['log', '原木', timber],
    ['plank', '木板', timber],
  ] as const
  label(g, 10, 15, '方块材质   16 × 16   /   方块正侧投影', cream)
  for (const [i, [kind, name, p]] of faces.entries()) {
    const x = 8 + i * 126
    tile(g, x, 32, 124, 83)
    for (let v = 0; v < 16; v++)
      for (let u = 0; u < 16; u++) rect(g, x + 20 + u, 54 + v, 1, 1, p[1 + Number(texture[kind][v][u])])
    box(g, x + 81, 72, 16, 16, p, kind)
    label(g, x + 62, 98, name, cream, 'center')
  }
  for (const [i, d] of regions.entries()) {
    const y = 118 + i * 136
    label(g, 11, y + 12, lib.chapters[i], cream)
    for (const [n, name] of ['地表', '岩壁', '道路', '栈桥', '河谷'].entries())
      label(g, 151 + n * 100, y + 12, name, sky, 'center')
    tile(g, 8, y + 26, 632, 107)
    for (const [j, p] of [d.floor, d.wall, d.trail, d.bridge, d.liquid].entries()) {
      const x = 151 + j * 100
      box(
        g,
        x,
        y + 81,
        23,
        19,
        p,
        j === 3
          ? 'plank'
          : j === 1
            ? 'brick'
            : j === 4
              ? 'plain'
              : i === 0 && j === 0
                ? 'leaf'
                : 'stone',
        i,
      )
      if (j === 0) {
        if (i) stratum(g, x, y + 62, i, 8)
        else diamond(g, x, y + 60, 5, grass[5], 2)
      }
      for (const [n, c] of p.entries()) rect(g, x - 35 + n * 10, y + 108, 10, 12, c)
    }
    if (i === 0) tree(g, 52, y + 111, 2)
    else outcrop(g, 52, y + 111, i, 2)
  }
  return g
}
export function marksSheet() {
  const marks = lib.levels.all
  const bottom = Math.ceil(marks.length / 5) * 118 + 28
  const g = surface(650, bottom + 126)
  label(g, 12, 13, '战场地标   ·   1×', cream)
  for (const [i, m] of marks.entries()) {
    const x = (i % 5) * 130,
      y = 28 + Math.floor(i / 5) * 118
    tile(g, x, y, 130, 118)
    landmark(g, m.landmark, x + 64, y + 80, 16)
    label(g, x + 64, y + 104, m.name, cream, 'center')
  }
  label(g, 12, bottom + 12, '地形机关   ·   待命与启动', cream)
  for (const [i, kind] of (Object.keys(siteInfo) as SiteKind[]).entries()) {
    const x = i * 93
    tile(g, x, bottom + 28, 93, 95)
    for (const on of [false, true])
      siteSprite(
        g,
        {
          x: x + (on ? 67 : 24),
          y: bottom + 82,
          def: { kind, pos: [0, 0] },
          cool: on ? 810 : 0,
          remaining: on ? 50 : 0,
          jam: 0,
          on,
        },
        on ? 19 : 0,
      )
    label(g, x + 46, bottom + 107, siteInfo[kind].name, sky, 'center')
  }
  return g
}
