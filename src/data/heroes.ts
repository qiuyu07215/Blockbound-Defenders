import type {HeroDef,Spell,SpellType,Technology,Equipment} from './types'
function spell(effect:SpellType,name:string,icon:string,cd:number,radius:number,power:number,desc:string,self=false):Spell{
 return {key:effect,effect,name,icon,cd,radius,power,desc,target:self?'self':'point'}
}
export const heroes:HeroDef[]=[
 {key:'knight',look:'knight',name:'岚砧',title:'重装守卫',hp:420,armor:.38,power:22,delay:27,range:28,speed:64,kind:'physical',desc:'贴身挡住两敌，守住交叉路口。',skills:[
 spell('bash','盾震','shield',10,45,56,'震晕身边地面敌人 2 秒',true),
 spell('oath','誓约','heart',15,78,145,'治疗范围内的英雄与守卫'),
 spell('whirl','旋风斩','craftiverse:storm_blade',13,50,111,'回旋攻击并击退身边敌人',true),
 spell('citadel','不落之城','flag',38,105,176,'震荡敌群，友军获得 8 秒护盾')]},
 {key:'scout',look:'scout',name:'松羽',title:'林地游侠',hp:225,armor:.12,power:18,delay:15,range:103,speed:96,kind:'physical',desc:'移动快，远射飞行目标，布设陷阱。',skills:[
 spell('volley','散射','bow',8,48,68,'向目标区域射出箭雨'),
 spell('trap','绊索','web',13,46,28,'束缚地面 6 秒，每秒伤害一次'),
 spell('mark','鹰瞳','craftiverse:sky_lens',16,65,38,'揭露并使目标易伤 40%，持续 8 秒'),
 spell('falcon','猎隼突袭','feather',40,94,230,'无视防御，残血敌人承受双倍伤害')]},
 {key:'mage',look:'mage',name:'琉灯',title:'元素术士',hp:190,armor:.08,power:35,delay:32,range:90,speed:73,kind:'magic',desc:'远程法术冻结敌人，快速转移阵地。',skills:[
 spell('ice','霜降','ice',12,51,36,'范围冻结 3 秒'),
 spell('flash','闪烁','prism',9,42,63,'瞬移至目标并引爆周边'),
 spell('spark','火雨','flame',13,48,50,'持续 4 秒，每秒灼烧一次'),
 spell('storm','雷暴','spark',42,90,64,'连续 5 秒的范围雷暴和减速')]},
 {key:'smith',look:'smith',name:'铆钉',title:'机械工程师',hp:285,armor:.22,power:21,delay:20,range:84,speed:76,kind:'physical',desc:'部署炮台，加速塔群，协助机械网络。',skills:[
 spell('bomb','震爆弹','bomb',10,42,86,'造成区域伤害并击退'),
 spell('repair','焊接','vanilla:crafting_table',13,76,110,'修复友军并重启瘫痪的塔'),
 spell('surge','过载','craftiverse:circuit',18,72,40,'使区域内塔加速 40%，持续 7 秒'),
 spell('array','哨戒阵列','ae2:crafting_unit',37,89,48,'召唤自动炮台，持续 12 秒')]}
]
export const tech:Technology[]=[
 {key:'stock',name:'前线储备',desc:'初始晶石 +12',effect:'stock',icon:'gem'},
 {key:'edge',name:'精工淬炼',desc:'物理塔伤害 +5%',effect:'edge',icon:'vanilla:iron_sword'},
 {key:'ward',name:'魔晶切面',desc:'魔法塔伤害 +5%',effect:'ward',icon:'vanilla:quartz'},
 {key:'gate',name:'加固棱门',desc:'门心上限 +2',effect:'gate',icon:'vanilla:stone_bricks',requires:'stock'},
 {key:'march',name:'急行军',desc:'英雄移速 +10%',effect:'march',icon:'feather',requires:'edge'},
 {key:'study',name:'秘法研修',desc:'技能冷却 -5%',effect:'study',icon:'rune',requires:'ward'},
 {key:'salvage',name:'精细回收',desc:'拆塔返还 +6%',effect:'salvage',icon:'vanilla:iron_pickaxe',requires:'gate'},
 {key:'armor',name:'铁甲铆接',desc:'守卫生命 +10%',effect:'armor',icon:'vanilla:iron_ingot',requires:'march'},
 {key:'clock',name:'同步齿轮',desc:'供能射速 +4%',effect:'clock',icon:'create:precision_mechanism',requires:'study'}
]
export const gear:Equipment[]=[
 {key:'swift',effect:'swift',name:'迅捷铭牌',icon:'craftiverse:gale_plume',desc:'全塔攻速 +7%',unlock:0},
 {key:'pierce',effect:'pierce',name:'裂甲尖晶',icon:'iceandfire:dragonsteel',desc:'忽略物理护甲 12 个百分点',unlock:1},
 {key:'gold',effect:'gold',name:'丰收符',icon:'calamity:desert_pendant',desc:'击杀奖励 +1 晶石',unlock:2},
 {key:'ember',effect:'ember',name:'余烬宝石',icon:'calamity:lava_heart',desc:'塔命中附加 12% 灼烧',unlock:3},
 {key:'cold',effect:'cold',name:'霜纹印记',icon:'calamity:ocean_prism',desc:'定身与眩晕时间 +20%',unlock:4},
 {key:'heart',effect:'heart',name:'山脉之心',icon:'iceandfire:dragon_scales',desc:'英雄生命 +35%，复活提前 4 秒',unlock:5}
]
export const heroSkillCost=(rank:number)=>rank+1
export const techCost=(rank:number)=>rank+1
