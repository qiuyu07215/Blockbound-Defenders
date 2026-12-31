import assert from 'node:assert/strict'
import { isDeepStrictEqual as same } from 'node:util'
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { lib } from '../src/data/library'
import { fresh, totalStars, type Profile } from '../src/core/save'
import type { Config, Command, Replay } from '../src/core/state'
import { threeStarRun } from './strategies'
import type { Game } from '../src/view/game'

// Exercise the compiled game entirely through pointer input. No storage writes,
// direct calls to the game engine, injected resources or visual test overrides.
type State = ReturnType<Game['inspect']>
const channel = process.env.PW_CHANNEL || 'chrome'
const output = 'tmp/campaign-' + channel
const max = Number(process.argv[2] ?? 44)
assert(Number.isSafeInteger(max) && max > 0 && max <= 44)
mkdirSync(output, { recursive: true })
const app = await preview({
  preview: { host: '127.0.0.1', port: 0, strictPort: true },
  logLevel: 'warn',
})
const browser = await chromium.launch({ channel }).catch(async (error) => {
  await app.close()
  throw error
})
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const errors: string[] = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 160))
})
page.on('response', (res) => {
  if (res.status() >= 400) errors.push(res.url())
})
const read = () => page.evaluate<State | undefined>(() => window.readGame?.())
const frame = (ms = 40) => page.clock.fastForward(ms)
let clicks = 0
let state: State
let current = ''
async function refresh() {
  const view = await read()
  assert(view)
  state = view
}
async function point(x: number, y: number, right = false, draw = true) {
  clicks++
  await page.mouse.click(x * 2 + 1, y * 2 + 1, { button: right ? 'right' : 'left' })
  if (draw) {
    await frame()
    await refresh()
  }
}
async function click(id: string, draw = true) {
  const r = state.regions.findLast((x) => x.id === id)
  assert(r && !r.disabled, current + ' ' + state.screen + ' @' + state.tick + ' cannot click ' + id)
  const cx = Math.floor(r.x + r.w / 2),
    cy = Math.floor(r.y + r.h / 2)
  // A tall tower or the hero may partially cover a site. Prefer the centre.
  for (let d = 0; d < Math.max(r.w, r.h); d++) {
    for (const [x, y] of [
      [cx, cy + d],
      [cx, cy - d],
      [cx - d, cy],
      [cx + d, cy],
      [cx - d, cy + d],
      [cx + d, cy + d],
      [cx - d, cy - d],
      [cx + d, cy - d],
    ]) {
      const hit = state.regions.findLast((a) => x >= a.x && x < a.x + a.w && y >= a.y && y < a.y + a.h)
      if (hit === r) return point(x, y, false, draw)
    }
  }
  throw Error('Covered region ' + id)
}
async function prepare(c: Config) {
  const level = lib.levels.get(c.level)
  if (!state.regions.some((r) => r.id === 'level-' + level.index)) await click('chapter-next')
  await click(c.hard ? 'map-hard' : 'map-normal')
  if (!same(state.tech, c.tech)) {
    await click('research')
    if (Object.keys(state.tech).length) await click('reset-tech')
    for (const [k, n] of Object.entries(c.tech)) for (let i = 0; i < n; i++) await click('tech-' + k)
    await click('back')
  }
  if (state.heroKey !== c.hero || !same(state.training[c.hero] ?? [0, 0, 0, 0], c.training)) {
    await click('heroes')
    await click('choose-' + c.hero)
    if (state.training[c.hero]?.some(Boolean)) await click('reset-training')
    for (const [j, n] of c.training.entries()) for (let i = 0; i < n; i++) await click('train-' + j)
    await click('back')
  }
  if (state.gear !== c.gear) {
    await click('gear')
    await click('equip-' + c.gear)
    await click('done')
  }
  await click('level-' + level.index)
  if (!same(state.deck, c.loadout)) {
    await click('loadout')
    for (const key of state.deck.slice()) {
      await click('tower-' + key)
      await click('apply')
    }
    for (const key of c.loadout) {
      await click('tower-' + key)
      await click('apply')
    }
    await click('confirm')
  }
  assert.deepEqual(state.deck, c.loadout)
  assert.deepEqual(state.tech, c.tech)
  assert.deepEqual(state.training[c.hero] ?? [0, 0, 0, 0], c.training)
  assert.equal(state.hard, c.hard)
  await click('start')
  await click('plan')
  assert(state.planning)
}
async function issue(c: Command, config: Config) {
  switch (c.op) {
    case 'move':
      return point(c.x, c.y, true)
    case 'wave':
      return click('wave')
    case 'use':
      await click('site-' + c.index)
      return click('activate')
    case 'cast': {
      await click('skill-' + c.index)
      if (lib.heroes.get(config.hero).skills[c.index].target === 'point') await point(c.x, c.y)
      return
    }
    case 'build':
      await click('pad-' + c.pad)
      return click('build-' + config.loadout.indexOf(c.key))
    case 'branch':
    case 'upgrade': {
      await click('pad-' + c.pad)
      await click(c.op === 'branch' ? 'branch-' + c.index : 'upgrade')
      return click('cancel')
    }
    default:
      throw Error('Unsupported strategy input ' + c.op)
  }
}
async function fight(record: Replay) {
  // Advance virtual wall time in frames of at most six simulation steps.
  // The normal FixedClock and Phaser loop still perform every step and redraw.
  let cursor = 0
  while (cursor < record.events.length) {
    const tick = state.tick
    while (record.events[cursor]?.tick === tick) {
      const c = record.events[cursor++].command
      await issue(c, record.config)
      assert.equal(state.tick, tick)
    }
    const dst = record.events[cursor]?.tick ?? record.end
    assert(dst > tick)
    await click('plan', false)
    for (let t = tick; t < dst; t += 6) await frame(Math.min(6, dst - t) * 40)
    await refresh()
    assert.equal(state.tick, dst, current + ' input timing')
    if (dst !== record.end) await click('plan')
  }
  assert.equal(state.screen, 'result')
  assert.equal(state.phase, 'win')
}
const table: {
  stage: string
  team: string
  stars: number
  tick: number
  coins: number
  kills: number
  commands: number
  clicks: number
}[] = []
try {
  await page.clock.install({ time: 1_000_000_000_000 })
  await page.clock.pauseAt(1_000_000_001_000)
  await page.goto(app.resolvedUrls!.local[0] + '?inspect=1')
  for (let i = 0; i < 1000; i++) {
    await frame(16)
    if ((await read())?.regions.length) break
  }
  const initial = await read()
  assert(initial)
  state = initial
  await click('campaign')
  let save = fresh()
  assert.equal(state.stars, 0)
  session: for (const l of lib.levels.all)
    for (const hard of [false, true]) {
      current = l.key + (hard ? '@hard' : '')
      const { record, team, coins, kills } = threeStarRun(save, l.key, hard)
      const start = clicks
      await prepare(record.config)
      await fight(record)
      const expected = totalStars(save) + 3
      save = await page.evaluate<Profile>(() => JSON.parse(localStorage.getItem('blockbound.slot.0')!))
      assert.deepEqual(save.last, record, current + ' accepted command stream')
      assert.equal(state.stars, expected)
      assert.equal(state.coins, coins)
      assert.equal(state.kills, kills)
      assert.deepEqual(errors, [])
      table.push({
        stage: current,
        team,
        stars: state.stars,
        tick: state.tick,
        coins,
        kills,
        commands: record.events.length,
        clicks: clicks - start,
      })
      console.log(table.length, current, team, state.tick, record.events.length, state.stars)
      if (!lib.levels.all[l.index + 1] || lib.levels.all[l.index + 1].chapter !== l.chapter) {
        await page.screenshot({ path: output + '/' + current + '.png' })
        await click('ending')
        await page.screenshot({ path: output + '/story-' + current + '.png' })
        await click('back')
      }
      await click('leave')
      if (table.length >= max) break session
    }
  assert.equal(state.stars, 3 * max)
  assert.equal(state.screen, 'campaign')
  assert.deepEqual(errors, [])
  writeFileSync(
    output + '/verified-' + max + '.json',
    JSON.stringify({ version: browser.version(), clicks, table }, null, 2),
  )
  await page.screenshot({ path: output + '/campaign-' + max + '.png' })
  console.log(browser.version(), {
    clicks,
    stars: state.stars,
    totalCommands: table.reduce((n, r) => n + r.commands, 0),
    errors,
  })
} catch (error) {
  const view = await read()
  console.error({
    current,
    tick: view?.tick,
    screen: view?.screen,
    coins: view?.coins,
    regions: view?.regions.map((r) => r.id),
    errors,
  })
  await page.screenshot({ path: output + '/error.png' })
  throw error
} finally {
  await browser.close()
  await app.close()
}
