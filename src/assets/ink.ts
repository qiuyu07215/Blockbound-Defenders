import { type Pair } from '../core/math'

export type Ctx = CanvasRenderingContext2D
export type Palette = readonly string[]
export function surface(w = 640, h = 360) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  g.imageSmoothingEnabled = false
  return g
}
const sprites = new Map<string, HTMLCanvasElement>()
export function stamp(
  g: Ctx,
  key: string,
  x: number,
  y: number,
  w: number,
  h: number,
  draw: (pen: Ctx) => void,
  scale = 1,
  mirror = false,
) {
  let c = sprites.get(key)
  if (!c) {
    const pen = surface(w, h)
    draw(pen)
    c = pen.canvas
    sprites.set(key, c)
  }
  x = Math.round(x)
  y = Math.round(y)
  if (mirror) {
    g.save()
    g.translate(x + w * scale, y)
    g.scale(-1, 1)
    x = 0
    y = 0
  }
  g.drawImage(c, x, y, w * scale, h * scale)
  if (mirror) g.restore()
}
export function rect(g: Ctx, x: number, y: number, w: number, h: number, c: string) {
  g.fillStyle = c
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
export function line(g: Ctx, x: number, y: number, x2: number, y2: number, c: string, width = 1) {
  x = Math.round(x)
  y = Math.round(y)
  x2 = Math.round(x2)
  y2 = Math.round(y2)
  const dx = Math.abs(x2 - x),
    dy = -Math.abs(y2 - y),
    sx = x < x2 ? 1 : -1,
    sy = y < y2 ? 1 : -1
  let err = dx + dy
  g.fillStyle = c
  const d = width >> 1
  for (;;) {
    g.fillRect(x - d, y - d, width, width)
    if (x === x2 && y === y2) break
    const e = 2 * err
    if (e >= dy) {
      err += dy
      x += sx
    }
    if (e <= dx) {
      err += dx
      y += sy
    }
  }
}
export function poly(g: Ctx, p: Pair[], c: string) {
  const ys = p.map((a) => a[1])
  const end = Math.max(...ys)
  g.fillStyle = c
  for (let y = Math.floor(Math.min(...ys)); y < end; y++) {
    const xs: number[] = []
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length]
      if (a[1] <= y + 0.5 !== b[1] <= y + 0.5)
        xs.push(Math.round(a[0] + ((y + 0.5 - a[1]) * (b[0] - a[0])) / (b[1] - a[1])))
    }
    xs.sort((a, b) => a - b)
    for (let i = 0; i + 1 < xs.length; i += 2) g.fillRect(xs[i], y, xs[i + 1] - xs[i], 1)
  }
}
export function oval(g: Ctx, x: number, y: number, rx: number, ry: number, c: string) {
  g.fillStyle = c
  for (let i = -Math.floor(ry); i <= ry; i++) {
    const w = Math.round(rx * Math.sqrt(1 - (i * i) / (ry * ry + 0.5)))
    g.fillRect(Math.round(x) - w, Math.round(y) + i, 2 * w + 1, 1)
  }
}
export function diamond(g: Ctx, x: number, y: number, r: number, c: string, h = r / 2) {
  poly(
    g,
    [
      [x - r, y],
      [x, y - h],
      [x + r, y],
      [x, y + h],
    ],
    c,
  )
}
export function pixels(g: Ctx, x: number, y: number, rows: string[], colors: Palette, scale = 1) {
  for (let v = 0; v < rows.length; v++) {
    const row = rows[v]
    for (let u = 0; u < row.length; u++) {
      const c = colors[parseInt(row[u], 36)]
      if (c) rect(g, x + u * scale, y + v * scale, scale, scale, c)
    }
  }
}
export const pal = (s: string) => s.split(' ').map((c) => '#' + c)
export const rock = pal('30313b 494853 696974 939399 b5b5b0 d9d8c7 faf0d4')
export const timber = pal('392226 58331e 7c4925 9f6332 bd8145 e4ae61 ffda89')
export const iron = pal('202733 354056 536279 75889a a3b8c2 d9e2de fffbef')
export const bronze = pal('3d2525 6e3826 964623 ca6a2d ed9943 ffc567 ffe4a6')
export const gold = pal('512826 954723 c36e1c e6981e ffca39 ffee73 ffface')
export const scarlet = pal('381927 731c2c a32a2b dd3931 fd5b34 ff9464 ffe1ab')
export const sea = pal('0e2234 123852 105977 21879f 2dc9cd 76fff5 ddfff6')
export const indigo = pal('201a35 362556 563f88 795bba a382f4 cdacf9 ffe6ff')
export const moss = pal('173426 244629 306526 508b2b 77af32 9bcc41 c9e95d')
export const grass = pal('1f4727 386126 5e8c31 77aa3e 8abc49 9bca51 b6d860')
export const soil = pal('35202a 51332b 724531 925d3b ad7149 c78a57 dbaf6b')
export const ice = pal('202d53 2b5388 3981b0 51afd9 89dced beffff f3ffff')
export type Grain = 'plank' | 'stone' | 'log' | 'leaf' | 'dirt' | 'plate' | 'plain' | 'brick' | 'turf'

// Sculpt the faces in local texture space. A two-pixel run climbs a pixel per step.
const upper = {
  stone: [
    '1221122111212211',
    '2233322112333222',
    '3321212233222221',
    '1222222222221122',
    '1122333211212221',
    '2222221122212222',
    '1221122223322211',
    '2222212221122332',
  ],
  leaf: [
    '1233321212223212',
    '2331322333223323',
    '3122112331222221',
    '2122332212123322',
    '2211322122233312',
    '3222213321123221',
    '2333212323211222',
    '1231122123332133',
  ],
  dirt: [
    '1122222123321122',
    '2221332122322132',
    '3231222211112222',
    '2222133321122211',
    '1322212222233122',
    '3321122112322221',
    '2221331222221122',
    '2212221221132221',
  ],
  log: [
    '2312221231122132',
    '2212321331212232',
    '2211321321212222',
    '2321211221212321',
    '2321212221112321',
    '1321212231122311',
    '1212213231122322',
    '2212213231222322',
  ],
  plank: [
    '3332322222233322',
    '2222221122222222',
    '2122333222211222',
    '1111111111111111',
    '3322223332223233',
    '2221122222112222',
    '2222222112233322',
    '1111111111111111',
  ],
}
// Lower halves break the repeat on tall walls, logs and broad top faces.
export const texture = {
  stone: [
    ...upper.stone,
    '2232221122223321',
    '1222222233212222',
    '1123322211122233',
    '3222212212233222',
    '2232113222222112',
    '2122221221112223',
    '1123332222222222',
    '2222212223322211',
  ],
  leaf: [
    ...upper.leaf,
    '2332223221123222',
    '3223212232112321',
    '1222333212223122',
    '2123111123312223',
    '2233122321123312',
    '3221223322312212',
    '2322112232122233',
    '1223322112223312',
  ],
  dirt: [
    ...upper.dirt,
    '3221122332223322',
    '2211122212321222',
    '2232322221112223',
    '1122223322222331',
    '1223311122222221',
    '2222112223312222',
    '3322223221222111',
    '2221122222223322',
  ],
  log: [
    ...upper.log,
    '1222221332122322',
    '1213222231112321',
    '2212321231222322',
    '2312222232222321',
    '1321221322212311',
    '1312211231122321',
    '2211212231122321',
    '2311221231212221',
  ],
  plank: [
    ...upper.plank,
    '2323333223333322',
    '2122222112222222',
    '2222333222221221',
    '1111111111111111',
    '2233222333322323',
    '2222122222222112',
    '2212222211332222',
    '1111111111111111',
  ],
}
export function box(
  g: Ctx,
  x: number,
  y: number,
  r: number,
  h: number,
  p: Palette,
  kind: Grain = 'plain',
  variant = 0,
) {
  const d = Math.round(r / 2),
    top = y - h
  for (const s of [-1, 1]) {
    const base = s === -1 ? 3 : 2
    for (let i = 0; i < r; i++) {
      const px = x + (s === 1 ? i : -i - 1),
        py = top + d - Math.floor((i * d) / r)
      rect(g, px, py, 1, h, p[base])
      if (kind === 'plain') continue
      if (kind === 'plate') {
        rect(g, px, py, 1, 1, p[base + 1])
        rect(g, px, py + h - 1, 1, 1, p[base - 1])
        if ((i === 2 || i === r - 3) && h >= 5) rect(g, px, py + 2, 1, 1, p[5])
        continue
      }
      for (let v = 0; v < h; v++) {
        const u = i + variant * 3
        let shade = base
        if (kind === 'brick') {
          const seam = (u + Math.floor(v / 5) * 5) % 10 === 0
          shade += v % 5 === 4 || seam ? -1 : v % 5 === 0 ? 1 : 0
          if (i === 0) shade = base + 1
        } else {
          const tex = texture[kind === 'turf' ? 'dirt' : kind]
          shade += Number(tex[(v + (kind === 'plank' ? 0 : variant)) % 16][u % 16]) - 2
        }
        if (i === 0 && s === -1 && kind !== 'log') shade++
        if (shade !== base) rect(g, px, py + v, 1, 1, p[shade])
      }
    }
  }
  diamond(g, x, top + 1, r, p[4], d)
  if (kind === 'leaf' || kind === 'dirt' || kind === 'stone' || kind === 'turf' || kind === 'plank') {
    const tex = texture[kind === 'turf' ? 'leaf' : kind]
    for (let i = 0; i < r; i++)
      for (let j = 0; j < r; j++) {
        const v = Number(tex[(i + variant) % 16][(j + 3 * variant) % 16])
        if (v !== 2) rect(g, x + i - j - 1, top - d + 1 + Math.floor((i + j) / 2), 2, 1, p[2 + v])
      }
  } else if (kind === 'log') {
    for (let i = r - 2; i > 0; i -= 2) diamond(g, x, top + 1, i, p[i % 4 < 2 ? 3 : 5])
  }
  if (kind !== 'leaf' && kind !== 'turf') {
    line(g, x - r, top, x - 1, top + d - 1, p[5])
    line(g, x, top + d - 1, x + r - 1, top, p[4])
  }
}
const unshaded = new WeakSet<Ctx>()
export function spriteSurface(w: number, h: number) {
  const g = surface(w, h)
  unshaded.add(g)
  return g
}
export function shade(g: Ctx, x: number, y: number, r: number) {
  if (unshaded.has(g)) return
  oval(g, x + 2, y + 1, r, Math.round(r * 0.38), '#17222c48')
  oval(g, x, y, r * 0.7, Math.round(r * 0.29), '#14152b4d')
}
