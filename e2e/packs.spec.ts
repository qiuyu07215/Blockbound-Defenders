import { expect, test } from '@playwright/test'
import { build, preview } from 'vite'
import { resolve } from 'node:path'
import { player } from './player'

test('独立编译的扩展包可以翻页、替换编队并使用自定义单位', async ({ page }) => {
  test.setTimeout(120000)
  const outDir = 'tmp/pack-preview'
  const config = {
    configFile: false as const,
    logLevel: 'error' as const,
    base: './',
    build: { outDir, emptyOutDir: false, target: 'es2022' },
    resolve: { alias: [{ find: './expansions', replacement: resolve('tests/fixtures/pack.ts') }] },
  }
  await build(config)
  const app = await preview({ ...config, preview: { port: 0, host: '127.0.0.1', strictPort: false } })
  try {
    const p = player(page)
    await page.goto(app.resolvedUrls!.local[0] + '?inspect=1')
    await page.waitForFunction(() => window.readGame?.().screen === 'home')
    await p.click('settings')
    await p.move('packs')
    await page.waitForTimeout(360)
    await p.shot('pack-list')
    await p.click('done')
    await p.click('heroes')
    await p.click('page-next')
    await p.click('choose-test-isle:knight')
    expect((await p.read()).heroKey).toBe('test-isle:knight')
    await p.click('back')
    await p.click('research')
    await p.click('page-next')
    expect((await p.read()).regions.some((r) => r.id === 'tech-test-isle:gate')).toBe(true)
    await p.click('back')
    await p.click('campaign')
    await p.click('gear')
    await p.click('page-next')
    await p.click('equip-test-isle:swift')
    await p.click('done')
    for (let i = 0; i < 4; i++) await p.click('chapter-next')
    expect((await p.read()).regions.find((r) => r.id === 'level-22')?.disabled).toBe(true)
    await page.mouse.move(0, 0)
    await p.shot('pack-chapter')
    for (let i = 0; i < 4; i++) await p.click('chapter-prev')
    await p.click('level-0')
    await p.click('slot-0')
    await p.click('page-next')
    await p.click('tower-test-isle:bow')
    await p.click('apply')
    await p.click('confirm')
    await p.click('start')
    await p.click('pad-1')
    await p.click('build-0')
    expect((await p.read()).pads[1]?.[0]).toBe('test-isle:bow')
    await p.click('wave')
    await page.waitForFunction(() => window.readGame().tick > 10)
    await p.click('pause')
    await p.click('leave')
    await page.reload()
    await page.waitForFunction(() => window.readGame?.().screen === 'home')
    await p.click('continue')
    expect((await p.read()).pads[1]?.[0]).toBe('test-isle:bow')
    expect((await p.read()).gear).toBe('test-isle:swift')
    expect(p.errors).toEqual([])
  } finally {
    await app.close()
  }
})
