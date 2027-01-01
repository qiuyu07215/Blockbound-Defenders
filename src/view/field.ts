import { beam, burst, spellArt, fieldArt, missile } from '../assets/effects'
import type { Mechanism, SpellType } from '../data/types'
import { drawLand, landscape } from '../assets/land'
import { banner, tower } from '../assets/towers'
import { life, unit, unitHeight } from '../assets/units'
import { icon } from '../assets/icons'
import { diamond, line, oval, rect, shade, type Ctx } from '../assets/ink'
import { landmark } from '../assets/landmarks'
import { gate, sign, siteSprite } from '../assets/scenery'
import { clamp, type Point } from '../core/math'
import type { Battle } from '../core/battle'
import { bridgeRadius } from '../core/state'
import type { Ally, Enemy, FX, Projectile, Tower } from '../core/state'
import { cream, label, mint, sky } from './ui'

const colors: Record<string, string> = {
  bow: '#ffe59a',
  bolt: '#fff9db',
  forge: '#ffd288',
  rune: '#d4a6ff',
  lava: '#ff8140',
  void: '#c874ff',
  red: '#ff512e',
  beam: '#63fdf8',
  brew: '#99ed50',
  frost: '#b2f8ff',
  web: '#fff9df',
  fungus: '#ff9b71',
  echo: '#bd93ff',
  star: '#fff78e',
  beacon: '#ffea83',
  build: '#fff292',
  nova: '#ff563b',
  heal: '#89ff7d',
  revive: '#bbff7d',
  goal: '#a2ffcb',
  arrow: '#fff3cd',
  claw: '#fe825f',
  curse: '#bb87ff',
  trap: '#ffe0a6',
  ice: '#83dff8',
  flash: '#b2f1eb',
  storm: '#b1c7ff',
  spark: '#ffc554',
  bomb: '#ff9142',
  surge: '#ff7763',
  bash: '#98dde1',
  oath: '#8dff90',
  citadel: '#83caff',
}
export function range(g: Ctx, x: number, y: number, r: number, col: string = mint, fill = true) {
  if (fill) oval(g, x, y, Math.round(r), Math.round(r), col + '21')
  const count = Math.max(18, Math.round(r * 1.5))
  for (let i = 0; i < count; i++) {
    const a = (i * 2 * Math.PI) / count
    const u = x + Math.cos(a) * r,
      v = y + Math.sin(a) * r
    rect(g, u - 1, v - 1, 3, 3, '#14152675')
    rect(g, u, v, 2, 2, col)
  }
}
export function drawFx(g: Ctx, f: FX, tick: number) {
  const { x, y, tx, ty, kind, life, size } = f
  const c = colors[kind] || '#fff6c4'
  const p = clamp((tick - f.born) / life, 0, 1)
  if (kind.startsWith('hero-')) {
    spellArt(g, kind.slice(5) as SpellType, x, y, size, p)
    return
  }
  if (
    ['brew', 'rune', 'star', 'frost', 'lava', 'web', 'forge', 'barracks', 'echo', 'fungus'].includes(
      kind,
    )
  ) {
    burst(
      g,
      kind as Mechanism,
      x,
      kind === 'web' || kind === 'forge' || kind === 'barracks' ? y - 10 : y,
      size,
      p,
    )
    return
  }
  if (f.text) {
    if (kind === 'phase') return // The boss bar already names the current phase.
    label(
      g,
      clamp(x, 28, 612),
      clamp(y - 22 - p * 16, 48, 306),
      f.text,
      kind === 'leak' ? '#ff7a63' : cream,
      'center',
    )
    return
  }
  if (kind === 'beam') {
    beam(g, x, y, tx, ty - 12, p)
    return
  }
  if (['red', 'bolt', 'arrow', 'spark', 'curse', 'blink', 'claw', 'slash'].includes(kind)) {
    const a = kind === 'claw' || kind === 'slash' || kind === 'bolt' ? 12 : 0
    line(g, x, y - a, tx, ty - 12, '#1c1a2977', 3)
    if (kind === 'spark' || kind === 'curse') {
      for (let i = 0; i < 5; i++) {
        const x1 = x + ((tx - x) * i) / 5,
          y1 = y + ((ty - y - 12) * i) / 5
        line(g, x1, y1, x1 + 3, y1 - 3, c)
        line(g, x1 + 3, y1 - 3, x1 + (tx - x) / 5, y1 + (ty - y - 12) / 5, c)
      }
    } else {
      line(g, x, y - a, tx, ty - 12, c)
    }
    diamond(g, tx, ty - 12, Math.round(4 * (1 - p)) + 1, c, 3)
    return
  }
  if (kind === 'star-cast' || kind === 'rune-cast') {
    line(g, tx, ty - 10, tx, ty - 70 + p * 48, kind === 'star-cast' ? cream : '#ddaaff', 3)
    return
  }
  g.globalAlpha = Math.max(0.1, 1 - p * 0.95)
  const r = Math.max(1, Math.ceil(size * (0.25 + p * 0.75)))
  if (size >= 18) {
    const n = Math.min(40, Math.round(r * 2))
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n
      const u = x + Math.cos(a) * r,
        v = y + Math.sin(a) * r
      rect(g, u, v, 2, 2, c)
      if (i % 4 === 0) rect(g, u, v - 4 * p, 1, 2, c)
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4
    const u = x + Math.cos(a) * r * 0.65,
      v = y + Math.sin(a) * r * 0.5 - p * 14
    rect(g, u, v, 2, kind === 'build' ? 4 : 2, i % 3 ? c : '#fffce2')
  }
  g.globalAlpha = 1
}
export function projectile(g: Ctx, p: Projectile, tick: number) {
  const dy = p.fixed ? Math.sin(clamp((tick - p.born) / 15, 0, 1) * Math.PI) * 17 : 0
  missile(g, p.source.def.style, p.x, p.y - dy - 8, Math.atan2(p.ty - p.y, p.tx - p.x), tick)
}
function enemy(g: Ctx, b: Battle, e: Enemy, showHp: boolean) {
  const t = b.tick,
    p = e.def.look
  const moving = e.stop <= t && !e.uidBlock
  const frame = e.warning > t ? 4 : e.last > t - 6 ? 5 : moving ? (Math.floor(t / 5) + e.uid) % 4 : 0
  const x = Math.round(e.x),
    y = Math.round(e.y),
    h = unitHeight(p)
  const lift = e.lift > t ? 11 : 0
  if (e.hidden || e.ghost) g.globalAlpha = e.ghost ? 0.38 : 0.57
  if (lift) shade(g, x, y, 12)
  unit(g, x, y - lift, p, frame, 1, e.flip)
  g.globalAlpha = 1
  if (e.hitAt >= t - 2) {
    diamond(g, x + 6, y - 16 - lift, 4, '#fff6c5', 2)
    rect(g, x + 6, y - 20 - lift, 1, 8, '#fff6c5')
  }
  const tags: string[] = []
  if (e.slowEnd > t) tags.push('#76eaff')
  if (e.exposed > t) tags.push('#ff87de')
  if (e.toxin && e.toxin.until > t) tags.push('#c6ff4b')
  if (e.fire && e.fire.until > t) tags.push('#ff7123')
  if (e.buff) tags.push('#ffc258')
  if (e.stop > t) {
    tags.push('#fffbc7')
    diamond(g, x - 6, y - 6 - lift, 5, '#aae7ff', 7)
  }
  if (e.barrier) tags.push('#cfb5ff')
  if (showHp || e.hp < e.max || e.def.boss) {
    const w = e.def.boss ? 44 : 18
    life(g, x, y - h - lift - 1, e.hp / e.max, false, w)
    tags.forEach((c, i) => rect(g, x - w / 2 + 5 * i, y - h - lift + 2, 4, 2, c))
  }
  if (e.warning > t)
    label(g, x, y - h - 11, '蓄力 ' + Math.ceil((e.warning - t) / 25), '#ffb467', 'center')
}
function ally(g: Ctx, b: Battle, a: Ally) {
  if (a.hp <= 0) return
  const x = Math.round(a.x),
    y = Math.round(a.y)
  const frame =
    b.tick - a.last < 3 ? 4 : b.tick - a.last < 7 ? 5 : a.walk ? Math.floor(b.tick / 4) % 4 : 0
  if (a.pad < 0) {
    oval(g, x, y, 14, 5, '#09253dc0')
    oval(g, x, y, 13, 4, '#69e7ffd0')
  }
  unit(g, x, y, a.key, frame, 1, a.flip)
  if (a.shield > b.tick) icon(g, x + 11, y - 20, 'shield')
  if (a.hp < a.max || a.pad < 0)
    life(g, x, y - unitHeight(a.key), a.hp / a.max, true, a.pad < 0 ? 22 : 14)
}
function building(g: Ctx, t: Tower, tick: number) {
  const anim = tick - t.last < 3 ? 2 : tick - t.last < 7 ? 1 : 0
  tower(g, t.x, t.y, t.def.style, t.lv, anim)
  if (t.jam > tick) icon(g, t.x, t.y - 30, 'close')
  if (t.buff > tick) icon(g, t.x + 14, t.y - 24, 'spark')
  if (t.slow > tick) icon(g, t.x + 14, t.y - 24, 'ice')
  if (t.curse > tick) icon(g, t.x + 14, t.y - 24, 'crack')
  if (t.network) {
    const color = t.network === 3 ? '#9ffff0' : '#ffe879'
    diamond(g, t.x, t.y + 6, 4, '#252234', 4)
    diamond(g, t.x, t.y + 6, 2, color, 3)
  }
}
export class FieldView {
  readonly scene
  constructor(readonly b: Battle) {
    this.scene = landscape(b.level)
  }
  paint(g: Ctx, time: number, showHp: boolean, particles = true, showRoute = false) {
    const b = this.b,
      t = b.tick
    drawLand(
      g,
      this.scene,
      time,
      b.sites.some((s) => s.def.kind === 'fork' && s.on),
    )
    const { level } = b
    landmark(g, level.landmark, ...level.landPos, time)
    if (showRoute) this.arrows(g, time)
    const gates = new Set<string>()
    for (const path of b.routes.slice(0, level.routes.length)) {
      const start = path.at(36),
        end = path.at(path.length - 42)
      sign(g, start.x, start.y - 6, start.flip)
      const key = Math.round(end.x) + ',' + Math.round(end.y)
      if (!gates.has(key)) gate(g, clamp(end.x, 23, 612), end.y)
      gates.add(key)
      if (!b.wave)
        for (let i = 0; i < 4; i++) {
          const p = path.at(43 + ((i * 12 + Math.floor(time * 0.55)) % 50))
          diamond(g, p.x, p.y, 4, '#7e3d2e', 3)
          diamond(g, p.x, p.y - 1, 3, cream, 2)
        }
    }
    for (const s of b.sites) {
      const k = s.def.kind
      if (k === 'bridge' && s.remaining > t && s.jam <= t) {
        range(g, s.x, s.y, bridgeRadius, sky)
        label(g, s.x, s.y - 26, Math.ceil((s.remaining - t) / 25) + ' 秒', sky, 'center')
      }
      if (k === 'mine' && s.on && s.remaining && b.payoutsLeft > 0 && s.jam <= t) {
        for (let i = 0; i < Math.min(s.remaining, b.payoutsLeft); i++)
          diamond(g, s.x - 6 + i * 6, s.y - 24, 2, mint, 2)
      }
      if (k === 'relay' && s.on && s.jam <= t)
        for (const tower of b.towers) {
          if (!tower || tower.jam > t || !tower.def.roles.includes('联动') || b.relayFor(tower) !== s)
            continue
          for (let j = 1; j < 12; j++) {
            const f = j / 12
            rect(
              g,
              s.x + (tower.x - s.x) * f,
              s.y + (tower.y - s.y) * f,
              2,
              2,
              j === Math.floor(t / 3) % 12 ? cream : '#ffce7790',
            )
          }
        }
      siteSprite(g, s, t)
    }
    for (const tower of b.towers)
      if (tower) {
        for (const i of tower.links)
          if (i > tower.pad) {
            const a = b.towers[i]!,
              v = (t % 40) / 40
            line(g, a.x, a.y, tower.x, tower.y, '#582a286e', 3)
            line(g, a.x, a.y, tower.x, tower.y, tower.network > 1 ? '#ec623b' : '#dfb88c')
            rect(g, a.x + (tower.x - a.x) * v, a.y + (tower.y - a.y) * v, 3, 2, '#faffb2')
          }
      }
    for (const f of b.fields) {
      range(g, f.x, f.y, f.radius, colors[f.kind] || sky)
      fieldArt(g, f.kind, f.x, f.y, f.radius, t)
      if (f.kind === 'array') tower(g, f.x, f.y, 'red', 1, t % 3)
    }
    for (const e of b.enemies)
      if (e.warning > t) {
        range(g, e.x, e.y, 78, t % 12 > 5 ? '#fb4125' : '#ff984d')
      }
    const batch: { p: Point; draw: () => void }[] = []
    for (const a of b.allies) batch.push({ p: a, draw: () => ally(g, b, a) })
    for (const e of b.enemies) batch.push({ p: e, draw: () => enemy(g, b, e, showHp) })
    for (const a of b.towers)
      if (a)
        batch.push({
          p: a,
          draw: () => {
            const behind = (v: Point) => Math.abs(v.x - a.x) < 24 && v.y < a.y - 3 && v.y > a.y - 56
            if (b.enemies.some(behind) || b.allies.some(behind)) g.globalAlpha = 0.59
            building(g, a, t)
            g.globalAlpha = 1
          },
        })
    batch.sort((v, w) => v.p.y - w.p.y)
    for (const a of batch) a.draw()
    for (const q of b.shots) projectile(g, q, t)
    // Floating income may coincide in a crowd or during several purchases on the same tick.
    const labels: Point[] = []
    for (let i = b.fx.length - 1; i >= 0; i--) {
      const f = b.fx[i]
      if (!particles && !f.text && f.size < 18) continue
      if (f.text && f.kind !== 'leak') {
        if (labels.some((a) => Math.abs(a.x - f.x) < 38 && Math.abs(a.y - f.y) < 18)) continue
        if (labels.length >= 6) continue
        labels.push(f)
      }
      drawFx(g, f, t)
    }
  }
  private arrows(g: Ctx, t: number) {
    const { b } = this
    const fork = b.sites.find((s) => s.def.kind === 'fork' && s.on)
    const marked: Point[] = []
    for (let i = 0; i < b.level.routes.length; i++) {
      const path = fork && (fork.def.route ?? 0) === i ? b.routes.at(-1)! : b.routes[i]
      const color = [cream, sky, mint][i % 3]
      for (let s = 36 + (Math.floor(t * 0.8) % 52); s < path.length - 36; s += 52) {
        const a = path.at(s),
          q = path.at(s + 5)
        if (a.x < 9 || a.x > 631 || marked.some((p) => (p.x - a.x) ** 2 + (p.y - a.y) ** 2 < 16 * 16))
          continue
        marked.push(a)
        const dx = q.x - a.x,
          dy = q.y - a.y
        for (const n of [-1, 1]) {
          const x = a.x - dx + n * dy * 0.7,
            y = a.y - dy - n * dx * 0.7
          line(g, x, y, a.x, a.y, '#20192c', 4)
          line(g, x, y, a.x, a.y, color, 2)
        }
      }
    }
  }
  rally(g: Ctx, p: Point) {
    banner(g, p.x, p.y - 14, ['#2e2022', '#225f61', '#397d67', '#54ba76', '#9ee096', '#d5fad6'])
  }
}
