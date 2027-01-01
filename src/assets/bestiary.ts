import { cube, joint, sides, plates, topFleck, cloth } from './voxel'
import {
  pal,
  iron,
  indigo,
  ice,
  sea,
  scarlet,
  moss,
  rock,
  bronze,
  gold,
  rect,
  line,
  diamond,
  type Ctx,
  type Palette,
} from './ink'

// Deep stone, fossil ivory, a blue-black shell and hot clinker.
export const shale = pal('171726 262739 414051 565a68 767987 989998 c3c9b9')
export const bone = pal('342230 60403a 947060 bc966b deb782 f7e0ac fff6d2')
export const dusk = pal('180e29 231439 382257 483274 6b4890 9b74b8 e4bce3')
export const flame = pal('421529 771b24 b82c1d ec4d1d ff8b20 ffd04d fff6ab')
const fur = pal('261a25 432832 59382f 855039 ab6843 d89b5b f0c58a')
const glade = pal('113036 1a4141 286659 348374 4abe9b 84e5a9 d0ffbf')
const rift = pal('1d1c3c 313263 414989 6069b0 8499db a9c6f7 e1f4ff')
const shards = '45444343/33444323/43323233/23333223/32322332/33223232/23333323/22322232'
const crack = '43444343/43321443/43212334/32133233/23111122/33221332/33313222/21122121'
const eye = '34444443/43222234/32166123/41600614/31600613/23166132/23222232/12222221'
const floor = '3333/3444/4433/2332/3222/1101'
export const phase = (k: number) => [0, 1, 0, -1, 0, 1][k]
function squareLegs(g: Ctx, x: number, y: number, k: number, p: Palette) {
  for (const z of [-1, 1])
    for (const s of [-1, 1]) {
      cube(g, x + s * 8 + z * 2, y + z, 4, 10, 3, p, floor, z * s * phase(k) * 3, sides)
    }
}
function vine(g: Ctx, k: number) {
  const y = 39 - (k % 2)
  for (const s of [-1, 1]) {
    const x = 24 + s * 9
    cube(g, x, y, 6, 6, 4, moss, cloth, s * phase(k) * 3)
    cube(g, x, y - 6, 6, 7, 5, glade, plates, 4 * s)
    cube(g, x + 3 * s, y - 12, 6, 9, 3, moss, cloth, -2 * s)
    cube(g, x + 5 * s, y - 19, 5, 3, 4, scarlet, plates)
  }
  for (let j = 0; j < 4; j++)
    cube(g, 25 + phase(k) * (j - 1), y - j * 5, 7, 6, 4, glade, cloth, 0, sides)
  const x = 24 + phase(k) * 3 - (k === 5 ? 5 : 0)
  cube(
    g,
    x,
    y - 20,
    14,
    10,
    7,
    scarlet.concat(flame, bone),
    '54554544/44333433/31cccc13/21d00d12/23333332/0j0000j0/0f0000f0/10000001',
    0,
    sides,
    topFleck,
  )
  cube(g, x - 2, y - (k === 4 ? 13 : 17), 13, 4, 7, flame.concat(bone), '2cc2cc2/2333332/3322222')
  for (const s of [-1, 1]) cube(g, x + s * 5, y - 28, 5, 6, 4, flame, plates, s * 2)
}
function snail(g: Ctx, k: number) {
  const y = 39 - (k % 2)
  cube(g, 22, y, 25, 5, 8, ice, '4554544545/3443343443/2222222222', phase(k) * 2, sides)
  cube(
    g,
    29,
    y - 4,
    15,
    15,
    9,
    rift.concat(ice),
    '45555554/5ddccba5/5b999bb5/5b9c99b5/4b9cc9b4/4b9999b4/4bbaabb3/34433332',
    0,
    shards,
    topFleck,
  )
  for (const x of [23, 30, 36]) cube(g, x, y - 18, 4, 6 + (x === 30 ? 4 : 0), 3, ice, plates)
  cube(g, 13, y - (k === 4 ? 7 : 4), 9, 8, 6, sea, shards, k === 5 ? -3 : 0)
  for (const x of [10, 16]) {
    line(g, x, y - 9, x - 1, y - 16 + phase(k), ice[4], 2)
    cube(g, x - 1, y - 14 + phase(k), 4, 4, 2, ice, '5553/5002/6002/3332')
  }
}
function ray(g: Ctx, k: number) {
  const y = 30 - (k % 2) * 2 + (k === 4 ? -3 : k === 5 ? 4 : 0)
  for (let i = 0; i < 4; i++) cube(g, 29 + 4 * i, y - 4 - i * 2, 5 - i, 4, 3, rift, plates, phase(k))
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const v = y - 3 - i * 2 + phase(k) * i * 2
      cube(
        g,
        24 + s * (7 + 3 * i),
        v,
        4,
        5 + Math.floor(i / 2),
        6 - i,
        i === 4 ? sea : rift,
        shards,
        s,
        plates,
        topFleck,
      )
      rect(g, 23 + s * (8 + 3 * i), v - 3, 3, 1, ice[5])
    }
  }
  cube(
    g,
    22,
    y,
    16,
    9,
    9,
    rift.concat(sea),
    '43444434/343dd343/33cccc33/1cd11dc1/10000001/5ca55ac5/45555554/33433433',
    0,
    sides,
    topFleck,
  )
  cube(g, 21, y - 9, 5, 4, 4, sea, plates)
}
function relic(g: Ctx, k: number) {
  const y = 39 - (k % 2)
  boots(g, 25, y, k, shale)
  cube(
    g,
    25,
    y - 9,
    12,
    12,
    7,
    iron.concat(gold),
    '344bb443/432bb234/33321333/33bccb33/3aabbaaa/22333222/1bbbbbb1/12122121',
    0,
    crack,
  )
  for (const s of [-1, 1]) {
    cube(g, 25 + s * 10, y - 8, 5, 10, 4, shale, crack, phase(k) * 3 * s)
    cube(g, 25 + s * 9, y - 17, 8, 6, 5, bone, plates)
  }
  cube(
    g,
    24,
    y - 22,
    12,
    10,
    6,
    shale.concat(ice),
    '55555554/33433443/01111110/0cc00cc0/11111111/23211232/33322333/22333322',
    0,
    crack,
    topFleck,
  )
  cube(g, 24, y - 30, 14, 4, 7, bone, plates)
  const tip = k === 5 ? 3 : k === 4 ? 15 : 8,
    ty = k === 5 ? y - 6 : y - (k === 4 ? 27 : 20)
  line(g, 14, y - 8, tip, ty, shale[1], 5)
  line(g, 14, y - 8, tip, ty, iron[4], 3)
  line(g, 14, y - 9, tip, ty - 1, iron[6])
  cube(g, 13, y - 10, 7, 3, 4, gold, plates)
}
function seer(g: Ctx, k: number) {
  const y = 32 - phase(k) * 2 + (k === 5 ? 4 : k === 4 ? -1 : 0)
  for (let i = 0; i < 3; i++) {
    const x = 24 + (i - 1) * 9,
      d = Math.abs(i - 1)
    cube(g, x, y + 6 - d * 3, 3, 6 + 3 * d, 3, indigo, plates, (i - 1) * phase(k) * 3)
    cube(g, x, y - d * 3, 5, 5, 4, gold, plates)
  }
  cube(
    g,
    24,
    y - 5,
    15,
    15,
    8,
    dusk.concat(ice),
    '33333333/44333343/536dd635/36dc0c63/36dc0c63/536dd635/44333344/22333322',
    0,
    shards,
    topFleck,
  )
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.39
    cube(
      g,
      24 + Math.round(Math.sin(a) * 16),
      y - 11 - Math.round(Math.cos(a) * 12) + phase(k) * (i % 2),
      3,
      5,
      3,
      i === 4 ? ice : gold,
      plates,
      0,
      sides,
    )
  }
}
function stag(g: Ctx, k: number) {
  const y = 39 - (k % 2) * 2 + (k === 4 ? -1 : k === 5 ? 3 : 0)
  squareLegs(g, 27, y, k, glade)
  cube(
    g,
    28,
    y - 9,
    18,
    9,
    8,
    glade.concat(bone),
    '45434343/34c443c3/4433c333/3b4333b3/34433332/22332222/21112211',
    0,
    sides,
    topFleck,
  )
  cube(g, 19, y - 13, 7, 11, 5, glade, joint, 3)
  cube(
    g,
    16,
    y - 20,
    10,
    8,
    6,
    glade.concat(gold),
    '34333334/1bc11cb1/1dc11cd1/33233233/34444443/22333322',
    0,
    sides,
  )
  cube(g, 11, y - 18, 7, 5, 4, bone, '444434/321213/332333')
  for (const s of [-1, 1]) {
    const x = 16 + 4 * s
    line(g, x, y - 27, x + 5 * s, y - 32, gold[2], 3)
    line(g, x, y - 28, x + 5 * s, y - 33, ice[5], 2)
    for (let j = 0; j < 2; j++)
      cube(g, x + s * (j * 5 + 1), y - 30 - j * 2, 2, 6 - j, 2, ice, plates, -2 * s)
  }
  cube(g, 40, y - 16, 4, 6, 4, ice, plates, -2)
}
function shadeMage(g: Ctx, k: number) {
  const y = 36 - (k % 2) * 2
  for (const s of [-1, 1]) cube(g, 24 + s * 5, y + 3, 5, 10, 3, dusk, cloth, s * phase(k) * 3)
  cube(
    g,
    25,
    y - 3,
    12,
    15,
    7,
    dusk.concat(indigo),
    '34444343/33ccbc33/222bb222/122cc221/022bb220/022aa220/33299233/22999922',
    0,
    cloth,
  )
  for (const s of [-1, 1])
    cube(g, 25 + s * 9, y - 9 - s * phase(k) * 3, 6, 9, 4, dusk, plates, k === 5 ? -5 : s)
  cube(
    g,
    23,
    y - 18,
    13,
    12,
    8,
    dusk.concat(indigo),
    '344bb443/33111133/21000012/20c00c02/10d00d01/21000012/22100122/33b22b33',
    0,
    sides,
    topFleck,
  )
  line(g, 10, y + 1, 9, y - 24, dusk[5], 3)
  cube(g, 9, y - 21, 7, 8, 4, indigo, eye, 0, sides)
  cube(g, 9, y - 29, 3, 4, 2, gold, plates)
  if (k >= 4) for (const x of [4, 13, 16]) diamond(g, x, y - 25 - (x % 3) * 4, 2, indigo[6], 2)
}

function boots(g: Ctx, x: number, y: number, k: number, p: Palette) {
  for (const i of [-1, 1]) cube(g, x + i * 4, y, 5, 10, 4, p, plates, i * phase(k) * 3, sides)
}
function slab(g: Ctx, k: number) {
  const y = 39 - (k % 2)
  boots(g, 25, y, k, shale)
  const body = shale.concat(gold)
  cube(
    g,
    25,
    y - 7,
    15,
    16,
    8,
    body,
    '33444433/43323332/44313333/331b1122/2cc33b22/12332112/22323232/13222121',
    0,
    crack,
    topFleck,
  )
  for (const s of [-1, 1]) {
    const h = y - 9 + (k === 4 ? -7 : k === 5 ? 2 : s * phase(k) * 3)
    cube(g, 25 + s * 12, h, 7, 11, 5, shale, crack, k === 5 ? -3 : 0, sides, topFleck)
    cube(g, 25 + s * 12, h - 8, 8, 6, 6, rock, shards, 0, crack)
  }
  cube(
    g,
    22,
    y - 21,
    14,
    11,
    8,
    body,
    '43433443/34412233/32321a32/11000012/1cc00cc1/22112222/23332332/32122222',
    0,
    crack,
    topFleck,
  )
  cube(g, 27, y - 31, 5, 3, 4, gold, shards)
}
function mole(g: Ctx, k: number) {
  const y = 38 - (k % 2) * 2
  cube(g, 29, y - 2, 14, 12, 9, fur, cloth, 0, sides, topFleck)
  for (const s of [-1, 1]) {
    cube(g, 23 + s * 10, y, 8, 6, 4, fur, joint, s * phase(k) * 2)
    for (let j = 0; j < 3; j++) {
      const x = 17 + s * 9 + j * 3 + phase(k) * s * 2
      cube(g, x, y + 1 - (k === 4 ? 4 : 0), 2, 3, 2, bone, '6555/5554')
    }
  }
  cube(
    g,
    20,
    y - 6,
    14,
    11,
    9,
    fur.concat(bone),
    '44444344/33333333/32111123/36011063/32aabab3/3abcbbaa/2abbbba2/22999922',
    0,
    sides,
    topFleck,
  )
  cube(g, 18, y - 16, 16, 3, 7, bronze, plates)
  cube(g, 16, y - 17, 6, 5, 3, gold, '5554/5665/5665/3332')
  cube(g, 12, y - 7, 7, 5, 4, scarlet, '5554/4434/3222')
}
function wisp(g: Ctx, k: number) {
  const y = 27 - [0, 3, 5, 2, 6, 1][k]
  for (let j = 0; j < 4; j++) cube(g, 23 + j * 4, y + 6 - j * j, 5 - j, 4, 3, sea, joint, phase(k) * 2)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      cube(g, 24 + s * (8 + i * 3), y - 4 - i * (3 + phase(k)), 4, 7 - i, 2, ice, plates, -s * 2)
  }
  cube(
    g,
    23,
    y,
    12,
    12,
    7,
    sea.concat(ice),
    '45545443/4cdcddc3/3c6666c3/32022023/3b0cc0b3/3bccccb3/33baaa32/23333322',
    0,
    shards,
    topFleck,
  )
  cube(g, 22, y - 12, 6, 4, 3, ice, plates)
  diamond(g, 21, y - 19, 2, ice[6], 2)
}
function caller(g: Ctx, k: number) {
  const y = 39 - (k % 2)
  boots(g, 24, y, k, dusk)
  cube(
    g,
    25,
    y - 5,
    13,
    17,
    6,
    dusk.concat(bone),
    '34444443/33344333/334bc333/332ab233/244aa332/11244111/23333332/2aabbba2',
    0,
    cloth,
  )
  cube(g, 31, y - 9, 5, 10, 4, indigo, cloth, phase(k) * 2)
  cube(
    g,
    23,
    y - 21,
    13,
    12,
    6,
    dusk.concat(bone),
    '44434334/43333333/332bb232/23bccb32/2bbccbb2/2c0cc0c2/2bbaabb2/22999922',
    0,
    sides,
    topFleck,
  )
  cube(g, 28, y - 32, 6, 3, 3, bone, plates)
  for (const x of [14, 32]) cube(g, x, y - 23, 3, 9, 2, bone, '65/55/34/33/22', x > 20 ? 1 : -1)
  const ex = k === 5 ? 3 : k === 4 ? 9 : 6,
    ey = y - (k === 5 ? 20 : k === 4 ? 24 : 14)
  line(g, 22, y - 21, ex, ey, bone[0], 5)
  line(g, 22, y - 21, ex, ey, bone[5], 3)
  for (let j = 1; j < 5; j++)
    rect(g, 22 - ((22 - ex) * j) / 6, y - 22 + ((ey - y + 21) * j) / 6, 1, 2, bone[1])
  cube(g, ex + 1, ey + 3, 4, 6, 3, bone, plates)
  cube(g, 14, y - 15, 4, 4, 3, indigo, plates)
}
function mite(g: Ctx, k: number) {
  const y = 38 - (k % 2)
  for (let i = 0; i < 3; i++)
    for (const s of [-1, 1]) {
      const x = 24 + s * (10 + i * 3)
      const v = y - 7 - i * 2
      const d = phase(k) * (i % 2 ? 2 : -2)
      line(g, 24, v, x + d, v - 2, iron[0], 3)
      line(g, x + d, v - 2, x + 2 * s, y - i, bronze[2], 3)
      line(g, x + d, v - 3, x + 2 * s, y - i - 2, bronze[5])
    }
  cube(g, 28, y - 4, 16, 11, 9, bronze, plates, 0, '4444/3123/2344/2344/1122', topFleck)
  for (let j = 0; j < 3; j++) cube(g, 26 + j * 5, y - 13, 3, 4, 5, iron, plates)
  cube(g, 15, y - 4, 10, 8, 6, iron.concat(scarlet), '555345/322223/1c00c1/1d00d1/232232/122221')
  for (const s of [-1, 1]) {
    const x = 13 + 5 * s
    cube(g, x, y, 3, 6, 2, bronze, plates, k === 4 ? 2 * s : -2 * s)
    line(g, x, y - 11, x - 3 + s * 3, y - 19 + phase(k) * s, bronze[3])
    rect(g, x - 4 + s * 3, y - 20 + phase(k) * s, 3, 3, scarlet[4])
  }
}
function bull(g: Ctx, k: number) {
  const y = 37 - (k % 2)
  squareLegs(g, 26, y, k, shale)
  cube(
    g,
    28,
    y - 8,
    21,
    15,
    10,
    shale.concat(flame),
    '34344334/44232334/333a2332/322a223a/23aabbb3/12a21222/12221121/11212111',
    0,
    shards,
    topFleck,
  )
  for (let j = 0; j < 3; j++) cube(g, 22 + j * 6, y - 21, 4, 6 - j, 4, flame, '5434/3322/2132')
  const h = y - (k === 4 ? 16 : k === 5 ? 8 : 11)
  cube(
    g,
    16,
    h,
    15,
    14,
    8,
    shale.concat(flame),
    '33433343/44433343/32233223/21111112/2cc11cc2/22233222/11222211/12222221',
    0,
    crack,
    topFleck,
  )
  cube(g, 11, h + 2, 10, 5, 4, fur, '344344/201102/322223')
  for (const s of [-1, 1]) {
    cube(g, 15 + s * 9, h - 10, 7, 4, 3, bone, plates)
    cube(g, 15 + s * 11, h - 12, 3, 7, 2, flame, '65/55/54/33/22', -2 * s)
  }
  line(g, 40, y - 16, 44, y - 24 + phase(k) * 3, shale[0], 2)
  rect(g, 42, y - 27 + phase(k) * 3, 4, 5, flame[4])
}
function furnace(g: Ctx, k: number) {
  const y = 39 - (k % 2)
  boots(g, 24, y, k, iron)
  cube(
    g,
    25,
    y - 8,
    14,
    14,
    7,
    shale.concat(flame),
    '45544443/33444333/21111112/31abbb13/21bccc12/21cddc12/21111112/34433343',
    0,
    plates,
  )
  for (const i of [-1, 1]) {
    const x = 25 + i * 10
    cube(g, x, y - 7, 6, 13, 4, shale, plates, k === 5 ? -4 : i * phase(k) * 3, sides)
    cube(g, x, y - 16, 8, 6, 6, bronze, plates)
  }
  cube(
    g,
    23,
    y - 21,
    12,
    10,
    6,
    shale.concat(flame),
    '33333233/44444444/31111113/1cbccbc1/23222232/33111133/21233212/11222211',
    0,
    plates,
  )
  for (const x of [18, 26]) cube(g, x, y - 30, 4, 4, 3, flame, plates)
  cube(
    g,
    k === 4 ? 16 : 11,
    y - 6,
    7,
    14,
    4,
    bronze.concat(shale),
    '555444/4aa9a4/4a88a4/4a88a4/4a88a4/4a99a4/433334/332223',
    0,
    sides,
  )
}
function firebat(g: Ctx, k: number) {
  const y = 29 - phase(k) * 3 + (k === 4 ? -2 : k === 5 ? 4 : 0)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = 24 + s * (6 + i * 3)
      const h = y - 4 - Math.round(((5 + phase(k) * 7) * i) / 4) + Math.abs(i - 3) * 2
      cube(g, x, h, 4, 10 - (i % 2) * 3, 3, flame, '1111/3433/4443/2222/3111', 0, sides)
      rect(g, x - 1, h - 11, 3, 2, flame[5])
    }
  }
  cube(g, 24, y + 1, 7, 10, 5, shale, cloth)
  cube(
    g,
    22,
    y - 6,
    10,
    8,
    5,
    shale.concat(flame),
    '34433443/33333333/21111112/1cc11cc1/20166102/12222221',
  )
  for (const x of [17, 26]) cube(g, x, y - 12, 3, 6, 2, shale, plates, x === 17 ? 1 : -1)
}
export function fieldBeast(g: Ctx, key: string, k: number) {
  switch (key) {
    case 'slab':
      slab(g, k)
      break
    case 'mole':
      mole(g, k)
      break
    case 'wisp':
      wisp(g, k)
      break
    case 'caller':
      caller(g, k)
      break
    case 'mite':
      mite(g, k)
      break
    case 'bull':
      bull(g, k)
      break
    case 'coal':
      furnace(g, k)
      break
    case 'bat':
      firebat(g, k)
      break
    case 'vine':
      vine(g, k)
      break
    case 'frostling':
      snail(g, k)
      break
    case 'ray':
      ray(g, k)
      break
    case 'relic':
      relic(g, k)
      break
    case 'seer':
      seer(g, k)
      break
    case 'swift':
      stag(g, k)
      break
    case 'shade':
      shadeMage(g, k)
      break
    default:
      throw Error('没有单位绘制源 ' + key)
  }
}
