import { iron, line, scarlet, sea, type Ctx } from './ink'

// Interface controls are drawn apart from the registered item illustrations.
export function symbol(g: Ctx, key: string) {
  switch (key) {
    case 'plus':
    case 'close':
    case 'up':
    case 'back':
    case 'next':
    case 'down':
    case 'check':
    case 'minus': {
      const p = key === 'close' ? scarlet : key === 'check' ? sea : iron
      const v =
        key === 'close'
          ? [
              [3, 3, 12, 12],
              [12, 3, 3, 12],
            ]
          : key === 'plus'
            ? [
                [8, 3, 8, 13],
                [3, 8, 13, 8],
              ]
            : key === 'minus'
              ? [[3, 8, 13, 8]]
              : key === 'up'
                ? [
                    [2, 10, 8, 4],
                    [8, 4, 14, 10],
                  ]
                : key === 'down'
                  ? [
                      [2, 5, 8, 11],
                      [8, 11, 14, 5],
                    ]
                  : key === 'check'
                    ? [
                        [2, 8, 6, 12],
                        [6, 12, 14, 3],
                      ]
                    : key === 'back'
                      ? [
                          [10, 2, 4, 8],
                          [4, 8, 10, 14],
                        ]
                      : [
                          [5, 2, 11, 8],
                          [11, 8, 5, 14],
                        ]
      for (const [x, y, z, w] of v) line(g, x, y + 1, z, w + 1, p[0], 5)
      for (const [x, y, z, w] of v) line(g, x, y, z, w, p[5], 3)
      break
    }
    default:
      throw Error('图标未注册 ' + key)
  }
}
