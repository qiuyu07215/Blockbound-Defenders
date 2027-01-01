import type { Wave, Group } from './types'
// key:count:gap in ticks:lane:start in ticks. Omitted lane rotates among available approaches.
export function waves(prefix: string, lines: string[]): Wave[] {
  return lines.map((line, i) => ({
    key: prefix + '-wave-' + (i + 1),
    name: '第 ' + (i + 1) + ' 波',
    bonus: 22 + i * 3,
    groups: line
      .trim()
      .split(/\s+/)
      .map((chunk): Group => {
        const match =
          /^([a-z][a-z0-9-]*(?::[a-z][a-z0-9-]*)?)(?::(\d+))?(?::(\d+))?(?::(-?\d+))?(?::(\d+))?$/.exec(
            chunk,
          )
        if (!match) throw Error('波次条目无法解析 ' + chunk)
        const [, enemy, count = '1', gap = '25', route = '-1', at = '0'] = match
        return { enemy, count: +count, gap: +gap, route: +route, at: +at }
      }),
  }))
}
// Keep the original opening intact for version 2 saves and replays.
export const originalMeadowWaves = waves('meadow', [
  'mush:7:34',
  'runner:6:33 mush:6:20:0:88',
  'tusk:2:105 runner:9:23:0:25',
  'mush:10:21 tusk:3:75:0:20 runner:5:23:0:162',
  'tusk:4:76 runner:12:20:0:24 mush:8:15:0:78',
])
// Let the player fund a counter before the first flyers arrive. The last
// wave still pays bounties, but there is no reason to hand out a final stipend.
export const meadowWaves = waves('meadow', [
  'mush:7:34',
  'runner:6:33 mush:6:20:0:88',
  'tusk:3:80 runner:8:24:0:28',
  'runner:7:19:0:48 tusk:4:65:0:5 wing:3:42:0:75 mush:4:22',
  'tusk:6:49 runner:9:17:0:43 wing:6:29:0:86 mush:3:18:0:81',
]).map((w, i) => ({ ...w, bonus: [32, 38, 48, 30, 0][i] }))
export const pineWaves = waves('pine', [
  'runner:8:30 mush:6:28:0:45',
  'tusk:3:112 wolf:6:28:0:75',
  'wing:7:36 runner:9:25:0:82',
  'wolf:9:24 tusk:4:83:0:25 wing:4:35:0:163',
  'wing:12:23 mush:12:20:0:32 tusk:4:85:0:72',
  'wolf:12:23 wing:9:30:0:60 tusk:6:65:0:22',
])
export const villageWaves = waves('village', [
  'mush:8:28:0 runner:6:37:1:26',
  'wolf:8:30:0 tusk:4:68:1:40',
  'runner:9:30:1 herb:3:98:0:20 mush:13:24:0:15',
  'wing:8:29:0 wing:6:30:1:81 wolf:7:33:0:87',
  'tusk:8:46 herb:4:85:-1:26 runner:11:22:1:125',
  'wolf:14:26 wing:12:22:-1:36 herb:5:67:-1:51 tusk:6:52:-1:33',
])
