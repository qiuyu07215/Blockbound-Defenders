import assert from 'node:assert/strict'
import { Battle } from '../src/core/battle'
import { configFor, fresh } from '../src/core/save'

// Place both towers before wave one, with no further action except the optional
// upgrade. Use the same fresh account and tick as the two-tower regression.
const config = configFor(fresh())
const pads = new Battle(config, false).towers.map((_, i) => i)
const results = []
for (const version of [2, 3] as const) {
  for (const upgrade of [false, true]) {
    let trials = 0,
      upgraded = 0,
      perfect = 0,
      wins = 0,
      totalLeaks = 0,
      fullGateCoins = 0
    for (const a of pads)
      for (const b of pads) {
        if (a >= b) continue
        for (const left of config.loadout)
          for (const right of config.loadout) {
            for (const improve of upgrade ? [a, b] : [-1]) {
              const game = new Battle(config, false, version)
              assert(game.command({ op: 'build', key: left, pad: a }))
              if (!game.command({ op: 'build', key: right, pad: b })) continue
              assert(game.command({ op: 'wave' }))
              while (!game.ended && game.tick < 10000) {
                if (improve >= 0 && game.tick === 670 && game.command({ op: 'upgrade', pad: improve }))
                  upgraded++
                game.step()
              }
              assert(game.ended)
              trials++
              totalLeaks += game.stats.leaks
              if (game.stars) wins++
              if (game.stars === 3) {
                perfect++
                fullGateCoins += game.coins
              }
            }
          }
      }
    assert(trials > 0)
    results.push({
      version,
      upgrade,
      trials,
      upgraded,
      wins,
      perfect,
      averageLeaks: +(totalLeaks / trials).toFixed(2),
      perfectCoins: perfect ? Math.round(fullGateCoins / perfect) : null,
    })
  }
}
console.table(results)
