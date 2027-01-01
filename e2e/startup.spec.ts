import { writeFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'

test('Pages 子目录缺少入口脚本时仍可下载，重试后进入主菜单', async ({ page, request, baseURL }) => {
  // Serve the local production build through an intercepted project URL, without external requests.
  const root = 'https://blockbound-test.github.io/Blockbound-Defenders/'
  let blocked = true
  const missing: string[] = []
  await page.route('**/*', async (route) => {
    const url = route.request().url()
    if (!url.startsWith(root)) return route.abort()
    const path = url.slice(root.length)
    if (blocked && /^assets\/game-.*\.js$/.test(path)) {
      missing.push(path)
      return route.abort()
    }
    await route.fulfill({ response: await request.get(new URL(path, baseURL).href) })
  })
  await page.goto(root + '?inspect=1')
  await expect(page.locator('#loading')).toContainText('载入失败')
  await expect(page.locator('#recovery a')).toHaveAttribute('href', root + 'Blockbound-Defenders.zip')
  await expect(page.locator('#game canvas')).toHaveCount(0)
  expect(missing.length).toBeGreaterThan(0)
  await page.screenshot({ path: 'test-results/startup-recovery.png' })
  blocked = false
  await page.getByRole('button', { name: '重新加载' }).click()
  await page.waitForFunction(() => window.readGame?.().screen === 'home')
  await expect(page.locator('#startup')).toHaveCount(0)
  await expect(page.locator('#game canvas')).toBeVisible()
})

for (const kind of ['js', 'css']) {
  test(kind + ' 延迟时加载提示先绘制，游戏首帧完成后再移除', async ({ page }) => {
    let release!: () => void
    const blocked = new Promise<void>((resolve) => {
      release = resolve
    })
    const glob = kind === 'js' ? '**/phaser-*.js' : '**/*.css'
    await page.route(glob, async (route) => {
      await blocked
      await route.continue()
    })
    const client = await page.context().newCDPSession(page)
    try {
      const request = page.waitForRequest(glob)
      await page.goto('/?inspect=1', { waitUntil: 'commit' })
      await request
      await expect(page.locator('#loading')).toContainText('正在载入')
      // A node exists in the DOM before render-blocking styles finish. Check actual paint.
      await expect
        .poll(() => page.evaluate(() => performance.getEntriesByName('first-contentful-paint').length))
        .toBeGreaterThan(0)
      await expect(page.locator('#game canvas')).toHaveCount(0)
      const shot = await client.send('Page.captureScreenshot', { format: 'png' })
      await writeFile('test-results/startup-' + kind + '.png', Buffer.from(shot.data, 'base64'))
      if (kind === 'js') {
        await expect(page.locator('#loading')).toContainText('可以继续等候', { timeout: 10500 })
        await expect(page.locator('#retry')).toBeVisible()
        await expect(page.locator('#recovery a')).toHaveCount(0)
      }
    } finally {
      release()
    }
    await page.waitForFunction(() => window.readGame?.().screen === 'home')
    await expect(page.locator('#startup')).toHaveCount(0)
  })
}

for (const type of ['woff2', 'css']) {
  test(type + ' 不可用时提供重试，不留空画面', async ({ page }) => {
    await page.route('**/*.' + type, (route) => route.abort())
    await page.goto('/')
    await expect(page.locator('#loading')).toContainText('载入失败')
    await expect(page.locator('#retry')).toBeVisible()
    await expect(page.locator('#game canvas')).toHaveCount(0)
  })
}
