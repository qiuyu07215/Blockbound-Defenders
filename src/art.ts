import '@fontsource/fusion-pixel-12px-proportional-sc'
import './style.css'
import {surface} from './assets/ink'
import {artSample} from './view/sample'

import {rect,type Ctx} from './assets/ink'
import {icon,patterns} from './assets/icons'
import {tower} from './assets/towers'
import {unit} from './assets/units'
import {lib} from './data/library'
import {Art} from './assets/library'
import {label,panel,tip,cream} from './view/ui'

const nav=document.querySelector('nav')!
const main=document.querySelector('main')!
const items=[...Object.keys(patterns),'gear','shield','pause','fast','play','rune','ice','red','bolt','prism','anvil','target','spark','wind','echo','potion','web','feather','crack','cap','fang','sun','bomb','plus','close','up','back','next','down','check','minus','sell','book','lock']
const available=lib.towers.all.map(t=>t.style)
const creatures=['knight','scout','mage','smith','forge-guard','web-guard','barracks-guard','mush','runner','tusk','wing','wolf','herb','shell','drum']
function grid(g:Ctx,x:number,y:number,w:number,h:number){
 rect(g,x,y,w-2,h-2,'#414452')
 for(let j=0;j<h-2;j+=8)for(let i=0;i<w-2;i+=8)if(((i+j)/8)%2)rect(g,x+i,y+j,Math.min(w-i-2,8),Math.min(h-j-2,8),'#484b59')
}
function towerSheet(){
 const p=surface(520,available.length*94+28)
 for(let j=0;j<4;j++)label(p,170+100*j,13,'等级 '+(j+1),cream,'center')
 available.forEach((key,i)=>{
  const y=28+i*94
  label(p,10,y+42,lib.towers.get(key).name)
  label(p,10,y+59,key,cream)
  for(let j=0;j<4;j++){grid(p,120+j*100,y,98,94);tower(p,169+j*100,y+78,key,j+1,i%3)}
 })
 return p
}
function unitSheet(){
 const p=surface(700,creatures.length*57)
 creatures.forEach((key,i)=>{
  label(p,12,28+i*57,key,cream)
  for(let j=0;j<6;j++){
    grid(p,130+j*94,i*57,94,57)
    unit(p,177+j*94,i*57+44,key,j>=4&&i>6?j-4:j)
  }
 })
 return p
}
function iconSheet(){
 const p=surface(640,Math.ceil(items.length/8)*46)
 items.forEach((key,i)=>{
   const x=i%8*80,y=Math.floor(i/8)*46
   grid(p,x,y,80,46);icon(p,x+39,y+13,key)
   label(p,x+39,y+34,key,cream,'center')
 })
 return p
}
function controlSheet(){
 const p=surface(520,144)
 const modes=['stone','dark','slot','button','active','pressed','disabled'] as const
 modes.forEach((mode,i)=>{panel(p,i*74,0,72,32,mode);label(p,i*74+36,16,mode,cream,'center')})
 tip(p,16,48,['符文祭坛','魔法群攻','等级 1','建造需要 100 晶石'])
 return p
}
function materials(){
 const p=surface(960,Math.ceil(Art.entries.length/3)*148)
 Art.entries.forEach((e,i)=>{
   const x=i%3*320,y=Math.floor(i/3)*148
   grid(p,x,y,320,148)
   rect(p,x+102,y+27,68,68,'#e1d7bc')
   for(const [dx,dy,size] of [[22,49,16],[65,49,32],[136,61,64],[244,72,128]])Art.icon(p,x+dx,y+dy,e.key,size)
   label(p,x+9,y+111,e.key,cream)
   label(p,x+9,y+130,e.id+'   '+e.sizes.join(' / '))
 })
 return p
}
const views:Record<string,()=>Ctx>={'素材库':materials,'样板':()=>{const p=surface();artSample()(p,6);return p},'物品':iconSheet,'塔楼':towerSheet,'单位':unitSheet,'控件':controlSheet}
let pen:Ctx
let zoom=1
function show(k:number){
 zoom=k;main.replaceChildren(pen.canvas)
 pen.canvas.style.width=pen.canvas.width*k+'px'
 nav.querySelectorAll('button').forEach(b=>b.disabled=b.textContent===k+'×'||b.textContent===pen.canvas.title)
}
function view(name:string){
 pen=views[name]()
 pen.canvas.title=name
 show(zoom)
}
for(const key of Object.keys(views)){
 const b=document.createElement('button');b.textContent=key;b.onclick=()=>view(key);nav.append(b)
}
for(const k of [1,2,3,4]){
 const b=document.createElement('button')
 b.textContent=k+'×'
 b.onclick=()=>show(k)
 nav.append(b)
}
const a=document.createElement('a');a.href='./';a.textContent='游戏';nav.append(a)
Promise.all([Art.prepare(),document.fonts.load('12px "Fusion Pixel 12px Proportional SC"','方块守卫者')]).then(()=>view('样板'))
