import { chromium, type Page } from '@playwright/test'
import { preview } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { player } from '../e2e/player'
import { beforeLevel, enterSave } from '../e2e/progress'
import { play, prepare, teams } from './strategies'
import { Playback } from '../src/core/battle'
import type { Replay } from '../src/core/state'

function peak() {
  const p = beforeLevel('crown')
  const r = play(prepare(p, teams[0]), true, true)
  assert.ok(r.battle.stars > 0)
  const playback = new Playback(r.result.record, false)
  const b = playback.battle
  let count = -1,
    snapshot: Replay | undefined
  while (!playback.done) {
    playback.step()
    if (b.wave >= 7 && b.tick < playback.record.end - 450 && b.enemies.length > count) {
      count = b.enemies.length
      snapshot = b.snapshot()
    }
  }
  assert.ok(snapshot && count > 0)
  p.pending = snapshot
  return { p, count }
}
async function sample(page: Page) {
  const data = await page.evaluate(async () => {
    const first = window.readGame()
    const frames: number[] = []
    const start = performance.now()
    let prev = start
    do {
      await new Promise<void>((r) => requestAnimationFrame(() => r()))
      const now = performance.now()
      frames.push(now - prev)
      prev = now
    } while (prev - start < 6000)
    const last = window.readGame()
    return { frames, ms: prev - start, ticks: last.tick - first.tick, kills: last.kills - first.kills }
  })
  const { frames, ms, ticks, kills } = data
  frames.sort((a, b) => a - b)
  return {
    fps: +((frames.length * 1000) / ms).toFixed(1),
    p95_ms: +frames[Math.ceil(frames.length * 0.95) - 1].toFixed(2),
    worst_ms: +frames.at(-1)!.toFixed(2),
    ticks,
    kills,
    wall_ms: Math.round(ms),
  }
}
const { p: profile, count } = peak()
const channel = process.env.PW_CHANNEL || 'chrome'
const server = await preview({
  preview: { host: '127.0.0.1', port: 0, strictPort: true },
  logLevel: 'error',
})
mkdirSync('tmp', { recursive: true })
try {
  const browser = await chromium.launch({ channel })
  try {
    const results = []
    for (const width of [1366, 1920]) {
      const page = await browser.newPage({
        baseURL: server.resolvedUrls!.local[0],
        viewport: { width, height: width === 1366 ? 768 : 1080 },
      })
      const ui = player(page)
      await ui.start(false)
      const session = await page.context().newCDPSession(page)
      const memory = async () => {
        await session.send('HeapProfiler.collectGarbage')
        const stats = await session.send('Runtime.getHeapUsage')
        const dom = await session.send('Memory.getDOMCounters')
        return { ...dom, heapMiB: +(stats.usedSize / 1048576).toFixed(2) }
      }
      const runs = []
      for (const speed of [1, 2]) {
        await enterSave(page, profile)
        await ui.click('continue')
        const state = await ui.read()
        assert.equal(state.tick, profile.pending!.end)
        assert.equal(state.enemies, count)
        assert.ok(state.planning)
        if (speed === 2) await ui.click('speed')
        await page.mouse.move(0, 0)
        if (speed === 1) await page.screenshot({ path: `tmp/peak-${width}.png` })
        await ui.click('plan')
        const run = await sample(page)
        assert.ok(run.ticks > 0)
        runs.push({ speed, ...run })
        await ui.click('pause')
      }
      const restart = async () => {
        await ui.click('restart')
        await ui.click('pad-1')
        await ui.click('build-0')
        await ui.click('wave')
        await page.waitForFunction(() => window.readGame().tick > 2)
        await ui.click('pause')
      }
      await restart()
      await restart()
      const before = await memory()
      for (let i = 0; i < 10; i++) await restart()
      const after = await memory()
      assert.deepEqual(ui.errors, [])
      const report = {
        width,
        level: profile.level,
        tick: profile.pending!.end,
        enemies: count,
        runs,
        before,
        after,
      }
      results.push(report)
      console.log(JSON.stringify(report))
      await page.close()
    }
    writeFileSync(
      `tmp/perf-${channel}.json`,
      JSON.stringify({ channel, browser: browser.version(), results }, null, 2),
    )
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
