import { drawLand, landscape, sample } from '../assets/land'
import { label, panel, resources, ring, slot, tip } from './ui'
import { icon } from '../assets/icons'
import { type Ctx, line, rect } from '../assets/ink'
import { tower } from '../assets/towers'
import { life, unit, unitHeight } from '../assets/units'

export function artSample() {
  const terrain = landscape(sample)
  return (g: Ctx, t = 0) => {
    drawLand(g, terrain, t)
    tower(g, 132, 191, 'bow', 2, Math.floor(t / 7) % 3)
    tower(g, 324, 246, 'red', 3, Math.floor(t / 6) % 3)
    const wave = Math.floor(t / 5) % 3
    unit(g, 159, 137, 'runner', wave, 1, true)
    unit(g, 244, 133, 'mush', wave)
    unit(g, 272, 200, 'tusk', wave)
    unit(g, 367, 274, 'knight', wave)
    life(g, 159, 137 - unitHeight('runner') - 3, 0.8)
    life(g, 244, 133 - unitHeight('mush'), 0.7)
    life(g, 272, 200 - unitHeight('tusk') - 3, 0.56, false, 26)
    life(g, 367, 274 - unitHeight('knight'), 0.94, true, 22)
    resources(g, 20, 375, 3, 8)
    for (const [i, k] of ['fast', 'pause'].entries()) {
      panel(g, 576 + i * 30, 6, 27, 27, 'button')
      icon(g, 589 + i * 30, 19, k)
    }
    const ids = ['bow', 'gear', 'ore', 'flame', 'shield']
    for (let i = 0; i < 5; i++) {
      const p = ring(403, 176, i)
      line(
        g,
        403 + Math.round((p.x - 403) * 0.45),
        176 + Math.round((p.y - 176) * 0.45),
        p.x,
        p.y,
        '#241d239e',
        3,
      )
    }
    for (let i = 0; i < 5; i++) {
      const { x, y } = ring(403, 176, i)
      slot(g, x, y, 30, i === 1)
      icon(g, x, y, ids[i])
    }
    tip(g, 464, 135, ['红晶机械塔', '速射 · 对空 · 能源', '相邻机械塔共享供能', '建造需要 120 晶石'])
    panel(g, 235, 317, 170, 39)
    panel(g, 239, 321, 32, 31, 'dark')
    g.save()
    g.beginPath()
    g.rect(240, 322, 30, 27)
    g.clip()
    unit(g, 255, 359, 'knight', 1)
    g.restore()
    rect(g, 240, 349, 29, 2, '#6aea4f')
    for (const [i, k] of ['shield', 'bow', 'flame', 'star'].entries()) {
      slot(g, 289 + 32 * i, 336, 32, i === 0)
      icon(g, 289 + 32 * i, 336, k)
      label(g, 302 + 32 * i, 345, String(i + 1), '#fff', 'right')
    }
  }
}
