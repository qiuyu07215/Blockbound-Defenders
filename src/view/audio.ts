import type { Options } from '../core/save'
import { battleCues, gap, sampleRate, synthesize, type Cue } from './sounds'

declare const __BUNDLED_TRACK__: string
const musicSource = typeof __BUNDLED_TRACK__ === 'string' ? __BUNDLED_TRACK__ : './watch.mp3'

const effectLevels = [0, 0.2, 0.44, 0.69, 0.85, 1]
export class Mixer {
  private ctx?: AudioContext
  private music?: GainNode
  private loaded = false
  private effects?: GainNode
  private failed = false
  private buffers = new Map<string, AudioBuffer>()
  private last = new Map<Cue, number>()
  private recent = -1
  private voices = 0
  private variation = 0
  readonly played: Partial<Record<Cue, number>> = {}
  private hidden = false
  constructor(
    private getOptions: () => Options,
    private report: (msg: string) => void,
  ) {}
  get playing() {
    return !!this.music && this.ctx?.state === 'running' && this.music.gain.value > 0.0001
  }
  hide(mute: boolean) {
    this.hidden = mute
    this.update()
  }
  update() {
    const v = this.getOptions(),
      c = this.ctx
    if (!c) return
    this.effects?.gain.setTargetAtTime(this.hidden ? 0 : effectLevels[v.sound], c.currentTime, 0.012)
    if (!this.loaded && v.music > 0) {
      this.loaded = true
      void fetch(musicSource)
        .then((r) => r.arrayBuffer())
        .then((bytes) => c.decodeAudioData(bytes))
        .then((buffer) => {
          const track = c.createBufferSource()
          track.buffer = buffer
          track.loop = true
          track.loopStart = 32 / 3
          track.loopEnd = Math.min(buffer.duration, 64)
          this.music = c.createGain()
          this.music.gain.value = 0
          track.connect(this.music).connect(c.destination)
          track.start()
          this.update()
        })
        .catch(() => this.report('无法加载配乐，已保留音效'))
    }
    if (this.music)
      this.music.gain.setTargetAtTime(this.hidden ? 0 : v.music * 0.135, c.currentTime, 0.08)
  }
  private open() {
    if (this.ctx || this.failed || !window.AudioContext) return
    try {
      const c = (this.ctx = new AudioContext())
      const bus = (this.effects = c.createGain())
      bus.gain.value = effectLevels[this.getOptions().sound]
      // A soft ceiling before the music mix keeps dense waves below clipping.
      const limit = c.createWaveShaper()
      limit.curve = Float32Array.from({ length: 2049 }, (_, i) => 0.77 * Math.tanh((i - 1024) / 790))
      bus.connect(limit).connect(c.destination)
      this.update()
    } catch {
      this.failed = true
      this.report('当前设备无法播放声音')
    }
  }
  play(id: Cue, x = 320) {
    if (this.hidden || this.failed) return
    this.open()
    const c = this.ctx,
      bus = this.effects
    if (!c || !bus) return
    if (c.state === 'suspended') void c.resume().catch(() => {})
    const time = c.currentTime,
      combat = battleCues.has(id)
    if (!this.getOptions().sound || time - (this.last.get(id) ?? -1) < gap(id)) return
    if (combat) {
      const projectile = id !== 'coin' && id !== 'hit' && id !== 'armor'
      if (this.voices >= 7 || (projectile && time - this.recent < 0.05)) return
      if (projectile) this.recent = time
    }
    if (this.voices >= 14) return
    this.last.set(id, time)
    const take = combat ? (this.played[id] ?? 0) % 4 : 0
    const key = id + '/' + take
    let buffer = this.buffers.get(key)
    if (!buffer) {
      const pcm = synthesize(id, take)
      buffer = c.createBuffer(1, pcm.length, sampleRate)
      buffer.copyToChannel(pcm, 0)
      this.buffers.set(key, buffer)
    }
    const source = c.createBufferSource()
    source.buffer = buffer
    if (combat) source.playbackRate.value = 0.96 + ((++this.variation * 3) % 9) * 0.01
    const pan = c.createStereoPanner()
    pan.pan.value = Math.max(-0.48, Math.min(0.48, (x - 320) / 700))
    source.connect(pan).connect(bus)
    this.voices++
    this.played[id] = (this.played[id] ?? 0) + 1
    source.onended = () => {
      source.disconnect()
      pan.disconnect()
      this.voices--
    }
    source.start(time)
  }
}
