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

test('慢速加载可继续等待，首帧完成后移除提示', async ({ page }) => {
  await page.clock.install()
  let release!: () => void
  const blocked = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/phaser-*.js', async (route) => {
    await blocked
    await route.continue()
  })
  await page.goto('/?inspect=1', { waitUntil: 'commit' })
  await expect(page.locator('#loading')).toContainText('正在载入')
  await page.screenshot({ path: 'test-results/startup.png' })
  await page.clock.fastForward(8100)
  await expect(page.locator('#loading')).toContainText('可以继续等候')
  await expect(page.locator('#retry')).toBeVisible()
  await expect(page.locator('#recovery a')).toHaveCount(0)
  release()
  await page.waitForFunction(() => window.readGame?.().screen === 'home')
  await expect(page.locator('#startup')).toHaveCount(0)
})

for (const type of ['woff2', 'css']) {
  test(type + ' 不可用时提供重试，不留空画面', async ({ page }) => {
    await page.route('**/*.' + type, (route) => route.abort())
    await page.goto('/')
    await expect(page.locator('#loading')).toContainText('载入失败')
    await expect(page.locator('#retry')).toBeVisible()
    await expect(page.locator('#game canvas')).toHaveCount(0)
  })
}
