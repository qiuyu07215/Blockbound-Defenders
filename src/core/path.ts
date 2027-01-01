import { clamp, distance, nearestOn, type Pair, type Point, xy } from './math'

/** Precompute arc lengths. Movement, snapping and deterministic replays share this coordinate. */
export class Route {
  readonly nodes: Point[]
  readonly sums = [0]
  readonly length: number
  constructor(pairs: Pair[]) {
    this.nodes = pairs.map((a) => xy(...a))
    if (pairs.length < 2) throw Error('路线缺少端点')
    for (let i = 1; i < pairs.length; i++) {
      const len = distance(this.nodes[i - 1], this.nodes[i])
      if (!Number.isFinite(len) || len <= 0) throw Error('路线有无效路段')
      this.sums.push(this.sums[i - 1] + len)
    }
    this.length = this.sums.at(-1)!
  }
  at(s: number) {
    const d = clamp(s, 0, this.length)
    let i = 1
    while (this.sums[i] < d) i++
    const a = this.nodes[i - 1],
      b = this.nodes[i],
      t = (d - this.sums[i - 1]) / (this.sums[i] - this.sums[i - 1])
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, flip: b.x > a.x }
  }
  project(p: Point) {
    let best = Infinity,
      s = 0
    for (let i = 1; i < this.nodes.length; i++) {
      const q = nearestOn(this.nodes[i - 1], this.nodes[i], p)
      const d = distance(p, q)
      if (d < best) {
        best = d
        s = this.sums[i - 1] + (this.sums[i] - this.sums[i - 1]) * q.t
      }
    }
    return { ...this.at(s), s, d: best }
  }
}
export function snap(routes: Route[], point: Point) {
  return routes.map((path, index) => ({ ...path.project(point), index })).sort((a, b) => a.d - b.d)[0]
}
