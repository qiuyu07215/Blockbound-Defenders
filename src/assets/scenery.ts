import { diamond, sea, type Palette, type Ctx } from './ink'
import { fixture, gateHouse } from './fixtures'
export { sign } from './fixtures'
import { icon } from './icons'
import type { Site } from '../core/state'
import { siteInfo } from '../core/state'

export function gate(g: Ctx, x: number, y: number, p: Palette = sea) {
  gateHouse(g, x, y, p)
  icon(g, x, y - 26, 'heart')
}
export function siteSprite(g: Ctx, s: Site, t: number) {
  const {
    x,
    y,
    def: { kind },
  } = s
  const active =
    s.on &&
    s.jam <= t &&
    (kind === 'bridge' ? s.remaining > t : kind === 'bell' ? s.cool - t > 775 : true)
  fixture(g, x, y, kind, active, t)
  const done = s.on && kind !== 'bell' && kind !== 'bridge'
  if (!done && s.cool <= t) {
    const v = y - 27 + Math.floor(Math.sin(t * 0.1) * 2)
    diamond(g, x, v, 11, '#191723', 11)
    icon(g, x, v, siteInfo[kind].icon)
  }
  if (s.jam > t) icon(g, x, y - 18, 'close')
}
