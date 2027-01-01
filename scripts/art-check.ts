import { build } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { lib } from '../src/data/library'
import { siteInfo } from '../src/core/state'
import { texture } from '../src/assets/ink'
import type { render } from '../src/assets/atlas'

declare global {
  interface Window {
    blockboundPixels: { render: typeof render }
  }
}
const all = lib.enemies.all
for (const [face, rows] of Object.entries(texture)) {
  if (rows.length !== 16 || rows.some((row) => !/^[123]{16}$/.test(row)))
    throw Error('Incomplete face ' + face)
}
const groups = [
  {
    name: 'units',
    size: 48,
    anchor: [24, 43],
    keys: [
      ...lib.heroes.all.map((e) => e.look),
      'forge-guard',
      'web-guard',
      'barracks-guard',
      ...all.filter((e) => !e.boss && e.key !== 'giant').map((e) => e.look),
    ],
  },
  {
    name: 'champions',
    size: 96,
    anchor: [48, 82],
    keys: all.filter((e) => e.boss || e.key === 'giant').map((e) => e.look),
  },
  { name: 'towers', size: 96, anchor: [48, 76], keys: lib.towers.all.map((t) => t.style) },
  { name: 'mill', size: 112, anchor: [56, 87], keys: ['mill'] },
  {
    name: 'landmarks',
    size: 112,
    anchor: [56, 87],
    keys: [...new Set(lib.levels.all.map((l) => l.landmark).filter((k) => k !== 'mill'))],
  },
  {
    name: 'terrain',
    size: 96,
    anchor: [48, 80],
    keys: Array.from({ length: 24 }, (_, i) => Math.floor(i / 6) + '-' + (i % 6)),
  },
  { name: 'sites', size: 64, anchor: [32, 50], keys: Object.keys(siteInfo) },
  {
    name: 'skills',
    size: 112,
    anchor: [56, 66],
    keys: lib.heroes.all.flatMap((h) => h.skills.map((s) => s.effect)),
  },
  { name: 'attacks', size: 96, anchor: [48, 53], keys: lib.towers.all.map((t) => t.style) },
  { name: 'blocks', size: 48, anchor: [24, 32], keys: Object.keys(texture) },
]
const root = 'tmp/art-export'
const compiled = await build({
  configFile: false,
  logLevel: 'warn',
  build: {
    minify: false,
    write: false,
    lib: { entry: 'src/assets/atlas.ts', name: 'blockboundPixels', formats: ['iife'] },
  },
})
if (!Array.isArray(compiled)) throw Error('Expected library build')
const code = compiled[0].output[0].code
const browser = await chromium.launch({ channel: 'chrome' })
const problems: string[] = []
try {
  const page = await browser.newPage()
  await page.addScriptTag({ content: code })
  mkdirSync(root, { recursive: true })
  writeFileSync(root + '/registry.json', JSON.stringify(groups, null, 2) + '\n')
  for (const group of groups) {
    const result = await page.evaluate(
      ({ keys, size, name }) => window.blockboundPixels.render(keys, size, name),
      group,
    )
    const { png, stats } = result
    problems.push(...result.problems)
    console.log(
      group.name,
      stats.length,
      'max colors',
      Math.max(...stats.map((e) => e.colors)),
      'min margin',
      Math.min(...stats.map((e) => e.margin)),
    )
    if (process.argv.includes('--details')) console.table(stats)
    writeFileSync(root + '/' + group.name + '.png', Buffer.from(png, 'base64'))
  }
} finally {
  await browser.close()
}
if (problems.length) throw Error(problems.join(', '))
