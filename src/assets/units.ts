import {
  indigo,
  ice,
  timber,
  bronze,
  gold,
  iron,
  line,
  moss,
  pal,
  pixels,
  rect,
  scarlet,
  sea,
  shade,
  stamp,
  type Ctx,
  type Palette,
} from './ink'
import { cube, joint, plates, sides, topFleck } from './voxel'
import { large } from './champions'
import { fieldBeast } from './bestiary'
const skin = pal('41232b 81432e ad6542 da8551 f2a464 fdc48a ffe8ba')
const hide = pal('201921 3b2831 5d3432 854636 b0653e d79852 eac279')
export function shield(g: Ctx, x: number, y: number, p: Palette) {
  pixels(
    g,
    x - 6,
    y - 7,
    [
      '....0000....',
      '..00555500..',
      '005544445500',
      '054433332240',
      '054331133240',
      '054311613240',
      '054316661240',
      '054311613240',
      '054331133240',
      '054333333240',
      '.0543322240.',
      '..05422240..',
      '...054240...',
      '....0540....',
      '.....00.....',
    ],
    [iron[0], p[1], p[2], p[3], gold[3], gold[5], p[5]],
  )
}
const face = skin.slice(0, 7).concat(['#291d22', '#fff6df', '#405444', '#fcab6b'])
// The last two poses are wind-up and release, independent of the four walking phases.
function scout(g: Ctx, k: number) {
  const cloth = pal('10262b 1c3531 275044 387355 55a756 8dc866 d5ed78')
  const mask = cloth.concat(skin, [iron[0], sea[5], iron[6]])
  const y = 39 - (k % 2)
  cube(g, 32, y - 14, 6, 14, 4, hide, plates, -3)
  for (let i = 0; i < 3; i++) line(g, 32 + i * 3, y - 22, 33 + i * 3, y - 33 + i, iron[5], 2)
  walker(
    g,
    k,
    cloth,
    mask,
    '43445443/34333333/32222223/2abbbba2/2gebbeg2/29baab92/22baab22/33222233',
    false,
    '43222234/35422453/34355333/33234223/33323233/11155111/34333342/23332223',
  )
  cube(g, 24, y - 29, 15, 3, 7, cloth, '6555444432/4555433322')
  line(g, 28, y - 31, 34, y - 37, gold[4], 2)
  line(g, 30, y - 33, 34, y - 37, moss[6], 2)
  const ax = k === 5 ? 7 : k === 4 ? 12 : 10 + (k % 2),
    ay = y - 12
  for (const s of [-1, 1]) {
    line(g, ax, ay, ax + 2, ay + s * 6, timber[0], 4)
    line(g, ax, ay, ax + 2, ay + s * 6, timber[5], 2)
    line(g, ax + 2, ay + s * 6, ax + 6, ay + s * 10, timber[4], 2)
    line(g, ax + 6, ay + s * 10, ax + (k === 4 ? 14 : 6), ay, iron[5])
  }
  cube(g, ax + 2, ay + 2, 4, 4, 2, hide, plates)
  if (k >= 4) {
    line(g, ax - 5, ay, ax + 12, ay, iron[5])
    rect(g, ax - 6, ay - 1, 3, 3, iron[6])
  }
}
function mage(g: Ctx, k: number) {
  const y = 39 - (k % 2)
  const wrap = indigo.concat(gold, skin, [ice[5]])
  walker(
    g,
    k,
    indigo,
    wrap,
    '45434454/34344343/334bb433/23222232/21jggj12/21lhhl12/31ihhi13/33111133',
    false,
    '34455443/33544533/23566532/23544532/22355322/11155111/33433433/22322322',
  )
  cube(g, 24, y - 4, 13, 6, 6, indigo, '34354433/23354322/23254332/44455444/22222222')
  cube(g, 24, y - 29, 17, 3, 9, indigo, '55545433/33222222')
  cube(g, 25, y - 31, 9, 4, 5, indigo, '44344334/34433222/22222222')
  cube(g, 28, y - 34, 5, 2, 3, ice, plates)
  const x = k === 5 ? 7 : 10,
    h = k === 4 ? y - 27 : y - 23
  line(g, 11, y - 2, x, h, indigo[0], 4)
  line(g, 11, y - 2, x, h, gold[4], 2)
  for (const s of [-1, 1]) line(g, x, h + 2, x + 4 * s, h - 4, gold[5], 2)
  cube(g, x, h - 2, 5, 6, 3, ice, '5564/6565/4553/3442', 0, sides)
  if (k >= 4) for (const s of [-1, 1]) rect(g, x + 5 * s, h - 8, 2, 2, ice[6])
}
function smith(g: Ctx, k: number) {
  const y = 39 - (k % 2)
  const face = bronze.concat(skin, iron, [sea[5]])
  cube(g, 32, y - 10, 8, 13, 6, iron, plates)
  cube(g, 34, y - 22, 5, 6, 3, bronze, plates)
  walker(
    g,
    k,
    bronze,
    face,
    '34344332/44543444/22222222/efjeeije/eljeflje/eeebbeee/19abba91/112aa211',
    true,
    '33444433/34233243/33244233/32433423/23222232/11155111/33322333/32211223',
  )
  cube(g, 24, y - 29, 16, 3, 7, gold, '55555544/43433332/33222322')
  cube(g, 24, y - 31, 12, 3, 6, bronze, plates)
  cube(g, 24, y - 31, 5, 5, 2, iron.concat(ice), '4554/5dd5/5cc5/2332')
  const x = k === 4 ? 14 : k === 5 ? 6 : 9
  const h = k === 5 ? y - 10 : y - 22
  line(g, 15, y - 6, x, h, iron[0], 5)
  line(g, 15, y - 6, x, h, iron[4], 3)
  cube(g, x, h + 1, 7, 5, 3, iron, plates)
  for (const s of [-1, 1]) cube(g, x + 3 * s, h - 3, 2, 4, 2, iron, plates)
  cube(g, 31, y - 6, 7, 6, 4, iron, plates)
  rect(g, 27, y - 11, 4, 2, scarlet[4])
}
function spider(g: Ctx, k: number) {
  const y = 39 - (k % 2)
  for (const i of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const x = 22 + i * (11 + j * 2),
        v = y - 9 - Math.abs(j - 1) * 3
      const stride = (k === 1 ? -2 : k === 3 ? 2 : 0) * (j % 2 ? 1 : -1)
      line(g, 24, y - 5, x + stride, v, indigo[0], 3)
      line(g, 24, y - 6, x + stride, v - 1, indigo[3])
      line(g, x + stride, v, x + i * 3 + stride, y - j * 2, indigo[1], 2)
      rect(g, x + stride - 1, v - 1, 2, 3, sea[4])
    }
  cube(
    g,
    28,
    y - 6,
    12,
    9,
    7,
    indigo,
    '33444333/24455432/22455422/23344332/11233211',
    0,
    sides,
    topFleck,
  )
  cube(g, 17, y - 4, 11, 8, 4, indigo.concat(sea), '33222333/32b22b23/b0d00d0b/22111122/23322332')
  for (const x of [11, 18]) cube(g, x, y - 2, 2, 4, 1, iron, plates, k === 5 ? -3 : 0)
}
function lancer(g: Ctx, k: number) {
  walker(
    g,
    k,
    timber,
    bronze.concat(gold, iron),
    '333bb333/344cc443/444bb444/bbccccbb/40000004/40k00k04/34222243/33211233',
    true,
    plates,
  )
  const y = 39 - (k % 2)
  cube(g, 25, y - 33, 5, 4, 3, scarlet, plates)
  shield(g, 30, y - 11, scarlet)
  const x = k === 5 ? 4 : 10,
    z = k === 5 ? y - 15 : y - 28
  line(g, 13, y - 3, x, z, timber[1], 3)
  line(g, 13, y - 3, x, z, timber[5])
  cube(g, x, z + 2, 4, 6, 2, iron, plates)
  cube(g, x, z - 4, 2, 4, 1, iron, plates)
}

function mush(g: Ctx, k: number) {
  const y = 39 - (k === 2 ? 4 : k)
  const p = pal('193026 354827 45712c 72a839 88ca40 a8d44a c7ee61 211a1a f9f2d5 753628')
  for (const i of [-1, 1]) cube(g, 24 + 4 * i, y, 4, 5, 2, moss, joint, i * (k - 1))
  cube(
    g,
    24,
    y - 3,
    12,
    11,
    6,
    p,
    '44345443/23344434/33233332/38733783/33244332/23999932/34999943/32344323',
    0,
    '2243/3322/2122/2223/2232/1222/1232/1122',
    topFleck,
  )
  cube(g, 22, y - 5, 6, 3, 2, p, '4544/2992/3232')
  cube(g, 24, y - 17, 2, 4, 1, moss)
  cube(g, 27, y - 20, 5, 2, 2, moss, '4562')
  cube(g, 21, y - 19, 4, 3, 2, moss, '6552/3442')
}
function walker(
  g: Ctx,
  k: number,
  body: Palette,
  head: Palette,
  mask: string,
  armor: boolean,
  shirt: string,
) {
  const stride = [0, 2, 0, -2, 1, -1][k] || 0
  const y = 39 - (stride ? 1 : 0)
  for (const i of [-1, 1]) {
    cube(g, 24 + 3 * i, y, 5, 9, 3, armor ? iron : hide, armor ? plates : joint, i * stride, sides)
  }
  cube(g, 16, y - 10 - (k === 5 ? 4 : 0), 4, 10, 3, body, armor ? plates : joint, k === 5 ? -7 : stride)
  cube(g, 24, y - 9, 10, 11, 5, body, shirt, 0, sides)
  cube(g, 31, y - 9, 5, 10, 3, body, armor ? plates : joint, -stride, sides)
  cube(g, 24, y - 19, 12, 12, 6, head, mask, 0, '3333/3233/2322/2323/3222/2212/1222/1112', topFleck)
}
export function unitHeight(key: string) {
  return (
    (
      {
        runner: 39,
        knight: 45,
        mush: 30,
        tusk: 37,
        mage: 44,
        smith: 43,
        scout: 44,
        wing: 35,
        shell: 26,
        wolf: 33,
        'web-guard': 24,
        slab: 41,
        mole: 29,
        wisp: 45,
        mite: 31,
        bull: 40,
        coal: 42,
        bat: 44,
        vine: 43,
        frostling: 36,
        ray: 38,
        swift: 44,
        giant: 70,
        warden: 84,
        oracle: 82,
        foundry: 82,
        regent: 83,
      } as Record<string, number>
    )[key] ?? 43
  )
}
export function unitSize(key: string) {
  return large[key] ? 96 : 48
}
function runner(g: Ctx, k: number) {
  const hood = scarlet.concat(face)
  walker(
    g,
    k,
    scarlet,
    hood.concat(gold),
    '34444432/44333333/32eeee23/3abbbaa3/2feaaef2/29abba92/28a99a82/22111122',
    false,
    '43233234/33211233/23bbc332/323bb332/333bb333/11155111/32211223/22222222',
  )
  cube(g, 31, 29, 4, 6, 3, hide, '4322/4433/2332/2222/1111')
}
function tusk(g: Ctx, k: number) {
  const stride = [0, 3, 0, -3][k % 4] || 0
  const y = 40 - (stride ? 1 : 0)
  for (const dx of [-8, 8])
    for (const dz of [-1, 1]) {
      cube(
        g,
        25 + dx + dz * 3,
        y + dz,
        5,
        10,
        4,
        hide,
        '3433/3332/3222/2212/2222/2111/1111/0000',
        Math.sign(dx) * dz * stride,
        sides,
      )
    }
  cube(
    g,
    28,
    y - 8,
    19,
    15,
    10,
    hide,
    '433343443433/343323343223/333322222322/332233232232/323343332323/233332332222/222211221222/221122222111',
    0,
    sides,
    topFleck,
  )
  cube(
    g,
    29,
    y - 16,
    16,
    8,
    11,
    iron,
    '46454445/34323343/24222242/23211232/22211222/12111111',
    0,
    plates,
  )
  cube(g, 31, y - 15, 5, 9, 3, bronze, plates)
  const fur = hide.concat(iron, scarlet)
  cube(
    g,
    17,
    y - 10,
    15,
    15,
    9,
    fur,
    '433a9334/343a9333/23baa932/22acc922/3d0110d3/43233234/32222223/22111122',
    0,
    sides,
    topFleck,
  )
  cube(g, 10, y - 26, 4, 5, 2, hide, '4333/3422/1222')
  cube(g, 24, y - 25, 4, 5, 2, hide, '3433/3322/2222')
  cube(g, 11, y - 9, 10, 6, 5, skin, '444334/411114/301103/311113/222222')
  for (const x of [5, 17]) {
    cube(g, x, y - 8, 3, 7, 2, gold, '66/66/65/55/54/44')
    cube(g, x - 1, y - 14, 2, 3, 1, gold, '66')
  }
}
function knight(g: Ctx, k: number) {
  const helm = iron.concat(gold, skin, [sea[5]])
  walker(
    g,
    k,
    iron,
    helm,
    '444bb444/545cc454/343bb343/abccccba/30000003/36l00l63/43433434/23222232',
    true,
    '34444443/45433454/34433443/34455443/32233223/11155111/33344333/12222221',
  )
  const y = 39 - (k % 2)
  cube(g, 25, y - 34, 5, 4, 3, sea, '5554/4433/2322')
  cube(g, 29, y - 34, 6, 4, 3, sea, '454555/434443/322232')
  const x = k === 5 ? 3 : k === 4 ? 15 : 9 - (k % 2),
    z = k === 5 ? y - 12 : k === 4 ? y - 26 : y - 21
  line(g, 14, y - 9, x, z, iron[0], 4)
  line(g, 14, y - 9, x, z, iron[5], 2)
  if (k === 5) line(g, 11, y - 14, 10, y - 7, gold[4], 2)
  else line(g, 10, y - 13, 16, y - 15, gold[4], 2)
  shield(g, 31, y - 11, sea)
}
function automaton(g: Ctx, k: number) {
  const y = 39 - (k % 2)
  for (const i of [-1, 1])
    cube(g, 24 + 5 * i, y, 5, 9, 3, iron, plates, ([0, 2, 0, -2, 1, -1][k] || 0) * i, sides)
  cube(
    g,
    24,
    y - 8,
    13,
    13,
    6,
    iron,
    '55444455/43333333/32111123/31566513/31544513/32111123/23333332/11122111',
    0,
    plates,
  )
  for (const i of [-1, 1]) {
    cube(
      g,
      24 + 10 * i,
      y - 6 + (k - 1) * i,
      6,
      16,
      4,
      bronze,
      '5454/4344/2333/1112/3332/5443/3332/1211',
      0,
      sides,
    )
    cube(g, 24 + 10 * i, y - 16 + (k - 1) * i, 7, 6, 4, iron, plates)
  }
  cube(
    g,
    24,
    y - 20,
    11,
    9,
    5,
    iron.concat(scarlet),
    '44455444/33333333/21111112/10dddd01/21111112/32233223/23222232',
    0,
    plates,
    topFleck,
  )
  cube(g, 28, y - 30, 3, 4, 2, bronze, plates)
}
function hawk(g: Ctx, k: number, p: Palette = timber) {
  const v = 31 - [0, 2, 1, 3, 4, -2][k]
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = 24 + s * (8 + j * 4)
      cube(g, x, v - 3 + j * (k === 0 ? -3 : k === 2 ? 3 : 0), 5, 4 + j, 4, p, plates, s, sideWing)
    }
  }
  cube(g, 25, v, 9, 9, 6, p, joint)
  cube(
    g,
    21,
    v - 6,
    9,
    8,
    4,
    p.concat(iron),
    '44444444/33445433/30133103/3d0000d3/43344334/23333332/21222212',
  )
  cube(g, 16, v - 6, 6, 3, 2, gold, '5544/3332')
}
const sideWing = '2242/2232/2221/1111'
function hound(g: Ctx, k: number) {
  const y = 39 - (k % 2)
  for (let i = 0; i < 4; i++)
    cube(
      g,
      17 + (i % 2) * 13 + Math.floor(i / 2) * 4,
      y - (i % 2) * 2,
      4,
      9,
      2,
      hide,
      joint,
      (i === 0 || i === 3 ? 1 : -1) * (k - 1) * 2,
    )
  cube(
    g,
    27,
    y - 7,
    17,
    9,
    7,
    hide,
    '45444334/34333433/33332332/23322223/22211232/32222322/44554543',
    0,
    sides,
    topFleck,
  )
  cube(g, 38, y - 12, 3, 9, 3, hide, plates, -3)
  cube(
    g,
    16,
    y - 10,
    11,
    11,
    6,
    hide,
    '34433444/43233234/33133133/35000053/33344333/44355344/35455543/44555554',
    0,
    sides,
    topFleck,
  )
  for (const x of [11, 20]) cube(g, x, y - 22, 4, 5, 2, hide, '3433/3322/2222')
  cube(g, 10, y - 9, 6, 5, 4, hide, '0004/1115/4455/3322')
}
function medic(g: Ctx, k: number) {
  walker(
    g,
    k,
    moss,
    skin,
    '22222222/21122122/33333333/30033003/35444453/44433444/55444455/45455554',
    false,
    plates,
  )
  cube(g, 24, 10, 19, 5, 8, scarlet, '334443333/355435533/444334433/322222332', 0, sides, topFleck)
  cube(g, 24, 6, 10, 3, 5, scarlet, '5554/4433')
  rect(g, 11, 17, 2, 17, timber[2])
  cube(g, 12, 17, 4, 5, 3, ice, plates)
}
function turtle(g: Ctx, k: number) {
  const y = 39 - (k % 2)
  for (const x of [16, 29]) cube(g, x, y, 6, 6, 4, moss, plates, k - 1)
  cube(g, 27, y - 5, 18, 9, 8, indigo, plates)
  cube(g, 27, y - 11, 14, 8, 6, ice, '434434/433343/232323/342334/222222', 0, sides, topFleck)
  cube(g, 13, y - 5, 9, 7, 4, moss, '33344333/31133113/33333333/32233223/22222222')
}
export function drawBody(u: Ctx, key: string, k: number) {
  if (large[key]) {
    large[key](u, k)
    return
  }
  const gait = k >= 4 ? [3, 1][k - 4] : k
  const lunging = ['mush', 'runner', 'tusk', 'wolf', 'herb', 'shell', 'drum', 'forge-guard'].includes(
    key,
  )
  u.save()
  u.translate(0, 3)
  if (k >= 4 && lunging) u.translate(k === 4 ? 2 : -2, k === 4 ? -1 : 1)
  switch (key) {
    case 'scout':
      scout(u, k)
      break
    case 'mage':
      mage(u, k)
      break
    case 'smith':
      smith(u, k)
      break
    case 'web-guard':
      spider(u, k)
      break
    case 'barracks-guard':
      lancer(u, k)
      break
    case 'mush':
      mush(u, gait)
      break
    case 'runner':
      runner(u, k)
      break
    case 'tusk':
      tusk(u, gait)
      break
    case 'knight':
      knight(u, k)
      break
    case 'forge-guard':
      automaton(u, gait)
      break
    case 'wing':
      hawk(u, k)
      break
    case 'wolf':
      hound(u, gait)
      break
    case 'herb':
      medic(u, gait)
      break
    case 'shell':
      turtle(u, gait)
      break
    case 'drum': {
      walker(
        u,
        k,
        bronze,
        hide,
        '43222234/33222233/33111133/35000053/34344343/43322334/33233233/22222222',
        false,
        plates,
      )
      cube(u, 15, 34, 12, 10, 5, scarlet, plates)
      cube(u, 15, 25, 13, 2, 6, timber, plates)
      const y = 16 + (k === 5 ? 7 : gait * 2)
      line(u, 29, 27, 13, y, gold[3], 2)
      rect(u, 11, y - 2, 4, 4, iron[5])
      break
    }
    default:
      fieldBeast(u, key, k)
  }
  u.restore()
}
export function unit(g: Ctx, x: number, y: number, key: string, k = 0, scale = 1, mirror = false) {
  const size = unitSize(key),
    foot = size === 96 ? 82 : 43
  const r = size === 96 ? 26 : key === 'tusk' || key === 'bull' ? 16 : 10
  shade(g, x, y, r * scale)
  stamp(
    g,
    'unit' + key + k,
    x - (size / 2) * scale,
    y - foot * scale,
    size,
    size,
    (u) => drawBody(u, key, k),
    scale,
    mirror,
  )
}
export function life(g: Ctx, x: number, y: number, pct: number, good = false, w = 18) {
  x = Math.round(x - w / 2)
  y = Math.round(y)
  rect(g, x - 1, y - 1, w + 2, 5, '#21202a')
  rect(g, x, y, w, 3, '#592b2c')
  rect(g, x, y, Math.max(0, Math.ceil(pct * w)), 3, good ? '#59bf36' : '#db3930')
  rect(g, x, y, Math.max(0, Math.ceil(pct * w)), 1, good ? '#9fe85a' : '#ff7f59')
}
