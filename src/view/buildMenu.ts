import type { Battle } from '../core/battle'
import { shotDelay, towerPower } from '../core/combat'
import { clamp } from '../core/math'
import { TICKS, kindNames } from '../data/types'
import { icon } from '../assets/icons'
import { isGuard } from '../data/towers'
import { lib } from '../data/library'
import { rect } from '../assets/ink'
import type { Controls } from './controls'
import { cream, gray, label, mint, panel, sky, white } from './ui'

export function airDefense(b: Battle) {
  const antiAir = b.towers.filter((t) => t?.def.roles.includes('对空'))
  if (antiAir.some((t) => t?.target === 4)) return { text: '已设飞行优先', color: mint }
  if (antiAir.length) return { text: '可切换飞行优先', color: cream }
  const carried = b.config.loadout.some((key) => lib.towers.get(key).roles.includes('对空'))
  return { text: carried ? '尽快补对空塔' : '留好英雄技能', color: '#ffad76' }
}

export function buildSelection(id: string) {
  const match = /^build-(?:row-)?([0-4])$/.exec(id)
  return match ? Number(match[1]) : -1
}
export function buildOptions(b: Battle, pad: number) {
  return b.config.loadout.map((key) => {
    const t = b.previewTower(pad, key),
      d = t.def
    return {
      key,
      name: d.name,
      damage: Math.round(towerPower(b, t)),
      seconds: (shotDelay(b, t) / TICKS).toFixed(2),
      range: t.stats.range,
      cost: d.cost[0],
      network: t.network,
    }
  })
}

// The comparison stays open even when optional hover hints are disabled.
// A row and the corresponding spoke share the same purchase command.
export function buildMenu(
  ui: Controls,
  b: Battle,
  pad: number,
  cx: number,
  cy: number,
  buy: (key: string) => void,
) {
  const g = ui.g,
    w = 242,
    h = 193
  const x = cx <= 320 ? cx + 70 : cx - w - 70,
    y = clamp(cy - 95, 39, 310 - h)
  ui.register('build-sheet', x, y, w, h, () => {})
  panel(g, x, y, w, h, 'dark')
  const rows = buildOptions(b, pad)
  const sx = [x + 114, x + 151, x + 188, x + 221]
  label(g, x + 10, y + 13, '建造 · 1 级', cream)
  ;['伤害', '间隔', '射程', '花费'].forEach((text, i) => label(g, sx[i], y + 13, text, gray, 'center'))
  let selected = buildSelection(ui.at()?.id ?? '')
  rows.forEach((row, i) => {
    const t = b.previewTower(pad, row.key),
      v = y + 24 + i * 22
    const disabled = b.coins < row.cost
    const { hot, held } = ui.register(
      'build-row-' + i,
      x + 4,
      v,
      w - 8,
      22,
      () => buy(row.key),
      disabled,
    )
    if (hot) selected = i
    const on = selected === i
    if (on) panel(g, x + 4, v, w - 8, 22, held ? 'pressed' : disabled ? 'disabled' : 'active')
    else rect(g, x + 4, v, w - 8, 22, i % 2 ? '#282735' : '#323141')
    const mid = v + 11 + (hot && held ? 1 : 0)
    label(g, x + 12, mid, String(i + 1), on ? cream : gray, 'center')
    icon(g, x + 27, mid, t.def.icon)
    label(g, x + 39, mid, row.name, on ? cream : disabled ? gray : white)
    const values = [String(row.damage), row.seconds + 's', String(row.range), String(row.cost)]
    const colors = [t.def.kind === 'magic' ? sky : cream, white, white, disabled ? '#ff917a' : mint]
    values.forEach((text, j) => label(g, sx[j], mid, text, colors[j], 'center'))
  })
  rect(g, x + 4, y + 136, w - 8, 53, '#171320')
  if (selected < 0) {
    label(g, x + 11, y + 147, '点图标、点列表或按 1 至 5 键建造', cream)
    label(g, x + 11, y + 163, '指向任意一行，查看射程和特性', white)
    label(g, x + 11, y + 179, '金字为物理伤害，蓝字为魔法伤害', gray)
    return
  }
  const option = rows[selected],
    t = b.previewTower(pad, option.key),
    d = t.def
  const diff = option.cost - b.coins
  label(g, x + 11, y + 147, d.name + ' · ' + kindNames[d.kind] + ' · ' + d.roles.join('/'), cream)
  label(g, x + 11, y + 163, d.desc, white)
  const guard =
    '守卫 ' + t.stats.count + ' 名  生命 ' + Math.round(t.stats.guardHp * (1 + 0.1 * b.tech('armor')))
  const power = t.network ? ['', '联机', '供能', '协同'][t.network] + '   ' : ''
  const special = t.stats.splash
    ? '爆破半径 ' + t.stats.splash
    : '每秒 ' + ((towerPower(b, t) * TICKS) / shotDelay(b, t)).toFixed(1) + ' 伤害'
  label(g, x + 11, y + 179, isGuard(d) ? guard : power + special, sky)
  label(
    g,
    x + w - 11,
    y + 179,
    diff > 0 ? '还差 ' + diff : '建造 ' + option.cost,
    diff > 0 ? '#ff917a' : mint,
    'right',
  )
}
