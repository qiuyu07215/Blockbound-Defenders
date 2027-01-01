import { iron, rect, stamp, type Ctx } from './ink'
import { symbol } from './items'
import { Art } from './library'
export const imported: Record<string, string> = {
  gear: 'craftiverse:gear',
  shield: 'craftiverse:kite_shield',
  feather: 'craftiverse:gale_plume',
  fang: 'calamity:mandible',
  echo: 'craftiverse:ancient_chime',
}
for (const e of Art.entries) {
  if (e.key.startsWith('blockbound:')) imported[e.id[2].toLowerCase() + e.id.slice(3)] = e.key
}
export function icon(g: Ctx, x: number, y: number, key: string, k = 1) {
  if (key.includes(':') || imported[key]) return Art.icon(g, x, y, imported[key] ?? key, 16 * k)
  stamp(
    g,
    'icon' + key,
    x - 8 * k,
    y - 8 * k,
    16,
    16,
    (u) => {
      if (key === 'pause') {
        for (const a of [3, 10]) {
          rect(u, a, 3, 4, 11, iron[1])
          rect(u, a, 2, 4, 11, iron[6])
          rect(u, a + 2, 2, 2, 11, iron[4])
        }
      } else if (key === 'fast' || key === 'play') {
        for (const a of key === 'fast' ? [1, 8] : [5])
          for (let i = 0; i < 7; i++) {
            rect(u, a + i, 3 + i, 1, 13 - 2 * i, iron[1])
            rect(u, a + i, 2 + i, 1, 12 - 2 * i + (i === 6 ? 1 : 0), iron[i < 4 ? 6 : 4])
          }
      } else symbol(u, key)
    },
    k,
  )
}
