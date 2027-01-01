import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { build } from 'vite'

// Vite still handles the same game entry, fonts and icon glob as the hosted build.
// This second build removes every request that would need a local HTTP server.
const root = 'release'
const track = 'data:audio/mpeg;base64,' + readFileSync('public/watch.mp3').toString('base64')
const result = await build({
  configFile: false,
  base: './',
  publicDir: false,
  logLevel: 'warn',
  define: { __BUNDLED_TRACK__: JSON.stringify(track) },
  build: {
    target: 'es2022',
    write: false,
    assetsInlineLimit: 8_000_000,
    chunkSizeWarningLimit: 6500,
    modulePreload: false,
    rollupOptions: { input: 'index.html', output: { inlineDynamicImports: true } },
  },
})
assert(!Array.isArray(result) && 'output' in result)
const output = result.output
const js = output.find((o) => o.type === 'chunk')
const css = output.find((o) => o.type === 'asset' && o.fileName.endsWith('.css'))
const doc = output.find((o) => o.type === 'asset' && o.fileName === 'index.html')
assert(js && css?.type === 'asset' && doc?.type === 'asset')
assert.equal(output.length, 3, 'Unexpected external files in offline build')
assert(js.code.includes(track) && !js.imports.length && !js.dynamicImports.length)
const styles = String(css.source)
assert(styles.includes('woff2'))
for (const ref of styles.matchAll(/url\(\s*["']?([^"')\s]+)/g)) assert(ref[1].startsWith('data:'))
const licenses = readdirSync('public/licenses')
  .filter((f) => f.endsWith('.txt'))
  .sort()
assert(licenses.length >= 3)
const credits = licenses
  .map((name) => name + '\n' + readFileSync('public/licenses/' + name, 'utf8').replace(/\r\n?/g, '\n'))
  .join('\n\n')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
const shell = String(doc.source)
  .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/, () => '<style>' + styles + '</style>')
  .replace(/<script\b[^>]*src="[^"]+\.js"[^>]*><\/script>/, '')
assert(!/\b(?:href|src)="(?!data:)/.test(shell))
const inline = js.code.replace(/<\/script/gi, (m) => '<\\/' + m.slice(2))
const html = shell.replace(
  '</body>',
  () =>
    '<pre id="licenses" hidden>' +
    credits +
    '</pre>\n<script type="module">' +
    inline +
    '</script>\n</body>',
)
assert(html.includes('<style>') && html.includes('<script type="module">'))
mkdirSync(root, { recursive: true })
const filename = root + '/Blockbound-Defenders.html'
writeFileSync(filename, html)
console.log(filename + '  ' + Buffer.byteLength(html) + ' bytes, ' + licenses.length + ' licenses')
