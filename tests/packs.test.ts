import { expect, test } from 'vitest'
import { basePack, Library, lib, technologyLevels } from '../src/data/library'
import { Battle } from '../src/core/battle'
import { setup } from '../src/core/state'
import { restore } from '../src/core/save'
import { example } from './fixtures/pack'

test('内容包引用优先解析到同包，可显式引用基础包', () => {
  const l = new Library()
  l.register(basePack)
  l.register(example)
  const map = l.levels.get('test-isle:meadow')
  expect(map).toMatchObject({ chapter: 4, index: 22, name: '晶岛试炼' })
  expect(l.chapters.at(-1)).toBe(example.title)
  expect(l.enemies.get('bb:mush')).toBe(l.enemies.get('mush'))
  expect(l.enemies.get('test-isle:mush').name).toBe('石芽')
  expect(map.waves[0]).toBe(l.waves.get('test-isle:meadow-wave-1'))
  expect(map.waves.flatMap((w) => w.groups.map((g) => g.enemy))).toEqual([
    'test-isle:mush',
    'mush',
    'runner',
  ])
  expect(l.skills.get('test-isle:bow-a')).toBe(l.towers.get('test-isle:bow').skills[0])
  expect(l.spells.get('test-isle:bash')).toBe(l.heroes.get('test-isle:knight').skills[0])
  expect(l.tech.get('test-isle:gate').requires).toBe('test-isle:stock')
  expect(example.enemies![0].key).toBe('mush')
  expect(example.levels![0].index).toBe(0)
  expect(() => l.register(example)).toThrow(/标识/)
})

test('缺失引用、循环前置、错误费用和无效路线均不留下半个包', () => {
  const l = new Library()
  l.register(basePack)
  const original = l.levels.all.length
  for (const bad of ['enemy', 'tech', 'cost', 'lane', 'count', 'point', 'repeat']) {
    const pack = structuredClone(example),
      g = pack.levels![0].waves[0].groups[0]
    if (bad === 'enemy') g.enemy = 'unknown:lost'
    if (bad === 'tech') pack.tech![0].requires = 'gate'
    if (bad === 'cost') pack.towers![0].cost[2] = -2
    if (bad === 'lane') g.route = 3
    if (bad === 'count') g.count = 1.5
    if (bad === 'point') pack.levels![0].routes[0][0][0] = NaN
    if (bad === 'repeat') pack.enemies!.push({ ...pack.enemies![0] })
    expect(() => l.register(pack), bad).toThrow()
    expect(l.levels.all.length).toBe(original)
    expect(l.packs).toHaveLength(1)
    expect(l.towers.has('test-isle:bow')).toBe(false)
  }
  l.register(example)
  expect(l.packs).toHaveLength(2)
})

test('实战按已注册的效果结算，重放匹配原始命名空间，科技总上限为三', () => {
  lib.register(example)
  const config = { ...setup('test-isle:meadow'), hero: 'test-isle:knight', gear: 'test-isle:swift' }
  config.loadout[0] = 'test-isle:bow'
  const b = new Battle(config, false)
  expect(b.charm).toBe('swift')
  expect(b.command({ op: 'build', pad: 1, key: 'bow' })).toBe(false)
  expect(b.command({ op: 'build', pad: 1, key: 'test-isle:bow' })).toBe(true)
  expect(b.towers[1]?.stats.range).toBe(91)
  b.command({ op: 'wave' })
  for (let i = 0; i < 100; i++) b.step()
  expect(new Set(b.enemies.map((e) => e.def.key))).toEqual(new Set(['mush', 'test-isle:mush']))
  expect(restore(b.snapshot()).snapshot()).toEqual(b.snapshot())
  expect(technologyLevels({ stock: 2, 'test-isle:stock': 2 })).toEqual({ stock: 3 })
})
