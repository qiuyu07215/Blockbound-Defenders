import { panorama, logo } from '../assets/vista'
import { icon } from '../assets/icons'
import { label, cream, gray, panel } from './ui'
import { totalStars, type SaveBook } from '../core/save'
import type { Controls } from './controls'

export type Screen =
  | 'home'
  | 'campaign'
  | 'level'
  | 'loadout'
  | 'heroes'
  | 'research'
  | 'book'
  | 'settings'
  | 'saves'
  | 'battle'
  | 'chronicle'
  | 'help'
  | 'gear'
export function home(ui: Controls, book: SaveBook, go: (screen: Screen) => void, resume: () => void) {
  const { g } = ui
  panorama(g, Math.floor(ui.time / 40))
  logo(g, 10, 16)
  const save = book.data
  const pending = save.pending
  const shift = pending ? 18 : 0
  if (pending)
    ui.button(
      'continue',
      69,
      125,
      218,
      29,
      '继续上次战斗',
      resume,
      false,
      ['已保存第 ' + Math.round(pending.end / 25) + ' 秒的防线'],
      'play',
      true,
    )
  ui.button(
    'campaign',
    69,
    138 + shift,
    218,
    34,
    '进入战役',
    () => go('campaign'),
    false,
    undefined,
    'flag',
    !pending,
  )
  ui.button('heroes', 69, 178 + shift, 107, 29, '英雄', () => go('heroes'), false, undefined, 'shield')
  ui.button(
    'research',
    180,
    178 + shift,
    107,
    29,
    '科技树',
    () => go('research'),
    false,
    undefined,
    'ore',
  )
  ui.button('book', 69, 211 + shift, 107, 29, '图鉴', () => go('book'), false, undefined, 'book')
  ui.button(
    'settings',
    180,
    211 + shift,
    107,
    29,
    '设置',
    () => go('settings'),
    false,
    undefined,
    'gear',
  )
  ui.button('help', 69, 244 + shift, 218, 27, '守卫手册', () => go('help'), false, undefined, 'rune')
  panel(g, 69, 279 + shift, 218, 25, 'dark')
  label(g, 80, 292 + shift, '存档 ' + (book.slot + 1), gray)
  label(g, 271, 292 + shift, totalStars(save) + ' 星辉', cream, 'right')
  icon(g, 199, 291 + shift, 'star')
  label(g, 630, 349, 'Blockbound Defenders  1.0', gray, 'right')
}
