import type {Branch,Kind,Mechanism,Role,TowerDef,Upgrade} from './types'
function skill(name:string,effect:Upgrade,value:number,cost:number,desc:string,icon:string):Branch{
 return {key:effect,name,effect,value,cost,desc,icon}
}
function tower(style:Mechanism,name:string,icon:string,roles:Role[],unlock:number,kind:Kind,cost:number[],power:number,range:number,delay:number,splash:number,desc:string,a:Branch,b:Branch):TowerDef{
 return {key:style,style,name,icon,roles,unlock,kind,cost,power,range,delay,splash,desc,skills:[{...a,key:style+'-a'},{...b,key:style+'-b'}]}
}
export const towers=[
 tower('bow','白骨弓楼','bow',['对空','单体'],0,'physical',[65,70,110,160],10,83,14,0,'轻箭速射，优先清理漏网之敌。',
 skill('鹰眼','crit',.14,65,'每级 +14% 双倍伤害概率','target'),skill('火羽','ignite',.23,70,'每级附加 23% 灼烧，持续 2 秒','flame')),
 tower('bolt','重弩堡垒','bolt',['对空','群攻','联动'],0,'physical',[115,105,160,230],53,119,53,0,'直线穿行，贯穿前方 3 个单位。',
 skill('钨钢','armor',.16,90,'每级忽略 16 点护甲百分比','iceandfire:dragonsteel'),skill('排弩','multi',1,86,'每级增加 1 个贯穿目标','bolt')),
 tower('forge','铁卫工坊','gear',['阻挡','联动','单体'],0,'physical',[95,88,137,197],16,73,26,0,'生产一名铁卫，拦下两名地面敌人。',
 skill('再铸','vigor',.4,72,'每级守卫生命 +40%','heart'),skill('锯轮','splash',11,83,'每级打击半径 +11','gear')),
 tower('rune','符文祭坛','rune',['群攻'],0,'magic',[100,90,146,222],26,80,35,25,'在敌人脚下引爆地面符阵。',
 skill('地脉','splash',6,85,'每级爆破半径 +6','rune'),skill('裂解','expose',.12,79,'命中后每级易伤 +12%，持续 3 秒','crack')),
 tower('lava','熔火高塔','flame',['群攻'],1,'magic',[145,138,189,252],34,86,50,27,'抛射火团，灼烧地面敌群 2 秒。',
 skill('熔池','ignite',.3,99,'每级额外灼烧 30% 伤害','craftiverse:cinder_echo'),skill('焚心','execute',.1,106,'每级处决线 +10%，首领除外','fang')),
 tower('void','虚空棱塔','prism',['对空','控制','单体'],3,'magic',[123,117,162,235],26,92,31,0,'追踪棱锥每三击浮空目标 1 秒。',
 skill('失重','root',.2,92,'每级每次命中定身 +0.2 秒','prism'),skill('回流','push',7,95,'每级每击击退 7 距离','wind')),
 tower('beam','晶核神殿','ore',['对空','单体'],4,'magic',[160,145,207,280],6,88,7,0,'持续锁定，逐击增伤至 2.4 倍。',
 skill('超载','ramp',.6,107,'每级锁定倍率上限 +0.6','ore'),skill('聚焦','range',10,90,'每级射程 +10','target')),
 tower('red','红晶机械塔','red',['对空','联动','单体'],0,'physical',[120,116,166,231],9,84,10,0,'连射升温增速，联机后弹向邻敌。',
 skill('感应','chain',1,103,'每级增加 1 个弹射目标','vanilla:redstone'),skill('飞轮','speed',.17,110,'每级射速 +17%','craftiverse:rotor')),
 tower('brew','药剂小屋','potion',['群攻','控制'],5,'magic',[89,89,121,186],11,83,38,29,'瘴雾附毒、减速并削弱敌方攻击。',
 skill('蛇毒','poison',.55,68,'每级额外毒伤 55%，持续 4 秒','potion'),skill('腐蚀','expose',.1,78,'每级易伤 +10%，持续 3 秒','crack')),
 tower('frost','霜雪营地','ice',['对空','控制','群攻'],0,'magic',[85,81,128,181],10,80,25,16,'附加寒冷，累计三次冻结 1 秒。',
 skill('永冬','chill',.12,70,'每级减速 +12 个百分点','calamity:tide_charm'),skill('冰裂','shatter',.8,75,'每级对受控敌人增伤 80%','crack')),
 tower('web','蛛网巢穴','web',['阻挡','控制'],6,'physical',[108,95,152,194],7,79,22,0,'孵化两只蛛卫，近战结网束缚。',
 skill('孵化','guard',1,91,'每级增加 1 个蛛卫','web'),skill('毒牙','poison',.6,82,'每级附加 60% 毒伤，持续 4 秒','fang')),
 tower('fungus','爆裂菌塔','cap',['群攻'],7,'magic',[113,112,172,210],27,60,40,0,'周期释放孢子，席卷范围内地面敌人。',
 skill('孢子风','range',7,95,'每级扩散范围 +7','cap'),skill('回春','drain',6,80,'每级每命中回复附近友军 6 生命','heart')),
 tower('barracks','金鬃兵营','shield',['阻挡','单体'],8,'physical',[106,92,144,212],9,77,25,0,'部署三名金鬃卫，各自拦截目标。',
 skill('长戟','power',.28,85,'每级金鬃卫伤害 +28%','bolt'),skill('战旗','vigor',.36,83,'每级金鬃卫生命 +36%','flag')),
 tower('echo','回声尖塔','echo',['群攻','控制','对空'],9,'magic',[133,123,169,238],20,71,43,0,'周期震荡，短暂击晕并揭露隐匿。',
 skill('共鸣','resonance',.08,92,'每级每个额外目标增伤 8%，计 5 个','echo'),skill('震退','push',8,110,'每级击退距离 +8','wind')),
 tower('beacon','辉光信标','sun',['联动','对空'],11,'magic',[134,119,179,248],16,89,35,0,'提供伤害光环及能源，光弹标记弱点。',
 skill('晨辉','aura',.07,98,'每级光环伤害 +7%，同类取最高','sun'),skill('赏金','bounty',2,77,'每级标记击杀奖励 +2 晶石','gem')),
 tower('star','星界水晶塔','craftiverse:star_core',['群攻','对空'],14,'magic',[201,166,232,312],69,100,59,19,'星落重击，每四击无视敌人抗性。',
 skill('星潮','charge',.35,137,'每级第四击增伤 35%','star'),skill('陨尘','splash',5,114,'每级星落半径 +5','ore'))
]
export const initialLoadout=['bow','forge','rune','frost','red']
export const isGuard=(def:TowerDef)=>def.roles.includes('阻挡')
export function towerStats(def:TowerDef,level:number,ranks:number[]){
 const bonus=(type:Upgrade)=>def.skills.reduce((a,b,i)=>a+(b.effect===type?b.value*ranks[i]:0),0)
 const power=Math.round(def.power*[1,1.77,2.82,4.3][level-1]*(1+bonus('power')))
 const delay=Math.max(3,Math.round(def.delay*(1-.052*(level-1))/(1+bonus('speed'))))
 const range=def.range+4*(level-1)+bonus('range')
 const count=(def.style==='forge'?1:def.style==='web'?2:def.style==='barracks'?3:0)+bonus('guard')
 const guardHp=Math.round((def.style==='forge'?180:def.style==='web'?54:78)*(1+.55*(level-1))*(1+bonus('vigor')))
 const splash=def.splash+bonus('splash')
 return {power,range,delay,splash,count,guardHp,bonus}
}
export function skillPrice(b:Branch,rank:number){return Math.round(b.cost*(1+rank*.38))}
