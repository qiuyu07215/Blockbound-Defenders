import { expect, test } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import index from '../src/assets/pixel-library.json'

test('引用的像素图与素材库登记的 Git 对象逐字节一致', () => {
  const files = new Set<string>()
  expect(new Set(index.entries.map((e) => e.id)).size).toBe(index.entries.length)
  for (const { sizes, key } of index.entries) {
    expect(key).toMatch(/^[a-z0-9_]+:[a-z0-9_]+$/)
    const [ns, name] = key.split(':')
    for (const size of sizes) {
      const path = `assets/icons/${ns}/${size}/${name}.png`
      const data = readFileSync('src/' + path)
      const hash = createHash('sha1')
        .update('blob ' + data.length + '\0')
        .update(data)
        .digest('hex')
      expect(index.blobs[path as keyof typeof index.blobs]).toBe(hash)
      expect([data.readUInt32BE(16), data.readUInt32BE(20), data[24], data[25]]).toEqual([
        size,
        size,
        8,
        6,
      ])
      expect(files.has(path)).toBe(false)
      files.add(path)
    }
  }
  const actual = readdirSync('src/assets/icons', { recursive: true, encoding: 'utf8' })
    .filter((p) => p.endsWith('.png'))
    .map((p) => 'assets/icons/' + p.replaceAll('\\', '/'))
  expect(new Set(actual)).toEqual(files)
  expect(files.size).toBe(Object.keys(index.blobs).length)
})
