import { rect, type Ctx, type Palette } from './ink'

// A cuboid with an authored front UV map. The base can swing away from the top.
export function cube(
  g: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  d: number,
  p: Palette,
  uv = '',
  swing = 0,
  side = '',
  top = '',
) {
  const front = uv.split('/'),
    right = side.split('/'),
    cap = top.split('/')
  const start = x - Math.floor((w + d) / 2)
  const slope = Math.round(w * 0.18)
  const yy = y - Math.floor(slope / 2)
  function dot(rows: string[], u: number, v: number, width: number, height: number, tone: number) {
    if (!rows[0]) return p[tone]
    const row = rows[Math.floor((v * rows.length) / height)]
    return p[parseInt(row[Math.floor((u * row.length) / width)], 36)] || p[tone]
  }
  for (let i = 0; i < w + d; i++) {
    const onSide = i >= w
    const off = onSide ? slope - Math.floor((i - w) * 0.72) : Math.floor((i * slope) / w)
    const b = yy + off
    for (let j = 0; j < h; j++) {
      const c = onSide
        ? dot(right, i - w, j, d, h, j === h - 1 ? 1 : 2)
        : dot(front, i, j, w, h, j === h - 1 ? 2 : 3)
      rect(g, start + i + (swing * j) / h, b - h + j, 1, 1, c)
    }
    const bottom = b - h
    const topY =
      yy -
      h +
      (i < d ? -Math.floor(i * 0.72) : -Math.floor(d * 0.72) + Math.floor(((i - d) * slope) / w))
    for (let py = topY; py < bottom; py++) {
      const l = Math.min(d - 1, Math.floor(((bottom - py - 1) * d) / (bottom - topY)))
      const u = Math.max(0, Math.min(w - 1, i - l))
      rect(g, start + i, py, 1, 1, dot(cap, u, l, w, d, py === bottom - 1 ? 5 : 4))
    }
  }
}

export const cloth = '33433443/34433333/33322233/33233343/32333233/23332232/22222222/11122111'
export const joint = '3332/4433/3332/3332/3322/2222/2211/1111'
export const sides = '2322/2232/2222/1222/2322/2221/1221/1111'
export const plates = '5554/4443/3432/3332/2222/4543/3332/1211'
export const topFleck = '44434444/34444434/44333444/44444544/44554443/44444444/34434454/44455444'
