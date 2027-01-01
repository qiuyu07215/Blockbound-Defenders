import index from './pixel-library.json'
import type { Ctx } from './ink'

const pngs = import.meta.glob<string>('./icons/*/*/*.png', {
  eager: true,
  query: '?inline',
  import: 'default',
})
const entries = new Map(index.entries.map((e) => [e.key, e]))
const sheets = new Map<string, HTMLImageElement>()
function path(key: string, n: number) {
  const [ns, name] = key.split(':')
  return './icons/' + ns + '/' + n + '/' + name + '.png'
}
export const Art = {
  entries: index.entries,
  async prepare() {
    await Promise.all(
      index.entries.flatMap((e) =>
        e.sizes.map(async (n) => {
          const src = path(e.key, n),
            image = new Image(n, n)
          if (!pngs[src]) throw Error('未找到素材 ' + src)
          image.src = pngs[src]
          await image.decode()
          if (image.naturalWidth !== n || image.naturalHeight !== n) throw Error('尺寸异常 ' + src)
          sheets.set(src, image)
        }),
      ),
    )
  },
  sprite(key: string, size: number) {
    const sizes = entries.get(key)?.sizes
    if (!sizes) throw Error('未注册图标 ' + key)
    const source = sizes.find((n) => n >= size) ?? sizes.at(-1)!
    const sprite = sheets.get(path(key, source))
    if (!sprite) throw Error('未加载图标 ' + key)
    return sprite
  },
  icon(g: Ctx, x: number, y: number, key: string, size = 16) {
    const image = Art.sprite(key, size)
    g.drawImage(image, Math.round(x - size / 2), Math.round(y - size / 2), size, size)
  },
}
