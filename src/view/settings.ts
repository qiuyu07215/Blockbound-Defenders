import { type SaveBook, type Profile, cleared, totalStars, migrate, fresh } from '../core/save'
import { lib } from '../data/library'
import { label, cream, mint, gray, white, sky, panel } from './ui'
import { rect } from '../assets/ink'
import { title, section, words } from './shared'
import type { Controls } from './controls'

export class Settings {
  private summaries?: string[]
  private backup?: Profile
  private replace?: { message: string; profile: Profile; slot: number }
  constructor(
    readonly book: SaveBook,
    readonly update: () => void,
  ) {}
  reset() {
    this.summaries = undefined
    this.backup = undefined
    this.replace = undefined
  }
  paint(ui: Controls, back: () => void, slots?: () => void) {
    const { g } = ui,
      p = this.book.data,
      v = p.options
    title(ui, '游戏设置', back, '存档 ' + (this.book.slot + 1))
    section(g, 26, 62, 304, 217)
    section(g, 338, 62, 275, 217)
    label(g, 42, 86, '声音与显示', cream)
    const levels = ['sound', 'music'] as const
    levels.forEach((k, i) => {
      const y = 105 + i * 38
      label(g, 44, y + 13, i ? '配乐' : '音效')
      ui.button(
        k + '-down',
        103,
        y,
        28,
        26,
        '',
        () => {
          v[k]--
          this.update()
        },
        v[k] === 0,
        undefined,
        'minus',
      )
      for (let j = 0; j < 5; j++) {
        panel(g, 139 + j * 25, y + 4, 23, 18, 'slot')
        if (j < v[k]) rect(g, 142 + j * 25, y + 7, 17, 12, i ? '#58d5dd' : '#eac25d')
        ui.register(k + '-' + j, 139 + j * 25, y + 4, 23, 18, () => {
          v[k] = j + 1
          this.update()
        })
      }
      ui.button(
        k + '-up',
        271,
        y,
        28,
        26,
        '',
        () => {
          v[k]++
          this.update()
        },
        v[k] === 5,
        undefined,
        'plus',
      )
    })
    for (const [i, k] of (['hp', 'tips', 'particles'] as const).entries()) {
      const x = 38 + 94 * i
      ui.button(
        k,
        x,
        188,
        90,
        55,
        '',
        () => {
          v[k] = !v[k]
          this.update()
        },
        false,
        undefined,
        undefined,
        v[k],
      )
      label(g, x + 45, 204, ['敌军血条', '悬停说明', '战斗粒子'][i], white, 'center')
      label(g, x + 45, 224, v[k] ? '开启' : '关闭', v[k] ? mint : gray, 'center')
    }
    label(g, 41, 260, '首领血条、预警范围与伤员始终可见', gray)
    label(g, 353, 86, '当前进度', cream)
    label(g, 353, 114, '已通过 ' + cleared(p) + ' / ' + lib.levels.all.length + ' 关', white)
    label(g, 353, 141, '累计星辉 ' + totalStars(p), mint)
    label(g, 353, 168, '英雄   ' + lib.heroes.get(p.hero).name + '   ·   编队 ' + (p.active + 1), sky)
    words(
      g,
      this.book.warning || '进度随操作自动保存到当前浏览器。清理站点数据前建议导出一份备份。',
      353,
      202,
      237,
      gray,
      18,
    )
    const info = lib.packs.map((pack) => pack.title + '  ' + pack.version + '   ' + pack.namespace)
    const count = lib.packs.length
    ui.button(
      'packs',
      352,
      244,
      248,
      26,
      '内容包  ' + count + ' / ' + count,
      () => ui.notify(info[0]),
      false,
      ['已载入的内容包', ...info.slice(0, 12)],
      'book',
    )
    ui.button(
      'slots',
      26,
      291,
      290,
      40,
      slots ? '存档与回放' : '离开战场后可管理存档',
      slots ?? (() => {}),
      !slots,
      undefined,
      'book',
    )
    ui.button('done', 323, 291, 290, 40, '完成', back, false, undefined, 'check', true)
  }
  private export() {
    const a = document.createElement('a')
    a.download = 'Blockbound-' + (this.book.slot + 1) + '.json'
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(this.book.data)], { type: 'application/json' }),
    )
    a.href = url
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 5000)
  }
  private import(ui: Controls) {
    const input = document.createElement('input'),
      slot = this.book.slot
    input.type = 'file'
    input.accept = '.json,application/json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      try {
        if (file.size > 4000000) throw Error()
        const raw = JSON.parse(await file.text())
        if (!raw || !('stars' in raw || 'scores' in raw)) throw Error()
        let note = ''
        const profile = migrate(raw, (message) => {
          note = message
        })
        if (this.book.slot === slot)
          this.replace = {
            slot,
            profile,
            message: note
              ? note + '。确认导入覆盖？'
              : '导入 ' + totalStars(profile) + ' 星辉的进度并覆盖当前存档？',
          }
      } catch {
        ui.notify('文件无法识别，存档未修改')
      }
    }
    input.click()
  }
  saves(ui: Controls, back: () => void, replay: () => void) {
    const { g } = ui,
      b = this.book
    title(ui, '存档与回放', back, '本机 · 三个槽位')
    if (!this.summaries) {
      this.backup = b.previous()
      this.summaries = [0, 1, 2].map((i) => {
        try {
          const p = i === b.slot ? b.data : b.read(i)
          return (
            '通关 ' +
            cleared(p) +
            '   星辉 ' +
            totalStars(p) +
            '   英雄 ' +
            lib.heroes.get(p.hero).name +
            (p.pending ? '    有未完成战斗' : '')
          )
        } catch {
          return '无法读取，原记录已保留'
        }
      })
    }
    this.summaries.forEach((s, i) => {
      const y = 63 + 53 * i
      section(g, 27, y, 585, 47)
      label(g, 41, y + 23, '存档 ' + (i + 1), cream)
      label(g, 105, y + 23, s, i === b.slot ? mint : gray)
      ui.button(
        'use-slot-' + i,
        492,
        y + 9,
        110,
        30,
        i === b.slot ? '使用中' : '切换',
        () => {
          if (b.pick(i)) {
            this.reset()
            this.update()
            ui.notify('已切换存档')
          } else ui.notify(b.warning)
        },
        b.slot === i,
      )
    })
    ui.button('export', 27, 229, 113, 34, '导出存档', () => this.export(), false, undefined, 'down')
    ui.button('import', 145, 229, 113, 34, '导入存档', () => this.import(ui), false, undefined, 'up')
    ui.button('last', 263, 229, 113, 34, '上次回放', replay, !b.data.last, undefined, 'play')
    const old = this.backup
    const summary = old
      ? cleared(old) +
        ' 关 · ' +
        totalStars(old) +
        ' 星辉 · ' +
        lib.heroes.get(old.hero).name +
        (old.pending ? ' · 含续战' : '')
      : ''
    ui.button(
      'previous-save',
      381,
      229,
      113,
      34,
      '恢复备份',
      () => {
        if (old) this.replace = { slot: b.slot, profile: old, message: '恢复上一份进度？  ' + summary }
      },
      !old,
      old ? ['上一次写入前的进度', summary, '确认后覆盖当前槽位'] : ['没有可恢复的上一份进度'],
      'back',
    )
    ui.button(
      'clear',
      499,
      229,
      113,
      34,
      '清空当前',
      () => {
        this.replace = { slot: b.slot, profile: fresh(), message: '清空当前槽位的全部战役进度？' }
      },
      false,
      undefined,
      'close',
    )
    words(
      g,
      b.warning ||
        '导出含编队、设置、回放和续战。恢复备份可退回上一次写入前的进度，后续保存会更新备份。导入、恢复和清空都需确认。',
      31,
      285,
      573,
      gray,
      19,
    )
    if (this.replace) {
      const plan = this.replace
      rect(g, 0, 0, 640, 360, '#100c16ce')
      ui.regions = []
      panel(g, 108, 113, 424, 134)
      section(g, 113, 118, 414, 124)
      label(g, 320, 142, '存档 ' + (plan.slot + 1), cream, 'center')
      label(g, 320, 168, plan.message, white, 'center')
      ui.button(
        'cancel-replace',
        132,
        194,
        184,
        32,
        '取消',
        () => (this.replace = undefined),
        false,
        undefined,
        undefined,
        true,
      )
      ui.button('accept-replace', 322, 194, 185, 32, '确定覆盖', () => {
        if (!b.replace(plan.profile)) ui.notify(b.warning)
        else {
          this.update()
          ui.notify('存档已更新')
        }
        this.reset()
      })
    }
  }
}
