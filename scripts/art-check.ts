import {build} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright'
import {lib} from '../src/data/library'
import type {render} from '../src/assets/atlas'

declare global{interface Window{blockboundPixels:{render:typeof render}}}
const all=lib.enemies.all
const groups=[
 {name:'units',size:48,anchor:[24,43],keys:[...lib.heroes.all.map(e=>e.look),'forge-guard','web-guard','barracks-guard',...all.filter(e=>!e.boss&&e.key!=='giant').map(e=>e.look)]},
 {name:'champions',size:96,anchor:[48,82],keys:all.filter(e=>e.boss||e.key==='giant').map(e=>e.look)},
 {name:'towers',size:96,anchor:[48,76],keys:lib.towers.all.map(t=>t.style)}
]
const root='tmp/art-export'
const compiled=await build({configFile:false,logLevel:'warn',build:{minify:false,write:false,lib:{entry:'src/assets/atlas.ts',name:'blockboundPixels',formats:['iife']}}})
if(!Array.isArray(compiled))throw Error('Expected library build')
const code=compiled[0].output[0].code
const browser=await chromium.launch({channel:'chrome'})
const problems:string[]=[]
try{
 const page=await browser.newPage()
 await page.addScriptTag({content:code})
 mkdirSync(root,{recursive:true})
 writeFileSync(root+'/registry.json',JSON.stringify(groups,null,2)+'\n')
 for(const group of groups){
  const result=await page.evaluate(({keys,size,name})=>window.blockboundPixels.render(keys,size,name==='towers'),group)
  const {png,stats}=result
  problems.push(...result.problems)
  console.log(group.name,stats.length,'max colors',Math.max(...stats.map(e=>e.colors)),'min margin',Math.min(...stats.map(e=>e.margin)))
  if(process.argv.includes('--details'))console.table(stats)
  writeFileSync(root+'/'+group.name+'.png',Buffer.from(png,'base64'))
 }
}finally{await browser.close()}
if(problems.length)throw Error(problems.join(', '))
