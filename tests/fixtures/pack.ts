import { levels } from '../../src/data/levels'
import { heroes, gear, tech } from '../../src/data/heroes'
import { enemies } from '../../src/data/enemies'
import { towers } from '../../src/data/towers'
import { waves } from '../../src/data/waves'
import type { Pack } from '../../src/data/types'

// Dependency fixture only. The shipped campaign never includes these aliases.
export const example: Pack = {
  namespace: 'test-isle',
  title: '试炼群岛',
  version: '0.1',
  enemies: [{ ...enemies[0], name: '石芽', hp: 121 }],
  towers: [{ ...towers[0], name: '试炼短弓', range: 91 }],
  heroes: [{ ...heroes[0], name: '守门人' }],
  gear: [{ ...gear[0], name: '速射符' }],
  tech: [
    { ...tech[0], name: '应急储备' },
    { ...tech[3], name: '临时工事' },
  ],
  levels: [
    {
      ...levels[0],
      name: '晶岛试炼',
      waves: waves('meadow', ['mush:3:15 bb:mush:2:15:0:16', 'runner:5:21']),
    },
  ],
}
export const expansions = [example]
