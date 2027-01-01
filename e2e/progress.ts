import { expect, type Page } from '@playwright/test'
import { fresh, settle, type Profile } from '../src/core/save'
import { lib } from '../src/data/library'
import { teams, play, prepare } from '../scripts/strategies'

/** Save checkpoints through the public battle API. Reuse only victories from this test worker. */
const trail: Profile[] = [fresh()]
export function beforeLevel(key: string) {
  const level = lib.levels.get(key)
  while (trail.length <= level.index) {
    const target = lib.levels.all[trail.length - 1]
    const goal = trail.length + 1
    for (const team of teams) {
      const candidate = structuredClone(trail.at(-1)!)
      candidate.level = target.key
      const { battle } = play(prepare(candidate, team), true, false)
      if (!battle.stars) continue
      settle(candidate, battle)
      delete candidate.last
      trail.push(candidate)
      break
    }
    expect(trail.length, '无法通关 ' + target.name).toBe(goal)
  }
  return { ...structuredClone(trail[level.index]), level: key }
}
export async function enterSave(page: Page, data: Profile) {
  await page.evaluate((p) => localStorage.setItem('blockbound.slot.0', JSON.stringify(p)), data)
  await page.reload()
  await page.waitForFunction(() => window.readGame?.().screen === 'home')
}
