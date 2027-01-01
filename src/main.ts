import Phaser from 'phaser'
import { Game } from './view/game'
import { Art } from './assets/library'

class World extends Phaser.Scene {
  create() {
    const texture = this.textures.createCanvas('surface', 640, 360)!
    const g = texture.getContext()
    g.imageSmoothingEnabled = false
    this.add.image(0, 0, 'surface').setOrigin(0)
    const game = new Game(g)
    const c = this.game.canvas
    if (new URLSearchParams(location.search).has('inspect')) {
      Object.defineProperty(window, 'readGame', { value: () => game.inspect() })
    }
    const pointer = (event: PointerEvent) => {
      const r = c.getBoundingClientRect()
      game.ui.pointer(
        Math.floor(((event.clientX - r.x) * 640) / r.width),
        Math.floor(((event.clientY - r.y) * 360) / r.height),
      )
    }
    c.addEventListener('pointermove', pointer)
    c.addEventListener('pointerdown', (e) => {
      pointer(e)
      c.setPointerCapture(e.pointerId)
      if (e.button === 2) game.right(game.ui.x, game.ui.y)
      if (e.button === 0) game.ui.press()
    })
    c.addEventListener('pointerup', (e) => {
      pointer(e)
      if (e.button === 0) game.ui.release()
    })
    c.addEventListener('pointercancel', () => {
      game.ui.down = ''
    })
    c.addEventListener('pointerleave', () => game.ui.pointer(-1, -1))
    c.addEventListener('contextmenu', (e) => e.preventDefault())
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.repeat) return
      if (e.key === ' ') e.preventDefault()
      game.key(e.key.length === 1 ? e.key.toLowerCase() : e.key)
    })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) game.hide()
      else game.mixer.hide(false)
    })
    window.addEventListener('pageshow', () => game.mixer.hide(false))
    window.addEventListener('pagehide', () => game.hide())
    this.events.on('update', (time: number, delta: number) => {
      game.frame(time, delta)
      c.style.cursor = g.canvas.style.cursor
    })
    const resize = () => {
      const s = Math.min(innerWidth / 640, innerHeight / 360)
      this.scale.setZoom(s >= 1 ? Math.floor(s) : s)
      this.scale.refresh()
    }
    window.addEventListener('resize', resize)
    resize()
    // Dismiss the self-contained loader only when a frame has been drawn.
    this.events.once(Phaser.Scenes.Events.POST_UPDATE, () =>
      window.dispatchEvent(new Event('blockbound:ready')),
    )
  }
}
Promise.all([
  Art.prepare(),
  // Keep the document's loading panel paintable even if the stylesheet is slow.
  import('./style.css').then(() =>
    document.fonts.load('12px "Fusion Pixel 12px Proportional SC"', '方块守卫者'),
  ),
]).then(([, faces]) => {
  if (!faces.length) throw new Error('游戏样式表未载入')
  new Phaser.Game({
    // FixedClock owns the 25 Hz accumulator. Do not average frame deltas a second time.
    fps: { smoothStep: false },
    type: Phaser.CANVAS,
    parent: 'game',
    width: 640,
    height: 360,
    scene: World,
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    backgroundColor: '#15151d',
    disableContextMenu: true,
    banner: false,
    audio: { noAudio: true },
  })
})
