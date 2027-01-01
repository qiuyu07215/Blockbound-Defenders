import type { Level, SiteDef, Wave } from './types'
import type { Pair } from '../core/math'
export const points = (s: string): Pair[] =>
  s
    .split(' ')
    .filter(Boolean)
    .map((p) => p.split(',').map(Number) as Pair)
export function stage(
  index: number,
  key: string,
  name: string,
  intro: string,
  coins: number,
  waves: Wave[],
  routes: string,
  pads: string,
  river: string,
  trees: string,
  banks: string,
  props: string,
  landmark: string,
  landPos: Pair,
  sites: SiteDef[],
): Level {
  const chapter = index < 6 ? 0 : index < 11 ? 1 : index < 17 ? 2 : 3
  const paths = routes.split('|').map(points)
  return {
    index,
    key,
    name,
    intro,
    coins,
    waves,
    routes: paths,
    pads: points(pads),
    river: points(river),
    woods: points(trees),
    banks: points(banks),
    props: points(props),
    landmark,
    landPos,
    sites,
    chapter,
    biome: chapter,
    seed: 8309 + index * 519,
    spawn:
      paths[0]
        .slice(1, -1)
        .reverse()
        .find(([x, y]) => x > 44 && x < 596 && y >= 84 && y <= 298) ?? paths[0].at(-2)!,
  }
}
