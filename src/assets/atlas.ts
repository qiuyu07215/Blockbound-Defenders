import { surface, spriteSurface, box, moss, rock, soil, timber, type Ctx } from './ink'
import { attackFrame, spellArt } from './effects'
import { paintOutcrop } from './strata'
import { fixture, paintTree } from './fixtures'
import { paintLandmark } from './landmarks'
import type { SpellType, Mechanism, SiteKind } from '../data/types'
import { drawBody } from './units'
import { drawTower } from './towers'

const faces = { leaf: moss, dirt: soil, stone: rock, plank: timber, log: timber }
const poses: Record<string, number> = {
  units: 6,
  champions: 6,
  towers: 12,
  mill: 12,
  landmarks: 8,
  terrain: 1,
  sites: 2,
  skills: 4,
  attacks: 4,
  blocks: 1,
}
function paint(g: Ctx, group: string, key: string, k: number) {
  switch (group) {
    case 'towers':
      return drawTower(g, key, 1 + Math.floor(k / 3), k % 3)
    case 'units':
    case 'champions':
      return drawBody(g, key, k)
    case 'mill':
    case 'landmarks':
      return paintLandmark(g, key, 56, 87, k)
    case 'terrain': {
      const [chapter, index] = key.split('-').map(Number)
      if (chapter === 0) {
        g.save()
        g.translate(8, 0)
        paintTree(g, index)
        g.restore()
      } else paintOutcrop(g, 48, 80, chapter, index)
      return
    }
    case 'sites':
      return fixture(g, 32, 50, key as SiteKind, k !== 0, 3 * k)
    case 'skills':
      return spellArt(g, key as SpellType, 56, 66, 31, [0.08, 0.32, 0.6, 0.81][k])
    case 'attacks':
      return attackFrame(g, key as Mechanism, 48, 53, k)
    case 'blocks': {
      const id = key as keyof typeof faces
      return box(g, 24, 32, 16, 16, faces[id], id)
    }
    default:
      throw Error(group)
  }
}
// Render without terrain shadows. Draw outside the cell as well, so a cropped detail is detectable.
export function render(keys: string[], size: number, group: string) {
  const count = poses[group],
    towers = group === 'towers'
  const sheet = surface(size * count, size * keys.length)
  const pad = 16
  const w = size + 2 * pad
  const cell = spriteSurface(w, w)
  const problems: string[] = []
  const stats: { key: string; poses: number; colors: number; margin: number }[] = []
  const stamps = new Map<string, string>()
  const frames = new Set<string>()
  cell.translate(pad, pad)
  for (const [i, key] of keys.entries()) {
    let colors = 0,
      margin = size
    const edge = [size, size, size, size]
    frames.clear()
    for (let k = 0; k < count; k++) {
      cell.clearRect(-pad, -pad, w, w)
      paint(cell, group, key, k)
      const p = cell.getImageData(0, 0, w, w).data
      const shades = new Set<number>()
      for (let j = 0; j < p.length; j += 4) {
        if (!p[j + 3]) {
          if (p[j] || p[j + 1] || p[j + 2]) throw Error('RGB in transparent area')
          continue
        }
        if (p[j + 3] !== 255) throw Error('Partial alpha on ' + key + ' ' + k)
        const x = ((j / 4) % w) - pad,
          y = Math.floor(j / 4 / w) - pad
        edge[0] = Math.min(edge[0], x)
        edge[1] = Math.min(edge[1], y)
        edge[2] = Math.min(edge[2], size - 1 - x)
        edge[3] = Math.min(edge[3], size - 1 - y)
        margin = Math.min(margin, x, y, size - 1 - x, size - 1 - y)
        shades.add(p[j] * 65536 + p[j + 1] * 256 + p[j + 2])
      }
      const img = cell.canvas.toDataURL()
      const id = key + (towers ? '-' + (1 + Math.floor(k / 3)) : '')
      if (stamps.has(img) && stamps.get(img) !== id) problems.push(id + ' duplicates ' + stamps.get(img))
      stamps.set(img, id)
      frames.add(img)
      if (shades.size < (group === 'skills' || group === 'attacks' ? 2 : 4) || shades.size > 48)
        problems.push(key + ' ' + k + ' colors ' + shades.size)
      colors = Math.max(colors, shades.size)
      copy(sheet, cell, pad, size, k, i)
    }
    stats.push({ key, poses: frames.size, colors, margin })
    if (margin < 1) problems.push(key + ' margins ' + edge.join('/'))
    if (frames.size < (towers ? 4 : group === 'landmarks' ? 2 : Math.min(count, 3)))
      problems.push(key + ' static poses')
  }
  return { png: sheet.canvas.toDataURL().split(',')[1], stats, problems }
}
function copy(target: Ctx, cell: Ctx, pad: number, size: number, k: number, row: number) {
  target.drawImage(cell.canvas, pad, pad, size, size, k * size, row * size, size, size)
}
