import {box,bronze,diamond,gold,iron,line,moss,rect,rock,scarlet,sea,shade,timber,type Ctx,type Palette} from './ink'
import {banner,gem,wheel} from './towers'
import {icon} from './icons'
import type {Site} from '../core/state'
import {siteInfo} from '../core/state'

export function windmill(g:Ctx,x:number,y:number,frame:number){
 const a=Math.floor(frame/4)*Math.PI/24
 shade(g,x,y,23)
 box(g,x,y,17,12,rock,'brick')
 box(g,x,y-12,15,23,timber,'plank')
 for(let n=0;n<6;n++)box(g,x,y-35-n*3,19-2*n,3,scarlet,'plate')
 box(g,x,y-53,5,3,timber,'log')
 for(const i of [-1,1]){
  box(g,x+14*i,y-7,3,26,timber,'log')
  rect(g,x+i*9-2,y-18,5,6,timber[0])
  rect(g,x+i*9-1,y-17,3,4,gold[4])
 }
 rect(g,x-3,y-5,7,10,timber[0]);rect(g,x-2,y-4,5,9,timber[3])
 for(let i=0;i<4;i++){
  const q=a+i*Math.PI/2,c=Math.cos(q),s=Math.sin(q),v=y-26
  line(g,x,v,x+24*c,v+24*s,timber[0],3)
  line(g,x,v,x+24*c,v+24*s,timber[5])
  for(let k=7;k<=23;k++)line(g,x+k*c,v+k*s,x+k*c-s*5,v+k*s+c*5,k%5?rock[6]:timber[4],2)
 }
 box(g,x,y-24,4,4,bronze,'plate')
}
export function gate(g:Ctx,x:number,y:number,p:Palette=sea){
 shade(g,x,y,21)
 for(const i of [-1,1]){
  box(g,x+i*13,y+i*4,6,24,rock,'brick')
  box(g,x+i*13,y+i*4-21,7,5,p,'plate')
  box(g,x+i*13,y+i*4-26,5,3,rock,'brick')
 }
 line(g,x-13,y-29,x+13,y-21,rock[0],7)
 line(g,x-13,y-31,x+13,y-23,rock[4],5)
 rect(g,x-4,y-31,9,10,timber[0])
 icon(g,x,y-26,'heart')
 banner(g,x+13,y-42,p)
}
export function sign(g:Ctx,x:number,y:number,right=true){
 shade(g,x,y,9)
 box(g,x,y,3,13,timber,'log')
 rect(g,x-9,y-18,18,11,timber[0]);rect(g,x-8,y-17,16,9,timber[3])
 rect(g,x-8,y-17,16,1,timber[5])
 rect(g,x-5,y-13,10,2,gold[6])
 for(const i of [-1,1])line(g,x+(right?5:-5),y-12,x,y-12+4*i,gold[6],2)
}
export function siteSprite(g:Ctx,s:Site,t:number){
 const {x,y,def:{kind}}=s
 const active=s.on&&s.jam<=t
 shade(g,x,y,16)
 if(kind==='mine'){
  box(g,x,y,12,5,rock,'stone');box(g,x+3,y-4,8,8,rock,'stone')
  for(const dx of [-8,0,8])gem(g,x+dx,y-7+Math.abs(dx)*.35,4,active?gold:moss)
 }else if(kind==='ruin'){
  box(g,x,y,12,6,rock,'brick')
  box(g,x-6,y-3,6,active?18:10,rock,'brick')
  if(active){box(g,x,y-16,10,5,timber,'plank');banner(g,x,y-34,sea)}
 }else if(kind==='cache'){
  box(g,x,y,12,10,timber,'plank');box(g,x,y-(active?16:10),13,4,bronze,'plate')
  rect(g,x-2,y-7,4,6,gold[5])
 }else if(kind==='bridge'){
  box(g,x,y,9,7,timber,'log');wheel(g,x,y-6,bronze,t%4)
 }else if(kind==='relay'){
  box(g,x,y,12,6,iron,'plate');box(g,x,y-6,9,5,bronze,'plate')
  gem(g,x,y-15,5,active?scarlet:iron)
 }else if(kind==='fork')sign(g,x,y,!s.on)
 else{
  for(const i of [-1,1])box(g,x+i*8,y,3,19,timber,'log')
  rect(g,x-10,y-19,21,3,timber[1])
  box(g,x,y-7,6,8,gold,'plate');box(g,x,y-5,7,3,bronze,'plate')
 }
 const done=s.on&&kind!=='bell'&&kind!=='bridge'
 if(!done&&s.cool<=t){
  const v=y-27+Math.floor(Math.sin(t*.1)*2)
  diamond(g,x,v,11,'#191723',11)
  icon(g,x,v,siteInfo[kind].icon)
 }
 if(s.jam>t)icon(g,x,y-18,'close')
}
