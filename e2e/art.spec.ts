import { test, expect } from '@playwright/test'
test('视觉样板与游戏加载', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.goto('/art.html')
  const view = page.locator('main canvas').first()
  await expect(view).toBeVisible()
  await view.screenshot({ path: 'test-results/sample-1.png' })
  await page.getByRole('button', { name: '素材库' }).click()
  await view.screenshot({ path: 'test-results/pixel-library.png' })
  await page.getByRole('button', { name: '样板' }).click()
  await page.getByRole('button', { name: '4×' }).click()
  await expect(view).toHaveCSS('width', '2560px')
  await view.screenshot({ path: 'test-results/sample-4.png' })
  await page.getByRole('button', { name: '2×' }).click()
  for (const tab of ['塔楼', '单位', '首领', '物品', '控件']) {
    await page.getByRole('button', { name: tab }).click()
    await view.screenshot({ path: 'test-results/' + tab + '.png' })
  }
  for (const tab of ['技能', '攻击', '方块', '地标']) {
    await page.getByRole('button', { name: tab, exact: true }).click()
    for (const scale of [1, 4]) {
      await page.getByRole('button', { name: scale + '×' }).click()
      await expect(view).toHaveAttribute('title', tab)
      const size = await view.evaluate((e: HTMLCanvasElement) => [e.width, e.clientWidth])
      expect(size[1]).toBe(size[0] * scale)
      await view.screenshot({ path: 'test-results/' + tab + '-' + scale + '.png' })
    }
  }
  await page.goto('/')
  await expect(page.locator('canvas')).toBeVisible()
  await page.waitForTimeout(500)
  await page.screenshot({ path: 'test-results/game.png' })
  expect(errors).toEqual([])
})
