import { test, expect } from '@playwright/test'
import { lib } from '../src/data/library'
import { chapterNames } from '../src/data/types'
test('按章绘制全部战场和交互地形', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.goto('/art.html')
  const view = page.locator('main canvas')
  await expect(view).toBeVisible()
  for (const [i, name] of chapterNames.entries()) {
    if (!lib.levels.all.some((l) => l.chapter === i)) continue
    await page.getByRole('button', { name }).click()
    await expect(view).toHaveAttribute('title', name)
    await expect(view).toHaveCSS('width', '1280px')
    await view.screenshot({ path: 'test-results/chapter-' + (i + 1) + '.png' })
  }
  expect(errors).toEqual([])
})
