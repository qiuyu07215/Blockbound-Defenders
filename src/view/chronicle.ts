import { stories } from '../data/chronicle'
import type { Level } from '../data/types'
import { drawLand, landscape, type Terrain } from '../assets/land'
import { lib } from '../data/library'
import { cleared, scoreKey, type Profile } from '../core/save'
import { rect } from '../assets/ink'
import { icon } from '../assets/icons'
import { unit } from '../assets/units'
import { landmark } from '../assets/landmarks'
import { label, cream, sky, gray, mint, white, panel } from './ui'
import { section, stars, title, words } from './shared'
import type { Controls } from './controls'
import { chapterLevels } from './campaign'

// Frame a small stretch of the same road and river around the chapter's landmark.
const scenery: Terrain[] = []
function setting(ch: number) {
  return (scenery[ch] ??= landscape({
    biome: ch,
    seed: 372 + ch * 240,
    pads: [],
    routes: [
      [
        [-32, 128],
        [142, 215],
        [191, 191],
        [265, 228],
        [357, 182],
        [437, 222],
        [675, 103],
      ],
    ],
    river: [
      [126, 75],
      [265, 144],
      [364, 94],
      [399, 112],
      [399, 201],
      [361, 220],
      [420, 250],
      [420, 390],
    ],
    woods: [
      [186, 181],
      [224, 158],
      [262, 157],
      [338, 151],
      [449, 178],
      [457, 198],
    ],
    props: [
      [288, 137],
      [312, 160],
      [428, 161],
    ],
    banks: [
      [125, 124],
      [221, 115],
      [299, 127],
      [412, 110],
    ],
  }))
}
export function chronicle(
  ui: Controls,
  p: Profile,
  ch: number,
  back: () => void,
  prologue: boolean,
  toggle: () => void,
  open: (l: Level, hard: boolean) => void,
) {
  const { g } = ui
  const list = chapterLevels(ch)
  const boss = list.at(-1)!
  const complete = cleared(p) > boss.index
  const entry = stories[ch]
  const ending = complete && !prologue
  const end = ending && ch === stories.length - 1
  const heading = end ? '棱门战役 · 终章' : lib.chapters[ch] + ' · 战记'
  title(
    ui,
    heading,
    back,
    complete ? '已守住 ' + list.length + ' 关' : '守住 ' + boss.name + ' 解锁尾声',
  )
  section(g, 26, 61, 300, 270)
  section(g, 332, 61, 282, 270)
  label(g, 176, 87, entry.name, cream, 'center', 24)
  const time = Math.floor(ui.time / 40)
  g.save()
  g.beginPath()
  g.rect(34, 105, 284, 91)
  g.clip()
  g.translate(-144, -24)
  drawLand(g, setting(end ? 0 : ch), time)
  g.restore()
  const focus = end ? lib.levels.get('meadow') : ending ? boss : list[0]
  landmark(g, focus.landmark, 175, 178, time)
  const cast = end
    ? lib.heroes.all.slice(0, 4)
    : [lib.heroes.get(['knight', 'scout', 'smith', 'mage'][ch])]
  for (const [i, h] of cast.entries()) {
    const x = end ? [62, 100, 247, 283][i] : 84
    unit(g, x, 185, h.look, Math.floor(time / 8 + i) % 4, 1, x < 175)
  }
  if (!end && ending) icon(g, 284, 134, 'star', 2)
  label(g, 42, 211, ending ? '尾声' : '序章', sky)
  if (end) label(g, 92, 211, '四章已通关', mint)
  if (complete)
    ui.button(
      'story-switch',
      225,
      200,
      91,
      22,
      ending ? '再读序章' : '阅读尾声',
      toggle,
      false,
      undefined,
      ending ? 'back' : 'next',
    )
  words(g, ending ? entry.after : entry.before, 42, 231, 266, white, 17)
  const starsOf = (hard: boolean) => list.reduce((s, l) => s + (p.stars[scoreKey(l.key, hard)] || 0), 0)
  const max = list.length * 3
  label(g, 348, 83, '点星级出战', cream)
  label(g, 480, 83, '普通', sky, 'center')
  label(g, 562, 83, '困难', '#ffa088', 'center')
  for (const [i, l] of list.entries()) {
    const y = 113 + i * 29
    rect(g, 340, y - 13, 266, 27, i % 2 ? '#343447' : '#3b3b50')
    const locked = l.index > cleared(p)
    label(g, 348, y, l.index + 1 + ' ' + l.name, locked ? gray : white)
    for (const [column, hard] of [false, true].entries()) {
      const x = 480 + 82 * column
      const count = p.stars[scoreKey(l.key, hard)] || 0
      const hint = locked
        ? ['完成上一关后解锁']
        : [l.name + ' · ' + (hard ? '困难' : '普通'), count + ' / 3 星辉', '打开战前准备']
      const { hot, held } = ui.register(
        'score-' + l.index + '-' + column,
        x - 39,
        y - 13,
        78,
        26,
        () => open(l, hard),
        locked,
        hint,
      )
      panel(g, x - 39, y - 13, 78, 26, locked ? 'disabled' : held ? 'pressed' : hot ? 'active' : 'dark')
      stars(g, x - 16, y + (held ? 1 : 0), count)
    }
  }
  const normal = starsOf(false),
    hard = starsOf(true)
  panel(g, 341, 281, 264, 40, 'dark')
  icon(g, 356, 301, 'star')
  label(g, 372, 301, normal + hard === 2 * max ? '全星达成' : '本章星辉', cream)
  label(g, 480, 301, normal + ' / ' + max, normal === max ? mint : white, 'center')
  label(g, 562, 301, hard + ' / ' + max, hard === max ? mint : white, 'center')
}
