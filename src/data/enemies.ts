import type {EnemyDef,Trait,Level} from './types'
function foe(key:string,name:string,trait:Trait,desc:string,hp:number,speed:number,armor:number,resist:number,cc:number,hit:number,loot:number,loss=1,air=false,boss=false):EnemyDef{
 return {key,look:key,name,trait,desc,hp,speed,armor,resist,cc,hit,loot,loss,air,boss}
}
export const enemies=[
 foe('mush','芽块兽','sprout','缓慢行进，未受伤时每秒再生。',58,20,.04,0,0,7,7),
 foe('runner','赤巾斥候','dash','周期疾跑两秒，低防御。',68,28,0,.08,.05,10,8),
 foe('tusk','铁脊野猪','plate','背甲坚固，近战冲撞守卫。',182,15,.55,.04,.28,24,15,2),
 foe('wing','松针隼','flight','沿路径飞行，无视地面拦截。',78,32,.05,.1,.1,0,9,1,true),
 foe('herb','菇铃医师','medic','每四秒治疗周围其他敌人。',132,18,0,.3,.12,9,14),
 foe('wolf','岩爪狼','sprint','生命低于一半时加速。',99,29,.16,.07,.25,16,10),
 foe('drum','鼓角兽','aura','鸣鼓让附近队友移速提高。',222,17,.2,.22,.3,15,17,2),
 foe('shell','萤晶龟','shell','甲壳抵御法术，受控时减伤。',198,15,.08,.67,.18,17,16,2),
 foe('slab','裂岩怪','split','倒下时分裂为两只小型芽块。',174,19,.34,.12,.2,13,12),
 foe('mole','潜地鼹','hide','间歇潜行，靠近守卫时现形。',136,24,.21,.18,.22,20,13),
 foe('wisp','隙光灵','blink','每七秒向前闪现一段距离。',126,23,.02,.45,.32,14,14),
 foe('caller','骨笛使','call','行进途中最多召唤两次斥候。',207,16,.13,.4,.34,19,19,2),
 foe('mite','噬铜螨','sabotage','短暂干扰附近建筑和能源机关。',133,26,.37,.19,.21,17,13),
 foe('bull','焦角战兽','rage','每失去部分生命，近战伤害提高。',287,17,.44,.28,.4,27,19,2),
 foe('coal','炉心卫','shield','开场自带可消耗的熔岩屏障。',201,19,.35,.36,.38,24,19,2),
 foe('bat','焰翼蝠','nova','飞行，击破时爆燃灼伤附近友军。',117,34,.08,.33,.27,0,12,1,true),
 foe('vine','寄火藤','leech','近身攻击吸取被阻挡单位的生命。',168,22,.07,.47,.25,24,15),
 foe('frostling','凝霜螺','chill','散射冷气，降低附近塔的射速。',172,20,.32,.22,.23,16,17),
 foe('ray','折光鳐','phase','飞行，每六秒有一秒进入虚相。',134,29,.21,.28,.22,0,15,1,true),
 foe('relic','遗铠','revive','被击破后以四成生命重组一次。',234,17,.49,.17,.45,30,21,2),
 foe('seer','净界眼','dispel','清除附近敌人的负面状态。',165,22,.13,.48,.2,13,17),
 foe('swift','追星鹿','haste','奔跑时不断加速，受阻后重新起步。',144,25,.1,.25,.32,18,15),
 foe('shade','缚影师','curse','周期削弱最近防御塔的攻击。',203,19,.19,.43,.4,22,18),
 foe('giant','浮岛巨灵','siege','抗控很高，长臂震击守卫。',384,14,.43,.39,.7,43,26,3),
 foe('warden','荆棘山主','chief','三阶段。预警后踩踏友军，召唤岩爪狼。',3070,11,.28,.21,.7,41,130,20,false,true),
 foe('oracle','深殿守望者','deep','三阶段。回声波封锁附近塔并唤起隙光灵。',4830,12,.22,.43,.75,43,175,20,false,true),
 foe('foundry','熔炉巨像','ash','三阶段。熔爆震击，获得熔壳并释放焰翼蝠。',7320,11,.48,.22,.78,60,220,20,false,true),
 foe('regent','裂隙王座','rift','三阶段。扭曲空间，召唤折光鳐并向前跃迁。',10240,12,.39,.39,.82,65,320,20,false,true)
]
export function enemyBounty(def:EnemyDef,level:Level){
 return Math.round(def.loot*(level.lootPercent??100)/100)
}
// Scale early enemies before late-game traits take over. Keep the first tutorial gentle.
export function enemyHealth(def:EnemyDef,index:number,hard:boolean,child=false){
 const pressure=Math.max(0,Math.min(index*.05,.16,(13-index)*.027))
 const difficulty=hard?1.29+Math.max(0,13-index)*.025:1
 return Math.round(def.hp*(1+index*.039+pressure)*difficulty*(child?.68:1))
}
