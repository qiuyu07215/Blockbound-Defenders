import {sample} from './meadow'
import {meadowWaves,pineWaves,villageWaves} from './waves'
import type {Level,SiteDef,Wave} from './types'
import type {Pair} from '../core/math'
export const points=(s:string):Pair[]=>s.split(' ').filter(Boolean).map(p=>p.split(',').map(Number) as Pair)
export function stage(index:number,key:string,name:string,intro:string,coins:number,waves:Wave[],routes:string,pads:string,river:string,trees:string,banks:string,props:string,landmark:string,landPos:Pair,sites:SiteDef[]):Level{
 const chapter=index<6?0:index<11?1:index<17?2:3
 const paths=routes.split('|').map(points)
 return {index,key,name,intro,coins,waves,routes:paths,pads:points(pads),river:points(river),woods:points(trees),banks:points(banks),props:points(props),
   landmark,landPos,sites,chapter,biome:chapter,seed:8309+index*519,spawn:paths[0].at(-2)!}
}
export const levels:Level[]=[{
 ...sample,key:'meadow',name:'浅溪草甸',chapter:0,index:0,biome:0,coins:215,spawn:[368,269],
 intro:'赤巾沿溪流来袭。在两次转弯的内侧设塔，用法术对付背甲。',waves:meadowWaves,
 sites:[{kind:'mine',pos:[175,276]},{kind:'bridge',pos:[531,237]}],landmark:'mill',landPos:[561,91]
},
stage(1,'pine','松针林谷','松针隼会飞过守卫。从林地的转角布置对空火力。',240,pineWaves,
'-24,261 96,201 214,260 334,200 156,111 252,63 486,180 388,229 500,285 668,201',
'95,159 196,202 265,251 245,114 320,139 395,179 486,227 567,205 410,280 292,80',
'-20,65 125,137 60,169 60,265 207,340 151,380',
'0,109 57,76 95,99 120,68 167,38 235,13 295,21 374,52 417,79 476,89 512,120 552,86 596,126 626,174 15,189 16,339 47,354 218,343 268,313 315,302 364,351 407,351 486,364 522,350 589,338 634,317',
'124,21 449,34 567,78 328,341 625,326',
'118,125 142,295 448,133 534,176 360,287','pine',[535,155],
[{kind:'bell',pos:[157,168]},{kind:'relay',pos:[353,242]}]),
stage(2,'village','青瓦集市','两股敌人将在村中会合。医师会治疗周围同伴，集中打击后排。',265,villageWaves,
'-25,97 110,164 240,99 345,152 245,202 394,277 565,192 461,140 661,40|-25,205 123,279 225,228 153,192 240,149 345,152 245,202 394,277 565,192 461,140 661,40',
'105,112 156,152 96,227 165,265 221,183 271,156 321,199 389,232 471,190 544,142 408,109',
'202,390 310,336 310,266 388,227 388,83 210,-6',
'18,56 59,67 105,51 161,73 201,48 275,73 339,62 436,54 502,74 580,50 633,182 624,256 595,298 538,322 473,311 404,346 331,362 234,316 183,345 99,353 45,308 3,317',
'99,16 24,324 616,275 463,336',
'69,189 351,291 507,254 255,61','village',[495,300],
[{kind:'ruin',pos:[174,105]},{kind:'mine',pos:[568,272]}])
]
