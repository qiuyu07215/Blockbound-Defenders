import { lib } from '../data/library'
import { kindNames, type SiteKind } from '../data/types'
import { towerStats, isGuard } from '../data/towers'
import { siteInfo } from '../core/state'
import { icon } from '../assets/icons'
import { unit } from '../assets/units'
import { tower } from '../assets/towers'
import { label, cream, gray, white, mint, sky, panel } from './ui'
import { title, section, words } from './shared'
import type { Controls } from './controls'

const chapters = [
  [
    'vanilla:oak_log',
    '战前准备',
    '战役地图中选择已开放的关卡。先看敌情，再挑五种塔。点编队槽位后选塔替换，方向键按钮调整顺序。点已入队的塔可以移出。三套编队分别保存在当前存档中。',
    '每次战斗可带一名英雄和一件附魔。四项技能都可直接使用，训练点可以随时返还。通关星辉还能研究科技，普通与困难各记一次最高星级。',
  ],
  [
    'vanilla:crafting_table',
    '建塔与出兵',
    '点空地基后，指向塔名可预览射程和特性。点图标、点列表或按 1 至 5 建塔。开战前出售全额返还。四级塔可学两项专精。点靶标可选最前、强敌、最近或残血。对空塔还可选飞行优先。',
    '点右上方旗帜或按回车键开始出兵。之后波次会自动到来。提前召唤能多领晶石，但敌群可能堆积。开战后出售基础返还 68%。',
  ],
  [
    'vanilla:cobblestone',
    '英雄和集结',
    '右键道路调动英雄，也可以点头像或按 H 键再指定目的地。按 1 至 4 键施放技能。指向型需要再点一次地面。右键或 Esc 可取消瞄准。',
    '守卫能拦截地面敌人。点塔再点战旗调整集结点。英雄范围技能命中超过四人时分摊部分伤害，控制效果不减。英雄与守卫脱战回血，阵亡后复活。',
  ],
  [
    'vanilla:iron_ore',
    '能源联动',
    '红晶塔、重弩、工坊和信标在 107 距离内自动连线。红晶塔或信标可给整片网络供能，混合不同机型还能提高增益。激活的基座能给周围 135 范围供电并将连接距离延长到 154。',
    '联机、供能、混合协同分别加速 8%、16%、24%。青灯协同另加 10% 伤害。干扰会切断连线，工程师可用焊接解除。',
  ],
  [
    'vanilla:furnace',
    '守门与星级',
    '麦田与岩洞中的敌人会治疗、分裂、隐身或飞行。用魔法对付重甲，用物理打击高法抗。红圈代表首领招式的范围，出现倒数后尽快转移英雄。',
    '门心降到 0 就会失守。满生命通关获得三星，至少保留 55% 得两星，其余胜利得一星。未满星可以重打，奖励只补差额。',
  ],
  [
    'vanilla:blast_furnace',
    '时间与存档',
    '按 F 键切换正常与双倍速度，按空格键或 P 键暂停。右下角战术暂停可以在时间停止时建造、升级和安排技能。切到其他标签页将自动暂停。',
    '暂停后点保存并离开，在主菜单可继续。每个槽位保留一场未完战斗和最近一次结算回放。更换电脑前先在设置中导出存档。',
  ],
  [
    'blockbound:field_guide',
    '战报和回放',
    '战报中的有效伤害包含敌方护盾。每晶伤害是有效伤害除以扣除回收款后的晶石支出。拦截两名敌人一秒记两秒，控制覆盖按全部敌人在场时间统计。',
    '点击收支表中的某一波，直接回看该波。敌军路线会标出入口和棱门，点击出现突破的敌人可回看突破前七秒。点进度条或用左右键跳转，Home 回到开头，End 查看结算。',
  ],
]
export class Guide {
  page = 0
  group = 0
  index = 0
  lv = 1
  intel(key: string) {
    this.group = 0
    this.index = Math.max(
      0,
      lib.enemies.all.findIndex((e) => e.key === key),
    )
  }
  help(ui: Controls, back: () => void) {
    const g = ui.g
    title(ui, '守卫手册', back, this.page + 1 + ' / ' + chapters.length)
    chapters.forEach(([img, text], i) =>
      ui.button(
        'topic-' + i,
        28,
        62 + i * 38,
        143,
        36,
        text,
        () => {
          this.page = i
        },
        false,
        undefined,
        img,
        this.page === i,
      ),
    )
    const [img, name, a, b] = chapters[this.page]
    section(g, 179, 62, 432, 264)
    icon(g, 224, 104, img, 4)
    label(g, 277, 94, name, cream, 'left', 24)
    label(g, 279, 122, '棱门守备队   /   训练笔记 ' + (this.page + 1), sky)
    words(g, a, 196, 154, 396, white, 18)
    words(g, b, 196, 233, 396, gray, 18)
  }
  codex(ui: Controls, back: () => void) {
    const { g } = ui
    const tabs = ['敌军', '防御塔', '英雄', '机关']
    const data = [
      lib.enemies.all,
      lib.towers.all,
      lib.heroes.all,
      Object.entries(siteInfo).map(([key, d]) => ({ ...d, key })),
    ][this.group]
    title(ui, '棱门图鉴', back, tabs[this.group] + '   ' + (this.index + 1) + ' / ' + data.length)
    tabs.forEach((name, i) =>
      ui.button(
        'tab-' + i,
        26 + i * 65,
        60,
        62,
        26,
        name,
        () => {
          this.index = 0
          this.group = i
          this.lv = 1
        },
        false,
        undefined,
        undefined,
        i === this.group,
      ),
    )
    const per = 14,
      start = Math.floor(this.index / per) * per
    data.slice(start, start + per).forEach((d, i) => {
      const x = 26 + (i % 2) * 130,
        y = 92 + Math.floor(i / 2) * 30
      ui.button(
        'entry-' + d.key,
        x,
        y,
        127,
        28,
        d.name,
        () => {
          this.index = start + i
          this.lv = 1
        },
        false,
        undefined,
        'icon' in d ? d.icon : undefined,
        start + i === this.index,
      )
    })
    ui.button(
      'previous',
      27,
      305,
      127,
      26,
      '上一页',
      () => {
        this.index = start - per
      },
      start === 0,
      undefined,
      'back',
    )
    ui.button(
      'more',
      157,
      305,
      125,
      26,
      '下一页',
      () => {
        this.index = start + per
      },
      start + per >= data.length,
      undefined,
      'next',
    )
    section(g, 292, 60, 321, 272)
    const d = data[this.index]
    const y = ui.time,
      pose = Math.floor(y / 185) % 4
    panel(g, 301, 68, 114, 111, 'dark')
    label(g, 428, 92, d.name, cream, 'left', 24)
    if (this.group === 0) {
      const e = lib.enemies.get(d.key)
      unit(g, 358, 158, e.look, pose, e.boss || e.look === 'giant' ? 1 : 2)
      label(
        g,
        428,
        121,
        (e.boss ? '首领  ·  ' : '') +
          (e.air ? '飞行' : '地面') +
          (e.boss ? '    抵门即败' : '    突破 -' + e.loss),
        sky,
      )
      label(g, 428, 142, '基础生命 ' + e.hp + '    攻击 ' + e.hit)
      label(g, 428, 163, '速度 ' + e.speed + '   基础奖励 +' + e.loot, mint)
      label(
        g,
        306,
        202,
        '护甲 ' +
          Math.round(e.armor * 100) +
          '%    法抗 ' +
          Math.round(e.resist * 100) +
          '%    控抗 ' +
          Math.round(e.cc * 100) +
          '%',
        gray,
      )
      words(g, e.desc, 306, 230, 285, white, 19)
      const l = lib.levels.all.find((a) => a.waves.some((w) => w.groups.some((k) => k.enemy === d.key)))
      if (l) label(g, 306, 296, '首度出没   第 ' + (l.index + 1) + ' 关 · ' + l.name, cream)
    } else if (this.group === 1) {
      const t = lib.towers.get(d.key),
        s = towerStats(t, this.lv, [0, 0])
      tower(g, 358, 152, t.style, this.lv, pose === 3 ? 1 : 0)
      label(g, 428, 121, t.roles.join(' / '), sky)
      label(g, 428, 142, kindNames[t.kind] + ' ' + s.power + '    范围 ' + s.range)
      label(
        g,
        428,
        163,
        isGuard(t)
          ? '守卫 ' + s.count + ' 名    生命 ' + s.guardHp
          : '攻击间隔 ' + (s.delay / 25).toFixed(2) + ' 秒',
        mint,
      )
      for (let i = 0; i < 4; i++)
        ui.button(
          'level-preview-' + i,
          302 + 75 * i,
          185,
          73,
          25,
          i + 1 + '级 ' + t.cost[i],
          () => (this.lv = i + 1),
          false,
          undefined,
          undefined,
          this.lv === i + 1,
        )
      words(g, t.desc, 305, 224, 296)
      t.skills.forEach((b, i) => {
        icon(g, 315, 258 + 35 * i, b.icon)
        label(g, 331, 253 + 35 * i, b.name + '   ·   三阶专属', cream)
        label(g, 331, 269 + 35 * i, b.desc, gray)
      })
    } else if (this.group === 2) {
      const h = lib.heroes.get(d.key)
      unit(g, 358, 158, h.look, pose, 2)
      label(g, 428, 121, h.title, sky)
      label(g, 428, 142, '生命 ' + h.hp + '   移速 ' + h.speed)
      label(g, 428, 163, kindNames[h.kind] + ' ' + h.power + '   范围 ' + h.range, mint)
      words(g, h.desc, 304, 192, 296)
      h.skills.forEach((s, i) => {
        const y = 221 + i * 26
        icon(g, 315, y, s.icon)
        label(g, 331, y, s.name, cream)
        label(g, 525, y, '冷却 ' + s.cd + ' 秒', gray)
        ui.register('read-' + s.key, 303, y - 11, 300, 22, () => ui.notify(s.desc), false, [
          s.name,
          s.desc,
        ])
      })
    } else {
      const s = siteInfo[d.key as SiteKind]
      icon(g, 358, 123, s.icon, 4)
      label(g, 428, 124, '启用 ' + s.price + ' 晶石', mint)
      label(g, 428, 151, ['bridge', 'bell'].includes(d.key) ? '冷却后可再次启用' : '一次性设施', sky)
      words(g, s.desc, 308, 203, 285, white, 19)
      words(
        g,
        '出现地点   ' +
          lib.levels.all
            .filter((l) => l.sites.some((v) => v.kind === d.key))
            .map((l) => l.name)
            .join('、'),
        308,
        245,
        286,
        gray,
        18,
      )
    }
  }
}
