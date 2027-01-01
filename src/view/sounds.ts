import type { Mechanism } from '../data/types'

// Short, unpitched effects or individual decaying tones. Each layer is a
// texture, start/end frequency (Hz), length (ms), weight and optional offset.
type Layer = [
  shape: 'tone' | 'reed' | 'noise' | 'wood',
  from: number,
  to: number,
  ms: number,
  level: number,
  offset?: number,
]
interface Patch {
  peak: number
  gap: number
  layers: Layer[]
}
const effect = (peak: number, gap: number, ...layers: Layer[]): Patch => ({ peak, gap, layers })
const patches = {
  click: effect(0.15, 0.035, ['wood', 680, 330, 52, 0.75], ['noise', 4600, 900, 24, 0.65]),
  build: effect(
    0.39,
    0.07,
    ['wood', 180, 66, 210, 1],
    ['noise', 2700, 530, 119, 0.85],
    ['wood', 271, 123, 160, 0.75, 84],
    ['tone', 1600, 1180, 175, 0.25, 89],
  ),
  cast: effect(
    0.32,
    0.09,
    ['tone', 340, 1080, 310, 0.76],
    ['noise', 500, 4400, 370, 0.76],
    ['tone', 1000, 420, 250, 0.48, 55],
  ),
  wave: effect(
    0.36,
    0.35,
    ['reed', 164, 195, 700, 0.81],
    ['reed', 169, 192, 655, 0.46, 26],
    ['wood', 269, 365, 560, 0.27],
    ['noise', 580, 115, 414, 0.77],
  ),
  leak: effect(
    0.38,
    0.24,
    ['reed', 225, 64, 430, 0.88],
    ['wood', 133, 48, 410, 0.9, 91],
    ['noise', 900, 220, 260, 0.72],
  ),
  coin: effect(
    0.18,
    0.18,
    ['tone', 1260, 1195, 140, 0.68],
    ['tone', 1760, 1710, 182, 0.38, 35],
    ['noise', 3900, 1400, 32, 0.28],
  ),
  win: effect(
    0.35,
    0.4,
    ['tone', 404, 1065, 720, 0.7],
    ['tone', 730, 1510, 530, 0.4, 119],
    ['noise', 4000, 1260, 630, 0.28],
  ),
  loss: effect(
    0.37,
    0.4,
    ['reed', 232, 54, 740, 0.83],
    ['wood', 94, 41, 720, 0.78],
    ['noise', 1300, 120, 490, 0.7],
  ),
  bow: effect(
    0.245,
    0.093,
    ['noise', 4300, 1150, 115, 1],
    ['wood', 465, 124, 142, 0.68],
    ['noise', 1450, 3700, 174, 0.78, 19],
    ['tone', 1140, 377, 105, 0.12, 26],
  ),
  bolt: effect(
    0.29,
    0.12,
    ['noise', 3700, 880, 138, 1],
    ['wood', 170, 67, 240, 0.9],
    ['tone', 624, 302, 156, 0.25, 24],
  ),
  steel: effect(
    0.23,
    0.12,
    ['tone', 958, 894, 131, 0.46],
    ['tone', 1740, 1600, 82, 0.26],
    ['noise', 2810, 620, 146, 1],
    ['wood', 182, 93, 135, 0.68],
  ),
  rune: effect(
    0.27,
    0.14,
    ['tone', 321, 80, 283, 1],
    ['noise', 1780, 387, 257, 0.78],
    ['tone', 782, 284, 191, 0.31, 25],
  ),
  ice: effect(
    0.2,
    0.145,
    ['noise', 5120, 2570, 166, 1],
    ['tone', 1920, 1640, 212, 0.45, 17],
    ['tone', 2571, 2312, 137, 0.32, 41],
  ),
  spark: effect(
    0.19,
    0.115,
    ['reed', 763, 120, 112, 0.68],
    ['noise', 3420, 1500, 84, 0.88],
    ['tone', 1300, 543, 138, 0.23],
  ),
  blast: effect(
    0.3,
    0.17,
    ['wood', 141, 45, 319, 0.89],
    ['noise', 1980, 187, 334, 1],
    ['noise', 780, 182, 210, 0.6, 68],
  ),
  hit: effect(0.17, 0.135, ['noise', 2300, 360, 95, 1], ['tone', 207, 76, 112, 0.89]),
  armor: effect(
    0.21,
    0.15,
    ['noise', 3100, 1280, 83, 1],
    ['tone', 911, 806, 124, 0.44],
    ['tone', 1631, 1460, 165, 0.35],
    ['wood', 176, 88, 80, 0.7],
  ),
  upgrade: effect(
    0.34,
    0.09,
    ['wood', 202, 90, 168, 0.86],
    ['noise', 4100, 1200, 97, 1],
    ['tone', 1096, 954, 259, 0.5],
    ['tone', 1710, 1608, 261, 0.34, 85],
  ),
  move: effect(
    0.19,
    0.18,
    ['noise', 1080, 530, 90, 1],
    ['wood', 225, 95, 97, 0.55],
    ['noise', 1310, 570, 130, 1, 65],
  ),
  danger: effect(
    0.37,
    0.44,
    ['reed', 304, 196, 475, 0.68],
    ['reed', 309, 204, 470, 0.49],
    ['noise', 350, 149, 350, 0.66],
    ['wood', 187, 108, 320, 0.91, 261],
  ),
}
export type Cue = keyof typeof patches
export const shotSounds: Record<Mechanism, Cue> = {
  bow: 'bow',
  bolt: 'bolt',
  forge: 'steel',
  rune: 'rune',
  lava: 'blast',
  void: 'rune',
  beam: 'spark',
  red: 'spark',
  brew: 'blast',
  frost: 'ice',
  web: 'steel',
  fungus: 'blast',
  barracks: 'steel',
  echo: 'rune',
  beacon: 'spark',
  star: 'rune',
}
export const battleCues = new Set<Cue>([...Object.values(shotSounds), 'hit', 'armor', 'coin'])
export const gap = (cue: Cue) => patches[cue].gap
export const sampleRate = 24000

// Generate once per cue, outside the simulation. A band-limited noise burst
// supplies the string, stone or metal transient without additional downloads.
export function synthesize(cue: Cue, take = 0) {
  const { layers, peak } = patches[cue]
  const end = Math.max(...layers.map(([, , , length, , start = 0]) => start + length))
  const pcm = new Float32Array(end * 24)
  let seed = 1834 + take * 947
  for (const [shape, from, to, ms, strength, offset = 0] of layers) {
    const samples = ms * 24
    let phase = 0,
      low = 0,
      slow = 0
    const attack = Math.min(samples * 0.07, shape === 'noise' ? 33 + take * 7 : 110)
    for (let i = 0; i < samples; i++) {
      const u = i / samples,
        f = from * Math.pow(to / from, u) * (1 + take * (shape === 'noise' ? 0.12 : -0.027))
      phase += f / sampleRate
      const angle = phase * Math.PI * 2
      let value = Math.sin(angle)
      if (shape === 'wood') value += 0.32 * Math.sin(angle * 2.51) + 0.23 * Math.sin(angle * 3.73)
      if (shape === 'reed') value += 0.47 * Math.sin(2 * angle) + 0.21 * Math.sin(3 * angle)
      if (shape === 'noise') {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
        const k = 1 - Math.exp((-2 * Math.PI * f) / sampleRate)
        low += k * (seed / 2147483648 - 1 - low)
        slow += (low - slow) * k * 0.21
        value = (low - slow) * 2
      }
      const decay = cue === 'wave' ? 2.95 : shape === 'noise' ? 3.2 + take * 0.26 : 3.7 + take * 0.25
      const envelope = Math.min(1, i / attack, (samples - 1 - i) / 96) * Math.exp(-u * decay)
      pcm[offset * 24 + i] += value * envelope * strength
    }
  }
  const scale = peak / pcm.reduce((m, x) => Math.max(m, Math.abs(x)), 0.0001)
  for (let i = 0; i < pcm.length; i++) pcm[i] *= scale
  return pcm
}
