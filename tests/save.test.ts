import { expect, test } from 'vitest'
import { fresh, migrate, SaveBook, configFor } from '../src/core/save'
import { Battle } from '../src/core/battle'
import { setup } from '../src/core/state'

function memory() {
  const data = new Map<string, string>()
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v)
    },
  }
}
const name = 'blockbound.slot.0'

test('离开旧战场时不能覆盖另一页面较新的记录', () => {
  const storage = memory()
  const first = new SaveBook(storage),
    second = new SaveBook(storage)
  second.data.hero = 'mage'
  expect(second.save()).toBe(true)
  first.data.hero = 'smith'
  expect(first.save()).toBe(false)
  expect(first.warning).toContain('其他页面')
  expect(new SaveBook(storage).data.hero).toBe('mage')
  expect(first.pick(0)).toBe(true)
  expect(first.data.hero).toBe('mage')
  first.data.hero = 'scout'
  expect(first.save()).toBe(true)
  expect(second.save()).toBe(false)
  expect(new SaveBook(storage).data.hero).toBe('scout')
})
test('主记录损坏时从备份恢复，不将损坏数据写入备份', () => {
  const s = memory(),
    p = fresh()
  p.hero = 'mage'
  s.setItem(name + '.backup', JSON.stringify(p))
  s.setItem(name, '{')
  const book = new SaveBook(s)
  expect(book.warning).toContain('已从备份恢复')
  expect(book.data.hero).toBe('mage')
  expect(book.save()).toBe(true)
  expect(s.getItem(name + '.backup')).toBe(JSON.stringify(p))
  expect(new SaveBook(s).data.hero).toBe('mage')
})
test('未识别的新版和双份损坏记录受到保护，其他槽仍可保存', () => {
  for (const v of [JSON.stringify({ version: 9 }), 'bad']) {
    const s = memory()
    s.setItem(name, v)
    const b = new SaveBook(s)
    expect(b.save()).toBe(false)
    expect(s.getItem(name)).toBe(v)
    expect(b.pick(1)).toBe(true)
    expect(b.save()).toBe(true)
    expect(b.pick(0)).toBe(false)
    expect(b.slot).toBe(1)
  }
})
test('旧版升级保留合法成绩，忽略无效指令并保留可读进度', () => {
  const battle = new Battle(setup(), false)
  battle.command({ op: 'wave' })
  battle.step()
  const pending = battle.snapshot()
  const p = migrate({ version: 1, scores: { meadow: 2, pine: 2, unknown: 3 }, pending })
  expect(p.version).toBe(3)
  expect(p.stars).toEqual({ meadow: 2, pine: 2 })
  expect(p.pending?.end).toBe(1)
  pending.events[0].tick = 1
  expect(migrate({ ...p, pending }).pending).toBeUndefined()
  expect(migrate({ ...p, pending }).stars).toEqual(p.stars)
})
test('升级旧战斗时用当前规则复算可用的指令，无法复算时保留战役进度并明确通知', () => {
  const p = fresh()
  const b = new Battle(configFor(p), false)
  b.command({ op: 'wave' })
  for (let n = 0; n < 150; n++) b.step()
  const r = b.snapshot()
  r.version = 1
  const messages: string[] = []
  const ready = migrate({ ...p, pending: r }, (s) => messages.push(s))
  expect(ready.pending).toEqual(b.snapshot())
  expect(messages.at(-1)).toContain('重新演算')
  r.events.push({ tick: 1, command: { op: 'build', pad: 0, key: 'star' } })
  const broken = migrate({ ...p, pending: r, stars: { meadow: 3 } }, (s) => messages.push(s))
  expect(broken.pending).toBeUndefined()
  expect(broken.stars).toEqual({ meadow: 3 })
  expect(messages.at(-1)).toContain('失效')
})

test('编队别名不能重复占位，回放不能绕过技能前置、科技和附魔解锁', () => {
  const p = fresh()
  p.builds[0][1] = 'bb:bow'
  expect(() => configFor(p)).toThrow()
  expect(migrate(p).builds[0]).toEqual(['bow', 'rune', 'frost', 'red'])
  const b = new Battle(setup(), false)
  b.command({ op: 'wave' })
  b.step()
  const record = b.snapshot()
  const raw = { ...fresh(), stars: { meadow: 3, pine: 3 }, pending: record }
  expect(migrate(raw).pending).toEqual(record)
  for (const changes of [
    { tech: { gate: 1 } },
    { tech: { unknown: 1 } },
    { tech: { stock: 3, gate: 1 } },
    { rank: 3 },
    { training: [0, 0, 0, 1] },
    { training: [3, 0, 0, 0] },
    { gear: 'heart' },
    { seed: NaN },
    { hard: 1 },
  ]) {
    const pending = { ...record, config: { ...record.config, ...changes } }
    expect(migrate({ ...raw, pending }).pending).toBeUndefined()
  }
  const profile = fresh()
  profile.gear = 'heart'
  expect(() => configFor(profile)).toThrow()
})
test('满额只读时仍能读出已选槽位，导出包含旧进度', () => {
  const p = { ...fresh(), stars: { meadow: 3 }, hero: 'smith' }
  const attempts: string[] = []
  const store = {
    getItem: (k: string) =>
      k === 'blockbound.active' ? '2' : k === 'blockbound.slot.2' ? JSON.stringify(p) : null,
    setItem: (k: string) => {
      attempts.push(k)
      throw new Error('read only')
    },
  }
  const b = new SaveBook(store)
  expect(attempts).toEqual([])
  expect(b.slot).toBe(2)
  expect(b.data).toEqual(p)
  b.data.hero = 'scout'
  expect(b.save()).toBe(false)
  expect(b.warning).toContain('导出')
  expect(new SaveBook(store).data).toEqual(p)
})

test('手动恢复上一次存档，不覆盖损坏、冲突或无法备份的主记录', () => {
  const s = memory(),
    b = new SaveBook(s)
  const progress = { ...fresh(), stars: { meadow: 3 }, hero: 'mage' }
  expect(b.replace(progress)).toBe(true)
  expect(b.previous()).toBeUndefined()
  expect(b.replace(fresh())).toBe(true)
  const copy = b.previous()
  expect(copy).toEqual(progress)
  expect(b.replace(copy!)).toBe(true)
  expect(b.previous()).toEqual(fresh())
  s.setItem(name + '.backup', '[]')
  expect(b.previous()).toBeUndefined()
  const guarded = new SaveBook({
    ...s,
    setItem: (k, v) => {
      if (k.endsWith('.backup')) throw Error('quota')
      s.setItem(k, v)
    },
  })
  expect(guarded.replace(fresh())).toBe(false)
  expect(guarded.data).toEqual(progress)
  expect(JSON.parse(s.getItem(name)!)).toEqual(progress)
  b.data.hero = 'scout'
  expect(b.save()).toBe(true)
  expect(guarded.replace(fresh())).toBe(false)
  expect(guarded.warning).toContain('其他页面')
})

test('成绩损坏时拒绝覆盖，规范化基础内容包名称后继承星辉和训练', () => {
  for (const stars of [null, [], 42, { meadow: 'invalid' }])
    expect(() => migrate({ version: 3, stars })).toThrow()
  const p = migrate({
    ...fresh(),
    hero: 'bb:mage',
    gear: 'bb:swift',
    level: 'bb:pine',
    stars: { 'bb:meadow': 3, 'bb:meadow@hard': 2 },
    tech: { 'bb:edge': 1 },
    training: { 'bb:mage': [1, 1, 0, 0] },
  })
  expect(p.stars).toEqual({ meadow: 3, 'meadow@hard': 2 })
  expect(configFor(p)).toMatchObject({
    level: 'pine',
    gear: 'swift',
    hero: 'mage',
    tech: { edge: 1 },
    training: [1, 1, 0, 0],
  })
})
