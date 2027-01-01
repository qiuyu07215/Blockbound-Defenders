import { TICKS } from '../data/types'
const MS = 1000 / TICKS
export class FixedClock {
  paused = false
  speed: 1 | 2 = 1
  private carry = 0
  advance(elapsed: number, tick: () => void) {
    if (this.paused) return
    this.carry += Math.max(0, elapsed) * this.speed
    while (this.carry + 1e-7 >= MS) {
      this.carry -= MS
      tick()
    }
  }
  reset() {
    this.carry = 0
    this.speed = 1
    this.paused = false
  }
}
