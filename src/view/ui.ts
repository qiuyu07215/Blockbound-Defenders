import { rect, line, type Ctx, stamp, surface } from '../assets/ink'
import { icon } from '../assets/icons'
export const white = '#fffcec',
  cream = '#ffdf80',
  mint = '#7dff99',
  gray = '#cbc8c3',
  ink = '#16151e',
  purple = '#db9dff',
  sky = '#83eeff'
// Read Fusion Pixel at cell centres, bypassing platform font smoothing.
const sheets: Ctx[] = []
const letters = new Map<string, { sheet: Ctx; sx: number; sy: number; w: number }>()
// The bundled SC face lacks 鳐. Keep its baseline and 12 px advance on all platforms.
const rayGlyph = [
  '.#.......##.',
  '.###..###...',
  '#..#..#.#.#.',
  '..#.......#.',
  '#####.#.#...',
  '#.#.#.#####.',
  '#####.#.#...',
  '#.#.#######.',
  '#####...#...',
  '......#.#.#.',
  '..###.#####.',
  '##........#.',
]
let glyphPen: Ctx
function glyph(char: string, col: string) {
  const key = col + char
  const hit = letters.get(key)
  if (hit) return hit
  if (!glyphPen) {
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 64
    glyphPen = c.getContext('2d', { willReadFrequently: true })!
    glyphPen.font = '48px "Fusion Pixel 12px Proportional SC", monospace'
  }
  const p = glyphPen
  p.clearRect(0, 0, 64, 64)
  p.fillStyle = col
  if (char === '鳐') {
    for (const [y, row] of rayGlyph.entries())
      for (let x = 0; x < row.length; x++) {
        if (row[x] === '#') p.fillRect(4 + x * 4, 4 + y * 4, 4, 4)
      }
  } else p.fillText(char, 4, 44)
  const w = char === '鳐' ? 12 : Math.round(p.measureText(char).width / 4)
  const idx = letters.size
  const sheet = sheets[idx >> 10] ?? (sheets[idx >> 10] = surface(512, 512))
  const sx = (idx % 32) * 16,
    sy = ((idx >> 5) % 32) * 16
  const rgba = p.getImageData(0, 0, 64, 64).data
  sheet.fillStyle = col
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      if (rgba[((4 * y + 2) * 64 + (4 * x + 2)) * 4 + 3] > 125) sheet.fillRect(sx + x, sy + y, 1, 1)
    }
  const info = { sheet, sx, sy, w }
  letters.set(key, info)
  return info
}
export function textWidth(t: string) {
  let w = 0
  for (const ch of t) w += glyph(ch, white).w
  return w
}
export function label(
  g: Ctx,
  x: number,
  y: number,
  t: string,
  col = white,
  align: CanvasTextAlign = 'left',
  size = 12,
  shadow = true,
) {
  const d = Math.max(1, Math.round(size / 12))
  x = Math.round(x - d * (align === 'center' ? textWidth(t) / 2 : align === 'right' ? textWidth(t) : 0))
  y = Math.round(y) - 7 * d
  for (const c of shadow ? ['#201920', col] : [col]) {
    let xx = x - d
    const offset = c === col ? 0 : d
    for (const ch of t) {
      const a = glyph(ch, c)
      g.drawImage(a.sheet.canvas, a.sx, a.sy, 16, 16, xx + offset, y + offset, 16 * d, 16 * d)
      xx += a.w * d
    }
  }
}
export function panel(
  g: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  mode: 'stone' | 'slot' | 'button' | 'dark' | 'active' | 'pressed' | 'disabled' = 'stone',
) {
  stamp(g, 'panel' + mode + w + 'x' + h, x, y, w, h, (u) => {
    const [edge, hi, mid, lo] = {
      stone: ['#181822', '#f6f4e8', '#b9b9b9', '#585864'],
      slot: ['#373743', '#333341', '#626273', '#e1dfdb'],
      dark: ['#14141e', '#7e8189', '#3c3c48', '#272733'],
      button: ['#16161e', '#c5c5c5', '#787883', '#3d3c4b'],
      active: ['#ffeda1', '#d9ebff', '#69769b', '#373b66'],
      pressed: ['#11111b', '#363141', '#565162', '#928b9d'],
      disabled: ['#191920', '#62616b', '#464652', '#292933'],
    }[mode]
    rect(u, 1, 0, w - 2, h, edge)
    rect(u, 0, 1, w, h - 2, edge)
    rect(u, 1, 1, w - 2, h - 2, lo)
    rect(u, 1, 1, w - 3, h - 3, hi)
    rect(u, 3, 3, w - 6, h - 6, mid)
    if (mode === 'button' || mode === 'active' || mode === 'stone') {
      for (let i = 0; i < w; i += 7)
        for (let j = 0; j < h; j += 4) {
          const n = ((i + 17) * 53 + (j + 3) * 173 + i * j * 19) % 61
          if (i > 3 && i < w - 9 && j > 2 && j < h - 5 && n < 21)
            rect(u, i, j, (n % 4) + 2, 1 + (n % 2), n < 9 ? '#ffffff0e' : '#15151e14')
        }
    }
  })
}
export function slot(g: Ctx, x: number, y: number, size = 24, on = false) {
  panel(g, x - size / 2, y - size / 2, size, size, on ? 'active' : 'stone')
  panel(g, x - size / 2 + 2, y - size / 2 + 2, size - 4, size - 4, 'slot')
}
export function tip(g: Ctx, x: number, y: number, lines: string[], width?: number) {
  const w = width ?? Math.ceil(Math.max(...lines.map((t) => textWidth(t)))) + 14,
    h = lines.length * 15 + 10
  x = Math.round(Math.min(638 - w, Math.max(1, x)))
  y = Math.round(Math.min(358 - h, Math.max(1, y)))
  rect(g, x + 1, y, w - 2, h, '#0f0918f5')
  rect(g, x, y + 1, 1, h - 2, '#16101c')
  rect(g, x + w - 1, y + 1, 1, h - 2, '#16101c')
  for (const i of [1, w - 2]) rect(g, x + i, y + 1, 1, h - 2, '#5629a0')
  line(g, x + 1, y + 1, x + w - 2, y + 1, '#7941c2')
  line(g, x + 1, y + h - 2, x + w - 2, y + h - 2, '#472482')
  lines.forEach((s, i) =>
    label(g, x + 7, y + 12 + i * 15, s, [cream, white, gray, mint, sky, purple][i % 6]),
  )
}
export function resources(g: Ctx, hp: number, ore: number, wave: number, total: number) {
  panel(g, 6, 6, 164, 27)
  panel(g, 9, 9, 158, 21, 'dark')
  for (const [i, id] of ['heart', 'gem', 'flag'].entries()) {
    const x = [20, 68, 122][i]
    if (i) rect(g, x - 12, 12, 1, 15, ink)
    icon(g, x, 19, id)
    label(g, x + 11, 19, [String(hp), String(ore), wave + '/' + total][i], [white, mint, cream][i])
  }
}
export function ring(x: number, y: number, i: number, n = 5, r = 39) {
  const a = -Math.PI / 2 + (i * Math.PI * 2) / n
  return { x: Math.round(x + Math.cos(a) * r), y: Math.round(y + Math.sin(a) * r) }
}
