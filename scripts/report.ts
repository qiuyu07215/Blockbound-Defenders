import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { lib } from '../src/data/library'
import { teams, type play } from './strategies'

type Row = ReturnType<typeof play>['result'] & { team: string }
const load = (tag: string): Row[] => JSON.parse(readFileSync('tmp/balance' + tag + '.json', 'utf8'))
const [active, casual, idle, mono] = ['', '-four', '-passive', '-single'].map(load)
const levels = lib.levels.all
const pct = (n: number) => (100 * n).toFixed(1) + '%'
const lines: string[] = []
function table(heading: string, header: string[], rows: (string | number)[][]) {
  const emit = (cells: (string | number)[]) => lines.push('| ' + cells.join(' | ') + ' |')
  lines.push('## ' + heading, '')
  emit(header)
  emit(header.map((_, i) => (i ? '---:' : '---')))
  rows.forEach(emit)
  lines.push('')
}

function summarize(a: Row[], name: string) {
  const won = a.filter((r) => r.hp > 0)
  const perfect = won.filter((r) => r.stars === 3).length
  const sum = (metric: (r: Row) => number) => a.reduce((s, r) => s + metric(r), 0)
  const hero = sum(
    (r) =>
      (r.sources.find((k) => k.key === 'hero')?.effective ?? 0) /
      Math.max(
        1,
        r.sources.reduce((s, k) => s + k.effective, 0),
      ),
  )
  return [
    name,
    won.length + '/' + a.length,
    perfect,
    sum((r) => r.leaks),
    pct(sum((r) => r.control) / a.length),
    pct(hero / a.length),
  ]
}

const key = (r: Row) => r.record.config
const matches = (rows: Row[], id: string, diff: boolean) =>
  rows.filter((r) => key(r).level === id && key(r).hard === diff)
const wins = (r: Row[]) => r.filter((x) => x.hp).length
for (const hard of [false, true]) {
  const at = (rows: Row[]) => rows.filter((r) => key(r).hard === hard)
  const label = hard ? '困难' : '普通'
  const byLevel = levels.map((l) => {
    const main = matches(active, l.key, hard)
    const four = matches(casual, l.key, hard)
    const passive = matches(idle, l.key, hard)
    for (const rows of [main, four, passive])
      assert.deepEqual(
        rows.map((v) => v.team),
        teams.map((t) => t.name),
      )
    assert.ok(wins(main) >= 2, l.name + ' 缺少第二个获胜方案')
    assert.ok(wins(four) >= 1, l.name + ' 低频技能方案未通过')
    for (const r of main.filter((r) => r.stars && r.boss.age))
      assert.ok(r.boss.phase === 3 && r.boss.casts >= 1)
    return [l.name, ...main.map((r) => r.hp || '败'), wins(four), wins(passive)]
  })
  table(
    label + ' · 各策略剩余门心和对照组胜场',
    ['战场', ...teams.map((t) => t.name), '四秒', '自动'],
    byLevel,
  )
  table(
    label + ' · 战斗统计',
    ['战术', '胜场', '三星', '总突破', '平均控制', '英雄贡献'],
    [
      ...teams.map((t) =>
        summarize(
          at(active).filter((r) => r.team === t.name),
          t.name,
        ),
      ),
      summarize(at(active), '合计'),
      summarize(at(casual), '四秒'),
      summarize(at(idle), '自动'),
    ],
  )
}
table(
  '五套混编策略中的塔与独立造塔对照',
  ['塔', '花费', '输出', '有效', '溢出', '有效/晶石', '拦截秒', '单塔普通', '单塔困难'],
  lib.towers.all.map((t) => {
    const parts = active.flatMap((r) => r.sources.filter((s) => s.key === t.key))
    const total = (k: 'cost' | 'refund' | 'damage' | 'effective' | 'overkill' | 'blocked') =>
      parts.reduce((a, p) => a + p[k], 0)
    const cost = total('cost') - total('refund')
    assert.ok(cost > 0 && total('effective') > 0, t.name + ' 缺少实战记录')
    assert.ok(Math.abs(total('effective') + total('overkill') - total('damage')) < 0.01)
    const only = [false, true].map((hard) => {
      const rows = mono.filter((x) => x.team === t.key && key(x).hard === hard)
      assert.equal(rows.length, levels.filter((l) => l.index >= t.unlock).length)
      return wins(rows) + '/' + rows.length
    })
    return [
      t.name,
      cost,
      Math.round(total('damage')),
      Math.round(total('effective')),
      Math.round(total('overkill')),
      (total('effective') / cost).toFixed(2),
      (total('blocked') / 25).toFixed(1),
      ...only,
    ]
  }),
)
const summary = lines.join('\n')
writeFileSync('tmp/scorecard.md', summary)
console.log(
  'Verified',
  active.length + casual.length + idle.length + mono.length,
  'trials. See tmp/scorecard.md',
)
