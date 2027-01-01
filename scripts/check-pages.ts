import { existsSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

// Simulate a project site on a subpath, including the CSS font paths.
const root = new URL('https://example.org/Blockbound-Defenders/')
const checked = new Set<string>()
function asset(raw: string, base = root) {
  if (raw.startsWith('data:')) return
  const url = new URL(raw, base)
  assert.ok(url.href.startsWith(root.href), 'Resource outside project site ' + url.href)
  const path = decodeURIComponent(url.pathname.slice(root.pathname.length))
  assert.ok(!path.startsWith('src/') && !path.endsWith('.ts'), 'Uncompiled source ' + path)
  if (checked.has(path)) return
  const file = resolve('dist', path)
  assert.ok(existsSync(file) && statSync(file).size > 0, 'Missing resource ' + path)
  checked.add(path)
  if (path.endsWith('.css')) {
    const css = readFileSync(file, 'utf8')
    for (const [, ref] of css.matchAll(/url\(\s*["']?([^"')\s]+)/g)) asset(ref, url)
  }
}
for (const page of ['index.html', 'art.html']) {
  const html = readFileSync(resolve('dist', page), 'utf8')
  assert.match(html, /<script\b[^>]*\bsrc=["'][^"']+\.js["']/, 'JavaScript entry missing in ' + page)
  for (const [, ref] of html.matchAll(
    /<(?:script|link|img|audio|source|a)\b[^>]*?\s(?:href|src)=["']([^"']+)["']/g,
  ))
    asset(ref)
}
asset('./watch.mp3')
console.log('Verified both compiled pages and ' + checked.size + ' resources at ' + root.pathname)
