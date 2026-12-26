import {Battle} from '../src/core/battle'
import {restore} from '../src/core/save'
import {setup,type Command,type Config} from '../src/core/state'
import {lib} from '../src/data/library'
import {distance,xy} from '../src/core/math'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

export function strategy(config:Config){
 const b=new Battle(config,false)
 const deck=config.loadout
 const plan:Command[]=[]
 const coverage=b.level.pads.map((pad,i)=>{
  const p=xy(...pad)
  const lengths=b.routes.map(path=>{
    let score=0
    for(let s=0;s<=path.length;s+=5)if(distance(p,path.at(s))<=88)score++
    return score
  })
  return {pad:i,value:Math.min(...lengths)*2+lengths.reduce((a,b)=>a+b)/lengths.length}
 }).sort((a,b)=>b.value-a.value)
 const build=(i:number,j:number)=>plan.push({op:'build',pad:coverage[i].pad,key:deck[j]})
 const upgrade=(...ids:number[])=>ids.forEach(i=>plan.push({op:'upgrade',pad:coverage[i].pad}))
 build(0,0);build(1,1);build(2,2);upgrade(0,1,0,2)
 build(3,3);upgrade(0,1);build(4,4);upgrade(1,2,2,3)
 build(5,0);upgrade(3,4,5,3,4,4,5,5)
 const buy=()=>{while(plan.length&&b.command(plan[0]))plan.shift()}
 buy()
 assert.ok(b.command({op:'wave'}))
 while(!b.ended&&b.tick<30000){
  if(b.tick%25===0)buy()
  b.step()
 }
 assert.ok(b.ended)
 const record=b.snapshot()
 const replay=restore(record)
 assert.deepEqual(replay.stats,b.stats)
 assert.equal(replay.hp,b.hp)
 assert.equal(replay.coins,b.coins)
 return {name:b.level.name,hp:b.hp,stars:b.stars,leaks:b.stats.leaks,control:b.stats.controlled/b.stats.enemyTicks,
  sources:Object.entries(b.stats.bySource).map(([key,v])=>({key,...v,efficiency:v.effective/Math.max(1,v.cost-v.refund)})),
  income:b.stats.byWave,record}
}
const reports=[]
for(const l of lib.levels.all)for(const hard of [false,true]){
 const results=[]
 for(const loadout of [['rune','bow','red','forge','frost'],['bolt','rune','bow','frost','forge']]){
   const result=strategy({...setup(l.key,hard,l.seed+173+(hard?3:0)),loadout,gear:'swift'})
   reports.push(result)
   results.push(result.hp)
 }
 console.log(l.name,hard?'困难':'普通',results.join(' / '))
 if(Math.max(...results)===0)process.exitCode=1
}
mkdirSync('tmp',{recursive:true})
writeFileSync('tmp/balance.json',JSON.stringify(reports,null,2))
