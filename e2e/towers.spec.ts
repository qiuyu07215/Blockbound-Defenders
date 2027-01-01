import { test, expect } from '@playwright/test'
import { beforeLevel, enterSave } from './progress'
import { player } from './player'
import { Playback } from '../src/core/battle'
import { lib } from '../src/data/library'
import { skillPrice, isGuard } from '../src/data/towers'
import { prepare, teams, play } from '../scripts/strategies'

const decks = [
  ['star', 'lava', 'bolt', 'bow', 'forge'],
  ['star', 'frost', 'beam', 'red', 'rune'],
  ['star', 'echo', 'void', 'web', 'brew'],
  ['star', 'bolt', 'beacon', 'barracks', 'fungus'],
]
function workshop(deck: string[]) {
  const profile = beforeLevel('crown')
  const config = prepare(profile, { ...teams[1], towers: deck })
  const { result } = play(config, true, false)
  const replay = new Playback(result.record, false)
  const b = replay.battle
  while (!replay.done) {
    replay.step()
    if (
      b.tick % 25 === 0 &&
      b.coins + b.towers.reduce((s, t) => s + Math.floor((t?.spent ?? 0) * b.refundRate), 0) >= 3150
    )
      break
  }
  if (b.ended) throw Error('本轮未攒够测试资金 ' + deck.join(' '))
  for (const [pad, t] of b.towers.entries()) if (t) b.command({ op: 'sell', pad })
  // Every crystal and command can be reproduced thousands of ticks back in time.
  return { ...profile, pending: b.snapshot() }
}

test('实际击杀收入支持十六座塔逐级建造、升满专精、调整索敌和回收', async ({ page }) => {
  test.setTimeout(160000)
  const p = player(page)
  await p.start(false)
  const tested = new Set<string>()
  for (const deck of decks) {
    const save = workshop(deck)
    await enterSave(page, save)
    await p.click('continue')
    const start = await p.read()
    expect(start.planning).toBe(true)
    const pad = 4
    for (const [i, key] of deck.entries()) {
      if (tested.has(key)) continue
      const t = lib.towers.get(key)
      const original = (await p.read()).coins
      await p.click('pad-' + pad)
      await p.click('build-' + i)
      await p.click('pad-' + pad)
      for (let level = 1; level <= 4; level++) {
        expect((await p.read()).pads[pad]?.slice(0, 2)).toEqual([key, level])
        if (level < 4) await p.click('upgrade')
      }
      for (const branch of [0, 1]) {
        for (let level = 1; level <= 3; level++) {
          await p.click('branch-' + branch)
          expect((await p.read()).pads[pad]?.[branch + 3]).toBe(level)
        }
        expect((await p.read()).regions.find((r) => r.id === 'branch-' + branch)?.disabled).toBe(true)
      }
      const paid =
        t.cost.reduce((a, b) => a + b) +
        t.skills.flatMap((s) => [0, 1, 2].map((n) => skillPrice(s, n))).reduce((a, b) => a + b)
      expect((await p.read()).coins, key).toBe(original - paid)
      if (isGuard(t)) {
        await p.click('rally')
        await p.point(370, 220)
        await p.click('pad-' + pad)
      } else {
        await p.click('target')
        expect((await p.read()).pads[pad]?.[2]).toBe(1)
      }
      if (key === 'star' || key === 'web') {
        await page.mouse.move(0, 0)
        await p.shot('max-' + key)
      }
      await p.click('sell')
      const after = await p.read()
      expect(after.pads[pad], key).toBeNull()
      expect(after.coins).toBe(
        original - paid + Math.floor(paid * (0.68 + 0.06 * (save.tech.salvage ?? 0))),
      )
      expect(after.tick).toBe(start.tick)
      tested.add(key)
    }
  }
  expect([...tested].sort()).toEqual(lib.towers.all.map((t) => t.key).sort())
  expect(p.errors).toEqual([])
})
