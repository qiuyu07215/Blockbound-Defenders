import type { Battle } from './battle'
import type { Front, Output, Income } from './state'
import { TICKS } from '../data/types'

// A sale reverses the corresponding investment, even if it took place in a later wave.
export function ledger(b: Battle) {
  let balance = b.level.coins + b.tech('stock') * 12
  return b.stats.byWave.map((row: Income, wave) => {
    const opening = balance
    const gained = row.loot + row.wave + row.early + row.terrain + row.refund
    balance += gained - row.spent
    return { ...row, opening, balance, index: wave, at: b.stats.waveStarts[wave] }
  })
}
export function contribution(b: Battle) {
  const sources = Object.entries(b.stats.bySource)
  const sites = sources.filter(([id]) => id.startsWith('site-'))
  const rows = sources.filter(([id]) => !id.startsWith('site-'))
  if (sites.length) {
    const group: Output = {
      blocked: 0,
      hits: 0,
      kills: 0,
      cost: 0,
      refund: 0,
      damage: 0,
      overkill: 0,
      effective: 0,
    }
    for (const [, r] of sites) {
      for (const k of Object.keys(group) as (keyof Output)[]) group[k] += r[k]
    }
    rows.push(['sites', group])
  }
  const effective = rows.reduce((sum, [, s]) => sum + s.effective, 0)
  const covered = b.stats.controlled / Math.max(b.stats.enemyTicks, 1)
  return {
    effective,
    covered,
    rows: rows
      .map(([id, r]) => {
        const net = r.cost - r.refund
        return {
          ...r,
          id,
          net,
          efficiency: net > 0 ? r.effective / net : undefined,
          blockedSeconds: r.blocked / TICKS,
        }
      })
      .sort((a, b) => b.effective - a.effective),
  }
}
export function defenses(b: Battle) {
  return Object.values(b.stats.fronts).sort(
    (a, b) => b.lost - a.lost || b.leaks - a.leaks || a.first - b.first,
  )
}
export function watchStart(f: Front) {
  return Math.max(0, f.breach === undefined ? f.first - TICKS : f.breach - 7 * TICKS)
}
