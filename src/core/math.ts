export interface Point {
  x: number
  y: number
}
export type Pair = [number, number]
export const xy = (x: number, y: number): Point => ({ x, y })
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
export function random(seed: number) {
  let s = seed >>> 0 || 1
  return (max = 1) => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return ((s >>> 0) / 4294967296) * max
  }
}
export function nearestOn(a: Point, b: Point, p: Point) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1)
  return { x: a.x + dx * t, y: a.y + dy * t, t }
}
