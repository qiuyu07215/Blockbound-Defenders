import type {Pack,Named,HeroDef,Level,TowerDef,EnemyDef,Technology,Equipment,Wave,Spell,Branch} from './types'
import {towers} from './towers'
import {heroes,gear,tech} from './heroes'
import {enemies} from './enemies'
import {levels} from './levels'

export function id(key:string){return key.includes(':')?key:'bb:'+key}
export class Catalog<T extends Named>{
 private entries=new Map<string,T>()
 get all(){return Array.from(this.entries.values())}
 get(key:string):T{
  const def=this.entries.get(id(key))
  if(!def)throw Error('找不到内容 '+key)
  return def
 }
 has(key:string){return this.entries.has(id(key))}
 put(def:T){
  if(this.has(def.key))throw Error('重复标识 '+def.key)
  this.entries.set(id(def.key),def)
 }
}
export class Library{
 readonly packs:{title:string;namespace:string;version:string}[]=[]
 readonly towers=new Catalog<TowerDef>()
 readonly skills=new Catalog<Branch>()
 readonly enemies=new Catalog<EnemyDef>()
 readonly heroes=new Catalog<HeroDef>()
 readonly spells=new Catalog<Spell>()
 readonly tech=new Catalog<Technology>()
 readonly gear=new Catalog<Equipment>()
 readonly levels=new Catalog<Level>()
 readonly waves=new Catalog<Wave>()
 register(pack:Pack){
 const {namespace,title,version}=pack
 if(!/^[a-z][a-z0-9-]*$/.test(namespace)||this.packs.some(p=>p.namespace===namespace))throw Error('内容包标识不可用')
 const bind=(key:string)=>namespace==='bb'?key:namespace+':'+key
 const seen=new Set<string>()
 const add: (()=>void)[]=[]
 function stage<T extends Named>(kind:string,entries:T[],bag:Catalog<T>){
   for(const entry of entries){
    const key=bind(entry.key),full=kind+'/'+key
    if(!/^[a-z][a-z0-9-]*$/.test(entry.key)||seen.has(full)||bag.has(key))throw Error('重复或无效标识 '+full)
    seen.add(full)
    add.push(()=>bag.put({...entry,key}))
   }
 }
 stage('tower',pack.towers??[],this.towers)
 stage('branch',pack.towers?.flatMap(t=>t.skills)??[],this.skills)
 stage('enemy',pack.enemies??[],this.enemies)
 stage('hero',pack.heroes??[],this.heroes)
 stage('spell',pack.heroes?.flatMap(t=>t.skills)??[],this.spells)
 stage('tech',pack.tech??[],this.tech)
 stage('gear',pack.gear??[],this.gear)
 stage('level',pack.levels??[],this.levels)
 stage('wave',pack.levels?.flatMap(t=>t.waves)??[],this.waves)
 for(const map of pack.levels??[]){
   for(const w of map.waves)for(const group of w.groups){
    if(!this.enemies.has(group.enemy)&&!seen.has('enemy/'+group.enemy))throw Error('波次引用未知敌人 '+group.enemy)
    if(group.route>=map.routes.length||group.route< -1||group.count<1||group.gap<1)throw Error('出兵参数无效')
   }
 }
 for(const commit of add)commit()
 this.packs.push({namespace,title,version})
 }
}
export const basePack:Pack={namespace:'bb',title:'棱门战役',version:'1.0.0',towers,heroes,enemies,levels,tech,gear}
export const lib=new Library()
lib.register(basePack)
