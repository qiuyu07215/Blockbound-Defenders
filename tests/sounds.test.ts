import { expect, test } from 'vitest'
import { lib } from '../src/data/library'
import { shotSounds, gap, synthesize, sampleRate, type Cue } from '../src/view/sounds'

test('全部塔型都有战斗音效，采样有界，淡出后无直流残留', () => {
  const ids = new Set<Cue>([
    'click',
    'build',
    'win',
    'loss',
    'wave',
    'leak',
    'cast',
    'coin',
    'hit',
    'danger',
    'armor',
    'move',
    'upgrade',
  ])
  for (const { style } of lib.towers.all) {
    expect(shotSounds[style], style).toBeTruthy()
    ids.add(shotSounds[style])
  }
  const signatures = new Set<string>()
  for (const id of ids) {
    const pcm = synthesize(id)
    expect(pcm.length).toBeLessThan(sampleRate)
    expect(Math.abs(pcm[0])).toBe(0)
    expect(Math.abs(pcm.at(-1)!)).toBe(0)
    expect(gap(id)).toBeGreaterThan(0)
    const peak = pcm.reduce((m, x) => Math.max(m, Math.abs(x)), 0)
    expect(peak).toBeGreaterThan(0.1)
    expect(peak).toBeLessThan(0.41)
    expect(Math.abs(pcm.reduce((s, v) => s + v, 0) / pcm.length)).toBeLessThan(0.01)
    signatures.add(pcm.slice(11, 19).join(','))
  }
  expect(signatures.size).toBe(ids.size)
})
