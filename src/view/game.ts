import { Controls } from './controls'
import { Encounter } from './encounter'
import { home, type Screen } from './home'
import { stories } from '../data/chronicle'
import { chronicle } from './chronicle'
import { campaign, levelInfo } from './campaign'
import { Loadout } from './loadout'
import { Growth } from './growth'
import { Settings } from './settings'
import { Guide } from './guide'
import { Mixer } from './audio'
import { lib } from '../data/library'
import type { Level } from '../data/types'
import { SaveBook, configFor, settle, restore, totalStars, levelOpen } from '../core/save'
import type { Config, Replay } from '../core/state'
import { rect, type Ctx } from '../assets/ink'
import { panel, label, cream } from './ui'

function storage() {
  try {
    return window.localStorage
  } catch {
    return {
      getItem() {
        throw Error()
      },
      setItem() {
        throw Error()
      },
    }
  }
}
export class Game {
  readonly ui: Controls
  readonly book = new SaveBook(storage())
  readonly settings: Settings
  readonly mixer: Mixer
  readonly guide = new Guide()
  private loadout: Loadout
  private growth: Growth
  battle?: Encounter
  private screen: Screen = 'home'
  private stack: Screen[] = []
  private chapter = 0
  private prologue = false
  private difficulty = (hard: boolean) => {
    this.book.data.hard = hard
    this.save()
  }
  private confirm?: Config
  private savedTick = 0
  private savedEvents = 0
  private savedWave = 0
  constructor(g: Ctx) {
    this.ui = new Controls(g)
    this.mixer = new Mixer(
      () => this.book.data.options,
      (s) => this.ui.notify(s),
    )
    this.ui.sound = (type, x) => this.mixer.play(type, x)
    this.settings = new Settings(this.book, () => {
      if (this.growth.p !== this.book.data) {
        this.growth = new Growth(this.book.data, this.save)
        this.loadout = new Loadout(this.book.data, this.save)
        this.chooseChapter()
      } else this.save()
      this.mixer.update()
    })
    this.loadout = new Loadout(this.book.data, this.save)
    this.growth = new Growth(this.book.data, this.save)
    this.chooseChapter()
    if (this.book.warning) this.ui.notify(this.book.warning)
  }
  private chooseChapter() {
    this.chapter = lib.levels.get(this.book.data.level).chapter
  }
  private save = () => {
    if (!this.book.save()) this.ui.notify(this.book.warning)
  }
  private moveTo(target: Screen) {
    this.ui.forget()
    this.confirm = undefined
    this.screen = target
    if (target === 'chronicle') this.prologue = false
    if (target === 'loadout') this.loadout.reset()
    if (target === 'saves') this.settings.reset()
  }
  private go = (s: Screen) => {
    if (s === 'home') this.stack = []
    else if (s === 'campaign') this.stack = ['home']
    else if (s === 'level') this.stack = ['home', 'campaign']
    else this.stack.push(this.screen)
    this.moveTo(s)
  }
  private back = () => {
    if (this.confirm) {
      this.confirm = undefined
      return
    }
    this.moveTo(this.stack.pop() ?? 'home')
  }
  private open = (l: Level) => {
    this.chapter = l.chapter
    this.book.data.level = l.key
    this.save()
    this.go('level')
  }
  private resume = () => {
    const record = this.book.data.pending
    if (!record) return
    try {
      this.launch(record.config, undefined, record)
    } catch {
      this.ui.notify('记录已失效，请重新挑战')
    }
  }
  private start = () => this.requestStart(configFor(this.book.data))
  private requestStart(config: Config) {
    if (this.book.data.pending) {
      this.confirm = config
      this.ui.forget()
      return
    }
    this.launch(config)
  }
  private launch(config: Config, replay?: Replay, pending?: Replay, from = 0) {
    const p = this.book.data
    const continued = pending ? restore(pending, true) : undefined
    const level = lib.levels.get(config.level)
    const next = lib.levels.all[level.index + 1]
    const run = new Encounter(
      this.ui,
      config,
      {
        retry: () => (replay ? this.requestStart(config) : this.launch(config)),
        leave: () => {
          this.checkpoint(true)
          this.battle = undefined
          this.go('campaign')
        },
        settings: () => {
          this.checkpoint(true)
          this.go('settings')
        },
        won: (b) => {
          const message = settle(p, b)
          this.save()
          return message
        },
        replay: (r, tick = 0) => this.launch(r.config, r, undefined, tick),
        ending:
          stories[level.chapter] && next?.chapter !== level.chapter
            ? () => this.go('chronicle')
            : undefined,
        next:
          next && (!replay || levelOpen(p, next.index))
            ? () => {
                this.battle = undefined
                this.open(next)
              }
            : undefined,
      },
      replay,
      continued,
      from,
    )
    if (replay && this.battle?.playback && !this.battle.b.ended)
      run.clock.speed = this.battle.clock.speed
    this.battle = run
    this.chapter = run.b.level.chapter
    this.stack = ['home', 'campaign', 'level']
    this.moveTo('battle')
    if (!replay) {
      p.level = level.key
      p.hard = config.hard
      if (pending) run.planning = run.b.wave > 0
      this.checkpoint(true)
    }
  }
  private checkpoint(force = false) {
    const e = this.battle
    if (!e || e.playback || e.b.ended) return
    const b = e.b
    if (
      !force &&
      this.savedEvents === b.events.length &&
      b.tick - this.savedTick < 125 &&
      b.wave === this.savedWave
    )
      return
    this.savedTick = b.tick
    this.savedWave = b.wave
    this.savedEvents = b.events.length
    this.book.data.pending = b.events.length ? b.snapshot() : undefined
    this.save()
  }
  frame(time: number, delta: number) {
    const { ui, book, go, back } = this,
      p = book.data
    ui.start(time)
    ui.help = p.options.tips
    switch (this.screen) {
      case 'home':
        home(ui, book, go, this.resume)
        break
      case 'campaign':
        campaign(
          ui,
          p,
          this.chapter,
          (n) => {
            this.chapter += n
          },
          this.open,
          go,
          this.difficulty,
        )
        break
      case 'chronicle':
        chronicle(
          ui,
          p,
          this.chapter,
          back,
          this.prologue,
          () => {
            this.prologue = !this.prologue
          },
          (l, hard) => {
            this.battle = undefined
            p.hard = hard
            this.open(l)
          },
        )
        break
      case 'level':
        levelInfo(
          ui,
          p,
          go,
          this.difficulty,
          this.start,
          (key) => {
            this.guide.intel(key)
            go('book')
          },
          (i) => {
            go('loadout')
            this.loadout.select(Math.min(i, this.loadout.deck.length))
          },
        )
        break
      case 'loadout':
        this.loadout.paint(ui, back)
        break
      case 'heroes':
        this.growth.heroes(ui, back)
        break
      case 'research':
        this.growth.tech(ui, back)
        break
      case 'gear':
        this.growth.gear(ui, back)
        break
      case 'book':
        this.guide.codex(ui, back)
        break
      case 'help':
        this.guide.help(ui, back)
        break
      case 'settings':
        this.settings.paint(ui, back, this.battle ? undefined : () => go('saves'))
        break
      case 'saves':
        this.settings.saves(ui, back, () => {
          if (p.last) this.launch(p.last.config, p.last)
        })
        break
      case 'battle': {
        const e = this.battle!
        e.update(delta)
        this.checkpoint()
        e.paint(p.options.hp, p.options.particles)
        break
      }
    }
    const confirmed = this.confirm
    if (confirmed) {
      rect(ui.g, 0, 0, 640, 360, '#100d19d5')
      ui.regions = []
      panel(ui.g, 112, 113, 416, 128)
      panel(ui.g, 117, 118, 406, 118, 'dark')
      label(ui.g, 320, 144, '还有一场战斗未完成', cream, 'center')
      label(ui.g, 320, 166, '开始新战斗将替换续战记录。', undefined, 'center')
      ui.button('abort', 126, 192, 117, 33, '取消', back)
      ui.button('continue', 247, 192, 135, 33, '继续旧战斗', this.resume, false, undefined, 'play', true)
      ui.button('overwrite', 386, 192, 128, 33, '开始新战斗', () => this.launch(confirmed))
    }
    ui.finish()
  }
  key(k: string) {
    if (this.confirm) {
      if (k === 'Escape') this.back()
      return
    }
    if (this.screen === 'battle') this.battle!.key(k)
    else if (k === 'Escape' && !this.ui.fire('cancel-replace')) this.back()
    else if (k === 'Enter' && this.screen === 'level' && !this.confirm) this.ui.fire('start')
  }
  right(x: number, y: number) {
    if (this.confirm) {
      this.back()
      return
    }
    if (this.screen === 'battle') this.battle!.right(x, y)
    else if (!this.ui.fire('cancel-replace')) this.back()
  }
  hide() {
    if (this.battle && !this.battle.paused && this.battle.b.phase === 'running') this.battle.pause()
    this.checkpoint(true)
    this.mixer.hide(true)
  }
  inspect() {
    const e = this.battle,
      b = e?.b,
      p = this.book.data
    return {
      screen: this.screen === 'battle' ? e!.screen : this.screen,
      regions: this.ui.regions.map(({ id, x, y, w, h, disabled }) => ({ id, x, y, w, h, disabled })),
      buildOptions: e?.options ?? [],
      hover: this.ui.hover,
      cues: { ...this.mixer.played },
      tick: b?.tick ?? 0,
      phase: b?.phase ?? '',
      hp: b?.hp ?? 0,
      coins: b?.coins ?? 0,
      wave: b?.wave ?? 0,
      speed: e?.clock.speed ?? 1,
      network: b?.towers.map((t) => t?.network ?? 0) ?? [],
      sites:
        b?.sites.map((s, i) => ({
          kind: s.def.kind,
          on: s.on,
          status: b.siteStatus(i),
          remaining: s.remaining,
        })) ?? [],
      pads: b?.towers.map((t) => t && [t.def.key, t.lv, t.target, ...t.ranks]) ?? [],
      chief: b?.enemies.find((v) => v.def.boss)?.def.key,
      warning: b?.enemies.some((v) => v.warning > b.tick),
      enemies: b?.enemies.length ?? 0,
      skills: b?.heroesCd.slice() ?? [],
      hero: b ? [b.hero.x, b.hero.y] : [],
      kills: b?.stats.defeated ?? 0,
      slot: this.book.slot,
      level: p.level,
      hard: p.hard,
      stars: totalStars(p),
      pending: p.pending?.end,
      heroKey: p.hero,
      gear: p.gear,
      tech: p.tech,
      options: p.options,
      training: p.training,
      playing: this.mixer.playing,
      deck: p.builds[p.active],
      planning: e?.planning,
    }
  }
}
