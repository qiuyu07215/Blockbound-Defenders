import {bronze,diamond,gold,ice,indigo,iron,line,oval,pal,pixels,rect,scarlet,sea,timber,type Ctx,type Palette} from './ink'
import {gem} from './towers'

export function symbol(g:Ctx,key:string){
 function paint(p:Palette,s:string){
  const rows=s.split(' ')
  pixels(g,Math.floor((16-Math.max(...rows.map(s=>s.length)))/2),Math.floor((16-rows.length)/2),rows,p)
 }
 switch(key){
 case 'lock':paint(iron.concat(gold),'..00000.. .0544440. .040.030. .040.030. 000000000 0cbbbbb90 0bb77aa90 0ba77aa90 0ba77aa90 0a9999980 000000000');break
 case 'rune':paint(indigo,'..000000000.. .05445445540. 0543322232440 0432116112340 0421165611240 0311653561130 0316532356130 0311653561130 0321165611230 0322116112230 0322222222120 .03211111220. ..000000000..');break
 case 'ice':for(let i=0;i<6;i++){
  const x=8+Math.round(Math.cos(i*Math.PI/3)*6),y=8+Math.round(Math.sin(i*Math.PI/3)*7)
  line(g,x,y,8,8,ice[1],3);line(g,x,y,8,8,ice[5]);diamond(g,x,y,2,ice[4],2)
 }diamond(g,8,8,3,ice[6],3);break
 case 'red':gem(g,8,8,5,scarlet);rect(g,3,12,10,2,bronze[4]);rect(g,4,14,8,1,bronze[0]);break
 case 'bolt':paint(timber.concat(iron),'...........0000 .........009dd0 ........0bbdd90 ..00...0cccbb90 .0520..0bbab90. .054200bb000... ..05452b0...... ...054550...... ....0c55420.... ...0c0045420... ..0c0..00540... .0c0.....00.... 05c0........... 000............');break
 case 'prism':gem(g,8,8,5,indigo);line(g,2,5,11,13,sea[5]);line(g,5,14,14,3,sea[4]);break
 case 'anvil':paint(iron,'000000000000000 065555556666550 054444444444440 .04333333333320 ..003322222220. ....033333220.. .....0343320... .....0433220... ....043332210.. ...04444433210. ...00000000000.');break
 case 'target':for(const k of [6,5,4,3,2])oval(g,8,8,k,k,k===6?timber[0]:k%2?iron[5]:scarlet[3])
 line(g,8,8,14,2,iron[0],2);line(g,8,8,14,2,gold[4]);break
 case 'spark':paint(gold,'.......0000 ......0550. .....0650.. ....06540.. ...06540... ..065540... .065555000. 0655555540. 000054430.. ...05430... ..05430.... ..0430..... .0430...... .030....... .00........');break
 case 'wind':paint(sea,'.........000. .....00006540 ...0056666540 ..0655400000. .054300...00. 0430.....0540 030....005530 .0...0055430. ...00555300.. 000655300.... 0543300...... .0000........');break
 case 'potion':paint(pal('1a1730 283a53 3c675b 68ab48 91d949 c7f975 edffde'),'...000000... ...044330... ...012210... ....0660.... ....0610.... ...065210... ..05655210.. .0664544210. 065664445210 064644443210 054444333210 044333322210 .0333222210. ..00000000..');break
 case 'web':for(const x of [1,8,15])for(const y of [1,8,15])line(g,x,y,8,8,iron[5])
 for(const n of [4,6])for(const a of [-1,1])for(const b of [-1,1])line(g,8+a*n,8,8,8+b*n,iron[4]);break
 case 'crack':paint(rockColors,'..000000000. .06555444430 054440344320 044403333220 043023332220 043320322210 033332002210 033333022210 032220332110 022203221110 02203221110. .000000000..');break
 case 'cap':paint(scarlet.concat(iron),'....000000.... ...06555dd0... ..0d5554dd40.. .06d444444430. .054444dd4330. 044dd44dd43320 043dd333332220 00333222222100 ..000dcd900... ....0ddc90.... ....0dcc90.... ....0ccb90.... .....0000.....');break
 case 'sun':for(let i=0;i<8;i++){
   const t=i*Math.PI/4;line(g,8,8,8+Math.round(Math.cos(t)*7),8+Math.round(Math.sin(t)*7),gold[5],2)
 }oval(g,8,8,5,5,gold[1]);oval(g,8,8,4,4,gold[4]);oval(g,7,7,2,2,gold[6]);break
 case 'bomb':oval(g,7,10,6,6,iron[0]);oval(g,7,10,5,5,iron[2]);rect(g,4,7,3,2,iron[5]);rect(g,6,3,4,3,bronze[3]);line(g,8,3,12,1,timber[4]);diamond(g,13,2,3,scarlet[5],2);break
 case 'plus':case 'close':case 'up':case 'back':case 'next':case 'down':case 'check':case 'minus':{
 const p=key==='close'?scarlet:key==='check'?sea:iron
 const v=key==='close'?[[3,3,12,12],[12,3,3,12]]:key==='plus'?[[8,3,8,13],[3,8,13,8]]:key==='minus'?[[3,8,13,8]]:key==='up'?[[2,10,8,4],[8,4,14,10]]:key==='down'?[[2,5,8,11],[8,11,14,5]]:key==='check'?[[2,8,6,12],[6,12,14,3]]:key==='back'?[[10,2,4,8],[4,8,10,14]]:[[5,2,11,8],[11,8,5,14]]
 for(const [x,y,z,w] of v)line(g,x,y+1,z,w+1,p[0],5)
 for(const [x,y,z,w] of v)line(g,x,y,z,w,p[5],3)
 break
 }
 case 'sell':paint(gold,'..000000.. ..0555440. ...03420.. ...01110.. ..0544430. .054443330 0655444330 0544433320 0444333220 .03332220. ..000000..');break
 case 'book':paint(bronze.concat(iron),'...000000000. ..06555555540 .055453333440 0555443443440 054443dcc3440 044433cc33340 0433333333340 0433333333320 0432222222220 0000000000020 0dddccccccb20 0bbccccccbb20 0333333333330 0000000000000');break
 default:throw Error('图标未注册 '+key)
 }
}
const rockColors=pal('241b23 49333b 615260 8d7f80 b2a192 e0c2a2 f8ecde')
