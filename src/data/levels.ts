import { sample } from './meadow'
import { meadowWaves, originalMeadowWaves, pineWaves, villageWaves } from './waves'
import type { Level } from './types'
import { stage } from './stage'
import { frontier } from './frontier'
import { depths } from './depths'
import { cinders } from './cinders'
import { astral } from './astral'
export { points } from './stage'
// Keep starting funds intact for the first two placements. Let bounties rise
// gradually as the player unlocks the expensive towers in the frontier.
const frontierBounty = [30, 60, 68, 74, 82, 90]
const campaign: Level[] = [
  {
    ...sample,
    key: 'meadow',
    name: '浅溪草甸',
    chapter: 0,
    index: 0,
    biome: 0,
    coins: 215,
    spawn: [368, 269],
    intro: '野猪怕法术。第四波有松针隼，提前在弯道布置对空塔。',
    waves: meadowWaves,
    sites: [
      { kind: 'mine', pos: [175, 276] },
      { kind: 'bridge', pos: [531, 237] },
    ],
    landmark: 'mill',
    landPos: [561, 91],
  },
  stage(
    1,
    'pine',
    '松针林谷',
    '松针隼会飞过守卫。从林地的转角布置对空火力。',
    240,
    pineWaves,
    '-24,261 96,201 214,260 334,200 156,111 252,63 486,180 388,229 500,285 668,201',
    '95,159 196,202 276,281 245,114 320,139 395,179 486,227 567,205 410,280 368,87',
    '-20,45 78,94 23,122 23,238 160,306 250,351 200,380',
    '0,109 57,76 95,99 120,68 167,38 235,13 295,21 374,52 417,79 476,89 512,120 552,86 596,126 626,174 15,189 16,339 47,354 218,343 268,313 315,302 364,351 407,351 486,364 522,350 589,338 634,317',
    '124,21 449,34 567,78 328,341 625,326',
    '118,125 448,133 534,176 360,287',
    'pine',
    [535, 155],
    [
      { kind: 'bell', pos: [157, 168] },
      { kind: 'relay', pos: [353, 242] },
    ],
  ),
  stage(
    2,
    'village',
    '青瓦集市',
    '两股敌人将在村中会合。医师会治疗周围同伴，集中打击后排。',
    265,
    villageWaves,
    '-25,97 110,164 240,99 345,152 245,202 394,277 565,192 461,140 661,40|-25,197 125,272 245,202 394,277 565,192 461,140 661,40',
    '105,112 125,193 79,213 190,270 189,159 266,157 318,200 432,224 471,190 544,142 446,89',
    '202,390 310,336 310,266 388,227 388,83 210,-6',
    '18,56 59,67 105,51 161,73 201,48 275,73 339,62 436,54 502,74 580,50 633,182 624,256 595,298 538,322 473,311 404,346 331,362 234,316 183,345 99,353 45,308 3,317',
    '99,16 24,324 616,275 463,336',
    '351,291 507,254 255,61',
    'village',
    [495, 300],
    [
      { kind: 'ruin', pos: [174, 105] },
      { kind: 'mine', pos: [568, 272] },
    ],
  ),
  ...frontier,
  ...depths,
  ...cinders,
  ...astral,
]
export const levels = campaign.map((l) =>
  l.chapter === 0 ? { ...l, lootPercent: frontierBounty[l.index] } : l,
)

export function originalLevel(l: Level): Level {
  if (l.chapter !== 0) return l
  return { ...l, lootPercent: 100, waves: l.key === 'meadow' ? originalMeadowWaves : l.waves }
}
