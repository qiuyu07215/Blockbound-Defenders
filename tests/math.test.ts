import { expect, test } from 'vitest'
import { random, nearestOn, xy } from '../src/core/math'
test('固定种子与线段端点', () => {
  const a = random(39),
    b = random(39)
  for (let i = 0; i < 100; i++) expect(a()).toBe(b())
  expect(nearestOn(xy(0, 0), xy(5, 10), xy(8, 16))).toEqual({ x: 5, y: 10, t: 1 })
})
