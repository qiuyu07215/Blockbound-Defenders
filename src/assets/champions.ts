import { cube, joint, sides, topFleck, plates } from './voxel'
import {
  pal,
  bronze,
  gold,
  iron,
  indigo,
  ice,
  moss,
  rect,
  rock,
  scarlet,
  sea,
  timber,
  diamond,
  type Ctx,
  type Palette,
} from './ink'
import { shale, bone, flame, dusk, phase } from './bestiary'

const root = pal('211728 36222b 543231 754632 966237 b28645 dcaf62')
const bark = '34332434/33324432/43213432/34222233/33132232/33223233/14312323/23212122'
const masonry = '44533444/33323333/22222222/35444453/23333332/21111112/44433444/23333232'
const mask = '44555544/34344343/32233223/31000013/1dc00cd1/21211212/11344311/22322322'
function feet(g: Ctx, y: number, k: number, p: Palette) {
  for (const s of [-1, 1]) {
    const step = s * phase(k) * 4
    cube(g, 48 + s * 10, y - 3, 12, 17, 9, p, joint, step, sides)
    cube(g, 47 + s * 10 + step, y, 14, 7, 11, p, plates, 0, sides, topFleck)
  }
}
function knuckles(g: Ctx, x: number, y: number, p: Palette, attack: boolean) {
  cube(g, x, y, 13, 14, 10, p, masonry, attack ? -3 : 0, sides, topFleck)
  for (let j = 0; j < 3; j++) cube(g, x - 8 + 4 * j, y + 2, 3, 8, 4, p, plates)
}
function guardian(g: Ctx, k: number) {
  const y = 80 - (k % 2)
  feet(g, y, k, rock)
  cube(g, 48, y - 15, 21, 18, 14, shale, masonry, 0, sides, topFleck)
  cube(g, 48, y - 25, 28, 13, 15, rock, masonry, 0, sides, topFleck)
  cube(g, 44, y - 24, 10, 12, 6, sea, '455554/566665/456654/345543/234432/123321', 0, sides)
  for (const s of [-1, 1]) {
    const x = 48 + 24 * s,
      v = y - 12 + 3 * s * phase(k) - (k === 4 ? 9 : 0)
    cube(g, x, v - 6, 9, 17, 8, shale, masonry, phase(k) * s * 3)
    knuckles(g, x + (k === 5 ? -4 : 0), v, rock, k === 5)
    cube(g, x, y - 31, 16, 9, 11, moss, bark, 0, sides, topFleck)
    cube(g, x + 3 * s, y - 40, 5, 10, 5, sea, plates)
  }
  cube(g, 47, y - 36, 18, 13, 12, shale.concat(sea), mask, 0, masonry, topFleck)
  cube(g, 48, y - 48, 20, 4, 14, moss, plates)
  cube(g, 43, y - 52, 5, 7, 5, sea, plates)
}
function thorn(g: Ctx, k: number) {
  const y = 80 - (k % 2) * 2
  feet(g, y, k, root)
  cube(g, 48, y - 13, 24, 26, 14, root, bark, 0, bark, topFleck)
  cube(
    g,
    47,
    y - 31,
    31,
    13,
    16,
    moss,
    '44455444/34544334/33233332/32233223/33212232/33123233/12233212/21122112',
    0,
    sides,
    topFleck,
  )
  cube(
    g,
    43,
    y - 19,
    13,
    17,
    5,
    timber.concat(gold),
    '23444432/43bbbbb3/4b1cc1b4/4b1dd1b4/4b1cc1b4/43bbbbb3/23444432/11233211',
  )
  for (const s of [-1, 1]) {
    const x = 48 + 25 * s,
      v = y - (k === 4 ? 33 : k === 5 ? 6 : 17) + s * phase(k) * 3
    cube(g, x, v - 6, 12, 19, 9, root, bark, s * phase(k) * 4, bark, topFleck)
    knuckles(g, x, v, root, k === 5)
    cube(g, x, v - 11, 14, 5, 10, bronze, plates)
    cube(g, x - s * 3, y - 35, 15, 11, 11, moss, bark, 0, sides, topFleck)
    for (let j = 0; j < 3; j++)
      cube(g, x + 4 * s * (j - 1), y - 44, 3, 6 + (j % 2) * 4, 3, bone, plates, -s * 3)
    for (let j = 0; j < 3; j++) {
      const u = 47 + s * (10 + j * 5),
        h = y - 55 - j * 3
      cube(g, u, h, 9, 5, 6, root, bark)
      cube(g, u + s * 3, h - 3, 4, 7 + j, 4, j === 2 ? gold : root, plates, -s * 2)
    }
  }
  cube(
    g,
    45,
    y - 36,
    23,
    21,
    14,
    root.concat(gold),
    '45411454/453bb354/334cc433/11111111/1dc11cd1/34433443/22333322/23322332',
    0,
    bark,
    topFleck,
  )
  cube(g, 38, y - 32, 16, 10, 9, timber, '54433345/43311334/32000023/31000013/32233223/22333322')
  for (const x of [29, 45]) cube(g, x, y - 32, 4, 9, 3, bone, plates, 2)
  cube(g, 45, y - 56, 20, 4, 13, moss, bark, 0, bark, topFleck)
  for (const x of [39, 47, 52]) cube(g, x, y - 60, 6, 5 + (x % 3) * 2, 5, moss, plates, -2)
}
function oracle(g: Ctx, k: number) {
  const y = 80 - phase(k) * 3
  // Three free-hanging bells under a stepped choir arch.
  for (const s of [-1, 1, 0]) {
    const x = 48 + s * 14,
      v = y - Math.abs(s) * 6
    cube(g, x, v - 6, 4, 17, 4, sea, plates, phase(k) * 2)
    cube(g, x, v - 2, 9, 8, 7, bronze, plates)
    cube(g, x, v, 12, 3, 8, gold, plates)
    cube(g, x + phase(k) * 2, v + 3, 4, 4, 3, ice, plates)
  }
  cube(g, 48, y - 19, 28, 18, 15, shale, masonry, 0, masonry)
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const x = 48 + s * (27 - j * 2),
        v = y - 18 - j * 10
      cube(g, x, v, 11, 11, 9, j === 3 ? sea : shale, masonry)
      cube(g, x, v - 7, 13, 4, 10, j % 2 ? bronze : ice, plates)
    }
  for (let j = 0; j < 3; j++)
    cube(
      g,
      48,
      y - 48 - j * 5,
      42 - j * 11,
      6,
      14,
      j === 1 ? bronze : shale,
      masonry,
      0,
      sides,
      topFleck,
    )
  cube(g, 48, y - 62, 7, 6, 7, ice, plates)
  const x = 47 + phase(k) * 2
  cube(
    g,
    x,
    y - 26,
    25,
    24,
    10,
    sea.concat(ice),
    '44444444/43222234/320cc023/20cddc02/20cddc02/320cc023/43222234/34444443',
    0,
    plates,
    topFleck,
  )
  cube(g, x - 3, y - 32, 13, 12, 6, ice, '555555/640046/640046/640046/640046/555555')
  for (const s of [-1, 1]) {
    const v = y - (k === 4 ? 42 : k === 5 ? 32 : 26) + s * 3 * phase(k)
    cube(g, 48 + s * 34, v, 8, 17, 7, bronze, plates)
    cube(g, 48 + s * 34, v - 13, 10, 9, 9, ice, plates)
    if (k > 3) for (let i = 0; i < 3; i++) diamond(g, 48 + s * (29 + i * 6), v + i * 4, 3, ice[6], 4)
  }
}
function crucible(g: Ctx, k: number) {
  const y = 81 - 2 * (k % 2)
  feet(g, y, k, shale)
  cube(g, 48, y - 15, 31, 32, 17, shale, masonry, 0, masonry, topFleck)
  for (const s of [-1, 1]) {
    const x = 48 + s * 14
    cube(g, x, y - 43, 10, 20, 8, shale, masonry, 0, sides)
    cube(g, x, y - 60, 13, 5, 10, bronze, plates)
    cube(g, x, y - 64, 8, 4, 6, flame, plates)
    for (let j = 0; j < 2; j++) rect(g, x - 3 + j * 4, y - 72 + phase(k) * 2, 3, 5, flame[4 + j])
  }
  cube(
    g,
    45,
    y - 13,
    23,
    25,
    5,
    bronze.concat(flame),
    '45555554/43111134/21a99a12/21baba12/21cccc12/21dddd12/32111123/44433444',
    0,
    masonry,
  )
  for (let j = 0; j < 4; j++) rect(g, 33 + j * 5, y - 34, 2, 17 - (k === 4 ? 7 : 0), shale[1])
  for (const s of [-1, 1]) {
    const x = 48 + 26 * s,
      v = y - (k === 4 ? 32 : k === 5 ? 7 : 15) - phase(k) * s * 4
    cube(g, x, v - 4, 13, 23, 10, bronze, plates, phase(k) * s * 4)
    cube(g, x, v - 8, 15, 8, 12, flame, masonry)
    knuckles(g, x, v, shale, k === 5)
    cube(g, x, y - 34, 16, 11, 12, shale, plates)
    cube(g, x, y - 42, 18, 4, 11, iron, plates)
    cube(g, x - 3, y - 35, 6, 6, 4, gold, plates)
  }
  cube(g, 46, y - 40, 19, 16, 12, shale.concat(flame), mask, 0, plates)
  cube(g, 47, y - 54, 21, 6, 12, bronze, plates, 0, plates, topFleck)
  cube(g, 42, y - 53, 5, 8, 4, flame, plates)
}
function throne(g: Ctx, k: number) {
  const y = 78 - phase(k) * 2
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const x = 48 + s * (9 + j * 10)
      cube(g, x, y - 32, 7, 35 - j * 5, 6, dusk, plates, s * j * 3)
      cube(g, x + s * j * 2, y - 64 + j * 5, 6, 7, 6, indigo, plates)
    }
  cube(g, 48, y - 16, 34, 19, 21, dusk, masonry, 0, masonry, topFleck)
  cube(g, 48, y - 11, 36, 6, 22, indigo, plates)
  cube(
    g,
    48,
    y - 19,
    18,
    26,
    11,
    indigo.concat(gold),
    '43433434/33b44b33/32abba23/323bb323/323ba223/23233232/1aabba11/22333322',
    0,
    sides,
  )
  for (const s of [-1, 1]) {
    const x = 48 + s * 21
    cube(g, x, y - 19, 10, 19, 9, shale, masonry)
    cube(g, x, y - 34, 13, 5, 9, gold, plates)
    cube(g, x, y - 39, 6, 7, 6, indigo, plates)
    const u = 48 + s * (k === 5 ? 36 : 30),
      v = y - 28 + s * phase(k) * 6 - (k === 4 ? 10 : 0)
    cube(g, u, v, 8, 13, 7, dusk, plates, s * 3)
    cube(g, u, v - 11, 10, 8, 8, scarlet, plates)
    diamond(g, u - 2, v - 15, 4, indigo[6], 6)
    cube(g, 48 + s * 12, y - 5, 6, 12, 7, dusk, plates, s * 3)
    cube(g, 48 + s * 12, y - 3, 4, 6, 4, indigo, plates)
  }
  cube(g, 46, y - 40, 16, 15, 10, dusk.concat(indigo), mask, 0, sides)
  cube(g, 46, y - 55, 18, 4, 11, gold, plates)
  for (const j of [-1, 0, 1]) cube(g, 46 + j * 7, y - 57, 4, j === 0 ? 10 : 6, 3, gold, plates, -j * 2)
  cube(g, 43, y - 54, 4, 7, 4, ice, plates)
  cube(g, 43, y - 7, 11, 11, 5, indigo.concat(ice), mask)
}
export const large: Record<string, (g: Ctx, k: number) => void> = {
  giant: guardian,
  warden: thorn,
  oracle,
  foundry: crucible,
  regent: throne,
}
