import {test,expect} from '@playwright/test'
import {play,prepare,teams} from '../scripts/strategies'
import {fresh,totalStars,cleared,type Profile} from '../src/core/save'
import {lib} from '../src/data/library'
import {player} from './player'
import {enterSave} from './progress'

// Play every battle with ordinary earnings and input. The browser restores the
// penultimate tick and performs settlement itself. No result is put in the save.
function reachGate(before:Profile,key:string,hard:boolean){
 for(const team of teams){
  const profile=structuredClone(before)
  profile.level=key
  profile.hard=hard
  profile.tech={}
  profile.training[team.hero]=[0,0,0,0]
  const config=prepare(profile,team)
  const battle=play(config).battle
  if(battle.stars!==3)continue
  const record=battle.snapshot()
  profile.pending={...record,end:record.end-1,result:'running'}
  return {profile,record,stars:battle.stars}
 }
 throw Error('No three-star strategy for '+key+' '+hard)
}

test('在浏览器完成 22 关双难度的最后一步，核对星级、逐章解锁、战记与结局',async({page})=>{
 test.setTimeout(360000)
 const p=player(page)
 let save=fresh()
 await p.start(false)
 await p.click('campaign')
 await p.click('journal')
 await p.shot('journal-start')
 expect((await p.read()).regions.find(r=>r.id==='score-1-1')?.disabled).toBe(true)
 expect((await p.read()).regions.some(r=>r.id==='story-switch')).toBe(false)
 await p.click('back')
 await p.click('chapter-next')
 expect((await p.read()).regions.find(r=>r.id==='journal')?.disabled).toBe(true)
 for(const l of lib.levels.all)for(const hard of [false,true]){
   const {profile,record,stars}=reachGate(save,l.key,hard)
   const desc=l.name+' '+(hard?'困难':'普通')
   await enterSave(page,profile)
   await p.click('continue')
   expect((await p.read()).tick,desc).toBe(record.end-1)
   await p.click('plan')
   await page.waitForFunction(()=>window.readGame().screen==='result')
   const r=await p.read()
   expect(r.phase,desc).toBe('win')
   expect(r.tick,desc).toBe(record.end)
   expect(r.stars,desc).toBe(totalStars(save)+stars)
   expect(r.pending).toBeUndefined()
   save=await page.evaluate(()=>JSON.parse(localStorage.getItem('blockbound.slot.0')!))
   expect(save.last,desc).toEqual(record)
   expect(cleared(save),desc).toBe(l.index+1)
   const next=lib.levels.all[l.index+1]
   const last=next?.chapter!==l.chapter
   expect(r.regions.some(r=>r.id==='ending'),desc).toBe(last)
   if(last){
     await page.mouse.move(0,0)
     if(!hard)await p.shot('end-'+l.key)
     await p.click('ending')
     expect((await p.read()).screen).toBe('chronicle')
     if(hard)await p.shot('journal-'+l.key)
     await p.click('story-switch')
     if(!hard)await p.shot('intro-'+l.key)
     await p.click('back')
     expect((await p.read()).stars).toBe(totalStars(save))
     await p.click('leave')
     await p.click('map-hard')
     if(hard){
       await page.mouse.move(0,0)
       await p.shot('campaign-'+l.chapter)
     }
     await p.click('map-normal')
     await p.click('journal')
     await p.click('score-'+l.index+'-'+Number(hard))
     const repeat=await p.read()
     expect(repeat.screen).toBe('level')
     expect(repeat.hard).toBe(hard)
     expect(repeat.level).toBe(l.key)
     await p.click('back')
     if(next)await p.click('chapter-next')
     expect((await p.read()).regions.find(r=>r.id==='level-'+(next?.index??l.index))?.disabled).toBe(false)
   }else{
     await p.click('next-level')
     expect((await p.read()).level).toBe(next.key)
   }
 }
 expect(Object.keys(save.stars)).toHaveLength(44)
 expect(totalStars(save)).toBe(132)
 expect(p.errors).toEqual([])
})
