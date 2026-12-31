import type {Mechanism,SpellType} from '../data/types'
import {diamond,line,rect,oval,poly,ice,bronze,indigo,sea,scarlet,gold,moss,iron,type Palette,type Ctx} from './ink'

const tau=2*Math.PI
const pivot=(x:number,y:number,r:number,turn:number,ys=1):[number,number]=>[
 Math.round(x+Math.cos(turn*tau)*r),Math.round(y+Math.sin(turn*tau)*r*ys)
]

function arc(g:Ctx,x:number,y:number,r:number,start:number,span:number,col:string,w=1,ys=1){
 const n=Math.max(3,Math.ceil(Math.abs(span)*22))
 let q=pivot(x,y,r,start,ys)
 for(let i=1;i<=n;i++){
  const u=pivot(x,y,r,start+i*span/n,ys)
  line(g,...q,...u,col,w)
  q=u
 }
}
function gleam(g:Ctx,x:number,y:number,n:number,p:Palette){
 const r=Math.round(n)
 line(g,x-r,y,x+r,y,p[4])
 line(g,x,y-r-1,x,y+r+1,p[5])
 rect(g,x-1,y-1,3,3,p[6])
}
function shard(g:Ctx,x:number,y:number,h:number,tilt:number,p:Palette){
 const a=x+tilt,b=y-h
 poly(g,[[x-4,y-1],[x-3+tilt*.5,y-h*.65],[a,b],[x+4,y-2],[x,y+2]],p[2])
 poly(g,[[x-3,y-1],[x-2+tilt*.5,y-h*.6],[a,b],[x,y]],p[5])
 line(g,a,b,x+1,y-3,p[4],2);line(g,x-2,y-2,x-1,y-5,p[6])
}
function plus(g:Ctx,x:number,y:number,p:Palette){
 rect(g,x-2,y-4,5,9,p[1]);rect(g,x-4,y-2,9,5,p[1])
 rect(g,x-1,y-3,3,7,p[5]);rect(g,x-3,y-1,7,3,p[5])
 rect(g,x-2,y-1,4,1,p[6]);rect(g,x-1,y-3,1,5,p[6])
}
function fork(g:Ctx,x:number,y:number,h:number,p:Palette){
 const joints=[[x+6,y-h],[x-3,y-h*.55],[x+3,y-h*.62],[x-1,y-4],[x,y]] as const
 for(const w of [3,1])for(let i=1;i<joints.length;i++){
  const [a,b]=joints[i-1],[c,d]=joints[i]
  line(g,a,b,c,d,p[w===1?6:3],w)
 }
}
function fire(g:Ctx,x:number,y:number,h:number,side:number){
 poly(g,[[x-5,y-1],[x-5,y-h*.5],[x-3,y-h*.34],[x+side,y-h],[x+4,y-h*.38],[x+6,y-h*.5],[x+5,y-1],[x,y+2]],scarlet[3])
 poly(g,[[x-3,y],[x-2,y-h*.56],[x,y-h*.42],[x+1,y-h*.7],[x+4,y],[x,y+1]],gold[4])
 rect(g,x-1,y-3,3,4,gold[6])
}
function cog(g:Ctx,x:number,y:number,r:number,turn:number){
 for(let i=0;i<8;i++){
  const ang=turn+i/8
  line(g,...pivot(x,y,r-1,ang),...pivot(x,y,r+2,ang),bronze[4],4)
 }
 for(const [dr,col] of [[0,bronze[1]],[-1,bronze[5]],[-2,bronze[3]]] as const)
  arc(g,x,y,r+dr,0,1,col,2)
}
function target(g:Ctx,x:number,y:number,r:number,p:Palette){
 for(let i=0;i<4;i++){
  const a=i/4
  arc(g,x,y,r,a-.07,.14,p[1],4)
  arc(g,x,y,r,a-.07,.14,p[5],2)
  line(g,...pivot(x,y,r-4,a),...pivot(x,y,r+3,a),p[6],2)
 }
 diamond(g,x,y,3,p[5],3)
}
function web(g:Ctx,x:number,y:number,r:number){
 for(let j=0;j<6;j++){
  const a=j/6+1/12
  const [u,v]=pivot(x,y,r,a,.76)
  line(g,x,y,u,v,iron[5])
  for(const d of [.48,.83]){
   const point=pivot(x,y,r*d*.78,a+1/12,.76)
   line(g,...pivot(x,y,r*d,a,.76),...point,ice[5])
   line(g,...point,...pivot(x,y,r*d,a+1/6,.76),ice[5])
  }
  rect(g,u-1,v-2,3,4,bronze[1]);rect(g,u-1,v-2,3,2,bronze[5])
 }
}
function feather(g:Ctx,x:number,y:number,d:number){
 line(g,x-d*3,y-13,x,y,gold[1],3)
 line(g,x-d*3,y-13,x,y,gold[5])
 line(g,x-d*5,y-13,x-d*3,y-10,sea[4],2)
 line(g,x-d*2,y-11,x-d,y-14,sea[5],2)
 diamond(g,x,y,2,iron[6],3)
}

// Pixel effects are rendered in world space. Lifetime is normalized by the caller.
export function spellArt(g:Ctx,k:SpellType,x:number,y:number,r:number,p:number){
 const a=Math.max(0,Math.min(1,p)),b=1-(1-a)**2
 const s=Math.round(r*(.18+.82*b)),rise=Math.round(8*b)
 const crest=Math.sin(Math.PI*a)
 g.save()
 if(a>.82)g.globalAlpha*=Math.max(0,(1-a)/.18)
 switch(k){
 case 'bash':
   for(let j=0;j<8;j++){
    const [u,v]=pivot(x,y,s,j/8,.76)
    line(g,...pivot(x,y,s*.56,j/8,.76),u,v,bronze[4],3)
    diamond(g,u,v,4,iron[4],3);rect(g,u-2,v-2,3,1,iron[6])
   }
   arc(g,x,y,s*.85,0,1,gold[5],2,.76);break
 case 'oath':
   for(let i=0;i<5;i++){
    const [u,v]=pivot(x,y,s*.68,i/5+.12,.7)
    plus(g,u,v-rise,sea);rect(g,u,v+7-rise,1,3,sea[4])
   }
   arc(g,x,y,s,.05,.4,sea[5],2,.6);arc(g,x,y,s,.55,.4,sea[5],2,.6);break
 case 'whirl':
   for(let j=0;j<3;j++){
    const a=j/3+p*.83
    arc(g,x,y,s,a,.22,iron[2],4,.77)
    arc(g,x,y-1,s,a,.22,iron[6],2,.77)
    arc(g,x,y-2,s-4,a+.08,.14,sea[5],2,.77)
    gleam(g,...pivot(x,y,s,a+.22,.77),3,ice)
   }
   break
 case 'citadel':
   for(let i=0;i<10;i++){
    const [u,v]=pivot(x,y,s,i/10,.76)
    const h=Math.round(7+10*crest)
    rect(g,u-5,v-h,11,h,ice[1]);rect(g,u-4,v-h,9,h-2,ice[3])
    for(const dx of [-4,2])rect(g,u+dx,v-h-3,3,7,ice[5])
    rect(g,u-1,v-h+3,3,h-6,ice[2]);rect(g,u-4,v-h+1,9,2,ice[6])
   }
   break
 case 'volley':
   for(let i=0;i<11;i++){
    const [u,v]=pivot(x,y,r*(.28+.063*i),.38*i,.72)
    const travel=Math.min(1,Math.max(0,a*1.62-(i%4)*.17))
    feather(g,u-(1-travel)*9,v-(1-travel)*29,i%2?1:-1)
    if(travel===1)rect(g,u-3,v+1,6,1,gold[5])
   }
   break
 case 'trap':web(g,x,y,s);break
 case 'mark':
   target(g,x,y,Math.max(8,r*(1-.75*b)),gold)
   for(const d of [-1,1])line(g,x+6*d,y-4-rise,x+12*d,y-9-rise,gold[6],2)
   break
 case 'falcon':{
   const cy=y-19+21*b
   for(const d of [-1,1]){
    const wing=Math.max(12,s*.77)
    for(let i=0;i<5;i++){
     const span=wing*(1-i*.145),dy=-16+i*6+12*a
     poly(g,[[x,cy-4],[x+d*span*.58,cy+dy*.33-4],[x+d*span,cy+dy],[x+d*span*.54,cy+dy*.35+2],[x+d*2,cy+8]],i%2?sea[3]:sea[4])
     line(g,x+d*span*.56,cy+dy*.35-3,x+d*span,cy+dy,i<2?gold[5]:sea[5])
    }
   }
   diamond(g,x,cy,6,gold[5],10);diamond(g,x,cy-3,4,gold[6],5)
   rect(g,x-3,cy,6,2,gold[1]);diamond(g,x,cy+3,2,scarlet[4],3)
   break
 }
 case 'ice':
   for(let i=0;i<8;i++){
    const [u,v]=pivot(x,y,s*.83,i/8,.76)
    shard(g,u,v,7+Math.round(16*crest)+(i%2?0:3),Math.sign(u-x)*4,ice)
   }
   gleam(g,x,y,6,ice);break
 case 'flash':
   for(let i=0;i<3;i++){
    const w=4+Math.round(14*crest),v=y+3-i*8+7*a
    arc(g,x,v,w,i*.25+a,.79,i===1?indigo[4]:ice[4],3,.43)
    arc(g,x,v-1,w,i*.25+a,.79,ice[6],1,.43)
   }
   gleam(g,x,y-12,7,indigo);break
 case 'spark':
   for(let j=0;j<7;j++){
    const [u,v]=pivot(x,y,r*(j%2?.77:.4),j/7,.66)
    const z=Math.max(0,1-a*1.6+(j%3)*.22)
    line(g,u+z*8,v-z*20,u+z*8+4,v-z*20-11,scarlet[4],2)
    fire(g,u+z*8,v-z*20,11+Math.round(5*crest),4)
   }
   break
 case 'storm':
   for(let i=0;i<3;i++){
    const [u,v]=pivot(x,y,s*.6,i/3+.24,.6)
    fork(g,u,v,20+Math.round(16*crest),ice)
    gleam(g,u,v,5,ice)
   }
   break
 case 'bomb':
   for(let j=0;j<9;j++){
    const [u,v]=pivot(x,y,s*.8,j/9,.73)
    rect(g,u-3,v-4,7,6,iron[2]);rect(g,u-2,v-5,5,4,iron[4])
    line(g,...pivot(x,y,s*.4,j/9,.73),u,v,scarlet[4],2)
   }
   fire(g,x,y,Math.round(12+13*crest),-3);break
 case 'repair':
   cog(g,x,y-rise,Math.round(8+4*crest),a*.28);plus(g,x,y-rise,moss)
   for(let i=0;i<6;i++)gleam(g,...pivot(x,y,s*.77,i/6,.72),2,gold)
   break
 case 'surge':
   for(let j=0;j<4;j++){
    const f=j*.25+a*.15
    arc(g,x,y,s,f,.16,scarlet[2],4,.77)
    arc(g,x,y-1,s,f,.16,scarlet[5],2,.77)
    fork(g,...pivot(x,y,s*.82,f+.08,.77),15,scarlet)
   }
   break
 case 'array':
   for(let j=0;j<4;j++){
    const f=j*.25
    arc(g,x,y,s,f+.04,.17,bronze[2],3,.7)
    arc(g,x,y-1,s,f+.04,.17,gold[5],1,.7)
    const [u,v]=pivot(x,y,s,f+.125,.7)
    rect(g,u-4,v-7,9,9,iron[1]);rect(g,u-3,v-6,7,7,iron[4])
    diamond(g,u,v-3,3,scarlet[4],3);rect(g,u-1,v-5,2,2,gold[6])
   }
   break
 }
 g.restore()
}
export function beam(g:Ctx,x:number,y:number,tx:number,ty:number,p:number){
 line(g,x,y,tx,ty,sea[4],3)
 line(g,x,y,tx,ty,sea[6])
 for(const v of [p,(p+.5)%1]){
   diamond(g,x+(tx-x)*v,y+(ty-y)*v,3,sea[6],3)
   rect(g,x+(tx-x)*v,y+(ty-y)*v-4,1,9,sea[5])
 }
 diamond(g,tx,ty,Math.round(4*(1-p))+1,sea[5],3)
}
export function attackFrame(g:Ctx,k:Mechanism,x:number,y:number,j:number){
 const p=.13+j*.18
 const landing=(k==='brew'||k==='frost'||k==='lava')&&j>=2
 if(['rune','star','fungus','echo','forge','barracks','web'].includes(k)||landing){
   burst(g,k,x,y,26,landing?(j===2?.25:.7):p)
 }else if(k==='beam'){
   beam(g,x-35,y-15,x+36,y+4,p)
 }else{
   const a=p*Math.PI
   missile(g,k,x-36+p*91,y-5-(k==='lava'||k==='brew'?Math.sin(a)*15:0),a*.22-.33,j*2)
 }
}

export function fieldArt(g:Ctx,kind:SpellType,x:number,y:number,r:number,tick:number){
 const beat=tick%50/50
 if(kind==='trap'){
  g.save();g.globalAlpha*=.65;web(g,x,y,r*.93);g.restore()
 }
 if(kind==='storm'||kind==='spark'){
   for(let i=0;i<6;i++){
    const [u,v]=pivot(x,y,r*(.48+.11*(i%4)),i/6+.07*beat,.8)
    if(kind==='storm')gleam(g,u,v,2+Math.round(2*Math.sin((beat+i*.25)*tau)),ice)
    else fire(g,u,v,6+Math.round(2*Math.cos(beat*tau+i)),i%2?-2:2)
   }
 }
 if(kind==='array')target(g,x,y,22,bronze)
}

export function missile(g:Ctx,k:Mechanism,x:number,y:number,angle:number,tick:number){
 const dx=Math.cos(angle),dy=Math.sin(angle)
 if(k==='bow'||k==='bolt'){
  const heavy=k==='bolt',l=heavy?15:10
  const shaft=(a:number,b=0):[number,number]=>[x-dx*a+dy*b,y-dy*a-dx*b]
  line(g,...shaft(l),x,y,heavy?iron[0]:bronze[1],heavy?4:3)
  line(g,...shaft(l),x,y,heavy?iron[5]:gold[5],heavy?2:1)
  for(const d of [-1,1]){
    line(g,...shaft(l-3),...shaft(l,d*(heavy?3:2)),heavy?scarlet[4]:iron[6],2)
    line(g,...shaft(heavy?5:3,d*(heavy?3:1)),x,y,heavy?iron[6]:gold[6],heavy?2:1)
  }
 }else if(k==='lava'){
   fire(g,x,y,11+tick%4,3);diamond(g,x,y,5,scarlet[1],4)
   rect(g,x-3,y-2,4,3,scarlet[4]);rect(g,x+1,y+1,3,2,gold[4])
 }else if(k==='brew'){
   rect(g,x-4,y-3,9,7,iron[0]);rect(g,x-2,y-7,5,12,iron[0])
   rect(g,x-1,y-6,3,4,ice[5]);rect(g,x-2,y-7,5,2,bronze[4])
   rect(g,x-3,y-2,7,5,moss[4]);rect(g,x-2,y+2,4,2,moss[3])
   rect(g,x-3,y-2,6,1,moss[6]);rect(g,x-2,y-1,1,2,ice[6])
 }else if(k==='beacon'){
   gleam(g,x,y,5,gold);diamond(g,x,y,4,gold[4],5);diamond(g,x-1,y-1,2,gold[6],3)
 }else if(k==='frost'){
   for(let i=0;i<3;i++)line(g,...pivot(x,y,5,i/6),...pivot(x,y,5,i/6+.5),ice[4],2)
   diamond(g,x,y,2,ice[6],3)
 }else if(k==='void'){
   arc(g,x,y,6,tick/12,.6,indigo[5],1,.7)
   diamond(g,x,y,4,indigo[1],6);diamond(g,x,y-1,3,indigo[4],4);rect(g,x-1,y-3,1,4,indigo[6])
 }else{
   line(g,x-dx*7,y-dy*7,x,y,scarlet[2],4)
   line(g,x-dx*5,y-dy*5,x,y,scarlet[5],2)
   rect(g,x-2,y-2,4,4,gold[6])
 }
}

export function burst(g:Ctx,k:Mechanism,x:number,y:number,r:number,p:number){
 const d=Math.max(4,Math.round(r*(.36+.64*p)))
 g.save()
 g.globalAlpha*=p>.7?(1-p)/.3:1
 if(k==='rune'){
  for(let i=0;i<4;i++){
   const a=i/4+.125
   line(g,...pivot(x,y,d,a,.7),...pivot(x,y,d,a+.25,.7),indigo[5],2)
   diamond(g,...pivot(x,y,d,a,.7),3,indigo[6],5)
   line(g,...pivot(x,y,d*.72,a-.04,.7),...pivot(x,y,d*.72,a+.04,.7),indigo[4],3)
  }
  shard(g,x,y,15,0,indigo)
 }else if(k==='star'){
  for(let i=0;i<5;i++){
   line(g,...pivot(x,y,d,i/5-.25,.74),...pivot(x,y,d,i/5+.15,.74),gold[4],2)
  }
  gleam(g,x,y-5,9,gold)
 }else if(k==='frost'){
  for(let i=0;i<5;i++)shard(g,...pivot(x,y,d*.76,i/5,.7),8,i-2,ice)
 }else if(k==='brew'){
  for(let i=0;i<7;i++){
   const [u,v]=pivot(x,y,d*.76,i/7,.6)
   oval(g,u,v-p*13,3,3,moss[2]);oval(g,u-1,v-1-p*13,2,2,moss[5])
   rect(g,u-2,v-2-p*13,2,1,ice[6])
  }
 }else if(k==='lava'){
   for(let i=0;i<6;i++)fire(g,...pivot(x,y,d*.82,i/6,.65),11-i%3,i%2?-3:3)
 }else if(k==='fungus'){
  for(let i=0;i<13;i++){
   const [u,v]=pivot(x,y,d*(i%2?1:.65),i/13,.75)
   diamond(g,u,v,4,scarlet[3],4)
   rect(g,u-2,v-3,4,2,scarlet[5]);rect(g,u,v-2,2,2,gold[6])
  }
 }else if(k==='echo'){
  for(let i=0;i<6;i++){
   const a=i/6
   arc(g,x,y,d,a,.13,indigo[3],3)
   arc(g,x,y-1,d,a,.13,indigo[6])
   arc(g,x,y,d*.75,a+.02,.09,sea[5],2)
  }
 }else if(k==='web')web(g,x,y,d)
 else if(k==='barracks'){
   const lead=Math.round(Math.sin(Math.PI*p)*17)
   for(const side of [-1,1]){
     const u=x-4+lead+side*4,v=y+4-lead+side*4
     line(g,u-13,v+13,u,v,bronze[1],4)
     line(g,u-13,v+12,u,v-1,gold[5],2)
     line(g,u-3,v-2,u+2,v+3,bronze[4],2)
     poly(g,[[u-3,v-4],[u+6,v-6],[u+4,v+3]],iron[4])
     line(g,u-3,v-4,u+6,v-6,iron[6],2)
   }
 }else if(k==='forge'){
   cog(g,x,y,d*.66,p*.25)
   arc(g,x,y,d,p*.5,.36,iron[6],2)
 }
 g.restore()
}
