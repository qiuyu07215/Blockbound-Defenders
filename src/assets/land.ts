import {distance,nearestOn,random,type Pair,type Point,xy} from '../core/math'
import {box,diamond,grass,line,moss,pal,rect,rock,shade,soil,stamp,surface,timber,type Ctx,type Palette} from './ink'

import type {Landscape} from '../data/types'
export {sample} from '../data/meadow'
export const water=pal('163c6c 205486 296baf 3282c4 3a9dd4 66c9e4 a1efed')
export function away(a:Pair[],p:Point){
 let d=Infinity
 for(let i=1;i<a.length;i++){
  const b=nearestOn(xy(...a[i-1]),xy(...a[i]),p)
  d=Math.min(d,distance(p,b))
 }
 return d
}
export const roadDist=(s:Landscape,p:Point)=>Math.min(...s.routes.map(a=>away(a,p)))
export const padDist=(s:Landscape,p:Point)=>Math.min(...s.pads.map(a=>distance(xy(...a),p)))
export function leaf(g:Ctx,x:number,y:number,r:number,h:number,p:Palette,k:number){
 box(g,x,y,r,h,p,'leaf',k)
 for(let i=-r;i<r;i+=2){
  const v=y+Math.floor((r-Math.abs(i))/2)
  if((i+r+k)%7<3)rect(g,x+i,v-2,2,3,p[i<0?2:1])
  if((i+r+k*3)%9<2)rect(g,x+i,v-h,2,1,p[i<0?5:3])
 }
}
const forest=pal('102b22 1b422a 265931 387d32 579633 80b23b aed645')
export function tree(g:Ctx,x:number,y:number,k:number,p=k%2?forest:moss,scale=1){
 stamp(g,'tree'+k+p[2],x-40*scale,y-80*scale,80,96,u=>{
  const ht=k%3===0?31:25
  shade(u,40,80,22)
  box(u,40,80,6,ht,timber,'log',k)
  line(u,37,72,30,63,timber[1],4)
  line(u,38,72,31,63,timber[3],2)
  if(k%3===2){
   leaf(u,40,62,22,12,p,k)
   leaf(u,40,53,16,15,p,k+1)
   leaf(u,40,39,10,13,p,k+3)
  }else{
   leaf(u,50,80-ht-4,15,13,p,k)
   leaf(u,28,80-ht,14,15,p,k+1)
   leaf(u,46,86-ht,16,14,p,k+2)
   leaf(u,37,70-ht,17,16,p,k+3)
  }
 },scale)
}
export function boulder(g:Ctx,x:number,y:number,p:Palette=rock,k=0){
 shade(g,x,y,11)
 box(g,x-2,y,8,8,p,'stone',k)
 box(g,x+6,y+2,5,4,p,'stone',1)
 box(g,x-5,y+4,4,2,p,'stone',2)
}
export function tufts(g:Ctx,x:number,y:number,k=0,flowers=false,p:Palette=grass){
 const dark=p[1],mid=p[2],light=p[6]
 line(g,x,y,x-3,y-3,dark)
 line(g,x+1,y,x+3,y-4,mid)
 rect(g,x-1,y-4,1,4,mid)
 rect(g,x-2,y-4,1,2,light);rect(g,x+2,y-3,1,2,p[5])
 if(flowers){
  rect(g,x,y-6,1,6,dark)
  rect(g,x-1,y-7,3,3,k%3===0?'#d83f2d':k%3===1?'#f6b92c':'#fff3c3')
  rect(g,x,y-8,1,2,k%3===0?'#ff8750':'#fff796')
  rect(g,x+1,y-5,1,1,'#c47e2a')
 }
}
export function pad(g:Ctx,x:number,y:number){
 stamp(g,'foundation',x-24,y-15,48,31,u=>{
  shade(u,24,16,21)
  box(u,24,15,19,3,timber,'log')
  diamond(u,24,13,18,'#af8149')
  diamond(u,24,13,15,'#836039')
  for(const [xx,yy] of [[9,13],[39,13],[24,6],[24,20]]){
   box(u,xx,yy,4,3,rock,'stone')
  }
  rect(u,19,11,10,4,'#51382a');rect(u,22,8,4,10,'#51382a')
  rect(u,20,11,8,2,'#ffdf8f');rect(u,23,8,2,8,'#ffdf8f')
 })
}

export interface Terrain {base:HTMLCanvasElement; ripples:Pair[]; trees:Pair[]}
const earth=pal('6b4733 975b37 af7340 c68b4e d4a260 e3b775 edc988')
export function landscape(s:Landscape):Terrain{
 const g=surface(),rng=random(s.seed),int=(r:number)=>Math.floor(rng(r))
 const ripples:Pair[]=[]
 const cols=44,rows=52
 const heights:number[]=[]
 const road=new Float32Array(640*360),river=new Float32Array(640*360)
 // Distances are sampled in two-pixel cells to retain stepped edges.
 const dist=(arr:Float32Array,x:number,y:number)=>arr[(Math.max(0,Math.min(359,y))&~1)*640+(Math.max(0,Math.min(639,x))&~1)]
 for(let y=0;y<360;y+=2)for(let x=0;x<640;x+=2){
  const p=xy(x+1,y+1)
  road[y*640+x]=roadDist(s,p)
  river[y*640+x]=away(s.river,p)
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols/2;i++){
  const x=i*32+(j%2)*16-32,y=j*8-16,p=xy(x,y)
  const bank=Math.min(...s.banks.map(([cx,cy])=>Math.abs(x-cx)+Math.abs(y-cy)*1.55))
  const path=dist(road,x,y),d=dist(river,x,y)
  const z=d<27?-6:(path>33&&padDist(s,p)>31&&d>42?bank<45?24:bank<94?12:0:0)
  heights.push(z)
  if(z===-6){
   diamond(g,x,y+6,17,water[d>18?4:d>11?3:2],9)
   for(let a=0;a<5;a++){
    const dx=int(10)-4,dy=int(6)-3
    line(g,x+dx,y+6+dy,x+dx+5,y+4+dy,water[d>16?5:3])
   }
   if(int(3))ripples.push([x,y+6])
   continue
  }
  if(z!==0||d<54){
   box(g,x,y+6,16,z+6,soil,'dirt',int(7))
   box(g,x,y-z+4,16,4,grass,'leaf',int(7))
   for(let a=0;a<16;a++){
    const h=int(5)
    rect(g,x+a*2-16,y-z+Math.min(a,15-a)+1,2,h,grass[a<8?3:2])
   }
  }
  const v=int(8)
  diamond(g,x,y-z,16,grass[v===1?5:v===0?3:4])
  for(let n=0;n<19;n++){
    const l=int(15),r=int(15)
    const px=x+l-r,py=y-z-7+Math.floor((l+r)/2)
    const col=grass[int(3)+3]
    rect(g,px,py,int(3)+1,1,col)
    if(n%3===0)rect(g,px-1,py+1,2,1,col)
  }
 }
 // Sunken trail with hand-laid clusters of grit, stepping stones and a wooden span.
 for(let y=0;y<360;y+=2)for(let x=0;x<640;x+=2){
  const rd=dist(road,x,y),wet=dist(river,x,y)<33
  const margin=rd+int(3)-1
  if(wet){
   if(rd<17){
    let depth=Infinity,t=0
    for(const path of s.routes)for(let i=1;i<path.length;i++){
     const a=xy(...path[i-1]),b=xy(...path[i]),q=nearestOn(a,b,{x,y})
     const d=distance(q,{x,y})
     if(d<depth){depth=d;t=Math.floor(q.t*distance(a,b))%8}
    }
    const edge=rd>11
    rect(g,x,y,2,2,edge?timber[rd>14?1:3]:t<1?timber[1]:t<2?timber[5]:timber[3+int(2)])
   }
   continue
  }
  if(margin>16)continue
  const tone=margin>14?int(2):margin>11?1+int(3):margin>9?3:4
  rect(g,x,y,2,2,earth[tone])
 }
 for(let n=0;n<4200;n++){
  const x=int(640),y=int(360),rd=dist(road,x,y),d=dist(river,x,y)
  if(rd<=13&&d>34){
   const i=int(10)
   if(i===0){
    const r=int(3)+3
    diamond(g,x,y+1,r,'#95633c')
    diamond(g,x,y,r,int(2)?'#d4b287':'#c99b72')
    line(g,x-r,y,x-1,y-Math.floor(r/2),'#edd09b')
   }else{
    const color=earth[int(4)+2]
    rect(g,x,y,1+int(4),1+int(2),color)
    if(i<5)rect(g,x-1,y+1,3,1,color)
   }
  }
  if(rd>17&&d>36&&padDist(s,xy(x,y))>17&&n<385&&heights[Math.floor((y+16)/8)*22+Math.floor((x+32)/32)]===0){
   tufts(g,x,y,n,int(11)===1)
  }
  if(rd>16&&d>33&&n<44&&padDist(s,xy(x,y))>23){
   for(let i=0;i<int(5)+2;i++)tufts(g,x+int(16)-8,y+int(8)-4,n,i%2===0)
  }
 }
 // Mooring posts on both edges, aligned to the actual route.
 const posts:Point[]=[]
 for(let y=0;y<360;y++)for(let x=0;x<640;x++){
  if(dist(river,x,y)>33||Math.abs(dist(road,x,y)-14)>1||posts.some(p=>distance(p,{x,y})<19))continue
  posts.push({x,y})
  box(g,x,y+3,4,10,timber,'log')
  box(g,x,y-4,4,2,rock,'plate')
 }
 for(const [x,y] of s.props)if(dist(river,x,y)>33&&dist(road,x,y)>19&&padDist(s,xy(x,y))>22)boulder(g,x,y)
 const trees:Pair[]=[]
 for(const [x,y] of s.woods){
  if(dist(river,x,y)<35)continue
  if('landPos' in s){
   const [cx,cy]=s.landPos as Pair
   if(Math.abs(x-cx)<52&&y>=cy-51&&y<=cy+67)continue
  }
  let z=heights[Math.round((y+16)/8)*22+Math.round((x+32-Math.round((y+16)/8)%2*16)/32)]||0
  z=Math.max(0,z)
  if(dist(road,x,y-24-z)>28&&padDist(s,xy(x,y-20-z))>36)trees.push([x,y-z])
  else if(dist(road,x,y-z)>26&&padDist(s,xy(x,y-z))>28)leaf(g,x,y-z,9,6,moss,int(6))
 }
 trees.sort((a,b)=>a[1]-b[1]).forEach(([x,y],i)=>tree(g,x,y,i%6))
 for(const [x,y] of s.pads)pad(g,x,y)
 return {base:g.canvas,ripples:ripples.filter(([x,y])=>dist(road,x,y)>17&&dist(river,x,y)<23),trees}
}
export function drawLand(g:Ctx,scene:Terrain,t:number){
 g.drawImage(scene.base,0,0)
 for(let i=0;i<scene.ripples.length;i++){
  const [x,y]=scene.ripples[i],a=(Math.floor(t/7)+i*13)%20
  if(a>13) continue
  line(g,x+a-10,y,x+a-6,y-2,water[a<8?5:4])
  rect(g,x+a-5,y-2,3,1,water[5])
  if(a<8)rect(g,x+a-4,y-3,2,1,water[6])
 }
}
