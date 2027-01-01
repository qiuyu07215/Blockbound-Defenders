import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { lib } from '../src/data/library'
import { unlocked, type Profile } from '../src/core/save'
import { teams, play, prepare } from './strategies'
import assert from 'node:assert/strict'

// Use identical pre-level saves even for tactics that cannot beat a previous map.
// Do not grant rewards or write to game storage during this comparison.
const quick = process.argv.includes('--quick')
const suffix = quick ? '-quick' : ''
const prior: Profile[] = JSON.parse(readFileSync(`tmp/profiles${suffix}.json`, 'utf8'))
const modes = ['four', 'passive', 'single'] as const
const filter = process.argv.slice(2).filter((q) => !q.startsWith('--'))
const selected = modes.filter((k) => !filter.length || filter.includes(k))
assert.ok(selected.length, 'Expected four, passive or single')
assert.equal(prior.length, lib.levels.all.length * 2, 'Run npm run balance with the same options first')
mkdirSync('tmp', { recursive: true })
for (const mode of selected) {
  const all = []
  for (const p of prior) {
    const only = mode === 'single'
    const roster = only
      ? lib.towers.all
          .filter((t) => unlocked(p, t.key))
          .map((t) => ({
            ...teams[3],
            name: t.key,
            gear: 'swift',
            towers: [t.key, ...lib.towers.all.filter((v) => v.key !== t.key).map((v) => v.key)],
          }))
      : teams
    for (const t of roster) {
      const c = prepare(structuredClone(p), t)
      const { result } = play(c, mode === 'four' ? 4 : false, !quick, only ? t.name : undefined)
      if (only)
        assert.ok(result.record.events.every(({ command: v }) => v.op !== 'build' || v.key === t.name))
      all.push({ ...result, team: t.name })
    }
  }
  writeFileSync(`tmp/balance-${mode}${suffix}.json`, JSON.stringify(all))
  console.log(mode, all.length, 'battles')
  for (const hard of [false, true]) {
    const rows = all.filter((v) => v.record.config.hard === hard)
    const score = [...new Set(rows.map((r) => r.team))].map((name) => {
      const chosen = rows.filter((r) => r.team === name)
      return name + ' ' + chosen.filter((r) => r.hp > 0).length + '/' + chosen.length
    })
    const missed = lib.levels.all.filter(
      (l) => !rows.some((r) => r.record.config.level === l.key && r.hp),
    )
    console.log(
      hard ? '困难' : '普通',
      score.join('  '),
      '无胜局',
      missed.map((l) => l.name).join(' ') || '无',
    )
  }
}
