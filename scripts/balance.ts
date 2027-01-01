import { fresh, settle, cleared } from '../src/core/save'
import { lib } from '../src/data/library'
import { mkdirSync, writeFileSync } from 'node:fs'
import { prepare, play, teams } from './strategies'

// Carry only rewards actually earned on normal. Hard can be tried first without
// borrowing the current stage's normal reward. Record all four strategies.
const p = fresh()
const reports: (ReturnType<typeof play>['result'] & { team: string })[] = []
const profiles = []
const quick = process.argv.includes('--quick')
const active = !process.argv.includes('--passive')
for (const l of lib.levels.all) {
  if (l.index !== cleared(p)) break
  p.level = l.key
  for (const hard of [true, false]) {
    p.hard = hard
    profiles.push(structuredClone(p))
    const runs = teams.map((team) => {
      const attempt = structuredClone(p)
      const config = prepare(attempt, team)
      const { battle, result } = play(config, active, !quick)
      reports.push({ ...result, team: team.name })
      return { battle, attempt, result }
    })
    const best = runs
      .slice()
      .sort((a, b) => b.battle.stars - a.battle.stars || b.battle.hp - a.battle.hp)[0]
    console.log(
      l.name,
      hard ? '困难' : '普通',
      runs.map((v) => v.battle.hp || '败' + v.battle.wave).join(' / '),
    )
    if (!best.battle.stars) process.exitCode = 1
    if (!hard && best.battle.stars) {
      settle(best.attempt, best.battle)
      Object.assign(p, best.attempt)
    }
  }
}
mkdirSync('tmp', { recursive: true })
const suffix = quick ? '-quick' : active ? '' : '-passive'
writeFileSync('tmp/balance' + suffix + '.json', JSON.stringify(reports))
writeFileSync('tmp/profiles' + suffix + '.json', JSON.stringify(profiles))
