import type { Cue } from './sounds'
import type { Ctx } from '../assets/ink'
import { icon } from '../assets/icons'
import { cream, gray, label, panel, slot, tip, white, textWidth } from './ui'

export interface Region {
  id: string
  x: number
  y: number
  w: number
  h: number
  disabled: boolean
  hint?: string[]
  action: () => void
}
export function inside(r: Region, x: number, y: number) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h
}
export class Controls {
  regions: Region[] = []
  x = -1
  y = -1
  down = ''
  hover = ''
  since = 0
  time = 0
  help = true
  hint?: string[]
  avoid?: { x: number; y: number }
  toast = ''
  until = 0
  sound: (type: Cue, x?: number) => void = () => {}
  constructor(public g: Ctx) {}
  start(time: number) {
    this.regions = []
    this.hint = undefined
    this.avoid = undefined
    this.time = time
  }
  forget() {
    this.regions = []
    this.down = ''
    this.hover = ''
    this.hint = undefined
  }
  register(
    id: string,
    x: number,
    y: number,
    w: number,
    h: number,
    action: () => void,
    disabled = false,
    hint?: string[],
  ) {
    const r = { id, x, y, w, h, action, disabled, hint }
    this.regions.push(r)
    return { hot: inside(r, this.x, this.y), held: id === this.down && !disabled }
  }
  at(x = this.x, y = this.y) {
    return this.regions.findLast((r) => inside(r, x, y))
  }
  pointer(x: number, y: number) {
    this.x = x
    this.y = y
  }
  press() {
    this.down = this.at()?.id ?? ''
  }
  release() {
    const r = this.at(),
      click = r && r.id === this.down && !r.disabled
    this.down = ''
    if (click) {
      this.sound('click')
      r.action()
      return true
    }
    return false
  }
  fire(id: string) {
    const button = this.regions.findLast((r) => r.id === id && !r.disabled)
    if (button) {
      this.sound('click')
      button.action()
      return true
    }
    return false
  }
  button(
    id: string,
    x: number,
    y: number,
    w: number,
    h: number,
    text: string,
    action: () => void,
    disabled = false,
    hint?: string[],
    img?: string,
    on = false,
  ) {
    const { hot, held } = this.register(id, x, y, w, h, action, disabled, hint)
    const z = held && hot ? 1 : 0
    panel(this.g, x, y, w, h, disabled ? 'disabled' : z ? 'pressed' : hot || on ? 'active' : 'button')
    const cx = x + Math.floor(w / 2) + z,
      cy = y + Math.floor(h / 2) + z
    if (img) {
      if (disabled) this.g.globalAlpha = 0.55
      icon(this.g, text ? x + 13 + z : cx, cy, img)
      this.g.globalAlpha = 1
    }
    if (text)
      label(this.g, cx + (img ? 8 : 0), cy, text, disabled ? gray : hot || on ? cream : white, 'center')
  }
  tile(
    id: string,
    x: number,
    y: number,
    size: number,
    img: string,
    action: () => void,
    hint?: string[],
    disabled = false,
    on = false,
    caption = 0,
  ) {
    const { hot, held } = this.register(
      id,
      x - size / 2,
      y - size / 2,
      size,
      size + caption,
      action,
      disabled,
      hint,
    )
    const z = held && hot ? 1 : 0
    slot(this.g, x, y, size, on || hot)
    if (disabled) this.g.globalAlpha = 0.42
    if (img) icon(this.g, x + z, y + z, img)
    this.g.globalAlpha = 1
    if (hot && !disabled) {
      this.g.fillStyle = z ? '#00000030' : '#ffffff22'
      this.g.fillRect(x - size / 2 + 3, y - size / 2 + 3, size - 6, size - 6)
    }
    return hot
  }
  notify(text: string) {
    this.toast = text
    this.until = this.time + 1800
  }
  finish() {
    const a = this.at()
    const name = a?.id || ''
    if (this.hover !== name) {
      this.hover = name
      this.since = this.time
    }
    const cursor = a && !a.disabled ? 'pointer' : 'default'
    if (this.g.canvas.style.cursor !== cursor) this.g.canvas.style.cursor = cursor
    if (this.until > this.time) label(this.g, 320, 43, this.toast, cream, 'center')
    const lines = this.hint || a?.hint
    if (this.help && lines?.length && this.time - this.since > 220 && !this.down) {
      const width = Math.max(...lines.map(textWidth)) + 14
      if (this.avoid) {
        const { x, y } = this.avoid
        tip(this.g, x + width + 72 < 640 ? x + 70 : x - width - 70, y - 32, lines)
        return
      }
      tip(
        this.g,
        this.x + width + 12 > 640 ? this.x - width - 10 : this.x + 12,
        this.y > 220 ? this.y - lines.length * 15 - 16 : this.y + 10,
        lines,
      )
    }
  }
}
