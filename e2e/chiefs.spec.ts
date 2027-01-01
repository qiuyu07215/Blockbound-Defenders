import { test, expect } from '@playwright/test'
import { Playback } from '../src/core/battle'
import { type Replay } from '../src/core/state'
import { fresh, restore, settle } from '../src/core/save'
import { lib } from '../src/data/library'
import { teams, prepare, play } from '../scripts/strategies'
import { player } from './player'

function duringWarning(record: Replay) {
  const playback = new Playback(record, false)
  const b = playback.battle
  let checkpoint: Replay | undefined
  let quality = -1
  while (!playback.done) {
    playback.step()
    const chief = b.enemies.find((e) => e.def.boss)
    if (!chief || chief.warning - b.tick !== 38) continue
    const score = Number(chief.x > 75 && chief.x < 565) * 2 + Number(chief.y > 139) * 3 + chief.phase
    if (score > quality) {
      // A late warning can be interrupted by killing the boss. Resume this
      // exact prefix without further player input and require a completed cast.
      const saved = b.snapshot()
      const probe = restore(saved)
      for (let step = 0; step < 45 && !probe.ended; step++) probe.step()
      const caster = probe.enemies.find((e) => e.uid === chief.uid)
      if (!caster || caster.calls !== chief.calls + 1 || caster.warning) continue
      checkpoint = saved
      quality = score
    }
  }
  if (!checkpoint) throw Error('Missing warning in ' + record.config.level)
  return checkpoint
}

test('从真实通关指令截取首领预警，在战役存档中续战', async ({ page }) => {
  test.setTimeout(180000)
  const p = player(page)
  const profile = fresh()
  await p.start(false)
  for (const level of lib.levels.all) {
    profile.level = level.key
    const choice = teams.map((team) => {
      const candidate = structuredClone(profile)
      const config = prepare(candidate, team)
      return { candidate, config }
    })
    let won = false
    for (const { candidate, config } of choice) {
      const { battle } = play(config, true, false)
      if (!battle.stars) continue
      const boss = level.waves.flatMap((w) => w.groups).find((g) => lib.enemies.get(g.enemy).boss)
      if (boss) {
        const pending = duringWarning(battle.snapshot())
        await page.evaluate((data) => localStorage.setItem('blockbound.slot.0', JSON.stringify(data)), {
          ...candidate,
          pending,
        })
        await page.reload()
        await page.waitForFunction(() => window.readGame?.().screen === 'home')
        await p.click('continue')
        await page.mouse.move(0, 0)
        const state = await p.read()
        expect(state.planning).toBe(true)
        expect(state.chief).toBe(boss.enemy)
        expect(state.warning).toBe(true)
        expect(state.tick).toBe(pending.end)
        await p.shot('chief-' + boss.enemy)
        await p.click('plan')
        await page.waitForFunction(
          (t) => {
            const s = window.readGame()
            return s.tick >= t || s.screen === 'result'
          },
          pending.end + 40,
          { timeout: 8000 },
        )
        const after = await p.read()
        expect(after.tick).toBeGreaterThanOrEqual(pending.end + 40)
        expect(after.chief).toBe(boss.enemy)
        expect(after.warning).toBe(false)
      }
      settle(candidate, battle)
      Object.assign(profile, candidate)
      won = true
      break
    }
    expect(won, level.name).toBe(true)
  }
  expect(p.errors).toEqual([])
})
