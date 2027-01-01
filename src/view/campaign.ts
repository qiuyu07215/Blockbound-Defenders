import { drawLand, landscape, type Terrain } from '../assets/land'
import { landmark } from '../assets/landmarks'
import { stories } from '../data/chronicle'
import { banner, tower } from '../assets/towers'
import { icon } from '../assets/icons'
import { diamond, line, rect, scarlet, sea, type Ctx } from '../assets/ink'
import { type Landscape, type Level } from '../data/types'
import { lib, technologyLevels } from '../data/library'
import { enemyHealth, enemyBounty } from '../data/enemies'
import { points } from '../data/levels'
import { scoreKey, levelOpen, totalStars, cleared, type Profile } from '../core/save'
import { label, panel, cream, gray, white } from './ui'
import { enemyKeys, enemyTile, section, stars, title, words, warnings } from './shared'
import type { Controls } from './controls'
import type { Screen } from './home'

const nodes = [
  '67,184 165,120 264,203 371,144 463,222 568,137',
  '73,204 192,121 299,221 429,154 557,211',
  '72,135 164,222 267,134 367,222 460,127 561,209',
  '87,199 199,123 335,217 451,126 555,214',
].map(points)
const chapterArt: Terrain[] = []
const chapterNames = lib.chapters
for (let i = nodes.length; i < chapterNames.length; i++) {
  const count = lib.levels.all.filter((l) => l.chapter === i).length
  nodes.push(
    Array.from({ length: count }, (_, j) => [
      Math.round(count === 1 ? 320 : 75 + (j * 490) / (count - 1)),
      count === 1 ? 187 : j % 2 ? 129 : 215,
    ]),
  )
}
function atlas(ch: number) {
  if (!chapterArt[ch]) {
    const p = nodes[ch],
      theme = chapterLevels(ch)[0].biome ?? 0
    const land: Landscape = {
      biome: theme,
      seed: 1171 + ch * 373,
      pads: [],
      routes: [p.length === 1 ? [[224, 139], p[0], [422, 136]] : p],
      river: points(
        [
          '198,-10 310,46 221,91 221,221 329,275 202,338 306,390',
          '-40,264 123,182 231,236 450,126 572,187 675,135',
          '-32,76 148,166 275,102 411,170 334,208 588,335 442,409',
          '246,-29 363,29 272,75 272,204 85,298 258,385',
        ][theme],
      ),
      woods: points(
        '0,121 20,136 75,89 122,67 174,41 253,48 299,92 336,53 378,72 463,62 501,94 547,46 623,105 632,176 35,275 55,292 135,282 187,318 258,298 318,321 389,297 449,353 534,311 606,300 634,237 0,330 116,339 350,347',
      ),
      banks: points('33,20 154,27 324,38 610,43 0,299 310,357 605,359'),
      props: points('114,253 39,110 187,81 395,239 542,257 604,165'),
    }
    chapterArt[ch] = landscape(land)
  }
  return chapterArt[ch]
}
export const chapterLevels = (chapter: number) => lib.levels.all.filter((l) => l.chapter === chapter)
export function campaign(
  ui: Controls,
  save: Profile,
  ch: number,
  turn: (step: number) => void,
  open: (level: Level) => void,
  go: (page: Screen) => void,
  difficulty: (hard: boolean) => void,
) {
  const g = ui.g
  drawLand(g, atlas(ch), Math.floor(ui.time / 40))
  const list = chapterLevels(ch)
  for (let i = 1; i < list.length; i++) {
    const [x, y] = nodes[ch][i - 1],
      [a, b] = nodes[ch][i]
    for (let j = 0; j < 10; j++) {
      const u = x + ((a - x) * j) / 10,
        v = y + ((b - y) * j) / 10
      diamond(g, u, v + 1, 3, '#735632', 3)
      diamond(g, u, v, 3, levelOpen(save, list[i].index) ? '#fff090' : '#928379', 2)
    }
  }
  list.forEach((l, i) => {
    const [x, y] = nodes[ch][i]
    const openNode = levelOpen(save, l.index),
      selected = l.index === Math.min(cleared(save), lib.levels.all.length - 1),
      boss = l.waves.some((w) => w.groups.some((g) => lib.enemies.get(g.enemy).boss))
    const normal = save.stars[l.key] || 0,
      hard = save.stars[scoreKey(l.key, true)] || 0
    const { hot, held } = ui.register(
      'level-' + l.index,
      x - 44,
      y - 67,
      88,
      106,
      () => open(l),
      !openNode,
      openNode
        ? [l.name, l.intro, '普通 ' + normal + '/3     困难 ' + hard + '/3']
        : [l.name, '完成上一关后解锁'],
    )
    if (!openNode) g.globalAlpha = 0.79
    if (stories[ch]) landmark(g, l.landmark, x, y - 2, openNode ? Math.floor(ui.time / 40) : 0)
    else
      tower(
        g,
        x,
        y,
        ['bow', 'frost', 'forge', 'rune', 'red', 'bolt'][(i + ch) % 6],
        boss ? 4 : 1 + (i % 3),
        openNode ? Math.floor(ui.time / 400) % 3 : 0,
      )
    if (selected || boss) banner(g, x + 28, y - 38, boss ? scarlet : sea, ui.time / 450)
    g.globalAlpha = 1
    panel(
      g,
      x - 44,
      y + 6,
      88,
      22,
      !openNode ? 'disabled' : held ? 'pressed' : hot || selected ? 'active' : 'dark',
    )
    label(
      g,
      x,
      y + 17,
      l.index + 1 + ' ' + l.name,
      openNode ? (hot || selected ? cream : white) : gray,
      'center',
    )
    stars(g, x - 16, y + 36, save.hard ? hard : normal)
    if (!openNode) {
      rect(g, x - 8, y - 27, 16, 14, '#221a29df')
      icon(g, x, y - 21, 'lock')
    }
  })
  ui.button('home', 8, 8, 78, 27, '主菜单', () => go('home'), false, undefined, 'back')
  for (const [i, label] of ['普通', '困难'].entries()) {
    const hard = i === 1
    const sum = list.reduce((s, l) => s + (save.stars[scoreKey(l.key, hard)] || 0), 0)
    ui.button(
      'map-' + (hard ? 'hard' : 'normal'),
      91 + i * 52,
      8,
      50,
      27,
      label,
      () => difficulty(hard),
      false,
      [label + '难度', '本章 ' + sum + ' / ' + list.length * 3 + ' 星辉', '切换地图星级和出战难度'],
      undefined,
      save.hard === hard,
    )
  }
  if (stories[ch]) {
    const available = levelOpen(save, list[0].index)
    ui.button(
      'journal',
      447,
      8,
      74,
      27,
      '战记',
      () => go('chronicle'),
      !available,
      [chapterNames[ch], available ? '查看故事和两种难度的星级' : '开放本章后可阅读'],
      'book',
    )
  }
  panel(g, 198, 5, 244, 36, 'stone')
  panel(g, 203, 10, 234, 26, 'dark')
  label(
    g,
    320,
    23,
    '第' + (['一', '二', '三', '四'][ch] ?? String(ch + 1)) + '章   ' + chapterNames[ch],
    cream,
    'center',
  )
  ui.button('chapter-prev', 204, 11, 26, 24, '', () => turn(-1), ch === 0, undefined, 'back')
  ui.button(
    'chapter-next',
    410,
    11,
    26,
    24,
    '',
    () => turn(1),
    ch === chapterNames.length - 1,
    undefined,
    'next',
  )
  panel(g, 527, 7, 105, 26, 'dark')
  icon(g, 541, 20, 'star')
  label(g, 558, 20, '星辉 ' + totalStars(save), cream)
  panel(g, 65, 308, 510, 45)
  const tabs: [Screen, string, string][] = [
    ['heroes', '英雄', 'shield'],
    ['research', '科技树', 'ore'],
    ['gear', '附魔', 'anvil'],
    ['book', '图鉴', 'book'],
    ['settings', '设置', 'gear'],
  ]
  tabs.forEach(([id, text, img], i) =>
    ui.button(id, 71 + 100 * i, 314, 98, 33, text, () => go(id), false, undefined, img),
  )
}
let cachedLevel: Level | undefined, preview: Terrain
export function miniature(g: Ctx, l: Level) {
  if (cachedLevel !== l) {
    cachedLevel = l
    preview = landscape(l)
  }
  g.drawImage(preview.base, 31, 69, 320, 180)
  g.save()
  g.translate(31, 69)
  g.scale(0.5, 0.5)
  landmark(g, l.landmark, ...l.landPos, 0)
  g.restore()
  for (const route of l.routes) {
    const [x, y] = route[0],
      [a, b] = route.at(-1)!
    line(
      g,
      31 + Math.max(4, Math.min(314, x / 2)),
      69 + y / 2,
      31 + Math.max(4, Math.min(314, x / 2)),
      75 + y / 2,
      '#ff8040',
      4,
    )
    icon(g, 31 + Math.max(6, Math.min(314, a / 2)), 69 + b / 2, 'heart')
  }
}
export function levelInfo(
  ui: Controls,
  p: Profile,
  go: (page: Screen) => void,
  difficulty: (hard: boolean) => void,
  launch: () => void,
  intel: (key: string) => void,
  select: (i: number) => void,
) {
  const { g } = ui,
    l = lib.levels.get(p.level),
    keys = enemyKeys(l.key)
  title(ui, l.name, () => go('campaign'), chapterNames[l.chapter] + ' · ' + (l.index + 1))
  section(g, 26, 64, 330, 190)
  miniature(g, l)
  section(g, 365, 64, 248, 190)
  ui.button(
    'normal',
    374,
    72,
    110,
    24,
    '普通',
    () => difficulty(false),
    false,
    undefined,
    undefined,
    !p.hard,
  )
  ui.button(
    'hard',
    493,
    72,
    110,
    24,
    '困难',
    () => difficulty(true),
    false,
    undefined,
    undefined,
    p.hard,
  )
  stars(g, 412, 106, p.stars[l.key] || 0)
  stars(g, 531, 106, p.stars[scoreKey(l.key, true)] || 0)
  const learned = technologyLevels(p.tech)
  for (const [i, [key, text]] of [
    ['heart', String((p.hard ? 12 : 20) + (learned.gate || 0) * 2)],
    ['gem', String(l.coins + (learned.stock || 0) * 12)],
    ['flag', l.waves.length + ' 波'],
  ].entries()) {
    icon(g, 388 + i * 73, 129, key)
    label(g, 400 + i * 73, 129, text)
  }
  words(g, l.intro, 376, 150, 225, cream)
  label(g, 376, 196, '敌军情报', gray)
  keys.forEach((key, i) => {
    const w = Math.min(37, Math.floor(230 / keys.length))
    const e = lib.enemies.get(key)
    enemyTile(ui, 'intel-' + i, 375 + i * w, 207, w, key, () => intel(key), [
      e.name,
      e.desc,
      '生命 ' + enemyHealth(e, l.index, p.hard) + '   击败 +' + enemyBounty(e, l),
    ])
  })
  const picked = p.builds[p.active]
  label(g, 30, 273, '编队 ' + (p.active + 1), cream)
  for (let i = 0; i < 5; i++) {
    const key = picked[i]
    ui.tile(
      'slot-' + i,
      105 + i * 36,
      273,
      32,
      key ? lib.towers.get(key).icon : 'plus',
      () => select(i),
      key ? [lib.towers.get(key).name] : ['编队空位'],
    )
  }
  label(g, 292, 273, warnings(p), picked.length < 5 ? '#ffa377' : gray)
  ui.button(
    'heroes',
    26,
    298,
    98,
    36,
    lib.heroes.get(p.hero).name,
    () => go('heroes'),
    false,
    ['更换英雄'],
    'shield',
  )
  ui.button(
    'gear',
    128,
    298,
    113,
    36,
    lib.gear.get(p.gear).name,
    () => go('gear'),
    false,
    ['更换附魔'],
    'anvil',
  )
  ui.button('loadout', 245, 298, 139, 36, '调整编队', () => go('loadout'), false, undefined, 'bow')
  ui.button(
    'start',
    391,
    298,
    221,
    36,
    picked.length === 5 ? '开始战斗' : '需选满五座塔',
    launch,
    picked.length !== 5,
    undefined,
    'play',
    true,
  )
}
